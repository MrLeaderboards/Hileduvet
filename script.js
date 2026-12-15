/* HILEDUVET — motion & behaviour
   GSAP 3.13 + ScrollTrigger + ScrollSmoother (all free since 3.13) */
(() => {
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  if (!hasGsap) root.classList.add('no-gsap');
  if (reduce) root.classList.add('no-motion');

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------------- i18n ---------------- */
  const dict = window.I18N || {};
  let lang = 'ro';
  try { lang = localStorage.getItem('hileduvet-lang') || 'ro'; } catch (e) {}
  if (!dict[lang]) lang = 'ro';

  let currentSlot = 0;

  function applyLang(l, animate) {
    lang = l;
    const d = dict[l];
    root.lang = l;
    $$('[data-i18n],[data-i18n-html]').forEach(el => {
      const k = el.dataset.i18n || el.dataset.i18nHtml;
      if (d[k] != null) el.innerHTML = d[k];
    });
    $$('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === l)));
    moveThumb(animate);
    renderSlotText(currentSlot);
    updateStatus();
    try { localStorage.setItem('hileduvet-lang', l); } catch (e) {}
    if (hasGsap) ScrollTrigger.refresh();
  }

  function moveThumb(animate) {
    const btn = $(`.lang button[data-lang="${lang}"]`);
    const thumb = $('.lang__thumb');
    if (!btn || !thumb) return;
    const x = btn.offsetLeft - 3;
    if (hasGsap && animate && !reduce) gsap.to(thumb, { x, duration: 0.45, ease: 'back.out(1.4)', overwrite: true });
    else thumb.style.transform = `translateX(${x}px)`;
  }

  $$('.lang button').forEach(b => b.addEventListener('click', () => applyLang(b.dataset.lang, true)));

  /* ---------------- leaf shadow on the wall ---------------- */
  (function buildLeaves() {
    const host = $('#leafShadow');
    if (!host) return;
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 1000 700');
    svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    const frond = (x, y, len, ang, curve, scale) => {
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('transform', `translate(${x} ${y}) rotate(${ang}) scale(${scale})`);
      const stem = document.createElementNS(NS, 'path');
      stem.setAttribute('d', `M0 0 Q ${len / 2} ${curve} ${len} ${curve * 1.6}`);
      stem.setAttribute('stroke', '#3a2a18'); stem.setAttribute('stroke-width', '3'); stem.setAttribute('fill', 'none');
      g.appendChild(stem);
      const n = 22;
      for (let i = 2; i < n; i++) {
        const t = i / n;
        const px = len * t, py = (curve * 1.6) * t * t + 0;
        const l = 95 * Math.sin(Math.PI * t) + 18;
        [-1, 1].forEach(side => {
          const leaf = document.createElementNS(NS, 'ellipse');
          leaf.setAttribute('cx', px + side * 0); leaf.setAttribute('cy', py);
          leaf.setAttribute('rx', l / 2); leaf.setAttribute('ry', 6);
          leaf.setAttribute('fill', '#3a2a18');
          const a = side * (58 - t * 18) + ang * 0;
          leaf.setAttribute('transform', `rotate(${a} ${px} ${py}) translate(${l / 2.1} 0)`);
          g.appendChild(leaf);
        });
      }
      return g;
    };
    svg.appendChild(frond(-40, 40, 520, 18, 60, 1.1));
    svg.appendChild(frond(-60, 230, 460, -6, 50, .95));
    svg.appendChild(frond(1040, 20, 480, 160, -50, 1));
    svg.appendChild(frond(1060, 300, 380, 196, 40, .8));
    host.appendChild(svg);
    if (hasGsap && !reduce) {
      gsap.to(svg, { rotation: 1.2, x: 8, y: 4, transformOrigin: '50% 0%', duration: 7, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    }
  })();

  /* ---------------- "A day at the clinic" ---------------- */
  const SLOTS = ['10:00', '12:00', '14:00', '16:00', '18:00', '20:00'];
  const clockVal = $('#clockVal'), dayTitle = $('#dayTitle'), dayText = $('#dayText');
  const dayImgs = $$('#dayMedia img'), labels = $$('#scrubLabels span');
  let zTop = 2, clockTl = null;

  function renderSlotText(i) {
    const s = (dict[lang] && dict[lang].day && dict[lang].day[i]) || ['', ''];
    dayTitle.textContent = s[0];
    dayText.textContent = s[1];
  }

  function setSlot(i, instant) {
    if (i === currentSlot) return;
    const dir = i > currentSlot ? 1 : -1;
    currentSlot = i;
    labels.forEach((l, k) => l.classList.toggle('is-on', k === i));
    const img = dayImgs[i];
    img.style.zIndex = ++zTop;

    if (!hasGsap || instant || reduce) {
      clockVal.textContent = SLOTS[i];
      renderSlotText(i);
      dayImgs.forEach(im => { im.style.clipPath = 'inset(100% 0 0 0)'; im.classList.remove('is-on'); });
      img.style.clipPath = 'inset(0 0 0 0)';
      if (hasGsap && reduce) gsap.fromTo([img, dayTitle, dayText], { opacity: 0 }, { opacity: 1, duration: 0.35 });
      return;
    }

    if (clockTl) clockTl.kill();
    clockTl = gsap.timeline()
      .to([clockVal, dayTitle, dayText], { yPercent: -60 * dir, opacity: 0, duration: 0.22, ease: 'power2.in', stagger: 0.03 })
      .add(() => { clockVal.textContent = SLOTS[i]; renderSlotText(i); })
      .fromTo([clockVal, dayTitle, dayText], { yPercent: 60 * dir, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.6, ease: 'expo.out', stagger: 0.05 });

    gsap.fromTo(img,
      { clipPath: dir > 0 ? 'inset(100% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)', scale: 1.14 },
      { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 1.1, ease: 'expo.out', overwrite: true });
  }

  /* ---------------- opening hours status (Romania time) ---------------- */
  function updateStatus() {
    const st = $('#status'), txt = $('#statusText');
    if (!st) return;
    let day, hour, min;
    try {
      const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Bucharest', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
      const map = Object.fromEntries(parts.map(p => [p.type, p.value]));
      day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(map.weekday);
      hour = +map.hour; min = +map.minute;
    } catch (e) { const d = new Date(); day = d.getDay(); hour = d.getHours(); min = d.getMinutes(); }
    let open = false, until = '';
    $$('.hours tr').forEach(tr => {
      const today = tr.dataset.days.split(',').map(Number).includes(day);
      tr.classList.toggle('is-today', today);
      if (today) {
        const t = hour + min / 60;
        if (t >= +tr.dataset.open && t < +tr.dataset.close) { open = true; until = tr.dataset.close + ':00'; }
      }
    });
    const d = dict[lang];
    st.classList.toggle('is-open', open);
    txt.textContent = open ? d['pr.open'].replace('{t}', until) : d['pr.closed'];
  }

  /* ---------------- boot ---------------- */
  renderSlotText(0);
  applyLang(lang, false);
  window.addEventListener('resize', () => moveThumb(false));
  const yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();

  if (!hasGsap) {
    labels.forEach((l, k) => l.addEventListener('click', () => setSlot(k, true)));
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  let smoother = null;
  if (!reduce && window.ScrollSmoother) {
    gsap.registerPlugin(ScrollSmoother);
    smoother = ScrollSmoother.create({
      wrapper: '#smooth-wrapper',
      content: '#smooth-content',
      smooth: 1.25,
      effects: true,
      smoothTouch: 0.1,
      normalizeScroll: false
    });
  }

  const goTo = (target) => {
    if (smoother) smoother.scrollTo(target, true, 'top top');
    else { const el = typeof target === 'string' ? $(target) : null; if (el) el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); else window.scrollTo(0, target); }
  };
  $$('[data-goto]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); goTo(a.dataset.goto); }));

  /* HERO: the doors open, we walk through, then out to the meadow */
  if (!reduce) {
    gsap.set('#doorL', { rotateY: 0, '--shade': 0 });
    gsap.set('#doorR', { rotateY: 0, '--shade': 0 });

    // entrance
    gsap.from(['#copyL > *', '#copyR > *'], { y: 30, opacity: 0, duration: 1.4, ease: 'expo.out', stagger: 0.08, delay: 0.15 });
    gsap.from('#doorway', { y: 24, opacity: 0, duration: 1.6, ease: 'expo.out' });
    // a hint of the doors breathing open — tells you they move
    gsap.to(['#doorL', '#doorR'], { rotateY: (i) => (i ? 7 : -7), duration: 1.4, ease: 'power2.inOut', delay: 1.2, yoyo: true, repeat: 1 });

    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: '#hero', start: 'top top', end: '+=480%', scrub: 1, pin: true, anticipatePin: 1 }
    });
    tl.to('#cue', { autoAlpha: 0, duration: 0.4 }, 0)
      .to('#doorL', { rotateY: -112, '--shade': 0.55, duration: 2.4, ease: 'power2.inOut' }, 0)
      .to('#doorR', { rotateY: 112, '--shade': 0.55, duration: 2.4, ease: 'power2.inOut' }, 0)
      .to('#copyL', { x: -140, autoAlpha: 0, duration: 1.6, ease: 'power1.in' }, 0.25)
      .to('#copyR', { x: 140, autoAlpha: 0, duration: 1.6, ease: 'power1.in' }, 0.25)
      .to('#leafShadow', { opacity: 0, duration: 1.5 }, 1.5)
      .fromTo('#interior img', { scale: 1.4 }, { scale: 1, duration: 3.2, ease: 'power2.inOut' }, 1.2)
      .to('#wall', { scale: 8, duration: 3, ease: 'power3.in' }, 1.4)
      .to('#wall', { autoAlpha: 0, duration: 0.35 }, 4.05)
      .fromTo('#cap1', { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 1, ease: 'power2.out' }, 4.3)
      .to('#cap1', { autoAlpha: 0, y: -50, duration: 0.8, ease: 'power1.in' }, 6.1)
      .to('#interior img', { scale: 1.2, duration: 2.6, ease: 'power2.in' }, 6.1)
      .to('#meadow', { autoAlpha: 1, duration: 0.4 }, 6.3)
      .fromTo('#meadow', { clipPath: 'inset(32% 34% 30% 34% round 6px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 2.4, ease: 'power2.inOut' }, 6.5)
      .fromTo('#meadow img', { scale: 1.45 }, { scale: 1, duration: 2.8, ease: 'power2.out' }, 6.5)
      .fromTo('#cap2', { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 1, ease: 'power2.out' }, 8.4)
      .to({}, { duration: 1 });

    // gentle pointer parallax on the wall copy & shadows
    const qx = gsap.quickTo('#leafShadow', 'x', { duration: 1.2, ease: 'power3' });
    const qy = gsap.quickTo('#leafShadow', 'y', { duration: 1.2, ease: 'power3' });
    window.addEventListener('pointermove', e => {
      if (window.scrollY > window.innerHeight) return;
      qx((e.clientX / innerWidth - 0.5) * -24);
      qy((e.clientY / innerHeight - 0.5) * -14);
    }, { passive: true });
  } else {
    gsap.set('#cue', { autoAlpha: 0 });
  }

  /* DAY: pinned clock scrubbing 10:00 → 20:00 */
  let dayST = null;
  if (!reduce) {
    dayST = ScrollTrigger.create({
      trigger: '#zi', start: 'top top', end: '+=420%', pin: true, anticipatePin: 1,
      onUpdate(self) {
        const p = self.progress;
        gsap.set('#scrubFill', { scaleX: p });
        gsap.set('#scrubDot', { left: (p * 100) + '%' });
        setSlot(Math.round(p * (SLOTS.length - 1)));
      }
    });
    gsap.from('#zi .day__head > *', { y: 30, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '#zi', start: 'top 70%' } });
  }
  labels.forEach((l, k) => {
    l.style.cursor = 'pointer';
    l.addEventListener('click', () => {
      if (dayST) {
        const y = dayST.start + (dayST.end - dayST.start) * (k / (SLOTS.length - 1));
        if (smoother) smoother.scrollTo(y + 1, true); else window.scrollTo({ top: y + 1, behavior: 'smooth' });
      } else setSlot(k, true);
    });
  });

  /* Reveals */
  if (!reduce) {
    ScrollTrigger.batch('.rv', {
      start: 'top 88%', once: true,
      onEnter: batch => gsap.to(batch, { opacity: 1, y: 0, duration: 1.2, ease: 'expo.out', stagger: 0.09, overwrite: true })
    });
    $$('.g-item').forEach((item, i) => ScrollTrigger.create({
      trigger: item, start: 'top 85%', once: true,
      onEnter: () => setTimeout(() => item.classList.add('is-in'), i % 2 * 120)
    }));
    // service colour blocks slide in from the side
    $$('.svc').forEach((svc, i) => {
      gsap.from($('.svc__block', svc), {
        xPercent: i % 2 ? -40 : 40, opacity: 0, duration: 1.4, ease: 'expo.out',
        scrollTrigger: { trigger: svc, start: 'top 80%' }
      });
      gsap.from($('.svc__img', svc), {
        clipPath: 'inset(12% 12% 12% 12% round 4px)', duration: 1.6, ease: 'expo.out',
        scrollTrigger: { trigger: svc, start: 'top 82%' }
      });
    });
    // care section: background deepens as you enter
    gsap.fromTo('.care', { backgroundColor: '#2A4C43' }, {
      backgroundColor: '#1E3B34', ease: 'none',
      scrollTrigger: { trigger: '.care', start: 'top bottom', end: 'top 30%', scrub: true }
    });
  } else {
    $$('.g-item').forEach(i => i.classList.add('is-in'));
  }

  window.addEventListener('load', () => ScrollTrigger.refresh());
  setInterval(updateStatus, 60000);
})();
