/* Campus TCG · 骰子 / 翻牌 / 命中反馈 / 入场重播 */
(function () {
  'use strict'

  const SUBJECTS = [
    ['chi', '语'], ['mat', '数'], ['eng', '英'], ['phy', '物'],
    ['chem', '化'], ['bio', '生'], ['tech', '技'], ['pe', '体'],
    ['omni', '万']
  ]

  /* 骰子 */
  const diceRow = document.getElementById('dice-row')
  const diceNote = document.getElementById('dice-note')
  const dice = []

  function makeDie(face) {
    const [key, label] = face
    const button = document.createElement('button')
    button.type = 'button'
    button.className = `die subject-${key}`
    button.dataset.subject = key
    button.textContent = label
    button.setAttribute('aria-label', `${label}学科骰`)
    button.addEventListener('click', () => {
      button.classList.toggle('is-selected')
      button.setAttribute('aria-pressed', button.classList.contains('is-selected') ? 'true' : 'false')
    })
    return button
  }

  SUBJECTS.slice(0, 8).forEach((face) => {
    const die = makeDie(face)
    dice.push(die)
    diceRow.appendChild(die)
  })

  function rollDice() {
    dice.forEach((die) => {
      die.classList.remove('fx-roll')
      void die.offsetWidth
      die.classList.add('fx-roll')
    })
    window.setTimeout(() => {
      dice.forEach((die, index) => {
        const face = SUBJECTS[Math.floor(Math.random() * SUBJECTS.length)]
        die.className = `die subject-${face[0]}`
        die.dataset.subject = face[0]
        die.textContent = face[1]
        die.setAttribute('aria-label', `${face[1]}学科骰`)
        if (index === 0) die.classList.add('is-selected')
      })
      if (diceNote) diceNote.textContent = '骰面已落定。学科命中会附着在角色上，触发反应。'
    }, 600)
  }

  document.querySelectorAll('[data-roll]').forEach((button) => button.addEventListener('click', rollDice))

  /* 卡牌 */
  const card = document.getElementById('reveal-card')
  const flipButton = document.querySelector('[data-flip]')

  function flipCard() {
    const revealed = card.classList.toggle('is-revealed')
    if (flipButton) flipButton.textContent = revealed ? '重置' : '翻开'
    card.setAttribute('aria-label', revealed ? '重置卡牌' : '翻开卡牌')
  }

  card.addEventListener('click', flipCard)
  if (flipButton) flipButton.addEventListener('click', (event) => { event.stopPropagation(); flipCard() })

  /* 命中反馈 */
  const hitStage = document.getElementById('hit-stage')
  const hitButton = document.querySelector('[data-hit]')
  const hitTarget = document.querySelector('.hit-target')
  let hitTimer = 0

  function hit() {
    window.clearTimeout(hitTimer)
    hitStage.querySelectorAll('.float-text, .spark').forEach((node) => node.remove())
    hitStage.classList.remove('is-hit')
    void hitStage.offsetWidth
    hitStage.classList.add('is-hit')

    const damage = document.createElement('span')
    damage.className = 'float-text'
    damage.textContent = `−${180 + Math.floor(Math.random() * 120)}`
    hitStage.appendChild(damage)

    for (let i = 0; i < 10; i += 1) {
      const spark = document.createElement('i')
      spark.className = 'spark'
      const angle = (Math.PI * 2 * i) / 10 + Math.random() * 0.4
      const distance = 40 + Math.random() * 50
      spark.style.setProperty('--dx', `${Math.cos(angle) * distance}px`)
      spark.style.setProperty('--dy', `${Math.sin(angle) * distance}px`)
      spark.style.left = '50%'
      spark.style.top = '50%'
      hitStage.appendChild(spark)
    }

    hitTimer = window.setTimeout(() => {
      hitStage.classList.remove('is-hit')
      hitStage.querySelectorAll('.float-text, .spark').forEach((node) => node.remove())
    }, 1800)
  }

  if (hitButton) hitButton.addEventListener('click', hit)
  if (hitTarget) hitTarget.addEventListener('click', hit)

  /* 重播入场 */
  document.querySelectorAll('[data-replay-words]').forEach((button) => {
    button.addEventListener('click', () => {
      const words = Array.from(document.querySelectorAll('.word'))
      const runes = Array.from(document.querySelectorAll('.landing-runes li'))
      words.forEach((node) => { node.style.animation = 'none' })
      runes.forEach((node) => { node.style.animation = 'none' })
      void document.body.offsetWidth
      words.forEach((node) => { node.style.animation = '' })
      runes.forEach((node) => { node.style.animation = '' })
    })
  })

  /* 顶栏 active */
  document.querySelectorAll('.topbar nav a').forEach((link) => {
    link.addEventListener('click', () => {
      document.querySelectorAll('.topbar nav a').forEach((node) => {
        node.classList.toggle('active', node === link)
        if (node === link) node.setAttribute('aria-current', 'page')
        else node.removeAttribute('aria-current')
      })
    })
  })
})()
