/* Text Rose — clearer petal structure */
const tg = window.Telegram?.WebApp;
if (tg) {
  try { tg.ready(); tg.expand(); tg.setHeaderColor('#000'); tg.setBackgroundColor('#000'); } catch(e){}
  document.getElementById('closeBtn').onclick = () => tg.close();
} else {
  document.getElementById('closeBtn').onclick = () => window.close();
}

const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d', { alpha: false });
let W, H, CX, CY, S;

function resize() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  W = canvas.width  = (innerWidth  * dpr) | 0;
  H = canvas.height = (innerHeight * dpr) | 0;
  canvas.style.width  = innerWidth  + 'px';
  canvas.style.height = innerHeight + 'px';
  CX = W * 0.5;
  CY = H * 0.53;
  S  = Math.min(W, H) * 0.36;
}
addEventListener('resize', resize);
resize();

const CHARS = Array.from('я люблю тебя кися ');
const ch = i => CHARS[i % CHARS.length];
const clamp = (v,a,b) => Math.max(a, Math.min(b, v));
const ease  = t => { t = clamp(t,0,1); return t*t*(3-2*t); };
const mix   = (a,b,t) => a + (b-a)*t;

/* ---------- Better rose geometry ---------- */
function generate(bloom, yaw) {
  const pts = [];
  let id = 0;
  const cosY = Math.cos(yaw), sinY = Math.sin(yaw);

  // 5 main petals + inner layers
  const layers = [
    { petals: 5, len: 1.00, spread: 1.00, rows: 18, cols: 8, phase: 0.00 },
    { petals: 5, len: 0.78, spread: 0.88, rows: 15, cols: 7, phase: 0.10 },
    { petals: 5, len: 0.58, spread: 0.72, rows: 12, cols: 6, phase: 0.18 },
    { petals: 5, len: 0.40, spread: 0.55, rows: 9,  cols: 5, phase: 0.25 },
    { petals: 5, len: 0.24, spread: 0.38, rows: 6,  cols: 4, phase: 0.30 },
  ];

  for (let li = 0; li < layers.length; li++) {
    const L = layers[li];
    const petalAngle = (Math.PI * 2) / L.petals;

    // each layer opens slightly later
    const lb = ease(clamp((bloom - li * 0.07 - L.phase) / 0.85, 0, 1));

    for (let p = 0; p < L.petals; p++) {
      const base = p * petalAngle + li * 0.08;
      const ca = Math.cos(base), sa = Math.sin(base);

      for (let r = 0; r < L.rows; r++) {
        const u = (r + 0.5) / L.rows;               // 0 at center → 1 at tip

        // petal shape: wider in the middle, pointed tip
        const widthFactor = Math.sin(Math.PI * u) ** 0.55;
        // how much the petal is open (0 = closed upward, 1 = flat)
        const open = mix(0.12, L.spread, lb);
        const halfW = L.len * 0.48 * widthFactor * open;

        // radial distance grows with bloom
        const rad = u * L.len * mix(0.45, 1.0, lb);

        // curl: when closed, petal bends up strongly
        const curl = (1 - lb) * 1.7;
        const lift = mix(0.85, 0.08, lb);

        for (let c = 0; c < L.cols; c++) {
          const v = (c / (L.cols - 1) - 0.5) * 2;   // -1 … 1

          // local petal coordinates
          let x = rad;
          let y = v * halfW;
          let z = -curl * (u * u) * L.len * 0.95 - lift * rad * 0.4;

          // gentle arch of the petal surface
          z -= Math.sin(u * Math.PI) * 0.09 * lb;

          // rotate into world orientation for this petal
          const xr = x * ca - y * sa;
          const yr = x * sa + y * ca;

          // global yaw
          const xw = xr * cosY - z * sinY;
          const zw = xr * sinY + z * cosY;
          const yw = yr;

          // perspective projection
          const fov = 2.6;
          const d = fov / (fov + zw + 0.85);
          if (d < 0.07) continue;

          const sx = CX + xw * S * d;
          const sy = CY + yw * S * d * 0.94;

          // lighting
          const nz = -Math.cos(u * 1.4) * 0.7 + Math.abs(v) * 0.18;
          const bright = clamp(0.2 + 0.8 * Math.max(0, -nz + 0.12), 0, 1);

          const R = (155 + bright * 100) | 0;
          const G = ( 25 + bright * 115) | 0;
          const B = ( 75 + bright * 105) | 0;

          pts.push({
            x: sx, y: sy, z: zw,
            ch: ch(id++),
            s: Math.max(6, 10.5 * d * (0.9 + u * 0.3)),
            col: `rgb(${R},${G},${B})`,
            a: 0.4 + bright * 0.6
          });
        }
      }
    }
  }

  // bright center
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    const rr = 0.02 + (i % 3) * 0.012;
    const x = Math.cos(a) * rr, y = Math.sin(a) * rr * 0.55, z = 0.01;
    const xw = x * cosY - z * sinY;
    const zw = x * sinY + z * cosY;
    const d = 2.6 / (2.6 + zw + 0.85);
    pts.push({
      x: CX + xw * S * d, y: CY + y * S * d,
      z: zw, ch: ch(id++), s: 8 * d,
      col: 'rgb(255,220,235)', a: 0.95
    });
  }

  pts.sort((a, b) => b.z - a.z);
  return pts;
}

/* particles */
const parts = [];
function explode(pts) {
  parts.length = 0;
  const step = Math.max(1, (pts.length / 220) | 0);
  for (let i = 0; i < pts.length; i += step) {
    const p = pts[i];
    parts.push({
      x: p.x, y: p.y,
      vx: (Math.random() - 0.5) * 2.7,
      vy: (Math.random() - 0.9) * 2.0,
      life: 1.1,
      ch: p.ch, s: p.s, col: p.col
    });
  }
}

/* loop */
const T1 = 9.5, T2 = 2.5, T3 = 3.5, TOTAL = T1 + T2 + T3;
let t0 = performance.now();

function frame(now) {
  const t = (now - t0) / 1000;
  const cyc = t % TOTAL;

  let bloom, fading = false, ft = 0;
  if (cyc < T1) bloom = ease(cyc / T1);
  else if (cyc < T1 + T2) bloom = 1;
  else { bloom = 1; fading = true; ft = (cyc - T1 - T2) / T3; }

  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, H);

  const g = ctx.createRadialGradient(CX, CY, 0, CX, CY, S * 1.6);
  g.addColorStop(0, 'rgba(255,40,100,0.08)');
  g.addColorStop(0.6, 'rgba(150,15,60,0.02)');
  g.addColorStop(1, 'transparent');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  const yaw = Math.sin(t * 0.18) * 0.3 + t * 0.05;
  const pts = generate(bloom, yaw);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (!fading) {
    for (const p of pts) {
      ctx.globalAlpha = p.a;
      ctx.fillStyle = p.col;
      ctx.font = `bold ${p.s}px "Courier New", monospace`;
      ctx.fillText(p.ch, p.x, p.y);
    }
    if (bloom > 0.3) {
      const pulse = 0.7 + 0.3 * Math.sin(t * 3);
      ctx.globalAlpha = 0.8 * bloom;
      ctx.fillStyle = '#fff5f8';
      ctx.beginPath();
      ctx.arc(CX, CY, 3.5 * pulse, 0, 6.28);
      ctx.fill();
    }
  } else {
    if (!parts.length) explode(pts);
    for (const p of parts) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.03;
      p.life -= 0.013;
      if (p.life <= 0) continue;
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.col;
      ctx.font = `bold ${p.s * (0.7 + p.life * 0.3)}px monospace`;
      ctx.fillText(p.ch, p.x, p.y);
    }
    const rem = 1 - ease(ft);
    if (rem > 0.05) {
      ctx.globalAlpha = rem * 0.45;
      for (let i = 0; i < pts.length; i += 2) {
        const p = pts[i];
        ctx.fillStyle = p.col;
        ctx.font = `bold ${p.s}px monospace`;
        ctx.fillText(p.ch, p.x, p.y);
      }
    }
    if (ft > 0.97) parts.length = 0;
  }

  ctx.globalAlpha = 1;
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
