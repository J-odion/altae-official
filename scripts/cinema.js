/* ==========================================================================
   ALTAÉ — Scroll-Engulfing Cinema & Gallery Choreography Engine
   Pure Vanilla ES Module · Lightweight · 60fps GPU-Accelerated
   ========================================================================== */

(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (val, min, max) => Math.min(max, Math.max(min, val));

  /* ------------------------------------------------------------------------
     1. Opening Silk Veil
     ------------------------------------------------------------------------ */
  const veil = document.getElementById('veil');
  const liftVeil = () => {
    if (veil && !veil.classList.contains('is-gone')) {
      veil.classList.add('is-gone');
    }
  };

  if (reducedMotion) {
    liftVeil();
  } else {
    window.addEventListener('load', () => setTimeout(liftVeil, 780));
    setTimeout(liftVeil, 1450);
  }

  /* ------------------------------------------------------------------------
     2. Campaign Film Playback, Ambient Sync & Sound Toggle
     ------------------------------------------------------------------------ */
  const heroFilm = document.getElementById('heroFilm');
  const ambientFilm = document.getElementById('ambientFilm');
  const filmThread = document.getElementById('filmThread');
  const soundBtn = document.getElementById('soundBtn');
  const heroSection = document.getElementById('film');

  const safePlay = (video) => {
    if (!video) return;
    const p = video.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  };

  if (heroFilm) {
    safePlay(heroFilm);
    if (ambientFilm) safePlay(ambientFilm);

    heroFilm.addEventListener('timeupdate', () => {
      if (!heroFilm.duration) return;
      if (filmThread) {
        filmThread.style.width = `${((heroFilm.currentTime / heroFilm.duration) * 100).toFixed(2)}%`;
      }
      if (ambientFilm && Math.abs(ambientFilm.currentTime - heroFilm.currentTime) > 0.6) {
        ambientFilm.currentTime = heroFilm.currentTime;
      }
    });
  }

  if (soundBtn && heroFilm) {
    soundBtn.addEventListener('click', () => {
      heroFilm.muted = !heroFilm.muted;
      if (!heroFilm.muted) {
        heroFilm.volume = 0.85;
        safePlay(heroFilm);
      }
      const on = !heroFilm.muted;
      soundBtn.textContent = on ? 'Sound On' : 'Sound Off';
      soundBtn.classList.toggle('is-active', on);
      soundBtn.setAttribute('aria-pressed', String(on));
    });
  }

  /* ------------------------------------------------------------------------
     3. Unified 60fps GPU-Composited Cinema Stage Engine
        Pure transform / opacity / clip-path — zero layout reads on scroll,
        zero blur tax, native 120Hz trackpad fidelity.
     ------------------------------------------------------------------------ */
  const runwayEl = document.getElementById('collections');
  const stageEl = document.getElementById('cinemaStage');
  const ivoryBg = document.getElementById('stageIvoryBg');
  const slides = [
    document.getElementById('slide0'),
    document.getElementById('slide1'),
    document.getElementById('slide2'),
  ];
  const plates = [
    document.getElementById('plate0'),
    document.getElementById('plate1'),
    document.getElementById('plate2'),
  ];
  const morphs = [
    document.getElementById('morph0'),
    document.getElementById('morph1'),
  ].map((el) =>
    el
      ? {
          el,
          img: el.querySelector('.morph-layer__img'),
          blend: el.querySelector('.morph-layer__blend'),
          scrim: el.querySelector('.morph-layer__scrim'),
          rim: el.querySelector('.morph-layer__rim'),
          title: el.querySelector('.morph-layer__title'),
        }
      : null
  );
  const progressBar = document.getElementById('stageProgressBar');
  const chapterLabel = document.getElementById('stageChapterLabel');
  const headerEl = document.getElementById('header');

  // Cached geometry (updated ONLY on load & resize)
  let stageMetrics = {
    runwayTop: 0,
    runwaySpan: 1,
    plates: [
      { t: 11, r: 12, b: 11, l: 55 },
      { t: 11, r: 55, b: 11, l: 12 },
      { t: 11, r: 12, b: 11, l: 55 },
    ],
  };

  const measureStage = () => {
    if (!runwayEl || !stageEl) return;
    const vh = window.innerHeight;
    const vw = window.innerWidth;
    const sRect = stageEl.getBoundingClientRect();
    const runwayRect = runwayEl.getBoundingClientRect();

    stageMetrics.runwayTop = runwayRect.top + window.scrollY;
    stageMetrics.runwaySpan = Math.max(1, runwayEl.offsetHeight - vh);

    stageMetrics.plates = plates.map((plate, i) => {
      if (!plate) return stageMetrics.plates[i];
      const r = plate.getBoundingClientRect();
      return {
        t: clamp(((r.top - sRect.top) / vh) * 100, 4, 24),
        b: clamp(((sRect.bottom - r.bottom) / vh) * 100, 4, 24),
        l: clamp(((r.left - sRect.left) / vw) * 100, 4, 72),
        r: clamp(((sRect.right - r.right) / vw) * 100, 4, 72),
      };
    });
  };

  const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const seg = (val, start, end) => clamp((val - start) / (end - start), 0, 1);

  const applyMorph = (morph, fromBox, toBorder, expandT, condenseT, persistOpacity) => {
    if (!morph) return;
    const e = ease(expandT);
    const c = ease(condenseT);

    if (expandT <= 0.001 || persistOpacity <= 0.001) {
      morph.el.style.opacity = '0';
      return;
    }

    let t, r, b, l;
    if (condenseT <= 0) {
      // Expand smoothly from source dress plate -> full viewport (0% inset)
      t = fromBox.t * (1 - e);
      r = fromBox.r * (1 - e);
      b = fromBox.b * (1 - e);
      l = fromBox.l * (1 - e);
    } else {
      // Condense smoothly from full viewport -> exact vertical border hugging next dress
      t = toBorder.t * c;
      r = toBorder.r * c;
      b = toBorder.b * c;
      l = toBorder.l * c;
    }

    const fadeIn = clamp(expandT / 0.14, 0, 1);
    const scrimOp = clamp((expandT - 0.25) / 0.55, 0, 1) * (1 - c);
    const titleIn = clamp((expandT - 0.48) / 0.42, 0, 1);
    const titleOut = 1 - clamp(condenseT / 0.35, 0, 1);
    const titleOp = titleIn * titleOut;
    const imgScale = 1.06 - e * 0.06 + c * 0.03;

    // As the image condenses into the border line, completely dissolve the photo
    // into a pure, blended muted-bronze architectural line matching the new section
    const imgOp = 1 - clamp(condenseT / 0.72, 0, 1);
    const blendOp = clamp((condenseT - 0.12) / 0.65, 0, 1) * 0.55;
    const rimOp = 1 - clamp((condenseT - 0.5) / 0.5, 0, 1) * 0.6;

    morph.el.style.opacity = (fadeIn * persistOpacity).toFixed(3);
    morph.el.style.clipPath = `inset(${t.toFixed(2)}% ${r.toFixed(2)}% ${b.toFixed(2)}% ${l.toFixed(2)}%)`;
    if (morph.img) {
      morph.img.style.transform = `scale(${imgScale.toFixed(4)})`;
      morph.img.style.opacity = imgOp.toFixed(3);
    }
    if (morph.blend) morph.blend.style.opacity = blendOp.toFixed(3);
    if (morph.rim) morph.rim.style.opacity = rimOp.toFixed(3);
    if (morph.scrim) morph.scrim.style.opacity = scrimOp.toFixed(3);
    if (morph.title) {
      morph.title.style.opacity = titleOp.toFixed(3);
      morph.title.style.transform = `translate3d(0, ${((1 - titleIn) * 16).toFixed(1)}px, 0)`;
    }
  };

  let rafPending = false;

  const renderFrame = () => {
    rafPending = false;
    const scrollY = window.scrollY;
    const vh = window.innerHeight;
    const isDesktop = window.innerWidth > 980;

    // A) Hero gently recedes under Manifesto silk curtain
    if (heroSection && !reducedMotion) {
      const hp = clamp(scrollY / vh, 0, 1);
      if (hp > 0 && hp < 1) {
        heroSection.style.transform = `scale(${(1 - hp * 0.05).toFixed(4)})`;
        heroSection.style.opacity = (1 - hp * 0.52).toFixed(3);
      } else if (hp === 0) {
        heroSection.style.transform = '';
        heroSection.style.opacity = '';
      }

      if (heroFilm) {
        if (scrollY > vh * 1.1) {
          if (!heroFilm.paused) heroFilm.pause();
          if (ambientFilm && !ambientFilm.paused) ambientFilm.pause();
        } else {
          if (heroFilm.paused) safePlay(heroFilm);
          if (ambientFilm && ambientFilm.paused) safePlay(ambientFilm);
        }
      }
    }

    // B) Unified 60fps Couture Stage Timeline
    if (!isDesktop || reducedMotion || !runwayEl) return;

    const p = clamp((scrollY - stageMetrics.runwayTop) / stageMetrics.runwaySpan, 0, 1);

    // Progress bar & subtle chapter label
    if (progressBar) progressBar.style.transform = `scaleX(${p.toFixed(4)})`;
    if (chapterLabel) {
      if (p < 0.34) chapterLabel.textContent = 'I · THE BRIDAL EDIT';
      else if (p < 0.74) chapterLabel.textContent = 'II · MÉTIERS & DETAIL';
      else chapterLabel.textContent = 'III · CEREMONIAL HERITAGE';
    }

    // Ivory background crossfade during Chapter II (0.32 -> 0.42 in, 0.72 -> 0.82 out)
    const ivoryIn = seg(p, 0.30, 0.40);
    const ivoryOut = 1 - seg(p, 0.70, 0.80);
    const ivoryAlpha = ivoryIn * ivoryOut;
    if (ivoryBg) ivoryBg.style.opacity = ivoryAlpha.toFixed(3);

    // Keep header contrast crisp while inside the unified stage
    if (scrollY >= stageMetrics.runwayTop - vh * 0.4 && scrollY <= stageMetrics.runwayTop + stageMetrics.runwaySpan + vh * 0.4) {
      if (headerEl) headerEl.classList.toggle('is-light', ivoryAlpha > 0.5);
    }

    // Slide opacities & gentle vertical poise
    const s0Op = 1 - seg(p, 0.14, 0.24);
    const s1In = ease(seg(p, 0.36, 0.46));
    const s1Out = 1 - seg(p, 0.56, 0.66);
    const s1Op = s1In * s1Out;
    const s2Op = ease(seg(p, 0.78, 0.88));

    const slideOps = [s0Op, s1Op, s2Op];
    const slideYs = [
      seg(p, 0.12, 0.26) * -18,
      (1 - s1In) * 20 - seg(p, 0.54, 0.66) * 18,
      (1 - s2Op) * 20,
    ];

    slides.forEach((slide, i) => {
      if (!slide) return;
      slide.style.opacity = slideOps[i].toFixed(3);
      slide.style.transform = `translate3d(0, ${slideYs[i].toFixed(1)}px, 0)`;
      slide.classList.toggle('is-interactive', slideOps[i] > 0.5);
    });

    // Exact target vertical border strips hugging the incoming dress plates
    const p0 = stageMetrics.plates[0];
    const p1 = stageMetrics.plates[1];
    const p2 = stageMetrics.plates[2];

    const leftBorderOfP1 = {
      t: p1.t,
      b: p1.b,
      l: Math.max(2, p1.l - 0.9),
      r: clamp(100 - Math.max(2, p1.l - 0.9) - 0.14, 10, 98),
    };

    const rightBorderOfP2 = {
      t: p2.t,
      b: p2.b,
      r: Math.max(2, p2.r - 0.9),
      l: clamp(100 - Math.max(2, p2.r - 0.9) - 0.14, 10, 98),
    };

    // Morph 0: Bridal Dress expands (0.14 -> 0.32) -> condenses into left border of Cowrie Dress (0.34 -> 0.48) -> stays until Slide II exits (0.56 -> 0.64)
    applyMorph(
      morphs[0],
      p0,
      leftBorderOfP1,
      seg(p, 0.14, 0.32),
      seg(p, 0.34, 0.48),
      1 - seg(p, 0.56, 0.64)
    );

    // Morph 1: Cowrie Dress expands (0.56 -> 0.74) -> condenses into right border of Igbo Dress (0.76 -> 0.90) -> stays through Slide III
    applyMorph(
      morphs[1],
      p1,
      rightBorderOfP2,
      seg(p, 0.56, 0.74),
      seg(p, 0.76, 0.90),
      1
    );
  };

  const scheduleFrame = () => {
    if (!rafPending) {
      rafPending = true;
      requestAnimationFrame(renderFrame);
    }
  };

  window.addEventListener('scroll', scheduleFrame, { passive: true });
  window.addEventListener(
    'resize',
    () => {
      measureStage();
      scheduleFrame();
    },
    { passive: true }
  );
  window.addEventListener('load', () => {
    measureStage();
    scheduleFrame();
  });

  measureStage();
  renderFrame();

  /* ------------------------------------------------------------------------
     4. Fullscreen Cinema Theater Modal
     ------------------------------------------------------------------------ */
  const cinemaModal = document.getElementById('cinemaModal');
  const modalFilm = document.getElementById('modalFilm');
  const filmTrigger = document.getElementById('filmTrigger');
  const cinemaBtn = document.getElementById('cinemaBtn');
  const closeCinema = document.getElementById('closeCinema');

  const openCinema = () => {
    if (!cinemaModal || !modalFilm) return;
    if (heroFilm) {
      modalFilm.currentTime = heroFilm.currentTime || 0;
      heroFilm.pause();
    }
    if (ambientFilm) ambientFilm.pause();

    cinemaModal.classList.add('is-open');
    cinemaModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked');

    modalFilm.muted = false;
    modalFilm.volume = 0.9;
    safePlay(modalFilm);
  };

  const dismissCinema = () => {
    if (!cinemaModal || !cinemaModal.classList.contains('is-open')) return;
    cinemaModal.classList.remove('is-open');
    cinemaModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is-locked');

    if (modalFilm) {
      if (heroFilm) heroFilm.currentTime = modalFilm.currentTime;
      modalFilm.pause();
    }
    if (heroFilm && window.scrollY < window.innerHeight) safePlay(heroFilm);
    if (ambientFilm && window.scrollY < window.innerHeight) safePlay(ambientFilm);
  };

  if (filmTrigger) {
    filmTrigger.addEventListener('click', openCinema);
    filmTrigger.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openCinema();
      }
    });
  }
  if (cinemaBtn) cinemaBtn.addEventListener('click', openCinema);
  if (closeCinema) closeCinema.addEventListener('click', dismissCinema);
  if (cinemaModal) {
    cinemaModal.addEventListener('click', (e) => {
      if (e.target === cinemaModal) dismissCinema();
    });
  }

  // Gallery video cards: hover to preview, click to open fullscreen cinema
  document.querySelectorAll('[data-video-open]').forEach((card) => {
    const preview = card.querySelector('video');
    card.addEventListener('mouseenter', () => {
      if (preview) safePlay(preview);
    });
    card.addEventListener('mouseleave', () => {
      if (preview) preview.pause();
    });
    card.addEventListener('click', openCinema);
  });

  /* ------------------------------------------------------------------------
     5. Couture Gallery Filtering
     ------------------------------------------------------------------------ */
  const filterBtns = document.querySelectorAll('[data-filter]');
  const galleryItems = document.querySelectorAll('.gallery-item');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');
      filterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      galleryItems.forEach((item) => {
        const cat = item.getAttribute('data-category');
        const show = filter === 'all' || cat === filter;
        item.classList.toggle('is-hidden', !show);
      });
    });
  });

  /* ------------------------------------------------------------------------
     6. Silent Dark-Room Full-Dress Plate Inspection
     ------------------------------------------------------------------------ */
  const inspectModal = document.getElementById('inspectModal');
  const inspectImg = document.getElementById('inspectImg');
  const inspectCaption = document.getElementById('inspectCaption');
  const closeInspect = document.getElementById('closeInspect');

  const openInspect = (el) => {
    if (!inspectModal || !inspectImg) return;
    inspectImg.src = el.getAttribute('data-inspect') || '';
    inspectImg.alt = el.getAttribute('data-caption') || 'Altaé Couture';
    if (inspectCaption) inspectCaption.textContent = el.getAttribute('data-caption') || '';
    inspectModal.classList.add('is-open');
    inspectModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked');
  };

  const dismissInspect = () => {
    if (!inspectModal || !inspectModal.classList.contains('is-open')) return;
    inspectModal.classList.remove('is-open');
    inspectModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is-locked');
  };

  document.querySelectorAll('[data-inspect]').forEach((el) => {
    el.addEventListener('click', () => openInspect(el));
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openInspect(el);
      }
    });
  });

  if (closeInspect) closeInspect.addEventListener('click', dismissInspect);
  if (inspectModal) {
    inspectModal.addEventListener('click', (e) => {
      if (e.target === inspectModal) dismissInspect();
    });
  }

  /* ------------------------------------------------------------------------
     7. Luxurious Newsletter Popup (THE PRIVATE LIST)
     ------------------------------------------------------------------------ */
  const newsletterModal = document.getElementById('newsletterModal');
  const closeNewsletterBtn = document.getElementById('closeNewsletter');
  const openNewsletterBtn = document.getElementById('openNewsletterBtn');
  const newsletterForm = document.getElementById('newsletterForm');
  const newsletterSuccess = document.getElementById('newsletterSuccess');
  const NEWSLETTER_KEY = 'altae_private_list_seen';

  const openNewsletter = () => {
    if (!newsletterModal) return;
    // Don't interrupt if another modal is already open
    if (
      (cinemaModal && cinemaModal.classList.contains('is-open')) ||
      (inspectModal && inspectModal.classList.contains('is-open'))
    ) {
      return;
    }
    newsletterModal.classList.add('is-open');
    newsletterModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked');
  };

  const dismissNewsletter = () => {
    if (!newsletterModal || !newsletterModal.classList.contains('is-open')) return;
    newsletterModal.classList.remove('is-open');
    newsletterModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is-locked');
    try {
      sessionStorage.setItem(NEWSLETTER_KEY, '1');
    } catch {}
  };

  if (closeNewsletterBtn) closeNewsletterBtn.addEventListener('click', dismissNewsletter);
  if (openNewsletterBtn) openNewsletterBtn.addEventListener('click', openNewsletter);
  if (newsletterModal) {
    newsletterModal.addEventListener('click', (e) => {
      if (e.target === newsletterModal) dismissNewsletter();
    });
  }

  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      newsletterForm.style.display = 'none';
      if (newsletterSuccess) newsletterSuccess.classList.add('is-visible');
      try {
        sessionStorage.setItem(NEWSLETTER_KEY, '1');
      } catch {}
    });
  }

  // Trigger gracefully once after visitor explores ~42% of the experience
  let newsletterTriggered = false;
  const checkNewsletterTrigger = () => {
    if (newsletterTriggered) return;
    try {
      if (sessionStorage.getItem(NEWSLETTER_KEY)) {
        newsletterTriggered = true;
        return;
      }
    } catch {}

    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollable > 0 && window.scrollY / scrollable > 0.42) {
      newsletterTriggered = true;
      setTimeout(openNewsletter, 500);
    }
  };
  window.addEventListener('scroll', checkNewsletterTrigger, { passive: true });

  /* ------------------------------------------------------------------------
     8. Adaptive Whisper Header, Mobile Drawer & Global ESC
     ------------------------------------------------------------------------ */
  const header = document.getElementById('header');
  const navLinks = document.querySelectorAll('.header__link');
  const sections = document.querySelectorAll('section[data-surface]');
  const menuBtn = document.getElementById('menuBtn');
  const drawer = document.getElementById('drawer');

  const updateHeaderScroll = () => {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 48);
  };
  window.addEventListener('scroll', updateHeaderScroll, { passive: true });
  updateHeaderScroll();

  if (sections.length && 'IntersectionObserver' in window) {
    const surfaceObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const surface = entry.target.getAttribute('data-surface');
          const sec = entry.target.getAttribute('data-section');
          if (header) header.classList.toggle('is-light', surface === 'ivory');
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('data-nav') === sec);
          });
        });
      },
      { rootMargin: '-45% 0px -48% 0px', threshold: 0 }
    );
    sections.forEach((s) => surfaceObs.observe(s));
  }

  const closeDrawer = () => {
    if (!drawer || !menuBtn) return;
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.textContent = 'Menu';
    document.body.classList.remove('is-locked');
  };

  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', () => {
      const open = drawer.classList.toggle('is-open');
      drawer.setAttribute('aria-hidden', String(!open));
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.textContent = open ? 'Close' : 'Menu';
      document.body.classList.toggle('is-locked', open);
    });
    drawer.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeDrawer));
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      dismissCinema();
      dismissInspect();
      dismissNewsletter();
      closeDrawer();
    }
  });

  /* ------------------------------------------------------------------------
     9. Weighted Silk Scroll Reveals
     ------------------------------------------------------------------------ */
  const fadeEls = document.querySelectorAll('[data-fade]');
  if (fadeEls.length && 'IntersectionObserver' in window && !reducedMotion) {
    const fadeObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );
    fadeEls.forEach((el) => fadeObs.observe(el));
  } else {
    fadeEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ------------------------------------------------------------------------
     10. Salon Private Invitation Brief
     ------------------------------------------------------------------------ */
  const salonForm = document.getElementById('salonForm');
  const salonBrief = document.getElementById('salonBrief');
  const briefText = document.getElementById('briefText');
  const copyBtn = document.getElementById('copyBtn');
  let latestBrief = '';

  if (salonForm) {
    salonForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(salonForm);
      const name = String(fd.get('name') || '').trim();
      const occasion = String(fd.get('occasion') || '').trim();
      const dateCity = String(fd.get('dateCity') || '').trim();
      const contact = String(fd.get('contact') || '').trim();
      const notes = String(fd.get('notes') || '').trim() || 'Open to atelier direction.';

      latestBrief = [
        `ALTAÉ PRIVATE SALON ENQUIRY`,
        `Name: ${name}`,
        `Occasion: ${occasion}`,
        `Date & Location: ${dateCity}`,
        `Contact: ${contact}`,
        `Direction: ${notes}`,
      ].join('\n');

      if (briefText) briefText.textContent = latestBrief;
      if (salonBrief) {
        salonBrief.classList.add('is-open');
        salonBrief.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      if (!latestBrief) return;
      try {
        await navigator.clipboard.writeText(latestBrief);
        copyBtn.textContent = 'Copied';
        setTimeout(() => {
          copyBtn.textContent = 'Copy Brief';
        }, 2200);
      } catch {
        copyBtn.textContent = 'Select Above';
      }
    });
  }
})();
