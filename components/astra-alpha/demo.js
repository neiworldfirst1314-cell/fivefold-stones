/* Astra-Alpha · ZVMS 3D workspace demo
   In-memory fixtures + localStorage only. No network, authentication or real data. */
(function () {
  'use strict'

  const STORE_KEY = 'zvms-astra-alpha-demo-v1'
  const WEEKDAYS = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
  const TYPE_LABELS = { 'on-campus': '校内', 'off-campus': '校外', 'social-practice': '社会实践' }
  const STATUS_LABELS = { effective: '已记录', pending: '待确认', refused: '未通过', open: '可报名', registered: '已报名' }
  const TONES = { effective: '111, 215, 196', pending: '169, 211, 255', refused: '255, 198, 107', open: '169, 211, 255', registered: '111, 215, 196' }
  const SAMPLE_HOURS = { onCampus: 12.5, offCampus: 7.5, social: 4 }
  const HOUR_CATEGORIES = [
    { key: 'onCampus', label: '校内时长', type: 'on-campus', standard: 25 },
    { key: 'offCampus', label: '校外时长', type: 'off-campus', standard: 15 },
    { key: 'social', label: '社会实践', type: 'social-practice', standard: 18 }
  ]
  const PAGE_SIZE = 8
  const PROFILE_GROUPS = [
    { id: 'account', kicker: '个人中心 01 / 03', title: '账号与身份', summary: '演示昵称、班级与角色' },
    { id: 'security', kicker: '个人中心 02 / 03', title: '本地数据与隐私', summary: '清除本地演示状态' },
    { id: 'preferences', kicker: '个人中心 03 / 03', title: '外观与会话', summary: '主题、示例数据与返回展厅' }
  ]
  const DEFAULTS = { name: '同学', className: '高一（3）班', bio: '正在记录每一次参与。' }

  const ACTIVITIES = [
    { id: 's1', name: '校园图书馆整理', date: '2026-11-28', place: '图书馆二层', organizer: '青禾志愿社', type: 'on-campus', status: 'effective', hours: 6.5, note: '整理还书车与阅览区，协助读者查找书目。' },
    { id: 's2', name: '操场器材维护', date: '2026-11-22', place: '东操场器材室', organizer: '体育组', type: 'on-campus', status: 'effective', hours: 4, note: '检查球类与训练器材，登记损耗情况。' },
    { id: 's3', name: '社区环保宣传', date: '2026-11-16', place: '青禾社区文化站', organizer: '青禾志愿社', type: 'off-campus', status: 'effective', hours: 4, note: '发放分类指引，协助居民完成旧物回收登记。' },
    { id: 's4', name: '敬老院周末陪伴', date: '2026-11-09', place: '松龄日间照料中心', organizer: '青禾志愿社', type: 'off-campus', status: 'effective', hours: 3.5, note: '陪老人做手工、读报，整理活动室。' },
    { id: 's5', name: '校史馆讲解助理', date: '2026-11-02', place: '校史馆一层', organizer: '校史馆', type: 'on-campus', status: 'effective', hours: 2, note: '协助讲解员引导参观，维护展品秩序。' },
    { id: 's6', name: '秋季义卖协助', date: '2026-10-25', place: '中心广场', organizer: '学生发展中心', type: 'social-practice', status: 'effective', hours: 4, note: '布置摊位、登记义卖物品并完成收尾。' },
    { id: 's7', name: '校史馆夜间布展', date: '2026-12-06', place: '校史馆二层', organizer: '校史馆', type: 'on-campus', status: 'pending', hours: 3.5, note: '等待负责老师确认最终参与时长。' },
    { id: 's8', name: '社区旧书交换', date: '2026-12-20', place: '青禾社区文化站', organizer: '青禾志愿社', type: 'social-practice', status: 'open', hours: null, note: '整理交换书目，维护现场秩序，活动结束后协助清点。' },
    { id: 's9', name: '冬季校园导览', date: '2026-12-13', place: '校门广场', organizer: '招生办公室', type: 'on-campus', status: 'open', hours: null, note: '为来访家长提供路线讲解与集合点引导。' },
    { id: 's10', name: '图书馆寒假整架', date: '2026-12-27', place: '图书馆三层', organizer: '图书馆', type: 'on-campus', status: 'open', hours: null, note: '按索书号整理寒假借阅区，需细心与耐心。' },
    { id: 's11', name: '运动会检录协助', date: '2026-10-18', place: '西操场检录处', organizer: '体育组', type: 'on-campus', status: 'refused', hours: 3, note: '当天临时调整岗位，记录未通过。' }
  ]
  const NOTICES = [
    { id: 'sn1', tag: '时长', title: '十一月的义工时长已确认', date: '2026-12-04 09:10', tone: 'teal', body: '你在十一月提交的 4 条记录已完成复核。若对某条记录有疑问，可在活动详情中查看备注。' },
    { id: 'sn2', tag: '报名', title: '冬季校园导览仍有少量名额', date: '2026-12-03 16:40', tone: 'blue', body: '冬季校园导览开放补报名 5 个名额。集合地点在校门广场，请提前十分钟到场。' },
    { id: 'sn3', tag: '系统', title: '本周日 02:00 进行演示数据维护', date: '2026-12-02 11:05', tone: 'violet', body: '这是一条虚构的系统通知，用于展示未读、展开与已读状态。' },
    { id: 'sn4', tag: '活动', title: '社区旧书交换报名已截止', date: '2026-11-29 18:20', tone: 'amber', body: '感谢报名。活动负责人会在开始前一天发送集合提醒，请留意通知中心。' }
  ]

  const state = {
    view: 'home',
    active: 0,
    previous: 0,
    profileActive: 0,
    profilePrevious: 0,
    transitioning: false,
    transitioningTrack: 'home',
    zoom: 1,
    demo: 'empty',
    settings: { ...DEFAULTS },
    signups: [],
    read: ['sn4'],
    filters: { q: '', status: '', type: '' },
    page: 1,
    gyroState: 'unsupported',
    suppressClickUntil: 0
  }
  let transitionTimer = 0
  let toastTimer = 0
  let pointerRaf = 0
  let targetPointerX = 0
  let targetPointerY = 0
  let currentPointerX = 0
  let currentPointerY = 0
  let reduceMotion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false

  const $ = (selector, root) => (root || document).querySelector(selector)
  const $$ = (selector, root) => Array.from((root || document).querySelectorAll(selector))
  const esc = (value) => String(value == null ? '' : value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]))
  const round = (value) => Math.round(Number(value || 0) * 10) / 10

  function load () {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE_KEY) || 'null')
      if (!saved || typeof saved !== 'object') return
      state.demo = saved.demo === 'sample' ? 'sample' : 'empty'
      state.settings = { ...DEFAULTS, ...(saved.settings || {}) }
      state.signups = Array.isArray(saved.signups) ? saved.signups.filter((item) => item && typeof item.activityId === 'string') : []
      if (Array.isArray(saved.read)) state.read = saved.read.filter((id) => typeof id === 'string')
    } catch (_) { /* storage optional */ }
  }
  function save () {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({ demo: state.demo, settings: state.settings, signups: state.signups, read: state.read }))
    } catch (_) { /* private mode */ }
  }
  function hours () { return state.demo === 'sample' ? { ...SAMPLE_HOURS } : { onCampus: 0, offCampus: 0, social: 0 } }
  function totalHours () { const data = hours(); return round(data.onCampus + data.offCampus + data.social) }
  function activityHours (activity) { return state.demo === 'sample' ? activity.hours : activity.status === 'effective' ? 0 : null }
  function statusOf (activity) { return state.signups.some((item) => item.activityId === activity.id) ? 'registered' : activity.status }
  function isUnread (notice) { return state.read.indexOf(notice.id) === -1 }
  function unreadCount () { return NOTICES.filter(isUnread).length }
  function fmtDate (iso) { const parts = String(iso || '').split('-'); return parts.length === 3 ? `${Number(parts[1])}月${Number(parts[2])}日` : iso || '' }
  function fmtShort (iso) { const parts = String(iso || '').split('-'); return parts.length === 3 ? `${parts[1]}/${parts[2]}` : iso || '' }
  function toast (message) {
    const node = $('[data-toast]')
    if (!node) return
    node.textContent = message
    node.classList.add('is-visible')
    clearTimeout(toastTimer)
    toastTimer = window.setTimeout(() => node.classList.remove('is-visible'), 2600)
  }
  function brackets () { return '<span class="brackets" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' }
  function toneFor (status) { return TONES[status] || TONES.pending }
  function statusTag (status) { return `<span class="astra-status" style="--tone-rgb:${toneFor(status)}">${STATUS_LABELS[status]}</span>` }

  /* Clock */
  function updateClock () {
    const now = new Date()
    const time = now.toLocaleTimeString('zh-CN', { hour12: false })
    const date = `${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getDate()).padStart(2, '0')}周${'日一二三四五六'[now.getDay()]}`
    $$('[data-clock-time]').forEach((node) => { node.textContent = time })
    $$('[data-clock-date]').forEach((node) => { node.textContent = date })
  }
  function greeting () {
    const hour = new Date().getHours()
    if (hour < 5) return '晚上好'
    if (hour < 9) return '早上好'
    if (hour < 12) return '上午好'
    if (hour < 18) return '下午好'
    return '晚上好'
  }
  function renderChrome () {
    const name = state.settings.name || DEFAULTS.name
    $$('[data-profile-name]').forEach((node) => { node.textContent = name })
    $$('[data-view-link]').forEach((button) => {
      const active = button.dataset.viewLink === state.view
      button.classList.toggle('is-active', active)
      if (active) button.setAttribute('aria-current', 'page')
      else button.removeAttribute('aria-current')
    })
    updateClock()
  }

  /* Home / profile track content */
  function renderHomeTrack () {
    const track = $('[data-track="home"]')
    if (!track) return
    const name = state.settings.name || DEFAULTS.name
    const data = hours()
    const total = totalHours()
    const pending = unreadCount()
    track.innerHTML = `
      <section class="stage-module" data-home-module="0" aria-label="简要信息">
        <div class="cluster cluster--identity">
          <article class="card card--identity" data-draggable style="--tilt:6deg">
            ${brackets()}<span class="location">MODULE / 01</span>
            <div class="identity-hero"><p class="identity-greeting">${greeting()}</p><h2 class="identity-name">${esc(name)}</h2></div>
            <div class="identity-info">
              <div class="info-row"><span class="info-label">学号</span><span class="info-value">2026****</span></div>
              <div class="info-row"><span class="info-label">班级</span><span class="info-value">${esc(state.settings.className)}</span></div>
              <div class="info-row"><span class="info-label">角色</span><span class="info-value">学生</span></div>
              <div class="server-time"><span class="info-label">服务器时间</span><strong class="server-clock" data-clock-time>${new Date().toLocaleTimeString('zh-CN', { hour12: false })}</strong><span class="server-date" data-clock-date></span></div>
            </div>
          </article>
          <article class="card card--total" data-draggable style="--tilt:-6deg">
            ${brackets()}<span class="location">MODULE / 01</span>
            <div class="hours-display"><span class="hours-label">累计时长</span><span class="hours-value">${total % 1 === 0 ? total : total.toFixed(1)}</span><span class="hours-unit">h</span>${pending ? `<span class="pending-badge">${pending} 条待处理</span>` : ''}</div>
          </article>
        </div>
      </section>

      <section class="stage-module" data-home-module="1" aria-label="义工时长">
        <div class="cluster cluster--hours">
          ${HOUR_CATEGORIES.map((category, index) => {
            const value = data[category.key]
            const height = value === 0 ? 6 : Math.max(8, Math.round((value / Math.max(1, category.standard)) * 158))
            const tilt = index === 0 ? 8 : index === 2 ? -8 : 0
            return `<article class="hours-item" data-draggable style="--tilt:${tilt}deg">
              ${brackets()}
              <div class="bar-head"><span class="bar-label">${category.label}</span><span class="bar-index">0${index + 1}</span></div>
              <div class="bar-stage"><div class="bar-2d" style="height:${height}px"><span class="bar-2d__cap"></span></div></div>
              <div class="bar-display"><span class="bar-value">${value % 1 === 0 ? value : value.toFixed(1)}<span class="bar-unit">h</span></span><span class="bar-delta">标准 ${category.standard}h · ${Math.min(100, Math.round((value / category.standard) * 100))}%</span></div>
            </article>`
          }).join('')}
        </div>
      </section>

      <section class="stage-module" data-home-module="2" aria-label="最近义工">
        <div class="cluster cluster--activities">
          ${recentActivities().map((activity, index) => activityCard(activity, index)).join('')}
        </div>
      </section>

      <section class="stage-module" data-home-module="3" aria-label="通知与工作台">
        <div class="cluster cluster--extra">
          <article class="card card--extra" data-draggable style="--tilt:5deg">
            ${brackets()}<span class="location">MODULE / 04</span><h3 class="extra-title">通知与动态</h3>
            <div class="extra-list">
              ${NOTICES.map((notice) => {
                const unread = isUnread(notice)
                return `<button class="extra-item" type="button" data-notice-id="${notice.id}" style="--tone-rgb:${notice.tone === 'teal' ? '111, 215, 196' : notice.tone === 'violet' ? '169, 182, 255' : notice.tone === 'amber' ? '255, 198, 107' : '169, 211, 255'}"><span class="extra-dot"></span><span class="extra-item__body"><h4>${esc(notice.title)}</h4><p>${esc(notice.tag)} · ${notice.date}${unread ? ' · 未读' : ''}</p></span><span class="extra-item__action">↗</span></button>`
              }).join('')}
            </div>
          </article>
          <article class="card card--extra" data-draggable style="--tilt:-5deg">
            ${brackets()}<span class="location">MODULE / 04</span><h3 class="extra-title">演示工作台</h3>
            <p class="bar-delta" style="text-align:left;line-height:1.7">默认保持截图中的全为零状态。载入示例数据可查看完整的时长、记录与通知。</p>
            <div class="extra-list">
              <div class="extra-item" style="cursor:default"><span class="extra-dot" style="--tone-rgb:111,215,196"></span><span class="extra-item__body"><h4>累计时长</h4><p>${total} h · ${state.demo === 'sample' ? '示例数据' : '空白账号'}</p></span></div>
              <div class="extra-item" style="cursor:default"><span class="extra-dot"></span><span class="extra-item__body"><h4>最近记录</h4><p>${ACTIVITIES.filter((item) => item.status === 'effective').length} 条已记录</p></span></div>
            </div>
            <div class="dialog-actions">
              <button class="astra-btn astra-btn--primary" type="button" data-demo-data="sample">载入示例</button>
              <button class="astra-btn" type="button" data-demo-data="empty">清空</button>
              <button class="astra-btn" type="button" data-view-link="volunteers">打开列表</button>
            </div>
          </article>
        </div>
      </section>`
    updateClock()
    updateModules('home', true)
  }

  function recentActivities () {
    return ACTIVITIES.filter((item) => item.status === 'effective' || item.status === 'pending').slice(0, 6)
  }
  function activityCard (activity, index) {
    const slots = [[4, 10, 24], [28, 4, 24], [56, 14, 24], [12, 60, 24], [46, 48, 24], [72, 64, 23]]
    const slot = slots[index % slots.length]
    const status = statusOf(activity)
    const value = activityHours(activity)
    const rot = ((index % 3) - 1) * 1.4
    return `<div class="activity-slot" style="left:${slot[0]}%;top:${slot[1]}%;width:${slot[2]}%;rotate:${rot}deg">
      <article class="card card--activity" data-draggable data-activity-id="${activity.id}" role="button" tabindex="0" aria-label="查看${esc(activity.name)}详情" style="--tilt:${index % 2 ? -4 : 4}deg;--tone-rgb:${toneFor(status)}">
        ${brackets()}<span class="activity-status"></span>
        <h4 class="activity-title">${esc(activity.name)}</h4>
        <div class="activity-meta"><span>${fmtShort(activity.date)}</span><span class="meta-sep">·</span><span>${esc(activity.place)}</span></div>
        <div class="activity-type">${TYPE_LABELS[activity.type]} · ${STATUS_LABELS[status]}</div>
        <div class="activity-hours">${value === null ? '待记录' : `${value}h`}</div>
      </article>
    </div>`
  }

  function renderProfileTrack () {
    const track = $('[data-track="profile"]')
    if (!track) return
    const name = state.settings.name || DEFAULTS.name
    track.innerHTML = PROFILE_GROUPS.map((group, index) => {
      let cards = ''
      if (group.id === 'account') {
        cards = `<article class="card card--profile" data-draggable style="--tilt:6deg">${brackets()}<span class="profile-card__label">用户名</span><strong class="profile-card__value">${esc(name)}</strong><span class="profile-card__meta">学号 2026**** · ${esc(state.settings.className)}</span><button class="profile-card__action" type="button" data-edit-profile>编辑资料</button></article>
          <article class="card card--profile" data-draggable style="--tilt:-6deg">${brackets()}<span class="profile-card__label">身份</span><strong class="profile-card__value">学生</strong><span class="profile-card__meta">${esc(state.settings.className)} · 演示账号</span><span class="profile-card__meta">${esc(state.settings.bio)}</span></article>`
      } else if (group.id === 'security') {
        cards = `<article class="card card--profile" data-draggable style="--tilt:6deg">${brackets()}<span class="profile-card__label">本地数据</span><strong class="profile-card__value">浏览器存储</strong><span class="profile-card__meta">主题、报名与已读状态只保存在本机</span><button class="profile-card__action" type="button" data-clear-data>清除本地演示数据</button></article>
          <article class="card card--profile" data-draggable style="--tilt:-6deg">${brackets()}<span class="profile-card__label">安全边界</span><strong class="profile-card__value">无登录系统</strong><span class="profile-card__meta">本页不提供密码、设备或真实账号操作</span><span class="profile-card__meta">所有接口调用均为零</span></article>`
      } else {
        cards = `<article class="card card--profile" data-draggable style="--tilt:6deg">${brackets()}<span class="profile-card__label">外观</span><strong class="profile-card__value">切换主题</strong><span class="profile-card__meta">打开同一展厅的 Canary 或 Canary Pro</span><div class="dialog-actions"><a class="profile-card__action" href="../canary/">Canary</a><a class="profile-card__action" href="../canary-pro/">Canary Pro</a><a class="profile-card__action" href="../../skills/astra-alpha/SKILL.md">Skill ↗</a></div></article>
          <article class="card card--profile" data-draggable style="--tilt:-6deg">${brackets()}<span class="profile-card__label">演示数据</span><strong class="profile-card__value">${state.demo === 'sample' ? '示例数据' : '空白账号'}</strong><span class="profile-card__meta">加载记录以查看完整空间状态</span><div class="dialog-actions"><button class="profile-card__action" type="button" data-demo-data="sample">载入示例</button><button class="profile-card__action" type="button" data-demo-data="empty">清空</button><a class="profile-card__action profile-card__action--danger" href="../../">返回展厅</a></div></article>`
      }
      return `<section class="stage-module profile-module" data-profile-module="${index}" aria-label="${group.title}">
        <div class="profile-group">
          <div class="profile-group__heading"><span class="page-kicker">${group.kicker}</span><h2 class="page-title">${group.title}</h2><p class="page-summary">${group.summary}</p></div>
          <div class="cluster cluster--profile">${cards}</div>
        </div>
      </section>`
    }).join('')
    updateModules('profile', true)
  }

  /* Depth transitions and rail */
  function updateModules (track, instant) {
    const trackEl = $(`[data-track="${track}"]`)
    if (!trackEl) return
    const modules = $$('.stage-module', trackEl)
    const active = track === 'home' ? state.active : state.profileActive
    const previous = track === 'home' ? state.previous : state.profilePrevious
    const transitioning = state.transitioning && state.transitioningTrack === track
    if (instant) trackEl.classList.add('is-instant')
    modules.forEach((module, index) => {
      const visible = index === active || (transitioning && index === previous)
      const activeModule = index === active
      const z = activeModule ? 0 : -900
      const scale = activeModule ? 1 : 0.84
      module.style.transform = `translate(-50%, -50%) translate3d(0, 0, ${z}px) scale(${scale})`
      module.style.opacity = activeModule ? '1' : '0'
      module.style.visibility = visible ? 'visible' : 'hidden'
      module.style.zIndex = String(100 - Math.abs(index - active))
      module.setAttribute('aria-hidden', activeModule ? 'false' : 'true')
    })
    if (instant) {
      window.requestAnimationFrame(() => window.requestAnimationFrame(() => trackEl.classList.remove('is-instant')))
    }
  }
  function goTo (index) {
    if (state.view !== 'home' || state.transitioning) return
    const next = Math.max(0, Math.min(3, index))
    if (next === state.active) return
    state.previous = state.active
    state.active = next
    beginTransition('home')
  }
  function goProfile (index) {
    if (state.view !== 'profile' || state.transitioning) return
    const next = Math.max(0, Math.min(PROFILE_GROUPS.length - 1, index))
    if (next === state.profileActive) return
    state.profilePrevious = state.profileActive
    state.profileActive = next
    beginTransition('profile')
  }
  function beginTransition (track) {
    state.transitioning = true
    state.transitioningTrack = track
    updateModules(track, false)
    updateRail()
    triggerWarp()
    clearTimeout(transitionTimer)
    transitionTimer = window.setTimeout(() => {
      state.transitioning = false
      updateModules(track, false)
      updateRail()
    }, 650)
  }
  function updateRail () {
    const rail = $('[data-depth-rail]')
    if (!rail) return
    const items = state.view === 'profile' ? PROFILE_GROUPS : state.view === 'home' ? [
      { title: '简要信息' }, { title: '义工时长' }, { title: '最近义工' }, { title: '其他' }
    ] : []
    const active = state.view === 'profile' ? state.profileActive : state.active
    rail.hidden = state.view === 'volunteers'
    $('[data-rail-current]').textContent = String(active + 1).padStart(2, '0')
    $('[data-rail-total]').textContent = String(items.length || 4).padStart(2, '0')
    $('[data-rail-progress]').style.width = items.length > 1 ? `${(active / (items.length - 1)) * 100}%` : '0%'
    $('[data-rail-ticks]').innerHTML = items.map((item, index) => `<button type="button" class="${index === active ? 'is-active' : ''}${index < active ? ' is-past' : ''}" data-rail-index="${index}" role="tab" aria-selected="${index === active}" aria-label="转到${esc(item.title)}"></button>`).join('')
    $('[data-rail-hint]').textContent = state.view === 'profile' ? '三组个人设置' : '两侧滑动 · 滚轮缩放'
  }

  /* Route and view */
  function setView (view, first) {
    state.view = view
    const stageScene = $('[data-stage-scene]')
    const page = $('[data-page="volunteers"]')
    const homeTrack = $('[data-track="home"]')
    const profileTrack = $('[data-track="profile"]')
    if (stageScene) stageScene.hidden = view === 'volunteers'
    if (page) page.hidden = view !== 'volunteers'
    if (homeTrack) homeTrack.hidden = view !== 'home'
    if (profileTrack) profileTrack.hidden = view !== 'profile'
    if (view === 'volunteers') {
      $('[data-depth-rail]').hidden = true
      $('[data-zoom-hud]').hidden = true
      $('[data-drag-hint]').hidden = true
      const scroll = $('[data-page="volunteers"]')
      if (scroll) scroll.scrollTop = 0
      renderVolunteers()
    } else {
      $('[data-depth-rail]').hidden = false
      $('[data-zoom-hud]').hidden = false
      $('[data-drag-hint]').hidden = false
      if (view === 'home') updateModules('home', !!first)
      if (view === 'profile') updateModules('profile', !!first)
    }
    if (state.gyroState === 'unsupported' || state.gyroState === 'idle') $('[data-gyro-hud]').hidden = true
    else $('[data-gyro-hud]').hidden = view === 'volunteers'
    renderChrome()
    updateRail()
  }
  function syncRoute (first) {
    const raw = String(location.hash || '').replace(/^#\/?/, '').split('?')[0]
    let view = 'home'
    if (raw === 'volunteers' || raw.startsWith('volunteers/')) view = 'volunteers'
    else if (raw === 'me' || raw === 'profile') view = 'profile'
    const changed = view !== state.view
    if (changed) {
      if (view === 'profile') { state.profileActive = 0; state.profilePrevious = 0 }
      if (view === 'home' && state.view !== 'home') { state.active = 0; state.previous = 0 }
    }
    if (changed || first) setView(view, first)
    if (view === 'volunteers' && (changed || first)) renderVolunteers()
    if (changed) closeDialog()
  }

  /* Volunteer list */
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
    const pages = Math.max(1, Math.ceil(all.length / PAGE_SIZE))
    if (state.page > pages) state.page = pages
    const items = all.slice((state.page - 1) * PAGE_SIZE, state.page * PAGE_SIZE)
    $('[data-volunteer-count]').textContent = `${all.length} 条记录`
    $('[data-volunteer-grid]').innerHTML = items.map((activity) => {
      const status = statusOf(activity)
      const value = activityHours(activity)
      return `<article class="volunteer-card" data-volunteer-id="${activity.id}" tabindex="0" role="button" aria-label="查看${esc(activity.name)}详情" style="--tone-rgb:${toneFor(status)}">
        <div class="volunteer-card__top"><h2>${esc(activity.name)}</h2><time class="volunteer-card__date" datetime="${activity.date}">${activity.date.replace(/-/g, '.')}</time></div>
        <div class="volunteer-card__meta"><span>${esc(activity.place)}</span><i></i><span>${TYPE_LABELS[activity.type]}</span><i></i><span>${esc(activity.organizer)}</span></div>
        <p class="volunteer-card__note">${esc(activity.note)}</p>
        <div class="volunteer-card__foot">${statusTag(status)}<span class="volunteer-card__hours">${value === null ? '—' : `${value}h`}</span><span class="extra-item__action">详情 →</span></div>
      </article>`
    }).join('')
    $('[data-volunteer-empty]').hidden = items.length > 0
    const pager = $('[data-volunteer-pager]')
    if (pager) {
      pager.innerHTML = all.length <= PAGE_SIZE ? '' : `<button type="button" data-volunteer-page="${state.page - 1}" ${state.page <= 1 ? 'disabled' : ''}>上一页</button>` +
        Array.from({ length: pages }, (_, index) => index + 1).map((page) => `<button type="button" data-volunteer-page="${page}" class="${page === state.page ? 'is-active' : ''}" ${page === state.page ? 'aria-current="page"' : ''}>${page}</button>`).join('') +
        `<button type="button" data-volunteer-page="${state.page + 1}" ${state.page >= pages ? 'disabled' : ''}>下一页</button><span>${state.page} / ${pages}</span>`
    }
  }

  /* Dialog */
  function showDialog (html) {
    const dialog = $('[data-dialog]')
    const body = $('[data-dialog-body]')
    if (!dialog || !body) return
    body.innerHTML = html
    if (typeof dialog.showModal === 'function') dialog.showModal()
    else dialog.setAttribute('open', '')
  }
  function closeDialog () {
    const dialog = $('[data-dialog]')
    if (!dialog) return
    if (typeof dialog.close === 'function' && dialog.open) dialog.close()
    else dialog.removeAttribute('open')
  }
  function openActivity (id) {
    const item = ACTIVITIES.find((activity) => activity.id === id)
    if (!item) return
    const status = statusOf(item)
    const value = activityHours(item)
    const registered = status === 'registered'
    showDialog(`<p class="dialog-kicker">ACTIVITY // ${TYPE_LABELS[item.type]}</p><h2 class="dialog-title">${esc(item.name)}</h2>
      <p class="dialog-lead">${esc(item.note)}</p>
      <div class="dialog-grid">
        <div><dt>日期</dt><dd>${fmtDate(item.date)}</dd></div><div><dt>状态</dt><dd>${statusTag(status)}</dd></div>
        <div><dt>地点</dt><dd>${esc(item.place)}</dd></div><div><dt>发起方</dt><dd>${esc(item.organizer)}</dd></div>
        <div><dt>类别</dt><dd>${TYPE_LABELS[item.type]}</dd></div><div><dt>记录时长</dt><dd>${value === null ? '待记录' : `${value} h`}</dd></div>
      </div>
      <div class="dialog-actions">${item.status === 'open' ? registered ? `<button class="astra-btn" type="button" data-dialog-leave="${item.id}">取消报名</button>` : `<button class="astra-btn astra-btn--primary" type="button" data-dialog-join="${item.id}">报名此活动</button>` : ''}<button class="astra-btn" type="button" data-dialog-close>关闭</button></div>`)
  }
  function openNotice (id) {
    const notice = NOTICES.find((item) => item.id === id)
    if (!notice) return
    if (isUnread(notice)) { state.read.push(id); save() }
    showDialog(`<p class="dialog-kicker">NOTICE // ${esc(notice.tag)}</p><h2 class="dialog-title">${esc(notice.title)}</h2><p class="dialog-lead">${esc(notice.date)}</p><p class="dialog-lead" style="margin-top:14px">${esc(notice.body)}</p><div class="dialog-actions"><button class="astra-btn astra-btn--primary" type="button" data-dialog-close>知道了</button></div>`)
    renderHomeTrack()
    renderChrome()
  }
  function openEditProfile () {
    showDialog(`<p class="dialog-kicker">PROFILE // EDIT</p><h2 class="dialog-title">编辑演示资料</h2>
      <form class="dialog-form" data-profile-edit-form novalidate>
        <label class="astra-field"><span>显示名称</span><input name="name" type="text" maxlength="16" value="${esc(state.settings.name)}" required /></label>
        <label class="astra-field"><span>班级</span><select name="className"><option value="高一（3）班" ${state.settings.className === '高一（3）班' ? 'selected' : ''}>高一（3）班</option><option value="高二（1）班" ${state.settings.className === '高二（1）班' ? 'selected' : ''}>高二（1）班</option><option value="学生" ${state.settings.className === '学生' ? 'selected' : ''}>学生</option></select></label>
        <label class="astra-field"><span>一句话简介</span><input name="bio" type="text" maxlength="40" value="${esc(state.settings.bio)}" /></label>
        <p class="dialog-error" data-dialog-error></p>
        <div class="dialog-actions"><button class="astra-btn astra-btn--primary" type="submit">保存</button><button class="astra-btn" type="button" data-dialog-close>取消</button></div>
      </form>`)
  }
  function joinActivity (id) {
    const item = ACTIVITIES.find((activity) => activity.id === id)
    if (!item || item.status !== 'open') return
    if (state.signups.some((signup) => signup.activityId === id)) { toast('已经报名过这个活动'); return }
    state.signups.push({ activityId: id, createdAt: new Date().toISOString() })
    save(); closeDialog(); renderChrome(); renderHomeTrack(); renderVolunteers(); toast(`已报名：${item.name}`)
  }
  function leaveActivity (id) {
    const before = state.signups.length
    state.signups = state.signups.filter((signup) => signup.activityId !== id)
    if (before === state.signups.length) return
    save(); closeDialog(); renderChrome(); renderHomeTrack(); renderVolunteers(); toast('报名已取消')
  }

  /* Stage transitions, zoom, pointer and swipe */
  function triggerWarp () {
    state.warpUntil = performance.now() + 850
  }
  function clampZoom (value) { return Math.min(1.35, Math.max(0.72, Math.round(value * 100) / 100)) }
  function setZoom (value) {
    state.zoom = clampZoom(value)
    const zoom = $('[data-scene-zoom]')
    if (zoom) zoom.style.setProperty('--scene-scale', String(state.zoom))
    const label = $('[data-zoom-reset]')
    if (label) label.textContent = `${Math.round(state.zoom * 100)}%`
    const minus = $('[data-zoom="-1"]')
    const plus = $('[data-zoom="1"]')
    if (minus) minus.disabled = state.zoom <= 0.721
    if (plus) plus.disabled = state.zoom >= 1.349
  }
  function startPointerLoop () {
    if (pointerRaf) return
    pointerRaf = requestAnimationFrame(pointerFrame)
  }
  function pointerFrame () {
    const zoom = $('[data-scene-zoom]')
    if (!zoom) { pointerRaf = 0; return }
    const lerp = 0.14
    currentPointerX += (targetPointerX - currentPointerX) * lerp
    currentPointerY += (targetPointerY - currentPointerY) * lerp
    const settled = Math.abs(targetPointerX - currentPointerX) < 0.001 && Math.abs(targetPointerY - currentPointerY) < 0.001
    if (settled) { currentPointerX = targetPointerX; currentPointerY = targetPointerY }
    zoom.style.setProperty('--pointer-x', `${currentPointerY * -7}deg`)
    zoom.style.setProperty('--pointer-y', `${currentPointerX * 18}deg`)
    pointerRaf = settled ? 0 : requestAnimationFrame(pointerFrame)
  }
  function setupPointer () {
    const scene = $('[data-stage-scene]')
    if (!scene) return
    scene.addEventListener('pointermove', (event) => {
      if (reduceMotion) return
      targetPointerX = (event.clientX / window.innerWidth - 0.5) * 2
      targetPointerY = (event.clientY / window.innerHeight - 0.5) * 2
      startPointerLoop()
    })
    scene.addEventListener('pointerleave', () => {
      targetPointerX = 0
      targetPointerY = 0
      startPointerLoop()
    })
  }
  function setupSwipe () {
    const scene = $('[data-stage-scene]')
    if (!scene) return
    let startX = 0
    let startY = 0
    let track = false
    scene.addEventListener('pointerdown', (event) => {
      if (event.pointerType !== 'touch') return
      if (event.target.closest('button, a, input, textarea, select, .card, .hours-item')) return
      track = true; startX = event.clientX; startY = event.clientY
    }, { passive: true })
    scene.addEventListener('pointerup', (event) => {
      if (!track || event.pointerType !== 'touch') return
      track = false
      const dx = event.clientX - startX
      const dy = event.clientY - startY
      if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.25) {
        if (state.view === 'home') goTo(state.active + (dx < 0 ? 1 : -1))
        if (state.view === 'profile') goProfile(state.profileActive + (dx < 0 ? 1 : -1))
      }
    }, { passive: true })
    scene.addEventListener('pointercancel', () => { track = false })
  }
  function setupWheelZoom () {
    const scene = $('[data-stage-scene]')
    if (!scene) return
    scene.addEventListener('wheel', (event) => {
      if (Math.abs(event.deltaY) < 1) return
      const scrollable = event.target.closest('.cluster')
      if (scrollable && scrollable.scrollHeight > scrollable.clientHeight + 1) return
      event.preventDefault()
      setZoom(state.zoom + (event.deltaY > 0 ? -0.06 : 0.06))
    }, { passive: false })
  }
  function setupCardDrag () {
    let dragging = null
    let startX = 0
    let startY = 0
    let baseX = 0
    let baseY = 0
    let moved = false
    document.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'touch' || event.button !== 0) return
      const card = event.target.closest('[data-draggable]')
      if (!card || event.target.closest('button, a, input, select, textarea')) return
      dragging = card
      startX = event.clientX
      startY = event.clientY
      baseX = Number(card.dataset.dragX || 0)
      baseY = Number(card.dataset.dragY || 0)
      moved = false
      card.style.zIndex = '30'
      card.style.transition = 'none'
      card.setPointerCapture?.(event.pointerId)
    })
    document.addEventListener('pointermove', (event) => {
      if (!dragging || event.pointerType === 'touch') return
      const dx = event.clientX - startX
      const dy = event.clientY - startY
      if (Math.hypot(dx, dy) > 4) moved = true
      if (!moved) return
      const x = Math.max(-260, Math.min(260, baseX + dx))
      const y = Math.max(-180, Math.min(180, baseY + dy))
      dragging.dataset.dragX = String(x)
      dragging.dataset.dragY = String(y)
      dragging.style.setProperty('--drag-x', `${x}px`)
      dragging.style.setProperty('--drag-y', `${y}px`)
    })
    function end (event) {
      if (!dragging) return
      const card = dragging
      dragging = null
      card.style.zIndex = ''
      card.style.transition = ''
      if (moved) state.suppressClickUntil = performance.now() + 180
      if (event && event.pointerType === 'touch') return
    }
    document.addEventListener('pointerup', end)
    document.addEventListener('pointercancel', end)
  }

  /* Starfield */
  function setupStarfield () {
    const canvas = document.getElementById('starfield')
    if (!canvas) return
    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return
    let width = 0
    let height = 0
    let dpr = 1
    let stars = []
    let speed = 0.9
    let frame = 0
    let running = false
    let last = 0

    function resetStar (star, randomDepth) {
      star.x = Math.random() * width - width / 2
      star.y = Math.random() * height - height / 2
      star.z = randomDepth ? Math.random() * 1000 : 1000
      star.pz = star.z
    }
    function init () {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = width < 720 ? 62 : 108
      stars = Array.from({ length: count }, () => { const star = { x: 0, y: 0, z: 0, pz: 0 }; resetStar(star, true); return star })
      if (reduceMotion) renderStatic()
    }
    function renderStatic () {
      ctx.clearRect(0, 0, width, height)
      stars.forEach((star) => {
        const sx = (star.x / star.z) * 400 + width / 2
        const sy = (star.y / star.z) * 400 + height / 2
        if (sx < 0 || sx > width || sy < 0 || sy > height) return
        ctx.fillStyle = `rgba(238, 246, 255, ${Math.max(0.08, 1 - star.z / 1000) * 0.55})`
        ctx.beginPath(); ctx.arc(sx, sy, Math.max(0.3, (1 - star.z / 1000) * 1.4), 0, Math.PI * 2); ctx.fill()
      })
    }
    function draw (now) {
      if (!running) return
      if (now - last < 1000 / 24) { frame = requestAnimationFrame(draw); return }
      last = now
      ctx.globalCompositeOperation = 'destination-out'
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)'
      ctx.fillRect(0, 0, width, height)
      ctx.globalCompositeOperation = 'source-over'
      const warping = performance.now() < (state.warpUntil || 0)
      speed += ((warping ? 16 : 0.9) - speed) * 0.06
      const cx = width / 2
      const cy = height / 2
      if (warping) {
        ctx.beginPath()
        let drew = false
        stars.forEach((star) => {
          star.pz = star.z
          star.z -= speed
          if (star.z < 1) resetStar(star, false)
          const sx = (star.x / star.z) * 400 + cx
          const sy = (star.y / star.z) * 400 + cy
          const pz = Math.max(1, star.pz)
          const px = (star.x / pz) * 400 + cx
          const py = (star.y / pz) * 400 + cy
          if (sx < -120 || sx > width + 120 || sy < -120 || sy > height + 120) { star.pz = star.z; return }
          ctx.moveTo(px, py); ctx.lineTo(px + (sx - px) * 3.2, py + (sy - py) * 3.2); drew = true; star.pz = star.z
        })
        if (drew) { ctx.strokeStyle = 'rgba(169, 211, 255, 0.5)'; ctx.lineWidth = 1.1; ctx.stroke() }
      } else {
        stars.forEach((star) => {
          star.pz = star.z
          star.z -= speed
          if (star.z < 1) resetStar(star, false)
          const sx = (star.x / star.z) * 400 + cx
          const sy = (star.y / star.z) * 400 + cy
          if (sx < 0 || sx > width || sy < 0 || sy > height) { star.pz = star.z; return }
          const opacity = Math.max(0.1, 1 - star.z / 1000)
          ctx.fillStyle = `rgba(238, 246, 255, ${opacity})`
          ctx.beginPath(); ctx.arc(sx, sy, Math.max(0.3, (1 - star.z / 1000) * 1.7), 0, Math.PI * 2); ctx.fill()
          star.pz = star.z
        })
      }
      frame = requestAnimationFrame(draw)
    }
    function start () {
      if (running || reduceMotion || document.hidden) return
      running = true
      last = 0
      frame = requestAnimationFrame(draw)
    }
    function stop () { running = false; cancelAnimationFrame(frame) }
    init()
    start()
    window.addEventListener('resize', () => { init(); if (reduceMotion) renderStatic(); else start() })
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else start() })
    const media = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null
    if (media) media.addEventListener?.('change', (event) => {
      reduceMotion = event.matches
      if (reduceMotion) { stop(); renderStatic() } else start()
    })
  }

  /* Gyroscope */
  function setupGyro () {
    const Orientation = window.DeviceOrientationEvent
    const touchCapable = navigator.maxTouchPoints > 0 || 'ontouchstart' in window
    const support = Boolean(Orientation) && touchCapable
    const hud = $('[data-gyro-hud]')
    if (!support) { state.gyroState = 'unsupported'; if (hud) hud.hidden = true; return }
    state.gyroState = typeof Orientation.requestPermission === 'function' ? 'prompt' : 'idle'
    if (hud) hud.hidden = state.view === 'volunteers'
    updateGyroHud()
    if (typeof Orientation.requestPermission !== 'function') startGyro()
  }
  let gyroListening = false
  let gyroBaselinePitch = null
  let gyroBaselineRoll = null
  let gyroBaselineYaw = null
  let gyroYawSmooth = 0
  let screenAngle = 0
  function updateGyroHud () {
    const stateEl = $('[data-gyro-state]')
    const toggle = $('[data-gyro-toggle]')
    if (stateEl) {
      stateEl.textContent = { active: '已连接', prompt: '待授权', denied: '未授权', unsupported: '不可用', idle: '待启用' }[state.gyroState] || '待启用'
      stateEl.classList.toggle('is-denied', state.gyroState === 'denied')
    }
    if (toggle) {
      toggle.textContent = state.gyroState === 'active' ? '校准' : state.gyroState === 'denied' ? '陀螺仪不可用' : '启用陀螺仪'
      toggle.disabled = state.gyroState === 'denied'
    }
  }
  function clampNumber (value, min, max) { return Math.max(min, Math.min(max, value)) }
  function angleDiff (a, b) { let diff = a - b; while (diff > 180) diff -= 360; while (diff < -180) diff += 360; return diff }
  function updateScreenAngle () {
    if (screen.orientation && screen.orientation.angle !== undefined) screenAngle = screen.orientation.angle
    else if (window.orientation !== undefined) screenAngle = window.orientation
    else screenAngle = 0
  }
  function resetGyro () {
    gyroBaselinePitch = null; gyroBaselineRoll = null; gyroBaselineYaw = null; gyroYawSmooth = 0
    const zoom = $('[data-scene-zoom]')
    if (zoom) { zoom.style.setProperty('--gyro-x', '0deg'); zoom.style.setProperty('--gyro-y', '0deg'); zoom.style.setProperty('--gyro-z', '0deg') }
  }
  function onOrientation (event) {
    if (state.gyroState !== 'active' || reduceMotion) return
    if (event.alpha === null || event.beta === null || event.gamma === null) return
    const a = event.alpha * Math.PI / 180
    const b = event.beta * Math.PI / 180
    const g = event.gamma * Math.PI / 180
    const ca = Math.cos(a); const sa = Math.sin(a); const cb = Math.cos(b); const sb = Math.sin(b); const cg = Math.cos(g); const sg = Math.sin(g)
    const r31 = -cb * sg; const r32 = sb; const r33 = cb * cg
    const theta = screenAngle * Math.PI / 180; const c = Math.cos(theta); const s = Math.sin(theta)
    const pitch = Math.asin(clampNumber(r33, -1, 1)) * 180 / Math.PI
    const roll = Math.atan2(r31 * c + r32 * -s, r31 * s + r32 * c) * 180 / Math.PI
    const yaw = event.alpha
    if (gyroBaselinePitch === null) gyroBaselinePitch = pitch
    if (gyroBaselineRoll === null) gyroBaselineRoll = roll
    if (gyroBaselineYaw === null) gyroBaselineYaw = yaw
    const pitchDelta = clampNumber(angleDiff(pitch, gyroBaselinePitch) * 0.55, -9, 9)
    const rollDelta = clampNumber(angleDiff(roll, gyroBaselineRoll) * 0.65, -9, 9)
    const targetYaw = clampNumber(angleDiff(yaw, gyroBaselineYaw) * 1.05, -26, 26)
    gyroYawSmooth += (targetYaw - gyroYawSmooth) * 0.25
    const zoom = $('[data-scene-zoom]')
    if (!zoom) return
    zoom.style.setProperty('--gyro-x', `${-pitchDelta}deg`)
    zoom.style.setProperty('--gyro-z', `${rollDelta}deg`)
    zoom.style.setProperty('--gyro-y', `${-gyroYawSmooth}deg`)
  }
  function startGyro () {
    if (gyroListening) return
    gyroListening = true
    updateScreenAngle()
    window.addEventListener('deviceorientation', onOrientation)
    if (screen.orientation) screen.orientation.addEventListener('change', () => { updateScreenAngle(); resetGyro() })
    else window.addEventListener('orientationchange', () => { updateScreenAngle(); resetGyro() })
    state.gyroState = 'active'
    updateGyroHud()
  }
  async function enableGyro () {
    const Orientation = window.DeviceOrientationEvent
    try {
      if (typeof Orientation?.requestPermission === 'function') {
        const permission = await Orientation.requestPermission()
        if (permission !== 'granted') { state.gyroState = 'denied'; updateGyroHud(); return }
      }
      startGyro(); resetGyro()
    } catch (_) { state.gyroState = 'denied'; updateGyroHud() }
  }

  /* Demo actions */
  function rerenderAll () {
    renderHomeTrack(); renderProfileTrack(); renderChrome()
    if (state.view === 'volunteers') renderVolunteers()
    updateRail()
  }
  function setDemo (mode) {
    state.demo = mode === 'sample' ? 'sample' : 'empty'
    save(); rerenderAll(); toast(state.demo === 'sample' ? '已载入虚构示例数据' : '已清空为空白账号状态')
  }
  function clearLocalData () {
    try { localStorage.removeItem(STORE_KEY) } catch (_) { /* ignore */ }
    state.demo = 'empty'; state.settings = { ...DEFAULTS }; state.signups = []; state.read = ['sn4']
    rerenderAll(); closeDialog(); toast('本地演示数据已清除')
  }

  /* Events */
  function setupEvents () {
    window.addEventListener('hashchange', () => syncRoute(false))
    document.addEventListener('click', (event) => {
      const target = event.target.closest('button, a, [data-activity-id], [data-volunteer-id], [data-notice-id], [data-draggable]')
      if (!target) return
      if (performance.now() < state.suppressClickUntil) { event.preventDefault(); return }
      if (target.matches('[data-view-link]')) {
        const view = target.dataset.viewLink
        const next = view === 'volunteers' ? '#/volunteers' : view === 'profile' ? '#/me' : '#/'
        if (location.hash === next) setView(view, false)
        else location.hash = next
        return
      }
      if (target.matches('[data-zoom]')) { setZoom(state.zoom + Number(target.dataset.zoom) * 0.06); return }
      if (target.matches('[data-zoom-reset]')) { setZoom(1); return }
      if (target.matches('[data-rail-index]')) {
        const index = Number(target.dataset.railIndex)
        if (state.view === 'profile') goProfile(index)
        else goTo(index)
        return
      }
      if (target.matches('[data-demo-data]')) { setDemo(target.dataset.demoData); return }
      if (target.matches('[data-clear-data]')) { clearLocalData(); return }
      if (target.matches('[data-edit-profile]')) { openEditProfile(); return }
      if (target.matches('[data-dialog-close]')) { closeDialog(); return }
      if (target.matches('[data-dialog-join]')) { joinActivity(target.dataset.dialogJoin); return }
      if (target.matches('[data-dialog-leave]')) { leaveActivity(target.dataset.dialogLeave); return }
      if (target.matches('[data-volunteer-page]')) {
        const page = Number(target.dataset.volunteerPage)
        if (page >= 1) { state.page = page; renderVolunteers(); $('[data-page="volunteers"]').scrollTop = 0 }
        return
      }
      if (target.matches('[data-notice-id]')) { openNotice(target.dataset.noticeId); return }
      if (target.matches('[data-activity-id]') || target.matches('[data-volunteer-id]')) {
        const id = target.dataset.activityId || target.dataset.volunteerId
        openActivity(id)
        return
      }
      if (target.matches('[data-gyro-toggle]')) {
        if (state.gyroState === 'active') { resetGyro(); toast('陀螺仪基准已校准') }
        else enableGyro()
        return
      }
      if (target.matches('[data-gyro-reset]')) { resetGyro(); toast('视角已复位'); return }
    })
    document.addEventListener('keydown', (event) => {
      const tag = event.target && event.target.tagName
      if (event.target && (event.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(tag))) return
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        if (state.view === 'profile') { event.preventDefault(); goProfile(state.profileActive + 1) }
        else if (state.view === 'home') { event.preventDefault(); goTo(state.active + 1) }
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        if (state.view === 'profile') { event.preventDefault(); goProfile(state.profileActive - 1) }
        else if (state.view === 'home') { event.preventDefault(); goTo(state.active - 1) }
      } else if (event.key === 'Enter' || event.key === ' ') {
        if (event.target.matches('[data-activity-id]')) { event.preventDefault(); openActivity(event.target.dataset.activityId) }
        if (event.target.matches('[data-volunteer-id]')) { event.preventDefault(); openActivity(event.target.dataset.volunteerId) }
      }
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
    const dialog = $('[data-dialog]')
    if (dialog) {
      dialog.addEventListener('click', (event) => { if (event.target === dialog) closeDialog() })
      dialog.addEventListener('submit', (event) => {
        if (!event.target.matches('[data-profile-edit-form]')) return
        event.preventDefault()
        const form = event.target
        const name = form.elements.name.value.trim()
        const className = form.elements.className.value
        const bio = form.elements.bio.value.trim()
        const error = $('[data-dialog-error]')
        if (!name) { if (error) error.textContent = '显示名称不能为空。'; return }
        if (name.length > 16) { if (error) error.textContent = '显示名称最多 16 个字符。'; return }
        if (bio.length > 40) { if (error) error.textContent = '简介最多 40 个字符。'; return }
        state.settings = { name, className, bio }
        save(); closeDialog(); rerenderAll(); toast('资料已保存到本机')
      })
    }
  }

  /* Init */
  load()
  renderHomeTrack()
  renderProfileTrack()
  setZoom(1)
  setupEvents()
  setupPointer()
  setupSwipe()
  setupWheelZoom()
  setupCardDrag()
  setupStarfield()
  setupGyro()
  syncRoute(true)
  updateClock()
  window.setInterval(updateClock, 1000)
  window.setInterval(() => { if (!document.hidden) updateClock() }, 30000)
})()
