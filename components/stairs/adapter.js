/*
 * 拾级 · 静态演示适配层
 *
 * 这是原版 hs-study dist 运行时前面的一个可读适配器，仅做两件事：
 *   1. 计算静态部署的子路径和散列路由；
 *   2. 拦截所有同源 /api/v1/* 请求，返回本文件内的虚构 fixture。
 *
 * 不联网、不读取真实账号、不上传文件、不依赖后端。所有姓名、邮箱、
 * 学习数据、套餐、题目、资源均为演示内容。Admin 路由因演示账号不是
 * owner 而不可达，对应的后台 chunk 也未随本次部署携带。
 */
(function () {
  'use strict';

  // ── 部署根路径（GitHub Pages 子目录 / file:// 均可）────────────
  var pathname = window.location.pathname;
  var last = pathname.slice(pathname.lastIndexOf('/') + 1);
  var base = last.indexOf('.') >= 0
    ? pathname.slice(0, pathname.length - last.length)
    : pathname;
  if (base.charAt(base.length - 1) !== '/') base += '/';
  window.__STAIRS_BASE__ = base || '/';
  var legacyRoutes = new Map([
    ['today', '/'], ['tools', '/math/lab'], ['math', '/math/lab'],
    ['english', '/english/words'], ['diagnose', '/math/diagnose'],
    ['words', '/english/words'], ['dictation', '/chinese/dictation'],
    ['essay', '/chinese/composition']
  ]);
  var route = window.location.hash.slice(1);
  var legacyRoute = legacyRoutes.get(route.replace(/^\//, ''));
  if (legacyRoute) window.history.replaceState(null, '', '#' + legacyRoute);
  else if (route && route.charAt(0) !== '/') window.history.replaceState(null, '', '#/' + route);

  // 让图片、图标等相对资源始终以组件目录为基准，而不是当前子路由。
  try {
    var baseTag = document.createElement('base');
    baseTag.href = window.__STAIRS_BASE__;
    document.head.insertBefore(baseTag, document.head.firstChild);
  } catch (error) {
    /* ignore */
  }

  // ── 虚构 fixture ───────────────────────────────────────────
  var NOW = new Date();
  var NOW_ISO = NOW.toISOString();
  var SESSION_USER = {
    id: 1001,
    username: 'demo-student',
    name: '同学',
    role: 'student',
    groups: []
  };

  var TODAY_BUNDLE = {
    tasks: [
      { id: 'words-review', subject: 'english', title: '英语复习词', detail: '识别 / 选择 / 拼写', count: 15, doneCount: 0, route: '/english/words' },
      { id: 'dictation-due', subject: 'chinese', title: '语文到期默写', detail: '《山居小记》等 6 句', count: 6, doneCount: 0, route: '/chinese/dictation' },
      { id: 'math-variant', subject: 'math', title: '数学错题变式', detail: '导数恒成立 · 1 道同构变式', count: 1, doneCount: 0, route: '/math/variant' },
      { id: 'writing-mini', subject: 'chinese', title: '写作小任务', detail: '议论文分论点打磨 · 约 15 分钟', count: 1, doneCount: 0, route: '/chinese/composition' }
    ],
    activity: {
      today: { attempts: 8, words: 15, writingVersions: 1 },
      total: { attempts: 126, words: 238, writingVersions: 9 }
    },
    streak: 12,
    recentDays: [true, true, false, true, true, true, true],
    generatedAt: NOW_ISO
  };

  var PROFILE = {
    nickname: '同学',
    avatarUrl: null,
    grade: '高二',
    province: '演示省',
    textbook: '人教版',
    dailyMinutes: 45,
    examDate: null,
    subjectScopes: null
  };

  var PLAN_LIST = [
    { key: 'free', monthlyAf: 500, dailyAf: 50, storageMb: 1024, maxUploadMb: 10, rateMultiplier: 1, models: ['demo-model'], memoryLimit: 200 },
    { key: 'premium', monthlyAf: 3000, dailyAf: 200, storageMb: 10240, maxUploadMb: 25, rateMultiplier: 3, models: ['demo-model', 'demo-reasoner'], memoryLimit: 5000 },
    { key: 'ultra', monthlyAf: 6000, dailyAf: 400, storageMb: 20480, maxUploadMb: 50, rateMultiplier: 5, models: ['demo-model', 'demo-reasoner', 'demo-vision'], memoryLimit: 10000 }
  ];

  var FUEL = {
    period: NOW.getFullYear() + String(NOW.getMonth() + 1).padStart(2, '0'),
    used: 137,
    limit: 500,
    plan: 'free',
    source: 'plan_default',
    daily: {
      period: NOW.getFullYear() + String(NOW.getMonth() + 1).padStart(2, '0') + String(NOW.getDate()).padStart(2, '0'),
      used: 12,
      limit: 50
    }
  };

  var SPONSOR_STATUS = {
    effectivePlan: 'free',
    groupPlan: 'free',
    grant: null,
    fuel: FUEL,
    redeemHistory: []
  };

  var STORAGE = {
    plan: 'free',
    usedBytes: 42 * 1024 * 1024,
    limitBytes: 1024 * 1024 * 1024,
    maxUploadMb: 10,
    assets: { count: 3, bytes: 18 * 1024 * 1024 },
    texts: { bytes: 24 * 1024 * 1024 },
    library: { count: 6, bytes: 24 * 1024 * 1024 }
  };

  var LIBRARY_ITEMS = [
    {
      id: 'demo-writing-1', kind: 'writing_practice', title: '议论文分论点练习',
      summary: '围绕“慢一点，也很好”写出的三个分论点。', status: 'ready',
      sizeBytes: 3200, createdAt: NOW_ISO, updatedAt: NOW_ISO,
      href: '/library', downloadUrl: null, deletable: true, downloadable: false,
      purpose: 'paragraph'
    },
    {
      id: 'demo-courseware-1', kind: 'courseware', title: '导数与单调性 · 一轮复习',
      summary: '虚构课件：从切线斜率到单调区间，含 6 道分层例题。', status: 'ready',
      sizeBytes: 2 * 1024 * 1024, createdAt: NOW_ISO, updatedAt: NOW_ISO,
      href: '/courseware', downloadUrl: null, deletable: true, downloadable: false,
      purpose: null
    },
    {
      id: 'demo-material-1', kind: 'writing_material', title: '素材卡：微小的坚持',
      summary: '“每天多做一点点，时间会替你把差距拉开。”', status: 'ready',
      sizeBytes: 1200, createdAt: NOW_ISO, updatedAt: NOW_ISO,
      href: '/library', downloadUrl: null, deletable: true, downloadable: false,
      purpose: null
    },
    {
      id: 'demo-plot-1', kind: 'function_plot', title: '函数图像：y = x² 与 y = x',
      summary: '两条演示函数曲线。', status: 'ready',
      sizeBytes: 800, createdAt: NOW_ISO, updatedAt: NOW_ISO,
      href: '/library', downloadUrl: null, deletable: true, downloadable: false,
      purpose: null
    },
    {
      id: 'demo-note-1', kind: 'math_note', title: '导数几何意义笔记',
      summary: '把“切线斜率”和“瞬时变化率”并排对照。', status: 'ready',
      sizeBytes: 2400, createdAt: NOW_ISO, updatedAt: NOW_ISO,
      href: '/library', downloadUrl: null, deletable: true, downloadable: false,
      purpose: null
    },
    {
      id: 'demo-memory-1', kind: 'memory', title: '记忆：恒成立问题的三步',
      summary: '分离参数 → 求导定单调 → 端点极限扫尾。', status: 'ready',
      sizeBytes: 900, createdAt: NOW_ISO, updatedAt: NOW_ISO,
      href: '/library', downloadUrl: null, deletable: true, downloadable: false,
      purpose: null
    }
  ];

  var DAILY_MATH = {
    date: NOW.getFullYear() + '-' + String(NOW.getMonth() + 1).padStart(2, '0') + '-' + String(NOW.getDate()).padStart(2, '0'),
    problem: {
      id: 91001,
      title: '等差数列的前项和',
      stem: '已知等差数列 {aₙ} 的首项 a₁ = 3，公差 d = 2。求前 8 项的和 S₈。'
    }
  };

  var MISTAKES = [
    { id: 'demo-mistake-1', stem: '若函数 f(x) = x³ − 3ax + 2 在 x = 1 处取得极值，求 a 的值。', knowledge: '导数的应用', errorType: '概念不清', status: 'learning', date: '2026-11-08', analysis: '把 f′(1) = 0 当作极值的充分条件，未检验两侧导数是否变号。' },
    { id: 'demo-mistake-2', stem: '求过点 P(1, 2) 且与曲线 y = ln x 相切的直线方程。', knowledge: '导数几何意义', errorType: '方法选择不当', status: 'unmastered', date: '2026-11-11', analysis: '默认 P 在曲线上；应设切点 (t, ln t) 待定。' },
    { id: 'demo-mistake-3', stem: '椭圆 x²/4 + y²/3 = 1，过右焦点且斜率为 1 的直线交椭圆于 A、B，求 |AB|。', knowledge: '圆锥曲线', errorType: '公式条件遗漏', status: 'mastered', date: '2026-10-28', analysis: '焦点弦公式系数记错，且忘记验证相交；联立韦达定理更稳。' }
  ];

  var VARIANTS = [
    { id: 'isomorphic', label: '同构变式', stem: '已知函数 g(x) = 2ln x − ax。若对任意 x > 0，g(x) ≤ 0 恒成立，求 a 的取值范围。', hint: '分离参数得 a ≥ 2ln x / x，对 h(x) = 2ln x / x 求导，最大值在 x = e。' },
    { id: 'condition', label: '条件变式', stem: '已知函数 f(x) = ln x − ax + 1 有两个不同零点，求 a 的取值范围。', hint: '先看 a ≤ 0，再讨论 0 < a < 1。' },
    { id: 'reverse', label: '逆向变式', stem: '已知 f(x) = ln x − ax + 1。若存在 x₀ > 0 使 f(x₀) > 0，求 a 的取值范围。', hint: '“存在”成立只需 f(x) 的最大值大于 0。' }
  ];

  var WORD_QUEUE = [
    { id: '9101', word: 'distinguish', phonetic: '/dɪˈstɪŋɡwɪʃ/', pos: 'v.', meaning: '区分；辨别', example: 'It is important to distinguish fact from opinion.', exampleZh: '区分事实与观点很重要。', collocation: 'distinguish A from B', isNew: true },
    { id: '9102', word: 'comprehensive', phonetic: '/ˌkɒmprɪˈhensɪv/', pos: 'adj.', meaning: '全面的；综合的', example: 'The textbook provides a comprehensive guide.', exampleZh: '这本教材提供全面指导。', collocation: 'a comprehensive review', isNew: true },
    { id: '9103', word: 'inevitable', phonetic: '/ɪnˈevɪtəbl/', pos: 'adj.', meaning: '不可避免的', example: 'Change is inevitable.', exampleZh: '变化不可避免。', collocation: 'an inevitable result', isNew: true },
    { id: '9104', word: 'resilient', phonetic: '/rɪˈzɪliənt/', pos: 'adj.', meaning: '有韧性的', example: 'A resilient learner treats mistakes as information.', exampleZh: '有韧性的学习者把错误当作信息。', collocation: 'stay resilient', isNew: true }
  ];

  var COACH_SESSIONS = [];
  var COACH_SESSION_SEQ = 7000;

  // ── 响应工具 ───────────────────────────────────────────────
  function json(body, status) {
    return new Response(JSON.stringify(body), {
      status: status || 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
    });
  }

  function empty(status) {
    return new Response(null, { status: status || 204, headers: { 'Cache-Control': 'no-store' } });
  }

  function notFound(message) {
    return json({ error: { code: 'demo_not_available', message: message || '演示数据未提供该接口' } }, 404);
  }

  function bodyOf(init) {
    try {
      if (!init || typeof init.body !== 'string') return {};
      return JSON.parse(init.body);
    } catch (error) {
      return {};
    }
  }

  function lastUserText(body) {
    var messages = Array.isArray(body.messages) ? body.messages : [];
    for (var i = messages.length - 1; i >= 0; i -= 1) {
      if (messages[i] && messages[i].role === 'user' && typeof messages[i].content === 'string') return messages[i].content;
    }
    return typeof body.content === 'string' ? body.content : '';
  }

  function replyText(question) {
    var short = question.replace(/\s+/g, ' ').trim();
    if (short.length > 36) short = short.slice(0, 36) + '…';
    return [
      '【演示数据】下面是本地生成的引导，不调用真实 AI。',
      '',
      '先不急着看答案，我们分三步走：',
      '第 1 步：用一句话复述已知条件与目标。',
      '第 2 步：指出最卡的一步，是概念、条件还是方法。',
      '第 3 步：只推进一小步，写下第一个可验证的式子。',
      '',
      short ? '你刚才的问题是：「' + short + '」' : '你还没有描述具体问题。',
      '',
      '现在开始第 1 步：把已知和目标分别写出来。'
    ].join('\n');
  }

  function sseReply(text) {
    var encoder = new TextEncoder();
    var pieces = [];
    for (var i = 0; i < text.length; i += 14) pieces.push(text.slice(i, i + 14));
    var stream = new ReadableStream({
      start: function (controller) {
        var index = 0;
        function send() {
          if (index < pieces.length) {
            controller.enqueue(encoder.encode('data: ' + JSON.stringify({ choices: [{ delta: { content: pieces[index] } }] }) + '\n\n'));
            index += 1;
            setTimeout(send, 28);
            return;
          }
          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
          controller.close();
        }
        setTimeout(send, 60);
      }
    });
    return new Response(stream, {
      status: 200,
      headers: { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store', 'X-AI-Request-Id': 'demo-local' }
    });
  }

  function sessionSummary(session) {
    var last = session.messages.length ? session.messages[session.messages.length - 1] : null;
    return {
      id: session.id,
      title: session.title,
      messageCount: session.messages.length,
      lastMessage: last ? { role: last.role, content: last.content } : null,
      createdAt: session.createdAt,
      updatedAt: session.updatedAt,
      context: null
    };
  }

  // ── 路由表 ─────────────────────────────────────────────────
  function routeApi(url, init) {
    var method = ((init && init.method) || 'GET').toUpperCase();
    var path = url.pathname;
    var body = bodyOf(init);

    if (path === '/api/v1/auth/session') return json({ user: SESSION_USER, groups: [] });
    if (path === '/api/v1/auth/logout') return empty(204);

    if (path === '/api/v1/today/tasks' && method === 'GET') return json(TODAY_BUNDLE);
    if (/^\/api\/v1\/today\/tasks\/[^/]+\/complete$/.test(path)) {
      return json({ id: decodeURIComponent(path.split('/')[5]), done: true, completed: 1 });
    }

    if (path === '/api/v1/profile' && method === 'GET') return json(PROFILE);
    if (path === '/api/v1/profile' && method === 'PUT') return json(PROFILE);
    if (path === '/api/v1/profile/mastery') {
      return json([
        { key: 'chinese', name: '语文', items: [{ name: '名篇默写', mastery: 76 }, { name: '议论文结构', mastery: 62 }, { name: '文言实词推断', mastery: 58 }] },
        { key: 'math', name: '数学', items: [{ name: '立体几何建系', mastery: 66 }, { name: '圆锥曲线联立', mastery: 48 }, { name: '导数与恒成立', mastery: 41 }] },
        { key: 'english', name: '英语', items: [{ name: '语法填空', mastery: 71 }, { name: '完形填空线索意识', mastery: 57 }, { name: '读后续写情节', mastery: 54 }] }
      ]);
    }
    if (path === '/api/v1/profile/stats') {
      return json({ mistakesTotal: 47, mistakesMastered: 21, essayTotal: 12, essayAvgScore: 43, wordsMastered: 1268, wordsTarget: 3500, streak: 12 });
    }
    if (path === '/api/v1/profile/calendar') {
      var counts = [3, 4, 0, 2, 3, 1, 0, 4, 3, 2, 5, 1, 0, 3, 4, 2, 0, 3, 4];
      var days = counts.map(function (count, index) {
        var state = count >= 3 ? 'done' : count > 0 ? 'partial' : 'none';
        return { date: index + 1, count: count, state: state };
      });
      return json({ month: DAILY_MATH.date.slice(0, 7), days: days, summary: '本月已学习 17 天，完成 51 项任务。' });
    }

    if (path === '/api/v1/sponsor/status') return json(SPONSOR_STATUS);
    if (path === '/api/v1/sponsor/redeem') return json({ granted: { af: 100 } });
    if (path === '/api/v1/ai/quota') return json({ fuel: FUEL });
    if (path === '/api/v1/ai/models') {
      return json({
        models: ['demo-model'],
        default: 'demo-model',
        modelGate: {},
        modelInfo: {
          'demo-model': {
            displayName: '本地演示模型', logoUrl: null, contextWindow: 32000, maxOutputTokens: 2048,
            capabilities: ['chat'], reasoningEfforts: [], defaultReasoningEffort: null,
            modelId: null, ratingTargetId: null, providerName: 'demo', available: true, unavailableReason: null
          }
        }
      });
    }
    if (path === '/api/v1/ai/chat/completions' || /^\/api\/v1\/coach\/sessions\/[^/]+\/chat$/.test(path)) {
      return sseReply(replyText(lastUserText(body)));
    }

    if (path === '/api/v1/account/plans') return json({ plans: PLAN_LIST });
    if (path === '/api/v1/me/storage') return json(STORAGE);

    if (path === '/api/v1/me/library' && method === 'GET') {
      var params = url.searchParams;
      var kind = params.get('kind');
      var q = (params.get('q') || '').toLowerCase();
      var items = LIBRARY_ITEMS.filter(function (item) {
        if (kind && item.kind !== kind) return false;
        if (q && (item.title + ' ' + item.summary).toLowerCase().indexOf(q) < 0) return false;
        return true;
      });
      return json({ items: items, nextCursor: null, storage: STORAGE });
    }
    if (/^\/api\/v1\/me\/library\/[^/]+$/.test(path)) {
      var id = decodeURIComponent(path.split('/')[5]);
      var found = LIBRARY_ITEMS.filter(function (item) { return item.id === id; })[0];
      if (!found) return notFound('演示资源不存在');
      return json(Object.assign({}, found, {
        payload: found.kind === 'writing_practice' ? { kind: 'paragraph', content: '演示练习内容。' } : null
      }));
    }

    if (path === '/api/v1/math/daily') return json(DAILY_MATH);
    if (path === '/api/v1/math/daily/attempt') {
      var answer = String(body.answer || '').normalize('NFKC').trim();
      var correct = answer !== '' && Number(answer) === 80;
      return json({ correct: correct, expectedAnswer: '80', explanation: 'a₈ = 3 + 7 × 2 = 17；S₈ = 8 × (3 + 17) ÷ 2 = 80。' });
    }
    if (path === '/api/v1/math/mistakes') return json(MISTAKES);
    if (path === '/api/v1/math/variants') return json(VARIANTS);
    if (path === '/api/v1/math/diagnose') {
      return json({
        stem: '已知函数 f(x) = ln x − ax + 1。若对任意 x > 0，f(x) ≤ 0 恒成立，求实数 a 的取值范围。',
        source: '虚构示例题',
        knowledge: '导数与恒成立问题',
        levels: [
          { title: '先想思路', content: '这是含参恒成立问题，先考虑分离参数。' },
          { title: '再给一点提示', content: '分离得 a ≥ (ln x + 1) / x，转为求右侧函数最大值。' },
          { title: '看完整解法', content: '求导得 h′(x) = −ln x / x²，最大值为 h(1) = 1，所以 a ≥ 1。' }
        ],
        finalQuestion: '如果不分离参数，直接分类讨论，是否也可行？'
      });
    }

    if (path === '/api/v1/english/words/queue') return json(WORD_QUEUE);
    if (path === '/api/v1/english/words/attempt') {
      return json({ wordId: Number(body.wordId) || 9101, dueAt: null, state: body.correct ? 'review' : 'learning', lapses: body.correct ? 0 : 1 });
    }
    if (path === '/api/v1/english/words/books') {
      return json([{ id: 'demo-book', name: '演示核心词库', wordCount: 3500, current: true }]);
    }
    if (path === '/api/v1/english/words/book') {
      return json({ bookId: 'demo-book', dailyNewWords: 20 });
    }
    if (path === '/api/v1/chinese/wenshu/me') {
      return json({ me: { fav: [], myCards: [], myEssays: [], myPassages: [], notes: {}, read: [] }, version: 1 });
    }

    if (path === '/api/v1/coach/sessions' && method === 'GET') {
      return json(COACH_SESSIONS.map(sessionSummary));
    }
    if (path === '/api/v1/coach/sessions' && method === 'POST') {
      COACH_SESSION_SEQ += 1;
      var session = {
        id: COACH_SESSION_SEQ,
        title: typeof body.title === 'string' && body.title.trim() ? body.title : '新的对话',
        messages: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      COACH_SESSIONS.unshift(session);
      return json(session);
    }
    if (/^\/api\/v1\/coach\/sessions\/[^/]+$/.test(path)) {
      var sid = Number(path.split('/')[5]);
      var hit = COACH_SESSIONS.filter(function (item) { return item.id === sid; })[0];
      if (!hit) return notFound('演示会话不存在');
      if (method === 'DELETE') {
        COACH_SESSIONS = COACH_SESSIONS.filter(function (item) { return item.id !== sid; });
        return empty(204);
      }
      if (method === 'PATCH') {
        hit.title = typeof body.title === 'string' ? body.title : hit.title;
        hit.updatedAt = new Date().toISOString();
        return json(sessionSummary(hit));
      }
      return json(hit);
    }

    if (/^\/api\/v1\/coach\/messages\/[^/]+$/.test(path)) return empty(204);
    if (path === '/api/v1/assets' && method === 'POST') {
      return json({ id: 90001, mime: 'image/png', sizeBytes: 1024, sha256: '0'.repeat(64), originalName: 'demo.png', ocrStatus: 'ready', ocrEngine: 'demo', createdAt: NOW_ISO });
    }
    if (/^\/api\/v1\/jobs\/[^/]+$/.test(path)) {
      return json({ id: 'demo-job', status: 'succeeded', result: null, errorCode: null });
    }

    return notFound('演示数据未提供该接口：' + path);
  }

  // ── fetch 拦截 ─────────────────────────────────────────────
  var nativeFetch = window.fetch.bind(window);
  window.fetch = function (input, init) {
    var requestUrl;
    try {
      requestUrl = new URL(input instanceof Request ? input.url : String(input), document.baseURI);
    } catch (error) {
      return Promise.reject(error);
    }
    if (requestUrl.origin !== window.location.origin) {
      return Promise.reject(new TypeError('演示仅使用本地资源'));
    }
    var method = (init && init.method) || (input instanceof Request ? input.method : 'GET');
    if (!requestUrl.pathname.startsWith('/api/')) {
      if (method === 'GET' && requestUrl.pathname.startsWith(window.__STAIRS_BASE__)) {
        return nativeFetch(input, init);
      }
      return Promise.reject(new TypeError('演示仅使用本地资源'));
    }
    var signal = (init && init.signal) || (input instanceof Request ? input.signal : null);
    if (signal && signal.aborted) return Promise.reject(signal.reason);
    try {
      return Promise.resolve(routeApi(requestUrl, Object.assign({ method: method }, init)));
    } catch (error) {
      return Promise.resolve(json({ error: { code: 'demo_adapter_error', message: String(error && error.message || error) } }, 500));
    }
  };

  // ── 轻量演示标识 ───────────────────────────────────────────
  window.addEventListener('DOMContentLoaded', function () {
    var badge = document.createElement('div');
    badge.id = 'stairs-demo-badge';
    badge.textContent = window.location.protocol === 'file:'
      ? 'ES 模块演示请通过本地 HTTP 服务器打开'
      : '演示数据 · 本地运行，不联网';
    badge.setAttribute('role', 'note');
    badge.style.cssText = 'position:fixed;left:14px;bottom:14px;z-index:80;padding:6px 10px;border:1px solid rgba(113,102,81,.25);border-radius:999px;background:rgba(250,249,245,.92);color:#6b6a64;font:12px/1.4 ui-sans-serif,system-ui,sans-serif;box-shadow:0 4px 18px rgba(20,20,19,.06);pointer-events:none;backdrop-filter:blur(8px)';
    document.body.appendChild(badge);
    var badgeStyle = document.createElement('style');
    badgeStyle.textContent = '@media (max-width: 767px){#stairs-demo-badge{left:50%;bottom:calc(80px + env(safe-area-inset-bottom));transform:translateX(-50%);white-space:nowrap}}';
    document.head.appendChild(badgeStyle);
  });
})();
