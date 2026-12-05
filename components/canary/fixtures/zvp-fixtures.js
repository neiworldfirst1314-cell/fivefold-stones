/*!
 * ZVMS theme demo fixture layer (shared by canary / canary-pro / astra-alpha).
 *
 * This file runs as a classic <script> before the original bundled SPA module.
 * It does four things:
 *   1. scopes localStorage/sessionStorage/IndexedDB keys to this demo;
 *   2. seeds a purely fictional local session (token + persisted store state);
 *   3. answers every API call from an in-memory fixture table;
 *   4. blocks every cross-origin request, so the demo never touches a real
 *      backend, account, avatar or third-party origin.
 *
 * Nothing here is production code and nothing here reads remote data.
 *
 * The bundled ZVMS frontend assets this layer services are MIT licensed;
 * see ../LICENSE for the upstream license text.
 */
(function () {
  'use strict'

  /* ------------------------------------------------------------------ */
  /* Demo-scoped browser storage                                        */
  /* ------------------------------------------------------------------ */
  /*
   * The SPA was built as a standalone app and uses unqualified keys such as
   * `token`, `user`, `security`, `vueuse-color-scheme` and `zvms.theme`.
   * GitHub Pages serves every project on one origin, so those generic keys
   * would otherwise collide with another deployment's keys.
   *
   * Scope every localStorage/sessionStorage key to this demo and theme. Keys
   * written by other deployments stay untouched, and this demo never reads
   * them. The Storage methods are overridden only in this page's realm; other
   * open pages on the origin keep their native Storage behavior.
   */
  var DEMO_SCOPE =
    'zvp-fivefold-stones:' +
    (document.documentElement.getAttribute('data-zvp-theme') || 'canary') +
    ':'

  try {
    window.__ZVMS_STORAGE_PREFIX__ = DEMO_SCOPE
  } catch (error) {
    // ignore
  }

  ;(function scopeWebStorage() {
    var StorageProto = window.Storage && window.Storage.prototype
    if (!StorageProto) return

    var nativeLocal
    var nativeSession
    try {
      nativeLocal = window.localStorage
      nativeSession = window.sessionStorage
    } catch (error) {
      // Storage can throw when disabled by the browser.
      return
    }
    if (!nativeLocal) return

    var getItem = StorageProto.getItem
    var setItem = StorageProto.setItem
    var removeItem = StorageProto.removeItem
    var key = StorageProto.key
    var clear = StorageProto.clear
    var lengthDescriptor = Object.getOwnPropertyDescriptor(StorageProto, 'length')
    var lengthGetter = lengthDescriptor && lengthDescriptor.get

    function prefixFor(storage) {
      if (storage === nativeLocal || storage === nativeSession) return DEMO_SCOPE
      return ''
    }

    function rawLength(storage) {
      if (lengthGetter) return lengthGetter.call(storage)
      return storage.length
    }

    function scopedKeys(storage, prefix) {
      var keys = []
      var total = rawLength(storage)
      for (var index = 0; index < total; index += 1) {
        var name = key.call(storage, index)
        if (typeof name === 'string' && name.indexOf(prefix) === 0) {
          keys.push(name.slice(prefix.length))
        }
      }
      return keys
    }

    StorageProto.getItem = function (name) {
      var prefix = prefixFor(this)
      if (!prefix) return getItem.apply(this, arguments)
      return getItem.call(this, prefix + String(name))
    }

    StorageProto.setItem = function (name, value) {
      var prefix = prefixFor(this)
      if (!prefix) return setItem.apply(this, arguments)
      return setItem.call(this, prefix + String(name), String(value))
    }

    StorageProto.removeItem = function (name) {
      var prefix = prefixFor(this)
      if (!prefix) return removeItem.apply(this, arguments)
      return removeItem.call(this, prefix + String(name))
    }

    StorageProto.clear = function () {
      var prefix = prefixFor(this)
      if (!prefix) return clear.apply(this, arguments)
      var keys = scopedKeys(this, prefix)
      for (var index = 0; index < keys.length; index += 1) {
        removeItem.call(this, prefix + keys[index])
      }
    }

    StorageProto.key = function (index) {
      var prefix = prefixFor(this)
      if (!prefix) return key.apply(this, arguments)
      var keys = scopedKeys(this, prefix)
      var position = Number(index)
      return position >= 0 && position < keys.length ? keys[position] : null
    }

    if (lengthGetter) {
      try {
        Object.defineProperty(StorageProto, 'length', {
          configurable: true,
          get: function () {
            var prefix = prefixFor(this)
            return prefix ? scopedKeys(this, prefix).length : lengthGetter.call(this)
          }
        })
      } catch (error) {
        // Method-level scoping still isolates reads/writes if length is fixed.
      }
    }
  })()

  /*
   * The app's IndexedDB response cache (`zvms4-cache`) is origin-scoped too.
   * Prefix database names so this demo cannot read or clear another
   * deployment's cache on the same Pages origin.
   */
  ;(function scopeIndexedDb() {
    var FactoryProto = window.IDBFactory && window.IDBFactory.prototype
    if (!FactoryProto) return
    var open = FactoryProto.open
    var deleteDatabase = FactoryProto.deleteDatabase
    try {
      FactoryProto.open = function (name, version) {
        var scoped = DEMO_SCOPE + String(name)
        if (arguments.length > 1) return open.call(this, scoped, version)
        return open.call(this, scoped)
      }
      FactoryProto.deleteDatabase = function (name) {
        return deleteDatabase.call(this, DEMO_SCOPE + String(name))
      }
    } catch (error) {
      // Browsers that freeze IDBFactory still get the CSP/network defenses.
    }
  })()

  /* ------------------------------------------------------------------ */
  /* Headless screenshot stabilizer                                     */
  /* ------------------------------------------------------------------ */
  /*
   * Automated checks sometimes freeze CSS animations before their end state.
   * The real UI uses `both`-filled entry animations whose first frame is
   * transparent, which can leave only the nav visible in a screenshot. For
   * WebDriver/headless Chrome only, force the entry animations to their final
   * visible state. Normal browsers keep the authentic motion.
   */
  ;(function installHeadlessStabilizer() {
    var headless = false
    try {
      headless = !!navigator.webdriver || /HeadlessChrome/i.test(navigator.userAgent)
    } catch (error) {
      headless = false
    }
    if (!headless) return
    document.documentElement.classList.add('zvp-headless-check')
    var style = document.createElement('style')
    style.id = 'zvp-headless-style'
    style.textContent =
      'html.zvp-headless-check *,html.zvp-headless-check *::before,html.zvp-headless-check *::after{' +
      'animation-duration:.001ms!important;animation-delay:0ms!important;animation-iteration-count:1!important;' +
      'transition-duration:.001ms!important;transition-delay:0ms!important}' +
      'html.zvp-headless-check .yg-route-enter-from,html.zvp-headless-check .yg-route-leave-to,' +
      'html.zvp-headless-check .yg-v2-page>*,html.zvp-headless-check .surface-enter,' +
      'html.zvp-headless-check .greeting,html.zvp-headless-check .identity-row,' +
      'html.zvp-headless-check .hours-panel,html.zvp-headless-check .work-lists{' +
      'opacity:1!important;transform:none!important;animation:none!important;transition:none!important}'
    ;(document.head || document.documentElement).appendChild(style)
  })()

  var DEMO_USER_ID = '00000001'
  var DEMO_USER_ID_2 = '00000002'
  var USER = {
    _id: 'fixture-demo-user',
    id: DEMO_USER_ID,
    name: '展厅同学',
    group: ['fixture-demo-class'],
    roles: ['student'],
    class_id: 'fixture-demo-class',
    banned: false
  }
  var GROUP = {
    _id: 'fixture-demo-class',
    name: '示例班级',
    type: 'class'
  }
  var TIME = {
    'on-campus': 18.5,
    'off-campus': 7,
    'social-practice': 4.5
  }
  var DEVICE_STATUS = {
    xuehai_id: '',
    primary_xuehai_id: 'fixture-demo-device',
    device_banned: false,
    device_ban_reason: null,
    device_ban_until: null
  }
  var ACTIVITIES = [
    {
      _id: 'fixture-demo-activity-a',
      name: '示例活动一（校内）',
      description: '虚构的演示活动，仅用于展示校内活动列表与详情布局。',
      type: 'on-campus',
      date: '2026-11-03T08:30:00',
      place: '示例地点一',
      status: 'effective',
      creator_name: '示例发布者',
      origin: 'fixture',
      mine: {
        _id: 'fixture-demo-member-1001',
        member: 'fixture-demo-user',
        status: 'effective',
        mode: 'on-campus',
        duration: 3.5
      }
    },
    {
      _id: 'fixture-demo-activity-b',
      name: '示例活动二（校外）',
      description: '虚构的演示活动，仅用于展示校外活动列表与详情布局。',
      type: 'off-campus',
      date: '2026-11-10T14:00:00',
      place: '示例地点二',
      status: 'effective',
      creator_name: '示例发布者',
      origin: 'fixture',
      mine: {
        _id: 'fixture-demo-member-1002',
        member: 'fixture-demo-user',
        status: 'effective',
        mode: 'off-campus',
        duration: 2.5
      }
    },
    {
      _id: 'fixture-demo-activity-c',
      name: '示例活动三（校内）',
      description: '虚构的演示活动，仅用于展示第三种活动状态与时长。',
      type: 'on-campus',
      date: '2026-10-20T07:30:00',
      place: '示例地点三',
      status: 'effective',
      creator_name: '示例发布者',
      origin: 'fixture',
      mine: {
        _id: 'fixture-demo-member-1003',
        member: 'fixture-demo-user',
        status: 'effective',
        mode: 'on-campus',
        duration: 4
      }
    },
    {
      _id: 'fixture-demo-activity-d',
      name: '示例活动四（社会实践）',
      description: '虚构的演示活动，仅用于展示待审核状态。',
      type: 'social-practice',
      date: '2026-09-22T09:00:00',
      place: '示例地点四',
      status: 'pending',
      creator_name: '示例发布者',
      origin: 'fixture',
      mine: {
        _id: 'fixture-demo-member-1004',
        member: 'fixture-demo-user',
        status: 'pending',
        mode: 'social-practice',
        duration: 0
      }
    },
    {
      _id: 'fixture-demo-activity-e',
      name: '示例活动五（校内）',
      description: '虚构的演示活动，仅用于展示较新的活动记录。',
      type: 'on-campus',
      date: '2026-12-08T13:00:00',
      place: '示例地点五',
      status: 'effective',
      creator_name: '示例发布者',
      origin: 'fixture',
      mine: {
        _id: 'fixture-demo-member-1005',
        member: 'fixture-demo-user',
        status: 'effective',
        mode: 'on-campus',
        duration: 2
      }
    }
  ]
  var NOTICES = [
    {
      id: 'fixture-demo-notice-1',
      title: '示例通知一（排班）',
      content: '这是一条虚构的演示通知，仅用于展示通知列表与已读状态。',
      author_id: 'fixture-demo-author',
      author_name: '示例发布者',
      source_ref: null,
      version: 1,
      created_at: '2026-12-01T08:00:00',
      updated_at: '2026-12-01T08:00:00',
      active: true
    },
    {
      id: 'fixture-demo-notice-2',
      title: '示例通知二（时长核对）',
      content: '这是一条虚构的演示通知，用于展示第二条通知与已读/未读样式。',
      author_id: 'fixture-demo-author',
      author_name: '示例发布者',
      source_ref: null,
      version: 1,
      created_at: '2026-11-25T17:30:00',
      updated_at: '2026-11-25T17:30:00',
      active: true
    }
  ]
  var READ_MAP = {
    'fixture-demo-notice-1': 1,
    'fixture-demo-notice-2': 1
  }
  var MEMBERS = [
    {
      _id: 'fixture-demo-member-2001',
      activity: 'fixture-demo-activity-a',
      member: 'fixture-demo-user',
      member_name: '展厅同学',
      mode: 'on-campus',
      status: 'effective',
      duration: 3.5,
      user: { _id: 'fixture-demo-user', id: USER.id, name: USER.name, class_id: GROUP._id }
    },
    {
      _id: 'fixture-demo-member-2002',
      activity: 'fixture-demo-activity-a',
      member: 'fixture-demo-user-2',
      member_name: '示例同学',
      mode: 'on-campus',
      status: 'effective',
      duration: 3.5,
      user: {
        _id: 'fixture-demo-user-2',
        id: DEMO_USER_ID_2,
        name: '示例同学',
        class_id: GROUP._id
      }
    }
  ]

  /* ------------------------------------------------------------------ */
  /* Fictional JWT. Decoded only by the demo app; nothing verifies it.   */
  /* ------------------------------------------------------------------ */

  function base64url(value) {
    return btoa(unescape(encodeURIComponent(JSON.stringify(value))))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '')
  }

  var issuedAt = Math.floor(Date.now() / 1000)
  var token =
    base64url({ alg: 'HS256', typ: 'JWT' }) +
    '.' +
    base64url({
      sub: USER._id,
      scope: 'access_token',
      per: USER.roles,
      roles: USER.roles,
      id: USER.id,
      name: USER.name,
      iat: issuedAt,
      exp: issuedAt + 60 * 60 * 24 * 365
    }) +
    '.fixture-signature'

  function seedSession() {
    try {
      localStorage.setItem('token', token)
      localStorage.setItem('security', '4')
      localStorage.setItem('vueuse-color-scheme', 'dark')
      localStorage.setItem('zvms.theme', 'canary')
      localStorage.setItem(
        'user',
        JSON.stringify({
          id: USER.id,
          _id: USER._id,
          name: USER.name,
          position: USER.roles,
          groups: USER.group,
          class_id: USER.class_id,
          isLogin: true,
          shouldResetPassword: false,
          banned: false,
          bannedNoticeAt: 0,
          banReason: '',
          banUntil: 0,
          time: {
            socialPractice: TIME['social-practice'],
            onCampus: TIME['on-campus'],
            offCampus: TIME['off-campus']
          },
          language: 'zh-CN',
          theme: 'canary'
        })
      )
    } catch (error) {
      // Storage can be unavailable in private mode; the app still renders.
    }
  }

  /* ------------------------------------------------------------------ */
  /* Request log                                                        */
  /* ------------------------------------------------------------------ */

  var log = {
    requests: [],
    blocked: [],
    csp: [],
    errors: []
  }

  try {
    window.__ZVMS_FIXTURE_LOG__ = log
  } catch (error) {
    // ignore
  }

  function recordRequest(method, url, status) {
    log.requests.push({ method: method, url: String(url), status: status })
  }

  function recordBlocked(url) {
    log.blocked.push(String(url))
  }

  function recordError(error) {
    var message = error && (error.stack || error.message) ? error.stack || error.message : String(error)
    log.errors.push(String(message))
  }

  window.addEventListener('error', function (event) {
    recordError(event.error || event.message)
  })
  window.addEventListener('unhandledrejection', function (event) {
    recordError(event.reason)
  })

  document.addEventListener('securitypolicyviolation', function (event) {
    log.csp.push({
      directive: event.effectiveDirective || event.violatedDirective || '',
      blockedURI: event.blockedURI || ''
    })
  })

  /* ------------------------------------------------------------------ */
  /* Extra outbound-transport stubs                                     */
  /* ------------------------------------------------------------------ */

  if (typeof window.EventSource === 'function') {
    var NativeEventSource = window.EventSource
    window.EventSource = function (url) {
      recordBlocked(url)
      return {
        url: String(url),
        readyState: 2,
        withCredentials: false,
        addEventListener: function () {},
        removeEventListener: function () {},
        close: function () {},
        onopen: null,
        onmessage: null,
        onerror: null
      }
    }
    window.EventSource.CONNECTING = 0
    window.EventSource.OPEN = 1
    window.EventSource.CLOSED = 2
    window.EventSource.prototype = NativeEventSource.prototype
  }

  try {
    if (navigator.sendBeacon) {
      navigator.sendBeacon = function (url) {
        recordBlocked(url)
        // Claim success so callers do not retry, but never send the payload.
        return true
      }
    }
  } catch (error) {
    // ignore
  }

  /* ------------------------------------------------------------------ */
  /* Fixture routing                                                    */
  /* ------------------------------------------------------------------ */

  function resolveUrl(raw) {
    try {
      return new URL(String(raw), window.location.href)
    } catch (error) {
      return null
    }
  }

  // Allow same-origin workers (the bundled app does not currently use any) but
  // refuse to spawn one pointed at a third-party origin.
  ;(function guardWorkers() {
    ;['Worker', 'SharedWorker'].forEach(function (name) {
      var Native = window[name]
      if (typeof Native !== 'function') return
      function Guarded(url) {
        var resolved = resolveUrl(url)
        if (!resolved || resolved.origin !== window.location.origin) {
          recordBlocked(url)
          throw new DOMException('Blocked external ' + name, 'SecurityError')
        }
        return new Native(url)
      }
      Guarded.prototype = Native.prototype
      try {
        window[name] = Guarded
      } catch (error) {
        // A frozen constructor is still covered by CSP worker-src.
      }
    })
  })()

  function isApiUrl(raw) {
    var url = resolveUrl(raw)
    if (!url) return false
    return url.pathname === '/api' || url.pathname.indexOf('/api/') === 0
  }

  function apiPath(raw) {
    var url = resolveUrl(raw)
    if (!url) return '/'
    return decodeURIComponent(url.pathname.replace(/^\/api/, '') || '/')
  }

  function envelope(data, extra) {
    var body = { status: 'ok', data: data }
    if (extra && typeof extra === 'object') {
      Object.keys(extra).forEach(function (key) {
        body[key] = extra[key]
      })
    }
    return body
  }

  function ok(method, rawUrl, body) {
    recordRequest(method, rawUrl, 200)
    return { status: 200, body: body }
  }

  function findActivity(id) {
    for (var index = 0; index < ACTIVITIES.length; index += 1) {
      if (ACTIVITIES[index]._id === id) return ACTIVITIES[index]
    }
    return ACTIVITIES[0]
  }

  function noticeList() {
    return { version: 1, notifications: NOTICES }
  }

  function handle(method, rawUrl, body) {
    var m = String(method || 'GET').toUpperCase()
    var path = apiPath(rawUrl)
    var query = {}
    var url = resolveUrl(rawUrl)
    if (url) {
      url.searchParams.forEach(function (value, key) {
        query[key] = value
      })
    }

    // Auth / infrastructure
    if (path === '/version') return ok(m, rawUrl, envelope('2026.12-fixture'))
    if (path === '/health') {
      recordRequest(m, rawUrl, 200)
      return { status: 200, body: 'OK', contentType: 'text/plain' }
    }
    if (path === '/cert') return ok(m, rawUrl, envelope('fixture-public-key'))
    if (path === '/v1/themes/server-time') {
      return ok(m, rawUrl, envelope({ hour: new Date().getHours(), now_iso: new Date().toISOString() }))
    }

    // Users
    if (/^\/v1\/users\/[^/]+\/time$/.test(path)) return ok(m, rawUrl, TIME)
    if (/^\/v1\/users\/[^/]+\/time_statistics$/.test(path)) {
      return ok(m, rawUrl, {
        'on-campus': { value: TIME['on-campus'], group: 12.4, grade: 15.1 },
        'off-campus': { value: TIME['off-campus'], group: 5.8, grade: 6.4 },
        'social-practice': { value: TIME['social-practice'], group: 3.2, grade: 3.9 }
      })
    }
    if (/^\/v1\/users\/me\/device$/.test(path)) return ok(m, rawUrl, envelope(DEVICE_STATUS))
    if (/^\/v1\/users\/[^/]+\/device$/.test(path)) return ok(m, rawUrl, envelope(DEVICE_STATUS))
    if (/^\/v1\/users\/[^/]+\/primary-device$/.test(path)) return ok(m, rawUrl, envelope(null))
    if (/^\/v1\/users\/[^/]+\/temp-password$/.test(path)) {
      return ok(
        m,
        rawUrl,
        envelope({
          code: '48291376',
          expires_at: '2026-12-05T12:00:00',
          target: { _id: USER._id, id: USER.id, name: USER.name }
        })
      )
    }
    if (/^\/v1\/users\/[^/]+\/password$/.test(path)) {
      return ok(m, rawUrl, envelope({ initial_password: 'fixture-initial' }))
    }
    if (/^\/v1\/users\/[^/]+\/activities$/.test(path)) {
      var pageSize = Number(query.perpage || query.size || 8)
      return ok(m, rawUrl, {
        activities: ACTIVITIES.slice(0, Math.max(1, pageSize)),
        total: ACTIVITIES.length
      })
    }
    if (/^\/v1\/users\/[^/]+$/.test(path)) {
      var userId = path.split('/')[3]
      if (userId === USER._id || userId === String(USER.id) || userId === 'me') {
        return ok(m, rawUrl, envelope(USER))
      }
      return ok(
        m,
        rawUrl,
        envelope({
          _id: userId,
          id: DEMO_USER_ID_2,
          name: '示例同学',
          group: [GROUP._id],
          roles: ['student'],
          class_id: GROUP._id,
          banned: false
        })
      )
    }
    if (path === '/v1/users') return ok(m, rawUrl, { data: [USER], total: 1 })

    // Groups
    if (/^\/v1\/groups\/[^/]+\/activities$/.test(path)) {
      return ok(m, rawUrl, { activities: ACTIVITIES, total: ACTIVITIES.length })
    }
    if (/^\/v1\/groups\/[^/]+$/.test(path)) return ok(m, rawUrl, envelope(GROUP))
    if (path === '/v1/groups') return ok(m, rawUrl, { data: [GROUP], total: 1 })

    // Activities
    if (/^\/v1\/activities\/[^/]+\/members$/.test(path)) {
      return ok(m, rawUrl, { members: MEMBERS, total: MEMBERS.length })
    }
    if (/^\/v1\/activities\/[^/]+\/members\/[^/]+$/.test(path)) {
      return ok(m, rawUrl, MEMBERS[0])
    }
    if (/^\/v1\/activities\/[^/]+$/.test(path)) {
      var activity = findActivity(path.split('/')[3])
      return ok(m, rawUrl, { activity: activity, members_count: MEMBERS.length })
    }
    if (path === '/v1/activities') {
      var list = ACTIVITIES
      if (query.status === 'pending') {
        list = ACTIVITIES.filter(function (activity) {
          return activity.status === 'pending'
        })
      }
      return ok(m, rawUrl, { activities: list, total: list.length })
    }
    if (/^\/v1\/activities\/[^/]+\/status$/.test(path)) return ok(m, rawUrl, { detail: 'ok' })

    // Notifications
    if (path === '/v1/notifications/read') return ok(m, rawUrl, envelope({ read: READ_MAP }))
    if (/^\/v1\/notifications\/[^/]+\/read$/.test(path)) {
      var noticeId = path.split('/')[3]
      return ok(m, rawUrl, envelope({ oid: noticeId, version: 1 }))
    }
    if (path === '/v1/notifications/admin') return ok(m, rawUrl, envelope(noticeList()))
    if (path === '/v1/notifications') return ok(m, rawUrl, envelope(noticeList()))

    // Logs / AI
    if (path === '/logs') {
      return ok(m, rawUrl, { status: 'ok', data: [], metadata: { size: 0 } })
    }
    if (path === '/ai/health') {
      return ok(
        m,
        rawUrl,
        envelope({
          enabled: false,
          max_concurrency: 0,
          worker_count: 0,
          rate_limit_per_minute: {},
          models: []
        })
      )
    }
    if (path === '/ai/runs') return ok(m, rawUrl, envelope({ runs: [] }))
    if (/^\/ai\/conversations\/[^/]+\/messages$/.test(path)) {
      return ok(m, rawUrl, envelope({ messages: [] }))
    }
    if (/^\/ai\/conversations\/[^/]+$/.test(path)) {
      return ok(m, rawUrl, envelope({ message_count: 0 }))
    }

    // Themes
    if (path === '/v1/themes') {
      return ok(
        m,
        rawUrl,
        envelope({
          default: 'canary',
          items: [
            { id: 'canary', label: 'Canary', description: '经典 Phi 设计', status: 'stable', path: '/' },
            {
              id: 'canary-pro',
              label: 'Canary Pro',
              description: 'Pro 工作台：独立左侧导航、液态玻璃卡片与工作台布局',
              status: 'stable',
              path: '/themes/canary-pro/'
            }
          ]
        })
      )
    }
    if (path === '/v1/themes/me') return ok(m, rawUrl, envelope({ theme: 'canary', path: '/' }))
    if (path === '/v1/themes/entry') return ok(m, rawUrl, envelope({ theme: 'canary', path: '/' }))
    if (path === '/v1/themes/stats') return ok(m, rawUrl, envelope({ total: 0, items: [], other: 0 }))

    // Admin / management fallbacks stay empty but well-shaped.
    if (path === '/v1/ban/rules') return ok(m, rawUrl, envelope([]))
    if (path === '/v1/ban/records') return ok(m, rawUrl, { status: 'ok', data: [], metadata: { size: 0 } })

    if (path.indexOf('/v1/') === 0 || path.indexOf('/ai/') === 0 || path.indexOf('/system/') === 0) {
      return ok(m, rawUrl, envelope(m === 'GET' ? [] : null))
    }

    return ok(m, rawUrl, envelope(null))
  }

  window.__ZVMS_FIXTURES__ = {
    handle: handle,
    isApiUrl: isApiUrl,
    data: {
      user: USER,
      group: GROUP,
      time: TIME,
      activities: ACTIVITIES,
      notices: NOTICES
    }
  }

  /* ------------------------------------------------------------------ */
  /* Fetch override                                                     */
  /* ------------------------------------------------------------------ */

  var nativeFetch = typeof window.fetch === 'function' ? window.fetch.bind(window) : null

  window.fetch = function (input, init) {
    var raw = typeof input === 'string' ? input : input && input.url ? input.url : ''
    var method = (init && init.method) || (input && input.method) || 'GET'
    var url = resolveUrl(raw)

    if (url && url.origin === window.location.origin && isApiUrl(raw)) {
      var result = handle(method, raw, init && init.body)
      return Promise.resolve(
        new Response(typeof result.body === 'string' ? result.body : JSON.stringify(result.body), {
          status: result.status,
          headers: { 'content-type': result.contentType || 'application/json' }
        })
      )
    }

    if (url && url.origin === window.location.origin && url.pathname === '/sw.js') {
      recordRequest(method, raw, 404)
      return Promise.resolve(new Response('', { status: 404 }))
    }

    if (!url || url.origin !== window.location.origin) {
      recordBlocked(raw)
      return Promise.resolve(new Response('', { status: 403 }))
    }

    if (nativeFetch) return nativeFetch(input, init)
    return Promise.reject(new Error('fetch unavailable'))
  }

  /* ------------------------------------------------------------------ */
  /* XMLHttpRequest override (axios uses this in the root canary build) */
  /* ------------------------------------------------------------------ */

  var NativeXHR = window.XMLHttpRequest
  if (NativeXHR && NativeXHR.prototype) {
    var nativeOpen = NativeXHR.prototype.open
    var nativeSend = NativeXHR.prototype.send
    var nativeSetHeader = NativeXHR.prototype.setRequestHeader
    var nativeAddEventListener = NativeXHR.prototype.addEventListener
    var nativeRemoveEventListener = NativeXHR.prototype.removeEventListener

    NativeXHR.prototype.open = function (method, url) {
      var resolved = resolveUrl(url)
      var sameOrigin = !!resolved && resolved.origin === window.location.origin
      this.__zvpRequest = {
        method: method,
        url: String(url),
        fixture: sameOrigin && isApiUrl(url),
        external: !sameOrigin,
        headers: {},
        listeners: {}
      }
      if (!this.__zvpRequest.fixture && !this.__zvpRequest.external) {
        return nativeOpen.apply(this, arguments)
      }
      try {
        Object.defineProperty(this, 'readyState', { configurable: true, value: 1 })
      } catch (error) {
        // ignore
      }
    }

    NativeXHR.prototype.setRequestHeader = function (name, value) {
      if (this.__zvpRequest && (this.__zvpRequest.fixture || this.__zvpRequest.external)) {
        this.__zvpRequest.headers[name] = value
        return
      }
      return nativeSetHeader.apply(this, arguments)
    }

    NativeXHR.prototype.addEventListener = function (type, listener, options) {
      if (this.__zvpRequest && (this.__zvpRequest.fixture || this.__zvpRequest.external)) {
        ;(this.__zvpRequest.listeners[type] = this.__zvpRequest.listeners[type] || []).push(listener)
        return
      }
      return nativeAddEventListener.apply(this, arguments)
    }

    NativeXHR.prototype.removeEventListener = function (type, listener) {
      if (this.__zvpRequest && (this.__zvpRequest.fixture || this.__zvpRequest.external)) {
        var list = this.__zvpRequest.listeners[type]
        if (list) {
          var index = list.indexOf(listener)
          if (index >= 0) list.splice(index, 1)
        }
        return
      }
      return nativeRemoveEventListener.apply(this, arguments)
    }

    NativeXHR.prototype.send = function (body) {
      var request = this.__zvpRequest
      if (!request || (!request.fixture && !request.external)) {
        return nativeSend.apply(this, arguments)
      }

      var xhr = this
      var finish = function () {
        var result
        if (request.external) {
          recordBlocked(request.url)
          result = { status: 403, body: { detail: 'blocked by demo' }, contentType: 'application/json' }
        } else {
          result = handle(request.method, request.url, body)
        }
        var text = typeof result.body === 'string' ? result.body : JSON.stringify(result.body)
        var headers = 'content-type: ' + (result.contentType || 'application/json') + '\r\n'
        try {
          Object.defineProperty(xhr, 'readyState', { configurable: true, value: 4 })
          Object.defineProperty(xhr, 'status', { configurable: true, value: result.status })
          Object.defineProperty(xhr, 'statusText', { configurable: true, value: 'OK' })
          Object.defineProperty(xhr, 'responseURL', { configurable: true, value: String(request.url) })
          Object.defineProperty(xhr, 'responseText', { configurable: true, value: text })
          Object.defineProperty(xhr, 'response', {
            configurable: true,
            get: function () {
              if (xhr.responseType === 'json') {
                try {
                  return JSON.parse(text)
                } catch (error) {
                  return null
                }
              }
              if (xhr.responseType === 'blob') return new Blob([text], { type: 'application/json' })
              if (xhr.responseType === 'arraybuffer') return new TextEncoder().encode(text).buffer
              return text
            }
          })
          Object.defineProperty(xhr, 'getAllResponseHeaders', {
            configurable: true,
            value: function () {
              return headers
            }
          })
          Object.defineProperty(xhr, 'getResponseHeader', {
            configurable: true,
            value: function (name) {
              return String(name).toLowerCase() === 'content-type'
                ? result.contentType || 'application/json'
                : null
            }
          })
        } catch (error) {
          recordError(error)
        }

        var event = new ProgressEvent('loadend')
        if (typeof xhr.onreadystatechange === 'function') {
          try {
            xhr.onreadystatechange(new Event('readystatechange'))
          } catch (error) {
            recordError(error)
          }
        }
        ;['load', 'loadend'].forEach(function (type) {
          if (typeof xhr['on' + type] === 'function') {
            try {
              xhr['on' + type](event)
            } catch (error) {
              recordError(error)
            }
          }
          ;(request.listeners[type] || []).forEach(function (listener) {
            try {
              listener.call(xhr, event)
            } catch (error) {
              recordError(error)
            }
          })
        })
      }

      window.setTimeout(finish, 15)
    }
  }

  /* ------------------------------------------------------------------ */
  /* Service worker / WebSocket stubs                                   */
  /* ------------------------------------------------------------------ */

  try {
    var fakeRegistration = {
      scope: window.__ZVMS_BASE_PATH__ || './',
      active: null,
      installing: null,
      waiting: null,
      update: function () {
        return Promise.resolve()
      },
      unregister: function () {
        return Promise.resolve(true)
      },
      addEventListener: function () {},
      removeEventListener: function () {}
    }
    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: {
        controller: null,
        ready: Promise.resolve(fakeRegistration),
        addEventListener: function () {},
        removeEventListener: function () {},
        getRegistrations: function () {
          return Promise.resolve([])
        },
        register: function () {
          return Promise.resolve(fakeRegistration)
        }
      }
    })
  } catch (error) {
    // ignore
  }

  if (typeof window.WebSocket === 'function') {
    var NativeWebSocket = window.WebSocket
    window.WebSocket = function (url) {
      recordBlocked(url)
      var socket = {
        url: String(url),
        readyState: 3,
        send: function () {},
        close: function () {},
        addEventListener: function () {},
        removeEventListener: function () {},
        onopen: null,
        onmessage: null,
        onclose: null,
        onerror: null
      }
      return new Proxy(socket, {
        get: function (target, key) {
          return target[key]
        },
        set: function (target, key, value) {
          target[key] = value
          return true
        }
      })
    }
    window.WebSocket.CONNECTING = 0
    window.WebSocket.OPEN = 1
    window.WebSocket.CLOSING = 2
    window.WebSocket.CLOSED = 3
    window.WebSocket.prototype = NativeWebSocket.prototype
  }

  /* ------------------------------------------------------------------ */
  /* Visible report for headless verification                           */
  /* ------------------------------------------------------------------ */

  function renderReport() {
    var apiCalls = log.requests.filter(function (entry) {
      try {
        return new URL(entry.url, window.location.href).pathname.indexOf('/api') === 0
      } catch (error) {
        return false
      }
    })
    var report = {
      theme: document.documentElement.getAttribute('data-zvp-theme') || '',
      apiCalls: apiCalls.length,
      blocked: log.blocked.length,
      cspViolations: log.csp.length,
      errors: log.errors.length,
      sampleRequests: apiCalls.slice(0, 8).map(function (entry) {
        return entry.method + ' ' + entry.url
      }),
      blockedUrls: log.blocked.slice(0, 8),
      cspSamples: log.csp.slice(0, 5),
      errorMessages: log.errors.slice(0, 5)
    }
    var node = document.getElementById('zvp-fixture-report')
    if (!node) {
      node = document.createElement('script')
      node.type = 'application/json'
      node.id = 'zvp-fixture-report'
      node.setAttribute('data-zvp-fixture-report', '1')
      document.body.appendChild(node)
    }
    node.textContent = JSON.stringify(report)
  }

  seedSession()

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      window.setTimeout(renderReport, 1800)
    })
  } else {
    window.setTimeout(renderReport, 1800)
  }
})()
