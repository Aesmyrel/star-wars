import * as T from 'three'
import { makeHilt, dispose, ranges } from './model.js'
import { colors } from './game.js'
import { partImage } from './images.js'

const clamp = (v, min, max) => Math.min(max, Math.max(min, v))
const mix = (a, b, t) => a + (b - a) * t
const reduced = matchMedia('(prefers-reduced-motion:reduce)')

// Render just the individual modules to transparent sprites, also used without WebGL.
export function thumbnail(build, c, size = 360) {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true })
  const scene = new T.Scene()
  const [a, b] = ranges[c]
  const model = makeHilt(build, c)
  model.position.y = -a
  model.rotation.y = -0.12
  const camera = new T.OrthographicCamera(-0.83, 0.83, b - a, 0, 0.1, 80)
  camera.position.z = 30
  scene.add(model)
  renderer.setSize(size, Math.round(((b - a) * size) / 1.66))
  renderer.render(scene, camera)
  const data = renderer.domElement.toDataURL('image/webp', 0.94)
  dispose(model)
  renderer.dispose()
  renderer.forceContextLoss()
  return data
}

export function stage(view, initial, swish) {
  const front = view.querySelector('#halo'),
    back = view.querySelector('#beam')
  const canvas = view.querySelector('#model')
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 200)
  camera.position.z = 80
  let renderer,
    model,
    width,
    height,
    scale,
    parts = initial,
    angle = -0.12,
    tilt = 0,
    roll = 0,
    zoom = 0,
    light = 1
  const pivot = new T.Group(),
    shaft = new T.Group()
  scene.add(pivot)
  pivot.add(shaft)
  let fallback
  try {
    renderer = new T.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'low-power',
    })
  } catch {
    fallback = document.createElement('div')
    fallback.className = 'fallback'
    view.appendChild(fallback)
  }
  function change(build) {
    if (model && build.slice(1).every((id, i) => parts[i + 1] === id)) {
      // Color changes keep the same meshes.
      parts = build.slice()
      for (const m of model.children)
        m.material.uniforms.glow.value.set(colors[build[0]]).convertLinearToSRGB()
      draw()
      return
    }
    parts = build.slice()
    if (fallback) {
      fallback.replaceChildren(
        ...[1, 4, 2, 3].map((c) => {
          const image = new Image()
          image.alt = ''
          image.src = partImage(c, parts[c])
          image.style.height = (ranges[c][1] - ranges[c][0]) * 10 + 0.2 + '%'
          return image
        })
      )
    } else {
      if (model) dispose(model)
      model = makeHilt(parts)
      model.position.y = -5
      shaft.add(model)
    }
    draw()
  }
  function resize() {
    width = view.clientWidth
    height = view.clientHeight
    scale = Math.min(2.5, devicePixelRatio || 1)
    for (const c of [front, back]) {
      c.width = width * scale
      c.height = height * scale
    }
    if (renderer) {
      renderer.setPixelRatio(scale)
      renderer.setSize(width, height, false)
    }
    draw()
  }
  function draw() {
    if (!width || !height) return
    const mobile = width <= 680,
      wide = width / height > 2.65
    // The projected hilt is fitted to the band between the name and the controls.
    const a = clamp(
      Math.atan2(height * (mobile ? 0.79 : 0.73), width * (mobile ? 0.72 : 0.51)) + tilt,
      0.12,
      1.48
    )
    const fullAngle = Math.atan2(height * 0.7, width * 0.66)
    const theta = mix(a, fullAngle, zoom)
    const dx = Math.cos(theta),
      dy = Math.sin(theta)
    const hilt = Math.min(
      (width * (mobile ? 0.72 : 0.54)) / (dx + 0.065),
      (height * (mobile ? 0.63 : wide ? 0.61 : 0.66)) / (dy + 0.1),
      830
    )
    const fullLength = Math.min(
      (width * (mobile ? 0.85 : 0.78)) / dx,
      Math.min(height * 0.7, height - 160) / dy
    )
    const L = mix(hilt, fullLength / 3.55, zoom)
    const cx = mix(width * (mobile ? 0.464 : 0.477), width * 0.5 - dx * L * 1.275, zoom)
    const cy = mix(height * (mobile ? 0.52 : 0.504), height * 0.488 + dy * L * 1.275, zoom)
    const originX = cx + dx * L * 0.493,
      originY = cy - dy * L * 0.493
    const pitch = -0.11 + roll
    const unit = L / (10 * Math.cos(pitch))
    if (renderer) {
      Object.assign(camera, {
        left: -cx / unit,
        right: (width - cx) / unit,
        top: cy / unit,
        bottom: (cy - height) / unit,
      })
      camera.updateProjectionMatrix()
      pivot.rotation.z = theta - Math.PI / 2
      shaft.rotation.x = pitch
      model.rotation.y = angle
      model.children.forEach((m) => {
        m.material.uniforms.on.value = light
      })
      renderer.render(scene, camera)
    } else {
      fallback.style.cssText =
        'left:' +
        cx +
        'px;top:' +
        cy +
        'px;height:' +
        L +
        'px;width:' +
        L * 0.166 +
        'px;transform:translate(-50%,-50%) rotate(' +
        (Math.PI / 2 - theta) +
        'rad) scaleX(' +
        (0.95 + 0.05 * Math.cos(angle)) +
        ')'
    }
    const color = colors[parts[0]]
    // A solid plasma core, colored penumbra, and light spill across the emitter.
    for (const layer of [back, front]) {
      const ctx = layer.getContext('2d')
      ctx.setTransform(scale, 0, 0, scale, 0, 0)
      ctx.clearRect(0, 0, width, height)
      if (!light) continue
      ctx.translate(originX, originY)
      ctx.rotate(-theta)
      ctx.globalCompositeOperation = 'lighter'
      const radius = Math.max(2.4, L * 0.0158),
        distance = L * 2.55 * light
      if (layer === back) {
        ctx.lineCap = 'round'
        const stroke = (w, alpha, c) => {
          ctx.lineWidth = w * radius
          ctx.strokeStyle = c
          ctx.globalAlpha = alpha
          ctx.beginPath()
          ctx.moveTo(-radius, 0)
          ctx.lineTo(distance, 0)
          ctx.stroke()
        }
        const spread = radius * 19
        const flare = ctx.createLinearGradient(0, -spread, 0, spread)
        const tip = ctx.createRadialGradient(0, 0, 0, 0, 0, spread)
        for (const [pos, alpha] of [
          [0, 'ff'],
          [0.067, 'fe'],
          [0.1, 'dd'],
          [0.16, '95'],
          [0.26, '59'],
          [0.48, '24'],
          [0.76, '0c'],
          [1, '00'],
        ]) {
          for (const direction of [-1, 1]) flare.addColorStop(0.5 + direction * pos * 0.5, color + alpha)
          tip.addColorStop(pos, color + alpha)
        }
        ctx.globalAlpha = 1
        ctx.fillStyle = flare
        ctx.fillRect(0, -spread, distance, spread * 2)
        ctx.fillStyle = tip
        ctx.fillRect(-spread, -spread, spread, spread * 2)
        ctx.save()
        ctx.translate(distance, 0)
        ctx.fillRect(0, -spread, spread, spread * 2)
        ctx.restore()
        stroke(3.4, 0.31, color)
        stroke(2.9, 0.47, color)
        stroke(2.34, 0.73, color)
        stroke(2.05, 0.39, '#d7faff')
        stroke(1.81, 1, '#ffffff')
      }
      const glow = (x, r, alpha, c) => {
        const grad = ctx.createRadialGradient(x, 0, 0, x, 0, r)
        grad.addColorStop(0, c)
        grad.addColorStop(0.24, c + '88')
        grad.addColorStop(1, c + '00')
        ctx.globalAlpha = alpha * light
        ctx.fillStyle = grad
        ctx.fillRect(x - r, -r, r * 2, r * 2)
      }
      glow(0, radius * 12, 0.47, color)
      glow(0, radius * 4.4, 0.74, color)
      glow(radius * 0.7, radius * 1.9, 0.88, '#efffff')
    }
  }

  let anim = 0,
    turnFrame = 0
  let targetZoom = 0,
    targetLight = 1
  function move() {
    cancelAnimationFrame(anim)
    const z = zoom,
      l = light,
      at = performance.now()
    const step = (t) => {
      const f = clamp((t - at) / (reduced.matches ? 1 : 360), 0, 1)
      const ease = f * f * (3 - 2 * f)
      zoom = mix(z, targetZoom, ease)
      light = mix(l, targetLight, ease)
      draw()
      if (f < 1) anim = requestAnimationFrame(step)
    }
    anim = requestAnimationFrame(step)
  }
  let drag,
    frame = 0
  function schedule() {
    if (!frame)
      frame = requestAnimationFrame(() => {
        frame = 0
        draw()
      })
  }
  view.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button !== 0) return
    cancelAnimationFrame(turnFrame)
    view.setPointerCapture(e.pointerId)
    drag = { x: e.clientX, y: e.clientY, angle, tilt, roll }
    view.classList.add('grabbing')
  })
  view.addEventListener('pointermove', (e) => {
    if (!drag || !view.hasPointerCapture(e.pointerId)) return
    const x = e.clientX - drag.x,
      y = e.clientY - drag.y
    angle = drag.angle + x * 0.017
    tilt = clamp(drag.tilt - y * 0.002, -0.19, 0.25)
    roll = clamp(drag.roll - y * 0.003, -0.37, 0.46)
    if (Math.abs(e.movementX) + Math.abs(e.movementY) > 4) swish()
    schedule()
  })
  view.addEventListener('lostpointercapture', () => {
    drag = null
    view.classList.remove('grabbing')
  })
  view.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') angle += 0.32
    else if (e.key === 'ArrowLeft') angle -= 0.32
    else if (e.key === 'ArrowUp') tilt = clamp(tilt + 0.05, -0.19, 0.25)
    else if (e.key === 'ArrowDown') tilt = clamp(tilt - 0.05, -0.19, 0.25)
    else if (e.key === 'Home') {
      angle = -0.12
      tilt = roll = 0
    } else return
    e.preventDefault()
    draw()
  })
  change(parts)
  resize()
  new ResizeObserver(resize).observe(view)
  canvas.addEventListener('webglcontextrestored', () => requestAnimationFrame(draw))
  function quarterTurn() {
    cancelAnimationFrame(turnFrame)
    const begin = performance.now(),
      from = angle
    const frame = (now) => {
      const t = clamp((now - begin) / (reduced.matches ? 1 : 410), 0, 1)
      angle = from + Math.PI * 0.5 * (1 - (1 - t) ** 3)
      draw()
      if (t < 1) turnFrame = requestAnimationFrame(frame)
    }
    turnFrame = requestAnimationFrame(frame)
  }
  return {
    change,
    quarterTurn,
    power(on) {
      targetLight = +on
      move()
    },
    zoom(full) {
      targetZoom = +full
      move()
    },
    reset() {
      cancelAnimationFrame(turnFrame)
      angle = -0.12
      tilt = roll = 0
      targetZoom = 0
      move()
    },
  }
}
