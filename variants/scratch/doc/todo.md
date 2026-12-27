# Todo

Session-sized tasks. Check off as we go.

## Session 1 — "Walk, read the guidebook, find the egg" (Milestone 0)

**Starter file:** `build/output/session1.sb3` — already has all logic wired. You load it; she customises.

### Before the session (dad, 2 min)
- [x] Upload `session1.sb3` to scratch.mit.edu (Create → File → Load from your computer).
- [x] Press green flag, confirm: guidebook shows, girl walks, egg is findable, space dismisses guidebook.
- [x] If something's broken, tell me before the session.

### With her (15-30 min)
- [x] Open the project. Press green flag. Let her play the starter as-is first — she sees the whole loop.
- [x] **Customise the girl:** click the Girl sprite → Costumes tab → she redraws or recolours the placeholder. (Paint editor, vector mode.)
- [ ] **Customise the egg:** same — Egg sprite → Costumes → make it look like *her* wood-dragon egg.
- [ ] **Customise the guidebook:** Guidebook sprite → Costumes → she rewrites the text, decorates the border.
- [ ] Move the egg somewhere she likes (drag it in the editor, or change its x/y in the code).
- [ ] Save. She plays it on the tablet.

### Cheat sheet (glance at this if stuck)
- **Guidebook flow:** green flag → guidebook shows → SPACE → guidebook hides → broadcasts "start" → girl begins moving.
- **If guidebook doesn't show on green flag:** check the Guidebook sprite has a `when green flag clicked` hat block. If the .sb3 didn't load scripts properly, build the guidebook script by hand using the recipe in `design.md` ("Build reference: Guidebook pop-up").
- **Movement keys:** the Girl's code reads `right arrow`, `left arrow`, `up arrow`, `down arrow` — each moves ±4. Change the number to make her faster/slower.
- **Egg position:** Egg sprite's first block is `go to x: 120 y: 40`. Change those numbers to move it.
- **Guidebook text:** it's baked into the SVG costume, not a code block. Edit it in the Paint editor (Costumes tab).
- **"Found egg" message:** Egg sprite, `say "Found a wood dragon egg!" for 2 seconds` — change the text or the duration.
- **eggs counter:** should show on the stage (top-left). If it doesn't, check the Stage's variables list.
- **If the girl walks off-screen:** add `if on edge, bounce` after the forever loop, or wrap each direction's `change x/y` block.

### If she wants more and time allows
- Add a second egg elsewhere (duplicate the Egg sprite, change its position).
- Add a sound effect when the egg is found (Sounds tab → pick a sound → play in the Egg's code).
- Add a "you win!" message when `eggs` = 1 (Stage code: `if <eggs = 1>` → `say "You found it!"`).

## Between Session 1 & 2 — Art workflow (dad-only, on the laptop)

She draws on paper. We need a repeatable path paper → Scratch costume. Decide and document in design.md:

- [ ] Photograph a test drawing (even lighting, flat, plain background).
- [ ] Try option 1: import photo, erase background in Scratch bitmap editor. Time/quality?
- [ ] Try option 3: run photo through remove.bg (or similar) on laptop, import transparent PNG. Time/quality?
- [ ] Pick the winner, write the steps into design.md.

## Session 2 — "Light the fire, hatch the egg" (Milestone 1)

- [ ] Add camp fire spot to backdrop.
- [ ] Lighting interaction (mechanic TBD per requirements open question).
- [ ] Egg-hatching: wait timer + swap costume egg→dragon.
- [ ] Dragon follows girl.
- [ ] Dragon drops firewood.

## Session 3 — "Fire egg & win" (Milestone 2)

- [ ] Chance-to-reveal fire egg on lighting.
- [ ] Fire dragon hatch + follow.
- [ ] On-demand camp fire with both dragons.
- [ ] Win banner.
