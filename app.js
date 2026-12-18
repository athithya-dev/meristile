/* ==========================================================================
   MERISTILE™ — GSAP Motion Choreography, Hero Slider & Interactive Runway
   ========================================================================== */

(() => {
  'use strict';

  document.documentElement.classList.remove('no-js');

  const hasGSAP = typeof gsap !== 'undefined';
  const hasScrollTrigger = typeof ScrollTrigger !== 'undefined';
  if (hasGSAP && hasScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
  }

  let lenis = null;
  let hasPlayedInitialPreloader = false;

  /* ------------------------------------------------------------------------
     1. TOAST HELPER
  ------------------------------------------------------------------------ */
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 3600);
  }

  /* ------------------------------------------------------------------------
     2. REAL-TIME COUNTDOWN TO FRIDAY, 18 DECEMBER 2026
  ------------------------------------------------------------------------ */
  function initCountdown() {
    const daysEl = document.getElementById('cd-days');
    const hoursEl = document.getElementById('cd-hours');
    const minsEl = document.getElementById('cd-mins');
    const secsEl = document.getElementById('cd-secs');
    if (!daysEl || !hoursEl || !minsEl || !secsEl) return;

    const targetDate = new Date(2026, 11, 18, 19, 0, 0).getTime();
    const pad = (n) => String(Math.max(0, n)).padStart(2, '0');

    function update() {
      const diff = targetDate - Date.now();
      if (diff <= 0) {
        daysEl.textContent = '00';
        hoursEl.textContent = '00';
        minsEl.textContent = '00';
        secsEl.textContent = '00';
        return;
      }
      daysEl.textContent = pad(Math.floor(diff / (1000 * 60 * 60 * 24)));
      hoursEl.textContent = pad(Math.floor((diff / (1000 * 60 * 60)) % 24));
      minsEl.textContent = pad(Math.floor((diff / (1000 * 60)) % 60));
      secsEl.textContent = pad(Math.floor((diff / 1000) % 60));
    }

    update();
    setInterval(update, 1000);
  }

  /* ------------------------------------------------------------------------
     3. SAVE THE DATE (.ICS CALENDAR EXPORT)
  ------------------------------------------------------------------------ */
  function initSaveTheDate() {
    const btn = document.getElementById('save-date-btn');
    if (!btn) return;

    btn.addEventListener('click', () => {
      const icsContent = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//MERISTILE//Live Auction//EN',
        'CALSCALE:GREGORIAN',
        'BEGIN:VEVENT',
        'UID:meristile-first-auction-20261218@meristile.com',
        'DTSTAMP:20261214T170000Z',
        'DTSTART:20261218T190000',
        'DTEND:20261218T220000',
        'SUMMARY:MERISTILE™ First Live Auction & Shopping Experience',
        "DESCRIPTION:One Event. Two Platforms. Endless Finds. Watch us live on Whatnot & TikTok for curated Men's & Women's Fashion, Designer Bags, and Fine Perfumes.",
        'LOCATION:Live on Whatnot & TikTok',
        'END:VEVENT',
        'END:VCALENDAR'
      ].join('\r\n');

      const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'meristile-live-auction-18-dec-2026.ics';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      showToast('Calendar invite downloaded for Friday, 18 December 2026.');
    });
  }

  /* ------------------------------------------------------------------------
     4. MOBILE DRAWER & INTERACTIVE RUNWAY DECK
  ------------------------------------------------------------------------ */
  function initInteractions() {
    const menuToggle = document.getElementById('menu-toggle');
    const drawer = document.getElementById('mobile-drawer');
    const drawerLinks = document.querySelectorAll('.mobile-nav-link');

    function setDrawer(open) {
      if (!menuToggle || !drawer) return;
      menuToggle.classList.toggle('is-open', open);
      drawer.classList.toggle('is-open', open);
      menuToggle.setAttribute('aria-expanded', String(open));
      drawer.setAttribute('aria-hidden', String(!open));
      if (lenis) open ? lenis.stop() : lenis.start();
      if (open && hasGSAP) {
        gsap.fromTo(
          drawerLinks,
          { y: 24, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, stagger: 0.06, duration: 0.45, ease: 'power3.out' }
        );
      }
    }

    if (menuToggle) {
      menuToggle.addEventListener('click', () => {
        setDrawer(!menuToggle.classList.contains('is-open'));
      });
    }

    drawerLinks.forEach((link) => {
      link.addEventListener('click', () => setDrawer(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer && drawer.classList.contains('is-open')) {
        setDrawer(false);
      }
    });

    // Interactive Runway Deck Panels
    const deckPanels = document.querySelectorAll('.deck-panel');
    deckPanels.forEach((panel) => {
      const activate = () => {
        deckPanels.forEach((p) => p.classList.remove('is-expanded'));
        panel.classList.add('is-expanded');
      };
      panel.addEventListener('mouseenter', activate);
      panel.addEventListener('click', activate);
    });
  }

  /* ------------------------------------------------------------------------
     5. VIP FORM HANDLER
  ------------------------------------------------------------------------ */
  function initVipForm() {
    const form = document.getElementById('vip-form');
    const input = document.getElementById('vip-email');
    const feedback = document.getElementById('vip-feedback');
    if (!form || !input || !feedback) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = input.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        feedback.textContent = 'Please enter a valid email address.';
        input.focus();
        return;
      }

      feedback.textContent = `You’re on the priority list (${email}). See you live on Friday, 18 December 2026.`;
      input.value = '';
      showToast('VIP reminder registered for our First Live Auction.');
    });
  }

  /* ------------------------------------------------------------------------
     5B. FOOTER CUSTOMER MESSAGE FORM (NETLIFY FORMS -> meristile2026@gmail.com)
  ------------------------------------------------------------------------ */
  function initFooterMessageForm() {
    const form = document.getElementById('footer-message-form');
    const nameInput = document.getElementById('msg-name');
    const mobileInput = document.getElementById('msg-mobile');
    const bodyInput = document.getElementById('msg-body');
    const submitBtn = document.getElementById('msg-submit-btn');
    const feedback = document.getElementById('footer-msg-feedback');
    if (!form || !nameInput || !mobileInput || !bodyInput || !feedback) return;

    const btnLabel = submitBtn ? submitBtn.querySelector('span') : null;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      feedback.classList.remove('is-error');

      const name = nameInput.value.trim();
      const mobile = mobileInput.value.trim();
      const message = bodyInput.value.trim();
      const digitCount = mobile.replace(/\D/g, '').length;

      if (name.length < 2) {
        feedback.textContent = 'Please enter your name.';
        feedback.classList.add('is-error');
        nameInput.focus();
        return;
      }

      if (digitCount < 7) {
        feedback.textContent = 'Please enter a valid mobile number.';
        feedback.classList.add('is-error');
        mobileInput.focus();
        return;
      }

      if (message.length < 3) {
        feedback.textContent = 'Please enter your message.';
        feedback.classList.add('is-error');
        bodyInput.focus();
        return;
      }

      if (submitBtn) submitBtn.disabled = true;
      if (btnLabel) btnLabel.textContent = 'Sending...';

      try {
        const res = await fetch('/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams(new FormData(form)).toString()
        });

        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }

        form.reset();
        feedback.textContent = `Thank you, ${name}. Your message has been sent to meristile2026@gmail.com.`;
        showToast('Message sent to Meristile Concierge.');
      } catch (err) {
        feedback.textContent = 'Could not send right now. Please write directly to meristile2026@gmail.com.';
        feedback.classList.add('is-error');
      } finally {
        if (submitBtn) submitBtn.disabled = false;
        if (btnLabel) btnLabel.textContent = 'Send Message';
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. MANIFESTO WORD SPLITTER
  ------------------------------------------------------------------------ */
  function prepareManifestoWords() {
    const el = document.getElementById('manifesto-text');
    if (!el) return [];
    const words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words
      .map((word) => `<span class="manifesto-word">${word}</span>`)
      .join(' ');
    return el.querySelectorAll('.manifesto-word');
  }

  /* ------------------------------------------------------------------------
     7. FULL-BLEED EDITORIAL HERO SLIDESHOW (GSAP)
  ------------------------------------------------------------------------ */
  function initHeroSlideshow(reduceMotion) {
    const slides = Array.from(document.querySelectorAll('.hero-slide'));
    const dots = Array.from(document.querySelectorAll('.hero-dot'));
    const prevBtn = document.getElementById('hero-prev');
    const nextBtn = document.getElementById('hero-next');
    if (!slides.length) return;

    let current = 0;
    let timer = null;
    let isAnimating = false;

    function goToSlide(nextIndex) {
      const targetIdx = (nextIndex + slides.length) % slides.length;
      if (targetIdx === current || isAnimating) return;

      const outgoing = slides[current];
      const incoming = slides[targetIdx];

      dots.forEach((d, idx) => d.classList.toggle('is-active', idx === targetIdx));

      if (!hasGSAP || reduceMotion) {
        outgoing.classList.remove('is-active');
        incoming.classList.add('is-active');
        current = targetIdx;
        return;
      }

      isAnimating = true;
      const inImg = incoming.querySelector('.hero-slide-img');
      const inLines = incoming.querySelectorAll('.line-inner');
      const inMeta = incoming.querySelectorAll('.hero-slide-kicker, .hero-slide-actions');

      gsap.set(incoming, { autoAlpha: 0, zIndex: 3 });
      gsap.set(outgoing, { zIndex: 2 });
      gsap.set(inLines, { yPercent: 105, autoAlpha: 0 });
      gsap.set(inMeta, { y: 18, autoAlpha: 0 });

      const tl = gsap.timeline({
        onComplete: () => {
          outgoing.classList.remove('is-active');
          gsap.set(outgoing, { autoAlpha: 0, zIndex: 1 });
          incoming.classList.add('is-active');
          gsap.set(incoming, { zIndex: 2 });
          current = targetIdx;
          isAnimating = false;
        }
      });

      tl.to(incoming, { autoAlpha: 1, duration: 0.9, ease: 'power2.inOut' })
        .fromTo(inImg, { scale: 1.07 }, { scale: 1, duration: 1.4, ease: 'power2.out' }, '<')
        .to(inLines, { yPercent: 0, autoAlpha: 1, duration: 0.85, stagger: 0.1, ease: 'power3.out' }, '-=0.55')
        .to(inMeta, { y: 0, autoAlpha: 1, duration: 0.65, stagger: 0.08, ease: 'power3.out' }, '-=0.55');
    }

    function resetAutoplay() {
      clearInterval(timer);
      if (reduceMotion) return;
      timer = setInterval(() => goToSlide(current + 1), 6200);
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        goToSlide(current - 1);
        resetAutoplay();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        goToSlide(current + 1);
        resetAutoplay();
      });
    }

    dots.forEach((dot, idx) => {
      dot.addEventListener('click', () => {
        goToSlide(idx);
        resetAutoplay();
      });
    });

    resetAutoplay();
  }

  /* ------------------------------------------------------------------------
     8. GSAP + LENIS CHOREOGRAPHY
  ------------------------------------------------------------------------ */
  function initMotion() {
    const preloader = document.getElementById('preloader');
    const manifestoWords = prepareManifestoWords();

    if (!hasGSAP) {
      document.body.classList.remove('is-loading');
      if (preloader) preloader.style.display = 'none';
      manifestoWords.forEach((w) => (w.style.opacity = '1'));
      initHeroSlideshow(true);
      return;
    }

    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: '(min-width: 1025px)',
        isTouchOrMobile: '(max-width: 1024px)',
        reduceMotion: '(prefers-reduced-motion: reduce)'
      },
      (context) => {
        const { isDesktop, reduceMotion } = context.conditions;

        if (!reduceMotion && typeof Lenis !== 'undefined') {
          lenis = new Lenis({
            duration: 1.2,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smoothWheel: true,
            touchMultiplier: 1.5
          });

          if (hasScrollTrigger) {
            lenis.on('scroll', ScrollTrigger.update);
          }

          gsap.ticker.add((time) => {
            lenis.raf(time * 1000);
          });
          gsap.ticker.lagSmoothing(0);
        }

        // Smooth anchor scrolling
        document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
          anchor.addEventListener('click', (e) => {
            const href = anchor.getAttribute('href');
            if (!href || href === '#') return;
            const target = document.querySelector(href);
            if (!target) return;
            e.preventDefault();
            if (lenis) {
              lenis.scrollTo(target, { offset: -74 });
            } else {
              target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
            }
          });
        });

        initHeroSlideshow(reduceMotion);

        if (reduceMotion) {
          document.body.classList.remove('is-loading');
          if (preloader) preloader.style.display = 'none';
          gsap.set('.manifesto-word', { opacity: 1 });
          return () => {};
        }

        // A. Preloader -> First Hero Slide Reveal (reusable for Replay Intro)
        const countObj = { val: 0 };
        const countEl = document.getElementById('preloader-count');
        const statusEl = document.getElementById('preloader-status');
        const statusStages = [
          'PREPARING THE ATELIER',
          'TAILORING & LEATHER GOODS',
          'CURATING FINE FRAGRANCES',
          'LOVE EVERY FIND'
        ];
        const firstSlide = document.querySelector('.hero-slide.is-active');
        const firstLines = firstSlide ? firstSlide.querySelectorAll('.line-inner') : [];
        const firstMeta = firstSlide ? firstSlide.querySelectorAll('.hero-slide-kicker, .hero-slide-actions') : [];

        function playPreloader() {
          if (!preloader) return;
          document.body.classList.add('is-loading');
          preloader.style.display = 'grid';
          countObj.val = 0;
          if (countEl) countEl.textContent = '00';
          if (statusEl) statusEl.textContent = statusStages[0];

          gsap.set('.preloader-curtain--top, .preloader-curtain--bottom', { yPercent: 0 });
          gsap.set('.preloader-inner, .preloader-aura', { y: 0, autoAlpha: 1 });
          gsap.set('.preloader-bar-fill', { scaleX: 0 });
          gsap.set(firstLines, { yPercent: 110, autoAlpha: 0 });
          gsap.set(firstMeta, { y: 20, autoAlpha: 0 });

          const master = gsap.timeline({
            onComplete: () => {
              document.body.classList.remove('is-loading');
              preloader.style.display = 'none';
              if (hasScrollTrigger) ScrollTrigger.refresh();
            }
          });

          master
            .fromTo(
              '.emblem-part',
              { y: 14, scale: 0.92, autoAlpha: 0 },
              { y: 0, scale: 1, autoAlpha: 1, duration: 0.6, stagger: 0.04, ease: 'power3.out' }
            )
            .fromTo(
              '.preloader-wordmark, .preloader-tagline',
              { y: 14, autoAlpha: 0 },
              { y: 0, autoAlpha: 1, duration: 0.55, stagger: 0.08, ease: 'power3.out' },
              '-=0.3'
            )
            .to(
              '.preloader-bar-fill',
              {
                scaleX: 1,
                duration: 1.75,
                ease: 'power2.inOut'
              },
              '-=0.35'
            )
            .to(
              countObj,
              {
                val: 100,
                duration: 1.75,
                ease: 'power2.inOut',
                onUpdate: () => {
                  const pct = Math.round(countObj.val);
                  if (countEl) countEl.textContent = String(pct).padStart(2, '0');
                  if (statusEl) {
                    const idx = Math.min(
                      statusStages.length - 1,
                      Math.floor((pct / 100) * statusStages.length)
                    );
                    statusEl.textContent = statusStages[idx];
                  }
                }
              },
              '<'
            )
            .to('.preloader-inner, .preloader-aura', {
              y: -22,
              autoAlpha: 0,
              duration: 0.45,
              ease: 'power2.in'
            })
            .to(
              '.preloader-curtain--top',
              {
                yPercent: -100,
                duration: 0.9,
                ease: 'power4.inOut'
              },
              '-=0.1'
            )
            .to(
              '.preloader-curtain--bottom',
              {
                yPercent: 100,
                duration: 0.9,
                ease: 'power4.inOut'
              },
              '<'
            )
            .add(() => {
              document.body.classList.remove('is-loading');
            }, '-=0.5')
            .fromTo(
              '.hero-slide.is-active .hero-slide-img',
              { scale: 1.08 },
              { scale: 1, duration: 1.4, ease: 'power2.out' },
              '-=0.65'
            )
            .to(
              firstLines,
              {
                yPercent: 0,
                autoAlpha: 1,
                duration: 0.95,
                stagger: 0.12,
                ease: 'power4.out'
              },
              '-=0.95'
            )
            .to(
              firstMeta,
              {
                y: 0,
                autoAlpha: 1,
                duration: 0.75,
                stagger: 0.08,
                ease: 'power3.out'
              },
              '-=0.7'
            );
        }

        if (!hasPlayedInitialPreloader) {
          hasPlayedInitialPreloader = true;
          playPreloader();
        } else {
          document.body.classList.remove('is-loading');
          if (preloader) preloader.style.display = 'none';
        }

        const replayBtn = document.getElementById('replay-intro-btn');
        if (replayBtn && !replayBtn.dataset.bound) {
          replayBtn.dataset.bound = 'true';
          replayBtn.addEventListener('click', () => {
            if (lenis) {
              lenis.scrollTo(0, { immediate: true });
            } else {
              window.scrollTo({ top: 0, behavior: 'auto' });
            }
            playPreloader();
          });
        }

        // B. Infinite Marquee
        const marqueeTween = gsap.to('.marquee-track', {
          xPercent: -50,
          duration: 32,
          ease: 'none',
          repeat: -1
        });

        // C. ScrollTriggers (top to bottom)
        if (hasScrollTrigger) {
          const header = document.getElementById('site-header');
          ScrollTrigger.create({
            start: 40,
            onUpdate: (self) => {
              if (header) header.classList.toggle('is-scrolled', self.scroll() > 40);
              const velBoost = Math.min(2.6, 1 + Math.abs(self.getVelocity()) / 1200);
              gsap.to(marqueeTween, { timeScale: velBoost, duration: 0.3, overwrite: true });
            }
          });

          // Heritage statement word scrub
          if (manifestoWords.length) {
            gsap.to(manifestoWords, {
              opacity: 1,
              stagger: 0.12,
              ease: 'none',
              scrollTrigger: {
                trigger: '#statement',
                start: 'top 82%',
                end: 'center 52%',
                scrub: 0.5
              }
            });
          }

          document.querySelectorAll('.reveal-fade').forEach((el) => {
            gsap.from(el, {
              y: 26,
              autoAlpha: 0,
              duration: 0.85,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: el,
                start: 'top 86%',
                once: true
              }
            });
          });

          document.querySelectorAll('.reveal-lines').forEach((el) => {
            gsap.from(el, {
              y: 34,
              autoAlpha: 0,
              duration: 0.95,
              ease: 'power4.out',
              scrollTrigger: {
                trigger: el,
                start: 'top 86%',
                once: true
              }
            });
          });

          // Bento tiles stagger reveal
          ScrollTrigger.batch('.bento-tile', {
            start: 'top 85%',
            once: true,
            onEnter: (batch) => {
              gsap.from(batch, {
                y: 36,
                autoAlpha: 0,
                duration: 0.9,
                stagger: 0.12,
                ease: 'power3.out',
                overwrite: true
              });
            }
          });

          // Evening Atelier cards stagger reveal
          ScrollTrigger.batch('.evening-card', {
            start: 'top 86%',
            once: true,
            onEnter: (batch) => {
              gsap.from(batch, {
                y: 32,
                autoAlpha: 0,
                duration: 0.85,
                stagger: 0.1,
                ease: 'power3.out',
                overwrite: true
              });
            }
          });

          // Runway deck entrance
          gsap.from('.deck-panel', {
            y: 30,
            autoAlpha: 0,
            duration: 0.8,
            stagger: 0.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: '#runway-deck',
              start: 'top 84%',
              once: true
            }
          });

          // Seal continuous orbit
          gsap.to('.maison-seal-ring', {
            rotation: 360,
            duration: 48,
            repeat: -1,
            ease: 'none'
          });
        }

        // D. Desktop Custom Cursor & Magnetic Buttons
        if (isDesktop) {
          const ring = document.querySelector('.cursor-ring');
          const dot = document.querySelector('.cursor-dot');
          const label = document.querySelector('.cursor-label');

          if (ring && dot) {
            gsap.set([ring, dot], { xPercent: -50, yPercent: -50 });
            const xRing = gsap.quickTo(ring, 'x', { duration: 0.4, ease: 'power3.out' });
            const yRing = gsap.quickTo(ring, 'y', { duration: 0.4, ease: 'power3.out' });
            const xDot = gsap.quickTo(dot, 'x', { duration: 0.1, ease: 'power2.out' });
            const yDot = gsap.quickTo(dot, 'y', { duration: 0.1, ease: 'power2.out' });

            window.addEventListener('mousemove', (e) => {
              ring.style.opacity = '1';
              dot.style.opacity = '1';
              xRing(e.clientX);
              yRing(e.clientY);
              xDot(e.clientX);
              yDot(e.clientY);
            });

            document.querySelectorAll('[data-cursor]').forEach((el) => {
              el.addEventListener('mouseenter', () => {
                if (label) label.textContent = el.getAttribute('data-cursor') || 'VIEW';
                ring.classList.add('is-active');
              });
              el.addEventListener('mouseleave', () => {
                ring.classList.remove('is-active');
              });
            });
          }

          document.querySelectorAll('.magnetic-btn').forEach((btn) => {
            const xTo = gsap.quickTo(btn, 'x', { duration: 0.45, ease: 'power3.out' });
            const yTo = gsap.quickTo(btn, 'y', { duration: 0.45, ease: 'power3.out' });

            btn.addEventListener('mousemove', (e) => {
              const rect = btn.getBoundingClientRect();
              xTo((e.clientX - (rect.left + rect.width / 2)) * 0.22);
              yTo((e.clientY - (rect.top + rect.height / 2)) * 0.22);
            });

            btn.addEventListener('mouseleave', () => {
              xTo(0);
              yTo(0);
            });
          });
        }

        return () => {
          if (lenis) {
            lenis.destroy();
            lenis = null;
          }
        };
      }
    );

    if (document.fonts && document.fonts.ready && hasScrollTrigger) {
      document.fonts.ready.then(() => {
        ScrollTrigger.refresh();
      });
    }
  }

  /* ------------------------------------------------------------------------
     BOOT
  ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    initCountdown();
    initSaveTheDate();
    initInteractions();
    initVipForm();
    initFooterMessageForm();
    initMotion();
  });
})();
