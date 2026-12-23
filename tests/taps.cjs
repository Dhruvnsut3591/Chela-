// Opens the built app in a pretend phone and taps through it.
// First run: npm run build && npm run preview     Then: node tests/taps.cjs   (needs Playwright)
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
    for (const e of root.querySelectorAll('button, input:not([type=file]), textarea, .pick')) {
      const r = e.getBoundingClientRect()
      if (
        !r.width ||
        getComputedStyle(e).visibility === 'hidden' ||
        getComputedStyle(e).pointerEvents === 'none'
      )
        continue
      const name = e.getAttribute('aria-label') || e.textContent.trim() || e.placeholder
      const tall = e.closest('.switch') ? e.closest('.switch').getBoundingClientRect().height : r.height
      if (tall < 47.5 || r.width < 47.5) out.push(`small: ${name} ${r.width | 0}x${r.height | 0}`)
      if (r.left < -1 || r.right > innerWidth + 1) out.push(`cut off: ${name}`)
      if (e.tagName === 'BUTTON' && !e.matches('.core, .day') && e.scrollWidth > e.clientWidth + 1)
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

async function phone(browser, options = {}) {
  const context = await browser.newContext({
    viewport: { width: 360, height: 740 },
    hasTouch: true,
    isMobile: true,
    colorScheme: 'dark',
    ...options,
  })
  const p = await context.newPage()
  p.setDefaultTimeout(5000)
  p.on('pageerror', (e) => check('script error', false, e.message))
  p.on('console', (m) => m.type() === 'error' && check('console error', false, m.text()))
  await p.goto(URL)
  await pause(p, 1700)
  return p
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
  await p.tap('.open-agents')
  await pause(p, 900)
  await look('orbit', true)
  await p.tap('[data-a=Content]')
  await pause(p, 900)
  await look('content dots', true)
  await p.tap('[aria-label=Settings]')
  await pause(p, 300)
  await look('settings')
  await p.tap('text=Close >> visible=true')
  for (const id of ['study', 'assistant', 'roadmap', 'skills']) {
    await p.evaluate((h) => (location.hash = h), id)
    await pause(p, 500)
    await look(id, id === 'roadmap')
  }
  await p.context().close()
}

async function home(browser) {
  const p = await phone(browser)
  check('robot opens the orbit', (await p.locator('.agents.on').count()) === 0)
  await p.tap('.core')
  await pause(p, 900)
  check('orbit is open', (await p.locator('.agents.on').count()) === 1)
  await p.tap('[data-a=Coding]')
  await pause(p, 700)
  await p.tap('.tools button')
  check('other agents say they come later', /next part/.test(await p.textContent('.toast')))
  await p.tap('.open-agents')
  await pause(p, 600)
  await p.tap('.open-agents')
  await pause(p, 600)

  const task = await p.textContent('.task')
  await p.tap('text=Free')
  check('a free day changes the task', (await p.textContent('.task')) !== task)
  await p.tap('.go .big')
  await pause(p, 1500)
  check('done counts the day', /^1 of 30/.test(await p.textContent('.meta')), await p.textContent('.meta'))
  await p.reload()
  await pause(p, 1500)
  check('done stays after a refresh', /^1 of 30/.test(await p.textContent('.meta')))
  check(
    'day type stays after a refresh',
    (await p.getAttribute('.switch button:nth-child(2)', 'aria-pressed')) === 'true',
  )
  await p.tap('.go .big')
  check('undo', /^0 of 30/.test(await p.textContent('.meta')))

  await p.fill('.ask input', 'What should I do today?')
  await p.tap('.ask button')
  await pause(p, 500)
  check('ask anything opens the assistant', (await screen(p)) === 'assistant')
  check('the question is already sent', (await p.textContent('.mine')) === 'What should I do today?')
  await pause(p, 1500)
  check('the assistant knows today', /Day 1: What GenAI is/.test(await p.textContent('.answer')))
  await p.tap('[aria-label=Back]')
  await pause(p, 500)
  check('back goes home', (await screen(p)) === 'home')
  await p.tap('[aria-label=Settings]')
  await p.tap('dialog >> text=Light')
  check('light look', (await p.evaluate(() => document.documentElement.dataset.theme)) === 'light')
  await p.goBack().catch(() => {})
  await p.context().close()
}

async function study(browser) {
  const p = await phone(browser)
  await p.tap('.open-agents')
  await pause(p, 800)
  await p.tap('[data-a=Study]')
  await pause(p, 800)
  await p.tap('.tools button:nth-child(1)')
  await pause(p, 500)
  check('small dot opens its panel', await p.isVisible('dialog >> text=Your syllabus'))
  await p.fill('dialog input', 'Thermodynamics')
  await p.fill('dialog textarea', 'Heat\nWork')
  await p.tap('dialog >> text=Close')
  await pause(p, 200)
  check('subject shows in the chat', /Thermodynamics, 2 units/.test(await p.textContent('.who')))
  await p.tap('.examples button')
  await pause(p, 300)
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
  await p.tap('text=Clear')
  check('clear empties the chat', (await p.locator('.mine').count()) === 0)
  await p.tap('.toast >> text=Undo')
  check('undo brings it back', (await p.locator('.mine').count()) === 4)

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

async function roadmap(browser) {
  const p = await phone(browser)
  await p.tap('nav button:nth-child(2):visible')
  await pause(p, 600)
  await p.tap('[aria-label^="Day 3,"]')
  check('a day shows its topic', (await p.textContent('.card h2')) === 'What tokens are')
  await p.tap('text=Go to today')
  await pause(p, 500)
  await p.tap('.card .big')
  await pause(p, 800)
  check('done on the roadmap', /1 of 30/.test(await p.textContent('.roadmap header')))
  await p.fill('.goal input', 'Fluid mechanics')
  await p.tap('text=Make plan')
  await pause(p, 300)
  check('asks before losing progress', await p.isVisible('text=Change your goal?'))
  await p.tap('dialog >> text=Keep GENAI')
  check('keep', (await p.textContent('.roadmap h1')).startsWith('GENAI'))
  await p.tap('text=Make plan')
  await p.tap('dialog >> text=Start Fluid mechanics')
  await pause(p, 300)
  check('new plan', (await p.textContent('.roadmap h1')).startsWith('Fluid mechanics'))
  check('no invented topics', (await p.textContent('.card h2')) === 'Topic 1')
  await p.tap('.toast >> text=Undo')
  check('undo gives the old plan back', /1 of 30/.test(await p.textContent('.roadmap header')))
  await p.tap('nav button:nth-child(1):visible')
  await pause(p, 400)
  check('home agrees', /^1 of 30/.test(await p.textContent('.meta')))
  await p.context().close()
}

async function days(browser) {
  const p = await phone(browser)
  await p.clock.install({ time: new Date('2026-12-23T22:00:00') })
  await p.reload()
  await p.clock.runFor(2500)
  await p.tap('.go .big')
  await p.clock.runFor(2000)
  check('evening greeting', /evening/.test(await p.textContent('h1')))
  await p.clock.fastForward('03:00:00')
  await p.clock.runFor(1000)
  check(
    'after midnight the next task shows',
    /Day 2/.test(await p.textContent('.meta')),
    await p.textContent('.meta'),
  )
  await p.evaluate(() => {
    const s = JSON.parse(localStorage.getItem('chela.v1'))
    s.plan.days.forEach((d) => (d.doneOn = '2026-01-01'))
    localStorage.setItem('chela.v1', JSON.stringify(s))
  })
  await p.reload()
  await p.clock.runFor(2000)
  check('finished plan', /finished/.test(await p.textContent('main h2')))
  await p.tap('text=New goal')
  await p.clock.runFor(1000)
  check('finished plan opens the roadmap', (await screen(p)) === 'roadmap')
  await p.context().close()
}

async function quiet(browser) {
  const p = await phone(browser, { reducedMotion: 'reduce' })
  for (const id of ['home', 'study', 'roadmap']) {
    await p.evaluate((h) => (location.hash = h), id)
    await pause(p, 500)
    const moving = await p.evaluate(async () => {
      const shot = () =>
        [...document.querySelectorAll('.screen:not([hidden]) canvas')].map((c) => c.toDataURL()).join()
      const before = shot()
      await new Promise((r) => setTimeout(r, 400))
      return before !== shot() || document.getAnimations().some((a) => a.playState === 'running')
    })
    check(`calm: ${id} is still`, !moving)
  }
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
  await p.context().setOffline(false)
  // Damaged saved data must not stop the app.
  await p.evaluate(() => localStorage.setItem('chela.v1', '{broken'))
  await p.reload()
  await pause(p, 800)
  check('damaged data starts fresh', await p.isVisible('.home h1'))
  await p.context().close()
}

;(async () => {
  const browser = await chromium.launch()
  const jobs = [home, study, roadmap, days, quiet, offline].map((f) => [f.name, () => f(browser)])
  for (const [w, h, c] of [
    [360, 640, 'dark'],
    [360, 740, 'light'],
    [360, 800, 'dark'],
    [412, 915, 'light'],
  ])
    jobs.push([`${w}x${h}`, () => sizes(browser, w, h, c)])
  await Promise.all(
    jobs.map(([name, run]) =>
      run().catch((e) => check(name, false, e.message.replace(/\s+/g, ' ').slice(0, 400))),
    ),
  )
  await browser.close()
  console.log(problems ? `${problems} problems` : 'Everything passed')
  process.exit(problems ? 1 : 0)
})()
