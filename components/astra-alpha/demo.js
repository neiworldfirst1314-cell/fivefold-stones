/* Astra-Alpha · 深度卡片 + 星场 + 指针视差 */
(function () {
  'use strict'

  const world = document.getElementById('stage-world')
  const scene = document.querySelector('.stage-scene')
  const modules = Array.from(document.querySelectorAll('.module'))
  const ticks = Array.from(document.querySelectorAll('.rail-tick'))
  const progress = document.querySelector('.rail-progress')
  const counter = document.getElementById('rail-current')
  const zoomValue = document.getElementById('zoom-value')

  let active = 0
  let zoom = 1
  let pointerX = 0
  let pointerY = 0

  function layout() {
    const gap = window.innerWidth < 720 ? 170 : (window.innerWidth > 1200 ? 285 : 235)
    const depth = window.innerWidth < 720 ? 210 : 260

    modules.forEach((module, index) => {
      const offset = index - active
      const distance = Math.abs(offset)
      const x = offset * gap
      const y = distance * 8
      const z = -distance * depth
      const rotate = offset * -13
      const scale = Math.max(0.72, 1 - distance * 0.07)
      const opacity = distance > 2 ? 0 : Math.max(0.22, 1 - distance * 0.3)

      module.style.transform = `translate3d(${x}px, ${y}px, ${z}px) rotateY(${rotate}deg) scale(${scale})`
      module.style.opacity = opacity
      module.style.filter = `brightness(${1 - distance * 0.1})`
      module.style.zIndex = String(20 - distance)
      module.style.pointerEvents = distance > 2 ? 'none' : 'auto'
      module.classList.toggle('is-active', index === active)
      module.setAttribute('aria-hidden', index === active ? 'false' : 'true')
      module.tabIndex = index === active ? 0 : -1
    })

    ticks.forEach((tick, index) => {
      tick.classList.toggle('is-active', index === active)
      tick.classList.toggle('is-past', index < active)
      tick.setAttribute('aria-selected', index === active ? 'true' : 'false')
    })

    if (progress) progress.style.width = `${(active / (modules.length - 1)) * 100}%`
    if (counter) counter.textContent = String(active + 1).padStart(2, '0')
  }

  function setActive(index) {
    active = Math.max(0, Math.min(modules.length - 1, index))
    layout()
  }

  modules.forEach((module, index) => {
    module.addEventListener('click', () => setActive(index))
    module.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        setActive(index)
      }
    })
  })

  ticks.forEach((tick, index) => tick.addEventListener('click', () => setActive(index)))

  document.querySelectorAll('[data-step]').forEach((button) => {
    button.addEventListener('click', () => setActive(active + Number(button.dataset.step)))
  })

  document.addEventListener('keydown', (event) => {
    if (event.target.closest('button, a, input, textarea')) return
    if (event.key === 'ArrowLeft') setActive(active - 1)
    if (event.key === 'ArrowRight') setActive(active + 1)
  })

  /* 指针视差：只写 CSS 变量，交给合成层 */
  let raf = 0
  scene.addEventListener('pointermove', (event) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const rect = scene.getBoundingClientRect()
    pointerX = (event.clientX - rect.left) / rect.width - 0.5
    pointerY = (event.clientY - rect.top) / rect.height - 0.5
    if (raf) return
    raf = requestAnimationFrame(() => {
      raf = 0
      world.style.setProperty('--ry', `${pointerX * 12}deg`)
      world.style.setProperty('--rx', `${pointerY * -8}deg`)
    })
  })
  scene.addEventListener('pointerleave', () => {
    world.style.setProperty('--ry', '0deg')
    world.style.setProperty('--rx', '0deg')
  })

  /* 缩放 HUD */
  function setZoom(next) {
    zoom = Math.max(0.78, Math.min(1.24, Number(next.toFixed(2))))
    world.style.setProperty('--zoom', String(zoom))
    if (zoomValue) zoomValue.textContent = `${Math.round(zoom * 100)}%`
  }
  document.querySelectorAll('[data-zoom]').forEach((button) => {
    button.addEventListener('click', () => setZoom(zoom + Number(button.dataset.zoom) * 0.06))
  })

  /* 星场 */
  const canvas = document.getElementById('starfield')
  const ctx = canvas.getContext('2d')
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let width = 0
  let height = 0
  let dpr = 1
  let stars = []
  let speed = 0.9
  let targetSpeed = 0.9
  let warpUntil = 0
  let frameId = 0

  function resetStar(star, randomDepth) {
    star.x = (Math.random() - 0.5) * width * 2
    star.y = (Math.random() - 0.5) * height * 2
    star.z = randomDepth ? Math.random() * width : width
    star.pz = star.z
  }

  function resize() {
    width = window.innerWidth
    height = window.innerHeight
    dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const count = width < 720 ? 54 : 96
    stars = Array.from({ length: count }, () => {
      const star = { x: 0, y: 0, z: 0, pz: 0 }
      resetStar(star, true)
      return star
    })
    if (reduced) drawStatic()
  }

  function drawStatic() {
    ctx.clearRect(0, 0, width, height)
    ctx.fillStyle = 'rgba(160, 200, 255, 0.55)'
    stars.forEach((star) => {
      const k = 128 / star.z
      const x = width / 2 + star.x * k
      const y = height / 2 + star.y * k
      if (x < 0 || x > width || y < 0 || y > height) return
      ctx.beginPath()
      ctx.arc(x, y, Math.max(0.4, (1 - star.z / width) * 1.5), 0, Math.PI * 2)
      ctx.fill()
    })
  }

  function draw() {
    ctx.fillStyle = 'rgba(5, 7, 13, 0.3)'
    ctx.fillRect(0, 0, width, height)

    targetSpeed = performance.now() < warpUntil ? 16 : 0.9
    speed += (targetSpeed - speed) * 0.06

    stars.forEach((star) => {
      star.pz = star.z
      star.z -= speed
      if (star.z < 1) resetStar(star, false)

      const k = 128 / star.z
      const pk = 128 / star.pz
      const x = width / 2 + star.x * k
      const y = height / 2 + star.y * k
      const px = width / 2 + star.x * pk
      const py = height / 2 + star.y * pk
      if (x < -20 || x > width + 20 || y < -20 || y > height + 20) return

      const alpha = Math.min(0.78, (1 - star.z / width) * 0.9)
      ctx.strokeStyle = `rgba(160, 200, 255, ${alpha})`
      ctx.lineWidth = Math.max(0.4, (1 - star.z / width) * 1.5)
      ctx.beginPath()
      ctx.moveTo(px, py)
      ctx.lineTo(x, y)
      ctx.stroke()
    })

    frameId = requestAnimationFrame(draw)
  }

  function start() {
    if (reduced) { drawStatic(); return }
    if (!frameId) frameId = requestAnimationFrame(draw)
  }
  function stop() {
    if (frameId) cancelAnimationFrame(frameId)
    frameId = 0
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop()
    else start()
  })

  window.addEventListener('resize', () => { resize(); layout() })

  document.querySelectorAll('[data-warp]').forEach((button) => {
    button.addEventListener('click', () => {
      warpUntil = performance.now() + 1300
      setActive(active)
      scene.animate(
        [{ filter: 'brightness(1)' }, { filter: 'brightness(1.28)' }, { filter: 'brightness(1)' }],
        { duration: 720, easing: 'cubic-bezier(.22,1,.36,1)' }
      )
    })
  })

  document.querySelectorAll('[data-reset]').forEach((button) => {
    button.addEventListener('click', () => {
      warpUntil = 0
      speed = 0.9
      setZoom(1)
      setActive(0)
      world.style.setProperty('--rx', '0deg')
      world.style.setProperty('--ry', '0deg')
      resetGyro()
    })
  })

  /* 陀螺仪：把设备朝向映射成世界坐标下的 pitch / roll / yaw。
     只有触屏设备显示入口；iOS 需要用户手势申请权限。 */
  const gyroHud = document.querySelector('[data-gyro-hud]')
  const gyroButton = document.querySelector('[data-gyro]')
  const gyroCopy = document.querySelector('[data-gyro-copy]')
  const gyro = {
    supported: false,
    listening: false,
    state: 'idle',
    baselinePitch: null,
    baselineRoll: null,
    baselineYaw: null,
    yawSmooth: 0,
    screenAngle: 0
  }

  function clampNumber(value, min, max) {
    return Math.max(min, Math.min(max, value))
  }

  function normalizeAngleDiff(a, b) {
    let diff = a - b
    while (diff > 180) diff -= 360
    while (diff < -180) diff += 360
    return diff
  }

  function updateScreenOrientation() {
    if (window.screen && window.screen.orientation && window.screen.orientation.angle !== undefined) {
      gyro.screenAngle = window.screen.orientation.angle
    } else if (window.orientation !== undefined) {
      gyro.screenAngle = window.orientation
    } else {
      gyro.screenAngle = 0
    }
  }

  function computeScreenOrientedAngles(alpha, beta, gamma, screenAngle) {
    // 设备→世界旋转矩阵：R = Rz(α) · Rx(β) · Ry(γ)
    const a = (alpha * Math.PI) / 180
    const b = (beta * Math.PI) / 180
    const g = (gamma * Math.PI) / 180
    const ca = Math.cos(a), sa = Math.sin(a)
    const cb = Math.cos(b), sb = Math.sin(b)
    const cg = Math.cos(g), sg = Math.sin(g)

    const r31 = -cb * sg
    const r32 = sb
    const r33 = cb * cg
    const theta = (screenAngle * Math.PI) / 180
    const c = Math.cos(theta), s = Math.sin(theta)

    const srWorldZ = r31 * c + r32 * -s
    const suWorldZ = r31 * s + r32 * c
    const pitch = Math.asin(clampNumber(r33, -1, 1))
    const roll = Math.atan2(srWorldZ, suWorldZ)

    return {
      pitch: (pitch * 180) / Math.PI,
      roll: (roll * 180) / Math.PI,
      yaw: alpha
    }
  }

  function setGyroVars(pitch, roll, yaw) {
    world.style.setProperty('--gx', `${(-pitch).toFixed(2)}deg`)
    world.style.setProperty('--gz', `${roll.toFixed(2)}deg`)
    world.style.setProperty('--gy', `${(-yaw).toFixed(2)}deg`)
  }

  function setGyroState(state) {
    gyro.state = state
    if (!gyroHud) return
    gyroHud.classList.toggle('is-active', state === 'active')
    gyroHud.classList.toggle('is-denied', state === 'denied')
    if (gyroCopy) {
      gyroCopy.textContent = {
        active: '陀螺仪 / 已连接',
        prompt: '陀螺仪 / 待授权',
        denied: '陀螺仪 / 未授权',
        unsupported: '陀螺仪 / 需触屏',
        idle: '陀螺仪 / 待启用'
      }[state] || '陀螺仪 / 待启用'
    }
    if (gyroButton) gyroButton.textContent = state === 'active' ? '校准' : '启用'
  }

  function onDeviceOrientation(event) {
    if (!gyro.supported) return
    if (event.alpha === null || event.beta === null || event.gamma === null) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const angles = computeScreenOrientedAngles(event.alpha, event.beta, event.gamma, gyro.screenAngle)
    if (gyro.baselinePitch === null) gyro.baselinePitch = angles.pitch
    if (gyro.baselineRoll === null) gyro.baselineRoll = angles.roll
    if (gyro.baselineYaw === null) gyro.baselineYaw = angles.yaw
    if (gyro.state !== 'active') setGyroState('active')

    const pitchDelta = normalizeAngleDiff(angles.pitch, gyro.baselinePitch)
    const rollDelta = normalizeAngleDiff(angles.roll, gyro.baselineRoll)
    const yawDelta = normalizeAngleDiff(angles.yaw, gyro.baselineYaw)

    const clampedPitch = clampNumber(pitchDelta * 0.55, -9, 9)
    const clampedRoll = clampNumber(rollDelta * 0.65, -9, 9)
    const targetYaw = clampNumber(yawDelta * 1.05, -26, 26)
    gyro.yawSmooth += (targetYaw - gyro.yawSmooth) * 0.25

    setGyroVars(clampedPitch, clampedRoll, gyro.yawSmooth)
  }

  function resetGyro() {
    gyro.baselinePitch = null
    gyro.baselineRoll = null
    gyro.baselineYaw = null
    gyro.yawSmooth = 0
    setGyroVars(0, 0, 0)
  }

  function startGyro() {
    if (gyro.listening) return
    gyro.listening = true
    updateScreenOrientation()
    window.addEventListener('deviceorientation', onDeviceOrientation)
    if (window.screen && window.screen.orientation) {
      window.screen.orientation.addEventListener('change', () => {
        updateScreenOrientation()
        resetGyro()
      })
    } else {
      window.addEventListener('orientationchange', () => {
        updateScreenOrientation()
        resetGyro()
      })
    }
    setGyroState('active')
  }

  async function enableGyro() {
    const Orientation = window.DeviceOrientationEvent
    try {
      if (typeof Orientation?.requestPermission === 'function') {
        const permission = await Orientation.requestPermission()
        if (permission !== 'granted') {
          setGyroState('denied')
          return
        }
      }
      startGyro()
      resetGyro()
    } catch {
      setGyroState('denied')
    }
  }

  function setupGyro() {
    const Orientation = window.DeviceOrientationEvent
    const touchCapable = navigator.maxTouchPoints > 0 || 'ontouchstart' in window
    gyro.supported = Boolean(Orientation) && touchCapable
    if (!gyroHud) return
    gyroHud.hidden = false
    if (!gyro.supported) {
      setGyroState('unsupported')
      if (gyroButton) gyroButton.hidden = true
      return
    }
    if (typeof Orientation.requestPermission === 'function') {
      setGyroState('prompt')
      return
    }
    startGyro()
  }

  if (gyroButton) {
    gyroButton.addEventListener('click', () => {
      if (gyro.state === 'active') resetGyro()
      else enableGyro()
    })
  }
  setupGyro()

  resize()
  layout()
  start()
})()
