# Project-specific — variant `bootstrap`

**Pitch:** "Walk about the forest and find all the eggs — the panel on the side
shows what the game is thinking."

This is the **toolchain** variant: the game is deliberately small. Its job is to
prove laptop → GitHub Pages → her tablet, plus touch, fullscreen and saving.
Later variants copy its plumbing and replace the game.

## Organisation

- Whole-game description: [description.md](../../doc/description.md)
- How variants work: [variants-framework.md](../../doc/variants-framework.md)
- [doc/proposal.md](doc/proposal.md) — pitch, score, kill test.
- [doc/requirements.md](doc/requirements.md) — `R<milestone>.<n>`, ☐ ▶ ✓.
- [doc/design.md](doc/design.md) — decisions, open questions, tablet notes.
- [doc/todo.md](doc/todo.md) — session-sized tasks.
- [README.md](README.md) — how to run and deploy.

## Constraints (inherited, don't re-decide)

- Touch-only low-end Android tablet, ~1024×600, no keyboard, unknown kid launcher.
- Deploy: merge to `main` → live on the tablet in <2 min.
- Every session ends with something she can play.
- Art is never a blocker: shapes now, her drawings later.
- Shared save schema (`dragon.save.v1`), not a throwaway sandbox.

## Variant-specific

- The curtain is **passive**: a live sidebar of numbers, tallies, a proportion
  bar, distance and a position graph. Nothing in it affects gameplay. Target
  audience reading level: Scottish Primary 3 (first level numeracy).
- Keep the code boring. No engine, no framework, no build cleverness — this is
  the reference implementation the other variants copy.
