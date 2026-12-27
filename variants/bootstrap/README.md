# Bootstrap variant

Toolchain proof + a small playable game. Touch only, no keyboard, no server.

- Live: `https://hughg.github.io/dragon-survivor/bootstrap/`
- Diagnostics: same URL with `#diag` on the end
- Save is `localStorage["dragon.save.v1"]`; "Save file"/"Load file" on the
  diagnostics screen export and import it as JSON.

## Run it

```sh
npm ci
npm run dev      # laptop, http://localhost:5173
npm test         # headless chromium at 1024×600 with touch, 3 smoke tests
npm run build    # dist/, exactly what Pages serves
```

## Deploy

Automatic on push to `main`: `.github/workflows/pages.yml` builds every variant
into `_site/<name>/` and publishes. One-time setup in the repo:
**Settings → Pages → Source: GitHub Actions**.

If the build fails on Pages but passes locally, it's almost always a missing
`package-lock.json` (`npm ci` needs one) or a new variant without a
`package.json`.

## On her tablet

1. Open the URL in whatever browser the launcher gives you.
2. Open `.../bootstrap/#diag` and read it out loud into `doc/design.md`:
   viewport, display-mode, storage, touch points, fps. That's the real result of
   this variant.
3. Try "Fullscreen" and "Stay awake" buttons while you're there.
4. Try add-to-home-screen. If the launcher refuses, the layout is already
   designed to be playable with browser chrome — don't fight it.

## Code map

```
src/main.ts    loop, input, drawing, sidebar, save wiring   (~470 lines)
src/save.ts    the shared save schema + localStorage        (~80)
src/diag.ts    the environment report + save file buttons    (~130)
src/style.css  layout; canvas left, sidebar right, portrait fallback
test/          playwright smoke tests
```

World is 1600×1000 units, 40 units = 1 m, player moves 230 units/s. Egg
positions are a literal table in `main.ts`.
