import './style.css';
import { type EggType, type State, blank, clear, load, store } from './save';
import { openDiag } from './diag';

// ---- world constants -------------------------------------------------------
const W = 1600;
const H = 1000;
const PX_PER_M = 40;
const SPEED = 230; // world units per second
const PICK_R = 34;
const TYPES: EggType[] = ['wood', 'fire', 'water'];
const TOTAL = 12;
const COLOUR: Record<EggType, string> = {
  wood: '#c08a4a',
  fire: '#e8673f',
  water: '#4aa3d8',
};

interface Egg {
  id: string;
  t: EggType;
  x: number;
  y: number;
}

const EGGS: Egg[] = [
  { id: 'wood1', t: 'wood', x: 200, y: 220 },
  { id: 'wood2', t: 'wood', x: 430, y: 760 },
  { id: 'wood3', t: 'wood', x: 1180, y: 180 },
  { id: 'wood4', t: 'wood', x: 1400, y: 880 },
  { id: 'fire1', t: 'fire', x: 520, y: 160 },
  { id: 'fire2', t: 'fire', x: 760, y: 520 },
  { id: 'fire3', t: 'fire', x: 1250, y: 640 },
  { id: 'fire4', t: 'fire', x: 300, y: 880 },
  { id: 'water1', t: 'water', x: 900, y: 260 },
  { id: 'water2', t: 'water', x: 1080, y: 860 },
  { id: 'water3', t: 'water', x: 620, y: 900 },
  { id: 'water4', t: 'water', x: 1500, y: 420 },
];

// ---- state -----------------------------------------------------------------
const loaded = load();
let state: State = loaded.state;
let restored = loaded.restored;
let target: { x: number; y: number } | null = null;
let banner = false;
let fps = 0;
let saveFailed = false;

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  c: string;
}
const particles: Particle[] = [];

// ---- elements --------------------------------------------------------------
const $ = <T extends HTMLElement>(sel: string): T => document.querySelector(sel) as T;

const canvas = $<HTMLCanvasElement>('#field');
const ctx = canvas.getContext('2d')!;
const spark = $<HTMLCanvasElement>('#spark');
const sctx = spark.getContext('2d')!;

const rowsEl = $('#rows');
const stackEl = $('#stack');
const fracEl = $('#fracText');
const parityEl = $('#parity');
const distEl = $('#dist');
const pxEl = $('#px');
const pyEl = $('#py');
const savedEl = $('#saved');

const rows: {
  num: HTMLElement;
  tallies: HTMLElement;
  seg: HTMLElement;
}[] = [];

for (const t of TYPES) {
  const row = document.createElement('div');
  row.className = 'row';
  row.innerHTML = `<span class="chip" style="background:${COLOUR[t]}"></span><span class="name">${t}</span><span class="num">0</span>`;
  const tallies = document.createElement('div');
  tallies.className = 'tallies';
  tallies.innerHTML = tallyHTML(0);
  rowsEl.append(row, tallies);
  const seg = document.createElement('div');
  seg.className = 'seg';
  seg.style.background = COLOUR[t];
  stackEl.appendChild(seg);
  rows.push({
    num: row.querySelector('.num') as HTMLElement,
    tallies,
    seg,
  });
}

function tallyHTML(n: number): string {
  if (n <= 0) return '';
  let html = '';
  for (let left = n; left > 0; left -= 5) {
    const g = Math.min(5, left);
    html +=
      g === 5
        ? '<span class="tally five"><i></i><i></i><i></i><i></i><i class="s"></i></span>'
        : `<span class="tally">${'<i></i>'.repeat(g)}</span>`;
  }
  return html;
}

// ---- sizing ----------------------------------------------------------------
let vw = 0;
let vh = 0;
let sw = 0;
let sh = 0;

function fit(): void {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const r = canvas.getBoundingClientRect();
  vw = Math.max(1, r.width);
  vh = Math.max(1, r.height);
  canvas.width = Math.round(vw * dpr);
  canvas.height = Math.round(vh * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const sr = spark.getBoundingClientRect();
  sw = Math.max(1, sr.width);
  sh = Math.max(1, sr.height);
  spark.width = Math.round(sw * dpr);
  spark.height = Math.round(sh * dpr);
  sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

// ---- camera ----------------------------------------------------------------
const clamp = (v: number, lo: number, hi: number): number => (lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, v)));

function camera(): { x: number; y: number } {
  return {
    x: clamp(state.player.x - vw / 2, 0, W - vw),
    y: clamp(state.player.y - vh / 2, 0, H - vh),
  };
}

function toWorld(ev: PointerEvent): { x: number; y: number } {
  const r = canvas.getBoundingClientRect();
  const cam = camera();
  return {
    x: clamp(ev.clientX - r.left + cam.x, 20, W - 20),
    y: clamp(ev.clientY - r.top + cam.y, 20, H - 20),
  };
}

// ---- saving ----------------------------------------------------------------
let saveTimer = 0;

function saveNow(): void {
  window.clearTimeout(saveTimer);
  saveFailed = !store(state);
  savedEl.textContent = saveFailed ? 'not saved' : 'saved';
  savedEl.className = 'saved ' + (saveFailed ? 'bad' : 'ok');
  window.setTimeout(() => {
    if (!saveFailed) savedEl.className = 'saved';
  }, 1200);
}

function saveSoon(): void {
  window.clearTimeout(saveTimer);
  saveTimer = window.setTimeout(saveNow, 500);
}

function newRound(): void {
  state.collected = [];
  state.counts = { wood: 0, fire: 0, water: 0 };
  banner = false;
  refresh();
  saveNow();
}

function applyImported(s: State): void {
  state = s;
  restored = true;
  banner = false;
  refresh();
  saveNow();
}

// ---- update ----------------------------------------------------------------
let sparkAcc = 0;
let sparkBuf: number[] = [];
let uiAcc = 0;
let saveAcc = 0;

function update(dt: number): void {
  if (!banner) {
    state.seconds += dt;
    if (target) {
      const dx = target.x - state.player.x;
      const dy = target.y - state.player.y;
      const d = Math.hypot(dx, dy);
      if (d > 2) {
        const step = Math.min(d, SPEED * dt);
        state.player.x += (dx / d) * step;
        state.player.y += (dy / d) * step;
        state.metres += step / PX_PER_M;
        saveSoon();
      } else {
        target = null;
      }
    }

    for (const e of EGGS) {
      if (state.collected.includes(e.id)) continue;
      if (Math.hypot(e.x - state.player.x, e.y - state.player.y) < PICK_R) {
        state.collected.push(e.id);
        state.counts[e.t] += 1;
        for (let i = 0; i < 10; i++) {
          const a = Math.random() * Math.PI * 2;
          const s = 60 + Math.random() * 140;
          particles.push({
            x: e.x,
            y: e.y,
            vx: Math.cos(a) * s,
            vy: Math.sin(a) * s,
            life: 0.6,
            c: COLOUR[e.t],
          });
        }
        if (state.collected.length >= TOTAL) banner = true;
        refresh();
        saveNow();
        break;
      }
    }

    sparkAcc += dt;
    if (sparkAcc >= 0.25) {
      sparkAcc = 0;
      sparkBuf.push(state.player.x);
      if (sparkBuf.length > 80) sparkBuf.shift();
    }
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.94;
    p.vy *= 0.94;
    p.life -= dt;
    if (p.life <= 0) particles.splice(i, 1);
  }

  uiAcc += dt;
  if (uiAcc >= 0.2) {
    uiAcc = 0;
    refresh();
  }

  saveAcc += dt;
  if (saveAcc >= 10) {
    saveAcc = 0;
    saveNow();
  }
}

// ---- sidebar ---------------------------------------------------------------
function refresh(): void {
  let total = 0;
  TYPES.forEach((t, i) => {
    const n = state.counts[t] ?? 0;
    total += n;
    const r = rows[i];
    if (r.num.textContent !== String(n)) {
      r.num.textContent = String(n);
      r.tallies.innerHTML = tallyHTML(n);
      r.seg.style.flex = String(Math.max(n, 0));
      r.seg.classList.toggle('zero', n === 0);
    }
  });
  fracEl.textContent = `${total} of ${TOTAL}`;
  parityEl.textContent = total === 0 ? '' : total % 2 ? 'odd' : 'even';
  distEl.textContent = `${state.metres.toFixed(1)} m`;
  pxEl.textContent = String(Math.round(state.player.x));
  pyEl.textContent = String(Math.round(state.player.y));
  drawSpark();
}

function drawSpark(): void {
  sctx.clearRect(0, 0, sw, sh);
  sctx.strokeStyle = '#1c2a33';
  sctx.lineWidth = 1;
  sctx.strokeRect(0.5, 0.5, sw - 1, sh - 1);
  sctx.beginPath();
  sctx.moveTo(0.5, sh / 2);
  sctx.lineTo(sw - 0.5, sh / 2);
  sctx.stroke();
  if (sparkBuf.length < 2) return;

  // x axis = the last 20 s (oldest on the left, newest at the right edge),
  // y axis = position in the world.
  const n = sparkBuf.length;
  const pts = sparkBuf.map((v, i) => ({
    x: 3 + ((i + 80 - n) / 79) * (sw - 6),
    y: sh - 4 - (v / W) * (sh - 8),
  }));

  sctx.beginPath();
  sctx.moveTo(pts[0].x, sh - 2);
  for (const p of pts) sctx.lineTo(p.x, p.y);
  sctx.lineTo(pts[pts.length - 1].x, sh - 2);
  sctx.closePath();
  sctx.fillStyle = 'rgba(142,203,255,.14)';
  sctx.fill();

  sctx.beginPath();
  pts.forEach((p, i) => (i ? sctx.lineTo(p.x, p.y) : sctx.moveTo(p.x, p.y)));
  sctx.strokeStyle = '#8ecbff';
  sctx.lineWidth = 2;
  sctx.stroke();

  const last = pts[pts.length - 1];
  sctx.fillStyle = '#8ecbff';
  sctx.beginPath();
  sctx.arc(last.x, last.y, 2.6, 0, Math.PI * 2);
  sctx.fill();
}

// ---- draw ------------------------------------------------------------------
function draw(): void {
  const cam = camera();
  ctx.clearRect(0, 0, vw, vh);
  ctx.fillStyle = '#14211a';
  ctx.fillRect(0, 0, vw, vh);

  // grid + numbers
  ctx.strokeStyle = '#203829';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = Math.floor(cam.x / 100) * 100; x <= cam.x + vw; x += 100) {
    const sx = Math.round(x - cam.x) + 0.5;
    ctx.moveTo(sx, 0);
    ctx.lineTo(sx, vh);
  }
  for (let y = Math.floor(cam.y / 100) * 100; y <= cam.y + vh; y += 100) {
    const sy = Math.round(y - cam.y) + 0.5;
    ctx.moveTo(0, sy);
    ctx.lineTo(vw, sy);
  }
  ctx.stroke();

  ctx.fillStyle = '#4d7459';
  ctx.font = '11px system-ui, sans-serif';
  for (let x = Math.ceil(cam.x / 200) * 200; x <= cam.x + vw; x += 200) {
    ctx.fillText(String(x), x - cam.x + 3, 13);
  }
  for (let y = Math.ceil(cam.y / 200) * 200; y <= cam.y + vh; y += 200) {
    if (y > 0) ctx.fillText(String(y), 3, y - cam.y - 4);
  }

  // eggs
  for (const e of EGGS) {
    if (state.collected.includes(e.id)) continue;
    const sx = e.x - cam.x;
    const sy = e.y - cam.y;
    if (sx < -30 || sy < -30 || sx > vw + 30 || sy > vh + 30) continue;
    ctx.fillStyle = 'rgba(0,0,0,.35)';
    ctx.beginPath();
    ctx.ellipse(sx, sy + 12, 9, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLOUR[e.t];
    ctx.beginPath();
    ctx.ellipse(sx, sy, 9, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.45)';
    ctx.beginPath();
    ctx.ellipse(sx - 3, sy - 4, 2.5, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // target marker
  if (target) {
    const sx = target.x - cam.x;
    const sy = target.y - cam.y;
    const t = (performance.now() % 800) / 800;
    ctx.strokeStyle = `rgba(240,232,200,${0.55 - t * 0.4})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(sx, sy, 6 + t * 14, 0, Math.PI * 2);
    ctx.stroke();
  }

  // particles
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / 0.6);
    ctx.fillStyle = p.c;
    ctx.beginPath();
    ctx.arc(p.x - cam.x, p.y - cam.y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // player
  const px = state.player.x - cam.x;
  const py = state.player.y - cam.y;
  ctx.fillStyle = 'rgba(0,0,0,.35)';
  ctx.beginPath();
  ctx.ellipse(px, py + 15, 12, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f3e3c0';
  ctx.beginPath();
  ctx.arc(px, py, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3b2a1e';
  const look = target ? Math.sign(target.x - state.player.x) : 1;
  ctx.beginPath();
  ctx.arc(px + look * 5, py - 4, 2.2, 0, Math.PI * 2);
  ctx.arc(px + look * 5, py + 5, 2.2, 0, Math.PI * 2);
  ctx.fill();

  if (banner) {
    ctx.fillStyle = 'rgba(10,16,20,.72)';
    ctx.fillRect(0, 0, vw, vh);
    ctx.fillStyle = '#f3e3c0';
    ctx.textAlign = 'center';
    ctx.font = '600 34px system-ui, sans-serif';
    ctx.fillText('You found them all!', vw / 2, vh / 2 - 10);
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText('tap to play again', vw / 2, vh / 2 + 34);
    ctx.textAlign = 'left';
  }
}

// ---- loop ------------------------------------------------------------------
let last = performance.now();

function frame(now: number): void {
  const dt = Math.min((now - last) / 1000, 0.05);
  if (dt > 0) fps = fps * 0.9 + (1 / dt) * 0.1;
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}

// ---- input -----------------------------------------------------------------
canvas.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  wake();
  if (banner) {
    newRound();
    return;
  }
  target = toWorld(e);
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', (e) => {
  if (e.pointerType === 'touch' && e.buttons === 0) return;
  if (!canvas.hasPointerCapture(e.pointerId)) return;
  if (banner) return;
  target = toWorld(e);
});
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

let lock: { release: () => Promise<void> } | null = null;

async function wake(): Promise<void> {
  const nav = navigator as Navigator & { wakeLock?: { request: (t: 'screen') => Promise<{ release: () => Promise<void> }> } };
  if (!nav.wakeLock || lock) return;
  try {
    lock = await nav.wakeLock.request('screen');
  } catch {
    /* best effort */
  }
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') {
    saveNow();
  } else {
    lock = null;
    void wake();
  }
});

window.addEventListener('resize', () => {
  fit();
  refresh();
});

// ---- diag ------------------------------------------------------------------
const diagOptions = {
  get: () => state,
  reset: () => {
    clear();
    state = blank();
    banner = false;
    refresh();
    saveNow();
  },
  apply: applyImported,
  wake: () => {
    lock = null;
    void wake();
  },
  fps: () => fps,
  restored: () => restored,
};

$('#diagBtn').addEventListener('click', () => openDiag(diagOptions));

// ---- boot ------------------------------------------------------------------
fit();
refresh();
requestAnimationFrame(frame);
void wake();

if (location.hash === '#diag' || location.search.includes('diag')) {
  openDiag(diagOptions);
}
