/*  Text-Rose  —  style close to the AniSmi / bloom.py demos  */
const tg = window.Telegram?.WebApp;
if (tg) {
  try { tg.ready(); tg.expand(); tg.setHeaderColor('#000'); tg.setBackgroundColor('#000'); } catch(e){}
  document.getElementById('closeBtn').onclick = () => tg.close();
} else {
  document.getElementById('closeBtn').onclick = () => window.close();
}

const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d', { alpha: false });
let W, H, CX, CY, SCALE;

function resize() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  W = canvas.width  = (innerWidth  * dpr) | 0;
  H = canvas.height = (innerHeight * dpr) | 0;
  canvas.style.width  = innerWidth  + 'px';
  canvas.style.height = innerHeight + 'px';
  CX = W * 0.5;
  CY = H * 0.52;
  SCALE = Math.min(W, H) * 0.37;
}
addEventListener('resize', resize);
resize();

/* ---------- text ---------- */
const WORD = 'я люблю тебя кися ';
const CH   = Array.from(WORD);
const ch   = i => CH[i % CH.length];

/* ---------- math helpers ---------- */
const clamp = (v,a,b) => v<a ? a : v>b ? b : v;
const ease  = t => { t=clamp(t,0,1); return t*t*(3-2*t); };
const mix   = (a,b,t) => a + (b-a)*t;
const rotY  = (x,z,a) => {
  const c=Math.cos(a), s=Math.sin(a);
  return [x*c - z*s, x*s + z*c];
};

/* ---------- petal surface (close to the video) ---------- */
/*
  LAYERS: [numPetals, length]
  Each petal is a surface parametrized by u ∈ [0,1] (base→tip)
  and v ∈ [-1,1] (left→right).
*/
const LAYERS = [
  [5, 1.00],
  [5, 0.82],
  [5, 0.64],
  [5, 0.46],
  [5, 0.30],
];

function petalPoint(layer, petalIdx, u, v, bloom) {
  const [k, len] = LAYERS[layer];
  const phi  = (Math.PI * 2 * petalIdx) / k + layer * 0.09;

  // bloom controls how open / uncurled the petal is
  const t    = ease(bloom);
  const tilt = mix(0.05, 0.28 + layer * 0.19, t);
  const curl = (1 - t) * 1.55 + t * 0.08;
  const a    = tilt + curl * u * u;          // vertical fold

  const width = len * Math.pow(Math.sin(Math.PI * u), 0.72) * 0.95;
  const r     = u * len;

  // local coordinates on the petal
  let x = r;
  let y = v * width;
  let z = -a * r;

  // slight natural arch
  z -= Math.sin(u * Math.PI) * 0.07 * t;

  // rotate around Z into world petal orientation
  const cp = Math.cos(phi), sp = Math.sin(phi);
  const xr = x * cp - y * sp;
  const yr = x * sp + y * cp;

  return { x: xr, y: yr, z };
}

/* ---------- generate all points for current bloom ---------- */
function generate(bloom, yaw) {
  const pts = [];
  let idx = 0;

  // density – higher = closer to the video look
  // (still kept reasonable for mobile)
  const DENSITY = [
    { u: 16, v: 7 },
    { u: 14, v: 6 },
    { u: 12, v: 5 },
    { u: 10, v: 5 },
    { u:  8, v: 4 },
  ];

  for (let layer = 0; layer < LAYERS.length; layer++) {
    const [k] = LAYERS[layer];
    const dens = DENSITY[layer];

    // staggered opening
    const layerBloom = ease(clamp((bloom - layer * 0.06) / 0.88, 0, 1));

    for (let i = 0; i < k; i++) {
      for (let ui = 0; ui < dens.u; ui++) {
        const u = (ui + 0.5) / dens.u;
        for (let vi = 0; vi < dens.v; vi++) {
          const v = dens.v === 1 ? 0 : (vi / (dens.v - 1) - 0.5) * 2.05;

          const p = petalPoint(layer, i, u, v, layerBloom);

          // yaw rotation
          const [xw, zw] = rotY(p.x, p.z, yaw);
          const yw = p.y;

          // perspective
          const fov = 2.55;
          const d   = fov / (fov + zw + 0.75);
          if (d < 0.08) continue;

          const sx = CX + xw * SCALE * d;
          const sy = CY + yw * SCALE * d * 0.93;

          // lighting (front-top)
          const nz = -Math.cos(u * 1.35) * 0.75 + Math.abs(v) * 0.15;
          const bright = clamp(0.22 + 0.78 * Math.max(0, -nz + 0.15), 0, 1);

          const R = (160 + bright * 95) | 0;
          const G = ( 30 + bright * 110) | 0;
          const B = ( 80 + bright * 100) | 0;

          pts.push({
            x: sx, y: sy, z: zw,
            ch: ch(idx++),
            s: Math.max(6.5, 10.8 * d * (0.88 + u * 0.28)),
            col: `rgb(${R},${G},${B})`,
            a: 0.42 + bright * 0.58
          });
        }
      }
    }
  }

  // dense glowing center
  for (let i = 0; i < 22; i++) {
    const a  = (i / 22) * Math.PI * 2 + yaw * 0.5;
    const rr = 0.025 + (i % 4) * 0.012;
    const [xw, zw] = rotY(Math.cos(a)*rr, 0.01, yaw);
    const yw = Math.sin(a)*rr*0.55;
    const d  = 2.55 / (2.55 + zw + 0.75);
    pts.push({
      x: CX + xw*SCALE*d, y: CY + yw*SCALE*d,
      z: zw, ch: ch(idx++), s: 8.5*d,
      col: 'rgb(255,215,235)', a: 0.95
    });
  }

  pts.sort((a,b) => b.z - a.z);
  return pts;
}

/* ---------- dissolve particles ---------- */
const parts = [];
function explode(pts) {
  parts.length = 0;
  const step = Math.max(1, (pts.length / 260) | 0);
  for (let i = 0; i < pts.length; i += step) {
    const p = pts[i];
    parts.push({
      x: p.x, y: p.y,
      vx: (Math.random()-0.5)*2.8,
      vy: (Math.random()-0.9)*2.1,
      life: 1.05,
      ch: p.ch, s: p.s, col: p.col
    });
  }
}

/* ---------- main loop ---------- */
const T1 = 9.2, T2 = 2.4, T3 = 3.4, TOTAL = T1+T2+T3;
let t0 = performance.now();

function frame(now) {
  const t   = (now - t0) / 1000;
  const cyc = t % TOTAL;

  let bloom, dissolving = false, dt = 0;
  if (cyc < T1) {
    bloom = ease(cyc / T1);
  } else if (cyc < T1 + T2) {
    bloom = 1;
  } else {
    bloom = 1;
    dissolving = true;
    dt = (cyc - T1 - T2) / T3;
  }

  // clear
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, H);

  // soft pink ambient
  const g = ctx.createRadialGradient(CX, CY, 0, CX, CY, SCALE*1.55);
  g.addColorStop(0, 'rgba(255,45,110,0.085)');
  g.addColorStop(0.55, 'rgba(160,20,70,0.025)');
  g.addColorStop(1, 'transparent');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  const yaw = Math.sin(t * 0.19) * 0.31 + t * 0.055;
  const pts = generate(bloom, yaw);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (!dissolving) {
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      ctx.globalAlpha = p.a;
      ctx.fillStyle = p.col;
      ctx.font = `bold ${p.s}px "Courier New", monospace`;
      ctx.fillText(p.ch, p.x, p.y);
    }
    // center spark
    if (bloom > 0.28) {
      const pulse = 0.65 + 0.35 * Math.sin(t * 3.1);
      ctx.globalAlpha = 0.75 * bloom;
      ctx.fillStyle = '#fff0f6';
      ctx.beginPath();
      ctx.arc(CX, CY, 3.4 * pulse, 0, 6.283);
      ctx.fill();
    }
  } else {
    if (!parts.length) explode(pts);

    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      p.x += p.vx; p.y += p.vy; p.vy += 0.032;
      p.life -= 0.0135;
      if (p.life <= 0) continue;
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.col;
      ctx.font = `bold ${p.s * (0.75 + p.life*0.25)}px monospace`;
      ctx.fillText(p.ch, p.x, p.y);
    }

    const rem = 1 - ease(dt);
    if (rem > 0.04) {
      ctx.globalAlpha = rem * 0.48;
      for (let i = 0; i < pts.length; i += 2) {
        const p = pts[i];
        ctx.fillStyle = p.col;
        ctx.font = `bold ${p.s}px monospace`;
        ctx.fillText(p.ch, p.x, p.y);
      }
    }
    if (dt > 0.97) parts.length = 0;
  }

  ctx.globalAlpha = 1;
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
