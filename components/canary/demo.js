/* Canary · ZVMS signed-in demo
   In-memory fixtures + localStorage only. No network, no auth, no real data. */
(function () {
  'use strict'

  const STORE_KEY = 'zvms-canary-demo-v1'
  const WEEKDAYS = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
  const CATEGORIES = [
    { key: 'onCampus', index: '01', code: 'ON-CAMPUS', name: '校内义工', type: 'on-campus', standard: 25 },
    { key: 'offCampus', index: '02', code: 'OFF-CAMPUS', name: '校外义工', type: 'off-campus', standard: 15 },
    { key: 'social', index: '03', code: 'SOCIAL', name: '社会实践', type: 'social-practice', standard: 18 }
  ]
  const SAMPLE_HOURS = { onCampus: 12.5, offCampus: 7.5, social: 4 }
  const TYPE_LABELS = { 'on-campus': '校内', 'off-campus': '校外', 'social-practice': '社会实践' }
  const STATUS_LABELS = { effective: '已记录', pending: '待确认', refused: '未通过', open: '可报名', registered: '已报名' }
  const DEFAULTS = { name: '同学', bio: '正在收集每一次参与。', email: 'student@example.invalid', notifyStatus: true, notifyDigest: false, notifyReminder: true }

  const ACTIVITIES = [
    { id: 'a1', name: '校园图书馆整理', date: '2026-11-28', place: '图书馆二层', organizer: '青禾志愿社', type: 'on-campus', scope: 'mine', status: 'effective', hours: 6.5, note: '整理还书车与阅览区，协助读者查找书目。' },
    { id: 'a2', name: '操场器材维护', date: '2026-11-22', place: '东操场器材室', organizer: '体育组', type: 'on-campus', scope: 'mine', status: 'effective', hours: 4, note: '检查球类与训练器材，登记损耗情况。' },
    { id: 'a3', name: '社区环保宣传', date: '2026-11-16', place: '青禾社区文化站', organizer: '青禾志愿社', type: 'off-campus', scope: 'mine', status: 'effective', hours: 4, note: '发放分类指引，协助居民完成旧物回收登记。' },
    { id: 'a4', name: '敬老院周末陪伴', date: '2026-11-09', place: '松龄日间照料中心', organizer: '青禾志愿社', type: 'off-campus', scope: 'mine', status: 'effective', hours: 3.5, note: '陪老人做手工、读报，整理活动室。' },
    { id: 'a5', name: '校史馆讲解助理', date: '2026-11-02', place: '校史馆一层', organizer: '校史馆', type: 'on-campus', scope: 'mine', status: 'effective', hours: 2, note: '协助讲解员引导参观，维护展品秩序。' },
    { id: 'a6', name: '秋季义卖协助', date: '2026-10-25', place: '中心广场', organizer: '学生发展中心', type: 'social-practice', scope: 'mine', status: 'effective', hours: 4, note: '布置摊位、登记义卖物品并完成收尾。' },
    { id: 'a7', name: '校史馆夜间布展', date: '2026-12-06', place: '校史馆二层', organizer: '校史馆', type: 'on-campus', scope: 'mine', status: 'pending', hours: 3.5, note: '等待负责老师确认最终参与时长。' },
    { id: 'a8', name: '社区旧书交换', date: '2026-12-20', place: '青禾社区文化站', organizer: '青禾志愿社', type: 'social-practice', scope: 'class', status: 'open', hours: null, note: '整理交换书目，维护现场秩序，活动结束后协助清点。', capacity: 12, joined: 8 },
    { id: 'a9', name: '冬季校园导览', date: '2026-12-13', place: '校门广场', organizer: '招生办公室', type: 'on-campus', scope: 'campus', status: 'open', hours: null, note: '为来访家长提供路线讲解与集合点引导。', capacity: 16, joined: 11 },
    { id: 'a10', name: '图书馆寒假整架', date: '2026-12-27', place: '图书馆三层', organizer: '图书馆', type: 'on-campus', scope: 'campus', status: 'open', hours: null, note: '按索书号整理寒假借阅区，需细心与耐心。', capacity: 10, joined: 10 },
    { id: 'a11', name: '运动会检录协助', date: '2026-10-18', place: '西操场检录处', organizer: '体育组', type: 'on-campus', scope: 'mine', status: 'refused', hours: 3, note: '当天临时调整岗位，记录未通过。' }
  ]

  const NOTICES = [
    { id: 'n1', tag: '时长', title: '十一月的义工时长已确认', date: '2026-12-04 09:10', body: '你在十一月提交的 4 条记录已完成复核。若对某条记录有疑问，可在活动详情中查看备注，或等待下一次统一核对。' },
    { id: 'n2', tag: '报名', title: '冬季校园导览仍有少量名额', date: '2026-12-03 16:40', body: '冬季校园导览开放补报名 5 个名额。集合地点在校门广场，请提前十分钟到场。' },
    { id: 'n3', tag: '系统', title: '本周日 02:00 进行演示数据维护', date: '2026-12-02 11:05', body: '这是一条虚构的系统通知，用于展示通知收件箱的未读、展开与已读状态。' },
    { id: 'n4', tag: '活动', title: '社区旧书交换报名已截止', date: '2026-11-29 18:20', body: '感谢报名。活动负责人会在开始前一天发送集合提醒，请留意通知中心。' }
  ]

  const state = {
    theme: 'light',
    demo: 'empty',
    scope: 'mine',
    filters: { q: '', status: '', type: '' },
    period: 'week',
    notifFilter: 'all',
    openNotif: '',
    settings: { ...DEFAULTS },
    signups: [],
    read: [],
    route: 'home'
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
      state.theme = saved.theme === 'dark' ? 'dark' : 'light'
      state.demo = saved.demo === 'sample' ? 'sample' : 'empty'
      state.settings = { ...DEFAULTS, ...(saved.settings || {}) }
      state.signups = Array.isArray(saved.signups) ? saved.signups.filter((item) => item && typeof item.activityId === 'string') : []
      state.read = Array.isArray(saved.read) ? saved.read.filter((id) => typeof id === 'string') : []
    } catch (_) { /* local storage is optional */ }
  }
  function save () {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({
        theme: state.theme,
        demo: state.demo,
        settings: state.settings,
        signups: state.signups,
        read: state.read
      }))
    } catch (_) { /* private mode */ }
  }

  function hours () {
    if (state.demo !== 'sample') return { onCampus: 0, offCampus: 0, social: 0 }
    return { ...SAMPLE_HOURS }
  }
  function totalHours () {
    const value = hours()
    return round(value.onCampus + value.offCampus + value.social)
  }
  function compactNumber (value, digits) {
    const number = Number(value || 0)
    if (digits) return number.toFixed(digits).replace(/\.0$/, '')
    return String(round(number)).replace(/\.0$/, '')
  }
  function activityHours (activity) {
    if (state.demo !== 'sample') return activity.status === 'effective' ? 0 : null
    return activity.hours
  }
  function statusOf (activity) {
    if (state.signups.some((item) => item.activityId === activity.id)) return 'registered'
    return activity.status
  }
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
  function fmtDate (iso) {
    const parts = String(iso || '').split('-')
    if (parts.length < 3) return iso || ''
    return `${Number(parts[1])}月${Number(parts[2])}日`
  }
  function fmtShort (iso) {
    const parts = String(iso || '').split('-')
    return parts.length === 3 ? `${parts[1]}.${parts[2]}` : iso || ''
  }
  function todayText () {
    const now = new Date()
    return { stamp: `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`, label: `${now.getMonth() + 1}月${now.getDate()}日 ${WEEKDAYS[now.getDay()]}`, greeting: `${now.getHours() < 12 ? '上午好' : now.getHours() < 18 ? '下午好' : '晚上好'}，${state.settings.name}！` }
  }

  function applyTheme () {
    document.documentElement.dataset.theme = state.theme
    document.body.dataset.theme = state.theme
    const meta = $('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', state.theme === 'dark' ? '#050608' : '#f4f6f8')
    $$('[data-set-theme]').forEach((button) => button.classList.toggle('is-active', button.dataset.setTheme === state.theme))
  }
  function renderChrome () {
    const name = state.settings.name || DEFAULTS.name
    $$('[data-profile-name]').forEach((node) => { node.textContent = name })
    $$('[data-avatar]').forEach((node) => { node.textContent = name.slice(0, 1) || '同' })
    const unread = unreadCount()
    const badge = $('[data-unread-badge]')
    if (badge) { badge.hidden = unread === 0; badge.textContent = String(unread) }
    $$('[data-demo-state]').forEach((node) => { node.textContent = state.demo === 'sample' ? '示例数据' : '空白账号' })
    applyTheme()
  }

  function setActiveNav (route) {
    const map = { home: 'home', activities: 'activities', register: 'register', stats: 'stats', me: 'me', notifications: 'notifications' }
    $$('[data-nav]').forEach((link) => {
      const active = map[route] === link.dataset.nav
      link.classList.toggle('is-active', active)
      if (active) link.setAttribute('aria-current', 'page')
      else link.removeAttribute('aria-current')
    })
  }

  function renderHome () {
    const now = todayText()
    $$('[data-today-stamp]').forEach((node) => { node.textContent = now.stamp })
    $$('[data-today-label]').forEach((node) => { node.textContent = now.label })
    $$('[data-greeting]').forEach((node) => { node.textContent = now.greeting })
    $$('[data-total-hours]').forEach((node) => { node.textContent = compactNumber(totalHours()) })
    const data = hours()
    const grid = $('[data-time-grid]')
    if (grid) {
      grid.innerHTML = CATEGORIES.map((category) => {
        const value = data[category.key]
        const percent = Math.min(100, Math.round((value / category.standard) * 100))
        const lit = Math.max(0, Math.min(24, Math.floor((value / category.standard) * 24 + 1e-6)))
        const gap = round(Math.abs(category.standard - value))
        return `
          <article class="time-card" data-time-card="${category.key}" tabindex="0" role="button" aria-label="查看${esc(category.name)}明细">
            <div class="time-card__top"><span class="time-card__index">${category.index}</span><span class="time-card__name">${esc(category.name)}</span><span class="time-card__code">${category.code}</span></div>
            <div class="time-card__value"><b>${compactNumber(value)}</b><small>H</small><span class="time-card__gap">${value >= category.standard ? '超' : '少'} ${gap} H</span></div>
            <div class="time-card__segments" aria-hidden="true">${Array.from({ length: 24 }, (_, index) => {
              const heights = [10, 6, 13, 8, 16, 11, 7, 15, 9, 12, 6, 14, 10, 7, 16, 8, 12, 6, 13, 9, 15, 7, 11, 9]
              const height = heights[index] + (index < lit ? 3 : 0)
              return `<i class="${index < lit ? 'is-lit' : ''}" style="height:${height}px"></i>`
            }).join('')}</div>
            <div class="time-card__foot"><div><span>标准</span><b>${category.standard}<small> H</small></b></div><div><span>进度</span><b>${percent}<small> %</small></b></div></div>
          </article>`
      }).join('')
    }
    const recent = $('[data-recent-list]')
    if (recent) {
      const items = ACTIVITIES.filter((item) => item.scope === 'mine').sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4)
      recent.innerHTML = items.map((item) => {
        const status = statusOf(item)
        const value = activityHours(item)
        return `<div class="recent-row">
          <time datetime="${item.date}">${fmtShort(item.date)}</time>
          <div><strong>${esc(item.name)}</strong><small>${esc(item.place)} · ${TYPE_LABELS[item.type]}</small></div>
          <span class="status-pill status-pill--${status}">${STATUS_LABELS[status]}</span>
          <span class="recent-row__hours">${value === null ? '待记录' : `${compactNumber(value)}h`}</span>
        </div>`
      }).join('')
    }
  }

  function scopedActivities () {
    if (state.scope === 'class') return ACTIVITIES.filter((item) => item.scope === 'class' || item.scope === 'mine')
    if (state.scope === 'campus') return ACTIVITIES.slice()
    return ACTIVITIES.filter((item) => item.scope === 'mine')
  }
  function filteredActivities () {
    const query = state.filters.q.trim().toLowerCase()
    return scopedActivities()
      .filter((item) => !query || `${item.name} ${item.place} ${item.organizer}`.toLowerCase().includes(query))
      .filter((item) => !state.filters.status || statusOf(item) === state.filters.status || (state.filters.status === 'open' && statusOf(item) === 'registered'))
      .filter((item) => !state.filters.type || item.type === state.filters.type)
      .sort((a, b) => b.date.localeCompare(a.date))
  }
  function renderActivities () {
    $$('[data-scope]').forEach((button) => {
      const active = button.dataset.scope === state.scope
      button.classList.toggle('is-active', active)
      button.setAttribute('aria-selected', active ? 'true' : 'false')
    })
    const form = $('[data-activity-filters]')
    if (form) {
      form.elements.q.value = state.filters.q
      form.elements.status.value = state.filters.status
      form.elements.type.value = state.filters.type
    }
    const items = filteredActivities()
    const count = $('[data-activity-count]')
    if (count) count.textContent = `${items.length} 条记录`
    const grid = $('[data-activity-grid]')
    const empty = $('[data-activity-empty]')
    if (!grid) return
    grid.innerHTML = items.map((item) => {
      const status = statusOf(item)
      const value = activityHours(item)
      const canJoin = status === 'open' || status === 'registered'
      return `<article class="activity-card" data-status="${status}" data-activity-id="${item.id}">
        <div class="activity-card__head"><h2>${esc(item.name)}</h2><time class="activity-card__date" datetime="${item.date}">${item.date.replace(/-/g, '.')}</time></div>
        <div class="activity-card__meta"><span>${esc(item.place)}</span><i></i><span>${TYPE_LABELS[item.type]}</span><i></i><span>${esc(item.organizer)}</span></div>
        <p class="activity-card__note">${esc(item.note)}</p>
        <div class="activity-card__foot">
          <span class="status-pill status-pill--${status === 'registered' ? 'open' : status}">${STATUS_LABELS[status]}</span>
          <span class="activity-card__hours">${value === null ? '—' : compactNumber(value)}<small>h</small></span>
          <div class="activity-card__actions">
            <button class="btn btn--flat" type="button" data-open-activity="${item.id}">详情</button>
            ${status === 'open' ? `<button class="btn btn--solid" type="button" data-join-activity="${item.id}">报名</button>` : ''}
            ${status === 'registered' ? `<button class="btn btn--flat" type="button" data-leave-activity="${item.id}">取消报名</button>` : ''}
          </div>
        </div>
      </article>`
    }).join('')
    if (empty) empty.hidden = items.length > 0
    $$('[data-scope-tabs] button').forEach((button) => { button.setAttribute('aria-selected', button.classList.contains('is-active') ? 'true' : 'false') })
  }

  function renderRegister () {
    const select = $('[data-register-select]')
    const openList = $('[data-open-list]')
    if (openList) {
      openList.innerHTML = ACTIVITIES.filter((item) => item.status === 'open').map((item) => {
        const registered = statusOf(item) === 'registered'
        const full = Number(item.joined || 0) >= Number(item.capacity || 0)
        return `<button class="open-row${full ? ' is-full' : ''}" type="button" data-pick-activity="${item.id}" ${registered ? 'disabled' : ''}>
          <span><b>${esc(item.name)}</b><small>${fmtDate(item.date)} · ${esc(item.place)}</small></span>
          <span>${registered ? '已报名' : full ? '已满' : `${item.joined}/${item.capacity}`}</span>
        </button>`
      }).join('')
    }
    if (select) {
      const previous = select.value
      select.innerHTML = '<option value="">请选择一个活动</option>' + ACTIVITIES.filter((item) => item.status === 'open' && statusOf(item) === 'open').map((item) => `<option value="${item.id}">${esc(item.name)} · ${fmtDate(item.date)}</option>`).join('')
      if (previous && select.querySelector(`option[value="${previous}"]`)) select.value = previous
      fillRegisterFields(select.value)
    }
    const list = $('[data-signup-list]')
    if (list) {
      if (!state.signups.length) {
        list.innerHTML = '<p class="muted-copy">还没有报名记录。</p>'
      } else {
        list.innerHTML = state.signups.slice().reverse().map((signup) => {
          const item = ACTIVITIES.find((activity) => activity.id === signup.activityId)
          if (!item) return ''
          return `<div class="signup-item"><span><b>${esc(item.name)}</b><small>${fmtDate(item.date)} · ${esc(item.place)}</small>${signup.note ? `<small>备注：${esc(signup.note)}</small>` : ''}</span><button class="btn btn--flat" type="button" data-cancel-signup="${item.id}">取消</button></div>`
        }).join('')
      }
    }
  }
  function fillRegisterFields (id) {
    const item = ACTIVITIES.find((activity) => activity.id === id)
    const date = $('[data-register-date]')
    const place = $('[data-register-place]')
    if (date) date.value = item ? fmtDate(item.date) : ''
    if (place) place.value = item ? item.place : ''
  }

  function periodData () {
    const sample = state.demo === 'sample'
    if (state.period === 'month') return { labels: ['第1周', '第2周', '第3周', '第4周', '第5周'], values: sample ? [3.5, 6, 2.5, 7, 5] : [0, 0, 0, 0, 0] }
    if (state.period === 'term') return { labels: ['9月', '10月', '11月', '12月', '1月'], values: sample ? [4, 8, 7, 5, 0] : [0, 0, 0, 0, 0] }
    return { labels: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'], values: sample ? [0, 2, 1.5, 0, 3, 2, 0] : [0, 0, 0, 0, 0, 0, 0] }
  }
  function renderStats () {
    const data = hours()
    const total = totalHours()
    const summary = $('[data-stat-summary]')
    if (summary) {
      summary.innerHTML = `
        <div class="stat-card"><span>累计记录</span><b>${compactNumber(total)}<small>h</small></b><em>三个类别合计</em></div>
        <div class="stat-card"><span>校内完成度</span><b>${Math.min(100, Math.round((data.onCampus / 25) * 100))}<small>%</small></b><em>标准 25h</em></div>
        <div class="stat-card"><span>校外完成度</span><b>${Math.min(100, Math.round((data.offCampus / 15) * 100))}<small>%</small></b><em>标准 15h</em></div>
        <div class="stat-card"><span>社会实践</span><b>${Math.min(100, Math.round((data.social / 18) * 100))}<small>%</small></b><em>标准 18h</em></div>`
    }
    const chart = periodData()
    const max = Math.max(1, ...chart.values)
    const bars = $('[data-bar-chart]')
    if (bars) {
      bars.innerHTML = chart.labels.map((label, index) => {
        const value = chart.values[index] || 0
        const height = value === 0 ? 3 : Math.max(5, (value / max) * 92)
        return `<div class="bar-col" title="${esc(label)}：${compactNumber(value)}h"><b>${value ? compactNumber(value) : '0'}</b><i style="--h:${height}%"></i><span>${esc(label)}</span></div>`
      }).join('')
    }
    $$('[data-period]').forEach((button) => {
      const active = button.dataset.period === state.period
      button.classList.toggle('is-active', active)
      button.setAttribute('aria-selected', active ? 'true' : 'false')
    })
    const legend = $('[data-chart-legend]')
    if (legend) legend.innerHTML = `<span>校内 ${compactNumber(data.onCampus)}h</span><span>校外 ${compactNumber(data.offCampus)}h</span><span>社会实践 ${compactNumber(data.social)}h</span>`
    const records = filteredRecords()
    const count = $('[data-record-count]')
    if (count) count.textContent = `${records.length} 条`
    const tbody = $('[data-record-table]')
    if (tbody) {
      tbody.innerHTML = records.length ? records.map((item) => {
        const value = activityHours(item)
        const status = statusOf(item)
        return `<tr data-record-id="${item.id}" tabindex="0"><td>${item.date.replace(/-/g, '.')}</td><td>${esc(item.name)}</td><td>${TYPE_LABELS[item.type]}</td><td>${value === null ? '待记录' : `${compactNumber(value)}h`}</td><td><span class="status-pill status-pill--${status === 'registered' ? 'open' : status}">${STATUS_LABELS[status]}</span></td></tr>`
      }).join('') : '<tr class="table-empty"><td colspan="5">当前还没有可显示的记录。到「个人资料」载入示例数据。</td></tr>'
    }
  }
  function filteredRecords () {
    return ACTIVITIES.filter((item) => item.scope === 'mine').sort((a, b) => b.date.localeCompare(a.date))
  }

  function fillProfileForm () {
    const form = $('[data-profile-form]')
    if (!form) return
    form.elements.name.value = state.settings.name
    form.elements.bio.value = state.settings.bio
    form.elements.email.value = state.settings.email
    form.elements.notifyStatus.checked = !!state.settings.notifyStatus
    form.elements.notifyDigest.checked = !!state.settings.notifyDigest
    form.elements.notifyReminder.checked = !!state.settings.notifyReminder
    const saved = $('[data-profile-saved]')
    if (saved) saved.textContent = ''
    const error = $('[data-profile-error]')
    if (error) error.textContent = ''
  }
  function renderProfile () {
    $$('[data-set-theme]').forEach((button) => button.classList.toggle('is-active', button.dataset.setTheme === state.theme))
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
      return `<li class="notif-item${unread ? ' is-unread' : ''}" data-notice-id="${notice.id}">
        <button class="notif-item__head" type="button" data-notif-toggle="${notice.id}" aria-expanded="${open ? 'true' : 'false'}">
          <span class="notif-item__dot" aria-hidden="true"></span>
          <span><b>${esc(notice.title)}</b><small>${esc(notice.tag)} · ${notice.date}</small></span>
          <span class="notif-item__state">${unread ? '未读' : '已读'}</span>
        </button>
        ${open ? `<div class="notif-body"><p>${esc(notice.body)}</p><div class="notif-actions"><button class="btn btn--flat" type="button" data-notif-toggle="${notice.id}">收起</button>${unread ? `<button class="btn btn--solid" type="button" data-notif-mark="${notice.id}">标为已读</button>` : ''}</div></div>` : ''}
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
  function openTimeDetail (key) {
    const category = CATEGORIES.find((item) => item.key === key)
    if (!category) return
    const data = hours()
    const value = data[category.key]
    const percent = Math.min(100, Math.round((value / category.standard) * 100))
    const records = ACTIVITIES.filter((item) => item.type === category.type && activityHours(item) !== null && item.scope === 'mine')
    openModal(`
      <p class="dialog-kicker">TIME // ${category.code}</p>
      <h2 class="dialog-title">${esc(category.name)}明细</h2>
      <p class="dialog-lead">标准 ${category.standard} 小时。${state.demo === 'sample' ? '当前展示示例记录。' : '当前为截图中的空白账号状态。'}</p>
      <div class="dialog-grid">
        <div><dt>已记录</dt><dd>${compactNumber(value)} H</dd></div>
        <div><dt>完成进度</dt><dd>${percent}%</dd></div>
        <div><dt>与标准差</dt><dd>${value >= category.standard ? '超出' : '还差'} ${round(Math.abs(category.standard - value))} H</dd></div>
        <div><dt>记录条数</dt><dd>${records.length} 条</dd></div>
      </div>
      <div class="progress-line" aria-hidden="true"><i style="width:${percent}%"></i></div>
      <div class="dialog-body"><p>${records.length ? records.map((item) => `${fmtDate(item.date)} · ${esc(item.name)}（${compactNumber(activityHours(item))}h）`).join('<br>') : '还没有该类别的小时记录。可在「个人资料 → 演示数据」载入示例。'}</p></div>
      <div class="dialog-actions"><a class="btn btn--flat" href="#/activities">查看活动</a><a class="btn btn--solid" href="#/stats">时长统计</a></div>
    `)
  }
  function openTotalDetail () {
    const data = hours()
    const total = totalHours()
    openModal(`
      <p class="dialog-kicker">TIME // SUMMARY</p>
      <h2 class="dialog-title">义工时长明细</h2>
      <p class="dialog-lead">${state.demo === 'sample' ? '当前展示虚构示例数据。' : '当前为截图中的空白账号状态，可在个人资料载入示例。'}</p>
      <div class="dialog-grid">
        <div><dt>总记录</dt><dd>${compactNumber(total)} H</dd></div>
        <div><dt>记录条数</dt><dd>${ACTIVITIES.filter((item) => activityHours(item) !== null).length} 条</dd></div>
        <div><dt>校内</dt><dd>${compactNumber(data.onCampus)} / 25 H</dd></div>
        <div><dt>校外</dt><dd>${compactNumber(data.offCampus)} / 15 H</dd></div>
        <div><dt>社会实践</dt><dd>${compactNumber(data.social)} / 18 H</dd></div>
        <div><dt>待确认</dt><dd>${ACTIVITIES.filter((item) => statusOf(item) === 'pending').length} 条</dd></div>
      </div>
      <div class="dialog-body"><p>标准要求：校内 25 小时、校外 15 小时、社会实践 18 小时。记录明细见「时长统计」。</p></div>
      <div class="dialog-actions"><a class="btn btn--flat" href="#/stats">打开时长统计</a><a class="btn btn--solid" href="#/me">载入示例数据</a></div>`)
  }
  function openActivity (id) {
    const item = ACTIVITIES.find((activity) => activity.id === id)
    if (!item) return
    const status = statusOf(item)
    const value = activityHours(item)
    const registered = status === 'registered'
    openModal(`
      <p class="dialog-kicker">ACTIVITY // ${esc(TYPE_LABELS[item.type])}</p>
      <h2 class="dialog-title">${esc(item.name)}</h2>
      <p class="dialog-lead">${esc(item.note)}</p>
      <div class="dialog-grid">
        <div><dt>日期</dt><dd>${fmtDate(item.date)}</dd></div>
        <div><dt>状态</dt><dd><span class="status-pill status-pill--${status === 'registered' ? 'open' : status}">${STATUS_LABELS[status]}</span></dd></div>
        <div><dt>地点</dt><dd>${esc(item.place)}</dd></div>
        <div><dt>发起方</dt><dd>${esc(item.organizer)}</dd></div>
        <div><dt>类别</dt><dd>${TYPE_LABELS[item.type]}</dd></div>
        <div><dt>记录时长</dt><dd>${value === null ? '待记录' : `${compactNumber(value)} H`}</dd></div>
      </div>
      ${item.status === 'open' ? `<div class="dialog-body"><p>名额 ${item.joined}/${item.capacity}。演示报名只保存在本机浏览器。</p></div><div class="dialog-actions">${registered ? `<button class="btn btn--flat" type="button" data-modal-leave="${item.id}">取消报名</button>` : `<button class="btn btn--solid" type="button" data-modal-join="${item.id}" ${item.joined >= item.capacity ? 'disabled' : ''}>${item.joined >= item.capacity ? '名额已满' : '报名此活动'}</button>`}<a class="btn btn--flat" href="#/register">打开报名页</a></div>` : `<div class="dialog-actions"><a class="btn btn--flat" href="#/activities">返回活动列表</a></div>`}
    `)
  }

  function joinActivity (id) {
    const item = ACTIVITIES.find((activity) => activity.id === id)
    if (!item || item.status !== 'open') return
    if (state.signups.some((signup) => signup.activityId === id)) { toast('已经报名过这个活动'); return }
    if (Number(item.joined || 0) >= Number(item.capacity || 0)) { toast('这个活动名额已满'); return }
    state.signups.push({ activityId: id, note: '', createdAt: new Date().toISOString() })
    save()
    closeModal()
    renderChrome()
    renderCurrent()
    toast(`已报名：${item.name}`)
  }
  function leaveActivity (id) {
    const before = state.signups.length
    state.signups = state.signups.filter((signup) => signup.activityId !== id)
    if (state.signups.length === before) return
    save()
    closeModal()
    renderChrome()
    renderCurrent()
    toast('报名已取消')
  }

  function resolveRoute () {
    const raw = String(location.hash || '').replace(/^#\/?/, '').split('?')[0]
    if (!raw || raw === 'home') return 'home'
    if (raw === 'activities' || raw.startsWith('activities/')) {
      const mode = raw.split('/')[1]
      if (mode === 'class' || mode === 'campus' || mode === 'mine') state.scope = mode
      else state.scope = 'mine'
      return 'activities'
    }
    if (raw === 'register') return 'register'
    if (raw === 'stats' || raw === 'work' || raw === 'chart') return 'stats'
    if (raw === 'me' || raw === 'profile' || raw === 'settings') return 'me'
    if (raw === 'notifications') return 'notifications'
    return 'home'
  }
  function renderCurrent () {
    const route = state.route
    $$('[data-view]').forEach((view) => { view.hidden = view.dataset.view !== route })
    setActiveNav(route)
    if (route === 'home') renderHome()
    if (route === 'activities') renderActivities()
    if (route === 'register') renderRegister()
    if (route === 'stats') renderStats()
    if (route === 'profile' || route === 'me') renderProfile()
    if (route === 'notifications') renderNotifications()
  }
  function syncRoute (first) {
    const next = resolveRoute()
    const changed = next !== state.route || first
    state.route = next
    if (changed) {
      if (next === 'me') fillProfileForm()
      renderCurrent()
      if (!first) window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      renderCurrent()
    }
  }

  function setupEvents () {
    window.addEventListener('hashchange', () => {
      closeAccountMenu()
      closeModal()
      syncRoute(false)
    })

    document.addEventListener('click', (event) => {
      const target = event.target.closest('a, button, [data-time-card], tr[data-record-id]')
      if (!target) {
        closeAccountMenu()
        return
      }
      if (target.matches('[data-theme-toggle]')) {
        event.preventDefault()
        state.theme = state.theme === 'light' ? 'dark' : 'light'
        save(); applyTheme(); renderProfile(); closeAccountMenu()
        toast(state.theme === 'dark' ? '已切换到深色 HUD' : '已切换到浅色')
        return
      }
      if (target.matches('[data-account-toggle]')) {
        event.preventDefault()
        const menu = $('[data-account-menu]')
        const open = !menu.hidden
        menu.hidden = open
        target.setAttribute('aria-expanded', String(!open))
        return
      }
      if (target.matches('[data-set-theme]')) {
        state.theme = target.dataset.setTheme === 'dark' ? 'dark' : 'light'
        save(); applyTheme(); renderProfile(); toast(state.theme === 'dark' ? '深色 HUD 已应用' : '浅色主题已应用')
        return
      }
      if (target.matches('[data-demo-data]')) {
        state.demo = target.dataset.demoData === 'sample' ? 'sample' : 'empty'
        save(); renderChrome(); renderCurrent()
        toast(state.demo === 'sample' ? '已载入虚构示例数据' : '已清空为空白账号状态')
        closeAccountMenu()
        return
      }
      if (target.matches('[data-help]')) {
        openModal(`<p class="dialog-kicker">HELP // DEMO</p><h2 class="dialog-title">这是一个静态演示</h2>
          <p class="dialog-lead">Canary 页面只在浏览器里运行，不连接后端，也不包含真实账号、学号、头像或业务数据。</p>
          <div class="dialog-body"><p>可用的交互包括：活动筛选与详情、演示报名、通知已读、时长统计切换、资料编辑、深浅色切换与示例数据加载。所有状态都只保存在本机 localStorage 的演示命名空间。</p></div>
          <div class="dialog-actions"><a class="btn btn--flat" href="../../">返回展厅</a><a class="btn btn--solid" href="#/me">打开个人资料</a></div>`)
        return
      }
      if (target.matches('[data-time-card]')) {
        openTimeDetail(target.dataset.timeCard)
        return
      }
      if (target.matches('[data-time-detail]')) {
        openTotalDetail()
        return
      }
      if (target.matches('[data-time-refresh]')) {
        const button = target
        const label = button.querySelector('span')
        button.disabled = true
        if (label) label.textContent = '刷新中…'
        window.setTimeout(() => {
          button.disabled = false
          if (label) label.textContent = '刷新'
          const feedback = $('[data-time-feedback]')
          if (feedback) feedback.textContent = `已刷新 · ${new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}`
          renderHome()
        }, 620)
        return
      }
      if (target.matches('[data-open-activity]')) { openActivity(target.dataset.openActivity); return }
      if (target.matches('[data-join-activity]')) { joinActivity(target.dataset.joinActivity); return }
      if (target.matches('[data-leave-activity]')) { leaveActivity(target.dataset.leaveActivity); return }
      if (target.matches('[data-modal-join]')) { joinActivity(target.dataset.modalJoin); return }
      if (target.matches('[data-modal-leave]')) { leaveActivity(target.dataset.modalLeave); return }
      if (target.matches('[data-pick-activity]')) {
        const select = $('[data-register-select]')
        if (select) { select.value = target.dataset.pickActivity; fillRegisterFields(select.value); select.focus() }
        return
      }
      if (target.matches('[data-cancel-signup]')) { leaveActivity(target.dataset.cancelSignup); return }
      if (target.matches('[data-scope]')) {
        state.scope = target.dataset.scope
        const next = `#/activities/${state.scope}`
        if (location.hash === next) renderActivities()
        else location.hash = next
        return
      }
      if (target.matches('[data-period]')) {
        state.period = target.dataset.period
        renderStats()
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
      if (target.matches('[data-notif-refresh]')) {
        target.disabled = true
        window.setTimeout(() => { target.disabled = false; renderNotifications(); toast('通知已刷新') }, 500)
        return
      }
      if (target.matches('tr[data-record-id]')) {
        openActivity(target.dataset.recordId)
        return
      }
      if (target.tagName === 'A' && target.getAttribute('href') === '#/') {
        closeAccountMenu()
        syncRoute(false)
      }
    })

    const filterForm = $('[data-activity-filters]')
    if (filterForm) {
      filterForm.addEventListener('submit', (event) => {
        event.preventDefault()
        state.filters.q = filterForm.elements.q.value
        state.filters.status = filterForm.elements.status.value
        state.filters.type = filterForm.elements.type.value
        renderActivities()
      })
      filterForm.addEventListener('reset', () => {
        state.filters = { q: '', status: '', type: '' }
        window.setTimeout(renderActivities, 0)
      })
    }

    const registerForm = $('[data-register-form]')
    if (registerForm) {
      registerForm.elements.activity.addEventListener('change', () => fillRegisterFields(registerForm.elements.activity.value))
      registerForm.addEventListener('submit', (event) => {
        event.preventDefault()
        const error = $('[data-register-error]')
        const id = registerForm.elements.activity.value
        const note = registerForm.elements.note.value.trim()
        const item = ACTIVITIES.find((activity) => activity.id === id)
        if (!item) { if (error) error.textContent = '请先选择一个活动。'; return }
        if (statusOf(item) !== 'open') { if (error) error.textContent = '该活动当前不可报名。'; return }
        if (!registerForm.elements.confirm.checked) { if (error) error.textContent = '请先确认报名信息。'; return }
        if (note.length > 80) { if (error) error.textContent = '备注不能超过 80 个字符。'; return }
        state.signups.push({ activityId: id, note, createdAt: new Date().toISOString() })
        save(); renderChrome(); renderCurrent()
        if (error) error.textContent = ''
        registerForm.reset()
        fillRegisterFields('')
        toast(`报名成功：${item.name}`)
      })
      registerForm.addEventListener('reset', () => {
        window.setTimeout(() => {
          fillRegisterFields('')
          const error = $('[data-register-error]')
          if (error) error.textContent = ''
        }, 0)
      })
    }

    const profileForm = $('[data-profile-form]')
    if (profileForm) {
      profileForm.addEventListener('submit', (event) => {
        event.preventDefault()
        const error = $('[data-profile-error]')
        const saved = $('[data-profile-saved]')
        const name = profileForm.elements.name.value.trim()
        const bio = profileForm.elements.bio.value.trim()
        const email = profileForm.elements.email.value.trim()
        if (!name) { if (error) error.textContent = '显示名称不能为空。'; return }
        if (name.length > 16) { if (error) error.textContent = '显示名称最多 16 个字符。'; return }
        if (bio.length > 40) { if (error) error.textContent = '一句话简介最多 40 个字符。'; return }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { if (error) error.textContent = '请输入可识别的邮箱格式（演示数据也可使用 example.invalid）。'; return }
        state.settings = {
          name, bio, email,
          notifyStatus: profileForm.elements.notifyStatus.checked,
          notifyDigest: profileForm.elements.notifyDigest.checked,
          notifyReminder: profileForm.elements.notifyReminder.checked
        }
        save(); renderChrome(); renderHome(); renderProfile()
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
    if (dialog) {
      dialog.addEventListener('click', (event) => {
        if (event.target === dialog) closeModal()
      })
    }
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeAccountMenu()
      if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('[data-time-card]')) {
        event.preventDefault(); openTimeDetail(event.target.dataset.timeCard)
      }
    })
  }

  function closeAccountMenu () {
    const menu = $('[data-account-menu]')
    const toggle = $('[data-account-toggle]')
    if (menu) menu.hidden = true
    if (toggle) toggle.setAttribute('aria-expanded', 'false')
  }

  load()
  applyTheme()
  setupEvents()
  renderChrome()
  syncRoute(true)
})()
