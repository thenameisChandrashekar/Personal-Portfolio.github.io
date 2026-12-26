// "Email me" opens a small window, because mailto links do nothing without an email app.
const mail = document.getElementById('mail');
const copied = document.getElementById('copied');

document.querySelectorAll('[data-mail]').forEach(a => a.addEventListener('click', e => {
  if (!mail.showModal) return;
  e.preventDefault();
  copied.textContent = '';
  mail.showModal();
}));
document.getElementById('shut').addEventListener('click', () => mail.close());
mail.addEventListener('click', e => { if (e.target === mail) mail.close(); });
document.getElementById('copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText('official.chandrashekar.v@gmail.com');
    copied.textContent = 'Address copied.';
  } catch {
    copied.textContent = 'Couldn\u2019t copy. Select the address and copy it.';
  }
});

// The statement game. Every balance should equal the one above it, plus or minus the amount.
const OPENING = 42180;
const pdf = document.querySelector('.pdf');
const rows = [...document.getElementById('rows').rows];
const verdict = document.getElementById('verdict');
const reveal = document.getElementById('reveal');
const again = document.getElementById('again');
const START = verdict.textContent;

const number = cell => parseFloat(cell.textContent.replace(/,/g, ''));
const money = n => n.toLocaleString('en-IN');
const lines = rows.map(r => ({
  what: r.querySelector('button').textContent,
  amount: number(r.cells[2]) * (r.cells[2].textContent.includes('Dr') ? -1 : 1),
  balance: number(r.cells[3]),
}));
const above = i => (i ? lines[i - 1].balance : OPENING);
const altered = lines.findIndex((l, i) => above(i) + l.amount !== l.balance);

function pick(i, given) {
  if (pdf.classList.contains('done')) return;
  const { what, amount, balance } = lines[i];
  const sum = `${money(above(i))} ${amount < 0 ? '\u2212' : '+'} ${money(Math.abs(amount))}`;
  if (i !== altered) {
    rows[i].classList.add('ok');
    rows[i].classList.remove('no');
    void rows[i].offsetWidth;
    rows[i].classList.add('no');
    verdict.textContent = `Not this one. ${what} adds up: ${sum} = ${money(balance)}. Try another line.`;
    return;
  }
  pdf.classList.add('done');
  if (!given) party(rows[i]);
  verdict.textContent = `${given ? 'It\u2019s the salary.' : 'You found it!'} ${sum} should be ${money(above(i) + amount)}, but the balance says ${money(balance)}. The real salary was ${money(balance - above(i))}. At Perfios, I built the feature that highlights altered lines like this for clients.`;
  reveal.hidden = true;
  again.hidden = false;
}

rows.forEach((r, i) => r.addEventListener('click', () => pick(i, false)));
reveal.addEventListener('click', () => { pick(altered, true); again.focus({ preventScroll: true }); });
again.addEventListener('click', () => {
  rows.forEach(r => r.classList.remove('ok'));
  pdf.classList.remove('done');
  verdict.textContent = START;
  again.hidden = true;
  reveal.hidden = false;
  reveal.focus({ preventScroll: true });
});

// A little confetti for finding the right line.
function party(row) {
  if (!document.documentElement.classList.contains('motion') || !row.animate) return;
  const box = pdf.getBoundingClientRect(), r = row.getBoundingClientRect();
  pdf.style.position = 'relative';
  for (let k = 0; k < 46; k++) {
    const b = document.createElement('i'), a = Math.random() * Math.PI * 2, d = 90 + Math.random() * 230;
    b.className = 'bit';
    b.style.cssText = `left:${r.left - box.left + r.width * 0.7}px;top:${r.top - box.top + r.height / 2}px;background:${['#ffe14d', '#ff8f66', '#262b7f', '#0b6b5c', '#cbb8ff'][k % 5]}`;
    pdf.append(b);
    const x = Math.cos(a) * d, y = Math.sin(a) * d * 0.7;
    b.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${x}px,${y - 60}px) rotate(${a * 200}deg)`, opacity: 1, offset: 0.4, easing: 'ease-in' }, { transform: `translate(${x * 1.25}px,${y + 260}px) rotate(${a * 500}deg)`, opacity: 0 }], { duration: 1500 + Math.random() * 600, easing: 'cubic-bezier(.1,.8,.3,1)' }).onfinish = () => b.remove();
  }
}

// Days left until the joining date.
{
  const left = Math.ceil((new Date(2027, 1, 16) - new Date()) / 864e5);
  const days = document.getElementById('days');
  if (left > 1) days.insertAdjacentHTML('beforeend', ` That’s ${left} days from now.`);
  else if (left <= 0) days.textContent = 'I can join now.';
}

// Motion: films and pictures play when they scroll into view, and again when pointed at.
if (document.documentElement.classList.contains('motion')) {
  const count = scene => {
    const el = scene.querySelector('[data-count]');
    if (!el) return;
    const end = +el.dataset.count, t0 = performance.now(), run = el.run = {};
    (function step(t) {
      if (el.run !== run) return;
      const p = Math.min(Math.max((t - t0) / 1800, 0), 1);
      el.textContent = Math.round(end * (1 - (1 - p) ** 3)) + '%';
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  };
  const film = scene => scene.querySelector('video');
  const play = scene => {
    scene.classList.add('play');
    count(scene);
    const v = film(scene);
    if (v) { v.currentTime = 0; v.play().catch(() => { v.poster = v.dataset.last; }); }
  };
  document.querySelectorAll('video.film').forEach(v => { v.dataset.last = v.poster; v.poster = v.dataset.first; });

  const near = new IntersectionObserver(list => list.forEach(e => {
    if (e.isIntersecting) { near.unobserve(e.target); e.target.preload = 'auto'; }
  }), { rootMargin: '900px 0px' });
  document.querySelectorAll('video.film').forEach(v => near.observe(v));

  const seen = new IntersectionObserver(list => list.forEach(e => {
    const scene = e.target, v = film(scene);
    if (e.isIntersecting && !scene.classList.contains('play')) play(scene);
    else if (v && v.loop) e.isIntersecting ? v.play().catch(() => {}) : v.pause();
  }), { threshold: 0.35 });
  document.querySelectorAll('.scene').forEach(scene => {
    seen.observe(scene);
    if (!scene.matches('.impact .scene, .pic, .uses li, .works li, footer')) return;
    let last = 0;
    const again = () => {
      const v = film(scene);
      if (!scene.classList.contains('play') || Date.now() - last < 4000 || (v && v.loop)) return;
      last = Date.now();
      scene.classList.remove('play');
      void scene.offsetWidth;
      play(scene);
    };
    scene.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') again(); });
    if (!scene.matches('.works li, footer')) scene.addEventListener('click', again);
  });

  // The phone changes screen as the page scrolls.
  const story = document.querySelector('.story'), stage = story.querySelector('.stage');
  const beats = [...story.querySelectorAll('.beat')], dots = [...story.querySelectorAll('.dots i')];
  let now = -1, waiting = false;
  const move = () => {
    waiting = false;
    const box = story.getBoundingClientRect(), run = box.height - innerHeight;
    if (box.bottom < -200 || box.top > innerHeight + 200) return;
    const at = Math.min(Math.max(-box.top / run, 0), 0.9999) * beats.length, i = Math.floor(at);
    beats[i].style.setProperty('--p', (at - i).toFixed(3));
    if (i === now) return;
    now = i;
    beats.forEach((b, k) => { b.classList.toggle('on', k === i); b.classList.toggle('past', k < i); });
    dots.forEach((d, k) => d.classList.toggle('on', k === i));
    stage.style.backgroundColor = beats[i].style.getPropertyValue('--bg');
    stage.style.color = beats[i].style.getPropertyValue('--fg');
  };
  addEventListener('scroll', () => { if (!waiting) { waiting = true; requestAnimationFrame(move); } }, { passive: true });
  addEventListener('resize', move);
  move();

  // Skills fall into a pile. They can be thrown around, or sorted by type.
  const yard = document.getElementById('yard'), sort = document.getElementById('sort');
  const chips = [...yard.querySelectorAll('.chip')];
  let world = null;
  yard.classList.add('loose', 'wait');

  const drop = () => {
    const M = window.Matter;
    if (!M) return tidy();
    stop();
    yard.classList.remove('wait', 'sorting');
    yard.classList.add('loose');
    chips.forEach(c => { c.style.transform = ''; });
    const box = yard.getBoundingClientRect(), W = box.width, H = box.height;
    const engine = M.Engine.create();
    const wall = (x, y, w, h) => M.Bodies.rectangle(x, y, w, h, { isStatic: true, friction: 0.6 });
    M.Composite.add(engine.world, [wall(W / 2, H + 300, W * 3, 600), wall(-50, H / 2 - 1500, 100, H + 5000), wall(W + 50, H / 2 - 1500, 100, H + 5000)]);
    const order = chips.map((_, i) => i).sort(() => Math.random() - 0.5);
    const list = chips.map((el, i) => {
      const r = el.getBoundingClientRect(), n = order.indexOf(i);
      const home = { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2 };
      const body = M.Bodies.rectangle(r.width / 2 + Math.random() * (W - r.width), -60 - n * 46, r.width, r.height, { chamfer: { radius: 7 }, restitution: 0.35, friction: 0.5, frictionAir: 0.012, density: 0.002, angle: (Math.random() - 0.5) * 0.7 });
      M.Body.setInertia(body, body.inertia * 5);
      M.Composite.add(engine.world, body);
      return { el, body, home };
    });
    const me = world = { engine, list, W, H, hold: null, on: true, raf: 0 };
    let before = performance.now(), quiet = 0;
    let age = 0;
    const tick = t => {
      if (world !== me) return;
      const dt = Math.min(Math.max(t - before, 4), 33);
      before = t;
      if ((age += dt) > 1500) engine.enableSleeping = true;
      M.Engine.update(engine, dt / 2);
      M.Engine.update(engine, dt / 2);
      list.forEach(({ el, body, home }) => {
        el.style.transform = `translate(${(body.position.x - home.x).toFixed(1)}px,${(body.position.y - home.y).toFixed(1)}px) rotate(${body.angle.toFixed(3)}rad)`;
      });
      quiet = me.hold || list.some(b => !b.body.isSleeping || b.body.position.y < 0) ? 0 : quiet + 1;
      if (quiet < 20) me.raf = requestAnimationFrame(tick); else me.raf = 0;
    };
    me.wake = () => { quiet = 0; if (!me.raf) { before = performance.now(); me.raf = requestAnimationFrame(tick); } };
    me.raf = requestAnimationFrame(tick);
    sort.textContent = 'Sort by type';
    sort.hidden = false;
  };
  const stop = () => { if (world) { cancelAnimationFrame(world.raf); world = null; } };
  function tidy() {
    stop();
    yard.classList.add('sorting');
    yard.classList.remove('loose', 'wait');
    chips.forEach(c => { c.style.transform = ''; });
    sort.textContent = 'Drop them again';
    sort.hidden = !window.Matter;
  }
  sort.addEventListener('click', () => (yard.classList.contains('loose') ? tidy() : drop()));

  const spot = e => { const b = yard.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
  chips.forEach((el, i) => el.addEventListener('pointerdown', e => {
    if (!world || !yard.classList.contains('loose')) return;
    const M = window.Matter, w = world, { body } = w.list[i], p = spot(e);
    w.list.forEach(b => M.Sleeping.set(b.body, false));
    w.wake();
    if (e.pointerType === 'touch') { // a tap tosses it, so the page can still scroll
      M.Body.setVelocity(body, { x: (Math.random() - 0.5) * 12, y: -15 });
      M.Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.25);
      return;
    }
    e.preventDefault();
    const pin = w.hold = M.Constraint.create({ pointA: p, bodyB: body, pointB: { x: p.x - body.position.x, y: p.y - body.position.y }, stiffness: 0.18, damping: 0.1, length: 0 });
    M.Composite.add(w.engine.world, pin);
    const drag = m => { const q = spot(m); pin.pointA = { x: Math.min(Math.max(q.x, 0), w.W), y: Math.min(q.y, w.H - 8) }; };
    const drop1 = () => { M.Composite.remove(w.engine.world, pin); w.hold = null; removeEventListener('pointermove', drag); removeEventListener('pointerup', drop1); removeEventListener('pointercancel', drop1); };
    addEventListener('pointermove', drag);
    addEventListener('pointerup', drop1);
    addEventListener('pointercancel', drop1);
  }));

  const loaded = new Promise(ok => {
    new IntersectionObserver((l, o) => {
      if (!l[0].isIntersecting) return;
      o.disconnect();
      const s = document.createElement('script');
      s.src = 'assets/matter.min.js';
      s.onload = s.onerror = ok;
      document.head.append(s);
    }, { rootMargin: '1200px 0px' }).observe(yard);
  });
  new IntersectionObserver((l, o) => {
    if (!l[0].isIntersecting) return;
    o.disconnect();
    loaded.then(() => document.fonts.ready).then(drop);
  }, { threshold: 0.25 }).observe(yard);
  let wide = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== wide) { wide = innerWidth; if (world) drop(); } });
}
