/* HILEDUVET — motion & behaviour
   GSAP 3.13 + ScrollTrigger + ScrollSmoother, loaded locally from assets/js/vendor/ */
(() => {
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  if (!hasGsap) root.classList.add('no-gsap');
  if (reduce) root.classList.add('no-motion');

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp01 = v => Math.max(0, Math.min(1, v));

  /* ================= i18n ================= */
  const dict = window.I18N || {};
  let lang = 'ro';
  try { lang = localStorage.getItem('hileduvet-lang') || 'ro'; } catch (e) {}
  if (!dict[lang]) lang = 'ro';

  let currentSlot = 0;
  let currentStep = 0;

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
    renderChips();
    renderReviews();
    updateStatus();
    try { localStorage.setItem('hileduvet-lang', l); } catch (e) {}
    if (hasGsap && booted) ScrollTrigger.refresh();
  }

  function moveThumb(animate) {
    const btn = $(`.lang button[data-lang="${lang}"]`);
    const thumb = $('.lang__thumb');
    if (!btn || !thumb) return;
    const x = btn.offsetLeft - 3;
    if (hasGsap && animate && !reduce) gsap.to(thumb, { x, duration: 0.45, ease: 'back.out(1.4)', overwrite: true });
    else if (hasGsap) gsap.set(thumb, { x });
    else thumb.style.transform = `translateX(${x}px)`;
  }
  $$('.lang button').forEach(b => b.addEventListener('click', () => applyLang(b.dataset.lang, true)));

  /* ================= leaf shadow on the wall ================= */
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
        const t = i / n, px = len * t, py = curve * 1.6 * t * t;
        const l = 95 * Math.sin(Math.PI * t) + 18;
        [-1, 1].forEach(side => {
          const leaf = document.createElementNS(NS, 'ellipse');
          leaf.setAttribute('cx', px); leaf.setAttribute('cy', py);
          leaf.setAttribute('rx', l / 2); leaf.setAttribute('ry', 6);
          leaf.setAttribute('fill', '#3a2a18');
          leaf.setAttribute('transform', `rotate(${side * (58 - t * 18)} ${px} ${py}) translate(${l / 2.1} 0)`);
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

  /* ================= welcome story (doctor) ================= */
  const steps = $$('.story__step'), stepBtns = $$('#storyBar button');

  function renderChips() {
    const host = $('#chips'); if (!host) return;
    const d = dict[lang];
    host.innerHTML = [1, 2, 3, 4, 5, 6].map(i => `<span>${d['svc.' + i + 't']}</span>`).join('');
  }

  function setStep(i) {
    if (i === currentStep) return;
    const dir = i > currentStep ? 1 : -1;
    const from = steps[currentStep], to = steps[i];
    currentStep = i;
    stepBtns.forEach((b, k) => b.classList.toggle('is-on', k === i));
    if (!hasGsap || reduce) {
      steps.forEach((s, k) => s.classList.toggle('is-on', k === i));
      return;
    }
    gsap.killTweensOf([from, to]);
    gsap.to(from, { autoAlpha: 0, y: -24 * dir, duration: 0.35, ease: 'power2.in', onComplete: () => from.classList.remove('is-on') });
    to.classList.add('is-on');
    gsap.fromTo(to, { autoAlpha: 0, y: 30 * dir }, { autoAlpha: 1, y: 0, duration: 0.8, delay: 0.15, ease: 'expo.out' });
    gsap.fromTo(to.children, { y: 18 * dir, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, delay: 0.2, ease: 'expo.out', stagger: 0.06 });
  }

  /* ================= "A day at the clinic" ================= */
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
      dayImgs.forEach(im => { im.style.clipPath = 'inset(100% 0 0 0)'; });
      img.style.clipPath = 'inset(0 0 0 0)';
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

  /* ================= reviews ================= */
  const STAR = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"/></svg>';
  const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function renderReviews() {
    const track = $('#revTrack'), note = $('#revNote');
    if (!track) return;
    const list = window.REVIEWS || [];
    track.innerHTML = list.map(r => {
      const text = typeof r.text === 'string' ? r.text : (r.text[lang] || r.text.ro || '');
      return `<article class="rev">
        <div class="rev__stars" aria-label="${r.stars}/5">${STAR.repeat(Math.max(0, Math.min(5, r.stars | 0)))}</div>
        <blockquote>${esc(text)}</blockquote>
        <footer><b>${esc(r.name)}</b><span>${esc(r.source || '')}</span></footer>
      </article>`;
    }).join('');
    note.textContent = list.some(r => r.sample) ? dict[lang]['rev.sample'] : '';
  }
  const revStep = dir => {
    const track = $('#revTrack'), card = $('.rev', track);
    if (!card) return;
    track.scrollBy({ left: dir * (card.offsetWidth + 24), behavior: reduce ? 'auto' : 'smooth' });
  };
  $('#revPrev')?.addEventListener('click', () => revStep(-1));
  $('#revNext')?.addEventListener('click', () => revStep(1));
  $('#revTrack')?.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); revStep(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); revStep(-1); }
  });

  /* ================= opening hours status (Romania time) ================= */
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
      const t = hour + min / 60;
      if (today && t >= +tr.dataset.open && t < +tr.dataset.close) { open = true; until = tr.dataset.close + ':00'; }
    });
    const d = dict[lang];
    st.classList.toggle('is-open', open);
    txt.textContent = open ? d['pr.open'].replace('{t}', until) : d['pr.closed'];
  }

  /* ================= boot ================= */
  let booted = false;
  renderSlotText(0);
  applyLang(lang, false);
  window.addEventListener('resize', () => moveThumb(false));
  const yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();

  const clickables = () => {
    stepBtns.forEach((b, k) => b.addEventListener('click', () => {
      if (welcomeST) scrollToY(welcomeST.start + (welcomeST.end - welcomeST.start) * ((k + 0.5) / 3));
      else setStep(k);
    }));
    labels.forEach((l, k) => {
      l.style.cursor = 'pointer';
      l.addEventListener('click', () => {
        if (dayST) scrollToY(dayST.start + (dayST.end - dayST.start) * (k / (SLOTS.length - 1)) + 1);
        else setSlot(k, true);
      });
    });
  };

  let smoother = null, welcomeST = null, dayST = null;
  const scrollToY = y => {
    if (smoother) smoother.scrollTo(y, true);
    else window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  };

  if (!hasGsap) { clickables(); return; }

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  if (!reduce && window.ScrollSmoother) {
    gsap.registerPlugin(ScrollSmoother);
    smoother = ScrollSmoother.create({
      wrapper: '#smooth-wrapper',
      content: '#smooth-content',
      smooth: 1.2,
      effects: true,
      smoothTouch: 0.1
    });
  }

  const goTo = target => {
    if (smoother) smoother.scrollTo(target, true, 'top top');
    else { const el = $(target); if (el) el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }
  };
  $$('[data-goto]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); goTo(a.dataset.goto); }));

  /* ---------- HERO: doors open → interior → meadow ----------
     Every tween states its start AND end values (fromTo), so scrubbing all the way
     back to the top always lands on exactly the same first frame. Nothing else
     animates the same properties, so nothing can fight the scroll timeline. */
  if (!reduce) {
    // page-load entrance: only on inner elements the scroll timeline never touches
    gsap.from(['#copyL > *', '#copyR > *'], { y: 30, opacity: 0, duration: 1.4, ease: 'expo.out', stagger: 0.08, delay: 0.15, clearProps: 'transform,opacity' });
    gsap.from('.doorway', { y: 24, opacity: 0, duration: 1.6, ease: 'expo.out', clearProps: 'transform,opacity' });

    const tl = gsap.timeline({
      defaults: { ease: 'none', immediateRender: false },
      scrollTrigger: { trigger: '#hero', start: 'top top', end: '+=480%', scrub: 1, pin: true }
    });
    tl.fromTo('#cue', { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.4 }, 0)
      .fromTo('#doorL', { rotateY: 0, '--shade': 0 }, { rotateY: -112, '--shade': 0.55, duration: 2.4, ease: 'power2.inOut' }, 0)
      .fromTo('#doorR', { rotateY: 0, '--shade': 0 }, { rotateY: 112, '--shade': 0.55, duration: 2.4, ease: 'power2.inOut' }, 0)
      .fromTo('#copyL', { x: 0, autoAlpha: 1 }, { x: -140, autoAlpha: 0, duration: 1.6, ease: 'power1.in' }, 0.25)
      .fromTo('#copyR', { x: 0, autoAlpha: 1 }, { x: 140, autoAlpha: 0, duration: 1.6, ease: 'power1.in' }, 0.25)
      .fromTo('#leafShadow', { opacity: 0.38 }, { opacity: 0, duration: 1.5 }, 1.5)
      .fromTo('#interior img', { scale: 1.4 }, { scale: 1, duration: 3.2, ease: 'power2.inOut', immediateRender: true }, 1.2)
      .fromTo('#wall', { scale: 1 }, { scale: 8, duration: 3, ease: 'power3.in' }, 1.4)
      .fromTo('#wall', { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.35 }, 4.05)
      .fromTo('#cap1', { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 1, ease: 'power2.out', immediateRender: true }, 4.3)
      .fromTo('#cap1', { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: -50, duration: 0.8, ease: 'power1.in' }, 6.1)
      .fromTo('#interior img', { scale: 1 }, { scale: 1.2, duration: 2.6, ease: 'power2.in' }, 6.1)
      .fromTo('#meadow', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, immediateRender: true }, 6.3)
      .fromTo('#meadow', { clipPath: 'inset(32% 34% 30% 34% round 6px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 2.4, ease: 'power2.inOut', immediateRender: true }, 6.5)
      .fromTo('#meadow img', { scale: 1.45 }, { scale: 1, duration: 2.8, ease: 'power2.out', immediateRender: true }, 6.5)
      .fromTo('#cap2', { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 1, ease: 'power2.out', immediateRender: true }, 8.4)
      .to({}, { duration: 1 });

    // gentle pointer parallax on the leaf shadows (x/y only — the timeline owns opacity)
    const qx = gsap.quickTo('#leafShadow', 'x', { duration: 1.2, ease: 'power3' });
    const qy = gsap.quickTo('#leafShadow', 'y', { duration: 1.2, ease: 'power3' });
    window.addEventListener('pointermove', e => {
      qx((e.clientX / innerWidth - 0.5) * -24);
      qy((e.clientY / innerHeight - 0.5) * -14);
    }, { passive: true });
  } else {
    gsap.set('#cue', { autoAlpha: 0 });
  }

  /* ---------- WELCOME: pinned, three-step story about the doctor ---------- */
  if (!reduce) {
    welcomeST = ScrollTrigger.create({
      trigger: '#bun-venit', start: 'top top', end: '+=240%', pin: true,
      onUpdate(self) {
        const p = self.progress;
        stepBtns.forEach((b, k) => gsap.set($('i', b), { scaleX: clamp01(p * 3 - k) }));
        setStep(Math.min(2, Math.floor(p * 3)));
      }
    });
    gsap.fromTo('#docImg', { scale: 1.18 }, {
      scale: 1, ease: 'none', immediateRender: true,
      scrollTrigger: { trigger: '#bun-venit', start: 'top bottom', end: () => welcomeST.end, scrub: true }
    });
    gsap.fromTo(['.doc', '.story'], { y: 60, opacity: 0 }, {
      y: 0, opacity: 1, duration: 1.2, ease: 'expo.out', stagger: 0.12, immediateRender: true,
      scrollTrigger: { trigger: '#bun-venit', start: 'top 75%', toggleActions: 'play none none reverse' }
    });
  }

  /* ---------- DAY: pinned clock scrubbing 10:00 → 20:00 ---------- */
  if (!reduce) {
    dayST = ScrollTrigger.create({
      trigger: '#zi', start: 'top top', end: '+=420%', pin: true,
      onUpdate(self) {
        const p = self.progress;
        gsap.set('#scrubFill', { scaleX: p });
        gsap.set('#scrubDot', { left: (p * 100) + '%' });
        setSlot(Math.round(p * (SLOTS.length - 1)));
      }
    });
  }

  clickables();

  /* ---------- reveals ---------- */
  if (!reduce) {
    ScrollTrigger.batch('.rv', {
      start: 'top 88%', once: true,
      onEnter: batch => gsap.to(batch, { opacity: 1, y: 0, duration: 1.2, ease: 'expo.out', stagger: 0.09, overwrite: true })
    });
    $$('.g-item').forEach((item, i) => ScrollTrigger.create({
      trigger: item, start: 'top 85%', once: true,
      onEnter: () => setTimeout(() => item.classList.add('is-in'), (i % 2) * 120)
    }));
    $$('.svc').forEach((svc, i) => {
      gsap.fromTo($('.svc__block', svc), { xPercent: i % 2 ? -40 : 40, opacity: 0 }, {
        xPercent: 0, opacity: 1, duration: 1.4, ease: 'expo.out',
        scrollTrigger: { trigger: svc, start: 'top 80%', once: true }
      });
      gsap.fromTo($('.svc__img', svc), { clipPath: 'inset(12% 12% 12% 12% round 4px)' }, {
        clipPath: 'inset(0% 0% 0% 0% round 4px)', duration: 1.6, ease: 'expo.out',
        scrollTrigger: { trigger: svc, start: 'top 82%', once: true }
      });
    });
    gsap.fromTo('.care', { backgroundColor: '#2A4C43' }, {
      backgroundColor: '#1E3B34', ease: 'none',
      scrollTrigger: { trigger: '.care', start: 'top bottom', end: 'top 30%', scrub: true }
    });
  } else {
    $$('.g-item').forEach(i => i.classList.add('is-in'));
  }

  booted = true;
  window.addEventListener('load', () => ScrollTrigger.refresh());
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
  setInterval(updateStatus, 60000);
})();
