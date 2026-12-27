# Framework for game variants

How we pick, build and kill variants. Read this before starting one; copy
`variants/_template/` to `variants/<name>/` to begin.

## The one rule

**Every session ends with something she can play on the tablet, and she doesn't
wait for it.** The Scratch attempt failed on patience and pipeline, not on ideas.
Anything that puts >2 minutes or >1 unknown between "idea" and "it runs on the
tablet" is a bug in the process, not a fact of life.

Corollary: art, sound and content are never blockers. Placeholder shapes play
fine; her drawings arrive when she makes them.

## 1. Generating ideas — vary the axes, not the features

A variant is a **slice**: one core loop, one curtain. Don't propose "the game";
propose one of these crossed with one of those:

| Axis | Options | Notes |
|---|---|---|
| **Loop** | walkabout · grid puzzle · turn-based battle · breeding lab · habitat builder/idle · collection/album | Battle, breeding and builder need no movement code — cheapest fun per hour |
| **Curtain** (what she can see/tweak) | stats sidebar · debug overlay (hitboxes, ranges, LoS) · live pseudocode · editable values/operators · editable mini-script | Depth ladder, 1→5. Stay at 1–3 for now |
| **Content** | wood/fire/water/stone slice · elements as types · crystals/portals · levels 1–6 · food/hunger · health | Take the *minimum* that makes the loop work |
| **Input** | on-screen d-pad · drag/flick · tap targets · swipe between screens | Tablet is touch-only — keyboard designs from Scratch do not transfer |

One sentence to her, in her words, plus her yes. If she can't repeat the pitch
back, it's too complicated or it isn't the game she wants.

### Pitch (one page, before any code)

`doc/proposal.md`, six fields:

1. **Pitch** — one sentence, sayable to an 8-year-old.
2. **Core loop** — what happens in 30 seconds, repeated.
3. **New vs previous variant** — at most 2 new unknowns.
4. **Riskiest unknown** — the thing that could make this not work on the tablet.
5. **Curtain** — what she can see behind, and the one thing she can change.
6. **Kill test** — the observable that says stop (see §5).

## 2. Selection scorecard

Score 1–5 (5 = best) before committing. Rule of thumb: **≥20/25 builds now;
14–19 only if it de-risks the next one; <14 is a note, not a variant.**

| Variant idea | Time-to-fun | Tablet safety | She'll want it again | Curtain value | Reuses prior code | Total |
|---|---|---|---|---|---|---|
| **bootstrap** (built) — walkabout, finds eggs, passive maths panel | 5 | 2 | 3 | 4 | – | 14 — bought for de-risking |
| Forest walkabout slice (wood+fire, stats sidebar) | 4 | 3 | 4 | 4 | 5 | 20 |
| Breeding lab (drag two dragons, see inherited stats) | 5 | 5 | 5 | 5 | 4 | **24** |
| Element battle (matchups; edit the damage formula) | 4 | 5 | 4 | 5 | 5 | **23** |
| Habitat builder / idle (dragons produce items) | 4 | 4 | 4 | 4 | 4 | 20 |
| Crystal/portal grid roguelike | 2 | 4 | 4 | 3 | 3 | 16 |
| "The full game, 15 elements" | 1 | 2 | 5 | 3 | – | kill — that's the destination, not a variant |

Suggested order: **bootstrap** (pipeline, touch, fullscreen, saving — the
unknowns that aren't about the game) → **breeding lab** (her favourite mechanic,
cheapest to build, best curtain) → **battle** (element maths, editable formula)
→ grow the walkabout slice only once the lo-fi version has been played twice.

Rejected ideas aren't deleted; they sit in the table with a total.

## 3. Lifecycle, with gates

| Stage | Budget | Output | Gate to pass |
|---|---|---|---|
| 0. Pitch | 15 min, you + me | `proposal.md` | She says yes, in her own words |
| 1. Spike | ≤1 sprint, throwaway | The riskiest unknown, proven or busted | Works on the tablet, or kill now |
| 2. Vertical slice | 1–3 sprints | Playable loop, ugly art | She plays it without being asked |
| 3. Playtest | 10 min of a session | Notes: what she ignored, what she asked for | She asks to play it again next time |
| 4. Curtain | 1 sprint | The visible/tweakable thing | She notices it and messes with it, unprompted |
| 5. Her pass | 1 session | Her art, names, colours, sounds | It looks like hers |
| 6. Freeze | 15 min | Tag, save/export works, retro line in todo | Archivable without loss |

Never skip 1. Never do 3 in the same session as 2 — she can't judge a game she
just watched being built.

## 4. The session shape (40 minutes)

| Min | Who | What |
|---|---|---|
| −15 | you | Pre-flight: variant is playable, deployed, tested in a cold browser at tablet size. Not the first time we learn it's broken. |
| 0–5 | her | Plays what exists. Watch, don't explain. |
| 5–15 | both | She picks **one** thing to change. We do it together; she types/drags where possible. |
| 15–25 | you | Deploy while she plays. Should be a merge, nothing manual. |
| 25–35 | her | Plays the new version. Adds one drawing/name/colour. |
| 35–40 | her | "What do you want next?" → straight into `todo.md`, unbuilt. |

Prep is the dad-mode work and should be the only place I do bulk building. If a
variant needs more than two prep sessions to reach a slice, it's too big.

## 5. Keep / kill

Kill when **any** of:

- Two consecutive playtests without "can I play it again?"
- Deploy friction >2 min or needs a manual step.
- A fix attempt made it worse twice.
- The loop needs content we don't have and can't fake.

Killing is normal and cheap. Archive to `variants/_archive/<name>/` with one line
in `todo.md`: what we learned, what to reuse. Keep at most **3 live variants** —
this is a hobby project with a small player, not a portfolio.

## 6. Tech baseline — decided once, not per variant

Change these only with a written reason in `design.md`.

| Decision | Choice | Why |
|---|---|---|
| App shape | Static SPA, no server, no login, no build-time secrets | GitHub Pages can host it; nothing to keep running |
| Stack | Vite + TypeScript, vanilla DOM or Canvas 2D. No game engine, no WebGL | 2019-ish low-end Android; bundle <500 KB; 60 fps on a 2D canvas is easy, WebGL is not |
| Deploy | `main` → GitHub Pages, one folder per variant (`/<name>/`) | Merge = live; tablet refresh = playing |
| Tablet assumptions | **Measured 2026-12-27:** 1334×800 @1.5 dpr, 5-point touch, 60 fps, `localStorage` works, `requestFullscreen()` allowed | Better than the 1024×600 / 1–2 GB guess. Design for ~1024×600 anyway; the margin is free |
| Fullscreen | PWA manifest (`display: "fullscreen"`) **or** a `requestFullscreen()` on a user gesture | Chrome won't go fullscreen on page load, but it does accept a call from a tap. Don't fight the browser |
| Sizing | `100dvh`, `overscroll-behavior: none`, `touch-action: none`, `user-select: none`, 44px min tap targets | Kills pull-to-refresh, zoom, URL-bar jump, accidental text selection |
| Testing | Playwright smoke test: loads, no console errors, one screenshot at tablet size | The tablet must never be the first place we find a break |

## 7. Progress: save, autosave, backup

Answers "she loses her progress / how do we back it up":

- **Save = versioned JSON** in one object: `{version, dragons, inventory, flags, ...}`.
  Every field additive; `version` gates migrations.
- **Autosave** to `localStorage["<variant>.save"]`, debounced 2 s + on
  `visibilitychange`.
- **Export** = download `dragons-YYYY-MM-DD.json` from a button in the game.
  **Import** = file input, validate `version`, merge or replace.
- **Long-term backup** = commit a real export into the repo now and then
  (or into a Drive folder). That's the whole backup story; no accounts.
- Optional and cheap: export a PNG of the save screen for show-and-tell.

## 8. Art pipeline (her contribution, low-friction)

1. She draws on paper.
2. Photo flat, even light, plain background.
3. Remove background on the laptop (or accept a white box at first).
4. Drop the PNG in `<variant>/public/art/`, named after the thing.
5. Placeholder shapes go in first so art is never a blocker.

Regenerate and improve art between sessions, never during.

## 9. Docs contract per variant

```
variants/<name>/
  AGENTS.md              project-specific instructions (copy of template, edited)
  doc/proposal.md        pitch, score, kill test — written before code
  doc/requirements.md    R<milestone>.<n>, status ☐ ▶ ✓, "done = she can ___"
  doc/design.md          decisions (dated), open questions, build/host notes
  doc/todo.md            session-sized tasks + retro line per session
```

Rules that keep them useful: requirements say what she can *do*, not how it's
built; decisions record the alternative we rejected; `todo.md` is executed top to
bottom, one session's worth at a time.

## 10. What I'd push back on

- **Restarting her world every variant.** If each variant throws away her dragons,
  she disengages. Fix: one shared save schema and dragon data model from the
  first slice; variants either read it or are explicitly throwaway sandboxes
  (say which, in the proposal).
- **The advanced curtain ideas.** Untrusted-style code editing and Dynamicland
  are north stars, not variants. An 8-year-old gets the sidebar/overlay/editable
  number tier; the rest is years out. Don't schedule them.
- **Breadth as progress.** The 15-element world is the destination. Variants are
  experiments in *how it feels to play and to peek behind*, not in how much
  content we can produce. If a variant's value is "more elements", it shouldn't
  be a variant.
- **Her patience budget.** She has maybe 20 minutes of curiosity per session, and
  it's spent fastest on anything that isn't immediately playable. Optimise the
  framework for that; it's the scarce resource.
