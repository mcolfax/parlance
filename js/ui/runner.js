"use strict";
/* ===================== LESSON RUNNER ===================== */
function runHead(title){
  const peek = !title && Run.started && Run.mode === 'lesson' && Run.lesson && Run.taught && Run.taught.size && hintMode(Run.lesson.level) === 'full'
    ? h('button', { class: 'linkish small words-btn', type: 'button', onclick: () => showWords() }, ic('bulb'), 'Words') : null;
  const close = h('button', { class: 'icon-btn plain', type: 'button', 'aria-label': 'Close', html: IC.close, onclick: () => askLeave() });
  OV.prog = h('i');
  OV.combo = h('span', { class: 'combo', 'aria-live': 'polite' });
  OV.head.replaceChildren(...[close, title ? h('div', { class: 'ov-title' }, title) : h('div', { class: 'progress', role: 'progressbar', 'aria-label': 'Progress' }, OV.prog), peek, OV.combo].filter(Boolean));
}
/* the lesson's words and their meanings, one tap away while the exercises run */
function wordRows(l, lang, only){ return h('div', { class: 'wordlist' }, l.vocab.filter((v, i) => !only || only.has(i)).map(v => h('div', { class: 'wl-row' }, h('div', { class: 't' }, itemText(v, lang)), h('div', { class: 'e' }, v.e.slice(0, 2).join(', ')), speakBtn(v.t, lang)))); }
/* conjugation, article and ending tables from a lesson's tip; fitTables() fits them to the card once it is drawn */
function formsGrid(t, cols){
  const cell = (tag, x) => h(tag, { html: rich(x == null ? '' : x) });
  const pick = r => cols ? [r[0], ...cols.map(i => r[i])] : r;   // cols: which of the other columns this part shows
  return h('div', { class: 'forms-scroll' }, h('table', null, t.head ? h('thead', null, h('tr', null, pick(t.head).map(x => cell('th', x)))) : null,
    h('tbody', null, t.rows.map(r => h('tr', null, pick(r).map((x, i) => cell(i === 0 && !t.head ? 'th' : 'td', x)))))));
}
function formsTable(t){
  const el = h('div', { class: 'forms' }, t.cap ? h('div', { class: 'forms-cap' }, t.cap.replace(/\*\*/g, '')) : null, formsGrid(t));
  el._t = t;
  return el;
}
/* the columns after the first (1 … n-1) in runs of `per` */
function tableParts(n, per){ const out = []; for (let i = 1; i < n; i += per) out.push(Array.from({ length: Math.min(per, n - i) }, (_, k) => i + k)); return out; }
function tableOver(el){ return el.scrollWidth - el.clientWidth; }
/* A table wider than its card first sets tighter (.tight: a smaller type, less padding). If it still doesn't fit, it splits
   (.split) into parts that each repeat the first column, with as many of the other columns as fit, so no column is ever cut
   off at 360–412px. A two-column table can't split and keeps its sideways scroll. Safe to call again (fonts arriving, a resize):
   it starts from the whole table each time. `over` is how many pixels an element is too wide (tests pass their own). */
function fitTables(root, over = tableOver){
  for (const box of root.querySelectorAll('.forms')){
    const t = box._t; if (!t) continue;
    box.classList.remove('tight', 'split');
    box.querySelectorAll('.forms-scroll').forEach(s => s.remove());
    box.append(formsGrid(t));
    if (over(box.lastChild) <= 1) continue;
    box.classList.add('tight');
    if (over(box.lastChild) <= 1) continue;
    const n = Math.max(t.head ? t.head.length : 0, ...t.rows.map(r => r.length));
    if (n < 3) continue;
    for (let per = n - 2; per >= 1; per--){
      box.querySelectorAll('.forms-scroll').forEach(s => s.remove());
      const parts = tableParts(n, per).map(cols => formsGrid(t, cols));
      box.append(...parts);
      if (per === 1 || parts.every(p => over(p) <= 1)) break;
    }
    box.classList.add('split');
  }
}
/* the forms and extra words this lesson's sentences use that earlier lessons haven't shown */
function formRows(list, lang){
  return h('div', { class: 'wordlist forms-list' }, list.map(f => h('div', { class: 'wl-row' }, h('div', { class: 't' }, sayText(f.w, lang)), h('div', { class: 'e' }, (f.base ? 'form of ' + f.base + ' · ' : '') + f.val), speakBtn(f.w, lang))));
}
function showWords(){ if (Run.lesson) sheet('Words so far', wordRows(Run.lesson, Run.lang, Run.taught), [{ label: 'Back to the lesson', primary: true }]); }
/* a nudge under a sentence that can be tapped; the questions stop saying it once the hints fade */
function hintLine(ex){ return ex.lesson && hintMode(ex.lesson.level) === 'full' ? h('p', { class: 'hint tap-hint' }, 'Tap an underlined word to see what it means.') : null; }
function glossOn(ex){ return !!ex.lesson && hintMode(ex.lesson.level) !== 'off'; }
function setProgress(){ if (OV.prog && Run.queue){ const p = Run.queue.length ? Run.pos / Run.queue.length : 0; OV.prog.style.width = (p * 100).toFixed(1) + '%'; } }
function askLeave(){
  if (!Run.active || !Run.started || Run.finished){ endRun(); return; }
  sheet('Leave this ' + (Run.mode === 'lesson' ? 'lesson' : 'session') + '?', h('p', null, Run.mode === 'lesson' ? 'You can pick this lesson up where you left off. It waits on the Learn tab.' : 'Items you’ve already reviewed keep their new schedule.'),
    [{ label: 'Keep going', primary: true }, { label: 'Leave', run: () => { endRun(); } }]);
}

/* ----- resuming a lesson -----
   The lesson in progress is saved on this device after every step, outside the synced state (it is only worth having
   where you left off). A reload, a closed tab or Leave all keep it; finishing the lesson, Start over or RESUME.maxAgeDays clear it. */
const RESUME_KEY = 'parlance.resume';
function resumeSave(){
  const l = Run.lesson;
  if (!Run.active || !Run.started || Run.finished || Run.mode !== 'lesson' || !l || !Run.queue || !Run.queue.length) return;
  const queue = [];
  for (const ex of Run.queue){
    const o = { ...ex }; delete o.lesson;
    if (ex.kind === 'v' || ex.kind === 's'){ o.item = (ex.kind === 'v' ? l.vocab : l.sentences).indexOf(ex.item); if (o.item < 0) return; }
    if (ex.blank){ o.blank = l.blanks.indexOf(ex.blank); if (o.blank < 0) return; }
    if (ex.items){ o.items = ex.items.map(it => l.vocab.indexOf(it)); if (o.items.some(i => i < 0)) return; }
    queue.push(o);
  }
  writeJSON(RESUME_KEY, { v: 1, id: l.id, lang: Run.lang, owner: S.owner || null, at: Date.now(), sig: [l.vocab.length, l.sentences.length, l.blanks.length],
    pos: Run.pos, queue, taught: [...Run.taught], first: [...Run.first], tries: [...Run.tries], xp: Run.xp, skipped: Run.skipped, combo: Run.combo, bestCombo: Run.bestCombo });
}
function resumeClear(){ try { localStorage.removeItem(RESUME_KEY); } catch (e) {} }
/* the saved run for this lesson, rebuilt against the lesson as it is now; null when there is none, it is too old, or the lesson changed under it */
function resumeFind(id){
  const r = readJSON(RESUME_KEY);
  if (!r || r.v !== 1 || (id && r.id !== id) || !Array.isArray(r.queue) || !(r.pos >= 0)) return null;
  if (Date.now() - (+r.at || 0) > RESUME.maxAgeDays * 86400000) return null;
  if (r.owner && S.owner && r.owner !== S.owner) return null;
  const l = getLesson(r.id);
  if (!l || !Array.isArray(r.sig) || r.sig[0] !== l.vocab.length || r.sig[1] !== l.sentences.length || r.sig[2] !== l.blanks.length) return null;
  const queue = [];
  for (const o of r.queue){
    const ex = { ...o, lesson: l };
    if (o.kind === 'v' || o.kind === 's'){ ex.item = (o.kind === 'v' ? l.vocab : l.sentences)[o.item]; if (!ex.item) return null; }
    if (typeof o.blank === 'number'){ ex.blank = l.blanks[o.blank]; if (!ex.blank) return null; }
    if (Array.isArray(o.items)){ ex.items = o.items.map(i => l.vocab[i]); if (ex.items.some(x => !x)) return null; }
    queue.push(ex);
  }
  if (r.pos > queue.length) return null;
  return { lesson: l, queue, pos: r.pos, at: r.at, r };
}
function resumePercent(rs){ return Math.max(1, Math.min(99, Math.round(100 * rs.pos / Math.max(1, rs.queue.length)))); }
/* put the saved run back where it was */
function resumeApply(rs){
  const r = rs.r;
  EXID = Math.max(EXID, ...rs.queue.map(ex => +ex.id || 0));   // new exercises never reuse an id from the saved queue
  Object.assign(Run, { started: true, queue: rs.queue, pos: rs.pos, taught: new Set(r.taught || []), first: new Map(r.first || []), tries: new Map(r.tries || []), xp: +r.xp || 0, skipped: +r.skipped || 0, combo: +r.combo || 0, bestCombo: +r.bestCombo || 0 });
  runHead(); nextEx();
  if (OV.prog) OV.prog.classList.toggle('hot', Run.combo >= 5);   // a run of five or more glows again after a resume
}
function endRun(){ clearTimeout(Run.sayTimer); speakStop(); if (Run.finished && Run.mode === 'lesson' && Run.lesson) UI.justDone = Run.lesson.id; Run.active = false; closeOverlay(); UI.animate = true; render(); }
function startLesson(id, resume){
  const lesson = getLesson(id); if (!lesson) return;
  Object.assign(Run, { active: true, started: false, finished: false, mode: 'lesson', lang: lesson.lang, lesson, taught: new Set(), queue: [], pos: 0, first: new Map(), tries: new Map(), xp: 0, skipped: 0, combo: 0, bestCombo: 0, resume: resumeFind(id) });
  openOverlay('run'); sfx('open'); recWarm(lesson.lang, lessonSaid(lesson));
  if (resume && Run.resume) resumeApply(Run.resume); else showIntro();
}
function showIntro(){
  const l = Run.lesson, lang = Run.lang;
  runHead(l.title);
  const plan = h('div', { class: 'plan' },
    l.tip && l.tip.title ? h('div', { class: 'plan-row' }, h('span', { class: 'plan-ic' }, ic('bulb')), h('div', null, h('b', null, l.tip.title), h('span', { class: 'small muted' }, 'The idea you’ll pick up'))) : null,
    h('div', { class: 'plan-row' }, h('span', { class: 'plan-ic' }, ic('speaker')), h('div', null, h('b', null, l.vocab.length + ' new words'), h('span', { class: 'small muted' }, 'A few at a time, with a question after each'))),
    h('div', { class: 'plan-row' }, h('span', { class: 'plan-ic' }, ic('check')), h('div', null, h('b', null, l.sentences.length + ' phrases'), h('span', { class: 'small muted' }, 'You’ll use them as you go'))));
  swapBody([
    h('div', { class: 'intro-head' }, l.core ? unitSign(COURSE[lang].units[l.unit].title, 52) : null, h('span', { class: 'eyebrow' }, (l.core ? 'Unit ' + (l.unit + 1) + ' · ' : '') + l.level + ' ' + LEVEL_NAME[l.level] + ' · ' + LANGS[lang].name), h('h1', null, l.title), h('p', { class: 'muted' }, 'About ' + minutesFor(l) + ' min')),
    plan]);
  OV.foot.className = 'ov-foot';
  const share = !l.core && !l.custom && studioAvailable() ? h('button', { class: 'btn btn-quiet btn-wide', type: 'button', onclick: async e => { const b = e.currentTarget; b.disabled = true; b.textContent = 'Sharing…'; const ok = await shareLessonToAll(l); if (ok){ sfx('badge'); toast('Shared. Every learner now has “' + l.title + '”.'); endRun(); } else { b.disabled = false; b.textContent = 'Share with all learners'; } } }, ic('wand'), 'Share with all learners') : null;
  OV.footIn.replaceChildren(...[share].filter(Boolean));
  const rs = Run.resume;
  const begin = () => { Run.resume = null; Run.started = true; Run.queue = buildLesson(Run.lesson); Run.pos = 0; runHead(); nextEx(); };
  if (rs) OV.footIn.append(
    h('button', { class: 'btn btn-primary btn-wide', type: 'button', onclick: () => resumeApply(rs) }, 'Pick up where you left off · ' + resumePercent(rs) + '%'),
    h('button', { class: 'btn btn-quiet btn-wide', type: 'button', onclick: () => { resumeClear(); begin(); } }, 'Start over'));
  else OV.footIn.append(h('button', { class: 'btn btn-primary btn-wide', type: 'button', onclick: begin }, 'Start lesson'));
}
function startReview(practice){
  const lang = S.settings.lang;
  let entries = practice ? learnedEntries(lang).sort((a, b) => (a.card.ef - b.card.ef) || ((b.card.lapses || 0) - (a.card.lapses || 0))).slice(0, 12) : dueEntries(lang).slice(0, 20);
  if (!entries.length) return;
  if (practice) entries = shuffle(entries);
  Object.assign(Run, { active: true, started: true, finished: false, mode: practice ? 'practice' : 'review', lang, lesson: null, queue: reviewQueue(entries), pos: 0, first: new Map(), tries: new Map(), xp: 0, skipped: 0, combo: 0, bestCombo: 0 });
  openOverlay('run'); runHead(); recWarm(lang, Run.queue.map(ex => ex.item && ex.item.t).filter(Boolean)); nextEx();
}
/* the other ways to practise: your mistakes, the forms in the lesson tables, a unit checkpoint and the placement test */
function beginSession(mode, lang, queue, extra){
  Object.assign(Run, { active: true, started: true, finished: false, mode, lang, lesson: null, queue, pos: 0, first: new Map(), tries: new Map(), xp: 0, skipped: 0, combo: 0, bestCombo: 0 }, extra || {});
  openOverlay('run'); sfx('open'); runHead(); recWarm(lang, queue.map(ex => ex.item && ex.item.t).filter(Boolean)); nextEx();
}
function startMistakes(){
  const lang = S.settings.lang, entries = mistakeEntries(lang).slice(0, 12); if (!entries.length) return;
  // easier question types than a full review: the aim is to fix the item, not to test it cold
  beginSession('mistakes', lang, shuffle(entries).map(e => reviewEx({ ...e, card: { ...e.card, n: Math.min(2, e.card.n || 0) } })));
}
function formLessons(lang){ return coreOrder(lang).filter(l => isDone(lang, l.id) && formDrills(l).length); }
function startForms(){
  const lang = S.settings.lang, ls = formLessons(lang); if (!ls.length) return;
  const all = shuffle(ls.flatMap(l => formDrills(l).map(d => ({ l, d })))).slice(0, 10);
  beginSession('forms', lang, all.map(x => formEx(x.l, x.d)));
}
function startGenders(){
  const lang = S.settings.lang; if (genderEntries(lang).length < GENDER_DRILL.min) return;
  beginSession('genders', lang, genderPick(lang).map(genderEx));
}
function startConvo(){
  const lang = S.settings.lang, q = convoSession(lang);
  if (q.length < CONVO.min){ toast('Read a story first, then practice its conversations here.'); return; }
  beginSession('convo', lang, q);
}
function startListenPractice(){
  const lang = S.settings.lang; if (listenPracticePool(lang).length < LISTEN_PRACTICE.min) return;
  beginSession('listening', lang, listenPracticeSession(lang));
}
function startCheckpoint(u, testOut, lang0){
  const lang = lang0 || S.settings.lang; if (!unitDone(lang, u) && !testOut) return;
  beginSession('checkpoint', lang, buildCheckpoint(u), { unit: u, testOut: !!testOut });
}
function startPlacement(){
  const lang = S.settings.lang, first = LEVELS.find(lv => placementSet(lang, lv).length); if (!first) return;
  beginSession('placement', lang, placementSet(lang, first), { plv: first, placed: null });
}
/* when a level's questions are used up, go up a level if enough were right; otherwise that level is where you start */
function placementNext(){
  const right = Run.queue.filter(ex => ex.plv === Run.plv && Run.first.has(ex.id) && Run.first.get(ex.id) !== 'wrong').length;
  if (right < PLACEMENT.pass){ Run.placed = Run.plv; return false; }
  const next = LEVELS.slice(LEVELS.indexOf(Run.plv) + 1).find(lv => placementSet(Run.lang, lv).length);
  if (!next){ Run.placed = Run.plv; return false; }
  Run.plv = next; Run.queue.push(...placementSet(Run.lang, next)); return true;
}
function finishPlacement(){
  const lang = Run.lang, L = S.langs[lang], lv = Run.placed || 'A1';
  L.start = lv; L.startTs = Date.now(); touch(lang); UI.openLang = null;
  runHead(LANGS[lang].name);
  const vals = [...Run.first.values()], acc = vals.length ? vals.filter(x => x !== 'wrong').length / vals.length : 1;
  showComplete({ lang, top: 'Placement', title: lv + ' ' + LEVEL_NAME[lv], gold: false, xp: 0, acc, accLabel: 'answered right',
    h1: 'Your route starts at ' + lv + '.', sub: lv === 'A1' ? 'You’ll begin with the basics. You can change this any time in Me.' : 'Everything before ' + lv + ' stays open if you want it. You can change this any time in Me.',
    third: [lv, 'your starting level'], badges: [], quests: [], onDone: () => endRun() });
}
function nextEx(){
  if (Run.pos >= Run.queue.length){ if (Run.mode === 'placement' && placementNext()) return nextEx(); return finishRun(); }
  const ex = Run.queue[Run.pos];
  Run.cur = ex; Run.value = null; Run.checking = false;
  if (ex.type === 'teach' && ex.mode === 'words' && Run.taught){ const n = Run.taught.size; ex.idxs.forEach(i => Run.taught.add(i)); if (!n) runHead(); }
  setProgress(); resumeSave();
  const api = {
    ready: ok => { Run.canCheck = !!ok; if (OV.checkBtn) OV.checkBtn.disabled = !ok; },
    set: v => { Run.value = v; },
    submit: () => doCheck(),
    complete: res => showFeedback(ex, res)
  };
  Run.canCheck = false;
  const node = RENDER[ex.type](ex, api);
  swapBody(node);
  OV.foot.className = 'ov-foot';
  if (ex.type === 'teach'){
    fitTables(OV.bodyIn);
    if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(() => { if (Run.cur === ex && OV.bodyIn) fitTables(OV.bodyIn); });
    OV.checkBtn = null; Run.canCheck = false;
    OV.footIn.replaceChildren(h('button', { class: 'btn btn-primary btn-wide', type: 'button', onclick: () => { clearTimeout(Run.sayTimer); speakStop(); sfx('select'); Run.pos++; nextEx(); } }, 'Continue'));
    return;
  }
  OV.checkBtn = h('button', { class: 'btn btn-primary btn-wide', type: 'button', disabled: true, onclick: () => doCheck() }, 'Check');
  const extra = ex.type === 'speak' ? h('button', { class: 'linkish', type: 'button', style: 'align-self:center', onclick: () => skipEx() }, 'Can’t speak right now') : null;
  OV.footIn.replaceChildren(...[ex.type === 'match' ? h('p', { class: 'hint center' }, 'Tap a word, then its meaning.') : OV.checkBtn, extra].filter(Boolean));
  const inp = OV.bodyIn.querySelector('textarea.ans');
  if (inp && window.matchMedia && window.matchMedia('(pointer:fine)').matches) setTimeout(() => inp.focus(), 60);
}
function skipEx(){ Run.skipped++; Run.pos++; nextEx(); }
async function doCheck(){
  if (Run.checking || !Run.canCheck) return;
  const ex = Run.cur; Run.checking = true;
  let res = evaluate(ex, Run.value);
  if (!res.ok && ['type-t2e', 'type-e2t', 'pic-type'].includes(ex.type) && res.level === 'wrong' && S.settings.aiGrade && aiOn() && norm(Run.value, ex.ansLang)){
    OV.checkBtn.disabled = true; OV.checkBtn.classList.add('busy'); OV.checkBtn.textContent = 'Asking your tutor…';
    const g = await aiGrade(ex, Run.value);
    if (Run.cur !== ex) return;
    if (g && g.correct) res = { ok: true, level: 'ai', note: g.why || g.note || 'Your tutor says this means the same thing.', diffs: g.diffs };
    else if (g && g.note) res.note = g.note;
  }
  if (res.ok && ex.peeked && res.level === 'exact') res = { ...res, level: 'near', note: res.note || 'Hint used, so this counts as a near miss for review.' };
  showFeedback(ex, res);
}
function feedbackAnswer(ex){
  if (ex.type === 'order') return null;
  if (ex.type === 'reply') return { t: ex.item.t, en: ex.item.e[0], target: true };
  if (ex.type === 'form') return { t: ex.full || ex.correct, en: ex.cap + ' · ' + ex.label, target: true };
  if (ex.type === 'spot') return { t: ex.fixed, en: ex.en, target: true };
  if (ex.type === 'blank') return { t: blankSaid(ex.blank), en: ex.blank.e, target: true };
  if (ex.type === 'match') return null;
  return { t: ex.item.t, en: ex.item.e[0], target: ['mc-e2t', 'type-e2t', 'bank-e2t', 'listen', 'speak', 'pic-name', 'pic-type', 'gender'].includes(ex.type) };
}
function showCombo(n){
  if (!OV.combo) return;
  OV.combo.textContent = n + ' in a row';
  OV.combo.classList.remove('show'); void OV.combo.offsetWidth; OV.combo.classList.add('show');
  sfx('combo');
}
/* the tiles of a question asked again: shuffled, and an order question never comes back already in order */
function retryTiles(ex){ let t = shuffle(ex.tiles); if (ex.type === 'order' && t.join(',') === ex.correct) t = t.slice(1).concat(t[0]); return t; }
function showFeedback(ex, res){
  Run.checking = false;
  const first = !Run.first.has(ex.id);
  if (first){
    Run.first.set(ex.id, res.ok ? (res.level === 'exact' ? 'exact' : 'near') : 'wrong');
    if (res.ok) Run.xp += XP.perAnswer;
    if (ex.srs){
      const card = cardsFor(Run.lang)[ex.srs];
      if (card && Run.mode === 'review'){
        const typed = ['type-t2e', 'type-e2t', 'pic-type', 'listen', 'speak'].includes(ex.type);
        srsUpdate(card, res.ok ? (res.level === 'exact' ? (typed ? 5 : 4) : 3) : 1); touch(Run.lang);
      }
    }
  }
  if (first && ex.type === 'gender') genMissNote(ex.lang, ex.item.t, !res.ok);   // a missed noun comes back first next time (this device only)
  if (first && ex.key && Run.mode !== 'placement'){ noteMiss(Run.lang, ex.key, !res.ok || res.level === 'form'); touch(Run.lang); }
  if (res.ok && first && res.level === 'exact'){ Run.combo++; Run.bestCombo = Math.max(Run.bestCombo, Run.combo); }
  if (first && res.ok && res.level === 'exact' && ex.type === 'form') S.stats.formsRight = (S.stats.formsRight || 0) + 1;
  if (first && res.ok && Run.mode === 'review') Run.reviewsRight = (Run.reviewsRight || 0) + 1;
  else if (!res.ok) Run.combo = 0;
  if (OV.prog) OV.prog.classList.toggle('hot', Run.combo >= 5);   // the bar glows from five in a row
  if (!res.ok){
    const tries = (Run.tries.get(ex.id) || 0) + 1; Run.tries.set(ex.id, tries);
    if (tries <= 3 && Run.mode !== 'checkpoint' && Run.mode !== 'placement'){ const again = { ...ex, peeked: false }; if (again.options) again.options = shuffle(again.options); if (again.tiles) again.tiles = retryTiles(again); Run.queue.push(again); }
  }
  setProgress();
  Run.pos++; resumeSave(); Run.pos--;   // answered: a lesson picked up from here starts at the next card
  const ans = feedbackAnswer(ex);
  const lang = ex.lang;
  const vo = ex.type === 'reply' ? CAST[ex.item.who] : undefined;
  const glossOpts = a => S.settings.hints === 'off' ? {} : { gloss: true, en: a.en };
  const titles = res.ok ? (res.level === 'exact' ? ['Correct!', 'Nice!', 'Exactly.', 'Well done.', 'Spot on.'][Math.floor(Math.random() * 5)] : res.level === 'ai' ? 'Accepted' : res.level === 'form' ? 'Close enough' : 'Correct') : res.level === 'article' || res.level === 'form' ? 'Almost' : 'Not quite';
  const cmp = acceptedCompare(ex, res);
  const fb = h('div', { class: 'fb', role: 'status', 'aria-live': 'polite' },
    h('div', { class: 'fb-title' }, res.ok ? h('span', { class: 'fb-ic', html: IC.check }) : null, titles),
    res.note ? h('div', { class: 'fb-note' }, res.note) : null,
    res.heard && !cmp ? h('div', { class: 'heard' }, 'Heard: “' + res.heard + '”') : null,
    cmp ? compareView(ex, cmp) : null,
    res.diffs && res.diffs.length && (cmp || !res.ok || res.level === 'form') ? diffList(res.diffs) : null);
  if (ex.type === 'order' && !res.ok) fb.append(h('ol', { class: 'co-answer' }, ex.lines.map(l => h('li', null, h('b', null, CAST[l.who].name + ': '), h('span', { lang: LANGS[lang].tts }, l.t)))));
  if (!res.ok || res.level === 'ai') fb.append(reportLink(ex));
  const userWords = !res.ok && typeof Run.value === 'string' ? new Set(fold(norm(Run.value, ans && ans.target ? lang : 'en')).split(' ')) : null;
  if (ans && !cmp && (!res.ok || res.level !== 'exact' || ['bank-t2e', 'type-t2e', 'listen', 'mc-t2e', 'listen-mc', 'blank', 'spot', 'pic-pick', 'gender'].includes(ex.type))){
    if (!res.ok || ex.type === 'spot') fb.append(h('div', { class: 'fb-label' }, ex.type === 'spot' ? 'Put right' : 'Correct answer'));
    if (ans.target) fb.append(h('div', { class: 'fb-ans row' }, h('span', { class: 'grow' }, ex.type === 'blank' || ex.type === 'spot' ? sayText(ans.t, lang, glossOpts(ans)) : (ex.item.g && ex.kind === 'v' ? itemText(ex.item, lang) : sayText(ans.t, lang, { ...(userWords ? { miss: userWords } : {}), ...glossOpts(ans) }))), speakBtn(ans.t, lang, null, vo)), h('div', { class: 'fb-sub' }, ans.en));
    else fb.append(h('div', { class: 'fb-ans' }, userWords ? markMissing(ans.en, userWords) : ans.en), h('div', { class: 'fb-sub row' }, h('span', { class: 'grow' }, itemText(ex.item, lang)), speakBtn(ans.t, lang)));
  }
  OV.foot.className = 'ov-foot ' + (res.ok ? 'ok' : 'bad');
  const cont = h('button', { class: 'btn btn-primary btn-wide', type: 'button', onclick: () => { clearTimeout(Run.sayTimer); speakStop(); Run.pos++; nextEx(); } }, 'Continue');
  // Pip cheers a right answer, dances on a run of them, laughs with delight from eight in a row, nods at one that counts but isn't word for word, and worries at a miss
  const run = res.ok && first && res.level === 'exact' && Run.combo >= 3;
  const fbPip = pip(!res.ok ? 'oops' : run && Run.combo >= 8 ? 'laugh' : run ? 'dance' : res.level === 'exact' ? 'cheer' : 'happy', 58, { cls: 'fb-pip', tap: false, moveFor: run ? 2000 : 0 });
  if (res.ok && res.level !== 'exact') fbPip.rig.play('nod');
  OV.footIn.replaceChildren(fbPip, fb, cont);
  if (res.ok){ haptic('ok'); requestAnimationFrame(() => burstAt(fb.querySelector('.fb-ic'), { n: res.level === 'exact' ? 12 : 7, dist: 44 })); if (OV.prog){ OV.prog.classList.remove('glint'); void OV.prog.offsetWidth; OV.prog.classList.add('glint'); } }
  else haptic('bad');
  OV.bodyIn.querySelectorAll('button, input, textarea').forEach(el => { if (!el.classList.contains('icon-btn')) el.disabled = true; });
  if (!res.ok){ OV.bodyIn.classList.remove('shake'); void OV.bodyIn.offsetWidth; OV.bodyIn.classList.add('shake'); }
  setTimeout(() => cont.focus(), 30);
  sfx(res.ok ? 'ok' : 'bad', 1, res.ok && first && res.level === 'exact' ? Math.pow(2, Math.min(Math.max(Run.combo - 1, 0), 7) / 12) : 1);   // a semitone higher for each answer in a run, up to seven
  if (res.ok && first && res.level === 'exact' && [3, 5, 8, 12, 16].includes(Run.combo)) setTimeout(() => showCombo(Run.combo), 280);
  clearTimeout(Run.sayTimer);
  // the answer is read on its own question: never after Continue, and never over the next question
  if (S.settings.autoplay && ans && ex.type !== 'speak' && ex.type !== 'match') Run.sayTimer = setTimeout(() => { if (Run.cur === ex && Run.active) speak(cmp && ex.ansLang !== 'en' ? cmp.shown : ans.t, lang, false, vo); }, S.settings.sfx ? 380 : 0);
}
/* an answer that counts without matching word for word: set it beside the answer it was matched to */
function acceptedCompare(ex, res){
  if (!res.ok || (res.level === 'exact' && !res.alt) || !ex.item || !ex.accepted || typeof Run.value !== 'string' || !Run.value.trim()) return null;
  const yours = Run.value.trim();
  const shown = res.alt ? closestAnswer(yours, mainForms(ex), ex.ansLang).match : res.match || closestAnswer(yours, ex.accepted, ex.ansLang).match;
  const d = answerDiff(yours, shown, ex.ansLang);
  return d.changes.length ? { yours, shown, d } : null;
}
function compareView(ex, c){
  const lang = ex.lang, target = ex.ansLang !== 'en';
  const rows = [h('span', { class: 'fb-k' }, ex.type === 'speak' ? 'Heard' : 'You wrote'),
    h('div', { class: 'fb-yours', lang: target ? LANGS[lang].tts : 'en' }, markParts(c.yours, c.d.yours)),
    h('span', { class: 'fb-k' }, 'Expected')];
  if (target) rows.push(h('div', { class: 'fb-ans row' }, h('span', { class: 'grow' }, sayText(c.shown, lang, { marks: c.d.answer })), speakBtn(c.shown, lang)), h('span'), h('div', { class: 'fb-sub' }, ex.item.e[0]));
  else rows.push(h('div', { class: 'fb-ans' }, markParts(c.shown, c.d.answer)), h('span'), h('div', { class: 'fb-sub row' }, h('span', { class: 'grow' }, itemText(ex.item, lang)), speakBtn(ex.item.t, lang)));
  return h('div', { class: 'fb-cmp' }, rows);
}
function diffList(diffs){
  return h('ul', { class: 'fb-diffs' }, diffs.map(d => h('li', null,
    d.yours ? h('mark', { class: 'dif' }, d.yours) : null, d.yours && d.expected ? ' → ' : null, d.expected ? h('b', null, d.expected) : null,
    d.note ? h('span', { class: 'muted' }, ' · ' + d.note) : null)));
}
function markParts(text, marks){
  const wrap = h('span'); let k = 0;
  for (const part of String(text).split(/(\s+)/)){
    if (!part) continue;
    if (/^\s+$/.test(part)){ wrap.append(part); continue; }
    wrap.append(marks[k++] ? h('mark', { class: 'dif' }, part) : part);
  }
  return wrap;
}
function markMissing(text, userWords){
  const wrap = h('span');
  for (const part of String(text).split(/(\s+)/)){
    if (!part) continue;
    if (/^\s+$/.test(part)){ wrap.append(part); continue; }
    const words = fold(norm(part, 'en')).split(' ').filter(Boolean);
    wrap.append(words.length && words.some(w => !userWords.has(w)) ? h('mark', { class: 'miss' }, part) : part);
  }
  return wrap;
}

/* ----- shared bits ----- */
function qLabel(t){ return h('div', { class: 'q-label' }, t); }
function targetPrompt(item, lang, autoplay, ex){
  if (autoplay && S.settings.autoplay) speak(item.t, lang);
  // a sentence can be tapped word by word for its meaning (a single word being tested can't: that would give the answer away)
  const tap = ex && ex.kind === 's' && glossOn(ex);
  const row = h('div', { class: 'prompt-row' }, speakBtn(item.t, lang), h('div', { class: 'prompt' }, tap ? sayText(item.t, lang, { gloss: true, en: item.e[0] }) : itemText(item, lang)));
  const nudge = tap ? hintLine(ex) : null;
  return nudge ? h('div', { class: 'prompt-wrap' }, row, nudge) : row;
}
function charBar(input, lang){
  return h('div', { class: 'chars', 'aria-label': 'Special characters' }, LANGS[lang].chars.map(c => {
    const b = h('button', { class: 'char', type: 'button', tabindex: '-1' }, c);
    b.addEventListener('pointerdown', e => e.preventDefault());
    b.addEventListener('click', () => {
      const s = input.selectionStart ?? input.value.length, en = input.selectionEnd ?? input.value.length;
      input.value = input.value.slice(0, s) + c + input.value.slice(en);
      input.focus(); try { input.setSelectionRange(s + c.length, s + c.length); } catch (e) {}
      input.dispatchEvent(new Event('input'));
    });
    return b;
  }));
}
function answerBox(api, ansLang, placeholder){
  const ta = h('textarea', { class: 'ans', rows: '2', placeholder: placeholder || 'Type your answer', lang: ansLang === 'en' ? 'en' : LANGS[ansLang].tts, autocomplete: 'off', autocorrect: 'off', autocapitalize: 'off', spellcheck: 'false', enterkeyhint: 'done', 'aria-label': 'Your answer' });
  ta.addEventListener('input', () => { api.set(ta.value); api.ready(!!ta.value.trim()); });
  ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey){ e.preventDefault(); api.submit(); } });
  return ta;
}
function hintLink(ex, answer){
  const out = h('div', { class: 'hint-reveal', 'aria-live': 'polite' });
  const b = h('button', { class: 'linkish small', type: 'button', onclick: () => { ex.peeked = true; out.textContent = hintFor(answer); b.remove(); } }, ic('bulb'), 'Show a hint');
  return h('div', { class: 'hint-row' }, b, out);
}
function options(list, onPick, renderOpt, more){
  const box = h('div', { class: 'opts' + (more && more.cls ? ' ' + more.cls : '') });
  list.forEach((o, i) => {
    const b = h('button', { class: 'opt' + (more && more.cls ? ' ' + more.cls + '-opt' : ''), type: 'button', style: '--i:' + i, 'aria-label': more && more.label ? more.label(o) : null }, renderOpt ? renderOpt(o) : o);
    b.addEventListener('click', () => { box.querySelectorAll('.opt').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); sfx('select'); onPick(o); });
    box.append(b);
  });
  return box;
}
function flyFrom(el, from){
  if (!el || !from || !el.animate || reduced()) return;
  const to = el.getBoundingClientRect(); const dx = from.left - to.left, dy = from.top - to.top;
  if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
  el.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(1.04)' }, { transform: 'translate(0,0) scale(1)' }], { duration: 300, easing: 'cubic-bezier(.2,.9,.3,1.12)' });
}
function tileBoard(tokens, lang, onChange){
  const answer = h('div', { class: 'answer-lines', 'aria-label': 'Your sentence' });
  const pool = h('div', { class: 'pool' });
  const picked = [];
  const label = t => lang === 'en' ? t : plainTarget(t, lang);
  const tiles = tokens.map((t, i) => {
    const b = h('button', { class: 'tile', type: 'button', style: '--i:' + i }, label(t));
    b.addEventListener('click', () => { if (picked.includes(i)) return; const from = b.getBoundingClientRect(); picked.push(i); b.classList.add('used'); b.setAttribute('aria-hidden', 'true'); draw(true); flyFrom(answer.lastChild, from); sfx('pick'); haptic('tap'); if (lang !== 'en' && S.settings.autoplay) speak(t, lang); });
    return b;
  });
  function draw(added){
    answer.replaceChildren(...picked.map((j, k) => {
      const tb = h('button', { class: 'tile' + (added && k === picked.length - 1 && !Element.prototype.animate ? ' drop' : ''), type: 'button' }, label(tokens[j]));
      tb.addEventListener('click', () => { const from = tb.getBoundingClientRect(); const before = [...answer.children].map(x => x.getBoundingClientRect()); picked.splice(k, 1); tiles[j].classList.remove('used'); tiles[j].removeAttribute('aria-hidden'); draw(false); flyFrom(tiles[j], from); [...answer.children].forEach((x, n) => flyFrom(x, before[n >= k ? n + 1 : n])); sfx('drop'); haptic('tap'); });
      return tb;
    }));
    onChange(picked.map(j => tokens[j]));
  }
  pool.append(...tiles);
  return h('div', { class: 'board' }, answer, pool);
}

/* ----- renderers ----- */
/* the learner's bird at the foot of a teach card, with a tip in its bubble (tap it and it talks, as everywhere) */
function teachPip(mood, say){ return h('div', { class: 'teach-pip' }, pip(mood, 64, say ? { say, lang: Run.lang } : { lang: Run.lang })); }
/* which “you” a question from English wants, when its English can't say it (a sentence's third field: see L() in js/core/content.js) */
const YOU_HINT = {
  formal: { de: 'Use the formal “you” (Sie).', es: 'Use the formal “you” (usted).', it: 'Use the formal “you” (Lei).' },
  plural: { de: 'Here “you” means more than one person (ihr).', es: 'Here “you” means more than one person (ustedes).', it: 'Here “you” means more than one person (voi).' }
};
function youHint(ex){
  const t = ex.kind === 's' && ex.item && ex.item.you && YOU_HINT[ex.item.you] ? YOU_HINT[ex.item.you][ex.lang] : null;
  return t ? h('p', { class: 'hint you-hint' }, t) : null;
}
const RENDER = {
  teach(ex){
    const l = ex.lesson, lang = ex.lang;
    if (ex.mode === 'words'){
      const items = ex.idxs.map(i => l.vocab[i]);
      if (S.settings.autoplay) speak(items[0].t, lang);
      const pics = items.map(v => picFor(v, lang)), anyPic = pics.some(Boolean);   // a row without a picture keeps an empty slot, so the words line up
      return h('div', { class: 'ex teach' }, h('span', { class: 'eyebrow' }, items.length > 1 ? 'New words' : 'New word'),
        h('div', { class: 'wordlist teach-words' }, items.map((v, n) => h('div', { class: 'wl-row' + (anyPic ? ' has-pic' : '') }, anyPic ? (pics[n] ? wordPic(pics[n], 56, 'wl-pic') : h('span', { class: 'wl-pic', 'aria-hidden': 'true' })) : null, h('div', { class: 't' }, itemText(v, lang)), h('div', { class: 'e' }, v.e.slice(0, 2).join(', ')), speakBtn(v.t, lang)))),
        lang === 'de' && items.some(v => v.g) ? h('div', { class: 'legend g small' }, h('span', { class: 'g-m' }, 'der'), h('span', { class: 'g-f' }, 'die'), h('span', { class: 'g-n' }, 'das'), h('span', { class: 'g-pl' }, 'plural')) : null,
        teachPip('point', 'Tap a word to hear it.'));
    }
    if (ex.mode === 'phrases'){
      if (S.settings.autoplay) speak(ex.lines[0].t, lang);
      return h('div', { class: 'ex teach' }, h('span', { class: 'eyebrow' }, ex.lines.length > 1 ? 'New phrases' : 'New phrase'),
        h('div', { class: 'tip' }, ex.lines.map(x => h('div', { class: 'ex-line' }, h('div', { class: 't' }, h('span', { class: 'grow' }, sayText(x.t, lang, { gloss: true, en: x.e })), speakBtn(x.t, lang)), h('div', { class: 'e' }, x.e)))),
        ex.more.length ? h('div', null, h('p', { class: 'muted small' }, 'Also in these phrases'), formRows(ex.more, lang)) : null,
        teachPip('listen', 'Say each one out loud.'));
    }
    const b = ex.bite;
    return h('div', { class: 'ex teach' }, h('div', { class: 'tip' }, h('span', { class: 'eyebrow' }, ic('bulb'), b.of > 1 ? 'Good to know · ' + (b.i + 1) + ' of ' + b.of : 'Good to know'), b.i === 0 ? h('h3', null, b.title) : null, h('p', { html: rich(b.body) }),
      b.tables.map(t => formsTable(t)),
      b.examples.map(x => h('div', { class: 'ex-line' }, h('div', { class: 't' }, h('span', { class: 'grow' }, sayText(x.t, lang, { gloss: true, en: x.e })), speakBtn(x.t, lang)), h('div', { class: 'e' }, x.e)))),
      teachPip('think'));
  },
  'mc-t2e'(ex, api){
    return h('div', { class: 'ex' }, qLabel('What does this mean?'), targetPrompt(ex.item, ex.lang, true, ex),
      options(ex.options, o => { api.set(o); api.ready(true); }));
  },
  'listen-mc'(ex, api){
    if (S.settings.autoplay) speak(ex.item.t, ex.lang);
    const big = speakBtn(ex.item.t, ex.lang, ex.kind === 's' ? 'Play the sentence' : 'Play the word'); big.classList.add('big');
    return h('div', { class: 'ex' }, qLabel('Listen, then choose the meaning'),
      h('div', { class: 'listen-wrap' }, big, slowBtn(ex.item.t, ex.lang)),
      options(ex.options, o => { api.set(o); api.ready(true); }));
  },
  'mc-e2t'(ex, api){
    const byT = new Map(allLessons(ex.lang).flatMap(l => l.vocab).map(v => [v.t, v]));
    return h('div', { class: 'ex' }, qLabel('Choose the ' + LANGS[ex.lang].name), h('div', { class: 'prompt en' }, ex.item.e[0]),
      options(ex.options, o => { api.set(o); api.ready(true); speak(o, ex.lang); }, o => { const v = byT.get(o); return v ? itemText(v, ex.lang, { noTap: true }) : o; }));
  },
  'pic-pick'(ex, api){
    const byT = new Map(allLessons(ex.lang).flatMap(l => l.vocab).map(v => [v.t, v]));
    return h('div', { class: 'ex' }, qLabel('Tap the picture'), targetPrompt(ex.item, ex.lang, true, ex),
      options(ex.options, o => { api.set(o); api.ready(true); }, o => wordPic(ex.pics[o], 104), { cls: 'pics', label: o => { const v = byT.get(o); return v ? v.e[0] : o; } }));
  },
  'pic-name'(ex, api){
    const byT = new Map(allLessons(ex.lang).flatMap(l => l.vocab).map(v => [v.t, v]));
    return h('div', { class: 'ex' }, qLabel('What is this in ' + LANGS[ex.lang].name + '?'), h('div', { class: 'pic-stage' }, wordPic(ex.pics[ex.correct], 128)),
      options(ex.options, o => { api.set(o); api.ready(true); speak(o, ex.lang); }, o => { const v = byT.get(o); return v ? itemText(v, ex.lang, { noTap: true }) : o; }));
  },
  'pic-type'(ex, api){
    const box = answerBox(api, ex.lang, 'Type it in ' + LANGS[ex.lang].name);
    const hint = ex.item.g ? ({ de: 'Include der, die or das.', es: 'Include el, la, los or las.', it: 'Include il, lo, la, i, gli or le.' }[ex.lang]) : null;
    return h('div', { class: 'ex' }, qLabel('Write what you see in ' + LANGS[ex.lang].name), h('div', { class: 'pic-stage' }, wordPic(ex.pic, 128)), hint ? h('p', { class: 'hint' }, hint) : null, box, charBar(box, ex.lang), hintLink(ex, ex.item.t));
  },
  'type-t2e'(ex, api){
    const box = answerBox(api, 'en', 'Type it in English');
    return h('div', { class: 'ex' }, qLabel('Translate into English'), targetPrompt(ex.item, ex.lang, true, ex), box, hintLink(ex, ex.item.e[0]));
  },
  'type-e2t'(ex, api){
    const box = answerBox(api, ex.lang, 'Type it in ' + LANGS[ex.lang].name);
    const hint = ex.item.g ? ({ de: 'Include der, die or das.', es: 'Include el, la, los or las.', it: 'Include il, lo, la, i, gli or le.' }[ex.lang]) : null;
    return h('div', { class: 'ex' }, qLabel('Write this in ' + LANGS[ex.lang].name), h('div', { class: 'prompt en' }, ex.item.e[0]), hint ? h('p', { class: 'hint' }, hint) : null, youHint(ex), box, charBar(box, ex.lang), hintLink(ex, ex.item.t));
  },
  'bank-e2t'(ex, api){
    return h('div', { class: 'ex' }, qLabel('Build it in ' + LANGS[ex.lang].name), h('div', { class: 'prompt en' }, ex.item.e[0]), youHint(ex),
      tileBoard(ex.tiles, ex.lang, toks => { api.set(toks.join(' ')); api.ready(toks.length > 0); }));
  },
  'bank-t2e'(ex, api){
    return h('div', { class: 'ex' }, qLabel('Build the English'), targetPrompt(ex.item, ex.lang, true, ex),
      tileBoard(ex.tiles, 'en', toks => { api.set(toks.join(' ')); api.ready(toks.length > 0); }));
  },
  listen(ex, api){
    if (S.settings.autoplay) speak(ex.item.t, ex.lang);
    const wrap = h('div', { class: 'ex' });
    const holder = h('div');
    const switchBtn = h('button', { class: 'linkish', type: 'button', style: 'align-self:center', onclick: () => { ex.mode = ex.mode === 'tiles' ? 'type' : 'tiles'; draw(); } });
    const draw = () => {
      api.set(''); api.ready(false);
      if (ex.mode === 'tiles') holder.replaceChildren(tileBoard(ex.tiles, ex.lang, toks => { api.set(toks.join(' ')); api.ready(toks.length > 0); }));
      else { const box = answerBox(api, ex.lang, 'Type what you hear'); holder.replaceChildren(box, h('div', { style: 'height:8px' }), charBar(box, ex.lang)); }
      switchBtn.textContent = ex.mode === 'tiles' ? 'Type it instead' : 'Use word tiles instead';
    };
    const big = speakBtn(ex.item.t, ex.lang, 'Play the sentence'); big.classList.add('big');
    wrap.append(qLabel('Listen and write what you hear'), h('div', { class: 'listen-wrap' }, big, slowBtn(ex.item.t, ex.lang)), holder, switchBtn);
    draw();
    return wrap;
  },
  blank(ex, api){
    const gap = h('span', { class: 'gap' }, ' ');
    const [pre, post] = ex.blank.t.split('___');
    const tap = glossOn(ex), en = ex.blank.e;
    const part = s => tap && s.trim() ? sayText(s, ex.lang, { gloss: true, en }) : s;
    // once the hints have faded the translation waits behind a tap instead of sitting under the sentence
    const fade = en && hintMode(ex.lesson.level) === 'off';
    const trans = !en ? null : fade ? h('div', { class: 'hint-row' }, h('button', { class: 'linkish small', type: 'button', onclick: e => { const b = e.currentTarget; b.replaceWith(h('p', { class: 'muted' }, en)); } }, ic('bulb'), 'Show the translation')) : h('p', { class: 'muted' }, en);
    return h('div', { class: 'ex' }, qLabel('Fill in the blank'), h('div', { class: 'gap-sent' }, part(pre), gap, part(post)), trans, tap ? hintLine(ex) : null,
      h('div', { class: 'chips gap-opts' }, ex.options.map((o, i) => {
        const b = h('button', { class: 'tile', type: 'button', style: '--i:' + i }, o);
        b.addEventListener('click', () => { gap.textContent = o; gap.classList.remove('filled'); void gap.offsetWidth; gap.classList.add('filled'); b.parentNode.querySelectorAll('.tile').forEach(x => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true'); sfx('select'); api.set(o); api.ready(true); });
        return b;
      })));
  },
  match(ex, api){
    const left = shuffle(ex.items), right = shuffle(ex.items);
    let selL = null, selR = null, done = 0, misses = 0;
    const grid = h('div', { class: 'match' });
    const lb = left.map(it => h('button', { class: 'opt', type: 'button' }, itemText(it, ex.lang, { noTap: true })));
    const rb = right.map(it => h('button', { class: 'opt', type: 'button' }, it.e[0]));
    const tryPair = () => {
      if (selL == null || selR == null) return;
      const a = left[selL], b = right[selR], lbtn = lb[selL], rbtn = rb[selR];
      if (a === b){
        [lbtn, rbtn].forEach(x => { x.classList.remove('sel'); x.classList.add('m-hit'); burstAt(x, { n: 6, dist: 30, vars: ['--ok', '--line'] }); setTimeout(() => { x.classList.remove('m-hit'); x.classList.add('m-ok'); }, 420); });
        done++; sfx('pop'); haptic('pair');
        if (done === ex.items.length) setTimeout(() => api.complete({ ok: true, level: misses ? 'near' : 'exact', note: misses ? misses + ' ' + plural(misses, 'mismatch', 'mismatches') + ' along the way.' : 'Every pair on the first try.' }), 260);
      } else { misses++; haptic('miss'); [lbtn, rbtn].forEach(x => { x.classList.add('m-bad'); x.classList.remove('sel'); setTimeout(() => x.classList.remove('m-bad'), 380); }); }
      selL = selR = null;
    };
    const gone = b => b.classList.contains('m-hit') || b.classList.contains('m-ok');
    lb.forEach((b, i) => b.addEventListener('click', () => { if (gone(b)) return; lb.forEach(x => x.classList.remove('sel')); b.classList.add('sel'); selL = i; speak(left[i].t, ex.lang); tryPair(); }));
    rb.forEach((b, i) => b.addEventListener('click', () => { if (gone(b)) return; rb.forEach(x => x.classList.remove('sel')); b.classList.add('sel'); selR = i; tryPair(); }));
    for (let i = 0; i < left.length; i++) grid.append(lb[i], rb[i]);
    return h('div', { class: 'ex' }, qLabel('Match the pairs'), grid);
  },
  form(ex, api){
    const typed = ex.mode === 'type', gap = ex.post ? h('span', { class: 'gap' }, ' ') : null;
    const prompt = gap ? h('div', { class: 'prompt form-prompt framed', lang: LANGS[ex.lang].tts }, ex.label + ' ', gap, ' ' + ex.post)
      : h('div', { class: 'prompt form-prompt', lang: LANGS[ex.lang].tts }, ex.label + ' …');
    const head = [qLabel(typed ? 'Write the form' : 'Choose the form'), h('p', { class: 'muted form-cap' }, ex.cap), prompt];
    if (typed){ const box = answerBox(api, ex.lang, 'Type the form'); return h('div', { class: 'ex' }, ...head, box, charBar(box, ex.lang)); }
    return h('div', { class: 'ex' }, ...head, options(ex.options, o => {
      if (gap){ gap.textContent = o; gap.classList.remove('filled'); void gap.offsetWidth; gap.classList.add('filled'); }
      api.set(o); api.ready(true); speak(ex.post ? o + ' ' + ex.post : o, ex.lang);
    }));
  },
  gender(ex, api){
    const gap = h('span', { class: 'gap' }, ' '), sep = document.createTextNode(' ');
    return h('div', { class: 'ex' }, qLabel('Choose the article'),
      h('div', { class: 'gap-sent', lang: LANGS[ex.lang].tts }, gap, sep, h('span', { class: 'gender-noun' }, ex.noun)),
      h('p', { class: 'muted' }, ex.item.e[0]),
      h('div', { class: 'chips gap-opts gender-opts' }, ex.options.map((o, i) => {
        const b = h('button', { class: 'tile', type: 'button', style: '--i:' + i, 'aria-pressed': 'false' }, o);
        b.addEventListener('click', () => { gap.textContent = o; sep.textContent = o.endsWith('’') ? '' : ' '; gap.classList.remove('filled'); void gap.offsetWidth; gap.classList.add('filled'); b.parentNode.querySelectorAll('.tile').forEach(x => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true'); sfx('select'); api.set(o); api.ready(true); });
        return b;
      })));
  },
  reply(ex, api){
    const lang = ex.lang, vo = CAST[ex.prompt.who];
    if (S.settings.autoplay) Run.sayTimer = setTimeout(() => { if (Run.cur === ex) speak(ex.prompt.t, lang, false, vo); }, 250);
    return h('div', { class: 'ex' }, qLabel('Choose the reply'),
      h('div', { class: 'sline l co-prompt' }, avatar(ex.prompt.who, 40, 'sl-av'),
        h('div', { class: 'bubble' }, h('span', { class: 'who' }, vo.name), h('div', { class: 't' }, sayText(ex.prompt.t, lang, { gloss: true, en: ex.prompt.e })),
          h('div', { class: 'sl-act' }, speakBtn(ex.prompt.t, lang, 'Play line', vo)))),
      h('p', { class: 'muted' }, 'What does ' + CAST[ex.item.who].name + ' say next?'),
      options(ex.options, o => { api.set(o); api.ready(true); speak(o, lang, false, CAST[ex.item.who]); }, o => h('span', { lang: LANGS[lang].tts }, o)));
  },
  spot(ex, api){
    return h('div', { class: 'ex' }, qLabel('Spot the mistake'), h('p', { class: 'muted' }, 'One of these sentences has a mistake. Tap it.'),
      options(ex.options, o => { api.set(o); api.ready(true); }, o => h('span', { lang: LANGS[ex.lang].tts }, o)));
  },
  order(ex, api){
    const lang = ex.lang, placed = [];
    const line = l => h('span', { class: 'co-line' }, avatar(l.who, 28), h('span', { class: 'co-t', lang: LANGS[lang].tts }, l.t));
    const list = h('ol', { class: 'co-list' }), pool = h('div', { class: 'co-pool' });
    const draw = () => {
      list.replaceChildren(h('li', { class: 'co-fixed' }, line(ex.lines[0])), ...placed.map(i => h('li', null,
        h('button', { class: 'co-btn placed', type: 'button', 'aria-label': 'Take back: ' + ex.lines[i].t, onclick: () => { placed.splice(placed.indexOf(i), 1); sfx('drop'); draw(); } }, line(ex.lines[i])))));
      pool.replaceChildren(...ex.tiles.filter(i => !placed.includes(i)).map(i => h('button', { class: 'co-btn', type: 'button', onclick: () => { placed.push(i); sfx('pick'); speak(ex.lines[i].t, lang, false, CAST[ex.lines[i].who]); draw(); } }, line(ex.lines[i]))));
      api.set(placed.join(',')); api.ready(placed.length === ex.lines.length - 1);
    };
    draw();
    return h('div', { class: 'ex' }, qLabel('Put the conversation in order'), h('p', { class: 'muted' }, 'Tap the lines in the order they’re said.'), list, pool);
  },
  speak(ex, api){
    const wrap = h('div', { class: 'ex' }, qLabel('Say this out loud'), targetPrompt(ex.item, ex.lang, false, ex), h('p', { class: 'muted' }, ex.item.e[0]));
    const heard = h('p', { class: 'heard', 'aria-live': 'polite' });
    if (SR && micUsable()){
      const mic = h('button', { class: 'mic-btn', type: 'button', 'aria-label': 'Tap and speak', html: IC.mic });
      mic.addEventListener('click', async () => {
        heard.textContent = 'Listening…'; mic.classList.add('live'); mic.disabled = true;
        try {
          const text = await listen(ex.lang, t => { heard.textContent = t ? '“' + t + '”' : 'Listening…'; });
          heard.textContent = '“' + text + '”'; api.set(text); api.ready(true); api.submit();
        } catch (er){
          mic.disabled = false; mic.classList.remove('live');
          if (Mic.state === 'blocked'){ heard.textContent = ''; mic.parentNode.replaceWith(dictationBox(ex, api, true)); }
          else heard.textContent = 'Didn’t catch that. Tap the mic and try again.';
        }
      });
      wrap.append(h('div', { class: 'listen-wrap' }, mic), heard);
    } else wrap.append(dictationBox(ex, api, false));
    return wrap;
  }
};
function dictationBox(ex, api, blocked){
  const box = answerBox(api, ex.lang, 'Tap here, then tap the mic on your keyboard');
  box.setAttribute('autocorrect', 'on');
  return h('div', { class: 'dictate' },
    h('div', { class: 'dictate-coach' }, h('span', { class: 'coach-mic', html: IC.mic, 'aria-hidden': 'true' }),
      h('div', null, h('strong', null, blocked ? 'Use your keyboard’s microphone' : 'Speak with dictation'),
        h('p', { class: 'small muted' }, 'Tap the box, switch your keyboard to ' + LANGS[ex.lang].keyboard + ' with the globe key, then tap the keyboard’s mic and say the sentence.'))),
    box);
}

function badgeStrip(ids){
  if (!ids || !ids.length) return null;
  return h('div', { class: 'badge-strip' }, h('span', { class: 'eyebrow' }, ids.length > 1 ? ids.length + ' badges unlocked' : 'Badge unlocked'),
    h('div', { class: 'badge-row' }, ids.map((id, i) => { const b = BADGE_MAP.get(id); return h('div', { class: 'badge-new', style: '--i:' + i }, medal(b.icon, true, 64), h('b', null, b.name), h('span', { class: 'small muted' }, b.desc)); })));
}
function questStrip(ids){
  if (!ids || !ids.length) return null;
  const all = questIds().every(questDone) && !dayRec().chest;
  return h('div', { class: 'quest-strip' }, h('span', { class: 'eyebrow' }, 'Quest complete'),
    h('div', { class: 'chips center' }, ids.map(id => h('span', { class: 'chip static ok' }, ic('check'), QUESTS[id].label))),
    all ? h('p', { class: 'small muted' }, 'All three done. Your chest is waiting on the Learn tab.') : null);
}


/* ----- finish ----- */
function finishRun(){
  Run.finished = true; resumeClear();
  if (Run.mode === 'placement') return finishPlacement();
  const lang = Run.lang;
  const uniq = [...Run.first.values()];
  const firstOk = uniq.filter(x => x !== 'wrong').length;
  const acc = uniq.length ? firstOk / uniq.length : 1;
  const flawless = uniq.length > 0 && uniq.every(x => x === 'exact');
  let newItems = [], xp = Run.xp, title, top, levelUp = null, h1o = null, subo = null, cpPass = false, unit = null, unitNow = false, cpOpen = false;
  const before = questSnapshot();
  if (Run.mode === 'lesson'){
    const l = Run.lesson; const cards = cardsFor(lang);
    const wasComplete = l.core ? levelComplete(lang, l.level) : true;
    const add = (kind, n) => { for (let i = 0; i < n; i++){ const key = itemKey(l, kind, i); if (!cards[key]){ cards[key] = { ef: 2.5, n: 0, iv: 0, due: addDays(today(), 1), last: today(), ts: Date.now() }; newItems.push(kind === 'v' ? l.vocab[i] : null); } } };
    add('v', l.vocab.length); add('s', l.sentences.length);
    xp += XP.lesson + (acc === 1 ? XP.perfectBonus : 0);
    const prev = S.langs[lang].done[l.id];
    unit = l.core ? COURSE[lang].units[l.unit] : null; const unitWas = unit ? unitDone(lang, unit) : true;
    S.langs[lang].done[l.id] = { at: today(), acc: Math.max(acc, prev && prev.acc || 0), times: (prev && prev.times || 0) + 1 };
    unitNow = !!unit && !unitWas && unitDone(lang, unit);
    cpOpen = unitNow && !(S.langs[lang].cp[unit.title] && S.langs[lang].cp[unit.title].pass);
    if (l.core && !wasComplete && levelComplete(lang, l.level)) levelUp = l.level;
    title = l.title; top = levelUp ? levelUp + ' complete' : 'Lesson complete';
    bumpQuest('lessons', 1); if (acc >= 0.9) bumpQuest('acc', 1);
  } else if (Run.mode === 'checkpoint'){
    const u = Run.unit, L = S.langs[lang], prev = L.cp[u.title], pass = acc >= CHECKPOINT.pass;
    const out = !!Run.testOut && !unitDone(lang, u);
    xp += pass && !(prev && prev.pass) ? XP.checkpoint : XP.review;
    L.cp[u.title] = { ...(prev || {}), at: today(), acc: Math.max(acc, prev && prev.acc || 0), pass: !!(pass || (prev && prev.pass)) };
    if (out && pass){ L.outs = L.outs || {}; if (!L.outs[u.title]) L.outs[u.title] = today(); UI.openLang = null; }
    title = u.title; top = out ? (pass ? 'Tested out' : 'Checkpoint') : pass ? 'Checkpoint passed' : 'Checkpoint'; cpPass = pass;
    h1o = out ? (pass ? 'Unit tested out.' : 'Not quite yet.') : pass ? 'Checkpoint passed.' : 'Not quite yet.';
    subo = out ? (pass ? 'Your route moves past “' + u.title + '”. Its lessons stay open whenever you want them.' : (prev && prev.pass ? 'You need ' + Math.round(CHECKPOINT.pass * 100) + '% to pass. Look back at the unit’s lessons and try again whenever you like.' : 'You need ' + Math.round(CHECKPOINT.pass * 100) + '% to test out. Its lessons will get you there, and you can try again any time.'))
      : pass ? 'You know this unit. The mistakes you made are on your “Fix my mistakes” list.' : 'You need ' + Math.round(CHECKPOINT.pass * 100) + '% to pass. Look back at the unit’s lessons and try again whenever you like.';
    bumpQuest('reviews', uniq.length);
  } else {
    xp += XP.review; title = uniq.length + ' ' + plural(uniq.length, 'item') + ' ' + (Run.mode === 'review' ? 'reviewed' : Run.mode === 'mistakes' ? 'fixed up' : 'practiced');
    top = Run.mode === 'review' ? 'Review complete' : Run.mode === 'mistakes' ? 'Mistakes practiced' : Run.mode === 'forms' ? 'Forms practiced' : Run.mode === 'genders' ? 'Articles practiced' : Run.mode === 'convo' ? 'Conversation practiced' : Run.mode === 'listening' ? 'Listening practiced' : 'Practice complete';
    bumpQuest('reviews', uniq.length);
  }
  bumpQuest('combo', Run.bestCombo, true);
  S.stats.bestCombo = Math.max(S.stats.bestCombo || 0, Run.bestCombo);
  if (Run.reviewsRight) S.stats.reviewsRight = (S.stats.reviewsRight || 0) + Run.reviewsRight;
  addXP(xp, lang);
  const badges = checkBadges({ flawless: Run.mode === 'lesson' && flawless, practiced: true });
  const quests = questDiff(before); touch('core');
  const nextLv = levelUp ? LEVELS[LEVELS.indexOf(levelUp) + 1] : null;
  const vocabChips = newItems.filter(Boolean).slice(0, 10);
  const stick = newItems.filter(Boolean).map(v => ({ v, id: picFor(v, lang) })).filter(x => x.id).slice(0, 5);   // the finish screen shows at most five
  const st = streakInfo();
  let more = null, unitSub = null;
  if (Run.mode === 'lesson'){
    const l = Run.lesson, nx = nextLesson(lang), next = nx && nx.id !== l.id ? nx : null;
    if (cpOpen && !levelUp){
      more = [{ id: 'checkpoint', label: 'Take the unit checkpoint', run: () => { endRun(); startCheckpoint(unit, false, lang); } }];
      unitSub = 'Unit ' + (l.unit + 1) + ' done: “' + unit.title + '”. Its checkpoint is open: ' + CHECKPOINT.questions + ' questions to lock it in.';
    } else if (next && !levelUp){
      more = [{ id: 'next', label: 'Next: ' + next.title, run: () => { endRun(); startLesson(next.id); } }];
    }
  }
  const nNew = newItems.filter(Boolean).length;
  runHead(LANGS[lang].name);
  showComplete({
    lang, top, title, gold: !!levelUp || cpPass, xp, acc,
    h1: h1o || (levelUp ? 'Level ' + levelUp + ' complete.' : acc === 1 ? 'Flawless.' : acc >= 0.8 ? 'Great work.' : 'Good practice.'),
    sub: subo || unitSub || (levelUp ? (nextLv ? 'Next on your route: ' + nextLv + ' · ' + LEVEL_NAME[nextLv] + '.' : 'You’ve reached the end of the route. Your tutor can keep writing lessons for you.') : null),
    third: Run.bestCombo >= 3 ? [Run.bestCombo, 'best run in a row'] : st.count > 0 ? [st.count, plural(st.count, 'day') + ' streak'] : nNew > 0 ? [nNew, plural(nNew, 'new word')] : [uniq.length, plural(uniq.length, 'question') + ' answered'],
    more,
    extra: [
      stick.length ? h('div', { class: 'learned' }, h('span', { class: 'eyebrow' }, 'New ' + plural(stick.length, 'sticker')), h('div', { class: 'sticker-strip center' }, stick.map((x, i) => stickerTile({ id: x.id, v: x.v, got: true, shiny: false }, 48, i)))) : null,
      vocabChips.length ? h('div', { class: 'learned' }, h('span', { class: 'eyebrow' }, 'Added to your review deck'), h('div', { class: 'chips' }, vocabChips.map((v, i) => h('span', { class: 'chip static', style: '--i:' + i }, itemText(v, lang))))) : null],
    badges, quests, onDone: () => endRun(),
    rate: Run.mode === 'lesson' ? { lessonId: Run.lesson.id } : null,
    mood: Run.mode === 'checkpoint' ? (cpPass ? 'proud' : 'sad') : null, calm: Run.mode === 'checkpoint' && !cpPass
  });
}
/* shared "you did it" screen for lessons, reviews and stories */
function showComplete(o){
  const lang = o.lang; const st = streakInfo();
  const dateStr = new Date().toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase();
  const xpEl = h('span', { class: 'num' }, '+0');
  const ms = (o.badges || []).filter(id => /^streak\d+$/.test(id) && +id.slice(6) >= 7).pop();   // a new streak badge of 7, 14, 30 ... days is a moment of its own (the 3-day one isn't)
  const calm = o.calm && !ms;   // a streak milestone is still a celebration, even after a failed checkpoint
  const cheer = pickSay(lang, calm ? 'oops' : 'cheer');   // a failed checkpoint gets a kind word, not a cheer
  const gold = o.gold || !!ms, sub = ms ? (o.sub || o.h1) : o.sub;
  swapBody(h('div', { class: 'complete' },
    h('div', { class: 'stamp-wrap' },
      h('div', { class: 'stamp' + (gold ? ' gold' : ''), 'aria-hidden': 'true' }, h('span', { class: 's-top' }, o.top), h('span', { class: 's-mid' }, o.title), h('span', { class: 's-bot' }, dateStr)),
      pip(ms ? 'fly' : o.mood || (gold || o.acc === 1 ? 'dance' : 'cheer'), 78, { cls: 'complete-pip', say: cheer, mouth: true, moveFor: 3200, lang })),
    h('h1', null, ms ? st.count + ' days in a row!' : o.h1),
    sub ? h('p', { class: 'muted' }, sub) : null,
    h('div', { class: 'tiles3' },
      h('div', { class: 'stat' }, xpEl, h('span', { class: 'lbl' }, 'XP')),
      h('div', { class: 'stat' }, h('span', { class: 'num' }, Math.round(o.acc * 100) + '%'), h('span', { class: 'lbl' }, o.accLabel || 'first-try accuracy')),
      h('div', { class: 'stat' }, h('span', { class: 'num' }, o.third[0]), h('span', { class: 'lbl' }, o.third[1]))),
    questStrip(o.quests),
    badgeStrip(o.badges),
    o.extra || null,
    o.rate ? quickRating(o.rate) : null,
    h('p', { class: 'muted small' }, (todayXP() >= S.settings.goal ? 'Daily goal reached · streak ' + st.count + ' ' + plural(st.count, 'day') : (S.settings.goal - todayXP()) + ' XP to go for today’s goal') + ' · ' + (Remote.db && !Remote.readOnly ? 'saved to your account' : 'saved on this device'))));
  OV.foot.className = 'ov-foot';
  const btn = h('button', { class: 'btn btn-primary btn-wide', type: 'button', onclick: () => o.onDone() }, 'Continue');
  const more = (o.more || []).map(m => h('button', { class: 'btn btn-quiet btn-wide', type: 'button', 'data-more': m.id, onclick: m.run }, m.label));
  OV.footIn.replaceChildren(...more, btn); setTimeout(() => btn.focus(), 30);
  sfx(!calm && (o.gold || (o.badges && o.badges.length)) ? 'level' : 'done'); haptic('done');
  countUp(xpEl, o.xp);
  if (o.quests && o.quests.length) setTimeout(() => sfx('quest'), 700);
  if (o.badges && o.badges.length) setTimeout(() => sfx('badge'), 1100);
  if (!calm) confetti(OV.root, gold ? 180 : 110);
  const root = OV.root;   // the cheer belongs to this finish screen: Next or the checkpoint button may already have opened another
  if (S.settings.autoplay) setTimeout(() => { if (OV.root && OV.root === root) speak(cheer, lang, false, mascot()); }, 900);
}

function countUp(el, to, ms){
  if (reduced()){ el.textContent = '+' + to; return; }
  const t0 = performance.now(); ms = ms || 900;
  const step = t => { const p = Math.min(1, (t - t0) / ms); el.textContent = '+' + Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
function confetti(host, count){
  if (!host || reduced()) return;
  const cv = h('canvas', { class: 'confetti', 'aria-hidden': 'true' }); host.append(cv);
  const W = host.clientWidth || 360, H = host.clientHeight || 640, dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = W * dpr; cv.height = H * dpr;
  const ctx = cv.getContext && cv.getContext('2d'); if (!ctx){ cv.remove(); return; }
  ctx.scale(dpr, dpr);
  const cs = getComputedStyle(document.documentElement);
  const colors = ['--line', '--der', '--die', '--das', '--es', '--de'].map(v => cs.getPropertyValue(v).trim() || '#999');
  const P = [...Array(count)].map(() => ({ x: W / 2 + (Math.random() - 0.5) * 120, y: H * 0.26, vx: (Math.random() - 0.5) * 11, vy: -Math.random() * 11 - 4, r: Math.random() * 7 + 4, c: colors[Math.random() * colors.length | 0], rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.35, rect: Math.random() < 0.6 }));
  const t0 = performance.now(); let last = t0;
  const frame = t => {
    const dt = Math.min(32, t - last) / 16; last = t;
    ctx.clearRect(0, 0, W, H);
    for (const p of P){ p.vy += 0.3 * dt; p.vx *= 0.985; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.max(0, 1 - (t - t0) / 2600); ctx.fillStyle = p.c;
      if (p.rect) ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); else { ctx.beginPath(); ctx.arc(0, 0, p.r / 2.4, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore(); }
    if (t - t0 < 2600) requestAnimationFrame(frame); else cv.remove();
  };
  requestAnimationFrame(frame);
}

/* a turned phone or a resized window fits the tables on the card again */
let fitTimer = 0;
window.addEventListener('resize', () => { clearTimeout(fitTimer); fitTimer = setTimeout(() => { if (Run.active && Run.cur && Run.cur.type === 'teach' && OV.bodyIn) fitTables(OV.bodyIn); }, 150); });
