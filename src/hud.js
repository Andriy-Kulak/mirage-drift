import { stops } from './world.js'
const marks = `<svg viewBox="0 0 64 56" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
<path d="M32 3l4 12-4 7-4-7zM32 51l5-11-5-6-5 6z" fill="currentColor" stroke="none"/>
<path d="M32 27C22 13 12 16 2 10c3 11 5 15 16 18-5 0-8 2-10 5 7 8 15 7 24-3 9 10 17 11 24 3-2-3-5-5-10-5 11-3 13-7 16-18-10 6-20 3-30 17z"/>
<path d="M5 16l20 10-12-3m46-7L39 26l12-3M14 34l11-4-6 5m31-1-11-4 6 5"/>
<circle cx="32" cy="28" r="2" fill="currentColor"/><path d="M28 17Q18 7 22 6m14 11Q46 7 42 6"/></svg>`
const soundIcon = (on) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9v6h4l5 4V5L7 9Z"/>${on ? '<path d="M16 9q3 3 0 6M18.8 6q6 6 0 12"/>' : '<path d="M16 10l5 5m0-5-5 5"/>'}</svg>`
const icon = `<svg viewBox="0 0 34 48" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="1" y="1" width="32" height="46" rx="3" fill="#110e21" fill-opacity=".78"/><path d="M8 5H5v4m21-4h3v4M8 43H5v-4m21 4h3v-4M17 10l3 10 6 4-6 4-3 10-3-10-6-4 6-4z"/><circle cx="17" cy="24" r="2" fill="currentColor"/></svg>`
const controls = `<span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> Fly</span><span><kbd>Space</kbd> Rise</span><span><kbd>C</kbd> Dive</span><span><kbd>Shift</kbd> Boost</span>`
const $ = (s) => document.querySelector(s)
export function hud(actions) {
  const root = $('#hud')
  root.innerHTML = `<section id="overlay">
 <div id="zone">${marks}<div><small>Mirage Drift</small><div id="area">The Velvet Strip</div></div></div>
 <div id="compass"><canvas width="840" height="118"></canvas></div>
 <div id="icons"><button id="mute" title="Sound (M)" aria-label="Toggle sound">${soundIcon(true)}</button><button id="pause" title="Pause (Esc)" aria-label="Pause"><svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg></button></div>
 <div id="progress"><div id="cards">${[0, 1, 2, 3, 4].map((i) => '<i style="--i:' + i + '">' + icon + '</i>').join('')}</div><div><small>Arcana</small><strong id="count">0</strong><em> / 5</em></div></div>
 <div id="keys">${controls}<span><kbd>F</kbd> Tour</span></div>
 <div id="touch"><div id="stick"><i></i></div><button aria-label="Rise" data-key="Space">↑</button><button aria-label="Dive" data-key="KeyC">↓</button><button aria-label="Boost" data-key="ShiftLeft">»</button></div>
 <div id="cue"></div><div id="toast" role="status"></div>
 </section>
 <div id="menu" hidden><div class="panel">${marks}<small id="reason">Flight paused</small><h1>Mirage Drift</h1>
 <p id="task">Guide Nix and Morrow through five golden rings.<br>Follow the diamond to recover each lost Arcana.</p>
 <div id="bindings">${controls}<span><kbd>F</kbd> Auto flight</span><span><kbd>Drag</kbd> Steer</span><span><kbd>H</kbd> Hide HUD</span><span><kbd>M</kbd> Sound</span></div>
 <div id="touchHelp">Drag the left stick to fly and steer. Use the arrows to rise, dive and boost.</div>
 <button id="go">Resume flight</button><button id="pilot">Toggle auto flight</button><button id="reset">Restart journey</button>
 </div></div>`
  $('#pause').onclick = actions.pause
  $('#mute').onclick = actions.mute
  $('#go').onclick = actions.pause
  $('#reset').onclick = actions.reset
  const c = $('#compass canvas').getContext('2d'),
    cue = $('#cue'),
    area = $('#area')
  const headings = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
  function compass(yaw, delta) {
    c.setTransform(2, 0, 0, 2, 420, 0)
    c.clearRect(-210, 0, 420, 59)
    c.textAlign = 'center'
    c.font = '700 11px Manrope'
    const deg = (yaw * 180) / Math.PI
    for (let j = Math.floor(deg / 5) - 20; j < deg / 5 + 21; j++) {
      const x = (5 * j - deg) * 2.18
      c.fillStyle = 'rgba(255,244,218,' + Math.max(0, 1 - (x / 206) ** 2) + ')'
      c.fillRect(x, 23, j % 9 ? 1 : 1.6, j % 9 ? (j % 3 ? 4 : 7) : 10)
      if (!(j % 9)) c.fillText(headings[(((j / 9) % 8) + 8) % 8], x, 16)
    }
    c.fillStyle = '#ffe4a3'
    c.beginPath()
    c.moveTo(0, 31)
    c.lineTo(-4, 38)
    c.lineTo(4, 38)
    c.fill()
    if (delta !== null) {
      let x = Math.min(198, Math.max(-198, delta * 125))
      c.translate(x, 45)
      c.rotate(Math.PI / 4)
      c.strokeStyle = '#ffde89'
      c.lineWidth = 1.4
      c.strokeRect(-4.9, -4.9, 9.8, 9.8)
      c.fillStyle = '#ffcc65'
      c.fillRect(-2.4, -2.4, 4.8, 4.8)
    }
  }
  let areaIndex = 0
  return {
    update(yaw, pos, gate, moving) {
      const dest = gate?.point
      const angle = dest ? Math.atan2(dest.x - pos.x, pos.z - dest.z) - yaw : 0
      const delta = Math.atan2(Math.sin(angle), Math.cos(angle))
      compass(yaw, dest ? delta : null)
      let nearest = areaIndex,
        dist = Infinity
      stops.forEach((d, i) => {
        let r = Math.hypot(pos.x - d[2], pos.z - d[4]) - (areaIndex === i ? 5 : 0)
        if (r < dist) {
          dist = r
          nearest = i
        }
      })
      if (nearest !== areaIndex) {
        areaIndex = nearest
        area.textContent = stops[areaIndex][0]
        area.animate(
          [
            { opacity: 0, transform: 'translateY(4px)' },
            { opacity: 1, transform: 'none' },
          ],
          500,
        )
      }
      $('#keys').classList.toggle('faded', moving)
      let txt = ''
      if (dest) {
        let dy = dest.y - pos.y,
          d = Math.round(dest.distanceTo(pos))
        if (Math.abs(delta) > 0.71) txt = (delta < 0 ? '‹  ' : '') + d + ' m' + (delta > 0 ? '  ›' : '')
        else if (Math.abs(dy) > 4 && d < 39) txt = dy > 0 ? '↑  Rise' : '↓  Dive'
      }
      cue.className = delta < -0.71 ? 'left' : delta > 0.71 ? 'right' : 'mid'
      if (txt !== cue.textContent) cue.textContent = txt
    },
    score(gates) {
      $('#count').textContent = gates.filter((g) => g.found).length
      document.querySelectorAll('#cards i').forEach((el, i) => el.classList.toggle('lit', gates[i].found))
    },
    toast(label, subtitle) {
      const el = $('#toast')
      el.getAnimations().forEach((a) => a.cancel())
      el.innerHTML = '<small>' + subtitle + '</small>' + label
      el.animate(
        [
          { opacity: 0, transform: 'translateY(10px)' },
          { opacity: 1, offset: 0.15, transform: 'none' },
          { opacity: 1, offset: 0.7 },
          { opacity: 0, transform: 'translateY(-10px)' },
        ],
        { duration: 2600 },
      )
    },
    sound(enabled) {
      $('#mute').innerHTML = soundIcon(enabled)
      $('#mute').setAttribute('aria-pressed', String(enabled))
    },
    toggle() {
      root.classList.toggle('hidden')
    },
    menu(show, win) {
      $('#menu').hidden = !show
      $('#overlay').hidden = show
      $('#reason').textContent = win ? 'Five Arcana recovered' : 'Flight paused'
      $('h1').textContent = win ? 'The Last Mirage' : 'Mirage Drift'
      $('#task').innerHTML = win
        ? 'The sky remembers its stars.<br>Nix and Morrow can now roam the reef freely.'
        : 'Guide Nix and Morrow through five golden rings.<br>Follow the diamond to recover each lost Arcana.'
      $('#pilot').style.display = win ? 'none' : ''
      $('#go').textContent = win ? 'Keep exploring' : 'Resume flight'
    },
  }
}
