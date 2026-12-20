'use strict';
document.getElementById('year').textContent = new Date().getFullYear();

// Mobile nav
const toggle = document.querySelector('.nav-toggle');
const nav = document.getElementById('nav');
toggle.addEventListener('click', () => toggle.setAttribute('aria-expanded', String(nav.classList.toggle('open'))));
nav.addEventListener('click', (e) => {
  if (e.target.tagName === 'A') { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); }
});

// Flavors: edit here (cat: creamy | fruity | dairyfree; a flavor can have several in cats)
const flavors = [
  { name: 'Salted Caramel', desc: 'Burnt sugar and sea salt.', cats: ['creamy'], color: '#c98a3b' },
  { name: 'Vanilla Bean', desc: 'Real vanilla seeds, nothing else.', cats: ['creamy'], color: '#f3e3b3' },
  { name: 'Dark Chocolate', desc: '70% cocoa, deep and rich.', cats: ['creamy'], color: '#5a3426' },
  { name: 'Pistachio', desc: 'Roasted Sicilian pistachios.', cats: ['creamy'], color: '#9fd17a', nuts: true },
  { name: 'Strawberry Basil', desc: 'Ripe strawberries, fresh basil.', cats: ['fruity'], color: '#f0708f' },
  { name: 'Mango Sorbet', desc: 'Alphonso mango, lime.', cats: ['fruity', 'dairyfree'], color: '#f6a623' },
  { name: 'Lemon Sorbet', desc: 'Sharp, bright and clean.', cats: ['fruity', 'dairyfree'], color: '#f6e05e' },
  { name: 'Coconut Chocolate', desc: 'Coconut milk, dark cocoa.', cats: ['dairyfree'], color: '#7a4b36' }
];
const list = document.getElementById('flavor-list');
const tabs = document.querySelectorAll('.tabs button');
function showFlavors(cat) {
  list.replaceChildren();
  flavors.filter((f) => cat === 'all' || f.cats.includes(cat)).forEach((f) => {
    const li = document.createElement('li');
    const sw = document.createElement('span'); sw.className = 'swatch'; sw.style.background = f.color; sw.setAttribute('aria-hidden', 'true');
    const h = document.createElement('h3'); h.textContent = f.name;
    const p = document.createElement('p'); p.textContent = f.desc;
    li.append(sw, h, p);
    if (f.cats.includes('dairyfree')) { const t = document.createElement('span'); t.className = 'tag'; t.textContent = 'Dairy-free'; li.append(t); }
    if (f.nuts) { const t = document.createElement('span'); t.className = 'tag nuts'; t.textContent = 'Contains nuts'; li.append(t); }
    list.append(li);
  });
  tabs.forEach((t) => t.setAttribute('aria-selected', String(t.dataset.cat === cat)));
}
tabs.forEach((t) => t.addEventListener('click', () => showFlavors(t.dataset.cat)));
showFlavors('all');

// Order form: fill flavors, validate, then open the visitor's email app
const EMAIL_TO = 'hello@example.com'; // change to your address
const form = document.getElementById('order-form');
const status = document.getElementById('form-status');
flavors.forEach((f) => form.elements.flavor.add(new Option(f.name, f.name)));
const today = new Date().toISOString().split('T')[0];
form.elements.date.min = today;

function setError(input, msg) {
  input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  input.parentElement.querySelector('.error').textContent = msg;
  return !msg;
}
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const { name, email, date, flavor, size } = form.elements;
  const ok = [
    setError(name, name.value.trim() ? '' : 'Enter your name.'),
    setError(email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value) ? '' : 'Enter a valid email address.'),
    setError(date, date.value && date.value >= today ? '' : 'Choose a date from today onward.')
  ];
  if (ok.includes(false)) { status.textContent = ''; return; }
  const subject = encodeURIComponent(`Tub order: ${flavor.value}, ${size.value}, ${date.value}`);
  const body = encodeURIComponent(`Name: ${name.value}\nEmail: ${email.value}\nFlavor: ${flavor.value}\nSize: ${size.value}\nPickup date: ${date.value}`);
  window.location.href = `mailto:${EMAIL_TO}?subject=${subject}&body=${body}`;
  status.textContent = 'Order ready. Send it from your email app and we will confirm shortly.';
  form.reset();
});
