# Parlance

A German, Latin American Spanish and Italian course from A1 to C2, built to replace paid language apps. It has lessons, illustrated stories, a tutor you can talk to, spaced review, daily quests, Pip the parrot, an intro film and a theme song. It runs as a Claude artifact and keeps each learner's progress in their own account.

- **App:** https://claude.ai/artifact/8ZNHqMUCms2THTSfDkTp72 (private until shared from its Share menu)
- **How it's built:** [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)
- **Working on it with Claude Code:** [`CLAUDE.md`](CLAUDE.md)
- **Design system:** open `styleguide.html` in the preview

```sh
npm ci
npm test          # end-to-end tests, must end with FAIL 0
npm run preview   # http://127.0.0.1:8765/_preview.html
```

The theme song, "ABC Adventure", is in `media/`.

## Running your own copy

- **The tutor features need Claude.** Talk, lessons on demand, tutor grading and Studio synthesis only work in the Claude artifact. Everything else runs as a plain web page.
- **Use your own database.** `WEB` in `js/config.js` points at Parlance's own Supabase project. For your copy, create your own project, run `dev/supabase.sql` in it, and put your project's URL and publishable key in `WEB`.
- **Recorded voices** are made by `dev/voices.js` with your own Google Text-to-Speech key. Without recordings, the app uses the device's voice.

## License

- **Code:** MIT. See [`LICENSE`](LICENSE).
- **Art, the birds and the course content:** CC BY-NC 4.0, so you can share and adapt them for non-commercial use, with credit. See [`LICENSE-ART.md`](LICENSE-ART.md) for exactly which files that covers.
- **Not covered by either license:** the fonts (SIL Open Font License, in `media/fonts/`) and the theme song (all rights reserved).
