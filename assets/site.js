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
