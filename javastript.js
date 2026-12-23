(() => {
const modal = document.getElementById('fx-modal'), stage = modal.querySelector('.fx-stage'),
  h = modal.querySelector('h3'), p = modal.querySelector('.fx-info p');
let stop = () => {};
const mk = (t, c, html) => { const e = document.createElement(t); if (c) e.className = c; if (html) e.innerHTML = html; return e; };
const FX = {};

// AutoDC: particle scatter. Cursor blasts the cloud; click removes the red outliers.
FX.particles = s => {
  const c = mk('canvas'), x = c.getContext('2d'); s.append(c);
  const W = c.width = s.clientWidth, H = c.height = s.clientHeight, m = { x: -999, y: -999 };
  let clean = false, raf;
  const R = Math.min(W, H);
  const P = Array.from({ length: 2200 }, (_, i) => {
    const out = i < 220, a = Math.random() * 6.283,
      r = out ? R * (.3 + Math.random() * .2) : Math.pow(Math.random(), .6) * R * .22,
      hx = W / 2 + Math.cos(a) * r * (out ? 1.4 : 1), hy = H / 2 + Math.sin(a) * r;
    return { x: hx, y: hy, hx, hy, vx: 0, vy: 0, out, al: 1 };
  });
  c.addEventListener('pointermove', e => { const b = c.getBoundingClientRect(); m.x = e.clientX - b.left; m.y = e.clientY - b.top; });
  c.addEventListener('click', () => clean = !clean);
  const loop = () => {
    x.clearRect(0, 0, W, H);
    for (const q of P) {
      const dx = q.x - m.x, dy = q.y - m.y, d = Math.hypot(dx, dy) || 1;
      if (d < 90) { const f = (1 - d / 90) * 6; q.vx += dx / d * f; q.vy += dy / d * f; }
      q.vx += (q.hx - q.x) * .04; q.vy += (q.hy - q.y) * .04;
      q.vx *= .9; q.vy *= .9; q.x += q.vx; q.y += q.vy;
      if (q.out) q.al += ((clean ? 0 : 1) - q.al) * .08;
      x.globalAlpha = q.al; x.fillStyle = q.out ? '#ff5c5c' : '#6ea8ff'; x.fillRect(q.x, q.y, 2, 2);
    }
    raf = requestAnimationFrame(loop);
  };
  loop();
  return () => cancelAnimationFrame(raf);
};

// Rapid Dine: the page drops flat into a road; steer toward the kitchen.
FX.road = s => {
  s.innerHTML = '<div class="rd"><div class="sun"></div><div class="plane"></div><b class="car">🚗</b><span class="dest">🍽️ Kitchen ready · JIT dispatch</span></div>';
  const car = s.querySelector('.car');
  const mv = e => { const b = s.getBoundingClientRect(); car.style.left = Math.min(80, Math.max(20, (e.clientX - b.left) / b.width * 100)) + '%'; };
  s.addEventListener('pointermove', mv);
  return () => s.removeEventListener('pointermove', mv);
};

// Jarvis: voice-command chips fall with gravity; drag and throw them.
FX.gravity = s => {
  const W = s.clientWidth, H = s.clientHeight; let raf;
  const T = ['Open apps', 'What time is it?', 'Search the web', 'Speech → Text', 'NLP intent', 'Text → Speech'];
  const O = T.map((t, i) => {
    const e = mk('div', 'chip', t); s.append(e);
    const o = { e, x: 20 + Math.random() * (W - 180), y: -60 - i * 70, vx: 0, vy: 0, d: false, ox: 0, oy: 0 };
    e.onpointerdown = ev => { o.d = true; e.setPointerCapture(ev.pointerId); const b = s.getBoundingClientRect(); o.ox = ev.clientX - b.left - o.x; o.oy = ev.clientY - b.top - o.y; };
    e.onpointermove = ev => { if (!o.d) return; const b = s.getBoundingClientRect(), nx = ev.clientX - b.left - o.ox, ny = ev.clientY - b.top - o.oy; o.vx = nx - o.x; o.vy = ny - o.y; o.x = nx; o.y = ny; };
    e.onpointerup = () => o.d = false;
    return o;
  });
  const loop = () => {
    for (const o of O) {
      const w = o.e.offsetWidth, hh = o.e.offsetHeight;
      if (!o.d) {
        o.vy += .6; o.x += o.vx; o.y += o.vy;
        if (o.y > H - hh) { o.y = H - hh; o.vy *= -.5; o.vx *= .92; if (Math.abs(o.vy) < 1.5) o.vy = 0; }
        if (o.x < 0 || o.x > W - w) { o.x = Math.min(W - w, Math.max(0, o.x)); o.vx *= -.7; }
      }
      o.e.style.transform = `translate(${o.x}px,${o.y}px)`;
    }
    raf = requestAnimationFrame(loop);
  };
  loop();
  return () => cancelAnimationFrame(raf);
};

// Job Search Copilot: exploded view of the pipeline. Scroll or drag to pull it apart.
FX.explode = s => {
  const L = ['6 job sources', 'Fresher + India/Remote filters', 'YAML skill scoring', '≥ 60% match alert', 'Telegram group'];
  s.innerHTML = '<div class="ex">' + L.map((t, i) => `<div class="slab" style="--i:${i}"><span>${t}</span></div>`).join('') + '</div><em class="hint">scroll or drag ↕ to explode / snap back</em>';
  const ex = s.querySelector('.ex'); let t = 0, y = null;
  const set = v => { t = Math.min(1, Math.max(0, v)); ex.style.setProperty('--t', t); };
  const w = e => { e.preventDefault(); set(t + e.deltaY * .002); };
  const pd = e => y = e.clientY, pm = e => { if (y != null) { set(t + (e.clientY - y) * .004); y = e.clientY; } }, pu = () => y = null;
  set(0); setTimeout(() => set(.6), 300);
  s.addEventListener('wheel', w, { passive: false }); s.addEventListener('pointerdown', pd); s.addEventListener('pointermove', pm); addEventListener('pointerup', pu);
  return () => removeEventListener('pointerup', pu);
};

// AntiBoard: blueprint wiped away by the cursor to reveal the finished UI.
FX.blueprint = s => {
  const ui = '<div class="bpui"><h4>Today\'s Picks</h4>' + ['Backend Intern · Seed startup', 'ML Engineer · Series A', 'Full-stack · Remote'].map(r => `<div class="row"><span>${r}</span><b>Send</b></div>`).join('') + '</div>';
  s.innerHTML = `<div class="bp"><div class="done">${ui}</div><div class="bpl">${ui}</div></div>`;
  const bl = s.querySelector('.bpl');
  const mv = e => { const b = bl.getBoundingClientRect(); bl.style.setProperty('--x', e.clientX - b.left + 'px'); bl.style.setProperty('--y', e.clientY - b.top + 'px'); };
  s.addEventListener('pointermove', mv);
  return () => s.removeEventListener('pointermove', mv);
};

const open = card => {
  h.textContent = card.querySelector('h3').textContent; p.textContent = card.dataset.hint;
  stage.innerHTML = ''; modal.hidden = false; document.body.style.overflow = 'hidden';
  stop = FX[card.dataset.fx](stage) || (() => {});
};
const close = () => { stop(); stop = () => {}; stage.innerHTML = ''; modal.hidden = true; document.body.style.overflow = ''; };
document.querySelectorAll('[data-fx]').forEach(c => { c.tabIndex = 0; c.onclick = () => open(c); c.onkeydown = e => { if (e.key === 'Enter') open(c); }; });
modal.querySelector('.fx-close').onclick = close;
modal.onclick = e => { if (e.target === modal) close(); };
addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) close(); });
})();