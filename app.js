(() => {
'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const NS = 'http://www.w3.org/2000/svg';
const CFG = window.PORTFOLIO, VIDEOS = CFG.videos, BYID = Object.fromEntries(VIDEOS.map(v => [v.id, v]));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hero = $('#hero');

/* ---------- outline -> fill lettering ---------- */
function lettering(svg, text, o) {
  const make = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
  const ctx = document.createElement('canvas').getContext('2d');
  ctx.font = `${o.weight} 100px ${o.font}`;
  const W = ctx.measureText(text).width, H = o.height;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.innerHTML = `<defs><linearGradient id="${svg.id}-g" x1="0" y1="0" x2="0" y2="1">${o.stops.map((c, i) => `<stop offset="${i / (o.stops.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient></defs>`;
  const g = make('g', {transform: `scale(1 ${o.stretch})`});
  const letters = [];
  [...text].forEach((ch, i) => {
    if (ch === ' ') return;
    const t = make('text', {x: ctx.measureText(text.slice(0, i)).width, y: o.base, 'font-size': 100, fill: `url(#${svg.id}-g)`});
    t.textContent = ch; g.appendChild(t); letters.push(t);
  });
  svg.appendChild(g);
  return {svg, letters, W, H, make};
}

function shine(title) {
  const {svg, W, H, make} = title;
  const clip = make('clipPath', {id: 'shine-clip'});
  svg.querySelectorAll('text').forEach(t => { const c = make('text', {x: t.getAttribute('x'), y: t.getAttribute('y'), 'font-size': 100, transform: t.parentNode.getAttribute('transform')}); c.textContent = t.textContent; c.style.fontFamily = 'League'; clip.appendChild(c); });
  const grad = make('linearGradient', {id: 'shine-g'});
  grad.innerHTML = '<stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>';
  const wrap = make('g', {'clip-path': 'url(#shine-clip)'});
  const bar = make('rect', {x: -W, y: -20, width: W * .2, height: H + 40, fill: 'url(#shine-g)', transform: 'skewX(-25)'});
  wrap.appendChild(bar); svg.querySelector('defs').append(clip, grad); svg.appendChild(wrap);
  SFX.shine();
  const t0 = performance.now();
  (function step(now) { const p = Math.min(1, (now - t0) / 900); bar.setAttribute('x', -W * .2 + p * W * 1.6); if (p < 1) requestAnimationFrame(step); else wrap.remove(); })(t0);
}

/* ---------- number counters with tick sound ---------- */
function count(el) {
  const n = +el.dataset.count, suf = el.dataset.suffix || '', dur = 1300, t0 = performance.now();
  let last = 0;
  (function step(now) {
    const p = Math.min(1, Math.max(0, (now - t0) / dur)), v = Math.round(n * p);
    if (v !== last) { last = v; SFX.tick(); if (v === n) SFX.ding(); }
    el.textContent = v + suf;
    if (p < 1) requestAnimationFrame(step);
  })(t0);
}

/* ---------- intro timeline ---------- */
async function intro() {
  await Promise.race([
    Promise.all(['100px League', '600 100px Sans', '40px Hand'].map(f => document.fonts.load(f))),
    new Promise(r => setTimeout(r, 2500))
  ]).catch(() => {});
  const title = lettering($('#title'), 'AJAY SINGH', {font: 'League', weight: 400, height: 140, base: 86, stretch: 1.6, stops: ['#1fd6ff', '#0a78ff', '#0447d6', '#063a9c']});
  const name = lettering($('#name'), 'Video Editor', {font: 'Sans', weight: 600, height: 125, base: 94, stretch: 1, stops: ['#bfeaff', '#2a9bff', '#0a5cff']});
  title.svg.setAttribute('aria-label', window.PORTFOLIO.name); name.svg.setAttribute('aria-label', 'Video Editor');
  const q = reduce ? 0 : 1, at = (ms, fn) => setTimeout(fn, ms * q);
  title.letters.forEach((t, i) => at(150 + i * 270, () => { t.classList.add('on'); SFX.letter(i); }));
  at(2450, () => shine(title));
  at(2900, () => { window.startCharacter && window.startCharacter(); SFX.whoosh(); });
  at(3900, () => { hero.classList.add('zoom'); SFX.whoosh(); });
  at(4200, () => { $('.hi').classList.add('on'); [0, 1, 2, 3, 4, 5].forEach(i => setTimeout(() => SFX.type(), i * 110)); });
  name.letters.forEach((t, i) => at(5000 + i * 140, () => { t.classList.add('on'); SFX.type(); }));
  at(6300, () => 0);
  at(6600, () => { $('.exp').classList.add('on'); SFX.pop(); count($('.exp b')); });
  $$('.skills li').forEach((li, i) => at(8000 + i * 380, () => { li.classList.add('on'); SFX.swipe(); SFX.ding(); }));
  at(10000, () => hero.classList.add('done'));
}

let started = false;
$('#enter').addEventListener('click', () => {
  if (started) return; started = true;
  SFX.unlock();
  $('#enter').classList.add('gone');
  intro();
});
$('#enter').focus({preventScroll: true});
$('#mute').addEventListener('click', e => { SFX.unlock(); const m = SFX.toggle(); e.currentTarget.textContent = m ? '🔇' : '🔊'; e.currentTarget.setAttribute('aria-pressed', m); });
/* iOS suspends audio after backgrounding */
addEventListener('pointerdown', () => { if (started) SFX.unlock(); }, {passive: true});

/* ---------- scroll reveals ---------- */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; io.unobserve(e.target);
  e.target.classList.add('in'); SFX.whoosh();
  e.target.querySelectorAll('.stats b').forEach((b, i) => setTimeout(() => count(b), 300 + i * 500));
}), {threshold: .25});
$$('.reveal').forEach(s => io.observe(s));

/* ---------- category icons ---------- */
const I = (p) => `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const ICONS = {
  makeup: I('<path d="M14 3l7 7-3 1-5-5z"/><path d="M12 7L4 20l3 1 9-10"/>'),
  doctor: I('<path d="M6 3v6a4 4 0 008 0V3"/><path d="M10 13v3a5 5 0 0010 0v-1"/><circle cx="20" cy="13" r="2"/>'),
  podcast: I('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3M8 21h8"/>'),
  ai: I('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>'),
  sweets: I('<path d="M7 11h10l-1 9H8z"/><path d="M6 11a6 6 0 0112 0"/><path d="M12 5V3"/>')
};

const pad = n => String(n).padStart(2, '0');
const rowsEl = $('#rows');
const decks = [];

/* ---------- 3D swipe carousel (one per row) ---------- */
function makeDeck(ids, r) {
  const list = ids.map(id => BYID[id]).filter(Boolean), N = list.length;
  const sec = document.createElement('div'); sec.className = 'row';
  sec.innerHTML = `<div class="work-head"><p class="kicker">● Selected work · Row ${r + 1}</p><p class="num"><b class="cur">01</b> / <span>${pad(N)}</span></p></div>
    <h3 class="cat" aria-live="polite"></h3>
    <div class="deck" tabindex="0" aria-label="Videos. Swipe or use arrow keys."></div>
    <div class="plates" role="tablist"></div>
    <div class="nav"><button type="button" class="prev" aria-label="Previous video">‹</button><div class="dots"></div><button type="button" class="next" aria-label="Next video">›</button></div>`;
  rowsEl.appendChild(sec);
  const deck = sec.querySelector('.deck'), plates = sec.querySelector('.plates'), dots = sec.querySelector('.dots');
  const D = {list, cards: [], index: 0, deck};
  let dragX = 0;

  D.cards = list.map((v, i) => {
    const c = document.createElement('div'); c.className = 'card';
    c.setAttribute('role', 'button'); c.setAttribute('aria-label', 'Play ' + v.category);
    /* cover: a frame of the real video when its file exists, otherwise the stand-in image */
    const img = new Image(); img.alt = ''; img.src = v.poster; c.appendChild(img);
    const probe = document.createElement('video');
    probe.muted = true; probe.playsInline = true; probe.preload = 'metadata';
    probe.onloadedmetadata = () => { v.ready = true; try { probe.currentTime = Math.min(2, (probe.duration || 2) / 2); } catch (e) {} };
    probe.onseeked = () => {
      if (!img.isConnected) return;
      try { /* use the real frame only if it is not black */
        const cv = document.createElement('canvas'); cv.width = cv.height = 16;
        const x = cv.getContext('2d'); x.drawImage(probe, 0, 0, 16, 16);
        const d = x.getImageData(0, 0, 16, 16).data; let sum = 0; for (let k = 0; k < d.length; k += 4) sum += d[k] + d[k + 1] + d[k + 2];
        if (sum / 256 < 24) return;
      } catch (e) { return; }
      img.replaceWith(probe);
    };
    probe.onerror = () => {};
    probe.src = v.file + '#t=0.5';
    c.insertAdjacentHTML('beforeend', '<span class="play"></span><span class="label"></span>');
    c.lastChild.textContent = v.category;
    deck.appendChild(c);

    const p = document.createElement('button'); p.type = 'button'; p.className = 'plate'; p.setAttribute('role', 'tab');
    p.innerHTML = ICONS[v.icon] + '<span></span>'; p.lastChild.textContent = v.category; p.onclick = () => go(i);
    plates.appendChild(p);
    const d = document.createElement('button'); d.type = 'button'; d.setAttribute('aria-label', v.category); d.onclick = () => go(i); dots.appendChild(d);
    return c;
  });

  function layout() {
    const w = D.cards[0].offsetWidth || 260;
    D.cards.forEach((c, i) => {
      let d = i - D.index; if (d > N / 2) d -= N; if (d < -N / 2) d += N;
      d += dragX / (w * .9);
      const a = Math.abs(d), s = Math.sign(d), near = Math.min(a, 1);
      const x = s * (near * w * .82 + Math.max(0, a - 1) * w * .42);
      c.style.transform = `translate3d(${x}px,0,${-a * 160}px) rotateY(${-s * near * 42}deg)`;
      c.style.zIndex = 100 - Math.round(a * 10);
      c.style.opacity = a > 2.2 ? 0 : 1;
      c.style.filter = `brightness(${1 - Math.min(a, 2) * .3})`;
    });
  }
  function caption() {
    sec.querySelector('.cat').textContent = list[D.index].category;
    sec.querySelector('.cur').textContent = pad(D.index + 1);
    plates.querySelectorAll('.plate').forEach((b, i) => b.setAttribute('aria-selected', i === D.index));
    dots.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-current', i === D.index));
  }
  function go(i) { const n = (i + N) % N; if (n !== D.index) { D.index = n; SFX.swipe(); } caption(); layout(); }
  D.layout = layout;
  sec.querySelector('.prev').onclick = () => go(D.index - 1);
  sec.querySelector('.next').onclick = () => go(D.index + 1);
  deck.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') go(D.index - 1);
    if (e.key === 'ArrowRight') go(D.index + 1);
    if (e.key === 'Enter') openPlayer(D);
  });
  let down = null;
  deck.addEventListener('pointerdown', e => { down = {x: e.clientX, y: e.clientY, id: e.pointerId, moved: false}; });
  deck.addEventListener('pointermove', e => {
    if (!down || e.pointerId !== down.id) return;
    const dx = e.clientX - down.x, dy = e.clientY - down.y;
    if (!down.moved) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) return;
      down.moved = true; deck.classList.add('drag'); deck.setPointerCapture(e.pointerId);
    }
    dragX = dx; layout();
  });
  function release() {
    if (!down) return;
    const d = down; down = null; deck.classList.remove('drag');
    const dx = dragX; dragX = 0;
    if (d.moved) { if (Math.abs(dx) > 45) go(D.index + (dx < 0 ? 1 : -1)); else layout(); deck.dataset.swiped = '1'; }
    else delete deck.dataset.swiped;
  }
  deck.addEventListener('pointerup', release);
  deck.addEventListener('pointercancel', release);
  /* open on "click" so phones treat it as a real tap and allow video with sound */
  deck.addEventListener('click', e => {
    if (deck.dataset.swiped) { delete deck.dataset.swiped; return; }
    const c = e.target.closest('.card'); if (!c) return;
    const i = D.cards.indexOf(c); if (i === D.index) openPlayer(D); else go(i);
  });
  addEventListener('resize', layout);
  caption(); layout();
  return D;
}
CFG.rows.forEach((ids, r) => decks.push(makeDeck(ids, r)));
$('#n-videos').dataset.count = VIDEOS.length;

/* ---------- contact buttons ---------- */
(function contact() {
  const c = CFG.contact, el = $('#contact-links');
  const items = [
    ['whatsapp', 'WhatsApp', c.whatsapp ? 'https://wa.me/' + c.whatsapp.replace(/\D/g, '') + '?text=' + encodeURIComponent('Hi Ajay, I saw your portfolio and want to work with you.') : ''],
    ['instagram', 'Instagram', c.instagram],
    ...(c.reddit ? [['reddit', 'Reddit', c.reddit]] : []),
    ['email', 'Email', c.email ? 'mailto:' + c.email : '']
  ];
  items.forEach(([k, label, href]) => {
    const a = document.createElement('a'); a.className = 'cbtn ' + k; a.href = href || '#'; a.textContent = label;
    if (/^http/.test(href)) { a.target = '_blank'; a.rel = 'noopener'; }
    a.addEventListener('click', () => SFX.pop());
    el.appendChild(a);
  });
})();

/* ---------- full screen player ---------- */
const player = $('#player'), box = $('.p-box'), vid = $('#vid'), ig = $('#ig');
let isOpen = false, timer = 0, activeDeck = null;

function fromCard() {
  const r = activeDeck.cards[activeDeck.index].getBoundingClientRect();
  return `translate(${r.left}px,${r.top}px) scale(${r.width / innerWidth},${r.height / innerHeight})`;
}
function openPlayer(D) {
  if (isOpen) return;
  isOpen = true; clearTimeout(timer); activeDeck = D;
  const v = D.list[D.index];
  SFX.open();
  player.hidden = false; document.body.classList.add('locked');
  $('#p-cat').textContent = v.category;
  ig.textContent = ''; ig.hidden = v.ready; vid.hidden = !v.ready;
  if (v.ready) {
    player.classList.add('loading');
    vid.poster = v.poster || '';
    vid.src = v.file; vid.currentTime = 0; vid.muted = false;
    const p = vid.play();
    if (p) p.catch(() => player.classList.remove('loading'));
  } else {
    if (v.instagram) {
      /* no MP4 yet: play the reel inside this page through Instagram's own embedded player */
      const f = document.createElement('iframe');
      f.src = 'https://www.instagram.com/reel/' + v.instagram + '/embed/';
      f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'; f.allowFullscreen = true; f.title = v.category;
      f.setAttribute('scrolling', 'no'); ig.appendChild(f);
    } else {
      const m = document.createElement('p'); m.textContent = 'Video file not added yet (' + v.file + ')'; ig.appendChild(m);
    }
  }
  box.style.transition = 'none'; box.style.transform = fromCard(); box.style.opacity = .4;
  box.getBoundingClientRect();
  box.style.transition = ''; box.style.transform = ''; box.style.opacity = 1;
  player.classList.add('open');
  history.pushState({player: true}, '');
  $('#back').focus({preventScroll: true});
}
function close() {
  if (!isOpen) return;
  isOpen = false;
  vid.pause(); SFX.close();
  player.classList.remove('open', 'loading');
  box.style.transform = fromCard(); box.style.opacity = 0;
  timer = setTimeout(() => {
    player.hidden = true; document.body.classList.remove('locked');
    vid.removeAttribute('src'); vid.load(); ig.textContent = '';
    activeDeck.deck.focus({preventScroll: true});
  }, 430);
}
const back = () => { if (history.state && history.state.player) history.back(); else close(); };
$('#back').onclick = back;
addEventListener('popstate', close);
addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen) back(); });
['playing', 'canplay', 'error'].forEach(n => vid.addEventListener(n, () => player.classList.remove('loading')));
vid.addEventListener('waiting', () => { if (isOpen) player.classList.add('loading'); });
})();
