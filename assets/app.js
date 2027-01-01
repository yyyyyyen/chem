/* ==========================================================================
   生化航线 · 期末闯关
   A custom study app built from the user's question bank + review outline.
   Vanilla JS, no network, all progress stored in localStorage.
   ========================================================================== */

(() => {
  'use strict';

  const data = window.BIOCH_DATA;
  const app = document.getElementById('app');
  const toastRoot = document.getElementById('toast-root');
  if (!data || !app) return;

  const STORE_KEY = 'biochem-path-state-v1';
  const DAILY_GOAL = 10;

  /* ------------------------------------------------------------------------
     Icons & brand
     ------------------------------------------------------------------------ */

  const ICON_PATHS = {
    home: '<path d="M3 10.7 12 3l9 7.7"/><path d="M5 9.3V21h14V9.3"/><path d="M9.5 21v-6h5v6"/>',
    beaker: '<path d="M8 3h8"/><path d="M9 3v6l-5 9a2 2 0 0 0 1.8 3h12.4A2 2 0 0 0 20 18l-5-9V3"/><path d="M7.4 15h9.2"/>',
    rotate: '<path d="M4 4v6h6"/><path d="M4.6 15a8 8 0 1 0 2-8.4L4 10"/>',
    book: '<path d="M5 4.5A2.5 2.5 0 0 1 7.5 2H20v18H7.5A2.5 2.5 0 0 1 5 17.5z"/><path d="M5 17.5A2.5 2.5 0 0 1 7.5 15H20"/><path d="M8.5 6.5h6"/>',
    pen: '<path d="M4 20h4L19.2 8.8a2.8 2.8 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/><path d="M4 20v-4"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 10.5V17"/><path d="M12 7.2h.01"/>',
    lightbulb: '<path d="M9 18h6"/><path d="M10 21h4"/><path d="M8.5 14.5a6 6 0 1 1 7 0c-.8.7-1.2 1.6-1.2 2.5H9.7c0-.9-.4-1.8-1.2-2.5z"/>',
    arrow: '<path d="M4 12h16"/><path d="m14 6 6 6-6 6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.4 2"/>',
    flame: '<path d="M12 3s5 4.2 5 9a5 5 0 0 1-10 0c0-2 1-3.7 2.2-5.2C10.4 8.8 12 3 12 3z"/><path d="M12 16.5c-1.6 0-2.8-1.2-2.8-2.7 0-1.3.8-2.2 1.8-3.1"/>',
    star: '<path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1L3.2 9.4l6.1-.9z"/>',
    bookmark: '<path d="M6 4h12v17l-6-4-6 4z"/>',
    check: '<path d="m4.5 12.5 4.7 4.7L19.5 6.8"/>',
    x: '<path d="M5 5l14 14"/><path d="M19 5 5 19"/>',
    play: '<path d="m8 5 11 7-11 7z"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.3"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.3"/><path d="M12 19.2v2.3"/><path d="M2.5 12h2.3"/><path d="M19.2 12h2.3"/><path d="m5.2 5.2 1.6 1.6"/><path d="m17.2 17.2 1.6 1.6"/><path d="m18.8 5.2-1.6 1.6"/><path d="m6.8 17.2-1.6 1.6"/>',
    clipboard: '<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4.5V3h6v1.5"/><path d="m8.5 12 2.2 2.2 4.4-4.5"/>',
    shuffle: '<path d="M3 7h3c5 0 6 10 11 10h4"/><path d="m18 14 3 3-3 3"/><path d="M3 17h3c2.2 0 3.2-3.1 4.2-5.1"/><path d="M14 7h7"/><path d="m18 4 3 3-3 3"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/><path d="m3 18 9 5 9-5"/>',
    checkSquare: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="m7.5 12.3 2.8 2.8 6.4-6.5"/>',
    bookOpen: '<path d="M3 5.5A2.5 2.5 0 0 1 5.5 3H12v18H5.5A2.5 2.5 0 0 1 3 18.5z"/><path d="M21 5.5A2.5 2.5 0 0 0 18.5 3H12v18h6.5A2.5 2.5 0 0 0 21 18.5z"/>',
    sparkles: '<path d="m12 3 1.4 4.1L17.5 8.5 13.4 9.9 12 14l-1.4-4.1L6.5 8.5l4.1-1.4z"/><path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/><path d="m5 14 .8 2.2L8 17l-2.2.8L5 20l-.8-2.2L2 17l2.2-.8z"/>',
    timer: '<circle cx="12" cy="13" r="7.5"/><path d="M12 13V9"/><path d="M9.5 2.8h5"/><path d="M18.2 5.6 20 7.4"/>',
  };

  function icon(name, cls = '') {
    const path = ICON_PATHS[name] || '';
    return `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true">${path}</svg>`;
  }

  function brandMark() {
    return `
      <svg class="brand-mark" viewBox="0 0 48 48" aria-hidden="true">
        <path d="M24 4.5 40.4 14v20L24 43.5 7.6 34V14Z" fill="#f4c64e"/>
        <path d="M24 4.5 40.4 14v20L24 43.5 7.6 34V14Z" fill="none" stroke="#fffdf6" stroke-width="1.6"/>
        <path d="M15.2 30.2c4.4-9 8.9-12.4 17.2-16.4" fill="none" stroke="#18362d" stroke-width="1.7" stroke-linecap="round"/>
        <circle cx="15.2" cy="30.2" r="3.2" fill="#ff6b4a"/>
        <circle cx="24" cy="21.8" r="2.3" fill="#18362d"/>
        <circle cx="32.4" cy="13.8" r="2.7" fill="#fffdf6"/>
      </svg>`;
  }

  function emptyArt() {
    return `
      <svg class="empty-art" viewBox="0 0 140 140" aria-hidden="true">
        <circle cx="70" cy="70" r="63" fill="#f4c64e" opacity=".48"/>
        <path d="M41 93c9-35 24-54 58-58" fill="none" stroke="#18362d" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="4 6"/>
        <circle cx="41" cy="93" r="8" fill="#ff6b4a"/>
        <circle cx="70" cy="62" r="5.5" fill="#18362d"/>
        <circle cx="99" cy="35" r="7" fill="#fffdf6" stroke="#18362d" stroke-width="1.8"/>
        <path d="M28 112h84" stroke="#18362d" stroke-width="1.3" opacity=".25"/>
      </svg>`;
  }

  /* ------------------------------------------------------------------------
     Data indexes
     ------------------------------------------------------------------------ */

  const chapterMap = new Map(data.chapters.map((chapter) => [chapter.id, chapter]));
  const allSingles = data.chapters.flatMap((chapter) =>
    chapter.questions.map((id) => data.questions[id])
  );
  const itemMap = new Map();
  allSingles.forEach((question) => itemMap.set(question.id, { ...question, type: 'single' }));
  data.multi.forEach((question) => itemMap.set(question.id, { ...question, type: 'multi' }));
  data.judgments.forEach((question) => itemMap.set(question.id, { ...question, type: 'judgment' }));
  const allItems = [...itemMap.values()];
  const multiItems = data.multi.map((question) => itemMap.get(question.id));
  const judgmentItems = data.judgments.map((question) => itemMap.get(question.id));

  const ACHIEVEMENTS = [
    { id: 'first', title: '初次出手', desc: '答过第一道题', icon: 'sparkles' },
    { id: 'hot10', title: '高频捕手', desc: '拿下10道高频题', icon: 'target' },
    { id: 'combo5', title: '连对5题', desc: '单轮连续答对5题', icon: 'flame' },
    { id: 'chapter', title: '章节通关', desc: '某章10题全部掌握', icon: 'bookOpen' },
    { id: 'goal', title: '今日达标', desc: '单日完成10道题', icon: 'sun' },
  ];

  const LEVELS = [
    { min: 0, name: '见习研究员' },
    { min: 100, name: '代谢观察员' },
    { min: 300, name: '通路探索者' },
    { min: 600, name: '生化攻坚手' },
    { min: 1000, name: '期末大魔王' },
  ];

  const NAV_ITEMS = [
    { route: 'home', label: '首页', icon: 'home' },
    { route: 'practice', label: '练题', icon: 'beaker' },
    { route: 'mistakes', label: '错题本', icon: 'rotate' },
    { route: 'review', label: '考点室', icon: 'book' },
    { route: 'essays', label: '大题', icon: 'pen' },
  ];

  /* ------------------------------------------------------------------------
     Utilities
     ------------------------------------------------------------------------ */

  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[character]));

  function inlineMarkdown(text) {
    return esc(text).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  }

  function richText(text) {
    const lines = String(text || '').split('\n');
    const out = [];
    let inList = false;

    const closeList = () => {
      if (inList) {
        out.push('</ul>');
        inList = false;
      }
    };

    for (const raw of lines) {
      const line = raw.trim();
      if (!line) {
        closeList();
        continue;
      }
      if (/^[-•]\s+/.test(line)) {
        if (!inList) {
          out.push('<ul>');
          inList = true;
        }
        out.push(`<li>${inlineMarkdown(line.replace(/^[-•]\s+/, ''))}</li>`);
      } else {
        closeList();
        out.push(`<p>${inlineMarkdown(line)}</p>`);
      }
    }
    closeList();
    return out.join('');
  }

  function shuffle(list) {
    const copy = [...list];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function sample(list, count) {
    return shuffle(list).slice(0, count);
  }

  function dateKey(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function yesterdayKey() {
    const date = new Date();
    date.setDate(date.getDate() - 1);
    return dateKey(date);
  }

  function formatTimer(milliseconds) {
    const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1000));
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${String(seconds).padStart(2, '0')}`;
  }

  function formatDuration(seconds) {
    if (seconds < 60) return `${seconds} 秒`;
    const minutes = Math.floor(seconds / 60);
    const rest = seconds % 60;
    return rest ? `${minutes} 分 ${rest} 秒` : `${minutes} 分钟`;
  }

  function formatRelative(timestamp) {
    if (!timestamp) return '—';
    const then = new Date(timestamp);
    const today = new Date(dateKey() + 'T00:00:00');
    const that = new Date(dateKey(then) + 'T00:00:00');
    const days = Math.round((today - that) / 86400000);
    if (days <= 0) return '今天';
    if (days === 1) return '昨天';
    if (days < 7) return `${days} 天前`;
    return `${then.getMonth() + 1}月${then.getDate()}日`;
  }

  function typeLabel(type) {
    if (type === 'multi') return '多选';
    if (type === 'judgment') return '判断';
    return '单选';
  }

  function answerText(item) {
    if (item.type === 'judgment') return item.answer ? '正确' : '错误';
    if (item.type === 'multi') return item.answer.split('').join(' / ');
    return item.answer;
  }

  function itemChapterLabel(item) {
    return item.chapterShort || (item.type === 'multi' ? '多选专项' : '判断专项');
  }

  function itemChapterTitle(item) {
    return item.chapterTitle || (item.type === 'multi' ? `专题 · ${item.topic}` : '提纲易考判断');
  }

  function correctKeys(item) {
    if (item.type === 'judgment') return [item.answer ? 'true' : 'false'];
    if (item.type === 'multi') return item.answer.split('');
    return [item.answer];
  }

  function optionsFor(item) {
    if (item.type === 'judgment') {
      return [
        { key: 'true', text: '正确' },
        { key: 'false', text: '错误' },
      ];
    }
    return item.options.map((text, index) => ({ key: 'ABCDE'[index], text }));
  }

  function optionClass(item, key, selected, submitted) {
    const correct = new Set(correctKeys(item));
    const selectedSet = new Set(selected);
    if (!submitted) {
      return selectedSet.has(key) ? ' selected' : '';
    }
    if (correct.has(key)) {
      return selectedSet.has(key) ? ' correct' : ' missed';
    }
    return selectedSet.has(key) ? ' wrong' : '';
  }

  function isFullyCorrect(item, selected) {
    const correct = new Set(correctKeys(item));
    const chosen = new Set(selected);
    if (correct.size !== chosen.size) return false;
    for (const key of correct) if (!chosen.has(key)) return false;
    return true;
  }

  /* ------------------------------------------------------------------------
     State
     ------------------------------------------------------------------------ */

  function defaultState() {
    return {
      version: 1,
      xp: 0,
      streak: 0,
      lastStudyDate: null,
      bestCombo: 0,
      daily: { date: dateKey(), ids: [], correct: 0 },
      progress: {},
      wrong: {},
      bookmarks: [],
      essays: {},
      achievements: {},
      sessions: [],
    };
  }

  function loadState() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORE_KEY));
      if (!parsed || parsed.version !== 1) return defaultState();
      const merged = { ...defaultState(), ...parsed };
      merged.daily = { ...defaultState().daily, ...(parsed.daily || {}) };
      merged.progress = parsed.progress || {};
      merged.wrong = parsed.wrong || {};
      merged.bookmarks = Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [];
      merged.essays = parsed.essays || {};
      merged.achievements = parsed.achievements || {};
      merged.sessions = Array.isArray(parsed.sessions) ? parsed.sessions : [];
      if (merged.daily.date !== dateKey()) {
        merged.daily = { date: dateKey(), ids: [], correct: 0 };
      }
      return merged;
    } catch (error) {
      return defaultState();
    }
  }

  let state = loadState();
  let quiz = null;
  let timerId = null;
  let recallMode = false;
  let revealedKnowledge = new Set();
  let mistakeTab = 'open';
  let lastRenderedRoute = null;

  function saveState() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch (error) {
      // localStorage can fail in private mode; the app remains usable in memory.
    }
  }

  function ensureDaily() {
    if (!state.daily || state.daily.date !== dateKey()) {
      state.daily = { date: dateKey(), ids: [], correct: 0 };
    }
    return state.daily;
  }

  function effectiveStreak() {
    if (!state.lastStudyDate) return 0;
    if (state.lastStudyDate === dateKey() || state.lastStudyDate === yesterdayKey()) {
      return state.streak || 0;
    }
    return 0;
  }

  function levelInfo(xp = state.xp) {
    let index = 0;
    for (let i = 0; i < LEVELS.length; i += 1) {
      if (xp >= LEVELS[i].min) index = i;
    }
    const current = LEVELS[index];
    const next = LEVELS[index + 1] || null;
    const progress = next
      ? Math.min(100, Math.max(0, ((xp - current.min) / (next.min - current.min)) * 100))
      : 100;
    return {
      index,
      name: current.name,
      next,
      progress,
      label: `Lv.${index + 1}`,
    };
  }

  function getStats() {
    const progressEntries = Object.entries(state.progress).filter(([id]) => itemMap.has(id));
    let attempts = 0;
    let correct = 0;
    for (const [, value] of progressEntries) {
      attempts += value.attempts || 0;
      correct += value.correct || 0;
    }
    const masteredIds = progressEntries.filter(([, value]) => (value.correct || 0) > 0).map(([id]) => id);
    const masteredSingles = masteredIds.filter((id) => itemMap.get(id)?.type === 'single').length;
    const hotMastered = masteredIds.filter((id) => itemMap.get(id)?.hot).length;
    const unresolved = Object.values(state.wrong).filter((entry) => entry && !entry.resolved && itemMap.has(entry.id)).length;
    const resolved = Object.values(state.wrong).filter((entry) => entry && entry.resolved && itemMap.has(entry.id)).length;
    const anyChapterComplete = data.chapters.some((chapter) => {
      const ids = chapter.questions;
      return ids.length > 0 && ids.every((id) => (state.progress[id]?.correct || 0) > 0);
    });
    return {
      attempts,
      correct,
      accuracy: attempts ? correct / attempts : 0,
      masteredIds,
      masteredSingles,
      hotMastered,
      unresolved,
      resolved,
      anyChapterComplete,
      bookmarks: state.bookmarks.filter((id) => itemMap.has(id)).length,
      daily: ensureDaily(),
    };
  }

  function chapterStats(chapter) {
    const total = chapter.questions.length;
    let mastered = 0;
    let attempts = 0;
    let correct = 0;
    for (const id of chapter.questions) {
      const progress = state.progress[id];
      if (progress) {
        if ((progress.correct || 0) > 0) mastered += 1;
        attempts += progress.attempts || 0;
        correct += progress.correct || 0;
      }
    }
    return {
      total,
      mastered,
      attempts,
      correct,
      accuracy: attempts ? correct / attempts : 0,
      complete: total > 0 && mastered === total,
    };
  }

  function showToast(message) {
    if (!toastRoot) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `${icon('sparkles')}<span>${esc(message)}</span>`;
    toastRoot.appendChild(toast);
    setTimeout(() => {
      toast.classList.add('is-leaving');
      setTimeout(() => toast.remove(), 260);
    }, 2500);
  }

  function unlockAchievement(id, title) {
    if (!ACHIEVEMENTS.some((achievement) => achievement.id === id)) return;
    if (state.achievements[id]) return;
    state.achievements[id] = Date.now();
    saveState();
    showToast(`成就解锁 · ${title}`);
  }

  function checkAchievements() {
    const stats = getStats();
    if (stats.attempts >= 1) unlockAchievement('first', '初次出手');
    if (stats.hotMastered >= 10) unlockAchievement('hot10', '高频捕手');
    if (quiz && quiz.combo >= 5) unlockAchievement('combo5', '连对5题');
    if (stats.anyChapterComplete) unlockAchievement('chapter', '章节通关');
    if (stats.daily.ids.length >= DAILY_GOAL) unlockAchievement('goal', '今日达标');
  }

  function updateStreak() {
    const today = dateKey();
    if (state.lastStudyDate === today) return;
    state.streak = state.lastStudyDate === yesterdayKey() ? Math.max(1, state.streak || 0) + 1 : 1;
    state.lastStudyDate = today;
  }

  function recordAnswer(item, correct) {
    const previous = state.progress[item.id] || { attempts: 0, correct: 0, wrongCount: 0 };
    previous.attempts = (previous.attempts || 0) + 1;
    if (correct) previous.correct = (previous.correct || 0) + 1;
    previous.lastCorrect = correct;
    previous.lastAt = Date.now();
    previous.wrongCount = previous.wrongCount || 0;
    state.progress[item.id] = previous;

    const daily = ensureDaily();
    if (!daily.ids.includes(item.id)) {
      daily.ids.push(item.id);
      if (correct) daily.correct += 1;
    }

    if (correct) {
      if (state.wrong[item.id]) {
        state.wrong[item.id].resolved = true;
        state.wrong[item.id].resolvedAt = Date.now();
      }
    } else {
      const wrong = state.wrong[item.id] || {
        id: item.id,
        wrongCount: 0,
        resolved: false,
      };
      wrong.wrongCount = (wrong.wrongCount || 0) + 1;
      wrong.lastWrongAt = Date.now();
      wrong.resolved = false;
      previous.wrongCount = (previous.wrongCount || 0) + 1;
      state.wrong[item.id] = wrong;
    }

    updateStreak();
    const gain = correct ? 10 : 2;
    state.xp += gain;
    checkAchievements();
    saveState();
    return gain;
  }

  function toggleBookmark(id) {
    if (!itemMap.has(id)) return;
    const index = state.bookmarks.indexOf(id);
    const wasBookmarked = index >= 0;
    if (wasBookmarked) state.bookmarks.splice(index, 1);
    else state.bookmarks.push(id);
    saveState();
    showToast(wasBookmarked ? '已取消收藏' : '已加入收藏');
    render({ preserveScroll: true });
  }

  function resetProgress() {
    if (!window.confirm('确定要清空所有学习记录吗？该操作无法撤销。')) return;
    state = defaultState();
    saveState();
    quiz = null;
    clearTimer();
    const dialog = document.getElementById('aboutDialog');
    if (dialog && dialog.open) dialog.close();
    openRoute('home');
    showToast('学习记录已重置');
  }

  /* ------------------------------------------------------------------------
     Small shared render helpers
     ------------------------------------------------------------------------ */

  function greeting() {
    const hour = new Date().getHours();
    if (hour < 6) return '夜深了';
    if (hour < 12) return '早上好';
    if (hour < 18) return '下午好';
    return '晚上好';
  }

  function chapterCards() {
    return data.chapters.map((chapter) => {
      const stats = chapterStats(chapter);
      const width = stats.total ? Math.round((stats.mastered / stats.total) * 100) : 0;
      return `
        <button type="button" class="chapter-card" data-action="start-chapter" data-chapter="${chapter.id}" style="--accent:${chapter.accent}" aria-label="开始${esc(chapter.label)}·${esc(chapter.title)}">
          <div class="chapter-top">
            <span class="chapter-no">CHAPTER ${chapter.num}</span>
            ${stats.complete
              ? `<span class="chapter-status is-complete">${icon('check')} 已通关</span>`
              : `<span class="chapter-status">${stats.mastered}/${stats.total}</span>`}
          </div>
          <h3 class="chapter-title">${esc(chapter.title)}</h3>
          <p class="chapter-desc">${esc(chapter.blurb)}</p>
          <div class="chapter-progress"><span style="width:${width}%"></span></div>
          <div class="chapter-footer">
            <span><strong>${stats.mastered}</strong>/${stats.total} 掌握</span>
            <span class="chapter-action">开始 ${icon('arrow')}</span>
          </div>
        </button>`;
    }).join('');
  }

  function chapterRows() {
    return data.chapters.map((chapter) => {
      const stats = chapterStats(chapter);
      return `
        <button type="button" class="chapter-row" data-action="start-chapter" data-chapter="${chapter.id}" aria-label="刷${esc(chapter.title)}">
          <span class="chapter-no" style="background:${chapter.accent}22">${chapter.num}</span>
          <span>
            <span class="chapter-row-title">${esc(chapter.title)}</span>
            <span class="chapter-row-meta">${stats.mastered}/${stats.total} 掌握 · ${stats.complete ? '已通关' : '继续推进'}</span>
          </span>
          <span class="chapter-row-arrow">${icon('arrow')}</span>
        </button>`;
    }).join('');
  }

  function renderNav(route, stats) {
    return NAV_ITEMS.map((item) => {
      const active = item.route === route;
      const badge = item.route === 'mistakes' && stats.unresolved
        ? `<span class="nav-badge">${stats.unresolved}</span>`
        : '';
      return `<a class="nav-link ${active ? 'is-active' : ''}" href="#/${item.route}" data-route="${item.route}" ${active ? 'aria-current="page"' : ''}>
        <span class="nav-icon">${icon(item.icon)}</span>
        <span>${item.label}</span>
        ${badge}
      </a>`;
    }).join('');
  }

  function renderMobileNav(route, stats) {
    return NAV_ITEMS.map((item) => {
      const active = item.route === route;
      return `<a class="mobile-nav-link ${active ? 'is-active' : ''}" href="#/${item.route}" data-route="${item.route}">
        ${icon(item.icon)}
        <span>${item.label}${item.route === 'mistakes' && stats.unresolved ? ` · ${stats.unresolved}` : ''}</span>
      </a>`;
    }).join('');
  }

  function renderAboutDialog() {
    const stats = data.meta.stats;
    const note = data.meta.dataNote;
    return `
      <dialog id="aboutDialog" aria-labelledby="aboutTitle">
        <div class="about-card">
          <div class="about-head">
            <div>
              <span class="eyebrow" style="color:rgba(251,247,237,.5)">SOURCE NOTE</span>
              <h2 id="aboutTitle">关于这套题库</h2>
              <p>${esc(data.meta.subtitle)} · v${esc(data.meta.version)}</p>
            </div>
            <button class="icon-btn" type="button" data-action="close-about" aria-label="关闭">${icon('x')}</button>
          </div>
          <div class="about-body">
            <div class="about-stats">
              <div class="about-stat"><strong>${stats.single}</strong><span>学习通单选原题</span></div>
              <div class="about-stat"><strong>${note.filledAnswerCount}</strong><span>补全答案</span></div>
              <div class="about-stat"><strong>${stats.multi}</strong><span>提纲改编多选</span></div>
              <div class="about-stat"><strong>${stats.judgment}</strong><span>提纲改编判断</span></div>
            </div>
            <div class="about-columns">
              <div>
                <h3>答案与整理</h3>
                <ul>${note.methods.slice(0, 4).map((method) => `<li>${esc(method)}</li>`).join('')}</ul>
              </div>
              <div>
                <h3>使用说明</h3>
                <p>单选题来自《生物化学学习通题库》；多选、判断、例题和大题根据《25级生物复习提纲》整理。多选与判断为题型补充，不是学习通原题。</p>
                <p>学习进度、错题本、收藏和自评只保存在当前浏览器的 localStorage 中，不会上传到网络。</p>
                <p>题库中有 3 道题表述不够严谨，已在题目里显式标记；考试请优先以任课教师口径为准。</p>
              </div>
            </div>
            <div class="about-note">
              原题库共 120 道单选：80 道带有“正确答案”，40 道只有“我的答案”。后 40 道已根据教材和复习提纲补全，并对明显的 OCR/笔误做了修正。你可以把它当作复习工具，但不要用它替代课堂笔记和老师强调的内容。
            </div>
            <div class="about-note">
              多选/判断题来源：${esc(stats.hotTotal)} 道题带有高频标记；25 条应会知识点、10 个专题、18 个必背数字、2 道综合论述、12 道基础例题均来自提纲整理。
            </div>
            <div class="about-actions">
              <a class="btn btn-primary btn-small" href="生物化学期末冲刺手册.pdf" target="_blank" rel="noopener">${icon('bookOpen')} 打开打印版手册</a>
              <button class="btn btn-ghost btn-small" type="button" data-action="go-errata">${icon('info')} 查看争议题</button>
              <button class="btn btn-ghost btn-small danger-link" type="button" data-action="reset-progress">重置全部进度</button>
            </div>
          </div>
        </div>
      </dialog>`;
  }

  function renderShell(content, route, animate = true) {
    const stats = getStats();
    const level = levelInfo();
    return `
      <div class="app-shell">
        <aside class="sidebar">
          <button class="brand" type="button" data-route="home" aria-label="返回首页">
            ${brandMark()}
            <span>
              <span class="brand-name">生化航线</span>
              <span class="brand-sub">Biochem Path</span>
            </span>
          </button>
          <nav class="nav" aria-label="主导航">
            <div class="nav-label">Study Deck</div>
            ${renderNav(route, stats)}
          </nav>
          <div class="sidebar-bottom">
            <div class="sidebar-card">
              <span class="eyebrow">Last Mile</span>
              <h3>先背这两条链</h3>
              <p>饥饿 → 酮症 → 再喂养；HGPRT → 尿酸 → 痛风。</p>
              <button class="btn btn-coral btn-wide btn-small" type="button" data-route="essays">去背大题 ${icon('arrow')}</button>
              <div class="sidebar-level"><span>当前等级</span><strong>${level.label} ${level.name}</strong></div>
            </div>
            <button class="sidebar-about" type="button" data-action="open-about">${icon('info')} 题库说明与数据</button>
          </div>
        </aside>

        <header class="mobile-top">
          <button class="mobile-brand" type="button" data-route="home" aria-label="返回首页">
            ${brandMark()}<span>生化航线</span>
          </button>
          <div class="mobile-top-right">
            <span class="mobile-xp">${icon('sparkles')} ${state.xp}</span>
            <button class="icon-btn" type="button" data-action="open-about" aria-label="题库说明">${icon('info')}</button>
          </div>
        </header>

        <main class="main">
          <div class="page ${animate ? '' : 'no-anim'}">${content}</div>
        </main>

        <nav class="mobile-nav" aria-label="移动端主导航">
          ${renderMobileNav(route, stats)}
        </nav>
      </div>
      ${renderAboutDialog()}`;
  }

  /* ------------------------------------------------------------------------
     Home
     ------------------------------------------------------------------------ */

  function renderHome() {
    const stats = getStats();
    const daily = ensureDaily();
    const count = daily.ids.length;
    const dailyDone = count >= DAILY_GOAL;
    const ringPercent = Math.min(100, (count / DAILY_GOAL) * 100);
    const resolvedToday = Object.values(state.wrong).some((wrong) => wrong && wrong.resolvedAt && dateKey(new Date(wrong.resolvedAt)) === dateKey());
    const recent = state.sessions.slice(0, 3);
    const level = levelInfo();
    const achievements = ACHIEVEMENTS.map((achievement) => {
      const unlocked = Boolean(state.achievements[achievement.id]);
      return `<div class="achievement ${unlocked ? '' : 'locked'}" title="${esc(achievement.desc)}">
        <span class="achievement-icon">${icon(achievement.icon)}</span>
        <span class="achievement-name">${achievement.title}<small>${unlocked ? '已解锁' : '未解锁'}</small></span>
      </div>`;
    }).join('');

    return `
      <div class="page-head">
        <div class="page-head-copy">
          <span class="eyebrow">2025级 · 生物化学期末</span>
          <h1 class="display">${greeting()}，研究员<span class="accent-dot">.</span></h1>
          <p class="lede">把零散的酶、底物和代谢物串成一张网。今天先拿下 10 道题——不用等“准备好”。</p>
        </div>
        <div class="page-head-actions">
          <button class="btn btn-ghost btn-small" type="button" data-action="open-about">${icon('info')} 整理说明</button>
          <a class="btn btn-ghost btn-small" href="生物化学期末冲刺手册.pdf" target="_blank" rel="noopener">${icon('bookOpen')} 打印版手册</a>
        </div>
      </div>

      <section class="hero" aria-labelledby="heroTitle">
        <svg class="hero-orbit" viewBox="0 0 640 430" aria-hidden="true">
          <path d="M30 350C150 300 130 150 290 190S465 325 600 105" fill="none" stroke="#f5efe2" stroke-width="1.6" stroke-dasharray="5 8"/>
          <path d="M130 360C260 310 250 250 370 250S505 200 575 185" fill="none" stroke="#ff6b4a" stroke-width="1.2" stroke-dasharray="3 7"/>
          <circle cx="292" cy="190" r="8" fill="#f4c64e"/>
          <circle cx="292" cy="190" r="18" fill="none" stroke="#f4c64e" stroke-width="1"/>
          <circle cx="463" cy="250" r="5" fill="#ff6b4a"/>
          <circle cx="575" cy="185" r="7" fill="#f5efe2"/>
          <circle cx="130" cy="360" r="6" fill="#ff6b4a"/>
          <text x="315" y="184" fill="#f5efe2" font-size="12" font-family="Avenir Next, sans-serif" opacity=".74">AcCoA</text>
          <text x="480" y="255" fill="#f5efe2" font-size="11" font-family="Avenir Next, sans-serif" opacity=".55">TCA</text>
          <text x="590" y="178" fill="#f5efe2" font-size="11" font-family="Avenir Next, sans-serif" opacity=".55">ATP</text>
        </svg>
        <div class="hero-copy">
          <span class="hero-kicker">Final Sprint / 期末冲刺</span>
          <h2 id="heroTitle">把代谢通路，<br><em>走成自己的通关路线。</em></h2>
          <p>120 道学习通原题已经就位。40 道原本没有答案的题也已补全，再把 10 个高分多选专题和 2 道综合论述打包进来。</p>
          <div class="hero-chips">
            <span class="chip"><strong>120</strong> 道原题</span>
            <span class="chip"><strong>40</strong> 道答案补全</span>
            <span class="chip"><strong>${data.meta.stats.singleHot}</strong> 道高频标记</span>
            <span class="chip"><strong>2</strong> 道综合论述</span>
          </div>
          <div class="hero-actions">
            <button class="btn btn-coral" type="button" data-action="start-daily">${icon('play')} ${dailyDone ? '再练一组 10 题' : '开始今日 10 题'}</button>
            <button class="btn btn-outline-light" type="button" data-action="start-random">随机 20 题 ${icon('arrow')}</button>
          </div>
        </div>

        <div class="mission-panel" aria-label="今日任务">
          <div class="mission-top"><span>今日任务</span><span>DAILY 10</span></div>
          <div class="mission-overline">
            <strong>${dailyDone ? '已达标' : '还差一点'}</strong>
            <span>${dailyDone ? 'DONE' : 'KEEP GOING'}</span>
          </div>
          <div class="ring-wrap">
            <div class="ring" style="--p:${ringPercent}">
              <div class="ring-value">${count}<small>/10</small></div>
              <span class="ring-caption">questions</span>
            </div>
          </div>
          <p class="mission-copy">${dailyDone ? '今天的基本盘已经稳了。想再走一轮，就继续刷。' : '先完成 10 道，再决定是刷章节还是背大题。'}</p>
          <div class="mission-steps">
            <div class="mission-step ${dailyDone ? 'is-done' : ''}"><span class="step-dot">${dailyDone ? '✓' : '1'}</span>完成 10 道题</div>
            <div class="mission-step ${daily.correct >= 7 ? 'is-done' : ''}"><span class="step-dot">${daily.correct >= 7 ? '✓' : '2'}</span>答对至少 7 道</div>
            <div class="mission-step ${resolvedToday ? 'is-done' : ''}"><span class="step-dot">${resolvedToday ? '✓' : '3'}</span>回看 1 道错题</div>
          </div>
        </div>
      </section>

      <div class="stat-row">
        <div class="stat-card">
          <span class="stat-icon mint">${icon('bookOpen')}</span>
          <div><div class="stat-label">已掌握原题</div><div class="stat-value">${stats.masteredSingles}<small> / 120</small></div></div>
        </div>
        <div class="stat-card">
          <span class="stat-icon blue">${icon('target')}</span>
          <div><div class="stat-label">总正确率</div><div class="stat-value">${stats.attempts ? Math.round(stats.accuracy * 100) : '—'}<small>${stats.attempts ? '%' : ''}</small></div></div>
        </div>
        <div class="stat-card">
          <span class="stat-icon coral">${icon('flame')}</span>
          <div><div class="stat-label">连续学习</div><div class="stat-value">${effectiveStreak()}<small> 天</small></div></div>
        </div>
        <div class="stat-card">
          <span class="stat-icon">${icon('sparkles')}</span>
          <div><div class="stat-label">实验积分</div><div class="stat-value">${state.xp}<small> XP</small></div></div>
        </div>
      </div>

      <div class="dashboard-grid">
        <section>
          <div class="section-head">
            <div class="section-head-copy">
              <h2 class="section-title">章节作战图</h2>
              <p class="section-note">12 章 · 每章 10 道原题 · 点击直接开刷</p>
            </div>
            <button class="section-link" type="button" data-route="practice">全部模式 ${icon('arrow')}</button>
          </div>
          <div class="chapter-grid">${chapterCards()}</div>
        </section>

        <aside class="side-col">
          <div class="aside-card">
            <h3 class="aside-card-title">冲刺清单 <span>SPRINT</span></h3>
            <div class="sprint-list">
              <button class="sprint-item" type="button" data-action="start-multi">
                <span class="sprint-icon">${icon('layers')}</span>
                <span class="sprint-copy"><span class="sprint-title">高分多选 · 10 专题</span><span class="sprint-meta">考试抽 5 道 · 每道 2 分</span></span>
                <span class="sprint-arrow">${icon('arrow')}</span>
              </button>
              <button class="sprint-item" type="button" data-route="essays">
                <span class="sprint-icon">${icon('pen')}</span>
                <span class="sprint-copy"><span class="sprint-title">综合论述 · 二选一</span><span class="sprint-meta">15 分 · 先背因果链</span></span>
                <span class="sprint-arrow">${icon('arrow')}</span>
              </button>
              <button class="sprint-item" type="button" data-action="go-numbers">
                <span class="sprint-icon">${icon('star')}</span>
                <span class="sprint-copy"><span class="sprint-title">数字必背 · 18 个</span><span class="sprint-meta">3.6 / 0.54 / 10 / 3.4 ...</span></span>
                <span class="sprint-arrow">${icon('arrow')}</span>
              </button>
              <button class="sprint-item" type="button" data-action="go-examples">
                <span class="sprint-icon">${icon('bookOpen')}</span>
                <span class="sprint-copy"><span class="sprint-title">基础例题 · 12 道</span><span class="sprint-meta">例 11、12 是重点</span></span>
                <span class="sprint-arrow">${icon('arrow')}</span>
              </button>
            </div>
          </div>

          <div class="aside-card">
            <h3 class="aside-card-title">研究徽章 <span>${Object.keys(state.achievements).length} / ${ACHIEVEMENTS.length}</span></h3>
            <div class="achievement-grid">${achievements}</div>
            <div class="sidebar-level" style="margin-top:12px;border-color:var(--line);color:var(--muted)"><span>当前等级</span><strong style="color:var(--ink)">${level.label} ${level.name}</strong></div>
          </div>

          ${recent.length ? `<div class="aside-card">
            <h3 class="aside-card-title">最近练习 <span>RECENT</span></h3>
            <div class="recent-list">
              ${recent.map((session) => `<div class="recent-item"><span>${esc(session.title)}</span><strong>${session.correct}/${session.total}</strong></div>`).join('')}
            </div>
          </div>` : ''}

          <div class="notice">
            ${icon('info')}
            <span>学习通原题有 3 道表述不够严谨，已标记，不篡改你的课堂口径。</span>
            <button type="button" data-action="open-about">查看说明</button>
          </div>
        </aside>
      </div>`;
  }

  /* ------------------------------------------------------------------------
     Practice
     ------------------------------------------------------------------------ */

  function renderPractice() {
    const stats = getStats();
    const dailyCount = ensureDaily().ids.length;
    return `
      <div class="page-head">
        <div class="page-head-copy">
          <span class="eyebrow">Practice / 训练模式</span>
          <h1 class="display">选一个节奏，<br>开始跑。</h1>
          <p class="lede">章节打底、随机混合、限时模拟，或者只清理错题。每个模式都会记录到你的掌握度里。</p>
        </div>
        <div class="page-head-actions">
          <span class="chip chip-sun"><strong>${dailyCount}</strong> / 10 今日任务</span>
          <span class="chip">${stats.unresolved} 道错题待复习</span>
        </div>
      </div>

      <section aria-labelledby="modeTitle">
        <div class="section-head" style="margin-top:0">
          <div class="section-head-copy">
            <h2 class="section-title" id="modeTitle">训练模式</h2>
            <p class="section-note">一次只选一个模式，练完再换。</p>
          </div>
        </div>
        <div class="mode-grid">
          <button class="mode-card is-primary" type="button" data-action="start-daily">
            <span class="mode-icon">${icon('sun')}</span>
            <span class="mode-copy"><span class="mode-title">今日 10 题</span><span class="mode-desc">高频优先，随机补齐。先完成今天的基本盘。</span><span class="mode-meta">${icon('clock')} 约 5 分钟 · ${dailyCount}/10 已完成</span></span>
            <span class="mode-arrow">${icon('arrow')}</span>
          </button>
          <button class="mode-card is-dark" type="button" data-action="start-mock">
            <span class="mode-icon">${icon('clipboard')}</span>
            <span class="mode-copy"><span class="mode-title">客观题模拟</span><span class="mode-desc">20 单选 + 5 多选 + 10 判断，40 分制。</span><span class="mode-meta">${icon('timer')} 35 分钟 · 35 题</span></span>
            <span class="mode-arrow">${icon('arrow')}</span>
          </button>
          <button class="mode-card" type="button" data-action="start-timed">
            <span class="mode-icon coral">${icon('timer')}</span>
            <span class="mode-copy"><span class="mode-title">限时挑战</span><span class="mode-desc">15 道单选，倒计时 10 分钟。</span><span class="mode-meta">${icon('clock')} 速度训练</span></span>
            <span class="mode-arrow">${icon('arrow')}</span>
          </button>
          <button class="mode-card" type="button" data-action="start-random">
            <span class="mode-icon mint">${icon('shuffle')}</span>
            <span class="mode-copy"><span class="mode-title">随机 20 题</span><span class="mode-desc">从 12 章单选题池中随机抽 20 道。</span><span class="mode-meta">${icon('layers')} 覆盖全部章节</span></span>
            <span class="mode-arrow">${icon('arrow')}</span>
          </button>
          <button class="mode-card" type="button" data-action="start-multi">
            <span class="mode-icon violet">${icon('layers')}</span>
            <span class="mode-copy"><span class="mode-title">高分多选</span><span class="mode-desc">十个高频专题，按考试“五选”逻辑练。</span><span class="mode-meta">${icon('checkSquare')} 10 道 · 多选</span></span>
            <span class="mode-arrow">${icon('arrow')}</span>
          </button>
          <button class="mode-card" type="button" data-action="start-judgment">
            <span class="mode-icon blue">${icon('checkSquare')}</span>
            <span class="mode-copy"><span class="mode-title">易考判断</span><span class="mode-desc">从 25 条应会知识点提炼的 10 道判断。</span><span class="mode-meta">${icon('clipboard')} 10 道 · 判断</span></span>
            <span class="mode-arrow">${icon('arrow')}</span>
          </button>
          <button class="mode-card" type="button" data-action="start-wrong">
            <span class="mode-icon coral">${icon('rotate')}</span>
            <span class="mode-copy"><span class="mode-title">错题重练</span><span class="mode-desc">只练当前还没掌握的错题。</span><span class="mode-meta">${icon('target')} ${stats.unresolved} 道待复习</span></span>
            <span class="mode-arrow">${icon('arrow')}</span>
          </button>
          <button class="mode-card" type="button" data-action="start-bookmarks">
            <span class="mode-icon">${icon('bookmark')}</span>
            <span class="mode-copy"><span class="mode-title">收藏夹</span><span class="mode-desc">重刷你在题干旁点过星标的题。</span><span class="mode-meta">${icon('star')} ${stats.bookmarks} 道已收藏</span></span>
            <span class="mode-arrow">${icon('arrow')}</span>
          </button>
        </div>
      </section>

      <section aria-labelledby="chapterModeTitle">
        <div class="section-head">
          <div class="section-head-copy">
            <h2 class="section-title" id="chapterModeTitle">按章节刷</h2>
            <p class="section-note">每章 10 道 · 按题目顺序走完一遍</p>
          </div>
        </div>
        <div class="chapter-list">${chapterRows()}</div>
      </section>

      <div class="practice-note">
        ${icon('info')}
        <span>桌面端可用 <kbd class="kbd">A</kbd>–<kbd class="kbd">E</kbd> 选择选项，<kbd class="kbd">Enter</kbd> 提交，<kbd class="kbd">Esc</kbd> 退出本轮；判断道用 <kbd class="kbd">1</kbd>/<kbd class="kbd">2</kbd>。</span>
      </div>`;
  }
  /* ------------------------------------------------------------------------
     Mistakes
     ------------------------------------------------------------------------ */

  function renderMistakeItem(entry) {
    const item = itemMap.get(entry.id);
    if (!item) return '';
    const bookmarked = state.bookmarks.includes(entry.id);
    const resolved = Boolean(entry.resolved);
    return `
      <article class="mistake-item">
        <div class="mistake-head">
          <div class="mistake-main">
            <div class="mistake-meta">
              <span class="chip">${esc(itemChapterLabel(item))}</span>
              <span>${typeLabel(item.type)}</span>
              <span>错 ${entry.wrongCount || 0} 次</span>
              <span>${formatRelative(entry.lastWrongAt)}</span>
              ${resolved ? '<span class="chip chip-mint">已掌握</span>' : ''}
            </div>
            <h3 class="mistake-item-title">${esc(item.stem)}</h3>
          </div>
          <button class="icon-btn ${bookmarked ? 'is-active' : ''}" type="button" data-action="toggle-bookmark" data-id="${item.id}" aria-label="${bookmarked ? '取消收藏' : '收藏'}">${icon('bookmark')}</button>
        </div>
        <div class="mistake-tools">
          <button class="btn btn-ghost btn-small" type="button" data-action="retry-item" data-id="${item.id}">${icon('rotate')} ${resolved ? '再练一次' : '重做这道'}</button>
        </div>
        <details class="details" data-details-id="mistake-${item.id}">
          <summary>查看答案与解析</summary>
          <div class="answer-body">
            <div class="answer-correct">${icon('check')} 正确答案：${esc(answerText(item))}</div>
            <p>${esc(item.explanation)}</p>
            ${item.flag ? `<div class="flag">${icon('info')}<span>${esc(item.flag)}</span></div>` : ''}
          </div>
        </details>
      </article>`;
  }

  function renderMistakes() {
    const entries = Object.values(state.wrong)
      .filter((entry) => entry && itemMap.has(entry.id))
      .sort((a, b) => (b.lastWrongAt || 0) - (a.lastWrongAt || 0));
    const openEntries = entries.filter((entry) => !entry.resolved);
    const resolvedEntries = entries.filter((entry) => entry.resolved);
    const current = mistakeTab === 'resolved' ? resolvedEntries : openEntries;
    const stats = getStats();

    return `
      <div class="page-head">
        <div class="page-head-copy">
          <span class="eyebrow">Review / 错题本</span>
          <h1 class="display">把“错”<br>变成“会”。</h1>
          <p class="lede">错题不是收藏品。每答对一次，它就会从待复习移进“已掌握”；没清掉之前，它会一直提醒你。</p>
        </div>
        <div class="page-head-actions">
          <button class="btn btn-primary btn-small" type="button" data-action="start-wrong">${icon('rotate')} 全部重练</button>
        </div>
      </div>

      <div class="mistake-summary">
        <div class="summary-card"><span class="summary-label">待攻克</span><div class="summary-value">${openEntries.length}<small> 道</small></div></div>
        <div class="summary-card"><span class="summary-label">已掌握</span><div class="summary-value">${resolvedEntries.length}<small> 道</small></div></div>
        <div class="summary-card"><span class="summary-label">收藏</span><div class="summary-value">${stats.bookmarks}<small> 道</small></div></div>
      </div>

      <div class="segmented" role="tablist" aria-label="错题筛选">
        <button class="segment ${mistakeTab === 'open' ? 'is-active' : ''}" type="button" data-action="mistake-tab" data-tab="open">待复习 · ${openEntries.length}</button>
        <button class="segment ${mistakeTab === 'resolved' ? 'is-active' : ''}" type="button" data-action="mistake-tab" data-tab="resolved">已掌握 · ${resolvedEntries.length}</button>
      </div>

      ${current.length
        ? `<div class="mistake-list">${current.map(renderMistakeItem).join('')}</div>`
        : `<div class="empty-state" style="margin-top:16px">
            ${emptyArt()}
            <h3>${mistakeTab === 'open' ? '错题本很干净' : '还没有已掌握的错题'}</h3>
            <p>${mistakeTab === 'open' ? '去练一组题吧。答错的题会自动进来，答对后就能在这里看到它们被“消掉”。' : '把待复习的错题答对，或在这里点“再练一次”，它们会慢慢搬进来。'}</p>
            <button class="btn btn-primary btn-small" type="button" data-route="practice">${icon('beaker')} 去练题</button>
          </div>`}`;
  }

  /* ------------------------------------------------------------------------
     Review
     ------------------------------------------------------------------------ */

  function renderKnowledge() {
    return data.knowledge.map((group) => {
      const items = group.items.map((item) => {
        const masked = recallMode && !revealedKnowledge.has(item.n);
        return `<li class="kp-item ${masked ? 'is-masked' : ''}">
          <span class="kp-no">${esc(item.n)}</span>
          ${recallMode
            ? `<button class="kp-text kp-reveal" type="button" data-action="reveal-kp" data-n="${esc(item.n)}">${esc(item.text)}</button>`
            : `<span class="kp-text">${esc(item.text)}</span>`}
        </li>`;
      }).join('');
      return `<article class="kp-group">
        <div class="kp-group-head">
          <div><h3 class="kp-group-title">${esc(group.title)}</h3><p class="kp-group-sub">${esc(group.subtitle)}</p></div>
          <span class="kp-group-count">${group.items.length} 条</span>
        </div>
        <ul class="kp-list">${items}</ul>
      </article>`;
    }).join('');
  }

  function renderReview() {
    const topics = data.topics.map((topic) => `
      <article class="topic-card">
        <div class="topic-head"><span class="topic-no">${topic.no}</span><span class="topic-tag">${esc(topic.tag)}</span></div>
        <h3 class="topic-title">${esc(topic.title)}</h3>
        <p class="topic-summary">${esc(topic.summary)}</p>
        <ul class="topic-points">${topic.points.map((point) => `<li>${esc(point)}</li>`).join('')}</ul>
      </article>`).join('');

    const numbers = data.numbers.map((number) => `
      <div class="number-card">
        <div class="number-value">${esc(number.value)}<small>${esc(number.unit)}</small></div>
        <div class="number-label">${esc(number.label)}</div>
        <div class="number-note">${esc(number.note)}</div>
      </div>`).join('');

    const confusions = data.confusions.map((group) => `
      <article class="confusion-card">
        <h3 class="confusion-group-title">${esc(group.group)}</h3>
        ${group.items.map((item) => `<div class="confusion-item"><span class="confusion-topic">${esc(item.topic)}</span><span class="confusion-fact">${esc(item.fact)}</span></div>`).join('')}
      </article>`).join('');

    const priorities = data.priorities.map((priority) => `
      <article class="priority-card">
        <h3 class="priority-title">${esc(priority.title)}</h3>
        <span class="priority-level">${esc(priority.level)}</span>
        <ul class="priority-list">${priority.items.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>
      </article>`).join('');

    const errata = data.errata.map((entry) => `
      <article class="erratum">
        <div><h3 class="erratum-title">${esc(entry.title)}</h3><p class="erratum-body">${esc(entry.body)}</p></div>
      </article>`).join('');

    return `
      <div class="page-head">
        <div class="page-head-copy">
          <span class="eyebrow">Review / 考点室</span>
          <h1 class="display">把书读薄，<br>把考点读准。</h1>
          <p class="lede">25 条应会知识点、10 个高分专题、18 个必背数字和 20 多条易混辨析。先遮住答案自测，再看解析。</p>
        </div>
        <div class="page-head-actions">
          <a class="btn btn-ghost btn-small" href="生物化学期末冲刺手册.pdf" target="_blank" rel="noopener">${icon('bookOpen')} 打印版手册</a>
        </div>
      </div>

      <div class="review-nav" aria-label="考点导航">
        <button class="review-chip" type="button" data-action="scroll-target" data-target="review-knowledge">25条应会</button>
        <button class="review-chip" type="button" data-action="scroll-target" data-target="review-topics">十大专题</button>
        <button class="review-chip" type="button" data-action="scroll-target" data-target="review-numbers">必背数字</button>
        <button class="review-chip" type="button" data-action="scroll-target" data-target="review-confusions">易混辨析</button>
        <button class="review-chip" type="button" data-action="scroll-target" data-target="review-priorities">背诵优先级</button>
        <button class="review-chip" type="button" data-action="scroll-target" data-target="review-errata">题库勘误</button>
      </div>

      <section class="review-section" id="review-knowledge">
        <div class="review-section-head">
          <div>
            <h2 class="review-section-title">25 条应会知识点</h2>
            <p class="review-section-note">按主题重新归类，编号保留提纲原号。适合用关键词自测。</p>
          </div>
          <button class="toggle-recall ${recallMode ? 'is-active' : ''}" type="button" data-action="toggle-recall">${icon('target')} ${recallMode ? '取消遮挡' : '遮住关键词'}</button>
        </div>
        <div class="knowledge-grid">${renderKnowledge()}</div>
      </section>

      <section class="review-section" id="review-topics">
        <div class="review-section-head">
          <div>
            <h2 class="review-section-title">十大高分专题</h2>
            <p class="review-section-note">多选通常从这 10 个专题里抽 5 个。每个都能独立复述，就稳了。</p>
          </div>
          <button class="section-link" type="button" data-action="start-multi">去刷 10 道多选 ${icon('arrow')}</button>
        </div>
        <div class="topics-grid">${topics}</div>
      </section>

      <section class="review-section" id="review-numbers">
        <div class="review-section-head">
          <div>
            <h2 class="review-section-title">数字必背</h2>
            <p class="review-section-note">这些数字适合填空题，也适合选择题里“一眼看出错”。</p>
          </div>
        </div>
        <div class="numbers-grid">${numbers}</div>
      </section>

      <section class="review-section" id="review-confusions">
        <div class="review-section-head">
          <div>
            <h2 class="review-section-title">高频易混辨析</h2>
            <p class="review-section-note">多选题最容易因为一个词丢分。看到“全部”“直接”“不需要”先停一下。</p>
          </div>
        </div>
        <div class="confusion-grid">${confusions}</div>
      </section>

      <section class="review-section" id="review-priorities">
        <div class="review-section-head">
          <div>
            <h2 class="review-section-title">背诵优先级</h2>
            <p class="review-section-note">时间不够时，先抓能默写的，再抓能辨析的，最后练因果链。</p>
          </div>
        </div>
        <div class="priority-grid">${priorities}</div>
      </section>

      <section class="review-section" id="review-errata">
        <div class="review-section-head">
          <div>
            <h2 class="review-section-title">题库勘误与说明</h2>
            <p class="review-section-note">原题尽量保留，只对明显笔误和表述争议做标记；考试口径优先问老师。</p>
          </div>
        </div>
        <div class="errata-list">${errata}</div>
      </section>

      <div class="notice" style="margin-top:28px">
        ${icon('info')}
        <span>多选题和判断题是根据提纲改编的题型补充；学习通原题只有 120 道单选。答案与纠错都可以在“题库说明”里查看。</span>
        <button type="button" data-action="open-about">查看说明</button>
      </div>`;
  }

  /* ------------------------------------------------------------------------
     Essays & worked examples
     ------------------------------------------------------------------------ */

  function renderSelfCheck(part) {
    const status = state.essays[part.id];
    return `<div class="self-check">
      <span class="self-check-label">自评</span>
      <button class="self-check-btn ${status === 'ok' ? 'is-ok' : ''}" type="button" data-action="essay-status" data-part="${part.id}" data-value="ok">能复述</button>
      <button class="self-check-btn ${status === 'weak' ? 'is-weak' : ''}" type="button" data-action="essay-status" data-part="${part.id}" data-value="weak">再看看</button>
    </div>`;
  }

  function renderEssay(essay) {
    const okCount = essay.parts.filter((part) => state.essays[part.id] === 'ok').length;
    const dots = essay.parts.map((part) => {
      const status = state.essays[part.id];
      return `<span class="progress-dot ${status === 'ok' ? 'is-ok' : status === 'weak' ? 'is-weak' : ''}"></span>`;
    }).join('');
    return `
      <article class="essay-card">
        <div class="essay-card-head">
          <div class="essay-kicker">${esc(essay.kicker)} <span class="essay-points">${esc(essay.points)}</span> <span>· ${esc(essay.tag)}</span></div>
          <h2 class="essay-title">${esc(essay.title)}</h2>
          <p class="essay-prompt">${esc(essay.prompt)}</p>
          <div class="memory">${icon('lightbulb')}<span><strong>先背这条链：</strong>${esc(essay.memory)}</span></div>
          <div class="essay-progress"><span>自评进度</span><span class="essay-progress-dots">${dots}</span><span>${okCount}/${essay.parts.length} 能复述</span></div>
        </div>
        <div class="essay-parts">
          ${essay.parts.map((part) => `
            <section class="essay-part">
              <div class="essay-part-head">
                <div><h3 class="essay-part-title">${esc(part.title)}</h3><p class="essay-part-question">${esc(part.question)}</p></div>
              </div>
              <details class="details" data-details-id="essay-${part.id}">
                <summary>参考答案</summary>
                <div class="answer-body">${richText(part.answer)}</div>
              </details>
              ${renderSelfCheck(part)}
            </section>`).join('')}
        </div>
      </article>`;
  }

  function renderExamples() {
    return data.examples.map((example) => `
      <details class="example-item ${example.must ? 'is-must' : ''}" data-details-id="example-${example.id}">
        <summary class="example-summary">
          <span class="example-no">${example.no}</span>
          <span class="example-copy">
            <span class="example-title">${esc(example.title)}</span>
            <span class="example-tags"><span class="example-tag">${esc(example.tag)}</span>${example.must ? '<span class="example-must">重点案例</span>' : ''}</span>
          </span>
          <span class="example-plus">+</span>
        </summary>
        <div class="example-body">
          <p class="example-prompt">${esc(example.prompt)}</p>
          <div class="answer-body">${richText(example.answer)}</div>
        </div>
      </details>`).join('');
  }

  function renderEssays() {
    return `
      <div class="page-head">
        <div class="page-head-copy">
          <span class="eyebrow">Essays / 大题作战</span>
          <h1 class="display">大题不是作文，<br>是因果链。</h1>
          <p class="lede">两道综合论述二选一，另有 12 道基础例题。先遮住答案，用“现象 → 机制 → 结果”口述一遍，再看。</p>
        </div>
        <div class="page-head-actions">
          <a class="btn btn-ghost btn-small" href="生物化学期末冲刺手册.pdf" target="_blank" rel="noopener">${icon('bookOpen')} 打印版手册</a>
        </div>
      </div>

      <div class="template-card">
        <div class="template-step"><div class="template-no">01 / PHENOMENON</div><h3 class="template-title">现象</h3><p class="template-note">题干里是哪种代谢物升高/降低？哪个器官、哪条途径出了变化？</p></div>
        <div class="template-step"><div class="template-no">02 / MECHANISM</div><h3 class="template-title">机制</h3><p class="template-note">写出酶、辅酶、关键代谢物、部位和因果箭头；不要跳过中间步骤。</p></div>
        <div class="template-step"><div class="template-no">03 / RESULT</div><h3 class="template-title">结果</h3><p class="template-note">回到题目里的临床或生理结果，补一句“因此……”，把答案收住。</p></div>
      </div>

      <div class="section-head">
        <div class="section-head-copy">
          <h2 class="section-title">两道综合论述</h2>
          <p class="section-note">高分篇 · 二选一 · 每道 15 分 · 四个小问</p>
        </div>
      </div>
      <div class="essay-list">${data.essays.map(renderEssay).join('')}</div>

      <section class="examples-section" id="examples">
        <div class="review-section-head">
          <div>
            <h2 class="review-section-title">基础篇例题 12 道</h2>
            <p class="review-section-note">计算题写单位和数量级；案例题先定位代谢环节。原笔记提示：例 11、12 很可能二选一考查。</p>
          </div>
        </div>
        <div class="example-list">${renderExamples()}</div>
      </section>

      <div class="practice-note">
        ${icon('lightbulb')}
        <span>论述题最怕“只写结论”。每个小问至少出现一个酶/辅酶、一个关键代谢物或一个部位，再用箭头把它和结果连起来。</span>
      </div>`;
  }
  /* ------------------------------------------------------------------------
     Quiz engine
     ------------------------------------------------------------------------ */

  function getDailySelection(limit = DAILY_GOAL) {
    const daily = ensureDaily();
    const seen = new Set(daily.ids);
    let pool = allSingles.filter((question) => !seen.has(question.id));
    if (pool.length < limit) pool = allSingles.slice();
    const shuffled = shuffle(pool);
    const hot = shuffled.filter((question) => question.hot);
    const rest = shuffled.filter((question) => !question.hot);
    const picks = hot.slice(0, Math.min(5, hot.length));
    for (const question of rest) {
      if (picks.length >= limit) break;
      picks.push(question);
    }
    if (picks.length < limit) {
      for (const question of shuffled) {
        if (picks.length >= limit) break;
        if (!picks.includes(question)) picks.push(question);
      }
    }
    return picks.slice(0, limit);
  }

  function startQuiz(config) {
    if (!config || !Array.isArray(config.items) || !config.items.length) {
      showToast('这个模式暂时没有可用的题目');
      return;
    }
    clearTimer();
    const timeLimit = Number(config.timeLimit) || 0;
    quiz = {
      mode: config.mode || 'custom',
      title: config.title || '练习',
      items: config.items,
      index: 0,
      selected: [],
      submitted: false,
      answers: [],
      startedAt: Date.now(),
      endedAt: null,
      deadline: timeLimit ? Date.now() + timeLimit * 1000 : null,
      timeLimit,
      finished: false,
      autoFinished: false,
      xpEarned: 0,
      combo: 0,
      maxCombo: 0,
      scoreMode: config.scoreMode || 'standard',
    };
    if (timeLimit) startTimer();
    openRoute('quiz');
  }

  function startDaily() {
    startQuiz({
      mode: 'daily',
      title: '今日 10 题',
      items: getDailySelection(10),
      timeLimit: 0,
      scoreMode: 'standard',
    });
  }

  function startChapter(chapterId) {
    const chapter = chapterMap.get(chapterId);
    if (!chapter) return;
    startQuiz({
      mode: 'chapter',
      title: `${chapter.label} · ${chapter.title}`,
      items: chapter.questions.map((id) => itemMap.get(id)),
      scoreMode: 'standard',
    });
  }

  function startRandom() {
    startQuiz({
      mode: 'random',
      title: '随机 20 题',
      items: sample(allSingles, 20),
      scoreMode: 'standard',
    });
  }

  function startTimed() {
    startQuiz({
      mode: 'timed',
      title: '限时 15 题',
      items: sample(allSingles, 15),
      timeLimit: 10 * 60,
      scoreMode: 'standard',
    });
  }

  function startMock() {
    startQuiz({
      mode: 'mock',
      title: '客观题模拟',
      items: [
        ...sample(allSingles, 20),
        ...sample(multiItems, 5),
        ...judgmentItems,
      ],
      timeLimit: 35 * 60,
      scoreMode: 'mock',
    });
  }

  function startMulti() {
    startQuiz({
      mode: 'multi',
      title: '高分多选 · 10 专题',
      items: multiItems,
      scoreMode: 'standard',
    });
  }

  function startJudgment() {
    startQuiz({
      mode: 'judgment',
      title: '易考判断 · 10 题',
      items: judgmentItems,
      scoreMode: 'standard',
    });
  }

  function startWrong() {
    const items = Object.values(state.wrong)
      .filter((entry) => entry && !entry.resolved && itemMap.has(entry.id))
      .sort((a, b) => (a.lastWrongAt || 0) - (b.lastWrongAt || 0))
      .map((entry) => itemMap.get(entry.id));
    if (!items.length) {
      showToast('错题本已经很干净了');
      return;
    }
    startQuiz({
      mode: 'wrong',
      title: '错题重练',
      items,
      scoreMode: 'standard',
    });
  }

  function startBookmarks() {
    const items = state.bookmarks
      .filter((id) => itemMap.has(id))
      .map((id) => itemMap.get(id));
    if (!items.length) {
      showToast('还没有收藏题，先在题干右上角点星标');
      return;
    }
    startQuiz({
      mode: 'bookmarks',
      title: '收藏夹重练',
      items,
      scoreMode: 'standard',
    });
  }

  function retryItem(id) {
    const item = itemMap.get(id);
    if (!item) return;
    startQuiz({
      mode: 'retry',
      title: '错题单题重做',
      items: [item],
      scoreMode: 'standard',
    });
  }

  function retryCurrentWrong() {
    if (!quiz) return;
    const items = [];
    quiz.items.forEach((item, index) => {
      const answer = quiz.answers[index];
      if (!answer || !answer.correct) items.push(item);
    });
    if (!items.length) {
      showToast('这轮没有错题');
      return;
    }
    startQuiz({
      mode: 'retry',
      title: '重做本轮错题',
      items,
      scoreMode: 'standard',
    });
  }

  function clearTimer() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function updateTimerText() {
    const element = document.getElementById('timerValue');
    if (!element || !quiz || !quiz.deadline) return;
    element.textContent = formatTimer(quiz.deadline - Date.now());
  }

  function startTimer() {
    clearTimer();
    if (!quiz || !quiz.timeLimit) return;
    timerId = setInterval(() => {
      if (!quiz || quiz.finished) {
        clearTimer();
        return;
      }
      if (Date.now() >= quiz.deadline) {
        clearTimer();
        finishQuiz(true);
        return;
      }
      updateTimerText();
    }, 500);
    updateTimerText();
  }

  function exitQuiz() {
    if (quiz && !quiz.finished && quiz.answers.length) {
      if (!window.confirm('退出本轮练习？已经答过的题会保留记录，但本轮不会生成成绩单。')) return;
    }
    clearTimer();
    quiz = null;
    openRoute('home');
  }

  function quizSummary() {
    let correct = 0;
    let answered = 0;
    let score = 0;
    let maxScore = 0;
    quiz.items.forEach((item, index) => {
      const weight = quiz.scoreMode === 'mock' && item.type === 'multi' ? 2 : 1;
      maxScore += weight;
      const answer = quiz.answers[index];
      if (answer) {
        answered += 1;
        if (answer.correct) {
          correct += 1;
          score += weight;
        }
      }
    });
    return {
      total: quiz.items.length,
      answered,
      correct,
      score,
      maxScore,
      accuracy: quiz.items.length ? correct / quiz.items.length : 0,
    };
  }

  function finishQuiz(autoFinished = false) {
    if (!quiz || quiz.finished) return;
    clearTimer();
    quiz.finished = true;
    quiz.autoFinished = Boolean(autoFinished);
    quiz.endedAt = Date.now();
    if (quiz.answers.length > 0) {
      state.xp += 10;
      quiz.xpEarned += 10;
    }
    const summary = quizSummary();
    state.bestCombo = Math.max(state.bestCombo || 0, quiz.maxCombo || 0);
    state.sessions.unshift({
      mode: quiz.mode,
      title: quiz.title,
      correct: summary.correct,
      total: summary.total,
      score: summary.score,
      maxScore: summary.maxScore,
      at: quiz.endedAt,
      duration: Math.max(0, Math.round((quiz.endedAt - quiz.startedAt) / 1000)),
      timedOut: quiz.autoFinished,
    });
    state.sessions = state.sessions.slice(0, 12);
    checkAchievements();
    saveState();
    render();
    window.scrollTo(0, 0);
  }

  function submitCurrent() {
    if (!quiz || quiz.submitted) return;
    const item = quiz.items[quiz.index];
    if (!quiz.selected.length) return;
    const correct = isFullyCorrect(item, quiz.selected);
    quiz.answers[quiz.index] = {
      itemId: item.id,
      selected: [...quiz.selected],
      correct,
    };
    quiz.combo = correct ? quiz.combo + 1 : 0;
    quiz.maxCombo = Math.max(quiz.maxCombo, quiz.combo);
    quiz.submitted = true;
    const gain = recordAnswer(item, correct);
    quiz.xpEarned += gain;
    saveState();
    render({ preserveScroll: true });
    setTimeout(() => {
      const feedback = document.querySelector('.feedback');
      if (feedback) feedback.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 50);
  }

  function nextQuestion() {
    if (!quiz || !quiz.submitted) return;
    if (quiz.index >= quiz.items.length - 1) {
      finishQuiz(false);
      return;
    }
    quiz.index += 1;
    quiz.selected = [];
    quiz.submitted = false;
    render();
    window.scrollTo(0, 0);
  }

  function renderQuizTop() {
    const timer = quiz.timeLimit && !quiz.finished
      ? `<span class="quiz-pill is-time">${icon('clock')} <span id="timerValue">${formatTimer(quiz.deadline - Date.now())}</span></span>`
      : `<span class="quiz-pill">${icon('clock')} 不限时</span>`;
    return `
      <header class="quiz-top">
        <div class="quiz-brand">${brandMark()}<span>生化航线</span></div>
        <div class="quiz-top-right">
          ${quiz.finished ? '' : timer}
          <button class="btn btn-ghost btn-small" type="button" data-action="exit-quiz">${icon('x')} 退出</button>
        </div>
      </header>`;
  }

  function renderQuizQuestion() {
    const item = quiz.items[quiz.index];
    const submitted = quiz.submitted;
    const correct = submitted && quiz.answers[quiz.index]?.correct;
    const selected = quiz.selected;
    const progress = ((quiz.index + 1) / quiz.items.length) * 100;
    const bookmarked = state.bookmarks.includes(item.id);
    const correctKeysText = answerText(item);
    const footerButton = submitted
      ? `<button class="btn btn-primary btn-wide" type="button" data-action="next-question">${quiz.index >= quiz.items.length - 1 ? '查看结果' : '下一题'} ${icon('arrow')}</button>`
      : `<button class="btn btn-primary btn-wide" type="button" data-action="submit-answer" ${selected.length ? '' : 'disabled'}>提交答案</button>`;

    return `
      <main class="quiz-main">
        <div class="quiz-meta">
          <span><strong>${esc(quiz.title)}</strong></span>
          <span>第 ${quiz.index + 1} / ${quiz.items.length} 题</span>
        </div>
        <div class="quiz-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(progress)}">
          <span style="width:${progress}%"></span>
        </div>
        <section class="question-card" aria-labelledby="questionStem">
          <div class="question-top">
            <div class="q-meta">
              <span class="q-chip" style="--accent:${item.chapterId ? chapterMap.get(item.chapterId)?.accent || '#ff6b4a' : '#ff6b4a'}"><span class="q-chip-dot"></span>${esc(itemChapterLabel(item))}</span>
              <span class="q-type">${typeLabel(item.type)}${item.type === 'multi' ? ' · 选全才得分' : ''}</span>
              ${item.hot ? '<span class="q-hot">高频</span>' : ''}
            </div>
            <button class="icon-btn ${bookmarked ? 'is-active' : ''}" type="button" data-action="toggle-bookmark" data-id="${item.id}" aria-label="${bookmarked ? '取消收藏' : '收藏'}">${icon('bookmark')}</button>
          </div>
          <h1 class="question-stem" id="questionStem">${esc(item.stem)}</h1>
          <div class="options">
            ${optionsFor(item).map((option) => {
              const active = selected.includes(option.key);
              const cls = optionClass(item, option.key, selected, submitted);
              return `<button class="option${cls}" type="button" data-action="choose-option" data-key="${option.key}" aria-pressed="${active}" ${submitted ? 'disabled' : ''}>
                <span class="option-key">${item.type === 'judgment' ? (option.key === 'true' ? '✓' : '✕') : option.key}</span>
                <span class="option-text">${esc(option.text)}</span>
              </button>`;
            }).join('')}
          </div>

          ${submitted ? `
            <div class="feedback ${correct ? 'correct' : 'wrong'}" role="status">
              <div class="feedback-head">
                <span class="feedback-icon">${icon(correct ? 'check' : 'x')}</span>
                <div>
                  <h2 class="feedback-title">${correct ? '答对了' : '差一点'}</h2>
                  <p class="feedback-sub">${correct ? '这题已记为掌握。' : `已加入错题本，正确答案：<strong>${esc(correctKeysText)}</strong>。`}</p>
                </div>
              </div>
              <div class="explanation">
                <span class="explanation-label">Why it works</span>
                <p>${esc(item.explanation)}</p>
              </div>
              ${item.flag ? `<div class="flag">${icon('info')}<span>${esc(item.flag)}</span></div>` : ''}
            </div>` : ''}

          <div class="quiz-footer">${footerButton}</div>
          <div class="key-hint">
            ${item.type === 'judgment'
              ? `<span>键盘</span><span class="kbd">1</span><span class="kbd">2</span><span>选择</span>`
              : `<span>键盘</span><span class="kbd">A</span><span>–</span><span class="kbd">E</span><span>选择</span>`}
            <span>·</span><span class="kbd">Enter</span><span>${submitted ? '下一题' : '提交'}</span>
          </div>
        </section>
      </main>`;
  }

  function resultTitle(accuracy) {
    if (accuracy >= 0.9) return '稳得可怕。';
    if (accuracy >= 0.75) return '状态在线。';
    if (accuracy >= 0.6) return '还有空间。';
    return '再跑一轮。';
  }

  function renderResult() {
    const summary = quizSummary();
    const percent = summary.maxScore ? Math.round((summary.score / summary.maxScore) * 100) : 0;
    const wrongRows = [];
    quiz.items.forEach((item, index) => {
      const answer = quiz.answers[index];
      if (!answer || !answer.correct) {
        wrongRows.push({ item, index, unanswered: !answer });
      }
    });
    const duration = quiz.endedAt ? Math.max(0, Math.round((quiz.endedAt - quiz.startedAt) / 1000)) : 0;
    const isMock = quiz.scoreMode === 'mock';
    const scoreLabel = isMock ? `${summary.score}/${summary.maxScore}` : `${percent}%`;

    return `
      <main class="result-shell">
        <section class="result-card">
          <div class="result-head">
            <div>
              <div class="result-kicker">RUN COMPLETE / 本轮结束</div>
              <h1 class="result-title">${resultTitle(summary.accuracy)}</h1>
              <p class="result-sub">${esc(quiz.title)} · ${summary.total} 题 · ${isMock ? '40分制客观题模拟' : '标准练习'}</p>
            </div>
            <div class="result-ring" style="--p:${percent}">
              <div class="result-score">${esc(scoreLabel)}<small>${isMock ? '客观题得分' : '得分率'}</small></div>
            </div>
          </div>

          <div class="result-stats">
            <div class="result-stat"><span>答对</span><strong>${summary.correct}<small> / ${summary.total}</small></strong></div>
            <div class="result-stat"><span>已作答</span><strong>${summary.answered}<small> / ${summary.total}</small></strong></div>
            <div class="result-stat"><span>用时</span><strong>${esc(formatDuration(duration))}</strong></div>
            <div class="result-stat"><span>本轮积分</span><strong>+${quiz.xpEarned}<small> XP</small></strong></div>
          </div>

          <div class="result-section">
            <h2 class="result-section-title">${wrongRows.length ? `错题复查 · ${wrongRows.length} 道` : '本轮全部答对'}</h2>
            ${wrongRows.length
              ? `<div class="result-mistakes">
                  ${wrongRows.map(({ item, index, unanswered }) => `<div class="result-mistake">
                    <span class="qno">${String(index + 1).padStart(2, '0')}</span>
                    <p>${esc(item.stem)}</p>
                    <span class="correct-answer">${unanswered ? '未作答' : `答案 ${esc(answerText(item))}`}</span>
                  </div>`).join('')}
                </div>`
              : `<div class="result-empty">这组题的答案都落在正确的位置。保持这个手感，去背一道大题。</div>`}
          </div>

          <div class="result-actions">
            ${wrongRows.length ? `<button class="btn btn-primary" type="button" data-action="retry-current-wrong">${icon('rotate')} 重做本轮错题</button>` : ''}
            <button class="btn btn-ghost" type="button" data-route="home">${icon('home')} 返回首页</button>
            <button class="btn btn-ghost" type="button" data-route="essays">${icon('pen')} 去背大题</button>
          </div>
          <p class="result-note">${quiz.autoFinished ? '时间到，未作答题目按未得分处理。' : (wrongRows.length ? '错题已记入错题本；下次答对时会自动标记为已掌握。' : '这轮没有新错题。')}</p>
        </section>
      </main>`;
  }

  function renderQuiz() {
    if (!quiz) return '';
    const content = quiz.finished ? renderResult() : renderQuizQuestion();
    return `<div class="quiz-shell">${renderQuizTop()}${content}</div>`;
  }
  /* ------------------------------------------------------------------------
     Routing & rendering
     ------------------------------------------------------------------------ */

  const ROUTES = ['home', 'practice', 'mistakes', 'review', 'essays', 'quiz'];

  function getRoute() {
    const raw = (location.hash || '').replace(/^#\/?/, '').split('?')[0];
    return ROUTES.includes(raw) ? raw : 'home';
  }

  function scrollToId(id) {
    const target = document.getElementById(id);
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function goToSection(route, id) {
    const scroll = () => setTimeout(() => scrollToId(id), 80);
    if (getRoute() === route) {
      scroll();
    } else {
      openRoute(route);
      setTimeout(() => scrollToId(id), 360);
    }
  }

  function openRoute(route) {
    if (!ROUTES.includes(route)) route = 'home';
    if (route !== 'quiz' && quiz) {
      clearTimer();
      quiz = null;
    }
    if (route === 'quiz' && !quiz) route = 'home';
    const target = `#/${route}`;
    if (location.hash === target) {
      render();
      if (route === 'quiz' || route === 'home') window.scrollTo(0, 0);
    } else {
      location.hash = target;
    }
  }

  function renderRoute(route) {
    if (route === 'practice') return renderPractice();
    if (route === 'mistakes') return renderMistakes();
    if (route === 'review') return renderReview();
    if (route === 'essays') return renderEssays();
    return renderHome();
  }

  function render({ preserveScroll = false } = {}) {
    let route = getRoute();
    if (route === 'quiz' && !quiz) {
      history.replaceState(null, '', '#/home');
      route = 'home';
    }
    const openDetails = preserveScroll
      ? [...document.querySelectorAll('details[open]')].map((element) => element.dataset.detailsId).filter(Boolean)
      : [];
    const y = window.scrollY;
    const animate = !preserveScroll && lastRenderedRoute !== route;
    document.body.classList.toggle('is-quiz', route === 'quiz');

    if (route === 'quiz') {
      app.innerHTML = renderQuiz();
      document.title = '练习中 · 生化航线';
    } else {
      const content = renderRoute(route);
      app.innerHTML = renderShell(content, route, animate);
      document.title = `${{ home: '首页', practice: '练题', mistakes: '错题本', review: '考点室', essays: '大题' }[route] || '首页'} · 生化航线`;
    }
    lastRenderedRoute = route;

    if (preserveScroll) {
      requestAnimationFrame(() => {
        if (openDetails.length) {
          document.querySelectorAll('details').forEach((element) => {
            if (openDetails.includes(element.dataset.detailsId)) element.open = true;
          });
        }
        window.scrollTo(0, y);
      });
    }
    if (route === 'quiz' && quiz && !quiz.finished) updateTimerText();
  }

  /* ------------------------------------------------------------------------
     Events
     ------------------------------------------------------------------------ */

  function handleAction(action, element, event) {
    switch (action) {
      case 'start-daily':
        startDaily();
        break;
      case 'start-random':
        startRandom();
        break;
      case 'start-timed':
        startTimed();
        break;
      case 'start-mock':
        startMock();
        break;
      case 'start-multi':
        startMulti();
        break;
      case 'start-judgment':
        startJudgment();
        break;
      case 'start-wrong':
        startWrong();
        break;
      case 'start-bookmarks':
        startBookmarks();
        break;
      case 'start-chapter':
        startChapter(element.dataset.chapter);
        break;
      case 'choose-option': {
        if (!quiz || quiz.submitted) break;
        const item = quiz.items[quiz.index];
        const key = element.dataset.key;
        if (!item || !optionsFor(item).some((option) => option.key === key)) break;
        if (item.type === 'multi') {
          if (quiz.selected.includes(key)) quiz.selected = quiz.selected.filter((value) => value !== key);
          else quiz.selected = [...quiz.selected, key];
        } else {
          quiz.selected = [key];
        }
        render({ preserveScroll: true });
        break;
      }
      case 'submit-answer':
        submitCurrent();
        break;
      case 'next-question':
        nextQuestion();
        break;
      case 'exit-quiz':
        exitQuiz();
        break;
      case 'retry-current-wrong':
        retryCurrentWrong();
        break;
      case 'retry-item':
        retryItem(element.dataset.id);
        break;
      case 'toggle-bookmark':
        toggleBookmark(element.dataset.id);
        break;
      case 'open-about': {
        const dialog = document.getElementById('aboutDialog');
        if (dialog && !dialog.open) dialog.showModal();
        break;
      }
      case 'close-about': {
        const dialog = element.closest('dialog');
        if (dialog) dialog.close();
        break;
      }
      case 'go-errata': {
        const dialog = element.closest('dialog');
        if (dialog && dialog.open) dialog.close();
        goToSection('review', 'review-errata');
        break;
      }
      case 'reset-progress':
        resetProgress();
        break;
      case 'go-numbers':
        goToSection('review', 'review-numbers');
        break;
      case 'go-examples':
        goToSection('essays', 'examples');
        break;
      case 'scroll-target':
        scrollToId(element.dataset.target);
        break;
      case 'toggle-recall':
        recallMode = !recallMode;
        if (!recallMode) revealedKnowledge = new Set();
        render({ preserveScroll: true });
        break;
      case 'reveal-kp':
        revealedKnowledge.add(element.dataset.n);
        render({ preserveScroll: true });
        break;
      case 'essay-status': {
        const part = element.dataset.part;
        const value = element.dataset.value;
        if (state.essays[part] === value) delete state.essays[part];
        else state.essays[part] = value;
        saveState();
        render({ preserveScroll: true });
        break;
      }
      case 'mistake-tab':
        mistakeTab = element.dataset.tab === 'resolved' ? 'resolved' : 'open';
        render({ preserveScroll: true });
        break;
      default:
        break;
    }
  }

  document.addEventListener('click', (event) => {
    const routeElement = event.target.closest('[data-route]');
    if (routeElement) {
      event.preventDefault();
      const route = routeElement.dataset.route;
      if (quiz && !quiz.finished && route !== 'quiz') {
        if (!window.confirm('退出本轮练习？已经答过的题会保留记录，但本轮不会生成成绩单。')) return;
      }
      if (route !== 'quiz') {
        clearTimer();
        quiz = null;
      }
      openRoute(route);
      return;
    }

    const actionElement = event.target.closest('[data-action]');
    if (!actionElement) return;
    event.preventDefault();
    handleAction(actionElement.dataset.action, actionElement, event);
  });

  document.addEventListener('click', (event) => {
    const dialog = event.target.closest('dialog');
    if (dialog && event.target === dialog) dialog.close();
  });

  document.addEventListener('keydown', (event) => {
    if (getRoute() !== 'quiz' || !quiz || quiz.finished) return;
    if (document.querySelector('dialog[open]')) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      exitQuiz();
      return;
    }

    const item = quiz.items[quiz.index];
    if (!item) return;
    const tag = event.target && event.target.tagName;

    if (event.key === 'Enter' && !['BUTTON', 'A', 'SUMMARY', 'INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) {
      event.preventDefault();
      if (quiz.submitted) nextQuestion();
      else submitCurrent();
      return;
    }

    if (quiz.submitted || event.metaKey || event.ctrlKey || event.altKey) return;

    if (item.type === 'judgment') {
      if (event.key === '1' || event.key === 't' || event.key === 'T') {
        quiz.selected = ['true'];
        render({ preserveScroll: true });
      } else if (event.key === '2' || event.key === 'f' || event.key === 'F') {
        quiz.selected = ['false'];
        render({ preserveScroll: true });
      }
      return;
    }

    const letter = event.key.toUpperCase();
    const index = 'ABCDE'.indexOf(letter);
    if (index >= 0 && index < optionsFor(item).length) {
      const key = 'ABCDE'[index];
      if (item.type === 'multi') {
        if (quiz.selected.includes(key)) quiz.selected = quiz.selected.filter((value) => value !== key);
        else quiz.selected = [...quiz.selected, key];
      } else {
        quiz.selected = [key];
      }
      render({ preserveScroll: true });
    }
  });

  window.addEventListener('hashchange', () => {
    const route = getRoute();
    if (route !== 'quiz' && quiz) {
      clearTimer();
      quiz = null;
    }
    if (route === 'quiz' && !quiz) {
      history.replaceState(null, '', '#/home');
    }
    render();
    window.scrollTo(0, 0);
  });

  function init() {
    if (!location.hash) history.replaceState(null, '', '#/home');
    render();
  }

  init();
})();
