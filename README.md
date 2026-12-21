# Dan Neo Adiyatma, portfolio

A portfolio you enter through CUKING-01, a handheld console shaped like a grumpy cat.

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # logic tests
npm run build && npm run e2e   # browser tests
```

## Changing things

| I want to | Do this |
|---|---|
| Edit bio, articles, email or socials | `src/content/site.ts` |
| Hide the freelance button when fully booked | `openForWork: false` in `src/content/site.ts` |
| Edit a project's text, year, role or credits | `src/content/projects.ts` |
| Swap a design export | Replace the file in `projectWebApp/`, then `npm run images -- tonera` |
| Add a project | Add it to `PROJECTS` in `scripts/images.mjs`, run `npm run images -- slug`, then add it to `projects.ts` |
| Change posters or the photo book | `scripts/images.mjs` and `src/content/print.ts`, then `npm run images -- posters` or `book` |

Raw exports (`projectWebApp/`, `projectPoster/`, `projectBook/`) are too big for Git and are ignored. Keep a backup.

## Before publishing

1. `credits: []` means solo work. `"friends"` shows "Made with friends"; replace it with names and links when they are ready. `null` means unknown and shows "Credits coming soon".
2. `npm run check:publish` lists whatever is still missing.
3. Set `NEXT_PUBLIC_SITE_URL` to the live address so link previews work.
