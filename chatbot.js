/* Scoop chatbot: animated avatar, quick replies, voice in/out. No build step, no dependencies. */
(function () {
  'use strict';

  // ---------- Settings: edit these ----------
  const CONFIG = {
    botName: 'Scoop',
    business: 'Little Churn',
    greeting: "Hi, I'm Scoop! Ask me about flavors, prices, dairy-free options or ordering a tub.",
    startChips: ['Today\'s flavors', 'Dairy-free options', 'Order a tub'],
    reservationAnchor: '#order', // id of your order form, if the page has one
    // Optional: URL of YOUR backend (e.g. a serverless function) that returns {"reply": "..."}.
    // Never put an API key in this file; anyone can read it. Leave empty to use the built-in answers.
    apiUrl: ''
  };

  // ---------- Built-in knowledge base: edit answers here ----------
  const KB = [
    { keys: ['hello', 'hi ', 'hey', 'good morning', 'good evening'], reply: 'Hello! Fancy a scoop? What would you like to know?', chips: ['Today\'s flavors', 'Prices', 'Opening hours'] },
    { keys: ['flavor', 'flavour', 'what do you have', 'menu', 'recommend', 'best', 'popular'], reply: "We have 8 flavors today: Salted Caramel, Vanilla Bean, Dark Chocolate, Pistachio, Mango Sorbet, Strawberry Basil, Coconut Chocolate and Lemon Sorbet. Salted Caramel is the favorite.", chips: ['Dairy-free options', 'Nut allergy', 'Prices'] },
    { keys: ['vegan', 'dairy', 'lactose', 'sorbet', 'plant'], reply: 'Dairy-free flavors are Mango Sorbet, Lemon Sorbet and Coconut Chocolate. They are tagged on the flavors section of this site.', chips: ['Nut allergy', 'Order a tub'] },
    { keys: ['allerg', 'nut', 'gluten', 'peanut'], reply: "Pistachio contains tree nuts, and our waffle cones contain gluten (we also serve in cups). Everything is made in one kitchen, so we can't guarantee a nut-free environment. Tell the team about any allergy when you order.", chips: ['Dairy-free options', 'Opening hours'] },
    { keys: ['price', 'cost', 'how much', 'expensive', 'cheap'], reply: 'One scoop $3.50, two scoops $6, sundae $8, kids mini cup $2, pint $9 and quart $15.', chips: ['Order a tub', "Today's flavors"] },
    { keys: ['hour', 'open', 'close', 'time', 'when'], reply: "We're open every day from 11 am to 10 pm in summer, and 11 am to 8 pm from November to March.", chips: ['Where are you?', 'Prices'] },
    { keys: ['where', 'address', 'location', 'park', 'direction', 'seat', 'table'], reply: "We're at 5 Harbor Street, by the fountain. There are tables outside, and a car park two minutes away.", chips: ['Opening hours', 'Contact'] },
    { keys: ['order', 'tub', 'pint', 'quart', 'pickup', 'pick up', 'take away', 'takeaway', 'book'], reply: "Use the order form on this page to reserve a pint or quart for pickup. Pick a flavor, size and date and we'll confirm by email. Tubs are packed fresh on the day.", chips: ['Prices', 'Party orders'], action: 'reserve' },
    { keys: ['party', 'cater', 'event', 'birthday', 'wedding', 'bulk'], reply: 'We do party and event orders from 5 tubs, with a mix of flavors and a scooping setup for larger events. Email hello@example.com with the date and number of guests.', chips: ['Contact', 'Prices'] },
    { keys: ['kid', 'child', 'children', 'toddler', 'baby'], reply: 'Kids love the $2 mini cup: one small scoop with sprinkles on request.', chips: ["Today's flavors", 'Prices'] },
    { keys: ['contact', 'phone', 'call', 'email', 'reach'], reply: 'Email us at hello@example.com and we will reply within one business day.', chips: ['Order a tub'] },
    { keys: ['thank', 'thanks', 'great', 'perfect'], reply: "You're welcome! Enjoy your ice cream.", chips: ["Today's flavors", 'Prices'] },
    { keys: ['bye', 'goodbye', 'see you'], reply: 'Bye for now! See you at the counter.', chips: [] }
  ];
  const FALLBACK = { reply: "I'm not sure about that one. I can help with flavors, prices, allergies, hours and tub orders, or you can email hello@example.com.", chips: ["Today's flavors", 'Prices', 'Order a tub'] };

  function localReply(text) {
    const q = ' ' + text.toLowerCase() + ' ';
    let best = null, bestScore = 0;
    KB.forEach((item) => {
      const score = item.keys.reduce((n, k) => n + (q.includes(k) ? 1 : 0), 0);
      if (score > bestScore) { best = item; bestScore = score; }
    });
    return best || FALLBACK;
  }

  async function getReply(text, history) {
    if (CONFIG.apiUrl) {
      try {
        const res = await fetch(CONFIG.apiUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: text, history }) });
        if (res.ok) { const data = await res.json(); if (data.reply) return { reply: String(data.reply), chips: [] }; }
      } catch (e) { /* fall back to built-in answers */ }
    }
    return localReply(text);
  }

  // ---------- Avatar (inline SVG so it can animate) ----------
  const AVATAR = '<svg class="eb-avatar" viewBox="0 0 120 120" role="img" aria-label="' + CONFIG.botName + '">' +
    '<rect width="120" height="120" fill="#3b2318"/>' +
    '<path d="M36 70h48L60 116z" fill="#e0a458"/>' +
    '<path d="M44 78l16 30M60 74v38M76 78L60 108M40 90h40" stroke="#b97d33" stroke-width="2" fill="none"/>' +
    '<circle cx="60" cy="44" r="30" fill="#f7a8c0"/>' +
    '<path d="M32 62q6 10 12 2q4 10 10 2q6 10 12 0q6 10 12 0q4 8 10-2q6 6 8-2" fill="#f7a8c0"/>' +
    '<circle cx="60" cy="12" r="6" fill="#c2185b"/><path d="M60 7q4-6 10-7" stroke="#6d8f3f" stroke-width="2" fill="none"/>' +
    '<g class="brows" stroke="#3b2318" stroke-width="2.4" stroke-linecap="round"><path d="M42 33q6-3 12 0"/><path d="M66 33q6-3 12 0"/></g>' +
    '<g class="eyes"><ellipse cx="48" cy="44" rx="6" ry="6.5" fill="#fff"/><ellipse cx="72" cy="44" rx="6" ry="6.5" fill="#fff"/>' +
    '<g class="pupils"><circle cx="48" cy="44" r="3.2" fill="#222"/><circle cx="72" cy="44" r="3.2" fill="#222"/></g></g>' +
    '<circle cx="38" cy="54" r="4" fill="#ef7fa3" opacity=".6"/><circle cx="82" cy="54" r="4" fill="#ef7fa3" opacity=".6"/>' +
    '<path class="mouth-smile" d="M50 55q10 9 20 0" stroke="#8a2d4d" stroke-width="2.6" fill="none" stroke-linecap="round"/>' +
    '<ellipse class="mouth-open" cx="60" cy="58" rx="7" ry="6" fill="#8a2d4d"/>' +
    '</svg>';

  // ---------- Build the widget ----------
  const root = document.createElement('div');
  root.className = 'eb';
  root.innerHTML =
    '<button class="eb-launcher" type="button" aria-label="Chat with ' + CONFIG.botName + '" aria-expanded="false">' + AVATAR + '</button>' +
    '<div class="eb-hint">Questions? Ask ' + CONFIG.botName + '</div>' +
    '<section class="eb-panel" role="dialog" aria-label="Chat with ' + CONFIG.botName + '">' +
      '<div class="eb-head">' + AVATAR +
        '<div class="eb-title"><strong>' + CONFIG.botName + '</strong><span class="eb-status">' + CONFIG.business + ' assistant</span></div>' +
        '<button class="eb-icon eb-voice" type="button" aria-pressed="false" aria-label="Read replies aloud" title="Read replies aloud">&#128266;</button>' +
        '<button class="eb-icon eb-close" type="button" aria-label="Close chat">&#10005;</button>' +
      '</div>' +
      '<div class="eb-log" role="log" aria-live="polite"></div>' +
      '<form class="eb-form" autocomplete="off">' +
        '<button class="eb-mic" type="button" aria-pressed="false" aria-label="Speak your question" title="Speak your question">&#127908;</button>' +
        '<input class="eb-input" type="text" placeholder="Type your question" aria-label="Your message" maxlength="300">' +
        '<button class="eb-send" type="submit">Send</button>' +
      '</form>' +
    '</section>';
  document.body.appendChild(root);

  const $ = (s) => root.querySelector(s);
  const launcher = $('.eb-launcher'), hint = $('.eb-hint'), panel = $('.eb-panel'), log = $('.eb-log');
  const form = $('.eb-form'), input = $('.eb-input'), headAvatar = $('.eb-head .eb-avatar');
  const voiceBtn = $('.eb-voice'), micBtn = $('.eb-mic');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const history = [];
  let greeted = false, typing = false, ttsOn = false, ttsSpeaking = false, thinking = false;

  function updateAvatar() {
    headAvatar.classList.toggle('is-speaking', typing || ttsSpeaking);
    headAvatar.classList.toggle('is-thinking', thinking);
  }

  // Eyes follow the pointer
  document.addEventListener('mousemove', (e) => {
    if (reduceMotion) return;
    root.querySelectorAll('.eb-avatar').forEach((svg) => {
      const r = svg.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 200) * 3;
      svg.querySelector('.pupils').style.transform = 'translate(' + (dx / d * k).toFixed(1) + 'px,' + (dy / d * k).toFixed(1) + 'px)';
    });
  });

  // ---------- Messages ----------
  function scrollDown() { log.scrollTop = log.scrollHeight; }

  function addRow(who) {
    const row = document.createElement('div');
    row.className = 'eb-row ' + who;
    if (who === 'bot') row.insertAdjacentHTML('beforeend', AVATAR);
    const bubble = document.createElement('div');
    bubble.className = 'eb-bubble';
    row.appendChild(bubble);
    log.appendChild(row);
    scrollDown();
    return { row, bubble };
  }

  function addChips(labels) {
    if (!labels || !labels.length) return;
    const box = document.createElement('div');
    box.className = 'eb-chips';
    labels.forEach((label) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'eb-chip'; b.textContent = label;
      b.addEventListener('click', () => { box.remove(); send(label); });
      box.appendChild(b);
    });
    log.appendChild(box);
    scrollDown();
  }

  function speak(text) {
    if (!ttsOn || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.onstart = () => { ttsSpeaking = true; updateAvatar(); };
    u.onend = u.onerror = () => { ttsSpeaking = false; updateAvatar(); };
    window.speechSynthesis.speak(u);
  }

  function botSay(item) {
    thinking = true; updateAvatar();
    const t = addRow('bot');
    t.bubble.innerHTML = '<span class="eb-dots" aria-label="Typing"><span></span><span></span><span></span></span>';
    setTimeout(() => {
      thinking = false;
      t.bubble.textContent = '';
      history.push({ role: 'assistant', content: item.reply });
      speak(item.reply);
      const finish = () => { typing = false; updateAvatar(); addChips(item.chips); if (item.action === 'reserve') maybeShowReserve(); };
      if (reduceMotion) { t.bubble.textContent = item.reply; finish(); return; }
      typing = true; updateAvatar();
      let i = 0;
      const timer = setInterval(() => {
        t.bubble.textContent = item.reply.slice(0, ++i);
        scrollDown();
        if (i >= item.reply.length) { clearInterval(timer); finish(); }
      }, 16);
    }, reduceMotion ? 0 : 600 + Math.random() * 400);
  }

  function maybeShowReserve() {
    const target = document.querySelector(CONFIG.reservationAnchor);
    if (!target) return;
    const box = document.createElement('div');
    box.className = 'eb-chips';
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'eb-chip'; b.textContent = 'Go to the order form';
    b.addEventListener('click', () => { closePanel(); target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' }); });
    box.appendChild(b);
    log.appendChild(box);
    scrollDown();
  }

  async function send(text) {
    text = text.trim();
    if (!text || typing || thinking) return;
    addRow('user').bubble.textContent = text;
    history.push({ role: 'user', content: text });
    input.value = '';
    thinking = true; updateAvatar();
    const reply = await getReply(text, history);
    botSay(reply);
  }

  // ---------- Open / close ----------
  function openPanel() {
    panel.classList.add('open');
    launcher.style.display = 'none'; hint.hidden = true;
    launcher.setAttribute('aria-expanded', 'true');
    if (!greeted) { greeted = true; botSay({ reply: CONFIG.greeting, chips: CONFIG.startChips }); }
    input.focus();
  }
  function closePanel() {
    panel.classList.remove('open');
    launcher.style.display = ''; launcher.setAttribute('aria-expanded', 'false');
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    launcher.focus();
  }
  launcher.addEventListener('click', openPanel);
  $('.eb-close').addEventListener('click', closePanel);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && panel.classList.contains('open')) closePanel(); });
  form.addEventListener('submit', (e) => { e.preventDefault(); send(input.value); });
  setTimeout(() => { hint.hidden = true; }, 12000);

  // ---------- Voice output ----------
  if (!('speechSynthesis' in window)) voiceBtn.hidden = true;
  voiceBtn.addEventListener('click', () => {
    ttsOn = !ttsOn;
    voiceBtn.setAttribute('aria-pressed', String(ttsOn));
    if (!ttsOn) { window.speechSynthesis.cancel(); ttsSpeaking = false; updateAvatar(); }
  });

  // ---------- Voice input (Chrome) ----------
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { micBtn.hidden = true; } else {
    const rec = new SR();
    rec.lang = 'en-US'; rec.interimResults = false; rec.maxAlternatives = 1;
    rec.onresult = (e) => send(e.results[0][0].transcript);
    rec.onend = () => micBtn.setAttribute('aria-pressed', 'false');
    rec.onerror = () => micBtn.setAttribute('aria-pressed', 'false');
    micBtn.addEventListener('click', () => {
      if (micBtn.getAttribute('aria-pressed') === 'true') { rec.stop(); return; }
      window.speechSynthesis && window.speechSynthesis.cancel();
      micBtn.setAttribute('aria-pressed', 'true');
      try { rec.start(); } catch (e) { micBtn.setAttribute('aria-pressed', 'false'); }
    });
  }
})();
