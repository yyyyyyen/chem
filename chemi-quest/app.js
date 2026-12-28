/* ChemiQuest app logic */
const STORAGE_KEY = 'chemiQuest.v2';
const HEARTS = 5;

const DEFAULT_STATE = {
  name: '同学',
  xp: 0,
  streak: 0,
  lastActive: null,
  dailyXp: 0,
  dailyDate: null,
  completed: {},
  questions: {},
  wrongIds: [],
  stats: { total: 0, correct: 0 },
  history: []
};

let state = loadState();
let view = 'home';
let session = null;
let modalOpen = false;

const QUESTION_UNIT = {};
COURSE.units.forEach(unit => unit.lessons.forEach(lesson => lesson.questions.forEach(q => {
  QUESTION_UNIT[q.id] = unit.id;
})));

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    const saved = JSON.parse(raw);
    return {
      ...structuredClone(DEFAULT_STATE),
      ...saved,
      stats: { ...DEFAULT_STATE.stats, ...(saved.stats || {}) },
      history: Array.isArray(saved.history) ? saved.history : []
    };
  } catch (e) {
    return structuredClone(DEFAULT_STATE);
  }
}

function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
}

function dateKey(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function ensureDaily() {
  const today = dateKey();
  if (state.dailyDate !== today) {
    state.dailyDate = today;
    state.dailyXp = 0;
    save();
  }
}

function markActive() {
  const today = dateKey();
  if (state.lastActive === today) return;
  const yesterday = dateKey(new Date(Date.now() - 86400000));
  state.streak = state.lastActive === yesterday ? state.streak + 1 : 1;
  state.lastActive = today;
  save();
}

function getUnit(unitId) { return COURSE.units.find(u => u.id === unitId); }
function getLesson(unitId, lessonId) {
  const unit = getUnit(unitId);
  return unit ? unit.lessons.find(l => l.id === lessonId) : null;
}
function checkpointId(unit) { return `${unit.id}-checkpoint`; }
function unitQuestions(unit) { return unit.lessons.flatMap(l => l.questions); }
function allQuestions() { return COURSE.units.flatMap(unitQuestions); }
function findQuestion(id) { return allQuestions().find(q => q.id === id); }

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function sample(arr, n) { return shuffle(arr).slice(0, Math.min(n, arr.length)); }

function masteryForQuestion(q) {
  const r = state.questions[q.id];
  if (!r || !r.last) return 0;
  if (r.last === 'wrong') return 0;
  return r.streak >= 2 ? 1 : 0.75;
}

function unitMastery(unit) {
  const qs = unitQuestions(unit);
  if (!qs.length) return 0;
  return qs.reduce((sum, q) => sum + masteryForQuestion(q), 0) / qs.length;
}

function overallMastery() {
  const qs = allQuestions();
  if (!qs.length) return 0;
  return qs.reduce((sum, q) => sum + masteryForQuestion(q), 0) / qs.length;
}

function unitSeen(unit) {
  return unitQuestions(unit).filter(q => state.questions[q.id]?.last).length;
}

function completedNodeCount() {
  let n = 0;
  COURSE.units.forEach(unit => {
    n += unit.lessons.filter(l => state.completed[l.id]).length;
    if (state.completed[checkpointId(unit)]) n++;
  });
  return n;
}
function totalNodeCount() {
  return COURSE.units.reduce((n, u) => n + u.lessons.length + 1, 0);
}

function getRecommended() {
  for (const unit of COURSE.units) {
    for (const lesson of unit.lessons) {
      if (!state.completed[lesson.id]) return { type: 'lesson', unit, lesson };
    }
    if (!state.completed[checkpointId(unit)]) return { type: 'checkpoint', unit };
  }
  return { type: 'exam' };
}

function rankFor(p) {
  if (p >= 0.85) return '掌握大师';
  if (p >= 0.65) return '合成达人';
  if (p >= 0.45) return '机理探索者';
  if (p >= 0.2) return '官能团学徒';
  return '有机萌新';
}
function levelFor(xp) { return 1 + Math.floor(xp / 200); }
function dailyPercent() { return Math.min(100, Math.round((state.dailyXp / COURSE.dailyGoal) * 100)); }

function mascotSVG() {
  return `<svg class="mascot" viewBox="0 0 220 220" aria-hidden="true">
    <defs>
      <linearGradient id="mg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#66D90B"/><stop offset="1" stop-color="#46A302"/>
      </linearGradient>
    </defs>
    <path d="M52 80 C34 50 44 22 72 18 C76 44 88 58 106 66 Z" fill="#58CC02"/>
    <path d="M168 80 C186 50 176 22 148 18 C144 44 132 58 114 66 Z" fill="#58CC02"/>
    <path d="M44 112 C44 56 72 30 110 30 C148 30 176 56 176 112 L176 132 C176 174 148 198 110 198 C72 198 44 174 44 132 Z" fill="url(#mg)"/>
    <circle cx="82" cy="112" r="17" fill="#fff"/><circle cx="138" cy="112" r="17" fill="#fff"/>
    <circle cx="86" cy="116" r="7.5" fill="#17365D"/><circle cx="142" cy="116" r="7.5" fill="#17365D"/>
    <circle cx="89" cy="112" r="2.2" fill="#fff"/><circle cx="145" cy="112" r="2.2" fill="#fff"/>
    <path d="M80 150 Q110 172 140 150" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round"/>
    <circle cx="110" cy="42" r="10" fill="#1CB0F6"/>
    <path d="M110 42 L110 22" stroke="#1CB0F6" stroke-width="6" stroke-linecap="round"/>
    <circle cx="110" cy="18" r="6" fill="#FFC800"/>
    <circle cx="48" cy="142" r="9" fill="#EAF8D8" opacity=".85"/>
    <circle cx="172" cy="142" r="9" fill="#EAF8D8" opacity=".85"/>
  </svg>`;
}

function escapeHTML(str) {
  return String(str).replace(/[&<>"']/g, s => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[s]));
}

function normalizeFill(s) {
  return String(s || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/[，,。.、；;：:（）()【】\[\]“”"'']/g, '')
    .replace(/[—–\-−－_]/g, '');
}

/* ---------- render chrome ---------- */
function updateChrome() {
  const app = document.getElementById('app');
  const lessonMode = !!session;
  app.classList.toggle('lesson-mode', lessonMode);

  const titleMap = { home: '学习路径', mastery: '掌握度', mistakes: '错题本', exam: '掌握度挑战' };
  document.getElementById('topbarTitle').textContent = session ? session.title : titleMap[view] || '学习路径';
  document.getElementById('streakVal').textContent = state.streak;
  document.getElementById('xpVal').textContent = state.xp;
  const hearts = session ? session.hearts : HEARTS;
  document.getElementById('heartVal').textContent = '❤️'.repeat(hearts) + '🤍'.repeat(HEARTS - hearts);
  document.getElementById('profileName').textContent = state.name;
  document.getElementById('levelText').textContent = `Lv.${levelFor(state.xp)} · ${rankFor(overallMastery())}`;
  document.getElementById('sidebarGoal').innerHTML = `
    <div class="goal-top"><span>今日目标</span><b>${Math.min(state.dailyXp, COURSE.dailyGoal)}/${COURSE.dailyGoal} XP</b></div>
    <div class="goal-bar"><div style="width:${dailyPercent()}%"></div></div>`;

  document.querySelectorAll('.nav-item[data-view]').forEach(el => {
    el.classList.toggle('active', !session && el.dataset.view === view);
  });
  document.querySelectorAll('.bottom-item[data-view]').forEach(el => {
    el.classList.toggle('active', !session && el.dataset.view === view);
  });
}

function render() {
  updateChrome();
  const screen = document.getElementById('screen');
  if (session) {
    screen.innerHTML = session.finished ? renderResult() : renderLesson();
  } else if (view === 'home') {
    screen.innerHTML = renderHome();
  } else if (view === 'mastery') {
    screen.innerHTML = renderMastery();
  } else if (view === 'mistakes') {
    screen.innerHTML = renderMistakes();
  } else if (view === 'exam') {
    screen.innerHTML = renderExamStart();
  }
}

function setView(v) {
  view = v;
  session = null;
  closeModal();
  try { history.replaceState(null, '', '#' + v); } catch (e) {}
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ---------- home ---------- */
function renderHome() {
  ensureDaily();
  const rec = getRecommended();
  const overall = Math.round(overallMastery() * 100);
  const nextLabel = rec.type === 'lesson'
    ? `${rec.unit.title} · ${rec.lesson.title}`
    : rec.type === 'checkpoint'
      ? `${rec.unit.title} · 单元挑战`
      : '掌握度挑战';
  const speech = state.dailyXp >= COURSE.dailyGoal
    ? '今天的目标达成，漂亮！'
    : state.streak >= 3
      ? `连续 ${state.streak} 天，保持住！`
      : '先来一关，找找手感。';

  return `
  <div class="page">
    <section class="hero">
      <div class="hero-copy">
        <div class="eyebrow">Organic Chemistry · 掌握度闯关</div>
        <h1>把反应式，练成你的主场。</h1>
        <p>每天 5 分钟，用游戏化关卡检测命名、机理、鉴别和合成。每一题都会计入你的掌握度。</p>
        <div class="hero-actions">
          <button class="btn hero-primary big" onclick="startRecommended()">继续学习 <span>→</span></button>
          <button class="btn hero-ghost" onclick="setView('exam')">掌握度挑战</button>
        </div>
        <div class="goal-line">
          <span class="goal-label">今日目标</span>
          <div class="goal-bar"><div style="width:${dailyPercent()}%"></div></div>
          <span class="goal-num">${Math.min(state.dailyXp, COURSE.dailyGoal)}/${COURSE.dailyGoal} XP</span>
        </div>
        <div class="next-line">下一关：<b>${nextLabel}</b></div>
      </div>
      <div class="hero-mascot">
        ${mascotSVG()}
        <div class="speech">${speech}</div>
      </div>
    </section>

    <section class="dashboard-strip">
      <div class="stat-card"><div class="stat-num">${overall}%</div><div class="stat-label">总掌握度</div></div>
      <div class="stat-card"><div class="stat-num">${completedNodeCount()}/${totalNodeCount()}</div><div class="stat-label">已完成关卡</div></div>
      <div class="stat-card"><div class="stat-num">${state.streak}</div><div class="stat-label">连续学习天数</div></div>
      <div class="stat-card"><div class="stat-num">${state.xp}</div><div class="stat-label">累计 XP</div></div>
    </section>

    <section class="path-section">
      <div class="section-head">
        <h2>学习路径</h2>
        <span>${COURSE.units.length} 个单元 · ${totalNodeCount()} 关</span>
      </div>
      <div class="units">
        ${COURSE.units.map(renderUnitCard).join('')}
      </div>
    </section>
  </div>`;
}

function isRecommendedNode(unit, type, lessonId) {
  const rec = getRecommended();
  if (rec.type !== type || rec.unit.id !== unit.id) return false;
  if (type === 'lesson') return rec.lesson.id === lessonId;
  return true;
}

function renderUnitCard(unit) {
  const mastery = Math.round(unitMastery(unit) * 100);
  const doneLessons = unit.lessons.filter(l => state.completed[l.id]).length;
  const doneCp = state.completed[checkpointId(unit)] ? 1 : 0;
  const totalNodes = unit.lessons.length + 1;
  const progress = Math.round(((doneLessons + doneCp) / totalNodes) * 100);
  const rec = getRecommended();
  const isCurrent = rec.unit && rec.unit.id === unit.id;
  const status = mastery >= 80 ? '已掌握' : (unitSeen(unit) > 0 || doneLessons || doneCp) ? '进行中' : '未开始';

  const nodes = unit.lessons.map(lesson => {
    const done = !!state.completed[lesson.id];
    const next = isRecommendedNode(unit, 'lesson', lesson.id);
    return `
      <button class="node ${done ? 'done' : ''} ${next ? 'is-next' : ''}" onclick="startLesson('${unit.id}','${lesson.id}')">
        <span class="node-icon">${done ? '✓' : '★'}</span>
        <span class="node-label">${lesson.title}</span>
        <span class="node-meta">${done ? '已完成' : next ? '下一关' : lesson.subtitle}</span>
      </button>`;
  }).join('');

  const cid = checkpointId(unit);
  const cDone = !!state.completed[cid];
  const cNext = isRecommendedNode(unit, 'checkpoint', null);
  const cpNode = `
    <button class="node checkpoint ${cDone ? 'done' : ''} ${cNext ? 'is-next' : ''}" onclick="startCheckpoint('${unit.id}')">
      <span class="node-icon">${cDone ? '✓' : '🏆'}</span>
      <span class="node-label">单元挑战</span>
      <span class="node-meta">${cDone ? '已完成' : cNext ? '推荐挑战' : '8 题混合'}</span>
    </button>`;

  return `
  <article class="unit-card" style="--unit-color:${unit.color};--unit-soft:${unit.soft}">
    <header class="unit-head">
      <div class="unit-emoji">${unit.emoji}</div>
      <div class="unit-copy">
        <div class="unit-kicker">UNIT ${unit.no} ${isCurrent ? '· 当前' : ''}</div>
        <h3>${unit.title}</h3>
        <p>${unit.description}</p>
      </div>
      <div class="unit-mastery">
        <span>掌握度</span>
        <strong>${mastery}%</strong>
        <em>${status}</em>
      </div>
    </header>
    <div class="unit-progress"><div style="width:${progress}%"></div></div>
    <div class="node-row">${nodes}${cpNode}</div>
  </article>`;
}

/* ---------- mastery ---------- */
function renderMastery() {
  const overall = Math.round(overallMastery() * 100);
  const qs = allQuestions();
  const seen = qs.filter(q => state.questions[q.id]?.last).length;
  const attempts = state.stats.total;
  const accuracy = attempts ? Math.round((state.stats.correct / attempts) * 100) : 0;
  const rank = rankFor(overallMastery());
  const lastExam = state.history[0];

  const rows = COURSE.units.map(unit => {
    const m = Math.round(unitMastery(unit) * 100);
    const us = unitSeen(unit);
    const total = unitQuestions(unit).length;
    const status = m >= 80 ? '已掌握' : m > 0 ? '进行中' : '未开始';
    return `
      <div class="unit-mastery-row" style="--unit-color:${unit.color}">
        <div class="um-name"><span>${unit.emoji}</span><b>${unit.title}</b><small>${status}</small></div>
        <div class="um-bar"><div class="bar"><div style="width:${m}%"></div></div></div>
        <div class="um-num"><b>${m}%</b><small>已练 ${us}/${total}</small></div>
      </div>`;
  }).join('');

  return `
  <div class="page">
    <section class="mastery-hero">
      <div class="ring big" style="--p:${overall}">
        <div class="ring-in">${overall}%</div>
      </div>
      <div class="mastery-copy">
        <div class="eyebrow">MASTERY REPORT</div>
        <h1>${rank}</h1>
        <p>你的掌握度来自“最近一次答对 + 连续答对次数”。答错会拉低该项；连续答对两次即可拿满该题。去错题本复习，进步最快。</p>
        <div class="mastery-actions">
          <button class="btn green" onclick="startExam()">开始掌握度挑战</button>
          <button class="btn light" onclick="setView('mistakes')">打开错题本</button>
        </div>
      </div>
    </section>

    <section class="stat-grid">
      <div class="stat-card"><div class="stat-num">${state.xp}</div><div class="stat-label">累计 XP</div></div>
      <div class="stat-card"><div class="stat-num">${state.streak}</div><div class="stat-label">连续天数</div></div>
      <div class="stat-card"><div class="stat-num">${completedNodeCount()}/${totalNodeCount()}</div><div class="stat-label">已完成关卡</div></div>
      <div class="stat-card"><div class="stat-num">${seen}/${qs.length}</div><div class="stat-label">已练题目</div></div>
      <div class="stat-card"><div class="stat-num">${accuracy}%</div><div class="stat-label">累计正确率</div></div>
    </section>

    <section class="panel">
      <div class="section-head">
        <h2>各单元掌握度</h2>
        <span>${state.wrongIds.length} 道错题待复习</span>
      </div>
      <div class="unit-mastery-list">${rows}</div>
    </section>

    <section class="panel">
      <div class="section-head">
        <h2>学习记录</h2>
        <button class="btn small light" onclick="exportData()">导出记录</button>
      </div>
      <div class="history-list">
        ${lastExam ? `<div class="history-item"><span>最近一次挑战</span><b>${lastExam.score}/${lastExam.total} · ${lastExam.accuracy}%</b><small>${new Date(lastExam.date).toLocaleString()}</small></div>` : '<div class="muted-text">还没有挑战记录。完成一次“掌握度挑战”后，这里会显示成绩和薄弱单元。</div>'}
      </div>
    </section>
  </div>`;
}

/* ---------- mistakes ---------- */
function renderMistakes() {
  const ids = state.wrongIds
    .map(id => ({ id, rec: state.questions[id] }))
    .filter(item => item.rec && item.rec.last === 'wrong')
    .sort((a, b) => (b.rec.lastAt || 0) - (a.rec.lastAt || 0));

  if (!ids.length) {
    return `
    <div class="page">
      <section class="empty-state">
        ${mascotSVG()}
        <h1>错题本是空的</h1>
        <p>答错的题会自动收进来；复习做对后会自动移除。先去闯一关吧。</p>
        <button class="btn green" onclick="setView('home')">去学习</button>
      </section>
    </div>`;
  }

  return `
  <div class="page">
    <div class="page-head">
      <div>
        <div class="eyebrow">ERROR NOTEBOOK</div>
        <h1>错题本</h1>
        <p>共 ${ids.length} 道。复习做对后，它会自动从错题本消失。</p>
      </div>
      <button class="btn green" onclick="startReview()">复习全部错题</button>
    </div>
    <div class="mistake-list">
      ${ids.map(({ id, rec }) => {
        const q = findQuestion(id);
        if (!q) return '';
        return `
        <article class="mistake-item">
          <div class="mistake-top">
            <span class="q-tag">${q.tag}</span>
            <span class="q-source">${q.source || '错题'}</span>
            <span class="mistake-time">上次错于 ${new Date(rec.lastAt).toLocaleDateString()}</span>
          </div>
          <div class="mistake-prompt">${q.prompt}</div>
          <div class="mistake-actions">
            <button class="btn small light" onclick="startReview(['${id}'])">重做这道</button>
          </div>
        </article>`;
      }).join('')}
    </div>
  </div>`;
}

/* ---------- exam start ---------- */
function renderExamStart() {
  const lastExam = state.history[0];
  const total = allQuestions().length;
  return `
  <div class="page">
    <section class="exam-hero">
      <div class="exam-copy">
        <div class="eyebrow">MASTERY CHALLENGE</div>
        <h1>掌握度挑战</h1>
        <p>从 ${total} 道题中随机抽 ${Math.min(20, total)} 道，5 颗心，不限时。结果会显示正确率和薄弱单元。</p>
        <div class="exam-badges">
          <span>20 题</span><span>5 颗心</span><span>随机抽题</span><span>薄弱单元报告</span>
        </div>
        <button class="btn green big" onclick="startExam()">开始挑战</button>
        ${lastExam ? `<div class="last-result">上次成绩：<b>${lastExam.score}/${lastExam.total}</b> · ${lastExam.accuracy}%</div>` : ''}
      </div>
      <div class="exam-mascot">${mascotSVG()}</div>
    </section>

    <section class="panel exam-panel">
      <div class="section-head"><h2>挑战规则</h2><span>像游戏一样检测，但成绩是认真的</span></div>
      <div class="rule-grid">
        <div><b>20</b><small>随机题</small></div>
        <div><b>5</b><small>颗爱心</small></div>
        <div><b>0</b><small>时间限制</small></div>
        <div><b>3</b><small>薄弱单元</small></div>
      </div>
      <ul class="rule-list">
        <li>每题答完立即给解析；答错扣 1 颗心，心用完本次挑战结束。</li>
        <li>成绩会计入掌握度；答错的题自动进入错题本，复习做对后移除。</li>
        <li>全部题目结束后，报告会按错题数量列出最需要回看的单元。</li>
        <li>建议先完成“学习路径”里的单元挑战，再用这里做整体检测。</li>
      </ul>
    </section>
  </div>`;
}

/* ---------- session ---------- */
function startSession({ title, questions, mode, unitId = null, lessonId = null, checkpointIdValue = null, color = '#58CC02', soft = '#EAF8D8' }) {
  session = {
    title,
    questions,
    mode,
    unitId,
    lessonId,
    checkpointId: checkpointIdValue,
    color,
    soft,
    index: 0,
    selected: null,
    checked: false,
    openRevealed: false,
    isCorrect: false,
    hearts: HEARTS,
    correctCount: 0,
    wrongCount: 0,
    finished: false,
    completed: false,
    xpEarned: 0,
    accuracy: 0,
    bonus: 0,
    weakUnits: [],
    unitStats: {},
    total: questions.length,
    startedAt: Date.now(),
    confettiShown: false
  };
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function startLesson(unitId, lessonId) {
  const unit = getUnit(unitId);
  const lesson = getLesson(unitId, lessonId);
  if (!unit || !lesson) return;
  startSession({
    title: `${unit.title} · ${lesson.title}`,
    questions: lesson.questions,
    mode: 'lesson',
    unitId,
    lessonId,
    color: unit.color,
    soft: unit.soft
  });
}

function startCheckpoint(unitId) {
  const unit = getUnit(unitId);
  if (!unit) return;
  startSession({
    title: `${unit.title} · 单元挑战`,
    questions: sample(unitQuestions(unit), 8),
    mode: 'checkpoint',
    unitId,
    checkpointIdValue: checkpointId(unit),
    color: unit.color,
    soft: unit.soft
  });
}

function startExam() {
  startSession({
    title: '掌握度挑战',
    questions: sample(allQuestions(), 20),
    mode: 'exam',
    color: '#1CB0F6',
    soft: '#DDF4FF'
  });
}

function startReview(ids = null) {
  let questions;
  if (Array.isArray(ids)) {
    questions = ids.map(findQuestion).filter(Boolean);
  } else {
    questions = state.wrongIds.map(findQuestion).filter(Boolean);
  }
  if (!questions.length) {
    showToast('错题本是空的，先去闯一关吧。');
    return;
  }
  startSession({
    title: '错题复习',
    questions: sample(questions, Math.min(8, questions.length)),
    mode: 'review',
    color: '#FFC800',
    soft: '#FFF7D6'
  });
}

function startRecommended() {
  const rec = getRecommended();
  if (rec.type === 'lesson') startLesson(rec.unit.id, rec.lesson.id);
  else if (rec.type === 'checkpoint') startCheckpoint(rec.unit.id);
  else startExam();
}

function currentQuestion() { return session ? session.questions[session.index] : null; }

function recordAttempt(q, ok) {
  const rec = state.questions[q.id] || { correct: 0, wrong: 0, streak: 0, last: null, attempts: 0, lastAt: 0 };
  rec.attempts++;
  rec.lastAt = Date.now();
  if (ok) {
    rec.correct++;
    rec.streak++;
    rec.last = 'correct';
    state.wrongIds = state.wrongIds.filter(id => id !== q.id);
  } else {
    rec.wrong++;
    rec.streak = 0;
    rec.last = 'wrong';
    if (!state.wrongIds.includes(q.id)) state.wrongIds.unshift(q.id);
  }
  state.questions[q.id] = rec;
  state.stats.total++;
  if (ok) state.stats.correct++;

  if (session) {
    const uid = QUESTION_UNIT[q.id];
    if (uid && session.unitStats[uid]) {
      session.unitStats[uid].total++;
      if (ok) session.unitStats[uid].correct++;
      else session.unitStats[uid].wrong++;
    }
  }
  save();
}

function selectOption(i) {
  if (!session || session.checked) return;
  session.selected = i;
  render();
}

function setFill(value) {
  if (!session || session.checked) return;
  session.selected = value;
}

function submitAnswer() {
  if (!session || session.checked) return;
  const q = currentQuestion();
  if (!q) return;
  if (q.type === 'open') {
    if (!session.openRevealed) { session.openRevealed = true; render(); }
    return;
  }
  if (session.selected === null || session.selected === '') return;

  let ok = false;
  if (q.type === 'fill') {
    const v = normalizeFill(session.selected);
    ok = q.accepted.some(a => normalizeFill(a) === v);
  } else {
    ok = session.selected === q.correct;
  }

  session.checked = true;
  session.isCorrect = ok;
  if (ok) {
    session.correctCount++;
  } else {
    session.wrongCount++;
    session.hearts = Math.max(0, session.hearts - 1);
  }
  recordAttempt(q, ok);
  render();
}

function revealOpen() {
  if (!session || session.checked) return;
  session.openRevealed = true;
  render();
}

function selfAssess(ok) {
  if (!session || session.checked) return;
  const q = currentQuestion();
  if (!q) return;
  session.checked = true;
  session.isCorrect = !!ok;
  if (ok) {
    session.correctCount++;
  } else {
    session.wrongCount++;
    session.hearts = Math.max(0, session.hearts - 1);
  }
  recordAttempt(q, ok);
  render();
}

function nextQuestion() {
  if (!session) return;
  if (session.hearts <= 0) {
    finishSession(false);
    return;
  }
  if (session.index >= session.questions.length - 1) {
    finishSession(true);
    return;
  }
  session.index++;
  session.checked = false;
  session.openRevealed = false;
  session.selected = null;
  session.isCorrect = false;
  render();
}

function finishSession(completed) {
  if (!session) return;
  const s = session;
  const accuracy = s.total ? s.correctCount / s.total : 0;
  let bonus = 0;
  if (completed) {
    if (s.mode === 'lesson' && s.wrongCount === 0) bonus = 20;
    if (s.mode === 'checkpoint') bonus = 30;
    if (s.mode === 'exam') bonus = 50;
    if (s.mode === 'review' && s.wrongCount === 0) bonus = 10;
  }
  const xp = completed ? s.correctCount * 10 + bonus : s.correctCount * 5;
  ensureDaily();
  state.xp += xp;
  state.dailyXp += xp;

  if (completed) markActive();

  if (s.mode === 'lesson' && completed && s.lessonId) {
    const prev = state.completed[s.lessonId];
    state.completed[s.lessonId] = {
      best: Math.max(prev?.best || 0, accuracy),
      date: Date.now(),
      type: 'lesson'
    };
  }
  if (s.mode === 'checkpoint' && completed && s.checkpointId) {
    const prev = state.completed[s.checkpointId];
    state.completed[s.checkpointId] = {
      best: Math.max(prev?.best || 0, accuracy),
      date: Date.now(),
      type: 'checkpoint'
    };
  }
  if (s.mode === 'exam') {
    state.history.unshift({
      date: Date.now(),
      score: s.correctCount,
      total: s.total,
      accuracy: Math.round(accuracy * 100)
    });
    state.history = state.history.slice(0, 10);
  }

  s.finished = true;
  s.completed = completed;
  s.accuracy = accuracy;
  s.bonus = bonus;
  s.xpEarned = xp;
  const weak = Object.entries(s.unitStats)
    .map(([uid, v]) => ({ uid, ...v }))
    .filter(v => v.wrong > 0)
    .sort((a, b) => b.wrong - a.wrong)
    .slice(0, 3);
  s.weakUnits = weak;

  save();
  render();
  if (completed) setTimeout(confetti, 80);
}

function retrySession() {
  if (!session) return;
  const mode = session.mode;
  if (mode === 'lesson') startLesson(session.unitId, session.lessonId);
  else if (mode === 'checkpoint') startCheckpoint(session.unitId);
  else if (mode === 'exam') startExam();
  else if (mode === 'review') startReview();
}

/* ---------- lesson render ---------- */
function optionClass(i, q) {
  if (session.checked) {
    if (i === q.correct) return 'correct';
    if (i === session.selected && !session.isCorrect) return 'wrong';
    return '';
  }
  return session.selected === i ? 'selected' : '';
}

function renderInput(q) {
  if (q.type === 'open') {
    if (!session.openRevealed && !session.checked) {
      return `<div class="open-hint">先自己写出答案，再点击“查看参考答案”。</div>`;
    }
    return `<div class="open-answer"><div class="open-answer-label">参考答案</div><div class="open-answer-text">${q.answer}</div></div>`;
  }
  if (q.type === 'fill') {
    let cls = '';
    if (session.checked) cls = session.isCorrect ? 'correct' : 'wrong';
    return `
      <div class="fill-wrap">
        <input id="fillInput" class="fill-input ${cls}" type="text" value="${escapeHTML(session.selected ?? '')}"
          placeholder="输入答案" autocomplete="off" ${session.checked ? 'disabled' : ''}
          oninput="setFill(this.value)" />
        <div class="fill-hint">${session.checked ? (session.isCorrect ? '回答正确' : `参考答案：${q.accepted[0]}`) : '输入后按 Enter 或点击检查'}</div>
      </div>`;
  }
  return `<div class="options">${q.options.map((opt, i) => `
    <button class="option ${optionClass(i, q)}" onclick="selectOption(${i})" ${session.checked ? 'disabled' : ''}>
      <span class="letter">${String.fromCharCode(65 + i)}</span>
      <span class="option-text">${opt}</span>
    </button>`).join('')}</div>`;
}

function renderLesson() {
  const q = currentQuestion();
  if (!q) return '';
  const nextLabel = session.hearts <= 0 || session.index >= session.total - 1 ? '查看结果' : '继续';
  const canCheck = session.selected !== null && session.selected !== '';
  const progress = Math.round(((session.index + (session.checked ? 1 : 0)) / session.total) * 100);

  return `
  <div class="lesson-shell" style="--lesson-color:${session.color};--lesson-soft:${session.soft}">
    <div class="lesson-top">
      <button class="lesson-close" aria-label="退出本关" onclick="openExitModal()">✕</button>
      <div class="lesson-progress"><div style="width:${progress}%"></div></div>
      <div class="lesson-hearts" aria-label="生命">${'❤️'.repeat(session.hearts)}${'🤍'.repeat(HEARTS - session.hearts)}</div>
    </div>

    <div class="question-card">
      <div class="q-meta">
        <span class="q-tag">${q.tag}</span>
        ${q.source ? `<span class="q-source">${q.source}</span>` : ''}
        <span class="q-source">${session.index + 1} / ${session.total}</span>
      </div>
      ${q.structure ? `<div class="structure-wrap"><img class="structure-img" src="${q.structure}" alt="命名题结构式" /></div>` : ''}
      ${q.image ? `<div class="figure-wrap"><img class="figure-img" src="${q.image}" alt="原题配图" /></div>` : ''}
      <h2>${q.prompt}</h2>
      ${renderInput(q)}
    </div>

    ${session.checked ? `
      <div class="feedback ${session.isCorrect ? 'correct' : 'wrong'}">
        <div class="feedback-icon">${session.isCorrect ? '✅' : '💡'}</div>
        <div class="feedback-copy">
          <h3>${q.type === 'open' ? (session.isCorrect ? '已标记为掌握' : '已加入错题') : (session.isCorrect ? '答对了！' : '再想想')}</h3>
          <p>${q.type === 'open' ? q.explanation : (session.isCorrect ? q.explanation : `${q.type === 'fill' ? '参考答案：' + q.accepted[0] + '。' : '正确答案：' + q.options[q.correct] + '。'}${q.explanation}`)}</p>
        </div>
        <button class="btn ${session.isCorrect ? 'green' : 'light'} next-btn" onclick="nextQuestion()">${nextLabel}</button>
      </div>` : (q.type === 'open' && session.openRevealed ? `
      <div class="self-assess">
        <span>对比参考答案，你的答案：</span>
        <button class="btn light" onclick="selfAssess(false)">还需要练</button>
        <button class="btn green" onclick="selfAssess(true)">我答对了</button>
      </div>` : `
      <div class="lesson-footer">
        <button class="btn green big" ${q.type === 'open' ? '' : (canCheck ? '' : 'disabled')} onclick="${q.type === 'open' ? 'revealOpen()' : 'submitAnswer()'}">${q.type === 'open' ? '查看参考答案' : '检查'}</button>
      </div>`)}
  </div>`;
}

/* ---------- result ---------- */
function renderResult() {
  const s = session;
  const unit = s.unitId ? getUnit(s.unitId) : null;
  const unitM = unit ? Math.round(unitMastery(unit) * 100) : 0;
  const remaining = state.wrongIds.length;
  let title = '本关完成！';
  let sub = '漂亮，继续下一关。';
  if (!s.completed) {
    title = '爱心用完了';
    sub = '别灰心，看看解析，再来一次。';
  } else if (s.mode === 'checkpoint') {
    title = '单元挑战完成！';
    sub = '这个单元的掌握度已经更新。';
  } else if (s.mode === 'exam') {
    title = '掌握度挑战完成！';
    sub = '看看薄弱单元，再回错题本复习。';
  } else if (s.mode === 'review') {
    title = remaining === 0 ? '错题清空！' : '错题复习完成';
    sub = remaining === 0 ? '这一步走得漂亮。' : `还剩 ${remaining} 道错题，继续复习。`;
  }

  let actions = '';
  if (!s.completed) {
    actions = `
      <button class="btn green big" onclick="retrySession()">再试一次</button>
      <button class="btn light big" onclick="setView('home')">返回学习</button>`;
  } else if (s.mode === 'lesson') {
    actions = `
      <button class="btn green big" onclick="startRecommended()">继续下一关</button>
      <button class="btn light big" onclick="setView('home')">返回学习</button>`;
  } else if (s.mode === 'checkpoint') {
    actions = `
      <button class="btn green big" onclick="startRecommended()">继续下一关</button>
      <button class="btn light big" onclick="setView('mastery')">查看掌握度</button>`;
  } else if (s.mode === 'exam') {
    actions = `
      <button class="btn green big" onclick="setView('mistakes')">查看错题</button>
      <button class="btn light big" onclick="startExam()">再来一次</button>`;
  } else if (s.mode === 'review') {
    actions = `
      ${remaining > 0 ? '<button class="btn green big" onclick="startReview()">继续复习</button>' : ''}
      <button class="btn light big" onclick="setView('mistakes')">返回错题本</button>`;
  }

  const weak = s.weakUnits.map(w => {
    const u = getUnit(w.uid);
    return u ? `<span class="weak-chip" style="--unit-color:${u.color}">${u.title} · 错 ${w.wrong} 题</span>` : '';
  }).join('');

  return `
  <div class="result">
    ${s.completed ? '<div class="result-burst">🎉</div>' : ''}
    ${mascotSVG()}
    <div class="eyebrow">${s.mode === 'exam' ? 'CHALLENGE REPORT' : 'LESSON COMPLETE'}</div>
    <h1>${title}</h1>
    <p class="result-sub">${sub}</p>
    <div class="result-chips">
      <span class="result-chip">本关正确率 <b>${Math.round(s.accuracy * 100)}%</b></span>
      <span class="result-chip">XP <b>+${s.xpEarned}</b></span>
      ${s.bonus ? `<span class="result-chip bonus">全对奖励 <b>+${s.bonus}</b></span>` : ''}
      ${unit ? `<span class="result-chip">单元掌握度 <b>${unitM}%</b></span>` : ''}
    </div>
    ${s.mode === 'exam' && weak ? `<div class="weak-block"><div class="weak-title">薄弱单元</div><div class="weak-chips">${weak}</div></div>` : ''}
    ${s.mode === 'review' ? `<div class="remaining-wrong">错题本还剩 <b>${remaining}</b> 道</div>` : ''}
    <div class="result-actions">${actions}</div>
  </div>`;
}

/* ---------- modal / settings ---------- */
function openSettings() {
  modalOpen = true;
  document.getElementById('modalRoot').innerHTML = `
    <div class="modal-backdrop" onclick="if(event.target===this) closeModal()">
      <div class="modal" role="dialog" aria-modal="true">
        <h2>学习设置</h2>
        <p class="muted-text">进度保存在本机浏览器里；换浏览器或清缓存会丢失。</p>
        <label class="field-label" for="nameInput">昵称</label>
        <input id="nameInput" class="text-input" maxlength="16" value="${escapeHTML(state.name)}" />
        <div class="modal-actions">
          <button class="btn light" onclick="closeModal()">取消</button>
          <button class="btn green" onclick="saveName()">保存</button>
        </div>
        <div class="modal-divider"></div>
        <div class="modal-links">
          <button class="link-btn" onclick="exportData()">导出学习记录（JSON）</button>
          <button class="link-btn danger" onclick="resetProgress()">重置所有进度</button>
        </div>
      </div>
    </div>`;
}

function openExitModal() {
  modalOpen = true;
  document.getElementById('modalRoot').innerHTML = `
    <div class="modal-backdrop" onclick="if(event.target===this) closeModal()">
      <div class="modal" role="dialog" aria-modal="true">
        <h2>退出本关？</h2>
        <p>已经答过的题会保留记录，但本关不会算完成。</p>
        <div class="modal-actions">
          <button class="btn light" onclick="closeModal()">继续学习</button>
          <button class="btn green" onclick="exitSession()">退出</button>
        </div>
      </div>
    </div>`;
}

function closeModal() {
  modalOpen = false;
  document.getElementById('modalRoot').innerHTML = '';
}
function exitSession() {
  session = null;
  closeModal();
  view = 'home';
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
function saveName() {
  const el = document.getElementById('nameInput');
  if (el) state.name = el.value.trim() || '同学';
  save();
  closeModal();
  render();
}
function resetProgress() {
  if (!confirm('确定要重置所有学习进度吗？此操作不可撤销。')) return;
  try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
  location.reload();
}
function exportData() {
  const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), state }, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `chemiQuest-学习记录-${dateKey()}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast('学习记录已导出');
}

/* ---------- toast / confetti ---------- */
function showToast(text) {
  const root = document.getElementById('toastRoot');
  if (!root) return;
  root.innerHTML = `<div class="toast">${escapeHTML(text)}</div>`;
  setTimeout(() => { root.innerHTML = ''; }, 2200);
}

function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const colors = ['#58CC02', '#1CB0F6', '#FFC800', '#FF4B4B', '#CE82FF', '#FF9600'];
  const root = document.getElementById('confettiRoot');
  if (!root) return;
  root.innerHTML = '';
  for (let i = 0; i < 34; i++) {
    const piece = document.createElement('i');
    piece.className = 'confetti-piece';
    piece.style.left = `${Math.random() * 100}vw`;
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.animationDelay = `${Math.random() * 0.35}s`;
    piece.style.animationDuration = `${1.5 + Math.random() * 1.5}s`;
    piece.style.transform = `rotate(${Math.random() * 360}deg)`;
    root.appendChild(piece);
  }
  setTimeout(() => { root.innerHTML = ''; }, 3200);
}

/* ---------- keyboard ---------- */
document.addEventListener('keydown', e => {
  if (modalOpen) {
    if (e.key === 'Escape') closeModal();
    return;
  }
  if (!session) return;
  if (session.finished) {
    if (e.key === 'Enter') {
      const btn = document.querySelector('.result-actions .btn');
      if (btn) btn.click();
    }
    return;
  }
  const q = currentQuestion();
  if (!q) return;
  if (e.key === 'Enter') {
    e.preventDefault();
    if (session.checked) nextQuestion();
    else submitAnswer();
    return;
  }
  if (!session.checked && q.type !== 'fill' && /^[1-4]$/.test(e.key)) {
    const idx = Number(e.key) - 1;
    if (idx < q.options.length) selectOption(idx);
  }
});

/* ---------- boot ---------- */
function init() {
  ensureDaily();
  const hash = (location.hash || '').replace('#', '');
  if (['home', 'mastery', 'mistakes', 'exam'].includes(hash)) view = hash;
  render();
}

window.addEventListener('hashchange', () => {
  const hash = (location.hash || '').replace('#', '');
  if (!session && ['home', 'mastery', 'mistakes', 'exam'].includes(hash)) {
    view = hash;
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
});
window.addEventListener('DOMContentLoaded', init);
