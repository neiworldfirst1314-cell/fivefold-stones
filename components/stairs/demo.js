// 拾级 The Stairs · 交互演示
// 本地模拟：分组导航、侧栏折叠、推纸转场、持久进度、月历选日、
// 数学每日一题 / 拍题诊断、背单词、默写、写作、课件与资源筛选、AI 教练。
// 全部数据为虚构演示内容，不联网、不上传、不读取凭据。

(function () {
  'use strict';

  // ── DOM 引用 ─────────────────────────────────────────
  const shell = document.getElementById('shell');
  const stage = document.getElementById('page-stage');
  const collapseBtn = document.querySelector('[data-collapse]');
  const themeToggle = document.querySelector('[data-theme-toggle]');
  const rangeButtons = document.querySelectorAll('[data-range]');
  const navLinks = document.querySelectorAll('.nav-item[data-route], .mobile-nav a[data-route]');

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const STORAGE_KEY = 'stairs-demo-progress-v2';
  const COLLAPSE_KEY = 'stairs-demo-collapsed';

  const VIEW_ORDER = {
    today: 0,
    coach: 1,
    courseware: 2,
    library: 3,
    tools: 4,
    profile: 5,
    account: 6
  };

  const ROUTE_VIEW = {
    today: 'today',
    tools: 'tools',
    coach: 'coach',
    courseware: 'courseware',
    library: 'library',
    chinese: 'tools',
    'chinese/dictation': 'tools',
    'chinese/composition': 'tools',
    'chinese/materials': 'tools',
    'math/lab': 'tools',
    'math/daily': 'tools',
    'math/bank': 'tools',
    'math/diagnose': 'tools',
    'math/solve': 'tools',
    'math/variant': 'tools',
    'math/mistakes': 'tools',
    'english/words': 'tools',
    'english/practice': 'tools',
    'english/writing': 'tools',
    profile: 'profile',
    'account/plans': 'account',
    'account/redeem': 'account'
  };

  const legacyRoutes = new Map([
    ['math', 'math/lab'], ['english', 'english/words'],
    ['diagnose', 'math/diagnose'], ['words', 'english/words'],
    ['dictation', 'chinese/dictation'], ['essay', 'chinese/composition']
  ]);

  // ── 虚构数据 ──────────────────────────────────────────
  const DAILY_QUESTIONS = [
    {
      prompt: '已知函数 f(x) = x³ − 3x，求 f(x) 在区间 [−2, 2] 上的最大值。',
      options: ['2', '3', '4', '−2'],
      answer: 0,
      explain: 'f′(x) = 3x² − 3 = 0，得 x = ±1。比较端点与极值：f(−2) = −2，f(−1) = 2，f(1) = −2，f(2) = 2，所以最大值为 2。'
    },
    {
      prompt: '等差数列 {aₙ} 中，a₁ = 3，公差 d = 2，求 a₁₀。',
      options: ['21', '23', '19', '25'],
      answer: 0,
      explain: 'a₁₀ = a₁ + 9d = 3 + 9 × 2 = 21。'
    },
    {
      prompt: '若 sinθ = 3/5，且 θ 为锐角，则 cosθ = ?',
      options: ['4/5', '−4/5', '3/4', '5/4'],
      answer: 0,
      explain: '锐角下 cosθ > 0，由 sin²θ + cos²θ = 1 得 cosθ = 4/5。'
    },
    {
      prompt: '从 1、2、3、4 中任取两个不同的数，和为奇数的概率是？',
      options: ['2/3', '1/2', '1/3', '3/4'],
      answer: 0,
      explain: '一奇一偶时和为奇数。奇数 2 个、偶数 2 个，组合数 2×2 = 4，总组合 C(4,2) = 6，概率 4/6 = 2/3。'
    }
  ];

  const DIAGNOSE_SAMPLE = '已知函数 f(x) = x³ − 3x + 1，求曲线在 x = 2 处的切线方程。';
  const DIAGNOSE_STEPS = {
    '函数与导数': [
      '先确认目标：求切线方程，需要切点坐标与切线斜率。',
      '求导：f′(x) = 3x² − 3，代入 x = 2 得斜率 k = 9。',
      '求切点：f(2) = 8 − 6 + 1 = 3，切点为 (2, 3)。',
      '点斜式：y − 3 = 9(x − 2)，整理得 y = 9x − 15。',
      '易错点：忘记先求切点纵坐标，或把导数值当成切点坐标。'
    ],
    '三角': [
      '先画单位圆或直角三角形，标出已知的边角关系。',
      '根据目标选择同角关系、诱导公式或和差公式。',
      '代入数值时注意角的象限，判断符号。',
      '易错点：忽略象限导致符号错误，或角度与弧度混用。'
    ],
    '数列': [
      '判断数列类型：等差、等比或递推。',
      '写出通项与已知条件之间的方程。',
      '解出基本量（首项、公差或公比），再求目标项。',
      '易错点：项数计算 off-by-one，把 aₙ 与 Sₙ 混淆。'
    ],
    '概率': [
      '明确样本空间与所求事件，判断是否等可能。',
      '选择计数方法：排列、组合或分步乘法。',
      '计算事件数除以样本总数，必要时检查互斥与独立。',
      '易错点：重复计数，或把“至少”直接当成单个事件。'
    ],
    '通用': [
      '先用自己的话复述题意，圈出已知与所求。',
      '把文字条件翻译成方程、图形或表格。',
      '从最熟悉的知识点切入，写出第一步可验证的推导。',
      '做完后回代检查单位、范围与特殊情况。'
    ]
  };

  const LAB_QUESTIONS = [
    { module: '函数与导数', year: '2025', title: '含参函数单调性与极值讨论', answer: '先求导，再按判别式分类讨论参数。', analysis: '定义域优先；导数零点个数决定单调区间，端点与极值点比较得最值。' },
    { module: '三角函数', year: '2024', title: '解三角形中的最值问题', answer: '用正弦定理统一边角，再配凑基本不等式。', analysis: '注意角的范围限制，最值往往在边界或对称位置取到。' },
    { module: '立体几何', year: '2025', title: '空间向量求二面角', answer: '建立坐标系，求两平面法向量夹角的余弦绝对值。', analysis: '先证明垂直关系再建系，最后根据图形判断二面角是锐角还是钝角。' },
    { module: '概率统计', year: '2024', title: '独立性检验与条件概率', answer: '列联表计算 χ²，条件概率用缩小后的样本空间。', analysis: '区分 P(AB) 与 P(A|B)，结论表述要回到实际情境。' },
    { module: '数列', year: '2023', title: '递推数列求通项', answer: '构造等差或等比辅助数列。', analysis: '常见手法是两边同加常数或同除以某项，注意 n = 1 的验证。' },
    { module: '解析几何', year: '2025', title: '椭圆中的定点问题', answer: '设直线方程联立，利用韦达定理消参。', analysis: '设而不求是主线，最后把定点坐标代回验证。' }
  ];

  const VARIANT_SETS = [
    {
      base: '已知 f(x) = x² − 4x + 3，求 f(x) 在 [0, 3] 上的最小值。',
      variants: [
        '把区间改为 [1, 4]，最小值会怎样变化？',
        '把函数改为 f(x) = x² − 4x + m，若最小值为 0，求 m。',
        '若 f(x) ≥ 0 在 [0, 3] 上恒成立，求参数范围。'
      ]
    },
    {
      base: '在 △ABC 中，a = 3，b = 4，C = 60°，求边 c。',
      variants: [
        '把 C 改为 120°，其余条件不变，求 c。',
        '已知 c 与面积，反求角 C 的余弦值。',
        '若三角形为锐角三角形，求 a 的取值范围。'
      ]
    }
  ];

  const WORDS = [
    { word: 'serene', phonetic: '/səˈriːn/', meaning: '宁静的；安详的', options: ['宁静的', '匆忙的', '嘈杂的', '危险的'], answer: 0, sentence: 'The lake looked serene in the early morning light.' },
    { word: 'endeavor', phonetic: '/ɪnˈdevə(r)/', meaning: '努力；尝试', options: ['放弃', '努力', '抱怨', '隐藏'], answer: 1, sentence: 'She will endeavor to finish the project before Friday.' },
    { word: 'meticulous', phonetic: '/məˈtɪkjələs/', meaning: '一丝不苟的', options: ['粗心的', '慷慨的', '一丝不苟的', '沉默的'], answer: 2, sentence: 'He kept meticulous notes during the experiment.' },
    { word: 'resilient', phonetic: '/rɪˈzɪliənt/', meaning: '有韧性的；能恢复的', options: ['脆弱的', '有韧性的', '犹豫的', '冷漠的'], answer: 1, sentence: 'A resilient learner treats mistakes as information.' }
  ];

  const PRACTICE_QUESTIONS = [
    { prompt: 'The report ______ by the end of next week.', options: ['will finish', 'will be finished', 'finishes', 'has finished'], answer: 1, explain: '主语 report 与 finish 是被动关系，且时间指向将来，用将来时被动语态。' },
    { prompt: 'It was not until midnight ______ the rain stopped.', options: ['when', 'that', 'which', 'before'], answer: 1, explain: '强调句型 It was not until ... that ...，that 后接剩余成分。' },
    { prompt: 'Hardly ______ the station when the train left.', options: ['he had reached', 'had he reached', 'he reached', 'did he reach'], answer: 1, explain: 'Hardly 置于句首引起部分倒装，且与 when 搭配表示“一……就……”。' }
  ];

  const WRITING_PROMPT = '你校英文报正在征集“A Small Habit That Changed Me”稿件。请用英语写一段 80—120 词的短文，描述一个微小的学习习惯以及它带来的改变。';
  const CN_VERSE = '山光入小窗，竹影落书堂。一盏清茶暖，半帘秋意长。';

  const COURSEWARE = [
    { id: 'cw-1', title: '导数与单调性 · 一轮复习', subject: '数学', type: '课件', pages: 32, updated: '12-03', summary: '从切线斜率到单调区间，配套 6 道分层例题与易错点提示。' },
    { id: 'cw-2', title: '议论文结构：从立意到分论点', subject: '语文', type: '课件', pages: 24, updated: '12-02', summary: '用三份虚构提纲演示“是什么—为什么—怎么办”的展开方式。' },
    { id: 'cw-3', title: '读后续写：动作链与情绪线', subject: '英语', type: '课件', pages: 28, updated: '12-01', summary: '把续写拆成动作、心理、环境三条线，附三段示范文本。' },
    { id: 'cw-4', title: '解三角形中的最值模型', subject: '数学', type: '讲义', pages: 18, updated: '11-29', summary: '整理正弦定理、余弦定理与基本不等式在同一题中的分工。' },
    { id: 'cw-5', title: '文言实词一百二十例', subject: '语文', type: '讲义', pages: 40, updated: '11-27', summary: '按一词多义、古今异义、词类活用分组，配语境例句。' },
    { id: 'cw-6', title: '学习复盘模板与周计划', subject: '综合', type: '模板', pages: 8, updated: '11-25', summary: '一份可打印的周复盘纸：目标、完成、卡点、下一步。' }
  ];

  const RESOURCES = [
    { id: 'r-1', title: '导数几何意义笔记', subject: '数学', type: '笔记', date: '12-03', summary: '把“切线斜率”与“瞬时变化率”并排对照，附一张手绘示意图。', tags: ['导数', '一轮'] },
    { id: 'r-2', title: '议论文结构模板', subject: '语文', type: '模板', date: '12-02', summary: '开头、分论点、论据衔接与结尾的虚构范例，可直接套用骨架。', tags: ['作文', '结构'] },
    { id: 'r-3', title: '高频词根词缀表', subject: '英语', type: '表格', date: '12-01', summary: '按 re-、pre-、-tion 等高频词缀归类的 60 个示例词。', tags: ['词汇', '词根'] },
    { id: 'r-4', title: '解三角形错题整理', subject: '数学', type: '错题', date: '11-30', summary: '记录三类常见错误：角的范围、符号判断与边角对应。', tags: ['三角', '错题'] },
    { id: 'r-5', title: '文言实词语境卡', subject: '语文', type: '卡片', date: '11-28', summary: '把一词多义放进虚构短句中记忆，避免脱离语境硬背。', tags: ['文言', '实词'] },
    { id: 'r-6', title: '续写情绪词升级表', subject: '英语', type: '表格', date: '11-26', summary: '把 happy、sad 等基础词替换成更具体的动作与神态描写。', tags: ['续写', '表达'] },
    { id: 'r-7', title: '本周学习复盘', subject: '综合', type: '复盘', date: '11-24', summary: '记录本周完成的三件事、一个卡点，以及下周要缩小的一步。', tags: ['复盘', '计划'] },
    { id: 'r-8', title: '概率模型对照图', subject: '数学', type: '图表', date: '11-22', summary: '古典概型、条件概率、独立事件的适用条件与常见误用。', tags: ['概率', '图表'] }
  ];

  const PLANS = [
    { id: 'free', name: '免费版', price: '¥0', period: '长期', features: ['每日一题', '基础词库', '本地学习记录'] },
    { id: 'pro', name: '学习版', price: '¥19', period: '每月', features: ['全部学科工具', '错题与变式', '课件与资源空间', '学习档案复盘'] },
    { id: 'year', name: '学年版', price: '¥169', period: '每学年', features: ['学习版全部功能', '学年进度回顾', '优先体验新工具'] }
  ];

  const COACH_REPLIES = {
    math: '数学卡住时，先把题目拆成“已知—所求—可用的定理”三栏。你可以从最熟悉的一步写起，哪怕只是求出导数或画出图形，思路会慢慢显形。',
    english: '英语可以少量多次：今天先挑 5 个词做“识别—选择—拼写”一轮，再把其中一个词放进自己的句子里。重复比一次背很多更有效。',
    chinese: '语文练习重在回看原文。默写错字时，不要只抄正确写法，试着找出它所在的语境和易混字，记忆会更牢。',
    tired: '累了就先停十分钟，离开屏幕走一走。回来后只做一件最小的事，比如复习 3 个词或重做一道错题，完成感会帮你重新启动。',
    default: '我在听。可以先把问题说具体一点：是哪一科、哪道题、卡在哪一步？我们把大问题拆成今天能完成的一小步。'
  };

  // ── 进度存取 ──────────────────────────────────────────
  function pad(value) {
    return String(value).padStart(2, '0');
  }

  function dateKey(date) {
    return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
  }

  function parseDateKey(key) {
    const parts = key.split('-').map(Number);
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }

  function todayKey() {
    return dateKey(new Date());
  }

  function defaultProgress() {
    const now = new Date();
    const days = {};
    for (let i = 1; i <= 26; i += 1) {
      if (i % 4 === 0) continue;
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const seed = (i * 7) % 5;
      days[dateKey(d)] = {
        attempts: 1 + seed,
        words: (i % 4) * 3,
        writing: i % 6 === 0 ? 1 : 0
      };
    }
    days[dateKey(now)] = { attempts: 8, words: 15, writing: 1 };
    return {
      totals: { attempts: 243, words: 586, writing: 18 },
      days: days,
      selectedDate: dateKey(now),
      dailyIndex: 0,
      dailyDone: {},
      vocab: { index: 0, mastered: 12 },
      plan: 'pro',
      bankFilter: '全部',
      library: { subject: '全部', type: '全部', query: '' },
      coursewareFilter: '全部',
      version: 1
    };
  }

  function loadProgress() {
    const base = defaultProgress();
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      const saved = JSON.parse(raw);
      if (!saved || typeof saved !== 'object') return base;
      return {
        ...base,
        ...saved,
        totals: { ...base.totals, ...(saved.totals || {}) },
        days: { ...base.days, ...(saved.days || {}) },
        dailyDone: { ...base.dailyDone, ...(saved.dailyDone || {}) },
        vocab: { ...base.vocab, ...(saved.vocab || {}) },
        library: { ...base.library, ...(saved.library || {}) }
      };
    } catch (error) {
      return base;
    }
  }

  function saveProgress() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (error) {
      /* 本地存储不可用时静默降级为内存态 */
    }
  }

  const progress = loadProgress();

  const state = {
    route: 'today',
    currentView: 'today',
    statsRange: 'today',
    collapse: false,
    theme: document.documentElement.dataset.theme || 'light',
    calYear: 0,
    calMonth: 0,
    selectedDate: progress.selectedDate || todayKey(),
    coachHistory: [],
    vocabStage: 'choice',
    vocabMessage: '',
    vocabMessageOk: true,
    variantIndex: 0,
    variantShowAnswer: false,
    practiceIndex: 0,
    dailyAnswered: false,
    coursewareSelected: null,
    librarySelected: null,
    bankSelected: null,
    corrected: {},
    plans: progress.plan || 'pro'
  };

  const todayDate = parseDateKey(state.selectedDate);
  state.calYear = todayDate.getFullYear();
  state.calMonth = todayDate.getMonth();

  // ── 小工具 ────────────────────────────────────────────
  function clear(node) {
    while (node && node.firstChild) node.removeChild(node.firstChild);
  }

  function make(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function showFeedback(node, text, ok) {
    if (!node) return;
    node.hidden = false;
    node.textContent = text;
    node.classList.remove('is-correct', 'is-error', 'error');
    node.classList.add(ok ? 'is-correct' : 'is-error');
    if (!ok) node.classList.add('error');
    node.dataset.state = ok ? 'correct' : 'error';
  }

  function wait(ms) {
    return new Promise(function (resolve) {
      window.setTimeout(resolve, reducedMotion ? 0 : ms);
    });
  }

  function currentStats(range) {
    if (range === 'total') return progress.totals;
    return progress.days[todayKey()] || { attempts: 0, words: 0, writing: 0 };
  }

  function recordActivity(field, amount) {
    const step = amount || 1;
    const key = todayKey();
    const day = progress.days[key] || { attempts: 0, words: 0, writing: 0 };
    day[field] = (day[field] || 0) + step;
    progress.days[key] = day;
    progress.totals[field] = (progress.totals[field] || 0) + step;
    saveProgress();
    updateToday();
  }

  // ── 侧栏折叠 / 主题 ───────────────────────────────────
  try {
    state.collapse = window.localStorage.getItem(COLLAPSE_KEY) === '1';
  } catch (error) {
    state.collapse = false;
  }

  if (state.collapse && shell) {
    shell.classList.add('is-collapsed');
  }

  function syncCollapse() {
    if (!shell || !collapseBtn) return;
    shell.classList.toggle('is-collapsed', state.collapse);
    collapseBtn.setAttribute('aria-expanded', String(!state.collapse));
    collapseBtn.setAttribute('aria-label', state.collapse ? '展开侧栏' : '收起侧栏');
    const label = collapseBtn.querySelector('span');
    if (label) label.textContent = state.collapse ? '展开侧栏' : '收起侧栏';
  }

  if (collapseBtn) {
    collapseBtn.addEventListener('click', function () {
      state.collapse = !state.collapse;
      syncCollapse();
      try {
        window.localStorage.setItem(COLLAPSE_KEY, state.collapse ? '1' : '0');
      } catch (error) {
        /* ignore */
      }
    });
  }
  syncCollapse();

  function syncTheme() {
    document.documentElement.dataset.theme = state.theme;
    if (themeToggle) themeToggle.textContent = state.theme === 'light' ? '深色' : '浅色';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', state.theme === 'dark' ? '#141413' : '#f5f4ed');
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
      syncTheme();
    });
  }
  syncTheme();

  // ── 统计范围 ──────────────────────────────────────────
  rangeButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      state.statsRange = button.dataset.range;
      rangeButtons.forEach(function (node) {
        node.classList.toggle('is-active', node === button);
        node.setAttribute('aria-pressed', String(node === button));
      });
      updateToday();
    });
  });

  function updateToday() {
    const dateEl = document.getElementById('today-date');
    if (dateEl) {
      const now = new Date();
      const week = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
      dateEl.textContent = now.getFullYear() + ' 年 ' + (now.getMonth() + 1) + ' 月 ' + now.getDate() + ' 日 · ' + week[now.getDay()];
    }

    const values = currentStats(state.statsRange);
    const stats = document.querySelectorAll('[data-stat]');
    stats.forEach(function (node) {
      const key = node.dataset.stat;
      const target = values[key] || 0;
      if (reducedMotion) {
        node.textContent = String(target);
        return;
      }
      animateNumber(node, target);
    });
  }

  function animateNumber(node, target) {
    const current = parseInt(node.textContent, 10) || 0;
    if (current === target) {
      node.textContent = String(target);
      return;
    }
    const duration = 380;
    const start = performance.now();
    const delta = target - current;
    function step(time) {
      const progressValue = Math.min((time - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progressValue, 3);
      node.textContent = String(Math.round(current + delta * eased));
      if (progressValue < 1) {
        window.requestAnimationFrame(step);
      } else {
        node.textContent = String(target);
      }
    }
    window.requestAnimationFrame(step);
  }

  // ── 月历与日期选择 ────────────────────────────────────
  function hasActivity(entry) {
    return !!entry && ((entry.attempts || 0) > 0 || (entry.words || 0) > 0 || (entry.writing || 0) > 0);
  }

  function renderCalendar() {
    const calendar = document.getElementById('calendar');
    if (!calendar) return;

    clear(calendar);

    const year = state.calYear;
    const month = state.calMonth;
    const monthLabel = document.getElementById('calendar-month');
    if (monthLabel) monthLabel.textContent = year + '.' + pad(month + 1);

    const first = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const startWeekday = first.getDay();
    const now = new Date();
    const today = dateKey(now);

    ['日', '一', '二', '三', '四', '五', '六'].forEach(function (day) {
      const dow = make('div', 'dow', day);
      dow.setAttribute('role', 'columnheader');
      calendar.appendChild(dow);
    });

    for (let i = 0; i < startWeekday; i += 1) {
      const blank = make('span', 'day');
      blank.setAttribute('aria-hidden', 'true');
      calendar.appendChild(blank);
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
      const key = year + '-' + pad(month + 1) + '-' + pad(day);
      const entry = progress.days[key];
      const cell = make('div', 'day calendar-day', String(day));
      cell.dataset.date = key;
      cell.setAttribute('role', 'gridcell');
      cell.setAttribute('tabindex', '0');

      if (hasActivity(entry)) cell.classList.add('has');
      if (key === today) cell.classList.add('today');
      if (key === state.selectedDate) {
        cell.classList.add('is-selected', 'selected');
      }
      cell.setAttribute('aria-selected', String(key === state.selectedDate));
      cell.setAttribute('aria-label', key + (hasActivity(entry) ? '，有学习记录' : '，无学习记录'));
      if (hasActivity(entry)) {
        const count = (entry.attempts || 0) + (entry.words || 0) + (entry.writing || 0);
        cell.appendChild(make('small', null, String(count)));
      }

      cell.addEventListener('click', function () {
        selectDate(key);
      });
      cell.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          selectDate(key);
        }
      });

      calendar.appendChild(cell);
    }

    renderCalendarDetail();
  }

  function selectDate(key) {
    state.selectedDate = key;
    progress.selectedDate = key;
    saveProgress();
    const d = parseDateKey(key);
    state.calYear = d.getFullYear();
    state.calMonth = d.getMonth();
    renderCalendar();
  }

  function renderCalendarDetail() {
    const node = document.getElementById('calendar-detail');
    if (!node) return;
    clear(node);

    const key = state.selectedDate;
    const entry = progress.days[key];
    const label = parseDateKey(key);
    const prefix = key === todayKey() ? '今天' : (label.getMonth() + 1) + ' 月 ' + label.getDate() + ' 日';

    if (!hasActivity(entry)) {
      node.textContent = prefix + '还没有学习记录。从上面的快捷练习开始吧。';
      return;
    }

    node.appendChild(make('strong', null, prefix + '：'));
    node.appendChild(document.createTextNode('作答 ' + (entry.attempts || 0) + ' 题 · 单词 ' + (entry.words || 0) + ' 个 · 写作 ' + (entry.writing || 0) + ' 版'));
  }

  document.querySelectorAll('[data-cal-prev]').forEach(function (button) {
    button.addEventListener('click', function () {
      state.calMonth -= 1;
      if (state.calMonth < 0) {
        state.calMonth = 11;
        state.calYear -= 1;
      }
      renderCalendar();
    });
  });

  document.querySelectorAll('[data-cal-next]').forEach(function (button) {
    button.addEventListener('click', function () {
      state.calMonth += 1;
      if (state.calMonth > 11) {
        state.calMonth = 0;
        state.calYear += 1;
      }
      renderCalendar();
    });
  });

  // ── 路由 ──────────────────────────────────────────────
  function normalizeHash() {
    let raw = window.location.hash.replace(/^#/, '');
    raw = raw.replace(/^\//, '').replace(/\/+$/, '');
    if (!raw || raw === 'today') return 'today';
    return legacyRoutes.get(raw) || raw;
  }

  function routeMatches(linkRoute, scope, route) {
    if (scope) {
      if (scope === 'today') return route === 'today';
      return route === scope || route.indexOf(scope + '/') === 0;
    }
    if (linkRoute === route) return true;
    if (linkRoute === 'chinese') {
      return route === 'chinese' || route.indexOf('chinese/') === 0;
    }
    return false;
  }

  function updateNav() {
    navLinks.forEach(function (link) {
      const active = routeMatches(link.dataset.route, link.dataset.scope, state.route);
      link.classList.toggle('is-active', active);
      if (active) {
        link.setAttribute('aria-current', 'page');
        if (link.dataset.subject) link.style.setProperty('--subject', link.dataset.subject);
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  let transitioning = false;
  let pendingRoute = null;

  async function setRoute(route) {
    pendingRoute = route;
    if (transitioning) return;
    transitioning = true;
    try {
      while (pendingRoute !== null) {
        const requested = pendingRoute;
        pendingRoute = null;
        await applyRoute(requested);
      }
    } finally {
      transitioning = false;
    }
  }

  function applyRoute(route) {
    const safeRoute = Object.prototype.hasOwnProperty.call(ROUTE_VIEW, route) ? route : 'today';
    const nextView = ROUTE_VIEW[safeRoute];

    if (nextView === state.currentView) {
      state.route = safeRoute;
      renderView(nextView, safeRoute);
      updateNav();
      return;
    }

    state.route = safeRoute;
    return transitionTo(nextView, safeRoute);
  }

  async function transitionTo(nextView, route) {
    const currentPage = document.querySelector('.page[data-view="' + state.currentView + '"]');
    const nextPage = document.querySelector('.page[data-view="' + nextView + '"]');
    if (!currentPage || !nextPage) return;

    const direction = (VIEW_ORDER[nextView] || 0) >= (VIEW_ORDER[state.currentView] || 0) ? 'forward' : 'back';
    stage.dataset.direction = direction;

    updateNav();
    renderView(nextView, route);

    function showNextPage() {
      currentPage.classList.remove('is-active', 'is-leaving');
      currentPage.hidden = true;
      nextPage.hidden = false;
      nextPage.classList.remove('is-entering');
      nextPage.classList.add('is-active');
      state.currentView = nextView;
    }

    if (reducedMotion) {
      showNextPage();
      return;
    }

    if (document.startViewTransition) {
      // 只给内容面命名，根快照保持不动；前进从左、后退从右。
      currentPage.style.viewTransitionName = 'study-page';
      document.documentElement.dataset.vt = direction;
      const transition = document.startViewTransition(function () {
        showNextPage();
        currentPage.style.viewTransitionName = '';
        nextPage.style.viewTransitionName = 'study-page';
      });
      try {
        await transition.finished;
      } catch (error) {
        /* ignore cancelled transitions */
      }
      nextPage.style.viewTransitionName = '';
      delete document.documentElement.dataset.vt;
      return;
    }

    currentPage.classList.add('is-leaving');
    nextPage.hidden = false;
    nextPage.classList.add('is-entering');

    await wait(300);

    showNextPage();
  }

  function renderView(view, route) {
    if (view === 'today') {
      updateToday();
      renderCalendar();
    } else if (view === 'tools') {
      renderTools(route);
    } else if (view === 'coach') {
      renderCoach();
    } else if (view === 'courseware') {
      renderCourseware();
    } else if (view === 'library') {
      renderLibrary();
    } else if (view === 'profile') {
      renderProfile();
    } else if (view === 'account') {
      renderAccount();
    }
  }

  function go(route) {
    const hash = route === 'today' ? '#/' : '#/' + route;
    if (window.location.hash === hash) {
      setRoute(route);
    } else {
      window.location.hash = hash;
    }
  }

  window.addEventListener('hashchange', function () {
    setRoute(normalizeHash());
  });

  document.addEventListener('click', function (event) {
    const link = event.target.closest('a[data-route]');
    if (!link) return;
    event.preventDefault();
    go(link.dataset.route);
  });

  // ── 工具页公共头部 ────────────────────────────────────
  function headHtml(kicker, title, lede) {
    return '<header class="page-head">' +
      '<p class="date">' + kicker + '</p>' +
      '<h1>' + title + '</h1>' +
      '<p class="page-lede">' + lede + '</p>' +
      '</header>';
  }

  // ── 工具页渲染总入口 ──────────────────────────────────
  function renderTools(route) {
    const container = document.getElementById('tools-content');
    if (!container) return;
    container.innerHTML = '';

    if (route === 'math/daily') return renderMathDaily(container);
    if (route === 'math/diagnose') return renderMathDiagnose(container);
    if (route === 'math/lab') return renderMathLab(container);
    if (route === 'math/bank') return renderMathBank(container);
    if (route === 'math/solve') return renderMathSolve(container);
    if (route === 'math/variant') return renderMathVariant(container);
    if (route === 'math/mistakes') return renderMathMistakes(container);
    if (route === 'english/words') return renderEnglishWords(container);
    if (route === 'english/practice') return renderEnglishPractice(container);
    if (route === 'english/writing') return renderEnglishWriting(container);
    if (route === 'chinese') return renderChineseHome(container);
    if (route === 'chinese/dictation') return renderDictation(container);
    if (route === 'chinese/composition') return renderChineseComposition(container);
    if (route === 'chinese/materials') return renderChineseMaterials(container);
    return renderToolIndex(container);
  }

  function renderToolIndex(container) {
    container.innerHTML = headHtml('学习工具 / 2026.12', '把练习，<em>放回纸上。</em>', '从左侧分组选择学科工具。所有示例都在本机运行，不联网。') +
      '<div class="tool-grid">' +
      '<a class="card tool" href="#/math/daily" style="--subject:#2f5fd0"><span class="tool-no">01</span><h2>数学每日一题</h2><p>抽一道题，提交后立即看到解析与进度。</p><span class="tool-link">打开 ↗</span></a>' +
      '<a class="card tool" href="#/english/words" style="--subject:#137869"><span class="tool-no">02</span><h2>背单词</h2><p>识别、选择、拼写三段式，掌握数会累计。</p><span class="tool-link">打开 ↗</span></a>' +
      '<a class="card tool" href="#/chinese/dictation" style="--subject:#af442a"><span class="tool-no">03</span><h2>默写训练</h2><p>逐字对比，标出错字漏字。</p><span class="tool-link">打开 ↗</span></a>' +
      '<a class="card tool" href="#/english/writing" style="--subject:#137869"><span class="tool-no">04</span><h2>英语写作</h2><p>按篇幅、衔接与结构给出本地示例反馈。</p><span class="tool-link">打开 ↗</span></a>' +
      '</div>';
  }

  // ── 数学 · 每日一题 ───────────────────────────────────
  function renderMathDaily(container) {
    const index = (progress.dailyIndex || 0) % DAILY_QUESTIONS.length;
    const question = DAILY_QUESTIONS[index];
    const done = !!progress.dailyDone[todayKey()];

    container.innerHTML = headHtml('数学 / 每日一题', '今天，<em>先做一道。</em>', '提交后记录一次作答，并写入本机学习进度。') +
      '<section class="card paper-workspace">' +
      '<div class="card-head"><div><p class="card-kicker">DAILY / ' + pad(index + 1) + '</p><h2>每日一题</h2></div>' +
      '<span class="month">' + (done ? '今日已完成' : '今日待完成') + '</span></div>' +
      '<form class="paper-form" id="daily-form" novalidate>' +
      '<p class="fixture-question">' + question.prompt + '</p>' +
      '<div class="option-list">' + question.options.map(function (option, optionIndex) {
        return '<label class="option"><input type="radio" name="daily-answer" value="' + optionIndex + '"><span>' + option + '</span></label>';
      }).join('') + '</div>' +
      '<div class="form-actions"><button class="paper-btn" type="submit">提交答案</button>' +
      '<button class="paper-btn" type="button" id="daily-next">换一题</button></div>' +
      '</form>' +
      '<div class="paper-feedback" hidden id="daily-feedback" aria-live="polite"></div>' +
      '<p class="card-note">每题只记录一次作答；换题后可继续练习。进度保存在浏览器本地。</p>' +
      '</section>';

    const form = document.getElementById('daily-form');
    const feedback = document.getElementById('daily-feedback');
    const next = document.getElementById('daily-next');
    let answered = false;

    if (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        const checked = form.querySelector('input[name="daily-answer"]:checked');
        if (!checked) {
          showFeedback(feedback, '请先选择一个选项。', false);
          return;
        }
        const ok = Number(checked.value) === question.answer;
        if (ok) {
          showFeedback(feedback, '回答正确。' + question.explain, true);
        } else {
          showFeedback(feedback, '再想想。' + question.explain, false);
        }
        if (!answered) {
          answered = true;
          recordActivity('attempts', 1);
          progress.dailyDone[todayKey()] = true;
          saveProgress();
        }
      });
    }

    if (next) {
      next.addEventListener('click', function () {
        state.dailyAnswered = false;
        progress.dailyIndex = (index + 1) % DAILY_QUESTIONS.length;
        saveProgress();
        renderMathDaily(container);
      });
    }
  }

  // ── 数学 · 拍题诊断 ───────────────────────────────────
  function renderMathDiagnose(container) {
    container.innerHTML = headHtml('数学 / 拍题诊断与讲解', '看清题意，<em>再动笔。</em>', '这里用本地规则模拟分层讲解，不会上传任何图片或文字。') +
      '<section class="card paper-workspace">' +
      '<div class="card-head"><div><p class="card-kicker">DIAGNOSE / 01</p><h2>题目诊断</h2></div>' +
      '<button class="paper-btn" type="button" id="diagnose-sample">填入示例</button></div>' +
      '<form class="paper-form" id="diagnose-form">' +
      '<label for="diagnose-input" class="field-label">把题目文字粘贴到这里</label>' +
      '<textarea id="diagnose-input" rows="3" maxlength="400" placeholder="例如：已知函数 f(x)=…，求…"></textarea>' +
      '<button class="paper-btn" type="submit">开始诊断</button>' +
      '</form>' +
      '<div class="paper-feedback" hidden id="diagnose-feedback" aria-live="polite"></div>' +
      '</section>';

    const form = document.getElementById('diagnose-form');
    const input = document.getElementById('diagnose-input');
    const feedback = document.getElementById('diagnose-feedback');
    const sample = document.getElementById('diagnose-sample');

    if (sample && input) {
      sample.addEventListener('click', function () {
        input.value = DIAGNOSE_SAMPLE;
        input.focus();
      });
    }

    if (form && input && feedback) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        const text = input.value.trim();
        if (!text) {
          showFeedback(feedback, '请先输入题目文字。', false);
          return;
        }

        const topic = detectMathTopic(text);
        const steps = DIAGNOSE_STEPS[topic] || DIAGNOSE_STEPS['通用'];

        clear(feedback);
        feedback.hidden = false;
        feedback.classList.remove('is-correct', 'is-error', 'error');
        feedback.dataset.state = 'info';

        feedback.appendChild(make('strong', null, '诊断结果 · ' + topic));
        const quote = make('blockquote', 'user-question');
        quote.textContent = text;
        feedback.appendChild(quote);

        const list = make('ol', 'diagnose-steps');
        steps.forEach(function (step) {
          list.appendChild(make('li', null, step));
        });
        feedback.appendChild(list);

        recordActivity('attempts', 1);
      });
    }
  }

  function detectMathTopic(text) {
    if (/导|切线|单调|极值|函数/.test(text)) return '函数与导数';
    if (/三角|正弦|余弦|sin|cos|角/.test(text)) return '三角';
    if (/数列|等差|等比|aₙ|a_n/.test(text)) return '数列';
    if (/概率|统计|随机|期望/.test(text)) return '概率';
    return '通用';
  }

  // ── 数学 · 探究小实验 ─────────────────────────────────
  function renderMathLab(container) {
    container.innerHTML = headHtml('数学 / 数学探究', '把参数，<em>推一遍。</em>', '调节二次函数系数，观察顶点与判别式的变化。') +
      '<section class="card paper-workspace">' +
      '<div class="card-head"><div><p class="card-kicker">LAB / 01</p><h2>二次函数观察</h2></div></div>' +
      '<form class="paper-form" id="lab-form">' +
      '<div class="field-row">' +
      '<label class="field">a<input type="number" id="lab-a" value="1" step="0.5"></label>' +
      '<label class="field">b<input type="number" id="lab-b" value="-4" step="0.5"></label>' +
      '<label class="field">c<input type="number" id="lab-c" value="3" step="0.5"></label>' +
      '</div>' +
      '<p class="formula" id="lab-formula">f(x) = x² − 4x + 3</p>' +
      '<button class="paper-btn" type="submit">观察</button>' +
      '</form>' +
      '<div class="paper-feedback" hidden id="lab-feedback" aria-live="polite"></div>' +
      '</section>';

    const form = document.getElementById('lab-form');
    const feedback = document.getElementById('lab-feedback');
    const formula = document.getElementById('lab-formula');

    if (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        const a = Number(document.getElementById('lab-a').value) || 0;
        const b = Number(document.getElementById('lab-b').value) || 0;
        const c = Number(document.getElementById('lab-c').value) || 0;

        if (a === 0) {
          showFeedback(feedback, 'a = 0 时退化为一次函数，请让 a ≠ 0。', false);
          return;
        }

        const vertexX = -b / (2 * a);
        const vertexY = a * vertexX * vertexX + b * vertexX + c;
        const delta = b * b - 4 * a * c;
        const direction = a > 0 ? '开口向上，顶点是最小值' : '开口向下，顶点是最大值';
        const roots = delta > 0 ? '两个不同实根' : (delta === 0 ? '一个重根' : '没有实根');

        if (formula) formula.textContent = 'f(x) = ' + a + 'x² ' + (b >= 0 ? '+ ' : '− ') + Math.abs(b) + 'x ' + (c >= 0 ? '+ ' : '− ') + Math.abs(c);
        showFeedback(feedback, direction + '；顶点 (' + round2(vertexX) + ', ' + round2(vertexY) + ')，判别式 Δ = ' + round2(delta) + '，' + roots + '。', true);
      });
    }
  }

  function round2(value) {
    return Math.round(value * 100) / 100;
  }

  // ── 数学 · 真题库筛选 ─────────────────────────────────
  function renderMathBank(container) {
    const modules = ['全部', '函数与导数', '三角函数', '立体几何', '概率统计', '数列', '解析几何'];
    const filter = progress.bankFilter || '全部';

    container.innerHTML = headHtml('数学 / 高考真题库', '按模块，<em>找一类题。</em>', '虚构的真题索引，用来演示筛选与详情联动。') +
      '<section class="card">' +
      '<div class="card-head"><div><p class="card-kicker">BANK / 06</p><h2>真题索引</h2></div></div>' +
      '<div class="resource-filter" id="bank-filter">' + modules.map(function (module) {
        return '<button type="button" class="' + (module === filter ? 'is-active active' : '') + '" data-bank-filter="' + module + '">' + module + '</button>';
      }).join('') + '</div>' +
      '<div class="bank-list" id="bank-list"></div>' +
      '<div class="resource-detail" id="bank-detail"></div>' +
      '</section>';

    const filterNode = document.getElementById('bank-filter');
    const list = document.getElementById('bank-list');
    const detail = document.getElementById('bank-detail');
    const selected = state.bankSelected;

    function renderList() {
      const current = progress.bankFilter || '全部';
      const items = LAB_QUESTIONS.filter(function (item) {
        return current === '全部' || item.module === current;
      });
      clear(list);
      if (!items.length) {
        list.appendChild(make('p', 'card-note', '这个模块暂时没有示例题。'));
        return;
      }
      items.forEach(function (item) {
        const button = make('button', 'resource-item bank-item' + (state.bankSelected === item.title ? ' is-active' : ''));
        button.type = 'button';
        button.appendChild(make('span', 'resource-icon', '题'));
        const info = make('div', 'resource-info');
        info.appendChild(make('h3', null, item.title));
        info.appendChild(make('p', null, item.module + ' · ' + item.year));
        button.appendChild(info);
        button.addEventListener('click', function () {
          state.bankSelected = item.title;
          renderList();
          renderDetail(item);
        });
        list.appendChild(button);
      });
    }

    function renderDetail(item) {
      if (!detail) return;
      clear(detail);
      if (!item) {
        detail.appendChild(make('p', 'card-note', '选择一道题查看答案与解析。'));
        return;
      }
      detail.appendChild(make('p', 'card-kicker', item.module + ' / ' + item.year));
      detail.appendChild(make('h3', null, item.title));
      detail.appendChild(make('p', null, '参考答案：' + item.answer));
      detail.appendChild(make('p', null, '解析：' + item.analysis));
    }

    if (filterNode) {
      filterNode.addEventListener('click', function (event) {
        const button = event.target.closest('[data-bank-filter]');
        if (!button) return;
        progress.bankFilter = button.dataset.bankFilter;
        saveProgress();
        filterNode.querySelectorAll('[data-bank-filter]').forEach(function (node) {
          node.classList.toggle('is-active', node === button);
          node.classList.toggle('active', node === button);
        });
        renderList();
      });
    }

    renderList();
    renderDetail(LAB_QUESTIONS.filter(function (item) { return item.title === selected; })[0]);
  }

  // ── 数学 · 手写解答评分 ───────────────────────────────
  function renderMathSolve(container) {
    container.innerHTML = headHtml('数学 / 手写解答评分', '让步骤，<em>自己说话。</em>', '不上传图片；用文字模拟你的解答步骤，获得本地示例评分。') +
      '<section class="card paper-workspace">' +
      '<div class="card-head"><div><p class="card-kicker">SOLVE / 01</p><h2>解答自评</h2></div></div>' +
      '<form class="paper-form" id="solve-form">' +
      '<p class="fixture-question">题目：求函数 f(x) = x³ − 3x 的极值。</p>' +
      '<label class="field-label" for="solve-input">写下你的关键步骤</label>' +
      '<textarea id="solve-input" rows="4" maxlength="600" placeholder="例如：先求导，令导数为 0，再判断两侧符号…"></textarea>' +
      '<button class="paper-btn" type="submit">模拟评分</button>' +
      '</form>' +
      '<div class="paper-feedback" hidden id="solve-feedback" aria-live="polite"></div>' +
      '</section>';

    const form = document.getElementById('solve-form');
    const input = document.getElementById('solve-input');
    const feedback = document.getElementById('solve-feedback');

    if (form && feedback) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        const text = (input.value || '').trim();
        if (!text) {
          showFeedback(feedback, '先写下至少一步思考。', false);
          return;
        }
        const keywords = ['求导', '导数', 'f′', '等于 0', '极值', '符号', '单调', 'x ='];
        let hits = 0;
        keywords.forEach(function (word) {
          if (text.indexOf(word) !== -1) hits += 1;
        });
        const score = Math.max(30, Math.min(100, 35 + text.length / 3 + hits * 6));
        const suggestions = [];
        if (hits < 3) suggestions.push('补充求导与令导数为 0 的步骤。');
        if (text.length < 40) suggestions.push('步骤偏短，写出判断符号的依据会更完整。');
        if (text.indexOf('极值') === -1) suggestions.push('最后要回扣题目所求的极值。');
        if (!suggestions.length) suggestions.push('步骤较完整，可以补一句检验端点或定义域。');

        clear(feedback);
        feedback.hidden = false;
        feedback.classList.remove('error');
        feedback.classList.add('is-correct');
        feedback.dataset.state = 'correct';
        feedback.appendChild(make('strong', null, '示例评分：' + Math.round(score) + ' / 100'));
        const list = make('ul', 'diagnose-steps');
        suggestions.forEach(function (item) { list.appendChild(make('li', null, item)); });
        feedback.appendChild(list);
        recordActivity('attempts', 1);
      });
    }
  }

  // ── 数学 · 变式训练 ───────────────────────────────────
  function renderMathVariant(container) {
    const set = VARIANT_SETS[state.variantIndex % VARIANT_SETS.length];

    container.innerHTML = headHtml('数学 / 变式训练', '同构一变，<em>再看一遍。</em>', '从母题生成三个变式，观察条件改变后解法如何迁移。') +
      '<section class="card paper-workspace">' +
      '<div class="card-head"><div><p class="card-kicker">VARIANT / ' + (state.variantIndex + 1) + '</p><h2>母题</h2></div>' +
      '<button class="paper-btn" type="button" id="variant-next">换一组</button></div>' +
      '<p class="fixture-question">' + set.base + '</p>' +
      '<ol class="variant-list">' + set.variants.map(function (variant) {
        return '<li>' + variant + '</li>';
      }).join('') + '</ol>' +
      '<button class="paper-btn" type="button" id="variant-answer">' + (state.variantShowAnswer ? '隐藏提示' : '显示提示') + '</button>' +
      '<div class="paper-feedback' + (state.variantShowAnswer ? ' is-correct' : '') + '"' + (state.variantShowAnswer ? '' : ' hidden') + ' id="variant-feedback" aria-live="polite">' +
      (state.variantShowAnswer ? '提示：先找母题中的不变量，再跟踪参数或区间变化对结论的影响。' : '') +
      '</div>' +
      '</section>';

    const next = document.getElementById('variant-next');
    const toggle = document.getElementById('variant-answer');
    const feedback = document.getElementById('variant-feedback');

    if (next) {
      next.addEventListener('click', function () {
        state.variantIndex = (state.variantIndex + 1) % VARIANT_SETS.length;
        state.variantShowAnswer = false;
        renderMathVariant(container);
      });
    }
    if (toggle && feedback) {
      toggle.addEventListener('click', function () {
        state.variantShowAnswer = !state.variantShowAnswer;
        toggle.textContent = state.variantShowAnswer ? '隐藏提示' : '显示提示';
        if (state.variantShowAnswer) {
          feedback.hidden = false;
          showFeedback(feedback, '提示：先找母题中的不变量，再跟踪参数或区间变化对结论的影响。', true);
        } else {
          feedback.hidden = true;
          feedback.textContent = '';
          feedback.classList.remove('is-correct', 'is-error', 'error');
          feedback.removeAttribute('data-state');
        }
      });
    }
  }

  // ── 数学 · 错题本 ─────────────────────────────────────
  function renderMathMistakes(container) {
    const mistakes = [
      { id: 'm1', module: '函数与导数', title: '忽略定义域导致单调区间写错', note: '先写定义域，再讨论导数符号。' },
      { id: 'm2', module: '三角函数', title: '解三角形时角的范围没有取舍', note: '由边角关系反推角时，注意锐角/钝角两种可能。' },
      { id: 'm3', module: '数列', title: 'aₙ 与 Sₙ 混用', note: 'n = 1 时要单独验证，n ≥ 2 才用 Sₙ − Sₙ₋₁。' },
      { id: 'm4', module: '概率统计', title: '条件概率分母用错', note: 'P(A|B) 的样本空间缩小为 B。' }
    ];
    const correctedCount = Object.keys(state.corrected).length;

    container.innerHTML = headHtml('数学 / 错题本', '错过的题，<em>再走一遍。</em>', '按知识点回看错因，勾选“已订正”只影响本次演示。') +
      '<section class="card">' +
      '<div class="card-head"><div><p class="card-kicker">MISTAKES / ' + mistakes.length + '</p><h2>错题整理</h2></div>' +
      '<span class="month" id="mistake-count">已订正 ' + correctedCount + ' / ' + mistakes.length + '</span></div>' +
      '<div class="mistake-list" id="mistake-list"></div>' +
      '</section>';

    const list = document.getElementById('mistake-list');
    const count = document.getElementById('mistake-count');

    mistakes.forEach(function (item) {
      const row = make('div', 'mistake-item' + (state.corrected[item.id] ? ' is-corrected' : ''));
      const info = make('div', 'mistake-info');
      info.appendChild(make('p', 'card-kicker', item.module));
      info.appendChild(make('h3', null, item.title));
      info.appendChild(make('p', null, item.note));
      row.appendChild(info);
      const toggle = make('button', 'paper-btn', state.corrected[item.id] ? '已订正' : '标记订正');
      toggle.type = 'button';
      toggle.addEventListener('click', function () {
        state.corrected[item.id] = !state.corrected[item.id];
        row.classList.toggle('is-corrected', !!state.corrected[item.id]);
        toggle.textContent = state.corrected[item.id] ? '已订正' : '标记订正';
        if (count) count.textContent = '已订正 ' + Object.keys(state.corrected).filter(function (key) { return state.corrected[key]; }).length + ' / ' + mistakes.length;
        if (state.corrected[item.id]) recordActivity('attempts', 1);
      });
      row.appendChild(toggle);
      list.appendChild(row);
    });
  }

  // ── 英语 · 背单词 ─────────────────────────────────────
  function renderEnglishWords(container) {
    const index = (progress.vocab.index || 0) % WORDS.length;
    const word = WORDS[index];
    const mastered = progress.vocab.mastered || 0;

    container.innerHTML = headHtml('英语 / 背单词', '一个词，<em>三种记法。</em>', '先选词义，再拼写。只有两种形式都正确，掌握数才增加。') +
      '<section class="card paper-workspace">' +
      '<div class="card-head"><div><p class="card-kicker">WORDS / ' + (index + 1) + '</p><h2>词汇练习</h2></div>' +
      '<span class="month">已掌握 ' + mastered + ' 个</span></div>' +
      '<p class="vocab-word">' + word.word + ' <small>' + word.phonetic + '</small></p>' +
      '<div id="vocab-stage"></div>' +
      '<div class="paper-feedback" hidden id="vocab-feedback" aria-live="polite"></div>' +
      '<p class="card-note">示例词库共 ' + WORDS.length + ' 个词，掌握进度会保存在浏览器本地。</p>' +
      '</section>';

    const stageNode = document.getElementById('vocab-stage');
    const feedback = document.getElementById('vocab-feedback');

    if (state.vocabMessage && feedback) {
      showFeedback(feedback, state.vocabMessage, state.vocabMessageOk);
      state.vocabMessage = '';
    }

    if (state.vocabStage === 'choice') {
      stageNode.innerHTML = '<form class="paper-form" id="vocab-form">' +
        '<p class="field-label">选择正确的中文意思</p>' +
        '<div class="option-list">' + word.options.map(function (option, optionIndex) {
          return '<label class="option"><input type="radio" name="vocab-answer" value="' + optionIndex + '"><span>' + option + '</span></label>';
        }).join('') + '</div>' +
        '<button class="paper-btn" type="submit">确认词义</button>' +
        '</form>';

      const form = document.getElementById('vocab-form');
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        const checked = form.querySelector('input[name="vocab-answer"]:checked');
        if (!checked) {
          showFeedback(feedback, '请先选择一个词义。', false);
          return;
        }
        if (Number(checked.value) === word.answer) {
          state.vocabStage = 'spell';
          state.vocabMessage = '词义正确。现在根据中文拼写单词。';
          state.vocabMessageOk = true;
          renderEnglishWords(container);
        } else {
          showFeedback(feedback, '词义不对，再试一次。可以想想例句：' + word.sentence, false);
        }
      });
    } else if (state.vocabStage === 'spell') {
      stageNode.innerHTML = '<form class="paper-form" id="vocab-form">' +
        '<p class="field-label">请拼写：' + word.meaning + '</p>' +
        '<input type="text" id="vocab-input" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="输入英文单词">' +
        '<button class="paper-btn" type="submit">确认拼写</button>' +
        '</form>';

      const form = document.getElementById('vocab-form');
      const input = document.getElementById('vocab-input');
      if (input) input.focus();
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        const value = (input.value || '').trim().toLowerCase();
        if (!value) {
          showFeedback(feedback, '先输入拼写。', false);
          return;
        }
        if (value === word.word.toLowerCase()) {
          progress.vocab.mastered = (progress.vocab.mastered || 0) + 1;
          progress.vocab.index = (index + 1) % WORDS.length;
          saveProgress();
          recordActivity('words', 1);
          state.vocabStage = 'choice';
          state.vocabMessage = '“' + word.word + '”已掌握，进入下一个词。';
          state.vocabMessageOk = true;
          renderEnglishWords(container);
        } else {
          showFeedback(feedback, '拼写还不正确。提示：以 “' + word.word.charAt(0) + '” 开头，共 ' + word.word.length + ' 个字母。', false);
        }
      });
    }
  }

  // ── 英语 · 出题训练 ───────────────────────────────────
  function renderEnglishPractice(container) {
    const index = state.practiceIndex % PRACTICE_QUESTIONS.length;
    const question = PRACTICE_QUESTIONS[index];

    container.innerHTML = headHtml('英语 / 出题训练', '一道题，<em>一个知识点。</em>', '本地语法选择题，提交后记录一次作答。') +
      '<section class="card paper-workspace">' +
      '<div class="card-head"><div><p class="card-kicker">PRACTICE / ' + (index + 1) + '</p><h2>语法训练</h2></div></div>' +
      '<form class="paper-form" id="practice-form">' +
      '<p class="fixture-question">' + question.prompt + '</p>' +
      '<div class="option-list">' + question.options.map(function (option, optionIndex) {
        return '<label class="option"><input type="radio" name="practice-answer" value="' + optionIndex + '"><span>' + option + '</span></label>';
      }).join('') + '</div>' +
      '<div class="form-actions"><button class="paper-btn" type="submit">提交</button>' +
      '<button class="paper-btn" type="button" id="practice-next">下一题</button></div>' +
      '</form>' +
      '<div class="paper-feedback" hidden id="practice-feedback" aria-live="polite"></div>' +
      '</section>';

    const form = document.getElementById('practice-form');
    const feedback = document.getElementById('practice-feedback');
    const next = document.getElementById('practice-next');
    let answered = false;

    if (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        const checked = form.querySelector('input[name="practice-answer"]:checked');
        if (!checked) {
          showFeedback(feedback, '请选择一个答案。', false);
          return;
        }
        const ok = Number(checked.value) === question.answer;
        showFeedback(feedback, (ok ? '正确。' : '再看一眼。') + question.explain, ok);
        if (!answered) {
          answered = true;
          recordActivity('attempts', 1);
        }
      });
    }
    if (next) {
      next.addEventListener('click', function () {
        state.practiceIndex = (index + 1) % PRACTICE_QUESTIONS.length;
        renderEnglishPractice(container);
      });
    }
  }

  // ── 英语 · 写作 ───────────────────────────────────────
  function renderEnglishWriting(container) {
    container.innerHTML = headHtml('英语 / 读后续写与应用文', '先写出来，<em>再打磨。</em>', '本地按篇幅、结构与衔接词给出示例反馈，不上传作文。') +
      '<section class="card paper-workspace">' +
      '<div class="card-head"><div><p class="card-kicker">WRITING / 01</p><h2>写作练习</h2></div></div>' +
      '<p class="fixture-question">' + WRITING_PROMPT + '</p>' +
      '<form class="paper-form" id="writing-form">' +
      '<label class="field-label" for="writing-input">你的短文</label>' +
      '<textarea id="writing-input" rows="7" maxlength="1200" placeholder="Write your passage here…"></textarea>' +
      '<button class="paper-btn" type="submit">获取示例反馈</button>' +
      '</form>' +
      '<div class="paper-feedback" hidden id="writing-feedback" aria-live="polite"></div>' +
      '</section>';

    const form = document.getElementById('writing-form');
    const input = document.getElementById('writing-input');
    const feedback = document.getElementById('writing-feedback');

    if (form && feedback) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        const text = (input.value || '').trim();
        if (!text) {
          showFeedback(feedback, '先写下你的短文。', false);
          return;
        }

        const words = text.split(/\s+/).filter(Boolean).length;
        const sentences = text.split(/[.!?]+/).filter(function (part) { return part.trim().length > 0; }).length;
        const paragraphs = text.split(/\n\s*\n/).filter(function (part) { return part.trim().length > 0; }).length;
        const connectors = ['however', 'therefore', 'besides', 'what is more', 'as a result', 'for example', 'although', 'instead'];
        const used = connectors.filter(function (word) { return text.toLowerCase().indexOf(word) !== -1; });

        const notes = [];
        if (words < 70) notes.push('篇幅偏短（约 ' + words + ' 词），可以补充一个具体细节。');
        else if (words > 130) notes.push('篇幅偏长（约 ' + words + ' 词），试着合并重复表达。');
        else notes.push('篇幅合适（约 ' + words + ' 词）。');
        if (sentences < 4) notes.push('句子数量较少，尝试用不同句式展开。');
        if (paragraphs < 2) notes.push('只有一段，建议按“情境—行动—变化”分成两到三段。');
        if (!used.length) notes.push('衔接词较少，可以加入 however、therefore 等让逻辑更清楚。');
        else notes.push('已使用衔接词：' + used.join('、') + '。');

        clear(feedback);
        feedback.hidden = false;
        feedback.classList.remove('error');
        feedback.classList.add('is-correct');
        feedback.dataset.state = 'correct';
        feedback.appendChild(make('strong', null, '示例反馈'));
        const list = make('ul', 'diagnose-steps');
        notes.forEach(function (note) { list.appendChild(make('li', null, note)); });
        feedback.appendChild(list);

        recordActivity('writing', 1);
      });
    }
  }

  // ── 语文 · 空间首页 ───────────────────────────────────
  function renderChineseHome(container) {
    container.innerHTML = headHtml('语文 / 语文空间', '从字句出发，<em>到文章止境。</em>', '默写、作文与素材整理，都可以从一页纸开始。') +
      '<div class="tool-grid">' +
      '<a class="card tool" href="#/chinese/dictation" style="--subject:#af442a"><span class="tool-no">01</span><h2>默写训练</h2><p>逐字对比，标出错字漏字，回到原文语境。</p><span class="tool-link">打开 ↗</span></a>' +
      '<a class="card tool" href="#/chinese/composition" style="--subject:#af442a"><span class="tool-no">02</span><h2>作文练习</h2><p>按结构、语言与篇幅获得本地示例反馈。</p><span class="tool-link">打开 ↗</span></a>' +
      '<a class="card tool" href="#/chinese/materials" style="--subject:#af442a"><span class="tool-no">03</span><h2>素材整理</h2><p>按主题归类的虚构素材卡片，方便快速回顾。</p><span class="tool-link">打开 ↗</span></a>' +
      '</div>' +
      '<section class="card"><div class="card-head"><div><p class="card-kicker">PRACTICE / 练习</p><h2>最近练习</h2></div></div>' +
      '<div class="practice-recent">' +
      '<div class="practice-item"><span class="practice-date">12-03</span><span class="practice-title">作文《慢一点，也很好》第 2 稿</span><span class="practice-status">已批改</span></div>' +
      '<div class="practice-item"><span class="practice-date">12-02</span><span class="practice-title">默写《山居小记》</span><span class="practice-status">3 处错误</span></div>' +
      '<div class="practice-item"><span class="practice-date">12-01</span><span class="practice-title">文言实词语境卡</span><span class="practice-status">已完成</span></div>' +
      '</div></section>';
  }

  // ── 语文 · 默写 ───────────────────────────────────────
  function renderDictation(container) {
    container.innerHTML = headHtml('语文 / 默写训练', '一字一句，<em>回到原文。</em>', '示例为虚构短诗。提交后逐字对比，标出缺字与错字。') +
      '<section class="card paper-workspace">' +
      '<div class="card-head"><div><p class="card-kicker">DICTATION / 01</p><h2>默写练习</h2></div>' +
      '<button class="paper-btn" type="button" id="dictation-hide">' + (state.dictationHidden ? '显示原文' : '隐藏原文') + '</button></div>' +
      '<p class="fixture-question" id="dictation-source"' + (state.dictationHidden ? ' hidden' : '') + '>' + CN_VERSE + '</p>' +
      '<form class="paper-form" id="dictation-form">' +
      '<label class="field-label" for="dictation-input">凭记忆默写</label>' +
      '<textarea id="dictation-input" rows="3" maxlength="120" placeholder="在这里默写…"></textarea>' +
      '<button class="paper-btn" type="submit">提交对比</button>' +
      '</form>' +
      '<div class="paper-feedback" hidden id="dictation-feedback" aria-live="polite"></div>' +
      '</section>';

    const form = document.getElementById('dictation-form');
    const input = document.getElementById('dictation-input');
    const feedback = document.getElementById('dictation-feedback');
    const source = document.getElementById('dictation-source');
    const hide = document.getElementById('dictation-hide');

    if (hide) {
      hide.addEventListener('click', function () {
        state.dictationHidden = !state.dictationHidden;
        hide.textContent = state.dictationHidden ? '显示原文' : '隐藏原文';
        source.hidden = state.dictationHidden;
      });
    }

    if (form && feedback) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        const typed = (input.value || '').replace(/\s/g, '');
        if (!typed) {
          showFeedback(feedback, '先写下你记得的内容。', false);
          return;
        }
        const target = CN_VERSE.replace(/[，。！？、；：\s]/g, '');
        const typedClean = typed.replace(/[，。！？、；：\s]/g, '');

        let wrong = 0;
        let firstDiff = -1;
        const max = Math.max(target.length, typedClean.length);
        for (let i = 0; i < max; i += 1) {
          if (target.charAt(i) !== typedClean.charAt(i)) {
            wrong += 1;
            if (firstDiff === -1) firstDiff = i;
          }
        }

        clear(feedback);
        feedback.hidden = false;
        feedback.classList.add(wrong === 0 ? 'is-correct' : 'is-error');
        feedback.classList.toggle('error', wrong !== 0);
        feedback.dataset.state = wrong === 0 ? 'correct' : 'error';

        if (wrong === 0) {
          feedback.appendChild(make('strong', null, '全对。' + target.length + ' 个字都写对了。'));
        } else {
          feedback.appendChild(make('strong', null, '有 ' + wrong + ' 处不同，第一处约在第 ' + (firstDiff + 1) + ' 个字。'));
          const diff = make('p', 'dictation-diff');
          target.split('').forEach(function (char, i) {
            const span = make('span', typedClean.charAt(i) === char ? 'is-ok' : 'is-wrong', char);
            diff.appendChild(span);
          });
          feedback.appendChild(diff);
          feedback.appendChild(make('p', 'card-note', '对照原文再读一遍，注意错字所在的语境。'));
        }

        recordActivity('attempts', 1);
      });
    }
  }

  // ── 语文 · 作文练习 ───────────────────────────────────
  function renderChineseComposition(container) {
    container.innerHTML = headHtml('语文 / 作文练习', '把想法，<em>写成段落。</em>', '本地按篇幅与结构给示例反馈，保留你的原句，不上传。') +
      '<section class="card paper-workspace">' +
      '<div class="card-head"><div><p class="card-kicker">COMPOSITION / 01</p><h2>议论文片段</h2></div></div>' +
      '<p class="fixture-question">题目：以“慢一点，也很好”为题，写一段 200 字左右的议论文字。</p>' +
      '<form class="paper-form" id="composition-form">' +
      '<label class="field-label" for="composition-input">你的段落</label>' +
      '<textarea id="composition-input" rows="6" maxlength="800"></textarea>' +
      '<button class="paper-btn" type="submit">获取示例反馈</button>' +
      '</form>' +
      '<div class="paper-feedback" hidden id="composition-feedback" aria-live="polite"></div>' +
      '</section>';

    const form = document.getElementById('composition-form');
    const input = document.getElementById('composition-input');
    const feedback = document.getElementById('composition-feedback');

    if (form && feedback) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        const text = (input.value || '').trim();
        if (!text) {
          showFeedback(feedback, '先写下你的段落。', false);
          return;
        }
        const length = text.replace(/\s/g, '').length;
        const notes = [];
        notes.push(length < 150 ? '篇幅偏短（约 ' + length + ' 字），可以补一个具体例子。' : '篇幅合适（约 ' + length + ' 字）。');
        notes.push(/因为|所以|然而|因此|不仅|而且|譬如/.test(text) ? '已经使用了一些逻辑关联词，层次较清楚。' : '可以加入“然而”“因此”等关联词，让论证更连贯。');
        notes.push(/例如|比如|譬如|曾|有一/.test(text) ? '有具体例子支撑观点。' : '建议补一个具体事例，避免只有判断没有支撑。');

        clear(feedback);
        feedback.hidden = false;
        feedback.classList.remove('error');
        feedback.classList.add('is-correct');
        feedback.dataset.state = 'correct';
        feedback.appendChild(make('strong', null, '示例反馈'));
        const list = make('ul', 'diagnose-steps');
        notes.forEach(function (note) { list.appendChild(make('li', null, note)); });
        feedback.appendChild(list);
        recordActivity('writing', 1);
      });
    }
  }

  // ── 语文 · 素材 ───────────────────────────────────────
  function renderChineseMaterials(container) {
    const materials = [
      { title: '慢与快', text: '慢不是停滞，而是给思考留出回声的时间。' },
      { title: '微小的坚持', text: '每天多做一点点，时间会替你把差距拉开。' },
      { title: '错误的价值', text: '错误是一盏灯，它照亮的是下一次可以走的路。' },
      { title: '阅读与写作', text: '读得越细，写的时候越有可用的细节。' }
    ];
    container.innerHTML = headHtml('语文 / 素材整理', '把好的句子，<em>收进口袋。</em>', '虚构素材卡片，按主题快速回顾。') +
      '<div class="tool-grid">' + materials.map(function (item) {
        return '<article class="card tool" style="--subject:#af442a"><span class="tool-no">素材</span><h2>' + item.title + '</h2><p>' + item.text + '</p></article>';
      }).join('') + '</div>';
  }

  // ── 课件页 ────────────────────────────────────────────
  function renderCourseware() {
    const container = document.getElementById('courseware-content');
    if (!container) return;
    const filters = ['全部', '语文', '数学', '英语', '综合'];
    const active = progress.coursewareFilter || '全部';

    container.innerHTML = headHtml('我的课件 / Courseware', '你的课件，<em>收在一处。</em>', '按学科筛选虚构课件，点开查看简介与页数。') +
      '<section class="card">' +
      '<div class="card-head"><div><p class="card-kicker">COURSEWARE / ' + COURSEWARE.length + '</p><h2>课件列表</h2></div></div>' +
      '<div class="resource-filter" id="cw-filter">' + filters.map(function (filter) {
        return '<button type="button" class="' + (filter === active ? 'is-active active' : '') + '" data-cw-filter="' + filter + '">' + filter + '</button>';
      }).join('') + '</div>' +
      '<div class="courseware-grid" id="cw-list"></div>' +
      '<div class="resource-detail" id="cw-detail"></div>' +
      '</section>';

    const filterNode = document.getElementById('cw-filter');
    const list = document.getElementById('cw-list');
    const detail = document.getElementById('cw-detail');

    function renderList() {
      const current = progress.coursewareFilter || '全部';
      const items = COURSEWARE.filter(function (item) {
        return current === '全部' || item.subject === current;
      });
      clear(list);
      items.forEach(function (item) {
        const button = make('button', 'resource-item courseware-item' + (state.coursewareSelected === item.id ? ' is-active' : ''));
        button.type = 'button';
        button.appendChild(make('span', 'resource-icon', item.type === '课件' ? '▤' : (item.type === '模板' ? '▥' : '▦')));
        const info = make('div', 'resource-info');
        info.appendChild(make('h3', null, item.title));
        info.appendChild(make('p', null, item.subject + ' · ' + item.type + ' · ' + item.pages + ' 页 · ' + item.updated));
        button.appendChild(info);
        button.addEventListener('click', function () {
          state.coursewareSelected = item.id;
          renderList();
          renderDetail(item);
        });
        list.appendChild(button);
      });
    }

    function renderDetail(item) {
      if (!detail) return;
      clear(detail);
      if (!item) {
        detail.appendChild(make('p', 'card-note', '选择一份课件查看详情。'));
        return;
      }
      detail.appendChild(make('p', 'card-kicker', item.subject + ' / ' + item.type));
      detail.appendChild(make('h3', null, item.title));
      detail.appendChild(make('p', null, item.summary));
      detail.appendChild(make('p', 'card-note', '共 ' + item.pages + ' 页 · 最近更新 ' + item.updated + ' · 本地演示文件，不提供下载。'));
    }

    if (filterNode) {
      filterNode.addEventListener('click', function (event) {
        const button = event.target.closest('[data-cw-filter]');
        if (!button) return;
        progress.coursewareFilter = button.dataset.cwFilter;
        saveProgress();
        filterNode.querySelectorAll('[data-cw-filter]').forEach(function (node) {
          node.classList.toggle('is-active', node === button);
          node.classList.toggle('active', node === button);
        });
        renderList();
      });
    }

    renderList();
    renderDetail(COURSEWARE.filter(function (item) { return item.id === state.coursewareSelected; })[0]);
  }

  // ── 个人空间 · 资源筛选 ───────────────────────────────
  function renderLibrary() {
    const container = document.getElementById('library-content');
    if (!container) return;
    const subjects = ['全部', '语文', '数学', '英语', '综合'];
    const types = ['全部', '笔记', '模板', '表格', '错题', '卡片', '复盘', '图表'];

    container.innerHTML = headHtml('个人空间 / Library', '你的知识，<em>沉淀于此。</em>', '按学科、类型与关键词筛选虚构资源，点开查看详情。') +
      '<section class="card">' +
      '<div class="card-head"><div><p class="card-kicker">RESOURCES / ' + RESOURCES.length + '</p><h2>已保存资源</h2></div>' +
      '<span class="month" id="library-count">' + RESOURCES.length + ' 项</span></div>' +
      '<div class="library-controls">' +
      '<div class="resource-filter" id="lib-subject">' + subjects.map(function (subject) {
        return '<button type="button" data-lib-subject="' + subject + '">' + subject + '</button>';
      }).join('') + '</div>' +
      '<div class="resource-filter" id="lib-type">' + types.map(function (type) {
        return '<button type="button" data-lib-type="' + type + '">' + type + '</button>';
      }).join('') + '</div>' +
      '<input type="search" id="lib-search" class="resource-search" placeholder="搜索标题或标签…" maxlength="40">' +
      '</div>' +
      '<div class="resource-list" id="resource-list"></div>' +
      '<div class="resource-detail" id="lib-detail"></div>' +
      '</section>' +
      '<section class="card"><div class="card-head"><div><p class="card-kicker">MEMORY / 记忆</p><h2>知识图谱</h2></div></div>' +
      '<p class="card-note">你学过的知识点会自动连接，形成个人知识网络。</p>' +
      '<div class="memory-preview"><div class="memory-node" style="--x:30%; --y:20%">函数</div><div class="memory-node" style="--x:60%; --y:30%">导数</div><div class="memory-node" style="--x:45%; --y:60%">积分</div><div class="memory-link" style="--x1:30%; --y1:20%; --x2:60%; --y2:30%;"></div><div class="memory-link" style="--x1:60%; --y1:30%; --x2:45%; --y2:60%;"></div></div>' +
      '</section>';

    const subjectNode = document.getElementById('lib-subject');
    const typeNode = document.getElementById('lib-type');
    const search = document.getElementById('lib-search');
    const list = document.getElementById('resource-list');
    const detail = document.getElementById('lib-detail');
    const count = document.getElementById('library-count');

    if (search) search.value = progress.library.query || '';

    function syncChips() {
      subjectNode.querySelectorAll('[data-lib-subject]').forEach(function (node) {
        const on = node.dataset.libSubject === progress.library.subject;
        node.classList.toggle('is-active', on);
        node.classList.toggle('active', on);
      });
      typeNode.querySelectorAll('[data-lib-type]').forEach(function (node) {
        const on = node.dataset.libType === progress.library.type;
        node.classList.toggle('is-active', on);
        node.classList.toggle('active', on);
      });
    }

    function matches(item) {
      const q = (progress.library.query || '').toLowerCase();
      const subjectOk = progress.library.subject === '全部' || item.subject === progress.library.subject;
      const typeOk = progress.library.type === '全部' || item.type === progress.library.type;
      const queryOk = !q || item.title.toLowerCase().indexOf(q) !== -1 || item.tags.join(' ').toLowerCase().indexOf(q) !== -1;
      return subjectOk && typeOk && queryOk;
    }

    function renderList() {
      const items = RESOURCES.filter(matches);
      clear(list);
      if (count) count.textContent = items.length + ' 项';
      if (!items.length) {
        list.appendChild(make('p', 'card-note', '没有匹配的资源，换个筛选条件试试。'));
        return;
      }
      items.forEach(function (item) {
        const button = make('button', 'resource-item' + (state.librarySelected === item.id ? ' is-active' : ''));
        button.type = 'button';
        const icon = item.type === '笔记' ? '📝' : item.type === '模板' ? '📋' : item.type === '图表' ? '📊' : item.type === '错题' ? '✎' : '📖';
        button.appendChild(make('span', 'resource-icon', icon));
        const info = make('div', 'resource-info');
        info.appendChild(make('h3', null, item.title));
        info.appendChild(make('p', null, item.subject + ' · ' + item.type + ' · ' + item.date));
        button.appendChild(info);
        button.addEventListener('click', function () {
          state.librarySelected = item.id;
          renderList();
          renderDetail(item);
        });
        list.appendChild(button);
      });
    }

    function renderDetail(item) {
      if (!detail) return;
      clear(detail);
      if (!item) {
        detail.appendChild(make('p', 'card-note', '选择一项资源查看详情。'));
        return;
      }
      detail.appendChild(make('p', 'card-kicker', item.subject + ' / ' + item.type));
      detail.appendChild(make('h3', null, item.title));
      detail.appendChild(make('p', null, item.summary));
      detail.appendChild(make('p', 'card-note', '标签：' + item.tags.join(' · ')));
    }

    subjectNode.addEventListener('click', function (event) {
      const button = event.target.closest('[data-lib-subject]');
      if (!button) return;
      progress.library.subject = button.dataset.libSubject;
      saveProgress();
      syncChips();
      renderList();
    });

    typeNode.addEventListener('click', function (event) {
      const button = event.target.closest('[data-lib-type]');
      if (!button) return;
      progress.library.type = button.dataset.libType;
      saveProgress();
      syncChips();
      renderList();
    });

    if (search) {
      search.addEventListener('input', function () {
        progress.library.query = search.value.trim();
        saveProgress();
        renderList();
      });
    }

    syncChips();
    renderList();
    renderDetail(RESOURCES.filter(function (item) { return item.id === state.librarySelected; })[0]);
  }

  // ── 学习档案 ──────────────────────────────────────────
  function renderProfile() {
    const container = document.getElementById('profile-content');
    if (!container) return;

    let streak = 0;
    const cursor = new Date();
    for (let i = 0; i < 365; i += 1) {
      const entry = progress.days[dateKey(cursor)];
      if (!hasActivity(entry)) break;
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }

    const subjects = [
      { name: '数学', count: 89, color: '#2f5fd0' },
      { name: '英语', count: 76, color: '#137869' },
      { name: '语文', count: 54, color: '#af442a' },
      { name: '综合', count: 24, color: '#8a6a2f' }
    ];
    const max = Math.max.apply(null, subjects.map(function (item) { return item.count; }));

    const historyDays = Object.keys(progress.days)
      .filter(function (key) { return hasActivity(progress.days[key]); })
      .sort()
      .reverse()
      .slice(0, 6);
    const historySubjects = ['数学', '英语', '语文', '综合'];

    container.innerHTML = headHtml('学习档案 / Profile', '学习轨迹，<em>见证成长。</em>', '统计来自本机保存的演示进度，刷新后仍会保留。') +
      '<div class="two-col">' +
      '<section class="card"><div class="card-head"><div><p class="card-kicker">OVERVIEW / 总览</p><h2>本学期统计</h2></div></div>' +
      '<dl class="stats"><div><dt>总作答</dt><dd>' + progress.totals.attempts + '</dd><span>题</span></div>' +
      '<div><dt>总单词</dt><dd>' + progress.totals.words + '</dd><span>个</span></div>' +
      '<div><dt>总写作</dt><dd>' + progress.totals.writing + '</dd><span>版</span></div></dl></section>' +
      '<section class="card"><div class="card-head"><div><p class="card-kicker">STREAK / 坚持</p><h2>学习连续</h2></div></div>' +
      '<div class="streak-display"><span class="streak-number">' + streak + '</span><span class="streak-label">天</span></div>' +
      '<p class="card-note">连续 ' + streak + ' 天有学习记录。数据仅保存在本机浏览器。</p></section>' +
      '</div>' +
      '<section class="card"><div class="card-head"><div><p class="card-kicker">SUBJECTS / 学科</p><h2>各科练习分布</h2></div></div>' +
      '<div class="subject-bars">' + subjects.map(function (item) {
        return '<div class="subject-bar-item"><span class="sb-label">' + item.name + '</span><div class="sb-track"><div class="sb-fill" style="width:' + (item.count / max) * 100 + '%;background:' + item.color + '"></div></div><span class="sb-count">' + item.count + '</span></div>';
      }).join('') + '</div></section>' +
      '<section class="card"><div class="card-head"><div><p class="card-kicker">HISTORY / 历史</p><h2>最近练习</h2></div></div>' +
      '<div class="history-list">' + historyDays.map(function (key, index) {
        const entry = progress.days[key];
        const label = key === todayKey() ? '今天' : key.slice(5);
        const subject = historySubjects[index % historySubjects.length];
        return '<div class="history-item"><span class="history-date">' + label + '</span><span class="history-subject">' + subject + '</span><span class="history-activity">作答 ' + (entry.attempts || 0) + ' 题 · 单词 ' + (entry.words || 0) + ' 个 · 写作 ' + (entry.writing || 0) + ' 版</span><span class="history-status">已记录</span></div>';
      }).join('') + '</div></section>';
  }

  // ── 账户与套餐 ────────────────────────────────────────
  function renderAccount() {
    const container = document.getElementById('account-content');
    if (!container) return;

    container.innerHTML = headHtml('账户与套餐 / Account', '先选合适的，<em>再开始。</em>', '虚构套餐演示，仅切换本机选中状态，不产生支付或网络请求。') +
      '<div class="plan-grid">' + PLANS.map(function (plan) {
        return '<button type="button" class="card plan' + (state.plans === plan.id ? ' is-active' : '') + '" data-plan="' + plan.id + '">' +
          '<span class="plan-name">' + plan.name + '</span>' +
          '<span class="plan-price">' + plan.price + '<small>/' + plan.period + '</small></span>' +
          '<ul class="plan-features">' + plan.features.map(function (feature) { return '<li>' + feature + '</li>'; }).join('') + '</ul>' +
          '<span class="plan-cta">' + (state.plans === plan.id ? '当前演示套餐' : '选择此套餐') + '</span>' +
          '</button>';
      }).join('') + '</div>' +
      '<section class="card"><p class="card-note">这是纯前端演示：不会创建账号、不会联网、不会收集任何凭据。选择的套餐只记录在当前浏览器。</p></section>';

    container.querySelectorAll('[data-plan]').forEach(function (button) {
      button.addEventListener('click', function () {
        state.plans = button.dataset.plan;
        progress.plan = state.plans;
        saveProgress();
        renderAccount();
      });
    });
  }

  // ── AI 学习教练 ───────────────────────────────────────
  function coachReply(text) {
    const value = text.toLowerCase();
    if (/累|焦虑|压力|困|烦/.test(value)) return COACH_REPLIES.tired;
    if (/数学|函数|导数|几何|概率|数列/.test(value)) return COACH_REPLIES.math;
    if (/英语|单词|词汇|写作|作文|续写/.test(value)) return COACH_REPLIES.english;
    if (/语文|默写|文言|阅读/.test(value)) return COACH_REPLIES.chinese;
    return COACH_REPLIES.default;
  }

  function renderCoach() {
    const history = document.getElementById('coach-history');
    if (!history) return;

    if (!state.coachHistory.length) {
      state.coachHistory.push({
        role: 'assistant',
        content: '你好，我是本地的学习教练。可以问我数学、英语、语文的练习建议，也可以说说今天卡在哪里。这里不会联网。'
      });
    }

    clear(history);
    state.coachHistory.forEach(function (message) {
      const row = make('div', 'coach-message coach-' + message.role);
      row.appendChild(make('div', 'coach-avatar', message.role === 'user' ? '你' : 'AI'));
      const bubble = make('div', 'coach-bubble');
      bubble.textContent = message.content;
      row.appendChild(bubble);
      history.appendChild(row);
    });
    history.scrollTop = history.scrollHeight;
  }

  function initCoachForm() {
    const form = document.getElementById('coach-form');
    const input = document.getElementById('coach-input');
    if (!form || !input) return;

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      const content = input.value.trim();
      if (!content) return;

      state.coachHistory.push({ role: 'user', content: content });
      input.value = '';
      renderCoach();

      window.setTimeout(function () {
        state.coachHistory.push({ role: 'assistant', content: coachReply(content) });
        renderCoach();
      }, reducedMotion ? 0 : 420);
    });
  }

  // ── 初始化 ────────────────────────────────────────────
  function init() {
    updateToday();
    renderCalendar();
    renderCoach();

    const initial = normalizeHash();
    if (initial !== 'today') {
      setRoute(initial);
    } else {
      state.route = 'today';
      renderView('today', 'today');
    }

    updateNav();
    initCoachForm();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
