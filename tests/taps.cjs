// Opens the built app in a pretend phone and taps through it.
// First run: npm run build && npm run preview     Then: node tests/taps.cjs   (needs Playwright)
// To run only some parts, name them: node tests/taps.cjs agents roadmaps
const { chromium } = require('playwright')

const URL = process.env.APP_URL || 'http://localhost:4173/'
let problems = 0
const check = (name, fine, more = '') => {
  if (!fine) problems++
  if (!fine || process.env.ALL) console.log(fine ? 'ok  ' : 'FAIL', name, more)
}

const screen = (p) => p.evaluate(() => location.hash.slice(1) || 'home')
const pause = (p, ms) => p.waitForTimeout(ms)

// Anything too small to tap, cut off, or hidden behind something else.
const faults = (p, ignoreCovered = false) =>
  p.evaluate((ignoreCovered) => {
    const out = []
    const root = document.querySelector('dialog[open]') || document.querySelector('.screen:not([hidden])')
    for (const e of root.querySelectorAll('button, a, input:not([type=file]), textarea, .pick')) {
      if (e.matches('.unseen')) continue
      const r = (e.type === 'checkbox' ? e.closest('label') : e).getBoundingClientRect()
      const row = e.closest('.deck')?.getBoundingClientRect()
      const list = e.closest('.added')?.getBoundingClientRect()
      if (list && (r.top + 24 > list.bottom || r.bottom - 24 < list.top)) continue // a scroll away
      if (
        !r.width ||
        e.closest('[inert]') ||
        (row && (r.left < row.left || r.right > row.right)) || // waiting at the side of a row you swipe
        getComputedStyle(e).visibility === 'hidden' ||
        getComputedStyle(e).pointerEvents === 'none'
      )
        continue
      const name = e.getAttribute('aria-label') || e.textContent.trim() || e.placeholder
      const tall = e.closest('.switch') ? e.closest('.switch').getBoundingClientRect().height : r.height
      if (tall < 47.5 || r.width < 47.5) out.push(`small: ${name} ${r.width | 0}x${r.height | 0}`)
      if (r.left < -1 || r.right > innerWidth + 1) out.push(`cut off: ${name}`)
      if (e.tagName === 'BUTTON' && !e.matches('.core, .day, .last') && e.scrollWidth > e.clientWidth + 1)
        out.push(`text spills: ${name}`)
      if (ignoreCovered || r.bottom > innerHeight || r.top < 0) {
        if (!ignoreCovered) out.push(`off screen: ${name}`)
        continue
      }
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
      if (!e.contains(hit) && !hit?.contains(e)) out.push(`covered: ${name}`)
    }
    if (document.documentElement.scrollWidth > innerWidth) out.push('page is too wide')
    return out
  }, ignoreCovered)

// The lowest contrast between any text and what is behind it.
const contrast = (p) =>
  p.evaluate(() => {
    const nums = (c) => (c.match(/[\d.]+/g) || []).map(Number)
    const light = (c) => {
      const [r, g, b] = c.map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
      return 0.2126 * r + 0.7152 * g + 0.0722 * b
    }
    let low = [99, '']
    const root = document.querySelector('dialog[open]') || document.querySelector('.screen:not([hidden])')
    for (const e of root.querySelectorAll('*')) {
      if (![...e.childNodes].some((t) => t.nodeType === 3 && t.data.trim()) || !e.getClientRects().length)
        continue
      if (e.closest('[inert], .mini')) continue
      let k = e
      let bg = null
      if (e.matches('.day')) bg = nums(getComputedStyle(e, '::before').backgroundColor).slice(0, 3)
      while (k && !bg) {
        const v = nums(getComputedStyle(k).backgroundColor)
        if (v.length === 3 || v[3] > 0) bg = v.slice(0, 3)
        k = k.parentElement
      }
      const a = light(nums(getComputedStyle(e).color).slice(0, 3))
      const b = light(bg)
      const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
      if (ratio < low[0]) low = [+ratio.toFixed(1), e.textContent.trim().slice(0, 24)]
    }
    return low
  })

// A login that needs no answer from Supabase for years.
const login = (seconds = 4e8) => ({
  access_token: ['{"alg":"HS256","typ":"JWT"}', '{"sub":"me","exp":4102444800}', 'not signed']
    .map((part) => Buffer.from(part).toString('base64url'))
    .join('.'),
  refresh_token: 'pretend',
  token_type: 'bearer',
  expires_in: seconds,
  expires_at: Math.round(Date.now() / 1000) + seconds,
  user: { id: 'me', aud: 'authenticated', email: 'me@example.com', app_metadata: {}, user_metadata: {} },
})

async function phone(browser, { inside = true, answer, start = '', server, ...options } = {}, before = null) {
  server ||= (await import('./pretend.js')).makeServer()
  const context = await browser.newContext({
    viewport: { width: 360, height: 740 },
    hasTouch: true,
    isMobile: true,
    colorScheme: 'dark',
    ...options,
  })
  if (before) await context.addInitScript(before)
  if (inside)
    await context.addInitScript(
      (text) => localStorage.getItem('chela.login') || localStorage.setItem('chela.login', text),
      JSON.stringify(inside === true ? login() : inside),
    )
  // A pretend Supabase: the tests never talk to the real one.
  await context.route('https://*.supabase.co/**', (route) => {
    const at = new globalThis.URL(route.request().url())
    const what = at.searchParams.get('grant_type') || at.pathname.split('/').pop()
    const sent = route.request().postDataJSON?.() ?? {}
    const [status, body] =
      answer?.(what, sent) || (what === 'sync_saved' ? [200, server.sync(sent)] : [599, {}])
    if (status === 'lost') return route.abort()
    route.fulfill({ status, json: body, headers: { 'access-control-allow-origin': '*' } })
  })
  const p = await context.newPage()
  p.setDefaultTimeout(5000)
  p.on('pageerror', (e) => check('script error', false, e.message))
  p.on(
    'console',
    (m) =>
      m.type() === 'error' &&
      !(answer && /Failed to load resource/.test(m.text())) && // a "no" from the pretend Supabase
      check('console error', false, m.text()),
  )
  await p.goto(URL + start)
  await pause(p, 1700)
  return p
}

const go = async (p, where, ms = 600) => {
  await p.evaluate((h) => (location.hash = h), where)
  await pause(p, ms)
}
const waitFor = (p, name) =>
  p
    .waitForFunction((n) => (location.hash.slice(1) || 'home') === n, name, { timeout: 9000 })
    .then(
      () => true,
      () => false,
    )
const saved = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('chela.v1')))

async function drag(p, spot, dx, dy = 0) {
  const box = await p.locator(spot).boundingBox()
  // Something longer than the screen is held where you can see it.
  const [x, y] = [box.x + box.width / 2, Math.min(box.y + box.height / 2, 330)]
  await p.mouse.move(x, y)
  await p.mouse.down()
  for (let i = 1; i <= 6; i++) await p.mouse.move(x + (dx * i) / 6, y + (dy * i) / 6)
  return () => p.mouse.up()
}

async function sizes(browser, width, height, colorScheme) {
  const p = await phone(browser, { viewport: { width, height }, colorScheme })
  const at = `${width}x${height} ${colorScheme}`
  const look = async (name, ignoreCovered) => {
    const list = await faults(p, ignoreCovered)
    check(`${at} ${name}`, !list.length, list.join(' | '))
    const c = await contrast(p)
    check(`${at} ${name} contrast`, c[0] >= 4.5, c.join(' '))
  }
  await look('home')
  await p.tap('[aria-label=Settings]')
  await pause(p, 300)
  await look('settings')
  await p.tap('text=Close >> visible=true')
  await p.tap('.open-agents')
  await pause(p, 900)
  await look('orbit', true)
  await p.tap('[data-a=Content]')
  await pause(p, 900)
  await look('content')
  await p.tap('.tools button >> text=Scripts')
  await pause(p, 500)
  await look('skill chat')
  await p.tap('.examples button')
  await pause(p, 1900)
  await look('answer', true)
  for (const id of [
    'agent-study',
    'roadmap',
    'roadmap-first',
    'drafts',
    'drafts-skills',
    'drafts-chats',
    'drafts-work',
  ]) {
    await go(p, id, id === 'roadmap-first' ? 1700 : 700) // the path draws itself the first time
    await look(id, id === 'roadmap-first')
  }
  // The plus, its menu, and things added: on an agent's page, in a chat and in a roadmap prompt.
  const some = [paper('a very long name for one small file about control systems.pdf'), paper('b.pdf')]
  await go(p, 'agent-study', 900)
  await p.tap('.agent-panel .plus')
  await look('agent, plus menu')
  await choose(p, '.agent-panel', 0, photo)
  await choose(p, '.agent-panel', 1, some.slice(0, 1))
  await p.fill('.agent-panel textarea', 'Read these and make a small plan.')
  await pause(p, 300)
  await look('agent, things added')
  await p.tap('.agent-panel .send')
  await pause(p, 2300)
  await look('chat, things sent', true)
  await p.tap('.type .plus')
  await p.tap('.add-menu >> text=Link')
  await look('chat, add a link', true)
  await p.tap('.sent button')
  await pause(p, 400)
  await look('viewer')
  await go(p, 'roadmap', 1200)
  await tapLogo(p, 'New')
  await p.tap('dialog .plus')
  await look('new roadmap, plus menu')
  await choose(p, 'dialog', 1, some)
  await look('new roadmap, things added')
  await p.fill('dialog textarea', 'I want to learn robotics. Use my notes.')
  await p.setViewportSize({ width, height: height - 290 })
  await pause(p, 300)
  await look('things added with the keyboard')
  await p.fill('dialog textarea', '')
  await p.setViewportSize({ width, height })
  await p.reload()
  await pause(p, 1200)
  await tapLogo(p, 'GENAI')
  await look('roadmap panel')
  await p.tap('text=Change logo')
  await pause(p, 200)
  await look('logos')
  await p.reload()
  await pause(p, 1200)
  await tapLogo(p, 'New')
  await p.tap('[aria-label^=Remove] >> nth=0')
  await p.tap('[aria-label^=Remove] >> nth=0')
  await look('new roadmap')
  await p.fill('dialog textarea', 'I want to learn GENAI from zero, one hour every day. '.repeat(20))
  await pause(p, 200)
  await look('long prompt')
  // The phone's keyboard takes a big part of the screen.
  await p.setViewportSize({ width, height: height - 290 })
  await pause(p, 300)
  await look('long prompt with the keyboard')
  await p.setViewportSize({ width, height })
  await go(p, 'drafts-work')
  await p.tap('.page-card')
  await pause(p, 300)
  await look('work sheet')
  await go(p, 'roadmap-first')
  await p.tap('[aria-label="Add blog link"]')
  await pause(p, 300)
  await look('link sheet')
  await p.context().close()
}

async function agents(browser) {
  const p = await phone(browser)
  check('home has only the robot and the menu', (await p.locator('.home button:visible').count()) === 6)
  // Spin the robot: that must not open anything.
  const drop = await drag(p, '.core', 90)
  const turned = await p.locator('.hero canvas').nth(1).screenshot()
  await drop()
  check('the robot is drawn while you spin it', turned.length > 3000)
  check('spinning does not open the orbit', (await p.locator('.agents.on').count()) === 0)
  await pause(p, 400)
  await p.tap('.core')
  await pause(p, 900)
  check('a tap opens the orbit', (await p.locator('.agents.on').count()) === 1)

  await p.tap('[data-a=Research]')
  await pause(p, 700)
  check('an agent has its own screen', (await screen(p)) === 'agent-research')
  await p.fill('.agent-panel textarea', 'What is a black hole?')
  await p.tap('.agent-panel .send')
  await pause(p, 400)
  check('general chat opens', (await screen(p)).startsWith('chat-'))
  check('general chat has no skill', (await p.textContent('.who p')) === 'General chat')
  check('the question is already sent', (await p.textContent('.mine')) === 'What is a black hole?')
  await p.tap('[aria-label=Back]')
  await pause(p, 500)
  check('back goes to the agent', (await screen(p)) === 'agent-research')
  check('you can carry on', /What is a black hole/.test(await p.textContent('.last')))
  await p.tap('.tools button >> text=Compare')
  await pause(p, 400)
  check('an option opens a chat with its skill', (await p.textContent('.who p')) === 'Skill: Compare')
  await p.tap('.examples button')
  await pause(p, 1900)
  check('the answer names the skill', /^Compare,/.test(await p.textContent('.by')))
  await p.tap('text=See skill')
  await p.fill('dialog textarea', 'Compare in two lines only.')
  await p.tap('dialog >> text=Save')
  await pause(p, 400)
  const s = await saved(p)
  check('a skill can be changed from its chat', s.skillEdits.compare === 'Compare in two lines only.')
  check('general chats are not past work', s.works.length === 1 && s.works[0].skill === 'compare')
  await p.tap('[aria-label=Back]')
  await pause(p, 400)
  await p.tap('[aria-label=Back]')
  await pause(p, 700)
  check('back again shows all agents', (await p.locator('.agents.on').count()) === 1)

  // Every option of every agent leads somewhere.
  const PAGES = {
    Roadmap: 'roadmap',
    Today: 'roadmap-first',
    'My skills': 'drafts-skills',
    'Ask anything': 'agent-assistant',
  }
  for (const agent of ['research', 'study', 'coding', 'planning', 'content', 'assistant']) {
    await go(p, `agent-${agent}`, 200)
    const names = await p.locator('.tools button').allTextContents()
    for (const name of names) {
      await go(p, `agent-${agent}`, 60)
      await p.evaluate(
        (n) => [...document.querySelectorAll('.tools button')].find((b) => b.textContent === n).click(),
        name,
      )
      await pause(p, 120)
      const now = await screen(p)
      const fine = PAGES[name] ? now === PAGES[name] : (await p.textContent('.who p')) === `Skill: ${name}`
      check(`${agent}: ${name}`, fine, now)
    }
  }
  await go(p, 'assistant')
  check('old address of a chat still opens', (await p.textContent('h1:visible')) === 'Assistant')
  await go(p, 'chat-nothing')
  check('a chat that is gone goes home', await waitFor(p, 'home'))
  await p.tap('[aria-label=Settings]')
  await p.tap('dialog >> text=Light')
  check('light look', (await p.evaluate(() => document.documentElement.dataset.theme)) === 'light')
  await p.context().close()
}

async function study(browser) {
  const p = await phone(browser)
  await go(p, 'agent-study', 900)
  await p.tap('.tools button >> text=Syllabus units')
  await pause(p, 400)
  await p.tap('.kit >> text=Syllabus')
  await p.fill('dialog input', 'Thermodynamics')
  await p.fill('dialog textarea', 'Heat\nWork')
  await p.tap('dialog >> text=Close')
  await go(p, 'agent-study')
  await p.fill('.agent-panel textarea', 'Make a revision plan')
  await p.press('.agent-panel textarea', 'Enter')
  await pause(p, 300)
  check('subject shows in the chat', /Thermodynamics, 2 units/.test(await p.textContent('.who')))
  check('thinking shows', await p.isVisible('.thinking'))
  await pause(p, 1600)
  check('the plan uses the typed units', /Heat, 10 minutes/.test(await p.textContent('.answer')))
  check('the answer is marked sample', await p.isVisible('.answer .tag'))

  await p.fill('.type textarea', '<img src=x onerror=alert(1)>')
  await p.tap('.send')
  await p.fill('.type textarea', 'second question')
  await p.press('.type textarea', 'Enter')
  await pause(p, 1900)
  check('two fast questions both get answers', (await p.locator('.by').count()) === 3)
  check('typed code stays text', (await p.locator('.log img').count()) === 0)
  await p.fill('.type textarea', 'will be cut')
  await p.tap('.send')
  await p.fill('.type textarea', 'half typed')
  await pause(p, 400)
  await p.reload()
  await pause(p, 600)
  check('half typed text stays', (await p.inputValue('.type textarea')) === 'half typed')
  check('an answer cut by a refresh can be tried again', await p.isVisible('text=Try again'))
  await p.tap('text=Try again')
  await pause(p, 1900)
  check('try again works', (await p.locator('.by').count()) === 4)
  await p.tap('.chat header >> text=New')
  await pause(p, 300)
  check('new starts an empty chat', (await p.locator('.mine').count()) === 0)

  await p.tap('text=Add PDF')
  const pdf = { name: 'notes.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 test') }
  await p.setInputFiles('dialog input[type=file]', pdf)
  await pause(p, 300)
  check('a PDF is kept', /notes\.pdf/.test(await p.textContent('dialog')))
  await p.setInputFiles('dialog input[type=file]', { ...pdf, name: 'a.txt', mimeType: 'text/plain' })
  await pause(p, 300)
  check('other files are refused', /a\.txt is not a PDF/.test(await p.textContent('dialog')))
  await p.tap('[aria-label="Remove notes.pdf"]')
  await pause(p, 300)
  check('a PDF can be removed', !/notes\.pdf/.test(await p.textContent('dialog')))
  await p.context().close()
}

// The plus in every box where you write a prompt.
const photo = {
  name: 'board.png',
  mimeType: 'image/png',
  buffer: Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    'base64',
  ),
}
const paper = (name) => ({ name, mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 test') })
const added = (p) => p.locator('.added li:visible b').allTextContents()
const choose = async (p, where, nth, files) => {
  if (!(await p.isVisible(`${where} .add-menu`))) await p.tap(`${where} .plus`)
  await p.setInputFiles(`${where} .add-menu input >> nth=${nth}`, files)
  await pause(p, 500)
}

async function adding(browser) {
  const p = await phone(browser)
  await go(p, 'agent-study', 900)
  const at = '.agent-panel'
  await p.tap(`${at} .plus`)
  const menu = (await p.locator('.add-menu > *').allTextContents()).join()
  check('the plus shows three choices', menu === 'Photo or video,Document,Link', menu)
  await p.tap(`${at} .plus`)
  check('a second tap closes them', !(await p.isVisible('.add-menu')))
  await choose(p, at, 0, photo)
  await choose(p, at, 1, [paper('notes.pdf'), paper('old.pdf')])
  check('files are added', (await added(p)).join() === 'board.png,notes.pdf,old.pdf')
  check('the menu closes by itself', !(await p.isVisible('.add-menu')))
  check('a photo shows a small picture', await p.isVisible('.added img'))
  await p.tap('[aria-label="Remove old.pdf"]')
  await p.tap(`${at} .plus`)
  await p.tap('.add-menu >> text=Link')
  await p.fill('.add-link input', 'not a link')
  await p.tap('text="Add"')
  check('a wrong link is refused', /does not look like a web link/.test(await p.textContent('.problem')))
  await p.fill('.add-link input', 'www.youtube.com/watch?v=a')
  await p.press('.add-link input', 'Enter')
  const three = 'board.png,notes.pdf,youtube.com/watch?v=a'
  check('a link is added, and one file is out', (await added(p)).join() === three, (await added(p)).join())
  await p.fill(`${at} textarea`, 'Read these')
  await pause(p, 500)
  await p.reload()
  await pause(p, 1500)
  check('what you added stays after a refresh', (await added(p)).join() === three)

  await p.tap(`${at} .send`)
  await pause(p, 2400)
  check('it is sent with your words', (await p.locator('.sent li').count()) === 3)
  check('the box is empty again', (await added(p)).length === 0)
  check('the answer is honest', /I kept the 3 things you added/.test(await p.textContent('.answer')))
  const link = p.locator('.sent a')
  check('a link opens safely', (await link.getAttribute('rel')) === 'noopener noreferrer')
  await p.reload()
  await pause(p, 1200)
  await p.tap('.sent >> text=board.png')
  await pause(p, 400)
  const drawn = await p.locator('.viewer img').evaluate((e) => e.naturalWidth)
  check('a tap shows the photo', drawn === 1)
  await p.tap('dialog >> text=Close')
  await p.tap('.sent >> text=notes.pdf')
  await pause(p, 400)
  const copy = await p
    .locator('dialog a')
    .evaluate(async (a) => [a.download, await (await fetch(a.href)).text()])
  check('a document can be saved again, unchanged', copy.join() === 'notes.pdf,%PDF-1.4 test', copy.join())
  await p.tap('dialog >> text=Close')

  // Without words, and more than fit.
  const twelve = Array.from({ length: 12 }, (_, i) => paper(`page-${i + 1}.pdf`))
  await choose(p, '.chat', 1, twelve)
  check('ten fit in one prompt', (await added(p)).length === 10)
  check('and Chela says so', /can hold 10 things/.test(await p.textContent('.problem')))
  await p.tap('.type .send')
  await pause(p, 1900)
  check('files can go without words', (await p.locator('.sent li').count()) === 13)
  check('no empty message', (await p.locator('.mine').count()) === 1)

  await p.tap('.chat header >> text=New')
  await pause(p, 400)
  await choose(p, '.chat', 1, paper('unit.pdf'))
  await p.tap('.examples button >> nth=0')
  await pause(p, 400)
  check('an example takes your file with it', (await p.locator('.sent li').count()) === 1)
  check('and it left the box', (await added(p)).length === 0)

  // The agent's own page keeps room for its orbit.
  await go(p, 'agent-study')
  await choose(p, at, 1, paper('unit.pdf'))
  check('the examples step aside', !(await p.locator(`${at} .examples button:visible`).count()))
  await p.context().close()
}

// The plus in the prompt of a roadmap, and files that nothing uses any more.
async function addingRoadmap(browser) {
  const p = await phone(browser)
  const files = () =>
    p.evaluate(
      () =>
        new Promise((done) => {
          const open = indexedDB.open('chela-files')
          open.onsuccess = () => {
            const all = open.result.transaction('added').objectStore('added').getAll()
            all.onsuccess = () => (open.result.close(), done(all.result.map((f) => f.file?.name || f.id)))
          }
        }),
    )
  await go(p, 'roadmap', 1200)
  await tapLogo(p, 'New')
  await p.fill('dialog textarea', 'I want to learn robotics')
  await choose(p, 'dialog', 1, [paper('syllabus.pdf'), paper('extra.pdf')])
  check('files are in the prompt', (await added(p)).join() === 'syllabus.pdf,extra.pdf')
  await p.tap('text=Make roadmap')
  await pause(p, 1700)
  await tapLogo(p, 'Robotics')
  check('the roadmap has them', /2 added/.test(await p.textContent('.prompt-line')))
  await p.tap('.prompt-line')
  await p.tap('[aria-label="Remove extra.pdf"]')
  await p.tap('dialog >> text="Save"')
  check('one can be taken out later', /1 added/.test(await p.textContent('.prompt-line')))
  await p.touchscreen.tap(180, 60)
  await pause(p, 500)
  await tapLogo(p, 'New')
  check('the next one starts empty', (await added(p)).length === 0)
  check('every file is kept for now', (await files()).sort().join() === 'extra.pdf,syllabus.pdf')
  // Two days later.
  await p.evaluate(
    () =>
      new Promise((done) => {
        const open = indexedDB.open('chela-files')
        open.onsuccess = () => {
          const job = open.result.transaction('added', 'readwrite')
          const box = job.objectStore('added')
          box.getAll().onsuccess = (e) =>
            e.target.result.forEach((f) => box.put({ ...f, at: f.at - 48 * 3600e3 }))
          job.oncomplete = () => (open.result.close(), done())
        }
      }),
  )
  await p.reload()
  await pause(p, 10500)
  check(
    'files that nothing uses are taken out',
    (await files()).join() === 'syllabus.pdf',
    (await files()).join(),
  )
  await p.context().close()
}

// The middle of a logo in the orbit. A finger touches the picture, not the name.
const logoSpot = (p, name) =>
  p.evaluate((name) => {
    const all = [...document.querySelectorAll('.roadmaps .stage-box button')]
    const r = all.find((e) => e.textContent === name).getBoundingClientRect()
    return [r.x + r.width / 2, r.y + 24]
  }, name)
async function tapLogo(p, name) {
  await p.touchscreen.tap(...(await logoSpot(p, name)))
  await pause(p, 700)
}
const planNames = (p) => p.locator('.roadmaps .stage-box button').allTextContents()

async function roadmaps(browser) {
  const p = await phone(browser)
  await p.tap('nav button:nth-child(2):visible')
  await pause(p, 1200)
  check('one roadmap and New', (await planNames(p)).join() === 'New,GENAI')
  const extra = await p.locator('.roadmaps :is(p, h2, h3, input, .big, .task):visible').count()
  check('only the picture before a tap', extra === 0 && !(await p.isVisible('text=Done')))

  // Make a roadmap: the page stays, and the new one joins the orbit.
  await tapLogo(p, 'New')
  check('New asks for a whole prompt', await p.isVisible('dialog textarea'))
  check('nothing makes the page wider', (await p.evaluate(() => innerWidth)) === 360)
  await p.tap('text=Make roadmap')
  check('an empty goal makes nothing', (await p.isVisible('dialog')) && (await planNames(p)).length === 2)
  // The box gets taller, upwards, with every full line.
  const words = 'I want to learn fluid mechanics from zero.'
  const boxAt = () => p.locator('dialog textarea').boundingBox()
  await p.fill('dialog textarea', words)
  const small1 = await boxAt()
  check('the name comes from the prompt', (await p.inputValue('dialog input')) === 'Fluid mechanics')
  await p.fill('dialog textarea', `${words} ${'I have one hour every day. '.repeat(8)}`)
  await pause(p, 300)
  const tall = await boxAt()
  check('the box grows', tall.height > small1.height + 60, `${small1.height} ${tall.height}`)
  check('and it grows upwards', tall.y < small1.y - 60)
  const fits = await p.locator('dialog textarea').evaluate((e) => e.scrollWidth <= e.clientWidth)
  check('nothing slides sideways', fits)
  await p.fill('dialog input', 'Fluids')
  await p.fill('dialog textarea', `${words}\nOne hour a day.`)
  check('a name you typed stays', (await p.inputValue('dialog input')) === 'Fluids')
  await pause(p, 500)
  await p.reload()
  await pause(p, 1700)
  await tapLogo(p, 'New')
  check('a half-typed prompt stays', (await p.inputValue('dialog textarea')) === `${words}\nOne hour a day.`)
  check('and its name too', (await p.inputValue('dialog input')) === 'Fluids')
  await p.fill('dialog input', 'Fluid mechanics')
  await p.tap('text=Make roadmap')
  await pause(p, 1800)
  check('you stay on the page', (await screen(p)) === 'roadmap' && !(await p.isVisible('dialog')))
  check('the new one joined', (await planNames(p)).join() === 'New,GENAI,Fluid mechanics')
  const seen = await p
    .locator('.roadmaps .stage-box button')
    .evaluateAll((l) => l.map((e) => e.style.opacity))
  check('all names are visible', seen.length === 3 && seen.every((o) => o > 0.9), seen.join())

  // A spin opens nothing.
  const before = await logoSpot(p, 'GENAI')
  const stop = await drag(p, '.roadmaps .stage-box', 110, 20)
  await pause(p, 150)
  const after = await logoSpot(p, 'GENAI')
  await stop()
  await pause(p, 1500)
  check('the orbit spins with a finger', Math.hypot(before[0] - after[0], before[1] - after[1]) > 40)
  check('spinning opens nothing', !(await p.isVisible('dialog')) && (await screen(p)) === 'roadmap')

  // A tap on a logo.
  await tapLogo(p, 'Fluid mechanics')
  check('a tap opens its panel', (await p.textContent('dialog h2')) === 'Fluid mechanics')
  check('no invented topics', (await p.textContent('dialog h3')) === 'Day 1: Topic 1')
  await p.tap('dialog >> text="Done"')
  await pause(p, 400)
  check('done counts the day', /^1 of 30/.test(await p.textContent('.count')))
  check('then nothing more is asked', !(await p.isVisible('dialog .task')))
  check('the panel shows your prompt', (await p.textContent('.prompt-line')).startsWith(words))
  await p.tap('.prompt-line')
  const box = p.locator('dialog textarea')
  check('all of it is there', (await box.inputValue()) === `${words}\nOne hour a day.`)
  await box.fill('My new prompt')
  await p.tap('dialog >> text="Save"')
  check('it can be changed', (await p.textContent('.prompt-line')) === 'My new prompt')
  check('the name stays', (await p.textContent('dialog h2')) === 'Fluid mechanics')
  await p.tap('text=Change logo')
  check('Fluid mechanics has the drop', await p.isVisible('.logos [aria-label=Drop][aria-pressed=true]'))
  const small = await faults(p)
  check('the logos to choose are easy to tap', !small.length, small.join(' | '))
  await p.tap('[aria-label=Rocket]')
  await p.tap('text=Keep this logo')
  await p.touchscreen.tap(180, 100)
  await pause(p, 600)
  check('a tap outside closes the panel', !(await p.isVisible('dialog')))
  await p.reload()
  await pause(p, 1500)
  check('the logo stays after a refresh', (await saved(p)).plans[1].logo === 'rocket')

  await tapLogo(p, 'GENAI')
  check('the other one kept its own days', /^0 of 30/.test(await p.textContent('.count')))
  await p.tap('text=Open roadmap')
  await pause(p, 1300)
  check('its path opens', (await p.textContent('.roadmap h1')) === 'GENAI')
  check('with its logo', (await p.locator('.roadmap header .logo-art').count()) === 5)

  const task = await p.textContent('.task')
  await p.tap('.switch >> text=Free')
  check('a free day changes the task', (await p.textContent('.task')) !== task)
  await p.tap('[aria-label^="Day 3,"]')
  check('a day shows its topic', (await p.textContent('.card h2')) === 'What tokens are')
  await p.tap('[aria-label="Add video link"]')
  await p.fill('.links-form label:nth-child(2) input', 'javascript:alert(1)')
  await p.tap('text=Save links')
  check('a bad link is refused', await p.isVisible('.links-form [role=alert]'))
  await p.fill('.links-form label:nth-child(2) input', 'example.com/tokens')
  await p.tap('text=Save links')
  await pause(p, 300)
  const video = p.locator('[aria-label="Open video"]')
  check('the video logo opens your link', (await video.getAttribute('href')) === 'https://example.com/tokens')
  check('it opens safely', (await video.getAttribute('rel')) === 'noopener noreferrer')
  check('no link is made up', await p.isVisible('[aria-label="Add blog link"]'))
  await p.tap('text=Go to today')
  await pause(p, 700)

  const drop = await drag(p, '.world', 120)
  check('the path turns in 3D', /rotateY\(\d/.test(await p.getAttribute('.world', 'style')))
  await drop()
  await pause(p, 700)
  check('and comes back', !/rotateY/.test((await p.getAttribute('.world', 'style')) || ''))

  await p.reload()
  await pause(p, 900)
  await p.tap('[aria-label^="Day 3,"]')
  check('links stay after a refresh', (await video.count()) === 1)
  check('the kind of day stays too', (await saved(p)).dayType.type === 'free')
  await p.tap('.roadmap header >> text=Delete')
  await pause(p, 800)
  check('delete goes back to the list', (await screen(p)) === 'roadmap')
  check('one is left', (await planNames(p)).join() === 'New,Fluid mechanics')
  await p.tap('.toast >> text=Undo')
  await pause(p, 400)
  check('undo brings it back', (await planNames(p)).join() === 'New,GENAI,Fluid mechanics')
  await go(p, 'roadmap-nothing')
  check('a roadmap that is gone goes to the list', await waitFor(p, 'roadmap'))
  await p.context().close()
}

// A full orbit on the smallest phone.
async function full(browser) {
  const server = (await import('./pretend.js')).makeServer()
  const p = await phone(browser, { server, viewport: { width: 360, height: 640 } })
  for (const n of [2, 4, 6, 7, 8, 9, 10, 11]) {
    server.wipe()
    await p.evaluate((n) => {
      const days = Array.from({ length: 30 }, (_, i) => ({
        title: `Topic ${i + 1}`,
        doneOn: null,
        blog: '',
        video: '',
      }))
      const parts = [1, 2, 3, 4, 5].map((i) => `Part ${i}`)
      const goal = (i) => `${'QWERTYUIOPA'[i]} a goal with a very long name`
      const plans = Array.from({ length: n }, (_, i) => ({ id: `p${i}`, goal: goal(i), parts, days }))
      localStorage.setItem('chela.v1', JSON.stringify({ version: 2, plans, planId: 'p0' }))
      Storage.prototype.setItem = () => {} // the page that closes now saves nothing more
    }, n)
    await go(p, 'roadmap', 100)
    await p.reload()
    await pause(p, 2000)
    const wrong = await p.evaluate((n) => {
      const all = [...document.querySelectorAll('.roadmaps .stage-box span')]
      const box = document.querySelector('.roadmaps .stage-box').getBoundingClientRect()
      const at = all.map((e) => e.getBoundingClientRect())
      const out = at.flatMap((a, i) => [
        ...(a.left < 0 || a.right > innerWidth || a.bottom > box.bottom ? [`${i} is cut off`] : []),
        ...at.flatMap((b, k) =>
          k > i &&
          Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0 &&
          Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 4
            ? [`${i} touches ${k}`]
            : [],
        ),
      ])
      return all.length === n + 1 ? out : [`there are ${all.length}`]
    }, n)
    check(`${n} roadmaps fit`, !wrong.length, wrong.join(' | '))
  }
  const last = (await planNames(p)).at(-1)
  await tapLogo(p, last)
  check('every logo can be tapped', (await p.textContent('dialog h2')) === last)
  await p.tap('text=Open roadmap')
  await pause(p, 900)
  await p.tap('[aria-label=Back]')
  await pause(p, 900)
  await tapLogo(p, 'New')
  check('a full orbit says so', /full with 11/.test(await p.textContent('dialog')))
  check('and takes no more', !(await p.isVisible('dialog textarea')))
  await p.context().close()
}

async function drafts(browser) {
  const p = await phone(browser)
  await p.tap('nav button:nth-child(3):visible')
  await pause(p, 1200)
  for (const [label, where] of [
    ['Chat history', 'drafts-chats'],
    ['Past work', 'drafts-work'],
    ['Skills', 'drafts-skills'],
  ]) {
    await p.locator('.stage-box button', { hasText: label }).dispatchEvent('click')
    check(`the beagle hops to ${label}`, await waitFor(p, where), await screen(p))
    await pause(p, 300)
    if (label !== 'Skills') check(`${label} says it is empty`, await p.isVisible('.nothing'))
    await p.tap('[aria-label=Back]')
    check('back shows the board', await waitFor(p, 'drafts'))
    await pause(p, 300)
  }
  // Tapping the piece itself works too, a little under its name. So does spinning the board.
  const box = await p.locator('.stage-box button', { hasText: 'Past work' }).boundingBox()
  await p.touchscreen.tap(box.x + box.width / 2, box.y + box.height + 34)
  check('a tap on the piece opens it', await waitFor(p, 'drafts-work'), await screen(p))
  await p.tap('[aria-label=Back]')
  await pause(p, 500)
  const before = await p.locator('.stage-box button').first().boundingBox()
  await (
    await drag(p, '.stage', 80)
  )()
  await pause(p, 300)
  const after = await p.locator('.stage-box button').first().boundingBox()
  check('the board spins with a finger', Math.abs(before.x - after.x) > 5)
  check('spinning opens nothing', (await screen(p)) === 'drafts')

  await go(p, 'drafts-skills')
  await p.tap('.agents-row >> text=Content')
  await pause(p, 300)
  check('six agents', (await p.locator('.agents-row button').count()) === 6)
  const names = await p.locator('.front h2').allTextContents()
  check(
    'content skills',
    names.includes('Episode script') && names.includes('Stickman animation'),
    names.join(),
  )
  await p.locator('.front >> text=Edit').first().tap()
  await pause(p, 600)
  await p.fill('.back textarea', 'My own words')
  await p.tap('.back >> text=Save')
  await pause(p, 600)
  check('a skill can be edited', (await p.locator('.front li').first().textContent()) === 'My own words')
  await p.reload()
  await pause(p, 700)
  await p.tap('.agents-row >> text=Content')
  check(
    'the edit stays after a refresh',
    (await p.locator('.front li').first().textContent()) === 'My own words',
  )
  await p.locator('.front >> text=Edit').first().tap()
  await pause(p, 600)
  await p.tap('.back >> text=First version')
  await pause(p, 600)
  check(
    'the first version comes back',
    (await p.locator('.front li').first().textContent()) !== 'My own words',
  )
  await p.locator('.front >> text=Use it').first().tap()
  await pause(p, 400)
  check('use it opens a chat', (await p.textContent('.who p')) === `Skill: ${names[0]}`)
  await p.tap('.examples button')
  await pause(p, 1900)
  const ask = await p.textContent('.mine')

  await go(p, 'drafts-chats')
  await p.tap('.chat-row')
  await pause(p, 400)
  check('history opens the right chat', (await p.textContent('.mine')) === ask)
  await go(p, 'drafts-chats')
  await p.tap('[aria-label^="Delete chat"]')
  check('a chat can be deleted', (await p.locator('.chat-row').count()) === 0)
  await p.tap('.toast >> text=Undo')
  check('and brought back', (await p.locator('.chat-row').count()) === 1)
  await go(p, 'drafts-work')
  await p.tap('.page-card')
  await pause(p, 300)
  check('past work opens in full', await p.isVisible('dialog .answer'))
  await p.tap('dialog >> text=Open chat')
  await pause(p, 400)
  check('and leads to its chat', (await p.textContent('.mine')) === ask)
  await p.context().close()
}

async function days(browser) {
  const p = await phone(browser)
  // Saved by the first version of Chela: everything must still be there.
  await p.evaluate(() => {
    const days = Array.from({ length: 30 }, (_, i) => ({
      title: `Old ${i + 1}`,
      doneOn: i ? null : '2026-12-20',
    }))
    const turns = [
      { id: 'a', ask: 'Old question', steps: null, status: 'done', answer: { text: 'Old answer' } },
    ]
    const old = {
      plan: { goal: 'GENAI', parts: ['A', 'B', 'C', 'D', 'E'], days },
      chats: { Study: turns, Assistant: [] },
      drafts: { Study: 'half', goal: 'next goal' },
      study: { subject: 'Heat', units: 'One', pyqs: '' },
      look: 'light',
      motion: 'full',
    }
    localStorage.clear()
    localStorage.setItem('chela.v1', JSON.stringify(old))
    Storage.prototype.setItem = () => {} // the page that closes now saves nothing more
  })
  await p.clock.install({ time: new Date('2026-12-23T22:00:00') })
  await p.reload()
  await p.clock.runFor(2500)
  check('evening greeting', /evening/.test(await p.textContent('h1')))
  await p.evaluate(() => (location.hash = 'chat-old-study'))
  await p.clock.runFor(700)
  check('an old chat is still there', (await p.textContent('.mine')) === 'Old question')
  check('old half-typed words too', (await p.inputValue('.type textarea')) === 'half')
  await p.evaluate(() => (location.hash = 'roadmap-first'))
  await p.clock.runFor(1500)
  check('old progress is still there', /^1 of 30/.test(await p.textContent('.roadmap header p')))
  await p.tap('.go >> text=Done')
  await p.clock.runFor(1500)
  check('after today is done, nothing more is asked', await p.isVisible('.go >> text=Undo'))
  await p.clock.fastForward('03:00:00')
  await p.clock.runFor(1000)
  await p.evaluate(() => (location.hash = 'roadmap'))
  await p.clock.runFor(1000)
  await p.touchscreen.tap(...(await logoSpot(p, 'GENAI')))
  await p.clock.runFor(800)
  const next = await p.textContent('dialog h3')
  check('after midnight the next day shows', next === 'Day 3: Old 3', next)
  await p.context().close()
}

async function quiet(browser) {
  const p = await phone(browser, { reducedMotion: 'reduce' })
  for (const id of ['home', 'agent-study', 'roadmap', 'roadmap-first', 'drafts', 'drafts-skills']) {
    await go(p, id, 1500)
    const moving = await p.evaluate(async () => {
      const shot = () =>
        [...document.querySelectorAll('.screen:not([hidden]) canvas')].map((c) => c.toDataURL()).join()
      let draws = 0
      const real = WebGLRenderingContext.prototype.drawArrays
      WebGLRenderingContext.prototype.drawArrays = function (...a) {
        draws++
        return real.apply(this, a)
      }
      const before = shot()
      await new Promise((r) => setTimeout(r, 400))
      WebGLRenderingContext.prototype.drawArrays = real
      const run = document
        .getAnimations()
        .filter((a) => a.playState === 'running' && a.timeline === document.timeline)
      return draws || before !== shot() || run.length
    })
    check(`calm: ${id} is still`, !moving, String(moving))
  }
  await go(p, 'roadmap')
  await p.locator('.stage-box button', { hasText: 'GENAI' }).dispatchEvent('click')
  await pause(p, 300)
  check('calm: a logo still opens', (await p.textContent('dialog h2')) === 'GENAI')
  await p.keyboard.press('Escape')
  await go(p, 'drafts')
  await p.locator('.stage-box button', { hasText: 'Past work' }).dispatchEvent('click')
  check('calm: a piece still opens', await waitFor(p, 'drafts-work'))
  await p.context().close()
}

// Inside another page that blocks real forms, like the private preview page. Everything must still send.
async function framed(browser) {
  const p = await phone(browser)
  await p.route('**/host', (r) =>
    r.fulfill({
      contentType: 'text/html',
      body: `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
        <body style="margin:0"><iframe src="/" sandbox="allow-scripts allow-same-origin"
        style="border:0;display:block;width:100vw;height:100vh"></iframe>`,
    }),
  )
  await p.evaluate(async () => {
    for (const w of await navigator.serviceWorker.getRegistrations()) await w.unregister()
  })
  await p.goto(`${URL}host`)
  await pause(p, 1900)
  const f = p.frames()[1]
  f.waitForTimeout = (ms) => p.waitForTimeout(ms)
  await f.evaluate(() => (location.hash = 'agent-study'))
  await pause(p, 700)
  await f.fill('.agent-panel textarea', 'Hello')
  await f.tap('.agent-panel .send')
  await pause(p, 500)
  check('locked page: a question is sent', (await f.textContent('.mine')) === 'Hello')
  await go(f, 'roadmap', 1200)
  for (const goal of ['Python', 'Physics']) {
    await p.touchscreen.tap(...(await logoSpot(f, 'New')))
    await pause(p, 600)
    await f.fill('dialog textarea', goal)
    await f.tap('text=Make roadmap')
    await pause(p, 1500)
  }
  check('locked page: roadmaps are made', (await planNames(f)).join() === 'New,GENAI,Python,Physics')
  await go(f, 'roadmap-first', 1000)
  await f.tap('[aria-label="Add blog link"]')
  await f.fill('.links-form input', 'example.com/notes')
  await f.tap('text=Save links')
  await pause(p, 300)
  check('locked page: a link is saved', await f.isVisible('[aria-label="Open blog"]'))
  await p.context().close()
}

// A phone that cannot make boxes taller by itself.
async function older(browser) {
  const p = await phone(browser, {}, () => {
    const real = CSS.supports.bind(CSS)
    CSS.supports = (...a) => a[0] !== 'field-sizing' && real(...a)
    addEventListener('DOMContentLoaded', () => {
      document.head.append(
        Object.assign(document.createElement('style'), {
          textContent: 'textarea { field-sizing: fixed !important }',
        }),
      )
    })
  })
  await go(p, 'agent-study', 900)
  const tall = async (text) => {
    await p.fill('.agent-panel textarea', text)
    return (await p.locator('.agent-panel textarea').boundingBox()).height
  }
  const [one, five] = [await tall('Hi'), await tall('A question that needs some lines. '.repeat(5))]
  check('older phone: the box grows', one < 60 && five > one + 60, `${one} ${five}`)
  const back = await tall('Hi')
  check('older phone: and gets small again', back === one, `${back} ${one}`)
  await p.context().close()
}

async function offline(browser) {
  const p = await phone(browser)
  await p.evaluate(() => navigator.serviceWorker.ready)
  await pause(p, 500)
  await p.context().setOffline(true)
  await p.reload()
  await pause(p, 1000)
  check('opens without internet', await p.isVisible('.home h1'))
  await go(p, 'drafts')
  check('the board works without internet', await p.isVisible('.stage'))
  await go(p, 'roadmap', 1200)
  await tapLogo(p, 'GENAI')
  check('roadmaps work without internet', await p.isVisible('dialog >> text=Open roadmap'))
  await p.context().setOffline(false)
  // Damaged saved data must not stop the app.
  await p.evaluate(() => {
    localStorage.setItem('chela.v1', '{broken')
    Storage.prototype.setItem = () => {} // the page that closes now saves nothing more
  })
  await go(p, 'home', 100)
  await p.reload()
  await pause(p, 800)
  check('damaged data starts fresh', await p.isVisible('.home h1'))
  await p.context().close()
}

const wrong = [400, { code: 400, error_code: 'invalid_credentials', msg: 'Invalid login credentials' }]

async function door(browser) {
  const inApp = (p) => p.isVisible('.home h1')
  const words = (p) => p.textContent('.problem')
  let server = (what, sent) => {
    if (what === 'password') return sent.password === 'right-password' ? [200, login()] : wrong
    if (what === 'recover') return [200, {}]
    if (what === 'logout') return [204, {}]
  }
  // Something saved before login came must still be there.
  const p = await phone(browser, { inside: false, answer: (...a) => server(...a) }, () => {
    if (!localStorage.getItem('chela.v1'))
      localStorage.setItem(
        'chela.v1',
        JSON.stringify({ version: 2, typing: { 'chat-home': 'kept' }, look: 'dark' }),
      )
  })
  const before = await p.evaluate(() => localStorage.getItem('chela.v1'))
  const look = async (name) => {
    const list = await faults(p)
    check(`login, ${name}`, !list.length, list.join(' | '))
    const c = await contrast(p)
    check(`login, ${name} contrast`, c[0] >= 4.5, c.join(' '))
  }
  check('login comes first', (await p.isVisible('text="to continue to Chela"')) && !(await inApp(p)))
  check('there is no Create account', !(await p.isVisible('text=/create|sign up/i')))
  await p.evaluate(() => (location.hash = 'drafts'))
  await pause(p, 300)
  check('an address does not open the app', !(await p.isVisible('.stage')))
  await p.evaluate(() => (location.hash = ''))
  await look('email')
  await p.tap('text="Next"')
  check('it asks for the whole email', /whole email/.test(await words(p)))
  await p.fill('[name=email]', ' me@example.com ')
  await p.press('[name=email]', 'Enter')
  await pause(p, 400)
  await look('password')
  check('the password box is ready', await p.evaluate(() => document.activeElement.name === 'password'))
  check(
    'the phone can save the password',
    await p.evaluate(() => {
      const [name, word] = ['username', 'current-password'].map((k) =>
        document.querySelector(`form [autocomplete=${k}]`),
      )
      return name?.value === 'me@example.com' && word?.type === 'password'
    }),
  )
  await p.fill('[name=password]', 'wrong-password')
  await p.tap('text="Log in"')
  await p.waitForSelector('.problem')
  check('a wrong password is refused', /not right/.test(await words(p)) && !(await inApp(p)))
  await p.tap('text=Show password')
  check('you can see the password', (await p.getAttribute('[name=password]', 'type')) === 'text')
  await look('wrong password')
  const real = server
  server = () => ['lost']
  await p.tap('text="Log in"')
  await p.waitForFunction(() => /does not answer/.test(document.querySelector('.problem')?.textContent))
  server = () => [540, 'paused']
  await p.tap('text="Log in"')
  await pause(p, 500)
  check('a paused project is explained', /not paused/.test(await words(p)))
  server = real
  await p.tap('text=Forgot password?')
  await pause(p, 300)
  await look('forgot')
  await p.tap('text="Send link"')
  await p.waitForSelector('text=a link is on its way')
  await look('link sent')
  await p.tap('text="Back to log in"')
  await p.fill('[name=password]', 'right-password')
  await p.press('[name=password]', 'Enter')
  await p.waitForSelector('.home h1')
  check(
    'saved things are untouched by login',
    (await p.evaluate(() => localStorage.getItem('chela.v1'))) === before,
  )
  await p.reload()
  await pause(p, 1200)
  check('you stay logged in', await inApp(p))
  check(
    'the password is not kept',
    !(await p.evaluate(() => JSON.stringify(localStorage))).includes('right-'),
  )

  // Log out: asks once more, and deletes nothing.
  await p.tap('[aria-label=Settings]')
  await p.tap('text="Log out"')
  check('log out asks once more', await p.isVisible('text=Your things stay on this phone'))
  await p.tap('text="Yes, log out"')
  await p.waitForSelector('text="to continue to Chela"')
  const after = await p.evaluate(() => [
    localStorage.getItem('chela.v1'),
    localStorage.getItem('chela.login'),
  ])
  check('log out keeps your things', JSON.parse(after[0]).typing['chat-home'] === 'kept')
  check('log out forgets the login', after[1] === null)
  await p.reload()
  await pause(p, 900)
  check('you stay logged out', !(await inApp(p)))
  await p.context().close()
}

// An old login that has to be made fresh. Only a clear "no" may close the door.
async function staying(browser) {
  const no = (error_code, status = 400) => [status, { code: status, error_code, msg: error_code }]
  const tries = [
    ['no connection', () => ['lost'], true],
    ['a paused project', () => [540, 'paused'], true],
    ['a busy server', () => [503, 'busy'], true],
    ['too many tries', () => no('over_request_rate_limit', 429), true],
    ['a changed key', () => [401, { message: 'Invalid API key' }], true],
    ['a fresh login', () => [200, login()], true],
    ['a login that was ended', () => no('refresh_token_not_found'), false],
  ]
  await Promise.all(
    tries.map(async ([name, answer, stays]) => {
      const p = await phone(browser, { inside: login(-9999), answer })
      check(`${name}: Chela opens at once`, await p.isVisible('.home h1'))
      await pause(p, 6000)
      check(`${name}: ${stays ? 'stays open' : 'asks to log in'}`, (await p.isVisible('.home h1')) === stays)
      await p.context().close()
    }),
  )
}

// The link in the "new password" email.
async function link(browser) {
  const answer = (what, sent) =>
    what === 'user'
      ? sent.password === 'my-old-password'
        ? [422, { code: 422, error_code: 'same_password', msg: 'same' }]
        : [200, login().user]
      : null
  const { access_token } = login()
  const start = `#access_token=${access_token}&expires_in=3600&refresh_token=r&token_type=bearer&type=recovery`
  const p = await phone(browser, { inside: false, answer, start })
  check('the email link asks for a new password', await p.isVisible('h1 >> text="New password"'))
  check('the link leaves the address', !(await p.evaluate(() => location.href)).includes('token'))
  await p.fill('input[type=password]', 'short')
  await p.tap('text="Save password"')
  check('a short password is refused', /12 letters/.test(await p.textContent('.problem')))
  await p.fill('input[type=password]', 'my-old-password')
  await p.tap('text="Save password"')
  await p.waitForSelector('text=That is your old password')
  const list = await faults(p)
  check('new password page', !list.length, list.join(' | '))
  await p.fill('input[type=password]', 'my-brand-new-password')
  await p.tap('text="Save password"')
  await p.waitForSelector('.home h1')
  await p.context().close()

  const old = '#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid'
  const q = await phone(browser, { inside: false, answer, start: old })
  check('an old link is explained', await q.isVisible('text="This link is too old"'))
  await q.tap('text="Continue"')
  check('then you can log in', await q.isVisible('text="to continue to Chela"'))
  // The link can also arrive while Chela is already open.
  await q.evaluate((h) => (location.hash = h), start)
  await q.waitForSelector('h1 >> text="New password"')
  await q.context().close()
}

// Online saving, on two phones with one online copy.
async function online(browser) {
  const server = (await import('./pretend.js')).makeServer()
  let down = false
  const answer = (what) => (down && what === 'sync_saved' ? [540, {}] : null)
  const line = (p) => p.textContent('dialog[open] .note >> nth=1')
  const settings = async (p) => {
    await p.tap('[aria-label=Settings]')
    await pause(p, 300)
    const words = await line(p)
    await p.tap('text=Close >> visible=true')
    return words
  }
  const until = async (name, f) => {
    for (let i = 0; i < 50; i++) {
      if (await f()) return check(name, true)
      await new Promise((done) => setTimeout(done, 200))
    }
    check(name, false)
  }

  // This phone was used before online saving came.
  const a = await phone(browser, { server, answer }, () => {
    if (localStorage.getItem('chela.v1')) return
    const days = Array.from({ length: 30 }, (_, i) => ({ title: `Topic ${i + 1}`, doneOn: null }))
    days[0].doneOn = '2026-12-20'
    const plan = (id, goal) => ({
      id,
      goal,
      prompt: 'My words',
      items: [],
      parts: ['a', 'b', 'c', 'd', 'e'],
      days,
    })
    localStorage.setItem(
      'chela.v1',
      JSON.stringify({
        version: 2,
        look: 'dark',
        planId: 'first',
        plans: [plan('first', 'GENAI'), plan('two', 'Physics')],
        typing: { 'agent-study': 'half a sentence' },
        skillEdits: { compare: 'My own way' },
      }),
    )
  })
  await until('things go online by themselves', () => server.rows.has('plan:two'))
  const rest = ({ sync, ...state }) => state
  const now = rest(await saved(a))
  check(
    'nothing on the phone changed',
    now.plans[0].days[0].doneOn === '2026-12-20' && now.plans.length === 2,
  )
  check('half-typed words stay on the phone', !JSON.stringify([...server.rows.values()]).includes('half a'))
  await until('Settings says it is online', async () => /^Saved online/.test(await settings(a)))

  // A new phone gets it all.
  let cut = false // no internet on the second phone
  const b = await phone(browser, {
    server,
    answer: (what) => (cut && what === 'sync_saved' ? ['lost'] : null),
  })
  await until('a new phone gets your roadmaps', async () => (await saved(b))?.plans.length === 2)
  await go(b, 'roadmap', 1200)
  check('and shows them', await b.isVisible('.stage-box >> text=Physics'))
  check('with your ticks', await b.isVisible('[aria-label^="Physics, 1 of 30"]'))
  check('and your skills', (await saved(b)).skillEdits.compare === 'My own way')
  check('and your look', (await b.getAttribute('html', 'data-theme')) === 'dark')

  // A change here is there when you open the other one.
  await go(a, 'agent-study', 900)
  await a.fill('.agent-panel textarea', 'Explain feedback')
  await a.tap('.agent-panel .send')
  await until('a chat goes online after its answer', () =>
    [...server.rows.values()].some((r) => r.data.turns?.[0].status === 'done'),
  )
  const show = (p) => p.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
  await show(b)
  await until('and is on the other phone', async () => (await saved(b)).chats.length === 1)
  const { id } = (await saved(b)).chats[0]
  await go(b, `chat-${id}`, 900)
  check('where you can read it', await b.isVisible('text=Explain feedback'))

  // No internet: Chela goes on, and sends it later.
  cut = true
  await b.fill('.type textarea', 'Second question')
  await b.tap('.type .send')
  await pause(b, 5200)
  check('it is not online yet', !JSON.stringify([...server.rows.values()]).includes('Second question'))
  await go(b, 'home', 500)
  check('Settings says it waits', /when there is internet/.test(await settings(b)))
  cut = false
  await b.evaluate(() => dispatchEvent(new Event('online')))
  await until('it goes online when the internet is back', () =>
    JSON.stringify([...server.rows.values()]).includes('Second question'),
  )

  // Deleted here, while it is open there.
  await go(b, `chat-${id}`, 900)
  await go(a, 'drafts-chats', 700)
  await a.tap('[aria-label^="Delete chat"]')
  await until('a deleted chat is deleted online', () => server.rows.get(`chat:${id}`).data.gone)
  await show(b)
  await until(
    'and leaves the other phone',
    async () => !(await saved(b)).chats.length && (await screen(b)) === 'home',
  )
  await a.tap('text="Undo"')
  await until('Undo brings it back online', () => server.rows.get(`chat:${id}`).data.turns)

  // Supabase is paused: nothing breaks, and nothing is lost.
  down = true
  await go(a, 'roadmap-first', 1700)
  await go(a, 'home', 300)
  await a.tap('[aria-label=Settings]')
  await a.tap('dialog >> text="Light"')
  await a.tap('dialog[open] >> text="Close"')
  await pause(a, 3800)
  check('a paused project does not disturb', await a.isVisible('.home h1'))
  await a.reload()
  await pause(a, 1000)
  down = false
  await until('it goes online later', () => server.rows.get('settings').data.look === 'light')

  // Log out sends the last changes first, and keeps everything here.
  await a.tap('[aria-label=Settings]')
  await a.tap('dialog >> text="Dark"')
  await a.tap('text="Log out"')
  await a.tap('text="Yes, log out"')
  await a.waitForSelector('text="to continue to Chela"')
  check('log out saves first', server.rows.get('settings').data.look === 'dark')
  check('log out deletes nothing', (await saved(a)).plans.length === 2)
  const names = [...server.rows.keys()].length
  await pause(a, 3500)
  check('nothing is sent after log out', [...server.rows.keys()].length === names)
  await a.context().close()
  await b.context().close()
}

;(async () => {
  const jobs = [
    online,
    door,
    staying,
    link,
    agents,
    study,
    adding,
    addingRoadmap,
    roadmaps,
    full,
    drafts,
    days,
    quiet,
    framed,
    older,
    offline,
  ].map((f) => [f.name, f])
  for (const [w, h, c] of [
    [360, 640, 'dark'],
    [360, 740, 'light'],
    [360, 800, 'dark'],
    [412, 915, 'light'],
  ])
    jobs.push([`${w}x${h}`, (browser) => sizes(browser, w, h, c)])
  const only = process.argv.slice(2)
  const list = jobs.filter(([name]) => !only.length || only.includes(name))
  const browser = await chromium.launch({
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  })
  // Two at a time: 3D is slow on a computer without a graphics chip.
  const worker = async () => {
    for (let job; (job = list.shift());) {
      const [name, run] = job
      await run(browser).catch((e) => check(name, false, e.message.replace(/\s+/g, ' ').slice(0, 400)))
    }
  }
  await Promise.all([worker(), worker()])
  await browser.close()
  console.log(problems ? `${problems} problems` : 'Everything passed')
  process.exit(problems ? 1 : 0)
})()
