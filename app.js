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

/* ===== счётчик от 25 декабря 2026 ===== */
const START = new Date(2026, 11, 25); // месяц 11 = декабрь

function plural(n, one, few, many) {
  const abs = Math.abs(n) % 100;
  const n1 = abs % 10;
  if (abs > 10 && abs < 20) return many;
  if (n1 > 1 && n1 < 5) return few;
  if (n1 === 1) return one;
  return many;
}

function updateCounter() {
  const now = new Date();
  let years = now.getFullYear() - START.getFullYear();
  let months = now.getMonth() - START.getMonth();
  let days = now.getDate() - START.getDate();

  if (days < 0) {
    months -= 1;
    // дней в предыдущем месяце
    const prev = new Date(now.getFullYear(), now.getMonth(), 0);
    days += prev.getDate();
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  // если дата ещё не наступила
  if (now < START) {
    years = 0; months = 0; days = 0;
  }

  document.getElementById('years').textContent = years;
  document.getElementById('months').textContent = months;
  document.getElementById('days').textContent = days;

  document.getElementById('years-lbl').textContent = plural(years, 'год', 'года', 'лет');
  document.getElementById('months-lbl').textContent = plural(months, 'месяц', 'месяца', 'месяцев');
  document.getElementById('days-lbl').textContent = plural(days, 'день', 'дня', 'дней');
}

updateCounter();
setInterval(updateCounter, 60 * 1000); // обновлять раз в минуту

/* ===== canvas particles ===== */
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

const SYMBOLS = ['♡', '♥', '✦', '✧', '·', '∗', '❄', '+', '˚'];
const particles = [];

function spawn(px, py, burst) {
  const count = burst ? (8 + Math.floor(Math.random() * 6)) : 1;
  for (let i = 0; i < count; i++) {
    const isHeart = Math.random() < 0.55;
    particles.push({
      x: typeof px === 'number' ? px : Math.random() * W,
      y: typeof py === 'number' ? py : H + 40,
      vx: burst ? (Math.random() - 0.5) * 4 : (Math.random() - 0.5) * 0.6,
      vy: burst ? -(1.5 + Math.random() * 2.8) : -(0.5 + Math.random() * 1.1),
      size: isHeart ? (14 + Math.random() * 18) : (8 + Math.random() * 10),
      char: SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)] || '♡',
      alpha: 0.35 + Math.random() * 0.55,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.03,
      life: 1,
      decay: burst ? (0.008 + Math.random() * 0.01) : (0.001 + Math.random() * 0.002),
      gravity: burst ? 0.035 : 0.0015
    });
  }
}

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
  spawn(t.clientX * dpr, t.clientY * dpr, true);
}

canvas.addEventListener('click', onPointer);
canvas.addEventListener('touchstart', onPointer, { passive: false });

let last = performance.now();

function frame(now) {
  const dt = Math.min(32, now - last || 16);
  last = now;

  ctx.fillStyle = '#0d0612';
  ctx.fillRect(0, 0, W, H);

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
    if (!p || !p.char) { particles.splice(i, 1); continue; }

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
    ctx.font = p.size + 'px "Segoe UI Symbol", "Apple Color Emoji", serif';
    ctx.fillText(p.char, 0, 0);
    ctx.restore();
  }

  if (particles.length > 110) particles.splice(0, particles.length - 110);

  ctx.globalAlpha = 1;
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
