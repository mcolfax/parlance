"use strict";
/* ===================== PROGRESS ===================== */
/* bonus: XP that wasn't practice (a duel win). It counts toward your totals and the week (league, duels),
   but not toward the day: the daily goal, the streak, the XP quest and the daily charts read goalXP(). */
function addXP(n, lang, bonus){
  if (!n) return;
  const k = today(); const d = S.days[k] || (S.days[k] = { xp: 0, met: false });
  const was = d.met;
  d.xp += n; if (bonus) d.bonus = (+d.bonus || 0) + n;
  if (goalXP(d) >= S.settings.goal) d.met = true;
  if (!was && d.met) setTimeout(() => sfx('streak'), 1100);
  S.langs[lang].xp = (S.langs[lang].xp || 0) + n;
  touch('core', lang);
}
function goalXP(d){ return d ? Math.max(0, (+d.xp || 0) - (+d.bonus || 0)) : 0; }
function todayXP(){ return goalXP(S.days[today()]); }
function streakInfo(){ return streakFrom(S.days, today()); }
/* days: { 'YYYY-MM-DD': { xp, met, bonus? } }. Also counts a friend's streak from the days on their card (social.js). */
function streakFrom(days, t){
  const met = k => !!(days[k] && days[k].met);
  const keys = Object.keys(days).filter(k => days[k] && days[k].xp > 0).sort();
  const first = keys[0];
  let count = 0; const frozenWeeks = new Set(); const frozen = new Set();
  if (first){
    let k = met(t) ? t : addDays(t, -1);
    while (k >= first){
      if (met(k)) count++;
      else { const w = weekOf(k); if (frozenWeeks.has(w)) break; frozenWeeks.add(w); frozen.add(k); }
      k = addDays(k, -1);
    }
  }
  // a freeze only counts if a met day sits before it inside the streak
  for (const f of [...frozen]) if (!keys.some(x => x < f && met(x))) frozen.delete(f);
  return { count, todayMet: met(t), freezeUsed: frozenWeeks.has(weekOf(t)), frozen };
}
function srsUpdate(card, q){
  card.ef = card.ef || 2.5; card.n = card.n || 0; card.iv = card.iv || 0;
  if (q < 3){ card.n = 0; card.iv = 1; card.lapses = (card.lapses || 0) + 1; }
  else { card.n += 1; card.iv = card.n === 1 ? 1 : card.n === 2 ? 3 : Math.max(1, Math.round(card.iv * card.ef)); }
  card.ef = Math.max(1.3, card.ef + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
  card.due = addDays(today(), card.iv); card.last = today(); card.ts = Date.now();
}
function cardsFor(lang){ return S.langs[lang].cards; }
/* The saved cards that stand for an item, as { lesson, kind, i, item, key, card }; `keep` filters by card. A card reached
   through an alias steps aside when the learner also has the target item's own card, or another alias got there first,
   so each item is reviewed once. */
function liveEntries(lang, keep){
  const cards = cardsFor(lang), seen = new Set(), out = [];
  for (const [key, card] of Object.entries(cards)){
    if (keep && !keep(card)) continue;
    const r = resolveKey(key); if (!r) continue;
    if (r.via){ if (cards[r.via] || seen.has(r.via)) continue; seen.add(r.via); }
    out.push({ ...r, card });
  }
  return out;
}
function dueEntries(lang){
  const t = today();
  return liveEntries(lang, c => c.due <= t).sort((a, b) => a.card.due < b.card.due ? -1 : a.card.due > b.card.due ? 1 : a.card.ef - b.card.ef);
}
function dueCount(lang){ const t = today(); return liveEntries(lang, c => c.due <= t).length; }
function learnedEntries(lang, kind){ return liveEntries(lang).filter(e => !kind || e.kind === kind); }
function wordCount(lang){ let n = 0; for (const k of Object.keys(cardsFor(lang))) if (k.split('|')[1] === 'v') n++; return n; }

/* ===================== DAILY QUESTS & CHEST ===================== */
function dayRec(){ const k = today(); return S.days[k] || (S.days[k] = { xp: 0, met: false }); }
function questIds(){
  const d = dayRec();
  if (Array.isArray(d.qs) && d.qs.length === 3 && d.qs.every(id => QUESTS[id])) return d.qs;
  const r = hashStr(today() + '|quests');
  const a = r % 4 === 0 ? 'lesson2' : 'lesson1';
  const b = ['combo5', 'acc90', 'combo8'][(r >>> 3) % 3];
  const pool = Object.keys(cardsFor(S.settings.lang)).length >= 10 ? ['story', 'review10', 'xp30'] : ['story', 'xp30'];
  d.qs = [a, b, pool[(r >>> 7) % pool.length]];
  return d.qs;
}
function questProgress(id){ const q = QUESTS[id]; const d = S.days[today()] || {}; const v = q.key === 'xp' ? goalXP(d) : ((d.q || {})[q.key] || 0); return Math.min(q.target, v); }
function questDone(id){ return questProgress(id) >= QUESTS[id].target; }
function questSnapshot(){ return new Set(questIds().filter(questDone)); }
function questDiff(before){ return questIds().filter(id => questDone(id) && !before.has(id)); }
function bumpQuest(key, n, max){ const d = dayRec(); d.q = d.q || {}; d.q[key] = max ? Math.max(d.q[key] || 0, n) : (d.q[key] || 0) + n; }

/* ===================== BADGES ===================== */
const BADGE_MAP = new Map(BADGES.map(b => [b.id, b]));
function checkBadges(ctx = {}){
  const got = []; const both = LANG_IDS; const ready = LANG_IDS.filter(langReady);   // the course is read only for languages that have loaded
  const award = id => { if (!S.badges[id]){ S.badges[id] = today(); got.push(id); } };
  const lessons = both.map(l => Object.keys(S.langs[l].done).length);
  if (lessons.some(n => n > 0)) award('first');
  if (lessons.every(n => n > 0)) award('both');
  const st = streakInfo().count;
  if (st >= 3) award('streak3'); if (st >= 7) award('streak7'); if (st >= 14) award('streak14'); if (st >= 30) award('streak30');
  if (st >= 50) award('streak50'); if (st >= 100) award('streak100'); if (st >= 365) award('streak365');
  const words = both.reduce((n, l) => n + wordCount(l), 0);
  if (words >= 50) award('words50'); if (words >= 250) award('words250'); if (words >= 1000) award('words1000');
  const passed = both.flatMap(l => Object.values(S.langs[l].cp || {})).filter(c => c && c.pass);
  if (passed.length >= 1) award('checkpoint1'); if (passed.length >= 5) award('checkpoint5'); if (passed.some(c => c.acc >= 1)) award('checkpoint100');
  if ((S.stats.fixed || 0) >= 25) award('fixer'); if ((S.stats.formsRight || 0) >= 50) award('forms50');
  if (typeof stickerBook === 'function'){ const sb = ready.map(l => stickerBook(l)); if (sb.some(b => b.got >= 50)) award('stickers50'); if (sb.some(b => b.shiny >= 25)) award('shiny25'); }
  if (both.some(l => (S.stats['speed-' + l] || 0) >= 20)) award('speed20');
  if (ctx.flawless) award('flawless');
  if ((S.stats.bestCombo || 0) >= 10) award('combo10');
  if ((S.stats.reviewsRight || 0) >= 100) award('review100');
  if (both.some(l => Object.keys(S.langs[l].stories).length)) award('story1');
  if (ready.some(l => STORIES.filter(s => s.lang === l).every(s => S.langs[l].stories[s.id]))) award('stories8');
  if ((S.stats.talkBest || 0) >= 5) award('talk');
  if ((S.stats.chests || 0) >= 7) award('chest7');
  if (Object.values(S.social.friends).some(f => f && f.code && (!f.gone || (+f.at || 0) > f.gone))) award('friend');
  if (Object.values(S.social.past).some(p => p && p.me > p.them)) award('rival');
  for (const [lv, id] of [['A1', 'levelA1'], ['B1', 'levelB1'], ['C2', 'levelC2']]) if (ready.some(l => levelComplete(l, lv))) award(id);
  if (ctx.practiced){ const hr = new Date().getHours(); if (hr >= 4 && hr < 8) award('early'); if (hr >= 22 || hr < 4) award('night'); }
  if (got.length) touch('core');
  return got;
}
/* ===================== LESSON STATUS ===================== */
function isDone(lang, id){ return !!S.langs[lang].done[id]; }
function startIndex(lang){ return LEVELS.indexOf(S.langs[lang].start || 'A1'); }
/* The next stop is the first unfinished lesson after the furthest one you've done on your route,
   so lessons added to earlier levels later don't pull you backwards (they show as open). */
/* a unit you tested out of (Learn → Test out): its lessons aren't done, but your route moves past them */
function testedOut(lang, l){ if (!l || !l.core) return false; const u = COURSE[lang].units[l.unit]; return !!(u && (S.langs[lang].outs || {})[u.title]); }
function nextLesson(lang){
  const si = startIndex(lang); const core = coreOrder(lang);
  const inRoute = l => LEVELS.indexOf(l.level) >= si;
  const passed = l => isDone(lang, l.id) || testedOut(lang, l);
  let last = -1; core.forEach((l, i) => { if (inRoute(l) && passed(l)) last = i; });
  return core.find((l, i) => i > last && inRoute(l) && !passed(l)) || core.find(l => inRoute(l) && !passed(l)) || core.find(l => !passed(l))
    || genLessons(lang).find(l => !isDone(lang, l.id)) || core.find(l => !isDone(lang, l.id)) || null;
}
function lessonState(lang, l, nx){
  if (isDone(lang, l.id)) return 'done';
  if (nx && nx.id === l.id) return 'next';
  if (testedOut(lang, l)) return 'open';
  if (!l.core) return 'open';
  if (LEVELS.indexOf(l.level) < startIndex(lang)) return 'open';
  if (nx && nx.core && CORE_IDX[lang].get(l.id) < CORE_IDX[lang].get(nx.id)) return 'open';
  return 'locked';
}
function levelStats(lang){
  const res = {};
  for (const lv of LEVELS){ const ls = coreOrder(lang).filter(l => l.level === lv); res[lv] = { total: ls.length, done: ls.filter(l => isDone(lang, l.id)).length, gen: genLessons(lang).filter(l => l.level === lv).length }; }
  return res;
}
function levelComplete(lang, lv){ const ls = coreOrder(lang).filter(l => l.level === lv); return ls.length > 0 && ls.every(l => isDone(lang, l.id)); }
function currentLevel(lang){ const nx = nextLesson(lang); if (nx) return nx.level; return 'C2'; }

/* how much meaning a question shows: 'full', 'tap' or 'off' (see HINTS in config.js) */
function hintMode(level){
  const s = S.settings.hints;
  if (s === 'off') return 'off';
  if (s === 'always') return 'full';
  return HINTS[level] || 'tap';
}
/* ===================== EXERCISE BUILDING ===================== */
let EXID = 0;
function vocabPools(lesson){
  const lang = lesson.lang;
  const unitV = lesson.core ? COURSE[lang].units[lesson.unit].lessons.flatMap(l => l.vocab) : [];
  const lvV = coreOrder(lang).filter(l => l.level === lesson.level).flatMap(l => l.vocab);
  return [lesson.vocab, unitV, lvV, allLessons(lang).flatMap(l => l.vocab)];
}
function pickDistractors(item, lesson, n, field){
  const lang = lesson.lang; const out = []; const seen = new Set();
  const itemEn = new Set(englishVariants(item).map(x => norm(x, 'en')));
  const itemT = new Set([item.t, ...item.alt].map(x => norm(x, lang)));
  for (const pool of vocabPools(lesson)){
    for (const v of shuffle(pool)){
      if (out.length >= n) break;
      if (v === item) continue;
      const k = field === 'en' ? norm(v.e[0], 'en') : norm(v.t, lang);
      if (seen.has(k) || itemT.has(norm(v.t, lang))) continue;
      if (englishVariants(v).some(x => itemEn.has(norm(x, 'en')))) continue;
      seen.add(k); out.push(field === 'en' ? v.e[0] : v.t);
    }
    if (out.length >= n) break;
  }
  return out;
}
/* picture questions: other words from the same pools that have a safe picture of their own, never two with the same picture or the same meaning */
function picDistractors(item, lesson, n){
  const lang = lesson.lang, out = [], seenPic = new Set([picQuiz(item, lang)]), seenT = new Set([norm(item.t, lang)]);
  const itemEn = new Set(englishVariants(item).map(x => norm(x, 'en')));
  for (const pool of vocabPools(lesson)){
    for (const v of shuffle(pool)){
      if (out.length >= n) break;
      const id = picQuiz(v, lang);
      if (!id || seenPic.has(id) || seenT.has(norm(v.t, lang))) continue;
      if (englishVariants(v).some(x => itemEn.has(norm(x, 'en')))) continue;
      seenPic.add(id); seenT.add(norm(v.t, lang)); out.push({ t: v.t, pic: id });
    }
    if (out.length >= n) break;
  }
  return out;
}
function sentencePools(lesson){
  const lang = lesson.lang;
  const unitS = lesson.core ? COURSE[lang].units[lesson.unit].lessons.flatMap(l => l.sentences) : [];
  const lvS = coreOrder(lang).filter(l => l.level === lesson.level).flatMap(l => l.sentences);
  return [lesson.sentences, unitS, lvS, coreOrder(lang).flatMap(l => l.sentences)];
}
function sentenceDistractors(sent, lesson, field, n){
  const pick = s => field === 'en' ? s.e[0] : s.t;
  const own = new Set(tileTokens(pick(sent)).map(w => fold(w.toLowerCase())));
  const out = []; const seen = new Set();
  for (const pool of sentencePools(lesson)){
    for (const s of shuffle(pool)){
      if (s === sent) continue;
      for (const w of shuffle(tileTokens(pick(s)))){
        const k = fold(w.toLowerCase());
        if (own.has(k) || seen.has(k)) continue;
        seen.add(k); out.push(w);
        if (out.length >= n) return out;
      }
    }
  }
  return out;
}
function makeEx(type, lesson, kind, i){
  const item = kind === 'v' ? lesson.vocab[i] : lesson.sentences[i];
  const lang = lesson.lang;
  const ex = { id: ++EXID, type, lang, lesson, item, kind, key: itemKey(lesson, kind, i) };
  if (type === 'pic-pick' || type === 'pic-name' || type === 'pic-type'){
    // a word without a safe picture, or too few other pictures to choose between, gets the plain question for the same job
    const id = kind === 'v' ? picQuiz(item, lang) : null, ds = id && type !== 'pic-type' ? picDistractors(item, lesson, 3) : [];
    if (!id || (type !== 'pic-type' && ds.length < 3)) return makeEx(type === 'pic-pick' ? 'mc-t2e' : type === 'pic-name' ? 'mc-e2t' : 'type-e2t', lesson, kind, i);
    if (type === 'pic-type'){ ex.accepted = [item.t, ...item.alt]; ex.ansLang = lang; ex.pic = id; return ex; }
    ex.correct = item.t; ex.options = shuffle([item.t, ...ds.map(d => d.t)]); ex.pics = { [item.t]: id }; ds.forEach(d => { ex.pics[d.t] = d.pic; });
    return ex;
  }
  switch (type){
    case 'mc-t2e': case 'listen-mc':
      ex.correct = item.e[0]; ex.options = shuffle([item.e[0], ...pickDistractors(item, lesson, 3, 'en')]); break;
    case 'mc-e2t':
      ex.correct = item.t; ex.options = shuffle([item.t, ...pickDistractors(item, lesson, 3, 't')]); break;
    case 'type-t2e': ex.accepted = englishVariants(item); ex.ansLang = 'en'; break;
    case 'type-e2t': ex.accepted = [item.t, ...item.alt]; ex.ansLang = lang; break;
    case 'bank-e2t': ex.accepted = [item.t, ...item.alt]; ex.ansLang = lang; ex.tiles = shuffle([...tileTokens(item.t), ...sentenceDistractors(item, lesson, 't', 3)]); break;
    case 'bank-t2e': ex.accepted = englishVariants(item); ex.ansLang = 'en'; ex.tiles = shuffle([...tileTokens(item.e[0]), ...sentenceDistractors(item, lesson, 'en', 3)]); break;
    case 'listen': ex.accepted = [item.t, ...item.alt]; ex.ansLang = lang; ex.tiles = shuffle([...tileTokens(item.t), ...sentenceDistractors(item, lesson, 't', 2)]); ex.mode = 'tiles'; break;
    case 'speak': ex.accepted = [item.t, ...item.alt]; ex.ansLang = lang; break;
  }
  return ex;
}
/* the whole sentence a blank makes once it is filled in, as it is shown and spoken */
function blankSaid(b, o){ return b.t.replace('___', typeof o === 'string' ? o : b.a)   /* o: a wrong option for Spot the mistake; anything else (an index from .map) means the right answer */
    .replace(/\s*\([^)]*\)\s*$/, '').replace(/^.*→\s*/, ''); }
function blankEx(lesson, i){ const b = lesson.blanks[i]; return { id: ++EXID, type: 'blank', lang: lesson.lang, lesson, blank: b, correct: b.a, options: shuffle(b.o) }; }
/* Spot the mistake (B2 and up): three lines the lesson has shown, one with a blank's wrong form put in; `met` holds the shown phrases ('s' + i, 'b' + i) */
function spotEx(lesson, met){
  const lang = lesson.lang, nB = Math.min(lesson.blanks.length, 3), key = t => fold(norm(t, lang));
  for (let i = 0; i < nB; i++){
    const b = lesson.blanks[i]; if (!met.has('b' + i)) continue;
    if (/\([^)]*\)\s*$/.test(b.t) || b.t.includes('→') || SPOT.skip.includes(b.t)) continue;   // a hint decides the answer and blankSaid() drops it
    const wrong = b.o.slice(1).find(o => sameWordForm(o, b.a, lang, lesson)); if (!wrong) continue;
    const bad = blankSaid(b, wrong), fixed = blankSaid(b); if (key(bad) === key(fixed)) continue;
    const pool = [];
    for (let j = 0; j < nB; j++) if (j !== i && met.has('b' + j)) pool.push({ t: blankSaid(lesson.blanks[j]), e: lesson.blanks[j].e });
    lesson.sentences.forEach((s, k) => { if (met.has('s' + k)) pool.push({ t: s.t, e: s.e[0] }); });
    const seen = new Set([key(bad), key(fixed)]), others = [];
    for (const p of shuffle(pool)){ if (others.length === 2) break; if (!seen.has(key(p.t))){ seen.add(key(p.t)); others.push(p); } }
    if (others.length < 2) continue;
    const w = sameWordForm(wrong, b.a, lang, lesson);
    return { id: ++EXID, type: 'spot', lang, lesson, blank: b, wrong, correct: bad, fixed, en: b.e, note: formNote(wrong, b.a, w, lang),
      options: shuffle([bad, ...others.map(p => p.t)]) };
  }
  return null;
}
function matchEx(lesson, idxs){ return { id: ++EXID, type: 'match', lang: lesson.lang, lesson, items: idxs.map(i => lesson.vocab[i]) }; }
/* teaching cards sit in the lesson's queue between the exercises: a few new words, one bite of the lesson's idea, or the phrases about to be asked */
function teachEx(lesson, mode, extra){ return Object.assign({ id: ++EXID, type: 'teach', mode, lang: lesson.lang, lesson }, extra); }
const ARTICLES = new Set(['der', 'die', 'das', 'den', 'dem', 'ein', 'eine', 'el', 'la', 'los', 'las', 'un', 'una']);
const ARTICLES_IT = new Set(['il', 'lo', 'la', 'i', 'gli', 'le', 'un', 'uno', 'una', 'l']);
function articlesFor(lang){ return lang === 'it' ? ARTICLES_IT : ARTICLES; }
/* Italian elides an article or preposition before a vowel (l’amico, un’amica, dell’acqua): the word after it is the one to match */
function lexToks(text, lang){ if (lang === 'it') text = String(text).replace(/(^|\s)(l|un|dell|all|dall|nell|sull|quest|quell)['’]/giu, '$1$2 '); return String(text).split(/\s+/).map(p => coreWord(p)).filter(c => /\p{L}/u.test(c)).map(c => fold(norm(c, lang))); }
/* A lesson meets its words two or three at a time, and its idea in small bites placed between those groups.
   Nothing is asked before it has been shown: a phrase waits until every lesson word it uses has been taught, and arrives on a card
   (with the meaning of any form or extra word in it) just before its first question. */
function buildLesson(lesson){
  const lang = lesson.lang, nV = lesson.vocab.length, nS = lesson.sentences.length, nB = Math.min(lesson.blanks.length, 3);
  const out = [], covered = new Set(), taught = new Set(), usedS = new Set(), usedB = new Set(), met = new Set(), shown = new Set();
  const vk = lesson.vocab.map(v => { const k = lexToks(v.t, lang), c = k.filter(x => !articlesFor(lang).has(x)); return c.length ? c : k; });
  const sText = i => lesson.sentences[i].t, bText = i => blankSaid(lesson.blanks[i]);
  const ready = text => { const tk = lexToks(text, lang); return vk.every((k, i) => taught.has(i) || !k.every(x => tk.includes(x))); };
  const extras = lessonForms(lesson);
  const V = (t, i) => { if (i < nV){ const ex = makeEx(t, lesson, 'v', i); out.push(ex); return ex; } };
  const picType = PIC_EX[lesson.level]; let picLeft = PIC_EX.perLesson || 0;
  let artLeft = GENDER_DRILL.inLesson.includes(lesson.level) && GENDER_DRILL[lang] ? 1 : 0;   // one article question in A1 and A2 lessons
  const Sx = (t, i) => { if (nS && i != null){ usedS.add(i % nS); out.push(makeEx(t, lesson, 's', i % nS)); } };
  const Bx = i => { if (i != null && i < nB){ usedB.add(i); out.push(blankEx(lesson, i)); } };
  const phrases = items => {   // items: ['s', i] or ['b', i]; one card for those not shown yet
    const fresh = items.filter(([k, i]) => !met.has(k + i)); if (!fresh.length) return;
    const lines = fresh.map(([k, i]) => { met.add(k + i); return k === 's' ? { t: sText(i), e: lesson.sentences[i].e[0] } : { t: bText(i), e: lesson.blanks[i].e }; });
    const tk = new Set(lines.flatMap(x => lexToks(x.t, lang)));
    const more = extras.filter(f => !shown.has(f.w) && lexToks(f.w, lang).every(k => tk.has(k) && !covered.has(k)));
    more.forEach(f => shown.add(f.w));
    out.push(teachEx(lesson, 'phrases', { lines, more }));
  };
  const typedSentence = ['A1', 'A2', 'B1'].includes(lesson.level);
  const groups = [], per = Math.ceil(nV / Math.ceil(nV / 3));
  for (let i = 0; i < nV; i += per) groups.push([...Array(Math.min(per, nV - i)).keys()].map(k => i + k));
  const pending = tipBites(lesson.tip).map((bite, j, all) => ({ bite, at: Math.floor((j + 1) * groups.length / (all.length + 1)) }));
  const recognise = ['mc-t2e', 'mc-e2t', 'listen-mc'], done = [];
  groups.forEach((g, gi) => {
    out.push(teachEx(lesson, 'words', { idxs: g }));
    let picHere = false;   // at most one picture question in each group of new words, right after the card that shows its picture
    g.forEach((i, k) => {
      if (picType && picLeft > 0 && !picHere && picQuiz(lesson.vocab[i], lang)){ const ex = V(picType, i); if (ex && ex.type === picType){ picLeft--; picHere = true; } }
      else V(recognise[k % 3], i);
      taught.add(i); done.push(i);
    });
    if (artLeft){ const i = g.find(k => genderLessonOk(lesson.vocab[k], lang)); if (i !== undefined){ out.push(genderEx({ lesson, item: lesson.vocab[i] })); artLeft = 0; } }   // one article question, right after the card that showed the noun
    if (gi > 0){   // the newest words that can be told apart (du and Sie both mean “you”)
      const pick = [], ts = new Set(), es = new Set();
      for (const i of done.slice().reverse()){ const v = lesson.vocab[i]; if (pick.length < 5 && !ts.has(v.t) && !es.has(v.e[0])){ pick.push(i); ts.add(v.t); es.add(v.e[0]); } }
      if (pick.length >= 3) out.push(matchEx(lesson, pick));
    }
    while (pending.length && pending[0].at <= gi){
      const si = [...Array(nS).keys()].find(i => !usedS.has(i) && ready(sText(i)));
      const bi = [...Array(nB).keys()].find(i => !usedB.has(i) && ready(bText(i)));
      if (si === undefined && bi === undefined && gi < groups.length - 1) break;   // wait for more words
      const { bite } = pending.shift();
      out.push(teachEx(lesson, 'concept', { bite }));
      lexToks([bite.body.replace(/\*\*/g, ''), ...bite.examples.map(x => x.t), ...bite.tables.flatMap(t => t.rows.flat().map(c => c.replace(/\*\*/g, '')))].join(' '), lang).forEach(k => covered.add(k));   // forms the idea card shows
      phrases([si !== undefined ? ['s', si] : null, bi !== undefined ? ['b', bi] : null].filter(Boolean));
      if (bite.i === 0){ Sx('bank-e2t', si); Bx(bi); } else if (bite.i === 1){ Bx(bi); Sx('bank-t2e', si); } else { Bx(bi); Sx('listen', si); }
    }
  });
  // everything has been taught: now put it together
  const order = [...Array(nS).keys()].filter(i => !usedS.has(i)).concat([...usedS].sort((a, b) => a - b));
  const sAt = k => order[k % order.length];
  const seq = [{ v: 'type-t2e', i: Math.floor(nV / 3) }, { s: 'bank-t2e', i: sAt(0) }, { v: 'type-e2t', i: Math.floor(2 * nV / 3) }, { s: 'listen', i: sAt(1) }];
  for (let i = 0; i < nB; i++) if (!usedB.has(i)) seq.push({ b: i });
  seq.push({ s: typedSentence ? 'type-e2t' : 'bank-e2t', i: sAt(2) });
  if (S.settings.speaking) seq.push({ s: 'speak', i: sAt(3) });
  const pair = d => d.b != null ? ['b', d.b] : d.s ? ['s', d.i % nS] : null;
  seq.forEach((d, n) => {
    const p = pair(d);
    if (p && !met.has(p[0] + p[1])){ const nx = seq[n + 1] && pair(seq[n + 1]); phrases(nx ? [p, nx] : [p]); }
    if (d.v) V(d.v, d.i); else if (d.b != null) Bx(d.b); else Sx(d.s, d.i);
  });
  if (SPOT.levels.includes(lesson.level)){ const sp = spotEx(lesson, met); if (sp) out.push(sp); }
  shuffle(formDrills(lesson)).slice(0, 2).forEach(d => out.push(formEx(lesson, d)));   // the forms in the lesson's tables
  return out;
}
function reviewEx(entry){
  const n = entry.card.n || 0;
  let types;
  if (entry.kind === 'v') types = n === 0 ? ['mc-t2e', 'listen-mc', 'mc-e2t'] : n < 3 ? ['mc-e2t', 'type-t2e', 'listen-mc'] : ['type-e2t', 'type-t2e'];
  else types = n === 0 ? ['bank-t2e', 'bank-e2t'] : n < 3 ? ['bank-e2t', 'listen', 'type-t2e'] : ['type-e2t', 'listen', 'type-t2e'];
  if (S.settings.speaking && n >= 2 && entry.kind === 's' && Math.random() < 0.15) types = ['speak'];
  const ex = makeEx(types[Math.floor(Math.random() * types.length)], entry.lesson, entry.kind, entry.i);
  ex.srs = entry.key;
  return ex;
}
/* A review or practice session asks up to PIC_EX.perReview picture questions: words with a safe picture, chosen at random,
   get their level's picture question (the same kinds lessons ask); everything else is asked as reviewEx() would.
   A word whose picture question can't be built (too few other pictures) gets its plain question. Order is kept. */
function reviewQueue(entries){
  const can = entries.map((e, n) => n).filter(n => { const e = entries[n]; return e.kind === 'v' && e.lesson && PIC_EX[e.lesson.level] && picQuiz(e.item, e.lesson.lang); });
  const pick = new Set(shuffle(can).slice(0, PIC_EX.perReview || 0));
  return entries.map((e, n) => {
    if (pick.has(n)){ const t = PIC_EX[e.lesson.level], ex = makeEx(t, e.lesson, 'v', e.i); if (ex.type === t){ ex.srs = e.key; return ex; } }
    return reviewEx(e);
  });
}

/* ===================== MISTAKES, FORM DRILLS, CHECKPOINTS, PLACEMENT ===================== */
/* a wrong answer (or a form that only counted at an early level) puts the item on the "Fix my mistakes" list until you get it right */
function noteMiss(lang, key, bad){
  if (!key) return;
  const m = S.langs[lang].miss, now = Date.now(), x = m[key];
  if (bad) m[key] = { ts: now, ok: x ? +x.ok || 0 : 0 };
  else if (x && x.ts > (+x.ok || 0)){ m[key] = { ts: x.ts, ok: now }; S.stats.fixed = (S.stats.fixed || 0) + 1; }
}
function mistakeEntries(lang){
  const out = [];
  for (const [k, x] of Object.entries(S.langs[lang].miss)) if (x && x.ts > (+x.ok || 0)){ const r = resolveKey(k); if (r) out.push({ ...r, card: cardsFor(lang)[k] || { n: 0 }, at: x.ts }); }
  return out.sort((a, b) => b.at - a.at);
}
/* the rows of a lesson's forms tables (person → form) that can be asked as "which form goes with …".
   Only two-column tables with no head are drilled. A note in brackets is not part of the answer ("nos sentimos (no change)").
   Words every form in a table ends with (the participle in "he leído, has leído …", "a punto de") are shown after the
   gap (post), so the question names its verb; the answer is the part that changes (slot). The whole form counts too. */
function formDrills(lesson){
  const out = [], plain = s => String(s).replace(/\*\*/g, '').trim(), clean = s => plain(s).replace(/\s*\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
  for (const t of (lesson.tip && lesson.tip.tables) || []){
    if (t.head || t.rows.length < 4 || t.rows.some(r => r.length !== 2)) continue;
    const rows = t.rows.filter(r => plain(r[0]) && plain(r[0]).length <= 16 && clean(r[1]) && clean(r[1]).length <= 24 && !/^[–—-]$/.test(clean(r[1])) && !/[\/,]/.test(clean(r[1])));
    const forms = [...new Set(rows.map(r => clean(r[1])))];
    if (rows.length < 4 || forms.length < 4) continue;
    const post = formTail(forms), cut = f => post ? f.slice(0, f.length - post.length).trim() : f;
    for (const r of rows){ const form = clean(r[1]); out.push({ cap: plain(t.cap), label: plain(r[0]), form, raw: plain(r[1]), slot: cut(form), post, pool: forms, slots: forms.map(cut) }); }
  }
  return out;
}
/* the words every form ends with, as long as each form keeps at least one word of its own ('' if none) */
function formTail(forms){
  const ws = forms.map(f => f.split(' ')); let n = 0;
  while (ws.every(w => w.length > n + 1) && ws.every(w => w[w.length - 1 - n] === ws[0][ws[0].length - 1 - n])) n++;
  return n ? ws[0].slice(-n).join(' ') : '';
}
function formEx(lesson, d){
  const typed = LEVELS.indexOf(lesson.level) >= 2, slot = d.slot || d.form, slots = d.slots || d.pool;
  return { id: ++EXID, type: 'form', lang: lesson.lang, lesson, kind: 'f', mode: typed ? 'type' : 'mc', cap: d.cap, label: d.label, correct: slot, full: d.form, post: d.post || '',
    options: typed ? null : shuffle([slot, ...shuffle(slots.filter(f => f !== slot)).slice(0, 3)]),
    accepted: [...new Set([slot, d.form, d.raw].filter(Boolean))], ansLang: lesson.lang,
    item: { t: d.form, alt: [], e: [d.cap + ' · ' + d.label], g: null } };
}
/* article practice: a noun from a finished lesson, asked without its article */
function genderNoun(item, lang){   // { art, noun, plural } when the word starts with an article that fits its gender, else null
  const G = GENDER_DRILL[lang]; if (!G || !item || !item.g) return null;
  const m = (lang === 'it' ? /^(l[’']|\S+)\s*(.+)$/i : /^(\S+)\s+(.+)$/).exec(String(item.t).trim()); if (!m) return null;
  const art = m[1].toLowerCase().replace(/'/g, '’'), noun = m[2].trim();
  if (!noun || !G.fits[art] || !G.fits[art].includes(item.g)) return null;   // el agua (feminine, with el) is left out
  return { art, noun, plural: item.g === 'pl' };
}
/* a lesson noun that can be asked in the lesson itself: it shows its article, it's singular, and no other lesson gives it another article */
function genderLessonOk(item, lang){ const g = genderNoun(item, lang); return !!g && !g.plural && !genderClashes(lang).has(g.noun.toLowerCase()); }
/* nouns that appear with two different articles somewhere in the course are never asked.
   The answer only changes when the course content does, so it is kept per language until Packs.version moves. */
const GENDER_CLASH_CACHE = new Map();
function genderClashes(lang){
  const key = lang + '|' + Packs.version, hit = GENDER_CLASH_CACHE.get(lang); if (hit && hit.key === key) return hit.out;
  const seen = new Map(), out = new Set();
  for (const l of coreOrder(lang)) for (const v of l.vocab){ const g = genderNoun(v, lang); if (!g) continue; const k = g.noun.toLowerCase(); if (seen.has(k) && seen.get(k) !== g.art) out.add(k); else if (!seen.has(k)) seen.set(k, g.art); }
  GENDER_CLASH_CACHE.set(lang, { key, out });
  return out;
}
/* the nouns a learner missed in article practice, newest first, kept on this device only (never in parlance.v2) */
const GENMISS = { key: 'parlance.genmiss', max: 20 };
function genMissAll(){
  try { const o = JSON.parse(localStorage.getItem(GENMISS.key)); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch (e){ return {}; }
}
/* signing out forgets the missed articles too: they are this device's, and the next person on it starts clean */
function genMissClear(){ try { localStorage.removeItem(GENMISS.key); } catch (e){} }
function genMissList(lang){ const a = genMissAll()[lang]; return Array.isArray(a) ? a.filter(x => typeof x === 'string') : []; }
/* a wrong answer puts the noun at the front of the list; a right one takes it off */
function genMissNote(lang, noun, wrong){
  try {
    const all = genMissAll(), had = genMissList(lang), next = had.filter(k => k !== noun); if (wrong) next.unshift(noun);
    if (!wrong && next.length === had.length) return;
    all[lang] = next.slice(0, GENMISS.max); localStorage.setItem(GENMISS.key, JSON.stringify(all));
  } catch (e){ /* storage unavailable: the session is the same as ever */ }
}
function genderEntries(lang){
  const clash = genderClashes(lang), seen = new Set(), out = [];
  for (const e of learnedEntries(lang, 'v')){
    const g = genderNoun(e.item, lang); if (!g || seen.has(e.item.t) || clash.has(g.noun.toLowerCase())) continue;
    seen.add(e.item.t); out.push(e);
  }
  const miss = genMissList(lang); if (!miss.length) return out;
  const rank = e => { const i = miss.indexOf(e.item.t); return i < 0 ? miss.length : i; };
  return out.map((e, i) => ({ e, i, r: rank(e) })).sort((a, b) => a.r - b.r || a.i - b.i).map(x => x.e);   // missed nouns first (newest miss first), then the usual order
}
/* one session: the missed nouns that are still eligible come first, the rest are shuffled */
function genderPick(lang){
  const es = genderEntries(lang), miss = new Set(genMissList(lang)), n = es.filter(e => miss.has(e.item.t)).length;
  return [...es.slice(0, n), ...shuffle(es.slice(n))].slice(0, GENDER_DRILL.perSession);
}
/* no key and no srs: an article question never moves a review card or lands on "Fix my mistakes" */
function genderEx(entry){
  const lang = entry.lesson.lang, G = GENDER_DRILL[lang], g = genderNoun(entry.item, lang);
  return { id: ++EXID, type: 'gender', lang, lesson: entry.lesson, item: entry.item, kind: 'v', noun: g.noun, plural: g.plural, correct: g.art, options: (g.plural ? G.pl : G.sg).slice() };
}
/* right; or, in Spanish and Italian, the right gender in the wrong number or form: a near miss that doesn't count */
function genderGrade(ex, value){
  const G = GENDER_DRILL[ex.lang], v = String(value == null ? '' : value).trim().toLowerCase().replace(/'/g, '’');
  if (v === ex.correct) return { ok: true, level: 'exact' };
  const gv = G.gender[v], ng = ex.item.g === 'm' || ex.item.g === 'f' ? ex.item.g : G.gender[ex.correct], same = !!gv && (gv === ng || gv === 'mf');
  if (ex.lang === 'es' && same) return { ok: false, level: 'article', note: 'Right gender, but ' + ex.noun + ' is ' + (ex.plural ? 'plural' : 'singular') + ': ' + ex.item.t + '.' };
  if (ex.lang === 'it' && same && (ex.plural ? G.pl : G.sg).includes(v) && G.why[ex.correct]) return { ok: false, level: 'article', note: 'Right gender. ' + G.why[ex.correct] };
  if (ex.lang === 'de' && ex.plural) return { ok: false, level: 'wrong', note: 'In the plural, every noun takes die.' };
  return { ok: false, level: 'wrong' };
}
/* ===================== CONVERSATION PRACTICE =====================
   Built from the built-in stories a learner has read (live-pack stories aren't used). No review key and no srs:
   like article practice, it never moves a review card or lands on "Fix my mistakes". */
function convoLines(st){ return st.items.filter(it => it.who); }
function convoWords(t){ return String(t).trim().split(/\s+/).length; }
function convoReadStories(lang){ const read = S.langs[lang].stories || {}; return STORIES.filter(s => s.lang === lang && read[s.id]); }
/* a line and the next one, said by someone else */
function convoReplies(st){
  const ls = convoLines(st), out = [];
  for (let i = 0; i + 1 < ls.length; i++) if (ls[i].who !== ls[i + 1].who && convoWords(ls[i + 1].t) >= CONVO.minWords) out.push({ st, a: ls[i], b: ls[i + 1] });
  return out;
}
/* "Choose the reply": the real reply and two lines from other stories (never the same text or the same first word) */
function replyEx(p, lang){
  const key = t => fold(norm(t, lang)), right = key(p.b.t), first = right.split(' ')[0];
  const pool = shuffle(STORIES.filter(s => s.lang === lang && s.id !== p.st.id).flatMap(convoLines)
    .filter(l => convoWords(l.t) >= CONVO.minWords && !CONVO.never.includes(l.t) && key(l.t) !== right && key(l.t).split(' ')[0] !== first));
  const ds = [];
  for (const l of pool){ if (ds.length === 2) break; if (!ds.some(d => key(d.t) === key(l.t))) ds.push(l); }
  if (ds.length < 2) return null;
  const opts = shuffle([p.b, ...ds]);
  return { id: ++EXID, type: 'reply', lang, lesson: null, story: p.st.id, prompt: p.a, item: { t: p.b.t, e: [p.b.e], alt: [], who: p.b.who },
    correct: p.b.t, options: opts.map(o => o.t), en: Object.fromEntries(opts.map(o => [o.t, o.e])) };
}
/* "Put the conversation in order": n lines in a row, with at least two speakers; the first stays put, the rest are shuffled (never already in order) */
function orderEx(st, start, n, lang){
  const ls = convoLines(st).slice(start, start + n);
  if (ls.length < n || new Set(ls.map(l => l.who)).size < 2) return null;
  const want = ls.slice(1).map((_, i) => i + 1);
  let tiles = shuffle(want.slice());
  if (tiles.join() === want.join()) tiles = tiles.slice(1).concat(tiles[0]);
  return { id: ++EXID, type: 'order', lang, lesson: null, story: st.id, lines: ls, tiles, correct: want.join(',') };
}
/* a session: two replies, then an order, and so on */
function convoSession(lang){
  const sts = convoReadStories(lang); if (!sts.length) return [];
  const replies = shuffle(sts.flatMap(convoReplies)).slice(0, CONVO.replies * 3).map(p => replyEx(p, lang)).filter(Boolean).slice(0, CONVO.replies);
  const orders = [];
  for (const st of shuffle(sts.slice())){
    if (orders.length >= CONVO.orders) break;
    const n = LEVELS.indexOf(st.level) <= 1 ? 4 : 5, max = convoLines(st).length - n; if (max < 0) continue;
    const ls = convoLines(st), alt = Array.from({ length: max + 1 }, (_, i) => i).filter(i => ls.slice(i, i + n).every((l, k, a) => !k || l.who !== a[k - 1].who));   // windows where the speakers take turns
    const at = alt.length ? alt[Math.floor(Math.random() * alt.length)] : Math.floor(Math.random() * (max + 1));
    const ex = orderEx(st, at, n, lang); if (ex) orders.push(ex);
  }
  const out = []; let r = 0, o = 0;
  while (r < replies.length || o < orders.length){ for (let k = 0; k < 2 && r < replies.length; k++) out.push(replies[r++]); if (o < orders.length) out.push(orders[o++]); }
  return out;
}
/* Listening practice: learned phrases heard, not read. Alternates "hear it, pick the meaning" with "write what you hear"
   (word tiles below LISTEN_PRACTICE.typeFrom, the keyboard from there up). Phrases you missed before come first. */
function listenPracticePool(lang){ return learnedEntries(lang, 's').filter(e => e.lesson && e.item && e.item.t && e.item.e && e.item.e.length); }
function listenPracticeSession(lang){
  const miss = S.langs[lang].miss || {}, hot = e => { const x = miss[e.key]; return x && x.ts > (+x.ok || 0) ? 1 : 0; };
  const pick = shuffle(listenPracticePool(lang)).sort((a, b) => hot(b) - hot(a)).slice(0, LISTEN_PRACTICE.questions);
  const typeAt = LEVELS.indexOf(LISTEN_PRACTICE.typeFrom);
  return shuffle(pick).map((e, n) => {
    const ex = makeEx(n % 2 ? 'listen' : 'listen-mc', e.lesson, 's', e.i);
    if (ex.type === 'listen' && LEVELS.indexOf(e.lesson.level) >= typeAt) ex.mode = 'type';
    return ex;
  });
}
/* a short test over one unit: a mix of its words, phrases, blanks and forms, favouring what you got wrong */
function buildCheckpoint(unit){
  const typed = LEVELS.indexOf(unit.level) >= 2, lang = unit.lessons[0].lang, miss = S.langs[lang].miss;
  const hot = (l, kind, i) => { const x = miss[itemKey(l, kind, i)]; return x && x.ts > (+x.ok || 0) ? 1 : 0; };
  const pool = { v: [], s: [], b: [], f: [] };
  for (const l of unit.lessons){
    l.vocab.forEach((_, i) => pool.v.push({ l, i, h: hot(l, 'v', i) }));
    l.sentences.forEach((_, i) => pool.s.push({ l, i, h: hot(l, 's', i) }));
    l.blanks.forEach((_, i) => pool.b.push({ l, i, h: 0 }));
    formDrills(l).forEach(d => pool.f.push({ l, d, h: 0 }));
  }
  const take = (arr, n) => shuffle(arr).sort((a, b) => b.h - a.h).slice(0, n);
  const want = { v: 4, s: 3, b: 3, f: 2 };
  if (!pool.f.length){ want.s += 1; want.v += 1; }
  const chosen = {}; let total = 0;
  for (const k of Object.keys(want)){ chosen[k] = take(pool[k], want[k]); total += chosen[k].length; }
  for (const k of ['v', 's', 'b']) if (total < CHECKPOINT.questions){ const more = take(pool[k].filter(x => !chosen[k].includes(x)), CHECKPOINT.questions - total); chosen[k] = chosen[k].concat(more); total += more.length; }
  const out = [];
  chosen.v.forEach((x, n) => out.push(makeEx(typed && n % 2 ? 'type-e2t' : n % 2 ? 'mc-e2t' : 'mc-t2e', x.l, 'v', x.i)));
  chosen.s.forEach((x, n) => out.push(makeEx(typed ? 'type-e2t' : n % 2 ? 'listen' : 'bank-e2t', x.l, 's', x.i)));
  chosen.b.forEach(x => out.push(blankEx(x.l, x.i)));
  chosen.f.forEach(x => out.push(formEx(x.l, x.d)));
  return shuffle(out).slice(0, CHECKPOINT.questions);
}
function unitDone(lang, u){ return u.lessons.length > 0 && u.lessons.every(l => isDone(lang, l.id)); }
/* one level's worth of placement questions: a few words, a blank and a phrase from lessons at that level */
function placementSet(lang, lv){
  const ls = coreOrder(lang).filter(l => l.level === lv); if (!ls.length) return [];
  const pick = () => ls[Math.floor(Math.random() * ls.length)], idx = n => Math.floor(Math.random() * n);
  const out = [];
  const vs = shuffle(ls.flatMap(l => l.vocab.map((_, i) => ({ l, i })))).slice(0, 3);
  vs.forEach((x, n) => out.push(makeEx(n === 2 ? 'mc-e2t' : 'mc-t2e', x.l, 'v', x.i)));
  const lb = pick(); if (lb.blanks.length) out.push(blankEx(lb, idx(lb.blanks.length)));
  const ls2 = shuffle(ls.filter(l => l.sentences.length))[0]; if (ls2) out.push(makeEx('bank-e2t', ls2, 's', idx(ls2.sentences.length)));
  out.forEach(ex => { ex.plv = lv; });
  return out;
}

/* ===================== WRONG FORMS ===================== */
/* Is `a` another form of the same word as `b` (another person, tense, number or gender)? Returns a plain-English why, or null.
   The lesson's own forms tables decide first; then shared dictionary forms; then words that share a stem and differ only at the end. */
const FORMWORDS = { lang: '', ver: -1, vocab: new Map() };
function formVocab(lang){
  if (FORMWORDS.lang !== lang || FORMWORDS.ver !== Packs.version){
    FORMWORDS.lang = lang; FORMWORDS.ver = Packs.version; FORMWORDS.vocab = new Map();
    for (const l of allLessons(lang)) for (const v of l.vocab) for (const t of [v.t, ...v.alt]) for (const w of t.split(/\s+/)){
      const k = fold(norm(coreWord(w), lang)); if (!k || LANGS[lang].articles.includes(k)) continue;
      if (!FORMWORDS.vocab.has(k)) FORMWORDS.vocab.set(k, new Set()); FORMWORDS.vocab.get(k).add(v);
    }
  }
  return FORMWORDS.vocab;
}
/* the cells of a lesson's forms tables, by word: { word → [{ label, cap }] } */
function tableForms(lesson, lang){
  const out = new Map(); if (!lesson || !lesson.tip) return out;
  for (const t of lesson.tip.tables || []) t.rows.forEach(r => r.forEach((cell, c) => {
    if (!t.head && c === 0) return;
    const label = t.head ? t.head[c] : r[0];
    for (const part of String(cell).replace(/\*\*/g, '').split(/[\/,]/)) for (const w of part.split(/\s+/)){
      const k = fold(norm(coreWord(w), lang)); if (!k) continue;
      if (!out.has(k)) out.set(k, []); out.get(k).push({ label: String(label).replace(/\*\*/g, ''), cap: String(t.cap).replace(/\*\*/g, ''), table: t });
    }
  }));
  return out;
}
function sameWordForm(a, b, lang, lesson){
  const ka = fold(norm(a, lang)), kb = fold(norm(b, lang));
  if (!ka || !kb || ka === kb || ka.includes(' ') || kb.includes(' ')) return null;
  const tf = tableForms(lesson, lang), ta = tf.get(ka), tb = tf.get(kb);
  if (ta && tb){
    const pair = ta.map(x => [x, tb.find(y => y.table === x.table && y.label !== x.label)]).find(p => p[1]);
    if (pair) return { yourLabel: pair[0].label, label: pair[1].label, cap: pair[0].cap };
  }
  // two different dictionary words (tía and tío) are not forms of one word
  const vocab = formVocab(lang), va = vocab.get(ka), vb = vocab.get(kb);
  if (va && vb && ![...va].some(x => vb.has(x))) return null;
  const cand = k => new Set([k, ...baseForms(k, lang).filter(x => x.length >= 3)]);
  const ca = cand(ka), cb = cand(kb);
  for (const x of ca) if (cb.has(x)) return { lemma: x };
  // same stem, different ending
  let p = 0; while (p < ka.length && p < kb.length && ka[p] === kb[p]) p++;
  if (p >= 4 && ka.length >= 5 && kb.length >= 5 && ka.length - p <= 3 && kb.length - p <= 3) return { lemma: '' };
  return null;
}
/* explain a swap of forms: [{ yours, expected, note }] */
function formNote(y, e, w, lang, drill){
  if (w.label && w.yourLabel) return '“' + y + '” is the “' + w.yourLabel + '” form. ' + (drill ? 'Here you need the “' : 'This sentence needs the “') + w.label + '” form: “' + e + '”.';
  if (w.lemma && fold(norm(w.lemma, lang)) !== fold(norm(y, lang))) return '“' + y + '” and “' + e + '” are forms of ' + (w.lemma.endsWith('r') || lang === 'de' ? '“' + w.lemma + '”' : 'the same word') + '. Here you need “' + e + '”.';
  return 'It’s the right word in the wrong form. Here you need “' + e + '”.';
}
/* an answer in the language being learned that is right except for the form of one or more words.
   Early levels let it count (FORM_PASS) and say what to fix; later levels don't. */
function formMiss(ex, value){
  if (!ex.accepted || !ex.ansLang || ex.ansLang === 'en' || typeof value !== 'string') return null;
  const lang = ex.lang; let best = null;
  for (const a of ex.accepted){
    const d = answerDiff(value, a, lang);
    const words = d.changes.filter(c => c.kind === 'word' || c.kind === 'spelling');
    if (!words.length || words.length > 3) continue;
    const diffs = []; let all = true;
    for (const c of words){
      const ys = c.yours.split(/\s+/).filter(Boolean), es = c.answer.split(/\s+/).filter(Boolean);
      if (!ys.length || ys.length !== es.length){ all = false; break; }
      for (let i = 0; i < ys.length; i++){
        const w = sameWordForm(ys[i], es[i], lang, ex.lesson);
        if (w) diffs.push({ yours: ys[i], expected: es[i], note: formNote(ys[i], es[i], w, lang) });
        else if (c.kind !== 'spelling'){ all = false; break; }   // a slip of one letter in another word is forgiven
      }
      if (!all) break;
    }
    if (all && diffs.length && (!best || diffs.length < best.diffs.length)) best = { diffs, match: a };
  }
  if (!best) return null;
  const pass = !!FORM_PASS[ex.lesson && ex.lesson.level];
  return { ok: pass, level: 'form', match: best.match, diffs: best.diffs,
    note: pass ? 'The word is right but the form is off. It counts at this level, so use the notes below to fix it.' : 'You have the right word, but the form is wrong. From this level on, the exact form counts.' };
}
/* a blank answered with another form of the right word: say why it is wrong */
function blankFormNote(ex, value){
  const w = sameWordForm(value, ex.correct, ex.lang, ex.lesson);
  return w ? [{ yours: value, expected: ex.correct, note: formNote(value, ex.correct, w, ex.lang, ex.type === 'form') }] : null;
}

/* ===================== EVALUATION ===================== */
function evaluate(ex, value){
  if (ex.type === 'form' && ex.mode === 'mc'){
    if (value === ex.correct) return { ok: true, level: 'exact' };
    const d = blankFormNote(ex, value);
    return d ? { ok: false, level: 'wrong', diffs: d, note: 'That’s another form of the same word.' } : { ok: false, level: 'wrong' };
  }
  switch (ex.type){
    case 'mc-t2e': case 'listen-mc': {
      const ok = value === ex.correct || englishVariants(ex.item).some(v => norm(v, 'en') === norm(value, 'en'));
      return { ok, level: ok ? 'exact' : 'wrong' };
    }
    case 'mc-e2t': case 'pic-pick': case 'pic-name': {
      const ok = value === ex.correct || [ex.item.t, ...ex.item.alt].some(v => norm(v, ex.lang) === norm(value, ex.lang));
      return { ok, level: ok ? 'exact' : 'wrong' };
    }
    case 'blank': {
      if (value === ex.correct) return { ok: true, level: 'exact' };
      const diffs = blankFormNote(ex, value);
      return diffs ? { ok: false, level: 'wrong', diffs, note: 'That’s the right word in the wrong form.' } : { ok: false, level: 'wrong' };
    }
    case 'speak': {
      const { score: sc, match } = closestAnswer(value, ex.accepted, ex.lang);
      const close = sc >= 0.75 && sc < 0.999;
      return { ok: sc >= 0.75, level: sc >= 0.999 ? 'exact' : sc >= 0.75 ? 'typo' : 'wrong', note: close ? heardNote(value, match, ex.lang) : '', heard: value, match };
    }
    case 'match': return { ok: true, level: 'exact' };
    case 'gender': return genderGrade(ex, value);
    case 'spot': return value === ex.correct ? { ok: true, level: 'exact', note: ex.note } : { ok: false, level: 'wrong', note: 'That one is right. The mistake is in “' + ex.correct + '”. ' + ex.note };
    case 'reply': { const ok = value === ex.correct; return { ok, level: ok ? 'exact' : 'wrong' }; }
    case 'order': { const ok = value === ex.correct; return ok ? { ok, level: 'exact' } : { ok, level: 'wrong', note: 'Here’s how the conversation goes.' }; }
    default: {
      const tiles = ex.type.startsWith('bank') || (ex.type === 'listen' && ex.mode === 'tiles');
      let r = check(value, ex.accepted, ex.ansLang, { typo: !tiles });
      if (!r.ok && (ex.type === 'type-e2t' || ex.type === 'pic-type') && ex.item.g){ const a = articleCheck(ex, value); if (a) r = a; }
      if (!r.ok && r.level === 'wrong'){ const f = formMiss(ex, value); if (f) r = f; }
      if (r.ok && r.level === 'exact' && !mainForms(ex).includes(r.match)) r = { ...r, alt: true, note: 'That’s another right way to say it.' };
      return r;
    }
  }
}
/* the lesson's main answer in the language being typed, in the forms that count as the same answer */
function mainForms(ex){ if (ex.type === 'form') return ex.accepted || [ex.correct]; return ex.ansLang === 'en' ? englishVariants({ e: ex.item.e.slice(0, 1), g: ex.item.g }) : [ex.item.t]; }
function heardNote(heard, answer, lang){
  const d = answerDiff(heard, answer, lang);
  return (d.caught >= d.total ? 'Every word came through' : 'We caught ' + d.caught + ' of ' + d.total + ' words') + ', so it counts. Play it once more and compare.';
}
function articleCheck(ex, value){
  const arts = LANGS[ex.lang].articles;
  const u = norm(value, ex.lang).split(' '), t = norm(ex.item.t, ex.lang).split(' ');
  if (!arts.includes(t[0]) || t.length < 2) return null;
  const has = arts.includes(u[0]); const un = (has ? u.slice(1) : u).join(' '), tn = t.slice(1).join(' ');
  if (fold(un) === fold(tn) || fold(un) === fold2(tn)) return { ok: false, level: 'article', note: has ? 'Check the article: it’s ' + ex.item.t + '.' : 'Include the article: ' + ex.item.t + '.' };
  return null;
}
async function aiGrade(ex, answer){
  if (!S.settings.aiGrade || !aiOn()) return null;
  const lname = LANGS[ex.lang].name;
  const toTarget = ex.ansLang !== 'en';
  const from = toTarget ? 'English' : lname, to = toTarget ? lname : 'English';
  const prompt = toTarget ? ex.item.e[0] : ex.item.t;
  const rules = to === 'German' ? ' Wrong articles, cases, verb endings or word order make it incorrect.' : to === 'Spanish' ? ' Wrong gender agreement, mood or verb endings make it incorrect. Latin American Spanish is the standard; vosotros forms are not expected.' : to === 'Italian' ? ' Wrong articles, gender or number agreement, auxiliary verbs (avere or essere), mood or verb endings make it incorrect.' : ' Accept natural English paraphrases with the same meaning.';
  const text = 'You grade one answer from a language learner. Be fair, and strict about grammar.\n' +
    'Task: translate this ' + from + ' text into ' + to + ': "' + prompt + '"\n' +
    'Reference answers: ' + ex.accepted.slice(0, 6).map(a => '"' + a + '"').join(', ') + '\n' +
    'Learner answer: "' + String(answer).slice(0, 300) + '"\n' +
    'Is the learner answer a correct, natural translation with the same meaning? Ignore capitalization and punctuation.' + rules + '\n' +
    'Reply with only JSON: {"correct": true or false, "note": "one short sentence for the learner", "why": "if correct, one short sentence on why it still counts", ' +
    '"differences": [{"yours": "words from the learner answer", "expected": "the matching words from the closest reference answer", "note": "a few words on what changes, such as a synonym, a more formal word or a slight shift in meaning"}]}\n' +
    'In differences, list up to 3 real differences in wording, meaning, tone or grammar between the learner answer and the closest reference answer. Leave out capitalization, punctuation and contractions. Use an empty list if there are none. Write the notes in plain English.';
  try {
    const r = await AI.sample.json(text, { modelTier: 'quick' });
    if (r && typeof r.correct === 'boolean'){
      const str = (x, n) => String(x ?? '').trim().slice(0, n);
      const diffs = (Array.isArray(r.differences) ? r.differences : []).filter(d => d && typeof d === 'object')
        .map(d => ({ yours: str(d.yours, 80), expected: str(d.expected, 80), note: str(d.note, 160) })).filter(d => d.yours || d.expected).slice(0, 3);
      return { correct: r.correct, note: str(r.note, 240), why: str(r.why, 240), diffs };
    }
  } catch (e) { aiErrorText(e); }
  return null;
}

