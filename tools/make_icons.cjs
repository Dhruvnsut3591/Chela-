// Makes the app icons: the dot robot, with fewer and bigger dots so it is clear when small.
// Run: node tools/make_icons.cjs   (needs Playwright)
const { chromium } = require('playwright')
const { writeFileSync } = require('fs')

const INK = '#EEF6F6'
const TEAL = '#45CFC6'
const BG = '#080A10'
const dot = (x, y, r, fill, o = 1) =>
  `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${fill}" opacity="${o.toFixed(2)}"/>`

function robot() {
  let out = ''
  const rows = 13
  for (let r = 0; r < rows; r++) {
    const up = ((r + 0.5) / rows) * Math.PI - Math.PI / 2
    const y = Math.sin(up) * 150
    const wide = Math.pow(Math.cos(up), 0.7) * 128
    const n = Math.max(3, Math.round(wide / 11.5))
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) / n) * Math.PI - Math.PI / 2
      const x = Math.sin(a) * wide
      if (Math.abs(x) < 98 && y > -52 && y < 32) continue // the visor
      const light = Math.max(0, (-x / 128) * 0.45 - (y / 150) * 0.4 + Math.cos(a) * 0.6)
      out += dot(256 + x, 256 + y, 5.2 + light * 3, light < 0.34 ? TEAL : INK, 0.45 + light * 0.75)
    }
  }
  out += `<rect x="158" y="203" width="196" height="86" rx="40" fill="${BG}" stroke="${INK}" stroke-width="9"/>`
  for (const x of [206, 280]) out += `<rect x="${x}" y="222" width="26" height="48" rx="13" fill="${INK}"/>`
  return out
}

const icon = (scale, corner) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="${corner}" fill="${BG}"/><g transform="translate(256 256) scale(${scale}) translate(-256 -256)">${robot()}</g></svg>`

;(async () => {
  const browser = await chromium.launch()
  const page = await browser.newPage()
  const save = async (name, size, svg) => {
    await page.setViewportSize({ width: size, height: size })
    await page.setContent(`<style>body{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${svg}`)
    await page.screenshot({ path: `public/${name}.png`, omitBackground: true })
  }
  writeFileSync('public/icon.svg', icon(1.32, 112))
  await save('icon-192', 192, icon(1.32, 112))
  await save('icon-512', 512, icon(1.32, 112))
  await save('icon-180', 180, icon(1.3, 0)) // iPhones round the corners themselves
  await save('icon-mask-512', 512, icon(1.08, 0)) // Android cuts this one into its own shape
  await browser.close()
})()
