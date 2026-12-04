/* Canary Pro · 左缘抽屉 + 弹簧 Tab 指示器 + 入场重播 */
(function () {
  'use strict'

  const body = document.body
  const drawer = document.querySelector('.drawer')
  const scrim = document.querySelector('.scrim')
  const handle = document.querySelector('.handle')
  const closeButton = document.querySelector('.drawer__close')
  const openButtons = document.querySelectorAll('[data-drawer-open]')
  const closeTargets = document.querySelectorAll('[data-drawer-close]')
  const navLinks = Array.from(document.querySelectorAll('[data-drawer-link]'))
  const navIndicator = document.querySelector('.drawer__indicator')

  let closeTimer = 0

  function moveNavIndicator(link) {
    if (!link || !navIndicator) return
    navIndicator.style.transform = `translateY(${link.offsetTop}px)`
    navIndicator.style.height = `${link.offsetHeight}px`
  }

  function openDrawer() {
    window.clearTimeout(closeTimer)
    drawer.classList.add('is-open')
    drawer.setAttribute('aria-hidden', 'false')
    handle.setAttribute('aria-expanded', 'true')
    scrim.hidden = false
    requestAnimationFrame(() => scrim.classList.add('is-on'))
    body.style.overflow = 'hidden'
    const active = navLinks.find((link) => link.classList.contains('is-active')) || navLinks[0]
    moveNavIndicator(active)
    window.setTimeout(() => closeButton && closeButton.focus(), 260)
  }

  function closeDrawer({ restoreFocus = true } = {}) {
    drawer.classList.remove('is-open')
    drawer.setAttribute('aria-hidden', 'true')
    handle.setAttribute('aria-expanded', 'false')
    scrim.classList.remove('is-on')
    body.style.overflow = ''
    closeTimer = window.setTimeout(() => { scrim.hidden = true }, 280)
    if (restoreFocus) handle.focus()
  }

  openButtons.forEach((button) => button.addEventListener('click', openDrawer))
  closeTargets.forEach((button) => button.addEventListener('click', () => closeDrawer()))
  scrim.addEventListener('click', () => closeDrawer())

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && drawer.classList.contains('is-open')) closeDrawer()
  })

  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.forEach((node) => {
        node.classList.toggle('is-active', node === link)
        if (node === link) node.setAttribute('aria-current', 'page')
        else node.removeAttribute('aria-current')
      })
      moveNavIndicator(link)
      closeDrawer({ restoreFocus: false })
    })
  })

  /* Tab 指示器 */
  const tabs = Array.from(document.querySelectorAll('[data-tab]'))
  const tabIndicator = document.querySelector('.tabs__indicator')
  const panels = Array.from(document.querySelectorAll('[data-panel]'))

  function activateTab(tab) {
    const panel = document.querySelector(`[data-panel="${tab.dataset.tab}"]`)
    tabs.forEach((node) => {
      const active = node === tab
      node.classList.toggle('is-active', active)
      node.setAttribute('aria-selected', active ? 'true' : 'false')
    })
    panels.forEach((node) => node.classList.toggle('is-active', node === panel))
    if (tabIndicator) {
      tabIndicator.style.width = `${tab.offsetWidth}px`
      tabIndicator.style.transform = `translateX(${tab.offsetLeft - 5}px)`
    }
  }

  tabs.forEach((tab) => tab.addEventListener('click', () => activateTab(tab)))

  function sync() {
    const activeNav = navLinks.find((link) => link.classList.contains('is-active')) || navLinks[0]
    moveNavIndicator(activeNav)
    const activeTab = tabs.find((tab) => tab.classList.contains('is-active')) || tabs[0]
    if (activeTab) {
      tabIndicator.style.width = `${activeTab.offsetWidth}px`
      tabIndicator.style.transform = `translateX(${activeTab.offsetLeft - 5}px)`
    }
  }

  window.addEventListener('resize', sync)
  window.addEventListener('load', sync)
  requestAnimationFrame(sync)

  /* 液态玻璃实验台 */
  const lab = document.querySelector('[data-lab]')
  if (lab) {
    const outputs = (name) => Array.from(lab.querySelectorAll(`[data-out="${name}"]`))
    const setOutput = (name, value) => outputs(name).forEach((node) => { node.textContent = value })
    const tunes = Array.from(lab.querySelectorAll('[data-tune]'))

    function applyTune(input) {
      const name = input.dataset.tune
      const value = Number(input.value)
      if (name === 'backdrop') {
        lab.dataset.backdrop = input.checked ? 'on' : 'off'
        return
      }
      if (name === 'blur') lab.style.setProperty('--lab-blur', `${value}px`)
      if (name === 'tint') lab.style.setProperty('--lab-tint', String(value / 100))
      if (name === 'grain') lab.style.setProperty('--lab-grain', String(value / 100))
      if (name === 'rim') lab.style.setProperty('--lab-rim', String(value / 100))
      setOutput(name, value)
    }

    tunes.forEach((input) => {
      input.addEventListener('input', () => applyTune(input))
      applyTune(input)
    })

    const reset = lab.querySelector('[data-lab-reset]')
    if (reset) {
      reset.addEventListener('click', () => {
        tunes.forEach((input) => {
          if (input.type === 'checkbox') input.checked = false
          else input.value = input.defaultValue
          applyTune(input)
        })
      })
    }
  }

  /* 入场重播 */
  document.querySelectorAll('[data-replay="enter"]').forEach((button) => {
    button.addEventListener('click', () => {
      const nodes = Array.from(document.querySelectorAll('.enter'))
      nodes.forEach((node) => { node.style.animation = 'none' })
      void document.body.offsetWidth
      nodes.forEach((node) => { node.style.animation = '' })
    })
  })
})()
