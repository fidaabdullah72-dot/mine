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
let lastBtn = null, fly = null;
function open(b) {
  lastBtn = b;
  const img = b.classList.contains('feed') ? b.querySelectorAll('img')[+b.dataset.i || 0] : b.querySelector('.m img');
  const d = b.classList.contains('feed') ? img.dataset : b.dataset;
  const wide = !!d.wide, id = encodeURIComponent(d.id);
  const h = wide ? Math.min(innerWidth * 0.92, 1400, (innerHeight - 100) * 16 / 9) * 9 / 16 : Math.min(innerHeight * 0.86, 960, (innerWidth - 32) * 16 / 9);
  const w = wide ? h * 16 / 9 : h * 9 / 16;
  box.style.width = w + 'px'; box.style.height = h + 'px';
  $('#pvt').textContent = d.t;
  const src = img && esc(img.currentSrc || img.src);
  box.innerHTML = `${img ? `<img class="wait" src="${src}" alt="">` : ''}<iframe src="https://drive.google.com/file/d/${id}/preview" allow="autoplay; fullscreen" allowfullscreen title="${esc(d.t)}"></iframe>`;
  const fr = box.querySelector('iframe');
  fr.addEventListener('load', () => setTimeout(() => fr.classList.add('on'), 1800), { once: true });
  lenis && lenis.stop(); document.body.style.overflow = 'hidden';
  pv.classList.add('open');
  if (move && img) {
    const r = b.querySelector('.m').getBoundingClientRect();
    const end = { left: (innerWidth - w) / 2, top: 68 + (innerHeight - 92 - h) / 2 };
    fly = document.createElement('div'); fly.className = 'fly'; fly.innerHTML = `<img src="${src}" alt="">`;
    document.body.append(fly);
    gsap.set(box, { opacity: 0 });
    gsap.fromTo(fly, { left: r.left, top: r.top, width: r.width, height: r.height }, { ...end, width: w, height: h, duration: 0.85, ease: 'expo.inOut',
      onComplete: () => { gsap.set(box, { opacity: 1 }); fly && fly.remove(); fly = null; } });
  } else box.style.opacity = 1;
  $('#pvx').focus({ preventScroll: true });
}
function close() {
  pv.classList.remove('open'); document.body.style.overflow = ''; lenis && lenis.start();
  if (fly) { gsap.killTweensOf(fly); fly.remove(); fly = null; }
  setTimeout(() => { if (!pv.classList.contains('open')) box.innerHTML = ''; }, 450);
  lastBtn && lastBtn.focus({ preventScroll: true });
}
$$('.v').forEach(b => b.addEventListener('click', () => open(b)));
$('#pvx').addEventListener('click', close);
pv.addEventListener('click', e => { if (e.target === pv) close(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && pv.classList.contains('open')) close(); });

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
  gsap.set(phones, { yPercent: 130 });
  gsap.set(['.hi', '.hc', 'header'], { opacity: 0 });
  lenis && lenis.stop();
  const imgs = $$('.hero .strip img:first-child'), prog = { v: 0 };
  let done = 0; const total = imgs.length + 1;
  const tick = () => gsap.to(prog, { v: ++done / total * 100, duration: 0.5, overwrite: true, onUpdate: () => { pct.textContent = Math.round(prog.v); } });
  const ready = Promise.all([...imgs.map(i => i.decode().catch(() => {}).then(tick)), document.fonts.ready.then(tick)]);
  Promise.race([ready, new Promise(r => setTimeout(r, 3000))]).then(() => {
    gsap.timeline({ delay: 0.35, onComplete: () => { $('#pre').remove(); lenis && !pv.classList.contains('open') && lenis.start(); feed(); } })
      .set(pct, { textContent: 100 })
      .to('#pre', { clipPath: 'inset(0 0 100% 0)', duration: 0.9, ease: 'expo.inOut' })
      .to(words, { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.06 }, '-=0.45')
      .to(phones, { yPercent: 0, duration: 1.3, ease: 'expo.out', stagger: 0.1 }, '<0.05')
      .to(['.hi', '.hc', 'header'], { opacity: 1, duration: 0.6 }, '-=0.8');
  });

  /* ---------- hero phones swipe through videos like a feed ---------- */
  let heroOn = true;
  new IntersectionObserver(([x]) => { heroOn = x.isIntersecting; root.style.setProperty('--run', heroOn ? 'running' : 'paused'); }).observe(hero);
  function feed() {
    $$('.feed').forEach((b, k) => {
      const st = b.querySelector('.strip'), n = st.children.length;
      const last = st.firstElementChild.cloneNode(); st.append(last);
      let i = 0;
      setTimeout(() => setInterval(() => {
        if (!heroOn || document.hidden || pv.classList.contains('open') || b.matches(':hover')) return;
        i++; b.dataset.i = i % n;
        gsap.to(st, { yPercent: -100 * i, duration: 0.8, ease: 'expo.inOut', onComplete: () => { if (i === n) { i = 0; gsap.set(st, { yPercent: 0 }); } } });
      }, 3900), k * 1300);
    });
  }

  /* ---------- hero depth: mouse parallax and scroll ---------- */
  if (fine) {
    const layers = [['.hm', 34], ['.hl', 18], ['.hr', 18], ['.hero h1', -12]].map(([s, d]) => [gsap.quickTo(s, 'x', { duration: 1.1, ease: 'power3' }), gsap.quickTo(s, 'y', { duration: 1.1, ease: 'power3' }), d]);
    hero.addEventListener('pointermove', e => { const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5; layers.forEach(([qx, qy, d]) => { qx(x * d); qy(y * d); }); }, { passive: true });
  }
  const out = { ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } };
  $$('.hw').forEach((w, i) => gsap.to(w, { xPercent: i % 2 ? 22 : -22, ...out }));

  /* ---------- headings ---------- */
  $$('.sp').forEach(h => gsap.from(split(h), { yPercent: 110, duration: 1, ease: 'expo.out', stagger: 0.02, scrollTrigger: { trigger: h, start: 'top 90%' } }));

  /* ---------- featured panels: each one slides over the last ---------- */
  const pn = $$('.pn');
  pn.forEach((p, i) => {
    const l = p.querySelectorAll('.l');
    gsap.fromTo(l, { xPercent: k => (k ? 12 : -12) }, { xPercent: 0, ease: 'none', scrollTrigger: { trigger: p, start: 'top bottom', end: 'top top', scrub: true } });
    gsap.from(p.querySelector('.bz'), { yPercent: 35, rotation: i % 2 ? -9 : 9, ease: 'none', scrollTrigger: { trigger: p, start: 'top bottom', end: 'top top', scrub: true } });
    if (pn[i + 1]) gsap.timeline({ defaults: { ease: 'none', duration: 1 }, scrollTrigger: { trigger: pn[i + 1], start: 'top bottom', end: 'top top', scrub: true } })
      .to(p.querySelector('.pi'), { scale: 0.93 }, 0).to(p.querySelector('.dm'), { opacity: 0.6 }, 0);
  });

  /* ---------- gallery: pinned and sideways on desktop ---------- */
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
    return () => { gal = null; trk.removeEventListener('focusin', foc); swipe(); };
  });
  mm.add('(max-width:900px)', () => { gal = null; swipe(); });

  /* ---------- services, process ---------- */
  $$('.svc li').forEach(li => gsap.from(li, { opacity: 0, y: 36, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: li, start: 'top 92%' } }));
  gsap.from('.how li', { opacity: 0, y: 40, duration: 0.9, ease: 'expo.out', stagger: 0.09, scrollTrigger: { trigger: '.how ol li', start: 'top 92%' } });

  if (fine) {
    /* still that follows the cursor over the services list */
    const pk = $('#pk'), pi = $$('#pk img'), px = gsap.quickTo(pk, 'x', { duration: 0.7, ease: 'power3' }), py = gsap.quickTo(pk, 'y', { duration: 0.7, ease: 'power3' });
    const pr = gsap.quickTo(pk, 'rotation', { duration: 0.7, ease: 'power3' });
    $('.svc').addEventListener('pointermove', e => { px(e.clientX + innerWidth * 0.02); py(e.clientY); pr(gsap.utils.clamp(-10, 10, e.movementX * 0.8)); }, { passive: true });
    $('.svc').addEventListener('pointerleave', () => pk.classList.remove('on'));
    $$('.svc li').forEach((li, k) => li.addEventListener('pointerenter', () => { pk.classList.add('on'); pi.forEach((im, j) => im.classList.toggle('on', j === k)); }));
    new IntersectionObserver((es, o) => es.forEach(x => { if (x.isIntersecting) { o.disconnect(); pi.forEach(i => i.loading = 'eager'); } }), { rootMargin: '600px' }).observe($('.svc'));

    /* magnetic buttons */
    $$('.mg').forEach(el => {
      const qx = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3' }), qy = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3' });
      el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); qx((e.clientX - r.left - r.width / 2) * 0.25); qy((e.clientY - r.top - r.height / 2) * 0.35); });
      el.addEventListener('pointerleave', () => { qx(0); qy(0); });
    });

    /* cursor */
    root.classList.add('cur-on');
    const cur = $('#cur'), cx = gsap.quickTo(cur, 'x', { duration: 0.3, ease: 'power3' }), cy = gsap.quickTo(cur, 'y', { duration: 0.3, ease: 'power3' });
    gsap.set(cur, { x: -100, y: -100 });
    addEventListener('pointermove', e => { cx(e.clientX); cy(e.clientY); }, { passive: true });
    $$('.v .m').forEach(m => { const b = m.closest('.v'); b.addEventListener('pointerenter', () => cur.classList.add('big')); b.addEventListener('pointerleave', () => cur.classList.remove('big')); });
    $$('#contact, .svc li').forEach(s => { s.addEventListener('pointerenter', () => cur.classList.add('dk')); s.addEventListener('pointerleave', () => cur.classList.remove('dk')); });
  }
  addEventListener('load', () => ScrollTrigger.refresh());
  document.fonts.ready.then(() => ScrollTrigger.refresh());
}
}
