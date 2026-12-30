"use strict";
/* ===================== APP CONFIG =====================
   One place for version, release notes, languages, levels, the XP economy, quests, badges and
   Talk scenarios. Change a value here and it applies everywhere.
   ====================================================== */
const APP_VERSION = '4.59.0';
/* The languages Parlance teaches, in the order Learn and Me list them. Every per-language loop, saved slice and database
   path is built from this list, so a new language starts here (then LANGS, MEDIA.voice, SCENARIOS and CAST below). */
const LANG_IDS = ['de', 'es', 'it'];
const SCHEMA_VERSION = 12;         // bump when the saved-state shape changes; add a step to MIGRATIONS in state.js
/* The web version, for people without Claude (js/core/host.js, built by dev/web.js). Its accounts and database are
   our Supabase project. The key is Supabase's public, low-privilege one: every read and write goes through SQL
   functions that apply the same access rules as the artifact (dev/supabase.sql).
   email: whether the sign-in sheet offers email and password. Off for now: with no email service there are no
   password-reset links, so it's Google only. The email code is all still there; set it to true to bring it back. */
const WEB = { url: 'https://ibrweunxigetiazzuwiz.supabase.co', key: 'sb_publishable_bdrqx8iqQtN2iZqi5t_K2A_RKP7Mvg7', poll: 60000, email: false };
const RELEASES = [
  { v: '4.59.0', date: '2026-12-30', title: 'Clearing the air', notes: [
    'A new C1 unit in every language for the hard conversations: clearing the air, saying sorry, setting boundaries and giving a friend advice.',
    'Tables in tips now fit your screen. A wide one sets a little smaller, or splits in two, so no column is cut off.',
  ] },
  { v: '4.58.0', date: '2026-12-27', title: 'Consumer life', notes: [
    'A new B2 unit in every language for life as a customer: sending things back, a complaint that gets results, online reviews, and repairs under warranty.',
    'On the web version, “How Parlance in Claude works” explains what the Claude version needs and what to try if its link won’t open.',
  ] },
  { v: '4.57.0', date: '2026-12-16', title: 'Getting things done', notes: [
    'A new B1 unit in every language for everyday errands: the lost and found, the town hall, the bank and a call to customer service.',
    'When an answer needs the formal or the plural “you”, the question now tells you.',
  ] },
  { v: '4.56.3', date: '2026-12-01', title: 'Parlance is open source', notes: [
    'Parlance’s code is now open on GitHub for anyone to read, learn from and build on. Pip, the other birds, the pictures and the lessons can be shared too, for non-commercial use.',
    'Your progress and your account stay private: none of it is in the open code.',
  ] },
  { v: '4.56.2', date: '2026-12-01', title: 'Moving your progress', notes: [
    'The backup code in Me now says that it also moves your progress between Parlance on the web and Parlance in Claude.',
  ] },
  { v: '4.56.1', date: '2026-12-01', title: 'A calmer start', notes: [
    'Opening Parlance no longer looks like it loads a few times. Your progress and profile still arrive in the background, but the screen updates quietly, and your bird keeps waving instead of starting over.',
  ] },
  { v: '4.56.0', date: '2026-12-01', title: 'Listening practice', notes: [
    'New in Review → More practice: Listening. You hear phrases you’ve learned and answer without seeing them, picking what they mean or writing what you hear (on the keyboard from B1). Recorded voices, no microphone needed.',
  ] },
  { v: '4.55.0', date: '2026-11-29', title: 'Clearer verb questions', notes: [
    'Verb form questions now show the rest of the phrase around the gap (tú ___ leído), so you always know which verb they want. Notes like “(no change)” are no longer part of the answer.',
    'Fairer answer checking: contractions without the apostrophe (dont, wouldnt) count, and so does él or tú typed without its accent; and where the English “you” could be formal or informal, both forms count.',
  ] },
  { v: '4.54.1', date: '2026-11-18', title: 'Two small touches', notes: [
    'Spanish now accepts el vocero wherever it teaches el portavoz, and the Italian worry lesson uses pacato in a sentence.',
  ] },
  { v: '4.54.0', date: '2026-11-18', title: 'Little fixes', notes: [
    'Clearer wording in a few lessons: Latin American terms for press conferences and spokespeople, der Grad in German, and better explanations of Italian color plurals and Spanish decir.',
    'Some fill-in-the-blank questions have more convincing wrong answers. Review cards for the reworded lines carry over.',
  ] },
  { v: '4.53.2', date: '2026-11-18', title: 'Stories with the screen off', notes: [
    'Listen first in Stories keeps going when your screen turns off, just like Listen hands-free.',
  ] },
  { v: '4.53.1', date: '2026-11-18', title: 'Warmer gold, and Listen with the screen off', notes: [
    'Gold lettering, like your first place in the league and the stamp on a perfect lesson, is a warmer gold.',
    'Relaxed speed sounds more like the normal voice on phones that can’t slow a recording down on their own.',
    'Listen hands-free keeps going when your screen turns off.',
  ] },
  { v: '4.53.0', date: '2026-11-17', title: 'Opens faster', notes: [
    'Parlance now loads the language you’re learning first, so it opens faster on phones. The other languages follow a moment later.',
  ] },
  { v: '4.52.0', date: '2026-11-17', title: 'Tables where they belong', notes: [
    'In lessons from A2 up, each table now shows up on the card that explains it, not at the end.',
    'The Spanish A1 lessons accept more good English answers.',
  ] },
  { v: '4.51.1', date: '2026-11-17', title: 'Old cards, back in step', notes: [
    'Review cards from the earlier colors, clothes and weather lessons now carry over properly: answer one and it moves on, instead of coming back every review.',
    'Color, birthday and March are back as words to learn in German and Spanish, along with it’s raining and it’s snowing in German, and sun and rain in Spanish. Cards you already had for them return.',
    '“Das Konto” in the banking lesson no longer shows an online-account picture.'] },
  { v: '4.51.0', date: '2026-11-16', title: 'The mind and the planet', notes: [
    'Two new C2 units in every language: memory, worry, dreams and habits; and the climate, from what went wrong to what we hope for.',
    'The German A1 lessons accept more good English answers.',
  ] },
  { v: '4.50.0', date: '2026-11-16', title: 'One idea per card', notes: [
    'Every A1 lesson now teaches one idea per card: this time colors and clothes, animals, and questions.',
    'New pictures for verbs such as download, protect and share.'] },
  { v: '4.49.0', date: '2026-11-16', title: 'News and money', notes: [
    'A new C1 unit in every language: headlines, press conferences, who said what, and telling fact from fake.',
    'A new C2 unit on money: a crisis nobody saw coming, rich and poor, taxes and bills, spending and saving.'] },
  { v: '4.48.0', date: '2026-11-16', title: 'Clearer first lessons', notes: [
    'The first food, home and weather lessons now teach one idea per card, with each table next to the idea it shows.',
    'Early lessons ask the article of a new noun right after you meet it, and a noun you miss comes back first in Practice articles.'] },
  { v: '4.47.0', date: '2026-11-16', title: 'Stories and sharp eyes', notes: [
    'Three new stories in every language, at B2, C1 and C2: a meeting about the building, a radio interview and a speech at a party.',
    'From B2, lessons ask you to spot the mistake: tap the sentence that’s wrong, then see it put right.'] },
  { v: '4.46.0', date: '2026-11-16', title: 'Tidy-ups', notes: [
    'Practice articles brings back the nouns you got wrong first.',
    'Review opens faster, and testing out further ahead tells you what happens to the units before it.',
    'A few clearer explanations in the first Italian and German lessons.'] },
  { v: '4.45.0', date: '2026-11-15', title: 'Little things', notes: [
    'Lots of small fixes from our reviews: clearer tiles on Learn, bigger buttons to tap, a calmer chime on long runs, and a Relaxed speed you can actually hear.',
    'Your bird has something to say when there’s nothing to show, and it never gets stuck dancing.'] },
  { v: '4.44.0', date: '2026-11-15', title: 'Your week', notes: [
    'Every Monday, Learn shows a recap of your last week: XP, goal days, your best day and what’s coming up in Review. Share it if you like, or find it any time in Me.',
    'Finished units now fold into one line on Learn, so what’s next is easier to find. Tap a unit to open it again.'] },
  { v: '4.43.0', date: '2026-11-15', title: 'Conversation practice', notes: [
    'Practice real conversations, no tutor needed: choose the right reply, and put a conversation back in order. It’s built from the stories you’ve read.',
    'Find it in Stories and Review, and in Talk on the web version.'] },
  { v: '4.42.0', date: '2026-11-13', title: 'Easier to read', notes: [
    'Gold lettering, search boxes and switches are easier to see in the light theme.',
    'Behind the scenes, every color pairing in Parlance is now checked for readability, in light and dark.'] },
  { v: '4.41.0', date: '2026-11-13', title: 'Listen hands-free', notes: [
    'New in Review: Listen hands-free. Parlance reads your words and phrases aloud, twice each, with a pause to say them yourself and the meaning on screen.',
    'Stories can now be heard first. Tap Listen first and the cast reads the story to you line by line, with the text hidden until you want it.'] },
  { v: '4.40.0', date: '2026-11-13', title: 'Feels like an app', notes: [
    'On your Home Screen, pulling down at the top no longer reloads Parlance, and holding a button no longer selects its text.',
    'The Learn route scrolls more lightly on long courses.',
    'Better with a screen reader or a keyboard: every button says what it does, and sheets keep your place.'] },
  { v: '4.39.0', date: '2026-11-13', title: 'Every move counts', notes: [
    'Your bird has more to say with its feathers: tap it for a laugh, and watch what it does when you get eight right in a row.',
    'A checkpoint that didn’t go your way now gets a kind word instead of confetti. Pass one and your bird is proud of you.'] },
  { v: '4.38.0', date: '2026-11-12', title: 'Time to play', notes: [
    'Collect stickers: every word with a picture you learn goes into your sticker book in Me, and words you know well shine.',
    'New in Review: Speed round. Sixty seconds, your own words, and a best score to beat.',
    'Streaks of 7, 14, 30, 50, 100 and 365 days now get a moment of their own, with seven new badges to earn.'] },
  { v: '4.37.0', date: '2026-11-12', title: 'A better first look', notes: [
    'Parlance opens with the shape of your Learn screen instead of a loading message.',
    'Me has a row of shortcuts at the top: jump straight to Sound, Practice, your badges or your backup.',
    'Tidied up: your streak no longer looks like an error on day one, and a stray word under your word list is gone.'] },
  { v: '4.36.0', date: '2026-11-12', title: 'Smooth moves', notes: [
    'Switching tabs is quicker, and each tab remembers where you were.',
    'Messages and sheets now slide away instead of vanishing, and you can drag a sheet down by its grip.',
    'Don’t like the vibration? Turn it off in Me → Sound.'] },
  { v: '4.35.0', date: '2026-11-12', title: 'Keep going', notes: [
    'When you finish a lesson, the next one is one tap away. Finish a unit and its checkpoint is offered right there.',
    'Right answers in a row now sound brighter each time, and the progress bar lights up from five in a row.',
    'Your bird keeps you company on new words and ideas, with a tip or two.'] },
  { v: '4.34.0', date: '2026-11-11', title: 'Works offline', notes: [
    'The web version now works without a connection. Lessons, reviews, stories and practice all open offline, and your progress syncs when you’re back.',
    'Save a language’s voices for offline in Me, so every word and story is read aloud even on a plane.'] },
  { v: '4.33.0', date: '2026-11-07', title: 'Your level, your pace', notes: [
    'Know a unit already? Test out of it from Learn. Pass its checkpoint and your route moves on, and its lessons stay open whenever you want them.',
    'New to Parlance? A short guide on Learn walks you through your first week: reviews, stories, picking your bird and more.',
    'Review’s extra practice now sits in a tidy grid: your mistakes, your weakest items, verb forms and articles.'] },
  { v: '4.32.0', date: '2026-11-07', title: 'The intro film, as a video', notes: [
    'The intro film now plays as a video, so it runs smoothly on every phone, with no flicker.',
    'At the end it closes into a little circle round your bird again, with the next screen showing all round it, then fades away.',
    'It just plays, with nothing to pause or scrub. If you leave the app, it waits for you.',
    'Rojo no longer loses the pale patches round its eyes when Kakadu has been on screen first.'] },
  { v: '4.31.1', date: '2026-11-06', title: 'A steadier intro film', notes: [
    'The intro film no longer flickers on phones: no more frames with half the picture missing, and no flashes as it opens or closes.',
    'It grows out of the button you tap, and at the end it closes like an old cartoon, onto your bird, before fading into setup or back to where you were.'] },
  { v: '4.31.0', date: '2026-11-06', title: 'A smoother intro film', notes: [
    'The intro film now plays smoothly on phones, without the stutter and flicker.',
    'Your bird comes alive in it: it flaps, blinks, waves and dances to the beat.',
    'The film opens out of the button you tap and closes onto your bird. The first time, it leads straight on into setup. Watch it again from Me and it brings you back to where you were, with the music playing on.'] },
  { v: '4.30.0', date: '2026-11-05', title: 'Law & justice', notes: [
    'A new C1 unit in every language: courts and trials, crime, your rights as a tenant, and laws with their loopholes.'] },
  { v: '4.29.0', date: '2026-11-05', title: 'Art, ideas and fresh A1', notes: [
    'Two new advanced units in every language: Arts & criticism at C1, and Ideas & ethics at C2.',
    'In German and Spanish, the A1 unit “Colors, clothes & weather” no longer repeats earlier lessons: it now teaches shades and patterns, fabrics, the forecast, and seasons and holidays, like Italian.',
    'Many more words have a picture.'] },
  { v: '4.28.2', date: '2026-11-05', title: 'Fair duels', notes: [
    'A duel win now pays its bonus once. A duel settled more than a week after it ended could pay again each time you came back to Parlance.',
    'The duel bonus counts toward your total XP and the weekly league, but not your daily goal. A goal day on your calendar always means you practiced.'] },
  { v: '4.28.1', date: '2026-11-04', title: 'Seen once', notes: [
    'What’s new, announcements and thank-you notes show once. If you’ve seen one on your phone, your laptop won’t show it again.',
    'A note you send always reaches us, even if a thank-you arrives at the same moment.'] },
  { v: '4.28.0', date: '2026-11-04', title: 'Articles and first steps', notes: [
    'The first four lessons, from hello to how are you, now explain one idea per card, each with its own example, in German, Spanish and Italian.',
    'New in Review: practice the articles of the nouns you’ve learned, der, die and das, el and la, or il, lo and la.',
    'On the web version, Me now says that tutor grading needs Parlance in Claude.'] },
  { v: '4.27.0', date: '2026-11-01', title: 'Smaller steps', notes: [
    'The lessons on numbers, time and days in unit 2 now explain one idea per card, each with its own example, in German, Spanish and Italian.',
    'Reviews now ask up to three picture questions, the same kind your lessons ask at that level.',
    'The top bar fits on phones again, and on the web version Me shows where to practice Talk scenes in Claude, ChatGPT or Gemini.'] },
  { v: '4.26.2', date: '2026-10-31', title: 'Right pictures', notes: [
    'A few words no longer show a picture of a different meaning. “El partido” in politics isn’t a soccer match, “weit” for clothes means loose rather than far, “salir” and “uscire” for a night out don’t pack a suitcase, and “enfrente de” for directions means across the street.'] },
  { v: '4.26.1', date: '2026-10-31', title: 'Pictures and voices for the new lessons', notes: [
    'The new units have pictures now: farm and wild animals, things around the house, the phone, emergencies, camping and the beach, weather and space.',
    'Every line in the new lessons is read by a recorded voice, the same as the rest of the course.'] },
  { v: '4.26.0', date: '2026-10-24', title: '24 new lessons', notes: [
    'German, Spanish and Italian each have six new units: Animals & nature, Home life, Phones & messages, Emergencies & help, The great outdoors, and Science & technology.',
    'They run from A1 to B2, with new ideas such as “can” for animals, getting something fixed, “about to”, “too … to”, and guessing with the future.',
    'Your progress stays where it is. If you’re past a level, its new lessons show as open, so you can take them whenever you like.'] },
  { v: '4.25.1', date: '2026-10-20', title: 'Five more scenes', notes: [
    'Five more stories open with a drawn scene, so 22 of the 27 stories now have one.'] },
  { v: '4.25.0', date: '2026-10-19', title: 'New story scenes', notes: [
    'Seventeen stories now open with a drawn scene of the place, with the people in the story standing in it.'] },
  { v: '4.24.2', date: '2026-10-19', title: 'Clearer doctor’s visit', notes: [
    'In the Spanish lesson “At the doctor’s”, “Tiene que quedarse en cama” now shows “He has to stay in bed”, so it is clear it isn’t about you.',
    'The “tener” table now lists just the verb forms, so the form questions no longer ask for “fiebre” along with the verb.'] },
  { v: '4.24.0', date: '2026-10-19', title: 'More pictures', notes: [
    'Many more new words now have a picture, so lessons about colors, clothes, home, travel, town, food, health, weather and family show a picture for each word they can.',
    'Words that share a picture are told apart, and German groß, das Glas and das Rezept show the right picture for the lesson.'] },
  { v: '4.23.0', date: '2026-10-16', title: 'You’ll hear back', notes: [
    'When something you suggested gets built, Parlance now tells you the next time you open it, with a note about what changed.',
    'Feedback is sent from the web version. If you open Parlance inside Claude, Send feedback now points you there.'] },
  { v: '4.22.0', date: '2026-10-16', title: 'Pick up where you left off', notes: [
    'If you leave a lesson halfway, or the page reloads, you can jump straight back in. Look for the new card at the top of Learn.',
    'It remembers your place and your score so far on this device, for a week.'] },
  { v: '4.21.2', date: '2026-10-16', title: 'Pronouns are optional', notes: [
    'In Spanish and Italian you can now start an answer with or without the pronoun: “yo dije” and “dije” both count.'] },
  { v: '4.21.1', date: '2026-10-16', title: 'Wrong forms, explained', notes: [
    'Picking the wrong form in a “Choose the form” question now shows the Not quite message and the right answer, instead of leaving you stuck on the question.'] },
  { v: '4.21.0', date: '2026-10-15', title: 'Pictures and new faces', notes: [
    'New words now come with a picture when there is a clear one to show, like food, clothes, colors and places.',
    'Some lessons ask you to match a word with its picture, and the questions get harder as you move up the levels.',
    'The characters in stories and Talk have new portraits, drawn in the same sticker style.'] },
  { v: '4.20.3', date: '2026-10-15', title: 'Wings folded', notes: [
    'Your bird no longer holds its wings out to the side when it looks surprised or in love.'] },
  { v: '4.20.2', date: '2026-10-14', title: 'A dizzy bird', notes: [
    'Tap your bird again and again, fast, and see what happens.'] },
  { v: '4.20.1', date: '2026-10-14', title: 'Italian in the intro film', notes: [
    'The intro film now includes Italian: Rome and its six friends join Berlin and Mexico City, and the film ends with Andiamo!.'] },
  { v: '4.20.0', date: '2026-10-14', title: 'Italian', notes: [
    'Parlance now teaches Italian. It has the same 132 lessons as German and Spanish, from A1 to C2, with a checkpoint for every unit.',
    'Nine illustrated stories take place in Rome, with a new cast: Giulia, Luca, Nonna Rosa, Marco, Dottoressa Conti and Signor Bianchi. They also play your scenes in Talk.',
    'A natural recorded voice reads every Italian word, sentence and story. Pick Italian on Learn, or in Me.',
    'Your progress in German and Spanish is untouched, and Italian progress follows you to your other devices like the rest.'] },
  { v: '4.19.0', date: '2026-10-14', title: 'A new intro film', notes: [
    'The intro film is rebuilt, and it’s timed to the beat of the theme song.',
    'It now shows what Parlance has become: your bird and the four others you can pick, lessons that teach as you go with natural voices, the Talk tutor, stories you can tap through, Review, the Friends league and the A1 to C2 route.',
    'Watch it any time from Me.'] },
  { v: '4.17.0', date: '2026-10-14', title: 'Open in Claude, ChatGPT or Gemini', notes: [
    'On the web version, Talk, Lessons on demand and Me now have a button that opens Parlance in Claude, where the tutor lives.',
    'Pick a Talk scene and open it in Claude, ChatGPT or Gemini. The prompt sets the language, your level and the role, and asks for a correction after each message.',
    'Lessons on demand does the same for a lesson at your level on any topic. Gemini can’t take a prompt in a link, so Parlance copies it for you to paste.'] },
  { v: '4.16.1', date: '2026-10-14', title: 'Friends pictures', notes: [
    'Friends’ bird pictures are bigger and easier to see.',
    'Kiwi, Mango, Kakadu and Rojo now show up when you pick your picture on your friends card.'] },
  { v: '4.16.0', date: '2026-10-14', title: 'Heads up', notes: [
    'Tilt your phone and the birds keep their heads level, the way a chicken does.',
    'It eases off when the phone is lying flat, and on iPhone it asks to use the motion sensor the first time you touch the screen.'] },
  { v: '4.15.2', date: '2026-10-14', title: 'Friends, tidied up', notes: [
    'The Friends tab has its layout back: the weekly league, duels and your card are spaced and lined up properly.',
    'Stories has its layout back too: the cast, the story cards and the reading view.',
    'Pick Kiwi, Mango, Kakadu or Rojo as your picture on your friends card.'] },
  { v: '4.15.1', date: '2026-10-14', title: 'Five new badges', notes: [
    'Pass a unit checkpoint, pass five, or score 100% on one to earn Checkpoint cleared, Test-taker and Top marks.',
    'Fix 25 mistakes for Fixer-upper, and get 50 form questions right for Form master.'] },
  { v: '4.18.0', date: '2026-10-14', title: 'Lessons that teach as you go', notes: [
    'Lessons no longer open with a wall of text. You now get a short overview, and then new words arrive two or three at a time, each group followed by a question or two.',
    'The idea behind the lesson comes in small bites between the exercises, with its examples and forms table right where you need them.',
    'Every phrase is shown, with what it means and how it sounds, before you are asked it, and nothing is asked that uses a word you haven’t met yet.',
    'The Words button now shows the words you’ve met so far.'] },
  { v: '4.15.0', date: '2026-10-13', title: 'Forty more lessons in each language', notes: [
    'New units at every level, in German and in Spanish. A1: questions and small talk. A2: body and health. B1: cooking and eating, and travel and trouble. B2: careers, and society. C1: business and negotiation, and academic language. C2: nuance and humor, and culture and language.',
    'Each one opens with a full explanation and forms tables, like the rest of the course.',
    'Review has a new “Fix my mistakes” session: everything you recently got wrong, until you get it right.',
    '“Practice verb forms and endings” drills the tables from your lessons, and every lesson now ends with a couple of those questions.',
    'Each unit has a checkpoint: twelve questions once its lessons are done. Score 80% to pass.',
    'Not sure where to start? In Me, tap “Find my level”.'] },
  { v: '4.14.0', date: '2026-10-13', title: 'Why a form is off', notes: [
    'When you write the right word in the wrong form, such as the wrong ending for the person, Parlance now tells you what was off and which form the sentence needs.',
    'In A1 and A2 the answer still counts, so you can keep going while you learn the forms. From B1 on it doesn’t count, and the notes say why.',
    'In fill-in-the-blank, picking another form of the right word now says so, too.'] },
  { v: '4.13.0', date: '2026-10-13', title: 'Clearer lesson openings', notes: [
    'Every lesson now opens with a fuller explanation. It covers each verb ending, article, plural, tense and construction the lesson uses, with a table of the forms, so you know what to expect before you start.',
    'The examples in each opening are now sentences from the lesson itself.',
    'A new “Also in the sentences” list shows the forms and extra words the sentences use that you haven’t met yet, with what they mean.'] },
  { v: '4.12.0', date: '2026-10-13', title: 'More beginner lessons', notes: [
    'Eight new beginner units in German and in Spanish: home and colors, weather and seasons, shopping and clothes, and plans and invitations. That is 16 more lessons in each language, all in A1 and A2.',
    'The right answer is now read out loud on the question you just answered. Before, it could play after you had already moved on to the next one.'] },
  { v: '4.11.0', date: '2026-10-13', title: 'Meanings while you practice', notes: [
    'In a lesson, tap any underlined word in a sentence to see what it means, as in Duolingo. It works on sentences you translate, on the sentence you say out loud, and on fill-in-the-blank lines.',
    'While you’re starting out (A1 and A2), a Words button sits at the top of each lesson. It opens the lesson’s words and their meanings without leaving your place.',
    'After you answer, the words in the right answer can be tapped too.',
    'The help fades as you climb. It is tap-only in B1 and B2, and from C1 the translation under a blank waits behind a tap. Change this any time in Me, under Practice → Word hints.'] },
  { v: '4.10.2', date: '2026-10-12', title: 'Calmer wings', notes: [
    'Your bird now stands still after it waves hello. Before, a wing kept flapping up and down on the Learn screen, which looked odd, most of all on Kiwi, Mango, Kakadu and Rojo.',
    'On those four, a wing now opens into a whole wing as it lifts, instead of showing as a thin blade on the way up and down.'] },
  { v: '4.10.1', date: '2026-10-12', title: 'A voice for every bird', notes: [
    'Kiwi, Mango, Kakadu and Rojo now speak in natural voices of their own, light and friendly, and each one sounds different from the others and from Pip.'] },
  { v: '4.10.0', date: '2026-10-12', title: 'Choose your bird', notes: [
    'Pip has company. Kiwi the budgie, Mango the amazon parrot, Kakadu the cockatoo and Rojo the macaw can now learn with you instead. Pick one in Me, under Your bird.',
    'Each one is drawn from its own character sheet and does everything Pip does: it cheers, worries, dances, waves, talks and sleeps on every screen, in its own voice.',
    'Kakadu’s crest shows how it feels. It fans up when you get one right and folds down when you miss.',
    'Your bird follows you to your other devices when you sign in.'] },
  { v: '4.9.0', date: '2026-10-12', title: 'Natural voices', notes: [
    'A natural recorded voice now reads every word, sentence and story in the course, and it sounds the same on every phone.',
    'Every story character has a voice of their own, and so does Pip. The slow button and Relaxed speed slow the voice down without making it deeper.',
    'Talk and lessons made for you still use your phone’s voice. To use your phone’s voice for everything, turn off Natural voices in Me → Sound.'] },
  { v: '4.8.3', date: '2026-10-12', title: 'A voice for every phone', notes: [
    'If your phone doesn’t have the exact voice Parlance asks for, like Mexican Spanish on many Android phones, Parlance now uses the Spanish or German voice your phone does have.',
    'When the voice can’t play, Parlance tells you why in plain words, for example that your phone needs a Spanish voice, and Me → Sound’s voice test says the same.'] },
  { v: '4.8.2', date: '2026-10-12', title: 'Tap to hear on the web version', notes: [
    'On the web version, the theme song now plays the same way it does in Claude, so it no longer gets in the way of the voice on Android.',
    'The theme song turns down while the voice speaks, instead of stopping, then comes back up.',
    'If the voice still can’t play, Parlance tells you what to check, like silent mode.'] },
  { v: '4.8.1', date: '2026-10-12', title: 'A tidier top bar on iPhone', notes: [
    'On iPhone the top bar now fits the screen, so pages no longer slide sideways. On the smallest phones the Parlance name steps aside and the logo stays.'] },
  { v: '4.8.0', date: '2026-10-11', title: 'Learn with friends', notes: [
    'There’s a new Friends tab. Invite friends with a code or a link and you’re added to each other’s list.',
    'Race each other up the weekly league by XP, goal days or streak. It starts fresh every Monday.',
    'Challenge a friend to a week-long duel for the most XP, goal days or lessons. Win and you get a bonus.',
    'Send a cheer when a friend needs a nudge. Only friends you invite can see your card.'] },
  { v: '4.7.0', date: '2026-10-11', title: 'Pip’s whole repertoire', notes: [
    'Pip now uses every move it has. It waves hello on Learn, dances when you get a run of answers right or finish a lesson without a slip, nods when an answer counts but isn’t word for word, and shrugs, listens, points or looks proud where that fits.',
    'Tap Pip and it does something different each time: a hop, a wave, a look around, a little dance or a bow. Wake a sleeping Pip and it jumps.',
    'Pip looks over at whatever you tap, and its beak moves as its speech bubble pops up.',
    'Your picture on Me shows your initials, or your Google photo on the web version. With no name to go on, it shows a person instead of a stray letter, and on the web version there’s a Sign in link right under it.'] },
  { v: '4.6.0', date: '2026-10-11', title: 'New friends and a new chest', notes: [
    'Meet four new friends. In Berlin, Leyla is a pharmacist and Emre’s cousin, and Herr Brandt is Lena’s landlord. In Mexico City, Valentina drives a taxi and Andrés runs a family hotel. Each pair has a new story, and they play scenes in Talk.',
    'The daily chest has been redrawn. Open it to watch the lid flip back and the coins spill out.',
    'The theme song now plays on every tab and keeps going when you switch, right where it was. It still pauses for lessons, reviews, stories and Talk.',
    'Tap any word in a story to see what it means, even before your lessons teach it. Verb forms like “bezahlst” show the word they come from.',
    'On Learn, every level can be closed again, including the last one that’s open.',
    'On iPhone, Me now has an Add to Home Screen button that walks you through Safari’s steps.'] },
  { v: '4.5.1', date: '2026-10-11', title: 'Google sign-in only, for now', notes: [
    'The web version signs in with Google only for now. If you used an email and password before, Continue with Google with the same address opens your account.'] },
  { v: '4.5.0', date: '2026-10-11', title: 'Meet the new Pip', notes: [
    'Pip is redrawn from the character sheet and is now alive: Pip breathes, blinks, glances around and moves with every mood, cheering when you get one right and looking worried when you miss.',
    'Tap Pip to make Pip hop and say something in your language. Pip’s beak moves while it talks.',
    'The web version’s Home Screen icon shows the new Pip.'] },
  { v: '4.4.2', date: '2026-10-11', title: 'Sign in with Google', notes: [
    'On the web version, Continue with Google now comes first. It’s the easiest way in, with no password to remember.'] },
  { v: '4.4.1', date: '2026-10-11', title: 'Easier to spot das', notes: [
    'German “das” words are now teal, so they stand out from the green buttons and from blue “der” words.'] },
  { v: '4.4.0', date: '2026-10-11', title: 'A fresh new look', notes: [
    'Parlance has a new look, Selva: leafy greens, palm green for German, mango for Spanish, rounder type and chunky buttons that are good to tap.',
    'On the web version you can now change your name, download a backup file, and reset a forgotten password.'] },
  { v: '4.3.1', date: '2026-10-11', title: 'Parlance on your Home Screen', notes: [
    'You can now add the web version of Parlance to your iPhone’s Home Screen. It opens full screen, with Pip as its icon. Me shows you how.'] },
  { v: '4.3.0', date: '2026-10-11', title: 'Parlance works without Claude', notes: [
    'There’s now a web version of Parlance for friends who don’t use Claude. They sign in with email and a password, or with Google, and their progress follows them to any device.',
    'On the web, lessons, review, stories, feedback and live updates all work. Talk, lessons on demand and tutor grading still need Claude.'] },
  { v: '4.2.0', date: '2026-10-11', title: 'Answers that count now tell you why', notes: [
    'When an answer counts but isn’t word for word, you’ll see why, with your answer next to the expected one and the differences highlighted.',
    'When your tutor accepts a different wording, it now lists what’s different, like a more casual word or a small change in meaning.',
    'Speaking exercises say how many words came through and mark the ones to try again.'] },
  { v: '4.1.0', date: '2026-10-10', title: 'Parlance has a theme song', notes: [
    'The intro film now plays our own theme song, “ABC Adventure”.',
    'The song plays softly on the home screen. Tap the music button on Learn, or go to Me → Sound, to turn it off or change the volume.'] },
  { v: '4.0.0', date: '2026-10-10', title: 'Pip is a parrot, and Parlance has a voice', notes: [
    'Meet Pip, now a parrot: a chatty travel buddy who repeats after you.',
    'A 35-second intro film with its own music. Watch it any time from Me.',
    'All-new sound design: every tap, tile, chest and badge has its own sound, with a volume control.',
    'Tell us what to improve from anywhere in the app. Your ideas shape the next update.',
    'New lessons and stories can now arrive without you doing anything, and your progress always stays put.'] },
  { v: '3.0.0', date: '2026-10-10', title: 'Stories, quests and badges', notes: [
    '16 illustrated stories with a recurring cast in Berlin and Mexico City.',
    'Daily quests with a treasure chest, 20 badges and a streak calendar.',
    '32 new lessons, tap-to-translate words and a word of the day.'] },
  { v: '2.0.0', date: '2026-10-10', title: 'The full route, A1 to C2', notes: ['Levels B1 to C2, account sync across devices and a polished new design.'] }
];
/* Media. The theme song plays under the intro film and loops softly behind the tabs.
   home/film are volume multipliers on the learner's music volume; duck is how low it goes while a voice speaks.
   voice: the recorded voices. dev/voices.js records every line the course can say with Google Cloud Text-to-Speech
   into dir; each speaker (the narrator, the cast, each bird in MASCOTS) has a Google voice per language. Google has no
   Mexican Spanish voices, so Spanish uses its Latin American US Spanish (es-US). Changing a voice here re-records that
   speaker.
   film: the intro film as video, one per bird in MASCOTS (dir + id + '.mp4'), rendered from the live film by
   node dev/film.js. A bird missing here gets the live film. */
const MEDIA = { song: { title: 'ABC Adventure', filmStart: 0, fadeOut: 2.5, home: 0.6, film: 1, duck: 0.25,
  sources: [ // first one the browser can play wins: AAC for Safari/iPhone and Chrome, Opus for Chromium and Firefox builds without AAC
    { src: 'media/abc-adventure.mp4', type: 'audio/mp4; codecs="mp4a.40.2"' },
    { src: 'media/abc-adventure.webm', type: 'audio/webm; codecs="opus"' }] },
  film: { dir: 'media/film/', birds: ['pip', 'kiwi', 'mango', 'kakadu', 'rojo'] },
  voice: { dir: 'media/voice',
    de: { narrator: 'de-DE-Chirp3-HD-Erinome', pip: 'de-DE-Chirp3-HD-Leda', lena: 'de-DE-Chirp3-HD-Aoede', jonas: 'de-DE-Chirp3-HD-Puck', weber: 'de-DE-Chirp3-HD-Gacrux', emre: 'de-DE-Chirp3-HD-Algenib', leyla: 'de-DE-Chirp3-HD-Despina', brandt: 'de-DE-Chirp3-HD-Alnilam',
      kiwi: 'de-DE-Chirp3-HD-Laomedeia', mango: 'de-DE-Chirp3-HD-Callirrhoe', kakadu: 'de-DE-Chirp3-HD-Autonoe', rojo: 'de-DE-Chirp3-HD-Sadachbia' },
    es: { narrator: 'es-US-Chirp3-HD-Erinome', pip: 'es-US-Chirp3-HD-Leda', sofia: 'es-US-Chirp3-HD-Sulafat', diego: 'es-US-Chirp3-HD-Achird', carmen: 'es-US-Chirp3-HD-Vindemiatrix', mateo: 'es-US-Chirp3-HD-Zubenelgenubi', valentina: 'es-US-Chirp3-HD-Zephyr', andres: 'es-US-Chirp3-HD-Umbriel',
      kiwi: 'es-US-Chirp3-HD-Laomedeia', mango: 'es-US-Chirp3-HD-Callirrhoe', kakadu: 'es-US-Chirp3-HD-Autonoe', rojo: 'es-US-Chirp3-HD-Sadachbia' },
    it: { narrator: 'it-IT-Chirp3-HD-Erinome', pip: 'it-IT-Chirp3-HD-Leda', giulia: 'it-IT-Chirp3-HD-Aoede', luca: 'it-IT-Chirp3-HD-Puck', nonna: 'it-IT-Chirp3-HD-Gacrux', marco: 'it-IT-Chirp3-HD-Algenib', conti: 'it-IT-Chirp3-HD-Despina', bianchi: 'it-IT-Chirp3-HD-Alnilam',
      kiwi: 'it-IT-Chirp3-HD-Laomedeia', mango: 'it-IT-Chirp3-HD-Callirrhoe', kakadu: 'it-IT-Chirp3-HD-Autonoe', rojo: 'it-IT-Chirp3-HD-Sadachbia' } } };
/* The birds you can learn with (Me → Your bird). Pip's part sheet (js/core/pip.js) always loads; the others load when
   someone picks one (src). kind is what the bird is, as copy says it ("a budgie"). Its recorded voice is in MEDIA.voice;
   pitch and rate are its voice on the device (rate is recorded too). The drawings, moods and moves are in js/core and
   design/rig. */
const MASCOTS = {
  pip:    { name: 'Pip',    kind: 'parrot',        blurb: 'Chatty and curious. Repeats every word.', pitch: 1.35, rate: 1.0 },
  kiwi:   { name: 'Kiwi',   kind: 'budgie',        blurb: 'Small, quick and always cheerful.', pitch: 1.55, rate: 1.04, src: 'js/core/kiwi.js' },
  mango:  { name: 'Mango',  kind: 'amazon parrot', blurb: 'Sunny and steady. Never in a hurry.', pitch: 1.2, rate: 0.96, src: 'js/core/mango.js' },
  kakadu: { name: 'Kakadu', kind: 'cockatoo',      blurb: 'Wears every feeling on its crest.', pitch: 1.1, rate: 1.0, src: 'js/core/kakadu.js' },
  rojo:   { name: 'Rojo',   kind: 'macaw',         blurb: 'Big, bold and a little dramatic.', pitch: 0.95, rate: 0.98, src: 'js/core/rojo.js' }
};
/* XP economy */
const XP = { perAnswer: 1, lesson: 5, perfectBonus: 5, review: 3, story: 8, storyPerfect: 4, chest: 15, talkPerMsg: 2, talkMax: 20, duelWin: 20, checkpoint: 25 };
/* Unit checkpoints (a short test once a unit's lessons are done) and the placement test (Me → Starting level). */
const RESUME = { maxAgeDays: 7 };   // how long a lesson left half-done can be picked up again
const CHECKPOINT = { questions: 12, pass: 0.8 };
/* Conversation practice (Stories, Review, Talk on the web): from the built-in stories you’ve read. replies and orders per session;
   minWords: shortest line used as a reply or a wrong option; min: fewest questions for a session;
   never: lines too generic to be a wrong reply (a yes that would answer almost any question; they can still be the right reply) */
const CONVO = { replies: 6, orders: 2, minWords: 3, min: 4, never: ['Claro que sí.', 'Certo che sì.'] };
/* Spot the mistake: one per lesson at these levels, made from a blank whose wrong option is another form of the right word */
// blanks whose wrong option is also acceptable, or isn't a form of the answer
const SPOT = { levels: ['B2', 'C1', 'C2'], skip: [
  'Die Stadt ___ im Krieg zerstört.', 'Das ist ein Gerät, ___ alles kann.', 'Das ist das Beste, ___ es gibt.', 'Er meint das nicht ___, es ist ein Scherz.', 'Daraus ___, dass wir handeln müssen.', 'Para 2040, la IA ___ cambiado muchos trabajos.', 'Por un lado es útil, por ___ es caro.', 'Es barato; sin ___, no es bueno.', 'Tal ___ venga mañana.', 'Le ___ aspettare un momento?', 'Mi ___ un favore?', 'Non voglio dare la ___ a nessuno.', 'Si direbbe che la statua ___.', 'In ___ alla testimonianza, l’imputato è colpevole.', 'Quante mele vuoi? ___ voglio tre.', 'Hai bisogno di aiuto? Sì, ___ ho bisogno.'
] };
/* Listen hands-free (Review) and Listen first (Stories): items per session, the fewest learned items to offer it, and the pauses in ms */
const LISTEN = { max: 20, min: 6, gapSay: 1800, gapReveal: 1200, gapNext: 1500, storyGap: 700 };
/* Listening practice (Review → More practice): questions per session, the fewest learned phrases to offer it,
   and the level from which "write what you hear" starts on the keyboard instead of word tiles */
const LISTEN_PRACTICE = { questions: 10, min: 6, typeFrom: 'B1' };
const PLACEMENT = { perLevel: 5, pass: 3 };
/* Friends (js/core/social.js, js/ui/friends.js). Friends must use the same home: the Claude artifact and the web version
   keep separate databases. links: where an invite sends people. duel: days a duel runs. answer: days a challenge waits
   for an answer. keep: days a finished duel stays on screen. history: days of activity your card shows friends (it has to
   cover a whole duel plus keep). max: how many friends you can have. */
const FRIENDS = { links: { claude: 'https://claude.ai/artifact/8ZNHqMUCms2THTSfDkTp72', web: 'https://parlance-iota.vercel.app/' },
  duel: 7, answer: 3, keep: 7, history: 35, max: 30,
  metrics: { xp: { label: 'Most XP' }, goal: { label: 'Most goal days' }, lessons: { label: 'Most lessons' } },
  league: { xp: 'XP', goal: 'Goal days', streak: 'Streak' } };
/* Chat apps a learner can hand a practice prompt to (js/core/caps.js, aiPicker). url(prompt) is the link that opens the
   app. Claude and ChatGPT take the prompt in the link. Gemini can't, so copy: true copies it first for the learner to paste. */
const AI_APPS = [
  { id: 'claude', name: 'Claude', url: p => 'https://claude.ai/new?q=' + encodeURIComponent(p) },
  { id: 'chatgpt', name: 'ChatGPT', url: p => 'https://chatgpt.com/?q=' + encodeURIComponent(p) },
  { id: 'gemini', name: 'Gemini', url: () => 'https://gemini.google.com/app', copy: true }
];
/* ===================== LANGUAGES & LEVELS ===================== */
const LANGS = {
  de: { code: 'de', name: 'German', native: 'Deutsch', tts: 'de-DE', prefs: ['de-DE', 'de-AT', 'de-CH', 'de'],
    chars: ['ä', 'ö', 'ü', 'ß'], articles: ['der', 'die', 'das'], keyboard: 'Deutsch', variety: 'Standard High German',
    hello: 'Hallo!', test: 'Hallo! Schön, dich kennenzulernen.',
    dialect: 'Use standard High German. Use du unless the setting is formal (hotel, doctor, office, interview, police), then use Sie.' },
  es: { code: 'es', name: 'Spanish', native: 'Español', tts: 'es-MX', prefs: ['es-MX', 'es-US', 'es-419', 'es-CO', 'es-AR', 'es-CL', 'es-ES', 'es'],
    chars: ['á', 'é', 'í', 'ó', 'ú', 'ñ', 'ü', '¿', '¡'], articles: ['el', 'la', 'los', 'las'], keyboard: 'Español (México)', variety: 'Latin American Spanish',
    hello: '¡Hola!', test: '¡Hola! Mucho gusto.',
    dialect: 'Use Latin American Spanish: ustedes, never vosotros, and Latin American vocabulary (boleto, departamento, carro, celular).' },
  it: { code: 'it', name: 'Italian', native: 'Italiano', tts: 'it-IT', prefs: ['it-IT', 'it-CH', 'it'],
    chars: ['à', 'è', 'é', 'ì', 'ò', 'ó', 'ù'], articles: ['il', 'lo', 'la', 'i', 'gli', 'le', 'un', 'uno', 'una'], keyboard: 'Italiano', variety: 'Standard Italian',
    hello: 'Ciao!', test: 'Ciao! Piacere di conoscerti.',
    dialect: 'Use standard Italian. Use tu unless the setting is formal (hotel, doctor, office, interview, official business), then use Lei. Write elisions with a typographic apostrophe (l’acqua, un’amica).' }
};
/* each language's lesson and story files, in the order they must run (unit order within a level follows it);
   only the learner's language loads before the first screen (langLoad(), js/core/content.js) */
const LANG_FILES = Object.fromEntries(LANG_IDS.map(l => [l, ['1-basics', '1b-more', '2-advanced', '3-more', '4-a1', '4-a2', '4-b1', '4-b2', '4-c1', '4-c2', '5-more', '6-more', '7-more', '8-more', '9-more'].map(f => 'content/' + l + '-' + f + '.js').concat('content/stories-' + l + '.js')]));
const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
/* Word hints: how much meaning a question shows, by the level of the lesson (Me → Practice → Word hints can override this).
   full: tap any word of a sentence for its meaning, a nudge says so, and the lesson's words are one tap away
   tap:  the same tappable words, with no nudge and no word list
   off:  questions show nothing extra; answers can still be tapped afterwards */
const HINTS = { A1: 'full', A2: 'full', B1: 'tap', B2: 'tap', C1: 'off', C2: 'off' };
/* Picture questions: the kind a lesson asks by level, and how many (at most one per group of new words, in place of a plain recognition question).
   pic-pick: hear and read the word, tap its picture. pic-name: see the picture, choose the word. pic-type: see the picture, type the word.
   Only words whose picture is safe to ask about are used (design/pictures/briefs-src.txt, quiz 1); see "Word pictures" in docs/ARCHITECTURE.md. */
const PIC_EX = { A1: 'pic-pick', A2: 'pic-pick', B1: 'pic-name', B2: 'pic-name', C1: 'pic-type', C2: 'pic-type', perLesson: 2, perReview: 3 };
const STICKERS = { shinyAt: 3, recent: 6 };   // sticker book (Me): a word right this many times running in Review shines; how many recent stickers Me shows
const SPEED = { secs: 60, min: 8, xpCap: 12, rightMs: 220, wrongMs: 650 };   // speed round (Review): seconds, fewest learned words, most XP from answers, pause after a right and a wrong answer
/* Practice articles (Review tab, startGenders()): nouns from finished lessons, shown without their article.
   sg and pl are the buttons for a singular and a plural noun; fits says which vocab genders an article can go with;
   gender is each article's own gender (mf: either), for telling a near miss; why is the Italian rule a near miss shows. */
const GENDER_DRILL = { inLesson: ['A1', 'A2'],   /* levels whose lessons ask one article question after the words card that shows the noun */
  min: 6, perSession: 12,
  de: { label: 'der, die, das', sg: ['der', 'die', 'das'], pl: ['der', 'die', 'das'], fits: { der: ['m'], die: ['f', 'pl'], das: ['n'] }, gender: { der: 'm', die: 'f', das: 'n' }, why: {} },
  es: { label: 'el, la, los, las', sg: ['el', 'la', 'los', 'las'], pl: ['el', 'la', 'los', 'las'], fits: { el: ['m'], la: ['f'], los: ['pl'], las: ['pl'] }, gender: { el: 'm', la: 'f', los: 'm', las: 'f' }, why: {} },
  it: { label: 'il, lo, la, i, gli, le', sg: ['il', 'lo', 'la', 'l’'], pl: ['i', 'gli', 'le'], fits: { il: ['m'], lo: ['m'], la: ['f'], 'l’': ['m', 'f'], i: ['pl'], gli: ['pl'], le: ['pl'] }, gender: { il: 'm', lo: 'm', la: 'f', 'l’': 'mf', i: 'm', gli: 'm', le: 'f' },
    why: { 'l’': 'Before a vowel, lo and la become l’.', lo: 'Before s + consonant, z, gn, ps or y, use lo, not il.', il: 'Use il before most consonants. lo is for s + consonant, z, gn, ps and y, and l’ is for a vowel.', la: 'Use la before a consonant. It becomes l’ only before a vowel.', gli: 'Before a vowel, s + consonant, z, gn, ps or y, use gli, not i.', i: 'Use i before most consonants. gli is for a vowel, s + consonant, z, gn, ps and y.' } }
};
/* Wrong form of the right word (a wrong ending, person or tense): in the early levels the answer still counts and says what was off;
   from B1 on it does not count, and says why. */
const FORM_PASS = { A1: true, A2: true, B1: false, B2: false, C1: false, C2: false };
const LEVEL_NAME = { A1: 'Beginner', A2: 'Elementary', B1: 'Intermediate', B2: 'Upper intermediate', C1: 'Advanced', C2: 'Mastery' };
const LEVEL_BLURB = { A1: 'Starting from zero', A2: 'I know the basics', B1: 'I can get by in conversation', B2: 'I’m comfortable in most situations', C1: 'I’m advanced and want polish', C2: 'I want native-level nuance' };
const LEVEL_GUIDE = {
  A1: 'very short, simple present-tense sentences with the most common words',
  A2: 'simple sentences, present tense plus the simple past, everyday vocabulary',
  B1: 'connected everyday speech, common tenses, some subordinate clauses',
  B2: 'natural, fluent speech with varied structures and some idioms',
  C1: 'rich, idiomatic language with complex structures',
  C2: 'native-level nuance, idiom and register'
};


/* ===================== DAILY QUESTS ===================== */
const QUESTS = {
  lesson1: { label: 'Finish a lesson', target: 1, key: 'lessons', icon: 'flag' },
  lesson2: { label: 'Finish 2 lessons', target: 2, key: 'lessons', icon: 'flag' },
  combo5: { label: 'Get 5 right in a row', target: 5, key: 'combo', icon: 'bolt' },
  combo8: { label: 'Get 8 right in a row', target: 8, key: 'combo', icon: 'bolt' },
  acc90: { label: 'Score 90% or more in a lesson', target: 1, key: 'acc', icon: 'target' },
  review10: { label: 'Review or practice 10 items', target: 10, key: 'reviews', icon: 'stack' },
  story: { label: 'Read a story', target: 1, key: 'stories', icon: 'book' },
  xp30: { label: 'Earn 30 XP today', target: 30, key: 'xp', icon: 'star' }
};

/* ===================== BADGES ===================== */
const BADGES = [
  { id: 'first', icon: 'flag', name: 'First stop', desc: 'Finish your first lesson.' },
  { id: 'streak3', icon: 'flame', name: 'Warming up', desc: 'Keep a 3-day streak.' },
  { id: 'streak7', icon: 'flame', name: 'One week strong', desc: 'Keep a 7-day streak.' },
  { id: 'streak14', icon: 'flame', name: 'Two weeks strong', desc: 'Keep a 14-day streak.' },
  { id: 'streak30', icon: 'flame', name: 'Monthly pass', desc: 'Keep a 30-day streak.' },
  { id: 'streak50', icon: 'flame', name: 'Fifty days', desc: 'Keep a 50-day streak.' },
  { id: 'streak100', icon: 'mountain', name: 'Hundred club', desc: 'Keep a 100-day streak.' },
  { id: 'streak365', icon: 'sun', name: 'A whole year', desc: 'Keep a 365-day streak.' },
  { id: 'words50', icon: 'abc', name: 'Collector', desc: 'Learn 50 words.' },
  { id: 'words250', icon: 'abc', name: 'Word hoard', desc: 'Learn 250 words.' },
  { id: 'words1000', icon: 'abc', name: 'Walking dictionary', desc: 'Learn 1,000 words.' },
  { id: 'flawless', icon: 'target', name: 'Flawless', desc: 'Finish a lesson without a single miss.' },
  { id: 'combo10', icon: 'bolt', name: 'Hot streak', desc: 'Get 10 answers right in a row.' },
  { id: 'review100', icon: 'stack', name: 'Steady memory', desc: 'Get 100 review answers right.' },
  { id: 'story1', icon: 'book', name: 'Bookworm', desc: 'Finish your first story.' },
  { id: 'stories8', icon: 'book', name: 'Storyteller', desc: 'Finish every story in one language.' },
  { id: 'talk', icon: 'chat', name: 'Chatterbox', desc: 'Send your tutor 5 messages in one conversation.' },
  { id: 'chest7', icon: 'chest', name: 'Treasure hunter', desc: 'Open 7 daily chests.' },
  { id: 'friend', icon: 'people', name: 'Better together', desc: 'Add your first friend.' },
  { id: 'rival', icon: 'duel', name: 'Friendly rival', desc: 'Win a duel with a friend.' },
  { id: 'levelA1', icon: 'trophy', name: 'A1 complete', desc: 'Finish every A1 lesson in one language.' },
  { id: 'levelB1', icon: 'trophy', name: 'Halfway there', desc: 'Finish every B1 lesson in one language.' },
  { id: 'levelC2', icon: 'mountain', name: 'Summit', desc: 'Finish every C2 lesson in one language.' },
  { id: 'checkpoint1', icon: 'flag', name: 'Checkpoint cleared', desc: 'Pass your first unit checkpoint.' },
  { id: 'checkpoint5', icon: 'trophy', name: 'Test-taker', desc: 'Pass 5 unit checkpoints.' },
  { id: 'checkpoint100', icon: 'target', name: 'Top marks', desc: 'Score 100% on a unit checkpoint.' },
  { id: 'fixer', icon: 'stack', name: 'Fixer-upper', desc: 'Fix 25 mistakes in Fix my mistakes.' },
  { id: 'forms50', icon: 'abc', name: 'Form master', desc: 'Get 50 form questions right.' },
  { id: 'stickers50', icon: 'star', name: 'Sticker collector', desc: 'Collect 50 stickers in one language.' },
  { id: 'shiny25', icon: 'star', name: 'All that glitters', desc: 'Make 25 stickers shine in one language.' },
  { id: 'speed20', icon: 'bolt', name: 'Quick thinker', desc: 'Score 20 in a speed round.' },
  { id: 'both', icon: 'globe', name: 'Bilingual', desc: 'Finish a lesson in two different languages.' },
  { id: 'early', icon: 'sun', name: 'Early bird', desc: 'Practice before 8 a.m.' },
  { id: 'night', icon: 'moon', name: 'Night owl', desc: 'Practice after 10 p.m.' }
];

/* ===================== TALK SCENARIOS (cast plays each role) ===================== */
const SCENARIOS = [
  { id: 'cafe', cast: { de: 'lena', es: 'mateo', it: 'giulia' }, title: 'At a café', desc: 'Order, ask a question, pay.', prompt: 'You are a barista at a busy neighborhood café. The learner is a customer. Greet them, take their order, suggest something, and handle paying.' },
  { id: 'directions', cast: { de: 'leyla', es: 'valentina', it: 'luca' }, title: 'Asking directions', desc: 'Find the station or a pharmacy.', prompt: 'You are a helpful local on a street corner in a city center. The learner is a visitor asking for directions. Give clear, simple directions using left, right, straight ahead and landmarks.' },
  { id: 'market', cast: { de: 'emre', es: 'carmen', it: 'marco' }, title: 'Market shopping', desc: 'Prices, quantities, paying.', prompt: 'You run a fruit and vegetable stand at an outdoor market. The learner is a customer. Offer produce, give prices per kilo, and handle quantities and paying.' },
  { id: 'smalltalk', cast: { de: 'jonas', es: 'mateo', it: 'luca' }, title: 'Small talk', desc: 'Names, work, hobbies, weekend plans.', prompt: 'You are a friendly person the learner just met at a party. Make small talk about names, where you are from, work, hobbies and weekend plans, and share a little about yourself.' },
  { id: 'hotel', cast: { de: 'jonas', es: 'andres', it: 'bianchi' }, title: 'Hotel check-in', desc: 'Your booking, breakfast, wifi.', prompt: 'You are the front-desk clerk at a mid-size city hotel. The learner is a guest checking in with a reservation. Ask for their name, confirm the dates, explain breakfast and wifi, and answer questions.' },
  { id: 'doctor', cast: { de: 'weber', es: 'sofia', it: 'conti' }, title: 'At the doctor', desc: 'Describe how you feel.', prompt: 'You are a calm, kind doctor at a walk-in clinic. The learner is a patient who feels unwell. Ask about symptoms and how long they have had them, then give simple advice. Nothing serious is wrong.', min: 'A2' },
  { id: 'story', cast: { de: 'lena', es: 'diego', it: 'marco' }, title: 'Tell a story', desc: 'Your last trip or weekend, in the past tense.', prompt: 'You are a curious friend. Ask the learner to tell you about a recent trip, weekend or memorable day, and keep asking follow-up questions that need past-tense answers.', min: 'B1' },
  { id: 'interview', cast: { de: 'emre', es: 'sofia', it: 'giulia' }, title: 'Job interview', desc: 'Experience, strengths, motivation.', prompt: 'You are a hiring manager interviewing the learner for a job in their field. Start by asking what role they are applying for, then ask about experience, strengths, a challenge they solved, and why they want the job.', min: 'B1' },
  { id: 'debate', cast: { de: 'jonas', es: 'mateo', it: 'luca' }, title: 'Friendly debate', desc: 'Defend an opinion; the tutor disagrees.', prompt: 'You are a sharp but friendly debate partner. Offer the learner a choice of everyday debate topics (for example remote work, city versus country life, social media), then politely take the opposite side and push them to justify their view.', min: 'B2' },
  { id: 'news', cast: { de: 'weber', es: 'sofia', it: 'nonna' }, title: 'Talk about the news', desc: 'Society, tech and culture topics.', prompt: 'You are a well-read conversation partner. Discuss a general current-affairs theme the learner picks (technology, climate, travel, work culture), without claiming specific recent facts, and ask for their opinions and reasons.', min: 'B2' },
  { id: 'negotiate', cast: { de: 'brandt', es: 'andres', it: 'bianchi' }, title: 'Negotiation', desc: 'Rent, salary or a contract.', prompt: 'You are a landlord, employer or supplier (let the learner choose). Negotiate realistically, push back politely, and make the learner use formal, persuasive language to reach an agreement.', min: 'C1' },
  { id: 'ideas', cast: { de: 'weber', es: 'sofia', it: 'nonna' }, title: 'Ideas & culture', desc: 'Books, film, philosophy, nuance.', prompt: 'You are an erudite, witty conversation partner. Discuss books, films, art or big ideas the learner raises, using idiomatic, nuanced language, and challenge them to express subtle opinions.', min: 'C1' },
  { id: 'free', cast: { de: 'pip', es: 'pip', it: 'pip' }, title: 'Free conversation', desc: 'Anything you like. The tutor follows.', prompt: 'You are a curious, friendly conversation partner. Let the learner choose the topics and keep the conversation going with follow-up questions.' }
];
