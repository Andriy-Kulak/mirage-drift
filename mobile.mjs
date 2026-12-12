import { mkdirSync } from 'node:fs'
mkdirSync('proof', { recursive: true })
import { chromium, webkit } from 'playwright'
import assert from 'node:assert/strict'
const safari = process.env.WEBKIT
const browser = safari
  ? await webkit.launch()
  : await chromium.launch({
      channel: 'chrome',
      headless: true,
      args: ['--ignore-gpu-blocklist', '--enable-gpu'],
    })
try {
  const page = await browser.newPage({
    viewport: { width: 393, height: 852 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
  })
  const issues = []
  page.on('pageerror', (e) => {
    issues.push(e.message)
    console.log(e.message)
  })
  page.on('console', (e) => {
    if (e.type() === 'error') {
      issues.push(e.text())
      console.log(e.text().slice(0, 2000))
    }
  })
  await page.goto(process.env.BASE || 'http://localhost:5187')
  await page.waitForFunction(() => window.ready, null, { timeout: 12000 })
  const shot = async (name) =>
    page.screenshot({ path: 'proof/' + (safari ? 'wk' : '') + name + '.jpg', scale: 'css', quality: 95 })
  await page.waitForTimeout(850)
  await shot('portrait')
  const controls = page.locator('#game, #count, #progress em, #stick, #stick i, #touch button, #icons button')
  const selectable = await controls.evaluateAll((elements) =>
    elements
      .filter((el) => {
        const style = getComputedStyle(el)
        return (
          (style.webkitUserSelect || style.userSelect) !== 'none' ||
          (CSS.supports('-webkit-touch-callout', 'none') && style.webkitTouchCallout !== 'none')
        )
      })
      .map((el) => el.id || el.getAttribute('aria-label') || el.tagName),
  )
  assert.deepEqual(selectable, [], 'Flight controls and score must resist long-press selection')
  await page.locator('#pause').tap()
  await shot('phonepause')
  await page.locator('#go').tap()
  await page.setViewportSize({ width: 852, height: 393 })
  await page.waitForTimeout(650)
  await shot('landscape')
  await page.locator('#mute').tap()
  if (!safari) {
    const client = await page.context().newCDPSession(page)
    const b = await page.locator('#stick').boundingBox()
    const a = await page.locator('[data-key=ShiftLeft]').boundingBox()
    const move = (type, points) => client.send('Input.dispatchTouchEvent', { type, touchPoints: points })
    const points = [
      { x: Math.round(b.x + 47), y: Math.round(b.y + 7), id: 1 },
      { x: Math.round(a.x + 25), y: Math.round(a.y + 25), id: 2 },
    ]
    await move('touchStart', points)
    await page.waitForFunction(() => document.querySelector('#count').textContent === '1', null, {
      timeout: 8000,
    })
    assert.equal(await page.evaluate(() => getSelection().isCollapsed), true)
    await move('touchEnd', [])
    await shot('boost')
  }
  assert.deepEqual(issues, [])
  console.log('Mobile checks passed')
} finally {
  await browser.close()
}
