# Clearer verb questions: form questions say which verb they want, and fairer answer checking

- **Cycle:** 2026-11-25
- **Status:** shipped (4.55.0)
- **Release:** 4.55.0 (minor: form questions change how they ask; new accepted answers)
- **Base:** `main` at af55168 (4.54.1)
- **Proposals built:** none (no pending or approved learner proposals cover this). The release answers web notes directly; the orchestrator closes them with `node dev/feedback.js close 4.55.0 "…" --notes …` (see "Closing the loop").
- **Roadmap items:** new R-73 (form questions), R-74 (fairer checking); adds R-75 to R-77 as `open`

## Why this, why now

Eleven of the seventeen open web notes (all Spanish, B1–B2, 4.52–4.54.1) are about the **form** question. The root cause is in `formDrills()` (`js/core/engine.js`): every headless two-column tip table becomes "which form goes with …" questions, and the prompt shows only the table caption and the person (`tú …`), while the expected answer is the whole cell. Where a cell carries more than the conjugated verb, the learner has to guess the rest:

- **The rows of a table use different verbs** (es-9-1 `he trabajado / has terminado / hemos firmado`; es-33-1 `voy a hacer / vamos a reservar`): unguessable. Notes fmwlc71zzfjqa, fmwlc7wuq7lrf, fmwods97upfxn, fmwoe3nxqyxz9, fmwoeu0751nfi (es-9-1); fmwrc6l9e92vb, fmwvl1juykr2q, fmwvl3lvvna2e, fmwvlcc5slwtx (es-33-1).
- **The verb is the same in every row but never named** (es-18-2 `has leído`: the caption says "haber + participle"): note fmwofatdkaeqx. A scan of all 136 drilled tables finds 24 more like it in all three languages (de-25-1 `habe aufgeräumt`, it-25-1 `ho lavato`, es-14-1 `estoy tomando`, …).
- **A note in brackets is part of the answer** (es-8-2 `nos sentimos (no change)`, also es-32-4 `solemos (no change)`): note fmwlbmp0sc0nx.
- Three tables that aren't forms at all are drilled: es-21-3 *Days of the week* and *Time words* (the "form" is the English meaning, spoken in Spanish) and it-21-2 *Months by season* (four columns; "winter → dicembre" is one of three right months).

Screens: `flow/shots/2026-11-25/before/light-es-form-es-9-1.png` ("haber (the helper) · tú …", an empty box) and `light-es-form-es-2-3-mc.png`.

The fix is general: words every row of a table ends with are shown after the gap ("tú ___ leído") and the answer is what changes ("has"; "has leído" still counts); bracketed notes are cut from answers; only two-column tables are drilled; the two tables whose rows use different verbs get one verb (content), and a course-wide test fails any table like them in future. The other four notes are answer checking: *wouldnt* without an apostrophe (fmwladedru680; `norm()` only knows contractions with one), *El renunció* with the pronoun typed without its accent (fmwoe0rd64jbh; `check()` already forgives *Él*, not *El*), the tú form where the English "you" doesn't say formal (fmwvl83kw79ds), and "I lived for two years in Guadalajara" (fmwjowbhzbluk). Feedback is the first `focus` in `flow/policy.json`, and this is 15 of 17 notes in one release, so it beats R-12 (pictures) this cycle.

Not in this release: the listening request (fmwplin98p0qc) becomes roadmap R-75 for the next cycle (it would share `js/ui/runner.js` and `dev/test.js` with WP1 and make the release sequential); the tutor-in-Claude note (fmwplez30rpbm) becomes R-76 (needs a check on an Android phone before any copy changes; accounts are Red). Matt's approved web proposal `pfmwm305wk` (birds v2) refers to `design/rig/v2/PLAN.md`, which is not on `main`: it is Matt-gated design work in another session and is not planned here.

## Gate

| Package | Zone | Why | Extra checks (Amber) |
|---|---|---|---|
| WP1 form questions and checking (code) | Amber | "Answer checking and grading (`js/core/text.js`, `evaluate()` and friends in `engine.js`): accept more right answers, never reject an answer that counts today" | (1) every answer that counts today still counts: a form question's `accepted` is a superset of today's (`[slot, full form, raw cell]`); `CONTR_BARE` adds only apostrophe-less tokens that appear nowhere in the course's English (checked below: the ambiguous ones are excluded); the él/tú rule runs only after every existing check has failed. (2) A test for every new accepted and rejected case (listed in WP1). (3) A form question saved in an old resumed lesson (no `full`/`post`) still renders and grades. |
| WP2 accepted answers and tables (content, de/es/it) | Green | "Fixes to existing content that keep every review-card key: … a missing accepted English answer, a better tip, … a new table". Only alternates after the first `|` and tip tables change; no key text changes | Guard shows no orphaned card keys |

No Red parts, no question for Matt.

## Work packages

WP1 and WP2 run **in parallel** (separate worktrees; WP1 touches no content file, WP2 touches no file under `js/`, `styles/`, `dev/` or `docs/`). The integration step merges WP1, then WP2-es, WP2-de, WP2-it, then adds the course-wide test that needs both.

### WP1 — Form questions name their verb; fairer checking (code)

- **Agent:** parlance-builder
- **Model:** sonnet
- **Runs:** first, in parallel with WP2 (worktree)
- **Owns (may edit):** `js/core/engine.js` (`formDrills()`, new `formTail()`, `formEx()`, `mainForms()`), `js/core/text.js` (new `CONTR_BARE`, `norm()`, new `SUBJ_BARE`, `check()`), `js/ui/runner.js` (`RENDER.form`, `feedbackAnswer()`), `styles/components.css` (one new rule right after `.form-prompt{…}`), `dev/test.js` (the check block that starts `/* the opening subject pronoun is optional …` and block 3e `mistakes, form drills, checkpoints …`, additions only), `docs/ARCHITECTURE.md` (the "Wrong forms" and "Form drills" bullets only)
- **Reads first:** `formDrills()`, `formEx()`, `evaluate()`, `mainForms()`, `formMiss()`, `blankFormNote()` in `js/core/engine.js`; `norm()`, `CONTR`, `SUBJ`, `dropSubj()`, `check()`, `accentNote()` in `js/core/text.js`; `RENDER.form`, `RENDER.blank` (the gap), `feedbackAnswer()`, `resumeSave()`/`resumeFind()` in `js/ui/runner.js`; `lessonSaid()` in `js/core/audio.js` (uses `d.pool`); the `T(...)` helper at `dev/test.js` ~486 and block 3e at ~713
- **Must not touch:** any `content/*.js`, `js/config.js`, `index.html`, `CLAUDE.md`, `flow/`

**Spec.**

*1. `formDrills()` and a new `formTail()` (js/core/engine.js, replace the current `formDrills`):*

```js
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
```

Captions and labels keep their brackets (`plain`), e.g. "haber (the helper)". `pool` stays the full forms, so `lessonSaid()` keeps recording whole phrases ("has leído").

*2. `formEx()`:*

```js
function formEx(lesson, d){
  const typed = LEVELS.indexOf(lesson.level) >= 2, slot = d.slot || d.form, slots = d.slots || d.pool;
  return { id: ++EXID, type: 'form', lang: lesson.lang, lesson, kind: 'f', mode: typed ? 'type' : 'mc', cap: d.cap, label: d.label, correct: slot, full: d.form, post: d.post || '',
    options: typed ? null : shuffle([slot, ...shuffle(slots.filter(f => f !== slot)).slice(0, 3)]),
    accepted: [...new Set([slot, d.form, d.raw].filter(Boolean))], ansLang: lesson.lang,
    item: { t: d.form, alt: [], e: [d.cap + ' · ' + d.label], g: null } };
}
```

*3. `mainForms()`:* first line `if (ex.type === 'form') return ex.accepted || [ex.correct];` so typing the whole phrase ("has leído") is not told "That’s another right way to say it."

*4. `RENDER.form` (js/ui/runner.js):* when `ex.post` is non-empty the prompt is the label, a gap, then the words that stay; otherwise exactly as today.

```js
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
```

The typed box stays as it is (the gap stays empty while typing). All strings are unchanged.

*5. `feedbackAnswer()`:* the form line becomes `if (ex.type === 'form') return { t: ex.full || ex.correct, en: ex.cap + ' · ' + ex.label, target: true };` so the answer card shows and says "has leído".

*6. CSS (styles/components.css, directly after `.form-prompt{font-size:34px}`):* `.form-prompt.framed{font-size:28px;line-height:1.5}`. `.gap` and `.gap.filled` already exist (tokens `--line`, `--line-text`, `--dur`, `--spring`); no new tokens, no colors.

*7. Contractions without the apostrophe (js/core/text.js):* after `CONTR`, add

```js
/* the same contractions typed without the apostrophe ("dont", "wouldnt"), except the ones that are words of their own */
const CONTR_BARE = new Map([...CONTR].filter(([k]) => k.includes("'")).map(([k, v]) => [k.replace(/'/g, ''), v])
  .filter(([k]) => !['were', 'its', 'well', 'ill', 'hell', 'shell', 'id', 'wed', 'shed', 'lets', 'names'].includes(k)));
```

and in `norm()` change the English line to `if (lang === 'en') toks = toks.flatMap(t => (CONTR.get(t) || CONTR_BARE.get(t) || t).split(' '));`. Measured on `main`: of the remaining bare forms (dont, wouldnt, im, cant, wont, …) none appears anywhere in the course's English, so no English answer that counts today changes its normalized form.

*8. él / tú typed without the accent (js/core/text.js):* after `SUBJ_NOTE` add `const SUBJ_BARE = { es: { el: 'él', tu: 'tú' } };   // an opening pronoun typed without its accent`, and inside `check()`, at the end of the `if (SUBJ[lang]){ … }` block (after its `for` loop), add

```js
    const bare = SUBJ_BARE[lang], sp = ua.indexOf(' '), pron = bare && sp > 0 ? bare[ua.slice(0, sp)] : null;
    if (pron){   // "El dijo": él without its accent, where the answer leaves the pronoun out
      const rest = ua.slice(sp + 1);
      for (const [a, na] of nas){
        if (dropSubj(na, lang) !== na) continue;   // the answer has its own pronoun: the checks above cover it
        if (rest === na) return { ok: true, level: 'accent', match: a, note: 'Only the accent differs (' + pron + '), so it counts. You can also leave the pronoun out.' };
        if (fold(rest) === fold(na)) return { ok: true, level: 'accent', match: a, note: accentNote(String(input).trim().replace(/^\S+\s+/, ''), a, lang) };
      }
    }
```

The expected answer's own first word is never dropped by this rule (so "El sueldo …" can never be matched without its article).

*Edge cases:* no tutor, web, offline, signed out: nothing here uses the tutor, the network or saved state. An exercise saved by an older version in `parlance.resume` has no `full`/`post`/`slot`: it renders `label …`, grades with its own `correct`/`accepted`, and `feedbackAnswer` falls back to `ex.correct` (test 6). Dark mode: only existing tokens. Reduced motion: `.gap.filled` uses the same `pop` animation as blanks, already covered by the global reduced-motion rule. 412px and 360px: the framed prompt may wrap to two lines ("ellos/ustedes ___ a punto de"); that's fine, it must not scroll sideways.

*Tests* (`dev/test.js`):

In the check block that starts `/* the opening subject pronoun is optional …` (uses `T(input, accepted, lang, ok, level)`), add:
1. `T('El renunció porque el sueldo era muy bajo.', ['Renunció porque el sueldo era muy bajo.'], 'es', true, 'accent')` and `ok(P.check('El renunció porque el sueldo era muy bajo.', ['Renunció porque el sueldo era muy bajo.'], 'es').note === 'Only the accent differs (él), so it counts. You can also leave the pronoun out.', 'él without its accent says so')`
2. `T('el renuncio porque el sueldo era muy bajo', ['Renunció porque el sueldo era muy bajo.'], 'es', true, 'accent')`
3. `T('¿Tu has terminado el informe?', ['¿Has terminado el informe?'], 'es', true, 'accent')`
4. Rejected: `T('Sueldo era muy bajo.', ['El sueldo era muy bajo.'], 'es', false)` and `T('el dijo', ['ella dijo'], 'es', false)`
5. English: `T('If I were you, I wouldnt do it.', ['If I were you, I wouldn’t do it.'], 'en', true, 'exact')`, `T('I dont know', ['I don’t know.'], 'en', true, 'exact')`, `T('Im tired', ['I’m tired.'], 'en', true, 'exact')`, and `ok(A.E('norm("its were well ill lets names", "en")') === 'its were well ill lets names', 'words that look like contractions stay words')`

In block 3e, after the existing `'lessons include form drills'` check, add (use `Q.E(...)`, `Q.P.evaluate`, `qd` as the block does):
6. *"a form question shows the words that stay"*: `es-18-2`, the drill with `label === 'tú'`: `d.slot === 'has' && d.post === 'leído' && d.form === 'has leído'`; its `formEx`: `mode === 'type'`, `correct === 'has'`, `full === 'has leído'`; `evaluate(ex, 'has')` ok and level `exact`; `evaluate(ex, 'Has leído.')` ok and `!r.alt`; `evaluate(ex, 'ha')` not ok.
7. *"a multiple-choice form question offers only the changing word"*: `es-25-2` (A2), label `tú`: `ex.mode === 'mc'`, `ex.correct === 'estás'`, `ex.post === 'cocinando'`, every option has no space, `evaluate(ex, 'estás').ok`, `!evaluate(ex, 'está').ok`.
8. *"the form question draws its gap"*: `Q.E('beginSession')('forms', 'es', [ex6])` with the es-18-2 exercise: `.form-prompt.framed .gap` exists and `.form-prompt` text contains `tú` and `leído`; close with `Q.E('endRun')()`. Then the MC one from test 7: click the option button whose text is `estás`; the `.gap` text is `estás`. Then an unframed drill (`es-1-3`, first drill): `.form-prompt` text ends with `…` and has no `.gap`.
9. *"a note in brackets is not part of the answer"*: `es-8-2`, label `nosotros`: `ex.correct === 'nos sentimos'` and `evaluate(ex, 'nos sentimos').ok` and `evaluate(ex, 'nos sentimos (no change)').ok` (it counted before); and across every lesson in `LANG_IDS`, no drill's `form` or `slot` contains `(` or `)`.
10. *"an old saved form question still works"*: an object shaped like today's `formEx` output (`{ id: 999999, type: 'form', lang: 'es', lesson: getLesson('es-1-3'), kind: 'f', mode: 'mc', cap: 'ser', label: 'tú', correct: 'eres', options: ['soy','eres','es','somos'], accepted: ['eres'], ansLang: 'es', item: { t: 'eres', alt: [], e: ['ser · tú'], g: null } }`): `evaluate(old, 'eres').ok`, `feedbackAnswer(old).t === 'eres'`, and `beginSession('forms','es',[old])` renders a `.form-prompt` ending in `…`.
11. *"only two-column tables are drilled"*: `formDrills(getLesson('it-21-2')).length === 0`.

Steps.
1. Replace `formDrills()`, add `formTail()` after it, replace `formEx()`, add the first line of `mainForms()` (js/core/engine.js).
2. Add `CONTR_BARE`, change the `norm()` line, add `SUBJ_BARE` and the block in `check()` (js/core/text.js).
3. Replace `RENDER.form` and the form line of `feedbackAnswer()` (js/ui/runner.js); add the CSS rule.
4. Add tests 1–11.
5. In `docs/ARCHITECTURE.md` replace the "Form drills" bullet with: `- **Form drills** (\`formDrills()\`, \`formTail()\`, \`formEx()\`): rows of a two-column tip table with no head (person → form) become "which form goes with …" questions (multiple choice up to A2, typed from B1). A note in brackets in a cell is not part of the answer. Words every form in a table ends with (the participle in he leído, has leído …) are shown after a gap, so the question names its verb, and the answer is the part that changes; the whole phrase counts too. A table whose rows end in different, repeated words (he trabajado, has terminado, han firmado) can't name its verb, and \`npm test\` fails it. Two end every lesson; \`startForms()\` drills them from the Review tab.` and add after the "Wrong forms" bullet: `- **Forgiving answers** (\`check()\` and \`norm()\` in \`js/core/text.js\`): English contractions count with or without the apostrophe (dont, wouldnt), except the ones that are words of their own (its, were, well, ill, lets …); in Spanish and Italian an opening subject pronoun may be added or left out, and in Spanish él and tú typed without the accent count, with a note.`
6. Run the tests (`mkdir -p flow/shots && NODE_OPTIONS=--max-old-space-size=6144 npm test > flow/shots/test.log 2>&1`, a 30-minute timeout: it takes 15–20 minutes; never cut it short), the guard, and the screenshots below.

**Acceptance criteria:**
- [ ] `npm test` ends with `FAIL 0`, including the new checks 1–11 by the names above.
- [ ] In this worktree (before WP2), a jsdom count gives 712 form drills over all lessons (716 on `main`; it-21-2's 4 are gone) and 26 framed tables (`post` non-empty).
- [ ] `node dev/flow.js shots --out flow/shots/2026-11-25/wp1 --lang es --steps "js:beginSession('forms','es',[formEx(getLesson('es-18-2'), formDrills(getLesson('es-18-2')).find(d => d.label === 'tú'))]);wait:900;shot:form-es-18-2;reload;wait:600;js:beginSession('forms','es',[formEx(getLesson('es-25-2'), formDrills(getLesson('es-25-2')).find(d => d.label === 'tú'))]);wait:900;click:estás;wait:500;shot:form-es-25-2-mc"` shows "tú ___ leído" and "tú [estás] cocinando" with the filled gap, light and dark, no sideways scroll; the same with `--width 360`.
- [ ] `node dev/flow.js shots --out flow/shots/2026-11-25/wp1 --lang de --steps "js:beginSession('forms','de',[formEx(getLesson('de-25-1'), formDrills(getLesson('de-25-1'))[1])]);wait:900;shot:form-de-25-1"` shows "du ___ aufgeräumt".
- [ ] `node dev/flow.js guard`: no STOP, no FIX.

**Stop and report if:** a change outside the Owns list seems needed; any existing check in `dev/test.js` fails because an answer that counted before no longer counts; `formDrills()` on `main`'s content yields a framed table whose `post` is the verb being asked rather than words around it (send the lesson id).

### WP2 — Accepted answers and two tables (content)

- **Agent:** parlance-content, one per language (WP2-es, WP2-de, WP2-it)
- **Model:** sonnet
- **Runs:** first, the three in parallel with each other and with WP1 (worktrees)
- **Owns (may edit):** WP2-es: `content/es-1-basics.js`, `content/es-4-a1.js`, `content/es-3-more.js`, `content/es-4-a2.js`, `content/es-5-more.js`, `content/es-4-b1.js`, `content/es-2-advanced.js`, `content/es-1b-more.js`, and the Spanish blocks of `content/glossary.js`. WP2-de: `content/de-1-basics.js`, `content/de-4-a1.js`, `content/de-1b-more.js`, `content/de-4-a2.js`, `content/de-5-more.js`, `content/de-2-advanced.js`, `content/de-4-b1.js`, `content/de-4-b2.js`, and the German blocks of `content/glossary.js`. WP2-it: `content/it-1b-more.js`, `content/it-4-a2.js`, `content/it-5-more.js`, `content/it-4-b1.js`, `content/it-2-advanced.js`, and the Italian blocks of `content/glossary.js`.
- **Reads first:** the lesson around each line below; the sentence format (`'main|alternate|…', 'English|English|…'`) in the agent file
- **Must not touch:** anything under `js/`, `styles/`, `dev/`, `docs/`; the text **before the first `|`** of any vocab item or sentence (that is the review-card key); other languages' glossary blocks

**Spec.** The rule behind the additions: where the English "you" doesn't say formal, the informal form is a right answer too. Lessons whose subject is formal register keep only the formal form: formal letters and emails (de-13-1, it-13-1, es-34-2), a job interview or application (de-34-1, it-34-1, es-34-1), business meetings (de-36-1, de-36-2), official or legal texts (de-15-1, de-38-4, de-42-3, es-42-3, it-42-3, it-44-3), and it-1-2 (which teaches tu and Lei as a pair). Each change below **appends** alternates to the first field (Spanish/German/Italian) or to the second field (English) of the sentence shown; nothing else on the line changes. Line numbers are on `main` at af55168.

**WP2-es**

| Lesson (file:line) | Sentence (first field today) | Append to the first field |
|---|---|---|
| es-6-4 (es-1-basics.js:385) | `¿Me puede ayudar?\|¿Puede ayudarme?` | `\|¿Me puedes ayudar?\|¿Puedes ayudarme?` |
| es-6-4 (es-1-basics.js:388) | `¿Habla inglés?\|¿Habla usted inglés?` | `\|¿Hablas inglés?` |
| es-30-4 (es-4-a1.js:70) | `¿Puede repetir, por favor?` | `\|¿Puedes repetir, por favor?` |
| es-17-4 (es-3-more.js:97) | `¿Tiene algo libre el viernes?\|¿Tiene algún horario libre el viernes?` | `\|¿Tienes algo libre el viernes?` |
| es-31-3 (es-4-a2.js:49) | `¿Puede darme una aspirina?` | `\|¿Puedes darme una aspirina?` |
| es-26-3 (es-5-more.js:150) | `Puede borrar su cuenta en cualquier momento.` | `\|Puedes borrar tu cuenta en cualquier momento.` |
| es-26-4 (es-5-more.js:159) | `¿Le puede dar un recado?` | `\|¿Le puedes dar un recado?` |
| es-26-4 (es-5-more.js:161) | `¿Me podría deletrear su nombre?` | `\|¿Me podrías deletrear tu nombre?` |
| es-32-3 (es-4-b1.js:72) | `¿Podría traerme agua sin gas?` | `\|¿Podrías traerme agua sin gas?` |
| es-32-3 (es-4-b1.js:73) | `Disculpe, este plato está frío. ¿Me lo puede cambiar?\|Disculpe, este plato está frío. ¿Puede cambiármelo?` | `\|Disculpa, este plato está frío. ¿Me lo puedes cambiar?\|Disculpa, este plato está frío. ¿Puedes cambiármelo?` |
| es-33-3 (es-4-b1.js:165) | `¿Sabe si el vuelo tiene retraso?` | `\|¿Sabes si el vuelo tiene retraso?` |
| es-11-3 (es-2-advanced.js:391) | `¿Podría repetirlo, por favor?` | `\|¿Podrías repetirlo, por favor?` |
| es-11-3 (es-2-advanced.js:394) | `Disculpe, ¿me podría ayudar?` | `\|Disculpa, ¿me podrías ayudar?` |

English: es-7-1 (es-2-advanced.js:21), sentence `Viví dos años en Guadalajara.`: append `|I lived for two years in Guadalajara.` to the English field.

Tables (tip text; not review keys):
- **es-9-1** (es-2-advanced.js, table `haber (the helper)`): the five rows become `['yo', '**he** terminado']`, `['tú', '**has** terminado']`, `['él/ella/usted', '**ha** terminado']`, `['nosotros', '**hemos** terminado']`, `['ellos/ustedes', '**han** terminado']`. Caption, bold and the tip body stay. (Checked on `main`: the table stays on the first tip card.)
- **es-33-1** (es-4-b1.js, table `ir a + infinitive`): the five rows become `['yo', '**voy a** reservar']`, `['tú', '**vas a** reservar']`, `['él/ella/usted', '**va a** reservar']`, `['nosotros', '**vamos a** reservar']`, `['ellos/ustedes', '**van a** reservar']`. (The table stays on the first tip card.)
- **es-21-3** (es-1b-more.js:82): table `Days of the week (lowercase)` gets the head `['Spanish', 'English']` instead of `null`; table `Time words` gets the head `['Spanish', 'English']` instead of `null`. Captions and rows stay.

**WP2-de**

| Lesson (file:line) | Sentence (first field today) | Append to the first field |
|---|---|---|
| de-3-3 (de-1-basics.js:147) | `Haben Sie etwas Vegetarisches?` | `\|Hast du etwas Vegetarisches?` |
| de-6-3 (de-1-basics.js:308) | `Hier ist Ihr Schlüssel.` | `\|Hier ist dein Schlüssel.` |
| de-6-3 (de-1-basics.js:309) | `Haben Sie noch ein Zimmer frei?` | `\|Hast du noch ein Zimmer frei?` |
| de-6-4 (de-1-basics.js:318) | `Können Sie mir helfen?` | `\|Kannst du mir helfen?` |
| de-6-4 (de-1-basics.js:321) | `Sprechen Sie Englisch?` | `\|Sprichst du Englisch?` |
| de-30-4 (de-4-a1.js:52) | `Entschuldigung, können Sie das wiederholen?` | `\|Entschuldigung, kannst du das wiederholen?` |
| de-30-4 (de-4-a1.js:57) | `Sprechen Sie Englisch?` | `\|Sprichst du Englisch?` |
| de-22-3 (de-1b-more.js:142) | `Welche Größe haben Sie?` | `\|Welche Größe hast du?` |
| de-22-4 (de-1b-more.js:153) | `Zahlen Sie bar oder mit Karte?` | `\|Zahlst du bar oder mit Karte?` |
| de-22-4 (de-1b-more.js:155) | `Hier ist Ihr Wechselgeld.` | `\|Hier ist dein Wechselgeld.` |
| de-22-4 (de-1b-more.js:156) | `Möchten Sie eine Quittung?` | `\|Möchtest du eine Quittung?` |
| de-31-3 (de-4-a2.js:40) | `Haben Sie etwas gegen Kopfschmerzen?` | `\|Hast du etwas gegen Kopfschmerzen?` |
| de-31-3 (de-4-a2.js:43) | `Können Sie mir bitte ein Pflaster geben?\|Können Sie mir ein Pflaster geben, bitte?` | `\|Kannst du mir bitte ein Pflaster geben?` |
| de-26-3 (de-5-more.js:141) | `Geben Sie Ihr Passwort ein.` | `\|Gib dein Passwort ein.` |
| de-26-4 (de-5-more.js:154) | `Könnten Sie mich bitte zurückrufen?` | `\|Könntest du mich bitte zurückrufen?` |
| de-26-4 (de-5-more.js:155) | `Würden Sie ihr etwas ausrichten?` | `\|Würdest du ihr etwas ausrichten?` |
| de-26-4 (de-5-more.js:157) | `Könnten Sie Ihren Namen buchstabieren?` | `\|Könntest du deinen Namen buchstabieren?` |
| de-8-1 (de-2-advanced.js:77) | `Seit wann haben Sie die Schmerzen?` | `\|Seit wann hast du die Schmerzen?` |
| de-11-3 (de-2-advanced.js:280) | `Könnten Sie das bitte wiederholen?` | `\|Könntest du das bitte wiederholen?` |
| de-11-3 (de-2-advanced.js:281) | `Würden Sie bitte das Fenster schließen?` | `\|Würdest du bitte das Fenster schließen?` |
| de-11-3 (de-2-advanced.js:282) | `Hätten Sie kurz Zeit?` | `\|Hättest du kurz Zeit?` |
| de-11-3 (de-2-advanced.js:283) | `Entschuldigung, könnten Sie mir vielleicht helfen?` | `\|Entschuldigung, könntest du mir vielleicht helfen?` |
| de-32-2 (de-4-b1.js:31) | `Fügen Sie etwas Salz hinzu.` | `\|Füge etwas Salz hinzu.\|Füg etwas Salz hinzu.` |
| de-32-3 (de-4-b1.js:47) | `Haben Sie etwas, das vegetarisch ist?` | `\|Hast du etwas, das vegetarisch ist?` |
| de-32-3 (de-4-b1.js:48) | `Könnten Sie die Suppe bitte zurücknehmen?` | `\|Könntest du die Suppe bitte zurücknehmen?` |
| de-33-3 (de-4-b1.js:111) | `Können Sie mir sagen, ob der Flug pünktlich abfliegt?` | `\|Kannst du mir sagen, ob der Flug pünktlich abfliegt?` |

English: de-34-2 (de-4-b2.js:32), sentence `Nach dem Abschluss meines Studiums habe ich zwei Jahre im Ausland gearbeitet.`: append `|After finishing my studies I worked for two years abroad.` to the English field.

**WP2-it**

| Lesson (file:line) | Sentence (first field today) | Append to the first field |
|---|---|---|
| it-22-3 (it-1b-more.js:174) | `Ha una taglia più grande?` | `\|Hai una taglia più grande?` |
| it-31-3 (it-4-a2.js:45) | `Ha la ricetta?` | `\|Hai la ricetta?` |
| it-26-3 (it-5-more.js:149) | `Acceda con la Sua email.` | `\|Accedi con la tua email.` |
| it-26-4 (it-5-more.js:161) | `Potrebbe ripetere il numero?` | `\|Potresti ripetere il numero?` |
| it-26-4 (it-5-more.js:163) | `Potrebbe fare lo spelling del cognome?` | `\|Potresti fare lo spelling del cognome?` |
| it-32-3 (it-4-b1.js:48) | `Potrebbe togliere la cipolla, per favore?` | `\|Potresti togliere la cipolla, per favore?` |
| it-33-3 (it-4-b1.js:108) | `Ha un bagaglio a mano?` | `\|Hai un bagaglio a mano?` |
| it-11-3 (it-2-advanced.js:297) | `Potrebbe aprire la finestra, per cortesia?` | `\|Potresti aprire la finestra, per cortesia?` |
| it-11-3 (it-2-advanced.js:300) | `Scusi il disturbo.` | `\|Scusa il disturbo.` |

English: it-7-1 (it-2-advanced.js:18), sentence `Ho abitato due anni a Milano.`: append `|I lived for two years in Milan.` to the English field.

**Steps (each language).**
1. Make exactly the changes in your language's table(s) above, with the typographic apostrophe where one is needed (none of these lines needs one).
2. Run the tests (`mkdir -p flow/shots && NODE_OPTIONS=--max-old-space-size=6144 npm test > flow/shots/test.log 2>&1`, 30-minute timeout). If a check lists a new word without a meaning when tapped, add it to `LESSON_GLOSS.<lang>` in `content/glossary.js` (your language's block only), with the meaning a learner needs (e.g. de `sprichst`: "you speak", es `podrías`: "you could", it `potresti`: "you could"), and rerun.
3. `node dev/flow.js guard` and report its summary.

**Acceptance criteria:**
- [ ] `npm test` ends with `FAIL 0`.
- [ ] `node dev/flow.js guard`: no STOP, no FIX; no orphaned review-card keys (no text before a first `|` changed).
- [ ] `git diff` touches only the lines listed (plus glossary entries in your language's block).
- [ ] es: `ustedes` forms untouched; no *vosotros*; it: no straight apostrophes added.

**Stop and report if:** a listed line's first field doesn't match the table (the file moved): find the sentence by its text and report the new line; a test fails on something other than a missing gloss.

## Integration

The orchestrator does this after merging WP1, then WP2-es, WP2-de and WP2-it.

- [ ] `dev/test.js`, block 3e, right after WP1's test 11, add the checks that need both packages:

```js
    // every form question says which verb it wants (2026-11-25): within one table, answers of more than one word never end in different, repeated words
    { const bad = [];
      for (const lang of LANG_IDS) for (const l of Q.P.COURSE[lang].units.flatMap(u => u.lessons)){
        const byCap = new Map(); for (const d of Q.E('formDrills')(l)){ if (!byCap.has(d.cap)) byCap.set(d.cap, new Set()); byCap.get(d.cap).add(d.slot); }
        for (const [cap, slots] of byCap){ const lasts = [...slots].map(s => s.split(' ')).filter(w => w.length > 1).map(w => w[w.length - 1]); if (new Set(lasts).size !== lasts.length) bad.push(l.id + ' ' + cap + ': ' + [...slots].join(' | ')); }
      }
      ok(!bad.length, 'every form question says which verb it wants: ' + bad.join('; ')); }
    { const d1 = Q.E('formDrills')(Q.E('getLesson')('es-9-1')).find(x => x.label === 'tú'), d2 = Q.E('formDrills')(Q.E('getLesson')('es-33-1')).find(x => x.label === 'tú');
      ok(d1 && d1.slot === 'has' && d1.post === 'terminado' && d2 && d2.slot === 'vas' && d2.post === 'a reservar', 'es-9-1 and es-33-1 name their verb ' + JSON.stringify([d1, d2])); }
    ok(!Q.E('formDrills')(Q.E('getLesson')('es-21-3')).length, 'tables of meanings (days, time words) are never asked as forms');
```

- [ ] A jsdom count after the merge: 701 form drills (712 − es-21-3's 11), lessons with drills 120, framed tables 28.
- [ ] `js/config.js`: `APP_VERSION` 4.55.0 and the `RELEASES` entry below.
- [ ] `CLAUDE.md`: nothing (the shape doesn't change). `docs/ARCHITECTURE.md`: done in WP1. `js/core/art.js`, `index.html`: nothing.
- [ ] Word pictures: no vocab changes, so nothing to draw; run `node design/pictures/tools.js check` (must end with `ok`).
- [ ] Voices (parlance-chores, haiku): `node dev/voices.js --dry`, then `node dev/voices.js`; expected: the 51 new alternates (de 27, es 15, it 9 lines; some single words too) and about 8 new form phrases (es `he terminado`, `hemos terminado`, `han terminado`, `voy a reservar`, `vas a reservar`, `va a reservar`, `nos sentimos`, `solemos`). If this environment's key is refused, hand off as `flow/README.md` says; nothing in this release depends on them (the device voice covers them meanwhile).
- [ ] `npm test` (30-minute timeout, output to `flow/shots/test.log`) ends with `FAIL 0`; `node dev/flow.js guard` no STOP, no FIX.
- [ ] `flow/ROADMAP.md`: R-73 and R-74 → `done (4.55.0)`.

## Closing the loop

After shipping, the orchestrator runs `node dev/feedback.js close 4.55.0 "<sentence>" --notes <ids>` for each group, then the printed SQL:

- `fmwvlcc5slwtx,fmwvl3lvvna2e,fmwvl1juykr2q,fmwrc6l9e92vb,fmwofatdkaeqx,fmwoeu0751nfi,fmwoe3nxqyxz9,fmwods97upfxn,fmwlc7wuq7lrf,fmwlc71zzfjqa,fmwlbmp0sc0nx`: "Verb form questions now show the rest of the phrase around the gap, so you can see which verb they want, and notes like “(no change)” are no longer part of the answer."
- `fmwvl83kw79ds`: "When the English “you” could be formal or informal, the informal form now counts too."
- `fmwoe0rd64jbh`: "Starting with él now counts even when you type it without the accent."
- `fmwladedru680`: "Contractions typed without the apostrophe, like wouldnt, now count."
- `fmwjowbhzbluk`: "“I lived for two years in Guadalajara” now counts."

Left open: fmwplin98p0qc (listening, R-75), fmwplez30rpbm (tutor in Claude, R-76).

## Release notes

- **Title:** Clearer verb questions
- **Notes:**
  - Verb form questions now show the rest of the phrase around the gap (tú ___ leído), so you always know which verb they want. Notes like “(no change)” are no longer part of the answer.
  - Fairer answer checking: contractions without the apostrophe (dont, wouldnt) count, so does él or tú typed without its accent, and where the English “you” could be formal or informal, both forms count.

## Verification plan

- Commands: `npm test` (FAIL 0; 30-minute timeout, output in `flow/shots/test.log`), `node dev/flow.js guard` (no STOP, no FIX), `node design/pictures/tools.js check` (ok).
- Screens (`node dev/flow.js shots --out flow/shots/2026-11-25/after`, 412px, light and dark, then again with `--width 360`):
  - `--lang es --steps "js:beginSession('forms','es',[formEx(getLesson('es-9-1'), formDrills(getLesson('es-9-1')).find(d => d.label === 'tú'))]);wait:900;shot:form-es-9-1;reload;wait:600;js:beginSession('forms','es',[formEx(getLesson('es-33-1'), formDrills(getLesson('es-33-1')).find(d => d.label === 'ellos/ustedes'))]);wait:900;shot:form-es-33-1;reload;wait:600;js:beginSession('forms','es',[formEx(getLesson('es-25-2'), formDrills(getLesson('es-25-2')).find(d => d.label === 'tú'))]);wait:900;click:estás;wait:500;shot:form-es-25-2-mc;reload;wait:600;js:beginSession('forms','es',[formEx(getLesson('es-8-2'), formDrills(getLesson('es-8-2')).find(d => d.label === 'nosotros'))]);wait:900;shot:form-es-8-2"`
  - `--lang it --steps "js:beginSession('forms','it',[formEx(getLesson('it-25-1'), formDrills(getLesson('it-25-1'))[1])]);wait:900;shot:form-it-25-1"`
  - Compare with `flow/shots/2026-11-25/before/light-es-form-es-9-1.png`: the "after" shows "tú ___ terminado"; es-33-1 shows "ellos/ustedes ___ a reservar" (it may wrap; no sideways scroll); es-8-2 shows "nosotros …" with no gap.
- Spot checks for the reviewer: in jsdom, `evaluate()` a typed es-9-1 form question with `has`, `has terminado` and `ha`; type `El renunció porque el sueldo era muy bajo.` and `If I were you, I wouldnt do it` into their lessons' typed questions; read the WP2 diff side by side in the three languages (each alternate is the informal twin of its formal sentence and nothing else changed); confirm the formal-register lessons listed in WP2 were left alone.

## Risks and rollback

- A form question that names too much: if a table's shared ending were the verb being taught, the answer would shrink to a pronoun. The scan on `main` found none (all 26 framed tables end in a participle, gerund, infinitive, separable prefix or fixed words); the course-wide test guards the opposite case.
- Accepting a wrong answer: `CONTR_BARE` leaves out every bare form that is a word of its own; the él/tú rule only drops the learner's first word, never the answer's, and only in Spanish. A wrong pronoun with the right verb ("El hablas") is already accepted today when typed with its accent; this keeps that behavior.
- Informal alternates make no answer wrong that was right; they add recorded lines only.
- Rollback: `git revert` the release commit on `main`, bump to 4.55.1, republish, set `latest` in both homes. No saved data changes (no schema step), so nothing about progress needs undoing.

## Outcome

- **Shipped:** 4.55.0 on 2026-11-29 (WP1, WP2-es, WP2-de, WP2-it, integration; reviewer SHIP first round; release-note wording smoothed per the reviewer) | **Dropped:** none | **Escalated:** none
- **Notes for the next cycle:** 15 web notes thanked. 61 voice lines (de 29, es 22, it 10) unrecorded: this environment's `dev/voices.js` failed with "fetch failed", handed to a one-off Parlance voices task. Four agents running `npm test` at once in one 8 GB container got OOM-killed repeatedly: stagger test runs of parallel packages. Reviewer suggestions are roadmap R-78 to R-80.
