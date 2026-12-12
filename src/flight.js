import * as T from 'three'
import { V, sin, cos } from './art.js'
import { stops } from './world.js'
import { sound } from './sound.js'
import { hud } from './hud.js'

export function flight(canvas, camera, rider, objects, land, effects) {
  const pos = V(0, 8, 62),
    { gates } = objects,
    keys = new Set(),
    music = sound()
  const ui = hud({ pause, mute, reset }),
    cam = V(),
    fwd = V(),
    delta = V()
  const clamp = T.MathUtils.clamp,
    damp = T.MathUtils.damp
  let paused = false,
    won = false,
    started = false,
    route = 0,
    bank = 0,
    speed = 0,
    rise = 0,
    yaw = 0,
    view = 0,
    orbit = 0,
    steer = 0,
    drive = 0
  let atEdge = false,
    flash = 0,
    boost = 0,
    completion = 0,
    idle = 0,
    autoplay = false,
    drag = null,
    pitch = 0
  const palette = [
    [1, 1, 1],
    [0.53, 0.98, 1.5],
    [1.39, 1.01, 0.57],
    [0.72, 0.78, 1.28],
    [1.25, 0.84, 0.8],
  ]
  const angle = (x) => Math.atan2(sin(x), cos(x))
  function release() {
    keys.clear()
    drive = steer = 0
    drag = null
    stickKnob.style.transform = 'none'
  }
  function pause() {
    paused = !paused
    release()
    ui.menu(paused, won)
    music.update(0, paused)
  }
  function mute() {
    ui.sound(music.toggle())
  }
  function reset() {
    release()
    pos.set(0, 8, 62)
    paused = won = started = autoplay = false
    route =
      bank =
      speed =
      rise =
      yaw =
      view =
      steer =
      drive =
      flash =
      boost =
      completion =
      idle =
      orbit =
      pitch =
        0
    gates.forEach((g) => {
      g.found = false
      g.p.scale.setScalar(1)
    })
    ui.score(gates)
    ui.menu(false, false)
  }
  function pilot() {
    autoplay = !autoplay && !won
    if (autoplay) ui.toast('Follow the light', 'Auto flight · steer to take over')
  }
  document.querySelector('#pilot').onclick = () => {
    pause()
    pilot()
  }
  const stick = document.querySelector('#stick'),
    stickKnob = stick.firstElementChild
  function stickMove(e) {
    const r = stick.getBoundingClientRect(),
      x = e.clientX - r.x - r.width / 2,
      y = e.clientY - r.y - r.height / 2
    steer = clamp(x / 36, -1, 1)
    drive = clamp(-y / 36, -1, 1)
    stickKnob.style.transform = 'translate(' + steer * 29 + 'px,' + -drive * 29 + 'px)'
  }
  stick.onpointerdown = (e) => {
    stick.setPointerCapture(e.pointerId)
    autoplay = false
    stickMove(e)
  }
  stick.onpointermove = (e) => {
    if (stick.hasPointerCapture(e.pointerId)) stickMove(e)
  }
  stick.onlostpointercapture = () => {
    drive = steer = 0
    stickKnob.style.transform = 'none'
  }
  for (let b of document.querySelectorAll('[data-key]')) {
    b.onpointerdown = (e) => {
      b.setPointerCapture(e.pointerId)
      keys.add(b.dataset.key)
      autoplay = false
    }
    b.onlostpointercapture = () => keys.delete(b.dataset.key)
  }
  const fly = [
    'KeyW',
    'KeyA',
    'KeyS',
    'KeyD',
    'Space',
    'KeyC',
    'ArrowRight',
    'ArrowLeft',
    'ArrowUp',
    'ArrowDown',
    'ShiftLeft',
    'ShiftRight',
    'KeyE',
    'KeyQ',
    'ControlLeft',
  ]
  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.altKey) return
    let k = e.code
    if (fly.includes(k)) e.preventDefault()
    if (e.repeat) return
    if (k === 'Escape' || k === 'KeyP') {
      pause()
      return
    }
    if (k === 'KeyM') {
      mute()
      return
    }
    if (paused) return
    if (k === 'KeyH') ui.toggle()
    if (k === 'KeyF') pilot()
    if (fly.includes(k)) {
      keys.add(k)
      autoplay = false
    }
  })
  window.addEventListener('keyup', (e) => keys.delete(e.code))
  for (const e of ['pointerdown', 'keydown']) window.addEventListener(e, () => music.start(), { once: true })
  window.addEventListener('blur', release)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && started && !paused) pause()
  })
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId)
    drag = [e.clientX, e.clientY]
    autoplay = false
  }
  canvas.onlostpointercapture = () => (drag = null)
  canvas.onpointermove = (e) => {
    if (!drag || paused) return
    yaw += (e.clientX - drag[0]) * 0.005
    orbit = clamp(orbit + (e.clientY - drag[1]) * 0.003, -0.36, 0.59)
    drag = [e.clientX, e.clientY]
  }
  const held = (...codes) => +codes.some((c) => keys.has(c))
  function collect(g) {
    g.found = true
    route++
    flash = 0.57
    won = route === gates.length
    music.chime(won)
    ui.score(gates)
    ui.toast(stops[g.index][1], 'Arcana ' + route + ' of 5')
    if (won) {
      completion = 2.9
      autoplay = false
    }
  }
  function update(dt, t) {
    if (paused) return
    const g = gates[route],
      point = g?.point
    let turn = held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft') + steer
    let forward = held('KeyW', 'ArrowUp') - held('KeyS', 'ArrowDown') + drive
    let vertical = held('Space', 'KeyE') - held('KeyC', 'KeyQ', 'ControlLeft')
    const boostHeld = held('ShiftLeft', 'ShiftRight')
    if (autoplay && point) {
      delta.subVectors(point, pos)
      // Different approach arcs for the low lagoon, the climb and the clock.
      const range = Math.hypot(delta.x, delta.z)
      const arc = [0, 0.28, -0.29, 0.246, -0.12][route] * Math.sin(Math.PI * clamp((range - 17) / 71, 0, 1))
      const difference = angle(Math.atan2(delta.x, -delta.z) - yaw + arc)
      turn = clamp(difference * 2.8, -0.89, 0.89)
      forward = 0.93 * clamp(1.1 - Math.abs(difference) * 0.69, 0.1, 1)
      const dip = [0, 3.4, 4.2, -3.4, 5.6][route] * T.MathUtils.smoothstep(range, 17, 56)
      vertical = clamp((delta.y - dip) * 0.17, -0.78, 0.78)
    }
    if (turn || forward || vertical) {
      started = true
      idle = 0
    } else idle += dt
    boost = damp(boost, boostHeld && forward > 0 ? 1 : 0, 4, dt)
    speed = damp(speed, clamp(forward, -1, 1) * (forward < 0 ? 8 : 14 + 17 * boost), forward ? 3.65 : 5.2, dt)
    bank = damp(bank, -turn * 0.46, 5.5, dt)
    rise = damp(rise, vertical * (8 + boost * 3), 5, dt)
    yaw += turn * dt * 1.65
    view += angle(yaw - view) * (1 - Math.exp(-9 * dt))
    if (!drag) orbit = damp(orbit, 0, 3, dt)
    fwd.set(sin(yaw), 0, -cos(yaw))
    pos.addScaledVector(fwd, speed * dt)
    pos.y += rise * dt
    if (point && !vertical && forward > 0) {
      const d = Math.hypot(pos.x - point.x, pos.z - point.z)
      if (d < 27 && Math.abs(pos.y - point.y) < 10) pos.y = damp(pos.y, point.y, 2.2 * (1 - d / 31), dt)
    }
    // Lift smoothly over island edges. Reserve the outer ocean for the skyline.
    const radius = Math.hypot(pos.x, pos.z)
    if (radius > 122) {
      pos.x *= 122 / radius
      pos.z *= 122 / radius
    }
    if (radius > 121 && !atEdge) {
      atEdge = true
      ui.toast('Turn back', 'Edge of the reef')
    }
    if (radius < 114) atEdge = false
    let floor = 1.45
    for (const c of land.cols) {
      let r = Math.hypot(pos.x - c.x, pos.z - c.z) - c.r * 1.13
      if (r < 10 && pos.y >= c.bottom - 1.6)
        floor = Math.max(floor, (c.top + 2.45) * (1 - T.MathUtils.smoothstep(r, -0.5, 10)))
    }
    pos.y = clamp(pos.y, floor, 62)
    if (g && pos.distanceTo(point) < 4.2) collect(g)
    if (completion > 0) {
      completion -= dt
      if (completion <= 0) pause()
    }
    for (const gate of gates) {
      if (gate.found) gate.p.scale.setScalar(damp(gate.p.scale.x, 0, 6, dt))
      gate.p.visible = gate.index === route || (gate.found && gate.p.scale.x > 0.025)
    }
    pitch = damp(pitch, clamp(rise * 0.046, -0.39, 0.4), 5, dt)
    rider.group.position.copy(pos)
    rider.group.position.y += 0.115 * sin(t * 1.6)
    rider.group.rotation.set(pitch, -yaw, bank, 'YXZ')
    rider.update(t, Math.abs(speed) / 31, bank * 2)
    let dist = 9.4 * Math.max(1, 1.2 / camera.aspect),
      lift = 0.371 + orbit - pitch * 0.53
    cam.set(
      -sin(view) * dist * cos(lift - 0.36),
      Math.max(-pos.y + 1.12, lift * dist),
      cos(view) * dist * cos(lift - 0.36),
    )
    camera.position.copy(pos).add(cam)
    camera.rotation.set(-Math.atan2(cam.y, Math.hypot(cam.x, cam.z)) + 0.219, -view, bank * 0.13, 'YXZ')
    camera.fov = 55 + boost * 10
    camera.updateProjectionMatrix()
    flash *= Math.exp(-dt * 4.2)
    const tint = effects.tint.value
    let r = 0,
      gain = 0,
      b = 0,
      total = 0
    stops.forEach((stop, i) => {
      const w = 1 - T.MathUtils.smoothstep(Math.hypot(pos.x - stop[2], pos.z - stop[4]), 18, 82)
      r += palette[i][0] * w
      gain += palette[i][1] * w
      b += palette[i][2] * w
      total += w
    })
    const neutral = Math.max(0, 1 - total)
    total += neutral
    tint.set((r + neutral) / total, (gain + neutral) / total, (b + neutral) / total)
    effects.surge.value = boost
    effects.flash.value = flash
    ui.update(yaw, pos, gates[route], started && idle < 4)
    music.update(Math.abs(speed) / 31, paused)
  }
  return {
    update,
    get paused() {
      return paused
    },
  }
}
