# Design notes

## Decisions (initial)

- **Engine:** Scratch 3, in-browser editor at scratch.mit.edu (laptop).
- **Session length:** 15-30 min. Each session should end with something she can play/show. Favour "smallest runnable game" then add to it.
- **Learning goal:** Just keep it fun. No agenda to push; teach opportunistically and briefly only when she's curious.
- **Sync to tablet:** Upload project to her scratch.mit.edu account from the laptop; she opens her account in the tablet's browser to play. *Revisit if the tablet browser struggles (3yo hardware).*

## Art workflow: paper → sprite (to figure out)

She draws sprites/backdrops on paper; we photograph them and import into Scratch.

Open problems to solve here:
- Best way to capture (lighting, flat, even background).
- Getting transparent backgrounds. Scratch 3's costume editor has **no** magic-wand/auto background removal. Options to evaluate, simplest first:
  1. Photograph on a solid colour and erase around the sprite with the bitmap eraser in Scratch (works, but fiddly for an 8yo).
  2. Photograph on plain white, import, then use Scratch's "Convert to Vector" + manual cleanup.
  3. Pre-process the photo on the laptop before import (e.g. remove.bg, or an image editor) and import a transparent PNG.
- File format: Scratch 3 imports PNG / JPG / SVG as costumes. Transparent PNG is ideal.

**Status:** Deferred to a "just dad" session between session 1 and 2. For session 1 we use simple placeholder art (basic Scratch shapes/colours, or library sprites as stand-ins) so she sees results fast. Resolve the paper→sprite workflow before session 2.

## Scope decisions (latest)

- **Wood + fire only** for the vertical slice. No third dragon type yet; revisit breeding only after the slice.
- **"How to light a fire" mechanic:** deferred to session 2 (Milestone 1). Don't block session 1 on it.
- **Guidebook:** in-scope for session 1. A decorated text pop-up at game start gives the player initial instructions (in-universe "dragon guidebook" framing). See requirements R0.6.

## Open questions

- (see requirements.md for game-specific questions)

## Build reference: Guidebook pop-up (Session 1, R0.6)

The girl stays frozen until the guidebook is dismissed. Uses a broadcast ("start") so the girl only begins moving after the guidebook hides.

### Sprite: "Guidebook"

One sprite, one costume drawn in the Paint editor (she does this — creative bit).

**Costume:** a book/page shape with a decorative border, text typed on it, e.g.:
```
   ┌─────────────────────────────┐
   │  📖 Your Dragon Guidebook    │
   │                              │
   │  Explore the forest and     │
   │  find a wood-dragon egg!    │
   │                              │
   │      [ press SPACE ]        │
   └─────────────────────────────┘
```
(Scratch paint editor supports text in both bitmap and vector mode. Vector scales better.)

### Guidebook script (build by hand if .sb3 fails)

```
when [green flag] clicked
show
go to [front] layer
go to x: (0) y: (30)
wait until <key [space v] pressed?>
hide
broadcast [start v]
```

### Girl script (movement, starts after guidebook)

```
when I receive [start v]
go to x: (0) y: (-100)
forever
  if <key [right arrow v] pressed?> then
    change x by (4)
  if <key [left arrow v] pressed?> then
    change x by (-4)
  if <key [up arrow v] pressed?> then
    change y by (4)
  if <key [down arrow v] pressed?> then
    change y by (-4)
```

### How it flows
1. Green flag → guidebook shows on top, girl frozen.
2. She reads the guidebook, presses SPACE.
3. Guidebook hides, broadcasts "start".
4. Girl receives "start", begins moving. Egg's forever loop is already running (started on green flag).

### Egg script (for reference, starts on green flag)

```
when [green flag] clicked
go to x: (120) y: (40)
show
forever
  if <touching [Girl v]?> then
    hide
    set [eggs v] to (1)
    say [Found a wood dragon egg!] for (2) seconds
```

### Notes
- The egg's detection loop runs from green flag, but the girl can't reach it until she starts moving (after SPACE). No conflict.
- If you want the egg to also wait for "start", change its hat to `when I receive [start]` — but it's unnecessary since the girl can't move yet.

## Touch / mouse movement (for tablet play)

"Go where I'm pointing" — touch/tap a point, the girl steps toward it. Works alongside or instead of arrow keys.

### Step 1: Add a new script on the Girl sprite

Add this as a **separate** script (don't touch the existing keyboard scripts if you want to keep both):

```
when I receive [start v]
forever
  if <mouse down?> then
    if <(mouse x) > (x position)> then
      change x by (4)
    if <(mouse x) < (x position)> then
      change y by (-4)
    if <(mouse y) > (y position)> then
      change y by (4)
    if <(mouse y) < (y position)> then
      change y by (-4)
```

### How it feels
- Tap/touch a point → she steps toward it. Hold → she keeps walking toward it.
- Speed is 4 per frame (~30 steps/sec while held).
- On tablet, touch registers as `mouse down`. On laptop, click-and-hold does the same.

### Notes
- To use this **instead** of arrow keys, delete the old keyboard forever loop and replace with this. To use **both**, keep them as separate scripts — but don't have two `forever` loops in one script; make them separate hat-triggered scripts.
- To prevent walking off-screen, add `if on edge, bounce` inside the forever loop.
- Adjust the `4` to make her faster/slower.

