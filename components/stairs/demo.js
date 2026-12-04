/* 拾级 · 侧栏折叠 + 分段统计 + 推纸转场 + 月历 */
(function () {
  'use strict'

  const shell = document.getElementById('shell')
  const collapse = document.querySelector('[data-collapse]')
  const themeToggle = document.querySelector('[data-theme-toggle]')
  const stage = document.getElementById('page-stage')
  const navItems = Array.from(document.querySelectorAll('.sidebar .nav-item, .mobile-nav a'))
  const pageLinks = Array.from(document.querySelectorAll('[data-page]'))

  let switchTimer = 0

  navItems.forEach((item) => {
    item.style.setProperty('--subject', item.dataset.subject || '#ad5334')
    const icon = item.querySelector('span')
    item.title = icon ? item.textContent.replace(icon.textContent, '').trim() : item.textContent.trim()
  })

  /* 折叠 */
  collapse.addEventListener('click', () => {
    const collapsed = shell.classList.toggle('is-collapsed')
    collapse.setAttribute('aria-expanded', collapsed ? 'false' : 'true')
    collapse.setAttribute('aria-label', collapsed ? '展开侧栏' : '收起侧栏')
    const label = collapse.querySelector('span')
    if (label) label.textContent = collapsed ? '展开' : '收起侧栏'
  })

  /* 深浅色 */
  themeToggle.addEventListener('click', () => {
    const dark = document.documentElement.dataset.theme !== 'dark'
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    themeToggle.textContent = dark ? '浅色' : '深色'
    document.querySelector('meta[name="theme-color"]').setAttribute('content', dark ? '#141413' : '#f5f4ed')
  })

  /* 分段统计 */
  const RANGES = {
    today: { attempts: 8, words: 15, writing: 1 },
    total: { attempts: 126, words: 238, writing: 9 }
  }
  document.querySelectorAll('[data-range]').forEach((button) => {
    button.addEventListener('click', () => {
      document.querySelectorAll('[data-range]').forEach((node) => node.classList.toggle('is-active', node === button))
      const data = RANGES[button.dataset.range]
      Object.entries(data).forEach(([key, value]) => {
        const node = document.querySelector(`[data-stat="${key}"]`)
        if (node) node.textContent = value
      })
    })
  })

  /* 月历：2026 年 12 月 */
  const calendar = document.getElementById('calendar')
  const dows = ['一', '二', '三', '四', '五', '六', '日']
  const counts = { 2: 2, 3: 1, 5: 3, 8: 5, 10: 2, 12: 1, 15: 4, 18: 2, 19: 6, 23: 3, 26: 1, 28: 2, 30: 4 }
  if (calendar) {
    dows.forEach((dow) => {
      const cell = document.createElement('span')
      cell.className = 'dow'
      cell.textContent = dow
      calendar.appendChild(cell)
    })
    const first = new Date(2026, 11, 1).getDay()
    const offset = (first + 6) % 7
    for (let i = 0; i < offset; i += 1) {
      const blank = document.createElement('span')
      blank.className = 'day'
      calendar.appendChild(blank)
    }
    for (let day = 1; day <= 31; day += 1) {
      const cell = document.createElement('span')
      cell.className = 'day'
      if (counts[day]) cell.classList.add('has')
      if (day === 4) cell.classList.add('today')
      cell.innerHTML = `${day}${counts[day] ? `<small>${counts[day]}</small>` : ''}`
      calendar.appendChild(cell)
    }
  }

  /* 页面切换：方向感知 + View Transitions API，失败时退化为 WAAPI 关键帧 */
  const VIEW_ORDER = { today: 0, tools: 1 }
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

  function setNavActive(target, source) {
    navItems.forEach((item) => {
      const active = source ? item === source : item.dataset.page === target
      item.classList.toggle('is-active', active)
      if (active) item.setAttribute('aria-current', 'page')
      else item.removeAttribute('aria-current')
    })
  }

  function scheduleFinish(current, next) {
    window.clearTimeout(switchTimer)
    switchTimer = window.setTimeout(() => {
      current.classList.remove('is-active', 'is-leaving')
      current.hidden = true
      next.classList.remove('is-entering')
    }, 320)
  }

  function swapInstant(current, next) {
    current.classList.remove('is-active', 'is-entering', 'is-leaving')
    current.hidden = true
    next.hidden = false
    next.classList.add('is-active')
  }

  function switchPage(view) {
    const current = document.querySelector('.page.is-active')
    const next = document.querySelector(`[data-view="${view}"]`)
    if (!next || current === next) return

    const from = current?.dataset.view
    const direction = (VIEW_ORDER[view] ?? 0) >= (VIEW_ORDER[from] ?? 0) ? 'forward' : 'back'
    stage.dataset.direction = direction
    window.clearTimeout(switchTimer)

    if (!reducedMotion.matches && typeof document.startViewTransition === 'function') {
      stage.style.viewTransitionName = 'study-page'
      document.documentElement.dataset.vt = direction
      const transition = document.startViewTransition(() => swapInstant(current, next))
      transition.finished.finally(() => {
        stage.style.viewTransitionName = ''
        delete document.documentElement.dataset.vt
      })
      return
    }

    next.hidden = false
    next.classList.add('is-active', 'is-entering')
    current.classList.add('is-leaving')
    scheduleFinish(current, next)
  }

  pageLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      const target = link.dataset.page
      if (!target) return
      /* 内容区的快捷入口只换页，侧栏/底栏才改 active */
      if (link.closest('.sidebar') || link.closest('.mobile-nav')) setNavActive(target, link)
      if (link.closest('.action') || link.closest('.tool')) {
        const match = navItems.find((item) => item.dataset.page === target)
        if (match) setNavActive(match.dataset.page, match)
      }
      if (target !== document.querySelector('.page.is-active')?.dataset.view) {
        event.preventDefault()
        switchPage(target)
      }
    })
  })

  /* 重播推纸：先回今日，再回工具 */
  document.querySelectorAll('[data-replay]').forEach((button) => {
    button.addEventListener('click', () => {
      const currentView = document.querySelector('.page.is-active')?.dataset.view
      const other = currentView === 'tools' ? 'today' : 'tools'
      switchPage(other)
      window.setTimeout(() => switchPage(currentView), 380)
    })
  })

})()
