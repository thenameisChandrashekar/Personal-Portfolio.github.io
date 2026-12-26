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

// Motion: each picture plays when it scrolls into view, and again when hovered.
if (document.documentElement.classList.contains('motion')) {
  const count = scene => {
    const el = scene.querySelector('[data-count]');
    if (!el) return;
    const end = +el.dataset.count, t0 = performance.now(), run = el.run = {};
    (function step(t) {
      if (el.run !== run) return;
      const p = Math.min(Math.max((t - t0) / 1600, 0), 1);
      el.textContent = Math.round(end * (1 - (1 - p) ** 3)) + '%';
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  };
  const play = scene => { scene.classList.add('play'); count(scene); };
  const seen = new IntersectionObserver(list => list.forEach(e => {
    if (e.isIntersecting) { seen.unobserve(e.target); play(e.target); }
  }), { threshold: 0.35 });
  document.querySelectorAll('.scene').forEach(scene => {
    seen.observe(scene);
    if (!scene.matches('.impact .scene, .pic')) return;
    let busy = 0;
    scene.addEventListener('pointerenter', e => {
      if (e.pointerType !== 'mouse' || !scene.classList.contains('play') || Date.now() - busy < 4000) return;
      busy = Date.now();
      scene.classList.remove('play');
      void scene.getBoundingClientRect();
      play(scene);
    });
  });
}
