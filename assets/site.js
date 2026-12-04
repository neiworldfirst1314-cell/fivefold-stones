/* JLing's Frontend 暖窝 · 展厅交互：滚动进度、吸顶、入场 */
(function () {
  'use strict'

  const progress = document.getElementById('progress')
  const top = document.getElementById('top')

  function onScroll() {
    const max = document.documentElement.scrollHeight - window.innerHeight
    if (progress) progress.style.width = max > 0 ? `${(window.scrollY / max) * 100}%` : '0%'
    if (top) top.classList.toggle('is-stuck', window.scrollY > 24)
  }

  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()

  const items = Array.from(document.querySelectorAll('.reveal'))
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in')
          observer.unobserve(entry.target)
        }
      })
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 })
    items.forEach((item) => observer.observe(item))
  } else {
    items.forEach((item) => item.classList.add('is-in'))
  }


})()
