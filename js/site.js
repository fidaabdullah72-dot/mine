{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
const inClaude = window.self !== window.top || /claude\.ai|claudeusercontent/.test(location.hostname);
const hasG = !!(window.gsap && window.ScrollTrigger);
$('#yr').textContent = new Date().getFullYear();

/* ---------- smooth scroll ---------- */
let lenis = null;
if (hasG) gsap.registerPlugin(ScrollTrigger);
if (window.Lenis && hasG && !still) {
  lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.9, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
const scrollTo = (t) => lenis ? lenis.scrollTo(t, { offset: 0, duration: 1.4 }) : document.querySelector(t)?.scrollIntoView({ behavior: 'smooth' });
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const h = a.getAttribute('href'); if (h.length < 2 || !$(h)) return; e.preventDefault(); scrollTo(h);
}));

/* ---------- 4K stills: loaded for the card being pointed at or opened, so scrolling stays light ---------- */
const to4k = img => {
  if (!img || !img.dataset.hi) return;
  const n = new Image(); n.src = img.dataset.hi; delete img.dataset.hi;
  n.decode().then(() => { img.removeAttribute('srcset'); img.src = n.src; }).catch(() => {});
};
$$('.v').forEach(b => ['pointerenter', 'focus'].forEach(ev => b.addEventListener(ev, () => to4k(b.querySelector('.m img')), { once: true })));

/* the reveal mask hides cards from native lazy loading, so start their stills a screen early */
const near = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { near.unobserve(x.target); x.target.querySelector('img').loading = 'eager'; } }), { rootMargin: '1200px 0px' });
$$('.series li, #grid li').forEach(li => near.observe(li));

/* ---------- split text helper ---------- */
function split(el) {
  const walk = node => [...node.childNodes].forEach(n => {
    if (n.nodeType === 3) {
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(part => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.append(document.createTextNode(' ')); return; }
        const w = document.createElement('span'); w.className = 'w';
        [...part].forEach(c => { const s = document.createElement('span'); s.className = 'ch'; s.textContent = c; w.append(s); });
        frag.append(w);
      });
      n.replaceWith(frag);
    } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
  });
  walk(el);
  return el.querySelectorAll('.ch');
}

/* ---------- header: solid after hero, hides on scroll down ---------- */
const hdr = $('header'), hero = $('#hero');
let lastY = 0;
const onScroll = y => {
  hdr.classList.toggle('sc', y > hero.offsetHeight - 80);
  hdr.classList.toggle('hid', y > lastY && y > 300 && !pv.classList.contains('open'));
  lastY = y;
};
if (lenis) lenis.on('scroll', e => onScroll(e.scroll)); else addEventListener('scroll', () => onScroll(scrollY), { passive: true });

/* ---------- player (expands from the clicked video) ---------- */
const pv = $('#pv'), box = $('#pvb');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let lastBtn = null, ghost = null;
function target(wide) {
  const H = Math.min(innerHeight * 0.86, 960);
  if (wide) { const w = Math.min(innerWidth * 0.92, 1400); return { w, h: w * 9 / 16 }; }
  const w = Math.min(H * 9 / 16, innerWidth - 32); return { w, h: w * 16 / 9 };
}
function open(b) {
  lastBtn = b;
  const id = encodeURIComponent(b.dataset.id), t = b.dataset.t, wide = !!b.dataset.wide;
  const { w, h } = target(wide);
  box.style.width = w + 'px'; box.style.height = h + 'px'; box.style.aspectRatio = 'auto';
  $('#pvt').textContent = t;
  const img = b.querySelector('img');
  box.innerHTML = inClaude
    ? `<div class="out">${img ? `<img src="${esc(img.currentSrc || img.src)}" alt="">` : ''}<p>${esc(t)}</p><a href="https://drive.google.com/file/d/${id}/view" target="_blank" rel="noopener">Watch on Google Drive</a></div>`
    : `${img ? `<img class="wait" src="${esc(img.currentSrc || img.src)}" alt="">` : ''}<iframe src="https://drive.google.com/file/d/${id}/preview" allow="autoplay; fullscreen" allowfullscreen title="${esc(t)}"></iframe>`;
  const fr = box.querySelector('iframe'); if (fr) fr.addEventListener('load', () => setTimeout(() => fr.classList.add('on'), 1800), { once: true });
  lenis && lenis.stop(); document.body.style.overflow = 'hidden';
  const src = b.querySelector('.m');
  if (hasG && !still && src && img) {
    const r = src.getBoundingClientRect();
    ghost = document.createElement('div'); ghost.className = 'fl';
    ghost.innerHTML = `<img src="${esc(img.currentSrc || img.src)}" alt="">`;
    Object.assign(ghost.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    document.body.append(ghost);
    gsap.set(box, { opacity: 0 });
    pv.classList.add('open');
    gsap.to(ghost, { left: (innerWidth - w) / 2, top: (innerHeight - h) / 2 + 20, width: w, height: h, borderRadius: 8, duration: 0.9, ease: 'expo.inOut',
      onComplete: () => gsap.to(box, { opacity: 1, duration: 0.4, onComplete: () => { ghost && ghost.remove(); ghost = null; } }) });
  } else { pv.classList.add('open'); gsap && gsap.set && gsap.set(box, { opacity: 1 }); }
  $('#pvx').focus({ preventScroll: true });
}
function close() {
  pv.classList.remove('open'); document.body.style.overflow = ''; lenis && lenis.start();
  if (ghost) { ghost.remove(); ghost = null; }
  setTimeout(() => { if (!pv.classList.contains('open')) box.innerHTML = ''; }, 450);
  lastBtn && lastBtn.focus({ preventScroll: true });
}
$$('.v').forEach(b => b.addEventListener('click', () => open(b)));
$('#pvx').addEventListener('click', close);
pv.addEventListener('click', e => { if (e.target === pv) close(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && pv.classList.contains('open')) close(); });

/* ---------- filters ---------- */
const fb = $$('.flt button'), items = $$('#grid li');
fb.forEach(b => b.addEventListener('click', () => {
  fb.forEach(x => x.setAttribute('aria-pressed', x === b));
  items.forEach(li => li.classList.toggle('off', b.dataset.f !== 'all' && li.dataset.c !== b.dataset.f));
  if (hasG && !still) gsap.fromTo(items.filter(li => !li.classList.contains('off')), { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.05, ease: 'expo.out' });
  hasG && ScrollTrigger.refresh();
}));

/* ---------- reduced motion or no GSAP: show everything, done ---------- */
if (!hasG || still) { const p = $('#pre'); if (p) p.remove(); document.documentElement.classList.add('no-g'); }
else {
  /* ---------- intro: preloader with real progress, then hero ---------- */
  const heroChars = split($('.hero h1'));
  $$('.hero .ln').forEach(l => l.style.overflow = 'visible');
  gsap.set(heroChars, { yPercent: 115 });
  gsap.set(['.hmeta', '.hb > *'], { opacity: 0, y: 20 }); gsap.set('header', { opacity: 0 });
  gsap.set('#wall', { scale: 1.35, opacity: 0 });

  const pct = $('#pct'), bar = $('#bar');
  const imgs = $$('#wall img').slice(0, 12);
  let done = 0; const total = imgs.length + 1;
  const prog = { v: 0 };
  const tick = () => { done++; gsap.to(prog, { v: done / total, duration: 0.5, ease: 'power2.out', overwrite: true,
    onUpdate: () => { pct.textContent = Math.round(prog.v * 100); bar.style.transform = `scaleX(${prog.v})`; } }); };
  imgs.forEach(i => (i.complete ? tick() : (i.addEventListener('load', tick, { once: true }), i.addEventListener('error', tick, { once: true }))));
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(tick);
  lenis && lenis.stop();
  const ready = new Promise(r => { const iv = setInterval(() => { if (done >= total) { clearInterval(iv); r(); } }, 60); setTimeout(() => { clearInterval(iv); r(); }, 3500); });
  ready.then(() => {
    pct.textContent = 100; bar.style.transform = 'scaleX(1)';
    const tl = gsap.timeline({ delay: 0.25, onComplete: () => { $('#pre').remove(); lenis && lenis.start(); } });
    tl.to('#pre .in', { y: -40, opacity: 0, duration: 0.6, ease: 'power3.in' })
      .to('#pre', { clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'expo.inOut' }, '-=0.1')
      .to('#wall', { scale: 1, opacity: 1, duration: 2.2, ease: 'expo.out' }, '-=0.7')
      .to(heroChars, { yPercent: 0, duration: 1.2, ease: 'expo.out', stagger: 0.035 }, '-=1.9')
      .to(['.hmeta', '.hb > *'], { opacity: 1, y: 0, duration: 1, ease: 'expo.out', stagger: 0.08 }, '-=0.9')
      .to('header', { opacity: 1, duration: 1, ease: 'power2.out' }, '<');
  });

  /* ---------- hero: mouse parallax + scroll push ---------- */
  const wallWrap = $('.wall');
  if (fine) {
    const qx = gsap.quickTo(wallWrap, 'x', { duration: 1.4, ease: 'power3' }), qy = gsap.quickTo(wallWrap, 'y', { duration: 1.4, ease: 'power3' });
    hero.addEventListener('pointermove', e => { qx((e.clientX / innerWidth - 0.5) * -50); qy((e.clientY / innerHeight - 0.5) * -36); });
  }
  gsap.to('.hc', { yPercent: -30, opacity: 0, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('#wall', { yPercent: 12, ease: 'none', immediateRender: false, scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });

  /* ---------- headings: characters rise in ---------- */
  $$('.hd h2, .film h3, .ct h2').forEach(h => {
    const chars = split(h);
    gsap.from(chars, { yPercent: 115, duration: 1.1, ease: 'expo.out', stagger: 0.022, scrollTrigger: { trigger: h, start: 'top 88%' } });
  });
  $$('.hd p, .film p, .film .v, .flt, .mail, .cl > div').forEach(el =>
    gsap.from(el, { opacity: 0, y: 30, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%' } }));

  /* ---------- video cards: cinematic wipe + zoom ---------- */
  gsap.set('.series .m, #grid .m', { clipPath: 'inset(100% 0 0 0)' });
  ScrollTrigger.batch('.series li, #grid li', {
    start: 'top 90%', once: true,
    onEnter: els => {
      gsap.fromTo(els.map(e => e.querySelector('.m')), { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1.3, ease: 'expo.out', stagger: 0.08 });
      gsap.fromTo(els.map(e => e.querySelector('.m img')), { scale: 1.35 }, { scale: 1.001, duration: 1.8, ease: 'expo.out', stagger: 0.08, clearProps: 'transform', onComplete() { this.targets().forEach(i => i.parentNode.classList.add('rd')); } });
      gsap.fromTo(els.map(e => e.querySelector('.cap')), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 1, ease: 'expo.out', stagger: 0.08, delay: 0.3 });
    }
  });
  /* series parallax */
  if (innerWidth > 640) $$('.series li').forEach((li, i) => gsap.to(li, { y: [-60, 50, -20][i], ease: 'none', scrollTrigger: { trigger: '.series', start: 'top bottom', end: 'bottom top', scrub: true } }));

  /* ---------- services & process ---------- */
  $$('.svc li').forEach(li => {
    gsap.from(li.children, { opacity: 0, y: 30, duration: 1, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: li, start: 'top 90%' } });
  });
  gsap.from('.steps li', { opacity: 0, y: 40, duration: 1.1, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: '.steps', start: 'top 88%' } });

  /* ---------- marquee reacts to scroll speed ---------- */
  const mq = $('.mq div');
  if (mq) {
    mq.style.animation = 'none';
    let x = 0, dir = 1, boost = 0;
    if (lenis) lenis.on('scroll', e => { dir = e.direction || dir; boost = Math.min(Math.abs(e.velocity) * 0.6, 30); });
    gsap.ticker.add((t, dt) => {
      const half = mq.scrollWidth / 2; if (!half) return;
      boost *= 0.92;
      x -= (0.6 + boost * 0.4) * dir * (dt / 16.67);
      if (x <= -half) x += half; if (x > 0) x -= half;
      mq.style.transform = `translate3d(${x}px,0,0)`;
    });
  }

  /* ---------- magnetic buttons ---------- */
  if (fine) $$('.mg').forEach(el => {
    const qx = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3' }), qy = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3' });
    el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); qx((e.clientX - r.left - r.width / 2) * 0.35); qy((e.clientY - r.top - r.height / 2) * 0.35); });
    el.addEventListener('pointerleave', () => { qx(0); qy(0); });
  });

  /* ---------- cursor with Play label ---------- */
  const cur = $('#cur');
  if (fine && cur) {
    document.documentElement.classList.add('cur-on');
    const cx = gsap.quickTo(cur, 'x', { duration: 0.35, ease: 'power3' }), cy = gsap.quickTo(cur, 'y', { duration: 0.35, ease: 'power3' });
    addEventListener('pointermove', e => { cx(e.clientX); cy(e.clientY); }, { passive: true });
    $$('.v .m').forEach(m => {
      m.addEventListener('pointerenter', () => { cur.classList.add('big'); gsap.to(cur, { width: 84, height: 84, marginLeft: -42, marginTop: -42, duration: 0.45, ease: 'expo.out' }); });
      m.addEventListener('pointerleave', () => { cur.classList.remove('big'); gsap.to(cur, { width: 10, height: 10, marginLeft: -5, marginTop: -5, duration: 0.45, ease: 'expo.out' }); });
    });
  }

  /* ---------- gentle 3D tilt on cards ---------- */
  if (fine) $$('.grid .m, .series .m').forEach(m => {
    const rx = gsap.quickTo(m, 'rotationX', { duration: 0.8, ease: 'power3' }), ry = gsap.quickTo(m, 'rotationY', { duration: 0.8, ease: 'power3' });
    gsap.set(m, { transformPerspective: 900 });
    m.addEventListener('pointermove', e => { const r = m.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - 0.5) * 10); rx(-((e.clientY - r.top) / r.height - 0.5) * 10); });
    m.addEventListener('pointerleave', () => { rx(0); ry(0); });
  });

  addEventListener('load', () => ScrollTrigger.refresh());
}
}
