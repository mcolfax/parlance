"use strict";
/* ===================== ME TAB ===================== */
function toggleRow(label, key, sub, onChange){
  const id = 'set-' + key;
  return h('div', { class: 'setrow' }, h('label', { for: id }, h('div', { class: 'set-l' }, label), sub ? h('div', { class: 'small muted' }, sub) : null),
    h('span', { class: 'toggle' }, h('input', { type: 'checkbox', id, checked: !!S.settings[key], onchange: e => { S.settings[key] = e.target.checked; touchSettings(); if (onChange) onChange(e.target.checked); } }), h('span')));
}
/* while the music slider moves, play a little of the song at the new level */
function previewSong(){
  if (Film.open || !MEDIA.song) return;
  if (Song.mode === 'off' || Song.mode === 'preview'){ Song.mode = 'preview'; if (Song.el) Song.el.loop = true; songStart(null, homeVol(), 0.2); }
  else if (Song.mode === 'home'){ Song.vol = homeVol(); songApply(0.1); }
  clearTimeout(previewSong.t);
  previewSong.t = setTimeout(() => { if (Song.mode === 'preview'){ Song.mode = 'off'; songStop(0.6); } }, 1600);
}
/* ----- your bird: Pip, or another of the Parlance birds (MASCOTS in config.js) ----- */
function birdCard(){
  const m = mascot();
  return h('section', { class: 'card bird-card' },
    h('div', { class: 'row' }, pip('happy', 64, { cls: 'bird-me' }),
      h('div', { class: 'grow' }, h('h3', null, 'Your bird'), h('p', { class: 'small muted' }, m.name + ' is ' + aKind(m.kind) + '. ' + m.blurb))),
    h('button', { class: 'btn btn-quiet btn-wide', type: 'button', onclick: () => openBirdPicker() }, 'Choose your bird'));
}
/* each bird's part sheet loads as the picker opens; the one you tap cheers in its own voice */
function openBirdPicker(){
  try { localStorage.setItem('parlance.birds', '1'); } catch (e) {}
  let pick = MASCOTS[S.settings.mascot] ? S.settings.mascot : 'pip';
  const lang = S.settings.lang, ids = Object.keys(MASCOTS), failed = new Set(), opts = {};
  const opt = id => {
    const m = MASCOTS[id], def = Bird.birds[id], ready = !!def;
    const art = ready ? pip('happy', 72, { def, tap: false }) : h('span', { class: 'bo-ph' + (failed.has(id) ? ' off' : '') });
    const b = h('button', { class: 'bird-opt', type: 'button', role: 'radio', 'data-bird': id, 'aria-checked': String(id === pick), 'aria-label': m.name + ', ' + aKind(m.kind), disabled: !ready,
      onclick: () => {
        pick = id; sfx('select'); haptic('select');
        for (const k in opts) opts[k].setAttribute('aria-checked', String(k === pick));
        if (!art.rig) return;
        pipBriefly(art.rig, 'cheer', 1600);
        art.rig.talking(true); speak(birdHello(id, lang), lang, false, m).then(() => art.rig.talking(false));
      } },
      h('span', { class: 'bo-art' }, art),
      h('span', { class: 'grow' }, h('span', { class: 'lo-title' }, m.name), h('span', { class: 'lo-sub' }, m.kind.charAt(0).toUpperCase() + m.kind.slice(1)),
        h('span', { class: 'small muted' }, failed.has(id) ? 'Couldn’t load ' + m.name + ' just now. Check your connection and try again.' : ready ? m.blurb : 'On the way…')));
    if (opts[id]) opts[id].replaceWith(b);
    return (opts[id] = b);
  };
  const list = h('div', { class: 'bird-list', role: 'radiogroup', 'aria-label': 'Your bird' }, ids.map(opt));
  for (const id of ids) if (!Bird.birds[id]) loadMascot(id).then(() => opt(id), () => { failed.add(id); opt(id); });
  sheet('Choose your bird', h('div', { class: 'field' }, h('p', { class: 'small muted' }, 'Your bird learns with you. It cheers, worries, dances and chats on every screen, and talks in its own voice.'), list),
    [{ label: 'Cancel' }, { label: 'Save', primary: true, run: () => {
      if (pick === S.settings.mascot) return;
      S.settings.mascot = pick; touchSettings();
      if (!busy()) render();
      const me = document.querySelector('.bird-me'); if (me && me.rig) pipBriefly(me.rig, 'wave', 2200);
      toast(MASCOTS[pick].name + ' is learning with you now.');
    } }]);
}
/* a row of chips under the profile that jump to Me's cards; it lists only the cards this learner has */
const ME_JUMP = [['Badges', 'Badges'], ['Last 7 days', 'This week'], ['Your bird', 'Your bird'], ['Sticker book', 'Stickers'], ['Sound', 'Sound'], ['Practice', 'Practice'], ['Your progress is saved', 'Backup']];
function meJump(v){
  const heads = [...v.querySelectorAll('section h3')];
  const chips = ME_JUMP.map(([title, label]) => { const h3 = heads.find(x => x.textContent.trim() === title); const sec = h3 && h3.closest('section'); return sec ? h('button', { class: 'chip', type: 'button', onclick: () => sec.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' }) }, label) : null; }).filter(Boolean);
  if (chips.length < 3) return;
  const row = h('nav', { class: 'me-jump', 'aria-label': 'Jump to' }, chips);
  const anchor = v.querySelector('.profile'); if (anchor) anchor.after(row); else if (v.firstElementChild) v.firstElementChild.after(row);
}
/* ===================== STICKER BOOK =====================
   Every course word with a picture is a sticker. Learning the word collects it; a word that's strong in Review (right
   STICKERS.shinyAt times running, card.n) shines. Built from the course and your cards: nothing new is saved. */
function stickerBook(lang){
  const best = new Map();
  for (const e of learnedEntries(lang, 'v')) best.set(e.item.t, Math.max(best.get(e.item.t) || 0, e.card.n || 0));
  const seen = new Set(), units = [];
  COURSE[lang].units.forEach((u, ui) => {
    const items = [];
    for (const l of u.lessons) for (const v of l.vocab){
      const id = picFor(v, lang); if (!id || seen.has(v.t)) continue; seen.add(v.t);
      const got = best.has(v.t); items.push({ id, v, got, shiny: got && best.get(v.t) >= STICKERS.shinyAt });
    }
    if (items.length) units.push({ u, ui, items });
  });
  const all = units.flatMap(x => x.items);
  return { units, total: all.length, got: all.filter(s => s.got).length, shiny: all.filter(s => s.shiny).length };
}
function stickerTile(s, size, i){
  return h('button', { class: 'sticker' + (s.got ? '' : ' empty') + (s.shiny ? ' shiny' : ''), type: 'button', style: '--i:' + (i || 0), disabled: !s.got,
    'aria-label': s.got ? s.v.t + ', ' + s.v.e[0] + (s.shiny ? ', shiny' : '') : 'Not collected yet',
    onclick: () => { speak(s.v.t, S.settings.lang); toast(s.v.t + ' · ' + s.v.e[0]); } }, wordPic(s.id, size));
}
function stickerCard(){
  const lang = S.settings.lang, b = stickerBook(lang); if (!b.total) return null;
  const recent = b.units.flatMap(x => x.items).filter(s => s.got).slice(-STICKERS.recent);
  return h('section', { class: 'card stickers' },
    h('div', { class: 'row' }, h('h3', null, 'Sticker book'), h('span', { class: 'spacer' }), h('span', { class: 'small muted' }, b.got + ' of ' + b.total)),
    recent.length ? h('div', { class: 'sticker-strip' }, recent.map((s, i) => stickerTile(s, 48, i))) : h('p', { class: 'small muted' }, 'Learn a word that has a picture, and its sticker lands here.'),
    h('p', { class: 'small muted' }, b.shiny + ' shiny. A sticker shines once you get its word right ' + STICKERS.shinyAt + ' times in a row in Review.'),
    h('button', { class: 'btn btn-quiet btn-wide', type: 'button', onclick: () => openStickers() }, 'Open the sticker book'));
}
function openStickers(){
  const lang = S.settings.lang, b = stickerBook(lang);
  openOverlay('stickers');
  OV.head.replaceChildren(h('button', { class: 'icon-btn plain', type: 'button', 'aria-label': 'Close', html: IC.close, onclick: () => { closeOverlay(); UI.animate = true; render(); } }),
    h('div', { class: 'ov-title grow' }, 'Sticker book · ' + b.got + ' of ' + b.total), h('span', { class: 'icon-spacer' }));
  swapBody(h('div', { class: 'sticker-book' }, b.units.map(x => h('section', { class: 'sb-unit' },
    h('div', { class: 'row' }, h('span', { class: 'eyebrow' }, 'Unit ' + (x.ui + 1) + ' · ' + x.u.level), h('span', { class: 'spacer' }), h('span', { class: 'small muted' }, x.items.filter(s => s.got).length + '/' + x.items.length)),
    h('h3', null, x.u.title),
    h('div', { class: 'sticker-grid' }, x.items.map((s, i) => stickerTile(s, 52, i)))))));
  OV.foot.className = 'ov-foot'; OV.footIn.replaceChildren();
}
function viewMe(){
  const lang = S.settings.lang; const st = streakInfo(); const L = S.langs[lang];
  const v = h('div', { class: 'view' }, topBar());
  const lessonsDone = Object.keys(L.done).length; const words = learnedEntries(lang, 'v').length;
  const signedOut = Web.on && !(Web.session && Web.session.user);
  v.append(h('section', { class: 'profile' }, profileAvatar(),
    h('div', { class: 'grow' }, h('h1', null, Me.name || 'Your progress'), h('p', { class: 'muted small' }, 'Learning ' + LANGS[lang].name + ' · now on ' + currentLevel(lang) + ' ' + LEVEL_NAME[currentLevel(lang)]),
      signedOut ? h('button', { class: 'linkish small', type: 'button', onclick: () => openWebSignIn('in') }, 'Sign in') : null),
    pip(st.todayMet ? 'proud' : 'happy', 56, { cls: 'me-pip' })));
  const storiesRead = Object.keys(L.stories).length;
  v.append(h('div', { class: 'stats four' },
    h('div', { class: 'stat' }, h('span', { class: 'num' }, ic('flame', 'flame'), st.count), h('span', { class: 'lbl' }, 'day streak')),
    h('div', { class: 'stat' }, h('span', { class: 'num' }, lessonsDone), h('span', { class: 'lbl' }, plural(lessonsDone, 'lesson') + ' done')),
    h('div', { class: 'stat' }, h('span', { class: 'num' }, words), h('span', { class: 'lbl' }, plural(words, 'word') + ' learned')),
    h('div', { class: 'stat' }, h('span', { class: 'num' }, storiesRead), h('span', { class: 'lbl' }, plural(storiesRead, 'story', 'stories') + ' read'))));
  v.append(streakCalendar(st));
  v.append(badgesCard());
  const stk = stickerCard(); if (stk) v.append(stk);
  const t = today(); const days = [...Array(7)].map((_, i) => addDays(t, i - 6));
  const vals = days.map(k => goalXP(S.days[k])); const goal = S.settings.goal; const max = Math.max(goal * 1.25, ...vals, 1);
  const names = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  v.append(h('section', { class: 'card' }, h('div', { class: 'row' }, h('h3', null, 'Last 7 days'), h('span', { class: 'spacer' }), h('span', { class: 'small muted' }, 'XP, both languages')),
    h('div', { class: 'bars', role: 'img', 'aria-label': 'XP per day for the last 7 days: ' + vals.join(', ') },
      h('span', { class: 'goal-line', style: 'bottom:' + (24 + Math.round(goal / max * 100)) + 'px' }, h('span', null, goal)),
      days.map((k, i) => h('div', { class: 'bar' + (vals[i] >= goal ? '' : ' miss') + (k === t ? ' today' : '') }, h('i', { style: 'height:' + Math.max(3, Math.round(vals[i] / max * 100)) + 'px;--d:' + i }), h('span', null, names[parseDay(k).getDay()])))),
    h('p', { class: 'small muted' }, 'The dashed line is your daily goal. Miss one day a week and your streak freeze covers it.'),
    typeof weekRecap === 'function' && weekRecap(lang, lastMonday()).activeDays > 0 ? h('button', { class: 'linkish small', type: 'button', style: 'align-self:flex-start', onclick: () => openRecap(lastMonday()) }, 'Your last full week') : null));
  v.append(birdCard());
  // settings
  const vs = voicesFor(lang);
  const voiceSel = h('select', { class: 'input', id: 'voice-sel', onchange: e => { S.settings.voices[lang] = e.target.value; touchSettings(); Rec.gen++; recStop(); speakDevice(LANGS[lang].test, lang); } },
    h('option', { value: '' }, 'Best available (automatic)'), vs.map(vc => h('option', { value: vc.voiceURI, selected: S.settings.voices[lang] === vc.voiceURI }, vc.name + ' · ' + vc.lang)));
  const testOut = h('p', { class: 'small muted', 'aria-live': 'polite' });
  const testBtn = h('button', { class: 'btn btn-quiet btn-sm', type: 'button', onclick: async () => { testOut.textContent = 'Playing…'; const r = await speakTest(lang); testOut.textContent = audioResultText(r, lang); } }, ic('speaker'), 'Test voice');
  v.append(h('section', { class: 'card' }, h('h3', null, 'Sound'),
    MEDIA.voice ? toggleRow('Natural voices', 'natural', 'Recorded voices read the course. Talk and lessons made for you use your device’s voice.', on => { if (!on) speakStop(); render(); }) : null,
    h('div', { class: 'field' }, h('label', { for: 'voice-sel' }, LANGS[lang].name + (recOn() ? ' device voice' : ' voice')), voiceSel),
    h('div', { class: 'row wrap' }, testBtn, h('div', { class: 'seg small-seg', role: 'group', 'aria-label': 'Speaking speed' }, [['normal', 'Normal speed'], ['relaxed', 'Relaxed']].map(([k, l]) => h('button', { type: 'button', 'aria-pressed': String(S.settings.speed === k), onclick: () => { S.settings.speed = k; touchSettings(); render(); speak(LANGS[lang].test, lang); } }, l)))),
    testOut,
    toggleRow('Play audio automatically', 'autoplay', 'Speak new words and answers out loud.'),
    toggleRow('Sound effects', 'sfx', 'Chimes, pops and fanfares as you learn.', on => { if (on) sfx('ok'); render(); }),
    S.settings.sfx ? h('div', { class: 'field vol' }, h('label', { for: 'sfx-vol' }, 'Effects volume'),
      h('div', { class: 'row' }, h('span', { class: 'small muted' }, 'Soft'), h('input', { type: 'range', id: 'sfx-vol', class: 'f-range grow', min: '0.1', max: '1', step: '0.05', value: String(S.settings.sfxVol),
        oninput: e => { S.settings.sfxVol = +e.target.value; clearTimeout(viewMe.t); viewMe.t = setTimeout(() => { touchSettings(); sfx('ok'); }, 180); } }), h('span', { class: 'small muted' }, 'Loud'))) : null,
    typeof navigator.vibrate === 'function' ? toggleRow('Vibration', 'haptics', 'A light tap for right answers, pairs and finishes.', on => { if (on) haptic('ok'); }) : null,
    MEDIA.song ? toggleRow('Theme song', 'homeMusic', 'Our theme song, “' + MEDIA.song.title + '”, plays softly as you move between tabs. It pauses for lessons, reviews, stories and Talk.', on => { if (on){ songPrefetch(); songUnlock(); } render(); }) : null,
    MEDIA.song ? h('div', { class: 'field vol' }, h('label', { for: 'music-vol' }, 'Music volume'),
      h('div', { class: 'row' }, h('span', { class: 'small muted' }, 'Soft'), h('input', { type: 'range', id: 'music-vol', class: 'f-range grow', min: '0', max: '1', step: '0.05', value: String(musicVol()),
        onpointerdown: () => songUnlock(),
        oninput: e => { S.settings.musicVol = +e.target.value; previewSong(); clearTimeout(viewMe.mt); viewMe.mt = setTimeout(() => touchSettings(), 250); } }), h('span', { class: 'small muted' }, 'Loud')),
      h('p', { class: 'small muted' }, 'Also sets the music in the intro film.')) : null));
  v.append(h('section', { class: 'card about' },
    h('div', { class: 'row', style: 'align-items:flex-start' }, pip('love', 58, { cls: 'about-pip' }), h('div', { class: 'grow' }, h('h3', null, 'Parlance ' + APP_VERSION), h('p', { class: 'small muted' }, 'Tell ' + mascot().name + ' what to improve. Every note is read, grouped and turned into updates.'))),
    h('div', { class: 'about-actions' },
      h('button', { class: 'btn btn-primary btn-sm', type: 'button', onclick: () => openFeedback() }, ic('heart'), 'Send feedback'),
      h('button', { class: 'btn btn-quiet btn-sm', type: 'button', onclick: e => openFilm({ from: e.currentTarget }) }, ic('play'), 'Watch the intro film'),
      h('button', { class: 'btn btn-quiet btn-sm', type: 'button', onclick: () => showWhatsNew('') }, ic('spark'), 'What’s new'))));
  if (studioAvailable()) v.append(h('section', { class: 'card studio-entry' },
    h('div', { class: 'row' }, h('div', { class: 'grow' }, h('h3', null, 'Studio'), h('p', { class: 'small muted' }, 'Only you see this. Review learner feedback, approve improvements, and manage live content.')), ic('wand')),
    h('button', { class: 'btn btn-quiet btn-wide', type: 'button', onclick: () => openStudio() }, 'Open Studio')));
  v.append(h('section', { class: 'card' }, h('h3', null, 'Practice'),
    h('div', { class: 'field' }, h('span', { class: 'lbl' }, 'Daily goal'), h('div', { class: 'chips' }, [[10, 'Casual'], [20, 'Regular'], [30, 'Serious']].map(([g, n]) => h('button', { class: 'chip', type: 'button', 'aria-pressed': String(S.settings.goal === g), onclick: () => { S.settings.goal = g; const d = S.days[today()]; if (d && goalXP(d) >= g) d.met = true; touchSettings(); render(); } }, n + ' · ' + g + ' XP')))),
    h('div', { class: 'field' }, h('span', { class: 'lbl' }, 'Starting level for ' + LANGS[lang].name), h('div', { class: 'chips' }, LEVELS.map(lv => h('button', { class: 'chip', type: 'button', 'aria-pressed': String(L.start === lv), onclick: () => { L.start = lv; L.startTs = Date.now(); touch(lang); UI.openLang = null; render(); toast('Route starts at ' + lv + ' now'); } }, lv)))),
    h('div', { class: 'field' }, h('span', { class: 'lbl' }, 'Word hints'),
      h('div', { class: 'chips' }, [['auto', 'Fade as I level up'], ['always', 'Always'], ['off', 'Off']].map(([k, n]) => h('button', { class: 'chip', type: 'button', 'aria-pressed': String(S.settings.hints === k), onclick: () => { S.settings.hints = k; touchSettings(); render(); } }, n))),
      h('p', { class: 'small muted' }, S.settings.hints === 'always' ? 'Tap any word in a sentence to see what it means, at every level.' : S.settings.hints === 'off' ? 'Questions show no extra meanings. You can still tap words in an answer.' : 'Tap any word in a sentence to see what it means. Hints are fullest in A1 and A2, tap-only in B1 and B2, and gone from C1.')),
    h('div', { class: 'field' }, h('button', { class: 'btn btn-quiet btn-sm', type: 'button', onclick: () => sheet('Find my level', h('p', null, 'A short test: a few questions at each level, starting easy. It stops when the questions get too hard and sets your starting level. It takes about two minutes and doesn’t change your progress.'), [{ label: 'Not now' }, { label: 'Start the test', primary: true, run: () => { startPlacement(); } }]) }, ic('spark'), 'Not sure? Find my level')),
    toggleRow('Speaking exercises', 'speaking', 'Say sentences out loud during lessons.'),
    toggleRow('Tutor grading', 'aiGrade', Web.on ? 'Needs Parlance in Claude. On the web version, Parlance checks your typed answers on its own.' : 'If a typed answer doesn’t match, Claude checks whether it’s still right and explains what’s different.')));
  v.append(h('section', { class: 'card' }, h('h3', null, 'Tutor access'),
    h('p', { class: 'small muted' }, !AI.ready ? 'Checking…' : aiOn() ? 'Claude is available for conversations, new lessons and grading. Each use counts toward your own Claude usage.' : AI.denied ? 'Claude access is turned off for this page.' : Web.on ? 'The tutor isn’t part of the web version.' : 'Claude isn’t available here. Open Parlance in the Claude app or on claude.ai while signed in.'),
    AI.denied ? h('button', { class: 'btn btn-quiet btn-sm', type: 'button', onclick: manageAccess }, 'Manage permissions') : null,
    Web.on ? tutorOptions('Conversations, new lessons and grading need the tutor.', null) : null,
    Web.on ? h('p', { class: 'small muted' }, 'You can also practice any Talk scene in Claude, ChatGPT or Gemini: open Talk, pick a scene and choose your app.') : null,
    Web.on ? h('button', { class: 'btn btn-quiet btn-sm', type: 'button', onclick: () => { if (UI.scroll) UI.scroll[UI.tab] = window.scrollY || 0; UI.tab = 'talk'; if (UI.scroll) UI.scroll.talk = 0; UI.animate = true; render(); window.scrollTo(0, 0); } }, ic('talk'), 'Go to Talk') : null));
  v.append(h('section', { class: 'card' }, h('h3', null, 'Your progress is saved'),
    Web.on ? webAccountRow() : null,
    h('p', { class: 'sync-line small', id: 'sync-status' }, ...syncLine()),
    h('div', { class: 'sheet-actions' },
      h('button', { class: 'btn btn-quiet btn-sm', type: 'button', onclick: showBackup }, 'Copy backup code'),
      h('button', { class: 'btn btn-quiet btn-sm', type: 'button', onclick: restoreBackup }, 'Restore')),
    DL.save ? h('button', { class: 'linkish', type: 'button', style: 'align-self:flex-start', onclick: downloadBackup }, 'Download a backup file') : null));
  if (Offline.on) v.append(offlineCard(lang));
  const home = Web.on && webHomeScreenCard(); if (home) v.append(home);
  v.append(h('div', { class: 'row wrap center' },
    h('button', { class: 'linkish', type: 'button', onclick: () => openOnboarding(true) }, 'Change language or level'),
    h('button', { class: 'linkish danger', type: 'button', onclick: resetLang }, 'Reset ' + LANGS[lang].name + ' progress')));
  v.append(h('p', { class: 'small muted center' }, 'German is ' + LANGS.de.variety + '. Spanish is ' + LANGS.es.variety + ' (ustedes, no vosotros). Italian is ' + LANGS.it.variety + '.'));
  meJump(v);
  return v;
}
/* your account's photo, else your initials, else a person: never a letter that isn't yours */
function profileAvatar(){
  const initials = Me.name.split(/\s+/).filter(Boolean).map(x => [...x][0]).slice(0, 2).join('').toUpperCase();
  const own = () => h('span', { class: 'avatar', 'aria-hidden': 'true', html: initials ? null : IC.me }, initials || null);
  if (!Me.avatar) return own();
  return h('img', { class: 'avatar', alt: '', referrerpolicy: 'no-referrer', onerror: e => e.target.replaceWith(own()), src: Me.avatar });
}
function streakCalendar(st){
  const t = today(); const base = parseDay(t);
  const y = base.getFullYear(), m = base.getMonth();
  const first = new Date(y, m, 1); const lead = (first.getDay() + 6) % 7; const days = new Date(y, m + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < lead; i++) cells.push(h('span', { class: 'cal-d pad' }));
  let metN = 0;
  for (let d = 1; d <= days; d++){
    const k = dayKey(new Date(y, m, d)); const rec = S.days[k] || {};
    const cls = rec.met ? 'met' : st.frozen.has(k) ? 'ice' : goalXP(rec) > 0 ? 'some' : k > t ? 'future' : '';
    if (rec.met) metN++;
    cells.push(h('span', { class: 'cal-d ' + cls + (k === t ? ' today' : ''), style: '--d:' + d, title: k + (rec.xp ? ' · ' + rec.xp + ' XP' : '') }, rec.met && rec.chest ? h('i', { class: 'cal-chest', 'aria-hidden': 'true' }) : null, h('span', null, d)));
  }
  const month = first.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  return h('section', { class: 'card' },
    h('div', { class: 'row' }, h('h3', null, month), h('span', { class: 'spacer' }), h('span', { class: 'small muted' }, metN + ' goal ' + plural(metN, 'day'))),
    h('div', { class: 'cal' }, ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(x => h('span', { class: 'cal-h' }, x)), cells),
    h('div', { class: 'legend' }, h('span', null, h('i', { class: 'lg-met' }), 'Goal met'), h('span', null, h('i', { class: 'lg-some' }), 'Practiced'), h('span', null, h('i', { class: 'lg-ice' }), 'Streak freeze')));
}
function badgesCard(){
  const n = BADGES.filter(b => S.badges[b.id]).length;
  return h('section', { class: 'card' },
    h('div', { class: 'row' }, h('h3', null, 'Badges'), h('span', { class: 'spacer' }), h('span', { class: 'small muted' }, n + ' of ' + BADGES.length)),
    h('div', { class: 'badge-grid' }, BADGES.map((b, i) => {
      const got = S.badges[b.id];
      return h('button', { class: 'badge-cell' + (got ? ' on' : ''), type: 'button', style: '--i:' + i, onclick: () => sheet(b.name, h('div', { class: 'badge-detail' }, medal(b.icon, !!got, 96), h('p', null, b.desc), h('p', { class: 'small muted' }, got ? 'Earned ' + parseDay(got).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }) + '.' : 'Not earned yet.')), [{ label: 'Close', primary: true }]) },
        medal(b.icon, !!got, 58), h('span', { class: 'bc-name' }, b.name));
    })));
}
function audioResultText(r, lang){
  if (r === 'recorded') return 'That’s the recorded voice. If it’s quiet, turn up the volume.';
  if (r === 'ok') return 'Sound is working. If it’s quiet, turn up the volume or switch off silent mode.';
  if (r === 'none') return 'This browser can’t speak text aloud. Try Safari or Chrome.';
  return voiceTrouble(r === 'silent' ? '' : r, lang);   // in plain words, from the reason the voice engine gave (audio.js)
}
async function showBackup(){
  const code = await makeBackupCode();
  const ta = h('textarea', { class: 'input code', readonly: true, rows: '5' }, code);
  sheet('Your backup code', h('div', { class: 'field' }, h('p', { class: 'small muted' }, 'This code holds your progress in every language. Keep it somewhere safe, then paste it into Me → Restore on any device. It also moves your progress ' + (Web.on ? 'to Parlance in Claude' : 'to Parlance on the web') + ' (your friends stay here).'), ta),
    [{ label: 'Close' }, { label: 'Copy code', primary: true, run: () => { try { navigator.clipboard.writeText(code).then(() => toast('Backup code copied'), () => { ta.select(); toast('Select the code and copy it'); }); } catch (e) { ta.select(); } return true; } }]);
}
async function downloadBackup(){
  const code = await makeBackupCode();
  if (!DL.save) return showBackup();
  DL.save.save({ filename: 'parlance-backup-' + today() + '.txt', data: code }).then(() => toast('Backup saved'), e => { if (!e || e.code !== 'declined') showBackup(); });
}
function restoreBackup(){
  const ta = h('textarea', { class: 'input code', rows: '5', 'aria-label': 'Backup code', placeholder: 'Paste your backup code' });
  const file = h('input', { type: 'file', accept: '.txt,.json,text/plain,application/json', class: 'input', 'aria-label': 'Backup file', onchange: e => { const f = e.target.files && e.target.files[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => { ta.value = String(rd.result || ''); }; rd.readAsText(f); } });
  sheet('Restore progress', h('div', { class: 'field' }, h('p', { class: 'small muted' }, 'Paste a backup code or choose a backup file, from this device, another one, or ' + (Web.on ? 'Parlance in Claude' : 'Parlance on the web') + '. It’s merged with what’s here, so nothing you’ve done on this device is lost.'), ta, file),
    [{ label: 'Cancel' }, { label: 'Restore', primary: true, run: async () => {
      let d; try { d = await readBackup(ta.value); } catch (e) { toast('That code doesn’t look right. Check it and try again.'); return true; }
      const st = d && d.state ? d.state : d;
      if (!st || !st.langs){ toast('That code doesn’t look right. Check it and try again.'); return true; }
      const incoming = mergeState(defaultState(), st);
      S = mergeWhole(S, incoming); reindex(); touch(...SLICES); UI.animate = true; render(); sfx('done'); toast('Progress restored');
    } }]);
}
/* ----- the web version's own accounts (js/core/host.js). In Claude, the Claude account does this. ----- */
function webAccountRow(){
  const u = Web.session && Web.session.user;
  if (u) return h('div', { class: 'web-acct' }, h('span', { class: 'small grow' }, 'Signed in as ', h('b', null, u.email || u.name || 'you')),
    h('button', { class: 'linkish small', type: 'button', onclick: openWebName }, 'Change your name'),
    h('button', { class: 'linkish small', type: 'button', onclick: async () => { await webSignOut(); genMissClear(); saveLocal(); webReload(); } }, 'Sign out'));
  return h('div', { class: 'web-acct' }, h('button', { class: 'btn btn-primary btn-sm', type: 'button', onclick: () => openWebSignIn('in') }, 'Sign in or create an account'),
    h('span', { class: 'small muted' }, h('a', { class: 'linkish small', href: 'privacy.html', target: '_blank', rel: 'noopener' }, 'Privacy'), ' · ', h('a', { class: 'linkish small', href: 'terms.html', target: '_blank', rel: 'noopener' }, 'Terms')));
}
function openWebName(){
  const input = h('input', { class: 'input', type: 'text', maxlength: '40', autocomplete: 'given-name', 'aria-label': 'Your name', value: (Web.session && Web.session.user && Web.session.user.name) || '' });
  sheet('Your name', h('div', { class: 'field' }, h('p', { class: 'small muted' }, mascot().name + ' greets you by your first name.'), input),
    [{ label: 'Cancel' }, { label: 'Save', primary: true, run: async () => {
      const n = input.value.trim(); if (!n){ toast('Add your name'); return true; }
      try { const u = await webUpdateUser({ data: { name: n } }); Me.name = u.name; render(); toast('Name saved'); }
      catch (e){ toast(webSignInError(e)); return true; }
    } }]);
}
/* The web version's password rule. It must match Supabase → Authentication → Email (minimum length, and
   lowercase, uppercase, digits and symbols), or people pass this check and are then turned down by the server. */
const PASSWORD_RULE = 'Use 10 or more characters, with a capital letter, a small letter, a number and a symbol.';
function passwordProblem(p){
  const miss = [];
  if (!/[a-z]/.test(p)) miss.push('a small letter');
  if (!/[A-Z]/.test(p)) miss.push('a capital letter');
  if (!/[0-9]/.test(p)) miss.push('a number');
  if (!/[!@#$%^&*()_+\-=\[\]{};'\\:"|<>?,.\/`~]/.test(p)) miss.push('a symbol, like ! or ?');
  const list = miss.length > 1 ? miss.slice(0, -1).join(', ') + ' and ' + miss[miss.length - 1] : miss[0];
  if (p.length < 10) return miss.length ? 'Use 10 or more characters, with ' + list + '.' : 'Make it 10 characters or more.';
  return miss.length ? 'Add ' + list + '.' : '';
}
function openWebNewPassword(){
  const input = h('input', { class: 'input', type: 'password', autocomplete: 'new-password', placeholder: 'New password (10 or more characters)', 'aria-label': 'New password' });
  sheet('Set a new password', h('div', { class: 'field' }, h('p', { class: 'small muted' }, 'You’re signed in. Choose a new password for next time. ' + PASSWORD_RULE), input),
    [{ label: 'Not now' }, { label: 'Save password', primary: true, run: async () => {
      const why = passwordProblem(input.value); if (why){ toast(why); return true; }
      try { await webUpdateUser({ password: input.value }); toast('Password changed'); }
      catch (e){ toast(webSignInError(e)); return true; }
    } }]);
}
/* Me → Use Parlance offline (web version only): what is kept on this phone, and a button to keep a language's voices */
function offlineCard(lang){
  const name = LANGS[lang].name, line = h('div', { class: 'offline-voices' }, h('p', { class: 'small muted' }, 'Checking voices…'));
  const connect = () => line.replaceChildren(h('p', { class: 'small muted' }, 'Connect to save voices.'));
  const fill = () => offlineVoices(lang).then(v => {
    if (!navigator.onLine && !(v.total && v.kept >= v.total)){ connect(); return; }
    if (!v.total || v.kept >= v.total){
      line.replaceChildren(h('div', { class: 'row' }, ic('check'), h('p', { class: 'small grow' }, v.total ? name + ' voices are saved for offline.' : 'There are no ' + name + ' voices to save yet.')));
      return;
    }
    const btn = h('button', { class: 'btn btn-quiet btn-sm', type: 'button' }, 'Save ' + name + ' voices for offline (' + v.mb + ' MB)');
    btn.onclick = () => {
      btn.disabled = true; btn.textContent = 'Saving voices… 0 of ' + v.total;
      saveVoices(lang, (n, t) => { btn.textContent = 'Saving voices… ' + n + ' of ' + t; }).then(fill, fill);
    };
    line.replaceChildren(btn, h('p', { class: 'small muted' }, 'Until then, lessons you haven’t opened yet use your phone’s own voice when offline. Best on Wi-Fi.'));
  }, () => navigator.onLine ? line.replaceChildren(h('p', { class: 'small muted' }, 'Voices can’t be checked right now.')) : connect());
  const sec = h('section', { class: 'card offline-card' }, h('h3', null, 'Use Parlance offline'),
    h('p', { class: 'small muted' }, 'Parlance is kept on this phone, so lessons, reviews and stories open without a connection. Your progress syncs when you’re back online.'), line);
  setTimeout(fill, 0);
  return sec;
}
/* Chrome hands us an install prompt to call. Safari on iPhone and iPad has none, so its button shows the steps instead. */
function webHomeScreenCard(){
  if (webStandalone() || !(webIOS() || Web.install)) return null;
  const add = h('button', { class: 'btn btn-quiet btn-sm', type: 'button', onclick: () => webAddHome() }, 'Add to Home Screen');
  return h('section', { class: 'card web-home' },
    h('div', { class: 'row', style: 'align-items:flex-start' }, h('img', { class: 'web-home-ic', src: 'media/icons/icon-180.png', alt: '', width: '48', height: '48' }),
      h('div', { class: 'grow' }, h('h3', null, 'Put Parlance on your Home Screen'),
        h('p', { class: 'small muted' }, Web.install ? 'It opens full screen, like an app.' : 'It opens full screen, like an app. Safari adds it in three taps.'))),
    add);
}
async function webAddHome(){
  if (!Web.install){ openHomeScreenHelp(); return; }
  const ev = Web.install; Web.install = null;
  try { await ev.prompt(); } catch (e) {}
  render();
}
function openHomeScreenHelp(){
  const step = (icon, title, sub) => h('li', { class: 'hs-step' }, h('span', { class: 'hs-ic', html: IC[icon], 'aria-hidden': 'true' }), h('div', null, h('b', null, title), h('span', { class: 'small muted' }, sub)));
  sheet('Add Parlance to your Home Screen', h('div', { class: 'hs-help' },
    h('ol', { class: 'hs-steps' },
      step('share', 'Tap Share in Safari', 'It’s in the bar at the bottom of the screen, or at the top on iPad. On newer iPhones, tap ••• first, then Share.'),
      step('addHome', 'Tap Add to Home Screen', 'Scroll down the list to find it. You may need to tap View More.'),
      step('check', 'Tap Add', 'Leave Open as Web App on. Parlance then opens full screen, with Pip as its icon.')),
    h('p', { class: 'small muted' }, 'Opened Parlance from a link in another app? Open it in Safari first.')), [{ label: 'Got it', primary: true }]);
}
function webSignInError(e){
  const why = {
    invalid_credentials: 'That email and password don’t match. Try again, or create an account.',
    user_already_exists: 'There’s already an account with that email. Sign in instead.', email_exists: 'There’s already an account with that email. Sign in instead.',
    weak_password: 'Choose a stronger password. ' + PASSWORD_RULE, email_address_invalid: 'That email address doesn’t look right.',
    email_not_confirmed: 'This account’s email hasn’t been confirmed yet, so it can’t sign in.', confirm: 'Your account was made, but its email needs confirming before you can sign in.',
    over_request_rate_limit: 'Too many tries. Wait a minute, then try again.', over_email_send_rate_limit: 'Too many tries. Wait a minute, then try again.',
    signup_disabled: 'New accounts are turned off right now.', email_address_not_authorized: 'New accounts aren’t open yet. Try again later.',
    same_password: 'That’s your current password. Choose a new one.', unavailable: 'Couldn’t reach Parlance’s server. Check your connection and try again.'
  };
  return why[e && e.reason] || why[e && e.code] || (e && e.message) || 'Something went wrong. Try again.';
}
function openWebSignIn(mode){
  let up = mode === 'up', busy = false, hasGoogle = false;
  const field = (type, label, auto) => h('input', { class: 'input', type, placeholder: label, 'aria-label': label, autocomplete: auto, autocapitalize: 'off', spellcheck: 'false' });
  const name = field('text', 'First name', 'given-name'), email = field('email', 'Email', 'email'), pass = field('password', 'Password', 'current-password');
  name.maxLength = 40;
  const msg = h('p', { class: 'small web-msg', role: 'status', 'aria-live': 'polite' });
  const go = h('button', { class: 'btn btn-primary btn-wide', type: 'button' });
  const swap = h('button', { class: 'linkish small', type: 'button', style: 'align-self:center' });
  const forgot = h('button', { class: 'linkish small', type: 'button', style: 'align-self:flex-start', onclick: async () => {
    const e = email.value.trim();
    if (!/^\S+@\S+\.\S+$/.test(e)) return void (msg.textContent = 'Enter your email address, then tap Forgot your password again.');
    try { await webRecover(e); msg.textContent = 'If there’s an account for that email, a link to set a new password is on its way.'; }
    catch (er){ msg.textContent = er && er.reason === 'email_address_not_authorized'
      ? (hasGoogle ? 'Password reset emails aren’t set up yet. If that’s a Gmail address, tap Continue with Google: it opens the same account.' : 'Password reset emails aren’t set up yet. Ask whoever shared Parlance with you to reset it.')
      : webSignInError(er); }
  } }, 'Forgot your password?');
  // With Google on, it leads: there's no password to forget (we have no email service for reset links).
  // WEB.email (config.js) turns the email form off entirely; Google is then the way in.
  const emailOn = WEB.email !== false;
  const google = h('button', { class: 'btn ' + (emailOn ? 'btn-quiet' : 'btn-primary') + ' btn-wide', type: 'button', hidden: emailOn, onclick: () => { msg.textContent = 'Opening Google…'; saveLocal(); webGoogle(); } }, 'Continue with Google');
  const or = h('div', { class: 'web-or', hidden: true }, 'or use email');
  const rule = h('p', { class: 'small muted web-rule' }, PASSWORD_RULE);
  const form = h('div', { class: 'field', hidden: !emailOn }, name, email, pass, rule, go, forgot);
  swap.hidden = !emailOn;
  const draw = () => {
    name.hidden = !up; rule.hidden = !up; forgot.hidden = up; pass.autocomplete = up ? 'new-password' : 'current-password'; pass.placeholder = up ? 'Password (10 or more characters)' : 'Password';
    go.textContent = up ? 'Create account' : 'Sign in'; swap.textContent = up ? 'I already have an account' : 'New here? Create an account'; msg.textContent = '';
  };
  const submit = async () => {
    if (busy) return;
    const e = email.value.trim(), p = pass.value, n = name.value.trim();
    if (up && !n) return void (msg.textContent = 'Add your first name.');
    if (!/^\S+@\S+\.\S+$/.test(e)) return void (msg.textContent = 'Enter your email address.');
    if (!up && !p) return void (msg.textContent = 'Enter your password.');
    if (up && passwordProblem(p)) return void (msg.textContent = passwordProblem(p));
    busy = true; go.disabled = true; go.classList.add('busy'); msg.textContent = '';
    try {
      if (up) await webSignUp(n, e, p); else await webSignIn(e, p);
      msg.textContent = 'Signed in. Loading your progress…'; saveLocal(); setTimeout(webReload, 300);
    } catch (er){ msg.textContent = webSignInError(er); busy = false; go.disabled = false; go.classList.remove('busy'); }
  };
  swap.addEventListener('click', () => { up = !up; draw(); });
  go.addEventListener('click', submit);
  [name, email, pass].forEach(i => i.addEventListener('keydown', ev => { if (ev.key === 'Enter'){ ev.preventDefault(); submit(); } }));
  draw();
  sheet('Your Parlance account', h('div', { class: 'field web-signin' },
    h('p', { class: 'small muted' }, 'Sign in to keep your progress safe and pick it up on any device. What you’ve done in this browser comes with you.'),
    google, or, form, msg, swap), [{ label: 'Not now' }]);
  webSettings().then(st => {
    const ext = (st && st.external) || {};
    const useEmail = emailOn && ext.email !== false;
    hasGoogle = !!ext.google; google.hidden = !hasGoogle; or.hidden = !hasGoogle || !useEmail;
    if (hasGoogle){ google.classList.replace('btn-quiet', 'btn-primary'); go.classList.replace('btn-primary', 'btn-quiet'); }
    if (!useEmail){ form.hidden = true; swap.hidden = true; }
    if (!hasGoogle && !useEmail) msg.textContent = 'Signing in isn’t available right now. Try again later.';
  }, () => {});
}
function resetLang(){
  const lang = S.settings.lang;
  sheet('Reset ' + LANGS[lang].name + '?', h('div', { class: 'row', style: 'align-items:flex-start' }, pip('sad', 56, { tap: false }), h('p', { class: 'grow' }, 'This clears finished lessons, review items and XP for ' + LANGS[lang].name + '. Lessons your tutor wrote stay. This can’t be undone, so copy a backup code first if you might want it back.')),
    [{ label: 'Cancel' }, { label: 'Reset', primary: true, run: () => { const keep = S.langs[lang].start; S.langs[lang] = newLang(); S.langs[lang].start = keep; S.langs[lang].startTs = Date.now(); touch(lang); render(); toast(LANGS[lang].name + ' progress reset'); } }]);
}

