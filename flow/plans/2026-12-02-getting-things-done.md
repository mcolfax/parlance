# Getting things done: a B1 unit for errands, and questions that say which “you”

- **Cycle:** 2026-12-02
- **Status:** shipped (4.57.0)
- **Release:** 4.57.0 (minor: new content and a lesson feature)
- **Base:** `main` at 10f511f (4.56.3)
- **Proposals built:** none (no open notes or pending proposals; Matt’s approved pfmwm305wk, birds v2, is Matt-gated design work done elsewhere and is not planned here)
- **Roadmap items:** R-77, R-80, and new work (unit 47)

## Why this, why now

There is no learner feedback this cycle, so the release follows `focus` (feedback, content, lesson-types, ux) with one content package and one lesson-feature package. **Content:** B1 is the long middle of the course, and the course has no unit for the errands people living abroad actually do (the lost and found, the town hall, the bank, a support call). Unit 47 adds four B1 lessons per language (B1 32 → 36), with four grammar ideas checked on 2026-12-02 against every tip body in the three languages (`mine/yours` standing alone; `must not` versus `don’t have to`; `before/after doing`; passing on an instruction): none is the focus of an existing tip. **Fairness (R-77):** the 15 web notes thanked in 4.55.0 were about good answers marked wrong; 4.55.0 accepted the informal twin where the English “you” is neutral, but left formal-register sentences alone. Today, at 412px, `Write this in Spanish: I would like to work at your company.` (es-34-1, `flow/shots/2026-12-02/formal/light-es-es-34-1-type.png`) gives no clue that only *su empresa* counts. A scan on 2026-12-02 found 81 sentences (de 23, es 34, it 24) whose only answers use the formal or plural “you” while the English can’t say so; each gets a one-line hint on the questions that go from English. This beats R-12 (pictures, not in `focus`) and R-78 (see “Notes for the orchestrator”). R-80 is a one-character fix that rides along. Small on purpose: three packages, 4 new lessons per language (the cap is 8).

## Gate

| Package | Zone | Why | Extra checks (Amber) |
|---|---|---|---|
| WP1 | Green | POLICY “New content in the existing shape”: unit 47 in all three languages in this release, new ids (`xx-47-1` … `xx-47-4`, the snapshot’s next free unit) | — |
| WP2 | Green | POLICY “New exercise types and lesson features that work offline, without the tutor, without a microphone and on the web version … with tests”, and “Fixes to existing content that keep every review-card key” (a third field on 79 existing sentences; no text changes, so no card key changes). Grading (`check()`, `evaluate()`, `js/core/text.js`) is not touched. R-80 is whitespace only | — |
| WP3 | Green | POLICY “word pictures drawn in code (`PICS`)” for unit 47’s words; no Recraft | — |

Nothing in this plan is Red. No question for Matt.

## Work packages

**Order and parallelism.** WP1-de, WP1-es, WP1-it and WP2 run at the same time in four worktrees (their files are disjoint; see each “Owns”). WP3 runs after the integration step has merged WP1. Voices are recorded later by the separate **Parlance voices** task (this environment can’t reach Google Text-to-Speech); until then the new lines use the device’s voice.

**Running the tests (all packages, integration and verifier).** The container has 8 GB and the suite already runs in four processes, so two `npm test` runs at once kill each other. Every agent runs the suite only through this lock, which makes the runs take turns on their own:

```sh
mkdir -p flow/shots && flock /tmp/parlance-npm-test.lock env NODE_OPTIONS=--max-old-space-size=6144 npm test > flow/shots/test.log 2>&1; tail -40 flow/shots/test.log
```

Give the command a 25-minute timeout (it may wait for another agent’s run first). Never run `npm test` without `flock`.

### WP1 — Unit 47 “Getting things done” (B1), in German, Spanish and Italian

- **Agent:** parlance-content, one per language (WP1-de, WP1-es, WP1-it)
- **Model:** sonnet
- **Runs:** first, the three in parallel worktrees, in parallel with WP2
- **Owns (may edit):**
  - `content/<lang>-9-more.js`: the header comment (line 2) and a new statement appended after the file’s last line `]));`. WP1-de also adds the third field to two existing de-46-4 sentences (below).
  - `content/glossary.js`: one new block of your language only, at your anchor (no other line):
    - **de:** a new line block directly above the line `/* units 45–46 (4.51.0) */` that comes right before `Object.assign(LESSON_GLOSS.es, {` (today line 579).
    - **es:** a new line block directly above the line `Object.assign(LESSON_GLOSS.it, {` that ends the Spanish units 45–46 block (today line 594, the third `Object.assign(LESSON_GLOSS.it, {` in the file).
    - **it:** a new line block at the very end of the file.
    - Each block is `/* unit 47 (4.57.0) */` on its own line, then `Object.assign(LESSON_GLOSS.<lang>, { … });`.
- **Reads first:** `CLAUDE.md`; `.claude/agents/parlance-content.md`; your language’s unit 33 in `content/<lang>-4-b1.js` (B1, the model; `de-33-2` / `es-33-2` / `it-33-2` for lesson shape and how many English variants to give); the end of `content/<lang>-9-more.js`.
- **Must not touch:** `index.html`, `js/` (including `js/config.js` and `js/core/art.js`), `dev/test.js`, docs, picture files, any other content file, other languages’ glossary blocks.

**Spec.**

*File.* Change the header comment to `/* <Language>: C2 units 45 (the mind) and 46 (climate & the planet); B1 unit 47 (getting things done) */`. After the last `]));`, add one blank line and:

```js
COURSE_SRC.<lang>.push(
U('Getting things done', 'B1', [
  L('<lang>-47-1', 'Lost and found', T(…), [vocab], [sentences], [blanks]),
  L('<lang>-47-2', 'At the town hall', …),
  L('<lang>-47-3', 'At the bank', …),
  L('<lang>-47-4', 'Customer service', …)
]));
```

The course sorts units by level, keeping file order inside a level, so this unit becomes the last B1 unit (after “The great outdoors”) with no other change. `LANG_FILES` and `index.html` already load `9-more`, so nothing else is needed to load it.

*Every lesson:* exactly the 8 vocab items below (text, gender, first English meaning as given; add natural extra meanings after it with `|`), exactly 5 sentences on the themes below, exactly 3 blanks as below (right option first). The tip: 3–5 short sentences that show the bold forms listed, 2–3 examples, and the tables listed. Lessons with a **drill table** must keep it exactly as specified: no head (`null`), two columns, the person in the first cell, one form in the second (form drills are built from it). Typographic apostrophe ’ everywhere. Italian: the sentence-ending period goes outside a bold example (`**È mio**.`).

*Which “you”: a third field on sentences (WP2 builds the feature; writing the field now is harmless because `L()` ignores it until WP2 lands).* Add `'formal'` as a third element of a sentence (`['Hier dürfen Sie nicht parken.', 'You must not park here.|…', 'formal']`) when (a) its first English meaning contains *you*, *your*, *yours* or *yourself*, and (b) every accepted text (all `|` alternatives) addresses that person only formally: Sie / Ihnen / Ihr…; usted, or a third-person-singular verb or *le / su* meaning “you”; Lei / La / Le / Suo, or a third-person-singular verb meaning “you”. Add `'plural'` instead when every accepted text addresses several people (ihr / euch / euer; ustedes, or a third-person-plural verb or *les* meaning “you”; voi / vi / vostro, or a second-person-plural verb). Add nothing when an accepted text uses du / tú / tu, or when the English already names who is meant (*you all*, *dear readers*, *Madam*). In this unit the office, bank and support lines addressed to a customer are formal. **WP1-de only:** in de-46-4 (`content/de-9-more.js`) add `'plural'` to `Wir sind zuversichtlich, dass ihr es besser macht.` and to `Hoffentlich bewahrt ihr die Wälder und lebt nachhaltig.` (change nothing else in those lines).

**xx-47-1 `Lost and found`** — standalone possessives (“mine”, “yours”) agree with the thing owned; asking whose.

| | German | Spanish | Italian |
|---|---|---|---|
| Tip title | `meiner, meine, meins: mine` | `el mío, la tuya: mine and yours` | `il mio, la tua: mine and yours` |
| Idea and bold forms | To say “mine” without the noun, use **meiner** for der words, **meine** for die words and plurals, **meins** for das words: the ending shows the noun you mean. **deiner / deine / deins** and formal **Ihrer / Ihre / Ihres** work the same. Ask whose with **Wem gehört …?** (gehören takes the dative: Der Schirm gehört **mir**). | **el mío, la mía, los míos, las mías** stand for a noun and agree with the thing, not the owner. **el tuyo** and formal **el suyo** work the same. After **ser** the article usually drops: **Es mío.** Ask whose with **¿De quién es …?** | **il mio, la mia, i miei, le mie** stand for a noun and agree with the thing, not the owner. **il tuo** and formal **il Suo** work the same. After **essere** the article usually drops: **È mio**. Ask whose with **Di chi è …?** |
| Examples | `Ist das Ihr Regenschirm? – Ja, das ist meiner.` / `Die Geldbörse ist nicht meine.` / `Wem gehört der Schlüsselbund?` | `¿Es suyo este paraguas? – Sí, es mío.` / `Mi llavero es rojo; el tuyo es azul.` / `¿De quién es esta billetera?` | `Di chi è quest’ombrello? – È mio.` / `Il mio mazzo di chiavi è rosso, il tuo è blu.` / `Scusi, è Suo questo portafoglio?` |
| Table (with head) | `['Mine, yours: the ending shows the noun', ['Whose?', 'der Schirm', 'die Tasche', 'das Handy'], [['ich', '**meiner**', '**meine**', '**meins**'], ['du', '**deiner**', '**deine**', '**deins**'], ['Sie', '**Ihrer**', '**Ihre**', '**Ihres**']]]` | `['Mine, yours: they match the thing', ['Whose?', 'el paraguas', 'la billetera', 'los audífonos'], [['yo', '**el mío**', '**la mía**', '**los míos**'], ['tú', '**el tuyo**', '**la tuya**', '**los tuyos**'], ['usted', '**el suyo**', '**la suya**', '**los suyos**']]]` | `['Mine, yours: they match the thing', ['Whose?', 'l’ombrello', 'la valigia', 'le cuffie'], [['io', '**il mio**', '**la mia**', '**le mie**'], ['tu', '**il tuo**', '**la tua**', '**le tue**'], ['Lei', '**il Suo**', '**la Sua**', '**le Sue**']]]` |
| Vocab | das Fundbüro (n) lost-property office; der Schlüsselbund (m) keyring; die Geldbörse (f) wallet; die Kopfhörer (pl) headphones; gehören — to belong to; liegen lassen — to leave behind; die Beschreibung (f) description; der Finderlohn (m) finder’s reward | la oficina de objetos perdidos (f) lost-property office; el llavero (m) keyring; los audífonos (pl) headphones; de quién — whose; reclamar — to claim; olvidado — forgotten; la descripción (f) description; la recompensa (f) reward | l’ufficio oggetti smarriti (m) lost-property office; il mazzo di chiavi (m) keyring; le cuffie (pl) headphones; di chi — whose; smarrito — lost; dimenticato — forgotten; la descrizione (f) description; la ricompensa (f) reward |
| Blanks | `Ist das Ihr Regenschirm? – Ja, das ist ___. (mine)` → `meiner\|meine\|meins`; `Das Handy ist nicht meins, es ist ___. (yours)` → `deins\|deiner\|deine`; `___ gehört die Geldbörse? (Whose)` → `Wem\|Wer\|Wen` | `¿Es tuyo este paraguas? – Sí, es ___. (mine)` → `mío\|mía\|míos`; `Mi llavero es rojo; ___ es azul. (yours)` → `el tuyo\|la tuya\|los tuyos`; `¿De ___ es esta billetera?` → `quién\|qué\|cuál` | `È tuo quest’ombrello? – Sì, è ___. (mine)` → `mio\|mia\|miei`; `La mia valigia è rossa, ___ è nera. (yours)` → `la tua\|il tuo\|le tue`; `Di ___ è questo portafoglio?` → `chi\|che\|quale` |

Sentence themes (5, in this order): (1) I left my headphones on the bus yesterday (de *liegen lassen*, es *olvidé … / dejé …*, it *ho dimenticato*); (2) the clerk needs a description of the wallet; (3) “Is this keyring yours? – No, mine is red.”; (4) “Whose umbrella is this? – It’s my daughter’s.” (de *Er gehört meiner Tochter.*, es *Es de mi hija.*, it *È di mia figlia.*); (5) the person who finds something sometimes gets a (finder’s) reward. The umbrella and (es, it) the wallet are taught in earlier lessons; use them in sentences, don’t add them to this vocab.

**xx-47-2 `At the town hall`** — “must not” versus “don’t have to”.

| | German | Spanish | Italian |
|---|---|---|---|
| Tip title | `darf nicht or muss nicht?` | `No tiene que or no debe?` | `Non deve or non c’è bisogno?` |
| Idea and bold forms | **nicht dürfen** means “must not”: it isn’t allowed. Hier **dürfen** Sie **nicht** parken. **nicht müssen** means “don’t have to”: you may, but you needn’t. Sie **müssen** nicht warten. English “must not” is German **darf nicht**, never muss nicht. | **no tener que** means “don’t have to”: **No tiene que** esperar. **no deber** means “must not”: **No debe** firmar todavía. **No se puede** says it isn’t allowed: **No se puede** estacionar aquí. English “must not” is never *no tiene que*. | Careful: **non dovere** means “must not”: **Non deve** firmare adesso. For “don’t have to”, say **non c’è bisogno di** or **non è necessario**: **Non c’è bisogno di** aspettare. **È vietato** + infinitive means it is forbidden: **È vietato** parcheggiare. |
| Examples | `Hier dürfen Sie nicht parken.` / `Sie müssen nicht warten, Sie haben einen Termin.` / `Sie dürfen das Formular nicht mit Bleistift ausfüllen.` | `No tiene que esperar: ya tiene cita.` / `No debe firmar el formulario todavía.` / `Aquí no se puede estacionar.` | `Non c’è bisogno di aspettare: ha un appuntamento.` / `Non deve firmare il modulo adesso.` / `Qui è vietato parcheggiare.` |
| Drill table (head `null`) | `['dürfen: may, be allowed to', null, [['ich', '**darf**'], ['du', '**darfst**'], ['er / sie / es', '**darf**'], ['wir', '**dürfen**'], ['ihr', '**dürft**'], ['Sie / sie', '**dürfen**']]]` | `['deber: must', null, [['yo', '**debo**'], ['tú', '**debes**'], ['usted', '**debe**'], ['nosotros', '**debemos**'], ['ustedes', '**deben**']]]` | `['dovere: must', null, [['io', '**devo**'], ['tu', '**devi**'], ['lui / lei / Lei', '**deve**'], ['noi', '**dobbiamo**'], ['voi', '**dovete**'], ['loro', '**devono**']]]` |
| Second table (with head) | `['Must not or don’t have to', ['English', 'German', 'Example'], [['must not', '**darf nicht**', 'Sie **dürfen** hier nicht rauchen.'], ['don’t have to', '**muss nicht**', 'Sie **müssen** nicht warten.']]]` | `['Don’t have to or must not', ['English', 'Spanish', 'Example'], [['don’t have to', '**no tener que**', 'No tiene que pagar.'], ['must not', '**no deber**', 'No debe firmar todavía.'], ['not allowed', '**no se puede**', 'No se puede estacionar aquí.']]]` | `['Must not or don’t have to', ['English', 'Italian', 'Example'], [['must not', '**non dovere**', 'Non deve firmare.'], ['don’t have to', '**non c’è bisogno di**', 'Non c’è bisogno di aspettare.'], ['forbidden', '**è vietato**', 'È vietato parcheggiare.']]]` |
| Vocab | das Bürgeramt (n) citizens’ office; das Formular (n) form; ausfüllen — to fill in; unterschreiben — to sign; die Wartenummer (f) queue number; der Personalausweis (m) ID card; parken — to park; dürfen — to be allowed to | el trámite (m) paperwork; el formulario (m) form; llenar — to fill in; firmar — to sign; el turno (m) queue number; la identificación (f) ID card; el comprobante de domicilio (m) proof of address; estacionar — to park | l’anagrafe (f) registry office; il modulo (m) form; compilare — to fill in; firmare — to sign; la carta d’identità (f) ID card; la residenza (f) residence; parcheggiare — to park; vietato — forbidden |
| Blanks | `Hier ___ Sie nicht rauchen. (must not)` → `dürfen\|müssen\|können`; `Sie ___ nicht warten, es ist niemand da. (don’t have to)` → `müssen\|dürfen\|sollen`; `Ich ___ das Formular nicht mit Bleistift ausfüllen. (am not allowed to)` → `darf\|darfst\|dürfen` | `Aquí no se ___ estacionar. (it’s not allowed)` → `puede\|debe\|tiene`; `No ___ que esperar, ya tiene cita. (don’t have to)` → `tiene\|debe\|puede`; `Usted no ___ firmar sin leer. (must not)` → `debe\|tiene\|debes` | `Qui è ___ parcheggiare. (forbidden)` → `vietato\|vietata\|vietati`; `Non c’è ___ di aspettare. (no need)` → `bisogno\|necessario\|dovere`; `Lei non ___ firmare adesso. (must not)` → `deve\|devi\|devono` |

Sentence themes: (1) first take a queue number and wait (it: *Prima prenda il numero e aspetti.*); (2) please fill in the form and sign it; (3) you must not park here; (4) you don’t have to wait, you have an appointment; (5) bring your ID card (es: and proof of address; it: you need it for your residence). Formal *Sie / usted / Lei* throughout; mark those sentences `'formal'`.

**xx-47-3 `At the bank`** — before and after doing something.

| | German | Spanish | Italian |
|---|---|---|---|
| Tip title | `bevor, vor dem …: before and after` | `antes de, después de + infinitive` | `prima di, dopo aver: before and after` |
| Idea and bold forms | **bevor** starts a clause and sends the verb to the end: **Bevor** Sie unterschreiben, lesen Sie den Vertrag. With a noun, use **vor** and **nach** + dative: **vor dem** Termin, **nach der** Überweisung. A verb can become a noun with **das**: **vor dem Bezahlen** (before paying). | **antes de** and **después de** take the infinitive when it’s the same person: **Antes de firmar**, lea el contrato. **Después de abrir** la cuenta, recibirá su tarjeta. A pronoun joins the end: **antes de firmarlo**. With a noun: **después de la transferencia**. | **prima di** + infinitive: **Prima di firmare**, legga il contratto. “After doing” is **dopo** + **avere** or **essere** + participle, and avere usually drops its -e: **Dopo aver aperto** il conto, riceverà la carta. **Dopo essere arrivato**, … With a noun: **prima della** firma, **dopo il** bonifico. |
| Examples | `Bevor Sie unterschreiben, lesen Sie bitte alles.` / `Nach der Überweisung bekommen Sie eine E-Mail.` / `Vor dem Bezahlen geben Sie Ihre Geheimzahl ein.` | `Antes de firmar, lea bien el contrato.` / `Después de abrir la cuenta, recibirá su tarjeta de débito.` / `Antes de pagar, escriba su clave.` | `Prima di firmare, legga bene il contratto.` / `Dopo aver aperto il conto, riceverà la carta di debito.` / `Prima di pagare, inserisca il PIN.` |
| Table (with head) | `['Before and after', ['With', 'before', 'after'], [['a clause', '**bevor** Sie unterschreiben', '**nachdem** Sie bezahlt haben'], ['a noun', '**vor dem** Termin', '**nach der** Überweisung'], ['a verb as a noun', '**vor dem** Bezahlen', '**nach dem** Unterschreiben']]]` | `['Before and after', ['With', 'antes de', 'después de'], [['a verb', '**antes de firmar**', '**después de pagar**'], ['a verb + pronoun', '**antes de firmarlo**', '**después de hacerla**'], ['a noun', '**antes de la cita**', '**después de la transferencia**']]]` | `['Before and after', ['With', 'prima di', 'dopo'], [['a verb', '**prima di firmare**', '**dopo aver firmato**'], ['a verb with essere', '**prima di uscire**', '**dopo essere uscito**'], ['a noun', '**prima della** firma', '**dopo il** bonifico']]]` |
| Vocab | die Filiale (f) bank branch; eröffnen — to open; die Überweisung (f) bank transfer; die Bankkarte (f) debit card; die Geheimzahl (f) PIN; sperren — to block; der Kontoauszug (m) bank statement; einzahlen — to deposit | la sucursal (f) bank branch; abrir — to open; la transferencia (f) bank transfer; la tarjeta de débito (f) debit card; la clave (f) PIN; bloquear — to block; el estado de cuenta (m) bank statement; depositar — to deposit | la filiale (f) bank branch; aprire — to open; il bonifico (m) bank transfer; la carta di debito (f) debit card; il PIN (m) PIN; bloccare — to block; l’estratto conto (m) bank statement; versare — to deposit |
| Blanks | `___ Sie unterschreiben, lesen Sie den Vertrag. (Before)` → `Bevor\|Vor\|Nach`; `___ der Überweisung bekommen Sie eine E-Mail. (After)` → `Nach\|Nachdem\|Bevor`; `Vor dem ___ geben Sie die Geheimzahl ein. (paying)` → `Bezahlen\|Bezahlung\|Bezahlt` | `___ firmar, lea el contrato. (Before)` → `Antes de\|Después de\|Antes que`; `Después de ___ la cuenta, recibirá su tarjeta. (opening)` → `abrir\|abre\|abriendo`; `Lea el contrato antes de ___. (signing it)` → `firmarlo\|lo firmar\|firmándolo` | `___ firmare, legga il contratto. (Before)` → `Prima di\|Dopo\|Prima`; `Dopo ___ aperto il conto, riceverà la carta. (having)` → `aver\|essere\|avendo`; `Dopo essere ___, ho preso il numero. (arrived, a man speaking)` → `arrivato\|arrivata\|arrivare` |

Sentence themes: (1) I’d like to open an account at this branch; (2) before you sign, read the contract; (3) my card was stolen, please block it right away; (4) after the transfer the money arrives in one day; (5) you can see the deposit on your bank statement. Formal to the customer; mark `'formal'` where the rule says so.

**xx-47-4 `Customer service`** — passing on what you were told to do, versus passing on a fact.

| | German | Spanish | Italian |
|---|---|---|---|
| Tip title | `sollen: passing on an instruction` | `Dice que espere: passing on an instruction` | `Mi ha detto di …: passing on an instruction` |
| Idea and bold forms | To pass on what someone told you to do, use **sollen**: Der Techniker sagt, ich **soll** den Router neu starten. **Soll ich …?** asks what someone wants you to do: **Soll ich** warten? To pass on a fact, use **dass**: Sie sagt, **dass** die Störung bald vorbei ist. | To pass on an instruction, use **decir que** or **pedir que** + the present subjunctive: El técnico **dice que reinicie** el módem. **Me piden que espere.** To pass on a fact, use the indicative: **Dice que hay** una falla en la zona. | To pass on an instruction, use **dire di** + infinitive: Il tecnico mi **ha detto di riavviare** il modem. **chiedere di** works the same: Mi **chiedono di aspettare**. To pass on a fact, use **dire che** + a normal verb: **Ha detto che** c’è un guasto in zona. |
| Examples | `Der Techniker sagt, ich soll den Router neu starten.` / `Soll ich die Kundennummer noch einmal sagen?` / `Sie sagt, dass die Störung bald vorbei ist.` | `El técnico dice que reinicie el módem.` / `Me piden que espere un momento.` / `Dice que hay una falla en la zona.` | `Il tecnico mi ha detto di riavviare il modem.` / `Mi chiedono di aspettare in linea.` / `Ha detto che c’è un guasto in zona.` |
| Drill table (head `null`) | `['sollen: should, be told to', null, [['ich', '**soll**'], ['du', '**sollst**'], ['er / sie / es', '**soll**'], ['wir', '**sollen**'], ['ihr', '**sollt**'], ['Sie / sie', '**sollen**']]]` | `['esperar: the present subjunctive', null, [['yo', '**espere**'], ['tú', '**esperes**'], ['usted', '**espere**'], ['nosotros', '**esperemos**'], ['ustedes', '**esperen**']]]` | none |
| Table (with head) | none | `['Passing it on', ['What you pass on', 'Spanish', 'English'], [['an instruction', 'Dice que **espere**.', 'He says I should wait.'], ['a fact', 'Dice que **está** ocupado.', 'He says it’s busy.']]]` | `['Passing it on', ['What you pass on', 'Italian', 'English'], [['an instruction', 'Mi ha detto **di aspettare**.', 'He told me to wait.'], ['a fact', 'Ha detto **che** la linea **è** occupata.', 'He said the line is busy.']]]` |
| Vocab | der Kundenservice (m) customer service; die Warteschleife (f) phone queue; die Störung (f) outage; der Router (m) router; neu starten — to restart; der Techniker (m) technician; die Kundennummer (f) customer number; die Verbindung (f) connection | el servicio al cliente (m) customer service; en espera — on hold; la falla (f) outage; el módem (m) modem; reiniciar — to restart; el técnico (m) technician; el número de cliente (m) customer number; la conexión (f) connection | il servizio clienti (m) customer service; in attesa — on hold; il modem (m) modem; riavviare — to restart; il tecnico (m) technician; il codice cliente (m) customer number; la connessione (f) connection; l’operatore (m) operator |
| Blanks | `Der Techniker sagt, ich ___ den Router neu starten. (should)` → `soll\|sollst\|sollen`; `___ ich noch einmal anrufen? (Should)` → `Soll\|Sollst\|Sollen`; `Sie sagt, ___ die Störung bald vorbei ist. (that)` → `dass\|das\|ob` | `El técnico dice que ___ el módem. (I should restart)` → `reinicie\|reinicio\|reiniciar`; `Me piden que ___ un momento. (wait)` → `espere\|espero\|esperar`; `Dice que ___ una falla en la zona. (there is)` → `hay\|haya\|habrá` | `Il tecnico mi ha detto ___ riavviare il modem. (to)` → `di\|che\|a`; `Ha detto ___ c’è un guasto in zona. (that)` → `che\|di\|se`; `Mi chiedono di ___ in linea. (wait)` → `aspettare\|aspetto\|aspetti` |

Sentence themes: (1) I’ve been on hold for twenty minutes (de *in der Warteschleife*); (2) the technician says I should restart the router / modem; (3) should I give you my customer number? (de *Soll ich Ihnen meine Kundennummer geben?*, es *¿Le doy mi número de cliente?*, it *Le do il mio codice cliente?*); (4) she says there is an outage (it: *un guasto*, taught in it-33-2) in our area; (5) the connection has been slow again since yesterday. Mark `'formal'` where the rule says so (sentence 3 in all three).

Spanish is Latin American throughout (*ustedes*, *estacionar*, *celular*, *la billetera*, *los audífonos*, *el estado de cuenta*); never *vosotros*. Italian uses *Lei* with the clerk and *tu* with friends, with ’ in every elision.

**Steps.**
1. Write the unit in `content/<lang>-9-more.js` as specified (header comment, then the new `COURSE_SRC.<lang>.push(…)`). WP1-de: add `'plural'` to the two de-46-4 sentences.
2. Add the third field `'formal'` / `'plural'` to the new sentences by the rule above.
3. Run the suite through the lock (command above). Add every word it lists as unglossed for `^<lang>-47-` to your glossary block at your anchor.
4. Run it again through the lock until the only failure is `lesson count 556` (WP1-de, WP1-es or WP1-it alone adds 4 lessons; the integration step sets the number).
5. `node dev/flow.js guard`: no FIX or STOP from your files.
6. Read your four lessons once more as a learner at B1 would.
7. Commit in your worktree: `<Language> unit 47: getting things done (4 lessons)` with the attribution lines.

**Acceptance criteria:**
- [ ] `content/<lang>-9-more.js` has unit `Getting things done` (B1) with exactly `<lang>-47-1` `Lost and found`, `<lang>-47-2` `At the town hall`, `<lang>-47-3` `At the bank`, `<lang>-47-4` `Customer service`, each with 8 vocab, 5 sentences and 3 blanks as listed (vocab texts and first meanings exactly as above; blanks exactly as above).
- [ ] The drill tables are exactly as above; `A.E('formDrills(getLesson("<lang>-47-2")).length') >= 4` (and the same for `-47-4` in de and es).
- [ ] `npm test` (through the lock) fails only on the lesson count and lists no unglossed word for `<lang>-47-`.
- [ ] The guard shows no FIX or STOP caused by your files; es has no *vosotros* forms; it has no straight apostrophes.
- [ ] Every sentence with a third field follows the rule; de-46-4’s two sentences carry `'plural'` (WP1-de).
- [ ] `git diff --stat` lists only `content/<lang>-9-more.js` and `content/glossary.js`, and the glossary diff is one block at your anchor.

**Stop and report if:** a listed word has no clear Latin American Spanish or standard Italian equivalent with the given meaning; a grammar idea turns out to be the focus of an existing tip in your language; a blank turns out to have two right options in context; the suite fails on anything in another package’s files.

### WP2 — Which “you”: a hint on questions from English (R-77), and R-80

- **Agent:** parlance-builder
- **Model:** sonnet
- **Runs:** first, in parallel with WP1 (own worktree)
- **Owns (may edit):** `js/core/content.js` (`L()` and the header comment), `js/ui/runner.js` (a new `YOU_HINT` constant, a new `youHint()` function, and the `'type-e2t'` and `'bank-e2t'` renderers), `dev/test.js` (a new section 16 at the end of `laterSections()`, nothing else), `docs/ARCHITECTURE.md` (one new bullet, below), and only the sentence lines listed below in these content files: `content/de-2-advanced.js`, `de-3-more.js`, `de-4-a2.js` (R-80 only), `de-4-b2.js`, `de-4-c1.js`, `de-4-c2.js`, `de-5-more.js`, `de-7-more.js`, `content/es-1-basics.js`, `es-1b-more.js`, `es-2-advanced.js`, `es-3-more.js`, `es-4-b1.js`, `es-4-b2.js`, `es-4-c1.js`, `es-4-c2.js`, `es-5-more.js`, `es-7-more.js`, `content/it-1-basics.js`, `it-1b-more.js`, `it-2-advanced.js`, `it-4-a1.js`, `it-4-b1.js`, `it-4-b2.js`, `it-4-c1.js`, `it-4-c2.js`, `it-7-more.js`, `it-8-more.js`.
- **Reads first:** `L()` in `js/core/content.js`; `RENDER['type-e2t']`, `RENDER['bank-e2t']` and `RENDER['pic-type']` (the existing `p.hint` for articles) in `js/ui/runner.js`; `makeEx()` and `reviewEx()` in `js/core/engine.js` (to see that review, mistakes, checkpoints and placement all reach the same renderers through `ex.item`); section 15 of `dev/test.js` as the model for a section; `.hint` in `styles/components.css`.
- **Must not touch:** any `*-9-more.js` file, `content/glossary.js`, `js/core/text.js`, `js/core/engine.js`, `js/core/remote.js`, `js/config.js`, `styles/`, `index.html`, `CLAUDE.md`.

**Spec.**

*Data.* A sentence may carry a third field naming the “you” its answers use when the English can’t show it: `'formal'` or `'plural'`. In `L()`:

```js
const YOU_KINDS = ['formal', 'plural'];   // the “you” a sentence's answers use when its English can't say so (see youHint() in js/ui/runner.js)
…
sentences: sents.map(([t, e, you]) => { const ts = String(t).split('|'); return { t: ts[0], alt: ts.slice(1), e: String(e).split('|'), ...(YOU_KINDS.includes(you) ? { you } : {}) }; }),
```

Put `YOU_KINDS` just above `L()`. Any other value (missing, a typo, a live pack’s junk) gives no `you` property, so nothing else changes. Live packs go through `L()` too, so a pack lesson can use the field; nothing in `remote.js` changes. In the header comment, after the vocab-item note, add: `(a sentence is [text, meaning, you?]: you is 'formal' or 'plural' when its answers need that “you” and its English can't show it; youHint() in js/ui/runner.js says so on questions from English)`.

*Render.* In `js/ui/runner.js`, just above `const RENDER = {`:

```js
/* which “you” a question from English wants, when its English can't say it (a sentence's third field: see L() in js/core/content.js) */
const YOU_HINT = {
  formal: { de: 'Use the formal “you” (Sie).', es: 'Use the formal “you” (usted).', it: 'Use the formal “you” (Lei).' },
  plural: { de: 'Here “you” means more than one person (ihr).', es: 'Here “you” means more than one person (ustedes).', it: 'Here “you” means more than one person (voi).' }
};
function youHint(ex){
  const t = ex.kind === 's' && ex.item && ex.item.you && YOU_HINT[ex.item.you] ? YOU_HINT[ex.item.you][ex.lang] : null;
  return t ? h('p', { class: 'hint you-hint' }, t) : null;
}
```

In `'type-e2t'`, insert `youHint(ex),` right after `hint ? h('p', { class: 'hint' }, hint) : null,`. In `'bank-e2t'`, insert `youHint(ex),` right after `h('div', { class: 'prompt en' }, ex.item.e[0]),`. No other renderer changes: questions from the target language (`type-t2e`, `bank-t2e`, `mc-t2e`, `listen`, `listen-mc`, `speak`) never show it. No CSS: `.hint` (`--muted`, 14px) already covers light, dark, 412px and 360px. It works signed out, offline, on the web and without the tutor because it is plain data and a `p` element. Lessons, Review, Fix my mistakes, checkpoints and placement all build sentence questions with `makeEx()`, whose `item` is the lesson sentence, so the hint shows everywhere those two renderers run. A sentence saved by the learner (“Saved by you”) has no field and shows nothing.

*Content.* Append `, 'formal'` or `, 'plural'` as the third element of exactly these sentence arrays (find each by its first text, which is the text before any `|`; change nothing else on the line):

- **de formal (17):** de-8-1 `Sie müssen im Bett bleiben.`; de-8-3 `Sie sollten regelmäßig Sport machen.`; de-13-1 `Vielen Dank für Ihre schnelle Antwort.`, `Bezüglich Ihrer Anfrage möchte ich Ihnen mitteilen, dass der Termin verschoben wurde.`, `Ich freue mich auf Ihre Rückmeldung.`; de-15-1 `Wir haben Ihre Zahlung erhalten.` (all `content/de-2-advanced.js`); de-27-4 `Sie brauchen keine Angst zu haben.` (`de-5-more.js`); de-34-1 `Wenn Sie mich einstellen würden, könnte ich schon im Mai anfangen.` (`de-4-b2.js`); de-36-1 `Zunächst möchte ich Ihnen die Tagesordnung vorstellen.`, `Das Protokoll schicken wir Ihnen anschließend per E-Mail.`, `Auf der nächsten Folie sehen Sie, warum wir umdenken müssen.`; de-36-2 `Könnten Sie uns bei dem Preis etwas entgegenkommen?`, `Ich würde Ihrem Angebot sofort zustimmen, wenn die Lieferzeit kürzer wäre.` (`de-4-c1.js`); de-38-4 `Könnten Sie das vielleicht noch einmal überdenken?` (`de-4-c2.js`); de-42-3 `Sie bekommen die Kaution zurück, vorausgesetzt, die Wohnung ist in Ordnung.`, `Sie können den Mietvertrag kündigen, vorausgesetzt, dass Sie die Frist beachten.`, `Sie bekommen die Kaution zurück, unter der Bedingung, dass die Wohnung sauber ist.` (`de-7-more.js`).
- **de plural (4):** de-10-3 `Bitte trennt euren Müll!` (`de-2-advanced.js`); de-18-4 `Wie feiert ihr Weihnachten?`; de-19-3 `Wo habt ihr euch kennengelernt?`, `Streitet ihr euch oft?` (`de-3-more.js`). (de-46-4’s two are WP1-de’s.)
- **es formal (22):** es-6-3 `Aquí está su llave.` (`es-1-basics.js`); es-8-1 `¿Desde cuándo le duele la espalda?`; es-11-3 `¿Le importaría cerrar la ventana?`, `¿Tendría un momento?`, `¿Me haría un favor?`; es-13-1 `Con respecto a su solicitud, le informo que el plazo ha terminado.`, `Le agradezco de antemano su atención.`, `Quedo a la espera de su respuesta.`; es-15-1 `Hemos recibido su pago.`, `Le responderemos a la brevedad.` (all `es-2-advanced.js`); es-22-4 `Aquí está su cambio y su recibo.` (`es-1b-more.js`); es-26-3 `Ingrese su contraseña.`, `Inicie sesión con su correo.` (`es-5-more.js`); es-32-3 `Soy vegetariano, ¿tiene algo sin carne?` (`es-4-b1.js`); es-34-1 `Me gustaría trabajar en su empresa.`, `Le explico mi experiencia para que usted me conozca mejor.`; es-34-2 `Me dirijo a usted para solicitar la vacante de analista.` (`es-4-b2.js`); es-38-4 `Lamentamos informarle que su abuelo falleció esta mañana.`, `Hemos decidido prescindir de sus servicios.`, `Le agradecería que me enviara el informe hoy.` (`es-4-c2.js`); es-42-3 `El contrato se renueva, salvo que usted avise con un mes de anticipación.`, `El casero tiene que reparar el desperfecto, salvo que lo haya causado usted.` (`es-7-more.js`).
- **es plural (12):** es-3-3 `¿Tienen algo vegetariano?`; es-6-3 `¿Tienen una habitación disponible?` (`es-1-basics.js`); es-19-3 `¿Dónde se conocieron?`, `¿Se pelean mucho?` (`es-3-more.js`); es-22-4 `¿Aceptan tarjetas?` (`es-1b-more.js`); es-34-1 `Cuando me contraten, empezaré de inmediato.` (`es-4-b2.js`); es-36-1 `En primer lugar, quisiera agradecerles su presencia.`; es-36-2 `Podríamos rebajar el precio, siempre que aumenten el pedido.`, `Si aceptaran un plazo de entrega más largo, podríamos ofrecerles un descuento.`, `¿Les importaría revisar la contraoferta?` (`es-4-c1.js`); es-42-3 `Ustedes no pueden rescindir el contrato, salvo que el casero lo acepte.`, `Ustedes deben mandar el aviso antes del plazo, salvo que el contrato diga otra cosa.` (`es-7-more.js`).
- **it formal (18):** it-1-2 `Come si chiama Lei?`; it-3-3 `Che cosa prende?`; it-6-3 `Mi può dare la chiave, per favore?`; it-6-4 `Mi può aiutare, per favore?` (`it-1-basics.js`); it-11-3 `Le dispiacerebbe aspettare un momento?`, `Mi farebbe un favore?`, `Le sarei grato per la risposta.`; it-13-1 `In allegato trova il mio curriculum.`, `In attesa di una Sua risposta, porgo distinti saluti.`, `Rimango a Sua disposizione per ogni chiarimento.` (`it-2-advanced.js`); it-22-3 `Che taglia porta?` (`it-1b-more.js`); it-30-4 `Può ripetere, per favore?` (`it-4-a1.js`); it-34-1 `Mi parli di sé e della sua esperienza.` (`it-4-b2.js`); it-36-2 `Se ci offrisse uno sconto, firmeremmo oggi.` (`it-4-c1.js`); it-42-3 `Lei riceverà la caparra, salvo che ci siano danni.`, `Se Lei vuole disdire il contratto, deve dare un preavviso di tre mesi.` (`it-7-more.js`); it-44-3 `La bolletta scade domani: se non paga, riceverà un sollecito.`, `Lei può detrarre le spese mediche dalla dichiarazione dei redditi.` (`it-8-more.js`).
- **it plural (6):** it-13-1 `Vi scrivo in merito alla vostra offerta.` (`it-2-advanced.js`); it-22-4 `Accettate carte di credito?` (`it-1b-more.js`); it-32-3 `Avete un piatto senza glutine?` (`it-4-b1.js`); it-34-1 `Sarei lieto di lavorare con voi.` (`it-4-b2.js`); it-36-1 `Come potete vedere nella diapositiva, le vendite sono aumentate.` (`it-4-c1.js`); it-39-4 `Vi chiedo di ascoltare con attenzione.` (`it-4-c2.js`).

**R-80:** in `content/de-4-a2.js` line 43, change `geben?','Can you give me a band-aid` to `geben?', 'Can you give me a band-aid` (one space; nothing else).

*Docs.* In `docs/ARCHITECTURE.md`, “Practice beyond lessons”, add after the **Forgiving answers** bullet:

`- **Which “you”** (YOU_HINT and youHint() in js/ui/runner.js, YOU_KINDS in L(), js/core/content.js): a sentence can name the “you” its answers use as a third field, 'formal' (Sie, usted, Lei) or 'plural' (ihr, ustedes, voi), when its English can't show it. Questions from English (type-e2t, bank-e2t) then say so under the prompt. Mark a sentence when its first English meaning says you or your and none of its accepted texts uses du, tú or tu; leave it unmarked when the English already says who is meant (you all, dear readers, Madam). Grading doesn't change.` (wrap the code names in backticks as the file does).

*Tests.* Add at the end of `laterSections()` in `dev/test.js` a section `/* ---------- 16. which “you” (4.57.0): the formal or plural hint on questions from English ---------- */` with these checks (each one `ok(…)` with the name given):

1. `you hints: L() keeps formal and plural and drops anything else` — `A.E('L("x-1-1", "t", T("a", "b"), [], [["Sie kommen.", "You come.", "formal"], ["Ihr kommt.", "You come.", "plural"], ["Du kommst.", "You come.", "odd"], ["Er kommt.", "He comes."]], []).sentences.map(s => s.you || null)')` equals `['formal', 'plural', null, null]`, and the third sentence has no `you` property (`!('you' in …sentences[2])`).
2. `you hints: the listed sentences carry their mark` — for each pair, `getLesson(id).sentences.find(s => s.t === text).you` equals the kind: de-36-2 `Könnten Sie uns bei dem Preis etwas entgegenkommen?` formal; de-19-3 `Wo habt ihr euch kennengelernt?` plural; es-26-3 `Ingrese su contraseña.` formal; es-42-3 `Ustedes no pueden rescindir el contrato, salvo que el casero lo acepte.` plural; it-1-2 `Come si chiama Lei?` formal; it-13-1 `Vi scrivo in merito alla vostra offerta.` plural.
3. `you hints: how many` — counting `you` over every built-in lesson’s sentences per language: de formal ≥ 17 and plural ≥ 4, es formal ≥ 22 and plural ≥ 12, it formal ≥ 18 and plural ≥ 6 (at least, because WP1 adds more).
4. `you hints: every mark is on a sentence whose English says you and that has no informal answer` — for every built-in sentence with `you`: `['formal', 'plural'].includes(s.you)`, `/\byou(r|rs|rself|rselves)?\b/i.test(s.e[0])`, and no text in `[s.t, ...s.alt]` matches the informal singular (de `/\b(du|dich|dir|dein\w*)\b/i`, es `/\b(tú|te|ti|tu|tus|contigo)\b/i`, it `/\b(tu|ti|te|tuo|tua|tuoi|tue)\b/i`). One `ok` per failing sentence, naming its lesson and text.
5. `you hints: type-e2t shows the formal hint` — `beginSession('practice', 'de', [makeEx('type-e2t', getLesson('de-36-2'), 's', i)])` with `i` the index of `Könnten Sie uns bei dem Preis etwas entgegenkommen?`; `document.querySelector('.ex .you-hint').textContent === 'Use the formal “you” (Sie).'`; then `endRun()`.
6. `you hints: bank-e2t shows the plural hint` — the same with `makeEx('bank-e2t', getLesson('es-42-3'), 's', i)` for `Ustedes no pueden rescindir el contrato, salvo que el casero lo acepte.`; text `Here “you” means more than one person (ustedes).`; `endRun()`.
7. `you hints: none from the target language or on an unmarked sentence` — `makeEx('type-t2e', getLesson('de-36-2'), 's', i)` (the same sentence) shows no `.you-hint`; `makeEx('type-e2t', getLesson('de-1-1'), 's', 0)` shows no `.you-hint`; `endRun()` after each.

**Steps.**
1. `L()` change and header comment in `js/core/content.js`.
2. `YOU_HINT`, `youHint()` and the two renderer insertions in `js/ui/runner.js`.
3. The 79 content marks (de 21, es 34, it 24) and the R-80 space.
4. The docs bullet.
5. Section 16 in `dev/test.js`.
6. Run the suite through the lock (command above). It must end with `FAIL 0`.
7. `node dev/flow.js guard`: no FIX, no STOP. Then `node dev/flow.js shots --out flow/shots/2026-12-02/wp2 --scheme both --steps "js:beginSession('practice','de',[makeEx('type-e2t', getLesson('de-36-2'),'s',0)]);wait:900;shot:de-you-formal"` and look at both images: the hint is one muted line under the English prompt, above the answer box.
8. Commit: `Questions from English say which “you” (R-77); R-80 spacing` with the attribution lines.

**Acceptance criteria:**
- [ ] The suite ends with `FAIL 0` and runs the seven checks named above.
- [ ] `git diff` on the content files shows only `, 'formal'` / `, 'plural'` appended before the closing `]` of the 79 listed sentence arrays and the one R-80 space; no sentence or meaning text changed (the guard reports no orphaned review-card keys).
- [ ] `node dev/flow.js guard` has no FIX or STOP.
- [ ] The screenshot shows `Use the formal “you” (Sie).` under the prompt in light and dark.

**Stop and report if:** a listed sentence can’t be found by its text; a listed sentence turns out to have an accepted text with du / tú / tu (check 4 fails on it): leave it unmarked and report it; anything outside the owned files would need to change.

### WP3 — Pictures for unit 47

- **Agent:** parlance-illustrator
- **Model:** sonnet
- **Runs:** after the integration step has merged WP1 (and WP2)
- **Owns (may edit):** `js/core/pics.js` (new entries only), `design/pictures/briefs-src.txt` (a new section at the end headed `# ---- unit 47, Getting things done (release 4.57.0) ----`), and the files the tools regenerate (`design/pictures/briefs.json`, `content/pictures.js`, `design/pictures/words.json` or whatever `tools.js words` writes).
- **Reads first:** `design/pictures/PLAN.md` (drawing rules: no letters or digits, `pk-*` classes only); the brief lines and `PICS` entries for `card`, `bank`, `town-hall`, `wallet`, `form` as style models; the “units 45–46” section at the end of `briefs-src.txt` as the model section.
- **Must not touch:** lesson content files (no fourth vocab fields are needed), `dev/test.js`, anything in `js/` except `pics.js`.

**Spec.** Run `node design/pictures/tools.js inventory && node design/pictures/tools.js briefs && node design/pictures/tools.js check` and decide every undecided concept from unit 47 as below. Concept ids are the slugs the inventory prints for each word’s first meaning; use those ids.

Draw (batch `b-errands`; 64 × 64, role classes only, no letters or digits):

| Words (de / es / it) | Line | Brief |
|---|---|---|
| das Fundbüro / la oficina de objetos perdidos / l’ufficio oggetti smarriti | `n 0 b-errands <id>` | a wooden counter with an open cardboard box on it; an umbrella handle, one glove and a small teddy bear stick out of the box |
| der Schlüsselbund / el llavero / il mazzo di chiavi | `n 1 b-errands keyring` | a metal ring holding three keys: gold, silver, and one with a red head |
| die Kopfhörer / los audífonos / le cuffie | `n 1 b-errands headphones` | over-ear headphones: a curved band and two round ear cups with soft pads |
| der Personalausweis / la identificación / la carta d’identità | `n 1 b-errands id-card` | a light card with a small head-and-shoulders portrait on the left and three grey lines on the right |
| parken / estacionar / parcheggiare | `v 0 b-errands to-park` | seen from above: a small red car backing into a space between two white lines, a blue parked car beside it |
| der Router | `n 1 b-errands router` | a white box with two antennas on top and three small green lights on its front |
| sperren / bloquear / bloccare | `v 0 b-errands to-block` | the blue bank card (as in `card`) with a closed gold padlock over its middle |

Aliases (`= <concept> <picture>`): el módem and il modem → `router`; die Bankkarte / la tarjeta de débito / la carta di debito → `card`; die Filiale / la sucursal / la filiale → `bank`; das Bürgeramt and l’anagrafe → `town-hall`.

No picture (`- <concept> | <reason>`): lost-property words’ abstract partners: description (`abstract`), whose (`question word`), to belong to (`abstract`), to leave behind (`abstract, would look like to-forget`), forgotten (`abstract`), lost (`abstract`), to claim (`abstract`), reward and finder’s reward (`abstract, would look like money`); town hall: paperwork (`abstract`), queue number (`would look like ticket`), proof of address (`a document, would look like documents`), residence (`abstract`), forbidden (`would need a sign with text`), to be allowed to (`modal verb`); bank: bank transfer (`abstract`), PIN (`digits`), bank statement (`a sheet of numbers, would look like documents`), to deposit (`would look like money`); customer service: customer service (`abstract`), on hold and phone queue (`abstract, would look like phone`), outage (`abstract`), to restart (`abstract`), technician and operator (`a person at work, would look like worker`), customer number (`a number`). Words whose concept is already decided (form, to fill in, to sign, wallet, to open, connection) keep their existing decision.

**Steps.** Brief lines; draw the seven into `PICS`; `node design/pictures/tools.js words && node design/pictures/tools.js check` (must end with `ok`); `NODE_PATH="$(npm root -g)" node design/pictures/tools.js shots b-errands` and look at both contact sheets; run the suite through the lock; commit `Pictures for unit 47 (7 drawn)`.

**Acceptance criteria:**
- [ ] `tools.js check` ends with `ok`, and its coverage table shows no undecided concept.
- [ ] The `b-errands` contact sheets (light and dark) show seven pictures inside the grid, none with letters or digits.
- [ ] `P.picFor` of de-47-1 `der Schlüsselbund` is `keyring`, of es-47-4 `el módem` is `router`, of it-47-3 `la carta di debito` is `card` (checked with `node -e` through `dev/flow.js` or in the suite log).
- [ ] The suite (through the lock) ends with `FAIL 0`.

**Stop and report if:** a concept the plan calls drawable turns out to be already decided as `-` by an older line, or a word picks up a wrong-sense picture that would need a fourth vocab field (report the word; don’t edit content).

## Integration

Done by the orchestrator (or one parlance-chores agent, haiku) after merging WP1-de, WP1-es, WP1-it and WP2, before WP3:

- [ ] Merge order: WP2, then WP1-de, WP1-es, WP1-it. `content/glossary.js` blocks sit at three different anchors and `de-9-more.js` is only WP1-de’s, so the merges are clean; if git still reports a conflict in `glossary.js`, keep both sides.
- [ ] `dev/test.js`: `ok(lessonCount === 552, …)` → `564`.
- [ ] `CLAUDE.md`: “46 units and 184 lessons” → “47 units and 188 lessons”. `docs/ARCHITECTURE.md` (Adding a language, step 5): “30–46” → “30–47”.
- [ ] `js/core/art.js`, `UNIT_ART`, after `'Climate & the planet'`: `'Getting things done': '<path d="M9 4.5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-12a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="3" rx="1"/><path d="M8.5 13l2.5 2.5 4.5-5"/>',`
- [ ] Run the suite through the lock: `FAIL 0`. Then WP3.
- [ ] Voices: `node dev/voices.js --dry` and put its per-language counts in the hand-off to the **Parlance voices** task (unit 47’s lines; WP2 changes no spoken text). Tell Matt the new lines use the device’s voice until they’re recorded.
- [ ] `js/config.js`: `APP_VERSION` 4.57.0 and the `RELEASES` entry below (ship step).
- [ ] `flow/ROADMAP.md` at ship: R-77 and R-80 → `done (4.57.0)`.

## Release notes

- **Title:** Getting things done
- **Notes:**
  - A new B1 unit in every language for everyday errands: the lost and found, the town hall, the bank and a call to customer service.
  - When an answer needs the formal or the plural “you”, the question now tells you.

## Verification plan

- Commands (all `npm test` runs through the lock): `npm test` (`FAIL 0`), `node dev/flow.js guard` (no STOP, no FIX), `node design/pictures/tools.js check` (`ok`), `node dev/voices.js --dry` (counts for the hand-off), `node dev/contrast.js` (`ok`; no color changed, run as a guard).
- Screens: run each command exactly as written, once at the default 412px and once more with `--width 360`, both schemes (`--scheme both`), and attach every image:
  - `node dev/flow.js shots --out flow/shots/2026-12-02/after --lang de --scheme both --steps "js:startLesson('de-47-1');wait:900;shot:de-47-1-intro;click:Start lesson;wait:900;shot:de-47-1-words;reload;wait:700;js:beginSession('practice','de',[makeEx('type-e2t', getLesson('de-36-2'),'s',0)]);wait:900;shot:de-you-formal"`
  - `node dev/flow.js shots --out flow/shots/2026-12-02/after --lang es --scheme both --steps "js:startLesson('es-47-3');wait:900;shot:es-47-3-intro;click:Start lesson;wait:900;shot:es-47-3-words;reload;wait:700;js:beginSession('practice','es',[makeEx('bank-e2t', getLesson('es-42-3'),'s',2)]);wait:900;shot:es-you-plural"`
  - `node dev/flow.js shots --out flow/shots/2026-12-02/after --lang it --scheme both --steps "js:startLesson('it-47-4');wait:900;shot:it-47-4-intro;click:Start lesson;wait:900;shot:it-47-4-words;reload;wait:700;js:beginSession('practice','it',[makeEx('type-e2t', getLesson('it-13-1'),'s',4)]);wait:900;shot:it-you-plural"`
  - Pass: each intro shows the new unit sign (a clipboard with a tick) and the level B1 Intermediate in its eyebrow; the words card shows pictures for the keyring/headphones rows (47-1), none cut off; each `you` shot shows the hint as one muted line under the English prompt, no sideways scroll at 360px.
  - `NODE_PATH="$(npm root -g)" node design/pictures/tools.js shots b-errands` (light and dark sheets).
- Spot checks for the reviewer: read xx-47-2 side by side in the three languages (the must-not / don’t-have-to contrast is the point of the lesson); confirm the es lessons use *ustedes* and Latin American words; sample ten of WP2’s marks and confirm each sentence’s only answers really are formal or plural; play es-47-4 once to the end.

## Risks and rollback

- A mark on a sentence that also accepts an informal answer would mislead: test 4 fails on it. A mark never changes grading, so the worst case is a hint the learner didn’t need.
- New B1 lessons shift the “Unit N” number shown for B2–C2 units by one; progress, checkpoints (keyed by unit title) and placement (by level) are unaffected, and lessons added before a learner’s furthest lesson show as open, not as their next stop (`nextLesson()`).
- Until the voices task runs, unit 47 uses the device’s voice (as every release since 4.55.0 has until its recording).
- Rollback: `git revert` the release commit on `main`, bump to 4.57.1, republish, set `latest` in both homes. No saved shape changes, so nothing to migrate.

## Notes for the orchestrator

- **R-78** (él/tú note on an article): POLICY Amber says “never reject an answer that counts today”, so the roadmap’s first option (apply the rule only before a verb) can’t ship without Matt; only the note’s wording can change. Not planned this cycle; the row now says so.
- **R-79:** this plan applies its two points for this cycle (the `flock` lock for every suite run; exact 412px and 360px shot commands). Making them permanent means editing the agent files and the skill, which is the automation; left open.
- **Counts:** WP2 marks 79 existing sentences (de 17 formal + 4 plural, es 22 + 12, it 18 + 6); WP1-de marks de-46-4’s two, so 81 existing sentences carry a mark, plus whatever unit 47 adds. The thresholds in WP2’s check 3 are the authority. The scan found these by pronouns and a few verb forms; sentences that are formal or plural only through an es/it verb ending may remain (R-82).

## Outcome

- **Shipped:** 4.57.0 on 2026-12-16 (cycle 2026-12-16): WP1 de/es/it (unit 47), WP2 (which-you hints, 79 marks + R-80), WP3 (7 pictures, 5 aliases, 25 none) | **Dropped:** none | **Escalated:** none
- **Review:** FIX round 1 (es tip asterisks, it-47-2 *non dovere* tip, it-47-4 “He says” variants, plural-only nouns to `'pl'`, eröffnen picture off, de-47-2 “take a number”, 24 glossary entries), then SHIP. Suggestions are R-83 to R-85.
- **Voices:** 362 lines (de 135, es 124, it 103; 8,416 characters) not recorded here (texttospeech.googleapis.com blocked by this environment’s proxy); handed to the Parlance voices task.
- **Notes for the next cycle:** four-process `npm test` was OOM-killed even with one agent running; every run used `-- --serial` through the flock (≈10–25 min). A learner web note (fmx9a58bop3nz) is a support question about opening the Claude version, for Matt, not a build item.
