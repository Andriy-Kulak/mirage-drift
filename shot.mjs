import { mkdirSync } from 'node:fs'
mkdirSync('proof', { recursive: true })
import { chromium } from 'playwright'
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-gpu'],
})
const page = await browser.newPage({
  viewport: { width: Number(process.env.W) || 1440, height: Number(process.env.H) || 900 },
})
page.on('pageerror', (e) => console.log(e))
page.on('console', (e) => console.log(e.type(), e.text().slice(0, 2400)))
await page.goto(process.env.BASE || 'http://localhost:5187')
await page.waitForFunction(() => window.ready, null, { timeout: 25000 })
await page.waitForTimeout(900)
await page.screenshot({ path: 'proof/' + (process.argv[2] || 'view') + '.jpg', quality: 94 })
console.log(
  await page.evaluate(() => {
    const gl = document.querySelector('canvas').getContext('webgl2')
    return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
  }),
)
await browser.close()
