/* Canary · 导航指示器 + 两段可重播动画 */
(function () {
  'use strict'

  const nav = document.querySelector('.phi-nav')
  const indicator = document.querySelector('.phi-nav__indicator')
  const items = Array.from(document.querySelectorAll('[data-nav]'))
  const title = document.querySelector('.phi-title')

  function moveIndicator(item) {
    if (!item || !indicator) return
    indicator.style.left = '0'
    indicator.style.top = '0'
    indicator.style.transform = `translate(${item.offsetLeft}px, ${item.offsetTop}px)`
  }

  function setActive(item) {
    items.forEach((node) => {
      const active = node === item
      node.classList.toggle('is-active', active)
      if (active) node.setAttribute('aria-current', 'page')
      else node.removeAttribute('aria-current')
    })
    moveIndicator(item)
  }

  items.forEach((item) => {
    item.addEventListener('click', () => setActive(item))
  })

  window.addEventListener('resize', () => {
    const active = items.find((item) => item.classList.contains('is-active'))
    moveIndicator(active)
  })

  function replayJudgment() {
    document.querySelectorAll('.judgment__line, .judgment__dot').forEach((node) => {
      node.style.animation = 'none'
      void node.offsetWidth
      node.style.animation = ''
    })
  }

  function replayGlitch() {
    if (!title) return
    title.classList.remove('is-glitching')
    void title.offsetWidth
    title.classList.add('is-glitching')
    window.setTimeout(() => title.classList.remove('is-glitching'), 620)
  }

  document.querySelectorAll('[data-replay]').forEach((button) => {
    button.addEventListener('click', () => {
      if (button.dataset.replay === 'judgment') replayJudgment()
      if (button.dataset.replay === 'glitch') replayGlitch()
    })
  })

  requestAnimationFrame(() => {
    const active = items.find((item) => item.classList.contains('is-active')) || items[0]
    moveIndicator(active)
  })
})()
