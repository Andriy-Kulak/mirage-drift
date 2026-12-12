import { mkdirSync } from 'node:fs'
mkdirSync('proof', { recursive: true })
import { chromium } from 'playwright'
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--ignore-gpu-blocklist', '--enable-gpu'],
})
const page = await browser.newPage({ viewport: { width: 1512, height: 945 }, deviceScaleFactor: 2 })
page.on('pageerror', (e) => console.log(e))
await page.goto(process.env.BASE || 'http://localhost:5187')
await page.waitForFunction(() => window.ready)
console.log(
  await page.evaluate(async () => {
    let arr = [],
      start = performance.now(),
      prev = start
    while (prev - start < 4000) {
      const now = await new Promise(requestAnimationFrame)
      arr.push(now - prev)
      prev = now
    }
    let n = arr.length
    return { fps: (n * 1e3) / (prev - start), dt: arr.sort((a, b) => a - b)[Math.floor(n * 0.9)] }
  }),
)
await page.screenshot({ path: 'proof/retina.jpg', quality: 92, scale: 'css' })
await browser.close()
