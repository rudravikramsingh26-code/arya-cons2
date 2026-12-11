/**
 * Aarya Consultants — GSAP 3 + ScrollTrigger Animation Engine
 * Covers: hero entrance, scroll reveals, stagger grids, counters,
 *         floating badge ambient motion, magnetic hover, footer entrance.
 */

(function () {
  'use strict';

  /* ── Guard: no GSAP → silent graceful skip ── */
  if (typeof gsap === 'undefined') return;

  /* ── Respect prefers-reduced-motion ── */
  const reducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reducedMotion) {
    /* still run counters — they're informational, not purely decorative */
    initCounters();
    return;
  }

  /* ── Register ScrollTrigger ── */
  if (typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
  }

  /* ─────────────────────────────────────────────────────────
   * UTIL HELPERS
   * ───────────────────────────────────────────────────────── */
  function q(sel, ctx) { return (ctx || document).querySelector(sel); }
  function qa(sel, ctx) { return [...(ctx || document).querySelectorAll(sel)]; }

  /* ─────────────────────────────────────────────────────────
   * 1. GLOBAL DEFAULTS
   * ───────────────────────────────────────────────────────── */
  gsap.defaults({ ease: 'power3.out' });

  /* ─────────────────────────────────────────────────────────
   * 2. NAV ENTRANCE (every page)
   * ───────────────────────────────────────────────────────── */
  const navEl = q('header nav');
  if (navEl) {
    gsap.from(navEl, {
      y: -20,
      opacity: 0,
      duration: 0.65,
      clearProps: 'transform,opacity'
    });
  }

  /* ─────────────────────────────────────────────────────────
   * 3. PAGE HERO ENTRANCE
   *    Works for both index .hero and inner .page-hero
   * ───────────────────────────────────────────────────────── */
  const heroSection = q('.page-hero') || q('.hero');

  if (heroSection) {
    const tl = gsap.timeline({ delay: 0.1, defaults: { ease: 'power3.out' } });

    const eyebrow   = q('.eyebrow', heroSection);
    const heading   = q('h1', heroSection);
    const subPara   = q('p', heroSection);
    const ctaBtns   = qa('.pill, .btn-default', heroSection);
    const heroArt   = q('.dashboard, .hero-art, .hero-visual', heroSection);
    const floats    = qa('.floating-card', heroSection);

    if (eyebrow)   tl.from(eyebrow,  { y: 20, opacity: 0, duration: 0.55 });
    // heading reveal handled by enhancements.js (word-split)
    if (subPara)   tl.from(subPara,  { y: 22, opacity: 0, duration: 0.70 }, '-=0.52');
    if (ctaBtns.length) {
      tl.from(ctaBtns, {
        y: 18, opacity: 0, stagger: 0.10, duration: 0.60,
        clearProps: 'transform,opacity'
      }, '-=0.50');
    }
    if (heroArt) {
      tl.from(heroArt, {
        y: 42, opacity: 0, scale: 0.96, duration: 0.90,
        ease: 'power2.out',
        clearProps: 'transform'       // lets CSS :hover / tilt work
      }, '-=0.60');
    }
    if (floats.length && window.innerWidth > 768) {
      tl.from(floats, {
        y: 28, scale: 0.82, opacity: 0,
        stagger: 0.13, duration: 0.75,
        ease: 'back.out(1.5)',
        clearProps: 'all'
      }, '-=0.50');
    }

    const mobilePills = qa('.mobile-card-pill', heroSection);
    if (mobilePills.length && window.innerWidth <= 768) {
      tl.from(mobilePills, {
        y: 18, opacity: 0,
        stagger: 0.10, duration: 0.55,
        clearProps: 'all'
      }, '-=0.40');
    }

    /* Ambient float on hero badges — gentle yoyo loops */
    floats.forEach((fc, i) => {
      gsap.to(fc, {
        y:        i % 2 === 0 ? '-=9' : '+=8',
        duration: 2.6 + i * 0.5,
        repeat:   -1,
        yoyo:     true,
        ease:     'sine.inOut',
        delay:    i * 0.4
      });
    });
  }

  /* ─────────────────────────────────────────────────────────
   * 4. SCROLL-TRIGGERED SECTION HEADER REVEALS
   *    Eyebrow → H2 → description on every <section>
   * ───────────────────────────────────────────────────────── */
  if (typeof ScrollTrigger !== 'undefined') {

    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReducedMotion) {
      qa('section').forEach(sec => {
        const eye  = q(':scope > .eyebrow, :scope > .wrap > .eyebrow, :scope > div > .eyebrow', sec);
        const h2   = q(':scope > h2, :scope > .wrap > h2, :scope > .wrap > div > h2', sec);
        const desc = q(':scope > p:not(.card p):not(.role-card p), :scope > .wrap > p, :scope > .wrap > div > p', sec);

        if (!eye && !h2) return;

        const stTl = gsap.timeline({
          scrollTrigger: {
            trigger: sec,
            start: 'top 88%',
            toggleActions: 'play none none none',
            once: true
          }
        });

        if (eye)  stTl.from(eye,  { opacity: 0, y: 8,  duration: 0.36, ease: 'power3.out', clearProps: 'all' });
        if (h2)   stTl.from(h2,   { opacity: 0, y: 12, duration: 0.44, ease: 'power3.out', clearProps: 'all' }, eye ? '-=0.22' : '0');
        if (desc && desc !== h2) stTl.from(desc, { opacity: 0, y: 8, duration: 0.40, ease: 'power3.out', clearProps: 'all' }, '-=0.28');
      });

      const GRID_SELECTORS = [
        '.grid-2',
        '.grid-3',
        '.grid-4',
        '.grid-5',
        '.why-grid',
        '.pillars',
        '.hubs-grid',
        '.contact-grid',
        '.career-grid',
        '.map-grid',
        '.values-grid',
        '.feat-list',
        '.channel-list',
        '.cred-grid',
        '.footer-grid',
      ];

      if (window.innerWidth > 992) {
        GRID_SELECTORS.forEach(sel => {
          qa(sel).forEach(container => {
            if (container.closest('.page-hero, .hero')) return;

            const kids = [...container.children];
            if (!kids.length) return;

            gsap.from(kids, {
              scrollTrigger: {
                trigger: container,
                start:   'top 88%',
                toggleActions: 'play none none none',
                once: true
              },
              opacity:  0,
              y:        12,
              duration: 0.44,
              stagger:  0.045,
              ease:     'power3.out',
              clearProps: 'all'
            });
          });
        });

        qa('.role-card').forEach((card, i) => {
          gsap.from(card, {
            scrollTrigger: {
              trigger: card,
              start:   'top 88%',
              toggleActions: 'play none none none',
              once: true
            },
            opacity:  0,
            y:        10,
            duration: 0.42,
            delay:    Math.min(i, 5) * 0.045,
            ease:     'power3.out',
            clearProps: 'all'
          });
        });
      }

      qa('.cta-banner, .consult-strip, .form-box').forEach(el => {
        gsap.from(el, {
          scrollTrigger: {
            trigger: el,
            start:   'top 88%',
            toggleActions: 'play none none none',
            once: true
          },
          opacity:  0,
          y:        12,
          duration: 0.46,
          ease:     'power3.out',
          clearProps: 'all'
        });
      });

      window.addEventListener('load', () => {
        ScrollTrigger.refresh();
      });
    }

  } /* end ScrollTrigger block */

  initCounters();

  function initCounters() {
    const els = qa('.counter[data-target]');
    if (!els.length) return;
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    els.forEach(el => {
      const target   = parseFloat(el.getAttribute('data-target')) || 0;
      const isLarge  = target >= 1000;
      const isFloat  = !Number.isInteger(target);
      const obj      = { val: 0 };

      function formatVal(v) {
        if (isLarge) return Math.round(v).toLocaleString('en-IN') + '+';
        if (isFloat) return v.toFixed(1) + '%';
        return Math.round(v) + '+';
      }

      function runCounter() {
        if (reduced || typeof gsap === 'undefined') {
          el.textContent = formatVal(target);
          return;
        }
        gsap.to(obj, {
          val:      target,
          duration: 1.4,
          ease:     'power3.out',
          onUpdate() { el.textContent = formatVal(obj.val); }
        });
      }

      if (typeof ScrollTrigger !== 'undefined' && !reduced) {
        ScrollTrigger.create({
          trigger: el,
          start:   'top 88%',
          once:    true,
          onEnter: runCounter
        });
      } else {
        runCounter();
      }
    });
  }

  const headerEl = q('header');
  if (headerEl && typeof ScrollTrigger !== 'undefined') {
    ScrollTrigger.create({
      start:  'top top',
      end:    '+=1',
      onUpdate: self => {
        headerEl.style.boxShadow =
          self.progress > 0 ? '0 10px 28px rgba(11,23,51,.08)' : 'none';
      }
    });
  }

})(); // end IIFE
