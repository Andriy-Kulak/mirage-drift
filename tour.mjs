import { mkdirSync } from 'node:fs'
mkdirSync('proof', { recursive: true })
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-gpu'],
})
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (e) => {
    if (e.type() === 'error') errors.push(e.text())
  })
  await page.goto(process.env.BASE || 'http://localhost:5187')
  await page.waitForFunction(() => window.ready)
  const shot = async (name) => page.screenshot({ path: 'proof/' + name + '.jpg', quality: 95 })
  await page.waitForTimeout(1000)
  await shot('start')
  await page.keyboard.press('m')
  await page.keyboard.press('Escape')
  await shot('pause')
  await page.getByText('Resume flight').click()
  await page.keyboard.press('f')
  let start = Date.now(),
    prev = -1,
    times = 0
  while (Date.now() - start < 55000) {
    const x = await page.locator('#count').textContent()
    if (prev !== x) {
      console.log('collected', x, 'time', Date.now() - start)
      times = 0
      prev = x
    }
    if (x === '5') break
    if ([1, 4, 8, 12].includes(times)) await shot('leg' + x + '-' + times)
    times++
    await page.waitForTimeout(440)
  }
  await page.getByText('Keep exploring').waitFor({ timeout: 4500 })
  await shot('win')
  await page.getByText('Keep exploring').click()
  await page.keyboard.press('Escape')
  await page.getByText('Restart journey').click()
  assert.equal(await page.locator('#count').textContent(), '0')
  await page.keyboard.down('w')
  await page.waitForFunction(() => document.querySelector('#count').textContent === '1', null, {
    timeout: 8500,
  })
  await page.keyboard.up('w')
  assert.deepEqual(errors, [])
  console.log('Manual flight, auto flight, pause, restart and free flight passed')
} finally {
  await browser.close()
}
