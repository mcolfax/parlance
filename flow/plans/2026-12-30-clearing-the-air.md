# Clearing the air: a C1 unit for hard conversations, and tip tables that fit the phone

- **Cycle:** 2026-12-30
- **Status:** shipped (4.59.0)
- **Release:** 4.59.0 (minor: new content and a layout fix)
- **Base:** `main` at 15a5190 (4.58.0)
- **Proposals built:** none. There are no open learner notes and no pending proposals. Matt’s approved pfmwm305wk (birds v2) is his own Red program with its own review gates, so it isn’t planned here.
- **Roadmap items:** R-87, R-88, R-89, and new rows R-91 (unit 49) and R-92 (tables at 412px)

## Why this, why now

**Tables cut off on Matt’s phone.** On 2026-12-30 I measured every tip table in the course in Chrome at phone size: 29 tables are wider than the card at **412px**, Matt’s width, and 89 at 360px. The rightmost column is simply cut off. Nothing says the table scrolls sideways. Examples: `flow/shots/2026-12-30/before-412/light-es-es-34-1-table.png` (the *ser* and *terminar* columns of the conditional and the subjunctive show only “se” and “tern”), `dark-es-es-18-2-table.png` (*decir* cut to “d”), and `flow/shots/2026-12-30/before-360/light-de-de-48-1-table.png` (the example column clipped mid-word). Most of them are Spanish verb tables, the ones a learner most needs to read whole. WP2 fixes all of them without touching a token. A prototype of exactly the code in WP2 brought both counts to 0. This also covers R-89. R-88 rides along as a guard check because WP1 adds glossary entries, and 4.58.0 showed that a new glossary key can quietly change what a word means in older lessons.

**Content.** C1 and C2 are the smallest levels, with 28 lessons each. The course has no unit about personal conflict at C1. B2 has *Relationships* (19-3) and *Conflict at work* (34-3), and this unit avoids their words: every word below was checked against all three courses and is new, except *la fiducia*, which has the same meaning there. Unit 49 adds four C1 lessons per language (C1 28 → 32), each on a grammar idea that I checked on 2026-12-30 against every tip title, body, example and table in the three languages. None is the focus of an existing tip:
- *not until*: erst, wenn / erst als; no … hasta que, no fue sino hasta que; non … finché non, solo quando.
- *mixed conditionals*, where a past “if” has a present result or the other way round: hätte … wären jetzt; si hubiera …, ahora estaríamos; se avessi …, adesso saremmo.
- *let it happen*: lassen with the double infinitive and sich gefallen lassen; dejar que / permitir que + subjunctive; lasciare che / permettere che + congiuntivo.
- *should it happen*: Sollte … (no wenn); si llegara(s) a, en caso de que; se dovesse/dovessi, nel caso in cui.

R-87 (doubled “to X|X” meanings in Spanish units 47–48) rides on the Spanish package. Three packages and 4 new lessons per language (the cap is 8). Small on purpose.

## Gate

| Package | Zone | Why | Extra checks (Amber) |
|---|---|---|---|
| WP1 (de, es, it) | Green | POLICY “New content in the existing shape: new units, lessons and stories added to all three languages in the same release, with new ids”: unit 49 (`xx-49-1` … `xx-49-4`, the snapshot’s next free unit) in all three languages. **On “48 units”:** CLAUDE.md and ARCHITECTURE describe the current shape, not a cap. POLICY’s Green line names new units explicitly, the line in CLAUDE.md was updated 47 → 48 in 4.58.0’s integration, and ARCHITECTURE’s “30–48” is the list of unit numbers that keeps a new *language* in step. The rule that matters is that all three languages keep the same shape, which this release does (49/196/12 each). R-87 deletes repeated English meanings only, and R-89 moves the bold in one de-48-1 table cell. Neither changes any word or sentence text, so no review-card key changes (“Fixes to existing content that keep every review-card key”) | — |
| WP2 | Green | POLICY “UX and UI polish inside the Selva look: layout, spacing … using existing tokens”: `js/ui/runner.js` and `styles/components.css` with the existing `--type-small` token, no token changed, no copy, no saved state. Part B adds one **NOTE** to `node dev/flow.js guard`. `dev/flow.js` is not on POLICY’s Red automation list (GitHub Actions, the scheduled tasks, POLICY.md, policy.json) or on the guard’s STOP paths, and the check only makes the guard stricter. If the gate reads `dev/flow.js` as “the automation itself”, drop Part B alone: Part A stands on its own | — |
| WP3 | Green | POLICY “word pictures drawn in code (`PICS`)” for unit 49’s words; no Recraft | — |

Nothing in this plan is Red. No question for Matt.

## Work packages

**Order and parallelism.** WP1-de, WP1-es, WP1-it and WP2 run at the same time in four worktrees. Their files don’t overlap (see each “Owns”). The integration step merges them. WP3 runs after the integration step. Voices come last: the orchestrator’s voice step or the **Parlance voices** task records them. Until then the new lines use the device’s voice.

**Running the tests (every package, the integration step and the verifier; R-79).** The suite takes about 2–3 minutes when it runs in four processes with the machine to itself. In this 8 GB container, parallel runs get OOM-killed, so every run here goes in **one process** (`--serial`, which takes longer) behind a **shared lock**, so the agents take turns. Give it a 15-minute limit, run it in the background, and write the log to `flow/shots/test.log` in your worktree. Never run `npm test` any other way. If `node_modules` is missing in a worktree, link it first: `ln -s /home/claude/parlance/node_modules node_modules`.

```sh
mkdir -p flow/shots && (flock /tmp/parlance-npm-test.lock timeout 900 env NODE_OPTIONS=--max-old-space-size=6144 npm test -- --serial > flow/shots/test.log 2>&1; echo "exit $?" >> flow/shots/test.log) > /dev/null 2>&1 &
# then, every 3–4 minutes, until the last line is "exit <n>":
sleep 200; tail -5 flow/shots/test.log
```

The run may wait for another agent’s run before it starts. When it ends, read the failures with `grep -n "FAIL" flow/shots/test.log | head -40`. `exit 124` means the 15-minute limit cut it off: run it once more, and if that is cut off too, report it.

### WP1 — Unit 49 “Conflict & making up” (C1), in German, Spanish and Italian, plus R-87 and R-89

- **Agent:** parlance-content, one per language (WP1-de, WP1-es, WP1-it)
- **Model:** sonnet
- **Runs:** first, the three in parallel worktrees, in parallel with WP2
- **Owns (may edit):**
  - `content/<lang>-9-more.js`: the header comment (line 2), a new statement appended after the file’s last line `]));`, and, **es only**, the R-87 lines below; **de only**, the R-89 cell below.
  - `content/glossary.js`: one new block of your language only, at your anchor (no other line):
    - **de:** directly below the German unit-48 block, i.e. directly above the line `/* units 45–46 (4.51.0) */` that comes right before `Object.assign(LESSON_GLOSS.es, {` (today line 589).
    - **es:** directly below the Spanish unit-48 block, i.e. directly above the first `Object.assign(LESSON_GLOSS.it, {` after the line `/* unit 48 (4.58.0) */` that heads the Spanish block (today line 618).
    - **it:** at the very end of the file, after the Italian unit-48 block.
    - Each block is `/* unit 49 (4.59.0) */` on its own line, then `Object.assign(LESSON_GLOSS.<lang>, { … });`.
- **Reads first:** `CLAUDE.md`; `.claude/agents/parlance-content.md`; your language’s unit 48 at the end of `content/<lang>-9-more.js` (the newest model: lesson shape, how many English variants to give); your language’s unit 43 (`<lang>-43-*`, C1) in `content/<lang>-8-more.js` for C1 tone.
- **Must not touch:** `index.html`, `js/` (including `js/config.js` and `js/core/art.js`), `dev/`, docs, picture files, `styles/`, any content file or line not listed above, other languages’ glossary blocks.

**Spec.**

*File.* Change the header comment to `/* <Language>: C2 units 45 (the mind) and 46 (climate & the planet); B1 unit 47 (getting things done); B2 unit 48 (consumer life); C1 unit 49 (conflict & making up) */` (`German`, `Spanish`, `Italian`). After the last `]));`, add one blank line and:

```js
COURSE_SRC.<lang>.push(
U('Conflict & making up', 'C1', [
  L('<lang>-49-1', 'Clearing the air', T(…), [vocab], [sentences], [blanks]),
  L('<lang>-49-2', 'Saying sorry', …),
  L('<lang>-49-3', 'Setting boundaries', …),
  L('<lang>-49-4', 'Advice for a friend', …)
]));
```

The course sorts units by level and keeps file order inside a level, so this unit becomes the last C1 unit, after “News & media”, with nothing else changed. `LANG_FILES` and `index.html` already load `9-more`.

*Every lesson* has exactly the 8 vocab items below: text, gender (third field, only where given) and first English meaning as given, with any other meanings after a `|` exactly as given. It has exactly 5 sentences, in this order, with the target text given (add only the alternatives listed) and the first English meaning given. Add the natural English variants a learner might type after a `|`: contractions and full forms (*won’t / will not*, *I’m / I am*), *until / till*, *apologizes / apologises*, *realized / realised*, *behavior / behaviour*, and the variants named in the list. It has exactly 3 blanks as below, right option first, with the English given. The tip is `T(title, body, examples, tables)` with the title, body, three examples and one table **exactly as written below**. Every table has a head, so no new form drill appears. Use the typographic apostrophe ’ everywhere. In es and it, the alternatives listed give the feminine twin where the speaker’s gender shows.

*Which “you”.* Every sentence below that has *you* in its English uses the informal you (du, tú, tu, or its verb form), so none gets a third field. If you add an English variant with *you*, it must fit that informal answer.

*Glossary.* Add a `LESSON_GLOSS` entry **only** for a word the suite lists as having no meaning for `^<lang>-49-`. Never add a key for a word that already has a meaning. A new key can change what that word means in older lessons (4.58.0’s *camino*), and the guard now reports that (WP2 Part B).

---

**xx-49-1 `Clearing the air`**: *not until*.

*German*
- Title: `erst, wenn: not until`
- Body: `German says “not until” with **erst** and no nicht. For something that hasn’t happened yet, use **erst, wenn**: Ich rede **erst** wieder mit ihm, **wenn** er sich entschuldigt. For one moment in the past, use **erst als**: **Erst als** sie weinte, habe ich es verstanden. With a time, **erst** is enough: Er hat sich **erst** gestern gemeldet.`
- Examples: `['Ich rede erst wieder mit ihm, wenn er sich entschuldigt.', 'I won’t talk to him again until he apologizes.']`, `['Erst als sie weinte, habe ich es verstanden.', 'It wasn’t until she cried that I understood.']`, `['Er hat sich erst gestern gemeldet.', 'He didn’t get in touch until yesterday.']`
- Table: `['Not until', ['When', 'German', 'Example'], [['later, or again and again', '**erst, wenn**', '**erst**, **wenn** er anruft'], ['one moment in the past', '**erst als**', '**erst als** sie weinte'], ['with a time', '**erst**', '**erst** gestern']]]`
- Vocab: `['sich aussprechen', 'to clear the air|to talk things through']`, `['der Streit', 'argument|quarrel', 'm']`, `['einlenken', 'to give in|to back down']`, `['gekränkt', 'hurt|offended']`, `['schmollen', 'to sulk']`, `['nachtragend', 'resentful|unforgiving']`, `['sich melden', 'to get in touch']`, `['versöhnlich', 'conciliatory']`
- Blanks: `['Ich rede ___ wieder mit ihm, wenn er sich entschuldigt. (not until)', 'erst|nicht|noch', 'I won’t talk to him again until he apologizes.']`, `['___ als sie weinte, habe ich es verstanden. (Not until)', 'Erst|Bis|Nicht', 'It wasn’t until she cried that I understood.']`, `['Erst ___ wir uns ausgesprochen hatten, wurde mir alles klar. (when, one moment in the past)', 'als|wenn|wann', 'It wasn’t until we had cleared the air that everything became clear to me.']`

*Spanish*
- Title: `no … hasta que: not until`
- Body: `Spanish says “not until” with **no** before the verb and **hasta que** before the moment: **No** le vuelvo a hablar **hasta que** se disculpe. About the future, hasta que takes the subjunctive (se **disculpe**); about the past, the preterite: **No** entendí nada **hasta que** hablamos. To stress it, say **No fue sino hasta que** …: **No fue sino hasta que** hablamos que lo entendí todo. In Mexico, hasta often carries the no by itself: **Abren hasta las diez** can mean “they don’t open until ten”.`
- Examples: `['No le vuelvo a hablar hasta que se disculpe.', 'I won’t talk to him again until he apologizes.']`, `['No fue sino hasta que hablamos que lo entendí todo.', 'It wasn’t until we talked that I understood it all.']`, `['No me escribió hasta una semana después.', 'She didn’t write to me until a week later.']`
- Table: `['Not until', ['When', 'Spanish', 'Example'], [['the future', '**no** … **hasta que** + subjunctive', 'hasta que se **disculpe**'], ['the past', '**no** … **hasta que** + preterite', 'hasta que **hablamos**'], ['with a time', '**no** … **hasta**', 'hasta una semana después'], ['to stress it', '**no fue sino hasta que**', '**No fue sino hasta que** hablamos …']]]`
- Vocab: `['aclarar las cosas', 'to clear the air|to clear things up']`, `['la discusión', 'argument|quarrel', 'f']`, `['dar el brazo a torcer', 'to give in|to back down']`, `['dolido', 'hurt']`, `['la ley del hielo', 'silent treatment', 'f']` (with the gender field, “the silent treatment” is accepted on its own), `['rencoroso', 'resentful|unforgiving']`, `['comunicarse', 'to get in touch']`, `['conciliador', 'conciliatory']`
- Blanks: `['No le vuelvo a hablar ___ que se disculpe. (until)', 'hasta|antes|desde', 'I won’t talk to him again until he apologizes.']`, `['No le vuelvo a hablar hasta que se ___. (apologizes)', 'disculpe|disculpa|disculpó', 'I won’t talk to him again until he apologizes.']`, `['No fue ___ hasta que hablamos que lo entendí todo. (it wasn’t … until)', 'sino|si no|pero', 'It wasn’t until we talked that I understood it all.']`

*Italian*
- Title: `non … finché non: not until`
- Body: `Italian says “not until” with **non** … **finché non**. The second non doesn’t make it negative twice; it belongs to the phrase: **Non** gli parlo più **finché non** si scusa. For later, finché non can also take the future: finché non si **scuserà**. For one moment in the past, say **solo quando** (only when): **Solo quando** ci siamo chiariti ho capito. With a time, **solo** is enough: Si è fatta sentire **solo** una settimana dopo.`
- Examples: `['Non gli parlo più finché non si scusa.', 'I won’t talk to him again until he apologizes.']`, `['Solo quando ci siamo chiariti ho capito che era un malinteso.', 'It wasn’t until we cleared the air that I realized it was a misunderstanding.']`, `['Si è fatta sentire solo una settimana dopo.', 'She didn’t get in touch until a week later.']`
- Table: `['Not until', ['When', 'Italian', 'Example'], [['now or later', '**non** … **finché non**', '**finché non** si scusa'], ['one moment in the past', '**solo quando**', '**solo quando** ci siamo chiariti'], ['with a time', '**solo**', '**solo** una settimana dopo']]]`
- Vocab: `['chiarirsi', 'to clear the air|to clear things up']`, `['la lite', 'argument|quarrel', 'f']`, `['cedere', 'to give in|to back down']`, `['amareggiato', 'hurt|bitter']`, `['tenere il muso', 'to sulk']`, `['rancoroso', 'resentful|unforgiving']`, `['farsi sentire', 'to get in touch']`, `['conciliante', 'conciliatory']`
- Blanks: `['Non gli parlo più finché ___ si scusa. (until)', 'non|mai|ne', 'I won’t talk to him again until he apologizes.']`, `['___ quando ci siamo chiariti ho capito tutto. (Only)', 'Solo|Mai|Finché', 'It wasn’t until we cleared the air that I understood everything.']`, `['Si è fatta sentire ___ una settimana dopo. (not until)', 'solo|finché|non', 'She didn’t get in touch until a week later.']`

*Sentences (5, in this order):*
1. *I won’t talk to him again until he apologizes.* de `Ich rede erst wieder mit ihm, wenn er sich entschuldigt.` · es `No le vuelvo a hablar hasta que se disculpe.` · it `Non gli parlo più finché non si scusa.`
2. *It wasn’t until we cleared the air that I realized it was a misunderstanding.* de `Erst als wir uns ausgesprochen hatten, wurde mir klar, dass es ein Missverständnis war.` · es `No fue sino hasta que aclaramos las cosas que me di cuenta de que era un malentendido.` · it `Solo quando ci siamo chiariti ho capito che era un malinteso.` (variants: *talked it through*, *cleared things up*, *Not until we … did I realize …*)
3. *She didn’t get in touch until a week later.* de `Sie hat sich erst eine Woche später gemeldet.` · es `No se comunicó conmigo hasta una semana después.` (variant: *She didn’t get in touch with me until a week later.*) · it `Si è fatta sentire solo una settimana dopo.`
4. *One of us has to give in, or the argument will never end.* de `Einer von uns muss einlenken, sonst hört der Streit nie auf.` · es `Uno de los dos tiene que dar el brazo a torcer, o la discusión nunca va a terminar.` · it `Uno dei due deve cedere, altrimenti la lite non finirà mai.` (variants: *back down*, *otherwise*, *will never stop*)
5. *I’m not resentful, but I was really hurt.* de `Ich bin nicht nachtragend, aber ich war wirklich gekränkt.` · es `No soy rencoroso, pero me sentí muy dolido.` (alt `No soy rencorosa, pero me sentí muy dolida.`) · it `Non sono rancoroso, ma ero davvero amareggiato.` (alt `Non sono rancorosa, ma ero davvero amareggiata.`) (variants: *I don’t hold grudges, but …*, *very hurt*)

---

**xx-49-2 `Saying sorry`**: mixed conditionals.

*German*
- Title: `Mixed conditionals: hätte …, wäre jetzt …`
- Body: `When a past choice still shapes the present, mix the times. The wenn-clause looks back with **hätte** or **wäre** + participle, and the main clause is about now: Wenn ich dir **zugehört hätte**, **wären** wir jetzt nicht so wütend. It also works the other way round, when something true now explains the past: Wenn ich nicht so stur **wäre**, **hätte** ich mich längst **entschuldigt**. Words like **jetzt**, **heute** and **längst** show which half is which.`
- Examples: `['Wenn ich dir zugehört hätte, wären wir jetzt nicht so wütend.', 'If I had listened to you, we wouldn’t be so angry now.']`, `['Wenn ich nicht so stur wäre, hätte ich mich längst entschuldigt.', 'If I weren’t so stubborn, I would have apologized long ago.']`, `['Wenn du nichts gesagt hättest, wüsste ich es heute nicht.', 'If you hadn’t said anything, I wouldn’t know today.']`
- Table: `['Mixing past and present', ['Which half looks back', 'German'], [['the wenn-clause', 'Wenn ich **zugehört hätte**, **wären** wir jetzt nicht wütend.'], ['the main clause', 'Wenn ich nicht so stur **wäre**, **hätte** ich mich **entschuldigt**.']]]`
- Vocab: `['die Entschuldigung', 'apology', 'f']`, `['die Reue', 'remorse|regret', 'f']`, `['stur', 'stubborn']`, `['zugeben', 'to admit']`, `['die Schuld', 'blame|fault|guilt', 'f']`, `['beleidigt', 'offended|insulted']`, `['verzeihen', 'to forgive']`, `['wiedergutmachen', 'to make amends|to make up for']`
- Blanks: `['Wenn ich dir zugehört ___, wären wir jetzt nicht so wütend. (had)', 'hätte|wäre|habe', 'If I had listened to you, we wouldn’t be so angry now.']`, `['Wenn ich nicht so stur ___, hätte ich mich längst entschuldigt. (were)', 'wäre|hätte|war', 'If I weren’t so stubborn, I would have apologized long ago.']`, `['Wenn du mir damals verziehen hättest, ___ wir heute noch Freunde. (would be)', 'wären|hätten|waren', 'If you had forgiven me back then, we would still be friends today.']`

*Spanish*
- Title: `Mixed conditionals: si hubiera …, ahora …`
- Body: `When a past choice still shapes the present, mix the tenses. The si-part looks back with **hubiera** + participle, and the result is about now, in the **conditional**: Si te **hubiera escuchado**, ahora no **estaríamos** tan enojados. It also works the other way round, when something true now explains the past: Si no **fuera** tan terco, me **habría disculpado** hace mucho. Words like **ahora**, **hoy** and **hace mucho** show which half is which.`
- Examples: `['Si te hubiera escuchado, ahora no estaríamos tan enojados.', 'If I had listened to you, we wouldn’t be so angry now.']`, `['Si no fuera tan terco, me habría disculpado hace mucho.', 'If I weren’t so stubborn, I would have apologized long ago.']`, `['Si no me lo hubieras dicho, hoy no lo sabría.', 'If you hadn’t told me, I wouldn’t know today.']`
- Table: `['Mixing past and present', ['Which half looks back', 'Spanish'], [['the si-part', 'Si te **hubiera escuchado**, ahora no **estaríamos** enojados.'], ['the result', 'Si no **fuera** tan terco, me **habría disculpado**.']]]`
- Vocab: `['pedir perdón', 'to apologize|to say sorry']`, `['el remordimiento', 'remorse|regret', 'm']`, `['terco', 'stubborn']`, `['reconocer', 'to admit|to acknowledge']`, `['la culpa', 'blame|fault', 'f']`, `['ofendido', 'offended']`, `['perdonar', 'to forgive']`, `['reparar el daño', 'to make amends']`
- Blanks: `['Si te ___ escuchado, ahora no estaríamos tan enojados. (had)', 'hubiera|habría|había', 'If I had listened to you, we wouldn’t be so angry now.']`, `['Si no ___ tan terco, me habría disculpado hace mucho. (were)', 'fuera|sería|era', 'If I weren’t so stubborn, I would have apologized long ago.']`, `['Si me hubieras perdonado, hoy ___ siendo amigos. (we would still be)', 'seguiríamos|seguimos|siguiéramos', 'If you had forgiven me, we would still be friends today.']`

*Italian*
- Title: `Mixed conditionals: se avessi …, adesso …`
- Body: `When a past choice still shapes the present, mix the tenses. The se-part looks back with the **congiuntivo trapassato**, and the result is about now, in the **condizionale presente**: Se ti **avessi ascoltato**, adesso non **saremmo** così arrabbiati. It also works the other way round, when something true now explains the past: Se non **fossi** così testardo, mi **sarei scusato** da tempo. Words like **adesso**, **oggi** and **da tempo** show which half is which.`
- Examples: `['Se ti avessi ascoltato, adesso non saremmo così arrabbiati.', 'If I had listened to you, we wouldn’t be so angry now.']`, `['Se non fossi così testardo, mi sarei scusato da tempo.', 'If I weren’t so stubborn, I would have apologized long ago.']`, `['Se non me l’avessi detto, oggi non lo saprei.', 'If you hadn’t told me, I wouldn’t know today.']`
- Table: `['Mixing past and present', ['Which half looks back', 'Italian'], [['the se-part', 'Se ti **avessi ascoltato**, adesso non **saremmo** arrabbiati.'], ['the result', 'Se non **fossi** così testardo, mi **sarei scusato**.']]]`
- Vocab: `['le scuse', 'apology|apologies', 'pl']`, `['il rimorso', 'remorse|regret', 'm']`, `['testardo', 'stubborn']`, `['riconoscere', 'to admit|to acknowledge']`, `['il torto', 'wrong|fault', 'm']`, `['offeso', 'offended']`, `['perdonare', 'to forgive']`, `['fare pace', 'to make up']`
- Blanks: `['Se ti ___ ascoltato, adesso non saremmo così arrabbiati. (had)', 'avessi|avrei|avevo', 'If I had listened to you, we wouldn’t be so angry now.']`, `['Se non ___ così testardo, mi sarei scusato da tempo. (were)', 'fossi|sarei|ero', 'If I weren’t so stubborn, I would have apologized long ago.']`, `['Se mi avessi perdonato allora, oggi ___ ancora amici. (we would be)', 'saremmo|saremo|fossimo', 'If you had forgiven me back then, we would still be friends today.']`

*Sentences:*
1. *If I had listened to you, we wouldn’t be so angry now.* de `Wenn ich dir zugehört hätte, wären wir jetzt nicht so wütend.` · es `Si te hubiera escuchado, ahora no estaríamos tan enojados.` · it `Se ti avessi ascoltato, adesso non saremmo così arrabbiati.`
2. *If I weren’t so stubborn, I would have apologized long ago.* de `Wenn ich nicht so stur wäre, hätte ich mich längst entschuldigt.` · es `Si no fuera tan terco, me habría disculpado hace mucho.` (alt `Si no fuera tan terca, me habría disculpado hace mucho.`) · it `Se non fossi così testardo, mi sarei scusato da tempo.` (alt `Se non fossi così testarda, mi sarei scusata da tempo.`) (variants: *wasn’t so stubborn*, *I’d have apologized*, *a long time ago*)
3. de and es: *I admit it was my fault, and I’m sorry.* de `Ich gebe zu, dass es meine Schuld war, und es tut mir leid.` · es `Reconozco que fue mi culpa y lo siento.` · it: *I admit I was wrong, and I’m sorry.* `Riconosco di aver avuto torto e mi dispiace.`
4. *If you had forgiven me back then, we would still be friends today.* de `Wenn du mir damals verziehen hättest, wären wir heute noch Freunde.` · es `Si me hubieras perdonado en aquel entonces, hoy seguiríamos siendo amigos.` · it `Se mi avessi perdonato allora, oggi saremmo ancora amici.` (variants: *at the time*, *we’d still be friends*)
5. de and es: *I want to make amends, but she’s still offended.* de `Ich will es wiedergutmachen, aber sie ist immer noch beleidigt.` · es `Quiero reparar el daño, pero ella sigue ofendida.` · it: *We made up, but she’s still a little offended.* `Abbiamo fatto pace, ma lei è ancora un po’ offesa.`

---

**xx-49-3 `Setting boundaries`**: letting something happen, or not.

*German*
- Title: `lassen: let, and two infinitives`
- Body: `**lassen** + infinitive means “let”: **Lass** mich bitte **ausreden**. In the Perfekt, lassen stays an infinitive, so two infinitives stand at the end: Er **hat** mich nie **ausreden lassen**, not gelassen. **sich etwas gefallen lassen** means “to put up with something”: Das **lasse** ich mir nicht mehr **gefallen**. **In diesem Ton lasse ich nicht mit mir reden** means “I won’t be spoken to in that tone”.`
- Examples: `['Lass mich bitte ausreden.', 'Please let me finish.']`, `['Er hat mich nie ausreden lassen.', 'He never let me finish.']`, `['Das lasse ich mir nicht mehr gefallen.', 'I won’t put up with that anymore.']`
- Table: `['lassen: let', ['English', 'German'], [['He doesn’t let me finish.', 'Er **lässt** mich nicht ausreden.'], ['He didn’t let me finish.', 'Er **hat** mich nicht ausreden **lassen**.'], ['I won’t put up with that.', 'Das **lasse** ich mir nicht **gefallen**.']]]`
- Vocab: `['die Grenze', 'boundary|limit', 'f']`, `['respektieren', 'to respect']`, `['unterbrechen', 'to interrupt']`, `['anschreien', 'to shout at|to yell at']`, `['sich gefallen lassen', 'to put up with']`, `['der Ton', 'tone', 'm']`, `['übergriffig', 'overbearing|intrusive']`, `['ablehnen', 'to turn down|to refuse']`
- Blanks: `['Er hat mich nie ausreden ___. (let)', 'lassen|gelassen|lässt', 'He never let me finish.']`, `['Das lasse ich mir nicht mehr ___. (put up with)', 'gefallen|gefällt|gefiel', 'I won’t put up with that anymore.']`, `['___ mich bitte ausreden. (Let)', 'Lass|Lässt|Lassen', 'Please let me finish.']`

*Spanish*
- Title: `dejar que and permitir que: letting it happen`
- Body: `**dejar** + infinitive means “let”: **Déjame terminar**, por favor. When someone else does the action, use **dejar que** + subjunctive: No **dejes que** te **hable** así. **permitir que** works the same way and sounds firmer: No voy a **permitir que** me **grites**. After a past verb, the subjunctive moves to the past too: No **permitió que habláramos**.`
- Examples: `['Déjame terminar, por favor.', 'Please let me finish.']`, `['Nunca me dejó terminar.', 'He never let me finish.']`, `['No voy a permitir que me hables así.', 'I won’t let you talk to me like that.']`
- Table: `['Letting it happen', ['Pattern', 'Spanish'], [['let + infinitive', '**Déjame terminar**.'], ['let someone + subjunctive', 'No **dejes que** te **hable** así.'], ['allow, firmer', 'No voy a **permitir que** me **grites**.'], ['in the past', 'No **permitió que habláramos**.']]]`
- Vocab: `['el límite', 'boundary|limit', 'm']`, `['respetar', 'to respect']`, `['interrumpir', 'to interrupt']`, `['gritar', 'to shout|to yell']`, `['aguantar', 'to put up with']`, `['la falta de respeto', 'disrespect|lack of respect', 'f']`, `['desconsiderado', 'inconsiderate|thoughtless']`, `['rechazar', 'to turn down|to refuse']`
- Blanks: `['No voy a permitir que me ___ en ese tono. (you talk)', 'hables|hablas|hablarás', 'I won’t let you talk to me in that tone.']`, `['Nunca me ___ terminar. (he let)', 'dejó|dejara|dejado', 'He never let me finish.']`, `['No dejes que te ___ así. (he talks)', 'hable|habla|hablará', 'Don’t let him talk to you like that.']`

*Italian*
- Title: `lasciare che and permettere che: letting it happen`
- Body: `**lasciare** + infinitive means “let”: **Lasciami finire**, per favore. When someone else does the action, use **lasciare che** + congiuntivo: Non **lasciare che** ti **parli** così. **permettere che** works the same way and sounds firmer: Non **permetto che** tu mi **parli** così. **sopportare** means “to put up with”: Non lo **sopporto** più.`
- Examples: `['Lasciami finire, per favore.', 'Please let me finish.']`, `['Non mi ha mai lasciato finire.', 'He never let me finish.']`, `['Non permetto che tu mi parli così.', 'I won’t let you talk to me like that.']`
- Table: `['Letting it happen', ['Pattern', 'Italian'], [['let + infinitive', '**Lasciami finire**.'], ['let someone + congiuntivo', 'Non **lasciare che** ti **parli** così.'], ['allow, firmer', 'Non **permetto che** tu mi **parli** così.'], ['put up with', 'Non lo **sopporto** più.']]]`
- Vocab: `['il limite', 'boundary|limit', 'm']`, `['rispettare', 'to respect']`, `['interrompere', 'to interrupt']`, `['urlare', 'to shout|to yell']`, `['sopportare', 'to put up with']`, `['il tono', 'tone', 'm']`, `['sgarbato', 'rude']`, `['rifiutare', 'to turn down|to refuse']`
- Blanks: `['Non permetto che tu mi ___ con quel tono. (talk)', 'parli|parla|parlerai', 'I won’t let you talk to me in that tone.']`, `['Non mi ha mai lasciato ___. (finish)', 'finire|finito|finisco', 'He never let me finish.']`, `['Non ___ che ti parli così. (let, don’t)', 'lasciare|lasciato|lasciando', 'Don’t let him talk to you like that.']`

*Sentences:*
1. *Please let me finish; you keep interrupting me.* de `Lass mich bitte ausreden, du unterbrichst mich ständig.` · es `Déjame terminar, por favor; me interrumpes todo el tiempo.` · it `Lasciami finire, per favore: mi interrompi continuamente.` (variants: *Let me finish, please*, *you’re always interrupting me*)
2. *He never let me finish.* de `Er hat mich nie ausreden lassen.` · es `Nunca me dejó terminar.` · it `Non mi ha mai lasciato finire.` (alt `Non mi ha mai lasciata finire.`) (variant: *He never let me finish speaking.*)
3. de: *I won’t be spoken to in that tone.* `In diesem Ton lasse ich nicht mit mir reden.` (variants: *I won’t let anyone talk to me in that tone.*, *I will not be spoken to in that tone.*) · es: *I won’t let you talk to me in that tone.* `No voy a permitir que me hables en ese tono.` · it: *I won’t let you talk to me in that tone.* `Non permetto che tu mi parli con quel tono.`
4. de: *It’s important to set boundaries and to be able to say no.* `Es ist wichtig, Grenzen zu setzen und Nein sagen zu können.` · es and it: *It’s important to set boundaries and to know how to say no.* es `Es importante poner límites y saber decir que no.` · it `È importante porre dei limiti e saper dire di no.` (variants: *limits*, *set limits*, *be able to say no* in all three)
5. de: *I’ve put up with his overbearing behavior for too long.* `Ich habe mir sein übergriffiges Verhalten zu lange gefallen lassen.` · es: *I’ve put up with his inconsiderate attitude for too long.* `Ya aguanté demasiado tiempo su actitud desconsiderada.` · it: *I’ve put up with his rude behavior for too long.* `Ho sopportato troppo a lungo il suo comportamento sgarbato.` (variants: *I put up with*, *her* for *his*)

---

**xx-49-4 `Advice for a friend`**: *should it happen*.

*German*
- Title: `Sollte …: should it happen`
- Body: `For something that may or may not happen, you can start with **sollte** instead of wenn or falls. Sollte comes first, the other verb goes to the end, and the next clause starts with its verb: **Sollte** er dich **anrufen**, **geh** nicht ran. With du it is **solltest du**: **Solltest du** Hilfe **brauchen**, **ruf** mich an. It means the same as **falls** and sounds a little more careful: **Falls** er dich **anruft**, …`
- Examples: `['Sollte er dich anrufen, geh nicht ran.', 'Should he call you, don’t answer.']`, `['Solltest du Hilfe brauchen, ruf mich an.', 'Should you need help, call me.']`, `['Falls sie Schluss machen, sage ich dir sofort Bescheid.', 'If they break up, I’ll let you know right away.']`
- Table: `['If it should happen', ['German', 'Example'], [['**sollte** … verb last', '**Sollte** er dich **anrufen**, …'], ['**solltest du** … verb last', '**Solltest du** Hilfe **brauchen**, …'], ['the same with **falls**', '**Falls** er dich **anruft**, …']]]`
- Vocab: `['der Ratschlag', 'piece of advice|advice', 'm']`, `['raten', 'to advise']`, `['die Freundschaft', 'friendship', 'f']`, `['ehrlich', 'honest']`, `['das Vertrauen', 'trust', 'n']`, `['Schluss machen', 'to break up']`, `['die Eifersucht', 'jealousy', 'f']`, `['sich einmischen', 'to interfere|to get involved']`
- Blanks: `['___ er dich anrufen, geh nicht ran. (Should)', 'Sollte|Soll|Sollen', 'Should he call you, don’t answer.']`, `['Solltest du Hilfe ___, ruf mich an. (need)', 'brauchen|brauchst|gebraucht', 'Should you need help, call me.']`, `['Solltest du etwas brauchen, ___ mir Bescheid. (tell)', 'sag|sagst|sagen', 'Should you need anything, let me know.']`

*Spanish*
- Title: `si llegaras a, en caso de que: should it happen`
- Body: `For something that may or may not happen, say **si llegara a** + infinitive: **Si llegara a llamarte**, no le contestes. With tú it is **si llegaras a**: **Si llegaras a necesitar** algo, avísame. **en caso de que** + subjunctive means “in case” or “if”: **En caso de que** se **disculpe**, dale otra oportunidad.`
- Examples: `['Si llegara a llamarte, no le contestes.', 'Should he call you, don’t answer.']`, `['Si llegaras a necesitar ayuda, llámame.', 'Should you need help, call me.']`, `['En caso de que se disculpe, dale otra oportunidad.', 'If she apologizes, give her another chance.']`
- Table: `['If it should happen', ['Spanish', 'Example'], [['**si llegara a** + infinitive', '**Si llegara a llamarte**, …'], ['**si llegaras a** (tú)', '**Si llegaras a necesitar** ayuda, …'], ['**en caso de que** + subjunctive', '**En caso de que** se **disculpe**, …']]]`
- Vocab: `['aconsejar', 'to advise']`, `['el apoyo', 'support', 'm']`, `['la amistad', 'friendship', 'f']`, `['sincero', 'honest|sincere']`, `['la confianza', 'trust', 'f']`, `['terminar con', 'to break up with']`, `['los celos', 'jealousy', 'pl']`, `['meterse', 'to interfere|to get involved']`
- Blanks: `['Si ___ a llamarte, no le contestes. (he should happen)', 'llegara|llegaría|llegue', 'Should he call you, don’t answer.']`, `['Si llegaras a necesitar algo, ___. (let me know)', 'avísame|avisarme|avisándome', 'Should you need anything, let me know.']`, `['En caso de que se ___, dale otra oportunidad. (she apologizes)', 'disculpe|disculpa|disculpará', 'If she apologizes, give her another chance.']`

*Italian*
- Title: `se dovessi, nel caso in cui: should it happen`
- Body: `For something that may or may not happen, say **se dovesse** + infinitive: **Se dovesse chiamarti**, non rispondere. With tu it is **se dovessi**: **Se dovessi avere** bisogno di aiuto, chiamami. **nel caso in cui** + congiuntivo means “in case” or “if”: **Nel caso in cui** si **scusi**, dalle un’altra possibilità.`
- Examples: `['Se dovesse chiamarti, non rispondere.', 'Should he call you, don’t answer.']`, `['Se dovessi avere bisogno di aiuto, chiamami.', 'Should you need help, call me.']`, `['Nel caso in cui si scusi, dalle un’altra possibilità.', 'If she apologizes, give her another chance.']`
- Table: `['If it should happen', ['Italian', 'Example'], [['**se dovesse** + infinitive', '**Se dovesse chiamarti**, …'], ['**se dovessi** (tu)', '**Se dovessi avere** bisogno, …'], ['**nel caso in cui** + congiuntivo', '**Nel caso in cui** si **scusi**, …']]]`
- Vocab: `['avvisare', 'to let someone know']`, `['il sostegno', 'support', 'm']`, `['l’amicizia', 'friendship', 'f']`, `['sincero', 'honest|sincere']`, `['la fiducia', 'trust|confidence', 'f']`, `['lasciarsi', 'to break up|to split up']`, `['la gelosia', 'jealousy', 'f']`, `['immischiarsi', 'to interfere|to meddle']`
- Blanks: `['Se ___ chiamarti, non rispondere. (he should)', 'dovesse|dovrebbe|dovesti', 'Should he call you, don’t answer.']`, `['Se dovessi avere bisogno di qualcosa, ___. (let me know)', 'avvisami|avvisarmi|avvisandomi', 'Should you need anything, let me know.']`, `['Nel caso in cui si ___, ti avviso subito. (they break up)', 'lascino|lasciano|lasceranno', 'If they break up, I’ll let you know right away.']`

*Sentences:*
1. *Should he call you, don’t answer.* de `Sollte er dich anrufen, geh nicht ran.` · es `Si llegara a llamarte, no le contestes.` · it `Se dovesse chiamarti, non rispondere.` (variants: *If he calls you, don’t answer.*, *If he should call you, don’t pick up.*)
2. *Should you need anything, let me know.* de `Solltest du etwas brauchen, sag mir Bescheid.` · es `Si llegaras a necesitar algo, avísame.` · it `Se dovessi avere bisogno di qualcosa, avvisami.` (variant: *If you need anything, let me know.*)
3. *I don’t want to interfere, but be honest with her.* de `Ich will mich nicht einmischen, aber sei ehrlich zu ihr.` · es `No quiero meterme, pero sé sincero con ella.` (alt `No quiero meterme, pero sé sincera con ella.`) · it `Non voglio immischiarmi, ma sii sincero con lei.` (alt `Non voglio immischiarmi, ma sii sincera con lei.`) (variant: *get involved*)
4. *Jealousy ruined their friendship.* de `Die Eifersucht hat ihre Freundschaft zerstört.` · es `Los celos arruinaron su amistad.` · it `La gelosia ha rovinato la loro amicizia.` (variants: *has ruined*, *destroyed*)
5. *If they break up, I’ll let you know right away.* de `Falls sie Schluss machen, sage ich dir sofort Bescheid.` · es `En caso de que terminen, te aviso de inmediato.` · it `Nel caso in cui si lascino, ti avviso subito.` (variants: *In case they break up*, *I’ll tell you right away*, *immediately*)

Spanish is Latin American throughout: *ustedes*, never *vosotros*; *enojado*, *platicar* where natural, *la ley del hielo*. Italian uses *tu* with the friend, and every elision has ’ (*l’amicizia*, *un’altra*, *un po’*, *l’avessi*).

**R-87 (es only): doubled meanings in `content/es-9-more.js`.** In each vocab item below, delete the meanings listed and change nothing else on the line. `englishVariants()` already accepts a meaning without its “to”, so no answer that counts today stops counting.
- es-47-1 `reclamar`: delete `claim`.
- es-47-2 `llenar`: delete `fill in` and `fill out` (keep `to fill in`, `to fill out`). `firmar`: delete `sign`. `estacionar`: delete `park`.
- es-47-3 `abrir`: delete `open`. `bloquear`: delete `block`. `depositar`: delete `deposit`.
- es-47-4 `reiniciar`: delete `restart` and `reboot` (keep `to restart`, `to reboot`).
- es-48-1 `regresar`: delete `send back` and `return` (keep `to send back`, `to return`).
- Check from the repo root; it must print nothing:
  `node -e 'const fs=require("fs"),vm=require("vm");const c={LANG_IDS:["de","es","it"]};vm.createContext(c);vm.runInContext(fs.readFileSync("js/core/content.js","utf8").split("/* ----- assembled course")[0]+";this.S=COURSE_SRC",c);for(const f of fs.readdirSync("content"))if(/^(de|es|it)-.*\.js$/.test(f))vm.runInContext(fs.readFileSync("content/"+f,"utf8"),c);for(const l of ["de","es","it"])for(const u of c.S[l])for(const x of u.lessons)for(const it of [...x.vocab,...x.sentences]){const e=it.e.map(s=>s.trim().toLowerCase());if(e.some((s,i)=>e.slice(0,i).some(p=>p.startsWith("to ")&&p.slice(3)===s)))console.log(x.id,it.t)}'`

**R-89 (de only): one table cell in de-48-1.** In `content/de-9-more.js`, in the de-48-1 table row `['a separable verb', 'umge**tauscht**', 'dass ich ihn **umgetauscht** habe.']`, change `'umge**tauscht**'` to `'um**ge**tauscht'` (the *ge* goes between the prefix and the verb). Nothing else changes.

**Steps.**
1. Write the unit in `content/<lang>-9-more.js` as specified (header comment, then the new `COURSE_SRC.<lang>.push(…)`).
2. es: make the R-87 deletions and run the one-liner (it prints nothing). de: make the R-89 change.
3. Run the suite (the command at the top of “Work packages”). Add every word it lists as having no meaning for `^<lang>-49-` to your glossary block at your anchor, and nothing else.
4. Run it again until the only failure is `lesson count 580` (one language alone adds 4 lessons; the integration step sets the number).
5. `node dev/flow.js guard`: no FIX or STOP from your files.
6. Read your four lessons once more as a C1 learner would.
7. Commit in your worktree: `<Language> unit 49: conflict and making up (4 lessons)` (es adds `; doubled meanings`, de adds `; um-ge-tauscht`) with the attribution lines.

**Acceptance criteria:**
- [ ] `content/<lang>-9-more.js` has unit `Conflict & making up` (C1) with exactly `<lang>-49-1` `Clearing the air`, `<lang>-49-2` `Saying sorry`, `<lang>-49-3` `Setting boundaries`, `<lang>-49-4` `Advice for a friend`. Each has 8 vocab, 5 sentences and 3 blanks. Vocab texts, genders and meanings are exactly as above. Sentence texts are exactly as above, with alternatives only where listed. Tip titles, bodies, examples and tables and the blanks are exactly as above.
- [ ] The suite fails only on the lesson count and lists no word without a meaning for `<lang>-49-`.
- [ ] es: the R-87 one-liner prints nothing. de: the de-48-1 cell reads `um**ge**tauscht`.
- [ ] The guard shows no FIX or STOP caused by your files; es has no *vosotros* forms; it has no straight apostrophes.
- [ ] `git diff --stat` lists only `content/<lang>-9-more.js` and `content/glossary.js`, and the glossary diff is one block at your anchor.

**Stop and report if:** a listed word has no clear Latin American Spanish or standard Italian equivalent with the given meaning; a blank turns out to have two right options in context; a sentence can’t be taught without a word that isn’t taught by then and isn’t a common function word (the suite says “never asks a word before teaching it”); the suite fails on anything in another package’s files.

### WP2 — Tip tables that fit the phone (R-89, R-92), and tap meanings in the guard (R-88)

- **Agent:** parlance-builder
- **Model:** sonnet
- **Runs:** first, in parallel with WP1 (own worktree)
- **Owns (may edit):** `js/ui/runner.js` (`formsTable()` at lines 13–19, the teach branch of `nextEx()` at lines 187–191, and one new block at the very end of the file); `styles/components.css` (new rules directly after line 208, `.forms td b,.forms th b{…}`); `dev/test.js` (a new section 18 at the end of `laterSections()`, after section 17b’s closing brace and before the function’s own closing brace; nothing else); `dev/flow.js` (`facts()` and `guard()` only, Part B).
- **Reads first:** `formsTable()`, `RENDER.teach` (the bite branch, around line 439) and `nextEx()` in `js/ui/runner.js`; `swapBody()` and `openOverlay()` in `js/ui/shell.js`; `.forms*` in `styles/components.css` (lines 201–208); `--type-small` in `styles/tokens.css`; section 16 of `dev/test.js` (its own `makeDom` page, `Y.E(…)`) as the model; `facts()`, `loadApp()` and `guard()` in `dev/flow.js`; `glossLookup()` in `js/core/text.js`; `coreWord()` in `js/ui/shell.js`.
- **Must not touch:** `styles/tokens.css`, content files, `js/core/`, `index.html`, `js/config.js`, docs, anything under `flow/` except `flow/shots/`.

**Spec, Part A: tables that fit.**

*Before* (412px): 29 tip tables are wider than the card, and their last column is cut off with no sign that it scrolls (`flow/shots/2026-12-30/before-412/light-es-es-34-1-table.png`, `dark-es-es-18-2-table.png`). At 360px it’s 89 (`before-360/light-de-de-48-1-table.png`). *After:* every table shows every column. One that fits is unchanged, apart from 12px less padding after its last column. One that is a little too wide sets in `--type-small` (14px) with less padding. One that is still too wide splits into parts. Each part repeats the first column (the persons) and shows as many of the other columns as fit, in order, under the same caption. A prototype of exactly this code took both counts to 0. There is no new copy.

*Code, in `js/ui/runner.js`.* Replace `formsTable()` (lines 13–19, keep its comment line) with:

```js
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
```

In `nextEx()`, change the teach branch so it starts like this (the rest of the branch is unchanged):

```js
  if (ex.type === 'teach'){
    fitTables(OV.bodyIn);
    if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(() => { if (Run.cur === ex && OV.bodyIn) fitTables(OV.bodyIn); });
    OV.checkBtn = null; Run.canCheck = false;
```

At the very end of `js/ui/runner.js`, add:

```js
/* a turned phone or a resized window fits the tables on the card again */
let fitTimer = 0;
window.addEventListener('resize', () => { clearTimeout(fitTimer); fitTimer = setTimeout(() => { if (Run.active && Run.cur && Run.cur.type === 'teach' && OV.bodyIn) fitTables(OV.bodyIn); }, 150); });
```

*CSS, in `styles/components.css`, directly after line 208:*

```css
.forms th:last-child,.forms td:last-child{padding-right:0}
.forms.tight table{font:var(--type-small)}
.forms.tight th,.forms.tight td{padding:5px 8px 5px 0}
.forms.tight th:last-child,.forms.tight td:last-child{padding-right:0}
.forms.split .forms-scroll+.forms-scroll{margin-top:6px}
```

No colors, no new tokens, no durations. `.forms thead th` keeps its 13px.

*Edge cases.*
- **Where it runs:** every teach card (only concept cards have tables), so built-in lessons, live packs and lessons on demand all get it. Resumed lessons go through `nextEx()` too. Nothing else renders `formsTable()`.
- **jsdom and hidden boxes:** `scrollWidth` and `clientWidth` are 0, so nothing changes. The tests pass their own `over`.
- **Fonts still loading:** it fits again when `document.fonts.ready` resolves, and only if the same card is still showing. Browsers without `document.fonts` skip this.
- **Resize, or turning the phone:** it fits again 150ms after the last resize event, starting from the whole table each time.
- **Dark mode, reduced motion, offline, the web version, signed out, no tutor:** nothing here depends on them. There are no colors and no motion.
- **Screen readers:** each part is a real `<table>` with its own head row, so it reads as a table.
- **Practice verb forms** (`formDrills()`) reads the tip’s data, not the DOM, so it is unaffected.

*Tests: a new section 18 at the end of `laterSections()` in `dev/test.js`:*

```js
  /* ---------- 18. tables in tips fit the card (4.59.0) ---------- */
  {
    const F = await makeDom({ seed: { 'parlance.v2': { settings: { onboarded: true, lang: 'de', seenVersion: '9.0.0', filmSeen: true } } } });
    const r = JSON.parse(F.E(`JSON.stringify((() => {
      const t = { cap: 'Test', head: ['', 'hablar', 'comer', 'vivir'], rows: [['yo', 'hablo', 'como', 'vivo'], ['tú', 'hablas', 'comes', 'vives']] };
      const cols = el => el.querySelector('tr').children.length;
      const run = (tt, over) => {
        const host = document.createElement('div'); document.body.append(host);
        const box = formsTable(tt); host.append(box); fitTables(host, over);
        const parts = [...box.querySelectorAll('.forms-scroll')];
        const out = { tight: box.classList.contains('tight'), split: box.classList.contains('split'), parts: parts.length,
          heads: parts.map(s => [...s.querySelectorAll('thead th')].map(x => x.textContent).join('/')),
          firsts: [...box.querySelectorAll('tbody tr')].map(tr => tr.children[0].tagName + ':' + tr.children[0].textContent),
          cells: box.querySelectorAll('tbody td, tbody th').length };
        fitTables(host, over); out.again = box.querySelectorAll('.forms-scroll').length;
        host.remove(); return out;
      };
      return {
        parts: [tableParts(4, 2), tableParts(4, 1), tableParts(3, 1)],
        fits: run(t, () => 0),
        tight: run(t, el => el.closest('.forms').classList.contains('tight') ? 0 : 30),
        split: run(t, el => cols(el) > 3 ? 40 : 0),
        one: run(t, el => cols(el) > 2 ? 40 : 0),
        two: run({ cap: 'Two', head: ['English', 'German'], rows: [['a', 'b']] }, () => 50),
        noHead: run({ cap: null, head: null, rows: [['yo', 'a', 'b', 'c']] }, el => cols(el) > 3 ? 40 : 0)
      };
    })())`));
    ok(JSON.stringify(r.parts) === '[[[1,2],[3]],[[1],[2],[3]],[[1],[2]]]', 'tables fit: the other columns split into runs ' + JSON.stringify(r.parts));
    ok(!r.fits.tight && !r.fits.split && r.fits.parts === 1, 'tables fit: a table that fits is left whole ' + JSON.stringify(r.fits));
    ok(r.tight.tight && !r.tight.split && r.tight.parts === 1, 'tables fit: a little too wide sets tighter, in one piece ' + JSON.stringify(r.tight));
    ok(r.split.split && r.split.parts === 2 && r.split.heads.join('|') === '/hablar/comer|/vivir' && r.split.firsts.join() === 'TD:yo,TD:tú,TD:yo,TD:tú' && r.split.again === 2, 'tables fit: too wide splits into parts that repeat the first column, the same on a second call ' + JSON.stringify(r.split));
    ok(r.one.parts === 3 && r.one.heads.join('|') === '/hablar|/comer|/vivir' && r.one.cells === 12, 'tables fit: one column a part when two don’t fit, and every cell is still shown ' + JSON.stringify(r.one));
    ok(r.two.tight && !r.two.split && r.two.parts === 1, 'tables fit: a two-column table stays whole and keeps its scroll ' + JSON.stringify(r.two));
    ok(r.noHead.parts === 2 && r.noHead.firsts.join() === 'TH:yo,TH:yo', 'tables fit: a table without a head splits too, its first column still a row label ' + JSON.stringify(r.noHead));
    // a real concept card: the table is drawn through formsTable() and keeps all its cells
    const card = JSON.parse(F.E(`JSON.stringify((() => {
      startLesson('de-48-1'); Run.started = true; Run.queue = buildLesson(Run.lesson);
      Run.pos = Run.queue.findIndex(e => e.type === 'teach' && e.bite && e.bite.tables && e.bite.tables.length); runHead(); nextEx();
      const box = OV.bodyIn.querySelector('.forms');
      const res = { has: !!(box && box._t), parts: box ? box.querySelectorAll('.forms-scroll').length : 0, cells: box ? box.querySelectorAll('th, td').length : 0 };
      endRun(); return res;
    })())`));
    ok(card.has && card.parts === 1 && card.cells === 12, 'tables fit: a concept card draws its table through formsTable() ' + JSON.stringify(card));
    ok(!F.errors.length, 'tables fit: no page errors ' + JSON.stringify(F.errors.slice(0, 3)));
    F.dom.window.close();
  }
```

If a selector or helper name here doesn’t match the real test harness (for example `F.errors`), fix the test so it checks the same fact. Don’t change the spec’d code to suit the test.

**Spec, Part B: tap meanings in the guard (R-88).** Every word in the built-in course gets its tap meaning from one glossary per language, so a new vocab item or `LESSON_GLOSS` key can change what an older lesson’s word says when tapped. The guard compares the meanings on `main` and in the working tree and reports changes as a NOTE. A word that had no meaning and now has one is not reported, because that is a fix.

In `dev/flow.js`, add this function directly above `facts()`:

```js
/* every word a learner can tap in the built-in course (lesson sentences, blanks with their right option, tip examples, story
   lines) and the meaning the popover shows for it: { de: { '<normalized word>': { w, val, at } } }, at = the first place it is used (R-88) */
function tapMeanings(w){
  try {
    return w.eval(`(() => {
      const out = {};
      for (const lang of LANG_IDS){
        const m = {};
        const add = (text, at) => { for (const part of String(text).split(/\\s+/)){ const core = coreWord(part); if (!/\\p{L}/u.test(core)) continue; const k = norm(core, lang); if (!k || m[k]) continue; const g = glossLookup(core, lang); m[k] = { w: core, val: g ? g.val : null, at }; } };
        for (const l of COURSE[lang].units.flatMap(u => u.lessons)){
          for (const s of l.sentences) add(s.t, l.id);
          for (const b of l.blanks) add(b.t.replace(/\\s*\\([^)]*\\)\\s*$/, '').replace('___', b.o[0]), l.id);
          for (const x of (l.tip && l.tip.examples) || []) add(x.t, l.id);
        }
        for (const st of STORIES.filter(s => s.lang === lang)) for (const it of st.items) if (it.t) add(it.t, st.id);
        out[lang] = m;
      }
      return out;
    })()`);
  } catch (e) { return null; }
}
```

In `facts()`, directly before `return out;`, add `out.taps = tapMeanings(w);`.

In `guard()`, directly after the line that adds the “New exercise types” note (`if (newT.length) add('note', …)`), add:

```js
    if (a.taps && b.taps) for (const lang of Object.keys(a.taps)) for (const [k, x] of Object.entries(a.taps[lang])){
      const y = (b.taps[lang] || {})[k];
      if (y && x.val !== null && y.val !== x.val) tapChanges.push(lang + ' “' + x.w + '” (' + x.at + '): “' + x.val + '” → ' + (y.val === null ? 'no meaning' : '“' + y.val + '”'));
    }
    if (tapChanges.length) add('note', tapChanges.length + ' tap meaning(s) of words already in the course changed; check each still fits where it is used: ' + tapChanges.slice(0, 8).join('; ') + (tapChanges.length > 8 ? ' …' : '') + (has('--json') ? '' : ' (the full list is in --json as "taps")') + '.');
```

Declare `const tapChanges = [];` next to `const found = …` at the top of `guard()`, and add `taps: tapChanges` to the `result` object (`const result = { base, files: files.length, size, ...found, taps: tapChanges };`). Change nothing else. `snapshot` keeps working (it ignores `taps`).

**Steps.**
1. Part A: `js/ui/runner.js`, then `styles/components.css`, then section 18 in `dev/test.js`.
2. Part B: `dev/flow.js`.
3. Run the suite (the command at the top of “Work packages”): `FAIL 0`, with the nine `tables fit:` checks passing.
4. Save the measuring script below as `flow/shots/2026-12-30/measure.js` and run `node flow/shots/2026-12-30/measure.js .` from your worktree. It must print `412px: 0 table(s) still wider than the card` and `360px: 0 table(s) still wider than the card`. On `main` today it prints 29 and 89.
5. Screenshots, both schemes, at 412 and with `--width 360` (`J` is the jump to a lesson’s first card with a table; write it out in full as shown):
   `node dev/flow.js shots --out flow/shots/2026-12-30/after-412 --lang es --scheme both --steps "js:((id)=>(startLesson(id),Run.started=true,Run.queue=buildLesson(Run.lesson),Run.pos=Math.max(0,Run.queue.findIndex(e=>e.type==='teach'&&e.bite&&e.bite.tables&&e.bite.tables.length)),runHead(),nextEx()))('es-34-1');wait:900;shot:es-34-1-table;reload;wait:800;js:((id)=>(startLesson(id),Run.started=true,Run.queue=buildLesson(Run.lesson),Run.pos=Math.max(0,Run.queue.findIndex(e=>e.type==='teach'&&e.bite&&e.bite.tables&&e.bite.tables.length)),runHead(),nextEx()))('es-18-2');wait:900;shot:es-18-2-table;reload;wait:800;js:((id)=>(startLesson(id),Run.started=true,Run.queue=buildLesson(Run.lesson),Run.pos=Math.max(0,Run.queue.findIndex(e=>e.type==='teach'&&e.bite&&e.bite.tables&&e.bite.tables.length)),runHead(),nextEx()))('de-48-1');wait:900;shot:de-48-1-table;reload;wait:800;js:((id)=>(startLesson(id),Run.started=true,Run.queue=buildLesson(Run.lesson),Run.pos=Math.max(0,Run.queue.findIndex(e=>e.type==='teach'&&e.bite&&e.bite.tables&&e.bite.tables.length)),runHead(),nextEx()))('de-36-1');wait:900;shot:de-36-1-table"`, then the same with `--out flow/shots/2026-12-30/after-360 --width 360`.
6. Part B check: in your worktree, append the line `Object.assign(LESSON_GLOSS.es, { camino: 'way' });` to the end of `content/glossary.js`, run `node dev/flow.js guard`, and confirm a NOTE that starts `1 tap meaning(s) of words already in the course changed` and names es “camino” with its old meaning → “way”. Then remove that line again with `git checkout content/glossary.js`, run the guard once more, and confirm the note is gone.
7. `node dev/contrast.js` ends with ok; `node dev/flow.js guard` shows no FIX or STOP from your files.
8. Commit: `Tip tables fit the phone; the guard reports changed tap meanings (R-88, R-89)` with the attribution lines.

The measuring script (`flow/shots/2026-12-30/measure.js`; `flow/shots/` is not committed):

```js
/* Which tip tables are wider than the card at 412 and 360px. Usage: node measure.js <repo root> */
const fs = require('fs'), path = require('path'), http = require('http'), { execFileSync } = require('child_process');
const root = path.resolve(process.argv[2] || '.');
const pw = (() => { try { return require('playwright'); } catch (e) { return require(path.join(execFileSync('npm', ['root', '-g'], { encoding: 'utf8' }).trim(), 'playwright')); } })();
const page0 = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const sk = '<!doctype html><html><head><meta charset="utf8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>' + page0 + '</body></html>';
const types = { '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/'){ r.writeHead(200, { 'content-type': 'text/html' }); return r.end(sk); } const f = path.join(root, u); if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const port = srv.address().port;
  const b = await pw.chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  let total = 0;
  for (const width of [412, 360]){
    const ctx = await b.newContext({ viewport: { width, height: 915 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
    await ctx.addInitScript(() => { localStorage.setItem('parlance.v2', JSON.stringify({ v: 9, settings: { onboarded: true, lang: 'de', seenVersion: '99.0.0', homeMusic: false, sfx: false } })); });
    const p = await ctx.newPage(); await p.goto('http://127.0.0.1:' + port + '/'); await p.waitForSelector('#tabs .tab');
    for (let i = 0; i < 300 && !(await p.evaluate(() => !!window.__parlance)); i++) await new Promise(r => setTimeout(r, 50));
    await p.evaluate(() => document.fonts && document.fonts.ready);
    const res = await p.evaluate(() => {
      startLesson('de-48-1'); Run.started = true; Run.queue = buildLesson(Run.lesson);
      Run.pos = Run.queue.findIndex(e => e.type === 'teach' && e.bite && e.bite.tables && e.bite.tables.length); runHead(); nextEx();
      const host = OV.bodyIn.querySelector('.forms').parentNode, out = [];
      for (const lang of LANG_IDS) for (const u of COURSE[lang].units) for (const l of u.lessons) for (const t of (l.tip && l.tip.tables) || []){
        const wrap = document.createElement('div'); host.appendChild(wrap); const el = formsTable(t); wrap.appendChild(el);
        if (typeof fitTables === 'function') fitTables(wrap);
        const over = Math.max(...[...el.querySelectorAll('.forms-scroll')].map(s => s.scrollWidth - s.clientWidth));
        if (over > 1) out.push([l.id, (t.head || t.rows[0] || []).length, over, t.cap].join(' | '));
        wrap.remove();
      }
      return out;
    });
    total += res.length;
    console.log(width + 'px: ' + res.length + ' table(s) still wider than the card' + (res.length ? '\n  ' + res.join('\n  ') : ''));
    await ctx.close();
  }
  await b.close(); srv.close();
  process.exitCode = total ? 1 : 0;
})();
```

**Acceptance criteria:**
- [ ] The suite ends with `FAIL 0`, including the nine checks named `tables fit: …`.
- [ ] `measure.js` prints 0 at both widths.
- [ ] `after-412` and `after-360` (light and dark): es-34-1 shows the *ser* and *terminar* columns whole; es-18-2 shows *decir* whole; at 360, a split table shows its second part under the first with the persons repeated; de-48-1 and de-36-1 show every column; nothing scrolls sideways, and the type matches the card elsewhere. Compare with the `before-412` and `before-360` shots named above.
- [ ] Part B: step 6 shows the camino note, and it is gone after the revert. `node dev/flow.js snapshot` still runs.
- [ ] `git diff --stat` lists only the four owned files; `node dev/contrast.js` ends with ok; `styles/tokens.css` is unchanged.

**Stop and report if:** fitting needs a change outside the owned files; a table still overflows at either width after the split (report its lesson id and caption from `measure.js`); `tapMeanings()` can’t run in the jsdom page that `loadApp()` makes (for example `coreWord` isn’t defined there).

### WP3 — Pictures for unit 49

- **Agent:** parlance-illustrator
- **Model:** sonnet
- **Runs:** after the integration step has merged WP1 and WP2
- **Owns (may edit):** `js/core/pics.js` (new entries only), `design/pictures/briefs-src.txt` (a new section at the end headed `# ---- unit 49, Conflict & making up (release 4.59.0) ----`), and the files the tools regenerate (`design/pictures/briefs.json`, `content/pictures.js`, and whatever else `tools.js words` writes).
- **Reads first:** `design/pictures/PLAN.md` (drawing rules: no letters or digits, `pk-*` classes only); the `PICS` entries `angry`, `sad`, `jealous`, `to-cry` and `to-speak` as style models for faces; the “unit 48” section at the end of `briefs-src.txt` as the model section.
- **Must not touch:** lesson content files (if a word needs a fourth vocab field, stop and report), `dev/test.js`, anything in `js/` except `pics.js`.

**Spec.** Run `node design/pictures/tools.js inventory && node design/pictures/tools.js briefs && node design/pictures/tools.js check`, then decide every undecided concept from unit 49 as below. Concept ids are the slugs the inventory prints for each word’s first meaning. The ids below are what they should be; if the inventory prints a different id for the same word, use the printed one.

Draw (batch `c-conflict`, both `quiz 0`; 64 × 64, role classes only, no letters or digits):

| Words | Picture | Brief |
|---|---|---|
| es gritar / it urlare | `to-shout` | a round face in profile with its mouth wide open and three short bold lines bursting out from the mouth |
| de schmollen / it tenere il muso | `to-sulk` | a round face with a pushed-out lower lip, lowered brows and eyes looking away to one side, arms folded below it |

Aliases (`= <concept> <picture>`): `= to-shout-at to-shout` (de anschreien); `= silent-treatment to-sulk` (es la ley del hielo); `= friendship friends` (die Freundschaft / la amistad / l’amicizia); `= jealousy jealous` (die Eifersucht / los celos / la gelosia); `= to-break-up-with to-break-up` (es terminar con). de Schluss machen and it lasciarsi have *to break up* as their first meaning, so they already get the `to-break-up` picture. Check that with `picFor` and don’t add a line for them.

No picture (`- <concept> | <reason>`): to-clear-the-air (`abstract`), to-give-in (`abstract`), hurt (`would look like sad`), resentful (`abstract`), to-get-in-touch (`abstract`), conciliatory (`abstract`); remorse (`abstract`), stubborn (`abstract adjective`), blame (`abstract`), wrong as in *il torto* (`abstract`; if `wrong` is already decided, keep its decision), offended (`would look like angry`), to-forgive (`abstract`), to-make-amends (`abstract`); boundary (`abstract`), to-respect (`abstract`), to-interrupt (`abstract`), to-put-up-with (`abstract`), disrespect (`abstract`), overbearing (`abstract`), rude (`abstract`), to-turn-down (`abstract`); piece-of-advice (`abstract, like advice`), honest (`abstract adjective`), trust (`abstract`), to-interfere (`abstract`), support (`abstract`). Concepts that are already decided (argument, misunderstanding, apology, to-apologize, to-regret, to-admit, to-make-up, tone, inconsiderate, advice, to-advise, to-trust, to-let-someone-know) keep their decision.

**Steps.**
1. Add the brief lines.
2. Draw the two pictures into `PICS`.
3. Run `node design/pictures/tools.js words && node design/pictures/tools.js check` (must end with `ok`).
4. Run `NODE_PATH="$(npm root -g)" node design/pictures/tools.js shots c-conflict` and look at both contact sheets.
5. Run the suite (the command at the top of “Work packages”).
6. Commit `Pictures for unit 49 (2 drawn)`.

**Acceptance criteria:**
- [ ] `tools.js check` ends with `ok`, and its coverage table shows no undecided concept.
- [ ] The `c-conflict` contact sheets (light and dark) show two pictures inside the grid, without letters or digits.
- [ ] `picFor` gives: es-49-3 `gritar` → `to-shout`, de-49-3 `anschreien` → `to-shout`, it-49-1 `tenere il muso` → `to-sulk`, es-49-1 `la ley del hielo` → `to-sulk`, de-49-4 `die Freundschaft` → `friends`, it-49-4 `lasciarsi` → `to-break-up`, es-49-4 `terminar con` → `to-break-up`.
- [ ] The suite ends with `FAIL 0`.

**Stop and report if:** a concept this plan calls drawable is already decided as `-` by an older line; a word picks up a wrong-sense picture from another lesson (report the word, don’t edit content); the check refuses two words in one lesson sharing a picture.

## Integration

The orchestrator does this, or one parlance-chores agent (haiku), after merging WP1-de, WP1-es, WP1-it and WP2, and before WP3:

- [ ] Merge order: WP2, then WP1-de, WP1-es, WP1-it. The glossary blocks sit at three different anchors, and every content file belongs to one language, so the merges should be clean. If git still reports a conflict in `glossary.js`, keep both sides.
- [ ] `dev/test.js`: `ok(lessonCount === 576, …)` → `588`. Then, directly after section 17b’s closing brace (before section 18), add:
  ```js
  /* ---------- 17c. no meaning repeats an earlier “to …” meaning without the “to” (R-87, 4.59.0) ---------- */
  {
    const bare = JSON.parse(A.E('JSON.stringify(LANG_IDS.flatMap(l => COURSE[l].units.flatMap(u => u.lessons)).flatMap(le => [...le.vocab, ...le.sentences].filter(x => { const e = x.e.map(s => s.trim().toLowerCase()); return e.some((s, i) => e.slice(0, i).some(p => p.startsWith("to ") && p.slice(3) === s)); }).map(x => le.id + " " + x.t)))'));
    ok(bare.length === 0, 'no meaning repeats an earlier “to …” meaning without the “to” ' + bare.slice(0, 5).join(' / '));
  }
  ```
- [ ] `js/core/art.js`, `UNIT_ART`, after `'Consumer life'`: `'Conflict & making up': '<path d="M3.5 5h9a2 2 0 0 1 2 2v4.5a2 2 0 0 1-2 2H8.5l-3 2.5v-2.5h-2a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/><path d="M16.5 9.5h3a2 2 0 0 1 2 2V16a2 2 0 0 1-2 2h-1v2.5l-3-2.5H12a2 2 0 0 1-2-2v-1"/><path d="M15.8 15.6s-1.7-1-1.7-2.2a.9.9 0 0 1 1.7-.5.9.9 0 0 1 1.7.5c0 1.2-1.7 2.2-1.7 2.2z"/>',` (two speech bubbles, a small heart in the second).
- [ ] `CLAUDE.md`: “48 units and 192 lessons” → “49 units and 196 lessons”. `docs/ARCHITECTURE.md`: in “Adding a language” step 5, “30–48” → “30–49”; in “Practice beyond lessons”, at the end of the **Forms tables in tips** bullet, add: `On a narrow phone, a table too wide for its card sets tighter and, if it still doesn’t fit, splits into parts that repeat its first column (`fitTables()` in `js/ui/runner.js`).` `flow/README.md`, in “The safety net”, guard bullet: after “version and release notes,” add “tap meanings of words already in the course that changed,”.
- [ ] Run the suite (command above): `FAIL 0`. Then `node dev/flow.js guard` on the merged tree. For **every** tap-meaning NOTE it lists (`--json` gives them all), either confirm that the new meaning still fits the older lesson, or have the owning content agent fix its glossary entry by giving both senses in one value, the way `camino` does (`'I walk (from caminar) · way (en camino: on the way)'`). Then WP3.
- [ ] Voices: run `node dev/voices.js --dry` and put its per-language counts in the voice step or the hand-off (unit 49’s lines; R-87, R-89 and WP2 change no spoken text). Tell Matt the new lines use the device’s voice until they’re recorded.
- [ ] `js/config.js`: `APP_VERSION` 4.59.0 and the `RELEASES` entry below (ship step).
- [ ] `flow/ROADMAP.md` at ship: R-87, R-88, R-89, R-91, R-92 → `done (4.59.0)`.

## Release notes

- **Title:** Clearing the air
- **Notes:**
  - A new C1 unit in every language for the hard conversations: clearing the air, saying sorry, setting boundaries and giving a friend advice.
  - Tables in tips now fit your screen. A wide one sets a little smaller, or splits in two, so no column is cut off.

## Verification plan

- Commands (every suite run uses the command at the top of “Work packages”): `npm test` (`FAIL 0`); `node dev/flow.js guard` (no STOP, no FIX; every tap-meaning NOTE dealt with as in Integration); `node design/pictures/tools.js check` (`ok`); `node dev/contrast.js` (`ok`); `node flow/shots/2026-12-30/measure.js .` (0 at both widths); `node dev/voices.js --dry` (counts for the hand-off).
- Screens: run each command exactly as written, once at the default 412px and once more with `--width 360` and its own `--out` (`…/after-360`), both schemes, and attach every image:
  - WP2’s step 5 command (es-34-1, es-18-2, de-48-1, de-36-1).
  - `node dev/flow.js shots --out flow/shots/2026-12-30/after-412 --lang de --scheme both --steps "js:startLesson('de-49-2');wait:900;shot:de-49-2-intro;click:Start lesson;wait:900;shot:de-49-2-words;reload;wait:800;js:((id)=>(startLesson(id),Run.started=true,Run.queue=buildLesson(Run.lesson),Run.pos=Math.max(0,Run.queue.findIndex(e=>e.type==='teach'&&e.bite&&e.bite.tables&&e.bite.tables.length)),runHead(),nextEx()))('de-49-3');wait:900;shot:de-49-3-table"`
  - `node dev/flow.js shots --out flow/shots/2026-12-30/after-412 --lang es --scheme both --steps "js:startLesson('es-49-1');wait:900;shot:es-49-1-intro;reload;wait:800;js:((id)=>(startLesson(id),Run.started=true,Run.queue=buildLesson(Run.lesson),Run.pos=Math.max(0,Run.queue.findIndex(e=>e.type==='teach'&&e.bite&&e.bite.tables&&e.bite.tables.length)),runHead(),nextEx()))('es-49-1');wait:900;shot:es-49-1-table;reload;wait:800;js:startLesson('es-49-3');wait:900;click:Start lesson;wait:900;shot:es-49-3-words"`
  - `node dev/flow.js shots --out flow/shots/2026-12-30/after-412 --lang it --scheme both --steps "js:startLesson('it-49-4');wait:900;shot:it-49-4-intro;reload;wait:800;js:((id)=>(startLesson(id),Run.started=true,Run.queue=buildLesson(Run.lesson),Run.pos=Math.max(0,Run.queue.findIndex(e=>e.type==='teach'&&e.bite&&e.bite.tables&&e.bite.tables.length)),runHead(),nextEx()))('it-49-1');wait:900;shot:it-49-1-table"`
  - Pass: each intro shows the new unit sign (two speech bubbles with a heart) and C1 in its eyebrow. Every table card shows every column with nothing cut off, at both widths; If es-49-1’s table splits at 360, its first column is repeated in each part. es-49-3-words shows the first group of words (*el límite*, *respetar*, and *interrumpir* if the group has three) with no pictures and no empty picture slots. Nothing scrolls sideways. The pictures themselves are checked by WP3’s `picFor` criterion.
  - `NODE_PATH="$(npm root -g)" node design/pictures/tools.js shots c-conflict` (light and dark sheets).
- Spot checks for the reviewer:
  - Read xx-49-2 and xx-49-4 side by side in the three languages. The mixed tenses and *Sollte / si llegara a / se dovesse* are the lessons.
  - Check every blank in unit 49 for a second right answer. Look hardest at de-49-1 `erst|nicht|noch`, es-49-3 `dejó|dejara|dejado`, it-49-1 `solo|finché|non` and es-49-4 `llegara|llegaría|llegue`; *si llega a* (indicative) is deliberately not an option.
  - Confirm es uses Latin American Spanish (*enojados*, *la ley del hielo*) and that the Mexican *hasta* sentence in es-49-1’s tip reads clearly.
  - Open one Spanish verb table at 360px and turn the phone, or resize the window: the table fits again.
  - Read the guard’s tap-meaning notes on the merged tree.
  - Play es-49-1 once to the end.

## Risks and rollback

- **A blank with two right answers.** The reviewer reads every one, and the content agents stop and report instead of improvising.
- **Unit numbers shift.** A new C1 unit moves the “Unit N” number shown for the C2 units by one. Progress, checkpoints (keyed by unit title) and placement (by level) are unaffected. Lessons added before a learner’s furthest lesson show as open, not as their next stop.
- **Tables.** The fit runs only on teach cards and starts from the tip’s data each time. Worst case it leaves a table as it is today (scrolling), never loses a cell (test `every cell is still shown`). A 12px change in the padding after the last column applies to every table, which is visible but small. Form drills read the data, not the DOM.
- **The guard check** is a NOTE only and can’t block a release. If `tapMeanings()` throws, it returns null and the comparison is skipped.
- **R-87** deletes repeated meaning strings only. `englishVariants()` still accepts each one, so no answer that counts today stops counting, and no card key changes.
- **Voices.** Until the voice step runs, unit 49 uses the device’s voice, as every release since 4.55.0 has until its recording.
- **Rollback.** `git revert` the release commit on `main`, bump to 4.59.1, republish, and set `latest` in both homes. The saved shape doesn’t change, so there’s nothing to migrate.

## Notes for the orchestrator

- **pfmwm305wk (birds v2)** stays with Matt’s own gates. This plan touches no bird, rig, film or `--pip-*` file.
- **R-79:** this plan uses the serial, locked suite command and exact 412/360 shot commands again. Making that permanent means editing the agent files and the skill, so R-79 stays open.
- **WP2 Part B is separable.** If the gate reads `dev/flow.js` as automation, approve Part A and drop Part B. Then R-88 stays open, and the integration step’s tap-meaning review is skipped.

## Outcome

- **Shipped:** 4.59.0 on 2026-12-30: WP1 (unit 49 in de, es, it, with R-87 and R-89), WP2 (tables fit at 412/360: measure.js 0 and 0; guard tap-meaning NOTE), WP3 (2 drawn, 5 aliased) | **Dropped:** — | **Escalated:** —
- **Notes for the next cycle:** reviewer FIX round 1 (es-49-1 blank options `hasta|mientras|desde`, es-49-4 hint `(should he)`), then SHIP. Integration kept older senses with `COMMON_GLOSS` de `ehrlich`, it `torto`, gave it `perdono` both senses, and added unit-49 keys it `lasciami`, `chiamami`; it `dalle` is R-95. Voices: 964 lines waiting (de 316, es 330, it 318; about 560 of them from earlier releases), handed to the Parlance voices task: the TTS host is blocked here. Roadmap: R-94 to R-96 from review; R-93 (C2 unit 50) is the obvious next content.
