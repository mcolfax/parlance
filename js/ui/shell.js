"use strict";
/* ===================== UI SHELL ===================== */
const UI = { tab: 'learn', justDone: null, wordFilter: 'v', wordQuery: '', talkLevel: null, genLevel: null, genTopic: '', genBusy: false, genStatus: '', genCtl: null, open: new Set(), openLang: null, animate: true, still: false, helloAt: 0, scroll: {} };
function applyLang(){ document.documentElement.setAttribute('data-lang', S.settings.lang); }
function setLang(lang){ if (S.settings.lang === lang) return; if (!langReady(lang)){ toast('Getting ' + LANGS[lang].name + ' ready…'); langLoad(lang).then(() => setLang(lang), () => langFailed(lang)); return; } S.settings.lang = lang; UI.talkLevel = null; UI.genLevel = null; UI.openLang = null; UI.scroll = {}; touchSettings(); applyLang(); if (recOn()) recIndex(lang); UI.animate = true; render(); window.scrollTo(0, 0); }
function langFailed(lang){
  sheet('Couldn’t load ' + LANGS[lang].name, h('p', null, 'Check your connection, then try again.'), [{ label: 'Try again', primary: true, run: () => location.reload() }, { label: 'Not now' }]);
}
function toast(msg){
  const t = $('#toast'); clearTimeout(toast.t); clearTimeout(toast.h);
  t.textContent = msg; t.hidden = false; t.classList.remove('in', 'out'); void t.offsetWidth; t.classList.add('in');
  toast.t = setTimeout(() => {
    if (reduced()){ t.hidden = true; return; }
    t.classList.remove('in'); t.classList.add('out');
    toast.h = setTimeout(() => { t.hidden = true; t.classList.remove('out'); }, 180);
  }, 2800);
}
function sheet(title, body, actions){
  const back = h('div', { class: 'sheet-back', role: 'dialog', 'aria-modal': 'true', 'aria-label': title });
  const act = document.activeElement, from = act && act.closest ? act.closest('.sheet-back') : null;
  const opener = from && from._opener ? from._opener : act;   // a sheet opened from a sheet gives focus back to the first opener
  back._opener = opener;
  const close = () => {
    back.classList.add('out'); setTimeout(() => back.remove(), 160); document.removeEventListener('keydown', onKey);
    const ov = [...document.querySelectorAll('.overlay:not(.out)')].pop();
    const covered = !!document.querySelector('.sheet-back:not(.out)') || (ov && !ov.contains(opener));   // another sheet or a lesson is on top now
    if (!covered && opener && opener.isConnected && opener.focus) try { opener.focus({ preventScroll: true }); } catch (e) {}
  };
  const onKey = e => {
    if (e.key === 'Escape'){ close(); return; }
    if (e.key !== 'Tab') return;
    const f = [...box.querySelectorAll('button,a[href],input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter(x => !x.disabled && !x.hidden);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
  };
  document.addEventListener('keydown', onKey);
  const acts = h('div', { class: 'sheet-actions' }, (actions || []).map(a => h('button', { class: 'btn ' + (a.primary ? 'btn-primary' : 'btn-quiet'), type: 'button', onclick: async () => { const keep = a.run && await a.run(close); if (!keep) close(); } }, a.label)));
  const box = h('div', { class: 'sheet', tabindex: '-1' }, h('div', { class: 'grip', 'aria-hidden': 'true' }), h('h3', null, title), body, acts);
  back.append(box);
  const grip = box.firstChild; let y0 = null, dy = 0;
  grip.addEventListener('pointerdown', e => { y0 = e.clientY; dy = 0; box.classList.remove('back'); box.classList.add('drag'); try { grip.setPointerCapture(e.pointerId); } catch (err) {} });
  grip.addEventListener('pointermove', e => { if (y0 == null) return; dy = Math.max(0, e.clientY - y0); box.style.transform = 'translateY(' + dy + 'px)'; });
  const drop = () => { if (y0 == null) return; y0 = null; box.classList.remove('drag'); if (dy > 90){ box.style.animation = 'none'; box.style.transition = 'opacity var(--dur-exit) var(--ease-in)'; box.style.opacity = '0'; close(); return; } box.classList.add('back'); box.style.transform = ''; };
  grip.addEventListener('pointerup', drop); grip.addEventListener('pointercancel', drop);
  back.addEventListener('click', e => { if (e.target === back) close(); });
  document.body.append(back);
  const f = box.querySelector('textarea,input,button:not(.danger)'); if (f) setTimeout(() => { try { f.focus({ preventScroll: true }); } catch (e) { f.focus(); } box.scrollTop = 0; }, 40);
  return close;
}
function renderTabs(){
  const lang = S.settings.lang; const due = dueCount(lang);
  const tabs = [['learn', 'Learn'], ['stories', 'Stories'], ['review', 'Review'], ['talk', 'Talk'], ['friends', 'Friends'], ['me', 'Me']];
  const cl = LEVELS.indexOf(currentLevel(lang));
  const freshStories = allStories().some(s => s.lang === lang && LEVELS.indexOf(s.level) <= cl && !S.langs[lang].stories[s.id]);
  $('#tabs').replaceChildren(h('div', { class: 'tabs-in' }, tabs.map(([id, label]) =>
    h('button', { class: 'tab', type: 'button', 'aria-current': UI.tab === id ? 'page' : null, onclick: () => { if (UI.tab === id){ UI.scroll[id] = 0; window.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' }); return; } UI.scroll[UI.tab] = window.scrollY || 0; UI.tab = id; UI.animate = true; haptic('tap'); render(); window.scrollTo(0, UI.scroll[id] || 0); } },
      h('span', { class: 'tab-ic', html: IC[id], 'aria-hidden': 'true' }), h('span', null, label),
      id === 'review' && due ? h('span', { class: 'badge' }, due > 99 ? '99+' : due) : null,
      id === 'stories' && freshStories ? h('span', { class: 'badge dot', 'aria-label': 'New stories' }) : null,
      id === 'friends' && socialAlerts() ? h('span', { class: 'badge dot', 'aria-label': 'New from friends' }) : null))));
}
function render(){
  if (!langReady(S.settings.lang)){ langLoad(S.settings.lang).then(() => render(), () => langFailed(S.settings.lang)); return; }   // the screen stays as it is meanwhile
  ensureMascot();
  applyLang();
  closeGloss();
  clearTimeout(Quiet.t); Quiet.t = 0;   // this redraw already has whatever a waiting quiet one would have shown
  const animated = UI.animate;
  if (animated) Quiet.at = Date.now() + QUIET_AFTER;
  const views = { learn: viewLearn, stories: viewStories, review: viewReview, talk: viewTalk, friends: viewFriends, me: viewMe };
  const v = (views[UI.tab] || viewLearn)();
  if (animated && !reduced()){ v.classList.add('enter'); [...v.children].forEach((c, i) => c.style.setProperty('--i', Math.min(i, 5))); }
  if (!animated && UI.still) v.classList.add('still');
  UI.animate = false;
  $('#app').replaceChildren(v);
  renderTabs();
  songSync();
}
/* A redraw nobody asked for: something arrived in the background (the account sync, the profile, live content, the
   other languages). It must never look like the screen loading again, so redraws that come together become one, it
   waits for an entrance that is still playing (the cards rising, the ring filling, the bird's hello), and the screen
   it draws is still (.view.still in base.css), with the same bird on Learn if nothing about it changed. */
const QUIET_AFTER = 1600;   // ms after an animated redraw; the longest entrance on a tab (a just-finished lesson's flash) is 1.6s
const Quiet = { t: 0, at: 0 };
function renderQuiet(){
  if (Quiet.t) return;
  Quiet.t = setTimeout(() => {
    Quiet.t = 0;
    if (busy()) return;
    UI.still = true;
    try { render(); } finally { UI.still = false; }
  }, Math.max(0, Quiet.at - Date.now()));
}


/* ===================== RENDERING TARGET TEXT ===================== */
function flash(el){ el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 350); }
function coreWord(part){ return part.replace(/^[¿¡"“„«(]+|[.,!?;:"“”»)…]+$/g, ''); }
function sayText(text, lang, opts = {}){
  const wrap = h('span', { class: 'say', lang: LANGS[lang] ? LANGS[lang].tts : 'en' });
  let k = 0;
  for (const part of String(text).split(/(\s+)/)){
    if (!part) continue;
    if (/^\s+$/.test(part)){ wrap.append(part); continue; }
    if (!/[\p{L}\p{N}]/u.test(part)){ wrap.append(part); continue; }   // a dash on its own is punctuation, not a word to tap
    const core = coreWord(part);
    const span = h('span', { class: 'w' }, part);
    if (lang === 'de' && NOUNS.has(core)) span.classList.add('g-' + NOUNS.get(core));
    if (opts.miss && core && fold(norm(core, lang)).split(' ').some(w => w && !opts.miss.has(w))) span.classList.add('miss');
    if (opts.marks && opts.marks[k]) span.classList.add('dif');
    k++;
    span.addEventListener('click', e => { e.stopPropagation(); if (opts.gloss) showGloss(span, core || part, lang, { line: String(text), en: opts.en }); else { speak(core || part, lang, false, opts.voice); flash(span); } });
    wrap.append(span);
  }
  if (opts.gloss) wrap.classList.add('gl');
  return wrap;
}
/* tap-to-translate popover. Every word in the built-in content has a meaning (lessons, common words, the story glossary
   and the cast's names). For anything else (Talk, live packs) the tutor looks the word up in its sentence when Claude
   is there, and the popover shows the whole line's translation when it isn't. */
const Gloss = { el: null, anchor: null, asked: new Map() };
function closeGloss(){
  if (Gloss.el){ const el = Gloss.el; Gloss.el = null; el.classList.add('out'); setTimeout(() => el.remove(), 140); }
  if (Gloss.anchor){ Gloss.anchor.classList.remove('on'); Gloss.anchor = null; }
}
function showGloss(span, word, lang, ctx = {}){
  const again = Gloss.anchor === span; closeGloss(); speak(word, lang); flash(span); haptic('tap'); if (!again) sfx('tap');
  if (again) return;
  const key = lang + '|' + fold(norm(word, lang));
  const g = glossLookup(word, lang) || Gloss.asked.get(key);
  const ask = !g && aiOn() && ctx.line;
  const meaning = h('div', { class: 'gl-e' + (g ? '' : ' muted') }, g ? g.val : ask ? 'Looking it up…' : 'Not in the word list yet');
  const base = h('div', { class: 'gl-base' }, g && g.base ? 'from ' + g.base : ''); base.hidden = !(g && g.base);
  const line = !g && ctx.en ? h('div', { class: 'gl-line' }, h('span', { class: 'gl-lbl' }, 'The whole line'), ctx.en) : null;
  const box = h('div', { class: 'gloss', role: 'tooltip' }, h('div', { class: 'gl-t', lang: LANGS[lang].tts }, word), meaning, base, line);
  document.body.append(box);
  span.classList.add('on'); Gloss.el = box; Gloss.anchor = span;
  placeGloss(box, span);
  if (ask) glossAsk(word, lang, ctx.line, key).then(r => {
    if (Gloss.el !== box) return;
    if (r){ meaning.textContent = r.val; meaning.classList.remove('muted'); if (r.base){ base.textContent = 'from ' + r.base; base.hidden = false; } if (line) line.remove(); }
    else meaning.textContent = 'Not in the word list yet';
    placeGloss(box, span);
  });
}
function placeGloss(box, span){
  box.classList.remove('below');
  const r = span.getBoundingClientRect(); const bw = box.offsetWidth || 180, bh = box.offsetHeight || 64;
  const left = Math.max(10, Math.min((window.innerWidth || 400) - bw - 10, r.left + r.width / 2 - bw / 2));
  let top = r.top - bh - 12; if (top < 8){ top = r.bottom + 12; box.classList.add('below'); }
  box.style.left = left + 'px'; box.style.top = top + 'px'; box.style.setProperty('--ax', Math.round(r.left + r.width / 2 - left) + 'px');
}
/* ask the tutor what a word means in its sentence; answers are kept for the session */
async function glossAsk(word, lang, line, key){
  if (Gloss.asked.has(key)) return Gloss.asked.get(key);
  const L = LANGS[lang].name;
  const text = 'A learner of ' + L + ' tapped one word in a sentence and wants to know what it means there.\n' +
    'Sentence: "' + String(line).slice(0, 300) + '"\nWord: "' + String(word).slice(0, 40) + '"\n' +
    'Reply with only JSON: {"meaning": "what the word means in this sentence, in a few plain English words", "base": "its dictionary form in ' + L + ' if that is different, or empty"}';
  try {
    const r = await AI.sample.json(text, { modelTier: 'quick' });
    const val = r && String(r.meaning ?? '').trim().slice(0, 90);
    if (val){
      const b = String(r.base ?? '').trim().slice(0, 40);
      const v = { val, base: b && fold(norm(b, lang)) !== fold(norm(word, lang)) ? b : '' };
      Gloss.asked.set(key, v); return v;
    }
  } catch (e) { aiErrorText(e); }
  return null;
}
document.addEventListener('pointerdown', e => { if (Gloss.el && !Gloss.el.contains(e.target) && !(Gloss.anchor && Gloss.anchor.contains(e.target))) closeGloss(); }, true);
document.addEventListener('scroll', () => { if (Gloss.el) closeGloss(); }, true);
function itemText(item, lang, opts = {}){
  const parts = item.t.split(' ');
  const art = parts[0].toLowerCase();
  if (lang === 'de' && item.g && LANGS.de.articles.includes(art) && parts.length > 1){
    const span = h('span', { class: 'noun g-' + item.g, lang: 'de-DE' }, h('span', { class: 'art' }, parts[0]), ' ' + parts.slice(1).join(' '));
    if (!opts.noTap) span.addEventListener('click', e => { e.stopPropagation(); speak(item.t, lang); });
    return span;
  }
  if (opts.noTap) return h('span', { lang: LANGS[lang].tts }, item.t);
  return sayText(item.t, lang, opts);
}
function plainTarget(text, lang){
  const core = coreWord(text);
  if (lang === 'de' && NOUNS.has(core)) return h('span', { class: 'g-' + NOUNS.get(core) }, text);
  return h('span', null, text);
}
function speakBtn(text, lang, label, vo){ const b = h('button', { class: 'icon-btn', type: 'button', 'aria-label': label || 'Play audio', html: IC.speaker }); b.addEventListener('click', e => { e.stopPropagation(); b.classList.remove('pulse'); void b.offsetWidth; b.classList.add('pulse'); speak(text, lang, false, vo); }); return b; }
function slowBtn(text, lang, vo){ const b = h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Play slowly', html: IC.slow }); b.addEventListener('click', e => { e.stopPropagation(); speak(text, lang, true, vo); }); return b; }


/* ===================== OVERLAY ===================== */
const Run = { active: false };
const OV = {};
function openOverlay(kind){
  closeOverlay(true);
  const ov = h('div', { class: 'overlay' + (kind ? ' ' + kind : ''), role: 'dialog', 'aria-modal': 'true' });
  OV.root = ov;
  OV.head = h('div', { class: 'ov-head' });
  OV.body = h('div', { class: 'ov-body' }); OV.bodyIn = h('div', { class: 'ov-body-in' }); OV.body.append(OV.bodyIn);
  OV.foot = h('div', { class: 'ov-foot' }); OV.footIn = h('div', { class: 'ov-foot-in' }); OV.foot.append(OV.footIn);
  ov.append(OV.head, OV.body, OV.foot);
  document.body.append(ov);
  document.body.classList.add('locked');
  fitOverlay();
  songSync(0);
}
function closeOverlay(instant){
  const root = OV.root; OV.root = null;
  document.body.classList.remove('locked');
  speakStop();
  songSync(300);
  if (!root) return;
  if (instant || reduced()) root.remove();
  else { root.classList.add('out'); setTimeout(() => root.remove(), 220); }
}
function fitOverlay(){
  if (!OV.root || !window.visualViewport) return;
  const vv = window.visualViewport;
  OV.root.style.height = vv.height + 'px';
  OV.root.style.top = vv.offsetTop + 'px';
}
if (window.visualViewport){ window.visualViewport.addEventListener('resize', fitOverlay); window.visualViewport.addEventListener('scroll', fitOverlay); }
/* a new overlay drawn underneath `top`, which stays on top until its own exit (the film's iris) takes it away */
function openOverlayBeneath(kind, top){
  openOverlay(kind + ' still');
  if (top && top.isConnected && top !== OV.root) document.body.insertBefore(OV.root, top);
}
/* still: no slide-in (the screen is being revealed by something else, such as the film's iris) */
function swapBody(nodes, still){
  OV.bodyIn.replaceChildren(...[].concat(nodes).filter(Boolean));
  if (!still && !reduced()){ OV.bodyIn.classList.remove('slide'); void OV.bodyIn.offsetWidth; OV.bodyIn.classList.add('slide'); }
  OV.body.scrollTop = 0;
}

