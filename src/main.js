import './styles/main.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { DioramaScene } from './three/DioramaScene.js';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasFinePointer = window.matchMedia('(pointer: fine)').matches;

function computeChapterFocus(el, isSticky = false) {
  if (!el) return -2;
  const rect = el.getBoundingClientRect();
  const vh = window.innerHeight || 1;
  if (isSticky) {
    if (rect.top > 0) return -rect.top / (vh * 0.85);
    if (rect.bottom < vh) return (vh - rect.bottom) / (vh * 0.85);
    return 0;
  }
  const center = rect.top + rect.height * 0.5;
  return (vh * 0.5 - center) / (vh * 0.85);
}

function initDioramaPortfolio() {
  const preloaderEl = document.getElementById('preloader');
  const preloaderPctEl = document.getElementById('preloader-percent');
  const preloaderFillEl = document.getElementById('preloader-fill');
  const canvas = document.getElementById('webgl-canvas');

  const cursorEl = document.getElementById('custom-cursor');
  const tooltipEl = document.getElementById('hero-hotspot-tooltip');
  const hotspotCodeEl = document.getElementById('hotspot-code');
  const hotspotTitleEl = document.getElementById('hotspot-title');
  const hotspotActionEl = document.getElementById('hotspot-action');

  let introPlayed = false;

  const playIntro = () => {
    if (introPlayed || prefersReducedMotion) return;
    introPlayed = true;

    const introTl = gsap.timeline({ defaults: { ease: 'power4.out' } });
    introTl
      .from('.hud-nav', { y: -24, opacity: 0, duration: 0.75 })
      .from('.line-inner', { yPercent: 115, skewY: 3, duration: 0.95, stagger: 0.12 }, '-=0.45')
      .from(
        ['.hero-kicker', '.hero-top-meta', '.hero-bottom-bar'],
        { y: 16, opacity: 0, duration: 0.75, stagger: 0.08 },
        '-=0.6'
      );
  };

  const dioramaScene = new DioramaScene(canvas, {
    onProgress: (ratio) => {
      const pct = Math.round(ratio * 100);
      if (preloaderPctEl) preloaderPctEl.textContent = `${pct.toString().padStart(3, '0')}%`;
      if (preloaderFillEl) preloaderFillEl.style.width = `${pct}%`;
    },
    onReady: () => {
      if (preloaderPctEl) preloaderPctEl.textContent = '100%';
      if (preloaderFillEl) preloaderFillEl.style.width = '100%';
      setTimeout(() => {
        preloaderEl?.classList.add('is-done');
        playIntro();
      }, 220);
    },
    onHoverChange: (info) => {
      if (!tooltipEl) return;
      if (info) {
        if (hotspotCodeEl) hotspotCodeEl.textContent = info.code;
        if (hotspotTitleEl) hotspotTitleEl.textContent = info.title;
        if (hotspotActionEl) hotspotActionEl.textContent = info.action;
        tooltipEl.classList.add('is-visible');
        cursorEl?.classList.add('is-inspecting');
      } else {
        tooltipEl.classList.remove('is-visible');
        cursorEl?.classList.remove('is-inspecting');
      }
    },
  });

  setTimeout(() => {
    if (preloaderEl && !preloaderEl.classList.contains('is-done')) {
      preloaderEl.classList.add('is-done');
      playIntro();
    }
  }, 4500);

  const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    touchMultiplier: 1.4,
  });

  lenis.on('scroll', ScrollTrigger.update);

  // Pointer & cursor tracking
  const targetPointer = { x: 0, y: 0 };
  const cursorPos = { x: -100, y: -100, targetX: -100, targetY: -100 };
  const tooltipPos = { x: -100, y: -100, initialized: false };

  const updatePointerFromEvent = (e) => {
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = -((e.clientY / window.innerHeight) * 2 - 1);
    targetPointer.x = nx;
    targetPointer.y = ny;
    dioramaScene.setPointerNdc(nx, ny);

    cursorPos.targetX = e.clientX;
    cursorPos.targetY = e.clientY;
    if (!tooltipPos.initialized) {
      tooltipPos.x = Math.min(e.clientX + 22, window.innerWidth - 235);
      tooltipPos.y = Math.min(e.clientY + 22, window.innerHeight - 105);
      tooltipPos.initialized = true;
    }
    if (cursorEl) cursorEl.style.opacity = '1';
  };

  if (hasFinePointer) {
    window.addEventListener('pointermove', updatePointerFromEvent, { passive: true });
    window.addEventListener('mousemove', updatePointerFromEvent, { passive: true });

    document.addEventListener('pointerleave', () => {
      if (cursorEl) cursorEl.style.opacity = '0';
      tooltipEl?.classList.remove('is-visible');
      dioramaScene.setPointerNdc(-99, -99);
    });
  }

  // Interactive click: spark burst in Hero or when inspecting 3D Bust
  const heroEl = document.getElementById('hero');
  window.addEventListener('click', (e) => {
    if (e.target.closest('a, button')) return;
    const hovered = dioramaScene.getHoveredInfo();
    const inHero = heroEl ? heroEl.getBoundingClientRect().bottom > 0 : false;
    if (!inHero && !hovered) return;

    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = -((e.clientY / window.innerHeight) * 2 - 1);
    dioramaScene.triggerClickBurst(nx, ny);

    if (dioramaScene.hoveredId === 'aboutMind') {
      dioramaScene.aboutPulse = 1.0;
    }

    if (hovered?.target) {
      const targetEl = document.querySelector(hovered.target);
      if (targetEl) {
        lenis.scrollTo(targetEl, { offset: 0 });
      }
    }
  });

  // Section 02 (About) Interactive Tabs & Cursor Spotlight
  const aboutCardEl = document.getElementById('about-card');
  const aboutTabs = document.querySelectorAll('[data-about-tab]');
  const aboutPanels = document.querySelectorAll('[data-about-panel]');

  aboutTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const mode = tab.dataset.aboutTab;
      aboutTabs.forEach((btn) => {
        const active = btn === tab;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });
      aboutPanels.forEach((panel) => {
        const show = panel.dataset.aboutPanel === mode;
        panel.classList.toggle('is-active', show);
        panel.hidden = !show;
      });
      dioramaScene.setAboutMode(mode);
    });
  });

  aboutCardEl?.addEventListener('pointermove', (e) => {
    const rect = aboutCardEl.getBoundingClientRect();
    aboutCardEl.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
    aboutCardEl.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
  });

  // Interactive 3D Depth Mode Toggle
  const depthToggleBtn = document.getElementById('depth-toggle-btn');
  const depthToggleLabel = document.getElementById('depth-toggle-label');
  let isHyperDepth = false;

  depthToggleBtn?.addEventListener('click', () => {
    isHyperDepth = !isHyperDepth;
    dioramaScene.setDepthMultiplier(isHyperDepth ? 1.85 : 1.0);
    depthToggleBtn.classList.toggle('is-hyper', isHyperDepth);
    if (depthToggleLabel) {
      depthToggleLabel.textContent = isHyperDepth ? 'HYPER 1.8X' : 'NORMAL';
    }
  });

  // Magnetic hover physics
  document.querySelectorAll('[data-magnetic]').forEach((el) => {
    el.addEventListener('pointerenter', () => cursorEl?.classList.add('is-hovering'));
    el.addEventListener('pointermove', (e) => {
      if (prefersReducedMotion || !hasFinePointer) return;
      const rect = el.getBoundingClientRect();
      const relX = e.clientX - (rect.left + rect.width / 2);
      const relY = e.clientY - (rect.top + rect.height / 2);
      gsap.to(el, { x: relX * 0.14, y: relY * 0.2, duration: 0.35, ease: 'power3.out' });
    });
    el.addEventListener('pointerleave', () => {
      cursorEl?.classList.remove('is-hovering');
      gsap.to(el, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.5)' });
    });
  });

  // Smooth anchor scrolling
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        lenis.scrollTo(targetEl, { offset: 0 });
      }
    });
  });

  // Hero headline scroll fade
  if (!prefersReducedMotion) {
    gsap.to('.hero-headline-block', {
      y: -70,
      opacity: 0,
      ease: 'none',
      scrollTrigger: {
        trigger: '.chapter-hero',
        start: '35% top',
        end: '82% top',
        scrub: true,
      },
    });

    document.querySelectorAll('.chapter-card, .work-item, .contact-card').forEach((card) => {
      gsap.from(card, {
        y: 36,
        opacity: 0,
        duration: 0.85,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: card,
          start: 'top 84%',
          once: true,
        },
      });
    });
  }

  const chapterEls = {
    about: document.getElementById('about'),
    stack: document.getElementById('stack'),
    works: document.getElementById('works'),
    philosophy: document.getElementById('philosophy'),
    contact: document.getElementById('contact'),
  };

  const hudScrollEl = document.getElementById('hud-scroll');
  const hudZEl = document.getElementById('hud-zdepth');
  const convergeReadoutEl = document.getElementById('hero-converge-readout');
  const aboutOpenReadoutEl = document.getElementById('about-open-readout');
  const heroTitleEl = document.querySelector('.hero-title');
  const smoothedTitlePointer = { x: 0, y: 0 };

  window.addEventListener('resize', () => {
    dioramaScene.resize(window.innerWidth, window.innerHeight);
    ScrollTrigger.refresh();
  });

  const startTime = performance.now();

  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);

    const elapsed = (performance.now() - startTime) * 0.001;
    const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    const totalScroll = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);

    let heroProgress = 0;
    if (heroEl) {
      const heroScrollSpan = Math.max(heroEl.offsetHeight - window.innerHeight, 1);
      heroProgress = Math.min(Math.max(window.scrollY / heroScrollSpan, 0), 1);
    }

    let aboutProgress = 0;
    if (chapterEls.about) {
      const rect = chapterEls.about.getBoundingClientRect();
      const span = Math.max(chapterEls.about.offsetHeight - window.innerHeight, 1);
      aboutProgress = Math.min(Math.max(-rect.top / span, 0), 1);
    }

    const scrollState = {
      heroProgress,
      aboutProgress,
      totalScroll,
      chapters: {
        about: computeChapterFocus(chapterEls.about, true),
        stack: computeChapterFocus(chapterEls.stack),
        works: computeChapterFocus(chapterEls.works),
        philosophy: computeChapterFocus(chapterEls.philosophy),
        contact: computeChapterFocus(chapterEls.contact),
      },
    };

    dioramaScene.update(elapsed, targetPointer, scrollState);

    if (aboutOpenReadoutEl) {
      const openPct = Math.round(Math.min(Math.max((aboutProgress - 0.06) / 0.66, 0), 1) * 100);
      aboutOpenReadoutEl.textContent = `${openPct.toString().padStart(3, '0')}%`;
    }

    if (hudScrollEl) {
      hudScrollEl.textContent = `${Math.round(totalScroll * 100)
        .toString()
        .padStart(3, '0')}%`;
    }
    if (hudZEl) {
      hudZEl.textContent = dioramaScene.camera.position.z.toFixed(2).padStart(5, '0');
    }
    if (convergeReadoutEl) {
      const pct = Math.round(Math.min(heroProgress / 0.72, 1) * 100);
      convergeReadoutEl.textContent = `${pct.toString().padStart(3, '0')}%`;
    }

    if (hasFinePointer) {
      if (!prefersReducedMotion) {
        smoothedTitlePointer.x += (targetPointer.x - smoothedTitlePointer.x) * 0.07;
        smoothedTitlePointer.y += (targetPointer.y - smoothedTitlePointer.y) * 0.07;

        if (heroTitleEl) {
          const mult = isHyperDepth ? 18 : 10;
          heroTitleEl.style.transform = `translate3d(${smoothedTitlePointer.x * -mult}px, ${
            smoothedTitlePointer.y * (mult * 0.6)
          }px, 0)`;
        }
      }

      if (cursorEl) {
        const cEase = prefersReducedMotion ? 1 : 0.18;
        cursorPos.x += (cursorPos.targetX - cursorPos.x) * cEase;
        cursorPos.y += (cursorPos.targetY - cursorPos.y) * cEase;
        cursorEl.style.transform = `translate3d(${cursorPos.x}px, ${cursorPos.y}px, 0)`;
      }

      if (tooltipEl && cursorPos.targetX >= 0) {
        const desiredX = Math.min(cursorPos.targetX + 22, window.innerWidth - 235);
        const desiredY = Math.min(cursorPos.targetY + 22, window.innerHeight - 105);
        const tEase = prefersReducedMotion ? 1 : 0.18;
        tooltipPos.x += (desiredX - tooltipPos.x) * tEase;
        tooltipPos.y += (desiredY - tooltipPos.y) * tEase;
        tooltipEl.style.transform = `translate3d(${tooltipPos.x}px, ${tooltipPos.y}px, 0)`;
      }
    }
  });

  gsap.ticker.lagSmoothing(0);
}

initDioramaPortfolio();
