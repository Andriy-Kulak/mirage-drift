// A quiet, evolving pentatonic score. Flight speed opens the wind filter.
export function sound() {
  let ac,
    out,
    wind,
    filter,
    echo,
    next = 0,
    index = 0,
    enabled = true
  function tone(hz, t, len, level) {
    const o = ac.createOscillator(),
      g = ac.createGain()
    o.frequency.value = hz
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(level, t + Math.min(0.7, len * 0.13))
    g.gain.exponentialRampToValueAtTime(0.0001, t + len)
    o.connect(g)
    g.connect(out)
    g.connect(echo)
    o.start(t)
    o.stop(t + len + 0.02)
  }
  function start() {
    if (!ac) {
      ac = new AudioContext()
      out = ac.createGain()
      out.connect(ac.destination)
      echo = ac.createDelay()
      echo.delayTime.value = 0.44
      const feedback = ac.createGain()
      feedback.gain.value = 0.34
      echo.connect(feedback)
      feedback.connect(echo)
      feedback.connect(out)
      wind = ac.createGain()
      wind.gain.value = 0
      filter = ac.createBiquadFilter()
      filter.type = 'lowpass'
      const src = ac.createBufferSource(),
        buf = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate),
        arr = buf.getChannelData(0)
      for (let i = 0; i < arr.length; i++) arr[i] = Math.random() * 2 - 1
      src.buffer = buf
      src.loop = true
      src.connect(filter)
      filter.connect(wind)
      wind.connect(out)
      src.start()
    }
    if (ac.state === 'suspended') ac.resume()
    out.gain.value = enabled ? 0.64 : 0
  }
  function update(speed, paused) {
    if (!ac) return
    const now = ac.currentTime
    out.gain.setTargetAtTime(enabled ? (paused ? 0.16 : 0.64) : 0, now, 0.09)
    filter.frequency.setTargetAtTime(370 + speed * 960, now, 0.11)
    wind.gain.setTargetAtTime(0.03 + speed * 0.22, now, 0.14)
    if (now >= next) {
      const root = [146.83, 110, 130.81, 98][(index >> 3) % 4]
      if (index % 8 === 0) for (const r of [1, 1.501, 2, 3.004]) tone(root * r, now, 7, 0.034)
      if (index % 3 !== 0)
        tone(
          [293.66, 440, 523.25, 587.33, 659.25, 880, 1046.5][Math.floor(Math.random() * 7)],
          now,
          2.8,
          0.021,
        )
      index++
      next = now + 0.73
    }
  }
  return {
    start,
    update,
    toggle() {
      enabled = !enabled
      start()
      return enabled
    },
    chime(win) {
      if (ac && enabled)
        [1, 1.5, 2, 2.5, 3, ...(win ? [4, 5, 6] : [])].forEach((n, i) =>
          tone(293.66 * n, ac.currentTime + i * 0.115, 2.2, 0.085 / n ** 0.42),
        )
    },
  }
}
