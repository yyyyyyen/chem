const fs = require('fs');
const path = require('path');
const data = JSON.parse(fs.readFileSync(path.join(__dirname, '../assets/data.json'), 'utf8'));

const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const inline = (text) => esc(text).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
function rich(text) {
  const lines = String(text || '').split('\n');
  const out = [];
  let inList = false;
  const close = () => { if (inList) { out.push('</ul>'); inList = false; } };
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) { close(); continue; }
    if (/^[-•]\s+/.test(line)) {
      if (!inList) { out.push('<ul>'); inList = true; }
      out.push(`<li>${inline(line.replace(/^[-•]\s+/, ''))}</li>`);
    } else {
      close();
      out.push(`<p>${inline(line)}</p>`);
    }
  }
  close();
  return out.join('');
}
const brand = `<svg class="mark" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4.5 40.4 14v20L24 43.5 7.6 34V14Z" fill="#f4c64e" stroke="#18362d" stroke-width="1.1"/><path d="M15.2 30.2c4.4-9 8.9-12.4 17.2-16.4" fill="none" stroke="#18362d" stroke-width="1.7" stroke-linecap="round"/><circle cx="15.2" cy="30.2" r="3.2" fill="#ff6b4a"/><circle cx="24" cy="21.8" r="2.3" fill="#18362d"/><circle cx="32.4" cy="13.8" r="2.7" fill="#fffdf6"/></svg>`;
const chapterMap = Object.fromEntries(data.chapters.map((c) => [c.id, c]));

function questionBlock(q, index) {
  const filled = !q.sourceAnswer;
  const options = q.options.map((opt, i) => `<div class="option"><span class="letter">${'ABCDE'[i]}</span><span>${esc(opt)}</span></div>`).join('');
  return `<article class="q-block">
    <div class="q-head">
      <span class="q-id">${esc(q.chapterLabel)} · Q${q.num}</span>
      <span class="q-tags">${q.hot ? '<span class="badge hot">高频</span>' : ''}${filled ? '<span class="badge filled">补全</span>' : ''}</span>
    </div>
    <div class="q-stem">${esc(q.stem)}</div>
    <div class="options">${options}</div>
    <div class="q-answer"><span class="answer-label">答案</span><strong>${esc(q.answer)}</strong></div>
    <div class="q-exp"><span class="exp-label">解析</span>${esc(q.explanation)}</div>
    ${q.flag ? `<div class="q-flag"><strong>注意</strong> ${esc(q.flag)}</div>` : ''}
  </article>`;
}

function multiBlock(q, index) {
  const options = q.options.map((opt, i) => `<div class="option"><span class="letter">${'ABCDE'[i]}</span><span>${esc(opt)}</span></div>`).join('');
  return `<article class="q-block">
    <div class="q-head"><span class="q-id">多选 · Q${index + 1} · ${esc(q.topic)}</span><span class="q-tags"><span class="badge hot">多选</span></span></div>
    <div class="q-stem">${esc(q.stem)}</div>
    <div class="options">${options}</div>
    <div class="q-answer"><span class="answer-label">答案</span><strong>${esc(q.answer.split('').join(' '))}</strong></div>
    <div class="q-exp"><span class="exp-label">解析</span>${esc(q.explanation)}</div>
  </article>`;
}

function judgmentBlock(q, index) {
  return `<article class="q-block">
    <div class="q-head"><span class="q-id">判断 · Q${index + 1} · ${esc(q.topic)}</span><span class="q-tags"><span class="badge">判断</span></span></div>
    <div class="q-stem">${esc(q.stem)}</div>
    <div class="q-answer"><span class="answer-label">答案</span><strong>${q.answer ? '正确' : '错误'}</strong></div>
    <div class="q-exp"><span class="exp-label">解析</span>${esc(q.explanation)}</div>
  </article>`;
}

const knowledge = data.knowledge.map((group) => `
  <section class="kp-group avoid-break">
    <h3>${esc(group.title)}</h3>
    <p class="kp-sub">${esc(group.subtitle)}</p>
    <ol>${group.items.map((item) => `<li><span class="num">${esc(item.n)}</span><span>${esc(item.text)}</span></li>`).join('')}</ol>
  </section>`).join('');

const topics = data.topics.map((topic, i) => `
  <article class="topic avoid-break">
    <div class="topic-meta"><span>专题 ${topic.no}</span><span>${esc(topic.tag)}</span></div>
    <h3>${esc(topic.title)}</h3>
    <p class="topic-summary">${esc(topic.summary)}</p>
    <ul>${topic.points.map((point) => `<li>${esc(point)}</li>`).join('')}</ul>
  </article>`).join('');

const numbers = data.numbers.map((n) => `<div class="number"><strong>${esc(n.value)}</strong><span>${esc(n.unit)}</span><small>${esc(n.label)}</small></div>`).join('');
const confusions = data.confusions.map((group) => `
  <section class="confusion avoid-break">
    <h3>${esc(group.group)}</h3>
    <table>${group.items.map((item) => `<tr><th>${esc(item.topic)}</th><td>${esc(item.fact)}</td></tr>`).join('')}</table>
  </section>`).join('');

const essays = data.essays.map((essay) => `
  <article class="essay">
    <div class="eyebrow">${esc(essay.kicker)} · ${esc(essay.points)} · ${esc(essay.tag)}</div>
    <h2>${esc(essay.title)}</h2>
    <p class="prompt">${esc(essay.prompt)}</p>
    <div class="memory"><strong>先背这条链：</strong>${esc(essay.memory)}</div>
    ${essay.parts.map((part) => `<section class="essay-part avoid-break"><h3>${esc(part.title)}</h3><p class="part-question">${esc(part.question)}</p><div class="answer">${rich(part.answer)}</div></section>`).join('')}
  </article>`).join('');

const examples = data.examples.map((ex) => `
  <article class="example avoid-break">
    <div class="example-head"><span class="example-no">例 ${ex.no}</span><h3>${esc(ex.title)}</h3>${ex.must ? '<span class="badge hot">重点</span>' : ''}</div>
    <p class="example-tag">${esc(ex.tag)}</p>
    <p class="prompt">${esc(ex.prompt)}</p>
    <div class="answer">${rich(ex.answer)}</div>
  </article>`).join('');

const singleChapters = data.chapters.map((chapter, chapterIndex) => {
  const questions = chapter.questions.map((id) => data.questions[id]);
  return `<section class="chapter-section ${chapterIndex > 0 ? 'page-break' : ''}">
    <div class="chapter-head" style="--accent:${chapter.accent}">
      <div class="chapter-kicker">CHAPTER ${chapter.num}</div>
      <h2>${esc(chapter.title)}</h2>
      <p>${esc(chapter.blurb)} · 共 ${questions.length} 道</p>
    </div>
    ${questions.map(questionBlock).join('')}
  </section>`;
}).join('');

const errata = data.errata.map((e) => `<div class="erratum"><strong>${esc(e.title)}</strong><p>${esc(e.body)}</p></div>`).join('');
const methods = data.meta.dataNote.methods.map((method) => `<li>${esc(method)}</li>`).join('');
const priorities = data.priorities.map((p) => `<section class="priority avoid-break"><h3>${esc(p.title)}</h3><span>${esc(p.level)}</span><ul>${p.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul></section>`).join('');

const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>25级生物化学期末冲刺手册 · 生化航线</title>
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<style>
  :root { --ink:#18362d; --muted:#5f7368; --coral:#ff6b4a; --sun:#f4c64e; --paper:#fbf7ed; --line:#d4c5ae; --soft:#eee3d1; }
  * { box-sizing: border-box; }
  @page { size: A4; margin: 16mm 15mm 17mm; }
  html { background: #fff; }
  body { margin: 0; color: var(--ink); font-family: "PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif; font-size: 9.8pt; line-height: 1.65; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  h1, h2, h3, h4 { font-family: "Songti SC","STSong","Noto Serif CJK SC",serif; }
  p { margin: 0 0 8px; }
  strong { color: var(--ink); }
  .cover { min-height: 252mm; display: flex; flex-direction: column; justify-content: space-between; break-after: page; position: relative; overflow: hidden; padding: 4mm 0; }
  .cover:before { content:""; position:absolute; right:-40mm; top:-40mm; width:130mm; height:130mm; border-radius:50%; background: radial-gradient(circle, rgba(244,198,74,.48), transparent 68%); z-index:-1; }
  .cover .top { display:flex; align-items:center; gap:10px; }
  .mark { width: 18mm; height: 18mm; }
  .brand { font-family:"Songti SC",serif; font-size: 21pt; font-weight:900; letter-spacing:.04em; }
  .brand small { display:block; font-family:monospace; font-size:6.5pt; font-weight:400; letter-spacing:.16em; color:var(--muted); }
  .cover .middle { margin-top: 6mm; }
  .cover .eyebrow { font-family:monospace; font-size:8pt; letter-spacing:.14em; color:var(--coral); text-transform:uppercase; }
  .cover h1 { font-size: 46pt; line-height:1.08; margin: 7mm 0 5mm; letter-spacing:-.03em; }
  .cover h1 em { font-style:normal; color:var(--coral); }
  .cover .subtitle { font-family:"Songti SC",serif; font-size:18pt; margin-bottom: 7mm; }
  .cover .desc { max-width: 125mm; color:var(--muted); font-size:11pt; line-height:1.8; }
  .cover .stats { display:grid; grid-template-columns: repeat(4,1fr); gap:3mm; margin-top: 12mm; }
  .cover .stat { border:1px solid var(--line); border-radius:4mm; padding:4mm; background:rgba(251,247,237,.7); }
  .cover .stat strong { display:block; font-family:"Songti SC",serif; font-size:24pt; line-height:1; }
  .cover .stat span { display:block; color:var(--muted); font-size:8pt; margin-top:1.5mm; }
  .cover .bottom { display:flex; justify-content:space-between; align-items:flex-end; gap:8mm; border-top:1px solid var(--line); padding-top:4mm; color:var(--muted); font-size:8.5pt; }
  .cover .bottom strong { display:block; color:var(--ink); font-size:10pt; margin-bottom:1mm; }
  .toc { break-after: page; padding-top: 2mm; }
  .toc h2, .part-title { font-size: 28pt; margin: 0 0 7mm; line-height:1.15; }
  .toc ol { list-style:none; margin:0; padding:0; border-top:1px solid var(--line); }
  .toc li { display:grid; grid-template-columns: 12mm 1fr; gap:4mm; padding:4mm 0; border-bottom:1px solid var(--line); font-size:11pt; }
  .toc li span { color:var(--coral); font-family:monospace; font-size:8.5pt; }
  .toc.li { color:var(--muted); }
  .toc .toc-note { margin-top: 10mm; padding:5mm; border:1px dashed var(--line); border-radius:3mm; color:var(--muted); font-size:9pt; }
  .eyebrow { color:var(--coral); font-family:monospace; font-size:7.5pt; letter-spacing:.12em; text-transform:uppercase; }
  .page-break { break-before: page; }
  .part-head { break-before: page; margin-bottom: 10mm; padding-bottom: 6mm; border-bottom: 2px solid var(--ink); }
  .part-head .page-break { display:none; }
  .part-head h2 { font-size: 32pt; margin:4mm 0 3mm; line-height:1.1; }
  .part-head p { color:var(--muted); font-size:10pt; margin:0; }
  .overview { padding: 6mm; border:1px solid var(--line); border-radius:4mm; background:var(--paper); margin-bottom:8mm; }
  .overview h3 { margin:0 0 3mm; font-size:16pt; }
  .overview table { width:100%; border-collapse:collapse; font-size:9pt; }
  .overview th, .overview td { padding:2.6mm 2mm; border-bottom:1px solid var(--line); text-align:left; vertical-align:top; }
  .overview th { color:var(--muted); font-weight:600; width:28%; }
  .twocol { display:grid; grid-template-columns: 1fr 1fr; gap: 5mm; }
  .kp-group { border:1px solid var(--line); border-radius:3mm; padding:4mm; background:#fff; break-inside:avoid; }
  .kp-group h3 { margin:0; font-size:14pt; }
  .kp-sub { color:var(--muted); font-size:8pt; margin:1mm 0 3mm; }
  .kp-group ol { margin:0; padding:0; list-style:none; }
  .kp-group li { display:grid; grid-template-columns: 9mm 1fr; gap:2mm; border-top:1px dashed var(--line); padding:2.2mm 0; font-size:8.7pt; line-height:1.55; }
  .kp-group .num { color:var(--coral); font-family:monospace; font-size:7.5pt; }
  .section-title { display:flex; align-items:baseline; justify-content:space-between; gap:5mm; margin:10mm 0 5mm; border-bottom:1.5px solid var(--ink); padding-bottom:2mm; break-after:avoid; }
  .section-title h2 { margin:0; font-size:22pt; }
  .section-title span { color:var(--muted); font-size:8pt; }
  .topic-grid { display:grid; grid-template-columns:1fr 1fr; gap:4mm; }
  .topic { border:1px solid var(--line); border-radius:3mm; padding:4mm; break-inside:avoid; }
  .topic-meta { display:flex; justify-content:space-between; color:var(--coral); font-family:monospace; font-size:7pt; }
  .topic h3 { margin:2mm 0 2mm; font-size:14pt; }
  .topic-summary { color:var(--ink); border-left:2px solid var(--coral); padding-left:3mm; margin:0 0 2mm; font-size:8.5pt; }
  .topic ul { margin:0; padding-left:5mm; color:var(--muted); font-size:8pt; line-height:1.55; }
  .topic li { margin:1.2mm 0; }
  .number-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:2.5mm; }
  .number { display:grid; grid-template-columns: auto 1fr; align-items:baseline; column-gap:2mm; border:1px solid var(--line); border-radius:2.5mm; padding:2.8mm; break-inside:avoid; }
  .number strong { font-family:"Songti SC",serif; font-size:17pt; }
  .number span { color:var(--muted); font-size:7pt; }
  .number small { grid-column:1 / -1; color:var(--muted); font-size:7pt; margin-top:1mm; }
  .confusion-grid { display:grid; grid-template-columns:1fr 1fr; gap:4mm; }
  .confusion { border:1px solid var(--line); border-radius:3mm; padding:4mm; break-inside:avoid; }
  .confusion h3 { margin:0 0 2mm; font-size:14pt; }
  .confusion table { width:100%; border-collapse:collapse; font-size:8pt; }
  .confusion th, .confusion td { padding:1.8mm 0; border-top:1px dashed var(--line); text-align:left; vertical-align:top; }
  .confusion th { width:38%; color:var(--muted); font-weight:500; }
  .priority-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:3mm; }
  .priority { border:1px solid var(--line); border-radius:3mm; padding:4mm; break-inside:avoid; }
  .priority h3 { margin:0; font-size:12pt; }
  .priority > span { color:var(--coral); font-family:monospace; font-size:7pt; }
  .priority ul { margin:2mm 0 0; padding-left:4mm; color:var(--muted); font-size:8pt; }
  .priority li { margin:1.2mm 0; }
  .essay { margin-bottom: 10mm; padding-bottom: 7mm; border-bottom: 1px solid var(--line); break-inside: auto; }
  .essay + .essay { break-before: page; }
  .essay > .eyebrow, .essay > h2, .essay > .prompt, .essay > .memory { break-inside: avoid; }
  .essay > .eyebrow { break-after: avoid; }
  .essay > h2 { break-after: avoid; }
  .essay > .prompt { break-after: avoid; }
  .essay > .memory { break-after: avoid; }
  .essay h2 { font-size: 22pt; margin: 3mm 0; }
  .essay .prompt { font-size: 9pt; color:var(--ink); }
  .memory { margin: 4mm 0; padding: 3mm 4mm; border: 1px dashed var(--line); border-radius: 3mm; font-size: 8.5pt; }
  .essay-part { margin-top: 5mm; }
  .essay-part h3 { font-size: 13pt; margin: 0 0 1mm; break-after: avoid; }
  .part-question { color: var(--muted); font-size: 8.5pt; margin: 0 0 2mm; }
  .answer { font-size: 9pt; }
  .answer p { margin: 0 0 3mm; }
  .answer ul { margin: 1mm 0 3mm; padding-left: 5mm; }
  .answer li { margin: 1mm 0; }
  .answer strong { color: var(--ink); }
  .example { border: 1px solid var(--line); border-radius: 3mm; padding: 4mm; margin-bottom: 4mm; break-inside: avoid; }
  .example-head { display:flex; align-items:center; gap:3mm; }
  .example-head h3 { margin:0; font-size:13pt; flex:1; }
  .example-no { color:var(--coral); font-family:monospace; font-size:7.5pt; }
  .example-tag { color:var(--muted); font-size:7.5pt; margin:1mm 0 2mm; }
  .badge { display:inline-block; padding:0.5mm 2mm; border-radius:99px; background:var(--soft); color:var(--muted); font-size:7pt; margin-left:1.5mm; }
  .badge.hot { background:#f6e4b8; color:#805c00; }
  .badge.filled { background:#e2f0e5; color:#2c755c; }
  .chapter-section { break-before: page; }
  .chapter-section:first-child { break-before: auto; }
  .chapter-head { border-left: 2.5mm solid var(--accent); padding: 0 0 0 4mm; margin-bottom: 6mm; break-after: avoid; }
  .chapter-kicker { color: var(--accent); font-family: monospace; font-size: 7pt; letter-spacing:.1em; }
  .chapter-head h2 { font-size: 24pt; margin: 1mm 0 0; }
  .chapter-head p { color: var(--muted); font-size: 8.5pt; margin: 0; }
  .q-block { break-inside: avoid; padding: 0 0 4mm; margin: 0 0 4mm; border-bottom: .3pt solid #e1d5c4; }
  .q-head { display:flex; justify-content:space-between; gap:5mm; margin-bottom:1.5mm; }
  .q-id { color:var(--muted); font-family:monospace; font-size:7pt; }
  .q-stem { font-family:"Songti SC",serif; font-size:11pt; font-weight:700; margin: 0 0 2mm; line-height:1.45; }
  .options { display:grid; grid-template-columns:1fr 1fr; gap:1mm 4mm; margin: 0 0 2mm; }
  .option { display:grid; grid-template-columns:4mm 1fr; gap:1mm; font-size:8.5pt; line-height:1.5; }
  .letter { color:var(--muted); font-family:monospace; font-size:7pt; }
  .q-answer { font-size:8.5pt; margin-bottom:1mm; }
  .answer-label { color:var(--coral); font-family:monospace; font-size:6.5pt; margin-right:2mm; }
  .q-exp { color:var(--muted); font-size:8.2pt; line-height:1.55; }
  .exp-label { color:var(--ink); font-family:monospace; font-size:6.5pt; margin-right:2mm; }
  .q-flag { margin-top:2mm; padding:2mm 3mm; border:1px solid #e3ce93; border-radius:2mm; background:#fbf3d9; color:#6e530d; font-size:7.8pt; }
  .erratum { border-left:1mm solid var(--coral); padding:2mm 0 2mm 4mm; margin-bottom:4mm; break-inside:avoid; }
  .erratum strong { display:block; font-family:"Songti SC",serif; font-size:11pt; }
  .erratum p { color:var(--muted); font-size:8.5pt; margin:1mm 0 0; }
  .method-list { color:var(--muted); font-size:8.5pt; padding-left:5mm; }
  .method-list li { margin:1.5mm 0; }
  .final-note { margin-top:8mm; padding:4mm; border:1px solid var(--line); border-radius:3mm; background:var(--paper); color:var(--muted); font-size:8.5pt; }
  .avoid-break { break-inside: avoid; }
  @media screen {
    body { max-width: 210mm; margin: 12mm auto; background:#fff; box-shadow: 0 0 30px rgba(0,0,0,.12); padding: 16mm 15mm; }
    @page { margin: 0; }
  }
  @media print {
    body { max-width:none; margin:0; box-shadow:none; padding:0; }
    .cover .bottom { page-break-inside:avoid; }
  }
</style>
</head>
<body>
  <section class="cover">
    <div class="top">${brand}<div class="brand">生化航线<small>BIOCHEM PATH · STUDY HANDBOOK</small></div></div>
    <div class="middle">
      <div class="eyebrow">2025级 · 生物化学 · 期末复习</div>
      <h1>把考点读薄，<br><em>把答案写准。</em></h1>
      <div class="subtitle">25级生物化学期末冲刺手册</div>
      <p class="desc">学习通 120 道单选原题整理版，含 40 道补全答案与逐题解析；另附 10 个高分多选专题、10 道易考判断、2 道综合论述和 12 道基础例题。</p>
      <div class="stats">
        <div class="stat"><strong>${data.meta.stats.single}</strong><span>单选原题</span></div>
        <div class="stat"><strong>${data.meta.dataNote.filledAnswerCount}</strong><span>答案补全</span></div>
        <div class="stat"><strong>${data.meta.stats.multi}</strong><span>高分多选</span></div>
        <div class="stat"><strong>${data.meta.stats.judgment}</strong><span>易考判断</span></div>
      </div>
    </div>
    <div class="bottom">
      <div><strong>整理自</strong>生物化学学习通题库.rtf<br>25级生物复习提纲.doc</div>
      <div><strong>使用建议</strong>先做题，再回到章节；最后用大题和数字表收口。</div>
      <div><strong>答案说明</strong>争议题已标记，考试以任课教师口径为准。</div>
    </div>
  </section>

  <section class="toc">
    <div class="eyebrow">CONTENTS / 目录</div>
    <h2>复习路线</h2>
    <ol>
      <li><span>00</span><strong>考试结构与使用说明</strong></li>
      <li><span>01</span><strong>25 条应会知识点 · 10 个高分专题 · 必背数字 · 易混辨析</strong></li>
      <li><span>02</span><strong>两道综合论述与 12 道基础例题</strong></li>
      <li><span>03</span><strong>学习通原题库：120 道单选（含答案与解析）</strong></li>
      <li><span>04</span><strong>提纲改编：10 道高分多选 + 10 道易考判断</strong></li>
      <li><span>05</span><strong>题库勘误与整理说明</strong></li>
    </ol>
    <div class="toc-note"><strong>阅读顺序：</strong>时间紧时，先看第一部分的高频易混和数字表；想刷题时直接进入第三部分；考前最后一天把第二部分两道综合论述的因果链默写一遍。题目解析里的“补全”标记，对应原题库中没有正确答案记录的 40 道题。</div>
  </section>

  <section class="part-head">
    <div class="eyebrow">PART 00 / ORIENTATION</div>
    <h2>考试结构与使用说明</h2>
    <p>先把“考什么”看清楚，再决定今天刷哪一块。</p>
  </section>
  <section class="overview">
    <h3>从提纲整理的考试结构</h3>
    <table>
      <tr><th>基础篇 · 75 分</th><td>单选 20 题（20 分） · 填空 10 空（10 分） · 判断 10 题（10 分） · 综合分析（35 分）</td></tr>
      <tr><th>高分篇 · 25 分</th><td>多选 5 题 × 2 分（10 分，从 10 个专题中抽） · 论述 2 选 1（15 分）</td></tr>
      <tr><th>复习抓手</th><td>原题库 120 道单选来自学习通作业；多选和判断用提纲覆盖题型；综合论述按“现象—机制—结果”搭因果链。</td></tr>
      <tr><th>使用方式</th><td>先在自己不熟的模式里刷题，做错的题进入错题本；每个专题能独立口述后，再背两道综合论述。</td></tr>
    </table>
    <p class="exam-note">说明：题型与分值依据复习提纲整理；如果授课教师另有通知，以课堂口径为准。原笔记中“必考/必定考”等字样仅代表个人判断，复习时仍以全面掌握为主。</p>
  </section>
  <section class="overview">
    <h3>三步复习法</h3>
    <table>
      <tr><th>01 / 基础过关</th><td>逐条口述 25 条应会知识点，遮住答案重做 12 道基础例题。重点记“四步反应、关键酶、发生部位、产物”。</td></tr>
      <tr><th>02 / 高分突破</th><td>10 个多选专题按“概念—机制—易混点”过一遍；每个专题最后用“多选易考”自测。</td></tr>
      <tr><th>03 / 考前冲刺</th><td>只看高频易混表、数字表、背诵优先级；论述题默写两条因果链，再补细节。</td></tr>
    </table>
  </section>

  <section class="part-head">
    <div class="eyebrow">PART 01 / HIGH-YIELD NOTES</div>
    <h2>高频考点速查</h2>
    <p>25 条应会 · 10 个专题 · 18 个数字 · 27 条易混辨析。</p>
  </section>
  <section class="section-title"><h2>25 条应会知识点</h2><span>按主题重新归类</span></section>
  <div class="twocol">${knowledge}</div>

  <section class="section-title"><h2>十大高分专题</h2><span>多选与专题论述的骨架</span></section>
  <div class="topic-grid">${topics}</div>

  <section class="section-title"><h2>数字必背</h2><span>填空与选择题的快速判断</span></section>
  <div class="number-grid">${numbers}</div>

  <section class="section-title"><h2>高频易混辨析</h2><span>看到绝对化表述先停一下</span></section>
  <div class="confusion-grid">${confusions}</div>

  <section class="section-title"><h2>背诵优先级</h2><span>时间不够时的取舍</span></section>
  <div class="priority-grid">${priorities}</div>

  <section class="part-head">
    <div class="eyebrow">PART 02 / ESSAYS & WORKED EXAMPLES</div>
    <h2>大题与例题</h2>
    <p>两道综合论述，加上 12 道基础例题。先遮住答案口述，再看解析。</p>
  </section>
  ${essays}
  <section class="section-title"><h2>基础篇例题 12 道</h2><span>例 11、12 为重点案例</span></section>
  ${examples}

  <section class="part-head">
    <div class="eyebrow">PART 03 / ORIGINAL QUESTION BANK</div>
    <h2>学习通原题库</h2>
    <p>120 道单选。第 10—13 章原记录未显示正确答案，已按教材与提纲补全；答案中的“补全”标记即指这些题。</p>
  </section>
  ${singleChapters}

  <section class="part-head">
    <div class="eyebrow">PART 04 / ADAPTED QUESTIONS</div>
    <h2>提纲改编题</h2>
    <p>10 道高分多选与 10 道易考判断。用于覆盖考试题型，不是学习通原题。</p>
  </section>
  <section class="section-title"><h2>10 道高分多选</h2><span>考试通常抽 5 道</span></section>
  ${data.multi.map(multiBlock).join('')}
  <section class="section-title"><h2>10 道易考判断</h2><span>绝对化表述要当心</span></section>
  ${data.judgments.map(judgmentBlock).join('')}

  <section class="part-head">
    <div class="eyebrow">APPENDIX / NOTES & ERRATA</div>
    <h2>题库勘误与整理说明</h2>
    <p>保留原题，标注争议；不把“刷题”当成“理解”的替代品。</p>
  </section>
  ${errata}
  <div class="overview">
    <h3>数据与整理说明</h3>
    <ul class="method-list">${methods}</ul>
  </div>
  <div class="final-note"><strong>最后提醒：</strong>考试时一律用黑色水笔答题。选择题先圈出题干里的“正确/错误”“不属于”“最”等限定词；填空题注意专有名词、方向符号和数字单位；论述题先写因果链，再补机制和例子。生物化学论述题最重要的，是把代谢物之间的联系写出来。</div>
</body>
</html>`;

fs.writeFileSync(path.join(__dirname, '../handbook.html'), html);
console.log('handbook.html written', html.length);
