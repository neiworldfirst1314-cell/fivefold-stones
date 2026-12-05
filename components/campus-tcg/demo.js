// Campus TCG · 鎏金卡牌组件演示
// 本地静态演示：多页路由、抽卡、阵容、匹配模拟、聊天模拟、可游玩练习模式。
// 所有数据只写入本机 localStorage，不连接任何后端。

(function () {
  'use strict';

  const STORAGE_KEY = 'campus-tcg:local-demo:v1';
  const MAX_MATCH_HISTORY = 30;
  const MAX_PRACTICE_HISTORY = 12;

  const SUBJECTS = [
    { id: 'chi', name: '语', fullName: '语文', color: '#e8698c' },
    { id: 'mat', name: '数', fullName: '数学', color: '#5b8cff' },
    { id: 'eng', name: '英', fullName: '英语', color: '#a07bf0' },
    { id: 'phy', name: '物', fullName: '物理', color: '#41c7e8' },
    { id: 'chem', name: '化', fullName: '化学', color: '#3fbf8f' },
    { id: 'bio', name: '生', fullName: '生物', color: '#86cf4a' },
    { id: 'tech', name: '技', fullName: '技术', color: '#39c9c9' },
    { id: 'pe', name: '体', fullName: '体育', color: '#ef9a3e' }
  ];
  const OMNI = { id: 'omni', name: '万', fullName: '万能', color: '#e8c04a' };
  const DICE_SUBJECTS = SUBJECTS.concat(OMNI);
  const SUBJECT_BY_ID = new Map(DICE_SUBJECTS.map((subject) => [subject.id, subject]));

  const CHARACTERS = [
    { id: 1, name: '函数之灵', subject: 'mat', hp: 100, energy: 3, desc: '解析几何的化身' },
    { id: 2, name: '诗歌行者', subject: 'chi', hp: 90, energy: 3, desc: '字句间穿行的游侠' },
    { id: 3, name: '语法守护', subject: 'eng', hp: 95, energy: 3, desc: '时态与从句的掌控者' },
    { id: 4, name: '力学巨匠', subject: 'phy', hp: 110, energy: 3, desc: '牛顿定律的执行者' },
    { id: 5, name: '元素贤者', subject: 'chem', hp: 85, energy: 4, desc: '周期表的编织者' },
    { id: 6, name: '细胞卫士', subject: 'bio', hp: 100, energy: 3, desc: '生命循环的守望者' },
    { id: 7, name: '编码骑士', subject: 'tech', hp: 95, energy: 3, desc: '算法森林的探索者' },
    { id: 8, name: '体能战士', subject: 'pe', hp: 120, energy: 2, desc: '力与速的完美结合' }
  ];
  const CHARACTER_BY_ID = new Map(CHARACTERS.map((character) => [character.id, character]));

  const PAGE_IDS = ['landing', 'lobby', 'gacha', 'lineup', 'match', 'chat', 'profile', 'practice'];
  const LANDING_SECTIONS = ['rules', 'demo-components', 'dice', 'card', 'hit', 'about'];
  const RESULT_LABELS = { win: '胜利', loss: '失败', draw: '平局' };
  const FAKE_USERS = ['清风', '明月', '流星', '云影', '晨曦', '星河'];
  const DEMO_ROOMS = [
    { id: 'room-1', host: '清风', modeValue: 'standard', modeLabel: '3v3', status: '等待中' },
    { id: 'room-2', host: '明月', modeValue: 'single', modeLabel: '1v1', status: '等待中' },
    { id: 'room-3', host: '星河', modeValue: 'standard', modeLabel: '3v3', status: '等待中' }
  ];

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── 小型 DOM 工具（动态文本一律走 textContent）────────────
  function byId(id) {
    return document.getElementById(id);
  }

  function makeEl(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function wipe(node) {
    if (!node) return;
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function setText(id, text) {
    const node = byId(id);
    if (node) node.textContent = String(text);
  }

  function setHidden(node, hidden) {
    if (!node) return;
    node.hidden = Boolean(hidden);
    node.style.display = hidden ? 'none' : '';
  }

  function clearNodeTimers(timers) {
    timers.forEach((timer) => window.clearTimeout(timer));
    timers.length = 0;
  }

  function pad2(value) {
    return String(value).padStart(2, '0');
  }

  function formatNow() {
    const now = new Date();
    return `${pad2(now.getMonth() + 1)}-${pad2(now.getDate())} ${pad2(now.getHours())}:${pad2(now.getMinutes())}`;
  }

  function formatClock(date) {
    const value = date || new Date();
    return `${pad2(value.getHours())}:${pad2(value.getMinutes())}`;
  }

  function subjectName(id) {
    return SUBJECT_BY_ID.get(id)?.fullName || '未知';
  }

  function resultLabel(result) {
    return RESULT_LABELS[result] || '平局';
  }

  function formatDelta(value) {
    return value > 0 ? `+${value}` : String(value);
  }

  // ── 本地存档 ──────────────────────────────────────────
  function createDefaultState() {
    return {
      username: '学者',
      coins: 1250,
      pityCounter: 0,
      ownedCharacters: [1, 2, 3],
      lineup: [1, 2, 3],
      stats: { wins: 12, losses: 8, draws: 2 },
      matchHistory: [
        { time: '12-03 18:45', opponent: '清风', result: 'win', coins: 50 },
        { time: '12-03 17:20', opponent: '明月', result: 'loss', coins: -20 },
        { time: '12-02 20:10', opponent: '流星', result: 'win', coins: 50 }
      ],
      practiceStats: { wins: 0, losses: 0 },
      practiceHistory: []
    };
  }

  function clampInt(value, fallback, min, max) {
    const parsed = typeof value === 'number' ? Math.floor(value) : parseInt(value, 10);
    if (!Number.isFinite(parsed)) return fallback;
    return Math.min(max, Math.max(min, parsed));
  }

  function sanitizeHistoryItem(item) {
    if (!item || typeof item !== 'object') return null;
    const result = Object.prototype.hasOwnProperty.call(RESULT_LABELS, item.result) ? item.result : 'draw';
    return {
      time: typeof item.time === 'string' ? item.time.slice(0, 16) : '',
      opponent: typeof item.opponent === 'string' && item.opponent.trim()
        ? item.opponent.trim().slice(0, 20)
        : '模拟对手',
      result,
      coins: clampInt(item.coins, 0, -9999, 9999)
    };
  }

  function sanitizePracticeItem(item) {
    if (!item || typeof item !== 'object') return null;
    const result = item.result === 'win' || item.result === 'loss' ? item.result : 'loss';
    return {
      result,
      time: typeof item.time === 'string' ? item.time.slice(0, 16) : ''
    };
  }

  function sanitizeLoadedState(raw) {
    const fallback = createDefaultState();
    if (!raw || typeof raw !== 'object') return fallback;

    const owned = Array.isArray(raw.ownedCharacters)
      ? Array.from(new Set(raw.ownedCharacters.filter((id) => CHARACTER_BY_ID.has(id))))
      : fallback.ownedCharacters.slice();

    let lineup = Array.isArray(raw.lineup)
      ? raw.lineup.filter((id) => CHARACTER_BY_ID.has(id)).slice(0, 3)
      : fallback.lineup.slice();
    lineup = lineup.filter((id) => owned.includes(id));

    const stats = raw.stats && typeof raw.stats === 'object' ? raw.stats : fallback.stats;
    const practiceStats = raw.practiceStats && typeof raw.practiceStats === 'object'
      ? raw.practiceStats
      : fallback.practiceStats;

    const matchHistory = Array.isArray(raw.matchHistory)
      ? raw.matchHistory.map(sanitizeHistoryItem).filter(Boolean).slice(0, MAX_MATCH_HISTORY)
      : fallback.matchHistory.map(sanitizeHistoryItem).filter(Boolean);

    const practiceHistory = Array.isArray(raw.practiceHistory)
      ? raw.practiceHistory.map(sanitizePracticeItem).filter(Boolean).slice(0, MAX_PRACTICE_HISTORY)
      : [];

    return {
      username: typeof raw.username === 'string' && raw.username.trim()
        ? raw.username.trim().slice(0, 16)
        : fallback.username,
      coins: clampInt(raw.coins, fallback.coins, 0, 9999999),
      pityCounter: clampInt(raw.pityCounter, fallback.pityCounter, 0, 10),
      ownedCharacters: owned,
      lineup,
      stats: {
        wins: clampInt(stats.wins, fallback.stats.wins, 0, 999999),
        losses: clampInt(stats.losses, fallback.stats.losses, 0, 999999),
        draws: clampInt(stats.draws, fallback.stats.draws, 0, 999999)
      },
      matchHistory,
      practiceStats: {
        wins: clampInt(practiceStats.wins, 0, 0, 999999),
        losses: clampInt(practiceStats.losses, 0, 0, 999999)
      },
      practiceHistory
    };
  }

  function loadState() {
    let raw = '';
    try {
      raw = window.localStorage.getItem(STORAGE_KEY) || '';
    } catch (error) {
      return createDefaultState();
    }
    if (!raw) return createDefaultState();
    try {
      return sanitizeLoadedState(JSON.parse(raw));
    } catch (error) {
      return createDefaultState();
    }
  }

  function saveState() {
    const payload = {
      username: state.username,
      coins: state.coins,
      pityCounter: state.pityCounter,
      ownedCharacters: state.ownedCharacters,
      lineup: state.lineup,
      stats: state.stats,
      matchHistory: state.matchHistory,
      practiceStats: state.practiceStats,
      practiceHistory: state.practiceHistory
    };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (error) {
      // 隐身模式或本地文件限制下，演示仍可继续，只是不持久化。
    }
  }

  const state = loadState();
  state.currentPage = 'landing';
  state.currentRoom = null;
  state.practice = null;

  let hitTimer = 0;
  let practiceDieSeq = 0;
  let matchRunToken = 0;
  let practiceRunToken = 0;
  const matchTimers = [];
  const practiceTimers = [];
  let revealCleanup = null;
  let revealReturnFocus = null;

  // ── 通用 UI ──────────────────────────────────────────
  function updateCoinDisplay() {
    ['coin-display', 'gacha-coins', 'profile-coins', 'stat-coins'].forEach((id) => {
      const node = byId(id);
      if (node) node.textContent = String(state.coins);
    });
  }

  function setMatchStatus(text) {
    setText('match-status', text);
  }

  function setLineupStatus(text) {
    setText('lineup-status', text);
  }

  function createCharacterCard(character, options) {
    const config = options || {};
    const card = makeEl('div', `character-card subject-${character.subject}`);
    card.appendChild(makeEl('span', 'character-name', character.name));
    card.appendChild(makeEl('span', `character-subject subject-${character.subject}`, subjectName(character.subject)));
    if (config.showStats !== false) {
      card.appendChild(makeEl('span', 'character-stats', `体力 ${character.hp} · 能量 ${character.energy}`));
    }
    if (config.showDesc !== false) {
      card.appendChild(makeEl('span', 'character-desc', character.desc));
    }
    return card;
  }

  // ── 路由 ──────────────────────────────────────────────
  function initRouter() {
    document.addEventListener('click', handleAnchorClick);
    window.addEventListener('hashchange', routeFromHash);
    routeFromHash();
  }

  function handleAnchorClick(event) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    const target = event.target;
    if (!(target instanceof Element)) return;
    const link = target.closest('a[href]');
    if (!link) return;
    const href = link.getAttribute('href');
    if (!href || href.charAt(0) !== '#' || href === '#') return;

    event.preventDefault();
    const nextHash = href.slice(1);
    if (window.location.hash.slice(1) === nextHash) {
      routeFromHash();
    } else {
      window.location.hash = nextHash;
    }
  }

  function routeFromHash() {
    let raw = window.location.hash.slice(1);
    try {
      raw = decodeURIComponent(raw);
    } catch (error) {
      // 保留原始 hash，下面按未知路由恢复。
    }
    const hash = raw.trim();

    let page = 'landing';
    let anchor = null;
    let unknown = false;

    if (!hash || hash === 'landing') {
      page = 'landing';
    } else if (hash === 'tutorial') {
      page = 'practice';
    } else if (PAGE_IDS.includes(hash)) {
      page = hash;
    } else if (hash === 'demo') {
      // 历史链接 #demo 对应现在的演示台区块。
      page = 'landing';
      anchor = 'demo-components';
    } else if (LANDING_SECTIONS.includes(hash)) {
      page = 'landing';
      anchor = hash;
    } else {
      page = 'landing';
      unknown = true;
    }

    if (unknown) {
      try {
        window.history.replaceState(null, '', '#landing');
      } catch (error) {
        // 本地文件环境可能拒绝 replaceState；视觉上仍恢复 landing。
      }
    }

    setHidden(byId('tutorial-steps'), hash !== 'tutorial');
    showPage(page, anchor);
  }

  function showPage(pageId, anchorId) {
    const pages = document.querySelectorAll('.page[data-page]');
    pages.forEach((page) => {
      const active = page.dataset.page === pageId;
      page.hidden = !active;
      page.style.display = active ? '' : 'none';
      if (active) {
        page.removeAttribute('aria-hidden');
      } else {
        page.setAttribute('aria-hidden', 'true');
      }
    });

    const isLanding = pageId === 'landing';
    document.querySelectorAll('.landing-strip').forEach((section) => {
      setHidden(section, !isLanding);
    });
    ['demo-components', 'about'].forEach((id) => {
      setHidden(byId(id), !isLanding);
    });

    const navTarget = pageId === 'practice' ? 'lobby' : pageId;
    document.querySelectorAll('#main-nav a[data-page]').forEach((link) => {
      const active = link.dataset.page === navTarget;
      link.classList.toggle('active', active);
      if (active) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    const reveal = byId('gacha-reveal');
    if (pageId !== 'gacha' && reveal && !reveal.hidden) closeGachaReveal();

    state.currentPage = pageId;
    onPageEnter(pageId);

    window.requestAnimationFrame(() => {
      if (anchorId) {
        const node = byId(anchorId);
        if (node) {
          node.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
          return;
        }
      }
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    });
  }

  function onPageEnter(pageId) {
    switch (pageId) {
      case 'lobby':
        renderLobby();
        playBootSequence();
        break;
      case 'gacha':
        renderGacha();
        break;
      case 'lineup':
        renderLineup();
        break;
      case 'match':
        renderMatch();
        break;
      case 'chat':
        renderChat();
        break;
      case 'profile':
        renderProfile();
        break;
      case 'practice':
        enterPractice();
        break;
      default:
        break;
    }
  }

  // ── Landing 原有互动 ──────────────────────────────────
  function initLanding() {
    const replayBtn = document.querySelector('[data-replay-words]');
    if (replayBtn) {
      replayBtn.addEventListener('click', () => {
        if (window.location.hash !== '#landing') window.location.hash = 'landing';
        replayWords();
        window.scrollTo({ top: 0, behavior: 'auto' });
      });
    }
  }

  function replayWords() {
    document.querySelectorAll('.landing-title .word').forEach((word) => {
      word.style.animation = 'none';
      void word.offsetWidth;
      word.style.animation = '';
    });
  }

  function initDiceDemo() {
    const rollBtn = document.querySelector('[data-roll]');
    if (rollBtn) {
      rollBtn.addEventListener('click', () => rollDice('dice-row', 'dice-note'));
    }
  }

  function rollDice(containerId, noteId) {
    const diceRow = byId(containerId);
    if (!diceRow) return [];
    const diceNote = noteId ? byId(noteId) : null;
    wipe(diceRow);

    const results = [];
    for (let index = 0; index < 8; index += 1) {
      const subject = SUBJECTS[Math.floor(Math.random() * SUBJECTS.length)];
      const die = makeEl('button', 'die', subject.name);
      die.type = 'button';
      die.dataset.subject = subject.id;
      die.style.setProperty('--subject-color', subject.color);
      die.setAttribute('aria-label', `${subject.fullName}学科骰`);
      die.setAttribute('aria-pressed', 'false');

      if (!reducedMotion) {
        die.classList.add('fx-roll');
        window.setTimeout(() => die.classList.remove('fx-roll'), 600);
      }

      die.addEventListener('click', () => {
        const selected = die.classList.toggle('is-selected');
        die.setAttribute('aria-pressed', selected ? 'true' : 'false');
      });

      diceRow.appendChild(die);
      results.push(subject.name);
    }

    if (diceNote) {
      diceNote.textContent = `掷出：${results.join(' ')}。点选骰子可标记为待支付。`;
    }
    return results;
  }

  function initCardDemo() {
    const flipBtn = document.querySelector('[data-flip]');
    const revealCard = byId('reveal-card');
    if (!revealCard) return;

    function toggleCard() {
      const revealed = revealCard.classList.toggle('is-revealed');
      revealCard.setAttribute('aria-pressed', revealed ? 'true' : 'false');
      revealCard.setAttribute('aria-label', revealed ? '重置卡牌' : '翻开卡牌');
      if (flipBtn) flipBtn.textContent = revealed ? '重置' : '翻开';
    }

    revealCard.addEventListener('click', toggleCard);
    if (flipBtn) {
      flipBtn.addEventListener('click', (event) => {
        event.stopPropagation();
        toggleCard();
      });
    }
  }

  function initHitDemo() {
    const hitBtn = document.querySelector('[data-hit]');
    if (hitBtn) hitBtn.addEventListener('click', triggerHitFeedback);
  }

  function triggerHitFeedback() {
    const stage = byId('hit-stage');
    if (!stage) return;
    const target = stage.querySelector('.hit-target');
    const damage = Math.floor(Math.random() * 300) + 150;

    stage.querySelectorAll('.float-text, .spark').forEach((node) => node.remove());
    stage.classList.remove('is-hit');
    void stage.offsetWidth;
    stage.classList.add('is-hit');

    if (target) {
      const targetText = target.querySelector('span');
      if (targetText) targetText.textContent = `−${damage}`;
    }

    const floatText = makeEl('span', 'float-text', `−${damage}`);
    stage.appendChild(floatText);

    if (!reducedMotion) {
      for (let index = 0; index < 10; index += 1) {
        const spark = makeEl('i', 'spark');
        const angle = (Math.PI * 2 * index) / 10 + Math.random() * 0.4;
        const distance = 40 + Math.random() * 50;
        spark.style.setProperty('--dx', `${Math.cos(angle) * distance}px`);
        spark.style.setProperty('--dy', `${Math.sin(angle) * distance}px`);
        spark.style.left = '50%';
        spark.style.top = '50%';
        stage.appendChild(spark);
      }
    }

    window.clearTimeout(hitTimer);
    hitTimer = window.setTimeout(() => {
      stage.classList.remove('is-hit');
      stage.querySelectorAll('.float-text, .spark').forEach((node) => node.remove());
    }, 1800);
  }

  // ── Lobby ────────────────────────────────────────────
  function renderLobby() {
    setText('username-display', state.username);

    const squadDisplay = byId('squad-display');
    const showSquad = byId('show-squad');
    const showNote = byId('show-note');
    const lineupNames = state.lineup
      .map((id) => CHARACTER_BY_ID.get(id)?.name)
      .filter(Boolean);

    if (squadDisplay) {
      wipe(squadDisplay);
      if (lineupNames.length === 0) {
        squadDisplay.appendChild(makeEl('span', 'muted', '尚未设置，去「出战阵容」挑选 3 名角色'));
      } else {
        lineupNames.forEach((name) => squadDisplay.appendChild(makeEl('span', 'squad-chip', name)));
      }
    }

    if (showSquad) {
      wipe(showSquad);
      if (lineupNames.length === 0) {
        for (let index = 0; index < 3; index += 1) {
          showSquad.appendChild(makeEl('span', 'show-unit empty', '空'));
        }
      } else {
        lineupNames.forEach((name) => showSquad.appendChild(makeEl('span', 'show-unit', name)));
      }
    }

    if (showNote) {
      showNote.textContent = `金币 ${state.coins} · 三英连携，找准爆发时机一举制胜。本地模拟数据。`;
    }
  }

  function playBootSequence() {
    const boot = byId('boot');
    if (!boot || boot.dataset.played === 'true') return;

    const welcome = boot.querySelector('.boot-log span:last-child');
    if (welcome) welcome.textContent = `欢迎回来，${state.username}`;

    boot.setAttribute('aria-hidden', 'false');
    boot.style.display = 'grid';

    if (!reducedMotion) {
      window.setTimeout(() => {
        boot.style.opacity = '0';
        window.setTimeout(() => {
          boot.style.display = 'none';
          boot.setAttribute('aria-hidden', 'true');
        }, 400);
      }, 3200);
    } else {
      boot.style.display = 'none';
      boot.setAttribute('aria-hidden', 'true');
    }

    boot.dataset.played = 'true';
  }

  // ── Gacha ────────────────────────────────────────────
  function renderGacha() {
    const wallet = byId('gacha-coins');
    if (!wallet) return;

    updateCoinDisplay();
    setText('gacha-pity', state.pityCounter);

    const pityBar = byId('gacha-pity-bar');
    if (pityBar) {
      const fill = pityBar.querySelector('span');
      const percent = Math.min(100, (state.pityCounter / 10) * 100);
      if (fill) fill.style.width = `${percent}%`;
      pityBar.setAttribute('aria-valuenow', String(state.pityCounter));
    }

    const pool = byId('gacha-pool');
    if (pool) {
      wipe(pool);
      CHARACTERS.forEach((character) => pool.appendChild(createCharacterCard(character)));
    }

    const owned = byId('gacha-owned');
    if (owned) {
      wipe(owned);
      if (state.ownedCharacters.length === 0) {
        owned.appendChild(makeEl('li', 'muted', '还没有角色。'));
      } else {
        state.ownedCharacters.forEach((id) => {
          const character = CHARACTER_BY_ID.get(id);
          if (character) owned.appendChild(makeEl('li', '', character.name));
        });
      }
    }

    updateGachaButtons();
  }

  function updateGachaButtons() {
    const single = document.querySelector('#gacha-form [data-action="single"]');
    const ten = document.querySelector('#gacha-form [data-action="ten"]');
    if (single) single.disabled = state.coins < 100;
    if (ten) ten.disabled = state.coins < 900;
  }

  function initGachaActions() {
    const form = byId('gacha-form');
    if (!form) return;

    form.addEventListener('submit', (event) => {
      event.preventDefault();
    });

    form.addEventListener('click', (event) => {
      const button = event.target.closest('[data-action]');
      if (!button) return;
      const action = button.dataset.action;
      if (action === 'single') performPull(1, 100);
      if (action === 'ten') performPull(10, 900);
    });
  }

  function performPull(count, cost) {
    const status = byId('gacha-status');
    const reveal = byId('gacha-reveal');
    if (reveal && !reveal.hidden) return;

    if (state.coins < cost) {
      if (status) status.textContent = `金币不足，需要 ${cost} 金币（本地模拟）。`;
      return;
    }

    state.coins -= cost;
    const results = [];

    for (let index = 0; index < count; index += 1) {
      state.pityCounter += 1;

      let isCharacter = false;
      if (state.pityCounter >= 10) {
        isCharacter = true;
      } else if (state.pityCounter >= 8) {
        isCharacter = Math.random() < 0.5;
      } else {
        isCharacter = Math.random() < 0.2;
      }

      if (!isCharacter) continue;

      const character = CHARACTERS[Math.floor(Math.random() * CHARACTERS.length)];
      const duplicate = state.ownedCharacters.includes(character.id);

      if (duplicate) {
        state.coins += 100;
        results.push({ character, duplicate: true });
      } else {
        state.ownedCharacters.push(character.id);
        results.push({ character, duplicate: false });
      }

      state.pityCounter = 0;
    }

    saveState();
    updateCoinDisplay();
    renderGacha();

    if (results.length > 0) {
      if (status) status.textContent = `本次获得 ${results.length} 名角色（本地模拟）。`;
      showGachaReveal(results);
    } else if (status) {
      status.textContent = '本次未出角色，保底计数已累加（本地模拟）。';
    }
  }

  function showGachaReveal(results) {
    const overlay = byId('gacha-reveal');
    if (!overlay) return;

    closeGachaReveal();
    revealReturnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;

    overlay.hidden = false;
    overlay.style.display = '';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', '抽卡结果');
    wipe(overlay);

    results.forEach((result, index) => {
      const character = result.character;
      const card = makeEl('div', 'gacha-card');
      card.style.setProperty('--i', String(index));

      const wrapper = makeEl('div', 'reveal-card-wrapper');
      const inner = makeEl('div', 'reveal-card-inner');

      const back = makeEl('div', 'reveal-back');
      back.setAttribute('aria-hidden', 'true');
      back.appendChild(makeEl('i', '', '?'));

      const body = makeEl('div', `reveal-body subject-${character.subject}`);
      // 抽卡揭示复用 landing 的 .reveal-body 外观；它的基础样式带 opacity:0。
      body.style.opacity = '1';
      body.appendChild(makeEl('span', 'reveal-burst'));
      body.appendChild(makeEl('span', 'reveal-tag', result.duplicate ? '重复' : 'NEW'));
      body.appendChild(makeEl('span', 'reveal-name', character.name));
      body.appendChild(makeEl(
        'span',
        'reveal-subject',
        `${subjectName(character.subject)}${result.duplicate ? ' · +100 金币' : ''}`
      ));

      inner.appendChild(back);
      inner.appendChild(body);
      wrapper.appendChild(inner);
      card.appendChild(wrapper);
      overlay.appendChild(card);

      if (reducedMotion) {
        inner.classList.add('is-flipped');
      } else {
        window.setTimeout(() => inner.classList.add('is-flipped'), 300 + index * index * 25);
      }
    });

    const actions = makeEl('div', 'gacha-reveal-actions');
    const closeButton = makeEl('button', 'primary', '确认');
    closeButton.type = 'button';
    closeButton.addEventListener('click', closeGachaReveal);
    actions.appendChild(closeButton);
    overlay.appendChild(actions);

    function onOverlayClick(event) {
      if (event.target === overlay) closeGachaReveal();
    }

    function onKeydown(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeGachaReveal();
      }
    }

    overlay.addEventListener('click', onOverlayClick);
    document.addEventListener('keydown', onKeydown);
    revealCleanup = () => {
      overlay.removeEventListener('click', onOverlayClick);
      document.removeEventListener('keydown', onKeydown);
    };

    window.requestAnimationFrame(() => closeButton.focus());
  }

  function closeGachaReveal() {
    const overlay = byId('gacha-reveal');
    if (!overlay) return;
    overlay.hidden = true;
    overlay.style.display = 'none';
    overlay.removeAttribute('role');
    overlay.removeAttribute('aria-modal');
    overlay.removeAttribute('aria-label');
    wipe(overlay);
    if (revealCleanup) {
      revealCleanup();
      revealCleanup = null;
    }
    if (revealReturnFocus && document.contains(revealReturnFocus)) {
      revealReturnFocus.focus();
    }
    revealReturnFocus = null;
  }

  // ── Lineup ───────────────────────────────────────────
  function renderLineup() {
    const slots = byId('lineup-slots');
    const pool = byId('lineup-pool');
    const countEl = byId('lineup-count');
    if (!slots || !pool) return;

    wipe(slots);
    for (let index = 0; index < 3; index += 1) {
      const characterId = state.lineup[index];
      const character = characterId ? CHARACTER_BY_ID.get(characterId) : null;
      const slot = makeEl('div', 'lineup-slot');
      slot.dataset.index = String(index);
      slot.setAttribute('role', 'button');
      slot.setAttribute('tabindex', '0');

      if (character) {
        slot.classList.add('has-character');
        slot.setAttribute('aria-label', `移除 ${character.name}`);
        slot.appendChild(createCharacterCard(character, { showStats: false, showDesc: false }));
      } else {
        slot.setAttribute('aria-label', `空卡槽 ${index + 1}`);
        slot.appendChild(makeEl('span', 'slot-empty', '空'));
      }

      const removeFromSlot = () => {
        if (!state.lineup[index]) {
          setLineupStatus('卡槽为空。从下方角色卡册选择角色加入（本地自动保存）。');
          return;
        }
        const removed = CHARACTER_BY_ID.get(state.lineup[index]);
        state.lineup.splice(index, 1);
        saveState();
        setLineupStatus(`已移除 ${removed ? removed.name : '角色'}（本地自动保存）。`);
        renderLineup();
      };
      slot.addEventListener('click', removeFromSlot);
      slot.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          removeFromSlot();
        }
      });

      slots.appendChild(slot);
    }

    wipe(pool);
    if (state.ownedCharacters.length === 0) {
      const empty = makeEl('p', 'muted', '还没有角色，先去 ');
      const link = makeEl('a', '', '抽卡');
      link.href = '#gacha';
      empty.appendChild(link);
      empty.appendChild(document.createTextNode(' 获取吧。'));
      pool.appendChild(empty);
    } else {
      state.ownedCharacters.forEach((id) => {
        const character = CHARACTER_BY_ID.get(id);
        if (!character) return;
        const card = createCharacterCard(character);
        card.dataset.charId = String(character.id);
        card.setAttribute('role', 'button');
        card.setAttribute('tabindex', '0');
        card.setAttribute('aria-label', `把 ${character.name} 加入出战阵容`);

        const addCharacter = () => addCharacterToLineup(character.id);
        card.addEventListener('click', addCharacter);
        card.addEventListener('keydown', (event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            addCharacter();
          }
        });
        pool.appendChild(card);
      });
    }

    if (countEl) countEl.textContent = String(state.lineup.filter(Boolean).length);
  }

  function addCharacterToLineup(characterId) {
    const character = CHARACTER_BY_ID.get(characterId);
    if (!character) return;
    if (state.lineup.filter(Boolean).length >= 3) {
      setLineupStatus('阵容已满，点击上方卡槽中的角色即可移除。');
      return;
    }
    state.lineup.push(characterId);
    saveState();
    setLineupStatus(`已加入 ${character.name}（本地自动保存）。`);
    renderLineup();
  }

  function initLineupSave() {
    const saveBtn = byId('lineup-save');
    if (!saveBtn) return;

    saveBtn.addEventListener('click', () => {
      state.lineup = state.lineup.filter((id) => CHARACTER_BY_ID.has(id)).slice(0, 3);
      saveState();
      const count = state.lineup.length;
      setLineupStatus(`阵容已保存：${count} / 3 名角色（本机存储）。`);
      renderLineup();
    });
  }

  // ── Match ────────────────────────────────────────────
  function getSelectedMode() {
    const checked = document.querySelector('input[name="mode"]:checked');
    return checked ? checked.value : 'standard';
  }

  function modeLabel(mode) {
    return mode === 'single' ? '1v1' : '3v3';
  }

  function lineupReadyFor(mode) {
    return mode === 'single' ? state.lineup.length >= 1 : state.lineup.length >= 3;
  }

  function randomLineup(mode) {
    const count = mode === 'single' ? 1 : 3;
    const result = [];
    for (let index = 0; index < count; index += 1) {
      const character = CHARACTERS[Math.floor(Math.random() * CHARACTERS.length)];
      result.push(character.name);
    }
    return result;
  }

  function scheduleMatch(callback, delay) {
    const token = matchRunToken;
    const timer = window.setTimeout(() => {
      const index = matchTimers.indexOf(timer);
      if (index >= 0) matchTimers.splice(index, 1);
      if (token !== matchRunToken) return;
      callback();
    }, delay);
    matchTimers.push(timer);
    return timer;
  }

  function clearMatchTimers() {
    matchRunToken += 1;
    clearNodeTimers(matchTimers);
  }

  function renderMatch() {
    const lineupDisplay = byId('match-lineup-display');
    if (lineupDisplay) {
      const names = state.lineup.map((id) => CHARACTER_BY_ID.get(id)?.name).filter(Boolean);
      lineupDisplay.textContent = names.length ? names.join(' / ') : '尚未设置';
    }

    const onlineList = byId('online-list');
    if (onlineList) {
      wipe(onlineList);
      FAKE_USERS.forEach((name) => onlineList.appendChild(makeEl('li', '', name)));
      onlineList.appendChild(makeEl('li', 'is-self', `你（${state.username}）`));
    }

    const roomList = byId('room-list');
    if (roomList) {
      wipe(roomList);
      DEMO_ROOMS.forEach((room, index) => {
        const item = makeEl('li', 'room-entry');
        item.dataset.roomId = room.id;
        item.tabIndex = 0;
        item.setAttribute('role', 'button');
        item.setAttribute(
          'aria-label',
          `加入 ${room.host} 的房间，${room.modeLabel}，${room.status}`
        );
        item.appendChild(makeEl('b', '', `房间 ${index + 1}`));
        item.appendChild(makeEl('span', 'room-meta', ` · 房主 ${room.host} · ${room.modeLabel} · ${room.status} `));
        item.appendChild(makeEl('span', 'room-join', '加入 →'));
        roomList.appendChild(item);
      });
    }

    const panel = byId('room-panel');
    setHidden(panel, !state.currentRoom);
    updateModeControls();

    if (state.currentRoom) renderRoom();
  }

  function updateModeControls() {
    const disabled = Boolean(state.currentRoom);
    document.querySelectorAll('input[name="mode"]').forEach((input) => {
      input.disabled = disabled;
    });
  }

  function initMatchActions() {
    const createBtn = byId('create-room');
    const quickBtn = byId('quick-match');
    const leaveBtn = byId('leave-room');
    const readyBtn = byId('ready-toggle');
    const startBtn = byId('start-game');
    const roomList = byId('room-list');

    if (createBtn) {
      createBtn.addEventListener('click', () => createLocalRoom(false));
    }
    if (quickBtn) {
      quickBtn.addEventListener('click', () => createLocalRoom(true));
    }
    if (leaveBtn) {
      leaveBtn.addEventListener('click', leaveLocalRoom);
    }
    if (readyBtn) {
      readyBtn.addEventListener('click', toggleReady);
    }
    if (startBtn) {
      startBtn.addEventListener('click', () => startMatchDuel(false));
    }
    if (roomList) {
      roomList.addEventListener('click', (event) => {
        const entry = event.target.closest('[data-room-id]');
        if (!entry) return;
        joinDemoRoom(entry.dataset.roomId);
      });
      roomList.addEventListener('keydown', (event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        const entry = event.target.closest('[data-room-id]');
        if (!entry) return;
        event.preventDefault();
        joinDemoRoom(entry.dataset.roomId);
      });
    }

    document.querySelectorAll('input[name="mode"]').forEach((input) => {
      input.addEventListener('change', () => {
        if (state.currentRoom) return;
        setMatchStatus(`已选择 ${modeLabel(getSelectedMode())} 模式（本地模拟）。`);
      });
    });
  }

  function createLocalRoom(quick) {
    const mode = getSelectedMode();
    if (!lineupReadyFor(mode)) {
      setMatchStatus(
        mode === 'single'
          ? '请先到「出战阵容」选择至少 1 名角色（本地模拟）。'
          : '请先到「出战阵容」选满 3 名角色（本地模拟）。'
      );
      return;
    }

    clearMatchTimers();
    const room = {
      id: `local-${Date.now()}`,
      host: true,
      mode,
      modeLabel: modeLabel(mode),
      opponentName: null,
      opponentLineup: [],
      playerReady: false,
      opponentReady: false,
      inProgress: false,
      over: false,
      result: null,
      coinDelta: 0
    };
    state.currentRoom = room;

    const panel = byId('room-panel');
    setHidden(panel, false);
    updateModeControls();
    renderRoom();
    setMatchStatus(
      quick
        ? `正在匹配 ${room.modeLabel} 对手…（本地模拟，不连接服务器）`
        : `房间已创建，等待对手加入…（本地模拟）`
    );

    scheduleMatch(() => {
      if (state.currentRoom !== room || room.over) return;
      room.opponentName = FAKE_USERS[Math.floor(Math.random() * FAKE_USERS.length)];
      room.opponentLineup = randomLineup(room.mode);
      room.opponentReady = false;
      renderRoom();
      setMatchStatus(`对手 ${room.opponentName} 已加入，正在准备…（本地模拟）`);

      scheduleMatch(() => {
        if (state.currentRoom !== room || room.over) return;
        room.opponentReady = true;
        renderRoom();
        setMatchStatus('对手已准备。你准备好后即可开始（本地模拟）。');
      }, 900);
    }, quick ? 1100 : 1700);
  }

  function joinDemoRoom(roomId) {
    const template = DEMO_ROOMS.find((room) => room.id === roomId);
    if (!template) return;

    if (!lineupReadyFor(template.modeValue)) {
      setMatchStatus(
        template.modeValue === 'single'
          ? '请先到「出战阵容」选择至少 1 名角色（本地模拟）。'
          : '请先到「出战阵容」选满 3 名角色（本地模拟）。'
      );
      return;
    }

    clearMatchTimers();
    const room = {
      id: template.id,
      host: false,
      mode: template.modeValue,
      modeLabel: template.modeLabel,
      opponentName: template.host,
      opponentLineup: randomLineup(template.modeValue),
      playerReady: false,
      opponentReady: true,
      inProgress: false,
      over: false,
      result: null,
      coinDelta: 0
    };
    state.currentRoom = room;

    const panel = byId('room-panel');
    setHidden(panel, false);
    updateModeControls();
    renderRoom();
    setMatchStatus(`已加入 ${template.host} 的房间（${template.modeLabel}，本地模拟）。`);

    scheduleMatch(() => {
      if (state.currentRoom !== room || room.over) return;
      room.opponentReady = true;
      renderRoom();
      setMatchStatus('房主已准备，等待你准备。');
    }, 700);
  }

  function toggleReady() {
    const room = state.currentRoom;
    if (!room) {
      setMatchStatus('请先创建或加入一个房间（本地模拟）。');
      return;
    }
    if (room.over || room.inProgress) return;

    room.playerReady = !room.playerReady;
    renderRoom();

    if (!room.playerReady) {
      setMatchStatus('已取消准备（本地模拟）。');
      return;
    }

    if (!room.opponentName) {
      setMatchStatus('你已准备，等待对手加入…（本地模拟）');
      return;
    }

    if (!room.opponentReady) {
      setMatchStatus('你已准备，等待对手准备…（本地模拟）');
      return;
    }

    if (room.host) {
      setMatchStatus('双方已准备，点击「开始对局」（本地模拟）。');
    } else {
      setMatchStatus('你已准备，等待房主开始对局…（本地模拟）');
      scheduleMatch(() => {
        if (state.currentRoom === room && room.playerReady && room.opponentReady && !room.inProgress && !room.over) {
          startMatchDuel(true);
        }
      }, 1500);
    }
  }

  function renderRoom() {
    const room = state.currentRoom;
    const seats = byId('room-seats');
    const info = byId('room-info');
    const readyBtn = byId('ready-toggle');
    const startBtn = byId('start-game');
    if (!room || !seats) return;

    wipe(seats);

    const myNames = state.lineup.map((id) => CHARACTER_BY_ID.get(id)?.name).filter(Boolean);
    const mySeat = makeEl('div', 'seat has-player');
    mySeat.appendChild(makeEl('b', '', `你（${state.username}）`));
    mySeat.appendChild(makeEl('p', '', myNames.length ? myNames.join(', ') : '未设置阵容'));
    mySeat.appendChild(makeEl('span', `seat-ready ${room.playerReady ? 'is-ready' : 'is-waiting'}`, room.playerReady ? '已准备' : '未准备'));
    seats.appendChild(mySeat);

    const opponentSeat = makeEl('div', `seat ${room.opponentName ? 'has-player' : ''}`);
    if (room.opponentName) {
      opponentSeat.appendChild(makeEl('b', '', `对手（${room.opponentName}）`));
      opponentSeat.appendChild(makeEl('p', '', room.opponentLineup.length ? room.opponentLineup.join(', ') : '阵容已隐藏'));
      opponentSeat.appendChild(makeEl(
        'span',
        `seat-ready ${room.opponentReady ? 'is-ready' : 'is-waiting'}`,
        room.opponentReady ? '已准备' : '准备中'
      ));
    } else {
      opponentSeat.appendChild(makeEl('b', '', '对手'));
      opponentSeat.appendChild(makeEl('p', 'muted', '等待中…'));
    }
    seats.appendChild(opponentSeat);

    if (info) {
      if (room.over) {
        info.textContent = `本局${resultLabel(room.result)} · ${formatDelta(room.coinDelta)} 金币 · 已记入本地战绩。`;
      } else if (room.inProgress) {
        info.textContent = '对局模拟中…（本地演出，不连接服务器）';
      } else if (!room.opponentName) {
        info.textContent = '等待对手加入…（本地模拟）';
      } else if (room.playerReady && room.opponentReady) {
        info.textContent = room.host
          ? '双方已就绪，可以开始对局。'
          : '双方已就绪，等待房主开始对局…';
      } else if (room.playerReady) {
        info.textContent = '你已准备，等待对手…（本地模拟）';
      } else if (room.opponentReady) {
        info.textContent = '对手已准备。点击「准备」加入对局（本地模拟）。';
      } else {
        info.textContent = '等待双方准备…（本地模拟）';
      }
    }

    if (readyBtn) {
      readyBtn.textContent = room.playerReady ? '取消准备' : '准备';
      readyBtn.disabled = room.inProgress || room.over;
      readyBtn.classList.toggle('accent', room.playerReady);
      readyBtn.setAttribute('aria-pressed', room.playerReady ? 'true' : 'false');
    }

    const canStart = Boolean(
      room.host &&
      room.opponentName &&
      room.playerReady &&
      room.opponentReady &&
      !room.inProgress &&
      !room.over
    );
    setHidden(startBtn, !canStart);
    if (startBtn) startBtn.disabled = !canStart;
  }

  function startMatchDuel(auto) {
    const room = state.currentRoom;
    if (!room || room.over || room.inProgress) return;
    if (!room.opponentName || !room.playerReady || !room.opponentReady) return;
    if (!auto && !room.host) return;

    room.inProgress = true;
    renderRoom();
    setMatchStatus(`对局开始（${room.modeLabel}，本地模拟）…`);

    const roll = Math.random();
    const result = roll < 0.58 ? 'win' : roll < 0.84 ? 'loss' : 'draw';

    scheduleMatch(() => {
      if (state.currentRoom !== room) return;
      const info = byId('room-info');
      if (info) info.textContent = '第 1 回合：你的队伍先手，技能与骰子开始结算…';
    }, 450);

    scheduleMatch(() => {
      if (state.currentRoom !== room) return;
      const info = byId('room-info');
      if (info) info.textContent = '对手反击：双方生命值交替下降…';
    }, 1150);

    scheduleMatch(() => {
      if (state.currentRoom !== room) return;
      const info = byId('room-info');
      if (info) info.textContent = '最终回合：连携触发，正在结算…';
    }, 1850);

    scheduleMatch(() => {
      if (state.currentRoom === room) applyMatchResult(room, result);
    }, 2550);
  }

  function applyMatchResult(room, result) {
    const suggestedDelta = result === 'win' ? 50 : result === 'draw' ? 10 : -20;
    const coinDelta = Math.max(-state.coins, suggestedDelta);

    state.coins += coinDelta;
    if (result === 'win') state.stats.wins += 1;
    else if (result === 'loss') state.stats.losses += 1;
    else state.stats.draws += 1;

    state.matchHistory.unshift({
      time: formatNow(),
      opponent: room.opponentName || '模拟对手',
      result,
      coins: coinDelta
    });
    state.matchHistory = state.matchHistory.slice(0, MAX_MATCH_HISTORY);

    saveState();
    updateCoinDisplay();

    room.inProgress = false;
    room.over = true;
    room.result = result;
    room.coinDelta = coinDelta;
    renderRoom();
    setMatchStatus(
      `${resultLabel(result)}！${formatDelta(coinDelta)} 金币（本地模拟，已记入战绩与历史）。`
    );
  }

  function leaveLocalRoom() {
    clearMatchTimers();
    state.currentRoom = null;
    const panel = byId('room-panel');
    setHidden(panel, true);
    updateModeControls();
    renderMatch();
    setMatchStatus('已离开房间（本地模拟）。');
  }

  // ── Chat ─────────────────────────────────────────────
  function renderChat() {
    const onlineList = byId('chat-online-list');
    const onlineCount = byId('chat-online-count');
    const chatLog = byId('chat-log');
    if (!onlineList || !chatLog) return;

    wipe(onlineList);
    FAKE_USERS.forEach((name) => onlineList.appendChild(makeEl('li', '', name)));
    onlineList.appendChild(makeEl('li', 'is-self', `你（${state.username}）`));
    if (onlineCount) onlineCount.textContent = `在线 ${FAKE_USERS.length + 1}（模拟）`;

    if (chatLog.children.length === 0) {
      [
        { user: '清风', text: '有没有人想打一局？', time: '14:23' },
        { user: '明月', text: '我可以，等我选好阵容', time: '14:24' },
        { user: '流星', text: '刚抽到新角色，试试效果', time: '14:25' }
      ].forEach((message) => addChatMessage(message.user, message.text, message.time));
    }
  }

  function initChatForm() {
    const form = byId('chat-form');
    const input = byId('chat-input');
    if (!form || !input) return;

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const text = input.value.trim();
      if (!text) return;

      addChatMessage(state.username, text, formatClock());
      input.value = '';
      input.focus();

      window.setTimeout(() => {
        const replies = [
          '有道理',
          '确实',
          '我也这么想',
          '有空一起打',
          '加油！',
          '这套阵容可以试试'
        ];
        const speaker = FAKE_USERS[Math.floor(Math.random() * FAKE_USERS.length)];
        addChatMessage(speaker, replies[Math.floor(Math.random() * replies.length)], formatClock());
      }, 900 + Math.random() * 1700);
    });
  }

  function addChatMessage(user, text, time) {
    const chatLog = byId('chat-log');
    if (!chatLog) return;

    const item = makeEl('li');
    if (user === state.username) item.classList.add('is-self');
    const meta = makeEl('div', 'chat-meta');
    meta.appendChild(makeEl('b', '', user));
    meta.appendChild(makeEl('span', 'chat-time', time));
    item.appendChild(meta);
    item.appendChild(makeEl('p', '', text));
    chatLog.appendChild(item);
    chatLog.scrollTop = chatLog.scrollHeight;
  }

  // ── Profile ──────────────────────────────────────────
  function renderProfile() {
    setText('profile-name', state.username);

    const total = state.stats.wins + state.stats.losses + state.stats.draws;
    const winrate = total > 0 ? Math.round((state.stats.wins / total) * 100) : 0;

    setText('profile-total', total);
    setText('profile-coins', state.coins);
    setText('profile-wr-value', `${winrate}%`);
    const winrateNode = byId('profile-winrate');
    if (winrateNode) winrateNode.style.setProperty('--rate', `${winrate}%`);

    setText('stat-wins', state.stats.wins);
    setText('stat-losses', state.stats.losses);
    setText('stat-draws', state.stats.draws);
    setText('stat-coins', state.coins);

    const practiceNote = byId('profile-practice');
    if (practiceNote) {
      practiceNote.textContent = `练习记录：${state.practiceStats.wins} 胜 ${state.practiceStats.losses} 负 · 不计入天梯。`;
    }

    const ownedList = byId('profile-owned');
    if (ownedList) {
      wipe(ownedList);
      if (state.ownedCharacters.length === 0) {
        ownedList.appendChild(makeEl('li', 'muted', '还没有角色。'));
      } else {
        state.ownedCharacters.forEach((id) => {
          const character = CHARACTER_BY_ID.get(id);
          if (!character) return;
          const item = makeEl('li', '', character.name);
          item.appendChild(makeEl('i', '', '抽卡'));
          ownedList.appendChild(item);
        });
      }
    }

    const history = byId('profile-history');
    if (history) {
      wipe(history);
      if (state.matchHistory.length === 0) {
        const row = makeEl('tr');
        const cell = makeEl('td', 'muted', '还没有对局记录。');
        cell.colSpan = 4;
        row.appendChild(cell);
        history.appendChild(row);
      } else {
        state.matchHistory.forEach((match) => {
          const row = makeEl('tr');
          row.appendChild(makeEl('td', 'mono', match.time));
          row.appendChild(makeEl('td', '', match.opponent));
          const resultCell = makeEl('td');
          resultCell.appendChild(makeEl('span', `result-seal result-${match.result}`, resultLabel(match.result)));
          row.appendChild(resultCell);
          const coinClass = match.coins > 0 ? 'mono gain' : match.coins < 0 ? 'mono loss' : 'mono';
          row.appendChild(makeEl('td', coinClass, `${match.coins > 0 ? '+' : ''}${match.coins}`));
          history.appendChild(row);
        });
      }
    }
  }

  // ── Practice：可顺序游玩的本地人机局 ───────────────────
  function makePracticeDice(ownSubject, count) {
    const total = Number.isInteger(count) ? Math.max(0, Math.min(8, count)) : 8;
    const faces = [];
    for (let index = 0; index < total; index += 1) {
      const roll = Math.random();
      if (roll < 0.45) {
        faces.push(ownSubject);
      } else if (roll < 0.58) {
        faces.push('omni');
      } else {
        faces.push(SUBJECTS[Math.floor(Math.random() * SUBJECTS.length)].id);
      }
    }

    let ownCount = faces.filter((id) => id === ownSubject).length;
    let ownOmniCount = faces.filter((id) => id === ownSubject || id === 'omni').length;
    const ownGuarantee = Math.min(2, total);
    const ownOmniGuarantee = Math.min(3, total);

    function replaceOne(predicate, value) {
      const index = faces.findIndex((id) => predicate(id));
      if (index >= 0) faces[index] = value;
      return index >= 0;
    }

    while (ownCount < ownGuarantee) {
      if (!replaceOne((id) => id !== ownSubject, ownSubject)) break;
      ownCount = faces.filter((id) => id === ownSubject).length;
    }

    while (ownOmniCount < ownOmniGuarantee) {
      const value = Math.random() < 0.55 ? ownSubject : 'omni';
      if (!replaceOne((id) => id !== ownSubject && id !== 'omni', value)) break;
      ownOmniCount = faces.filter((id) => id === ownSubject || id === 'omni').length;
    }

    for (let index = faces.length - 1; index > 0; index -= 1) {
      const swap = Math.floor(Math.random() * (index + 1));
      const temp = faces[index];
      faces[index] = faces[swap];
      faces[swap] = temp;
    }

    return faces.map((subject) => {
      practiceDieSeq += 1;
      return { id: practiceDieSeq, subject, selected: false };
    });
  }

  function createPracticeGame() {
    const activeId = state.lineup.find((id) => CHARACTER_BY_ID.has(id));
    const base = activeId ? CHARACTER_BY_ID.get(activeId) : CHARACTERS[0];
    const trial = !activeId;

    return {
      over: false,
      result: null,
      busy: false,
      turn: 'player',
      round: 1,
      charId: base.id,
      trial,
      self: {
        name: trial ? `${base.name}（试用）` : base.name,
        subject: base.subject,
        hp: base.hp,
        maxHp: base.hp,
        energy: 0,
        maxEnergy: Math.max(2, base.energy)
      },
      foe: {
        name: '练习假人',
        subject: 'omni',
        hp: 24,
        maxHp: 24,
        energy: 0,
        maxEnergy: 0
      },
      dice: makePracticeDice(base.subject),
      rerollUsed: false
    };
  }

  function enterPractice() {
    if (!state.practice) state.practice = createPracticeGame();
    renderPractice();
  }

  function renderBattleUnit(container, unit, options) {
    if (!container) return;
    const config = options || {};
    wipe(container);

    const root = makeEl('div', `battle-unit subject-${unit.subject}${config.active ? ' is-active' : ''}`);
    root.dataset.side = config.side || '';

    const head = makeEl('div', 'bu-head');
    head.appendChild(makeEl('strong', 'bu-name unit-name', unit.name));
    head.appendChild(makeEl('span', `bu-subject subject-${unit.subject}`, subjectName(unit.subject)));

    const hpBar = makeEl('div', 'battle-hp');
    hpBar.setAttribute('role', 'progressbar');
    hpBar.setAttribute('aria-label', `${unit.name}生命值`);
    hpBar.setAttribute('aria-valuemin', '0');
    hpBar.setAttribute('aria-valuemax', String(unit.maxHp));
    hpBar.setAttribute('aria-valuenow', String(Math.max(0, unit.hp)));
    const hpFill = makeEl('span');
    hpFill.style.width = `${Math.max(0, Math.min(100, (unit.hp / unit.maxHp) * 100))}%`;
    hpBar.appendChild(hpFill);

    const stats = makeEl('div', 'bu-stats');
    stats.appendChild(makeEl('span', 'bu-hp', `HP ${Math.max(0, unit.hp)} / ${unit.maxHp}`));
    if (unit.maxEnergy > 0) {
      stats.appendChild(makeEl('span', 'bu-energy', `能量 ${unit.energy} / ${unit.maxEnergy}`));
    }

    root.appendChild(head);
    root.appendChild(hpBar);
    root.appendChild(stats);
    container.appendChild(root);
  }

  function renderPractice() {
    const game = state.practice;
    const selfHost = byId('practice-self');
    const opponentHost = byId('practice-opponent');
    if (!game || !selfHost || !opponentHost) return;

    const activeSide = game.over ? '' : game.turn;
    renderBattleUnit(opponentHost, game.foe, { side: 'opponent', active: activeSide === 'foe' });
    renderBattleUnit(selfHost, game.self, { side: 'self', active: activeSide === 'player' });

    const banner = byId('practice-banner');
    if (banner) {
      banner.classList.toggle('is-win', game.result === 'win');
      banner.classList.toggle('is-loss', game.result === 'loss');
      if (game.result) {
        banner.dataset.result = game.result;
      } else {
        banner.removeAttribute('data-result');
      }
    }

    if (game.over) {
      setText('practice-turn', resultLabel(game.result));
      setText('practice-phase', '对局结束 · 练习不计入天梯');
    } else {
      setText('practice-turn', game.turn === 'player' ? '你的回合' : '对手回合');
      setText(
        'practice-phase',
        `第 ${game.round} 回合 · ${game.turn === 'player' ? '行动阶段' : '对手行动'}`
      );
    }

    renderPracticeDice(game);
    updatePracticeButtons(game);

    const record = byId('practice-record');
    if (record) {
      const last = state.practiceHistory[0];
      record.textContent = `练习战绩 ${state.practiceStats.wins} 胜 ${state.practiceStats.losses} 负${last ? ` · 最近 ${resultLabel(last.result)} ${last.time}` : ''}`;
    }

    const log = byId('practice-log');
    if (log && log.children.length === 0) {
      addPracticeLog('练习模式开始，你的回合。点击骰子选择花费，或直接出招自动支付。');
    }
  }

  function renderPracticeDice(game) {
    const tray = byId('practice-dice-tray');
    if (!tray) return;
    wipe(tray);

    const canSelect = canPlayerAct(game);

    game.dice.forEach((die, index) => {
      const subject = SUBJECT_BY_ID.get(die.subject) || OMNI;
      const button = makeEl('button', `die subject-${die.subject}${die.selected ? ' is-selected' : ''}`, subject.name);
      button.type = 'button';
      button.dataset.dieIndex = String(index);
      button.style.setProperty('--subject-color', subject.color);
      button.setAttribute('aria-label', `${subject.fullName}骰${die.selected ? '，已选' : '，未选'}`);
      button.setAttribute('aria-pressed', die.selected ? 'true' : 'false');
      button.disabled = !canSelect;
      tray.appendChild(button);
    });

    if (game.dice.length === 0) {
      tray.appendChild(makeEl('span', 'muted', '骰子已用完，结束回合吧。'));
    }

    setText('practice-dice-count', `${game.dice.length} / 8`);

    const costHint = byId('practice-cost');
    if (costHint) {
      const selected = game.dice.filter((die) => die.selected).length;
      costHint.textContent = selected
        ? `已选 ${selected} 枚 · 再点一次取消`
        : '点击骰子选择花费，不选则自动支付';
    }
  }

  function canPlayerAct(game) {
    return Boolean(game && !game.over && !game.busy && game.turn === 'player');
  }

  function isOwnDie(die, game) {
    return die.subject === game.self.subject || die.subject === 'omni';
  }

  function planPayment(action, game) {
    const all = [];
    const own = [];
    const selected = [];

    game.dice.forEach((die, index) => {
      all.push(index);
      if (isOwnDie(die, game)) own.push(index);
      if (die.selected) selected.push(index);
    });

    if (action === 'attack') {
      const chosen = [];
      let ownCount = 0;

      selected.forEach((index) => {
        if (chosen.length >= 3) return;
        if (isOwnDie(game.dice[index], game)) {
          chosen.push(index);
          ownCount += 1;
        }
      });
      selected.forEach((index) => {
        if (chosen.length >= 3 || chosen.includes(index)) return;
        chosen.push(index);
      });

      if (ownCount === 0) {
        const ownIndex = own.find((index) => !chosen.includes(index));
        if (ownIndex !== undefined) {
          if (chosen.length >= 3) chosen.pop();
          chosen.push(ownIndex);
          ownCount += 1;
        }
      }

      all.forEach((index) => {
        if (chosen.length >= 3 || chosen.includes(index)) return;
        chosen.push(index);
      });

      return chosen.length === 3 && ownCount >= 1 ? chosen : null;
    }

    const chosen = [];
    selected.forEach((index) => {
      if (isOwnDie(game.dice[index], game)) chosen.push(index);
    });
    own.forEach((index) => {
      if (chosen.length >= 3 || chosen.includes(index)) return;
      chosen.push(index);
    });

    return chosen.length >= 3 ? chosen.slice(0, 3) : null;
  }

  function updatePracticeButtons(game) {
    const canAct = canPlayerAct(game);
    document.querySelectorAll('#practice-action-bar [data-action]').forEach((button) => {
      const action = button.dataset.action;
      if (action === 'end') {
        button.disabled = !canAct;
        return;
      }

      let enabled = canAct && Boolean(planPayment(action, game));
      if (action === 'burst' && game.self.energy < game.self.maxEnergy) enabled = false;
      button.disabled = !enabled;
    });

    const reroll = byId('practice-reroll');
    if (reroll) {
      reroll.disabled = !canAct || game.rerollUsed || game.dice.length === 0;
      reroll.textContent = game.rerollUsed ? '本回合已重掷' : '重掷';
    }
  }

  function initPracticeActions() {
    const rerollBtn = byId('practice-reroll');
    const actionBar = byId('practice-action-bar');
    const resetBtn = byId('practice-reset');
    const diceTray = byId('practice-dice-tray');

    if (diceTray) {
      diceTray.addEventListener('click', (event) => {
        const button = event.target.closest('[data-die-index]');
        if (!button) return;
        const game = state.practice;
        if (!canPlayerAct(game)) return;
        const index = Number(button.dataset.dieIndex);
        const die = game.dice[index];
        if (!die) return;
        die.selected = !die.selected;
        renderPractice();
      });
    }

    if (rerollBtn) {
      rerollBtn.addEventListener('click', () => {
        const game = state.practice;
        if (!canPlayerAct(game) || game.rerollUsed || game.dice.length === 0) return;
        game.dice = makePracticeDice(game.self.subject, game.dice.length);
        game.rerollUsed = true;
        addPracticeLog('整体重掷一次，剩余骰面已刷新（本回合不再可重掷）。');
        renderPractice();
      });
    }

    if (actionBar) {
      actionBar.addEventListener('click', (event) => {
        const button = event.target.closest('[data-action]');
        if (!button) return;
        performPracticeAction(button.dataset.action);
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', resetPractice);
    }
  }

  function performPracticeAction(action) {
    const game = state.practice;
    if (!canPlayerAct(game)) return;

    if (action === 'end') {
      endPlayerTurn();
      return;
    }

    if (action === 'burst' && game.self.energy < game.self.maxEnergy) {
      addPracticeLog('爆发需要满能量，当前能量不足。');
      return;
    }

    const payment = planPayment(action, game);
    if (!payment) {
      addPracticeLog(
        action === 'burst' || action === 'skill'
          ? '本系与万能骰不足，无法支付该技能。'
          : '骰子不足，无法支付普攻（需要 1 本系/万能 + 2 任意）。'
      );
      renderPractice();
      return;
    }

    const spent = payment.map((index) => subjectName(game.dice[index].subject));
    game.dice = game.dice.filter((die, index) => !payment.includes(index));
    game.dice.forEach((die) => { die.selected = false; });

    let damage = 2;
    let label = '普攻';
    if (action === 'skill') {
      damage = 4;
      label = '战技';
    } else if (action === 'burst') {
      damage = 8;
      label = '爆发';
    }

    if (action === 'burst') {
      game.self.energy = 0;
    } else {
      game.self.energy = Math.min(game.self.maxEnergy, game.self.energy + 1);
    }

    game.foe.hp = Math.max(0, game.foe.hp - damage);
    addPracticeLog(
      `支付 ${spent.join(' ')}，使用${label}造成 ${damage} 点伤害。练习假人 HP ${game.foe.hp} / ${game.foe.maxHp}。`
    );

    if (game.foe.hp <= 0) {
      finishPractice('win');
      flashPracticeUnit('opponent', damage);
      return;
    }

    renderPractice();
    flashPracticeUnit('opponent', damage);
  }

  function flashPracticeUnit(side, amount) {
    if (reducedMotion) return;
    const host = byId(side === 'opponent' ? 'practice-opponent' : 'practice-self');
    const unit = host ? host.querySelector('.battle-unit') : null;
    if (!unit) return;

    unit.style.position = 'relative';
    unit.classList.remove('is-hit');
    void unit.offsetWidth;
    unit.classList.add('is-hit');
    const floatText = makeEl('span', 'float-text', `−${amount}`);
    unit.appendChild(floatText);
    window.setTimeout(() => {
      unit.classList.remove('is-hit');
      floatText.remove();
    }, 900);
  }

  function endPlayerTurn() {
    const game = state.practice;
    if (!canPlayerAct(game)) return;

    game.turn = 'foe';
    game.busy = true;
    renderPractice();
    addPracticeLog(`第 ${game.round} 回合结束，练习假人开始行动。`);

    schedulePractice(() => {
      if (state.practice !== game || game.over) return;
      addPracticeLog('练习假人发动攻击…');

      schedulePractice(() => {
        if (state.practice !== game || game.over) return;
        const damage = 3 + Math.floor(Math.random() * 3);
        game.self.hp = Math.max(0, game.self.hp - damage);
        addPracticeLog(`练习假人造成 ${damage} 点伤害。你 HP ${game.self.hp} / ${game.self.maxHp}。`);

        if (game.self.hp <= 0) {
          finishPractice('loss');
          flashPracticeUnit('self', damage);
          return;
        }

        flashPracticeUnit('self', damage);
        game.round += 1;
        game.turn = 'player';
        game.busy = false;
        game.dice = makePracticeDice(game.self.subject);
        game.rerollUsed = false;
        addPracticeLog(`第 ${game.round} 回合，你的回合。骰子已重置，可再次重掷一次。`);
        renderPractice();
      }, 950);
    }, 700);
  }

  function schedulePractice(callback, delay) {
    const token = practiceRunToken;
    const timer = window.setTimeout(() => {
      const index = practiceTimers.indexOf(timer);
      if (index >= 0) practiceTimers.splice(index, 1);
      if (token !== practiceRunToken) return;
      callback();
    }, delay);
    practiceTimers.push(timer);
    return timer;
  }

  function clearPracticeTimers() {
    practiceRunToken += 1;
    clearNodeTimers(practiceTimers);
  }

  function finishPractice(result) {
    const game = state.practice;
    if (!game || game.over) return;
    clearPracticeTimers();

    game.over = true;
    game.busy = false;
    game.result = result;
    game.turn = result === 'win' ? 'player' : 'foe';

    if (result === 'win') {
      state.practiceStats.wins += 1;
      addPracticeLog(`练习假人被击败，${resultLabel(result)}！练习结果已记录。`);
    } else {
      state.practiceStats.losses += 1;
      addPracticeLog(`你被练习假人击败，${resultLabel(result)}。练习结果已记录。`);
    }

    state.practiceHistory.unshift({ result, time: formatNow() });
    state.practiceHistory = state.practiceHistory.slice(0, MAX_PRACTICE_HISTORY);
    saveState();
    renderPractice();
  }

  function resetPractice() {
    clearPracticeTimers();
    state.practice = createPracticeGame();
    const log = byId('practice-log');
    wipe(log);
    addPracticeLog('练习已重置，你的回合。骰子与重掷次数均已刷新。');
    renderPractice();
  }

  function addPracticeLog(text) {
    const log = byId('practice-log');
    if (!log) return;
    log.appendChild(makeEl('li', '', text));
    log.scrollTop = log.scrollHeight;
  }

  // ── 初始化 ───────────────────────────────────────────
  function init() {
    initLanding();
    initDiceDemo();
    initCardDemo();
    initHitDemo();
    initGachaActions();
    initLineupSave();
    initMatchActions();
    initChatForm();
    initPracticeActions();
    updateCoinDisplay();
    initRouter();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
