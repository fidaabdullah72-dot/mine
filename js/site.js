{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
const hasG = !!(window.gsap && window.ScrollTrigger), move = hasG && !still;
const root = document.documentElement;
$('#yr').textContent = new Date().getFullYear();

/* ---------- smooth scroll ---------- */
let lenis = null;
if (hasG) gsap.registerPlugin(ScrollTrigger);
if (window.Lenis && move) {
  lenis = new Lenis({ lerp: 0.11, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
const go = (to, opt) => lenis ? lenis.scrollTo(to, { duration: 1.4, ...opt }) : typeof to === 'number' ? scrollTo(0, to) : to.scrollIntoView();
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const t = $(a.getAttribute('href')); if (t) { e.preventDefault(); go(t.id === 'top' ? 0 : t); } }));

/* ---------- 4K stills: only for the card being pointed at or opened ---------- */
const to4k = img => {
  if (!img || !img.dataset.hi) return;
  const n = new Image(); n.src = img.dataset.hi; delete img.dataset.hi;
  n.decode().then(() => { img.removeAttribute('srcset'); img.src = n.src; }).catch(() => {});
};
$$('.v:not(.feed)').forEach(b => ['pointerenter', 'focus'].forEach(ev => b.addEventListener(ev, () => to4k(b.querySelector('.m img')), { once: true })));
/* the gallery moves sideways, so load its stills before the section arrives */
new IntersectionObserver((es, o) => es.forEach(x => { if (x.isIntersecting) { o.disconnect(); $$('#grid img').forEach(i => i.loading = 'eager'); } }), { rootMargin: '1400px 0px' }).observe($('#work'));

/* ---------- split headings into characters ---------- */
function split(el) {
  const walk = node => [...node.childNodes].forEach(n => {
    if (n.nodeType === 1) { if (n.tagName !== 'BR') walk(n); return; }
    if (n.nodeType !== 3) return;
    const frag = document.createDocumentFragment();
    n.textContent.split(/(\s+)/).forEach(part => {
      if (!part) return;
      if (/^\s+$/.test(part)) { frag.append(' '); return; }
      const w = document.createElement('span'); w.className = 'w';
      [...part].forEach(c => { const s = document.createElement('span'); s.className = 'ch'; s.textContent = c; w.append(s); });
      frag.append(w);
    });
    n.replaceWith(frag);
  });
  el.setAttribute('aria-label', el.innerText.replace(/\s+/g, ' '));
  walk(el);
  return el.querySelectorAll('.ch');
}

/* ---------- header ---------- */
const hdr = $('header'), hero = $('#hero'), pv = $('#pv'), box = $('#pvb');
let lastY = 0;
const onScroll = y => {
  hdr.classList.toggle('sc', y > hero.offsetHeight - 80);
  if (Math.abs(y - lastY) > 2) hdr.classList.toggle('hid', y > lastY && y > 300);
  lastY = y;
};
if (lenis) lenis.on('scroll', e => onScroll(e.scroll)); else addEventListener('scroll', () => onScroll(scrollY), { passive: true });

/* ---------- player: the still grows into the Google Drive player ---------- */
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* Chrome, Edge and Android let the video start from the visitor's click. Safari and Firefox can block that and leave a black
   frame, so there the normal Drive player is used and its own play button is pressed. */
const auto = !!navigator.userAgentData;
const slow = $('#slow');
let lastBtn = null, fly = null, pl = null, slowT = 0, quiet = false;
const info = b => {
  const feed = b.classList.contains('feed'), img = feed ? b.querySelectorAll('img')[+b.dataset.i || 0] : b.querySelector('.m img');
  const d = feed ? img.dataset : b.dataset;
  return { img, id: encodeURIComponent(d.id), t: d.t, wide: !!d.wide };
};
/* Puts the one and only player in the box. Pointing at a card does this early, hidden, so Google's files are ready by the click. */
function load(v, play) {
  if (pl && pl.id === v.id && pl.play === play) return;
  box.innerHTML = `<iframe src="https://drive.google.com/file/d/${v.id}/preview${play ? '?autoplay=1' : ''}" allow="autoplay; fullscreen" allowfullscreen title="${esc(v.t)}"></iframe><div class="cv">${v.img ? `<img class="wait" src="${esc(v.img.currentSrc || v.img.src)}" alt="">` : ''}<i class="ld"></i><span class="lt" role="status">Loading video</span></div>`;
  const fr = box.querySelector('iframe');
  pl = { id: v.id, play, fr };
  /* The still and spinner lie on top of the player: browsers slow down players that are hidden. */
  fr.addEventListener('load', () => setTimeout(() => fr.classList.add('on'), play ? 1000 : 500), { once: true });
}
const isOpen = () => pv.classList.contains('open');
const warm = b => { if (!isOpen()) load(info(b), false); };
function open(b) {
  lastBtn = b;
  const v = info(b), { img, wide } = v;
  const h = wide ? Math.min(innerWidth * 0.92, 1400, (innerHeight - 100) * 16 / 9) * 9 / 16 : Math.min(innerHeight * 0.86, 960, (innerWidth - 32) * 16 / 9);
  const w = wide ? h * 16 / 9 : h * 9 / 16;
  box.style.width = w + 'px'; box.style.height = h + 'px';
  $('#pvt').textContent = v.t;
  load(v, auto && !!navigator.userActivation?.hasBeenActive);
  slow.href = `https://drive.google.com/file/d/${v.id}/view`;
  /* Until Google reports "loaded" its player is an empty black box, so the still stays on top, but never longer than this */
  const fr = pl.fr; setTimeout(() => fr.classList.add('on'), 10000);
  clearTimeout(slowT); slowT = setTimeout(() => slow.classList.add('on'), 8000);
  lenis && lenis.stop(); document.body.style.overflow = 'hidden';
  pv.classList.add('open');
  if (move && img) {
    const r = b.querySelector('.m').getBoundingClientRect();
    const end = { left: (innerWidth - w) / 2, top: 72 + (innerHeight - 96 - h) / 2 };
    fly = document.createElement('div'); fly.className = 'fly'; fly.innerHTML = `<img src="${esc(img.currentSrc || img.src)}" alt="">`;
    document.body.append(fly);
    gsap.set(box, { opacity: 0 });
    gsap.fromTo(fly, { left: r.left, top: r.top, width: r.width, height: r.height }, { ...end, width: w, height: h, duration: 0.6, ease: 'expo.out',
      onComplete: () => { gsap.set(box, { opacity: 1 }); fly && fly.remove(); fly = null; } });
  } else box.style.opacity = 1;
  $('#pvx').focus({ preventScroll: true });
}
function close() {
  pv.classList.remove('open'); document.body.style.overflow = ''; lenis && lenis.start();
  clearTimeout(slowT); slow.classList.remove('on');
  if (fly) { gsap.killTweensOf(fly); fly.remove(); fly = null; }
  const fr = box.querySelector('iframe'); if (fr) fr.remove(); /* stops the sound at once */
  pl = null;
  quiet = true; lastBtn && lastBtn.focus({ preventScroll: true }); /* nothing loads again until the pointer really moves */
  addEventListener('pointermove', () => { quiet = false; }, { once: true });
}
const players = [...$$('.v').map(b => [b, b]), ...$$('.gh').map(b => [b, b.closest('.pn').querySelector('.ph')])];
players.forEach(([el, b]) => {
  let t = 0;
  /* wait until the pointer rests on the card and the page is not moving, so warming never disturbs scrolling */
  const rest = () => { t = setTimeout(() => lenis && lenis.isScrolling ? rest() : warm(b), 140); };
  el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && !quiet) rest(); });
  el.addEventListener('pointerleave', () => clearTimeout(t));
  el.addEventListener('focus', () => { if (!quiet && el.matches(':focus-visible')) warm(b); });
  el.addEventListener('click', () => { clearTimeout(t); open(b); });
});
$('#pvx').addEventListener('click', close);
pv.addEventListener('click', e => { if (e.target === pv) close(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen()) close(); });

/* ---------- work gallery ---------- */
const trk = $('#grid'), bar = $('#bar'), items = $$('#grid li'), fb = $$('.flt button');
let gal = null;
const swipe = () => { const m = trk.scrollWidth - trk.clientWidth; bar.style.transform = `scaleX(${gal ? 0 : m > 4 ? Math.max(0.06, trk.scrollLeft / m) : 1})`; };
trk.addEventListener('scroll', () => { if (!gal) swipe(); }, { passive: true });
fb.forEach(b => b.addEventListener('click', () => {
  fb.forEach(x => x.setAttribute('aria-pressed', x === b));
  items.forEach(li => li.classList.toggle('off', b.dataset.f !== 'all' && li.dataset.c !== b.dataset.f));
  if (hasG) ScrollTrigger.refresh();
  if (gal) go(gal.start + 1, { immediate: true }); else { trk.scrollLeft = 0; swipe(); }
  if (move) gsap.fromTo(items.filter(li => !li.classList.contains('off')), { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.04, ease: 'expo.out', overwrite: true });
}));

if (!move) { $('#pre').remove(); root.classList.add('no-g'); swipe(); }
else {
  /* ---------- intro ---------- */
  const words = $$('.hw > span'), phones = ['.hm', '.hl', '.hr'].map($), pct = $('#pct');
  gsap.set(words, { yPercent: 110 });
  gsap.set(phones, { yPercent: 60, opacity: 0 });
  gsap.set(['.hi', '.hc', 'header'], { opacity: 0 });
  lenis && lenis.stop();
  const imgs = $$('.hero .strip img:first-child'), prog = { v: 0 };
  let done = 0; const total = imgs.length + 1;
  const tick = () => gsap.to(prog, { v: ++done / total * 100, duration: 0.5, overwrite: true, onUpdate: () => { pct.style.clipPath = `inset(0 ${100 - prog.v}% 0 0)`; } });
  const ready = Promise.all([...imgs.map(i => i.decode().catch(() => {}).then(tick)), document.fonts.ready.then(tick)]);
  Promise.race([ready, new Promise(r => setTimeout(r, 3000))]).then(() => {
    gsap.timeline({ delay: 0.35, onComplete: () => { $('#pre').remove(); lenis && !pv.classList.contains('open') && lenis.start(); feed(); } })
      .set(pct, { clipPath: 'inset(0 0% 0 0)' })
      .to('#pre', { opacity: 0, duration: 0.4, ease: 'none' })
      .to(words, { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.06 }, '-=0.1')
      .to(phones, { yPercent: 0, opacity: 1, duration: 1.3, ease: 'expo.out', stagger: 0.08 }, '<0.05')
      .to(['.hi', '.hc', 'header'], { opacity: 1, duration: 0.6 }, '-=0.8');
  });

  /* ---------- hero phones swipe through videos like a feed ---------- */
  let heroOn = true;
  new IntersectionObserver(([x]) => { heroOn = x.isIntersecting; root.style.setProperty('--run', heroOn ? 'running' : 'paused'); }).observe(hero);
  function feed() {
    $$('.feed').forEach(b => {
      const st = b.querySelector('.strip'), n = st.children.length;
      if (n < 2) return;
      const last = st.firstElementChild.cloneNode(); st.append(last);
      let i = 0;
      setInterval(() => {
        if (!heroOn || document.hidden || pv.classList.contains('open') || b.matches(':hover')) return;
        i++; b.dataset.i = i % n;
        gsap.to(st, { yPercent: -100 * i, duration: 0.8, ease: 'expo.inOut', onComplete: () => { if (i === n) { i = 0; gsap.set(st, { yPercent: 0 }); } } });
      }, 4200);
    });
  }

  /* ---------- hero depth: mouse parallax and scroll ---------- */
  if (fine) {
    const layers = [['.hm', 14], ['.hl', 8], ['.hr', 8]].map(([s, d]) => [gsap.quickTo(s, 'x', { duration: 1.1, ease: 'power3' }), gsap.quickTo(s, 'y', { duration: 1.1, ease: 'power3' }), d]);
    hero.addEventListener('pointermove', e => { const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5; layers.forEach(([qx, qy, d]) => { qx(x * d); qy(y * d); }); }, { passive: true });
  }
  gsap.to('.hero h1', { yPercent: 14, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });

  /* ---------- headings ---------- */
  $$('.sp').forEach(h => gsap.from(split(h), { yPercent: 110, duration: 1, ease: 'expo.out', stagger: 0.02, scrollTrigger: { trigger: h, start: 'top 90%' } }));

  /* ---------- featured panels: each one slides over the last ---------- */
  const pn = $$('.pn');
  pn.forEach((p, i) => {
    gsap.from(p.querySelector('.bz'), { yPercent: 14, ease: 'none', scrollTrigger: { trigger: p, start: 'top bottom', end: 'top top', scrub: true } });
    gsap.timeline({ defaults: { duration: 1.2, ease: 'expo.out' }, scrollTrigger: { trigger: p, start: 'top 55%' } })
      .from(p.querySelectorAll('.l span'), { yPercent: 105, stagger: 0.08 }, 0).from(p.querySelector('.pc'), { opacity: 0, y: 24 }, 0.25);
    if (pn[i + 1]) gsap.timeline({ defaults: { ease: 'none', duration: 1 }, scrollTrigger: { trigger: pn[i + 1], start: 'top bottom', end: 'top top', scrub: true } })
      .to(p.querySelector('.pi'), { scale: 0.95 }, 0).to(p.querySelector('.dm'), { opacity: 0.7 }, 0);
  });

  /* ---------- gallery: pinned and sideways on desktop ---------- */
  gsap.from(items.slice(0, 5).map(li => li.firstElementChild), { opacity: 0, y: 56, duration: 1.2, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: '#work', start: 'top 45%' } });
  const mm = gsap.matchMedia();
  mm.add('(min-width:901px)', () => {
    const dist = () => Math.max(0, trk.scrollWidth - innerWidth);
    const tw = gsap.to(trk, { x: () => -dist(), ease: 'none', scrollTrigger: {
      trigger: '.pin', pin: true, start: 'top top', end: () => '+=' + Math.max(1, dist()), scrub: true, invalidateOnRefresh: true, anticipatePin: 1,
      onUpdate: s => { bar.style.transform = `scaleX(${s.progress})`; } } });
    gal = tw.scrollTrigger;
    /* keyboard: bring a focused card into view */
    const foc = e => { const li = e.target.closest('.cd'); if (li && e.target.matches(':focus-visible')) { trk.parentNode.scrollLeft = 0; go(gal.start + Math.min(dist(), Math.max(0, li.offsetLeft - innerWidth / 3)), { duration: 0.6 }); } };
    trk.addEventListener('focusin', foc);
    /* when scrolling stops, settle so a card starts exactly on the left margin and no title is cut */
    let st = 0, from = gal.scroll();
    const settle = () => {
      const y = gal.scroll();
      if (y <= gal.start || y >= gal.end - 2 || isOpen()) { from = y; return; }
      const on = items.filter(li => !li.classList.contains('off')), x0 = on[0].offsetLeft, pos = y - gal.start;
      const stops = [...on.map(li => li.offsetLeft - x0).filter(p => p < dist()), dist()];
      const fwd = y >= from, i = stops.findIndex(p => p > pos), a = stops[i - 1], b = stops[i];
      const k = (pos - a) / (b - a), to = fwd ? (k > 0.12 ? b : a) : (k < 0.88 ? a : b);
      from = gal.start + to;
      if (Math.abs(to - pos) > 2) lenis.scrollTo(from, { duration: 0.7 });
    };
    const still0 = lenis && lenis.on('scroll', () => { clearTimeout(st); st = setTimeout(settle, 160); });
    return () => { gal = null; clearTimeout(st); still0 && still0(); trk.removeEventListener('focusin', foc); swipe(); };
  });
  mm.add('(max-width:900px)', () => { gal = null; swipe(); });

  /* ---------- services, process ---------- */
  $$('.svc li').forEach(li => gsap.from(li, { opacity: 0, y: 24, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: li, start: 'top 92%' } }));
  gsap.from('.how li', { opacity: 0, y: 24, duration: 1, ease: 'expo.out', stagger: 0.09, scrollTrigger: { trigger: '.how ol li', start: 'top 92%' } });

  if (fine) {
    /* still that follows the cursor over the services list */
    const pk = $('#pk'), pi = $$('#pk img'), px = gsap.quickTo(pk, 'x', { duration: 0.7, ease: 'power3' }), py = gsap.quickTo(pk, 'y', { duration: 0.7, ease: 'power3' });
    $('.svc').addEventListener('pointermove', e => { px(innerWidth * 0.46 + (e.clientX - innerWidth / 2) * 0.06); py(e.clientY); }, { passive: true });
    $('.svc').addEventListener('pointerleave', () => pk.classList.remove('on'));
    $$('.svc li').forEach((li, k) => li.addEventListener('pointerenter', () => { pk.classList.add('on'); pi.forEach((im, j) => im.classList.toggle('on', j === k)); }));
    new IntersectionObserver((es, o) => es.forEach(x => { if (x.isIntersecting) { o.disconnect(); pi.forEach(i => i.loading = 'eager'); } }), { rootMargin: '600px' }).observe($('.svc'));

    /* magnetic buttons */
    $$('.mg').forEach(el => {
      const qx = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3' }), qy = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3' });
      el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); qx((e.clientX - r.left - r.width / 2) * 0.25); qy((e.clientY - r.top - r.height / 2) * 0.35); });
      el.addEventListener('pointerleave', () => { qx(0); qy(0); });
    });
  }
  addEventListener('load', () => ScrollTrigger.refresh());
  document.fonts.ready.then(() => ScrollTrigger.refresh());
}
}
