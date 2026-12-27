# Proposal — `bootstrap`

Status: draft · approved by player on _

## Pitch

"Walk about the forest and find all the eggs — the panel on the side shows what
the game is thinking."

## Core loop (30 s)

Drag or tap anywhere on the field → the girl walks there. Touch an egg → it's
collected, the sidebar numbers change, sparkles. Twelve eggs. All twelve → banner.

## New vs previous variant

Everything is new (this is variant #1). But the *unknowns we are buying down* are
deliberately not game unknowns:

1. Does a static build deploy to GitHub Pages and load in her kid-launcher
   browser?
2. Does touch + canvas + a sidebar fit 1024×600 with browser chrome, and can we
   get closer to fullscreen?

## Riskiest unknown

The kid-launcher browser. It may not allow PWA installs, may strip localStorage,
may not have a usable fullscreen. Mitigation: a diagnostics screen (`#diag`)
that reports the environment on her actual tablet, and a layout that stays
playable *without* fullscreen. Escalation path if that fails: TWA/WebView APK
(see design.md), not built unless needed.

## Curtain (passive, no gameplay effect)

| Panel element | The maths it makes familiar (CfE first level) |
|---|---|
| Three counters with tally marks | tallies, counting, same number in three forms |
| "7 of 12" + stacked proportion bar | fractions of a set, parts of a whole |
| Distance walked in metres | measure, decimal notation, units |
| Position graph (last 20 s of x) | time series, axes, reading a graph |
| Numbered grid + live `x N · y N` | position, grid references, negative direction |
| odd / even badge on the total | odd and even numbers |

Nothing to tap. She can ignore it entirely and still play.

## Score (1–5, 5 = best)

| Time-to-fun | Tablet safety | She'll want it again | Curtain value | Reuse | Total |
|---|---|---|---|---|---|
| 5 | 2 | 3 | 4 | – (baseline) | 14/25 |

Below the 20 threshold on purpose: this variant is bought for **de-risking**, not
for fun. Keep it to one sprint.

## Kill test

- If the tablet can't load the Pages URL at all after two attempts at the
  launcher/browser settings → stop and fix hosting before any more game code.
- Once loaded: if setup friction (opening the game) is more than about three taps
  for her, stop and solve that (PWA install or APK) before building variant #2.

## Save data

Shared `dragon.save.v1` schema: player position, collected egg ids, per-type
counts, distance, seconds, `updated`. Exported as JSON from the diag screen.
