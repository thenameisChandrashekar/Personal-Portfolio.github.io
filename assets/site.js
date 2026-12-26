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

// Days left until the joining date.
{
  const left = Math.ceil((new Date(2027, 1, 16) - new Date()) / 864e5);
  const days = document.getElementById('days');
  if (left > 1) days.insertAdjacentHTML('beforeend', ` That’s ${left} days from now.`);
  else if (left <= 0) days.textContent = 'I can join now.';
}

// Motion: films and drawings play once when they scroll into view. Project films and the
// app's use cases play again when pointed at.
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
    if (!scene.matches('.uses li, .four .card')) return;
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
  });

  // The phone changes screen as the page scrolls.
  const story = document.querySelector('.story');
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
  };
  addEventListener('scroll', () => { if (!waiting) { waiting = true; requestAnimationFrame(move); } }, { passive: true });
  addEventListener('resize', move);
  move();
}
