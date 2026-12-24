// Takes the real app screenshots for the course. It uses a pretend login and a pretend online copy,
// the same way tests/taps.cjs does, so it never touches Dhruv's own account or data.
// First: npm run build && npm run preview     Then: node docs/course/shots.cjs
const { chromium } = require('playwright')
const path = require('path')
const OUT = path.join(__dirname, 'images')
const URL_ = process.env.APP_URL || 'http://localhost:4173/'
const pause = (p, ms) => p.waitForTimeout(ms)
const login = {
  access_token: ['{"alg":"HS256","typ":"JWT"}', '{"sub":"me","exp":4102444800}', 'not signed']
    .map((x) => Buffer.from(x).toString('base64url')).join('.'),
  refresh_token: 'pretend', token_type: 'bearer', expires_in: 4e8,
  expires_at: Math.round(Date.now() / 1000) + 4e8,
  user: { id: 'me', aud: 'authenticated', email: 'you@example.com', app_metadata: {}, user_metadata: {} },
}
async function phone(browser, { inside = true, scheme = 'light' } = {}) {
  const server = (await import('../../tests/pretend.js')).makeServer()
  const c = await browser.newContext({
    viewport: { width: 390, height: 800 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true,
    colorScheme: scheme, timezoneId: 'Asia/Kolkata',
  })
  if (inside) await c.addInitScript((t) => localStorage.getItem('chela.login') || localStorage.setItem('chela.login', t), JSON.stringify(login))
  await c.route('https://*.supabase.co/**', (r) => {
    const what = new URL(r.request().url()).pathname.split('/').pop()
    const ok = what === 'sync_saved'
    r.fulfill({ status: ok ? 200 : 599, json: ok ? server.sync(r.request().postDataJSON()) : {}, headers: { 'access-control-allow-origin': '*' } })
  })
  const p = await c.newPage()
  p.setDefaultTimeout(8000)
  p.on('pageerror', (e) => console.log('page error', e.message))
  await p.goto(URL_)
  await pause(p, 6500)
  return p
}
const snap = (p, name) => p.screenshot({ path: path.join(OUT, name + '.jpg'), type: 'jpeg', quality: 82 })
const go = async (p, where, ms = 2200) => { await p.evaluate((h) => (location.hash = h), where); await pause(p, ms) }

;(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] })
  let p = await phone(browser)
  await snap(p, 'home')
  await p.tap('.open-agents'); await pause(p, 6000); await snap(p, 'agents')
  await go(p, 'agent-content', 3000); await snap(p, 'agent')
  await p.tap('.tools button >> text=Scripts'); await pause(p, 1200); await snap(p, 'skill-chat')
  await p.tap('.examples button'); await pause(p, 600); await snap(p, 'thinking')
  await pause(p, 2600); await snap(p, 'answer')
  await p.tap('.kit button >> text=See skill'); await pause(p, 700); await snap(p, 'skill-edit')
  await p.keyboard.press('Escape'); await pause(p, 400)
  await go(p, 'agent-study', 2500)
  await p.tap('.agent-panel .plus'); await pause(p, 500); await snap(p, 'plus')
  await p.tap('.agent-panel .plus'); await pause(p, 200)
  await p.fill('.agent-panel textarea', 'Make a revision plan')
  await p.tap('.agent-panel .send'); await pause(p, 3500); await snap(p, 'study-answer')
  await p.tap('.kit button >> nth=0'); await pause(p, 600); await snap(p, 'syllabus')
  await p.keyboard.press('Escape'); await pause(p, 300)
  // Roadmaps
  await go(p, 'roadmap', 3500)
  const tapLogo = async (name) => { await p.locator('.stage-box button', { hasText: name }).first().dispatchEvent('click'); await pause(p, 1500) }
  for (const words of ['I want to learn control systems for my exam', 'Learn Python from zero, one hour a day']) {
    await tapLogo('New')
    await p.fill('dialog textarea', words); await pause(p, 900)
    if (/Python/.test(words)) await snap(p, 'new-roadmap')
    await p.tap('text=Make roadmap'); await pause(p, 2600)
  }
  await pause(p, 2500); await snap(p, 'orbit')
  await tapLogo('GENAI'); await snap(p, 'panel')
  await p.tap('text=Open roadmap'); await pause(p, 3200); await snap(p, 'path')
  await p.tap('.go .big.main'); await pause(p, 1800); await snap(p, 'path-done')
  await p.tap('[aria-label="Add blog link"]'); await pause(p, 600)
  await p.fill('dialog input >> nth=0', 'not a link'); await p.tap('text=Save links'); await pause(p, 500); await snap(p, 'links')
  await p.keyboard.press('Escape'); await pause(p, 300)
  await go(p, 'drafts', 3500); await snap(p, 'drafts')
  await go(p, 'drafts-skills', 1800); await snap(p, 'skills')
  await go(p, 'drafts-chats', 1500); await snap(p, 'chats')
  await p.locator('[aria-label^="Delete chat"]').first().tap(); await pause(p, 500); await snap(p, 'undo')
  await p.tap('.toast button'); await pause(p, 400)
  await go(p, 'drafts-work', 1500); await snap(p, 'work')
  await go(p, 'home', 5500)
  await p.tap('[aria-label=Settings]'); await pause(p, 700); await snap(p, 'settings')
  await p.context().close()
  // Dark look
  p = await phone(browser, { scheme: 'dark' }); await snap(p, 'home-dark'); await go(p, 'drafts', 3500); await snap(p, 'drafts-dark'); await p.context().close()
  // Login
  p = await phone(browser, { inside: false }); await snap(p, 'login-email')
  await p.fill('input[type=email]', 'you@example.com'); await p.tap('text=Next'); await pause(p, 900); await snap(p, 'login-password')
  await p.tap('text=Forgot password?'); await pause(p, 700); await snap(p, 'login-forgot')
  await browser.close()
})().catch((e) => { console.error(e); process.exit(1) })
