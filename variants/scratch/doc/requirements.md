# Requirements

Iterative. Each requirement is tagged with the milestone it belongs to.
Status: ☐ not started · ▶ in progress · ✓ done

---

## Milestone 0 — "I can play something" (Session 1)

Target: 15-30 min, one sitting, ends with something she can show/play.

- **R0.1** ☐ Forest backdrop on the stage.
- **R0.2** ☐ Girl sprite. Moves with arrow keys. Stays on-screen (bounces at edges).
- **R0.3** ☐ A wood-dragon egg sprite placed in the scene.
- **R0.4** ☐ When the girl touches the egg, the egg disappears and a "You found a wood dragon egg!" message shows.
- **R0.5** ☐ The girl carries the egg (shown as an egg icon near her, or a simple counter = 1).
- **R0.6** ☐ **Dragon guidebook pop-up.** At game start (before/while play begins), a decorated text box appears with initial instructions in-universe ("Your Dragon Guidebook says: explore the forest, find a wood-dragon egg!"). Dismissed by a key press or click. Framed as the guidebook from her starting supplies.

Done = she can walk around her forest, read her guidebook, find an egg, and have it with her.

---

## Milestone 1 — Vertical slice: "Hatch a wood dragon"

Build on M0, no new subsystems beyond egg→dragon.

- **R1.1** ☐ A camp fire spot on the backdrop.
- **R1.2** ☐ To light the fire: press a key while standing at the fire spot, while carrying the wood egg. Takes a few seconds (simple "waiting" animation or progress).
- **R1.3** ☐ When fire is lit and the egg is "by the fire", egg hatches after a wait → wood dragon sprite appears.
- **R1.4** ☐ Wood dragon follows the girl (simple follow behaviour).
- **R1.5** ☐ Wood dragon occasionally drops a "firewood" item.

## Milestone 2 — "Fire egg & win condition"

- **R2.1** ☐ Lighting the fire (R1.2) has a chance to reveal a fire-dragon egg.
- **R2.2** ☐ Fire egg also hatches by the fire → fire dragon.
- **R2.3** ☐ With wood + fire dragons present, pressing a key makes a camp fire on demand (no manual lighting needed).
- **R2.4** ☐ Win banner when you have both a wood and a fire dragon: "You raised two dragons!"

**Vertical slice complete here.** Everything below is growth, prioritised by her interest.

---

## Milestone 3 — Breeding (her top interest after the slice)

- **R3.1** ☐ "Enough food" concept: food counter; dragons consume food periodically; can't breed below a threshold.
- **R3.2** ☐ Mate two dragons of different original types → hybrid sprite with both element colours/icons.
- **R3.3** ☐ Hybrid breeding rules: hybrids mate only with parent types or their own hybrid type.
- **R3.4** ☐ UI to pick which two dragons to mate (simple: click two dragons).

*Note: Breeding with only 2 element types (wood, fire) gives limited hybrids. May want to reach M4 (third dragon) before breeding is interesting.*

## Milestone 4 — Third dragon type (to make breeding meaningful)

- **R4.1** ☐ Decide the third type (stone? water? — stone is already "in forest realm").
- **R4.2** ☐ Third egg source in the forest.
- **R4.3** ☐ Third dragon hatches, follows, produces its element item.

## Backlog (long-term, from description.md)

- Player health bar, eating, starvation, "knocked out" return-to-start.
- Dragon-vs-dragon combat: element strengths/weaknesses, "who's best", item-loss on defeat.
- Dragon levels 1-6 and the per-level win condition.
- Portals + 3 crystal shapes per portal.
- Additional realms (water, stone complete the forest; then wind/nature/crystal/metal/electricity/night/mechanical/vision).
- Adult taming (not just eggs).
- Dragon guidebook (in-game reference UI).
- Sound, music, polish.

## Open questions to resolve before building each milestone

- R1.2: Is "lighting the fire" a held key, a mini-interaction, or just instant? (Affects session length.)
- R1.3: How does the egg get "by the fire"? Carry it there, or drop it, or auto when fire lit?
- R2.1: What % chance reveals the fire egg? (First design knob she'll own.)
- R3.x: How is "food" obtained — gathered, hunted, infinite? Big scope impact.
