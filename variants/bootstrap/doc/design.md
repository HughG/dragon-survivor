# Design notes

## Decisions

| Date | Decision | Alternative rejected, and why |
|---|---|---|
| 2026-12-27 | Vite + TypeScript, no framework, no engine | Plain no-build HTML is simpler to deploy but leaves nothing for variant #2; a game engine is a new unknown on 3-year-old hardware |
| 2026-12-27 | `base: './'` so one build works under any Pages subpath | Hard-coding `/<repo>/bootstrap/` breaks every rename and local preview |
| 2026-12-27 | GitHub Actions build → `deploy-pages`, one folder per variant | "Deploy from branch" can't build TS, and would force committing `dist/` |
| 2026-12-27 | Canvas 2D for the field, DOM for the sidebar | Canvas text is a pain and the sidebar is where the maths lives; DOM gives crisp text, free layout, and accessibility |
| 2026-12-27 | Tap/drag-to-walk instead of a d-pad | One input rule, no layout cost, no "my thumb is on the screen" occlusion; d-pad is a variant to test later |
| 2026-12-27 | Layout stays playable *without* fullscreen | Chrome on Android often needs an installed PWA for chrome-less display and a kid launcher may forbid installing one. Don't ship a design that depends on it. **Superseded in practice**: her browser allows `requestFullscreen()`, we just haven't automated it |
| 2026-12-27 | No service worker | Installability doesn't need one; a stale-SW cache is the classic "my fix didn't deploy" trap on the one device we can't debug |
| 2026-12-27 | `localStorage`, debounced, plus JSON export | IndexedDB is more code for no gain at this size; if the launcher wipes storage, export/import is the fallback |

## Data model (`dragon.save.v1`)

```ts
{
  v: 1,
  player: { x: number, y: number },     // world units, 0..1600 / 0..1000
  collected: string[],                  // egg ids, e.g. ["w1","f3"]
  counts: { wood: number, fire: number, water: number },
  metres: number,                       // world px / 40
  seconds: number,                      // play time, not wall clock
  updated: string                       // ISO, for the diag screen
}
```

World is 1600×1000 units, 40 units = 1 metre, player 230 units/s. Only `v: 1`
exists; `loadState` refuses anything else and starts fresh rather than guessing.
Bump `v` and write a migration when the shape changes.

## Tablet notes

### Measured on her tablet, 2026-12-27 (`#diag`)

| Reading | Value |
|---|---|
| screen | 1334×800 CSS @1.5 dpr (≈2001×1200 physical) |
| display-mode | `browser`; `fullscreen` after tapping the Fullscreen button |
| colour depth | 24-bit |
| touch | 5 points, coarse true |
| localStorage | works |
| fps | 60 |

Conclusions:

- The 1024×600 / 1–2 GB target was pessimistic; the device is comfortable.
- `requestFullscreen()` **is** permitted from her browser, so an installed PWA is
  not required for chrome-less play. It currently costs one tap per session; the
  fix is to request it on her first tap of the game (a user gesture). Not built.
- PWA install / add-to-home-screen is still untested. Lower priority now.

### Rules that still hold

- `100dvh` not `100vh`; `overscroll-behavior: none`; `touch-action` off on the
  canvas; `user-select: none`; `-webkit-tap-highlight-color: transparent`.
- Keyboard is never required. Every action is a tap.
- Wake lock is best-effort and re-requested on visibility change.
- Kid launchers (Kids Space / Samsung Kids / Amazon Kids+ category) often:
  restrict which apps exist, run an embedded browser, and may clear storage.
  `#diag` exists to tell us which of these we're in.

### Escalation path if the launcher blocks us

1. Add the URL as a bookmark/allowed site in the launcher's parent settings.
2. Add to home screen → `display: fullscreen` from the manifest.
3. Wrap the same build in a Trusted Web Activity (`bubblewrap`) — an APK with an
   icon, real fullscreen, no browser chrome. Same web code, one more build step.
4. Fall back to "dad opens it, hands over the tablet".

Steps 3–4 are documented, not built.

## Build & host

- Dev: `npm run dev` (laptop), `npm run build` for the exact Pages output.
- Test: `npm test` — Playwright, 1024×600, touch, checks load + one collection.
- Deploy: merge to `main`. `.github/workflows/pages.yml` builds **every** variant
  into `_site/<name>/` and publishes; `tools/build-pages.mjs` also writes an
  index page listing them.
- One-time repo setup: Settings → Pages → Source: **GitHub Actions**.
- URL: `https://hughg.github.io/dragon-survivor/bootstrap/`.

## Curtain rationale

Passive display, chosen because it costs no gameplay design and can't frustrate
her. The bet (from watching sine waves on schools TV): exposure to a
representation is enough — she'll form intuitions without instruction.

Kept deliberately small and bilingual in representations: the same count appears
as tally, numeral and bar. If she never glances at it, cut panels; don't add
explanations, and never explain it during play.

## Open questions

- Does tapping-to-walk conflict with "tap UI" muscle memory? Watch for taps near
  the sidebar edge.
- Does the egg grid want to be a puzzle (order matters) rather than a scatter?
- Is 20 s the right graph window? Longer is more legible, shorter is more
  obviously "now".
