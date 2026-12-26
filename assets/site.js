// A made-up statement. Every balance should equal the one above it plus the amount.
const OPENING = 42180;
const LINES = [
  ['1 Nov', 'Groceries', -1240, 40940],
  ['3 Nov', 'Rent', -14500, 26440],
  ['5 Nov', 'Salary', 88000, 94440],
  ['7 Nov', 'Electricity', -1860, 92580],
  ['10 Nov', 'Card bill', -11320, 81260],
  ['12 Nov', 'Freelance work', 9500, 90760],
  ['15 Nov', 'Mutual fund', -5000, 85760],
];
const money = n => Math.abs(n).toLocaleString('en-IN');
const signed = n => (n < 0 ? '\u2212' : '+') + money(n);
const before = i => (i ? LINES[i - 1][3] : OPENING);
const altered = LINES.findIndex((l, i) => before(i) + l[2] !== l[3]);

const box = document.getElementById('stmt');
const body = document.getElementById('rows');
const verdict = document.getElementById('verdict');
const reveal = document.getElementById('reveal');
const again = document.getElementById('again');

LINES.forEach(([date, what, amount, balance]) => {
  const tr = body.insertRow();
  tr.insertCell().textContent = date;
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = what;
  tr.insertCell().append(b);
  [signed(amount), money(balance)].forEach(t => { const td = tr.insertCell(); td.className = 'n'; td.textContent = t; });
});

const sum = i => `${money(before(i))} ${LINES[i][2] < 0 ? '\u2212' : '+'} ${money(LINES[i][2])}`;

function show(i, given) {
  if (box.classList.contains('done')) return;
  const row = body.rows[i], [, what, amount, balance] = LINES[i];
  if (i !== altered) {
    row.classList.add('ok');
    verdict.textContent = `${what} adds up: ${sum(i)} = ${money(balance)}. Try another line.`;
    return;
  }
  const real = balance - before(i);
  row.classList.add('found');
  box.classList.add('done');
  verdict.textContent = `${given ? 'It’s the salary.' : 'You found it.'} ${sum(i)} should be ${money(before(i) + amount)}, but the balance says ${money(balance)}. The salary was really ${money(real)}. Someone changed it and forgot the balance. Highlighting the exact line is what I built for Perfios’s clients.`;
  reveal.hidden = true;
  again.hidden = false;
}

body.addEventListener('click', e => { const tr = e.target.closest('tr'); if (tr) show(tr.sectionRowIndex, false); });
reveal.addEventListener('click', () => { show(altered, true); again.focus({ preventScroll: true }); });
again.addEventListener('click', () => {
  [...body.rows].forEach(r => r.classList.remove('ok', 'found'));
  box.classList.remove('done');
  verdict.textContent = 'Select the line you suspect.';
  again.hidden = true;
  reveal.hidden = false;
  reveal.focus({ preventScroll: true });
});
