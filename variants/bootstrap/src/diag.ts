import type { State } from './save';

export interface DiagOptions {
  get: () => State;
  apply: (s: State) => void;
  reset: () => void;
  wake: () => void;
  fps: () => number;
  restored: () => boolean;
}

/**
 * The one screen dad needs on the tablet: what the browser thinks it is.
 * Reachable at #diag, or by the gear button.
 */
export function openDiag(o: DiagOptions): void {
  if (document.getElementById('diag')) return;

  const el = document.createElement('div');
  el.id = 'diag';
  el.innerHTML = `
    <h2>Details</h2>
    <div class="grid" id="diagGrid"></div>
    <div class="row2">
      <button id="diagFull">Fullscreen</button>
      <button id="diagWake">Stay awake</button>
      <button id="diagExport">Save file</button>
      <button id="diagImport">Load file</button>
      <button id="diagReset" class="warn">Start over</button>
      <button id="diagClose">Close</button>
    </div>
    <input id="diagFile" type="file" accept="application/json" hidden />
  `;
  document.body.appendChild(el);

  const grid = el.querySelector('#diagGrid') as HTMLElement;
  const fpsCell = document.createElement('span');

  const mode = ['fullscreen', 'standalone', 'minimal-ui', 'browser']
    .find((m) => matchMedia(`(display-mode: ${m})`).matches) ?? 'unknown';

  let storeOk = true;
  try {
    localStorage.setItem('__probe', '1');
    localStorage.removeItem('__probe');
  } catch {
    storeOk = false;
  }

  const s = o.get();
  const rows: [string, string | Node][] = [
    ['url', location.href],
    ['screen', `${screen.width}×${screen.height} @${window.devicePixelRatio}`],
    ['viewport', `${innerWidth}×${innerHeight} (visual ${visualViewport?.width ?? '?'}×${visualViewport?.height ?? '?'})`],
    ['display-mode', mode],
    ['colour depth', `${screen.colorDepth}-bit`],
    ['touch', `${navigator.maxTouchPoints} points, coarse ${matchMedia('(pointer: coarse)').matches}`],
    ['storage', storeOk ? 'localStorage works' : 'localStorage BLOCKED'],
    ['restored', o.restored() ? `yes, ${s.updated || 'unknown time'}` : 'no previous save'],
    ['saved', `${s.collected.length}/12 eggs, ${s.metres.toFixed(1)} m`],
    ['fps', fpsCell],
    ['ua', navigator.userAgent],
  ];

  for (const [k, v] of rows) {
    const key = document.createElement('b');
    key.textContent = k;
    const val = document.createElement('span');
    if (typeof v === 'string') val.textContent = v;
    else val.append(v);
    grid.append(key, val);
  }

  const tick = window.setInterval(() => {
    fpsCell.textContent = String(Math.round(o.fps()));
  }, 500);
  fpsCell.textContent = String(Math.round(o.fps()));

  const close = (): void => {
    window.clearInterval(tick);
    el.remove();
  };
  (el.querySelector('#diagClose') as HTMLElement).onclick = close;

  (el.querySelector('#diagFull') as HTMLElement).onclick = () => {
    void document.documentElement.requestFullscreen?.().catch(() => {});
  };
  (el.querySelector('#diagWake') as HTMLElement).onclick = () => o.wake();

  (el.querySelector('#diagExport') as HTMLElement).onclick = () => {
    const data = JSON.stringify(o.get(), null, 2);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
    a.download = `dragons-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const file = el.querySelector('#diagFile') as HTMLInputElement;
  (el.querySelector('#diagImport') as HTMLElement).onclick = () => file.click();
  file.onchange = async () => {
    const f = file.files?.[0];
    if (!f) return;
    try {
      const parsed = JSON.parse(await f.text()) as State;
      if (parsed?.v !== 1) throw new Error('not a version 1 save');
      o.apply(parsed);
      close();
    } catch (err) {
      alert(`Could not load that file: ${(err as Error).message}`);
    }
  };

  (el.querySelector('#diagReset') as HTMLElement).onclick = () => {
    if (confirm('Start over and forget the saved game?')) {
      o.reset();
      close();
    }
  };
}
