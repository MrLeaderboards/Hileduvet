/* HILEDUVET — motion & behaviour
   GSAP 3.13 + ScrollTrigger + ScrollSmoother, loaded locally from js/vendor/ */
(() => {
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  if (!hasGsap) root.classList.add('no-gsap');
  if (reduce) root.classList.add('no-motion');

  /* Refresh always starts the experience over: back to the closed doors, every animation reset.
     The browser would otherwise restore the old scroll position (or jump to a #section). */
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  const navEntry = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
  const isReload = navEntry ? navEntry.type === 'reload' : (performance.navigation && performance.navigation.type === 1);
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  window.scrollTo(0, 0);
  window.addEventListener('beforeunload', () => window.scrollTo(0, 0));

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp01 = v => Math.max(0, Math.min(1, v));

  /* ================= i18n ================= */
  const dict = window.I18N || {};
  // Every visit starts in Romanian; RO / HU / EN / DE only switch the page while it is open.
  let lang = 'ro';
  try { localStorage.removeItem('hileduvet-lang'); } catch (e) {} // forget choices saved by the earlier version

  let currentSlot = 0;
  let currentStep = 0;

  function applyLang(l, animate) {
    lang = l;
    const d = dict[l];
    root.lang = l;
    // page title + Google description follow the chosen language
    const META = {
      ro: ['Cabinet Veterinar HILEDUVET Reghin · Állatorvosi Rendelő Szászrégen', 'Cabinet veterinar în Reghin, str. Verii nr. 6: consultații, chirurgie, vaccinări, laborator, ecografie și radiologie pentru câini și pisici. L–V 10–20, S 10–12. Tel. 0743 403 419.'],
      hu: ['HILEDUVET Állatorvosi Rendelő Szászrégen · Cabinet Veterinar Reghin', 'Állatorvosi rendelő Szászrégenben, Verii utca 6.: konzultáció, sebészet, védőoltások, labor, ultrahang és röntgen kutyáknak és macskáknak. H–P 10–20, Szo 10–12. Tel. 0743 403 419.'],
      en: ['HILEDUVET Veterinary Clinic · Reghin, Romania', 'Veterinary clinic in Reghin, Strada Verii 6: consultations, surgery, vaccinations, laboratory, ultrasound and X-ray for dogs and cats. Mon–Fri 10–20, Sat 10–12. Tel. 0743 403 419.'],
      de: ['HILEDUVET Tierarztpraxis · Reghin, Rumänien', 'Tierarztpraxis in Reghin, Strada Verii 6: Sprechstunde, Chirurgie, Impfungen, Labor, Ultraschall und Röntgen für Hunde und Katzen. Mo–Fr 10–20, Sa 10–12. Tel. 0743 403 419.'],
    }[l] || null;
    if (META) { document.title = META[0];
    const md = document.querySelector('meta[name="description"]'); if (md) md.setAttribute('content', META[1]); }
    $$('[data-i18n],[data-i18n-html]').forEach(el => {
      const k = el.dataset.i18n || el.dataset.i18nHtml;
      if (d[k] != null) el.innerHTML = d[k];
    });
    $$('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === l)));
    moveThumb(animate);
    $$('a[href^="privacy.html"]').forEach(a => a.setAttribute('href', 'privacy.html' + (l === 'ro' ? '' : '?lang=' + l)));
    renderSlotText(currentSlot);
    renderChips();
    renderReviews();
    updateStatus();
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
      dayImgs.forEach(im => { im.style.opacity = 0; im.style.visibility = 'hidden'; });
      img.style.opacity = 1; img.style.visibility = 'visible';
      return;
    }

    if (clockTl) clockTl.kill();
    clockTl = gsap.timeline()
      .to([clockVal, dayTitle, dayText], { yPercent: -60 * dir, opacity: 0, duration: 0.22, ease: 'power2.in', stagger: 0.03 })
      .add(() => { clockVal.textContent = SLOTS[i]; renderSlotText(i); })
      .fromTo([clockVal, dayTitle, dayText], { yPercent: 60 * dir, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.6, ease: 'expo.out', stagger: 0.05 });

    // fade + settle (opacity/transform only: the graphics card does it, no repaint)
    gsap.fromTo(img,
      { autoAlpha: 0, scale: 1.08, yPercent: 4 * dir },
      { autoAlpha: 1, scale: 1, yPercent: 0, duration: 0.9, ease: 'expo.out', overwrite: true });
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

  /* ================= map: click to load ================= */
  const mapBtn = $('#mapLoad');
  if (mapBtn) mapBtn.addEventListener('click', () => {
    const box = mapBtn.closest('.p-map');
    const f = document.createElement('iframe');
    f.title = mapBtn.dataset.title; f.src = mapBtn.dataset.src; f.loading = 'lazy';
    f.referrerPolicy = 'no-referrer'; f.allowFullscreen = true;
    box.insertBefore(f, box.firstChild); box.classList.add('is-loaded');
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

  let smoother = null, welcomeST = null, dayST = null, heroTl = null;
  const scrollToY = y => {
    if (smoother) smoother.scrollTo(y, true);
    else window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  };

  if (!hasGsap) {
    clickables();
    const f = $('#bookFab');
    const onScroll = () => { const on = scrollY > innerHeight * 0.6; f.style.opacity = on ? 1 : 0; f.style.visibility = on ? 'visible' : 'hidden'; f.style.transform = 'none'; };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  const touchOnly = ScrollTrigger.isTouch === 1;
  if (touchOnly) {
    // phones: keep the drift you can see (photos inside their frames + colour blocks),
    // drop the near-invisible nudges of whole frames/labels — about 40% less work per frame
    $$('.about__mediaWrap,.about__tag,.svc__img,.care__img,.g-item').forEach(el => el.removeAttribute('data-speed'));
  }
  if (!reduce && window.ScrollSmoother && !touchOnly) {
    // desktop: ScrollSmoother glide + parallax
    gsap.registerPlugin(ScrollSmoother);
    smoother = ScrollSmoother.create({
      wrapper: '#smooth-wrapper',
      content: '#smooth-content',
      smooth: 1.2,
      effects: true
    });
  }
  if (!reduce && touchOnly) {
    // phones/tablets: the device's own scrolling (nothing moves the page by hand, so nothing can
    // freeze mid-swipe). The drift is rebuilt as scroll-linked tweens that run during the swipe
    $$('[data-speed]').forEach(el => {
      const sp = el.dataset.speed;
      if (sp === 'auto') {
        // photo drifting inside its frame (photo is 122% tall, so ±9% stays inside the frame)
        const frame = el.parentElement.tagName === 'PICTURE' ? el.parentElement.parentElement : el.parentElement;
        gsap.fromTo(el, { yPercent: -9 }, { yPercent: 9, ease: 'none',
          scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true, refreshPriority: -1 } });
      } else {
        const s = parseFloat(sp) - 1; if (!s) return;
        const dist = () => (innerHeight + el.offsetHeight) * s / 2;
        gsap.fromTo(el, { y: () => dist() }, { y: () => -dist(), ease: 'none',
          scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true, refreshPriority: -1 } });
      }
    });
  }

  if (smoother) smoother.scrollTop(0);

  const goTo = target => {
    if (smoother) smoother.scrollTo(target, true, 'top top');
    else { const el = $(target); if (el) el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }
  };
  $$('[data-goto]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); goTo(a.dataset.goto); }));

  /* ---------- online booking button: hidden on the landing scene, fades in with
     "It all begins with a careful look", then follows the page ---------- */
  const fab = $('#bookFab');
  let fabOn = false;
  const setFab = on => {
    if (!fab || on === fabOn) return;
    fabOn = on;
    fab.setAttribute('aria-hidden', String(!on));
    fab.tabIndex = on ? 0 : -1;
    gsap.to(fab, on
      ? { autoAlpha: 1, y: 0, scale: 1, duration: 0.9, ease: 'expo.out', overwrite: true }
      : { autoAlpha: 0, y: 18, scale: 0.96, duration: 0.4, ease: 'power2.in', overwrite: true });
  };

  /* ---------- HERO: doors open → into the exam room → welcome section ----------
     Every tween states its start AND end values (fromTo), so scrubbing all the way
     back to the top always lands on exactly the same first frame. Nothing else
     animates the same properties, so nothing can fight the scroll timeline. */
  if (!reduce) {
    // page-load entrance: only on inner elements the scroll timeline never touches
    gsap.from(['#copyL > *', '#copyR > *'], { y: 30, opacity: 0, duration: 1.4, ease: 'expo.out', stagger: 0.08, delay: 0.15, clearProps: 'transform,opacity' });
    gsap.from('.doorway', { y: 24, opacity: 0, duration: 1.6, ease: 'expo.out', clearProps: 'transform,opacity' });

    // Layers that are huge or image-heavy (the wall) only ever change opacity, never
    // visibility, so the browser keeps them painted and never has to redraw them mid-scroll.
    // scrub:true - ScrollSmoother already smooths the scroll, so no second lag on top of it.
    const tl = heroTl = gsap.timeline({
      defaults: { ease: 'none', immediateRender: false },
      scrollTrigger: { trigger: '#hero', start: 'top top', end: '+=300%', scrub: true, pin: true }
    });
    tl.fromTo('#cue', { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.4 }, 0)
      .fromTo('#doorL', { rotateY: 0, '--shade': 0 }, { rotateY: -112, '--shade': 0.55, duration: 2.4, ease: 'power2.inOut' }, 0)
      .fromTo('#doorR', { rotateY: 0, '--shade': 0 }, { rotateY: 112, '--shade': 0.55, duration: 2.4, ease: 'power2.inOut' }, 0)
      .fromTo('#copyL', { x: 0, autoAlpha: 1 }, { x: -140, autoAlpha: 0, duration: 1.6, ease: 'power1.in' }, 0.25)
      .fromTo('#copyR', { x: 0, autoAlpha: 1 }, { x: 140, autoAlpha: 0, duration: 1.6, ease: 'power1.in' }, 0.25)
      .fromTo('#interior img', { scale: 1.4 }, { scale: 1, duration: 3.2, ease: 'power2.inOut', immediateRender: true }, 1.2)
      .fromTo('#wall', { scale: 1 }, { scale: 3.4, duration: 2.6, ease: 'power2.in' }, 1.4)
      .fromTo('#wall', { opacity: 1 }, { opacity: 0, duration: 0.9, ease: 'power1.in' }, 3.1)
      .fromTo('#cap1', { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 1, ease: 'power2.out', immediateRender: true }, 4.3)
      .to({}, { duration: 0.7 });
    // once the wall is fully faded it can't be clicked or hovered through
    tl.eventCallback('onUpdate', () => {
      $('#wall').style.pointerEvents = tl.progress() > 0.4 ? 'none' : '';
      setFab(tl.time() >= 4.3); // 4.3 = the moment the first caption starts fading in
    });

  } else {
    gsap.set('#cue', { autoAlpha: 0 });
    ScrollTrigger.create({ trigger: '#hero', start: 'bottom 60%', onEnter: () => setFab(true), onLeaveBack: () => setFab(false) });
  }

  /* ---------- WELCOME: pinned, three-step story about the doctor ---------- */
  const wide = window.matchMedia('(min-width: 821px)').matches; // phones: steps are stacked, no pin
  if (!reduce && wide) {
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
  }
  if (!reduce) {
    gsap.fromTo(['.doc', '.story'], { y: 60, opacity: 0 }, {
      y: 0, opacity: 1, duration: 1.2, ease: 'expo.out', stagger: 0.12, immediateRender: true,
      scrollTrigger: { trigger: '#bun-venit', start: 'top 75%', once: true }
    });
  }

  /* ---------- DAY: pinned clock scrubbing 10:00 → 20:00 ---------- */
  if (!reduce) {
    let dotTrack = $('.scrub__track').offsetWidth;
    ScrollTrigger.addEventListener('refreshInit', () => { dotTrack = $('.scrub__track').offsetWidth; });
    // desktop/tablet only — on phones the section is removed (see css), so no pin is created there
    gsap.matchMedia().add('(min-width: 821px)', () => {
      dayST = ScrollTrigger.create({
        trigger: '#zi', start: 'top top', end: '+=420%', pin: true,
        onUpdate(self) {
          const p = self.progress;
          gsap.set('#scrubFill', { scaleX: p });
          gsap.set('#scrubDot', { x: p * dotTrack });
          setSlot(Math.round(p * (SLOTS.length - 1)));
        }
      });
      return () => { dayST = null; };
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
      gsap.fromTo($('.svc__img', svc), { autoAlpha: 0, scale: 0.94 }, {
        autoAlpha: 1, scale: 1, duration: 1.6, ease: 'expo.out',
        scrollTrigger: { trigger: svc, start: 'top 82%', once: true }
      });
    });
    // (the green section keeps a fixed colour: animating a background repaints the whole section every frame)
  } else {
    $$('.g-item').forEach(i => i.classList.add('is-in'));
  }

  booted = true;

  /* Refresh: start again from the first caption ("Totul începe cu o privire atentă"),
     with every animation reset. A first visit still starts at the closed doors. */
  const heroST = ScrollTrigger.getAll().find(t => t.trigger && t.trigger.id === 'hero' && t.pin);
  const toCaption = () => {
    if (!isReload || !heroST || !heroTl) return;
    const at = Math.min(1, 5.35 / heroTl.duration());      // caption fully in
    const y = heroST.start + (heroST.end - heroST.start) * at;
    if (smoother) smoother.scrollTo(y, false); else window.scrollTo(0, y);
    heroTl.progress(at); setFab(true);
  };
  window.addEventListener('load', () => {
    window.scrollTo(0, 0); if (smoother) smoother.scrollTop(0); ScrollTrigger.refresh(); toCaption();
    // phones scroll natively: ScrollTrigger's own load-time recalculation restores the old position,
    // so jump to the caption again once that has finished
    if (isReload) { const again = () => { ScrollTrigger.removeEventListener('refresh', again); requestAnimationFrame(toCaption); };
      ScrollTrigger.addEventListener('refresh', again); setTimeout(toCaption, 250); }
  });
  toCaption();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
  setInterval(updateStatus, 60000);
})();
