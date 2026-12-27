const tg = window.Telegram?.WebApp;
if (tg) {
  try {
    tg.ready();
    tg.expand();
    tg.setHeaderColor('#0d0612');
    tg.setBackgroundColor('#0d0612');
  } catch (e) {}
  document.getElementById('closeBtn').onclick = () => tg.close();
} else {
  document.getElementById('closeBtn').onclick = () => window.close();
}

const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
let W = 0, H = 0, dpr = 1;

function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = canvas.width  = Math.floor(window.innerWidth  * dpr);
  H = canvas.height = Math.floor(window.innerHeight * dpr);
  canvas.style.width  = window.innerWidth  + 'px';
  canvas.style.height = window.innerHeight + 'px';
}
window.addEventListener('resize', resize);
resize();

// only simple symbols that work everywhere
const SYMBOLS = ['♡', '♥', '✦', '✧', '·', '∗', '❄', '+', '˚'];
const particles = [];

function spawn(px, py, burst) {
  const count = burst ? (8 + Math.floor(Math.random() * 6)) : 1;
  for (let i = 0; i < count; i++) {
    const isHeart = Math.random() < 0.55;
    const size = isHeart ? (14 + Math.random() * 18) : (8 + Math.random() * 10);
    const symbol = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];

    particles.push({
      x: typeof px === 'number' ? px : Math.random() * W,
      y: typeof py === 'number' ? py : H + 40,
      vx: burst ? (Math.random() - 0.5) * 4 : (Math.random() - 0.5) * 0.6,
      vy: burst ? -(1.5 + Math.random() * 2.8) : -(0.5 + Math.random() * 1.1),
      size: size,
      char: symbol || '♡',
      alpha: 0.35 + Math.random() * 0.55,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.03,
      life: 1,
      decay: burst ? (0.008 + Math.random() * 0.01) : (0.001 + Math.random() * 0.002),
      gravity: burst ? 0.035 : 0.0015
    });
  }
}

// start with floating particles
for (let i = 0; i < 35; i++) {
  spawn();
  if (particles[i]) {
    particles[i].y = Math.random() * H;
    particles[i].life = 0.5 + Math.random() * 0.5;
  }
}

function onPointer(e) {
  e.preventDefault();
  const t = e.touches ? e.touches[0] : e;
  if (!t) return;
  const x = t.clientX * dpr;
  const y = t.clientY * dpr;
  spawn(x, y, true);
}

canvas.addEventListener('click', onPointer);
canvas.addEventListener('touchstart', onPointer, { passive: false });

let last = performance.now();

function frame(now) {
  const dt = Math.min(32, now - last || 16);
  last = now;

  ctx.fillStyle = '#0d0612';
  ctx.fillRect(0, 0, W, H);

  // soft glow
  const g = ctx.createRadialGradient(W / 2, H * 0.45, 0, W / 2, H * 0.45, Math.min(W, H) * 0.5);
  g.addColorStop(0, 'rgba(255, 70, 130, 0.09)');
  g.addColorStop(0.6, 'rgba(180, 30, 90, 0.03)');
  g.addColorStop(1, 'transparent');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  if (Math.random() < 0.09) spawn();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    if (!p || !p.char) {
      particles.splice(i, 1);
      continue;
    }

    p.vy += p.gravity * (dt * 0.06);
    p.x  += p.vx * (dt * 0.06);
    p.y  += p.vy * (dt * 0.06);
    p.rot += p.vr;
    p.life -= p.decay * (dt * 0.06);

    if (p.life <= 0 || p.y < -60 || p.y > H + 60) {
      particles.splice(i, 1);
      continue;
    }

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = Math.max(0, p.alpha * p.life);
    ctx.fillStyle = '#ff8fb8';
    ctx.font = p.size + 'px "Segoe UI Symbol", "Apple Color Emoji", "Noto Sans Symbols", serif';
    ctx.fillText(p.char, 0, 0);
    ctx.restore();
  }

  if (particles.length > 110) {
    particles.splice(0, particles.length - 110);
  }

  ctx.globalAlpha = 1;
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
