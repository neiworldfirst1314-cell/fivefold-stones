/* Canary Pro · static signed-in demo
   In-memory fixtures + localStorage only. No network, auth or real data. */
(function () {
  'use strict'

  const STORE_KEY = 'zvms-canary-pro-demo-v1'
  const WEEKDAYS = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
  const PALETTES = ['dawn', 'day', 'dusk', 'night']
  const CATEGORIES = [
    { key: 'onCampus', name: '校内时长', short: '校内', standard: 25, dot: 'on' },
    { key: 'offCampus', name: '校外时长', short: '校外', standard: 15, dot: 'off' },
    { key: 'social', name: '社会实践', short: '社会', standard: 18, dot: 'social' }
  ]
  const SAMPLE_HOURS = { onCampus: 12.5, offCampus: 7.5, social: 4 }
  const TYPE_LABELS = { 'on-campus': '校内', 'off-campus': '校外', 'social-practice': '社会实践' }
  const STATUS_LABELS = { effective: '已记录', pending: '待确认', refused: '未通过', open: '可报名', registered: '已报名' }
  const DEFAULTS = { name: '同学', bio: '正在收集每一次参与。', notifyStatus: true, notifyDigest: false }
  const PAGE_SIZE = 8

  const ACTIVITIES = [
    { id: 'p1', name: '校园图书馆整理', date: '2026-11-28', place: '图书馆二层', organizer: '青禾志愿社', type: 'on-campus', status: 'effective', hours: 6.5, note: '整理还书车与阅览区，协助读者查找书目。' },
    { id: 'p2', name: '操场器材维护', date: '2026-11-22', place: '东操场器材室', organizer: '体育组', type: 'on-campus', status: 'effective', hours: 4, note: '检查球类与训练器材，登记损耗情况。' },
    { id: 'p3', name: '社区环保宣传', date: '2026-11-16', place: '青禾社区文化站', organizer: '青禾志愿社', type: 'off-campus', status: 'effective', hours: 4, note: '发放分类指引，协助居民完成旧物回收登记。' },
    { id: 'p4', name: '敬老院周末陪伴', date: '2026-11-09', place: '松龄日间照料中心', organizer: '青禾志愿社', type: 'off-campus', status: 'effective', hours: 3.5, note: '陪老人做手工、读报，整理活动室。' },
    { id: 'p5', name: '校史馆讲解助理', date: '2026-11-02', place: '校史馆一层', organizer: '校史馆', type: 'on-campus', status: 'effective', hours: 2, note: '协助讲解员引导参观，维护展品秩序。' },
    { id: 'p6', name: '秋季义卖协助', date: '2026-10-25', place: '中心广场', organizer: '学生发展中心', type: 'social-practice', status: 'effective', hours: 4, note: '布置摊位、登记义卖物品并完成收尾。' },
    { id: 'p7', name: '校史馆夜间布展', date: '2026-12-06', place: '校史馆二层', organizer: '校史馆', type: 'on-campus', status: 'pending', hours: 3.5, note: '等待负责老师确认最终参与时长。' },
    { id: 'p8', name: '社区旧书交换', date: '2026-12-20', place: '青禾社区文化站', organizer: '青禾志愿社', type: 'social-practice', status: 'open', hours: null, note: '整理交换书目，维护现场秩序，活动结束后协助清点。' },
    { id: 'p9', name: '冬季校园导览', date: '2026-12-13', place: '校门广场', organizer: '招生办公室', type: 'on-campus', status: 'open', hours: null, note: '为来访家长提供路线讲解与集合点引导。' },
    { id: 'p10', name: '图书馆寒假整架', date: '2026-12-27', place: '图书馆三层', organizer: '图书馆', type: 'on-campus', status: 'open', hours: null, note: '按索书号整理寒假借阅区，需细心与耐心。' },
    { id: 'p11', name: '运动会检录协助', date: '2026-10-18', place: '西操场检录处', organizer: '体育组', type: 'on-campus', status: 'refused', hours: 3, note: '当天临时调整岗位，记录未通过。' }
  ]
  const NOTICES = [
    { id: 'pn1', tag: '时长', title: '十一月的义工时长已确认', date: '2026-12-04 09:10', body: '你在十一月提交的 4 条记录已完成复核。若对某条记录有疑问，可打开对应活动查看备注。' },
    { id: 'pn2', tag: '报名', title: '冬季校园导览仍有少量名额', date: '2026-12-03 16:40', body: '冬季校园导览开放补报名 5 个名额。集合地点在校门广场，请提前十分钟到场。' },
    { id: 'pn3', tag: '系统', title: '本周日 02:00 进行演示数据维护', date: '2026-12-02 11:05', body: '这是一条虚构的系统通知，用于展示未读、展开与已读状态。' },
    { id: 'pn4', tag: '活动', title: '社区旧书交换报名已截止', date: '2026-11-29 18:20', body: '感谢报名。活动负责人会在开始前一天发送集合提醒，请留意通知中心。' }
  ]

  const state = {
    route: 'home',
    detailId: '',
    palette: 'dusk',
    autoPalette: false,
    demo: 'empty',
    settings: { ...DEFAULTS },
    signups: [],
    read: [],
    filters: { q: '', status: '', type: '' },
    page: 1,
    expandedRecent: '',
    notifFilter: 'all',
    openNotif: '',
    scrollLab: false
  }
  let toastTimer = 0

  const $ = (selector, root) => (root || document).querySelector(selector)
  const $$ = (selector, root) => Array.from((root || document).querySelectorAll(selector))
  const esc = (value) => String(value == null ? '' : value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]))
  const round = (value) => Math.round(Number(value || 0) * 10) / 10

  function load () {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE_KEY) || 'null')
      if (!saved || typeof saved !== 'object') return
      state.palette = PALETTES.indexOf(saved.palette) === -1 ? 'dusk' : saved.palette
      state.autoPalette = !!saved.autoPalette
      state.demo = saved.demo === 'sample' ? 'sample' : 'empty'
      state.settings = { ...DEFAULTS, ...(saved.settings || {}) }
      state.signups = Array.isArray(saved.signups) ? saved.signups.filter((item) => item && typeof item.activityId === 'string') : []
      state.read = Array.isArray(saved.read) ? saved.read.filter((id) => typeof id === 'string') : []
    } catch (_) { /* storage optional */ }
  }
  function save () {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({
        palette: state.palette,
        autoPalette: state.autoPalette,
        demo: state.demo,
        settings: state.settings,
        signups: state.signups,
        read: state.read
      }))
    } catch (_) { /* private mode */ }
  }

  function paletteForHour (hour) {
    if (hour < 6 || hour >= 21) return 'night'
    if (hour < 10) return 'dawn'
    if (hour < 17) return 'day'
    return 'dusk'
  }
  function activePalette () { return state.autoPalette ? paletteForHour(new Date().getHours()) : state.palette }
  function applyPalette () {
    const palette = activePalette()
    document.body.dataset.palette = palette
    $$('[data-palette]').forEach((button) => button.classList.toggle('is-active', button.dataset.palette === palette))
    $$('[data-palette-quick]').forEach((button) => button.setAttribute('aria-pressed', String(!state.autoPalette && button.dataset.paletteQuick === state.palette)))
    const auto = $('[data-palette-auto]')
    if (auto) auto.checked = state.autoPalette
  }

  function hours () { return state.demo === 'sample' ? { ...SAMPLE_HOURS } : { onCampus: 0, offCampus: 0, social: 0 } }
  function totalHours () { const value = hours(); return round(value.onCampus + value.offCampus + value.social) }
  function formatHours (value) { return Number(value || 0).toFixed(1) }
  function activityHours (activity) { return state.demo === 'sample' ? activity.hours : activity.status === 'effective' ? 0 : null }
  function statusOf (activity) { return state.signups.some((item) => item.activityId === activity.id) ? 'registered' : activity.status }
  function isUnread (notice) { return state.read.indexOf(notice.id) === -1 }
  function unreadCount () { return NOTICES.filter(isUnread).length }
  function toast (message) {
    const node = $('[data-toast]')
    if (!node) return
    node.textContent = message
    node.classList.add('is-visible')
    clearTimeout(toastTimer)
    toastTimer = window.setTimeout(() => node.classList.remove('is-visible'), 2600)
  }
  function fmtShort (iso) { const parts = String(iso || '').split('-'); return parts.length === 3 ? `${parts[1]}.${parts[2]}` : iso || '' }
  function fmtDate (iso) { const parts = String(iso || '').split('-'); return parts.length === 3 ? `${Number(parts[1])}月${Number(parts[2])}日` : iso || '' }
  function statusTag (status) { return `<span class="status-tag status-tag--${status === 'registered' ? 'open' : status}">${STATUS_LABELS[status]}</span>` }
  function setClock () {
    const now = new Date()
    const clock = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
    $$('[data-clock]').forEach((node) => { node.textContent = clock })
    $$('[data-today-label]').forEach((node) => { node.textContent = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日 ${WEEKDAYS[now.getDay()]}` })
    const greeting = now.getHours() < 5 ? '晚上好' : now.getHours() < 9 ? '早上好' : now.getHours() < 12 ? '上午好' : now.getHours() < 18 ? '下午好' : '晚上好'
    $$('[data-greeting]').forEach((node) => { node.textContent = greeting })
  }
  function renderChrome () {
    const name = state.settings.name || DEFAULTS.name
    $$('[data-profile-name]').forEach((node) => { node.textContent = name })
    $$('[data-avatar]').forEach((node) => { node.textContent = name.slice(0, 1) || '同' })
    $$('[data-demo-state]').forEach((node) => { node.textContent = state.demo === 'sample' ? '示例数据' : '空白账号' })
    applyPalette()
    setClock()
    updateDrawerActive()
  }

  function drawerRoutes () {
    return { home: 'home', volunteers: 'volunteers', detail: 'volunteers', me: 'me', notifications: 'notifications', about: 'about' }
  }
  function updateDrawerActive () {
    const active = drawerRoutes()[state.route] || 'home'
    $$('[data-drawer-link]').forEach((link) => {
      const selected = link.dataset.drawerLink === active && !(state.route === 'home' && state.scrollLab)
      link.classList.toggle('is-selected', selected)
      if (selected) link.setAttribute('aria-current', 'page')
      else link.removeAttribute('aria-current')
      if (state.route === 'home' && state.scrollLab && link.dataset.drawerLink === 'lab') link.classList.add('is-selected')
    })
    const labLink = $('[data-drawer-link="lab"]')
    if (labLink) {
      labLink.classList.toggle('is-selected', state.scrollLab)
      if (state.scrollLab) labLink.setAttribute('aria-current', 'page'); else labLink.removeAttribute('aria-current')
    }
    const activeLink = $('.drawer__nav a.is-selected')
    const indicator = $('[data-drawer-indicator]')
    if (activeLink && indicator) {
      indicator.style.transform = `translateY(${activeLink.offsetTop}px)`
      indicator.style.height = `${activeLink.offsetHeight}px`
      indicator.classList.add('is-ready')
    } else if (indicator) {
      indicator.classList.remove('is-ready')
    }
  }

  function renderHome () {
    const data = hours()
    const total = totalHours()
    $$('[data-pro-total]').forEach((node) => { node.textContent = formatHours(total) })
    const breakdown = $('[data-total-breakdown]')
    if (breakdown) {
      breakdown.innerHTML = CATEGORIES.map((category) => `<div class="breakdown-item"><span class="breakdown-dot breakdown-dot--${category.dot}"></span><span>${category.short}</span><b>${formatHours(data[category.key])}</b></div>`).join('')
    }
    const grid = $('[data-hours-grid]')
    if (grid) {
      grid.innerHTML = CATEGORIES.map((category, index) => {
        const actual = data[category.key]
        const bonus = category.key === 'onCampus'
          ? Math.max(0, data.offCampus - 15) / 2
          : category.key === 'offCampus' ? Math.max(0, data.onCampus - 25) / 3 : 0
        const converted = actual + bonus
        const percent = Math.min(100, Math.round((actual / category.standard) * 100))
        const tone = percent >= 100 ? 'green' : percent >= 70 ? 'blue' : percent >= 40 ? 'amber' : 'rose'
        return `<article class="hour-category hour-category--${index}" data-hour-detail="${category.key}" tabindex="0" role="button" aria-label="查看${category.name}详情">
          <div class="hour-category__header"><h3 class="hour-category__title">${category.name}</h3><span class="hour-category__progress hour-category__progress--${tone}">${percent}%</span></div>
          <div class="hour-category__main"><span class="hour-category__actual hour-category__actual--${tone}">${formatHours(actual)}</span><span class="hour-category__unit">h</span></div>
          <div class="hour-category__detail"><span>标准要求</span><span>${category.standard}h</span></div>
          <div class="hour-category__detail"><span>折算后</span><span>${formatHours(converted)}h${bonus > 0 ? `<span class="hour-category__bonus">+${bonus.toFixed(1).replace(/\.0$/, '')}</span>` : ''}</span></div>
          <div class="hour-category__bar"><div class="hour-category__fill" style="transform:scaleX(${percent / 100})"></div></div>
        </article>`
      }).join('')
    }
    const stack = $('[data-recent-stack]')
    if (stack) {
      const recent = ACTIVITIES.filter((item) => item.status === 'effective' || item.status === 'pending').sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4)
      stack.innerHTML = recent.length ? recent.map((item) => {
        const status = statusOf(item)
        const value = activityHours(item)
        const open = state.expandedRecent === item.id
        return `<div class="recent-card">
          <button class="recent-card__head" type="button" data-recent-id="${item.id}" aria-expanded="${open ? 'true' : 'false'}">
            <span><b>${esc(item.name)}</b><small>${fmtShort(item.date)} · ${esc(item.place)} · ${TYPE_LABELS[item.type]}</small></span>
            <span class="recent-card__side">${statusTag(status)}<span class="recent-card__hours">${value === null ? '待记录' : `${formatHours(value)}h`}</span><span class="recent-card__expand">${open ? '收起' : '展开'}</span></span>
          </button>
          ${open ? `<div class="recent-card__body"><p>${esc(item.note)}</p><p>发起方：${esc(item.organizer)} · 状态：${STATUS_LABELS[status]}</p><a class="back-link" href="#/volunteers/${item.id}">打开详情 →</a></div>` : ''}
        </div>`
      }).join('') : '<p class="muted-copy">还没有记录。可以在右侧载入示例数据。</p>'
    }
  }

  function filteredActivities () {
    const q = state.filters.q.trim().toLowerCase()
    return ACTIVITIES
      .filter((item) => !q || `${item.name} ${item.place} ${item.organizer}`.toLowerCase().includes(q))
      .filter((item) => !state.filters.status || statusOf(item) === state.filters.status || (state.filters.status === 'open' && statusOf(item) === 'registered'))
      .filter((item) => !state.filters.type || item.type === state.filters.type)
      .sort((a, b) => b.date.localeCompare(a.date))
  }
  function renderVolunteers () {
    const form = $('[data-volunteer-filters]')
    if (form) {
      form.elements.q.value = state.filters.q
      form.elements.status.value = state.filters.status
      form.elements.type.value = state.filters.type
    }
    const all = filteredActivities()
    const maxPage = Math.max(1, Math.ceil(all.length / PAGE_SIZE))
    if (state.page > maxPage) state.page = maxPage
    const items = all.slice((state.page - 1) * PAGE_SIZE, state.page * PAGE_SIZE)
    const count = $('[data-volunteer-count]')
    if (count) count.textContent = `${all.length} 条记录`
    const grid = $('[data-record-grid]')
    const empty = $('[data-record-empty]')
    if (grid) {
      grid.innerHTML = items.map((item) => {
        const status = statusOf(item)
        const value = activityHours(item)
        return `<a class="record-card glass-panel" href="#/volunteers/${item.id}" data-record-id="${item.id}">
          <div class="record-card__top"><h2>${esc(item.name)}</h2><time class="record-card__date" datetime="${item.date}">${item.date.replace(/-/g, '.')}</time></div>
          <div class="record-card__meta"><span>${esc(item.place)}</span><i></i><span>${TYPE_LABELS[item.type]}</span><i></i><span>${esc(item.organizer)}</span></div>
          <p class="record-card__note">${esc(item.note)}</p>
          <div class="record-card__foot">${statusTag(status)}<span class="record-card__hours">${value === null ? '—' : formatHours(value)}<small>h</small></span><span class="recent-card__expand">查看 →</span></div>
        </a>`
      }).join('')
    }
    if (empty) empty.hidden = items.length > 0
    const pager = $('[data-volunteer-pager]')
    if (pager) {
      if (all.length <= PAGE_SIZE) {
        pager.innerHTML = ''
      } else {
        pager.innerHTML = `<button type="button" data-page="${state.page - 1}" ${state.page <= 1 ? 'disabled' : ''}>上一页</button>` +
          Array.from({ length: maxPage }, (_, index) => index + 1).map((page) => `<button type="button" data-page="${page}" class="${page === state.page ? 'is-active' : ''}" ${page === state.page ? 'aria-current="page"' : ''}>${page}</button>`).join('') +
          `<button type="button" data-page="${state.page + 1}" ${state.page >= maxPage ? 'disabled' : ''}>下一页</button><span>${state.page} / ${maxPage}</span>`
      }
    }
  }

  function renderDetail () {
    const host = $('[data-detail-content]')
    if (!host) return
    const item = ACTIVITIES.find((activity) => activity.id === state.detailId)
    if (!item) {
      host.innerHTML = '<div class="empty-state glass-panel"><span class="empty-mark">?</span><h2>找不到这条记录</h2><p>它可能已经被移除，或链接里的编号不正确。</p><a class="glass-button" href="#/volunteers">返回列表</a></div>'
      return
    }
    const status = statusOf(item)
    const value = activityHours(item)
    const registered = status === 'registered'
    const related = ACTIVITIES.filter((activity) => activity.id !== item.id && activity.type === item.type).slice(0, 3)
    host.innerHTML = `<article class="detail-card glass-panel">
      <div class="detail-head">
        <div><p class="mini-kicker">${TYPE_LABELS[item.type]} // ${item.id.toUpperCase()}</p><h1 id="detail-title">${esc(item.name)}</h1></div>
        ${statusTag(status)}
      </div>
      <div class="detail-meta"><span>${fmtDate(item.date)}</span><span>${esc(item.place)}</span><span>发起方 <b>${esc(item.organizer)}</b></span><span>记录时长 <b>${value === null ? '待记录' : `${formatHours(value)} h`}</b></span></div>
      <div class="detail-grid">
        <div class="detail-copy">
          <h2>活动说明</h2>
          <p>${esc(item.note)}</p>
          <div class="timeline">
            <div><time>${fmtShort(item.date)}</time><span>活动记录创建</span></div>
            <div><time>${status === 'effective' ? '次日' : '待定'}</time><span>${status === 'effective' ? '时长复核通过' : status === 'pending' ? '等待负责方确认时长' : '等待报名或结果'}</span></div>
            <div><time>现在</time><span>状态：${STATUS_LABELS[status]}</span></div>
          </div>
        </div>
        <aside class="detail-side">
          <div><span>类别</span><b>${TYPE_LABELS[item.type]}</b></div>
          <div><span>状态</span><b>${STATUS_LABELS[status]}</b></div>
          <div><span>地点</span><b>${esc(item.place)}</b></div>
          <div><span>发起方</span><b>${esc(item.organizer)}</b></div>
          <div><span>演示编号</span><b>${item.id.toUpperCase()}</b></div>
        </aside>
      </div>
      <div class="detail-actions">
        ${item.status === 'open' ? registered
          ? `<button class="glass-button" type="button" data-detail-leave="${item.id}">取消报名</button>`
          : `<button class="glass-button glass-button--primary" type="button" data-detail-join="${item.id}">报名此活动</button>` : ''}
        <a class="glass-button" href="#/volunteers">返回列表</a>
        ${related.length ? `<a class="glass-button" href="#/volunteers">查看更多同类记录</a>` : ''}
      </div>
    </article>`
  }

  function fillProfileForm () {
    const form = $('[data-profile-form]')
    if (!form) return
    form.elements.name.value = state.settings.name
    form.elements.bio.value = state.settings.bio
    form.elements.notifyStatus.checked = !!state.settings.notifyStatus
    form.elements.notifyDigest.checked = !!state.settings.notifyDigest
    const error = $('[data-profile-error]')
    const saved = $('[data-profile-saved]')
    if (error) error.textContent = ''
    if (saved) saved.textContent = ''
  }
  function renderProfile () {
    applyPalette()
    $$('[data-demo-state]').forEach((node) => { node.textContent = state.demo === 'sample' ? '示例数据' : '空白账号' })
  }

  function renderNotifications () {
    $$('[data-notif-filter]').forEach((button) => {
      const active = button.dataset.notifFilter === state.notifFilter
      button.classList.toggle('is-active', active)
      button.setAttribute('aria-selected', active ? 'true' : 'false')
    })
    const list = $('[data-notif-list]')
    const empty = $('[data-notif-empty]')
    if (!list) return
    const items = NOTICES.filter((notice) => state.notifFilter === 'all' || isUnread(notice) || state.openNotif === notice.id)
    list.innerHTML = items.map((notice) => {
      const unread = isUnread(notice)
      const open = state.openNotif === notice.id
      return `<li class="notif-item${unread ? ' is-unread' : ''}">
        <button class="notif-head" type="button" data-notif-toggle="${notice.id}" aria-expanded="${open ? 'true' : 'false'}">
          <span class="notif-dot" aria-hidden="true"></span>
          <span><b>${esc(notice.title)}</b><small>${esc(notice.tag)} · ${notice.date}</small></span>
          <span class="notif-state">${unread ? '未读' : '已读'}</span>
        </button>
        ${open ? `<div class="notif-body"><p>${esc(notice.body)}</p><div class="notif-actions"><button class="glass-button glass-button--compact" type="button" data-notif-toggle="${notice.id}">收起</button>${unread ? `<button class="glass-button glass-button--compact" type="button" data-notif-mark="${notice.id}">标为已读</button>` : ''}</div></div>` : ''}
      </li>`
    }).join('')
    if (empty) empty.hidden = items.length > 0
  }

  function openModal (html) {
    const dialog = $('[data-modal]')
    const body = $('[data-modal-body]')
    if (!dialog || !body) return
    body.innerHTML = html
    if (typeof dialog.showModal === 'function') dialog.showModal()
    else dialog.setAttribute('open', '')
  }
  function closeModal () {
    const dialog = $('[data-modal]')
    if (!dialog) return
    if (typeof dialog.close === 'function' && dialog.open) dialog.close()
    else dialog.removeAttribute('open')
  }
  function openHourDetail (key) {
    const category = CATEGORIES.find((item) => item.key === key)
    if (!category) return
    const data = hours()
    const value = data[key]
    const percent = Math.min(100, Math.round((value / category.standard) * 100))
    const records = ACTIVITIES.filter((item) => item.type === (key === 'social' ? 'social-practice' : key === 'onCampus' ? 'on-campus' : 'off-campus') && activityHours(item) !== null)
    openModal(`<p class="dialog-kicker">HOURS // ${category.key.toUpperCase()}</p><h2 class="dialog-title">${category.name}</h2>
      <p class="dialog-lead">${state.demo === 'sample' ? '以下为虚构示例记录。' : '当前是截图中的全为零空白账号状态。'}</p>
      <div class="dialog-grid"><div><dt>已记录</dt><dd>${formatHours(value)} h</dd></div><div><dt>完成进度</dt><dd>${percent}%</dd></div><div><dt>标准要求</dt><dd>${category.standard} h</dd></div><div><dt>记录条数</dt><dd>${records.length} 条</dd></div></div>
      <div class="hour-category__bar" style="margin-top:16px"><div class="hour-category__fill" style="transform:scaleX(${percent / 100})"></div></div>
      <div class="detail-copy" style="margin-top:16px"><p>${records.length ? records.map((item) => `${fmtDate(item.date)} · ${esc(item.name)}（${formatHours(activityHours(item))} h）`).join('<br>') : '暂无该类别的记录。可在个人主页载入示例数据。'}</p></div>
      <div class="dialog-actions"><a class="glass-button" href="#/volunteers">查看记录</a><button class="glass-button" type="button" data-dialog-close>关闭</button></div>`)
  }
  function joinActivity (id) {
    const item = ACTIVITIES.find((activity) => activity.id === id)
    if (!item || item.status !== 'open') return
    if (state.signups.some((signup) => signup.activityId === id)) { toast('已经报名过这个活动'); return }
    state.signups.push({ activityId: id, createdAt: new Date().toISOString() })
    save()
    closeModal()
    renderChrome()
    renderCurrent()
    toast(`已报名：${item.name}`)
  }
  function leaveActivity (id) {
    const before = state.signups.length
    state.signups = state.signups.filter((signup) => signup.activityId !== id)
    if (before === state.signups.length) return
    save()
    renderChrome()
    renderCurrent()
    toast('报名已取消')
  }

  function resolveRoute () {
    const hash = String(location.hash || '')
    if (hash === '#lab') return { name: 'home', lab: true }
    const raw = hash.replace(/^#\/?/, '').split('?')[0]
    if (!raw || raw === 'home' || raw === 'today' || raw === 'tabs' || raw === 'material') return { name: 'home' }
    if (raw.startsWith('volunteers/')) return { name: 'detail', id: raw.split('/')[1] || '' }
    if (raw === 'volunteers') return { name: 'volunteers' }
    if (raw === 'me' || raw === 'profile' || raw === 'appearance') return { name: 'me' }
    if (raw === 'notifications') return { name: 'notifications' }
    if (raw === 'about') return { name: 'about' }
    return { name: 'home' }
  }
  function renderCurrent () {
    $$('[data-view]').forEach((view) => { view.hidden = view.dataset.view !== state.route })
    updateDrawerActive()
    if (state.route === 'home') renderHome()
    if (state.route === 'volunteers') renderVolunteers()
    if (state.route === 'detail') renderDetail()
    if (state.route === 'me') renderProfile()
    if (state.route === 'notifications') renderNotifications()
  }
  function syncRoute (first) {
    const next = resolveRoute()
    const changed = next.name !== state.route || next.id !== state.detailId || !!next.lab !== state.scrollLab || first
    state.route = next.name
    state.detailId = next.id || ''
    state.scrollLab = !!next.lab
    if (state.route === 'me' && changed) fillProfileForm()
    renderCurrent()
    if (state.scrollLab) {
      window.setTimeout(() => {
        const lab = $('#lab')
        if (lab) lab.scrollIntoView({ behavior: first ? 'auto' : 'smooth', block: 'start' })
      }, 40)
    } else if (changed && !first) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
    if (!first) closeDrawer(false)
  }

  /* Drawer */
  function openDrawer () {
    const drawer = $('#drawer')
    const scrim = $('.scrim')
    const handle = $('[data-drawer-open]')
    if (!drawer) return
    drawer.classList.add('is-open')
    drawer.removeAttribute('inert')
    drawer.setAttribute('aria-hidden', 'false')
    if (scrim) scrim.hidden = false
    if (handle) handle.setAttribute('aria-expanded', 'true')
    document.body.style.overflow = 'hidden'
    document.body.style.paddingRight = `${window.innerWidth - document.documentElement.clientWidth}px`
    window.setTimeout(() => {
      updateDrawerActive()
      const first = $('.drawer__nav a')
      if (first) first.focus()
    }, 60)
  }
  function closeDrawer (restoreFocus) {
    const drawer = $('#drawer')
    const scrim = $('.scrim')
    const handle = $('[data-drawer-open]')
    if (!drawer || !drawer.classList.contains('is-open')) {
      if (scrim) scrim.hidden = true
      return
    }
    drawer.classList.remove('is-open')
    drawer.setAttribute('aria-hidden', 'true')
    drawer.setAttribute('inert', '')
    if (scrim) scrim.hidden = true
    if (handle) handle.setAttribute('aria-expanded', 'false')
    document.body.style.overflow = ''
    document.body.style.paddingRight = ''
    if (restoreFocus !== false && handle) window.setTimeout(() => handle.focus(), 60)
  }

  function setupDrawer () {
    let dragX = 0
    let dragging = false
    let pointerId = null
    let moved = false
    const handle = $('[data-drawer-open]')
    const drawer = $('#drawer')
    $$('[data-drawer-open]').forEach((button) => {
      button.addEventListener('click', (event) => {
        if (button.classList.contains('handle') && moved) { moved = false; return }
        if (drawer.classList.contains('is-open')) closeDrawer()
        else openDrawer()
      })
    })
    $$('[data-drawer-close]').forEach((button) => button.addEventListener('click', () => closeDrawer()))
    $$('[data-drawer-link]').forEach((link) => link.addEventListener('click', () => closeDrawer(false)))
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeDrawer()
      if (event.key !== 'Tab' || !drawer.classList.contains('is-open')) return
      const focusable = $$('a[href], button:not([disabled])', drawer).filter((node) => node.offsetParent !== null)
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
    })
    if (!handle) return
    handle.addEventListener('pointerdown', (event) => {
      if (drawer.classList.contains('is-open') || event.button !== 0) return
      dragging = true
      moved = false
      pointerId = event.pointerId
      dragX = event.clientX
      handle.setPointerCapture?.(event.pointerId)
    })
    handle.addEventListener('pointermove', (event) => {
      if (!dragging || event.pointerId !== pointerId) return
      const delta = Math.max(0, event.clientX - dragX)
      if (delta > 8) {
        moved = true
        drawer.style.opacity = String(Math.min(1, delta / 120))
        drawer.style.transform = `translateX(calc(-100% - 20px + ${Math.min(delta, 340)}px))`
      }
    })
    function endDrag (event) {
      if (!dragging) return
      const delta = Math.max(0, event.clientX - dragX)
      dragging = false
      drawer.style.transform = ''
      drawer.style.opacity = ''
      if (moved && delta > drawer.offsetWidth * 0.28) openDrawer()
      else if (moved) closeDrawer(false)
      window.setTimeout(() => { moved = false }, 0)
      pointerId = null
    }
    handle.addEventListener('pointerup', endDrag)
    handle.addEventListener('pointercancel', endDrag)
    window.addEventListener('resize', () => { if (drawer.classList.contains('is-open')) updateDrawerActive() })
  }

  /* Lab */
  function setupLab () {
    const lab = $('[data-lab]')
    if (!lab) return
    const sample = $('[data-glass-sample]')
    const tunes = $$('[data-tune]', lab)
    const sync = () => {
      const blur = Number(lab.querySelector('[data-tune="blur"]').value)
      const tint = Number(lab.querySelector('[data-tune="tint"]').value)
      const grain = Number(lab.querySelector('[data-tune="grain"]').value)
      const rim = Number(lab.querySelector('[data-tune="rim"]').value)
      const backdrop = lab.querySelector('[data-tune="backdrop"]').checked
      lab.style.setProperty('--lab-blur', `${blur}px`)
      lab.style.setProperty('--lab-tint', String(tint / 100))
      lab.style.setProperty('--lab-grain-strength', String(grain / 100))
      lab.style.setProperty('--lab-rim', String(rim / 100))
      lab.dataset.backdrop = backdrop ? 'on' : 'off'
      $$('[data-out="blur"]', lab).forEach((node) => { node.textContent = String(blur) })
      $$('[data-out="tint"]', lab).forEach((node) => { node.textContent = String(tint) })
      $$('[data-out="grain"]', lab).forEach((node) => { node.textContent = String(grain) })
      $$('[data-out="rim"]', lab).forEach((node) => { node.textContent = String(rim) })
    }
    tunes.forEach((input) => input.addEventListener('input', sync))
    const reset = lab.querySelector('[data-lab-reset]')
    if (reset) reset.addEventListener('click', () => {
      lab.querySelector('[data-tune="blur"]').value = '18'
      lab.querySelector('[data-tune="tint"]').value = '62'
      lab.querySelector('[data-tune="grain"]').value = '6'
      lab.querySelector('[data-tune="rim"]').value = '90'
      lab.querySelector('[data-tune="backdrop"]').checked = false
      sync()
    })
    sync()
  }

  function setupEvents () {
    window.addEventListener('hashchange', () => { closeModal(); syncRoute(false) })

    document.addEventListener('click', (event) => {
      const target = event.target.closest('button, a, [data-hour-detail], .record-card')
      if (!target) { if (!event.target.closest('#drawer')) closeDrawer(false); return }
      if (target.matches('[data-palette-quick]')) {
        state.palette = PALETTES.indexOf(target.dataset.paletteQuick) === -1 ? 'dusk' : target.dataset.paletteQuick
        state.autoPalette = false
        save(); renderChrome(); if (state.route === 'me') renderProfile()
        toast('Pro 配色已应用')
        return
      }
      if (target.matches('[data-palette]')) {
        state.palette = PALETTES.indexOf(target.dataset.palette) === -1 ? 'dusk' : target.dataset.palette
        state.autoPalette = false
        save(); renderChrome(); renderProfile()
        toast('Pro 配色已应用')
        return
      }
      if (target.matches('[data-demo-data]')) {
        state.demo = target.dataset.demoData === 'sample' ? 'sample' : 'empty'
        state.page = 1
        save(); renderChrome(); renderCurrent()
        toast(state.demo === 'sample' ? '已载入虚构示例数据' : '已清空为空白账号状态')
        return
      }
      if (target.matches('[data-hours-refresh]')) {
        const label = target.querySelector('span')
        target.disabled = true
        if (label) label.textContent = '刷新中…'
        window.setTimeout(() => {
          target.disabled = false
          if (label) label.textContent = '刷新'
          const feedback = $('[data-hours-feedback]')
          if (feedback) feedback.textContent = `已刷新 · ${new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}`
          renderHome()
        }, 620)
        return
      }
      if (target.matches('[data-hour-detail]')) {
        openHourDetail(target.dataset.hourDetail)
        return
      }
      if (target.matches('[data-recent-id]')) {
        state.expandedRecent = state.expandedRecent === target.dataset.recentId ? '' : target.dataset.recentId
        renderHome()
        return
      }
      if (target.matches('[data-page]')) {
        const page = Number(target.dataset.page)
        if (page >= 1) { state.page = page; renderVolunteers(); window.scrollTo({ top: 0, behavior: 'smooth' }) }
        return
      }
      if (target.matches('[data-detail-join]')) { joinActivity(target.dataset.detailJoin); return }
      if (target.matches('[data-detail-leave]')) { leaveActivity(target.dataset.detailLeave); return }
      if (target.matches('[data-reset-filters]')) {
        state.filters = { q: '', status: '', type: '' }
        state.page = 1
        renderVolunteers()
        return
      }
      if (target.matches('[data-dialog-close]')) {
        closeModal()
        return
      }
      if (target.matches('[data-notif-filter]')) {
        state.notifFilter = target.dataset.notifFilter
        renderNotifications()
        return
      }
      if (target.matches('[data-notif-toggle]')) {
        const id = target.dataset.notifToggle
        state.openNotif = state.openNotif === id ? '' : id
        if (state.openNotif && state.read.indexOf(id) === -1) { state.read.push(id); save(); renderChrome() }
        renderNotifications()
        return
      }
      if (target.matches('[data-notif-mark]')) {
        const id = target.dataset.notifMark
        if (state.read.indexOf(id) === -1) { state.read.push(id); save(); renderChrome(); renderNotifications(); toast('已标记为已读') }
        return
      }
      if (target.matches('[data-notif-readall]')) {
        state.read = Array.from(new Set(state.read.concat(NOTICES.map((notice) => notice.id))))
        save(); renderChrome(); renderNotifications(); toast('全部通知已标记为已读')
        return
      }
      if (target.matches('a[href^="#/"]') || target.matches('a[href="#lab"]')) closeDrawer(false)
    })

    const filter = $('[data-volunteer-filters]')
    if (filter) {
      filter.addEventListener('submit', (event) => {
        event.preventDefault()
        state.filters.q = filter.elements.q.value
        state.filters.status = filter.elements.status.value
        state.filters.type = filter.elements.type.value
        state.page = 1
        renderVolunteers()
      })
      filter.addEventListener('reset', () => {
        state.filters = { q: '', status: '', type: '' }
        state.page = 1
        window.setTimeout(renderVolunteers, 0)
      })
    }

    const auto = $('[data-palette-auto]')
    if (auto) auto.addEventListener('change', () => {
      state.autoPalette = auto.checked
      save(); renderChrome(); renderProfile()
      toast(state.autoPalette ? '已启用随时间自动切换' : '已固定为当前配色')
    })

    const profileForm = $('[data-profile-form]')
    if (profileForm) {
      profileForm.addEventListener('submit', (event) => {
        event.preventDefault()
        const error = $('[data-profile-error]')
        const saved = $('[data-profile-saved]')
        const name = profileForm.elements.name.value.trim()
        const bio = profileForm.elements.bio.value.trim()
        if (!name) { if (error) error.textContent = '显示名称不能为空。'; return }
        if (name.length > 16) { if (error) error.textContent = '显示名称最多 16 个字符。'; return }
        if (bio.length > 40) { if (error) error.textContent = '一句话简介最多 40 个字符。'; return }
        state.settings = { name, bio, notifyStatus: profileForm.elements.notifyStatus.checked, notifyDigest: profileForm.elements.notifyDigest.checked }
        save(); renderChrome(); renderHome()
        if (error) error.textContent = ''
        if (saved) saved.textContent = '已保存到本机演示数据。'
        toast('资料已保存')
      })
      profileForm.addEventListener('reset', () => {
        state.settings = { ...DEFAULTS }
        save(); fillProfileForm(); renderChrome(); renderHome(); renderProfile()
        toast('已恢复默认资料')
      })
    }

    const dialog = $('[data-modal]')
    if (dialog) dialog.addEventListener('click', (event) => { if (event.target === dialog) closeModal() })
    document.addEventListener('keydown', (event) => {
      if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('[data-hour-detail]')) {
        event.preventDefault(); openHourDetail(event.target.dataset.hourDetail)
      }
    })
    window.setInterval(setClock, 30000)
  }

  load()
  applyPalette()
  renderChrome()
  setupDrawer()
  setupLab()
  setupEvents()
  syncRoute(true)
})()
