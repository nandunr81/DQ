/* Digi Quarters · inner pages (About, Services)
   Same motion language as the home page: Lenis smooth scroll, letters and lines that resolve from blur,
   a dark panel that opens from a centre line, and a white sheet that rises over the dark with a bowed edge. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TEXT_SPEED = 1.3;
  const hasGsap = !!(window.gsap && window.ScrollTrigger && window.SplitText);
  if (hasGsap) gsap.registerPlugin(ScrollTrigger, SplitText);
  const ready = (document.fonts ? document.fonts.ready : Promise.resolve());
  // split text into inline <span>s (not <div>s), so selecting, copying or reading the page still gives normal sentences
  const split = (el, o) => SplitText.create(el, { tag: 'span', ...o });

  // ===== Smooth scroll (Lenis): the same heavy, cinematic feel as the home page
  let lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ lerp: 0.06, wheelMultiplier: 0.9, touchMultiplier: 1.3, smoothWheel: true });
    window.lenis = lenis;
    if (hasGsap) { lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
    else { const raf = t => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
  }
  // in-page links glide to their section, just under the header
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const id = a.getAttribute('href'); e.preventDefault();
    if (id.length < 2) return;
    const el = document.querySelector(id); if (!el) return;
    const navH = (document.querySelector('nav.topbar') || {}).offsetHeight || 0;
    const to = id === '#hero' ? 0 : id === '#contact' ? el : Math.max(0, el.getBoundingClientRect().top + (lenis ? lenis.scroll : scrollY) - navH - 16);
    if (lenis) lenis.scrollTo(to, { duration: 1.8, easing: t => 1 - Math.pow(1 - t, 4) });
    else if (typeof to === 'number') scrollTo({ top: to, behavior: reduce ? 'auto' : 'smooth' }); else el.scrollIntoView();
    history.replaceState(null, '', id === '#hero' ? location.pathname : id);
  });
  // arriving with a #section in the address (e.g. from a home page service link): glide there once the page has settled
  if (location.hash.length > 1) addEventListener('load', () => setTimeout(() => {
    const a = document.createElement('a'); a.href = location.hash; a.style.display = 'none'; document.body.append(a); a.click(); a.remove();
  }, 350));

  // ===== Logo: the gradient flows through the mark; on hover the mark turns plain white
  const qfill = document.getElementById('qfill');
  if (qfill) qfill.setAttribute('opacity', '1');
  if (window.gsap && !reduce) {
    const drift = [
      gsap.fromTo('.qgrad', { attr: { x: -39 } }, { attr: { x: -4 }, duration: 7, ease: 'sine.inOut', yoyo: true, repeat: -1 }).progress(.5),
      gsap.fromTo('.qgrad', { attr: { y: -51 } }, { attr: { y: -7 }, duration: 4.6, ease: 'sine.inOut', yoyo: true, repeat: -1 }).progress(.99)
    ];
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
      const home = document.querySelector('nav.topbar .home');
      const on = () => { gsap.to('#qfill', { opacity: 0, duration: .45, ease: 'power2.out', overwrite: 'auto' }); };
      const off = () => { gsap.to('#qfill', { opacity: 1, duration: .7, ease: 'power2.inOut', overwrite: 'auto' }); };
      home.addEventListener('mouseenter', on); home.addEventListener('focus', on);
      home.addEventListener('mouseleave', off); home.addEventListener('blur', off);
    }
    // the scroll cue: the arrow bobs and its line draws on and off
    if (window.DrawSVGPlugin && document.querySelector('.cue')) {
      gsap.registerPlugin(DrawSVGPlugin);
      gsap.to('.cue', { y: 5, duration: 1.1, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      gsap.timeline({ repeat: -1, repeatDelay: .3 })
        .fromTo('.cue-line', { drawSVG: '0% 0%' }, { drawSVG: '0% 100%', duration: 1.2, ease: 'power2.inOut' })
        .to('.cue-line', { drawSVG: '100% 100%', duration: 1.0, ease: 'power2.inOut' }, '+=.5');
    }
  }

  const blurIn = { autoAlpha: 0, filter: 'blur(14px)', y: 6 };
  const show = els => els.forEach(el => el && (el.style.visibility = 'visible'));

  ready.then(() => {
    // text further down that is already on screen when the page opens: it follows the hero text, or starts at once if the visitor scrolls first
    const queue = []; let released = false;
    const release = () => { if (released) return; released = true; removeEventListener('scroll', early); queue.forEach((t, i) => t.delay(.2 * i).restart(true)); };
    const early = () => { if (scrollY > 24) release(); };
    let introRuns = false;
    // ===== Hero intro: the nav drops in, the headline resolves letter by letter, then the intro line word by word
    const h1 = document.querySelector('.hero h1'), lede = document.querySelector('.hero .lede'), bar = document.querySelector('.hero .bottombar');
    const heroPs = [...document.querySelectorAll('.hero .hero-p')];
    show([h1, lede, bar, ...heroPs, document.querySelector('.ahead-label'), ...document.querySelectorAll('.vprin-black [data-reveal]')]);
    const label = document.querySelector('.ahead-label');   // About: the small line above the headline
    if (hasGsap && !reduce && (!document.body.classList.contains('v2-silk') || label)) {
      const h1Split = split(h1, { type: 'words,chars' }), chars = h1Split.chars;
      const words = lede ? split(lede, { type: 'words' }).words : [];
      const tl = gsap.timeline({ defaults: { ease: 'power2.out' } })
        .from('.navbar, nav .navcta, .navmenu', { autoAlpha: 0, y: -14, duration: .7, stagger: .07, ease: 'power3.out' }, 0)
        .from('#wordmark path', { autoAlpha: 0, y: 60, duration: .7, stagger: .02, ease: 'power3.out' }, 0);
      if (label) tl.from(label, { autoAlpha: 0, filter: 'blur(8px)', duration: .9, clearProps: 'filter' }, .1);
      if (document.getElementById('orb')) tl.from('#orb', { autoAlpha: 0, duration: 2.4 }, 0);
      // About: the headline resolves word by word too, so the whole hero reads in one rhythm
      if (heroPs.length || (document.body.classList.contains('v2') && !document.body.classList.contains('v2-cover') && !document.body.classList.contains('v2-silk'))) tl.from(h1Split.words, { ...blurIn, duration: 1.1, stagger: .08 }, .3);
      else tl.from(chars, { ...blurIn, duration: 1.1, stagger: .035 }, .3);
      // hero paragraphs (About): word by word, like the home page intro line, flowing top to bottom
      // the intro paragraphs then resolve sentence by sentence, top to bottom
      const sents = heroPs.flatMap(p => {
        const parts = p.textContent.trim().match(/[^.!?]+[.!?]+["')\]]*\s*/g) || [p.textContent];
        p.textContent = '';
        return parts.map(t => { const sp = document.createElement('span'); sp.className = 'sent'; sp.textContent = t; p.append(sp); return sp; });
      });
      tl.from(sents, { autoAlpha: 0, filter: 'blur(12px)', duration: 1.1, stagger: .32, ease: 'power2.out', clearProps: 'filter' }, '-=.6');
      // About's intro is about twice as long as the others, so its words follow each other faster and it takes the same time overall
      if (words.length) tl.from(words, { ...blurIn, duration: 1, stagger: label ? .03 : .05 }, '-=.7');
      introRuns = true; tl.add(release, '-=.5'); addEventListener('scroll', early, { passive: true });
      if (bar) tl.from(bar, { autoAlpha: 0, y: 16, duration: .8 }, '-=.6');
      tl.add(() => { h1Split.revert(); const gw = h1.querySelector('.gword'); if (gw) requestAnimationFrame(() => requestAnimationFrame(() => gw.classList.add('lit'))); });
      tl.timeScale(TEXT_SPEED);   // set last: on a still-empty timeline GSAP can drop it, and the headline would never appear
    }

    if (!hasGsap || reduce) { document.querySelectorAll('.gword').forEach(w => w.classList.add('lit')); return; }
    // ===== Scroll reveals: headlines letter by letter, paragraphs line by line, lists item by item
    const opening = el => introRuns && !el.closest('.dark') && el.getBoundingClientRect().top < innerHeight ? { paused: true } : null;
    const hold = (now, t) => { if (now) released ? t.play() : queue.push(t); return t; };
    gsap.utils.toArray('[data-reveal]').forEach(el => {
      const kind = el.dataset.reveal, now = opening(el);
      // inside a dark panel, wait until the panel has opened behind the text
      const dark = el.closest('.dark'), early = dark && el.closest('.dark-head');
      const st = early ? { trigger: dark, start: 'top 45%', once: true } : { trigger: el, start: el.closest('.vprin-black') ? 'top 97%' : 'top 85%', once: true };
      const when = now || { scrollTrigger: st };
      if (kind === 'chars') {
        const s = split(el, { type: 'words,chars' });
        hold(now, gsap.from(s.chars, { ...blurIn, duration: 1.1, stagger: .035, ease: 'power2.out', ...when, onComplete: () => s.revert() }).timeScale(TEXT_SPEED));
      } else if (kind === 'words') {
        const s = split(el, { type: 'words' });
        hold(now, gsap.from(s.words, { ...blurIn, duration: 1, stagger: .03, ease: 'power2.out', ...when, onComplete: () => s.revert() }).timeScale(TEXT_SPEED));
      } else if (kind === 'lines') {
        const s = split(el, { type: 'lines' });
        hold(now, gsap.from(s.lines, { ...blurIn, duration: .9, stagger: .12, ease: 'power2.out', ...when, onComplete: () => s.revert() }).timeScale(TEXT_SPEED));
      } else if (kind === 'items') {
        hold(now, gsap.from(el.children, { ...blurIn, duration: .8, stagger: .12, ease: 'power2.out', clearProps: 'filter', ...when }).timeScale(TEXT_SPEED));
      } else {
        hold(now, gsap.from(el, { ...blurIn, duration: .9, ease: 'power2.out', clearProps: 'filter', ...when }));
      }
    });

    // ===== Large statements brighten word by word as they scroll through the view (About v2)
    gsap.utils.toArray('[data-fill]').forEach(el => {
      const words = split(el, { type: 'words', wordsClass: 'word' }).words;
      const now = opening(el);
      hold(now, gsap.from(words, { ...blurIn, duration: 1, stagger: .03, ease: 'power2.out', ...(now || { scrollTrigger: { trigger: el, start: 'top 85%', once: true } }) }).timeScale(TEXT_SPEED));
      gsap.to(words, { color: getComputedStyle(el).getPropertyValue('--fill-to').trim() || '#F4F5F3', stagger: .1, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top 78%', end: 'bottom 45%', scrub: true } });
    });

    // ===== About v2: depth while scrolling. Layers move at different speeds: the headline drifts up and fades,
    // the gradient lags behind the page and slowly zooms, the halftone mark sinks back (smaller, lower, softer),
    // and the principles grid moves in two columns at different rates.
    const band = document.querySelector('.vband');
    if (document.body.classList.contains('v2-silk')) {
      // About: the hero (silk and text) lags behind the page, so the white section slides up over it with a sharp edge
      const hero = document.querySelector('.hero');
      gsap.to(hero.querySelectorAll('#orb, .content, .ahead-in'), { y: () => hero.offsetHeight * .4, ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
    }
    if (document.body.classList.contains('v2-cover')) {
      // About: the header's text lags behind the page and softens, so the black section slides up and covers it
      gsap.to('.vhero .content', { y: () => innerHeight * .45, autoAlpha: .2, scale: .96, ease: 'none',
        scrollTrigger: { trigger: '.vhero', start: 'top top', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
      // inside the black section, the large story statement drifts at its own pace
      gsap.utils.toArray('.vstory .vbig').forEach(el => gsap.fromTo(el, { y: 90 }, { y: -40, ease: 'none',
        scrollTrigger: { trigger: el.closest('.vstory'), start: 'top bottom', end: 'bottom top', scrub: true } }));
    }
    if (band) {
      gsap.to('.vhero h1', { yPercent: -60, autoAlpha: .15, ease: 'none', scrollTrigger: { trigger: '.vhero', start: 'top top', end: 'bottom top', scrub: true } });
      // no pinning: the band's contents lag behind the page, so the black section overtakes them
      gsap.fromTo(band, { '--py': '-10vh', '--ps': 1.16 }, { '--py': '42vh', '--ps': 1.02, ease: 'none',
        scrollTrigger: { trigger: band, start: 'top bottom', end: 'bottom top', scrub: true } });
      const mk = band.querySelector('canvas.halftone, canvas.paperfold');
      if (mk) gsap.fromTo(mk, { yPercent: -8 }, { yPercent: 38, ease: 'none',
        scrollTrigger: { trigger: band, start: 'top bottom', end: 'bottom top', scrub: true } });
      if (innerWidth >= 1000) gsap.utils.toArray('.vgrid li').forEach((li, i) => gsap.fromTo(li, { y: i % 2 ? 90 : 30 }, { y: i % 2 ? -50 : -10, ease: 'none',
        scrollTrigger: { trigger: li.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));
    }
    if (document.body.classList.contains('v2')) gsap.utils.toArray('.vnums .stat-n').forEach((n, i) => gsap.fromTo(n, { y: 40 + i * 18 }, { y: -20 - i * 10, ease: 'none',
      scrollTrigger: { trigger: n.closest('.vnums'), start: 'top bottom', end: 'bottom top', scrub: true } }));

    // ===== Services: the header (label, line, headline, intro) fades out as you scroll down and back in on the way up
    const svcHead = document.querySelector('.svc-page .ahead-in');
    if (svcHead) gsap.fromTo(svcHead, { autoAlpha: 1 }, { autoAlpha: 0, ease: 'none', immediateRender: false,
      scrollTrigger: { trigger: '.hero', start: 'top top-=40', end: () => '+=' + document.querySelector('.hero').offsetHeight * .55, scrub: true, invalidateOnRefresh: true } });
    // the label and its line go first, before they reach the logo
    if (svcHead) gsap.fromTo('.svc-page .ahead-label', { autoAlpha: 1 }, { autoAlpha: 0, ease: 'none', immediateRender: false,
      scrollTrigger: { trigger: '.hero', start: 'top top-=10', end: '+=100', scrub: true } });
    // "Every project includes": the items brighten one after the other
    gsap.utils.toArray('.incl-run').forEach(ul => gsap.fromTo(ul.children, { opacity: .15 }, { opacity: 1, stagger: .5, ease: 'none',
      scrollTrigger: { trigger: ul, start: 'top 85%', end: 'bottom 60%', scrub: true } }));

    // ===== Services: the index beside the list marks the service being read; the other services drop to half strength
    const idx = [...document.querySelectorAll('.svc-index a')];
    const mark = i => idx.forEach((a, k) => { a.classList.toggle('on', k === i); document.querySelector(a.getAttribute('href')).classList.toggle('on', k === i); k === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
    if (idx.length) { mark(0); document.querySelector('.svc-page .plist').classList.add('reading'); }
    idx.forEach((a, i) => i && ScrollTrigger.create({ trigger: a.getAttribute('href'), start: 'top 45%', onEnter: () => mark(i), onLeaveBack: () => mark(i - 1) }));

    // ===== Numbers count up as they come into view
    gsap.utils.toArray('[data-count]').forEach(el => {
      const end = parseFloat(el.dataset.count), suffix = el.dataset.suffix || '', o = { v: 0 };
      el.textContent = '0' + suffix;
      gsap.to(o, { v: end, duration: 1.8, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        onUpdate: () => { el.textContent = Math.round(o.v) + suffix; } });
    });

    // ===== Row hairlines draw in from the left, row by row (principles, on any background)
    gsap.utils.toArray('.row').forEach(r => gsap.fromTo(r, { '--line': 0 }, { '--line': 1, duration: 1.4, ease: 'power3.inOut',
      scrollTrigger: { trigger: r, start: 'top 88%', once: true } }));

    // ===== Dark panel: opens from a vertical line in the centre as it scrolls in; hairlines draw in row by row
    gsap.utils.toArray('.dark').forEach(sec => {
      const bg = sec.querySelector('.dark-bg');
      sec._open = 0;
      gsap.fromTo([bg, sec.querySelector('.dark-in')].filter(Boolean), { clipPath: 'inset(0% 50% 0% 50%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.inOut',
        scrollTrigger: { trigger: sec, start: 'top 95%', end: 'top 40%', scrub: 1, onUpdate: s => { sec._open = s.progress; } } });

    });

    gsap.utils.toArray('.story-img span').forEach(img => gsap.fromTo(img, { yPercent: -7, scaleX: -1.08, scaleY: 1.08 }, { yPercent: 7, scaleX: -1, scaleY: 1, ease: 'none',
      scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));
    // ===== Services: the gradient image drifts inside its frame as you scroll
    gsap.utils.toArray('.idx-img span').forEach(img => gsap.fromTo(img, { yPercent: -6, scale: 1.08 }, { yPercent: 6, scale: 1, ease: 'none',
      scrollTrigger: { trigger: img.closest('.dark'), start: 'top bottom', end: 'bottom top', scrub: true } }));
    // cards travel at slightly different speeds, so the staggered row settles as it passes
    if (innerWidth >= 1000) gsap.utils.toArray('.card[data-speed]').forEach(c => gsap.fromTo(c, { y: 0 }, { y: () => parseFloat(c.dataset.speed) * 10, ease: 'none',
      scrollTrigger: { trigger: c.parentElement, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } }));
    // circles float gently and drift apart at different rates
    if (innerWidth >= 1000) gsap.utils.toArray('.bubble').forEach(b => {
      const d = parseFloat(b.dataset.drift) || 1;
      gsap.fromTo(b, { y: d * 18 }, { y: -d * 18, ease: 'none', scrollTrigger: { trigger: b.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
      gsap.to(b, { x: (d % 2 ? 1 : -1) * 6, duration: 3 + d, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      gsap.from(b, { scale: .6, autoAlpha: 0, duration: 1.1, ease: 'back.out(1.6)', delay: d * .08, scrollTrigger: { trigger: b.parentElement, start: 'top 80%', once: true } });
    });

    // ===== White sheet rising over the dark: its top edge bows while it travels and flattens as it reaches the top
    const sheets = gsap.utils.toArray('.rise');
    const bowSheets = () => sheets.forEach(el => {
      if (innerWidth < 768) { el.style.clipPath = ''; return; }   // phones: a straight edge, as on the home page
      const r = el.getBoundingClientRect(), H = innerHeight;
      const h = Math.min(Math.max(1 - r.top / H, 0), 1);
      const bow = Math.sin(Math.PI * h) * Math.min(H * .12, 120);
      if (bow < .5 || r.top > H || r.bottom < 0) { el.style.clipPath = ''; return; }
      const W = el.clientWidth, Ht = el.clientHeight;
      el.style.clipPath = `path('M0 ${bow.toFixed(1)} Q ${W / 2} ${(-bow).toFixed(1)} ${W} ${bow.toFixed(1)} L ${W} ${Ht} L 0 ${Ht} Z')`;
    });
    gsap.ticker.add(bowSheets);
  });

  // ===== Header: compact past the hero (wordmark fades, links fold into the menu button); dark menu lines over white
  (() => {
    const nav = document.querySelector('nav.topbar'), space = document.querySelector('.nav-space');
    if (!nav) return;
    const size = () => { if (space) space.style.height = nav.offsetHeight + 'px'; };
    size(); new ResizeObserver(size).observe(nav);
    const panel = document.querySelector('.ahero-panel'), menuBtn = nav.querySelector('.navmenu');
    const lights = [...document.querySelectorAll('.light, .rise, .enq')], darks = [...document.querySelectorAll('.dark')];
    const under = (el, y) => { const r = el.getBoundingClientRect(); return r.top <= y && r.bottom > y; };
    const tone = () => {
      const sy = lenis ? lenis.scroll : scrollY;
      nav.classList.toggle('is-compact', sy > innerHeight * .45);
      const y = nav.getBoundingClientRect().height / 2;
      const d = darks.find(el => under(el, y));
      const light = d ? (d._open ?? 1) < .5 : lights.some(el => under(el, y));
      nav.classList.toggle('on-light', light);
      if (panel) { const r = panel.getBoundingClientRect(), b = menuBtn.getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height / 2;
        nav.classList.toggle('over-panel', cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom); }
    };
    if (window.gsap) gsap.ticker.add(tone); else { addEventListener('scroll', tone, { passive: true }); }
    tone();
  })();

  // ===== Phones and tablets (and the compact header): the full-screen menu
  (() => {
    const btn = document.querySelector('.navmenu'), menu = document.getElementById('mnav');
    if (!btn || !menu) return;
    const close = menu.querySelector('.mnav-close'), logoSlot = menu.querySelector('.mnav-logo');
    const place = () => {
      const r = btn.getBoundingClientRect(); menu.style.setProperty('--mt', r.top + 'px');
      const copy = document.querySelector('nav.topbar .home').cloneNode(true);
      const wm = copy.querySelector('#wordmark'); if (wm) wm.classList.add('wm');
      copy.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
      logoSlot.replaceChildren(copy); logoSlot.style.transform = '';
      const o = document.querySelector('nav.topbar .navlogo').getBoundingClientRect(), c = copy.querySelector('.navlogo').getBoundingClientRect();
      logoSlot.style.transform = `translate(${o.left - c.left}px, ${o.top - c.top}px)`;
    };
    const set = on => {
      if (on) place();
      menu.classList.toggle('open', on); menu.inert = !on; menu.setAttribute('aria-hidden', String(!on));
      btn.setAttribute('aria-expanded', String(on));
      if (lenis) on ? lenis.stop() : lenis.start();
      document.documentElement.style.overflow = on ? 'hidden' : '';
      on ? close.focus() : btn.focus({ preventScroll: true });
    };
    btn.addEventListener('click', () => set(true));
    close.addEventListener('click', () => set(false));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) set(false); });
    menu.addEventListener('click', e => { if (e.target.closest('a')) { menu.classList.remove('open'); menu.inert = true; menu.setAttribute('aria-hidden', 'true');
      btn.setAttribute('aria-expanded', 'false'); if (lenis) lenis.start(); document.documentElement.style.overflow = ''; } });
  })();

  // ===== Questions: one opens at a time; the answers stay in the page for search engines and screen readers
  document.querySelectorAll('.faq').forEach(list => {
    list.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const li = b.closest('li'), open = !li.classList.contains('open');
      list.querySelectorAll('li.open').forEach(o => { if (o !== li) { o.classList.remove('open'); o.querySelector('button').setAttribute('aria-expanded', 'false'); } });
      li.classList.toggle('open', open); b.setAttribute('aria-expanded', String(open));
      setTimeout(() => window.ScrollTrigger && ScrollTrigger.refresh(), 520);
    });
  });

  // ===== Local times for each place (About)
  const clocks = [...document.querySelectorAll('[data-tz]')];
  if (clocks.length) {
    const fmt = {};
    const tick = () => clocks.forEach(el => {
      const tz = el.dataset.tz;
      fmt[tz] = fmt[tz] || new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: false });
      el.textContent = fmt[tz].format(new Date());
      el.setAttribute('datetime', new Date().toISOString());
    });
    tick(); setInterval(tick, 15000);
  }

  // ===== Analog clocks (About): hands set to each city's local time
  const faces = [...document.querySelectorAll('[data-clock]')];
  if (faces.length) {
    const parts = {};
    const set = () => faces.forEach(f => {
      const tz = f.dataset.clock;
      parts[tz] = parts[tz] || new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: 'numeric', minute: 'numeric', second: 'numeric', hour12: false });
      const p = Object.fromEntries(parts[tz].formatToParts(new Date()).map(x => [x.type, +x.value]));
      const h = (p.hour % 12) + p.minute / 60, m = p.minute + p.second / 60;
      f.querySelector('.hand.h').style.transform = `rotate(${h * 30}deg)`;
      f.querySelector('.hand.m').style.transform = `rotate(${m * 6}deg)`;
      f.querySelector('.hand.s').style.transform = `rotate(${p.second * 6}deg)`;
    });
    set(); setInterval(set, 1000);
  }

  // ===== About panel: the logomark as a fine halftone; dots swell softly near the pointer and settle back
  const htPanel = document.querySelector('.ahero-panel, .vband'), ht = htPanel && htPanel.querySelector('canvas.halftone');
  if (ht) {
    const MW = 213.93, MH = 197.16, MARK = new Path2D(ht.dataset.mark), GAP = 6, R = 1.15, dpr = Math.min(devicePixelRatio || 1, 2);
    const ctx = ht.getContext('2d');
    let W = 0, H = 0, dots = [], px = 0, py = 0, tx = 0, ty = 0, push = 0, pushT = 0, visible = true, still = 0;
    const size = () => {
      W = htPanel.clientWidth; H = htPanel.clientHeight; ht.width = W * dpr; ht.height = H * dpr;
      const k = Math.min(W, H) * (parseFloat(ht.dataset.scale) || .5) / MW, ox = (W - MW * k) / 2, oy = (H - MH * k) / 2;
      const m = document.createElement('canvas'); m.width = Math.ceil(W); m.height = Math.ceil(H);
      const g = m.getContext('2d'), p = new Path2D(); p.addPath(MARK, new DOMMatrix([k, 0, 0, k, ox, oy])); g.fillStyle = '#fff'; g.fill(p);
      const a = g.getImageData(0, 0, m.width, m.height).data; dots = [];
      for (let y = GAP / 2; y < H; y += GAP) for (let x = GAP / 2; x < W; x += GAP) if (a[((y | 0) * m.width + (x | 0)) * 4 + 3] > 127) dots.push(x, y);
      tx = px = W / 2; ty = py = H / 2; still = 0;
    };
    size(); new ResizeObserver(size).observe(htPanel);
    htPanel.addEventListener('pointermove', e => { const r = htPanel.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; pushT = 1; });
    htPanel.addEventListener('pointerleave', () => { pushT = 0; });
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(htPanel);
    const draw = () => {
      if (!visible) return;
      if (!reduce) { px += (tx - px) * .12; py += (ty - py) * .12; push += (pushT - push) * .08; }
      if (push < .002 && pushT === 0 && still++ > 2) return;   // nothing moving: skip redraws
      if (push >= .002 || pushT) still = 0;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.beginPath();
      for (let i = 0; i < dots.length; i += 2) {
        const x = dots[i], y = dots[i + 1], dx = x - px, dy = y - py;
        const r = R * (1 + 1.2 * Math.exp(-(dx * dx + dy * dy) / 5600) * push);
        ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, 6.2832);
      }
      ctx.fill();
    };
    if (window.gsap) gsap.ticker.add(draw); else { const loop = () => { draw(); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
  }

  // ===== About v3: the logomark as folded red paper. Three creases split the mark into facets; each facet takes
  // a lighter or darker tone from the angle of the light, which follows the pointer. A soft shadow lifts the
  // paper off the red surface, and a faint grain gives both a paper feel.
  const pf = document.querySelector('canvas.paperfold');
  if (pf) {
    const panel = pf.parentElement, MW = 213.93, MH = 197.16, MARK = new Path2D(pf.dataset.mark), dpr = Math.min(devicePixelRatio || 1, 2);
    const ctx = pf.getContext('2d');
    // creases in the mark's own coordinates (each: a point and a direction)
    const CREASES = [[[92, 0], [0.55, 1]], [[0, 118], [1, -0.32]], [[150, 0], [-0.42, 1]]];
    let W = 0, H = 0, k = 1, ox = 0, oy = 0, grain = null, visible = true;
    let lx = -.55, ly = -.75, tx = lx, ty = ly;
    const size = () => {
      W = panel.clientWidth; H = panel.clientHeight; pf.width = W * dpr; pf.height = H * dpr;
      k = Math.min(W, H) * (parseFloat(pf.dataset.scale) || .62) / MW; ox = (W - MW * k) / 2; oy = (H - MH * k) / 2;
      // paper grain, made once
      const g = document.createElement('canvas'); g.width = g.height = 160; const gc = g.getContext('2d'), im = gc.createImageData(160, 160);
      for (let i = 0; i < im.data.length; i += 4) { const v = 128 + (Math.random() - .5) * 60; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 14; }
      gc.putImageData(im, 0, 0); grain = ctx.createPattern(g, 'repeat');
    };
    size(); new ResizeObserver(size).observe(panel);
    panel.addEventListener('pointermove', e => { const r = panel.getBoundingClientRect();
      const dx = (e.clientX - r.left) / r.width - .5, dy = (e.clientY - r.top) / r.height - .5, l = Math.hypot(dx, dy) || 1;
      tx = dx / l; ty = dy / l; });
    panel.addEventListener('pointerleave', () => { tx = -.55; ty = -.75; });
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(panel);
    const half = (p, d, side) => {   // a big polygon covering one side of a crease (mark coordinates)
      const nx = -d[1] * side, ny = d[0] * side, L = 2000, ex = d[0] * L, ey = d[1] * L;
      const q = new Path2D(); q.moveTo(p[0] - ex, p[1] - ey); q.lineTo(p[0] + ex, p[1] + ey);
      q.lineTo(p[0] + ex + nx * L, p[1] + ey + ny * L); q.lineTo(p[0] - ex + nx * L, p[1] - ey + ny * L); q.closePath(); return q;
    };
    const draw = () => {
      if (!visible) return;
      if (!reduce) { lx += (tx - lx) * .06; ly += (ty - ly) * .06; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      // grain on the surface
      ctx.fillStyle = grain; ctx.fillRect(0, 0, W, H);
      ctx.setTransform(dpr * k, 0, 0, dpr * k, dpr * ox, dpr * oy);
      // the paper's shadow on the surface, cast away from the light
      ctx.save(); ctx.shadowColor = 'rgba(70,0,10,.42)'; ctx.shadowBlur = 38 * dpr; ctx.shadowOffsetX = -lx * 16 * dpr; ctx.shadowOffsetY = -ly * 16 * dpr + 8 * dpr;
      ctx.fillStyle = '#D7262F'; ctx.fill(MARK); ctx.restore();
      // the paper itself, then each crease's light and dark sides
      ctx.save(); ctx.clip(MARK);
      ctx.fillStyle = '#DA2A33'; ctx.fillRect(-50, -50, MW + 100, MH + 100);
      CREASES.forEach(([p, d], i) => {
        const l = Math.hypot(d[0], d[1]), dn = [d[0] / l, d[1] / l], nx = -dn[1], ny = dn[0];
        const facing = nx * -lx + ny * -ly;          // how much this side faces the light
        const a = Math.min(.42, Math.abs(facing) * (.2 + i * .05));
        ctx.fillStyle = facing > 0 ? `rgba(255,120,108,${a})` : `rgba(70,0,10,${a * 1.15})`;
        ctx.fill(half(p, dn, 1));
        ctx.fillStyle = facing > 0 ? `rgba(70,0,10,${a * .7})` : `rgba(255,120,108,${a * .6})`;
        ctx.fill(half(p, dn, -1));
        // the crease itself: a fine highlight line
        ctx.strokeStyle = 'rgba(255,240,236,.28)'; ctx.lineWidth = .6;
        ctx.beginPath(); ctx.moveTo(p[0] - dn[0] * 400, p[1] - dn[1] * 400); ctx.lineTo(p[0] + dn[0] * 400, p[1] + dn[1] * 400); ctx.stroke();
      });
      ctx.fillStyle = grain; ctx.fillRect(-50, -50, MW + 100, MH + 100);
      ctx.restore();
      // a soft lit edge around the paper
      ctx.strokeStyle = 'rgba(255,170,160,.35)'; ctx.lineWidth = 1.2 / k; ctx.stroke(MARK);
    };
    if (window.gsap) gsap.ticker.add(draw); else { const loop = () => { draw(); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
  }

  const y = document.getElementById('foot-year'); if (y) y.textContent = new Date().getFullYear();
})();
