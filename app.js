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
let W, H;

function resize() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  W = canvas.width  = (innerWidth  * dpr) | 0;
  H = canvas.height = (innerHeight * dpr) | 0;
  canvas.style.width  = innerWidth  + 'px';
  canvas.style.height = innerHeight + 'px';
}
addEventListener('resize', resize);
resize();

// floating hearts & sparkles
const particles = [];
const HEARTS = ['♡', '♥', '💕', '✦', '✧', '·', '∗'];

function spawn() {
  const isHeart = Math.random() < 0.45;
  particles.push({
    x: Math.random() * W,
    y: H + 20,
    vy: -(0.4 + Math.random() * 1.1),
    vx: (Math.random() - 0.5) * 0.6,
    size: isHeart ? (12 + Math.random() * 18) : (6 + Math.random() * 10),
    char: HEARTS[(Math.random() * HEARTS.length) | 0],
    alpha: 0.3 + Math.random() * 0.6,
    rot: Math.random() * 6.28,
    vr: (Math.random() - 0.5) * 0.03,
    life: 1,
    decay: 0.0015 + Math.random() * 0.002
  });
}

// initial burst
for (let i = 0; i < 35; i++) {
  spawn();
  particles[i].y = Math.random() * H;
}

let last = 0;
function frame(now) {
  const dt = Math.min(32, now - last);
  last = now;

  ctx.fillStyle = '#0d0612';
  ctx.fillRect(0, 0, W, H);

  // soft glow in center
  const g = ctx.createRadialGradient(W/2, H/2, 0, W/2, H/2, Math.min(W,H)*0.55);
  g.addColorStop(0, 'rgba(255, 80, 140, 0.07)');
  g.addColorStop(1, 'transparent');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // spawn new ones
  if (Math.random() < 0.12) spawn();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * (dt * 0.06);
    p.y += p.vy * (dt * 0.06);
    p.rot += p.vr;
    p.life -= p.decay * (dt * 0.06);

    if (p.life <= 0 || p.y < -40) {
      particles.splice(i, 1);
      continue;
    }

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = p.alpha * p.life;
    ctx.fillStyle = '#ff8fb8';
    ctx.font = `${p.size}px serif`;
    ctx.fillText(p.char, 0, 0);
    ctx.restore();
  }

  ctx.globalAlpha = 1;
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
