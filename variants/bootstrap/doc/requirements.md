# Requirements

Iterative. Status: ☐ not started · ▶ in progress · ✓ done.

---

## Milestone 0 — "It's on her tablet" (toolchain)

Target: one sitting. The game can be mostly placeholder.

- **R0.1** ✓ Static SPA builds with `npm run build` and needs no server.
- **R0.2** ✓ Push to `main` publishes to GitHub Pages; the bootstrap lives at
  `/<repo>/bootstrap/`. Verified 2026-12-27.
- **R0.3** ✓ Works offline-first style: relative asset paths, no CDN fetches.
- **R0.4** ✓ Installable-style manifest (`display: fullscreen`, landscape) so it
  can be added to a home screen if the launcher allows it.
- **R0.5** ✓ Layout survives browser chrome: no essential UI within 48 px of the
  top or bottom, `100dvh`, no page scroll or pull-to-refresh.
- **R0.6** ✓ Diagnostics screen (`#diag`) reports viewport, dpr, display-mode,
  touch points, localStorage, UA — readable on her tablet without a dev console.
- **R0.7** ✓ Smoke test runs headless at 1024×600 with touch emulation: page
  loads, no console errors, one egg can be collected.
- **R0.8** ✓ **Verified on the actual tablet** (2026-12-27): loads, plays, 60 fps,
  localStorage works, fullscreen available from the diag button.

Done = she has played it on the tablet at least once.

---

## Milestone 1 — "A game, not a demo"

- **R1.1** ✓ Tap/drag anywhere on the field walks her there.
- **R1.2** ✓ Twelve eggs, four each of wood, fire, water; touching one collects it.
- **R1.3** ✓ Sparkle on collect; counts update immediately.
- **R1.4** ✓ Collecting all twelve shows a banner; a tap starts a new round.
- **R1.5** ✓ Progress restores after closing the browser.
- **R1.6** ✓ Screen stays awake while playing (where the browser allows it).

Done = she can play a whole round without help, then again.

---

## Milestone 2 — Passive curtain

- **R2.1** ✓ Three counters with tally marks and numerals.
- **R2.2** ✓ "N of 12" plus a stacked proportion bar.
- **R2.3** ✓ Distance walked in metres, one decimal.
- **R2.4** ✓ Position graph of the last 20 seconds.
- **R2.5** ✓ Numbered 100-unit grid and a live `x`/`y` readout.
- **R2.6** ✓ odd/even badge on the total.
- **R2.7** ☐ Judgement call after two sessions: does she ever look at it? If
  never, cut panels rather than add more.

---

## Deliberately out of scope

Movement physics, dragons, combat, breeding, realms, portals, sound, save slots,
accounts, multiplayer. One sprite, one field, one panel.

## Open questions (for her)

- Does walking by tapping feel right, or would she rather drag a joystick?
- What should the eggs look like? (Her drawing → placeholder swap.)
