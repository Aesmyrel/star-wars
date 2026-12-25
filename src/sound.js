// Short responsive electrical sound effects. No recording or persistent audio loop.
let ctx
let lastWhoosh = 0
export function effect(kind, enabled) {
  if (!enabled || !window.AudioContext) return
  const swipe = kind === 'swish'
  if (swipe && performance.now() - lastWhoosh < 390) return
  if (swipe) lastWhoosh = performance.now()
  ctx ??= new AudioContext()
  if (ctx.state === 'suspended') ctx.resume()
  const t = ctx.currentTime
  const [start, end, length, volume] = {
    on: [52, 146, 0.65, 0.085],
    off: [153, 43, 0.5, 0.08],
    tick: [620, 366, 0.066, 0.028],
    swish: [81, 144, 0.29, 0.041],
    unlock: [132, 482, 0.52, 0.049],
  }[kind]
  const gain = ctx.createGain(),
    filter = ctx.createBiquadFilter()
  gain.connect(ctx.destination)
  gain.gain.setValueAtTime(0, t)
  gain.gain.linearRampToValueAtTime(volume, t + length * 0.16)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length)
  filter.frequency.setValueAtTime(start * 8, t)
  filter.frequency.exponentialRampToValueAtTime(end * 4, t + length)
  filter.connect(gain)
  for (const ratio of [1, 1.024]) {
    const oscillator = ctx.createOscillator()
    oscillator.type = kind === 'tick' ? 'sine' : 'sawtooth'
    oscillator.frequency.setValueAtTime(start * ratio, t)
    oscillator.frequency.exponentialRampToValueAtTime(end * ratio, t + length * 0.64)
    oscillator.connect(filter)
    oscillator.start(t)
    oscillator.stop(t + length)
  }
}
