# Consumer life: a B2 unit for life as a customer, and a clear way into Parlance in Claude

- **Cycle:** 2026-12-20
- **Status:** shipped (4.58.0)
- **Release:** 4.58.0 (minor: new content and a small web feature)
- **Base:** `main` at e921fd9 (4.57.0)
- **Proposals built:** none. Web note fmx9a58bop3nz (no proposal) is answered by WP2 and closed with `--notes` at ship. Matt’s approved pfmwm305wk (birds v2) is his own Red program with his own review gates and is not planned here.
- **Roadmap items:** R-81, R-84, R-85, R-86 (new, follows up R-76)

## Why this, why now

**Feedback.** The one open note (fmx9a58bop3nz, a B2 Spanish learner on the web version, Me screen, 4.56.3, written 2026-12-04) says the link to Parlance in Claude has never loaded for them, though they have a paid Claude plan, and asks how the Claude version works. R-76 dealt with an earlier note like this: the artifact was private, and Matt shared it with anyone who has the link on 2026-12-01. This note came three days after that. The web version still explains nothing. Today, at 412px (`flow/shots/2026-12-20/before/light-es-talk-web.png`, `light-es-me-web.png`), Talk and Me → Tutor access show an orange “Open Parlance in Claude” button and one line about progress, and nothing else: not that it needs a Claude account, not that you sign in at claude.ai first, not that it opens in the browser, not what to try when it doesn’t load. WP2 adds a short “How Parlance in Claude works” sheet next to every one of those buttons, with a “Copy link” action for pasting the link into a signed-in browser. This is copy and UI only. It touches no accounts, hosts or database.

**Content.** R-81 is a B2 unit, “Consumer life”. B2 has 28 lessons per language against 36 at B1, and the course has no unit about being a customer. Unit 48 adds four B2 lessons per language (B2 28 → 32), built on four grammar ideas. On 2026-12-20 I checked each one against every tip title, body, example and table in the three languages, and none is the focus of an existing tip:
- *so … that* with adjectives: so … dass, tan … que, così … che.
- *I was told / I was promised*, where the person can’t be the subject: mir wurde gesagt, me dijeron, mi è stato detto.
- *so much / so many … that*: so viele … dass / sodass, tanto … que, tanto … che / tanto da.
- *any*: jeder or irgendein, cualquier / cualquiera, qualsiasi / qualunque.

The scan also showed that je … desto, causative lassen / fare, “should have”, provided/unless, too … to, the future perfect, lässt sich and indem are already taught, so they were dropped. **Housekeeping** (R-84, R-85) rides on the content packages: 20 meanings that list the same English twice, and four small slips. Each is in that language’s own files and keeps every review-card key. Three packages, 4 new lessons per language (the cap is 8).

## Gate

| Package | Zone | Why | Extra checks (Amber) |
|---|---|---|---|
| WP1 (de, es, it) | Green | POLICY “New content in the existing shape”: unit 48 in all three languages in this release, new ids `xx-48-1` … `xx-48-4` (the snapshot’s next free unit). R-84/R-85: “Fixes to existing content that keep every review-card key” (only duplicate English meanings, a gender field and one tip word change; no word or sentence text changes) | — |
| WP2 | Green | POLICY “UX and UI polish … clarity, copy” and “Learner feedback”. Edits `js/core/caps.js`, `js/ui/talk.js` and `styles/features.css` (existing tokens only; no colors), plus tests. No new outside host (the link is the existing `FRIENDS.links.claude`), no database path, no saved state, no account or privacy change; nothing is emailed | — |
| WP3 | Green | POLICY “word pictures drawn in code (`PICS`)” for unit 48’s words; no Recraft | — |

Nothing in this plan is Red. No question for Matt. (One thing for him to know, not a question: see “Notes for the orchestrator”.)

## Work packages

**Order and parallelism.** WP1-de, WP1-es, WP1-it and WP2 run at the same time in four worktrees; their files don’t overlap (see each “Owns”). WP3 runs after the integration step has merged WP1. Voices are recorded later by the orchestrator’s voice step or the **Parlance voices** task; until then the new lines use the device’s voice.

**Running the tests (all packages, integration and verifier).** The container has 8 GB, and parallel runs get OOM-killed, so every run goes in one process (`--serial`), behind a shared lock, with a 15-minute limit, and writes its log to `flow/shots/test.log` in your worktree. Never run `npm test` any other way. The tool’s foreground limit is 10 minutes, so start the run in the background and poll it:

```sh
mkdir -p flow/shots && (flock /tmp/parlance-npm-test.lock timeout 900 env NODE_OPTIONS=--max-old-space-size=6144 npm test -- --serial > flow/shots/test.log 2>&1; echo "exit $?" >> flow/shots/test.log) > /dev/null 2>&1 &
# then, every 3–4 minutes, until the last line is "exit <n>":
sleep 200; tail -5 flow/shots/test.log
```

The run may wait for another agent’s run to finish before it starts. When it ends, read the `FAIL:` lines with `grep -n "FAIL" flow/shots/test.log | head -40`. `exit 124` means the 15-minute limit cut it off: run it once more. If it is cut off again, report it.

### WP1 — Unit 48 “Consumer life” (B2), in German, Spanish and Italian, plus R-84 and R-85

- **Agent:** parlance-content, one per language (WP1-de, WP1-es, WP1-it)
- **Model:** sonnet
- **Runs:** first, the three in parallel worktrees, in parallel with WP2
- **Owns (may edit):**
  - `content/<lang>-9-more.js`: the header comment (line 2), a new statement appended after the file’s last line `]));`, and the duplicate-meaning lines listed for your language under R-84 below.
  - `content/glossary.js`: one new block of your language only, at your anchor (no other line):
    - **de:** directly below the German unit-47 block, i.e. directly above the line `/* units 45–46 (4.51.0) */` that comes right before `Object.assign(LESSON_GLOSS.es, {` (today line 584).
    - **es:** directly below the Spanish unit-47 block, i.e. directly above the first `Object.assign(LESSON_GLOSS.it, {` after the line `/* unit 47 (4.57.0) */` that heads the Spanish block (today line 607).
    - **it:** at the very end of the file, after the Italian unit-47 block.
    - Each block is `/* unit 48 (4.58.0) */` on its own line, then `Object.assign(LESSON_GLOSS.<lang>, { … });`.
  - Only the lines listed for your language under R-84 and R-85 below, in these files: **de** `content/de-3-more.js`, `de-4-b1.js`, `de-4-b2.js`, `de-8-more.js`; **es** `content/es-1b-more.js`, `es-4-a1.js`, `es-4-c1.js`, `es-4-c2.js`, `es-8-more.js`; **it** `content/it-8-more.js`.
- **Reads first:** `CLAUDE.md`; `.claude/agents/parlance-content.md`; your language’s unit 47 at the end of `content/<lang>-9-more.js` (the newest model, for lesson shape, how many English variants to give, and the third sentence field); your language’s unit 34 (`<lang>-34-*`, B2) in `content/<lang>-4-b2.js` for B2 tone.
- **Must not touch:** `index.html`, `js/` (including `js/config.js` and `js/core/art.js`), `dev/test.js`, docs, picture files, `styles/`, any content file or line not listed above, other languages’ glossary blocks.

**Spec.**

*File.* Change the header comment to `/* <Language>: C2 units 45 (the mind) and 46 (climate & the planet); B1 unit 47 (getting things done); B2 unit 48 (consumer life) */` (`German`, `Spanish`, `Italian`). After the last `]));`, add one blank line and:

```js
COURSE_SRC.<lang>.push(
U('Consumer life', 'B2', [
  L('<lang>-48-1', 'Sending it back', T(…), [vocab], [sentences], [blanks]),
  L('<lang>-48-2', 'A complaint that works', …),
  L('<lang>-48-3', 'Online reviews', …),
  L('<lang>-48-4', 'Repairs and warranties', …)
]));
```

The course sorts units by level and keeps file order inside a level, so this unit becomes the last B2 unit, after “Science & technology”, with nothing else changed. `LANG_FILES` and `index.html` already load `9-more`.

*Every lesson* has exactly the 8 vocab items below: text, gender and first English meaning as given, with natural extra meanings after a `|`. It has exactly 5 sentences on the themes below, in this order, and exactly 3 blanks as below, right option first. The tip is 3–5 short sentences that show the bold forms listed, with the examples and the table listed. No table in this unit is a drill table: every table has a head. Use the typographic apostrophe ’ everywhere. In Italian, the sentence-ending period goes outside a bold example (`**È mio**.`). Sentence English is given below. Add the natural variants a learner might type (contractions and full forms, *so that* / *that*, *I sent it back* / *I returned it*). In es and it, add the feminine twin where the speaker’s gender shows (*decepcionado|decepcionada*, *sorpreso|sorpresa*, *deluso|delusa*).

*Which “you”.* No sentence below has *you* in its first English meaning, so none gets a third field. If you add an English variant with *you*, apply the rule from unit 47’s plan (`'formal'` or `'plural'` only when every accepted text uses that “you”), or leave that variant out.

**xx-48-1 `Sending it back`**: *so* + adjective or adverb + *that*.

| | German | Spanish | Italian |
|---|---|---|---|
| Tip title | `so …, dass: so … that` | `tan … que: so … that` | `così … che: so … that` |
| Idea and bold forms | Put **so** before an adjective or adverb and add the result with **dass** after a comma. The verb goes to the end of the dass clause: Die Schuhe waren **so** eng, **dass** ich nicht laufen **konnte**. Don’t mix it up with **zu** (too), which takes **um … zu**. | Put **tan** before an adjective or adverb and add the result with **que**: Los zapatos eran **tan** apretados **que** no podía caminar. **tan** never changes, but the adjective still agrees: la chamarra **tan** apretad**a**. Don’t mix it up with **tan … como**, which compares (as … as). | Put **così** before an adjective or adverb and add the result with **che**: Le scarpe erano **così** strette **che** non riuscivo a camminare. **talmente** works the same and sounds stronger: **talmente** piccola **che**. The verb after che is a normal indicative. |
| Examples | `Die Schuhe waren so eng, dass ich nicht laufen konnte.` / `Das Paket war so beschädigt, dass ich es zurückgeschickt habe.` / `Der Pullover war so klein, dass ich ihn umgetauscht habe.` | `Los zapatos eran tan apretados que no podía caminar.` / `El paquete llegó tan dañado que lo regresé.` / `La chamarra me quedaba tan apretada que la cambié.` | `Le scarpe erano così strette che non riuscivo a camminare.` / `Il pacco è arrivato così danneggiato che l’ho restituito.` / `La giacca era talmente piccola che l’ho cambiata.` |
| Table | `['So … that', ['Part', 'German', 'Example'], [['so + adjective', '**so** eng', 'Die Schuhe waren **so** eng,'], ['dass + result, verb last', '**dass** … konnte', '**dass** ich nicht laufen **konnte**.'], ['a separable verb', 'umge**tauscht**', 'dass ich ihn **umgetauscht** habe.']]]` | `['So … that', ['Part', 'Spanish', 'Example'], [['tan + adjective', '**tan** apretados', 'Los zapatos eran **tan** apretados'], ['que + result', '**que** …', '**que** no podía caminar.'], ['compare instead', '**tan** … **como**', 'Es **tan** caro **como** el otro.']]]` | `['So … that', ['Part', 'Italian', 'Example'], [['così + adjective', '**così** strette', 'Le scarpe erano **così** strette'], ['stronger', '**talmente** piccola', 'La giacca era **talmente** piccola'], ['che + result', '**che** …', '**che** non riuscivo a camminare.']]]` |
| Vocab | zurückschicken: to send back; die Rücksendung (f) return; das Etikett (n) tag\|label; die Verpackung (f) packaging; erstatten: to refund; beschädigt: damaged; unbenutzt: unused; umtauschen: to exchange | regresar: to send back\|to return; la devolución (f) return; la etiqueta (f) tag\|label; el empaque (m) packaging; reembolsar: to refund; dañado: damaged; sin usar: unused; cambiar por: to exchange for | restituire: to send back\|to return; il reso (m) return; il cartellino (m) tag\|price tag; la confezione (f) packaging; rimborsare: to refund; danneggiato: damaged; mai usato: unused\|never used; cambiare con: to exchange for |
| Blanks | `Die Schuhe waren ___ eng, dass ich nicht laufen konnte. (so)` → `so\|zu\|sehr`; `Das Paket war so beschädigt, ___ ich es zurückgeschickt habe. (that)` → `dass\|das\|ob`; `Der Pullover war so klein, dass ich ihn ___ habe. (exchanged)` → `umgetauscht\|umtauschen\|umtauscht` | `Los zapatos eran ___ apretados que no podía caminar. (so)` → `tan\|tanto\|tantos`; `El paquete llegó tan dañado ___ lo regresé. (that)` → `que\|como\|de`; `La chamarra me quedaba tan ___ que la cambié. (tight)` → `apretada\|apretado\|apretadas` | `Le scarpe erano ___ strette che non riuscivo a camminare. (so)` → `così\|troppo\|come`; `Il pacco è arrivato così danneggiato ___ l’ho restituito. (that)` → `che\|di\|come`; `La giacca era ___ piccola che l’ho cambiata. (so, stronger)` → `talmente\|tale\|tanta` |

Sentences (5, in this order; the first English meaning is given):
1. *The shoes were so tight that I couldn’t walk.* de `Die Schuhe waren so eng, dass ich nicht laufen konnte.` · es `Los zapatos eran tan apretados que no podía caminar.` · it `Le scarpe erano così strette che non riuscivo a camminare.`
2. *I’d like to exchange this jacket for a bigger size.* de `Ich möchte diese Jacke gegen eine größere umtauschen.` · es `Quisiera cambiar esta chamarra por una talla más grande.` · it `Vorrei cambiare questa giacca con una taglia più grande.`
3. *The package arrived so damaged that I sent it back right away.* de `Das Paket kam so beschädigt an, dass ich es sofort zurückgeschickt habe.` · es `El paquete llegó tan dañado que lo regresé de inmediato.` · it `Il pacco è arrivato così danneggiato che l’ho restituito subito.`
4. *Unused items can be exchanged within thirty days.* de `Unbenutzte Artikel kann man innerhalb von dreißig Tagen umtauschen.` · es `Los artículos sin usar se pueden cambiar en un plazo de treinta días.` · it `Gli articoli mai usati si possono cambiare entro trenta giorni.`
5. de *The money was refunded so quickly that I was surprised.* `Das Geld wurde so schnell erstattet, dass ich überrascht war.` · es *They refunded my money so quickly that it surprised me.* `Me reembolsaron el dinero tan rápido que me sorprendió.` · it *They refunded me so quickly that I was surprised.* `Mi hanno rimborsato così in fretta che sono rimasto sorpreso.` (alt text `…che sono rimasta sorpresa.`)

**xx-48-2 `A complaint that works`**: “I was told / I was promised”, where the person can’t be the subject.

| | German | Spanish | Italian |
|---|---|---|---|
| Tip title | `Mir wurde gesagt: I was told` | `Me dijeron: I was told` | `Mi è stato detto: I was told` |
| Idea and bold forms | English makes the person the subject: *I was told*, *we were promised*. German can’t. The person stays in the dative and there is no ich: **Mir wurde gesagt**, dass … ; **Uns wurde** eine Erstattung **versprochen**. *Ich wurde gesagt* is wrong. **wurde** agrees with the thing: Mir **wurden** zwei Gutscheine angeboten. In speech, **Man hat mir gesagt** says the same. | Spanish says “I was told” with the they-form and a pronoun, with no “they” in sight: **Me dijeron** que el pedido llegaba el lunes. **Nos prometieron** un reembolso. *Fui dicho* is wrong. In a formal letter, use **se me** + verb: **Se me informó** que … | Italian keeps the person as **mi**, **ci**, **gli**, **le**: **Mi è stato detto** che … *Sono stato detto* is wrong. The participle agrees with the thing, not with you: **Mi è stata promessa** una risposta. The everyday version is the they-form: **Mi hanno detto**, **Ci hanno promesso**. |
| Examples | `Mir wurde gesagt, dass das Paket am Montag kommt.` / `Uns wurde eine Erstattung versprochen.` / `Man hat mir einen Gutschein angeboten.` | `Me dijeron que el paquete llegaba el lunes.` / `Nos prometieron un reembolso.` / `Se me informó que el pedido estaba en camino.` | `Mi è stato detto che il pacco arrivava lunedì.` / `Ci hanno promesso un rimborso.` / `Mi è stata offerta una sostituzione.` |
| Table | `['I was told: the person stays in the dative', ['English', 'German'], [['I was told', '**Mir wurde gesagt**'], ['we were promised', '**Uns wurde versprochen**'], ['she was offered', '**Ihr wurde angeboten**'], ['I was offered two vouchers', '**Mir wurden** zwei Gutscheine **angeboten**']]]` | `['I was told: me dijeron', ['English', 'Everyday', 'Formal'], [['I was told', '**Me dijeron**', '**Se me dijo**'], ['we were promised', '**Nos prometieron**', '**Se nos prometió**'], ['she was offered', '**Le ofrecieron**', '**Se le ofreció**']]]` | `['I was told: mi è stato detto', ['English', 'Everyday', 'Passive'], [['I was told', '**Mi hanno detto**', '**Mi è stato detto**'], ['we were promised', '**Ci hanno promesso**', '**Ci è stato promesso**'], ['she was offered', '**Le hanno offerto**', '**Le è stato offerto**']]]` |
| Vocab | die Beschwerde (f) complaint; die Bestellung (f) order; die Lieferung (f) delivery; versprechen: to promise; der Gutschein (m) voucher\|coupon; verlangen: to demand; der Ersatz (m) replacement; enttäuscht: disappointed | el reclamo (m) complaint; el pedido (m) order; la entrega (f) delivery; ofrecer: to offer; el cupón (m) voucher\|coupon; exigir: to demand; el reemplazo (m) replacement; decepcionado: disappointed | la lamentela (f) complaint; l’ordine (m) order; la consegna (f) delivery; promettere: to promise; il buono (m) voucher\|coupon; pretendere: to demand (a false friend: not “to pretend”); la sostituzione (f) replacement; deluso: disappointed |
| Blanks | `___ wurde gesagt, dass das Paket heute kommt. (I was told)` → `Mir\|Ich\|Mich`; `Uns ___ eine Erstattung versprochen. (was)` → `wurde\|wurden\|wurdet`; `Mir ___ zwei Gutscheine angeboten. (were)` → `wurden\|wurde\|wurdest` | `___ dijeron que el pedido llegaba el lunes. (They told me)` → `Me\|Yo\|Mi`; `Nos ___ un reembolso. (they promised)` → `prometieron\|prometimos\|prometió`; `Se ___ informó que el pedido estaba en camino. (to me)` → `me\|mi\|yo` | `Mi è stato ___ che il pacco arrivava lunedì. (told)` → `detto\|detta\|dire`; `Mi è stata ___ una risposta entro tre giorni. (promised)` → `promessa\|promesso\|promesse`; `___ hanno promesso un rimborso. (to us)` → `Ci\|Noi\|Ne` |

Sentences:
1. *I was told that the order would arrive on Monday.* de `Mir wurde gesagt, dass die Bestellung am Montag ankommt.` · es `Me dijeron que el pedido llegaba el lunes.` · it `Mi è stato detto che l’ordine sarebbe arrivato lunedì.`
2. *We were promised a refund within a week.* de `Uns wurde eine Erstattung innerhalb einer Woche versprochen.` · es `Nos prometieron un reembolso en un plazo de una semana.` · it `Ci hanno promesso un rimborso entro una settimana.`
3. *I would like to make a complaint about the delivery.* de `Ich möchte mich über die Lieferung beschweren.` · es `Quiero hacer un reclamo por la entrega.` · it `Vorrei fare un reclamo per la consegna.` (de English variant: *I’d like to complain about the delivery.*)
4. *I was offered a replacement, but I demand my money back.* de `Mir wurde Ersatz angeboten, aber ich verlange mein Geld zurück.` · es `Me ofrecieron un reemplazo, pero exijo que me devuelvan el dinero.` · it `Mi è stata offerta una sostituzione, ma pretendo il rimborso.`
5. *Nobody answers my complaints, and I am very disappointed.* de `Niemand antwortet auf meine Beschwerden, und ich bin sehr enttäuscht.` · es `Nadie responde a mis reclamos y estoy muy decepcionado.` (alt `…decepcionada.`) · it `Nessuno risponde alle mie lamentele e sono molto deluso.` (alt `…delusa.`)

**xx-48-3 `Online reviews`**: *so much / so many … that*, and a result added to a whole clause.

| | German | Spanish | Italian |
|---|---|---|---|
| Tip title | `so viele …, dass and sodass` | `tanto … que: so much that` | `tanto … che and tanto da` |
| Idea and bold forms | Before a plural noun, say **so viele**; before an uncountable noun, **so viel**: Es hatte **so viele** Kratzer, **dass** ich es zurückgeschickt habe. With a verb, say **so sehr**: Es hat mir **so sehr** gefallen, **dass** ich ein zweites gekauft habe. When the first clause is already complete, **sodass** (one word, after a comma) adds the result: Der Akku hält nur zwei Stunden, **sodass** man ihn ständig aufladen muss. | Before a noun, **tanto** agrees with it: **tanto** ruido, **tanta** gente, **tantos** rayones, **tantas** quejas, then **que**. After a verb, **tanto** never changes: Me gustó **tanto que** compré otro. When the first part is already complete, **de modo que** adds the result: La batería solo dura dos horas, **de modo que** hay que cargarla todo el tiempo. | Before a noun, **tanto** agrees with it: **tanto** rumore, **tanta** gente, **tanti** graffi, **tante** stelle, then **che**. After a verb, it doesn’t change: Mi è piaciuto **tanto che** ne ho comprato un altro. When the subject stays the same, **tanto da** + infinitive is shorter: L’ho usato **tanto da** romperlo in un mese. |
| Examples | `Es hatte so viele Kratzer, dass ich es zurückgeschickt habe.` / `Es hat mir so sehr gefallen, dass ich ein zweites gekauft habe.` / `Der Akku hält nur zwei Stunden, sodass man ihn ständig aufladen muss.` | `Tenía tantos rayones que lo regresé.` / `Me gustó tanto que compré otro.` / `La batería solo dura dos horas, de modo que hay que cargarla todo el tiempo.` | `Aveva tanti graffi che l’ho restituito.` / `Mi è piaciuto tanto che ne ho comprato un altro.` / `L’ho usato tanto da romperlo in un mese.` |
| Table | `['So much, so many', ['With', 'German', 'Example'], [['a plural noun', '**so viele** …, **dass**', 'so viele Kratzer, dass …'], ['an uncountable noun', '**so viel** …, **dass**', 'so viel Lärm, dass …'], ['a verb', '**so sehr**, **dass**', 'Es gefiel mir so sehr, dass …'], ['a whole clause', '…, **sodass**', '…, sodass man ihn ständig aufladen muss.']]]` | `['tanto agrees with the noun', ['Noun', 'Form', 'Example'], [['el ruido', '**tanto**', 'tanto ruido que …'], ['la gente', '**tanta**', 'tanta gente que …'], ['los rayones', '**tantos**', 'tantos rayones que …'], ['las quejas', '**tantas**', 'tantas quejas que …']]]` | `['tanto agrees with the noun', ['Noun', 'Form', 'Example'], [['il rumore', '**tanto**', 'tanto rumore che …'], ['la gente', '**tanta**', 'tanta gente che …'], ['i graffi', '**tanti**', 'tanti graffi che …'], ['le stelle', '**tante**', 'tante stelle che …']]]` |
| Vocab | die Bewertung (f) review\|rating; bewerten: to rate\|to review; der Akku (m) battery; aufladen: to charge; der Kratzer (m) scratch; das Ladekabel (n) charging cable\|charger; die Verarbeitung (f) build quality\|workmanship; das Preis-Leistungs-Verhältnis (n) value for money | la calificación (f) rating\|review; calificar: to rate; la batería (f) battery; cargar: to charge; el rayón (m) scratch; el cargador (m) charger; los acabados (pl) finish\|build quality; la relación calidad-precio (f) value for money | la valutazione (f) rating\|review; valutare: to rate; la batteria (f) battery; caricare: to charge; il graffio (m) scratch; il caricabatterie (m) charger; le finiture (pl) finish\|build quality; il rapporto qualità-prezzo (m) value for money |
| Blanks | `Es hatte ___ viele Kratzer, dass ich es zurückgeschickt habe. (so)` → `so\|zu\|sehr`; `Das Gerät macht so ___ Lärm, dass ich nicht schlafen kann. (much)` → `viel\|viele\|sehr`; `Der Akku hält nur zwei Stunden, ___ man ihn ständig aufladen muss. (so)` → `sodass\|damit\|dass` | `Tenía ___ rayones que lo regresé. (so many)` → `tantos\|tantas\|tan`; `Me gustó ___ que compré otro. (so much)` → `tanto\|tan\|tanta`; `___ gente lo calificó mal que no lo compré. (So many)` → `Tanta\|Tanto\|Tan` | `Aveva ___ graffi che l’ho restituito. (so many)` → `tanti\|tanto\|tante`; `Mi è piaciuto ___ che ne ho comprato un altro. (so much)` → `tanto\|tanti\|tale`; `L’ho usato tanto ___ romperlo in un mese. (that I)` → `da\|che\|di` |

Sentences:
1. *It had so many scratches that I sent it back.* de `Es hatte so viele Kratzer, dass ich es zurückgeschickt habe.` · es `Tenía tantos rayones que lo regresé.` · it `Aveva tanti graffi che l’ho restituito.`
2. *I liked it so much that I bought a second one.* de `Es hat mir so sehr gefallen, dass ich ein zweites gekauft habe.` · es `Me gustó tanto que compré otro.` · it `Mi è piaciuto tanto che ne ho comprato un altro.`
3. de and es: *The battery only lasts two hours, so it has to be charged all the time.* de `Der Akku hält nur zwei Stunden, sodass man ihn ständig aufladen muss.` · es `La batería solo dura dos horas, de modo que hay que cargarla todo el tiempo.` · it: *I used it so much that I broke it in a month.* `L’ho usato tanto da romperlo in un mese.`
4. *The build quality is good and the value for money is excellent.* de `Die Verarbeitung ist gut und das Preis-Leistungs-Verhältnis ist ausgezeichnet.` · es `Los acabados son buenos y la relación calidad-precio es excelente.` · it `Le finiture sono buone e il rapporto qualità-prezzo è ottimo.`
5. *So many people rated it badly that I didn’t buy it.* de `So viele Leute haben es schlecht bewertet, dass ich es nicht gekauft habe.` · es `Tanta gente lo calificó mal que no lo compré.` · it `Tanta gente l’ha valutato male che non l’ho comprato.`

**xx-48-4 `Repairs and warranties`**: *any*.

| | German | Spanish | Italian |
|---|---|---|---|
| Tip title | `jeder or irgendein: any` | `cualquier and cualquiera: any` | `qualsiasi and qualunque: any` |
| Idea and bold forms | English “any” is two words in German. When every one will do, say **jeder**, **jede**, **jedes**: Sie können es in **jeder** Filiale abgeben. When you mean one, no matter which, say **irgendein**, **irgendeine** (with the endings of ein): **Irgendeine** Quittung reicht. For “not any”, use **kein**: Es gibt **keine** Ersatzteile mehr. **jederzeit** means “any time”. | **cualquier** goes before a noun, masculine or feminine, and never changes: **cualquier** sucursal, **cualquier** recibo. After a noun, or on its own, it becomes **cualquiera**: no es un técnico **cualquiera**. For “not any”, Spanish uses **ningún / ninguna**: Ya no queda **ninguna** refacción. **en cualquier momento** means “any time”. | **qualsiasi** and **qualunque** mean “any (at all)”. They go before a singular noun and never change: **qualsiasi** filiale, **qualunque** problema. For “anything”, say **qualsiasi cosa**. For “not any”, use **non** … **nessun / nessuna**: Non c’è **nessun** pezzo di ricambio. **in qualsiasi momento** means “any time”. |
| Examples | `Sie können das Gerät in jeder Filiale abgeben.` / `Irgendeine Quittung reicht, auch ein Foto.` / `Für dieses Modell gibt es keine Ersatzteile mehr.` | `Puede dejarlo en cualquier sucursal.` / `No es un técnico cualquiera: es el mejor de la ciudad.` / `Ya no queda ninguna refacción para este modelo.` | `Può lasciarlo in qualsiasi filiale.` / `Per qualsiasi cosa, chiami il centro assistenza.` / `Non c’è nessun pezzo di ricambio per questo modello.` |
| Table | `['Any: every one, or one at all', ['Meaning', 'German', 'Example'], [['any (every one will do)', '**jeder / jede / jedes**', 'in **jeder** Filiale'], ['any (one, no matter which)', '**irgendein / irgendeine**', '**irgendeine** Quittung'], ['not any', '**kein / keine**', '**keine** Ersatzteile'], ['any time', '**jederzeit**', 'Rufen Sie **jederzeit** an.']]]` | `['Any', ['Where', 'Spanish', 'Example'], [['before a noun', '**cualquier**', '**cualquier** taller'], ['after a noun or alone', '**cualquiera**', 'un técnico **cualquiera**'], ['not any', '**ningún / ninguna**', '**ninguna** refacción'], ['any time', '**en cualquier momento**', 'Llame **en cualquier momento**.']]]` | `['Any', ['Meaning', 'Italian', 'Example'], [['any (at all)', '**qualsiasi / qualunque**', '**qualsiasi** filiale'], ['anything', '**qualsiasi cosa**', 'Per **qualsiasi cosa**, chiami.'], ['not any', '**non** … **nessun / nessuna**', 'Non c’è **nessuna** garanzia.'], ['any time', '**in qualsiasi momento**', 'Chiami **in qualsiasi momento**.']]]` |
| Vocab | die Garantie (f) warranty\|guarantee; die Reparatur (f) repair; der Kostenvoranschlag (m) estimate\|quote; das Ersatzteil (n) spare part; defekt: faulty\|broken; die Werkstatt (f) repair shop\|workshop; gültig: valid; irgendein: any (at all) | la garantía (f) warranty\|guarantee; la reparación (f) repair; la cotización (f) estimate\|quote; la refacción (f) spare part; defectuoso: faulty; el taller (m) repair shop\|workshop; válido: valid; cualquier: any | la garanzia (f) warranty\|guarantee; la riparazione (f) repair; il preventivo (m) estimate\|quote; il pezzo di ricambio (m) spare part; difettoso: faulty; il centro assistenza (m) service center\|repair shop; valido: valid; qualsiasi: any |
| Blanks | `Sie können das Gerät in ___ Filiale abgeben. (any, every one will do)` → `jeder\|jede\|jedem`; `___ Quittung reicht, auch ein Foto. (Any at all)` → `Irgendeine\|Irgendein\|Irgendeinen`; `Für dieses Modell gibt es ___ Ersatzteile mehr. (not any)` → `keine\|keinen\|nicht` | `Puede dejarlo en ___ sucursal. (any)` → `cualquier\|cualquiera\|cualesquiera`; `No es un técnico ___: es el mejor de la ciudad. (just any)` → `cualquiera\|cualquier\|algún`; `Ya no queda ___ refacción para este modelo. (not any)` → `ninguna\|ningún\|alguna` | `Può lasciarlo in ___ filiale. (any)` → `qualsiasi\|tutte le\|qualcosa`; `Per ___ cosa, chiami il centro assistenza. (any)` → `qualsiasi\|nessuna\|quale`; `Non c’è ___ pezzo di ricambio per questo modello. (not any)` → `nessun\|nessuno\|qualsiasi` |

Sentences:
1. *The phone is still under warranty, so the repair is free.* de `Das Handy hat noch Garantie, also ist die Reparatur kostenlos.` · es `El celular todavía tiene garantía, así que la reparación es gratis.` · it `Il telefono è ancora in garanzia, quindi la riparazione è gratuita.`
2. *Any branch can send it to the repair shop.* de `Jede Filiale kann es in die Werkstatt schicken.` · es `Cualquier sucursal puede mandarlo al taller.` · it `Qualsiasi filiale può mandarlo al centro assistenza.`
3. *Any receipt will do, even a photo.* de `Irgendeine Quittung reicht, auch ein Foto.` · es `Cualquier recibo sirve, incluso una foto.` · it `Qualsiasi scontrino va bene, anche una foto.`
4. *The repair shop sends an estimate before any repair.* de `Die Werkstatt schickt vor jeder Reparatur einen Kostenvoranschlag.` · es `El taller manda una cotización antes de cualquier reparación.` · it `Il centro assistenza manda un preventivo prima di qualsiasi riparazione.`
5. *The screen is faulty, but there are no spare parts left.* de `Der Bildschirm ist defekt, aber es gibt keine Ersatzteile mehr.` · es `La pantalla está defectuosa, pero ya no queda ninguna refacción.` · it `Lo schermo è difettoso, ma non c’è più nessun pezzo di ricambio.`

Spanish is Latin American throughout: *ustedes*, never *vosotros*; *celular*, *chamarra*, *regresar* (to return a purchase), *el empaque*, *la refacción*, *la cotización*, *el rayón*, *manda*. Italian uses *Lei* with the clerk (*Può lasciarlo*, *chiami*) and has ’ in every elision.

**R-84: duplicate English meanings (keep the first, delete the later identical copies; change nothing else on the line).**
- **de:** in `content/de-4-b1.js`, de-33-2 `Wir haben den Zug verpasst, weil wir zu spät waren.`, de-33-3 `Wir checken um zehn Uhr ein.`, de-33-4 `Als ich zehn war, bin ich zum ersten Mal geflogen.`; in `content/de-4-b2.js`, de-35-2 `Der Zugang zur Bildung hängt oft vom Einkommen der Eltern ab.` and `Das System benachteiligt Kinder aus armen Familien.`; in `content/de-8-more.js`, de-43-3 `Es waren die Journalisten, die dem Minister widersprachen.`; in `content/de-9-more.js`, de-46-4 `Möge der Wandel gelingen, bevor es zu spät ist.` and de-47-4 `Die Verbindung ist seit gestern wieder langsam.`
- **es:** in `content/es-1b-more.js`, es-23-4 `Tengo ganas de ir a la playa.`; in `content/es-4-a1.js`, es-30-1 `¿De dónde eres?`; in `content/es-4-c1.js`, es-37-2 `Por el contrario, los países que invirtieron más mejoraron sus resultados.`; in `content/es-4-c2.js`, es-38-1 `Habla como si fuera el dueño del lugar.` and `Tu chiste no está nada mal, pero el tono es sarcástico.`, es-39-3 `Antes de que llegaran los españoles, los mexicas dominaban gran parte del centro de México.`; in `content/es-9-more.js`, es-46-4 `Mi esperanza es que vivan en un mundo sostenible.`, es-47-2 `Usted no debe estacionar aquí.`, es-47-3 `Después de la transferencia, el dinero llega en un día.`, es-47-4 `La conexión está lenta otra vez desde ayer.` (three copies: keep one).
- **it:** in `content/it-9-more.js`, it-46-2 `Il lago si è prosciugato: deve aver piovuto pochissimo quest’anno.` and it-47-4 `Da ieri la connessione è di nuovo lenta.` (three copies: keep one).
- Check with this one-liner (from the repo root); it must print nothing for your language:
  `node -e 'const fs=require("fs"),vm=require("vm");const c={LANG_IDS:["de","es","it"]};vm.createContext(c);vm.runInContext(fs.readFileSync("js/core/content.js","utf8").split("/* ----- assembled course")[0]+";this.S=COURSE_SRC",c);for(const f of fs.readdirSync("content"))if(/^(de|es|it)-.*\.js$/.test(f))vm.runInContext(fs.readFileSync("content/"+f,"utf8"),c);for(const l of ["de","es","it"])for(const u of c.S[l])for(const x of u.lessons)for(const it of [...x.vocab,...x.sentences])if(new Set(it.e.map(s=>s.trim())).size!==it.e.length)console.log(x.id,it.t)'`

**R-85: older slips (only these characters change).**
- **de:** `content/de-3-more.js` line 91 (de-17-4 tip body): `To move something *to* a date` → `To move something to a date` (single asterisks aren’t rendered).
- **es:** `content/es-8-more.js` line 10: `['los medios', 'the media|news media', 'm']` → `'pl'` as the third field.
- **it:** `content/it-8-more.js` line 10: `['le dimissioni', 'resignation|resignations', 'f']` → `'pl'`; `content/it-9-more.js` line 65: `['le emissioni', 'emissions|emission', 'f']` → `'pl'`.

**Steps.**
1. Write the unit in `content/<lang>-9-more.js` as specified (header comment, then the new `COURSE_SRC.<lang>.push(…)`).
2. Make the R-84 and R-85 edits for your language; run the one-liner (prints nothing for your language).
3. Run the suite (the command at the top of “Work packages”). Add every word it lists as unglossed for `^<lang>-48-` to your glossary block at your anchor.
4. Run it again until the only failure is `lesson count 568` (one language alone adds 4 lessons; the integration step sets the number).
5. `node dev/flow.js guard`: no FIX or STOP from your files.
6. Read your four lessons once more as a B2 learner would.
7. Commit in your worktree: `<Language> unit 48: consumer life (4 lessons); duplicate meanings and slips` with the attribution lines.

**Acceptance criteria:**
- [ ] `content/<lang>-9-more.js` has unit `Consumer life` (B2) with exactly `<lang>-48-1` `Sending it back`, `<lang>-48-2` `A complaint that works`, `<lang>-48-3` `Online reviews`, `<lang>-48-4` `Repairs and warranties`. Each has 8 vocab, 5 sentences and 3 blanks: vocab texts, genders and first meanings exactly as above, sentence texts exactly as above (alternatives may be added after `|`), blanks exactly as above.
- [ ] Every table in unit 48 has a head (none is `null`), so no new form drill appears.
- [ ] The suite fails only on the lesson count and lists no unglossed word for `<lang>-48-`.
- [ ] The R-84 one-liner prints nothing for your language; the R-85 lines read as specified.
- [ ] The guard shows no FIX or STOP caused by your files; es has no *vosotros* forms; it has no straight apostrophes.
- [ ] `git diff --stat` lists only the files in your “Owns”, and the glossary diff is one block at your anchor.

**Stop and report if:** a listed word has no clear Latin American Spanish or standard Italian equivalent with the given meaning; a blank turns out to have two right options in context; a sentence can’t be written without a word that isn’t taught by then and isn’t a common function word; the suite fails on anything in another package’s files.

### WP2 — “How Parlance in Claude works” on the web version (note fmx9a58bop3nz, R-86)

- **Agent:** parlance-builder
- **Model:** sonnet
- **Runs:** first, in parallel with WP1 (own worktree)
- **Owns (may edit):** `js/core/caps.js` (the block after `openInClaude()`, and `tutorOptions()`), `js/ui/talk.js` (`webTalk()` only), `styles/features.css` (two new rules right after the `.ai-picker` rule, today line 191), `dev/test.js` (a new section 17 at the end of `laterSections()`, after section 16’s closing brace and before the function’s own closing brace; nothing else).
- **Reads first:** `js/core/caps.js` whole (`copyThen()`, `aiPicker()`, `openInClaude()`, `tutorOptions()`); `webTalk()` in `js/ui/talk.js`; `sheet()` in `js/ui/shell.js` (actions are `{ label, primary, run }`; the sheet closes after `run` unless it returns truthy); the Tutor access card in `renderMe()` in `js/ui/me.js` (lines 178–183, read only) and the web branch of Lessons on demand in `js/ui/learn.js` (lines 261–266, read only), which both reach `tutorOptions()`; `.linkish` in `styles/base.css`; section 12’s web tests in `dev/test.js` (`makeDom({ web: sb, … })`, `fakeSupabase`) as the model.
- **Must not touch:** `js/core/host.js`, `js/config.js` (`FRIENDS.links` stays as it is), `js/ui/me.js`, `js/ui/learn.js`, `styles/tokens.css`, `index.html`, content files, docs.

**Spec.**

*What learners see.* Wherever the web version shows the orange “Open Parlance in Claude” button, an underlined text button, **How Parlance in Claude works**, sits right below it. That means Talk (under the notice), Me → Tutor access and Learn → Lessons on demand. The last two come through `tutorOptions()`. Tapping it opens a sheet titled **Parlance in Claude** with the copy below, the link written out (so it can be selected), the existing orange “Open Parlance in Claude” link button, and two actions: **Copy link** and **Close**. The Claude version never shows any of this: `tutorOptions()` and `webTalk()` only run on the web. Studio’s owner-only button is left alone.

*Code, in `js/core/caps.js`, directly after `openInClaude()`:*

```js
/* What Parlance in Claude is and how to open it, for web learners who can't get the link to load (note fmx9a58bop3nz). */
const CLAUDE_HOW = [
  'It’s the same course, running inside Claude, with a tutor: Talk with the cast, lessons on demand, and Claude checking your typed answers.',
  'You need a Claude account. Sign in at claude.ai first, then open the link. It opens on claude.ai, in your browser.',
  'If it doesn’t load, copy the link below and paste it into the address bar of the browser where you’re signed in to claude.ai.',
  'The tutor runs on your own Claude account, so each conversation counts toward your Claude usage.',
  'Your progress there starts separately. To bring it along, copy your backup code here in Me, then paste it into Me → Restore in Claude.'
];
function openClaudeHow(){
  sheet('Parlance in Claude', h('div', { class: 'field claude-how-body' },
    CLAUDE_HOW.map(t => h('p', { class: 'small' }, t)),
    h('p', { class: 'small muted claude-how-url' }, FRIENDS.links.claude),
    openInClaude()),
    [{ label: 'Copy link', run: () => { copyThen(FRIENDS.links.claude, 'Link copied. Paste it into your browser while you’re signed in to claude.ai.'); } },
     { label: 'Close' }]);
}
function claudeHowLink(){ return h('button', { class: 'linkish small claude-how', type: 'button', onclick: () => openClaudeHow() }, 'How Parlance in Claude works'); }
```

In `tutorOptions()`, insert `claudeHowLink(),` directly after `openInClaude(),`. In `webTalk()` (`js/ui/talk.js`), change `h('div', { class: 'field' }, openInClaude())` to `h('div', { class: 'field' }, openInClaude(), claudeHowLink())`. Change nothing else in either function.

*CSS, in `styles/features.css`, right after `.ai-picker{…}`:*

```css
.claude-how{align-self:flex-start}
.claude-how-url{overflow-wrap:anywhere;user-select:all;-webkit-user-select:all}
```

No colors, sizes or durations. `.linkish` already gives the 44px tap target and the `--line-text` color in light and dark.

*Edge cases.*
- **Signed out or signed in:** the same. Nothing reads the account.
- **Offline:** the sheet and Copy link work. Opening the link needs the network, as it does today.
- **The Home Screen app (Android Chrome standalone):** the open button stays a plain `<a target="_blank">`, which is why it lives in the sheet’s body and not in a sheet action.
- **Clipboard refused, or no clipboard:** `copyThen()` already shows “Couldn’t copy. Select the text and copy it.”, and the URL line can be selected (`user-select:all`).
- **360px:** the URL wraps (`overflow-wrap:anywhere`) and nothing scrolls sideways.
- **Dark mode and reduced motion:** tokens and the existing sheet only.
- **No new `https://` string anywhere:** the guard’s host check stays quiet. The copy says “claude.ai” without a scheme, and the link is `FRIENDS.links.claude`.

*Tests: a new section 17 in `laterSections()` of `dev/test.js`:*

```js
  /* ---------- 17. Parlance in Claude, explained on the web version (4.58.0) ---------- */
  {
    const copied = [];
    const early = w => Object.defineProperty(w.navigator, 'clipboard', { configurable: true, value: { writeText: t => { copied.push(t); return Promise.resolve(); } } });
    const seed = { 'parlance.v2': { settings: { onboarded: true, lang: 'es', seenVersion: '9.0.0', filmSeen: true } } };
    const W = await makeDom({ web: fakeSupabase(new Map()), seed, early });
    for (let i = 0; i < 100 && !W.E('AI.ready'); i++) await sleep(20);   // Talk and Me wait for tutor access to settle
    const doc = W.w.document, url = W.E('FRIENDS.links.claude');
    // 1. Talk on the web: the link sits under the open button
    W.E('UI.tab = "talk"; render()'); await sleep(30);
    const talkLink = doc.querySelector('.claude-how');
    ok(talkLink && talkLink.textContent === 'How Parlance in Claude works' && talkLink.previousElementSibling && talkLink.previousElementSibling.getAttribute('href') === url, 'claude how: Talk on the web shows the link under Open Parlance in Claude');
    // 2. Me on the web: tutorOptions() carries it too
    W.E('UI.tab = "me"; render()'); await sleep(30);
    const meLink = doc.querySelector('.ai-options .claude-how');
    ok(!!meLink, 'claude how: Me → Tutor access on the web shows the link');
    // 3. the sheet: title, the steps, the URL, the open link
    if (meLink){ meLink.click(); await sleep(30); }
    const sh = doc.querySelector('.sheet');
    const text = sh ? sh.textContent : '';
    ok(sh && sh.querySelector('h3').textContent === 'Parlance in Claude' && /Sign in at claude\.ai first/.test(text) && /backup code/.test(text) && sh.querySelector('.claude-how-url').textContent === url && sh.querySelector('a[href="' + url + '"]'), 'claude how: the sheet explains it and links to it');
    // 4. Copy link copies the artifact link and closes the sheet
    const copyBtn = sh ? [...sh.querySelectorAll('.sheet-actions button')].find(b => b.textContent === 'Copy link') : null;
    if (copyBtn){ copyBtn.click(); await sleep(250); }
    ok(copied.length === 1 && copied[0] === url && !doc.querySelector('.sheet-back:not(.out)'), 'claude how: Copy link copies ' + JSON.stringify(copied));
    ok(!W.errors.length, 'claude how: no page errors ' + JSON.stringify(W.errors.slice(0, 3)));
    W.dom.window.close();
    // 5. the Claude version never shows it
    const C = await makeDom({ seed });
    for (let i = 0; i < 100 && !C.E('AI.ready'); i++) await sleep(20);
    C.E('UI.tab = "me"; render()'); await sleep(30);
    const inMe = !!C.w.document.querySelector('.claude-how');
    C.E('UI.tab = "talk"; render()'); await sleep(30);
    ok(!inMe && !C.w.document.querySelector('.claude-how'), 'claude how: not shown outside the web version');
    C.dom.window.close();
  }
```

If a selector here doesn’t match the real markup (for example the Talk link’s previous sibling), fix the test to check the same fact. Don’t change the spec’d markup.

**Steps.**
1. Add `CLAUDE_HOW`, `openClaudeHow()` and `claudeHowLink()` to `js/core/caps.js`, and the link in `tutorOptions()`.
2. Add the link in `webTalk()`.
3. Add the two CSS rules.
4. Add section 17 to `dev/test.js`.
5. Run the suite (the command at the top of “Work packages”): `FAIL 0`, with the five `claude how:` checks passing.
6. Screenshots (both widths, both schemes), and look at them:
   `node dev/flow.js shots --out flow/shots/2026-12-20/after --lang es --scheme both --steps "js:(Web.on=true,render());wait:400;tab:Talk;wait:800;shot:talk-web;click:How Parlance in Claude works;wait:700;shot:claude-how"` and the same with `--width 360`.
7. `node dev/flow.js guard`: no FIX or STOP from your files.
8. Commit: `Web: how Parlance in Claude works, with a copyable link (note fmx9a58bop3nz)` with the attribution lines.

**Acceptance criteria:**
- [ ] The suite ends with `FAIL 0`, including the five checks named `claude how: …`.
- [ ] `talk-web` (412 and 360, light and dark) shows “How Parlance in Claude works” as an underlined text button directly under the orange button. `claude-how` shows the sheet titled “Parlance in Claude” with the five paragraphs, the link written out and wrapping inside the sheet, the orange open button, and Copy link / Close, with no sideways scroll at 360px.
- [ ] The copy matches this plan word for word.
- [ ] `git diff --stat` lists only the four owned files; `node dev/contrast.js` ends with ok; the guard reports no new host.

**Stop and report if:** showing the link needs a change in `me.js`, `learn.js` or `host.js`; the sheet can’t hold a link in its body; the guard flags anything as a new host.

### WP3 — Pictures for unit 48

- **Agent:** parlance-illustrator
- **Model:** sonnet
- **Runs:** after the integration step has merged WP1 (and WP2)
- **Owns (may edit):** `js/core/pics.js` (new entries only), `design/pictures/briefs-src.txt` (a new section at the end headed `# ---- unit 48, Consumer life (release 4.58.0) ----`), and the files the tools regenerate (`design/pictures/briefs.json`, `content/pictures.js`, and whatever else `tools.js words` writes).
- **Reads first:** `design/pictures/PLAN.md` (drawing rules: no letters or digits, `pk-*` classes only); the brief lines and `PICS` entries for `package`, `card`, `device`, `review`, `to-repair`, `defect` and `router` as style models; the “unit 47” section at the end of `briefs-src.txt` as the model section.
- **Must not touch:** lesson content files (if a word needs a fourth vocab field, stop and report), `dev/test.js`, anything in `js/` except `pics.js`.

**Spec.** Run `node design/pictures/tools.js inventory && node design/pictures/tools.js briefs && node design/pictures/tools.js check`, then decide every undecided concept from unit 48 as below. Concept ids are the slugs the inventory prints for each word’s first meaning; use those ids. The picture names below are the new `PICS` keys.

Draw (batch `b-consumer`; 64 × 64, role classes only, no letters or digits):

| Words (de / es / it) | Picture | Brief |
|---|---|---|
| zurückschicken / regresar / restituire | `to-send-back` | a closed cardboard box with a thick curved arrow above it pointing back to the left |
| das Etikett / la etiqueta / il cartellino | `price-tag` | a pale tag with a round hole at one end and a loop of string through it, blank face |
| die Lieferung / la entrega / la consegna | `delivery` | a small delivery van in side view, with a cardboard box shape on its side panel |
| der Gutschein / el cupón / il buono | `voucher` | a light card with notched edges and a red ribbon tied around it in a bow |
| die Bewertung / la calificación / la valutazione | `rating` | a row of five stars: the first four gold, the last an empty outline |
| der Akku / la batería / la batteria | `battery` | a horizontal battery shape with a small nub on the right, three of four bars filled green |
| der Kratzer / el rayón / il graffio | `scratch` | a phone face-up with a jagged light scratch running diagonally across its dark screen |
| das Ladekabel / el cargador / il caricabatterie | `charger` | a white wall plug with a coiled cable ending in a small connector |
| das Ersatzteil / la refacción / il pezzo di ricambio | `spare-part` | a grey cog wheel, a bolt and a small spring side by side |
| die Werkstatt / el taller / il centro assistenza | `repair-shop` | a workbench with a pegboard behind it holding a wrench, a screwdriver and pliers |

Aliases (`= <concept> <picture>`): die Rücksendung / la devolución / il reso → `to-send-back`; die Verpackung / el empaque / la confezione → `package`; bewerten / calificar / valutare → `rating`; aufladen / cargar / caricare → `charger`; die Reparatur / la reparación / la riparazione → `to-repair`; defekt / defectuoso / difettoso → `defect`.

No picture (`- <concept> | <reason>`): to refund (`would look like money`), damaged (`would look like broken`), unused (`abstract`), to exchange (`abstract`); complaint (`abstract`), order (`would look like package`), to promise and to offer (`abstract`), to demand (`abstract`), replacement (`abstract`), disappointed (`would look like sad`); build quality (`abstract`), value for money (`abstract`); warranty (`a document, would look like documents`), estimate (`a document, would look like documents`), valid (`abstract`), any (`function word`). Concepts that are already decided keep their existing decision.

**Steps.**
1. Add the brief lines.
2. Draw the ten pictures into `PICS`.
3. Run `node design/pictures/tools.js words && node design/pictures/tools.js check` (must end with `ok`).
4. Run `NODE_PATH="$(npm root -g)" node design/pictures/tools.js shots b-consumer` and look at both contact sheets.
5. Run the suite (the command at the top of “Work packages”).
6. Commit `Pictures for unit 48 (10 drawn)`.

**Acceptance criteria:**
- [ ] `tools.js check` ends with `ok`, and its coverage table shows no undecided concept.
- [ ] The `b-consumer` contact sheets (light and dark) show ten pictures inside the grid, none with letters or digits.
- [ ] The words above resolve to the pictures above, checked in the suite log or with `picFor`: de-48-3 `der Akku` → `battery`, es-48-1 `el empaque` → `package`, it-48-4 `il pezzo di ricambio` → `spare-part`, es-48-3 `cargar` → `charger`.
- [ ] The suite ends with `FAIL 0`.

**Stop and report if:** a concept this plan calls drawable is already decided as `-` by an older line; a word picks up a wrong-sense picture from another lesson that would need a fourth vocab field (report the word; don’t edit content); `cargar` or `caricare` already maps to a picture in another sense.

## Integration

The orchestrator does this, or one parlance-chores agent (haiku), after merging WP1-de, WP1-es, WP1-it and WP2 and before WP3:

- [ ] Merge order: WP2, then WP1-de, WP1-es, WP1-it. The glossary blocks sit at three different anchors, and every content file belongs to one language, so the merges should be clean. If git still reports a conflict in `glossary.js`, keep both sides.
- [ ] `dev/test.js`: `ok(lessonCount === 564, …)` → `576`. Then, directly after section 17’s closing brace, add:
  ```js
  /* ---------- 17b. no meaning lists the same English twice (R-84, 4.58.0) ---------- */
  {
    const dups = JSON.parse(A.E('JSON.stringify(LANG_IDS.flatMap(l => COURSE[l].units.flatMap(u => u.lessons)).flatMap(le => [...le.vocab, ...le.sentences].filter(x => new Set(x.e.map(s => s.trim())).size !== x.e.length).map(x => le.id + " " + x.t)))'));
    ok(dups.length === 0, 'no meaning lists the same English twice ' + dups.slice(0, 5).join(' / '));
  }
  ```
- [ ] `CLAUDE.md`: “47 units and 188 lessons” → “48 units and 192 lessons”. `docs/ARCHITECTURE.md` (Adding a language, step 5): “30–47” → “30–48”.
- [ ] `js/core/art.js`, `UNIT_ART`, after `'Getting things done'`: `'Consumer life': '<path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/><path d="M15 14.5H9.5M11.5 12.2l-2.3 2.3 2.3 2.3"/>',` (a shopping bag with a back arrow).
- [ ] Run the suite (command above): `FAIL 0`. Then WP3.
- [ ] Voices: run `node dev/voices.js --dry` and put its per-language counts in the voice step or the hand-off (unit 48’s lines; the R-84/R-85 edits and WP2 change no spoken text). The 4.55.0 and 4.57.0 lines are still waiting too. Tell Matt the new lines use the device’s voice until they’re recorded.
- [ ] `js/config.js`: `APP_VERSION` 4.58.0 and the `RELEASES` entry below (ship step).
- [ ] `flow/ROADMAP.md` at ship: R-81, R-84, R-85, R-86 → `done (4.58.0)`.
- [ ] Close the note at ship: `node dev/feedback.js close 4.58.0 "Thanks for telling us the Claude link wouldn’t open for you. Parlance on the web now explains how the Claude version works and what to try if the link doesn’t load: tap “How Parlance in Claude works” in Talk or Me." --notes fmx9a58bop3nz`, then run the SQL it prints on the web project.

## Release notes

- **Title:** Consumer life
- **Notes:**
  - A new B2 unit in every language for life as a customer: sending things back, a complaint that gets results, online reviews, and repairs under warranty.
  - On the web version, “How Parlance in Claude works” explains what the Claude version needs and what to try if its link won’t open.

## Verification plan

- Commands (every suite run uses the command at the top of “Work packages”): `npm test` (`FAIL 0`); `node dev/flow.js guard` (no STOP, no FIX); `node design/pictures/tools.js check` (`ok`); `node dev/voices.js --dry` (counts for the hand-off); `node dev/contrast.js` (`ok`).
- Screens: run each command exactly as written, once at the default 412px and once more with `--width 360`, both schemes (`--scheme both`), and attach every image:
  - `node dev/flow.js shots --out flow/shots/2026-12-20/after --lang de --scheme both --steps "js:startLesson('de-48-2');wait:900;shot:de-48-2-intro;click:Start lesson;wait:900;shot:de-48-2-words"`
  - `node dev/flow.js shots --out flow/shots/2026-12-20/after --lang es --scheme both --steps "js:startLesson('es-48-3');wait:900;shot:es-48-3-intro;click:Start lesson;wait:900;shot:es-48-3-words;reload;wait:700;js:(Web.on=true,render());wait:400;tab:Talk;wait:800;shot:talk-web;click:How Parlance in Claude works;wait:700;shot:claude-how"`
  - `node dev/flow.js shots --out flow/shots/2026-12-20/after --lang it --scheme both --steps "js:startLesson('it-48-4');wait:900;shot:it-48-4-intro;click:Start lesson;wait:900;shot:it-48-4-words;reload;wait:700;js:(Web.on=true,render());wait:400;tab:Me;wait:800;full:me-web"`
  - Pass: each intro shows the new unit sign (a bag with a back arrow) and B2 in its eyebrow, with its table inside the card and no sideways scroll at 360px. es-48-3-words shows the battery and charger pictures. `talk-web` and `claude-how` look as WP2’s criteria say. `me-web` shows the link under “Open Parlance in Claude” in Tutor access. Compare with `flow/shots/2026-12-20/before/light-es-talk-web.png` and `light-es-me-web.png`.
  - `NODE_PATH="$(npm root -g)" node design/pictures/tools.js shots b-consumer` (light and dark sheets).
- Spot checks for the reviewer:
  - Read xx-48-2 side by side in the three languages; the dative / indirect-object point is the lesson.
  - Check every blank in unit 48 for a second right answer. The ones to look at hardest are de-48-1 `so|zu|sehr`, it-48-1 `talmente|tale|tanta` and it-48-4 `qualsiasi|tutte le|qualcosa`.
  - Confirm es uses *ustedes* and Latin American words.
  - Read WP2’s five paragraphs as a learner who has never used Claude.
  - Play es-48-1 once to the end.

## Risks and rollback

- **A blank with two right answers.** The reviewer reads every one, and the content agents stop and report instead of improvising.
- **Unit numbers shift.** New B2 lessons shift the “Unit N” number shown for C1–C2 units by one. Progress, checkpoints (keyed by unit title) and placement (by level) are unaffected, and lessons added before a learner’s furthest lesson show as open, not as their next stop.
- **R-84 and R-85 can’t lose progress.** They delete only repeated meaning strings and change three gender fields and one tip word. No word or sentence text changes, so no review-card key changes. The `'pl'` fields only change which article Practice articles expects (the plural one, which is right).
- **WP2 could promise too much.** The new copy doesn’t say why the link fails for this learner, and it can’t. It says what the Claude version needs and what to try. If the artifact were private again, the copy wouldn’t help (see the note below).
- **Voices.** Until the voice step runs, unit 48 uses the device’s voice, as every release since 4.55.0 has until its recording.
- **Rollback.** `git revert` the release commit on `main`, bump to 4.58.1, republish, and set `latest` in both homes. The saved shape doesn’t change, so there’s nothing to migrate.

## Notes for the orchestrator

- **The artifact link.** R-76 found an earlier failing link was a private artifact, and Matt shared it on 2026-12-01. This note came 2026-12-04, from a learner with a paid Claude plan who says it has *never* loaded. It’s worth a quick look in the ship step, if the Artifact tool can show the published artifact’s sharing state. Either way, tell Matt in the report that a web learner still couldn’t open the Claude link after 12-01, and that he may want to try it from a second Claude account or a phone. This is not a Red question, so it isn’t escalated.
- **Personal reply.** The note also asks for a personal reply by email. The flow doesn’t email learners. The in-app thank-you (the close message above) is the flow’s reply, and anything more is Matt’s call. Say so in the report without quoting the note.
- **pfmwm305wk (birds v2)** stays with Matt’s own gates (Stage 4 and Stage 6 reviews). This plan doesn’t touch any bird, rig or `--pip-*` file.
- **R-79:** this plan applies the serial, locked suite command and exact 412/360 shot commands for this cycle. Making them permanent means editing agent files and the skill (the automation), so it stays open.

## Outcome

- **Shipped:** WP1 (de, es, it), WP2, WP3 in 4.58.0 on 2026-12-27 | **Dropped:** — | **Escalated:** —
- **Notes for the next cycle:** Review FIX round 1 (es `camino` tap meaning, six doubled es-48 meanings, a lost space in caps.js), then SHIP. WP3 dropped three planned aliases (send back, rate, charge) because the picture check forbids two words in one lesson sharing a picture. Voices: 671 lines (de 234, es 226, it 211) unrecorded, because this session's proxy blocks texttospeech.googleapis.com; handed to the Parlance voices task. At ship the artifact's read mode was `owner` (link fails for everyone but Matt), which explains note fmx9a58bop3nz; only Matt can share it. Reviewer follow-ups are R-87 to R-89; R-90 from the content agents.
