const tg = window.Telegram?.WebApp;
if (tg) {
  try {
    tg.ready();
    tg.expand();
    tg.setHeaderColor('#0d0612');
    tg.setBackgroundColor('#0d0612');
  } catch(e) {}
  document.getElementById('closeBtn').onclick = () => tg.close();
} else {
  document.getElementById('closeBtn').onclick = () => window.close();
}

const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
let W, H, dpr = 1;

function resize() {
  dpr = Math.min(devicePixelRatio || 1, 2);
  W = canvas.width  = (innerWidth  * dpr) | 0;
  H = canvas.height = (innerHeight * dpr) | 0;
  canvas.style.width  = innerWidth  + 'px';
  canvas.style.height = innerHeight + 'px';
}
addEventListener('resize', resize);
resize();

const SYMBOLS = ['♡', '♥', '💕', '✦', '✧', '❄', '·', '∗', '🌸'];
const particles = [];

function spawn(x, y, burst = false) {
  const count = burst ? 8 + (Math.random() * 6) | 0 : 1;
  for (let i = 0; i < count; i++) {
    const isHeart = Math.random() < 0.5;
    particles.push({
      x: x ?? Math.random() * W,
      y: y ?? (burst ? y : H + 30),
      vx: burst ? (Math.random() - 0.5) * 4 : (Math.random() - 0.5) * 0.7,
      vy: burst ? -(1.5 + Math.random() * 3) : -(0.5 + Math.random() * 1.2),
      size: isHeart ? (14 + Math.random() * 20) : (7 + Math.random() * 12),
      char: SYMBOLS[(Math.random() * SYMBOLS.length) | 0],
      alpha: 0.35 + Math.random() * 0.55,
      rot: Math.random() * 6.28,
      vr: (Math.random() - 0.5) * 0.04,
      life: 1,
      decay: burst ? 0.008 + Math.random() * 0.01 : 0.0012 + Math.random() * 0.002,
      gravity: burst ? 0.04 : 0.002
    });
  }
}

// initial floating particles
for (let i = 0; i < 40; i++) {
  spawn();
  particles[i].y = Math.random() * H;
  particles[i].life = 0.4 + Math.random() * 0.6;
}

// tap / click to add hearts
function pointer(e) {
  const t = e.touches ? e.touches[0] : e;
  const x = t.clientX * dpr;
  const y = t.clientY * dpr;
  spawn(x, y, true);
}
canvas.addEventListener('click', pointer);
canvas.addEventListener('touchstart', e => { e.preventDefault(); pointer(e); }, { passive: false });

let last = performance.now();
function frame(now) {
  const dt = Math.min(32, now - last);
  last = now;

  ctx.fillStyle = '#0d0612';
  ctx.fillRect(0, 0, W, H);

  // soft center glow
  const g = ctx.createRadialGradient(W/2, H*0.45, 0, W/2, H*0.45, Math.min(W,H)*0.5);
  g.addColorStop(0, 'rgba(255, 70, 130, 0.09)');
  g.addColorStop(0.6, 'rgba(180, 30, 90, 0.03)');
  g.addColorStop(1, 'transparent');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // occasional new floaters
  if (Math.random() < 0.1) spawn();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.vy += p.gravity * (dt * 0.06);
    p.x  += p.vx * (dt * 0.06);
    p.y  += p.vy * (dt * 0.06);
    p.rot += p.vr;
    p.life -= p.decay * (dt * 0.06);

    if (p.life <= 0 || p.y < -50 || p.y > H + 50) {
      particles.splice(i, 1);
      continue;
    }

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = Math.max(0, p.alpha * p.life);
    ctx.fillStyle = '#ff8fb8';
    ctx.font = `${p.size}px serif`;
    ctx.fillText(p.char, 0, 0);
    ctx.restore();
  }

  // keep particle count reasonable
  if (particles.length > 120) particles.splice(0, particles.length - 120);

  ctx.globalAlpha = 1;
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
