(() => {
  'use strict';

  const TEAM_MEMBERS = [
  {
    id: 'sumanth',
    step: 'MEMBER 01 OF 07',
    initials: 'SU',
    photo: 'assets/portraits/sumanth.jpg',
    photoWidth: 883,
    photoHeight: 1024,
    name: 'SUMANTH',
    role: 'Captain',
    badgeClass: 'role-badge--captain',
    strengths: ['Strong communication', 'Discipline'],
    detailLabel: 'Why was he chosen?',
    detailText: 'Strong leadership qualities.',
    goalLabel: 'Role',
    goalText: 'Guiding the team with confidence and responsibility.',
  },
  {
    id: 'nandhan',
    step: 'MEMBER 02 OF 07',
    initials: 'NA',
    photo: 'assets/portraits/nandhan.jpg',
    photoWidth: 798,
    photoHeight: 1024,
    name: 'NANDHAN',
    role: 'Vice-Captain',
    badgeClass: 'role-badge--vice',
    strengths: ['Photography', 'Logical Thinking'],
    detailLabel: 'Why was he chosen?',
    detailText: 'Responsible, supportive and team-oriented.',
    goalLabel: 'Aim',
    goalText: 'Become a better leader and improve communication skills.',
  },
  {
    id: 'duschith',
    step: 'MEMBER 03 OF 07',
    initials: 'KD',
    photo: 'assets/portraits/duschith.jpg',
    photoWidth: 768,
    photoHeight: 1024,
    name: 'K.R DUSCHITH',
    role: 'Team Member',
    badgeClass: '',
    strengths: ['Vibe-Coding', 'Drawing', 'Gaming'],
    detailLabel: 'Current Projects',
    detailText: 'Project BEI – A Local-First Personal AI Assistant.',
    goalLabel: 'Aim',
    goalText: 'Build a career in Cybersecurity.',
  },
  {
    id: 'abhitha',
    step: 'MEMBER 04 OF 07',
    initials: 'AB',
    photo: 'assets/portraits/abhitha.jpg',
    photoWidth: 820,
    photoHeight: 1024,
    name: 'ABHITHA',
    role: 'Team Member',
    badgeClass: '',
    strengths: ['Quick Learner', 'Dedicated', 'Analytical Thinker'],
    detailLabel: 'Why was she chosen?',
    detailText: 'Team player, takes initiative and responsibility, adapts quickly.',
    goalLabel: 'Aim',
    goalText: 'Develop leadership qualities and strengthen communication skills.',
  },
  {
    id: 'meghana',
    step: 'MEMBER 05 OF 07',
    initials: 'MB',
    photo: 'assets/portraits/meghana.jpg',
    photoWidth: 778,
    photoHeight: 1024,
    name: 'MEGHANA BM',
    role: 'Team Member',
    badgeClass: '',
    strengths: ['Cooking'],
    detailLabel: 'Why was she chosen?',
    detailText: 'Smart ideas, clear communication and teamwork.',
    goalLabel: 'Aim',
    goalText: 'Make her family proud and get a good job.',
  },
  {
    id: 'jeeva',
    step: 'MEMBER 06 OF 07',
    initials: 'JE',
    photo: 'assets/portraits/jeeva.jpg',
    photoWidth: 696,
    photoHeight: 1024,
    name: 'JEEVA',
    role: 'Team Member',
    badgeClass: '',
    strengths: ['Self-motivated', 'Quick learner'],
    detailLabel: 'Why was he chosen?',
    detailText: 'Takes responsibility and works well with the team.',
    goalLabel: 'Aim',
    goalText: 'To become a rider and a successful person.',
  },
  {
    id: 'harish',
    step: 'MEMBER 07 OF 07',
    initials: 'HM',
    photo: 'assets/portraits/harish.jpg',
    photoWidth: 887,
    photoHeight: 1024,
    name: 'HARISH M',
    role: 'Team Member',
    badgeClass: '',
    strengths: ['Curiosity to explore and learn', 'Self-motivated', 'Dedicated'],
    detailLabel: 'Why was he chosen?',
    detailText: 'Takes responsibility, accepts challenges and works towards improvement.',
    goalLabel: 'Aim',
    goalText: 'Develop leadership qualities and build confidence.',
  },
];

const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
let isMotionPaused = reducedMotionQuery.matches;

/* -------------------------------------------------------------------------
   1. Ambient Topographic Wave Mesh Canvas (Trig Lookup + Viewport Culling)
   ------------------------------------------------------------------------- */
function initTopoCanvas() {
  const canvas = document.getElementById('topo-canvas');
  if (!canvas) return { setPaused: () => {} };

  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return { setPaused: () => {} };

  let width = 0;
  let height = 0;
  let dpr = 1;
  let rafId = null;
  let time = 0;
  let lastTs = 0;
  let lastDrawTs = 0;
  let scrollProgress = 0;
  let steps = 64;
  let cosTable = new Float32Array(0);
  let sinTable = new Float32Array(0);
  let isCoveredByOpaqueSection = false;
  let resizeRaf = null;

  function buildTrigTable(segCount) {
    steps = segCount;
    cosTable = new Float32Array(steps + 1);
    sinTable = new Float32Array(steps + 1);
    for (let i = 0; i <= steps; i++) {
      const theta = (i / steps) * Math.PI * 2;
      cosTable[i] = Math.cos(theta);
      sinTable[i] = Math.sin(theta);
    }
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildTrigTable(width < 768 ? 48 : 68);
    drawFrame(time);
  }

  function drawRibbonCluster({ originX, originY, baseRadius, rings, phase, colorStops }) {
    for (let r = 0; r < rings; r++) {
      const ratio = r / rings;
      const radius = baseRadius * (0.16 + ratio * 0.92);
      const alpha = 0.02 + Math.sin(ratio * Math.PI) * 0.065;
      const amp1 = 18 + ratio * 36;
      const amp2 = 12 + ratio * 22;
      const phase1 = phase + ratio * 2.4;
      const phase2 = -phase * 0.7 + ratio * 3.1;

      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const theta = (i / steps) * Math.PI * 2;
        const radiusWithWave = radius + Math.sin(theta * 3 + phase1) * amp1 + Math.cos(theta * 2 + phase2) * amp2;
        const x = originX + cosTable[i] * radiusWithWave * 1.18;
        const y = originY + sinTable[i] * radiusWithWave * 0.92;

        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.closePath();

      ctx.strokeStyle =
        ratio > 0.55
          ? `rgba(${colorStops.secondary}, ${alpha.toFixed(3)})`
          : `rgba(${colorStops.primary}, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 0.85;
      ctx.stroke();
    }
  }

  function drawFrame(t) {
    ctx.clearRect(0, 0, width, height);

    const scrollShift = scrollProgress * 110;
    const minDim = Math.min(width, height);
    const scaleBase = Math.max(220, minDim * 0.44);
    const ringCount = width < 768 ? 18 : 24;

    // Upper-left contour ribbon (quiet neutral hairline + subtle violet trace)
    drawRibbonCluster({
      originX: width * 0.06,
      originY: height * 0.14 - scrollShift * 0.45,
      baseRadius: scaleBase,
      rings: ringCount,
      phase: t * 0.28,
      colorStops: { primary: '113, 113, 122', secondary: '109, 40, 217' },
    });

    // Lower-right contour ribbon
    drawRibbonCluster({
      originX: width * 0.92,
      originY: height * 0.86 + scrollShift * 0.35,
      baseRadius: scaleBase * 1.08,
      rings: ringCount + 2,
      phase: -t * 0.22 + 1.4,
      colorStops: { primary: '82, 82, 91', secondary: '124, 58, 237' },
    });
  }

  function loop(ts) {
    if (isMotionPaused || document.hidden || isCoveredByOpaqueSection) {
      rafId = null;
      return;
    }

    if (!lastTs) lastTs = ts;
    // Cap redraw cadence at ~30fps for subtle low-power contour drift
    if (ts - lastDrawTs >= 32) {
      const dt = Math.min((ts - lastTs) / 1000, 0.06);
      lastTs = ts;
      lastDrawTs = ts;
      time += dt;
      drawFrame(time);
    }

    rafId = requestAnimationFrame(loop);
  }

  function start() {
    if (rafId !== null || isMotionPaused || document.hidden || isCoveredByOpaqueSection) return;
    lastTs = 0;
    lastDrawTs = 0;
    rafId = requestAnimationFrame(loop);
  }

  function stop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function updateScroll() {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollProgress = window.scrollY / maxScroll;

    const teamEl = document.getElementById('team');
    if (teamEl) {
      const r = teamEl.getBoundingClientRect();
      isCoveredByOpaqueSection = r.top <= -24 && r.bottom >= window.innerHeight + 24;
      if (isCoveredByOpaqueSection) {
        stop();
      } else if (!isMotionPaused && !document.hidden) {
        start();
      }
    }
  }

  window.addEventListener(
    'resize',
    () => {
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = null;
        resize();
      });
    },
    { passive: true },
  );
  window.addEventListener('scroll', updateScroll, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stop();
    } else if (!isMotionPaused) {
      start();
    }
  });

  resize();
  updateScroll();
  if (!isMotionPaused) start();

  return {
    setPaused(paused) {
      if (paused) {
        stop();
      } else {
        updateScroll();
        start();
      }
    },
  };
}

/* -------------------------------------------------------------------------
   1b. Portrait Fallback & Lazy Pre-Decode Warmup
   ------------------------------------------------------------------------- */
function initPortraitMedia() {
  const figures = Array.from(document.querySelectorAll('.stage-portrait'));
  if (!figures.length) return;

  const imgs = [];
  figures.forEach((figure) => {
    const img = figure.querySelector('.portrait-photo');
    if (!img) {
      figure.classList.add('stage-portrait--fallback');
      return;
    }

    imgs.push(img);
    const src = img.getAttribute('src');
    if (!src) {
      figure.classList.add('stage-portrait--fallback');
      return;
    }

    if (img.complete && img.naturalWidth === 0) {
      figure.classList.add('stage-portrait--fallback');
    }

    img.addEventListener('error', () => {
      figure.classList.add('stage-portrait--fallback');
    });

    img.addEventListener('load', () => {
      if (img.naturalWidth > 0) {
        figure.classList.remove('stage-portrait--fallback');
      }
    });
  });

  // Pre-warm lazy portrait decoding shortly before user reaches #team
  const warmupAnchor = document.getElementById('about') || document.getElementById('team');
  if (warmupAnchor && 'IntersectionObserver' in window) {
    let warmed = false;
    const warmObserver = new IntersectionObserver(
      (entries) => {
        if (warmed) return;
        if (entries.some((entry) => entry.isIntersecting)) {
          warmed = true;
          warmObserver.disconnect();
          imgs.forEach((img) => {
            if (img.loading === 'lazy') img.loading = 'eager';
            img.decode?.().catch(() => {});
          });
        }
      },
      { rootMargin: '450px 0px' },
    );
    warmObserver.observe(warmupAnchor);
  }
}

/* -------------------------------------------------------------------------
   2. Motion Toggle Control (WCAG 2.2.2 Pause, Stop, Hide)
   ------------------------------------------------------------------------- */
function initMotionToggle(controllers) {
  const toggleBtn = document.getElementById('motion-toggle');
  const label = document.getElementById('motion-toggle-label');
  if (!toggleBtn || !label) return;

  function syncUI() {
    document.documentElement.dataset.motion = isMotionPaused ? 'paused' : 'running';
    label.textContent = isMotionPaused ? 'Play Motion' : 'Pause Motion';
  }

  function applyMotionState(paused, fromUser = false) {
    isMotionPaused = paused;
    syncUI();
    controllers.forEach((ctrl) => ctrl?.setPaused?.(isMotionPaused, fromUser));
  }

  toggleBtn.addEventListener('click', () => {
    applyMotionState(!isMotionPaused, true);
  });

  reducedMotionQuery.addEventListener('change', (e) => {
    applyMotionState(e.matches, false);
  });

  syncUI();
}

/* -------------------------------------------------------------------------
   3. Scroll Progress & Scroll-Driven Reveal Fallbacks
   ------------------------------------------------------------------------- */
function initScrollFallbacks() {
  const progressBar = document.getElementById('scroll-progress');

  if (progressBar && !CSS.supports('animation-timeline', 'scroll()')) {
    let ticking = false;
    const updateProgress = () => {
      const scrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, window.scrollY / scrollable));
      progressBar.style.transform = `scaleX(${ratio})`;
      ticking = false;
    };

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(updateProgress);
        }
      },
      { passive: true },
    );
    updateProgress();
  }

  const supportsViewTimeline = CSS.supports('(animation-timeline: view()) and (animation-range: entry)');
  if (!supportsViewTimeline && !reducedMotionQuery.matches) {
    document.documentElement.classList.add('js-reveal-ready');
    const items = document.querySelectorAll('.reveal-item');

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' },
    );

    items.forEach((el) => observer.observe(el));
  }
}

/* -------------------------------------------------------------------------
   4. Navigation Scrollspy
   ------------------------------------------------------------------------- */
function initScrollSpy() {
  const navLinks = Array.from(document.querySelectorAll('.nav-link[data-section]'));
  if (!navLinks.length) return;

  const sections = navLinks
    .map((link) => document.getElementById(link.dataset.section))
    .filter(Boolean);

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const activeId = entry.target.id;
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.dataset.section === activeId);
          });
        }
      }
    },
    { rootMargin: '-35% 0px -50% 0px', threshold: 0 },
  );

  sections.forEach((section) => observer.observe(section));
}

/* -------------------------------------------------------------------------
   5. Pointer Sheen on Cards
   ------------------------------------------------------------------------- */
function initPointerSheen() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  const cards = document.querySelectorAll('.about-statement-card, .pillar-card, .mpower-board');
  cards.forEach((card) => {
    let framePending = false;
    let pointerX = 0;
    let pointerY = 0;

    card.addEventListener('pointermove', (e) => {
      if (isMotionPaused) return;
      const rect = card.getBoundingClientRect();
      pointerX = e.clientX - rect.left;
      pointerY = e.clientY - rect.top;

      if (!framePending) {
        framePending = true;
        requestAnimationFrame(() => {
          card.style.setProperty('--mx', `${pointerX}px`);
          card.style.setProperty('--my', `${pointerY}px`);
          framePending = false;
        });
      }
    });
  });
}

/* -------------------------------------------------------------------------
   6. Ambient Specular Glow Timeline (GSAP — Controlled by Pause Motion)
   ------------------------------------------------------------------------- */
function initAmbientGlowTimeline() {
  if (!window.gsap) return { setPaused: () => {} };

  const halos = document.querySelectorAll('.emblem-halo, .closing-orb');
  if (!halos.length) return { setPaused: () => {} };

  const ambientTl = window.gsap.timeline({
    repeat: -1,
    yoyo: true,
    paused: isMotionPaused,
  });

  ambientTl.to(halos, {
    opacity: 0.72,
    duration: 3.4,
    ease: 'sine.inOut',
    stagger: 0.4,
  });

  return {
    setPaused(paused) {
      if (paused) {
        ambientTl.pause();
      } else {
        ambientTl.resume();
      }
    },
  };
}

/* -------------------------------------------------------------------------
   6b. Final Collaboration & Thank You Timeline (GSAP + ScrollTrigger)
   ------------------------------------------------------------------------- */
function initClosingTimeline() {
  const section = document.getElementById('closing');
  if (!section || !window.gsap || !window.ScrollTrigger) return { setPaused: () => {} };

  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);

  const eyebrow = section.querySelector('[data-closing-step="eyebrow"]');
  const heading = section.querySelector('[data-closing-step="heading"]');
  const lead = section.querySelector('[data-closing-step="lead"]');
  const leftCard = section.querySelector('[data-closing-step="left"]');
  const rightCard = section.querySelector('[data-closing-step="right"]');
  const crossNode = section.querySelector('[data-closing-step="cross"]');
  const leftLine = section.querySelector('[data-closing-line="left"]');
  const rightLine = section.querySelector('[data-closing-line="right"]');
  const thanksTitle = section.querySelector('[data-closing-step="thanks-title"]');
  const thanksCopy = section.querySelector('[data-closing-step="thanks-copy"]');
  const actions = section.querySelector('[data-closing-step="actions"]');
  const signature = section.querySelector('[data-closing-step="signature"]');
  const allTargets = [
    eyebrow,
    heading,
    lead,
    leftCard,
    rightCard,
    crossNode,
    leftLine,
    rightLine,
    thanksTitle,
    thanksCopy,
    actions,
    signature,
  ].filter(Boolean);

  let closingTl = null;
  let closingTrigger = null;

  function clearInline() {
    gsap.set(allTargets, { clearProps: 'opacity,transform,scale,scaleX,scaleY,x,y' });
  }

  function destroyTimeline() {
    if (closingTrigger) {
      closingTrigger.kill();
      closingTrigger = null;
    }
    if (closingTl) {
      closingTl.kill();
      closingTl = null;
    }
    clearInline();
  }

  function mountClosingTimeline() {
    destroyTimeline();
    if (reducedMotionQuery.matches || isMotionPaused) return;

    const isWide = window.matchMedia('(min-width: 44rem)').matches;
    closingTl = gsap.timeline({ paused: true });

    // 1-2: Intro eyebrow & main heading reveal
    if (eyebrow) {
      closingTl.fromTo(eyebrow, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' }, 0);
    }
    if (heading) {
      closingTl.fromTo(heading, { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.72, ease: 'power3.out' }, 0.08);
    }
    if (lead) {
      closingTl.fromTo(lead, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' }, 0.22);
    }

    // 3: TERRABYTE identity reveals (Left)
    if (leftCard) {
      closingTl.fromTo(
        leftCard,
        { opacity: 0, x: isWide ? -20 : 0, y: isWide ? 8 : 16, scale: 0.97 },
        { opacity: 1, x: 0, y: 0, scale: 1, duration: 0.62, ease: 'power3.out' },
        0.38,
      );
    }

    // 4: Host team identity reveals (Right)
    if (rightCard) {
      closingTl.fromTo(
        rightCard,
        { opacity: 0, x: isWide ? 20 : 0, y: isWide ? 8 : 16, scale: 0.97 },
        { opacity: 1, x: 0, y: 0, scale: 1, duration: 0.62, ease: 'power3.out' },
        0.54,
      );
    }

    // 5: Connecting hairlines & central symbol animate between teams
    const lineScaleProp = isWide ? 'scaleX' : 'scaleY';
    if (leftLine) {
      closingTl.fromTo(leftLine, { [lineScaleProp]: 0, opacity: 0 }, { [lineScaleProp]: 1, opacity: 1, duration: 0.44, ease: 'power2.out' }, 0.66);
    }
    if (rightLine) {
      closingTl.fromTo(rightLine, { [lineScaleProp]: 0, opacity: 0 }, { [lineScaleProp]: 1, opacity: 1, duration: 0.44, ease: 'power2.out' }, 0.66);
    }
    if (crossNode) {
      closingTl.fromTo(crossNode, { scale: 0.72, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.38, ease: 'power2.out' }, 0.72);
    }

    // 6: Final THANK YOU message & signature
    if (thanksTitle) {
      closingTl.fromTo(thanksTitle, { opacity: 0, scale: 0.94, y: 14 }, { opacity: 1, scale: 1, y: 0, duration: 0.62, ease: 'power3.out' }, 0.88);
    }
    if (thanksCopy) {
      closingTl.fromTo(thanksCopy, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }, 1.0);
    }
    if (actions) {
      closingTl.fromTo(actions, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.48, ease: 'power2.out' }, 1.1);
    }
    if (signature) {
      closingTl.fromTo(signature, { opacity: 0 }, { opacity: 1, duration: 0.42, ease: 'power1.out' }, 1.2);
    }

    closingTrigger = ScrollTrigger.create({
      trigger: section,
      start: 'top 76%',
      end: 'bottom top',
      onEnter: () => closingTl?.play(),
      onLeave: () => closingTl?.progress(1),
      onEnterBack: () => closingTl?.progress(1),
      onLeaveBack: () => closingTl?.reverse(),
    });
  }

  const closingWideQuery = window.matchMedia('(min-width: 44rem)');
  closingWideQuery.addEventListener('change', () => {
    if (!isMotionPaused && !reducedMotionQuery.matches) {
      mountClosingTimeline();
      window.ScrollTrigger?.refresh();
    }
  });

  mountClosingTimeline();

  return {
    setPaused(paused) {
      if (paused) {
        destroyTimeline();
      } else {
        mountClosingTimeline();
        window.ScrollTrigger?.refresh();
      }
    },
  };
}

/* -------------------------------------------------------------------------
   7. Cinematic Scroll-Driven Team Introduction (GSAP + ScrollTrigger)
   ------------------------------------------------------------------------- */
function initCinematicTeamShowcase() {
  const teamSection = document.getElementById('team');
  const pinEl = document.getElementById('team-stage-pin');
  const backdropEl = pinEl?.querySelector('.team-stage-backdrop');
  const stages = Array.from(document.querySelectorAll('.member-stage'));
  const hudCounter = document.getElementById('hud-counter');
  const hudName = document.getElementById('hud-active-name');
  const hudProgress = document.getElementById('hud-progress-fill');
  const hudStepsList = document.querySelector('.hud-steps');
  const hudButtons = Array.from(document.querySelectorAll('.hud-step-btn[data-hud-index]'));
  const liveRegion = document.getElementById('team-live-region');

  if (!teamSection || !pinEl || !stages.length) return { setPaused: () => {} };

  const memberGlows = [
    'rgba(139, 92, 246, 0.14)', // 01 Sumanth — Restrained Violet
    'rgba(167, 139, 250, 0.12)', // 02 Nandhan — Soft Lavender-Silver
    'rgba(212, 212, 216, 0.09)', // 03 K.R Duschith — Neutral Silver
    'rgba(228, 228, 231, 0.09)', // 04 Abhitha — Pearl Neutral
    'rgba(139, 92, 246, 0.13)', // 05 Meghana BM — Soft Violet
    'rgba(212, 212, 216, 0.09)', // 06 Jeeva — Cool Zinc Silver
    'rgba(167, 139, 250, 0.12)', // 07 Harish M — Silver-Violet
  ];

  let lastActiveIndex = 0;
  let activeScrollTrigger = null;
  let stopProgressPoints = stages.map((_, idx) => idx / Math.max(1, stages.length - 1));
  let mm = null;
  let staticTriggers = [];
  let fallbackObserver = null;
  let resizeRefreshTimer = null;

  function updateHudState(index, normalizedProgress) {
    const clampedIndex = Math.max(0, Math.min(stages.length - 1, index));
    const member = TEAM_MEMBERS[clampedIndex];

    if (hudProgress) {
      const pct =
        typeof normalizedProgress === 'number'
          ? Math.max(0.05, Math.min(1, normalizedProgress))
          : (clampedIndex + 1) / stages.length;
      hudProgress.style.transform = `scaleX(${pct})`;
    }

    if (clampedIndex === lastActiveIndex && backdropEl?.style.getPropertyValue('--active-stage-glow')) return;
    lastActiveIndex = clampedIndex;

    if (hudCounter) {
      hudCounter.textContent = `${String(clampedIndex + 1).padStart(2, '0')} / ${String(stages.length).padStart(2, '0')}`;
    }
    if (hudName && member) {
      hudName.textContent = member.name;
    }
    if (backdropEl) {
      backdropEl.style.setProperty('--active-stage-glow', memberGlows[clampedIndex] || memberGlows[0]);
    }

    hudButtons.forEach((btn, idx) => {
      const active = idx === clampedIndex;
      btn.classList.toggle('is-active', active);
      if (active) {
        btn.setAttribute('aria-current', 'step');
      } else {
        btn.removeAttribute('aria-current');
      }
    });

    if (liveRegion && member) {
      liveRegion.textContent = `Showing member ${clampedIndex + 1} of ${stages.length}: ${member.name}, ${member.role}`;
    }
  }

  function scrollToMemberIndex(index, instant = false) {
    const clamped = Math.max(0, Math.min(stages.length - 1, index));
    const useAuto = instant || isMotionPaused || reducedMotionQuery.matches;

    if (activeScrollTrigger && teamSection.classList.contains('is-pinned-mode')) {
      const targetProgress = stopProgressPoints[clamped] ?? 0;
      const targetY =
        activeScrollTrigger.start +
        (activeScrollTrigger.end - activeScrollTrigger.start) * targetProgress;
      window.scrollTo({
        top: targetY,
        behavior: useAuto ? 'auto' : 'smooth',
      });
      return;
    }

    const targetStage = stages[clamped];
    if (targetStage) {
      const targetTop = Math.max(0, targetStage.getBoundingClientRect().top + window.scrollY - 84);
      window.scrollTo({
        top: targetTop,
        behavior: useAuto ? 'auto' : 'smooth',
      });
    }
  }

  // Wire HUD step buttons & keyboard roving arrows
  hudButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const index = Number(btn.dataset.hudIndex);
      if (!Number.isNaN(index)) {
        scrollToMemberIndex(index);
      }
    });
  });

  hudStepsList?.addEventListener('keydown', (e) => {
    const activeBtn = document.activeElement?.closest?.('.hud-step-btn[data-hud-index]');
    if (!activeBtn) return;

    const current = Number(activeBtn.dataset.hudIndex);
    let next = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      next = (current + 1) % hudButtons.length;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      next = (current - 1 + hudButtons.length) % hudButtons.length;
    } else if (e.key === 'Home') {
      next = 0;
    } else if (e.key === 'End') {
      next = hudButtons.length - 1;
    }

    if (next !== null && hudButtons[next]) {
      e.preventDefault();
      hudButtons[next].focus();
      scrollToMemberIndex(next);
    }
  });

  // Wire quick-jump constellation pills from #about
  document.querySelectorAll('[data-member-jump]').forEach((jumpLink) => {
    jumpLink.addEventListener('click', (e) => {
      const memberId = jumpLink.dataset.memberJump;
      const idx = TEAM_MEMBERS.findIndex((m) => m.id === memberId);
      if (idx === -1) return;

      e.preventDefault();
      scrollToMemberIndex(idx);
    });
  });

  updateHudState(0, 1 / stages.length);

  function getVariantChoreography(variant) {
    switch (variant) {
      case 'split-right':
        return {
          entry: { x: 38, y: 14, scale: 1.04, opacity: 0, clipPath: 'inset(0% 0% 0% 100% round 1.25rem)' },
          settledClip: 'inset(0% 0% 0% 0% round 1.25rem)',
        };
      case 'monolith':
        return {
          entry: { x: 0, y: 26, scale: 0.92, opacity: 0, clipPath: 'inset(14% 16% 14% 16% round 1.25rem)' },
          settledClip: 'inset(0% 0% 0% 0% round 1.25rem)',
        };
      case 'offset':
        return {
          entry: { x: 0, y: 36, scale: 1.03, opacity: 0, clipPath: 'inset(100% 0% 0% 0% round 1.25rem)' },
          settledClip: 'inset(0% 0% 0% 0% round 1.25rem)',
        };
      case 'horizon':
        return {
          entry: {
            x: 30,
            y: 20,
            scale: 1.04,
            opacity: 0,
            clipPath: 'inset(22% 8% 0% 8% round 999px 999px 1.25rem 1.25rem)',
          },
          settledClip: 'inset(0% 0% 0% 0% round 999px 999px 1.25rem 1.25rem)',
        };
      case 'kinetic':
        return {
          entry: { x: -34, y: 14, scale: 0.96, opacity: 0, clipPath: 'inset(0% 24% 0% 24% round 1.25rem)' },
          settledClip: 'inset(0% 0% 0% 0% round 1.25rem)',
        };
      case 'finale':
        return {
          entry: { x: 0, y: 20, scale: 0.9, opacity: 0, clipPath: 'circle(18% at 50% 48%)' },
          settledClip: 'circle(75% at 50% 50%)',
        };
      default:
        return {
          entry: { x: 0, y: 38, scale: 1.05, opacity: 0, clipPath: 'inset(16% 0% 100% 0% round 1.25rem)' },
          settledClip: 'inset(0% 0% 0% 0% round 1.25rem)',
        };
    }
  }

  function clearShowcaseState() {
    if (mm) {
      mm.revert();
      mm = null;
    }
    staticTriggers.forEach((st) => st.kill());
    staticTriggers = [];
    if (fallbackObserver) {
      fallbackObserver.disconnect();
      fallbackObserver = null;
    }
    activeScrollTrigger = null;
    teamSection.classList.remove('is-pinned-mode');

    stages.forEach((stage) => {
      stage.style.removeProperty('opacity');
      stage.style.removeProperty('visibility');
      stage.style.removeProperty('pointer-events');
      stage.style.removeProperty('z-index');
      if (window.gsap) {
        window.gsap.set(stage, { clearProps: 'all' });
        window.gsap.set(
          stage.querySelectorAll(
            '.stage-portrait, .portrait-depth-bg, .portrait-depth-art, .portrait-photo, .portrait-light-sweep, .portrait-depth-fg, .stage-bg-numeral, [data-stagger]',
          ),
          { clearProps: 'all' },
        );
      }
    });
  }

  function mountStaticMode() {
    clearShowcaseState();

    if (window.gsap && window.ScrollTrigger) {
      const { ScrollTrigger } = window;
      stages.forEach((stage, i) => {
        staticTriggers.push(
          ScrollTrigger.create({
            trigger: stage,
            start: 'top center',
            end: 'bottom center',
            onEnter: () => updateHudState(i, (i + 1) / stages.length),
            onEnterBack: () => updateHudState(i, (i + 1) / stages.length),
          }),
        );
      });
      return;
    }

    fallbackObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.dataset.index);
            if (!Number.isNaN(idx)) updateHudState(idx, (idx + 1) / stages.length);
          }
        }
      },
      { rootMargin: '-35% 0px -35% 0px', threshold: 0 },
    );
    stages.forEach((stage) => fallbackObserver.observe(stage));
  }

  function mountAnimatedMode() {
    clearShowcaseState();

    if (!window.gsap || !window.ScrollTrigger) {
      mountStaticMode();
      return;
    }

    const { gsap, ScrollTrigger } = window;
    gsap.registerPlugin(ScrollTrigger);
    gsap.ticker.lagSmoothing(500, 33);

    mm = gsap.matchMedia();

    // Desktop & Tablet: Apple-inspired full-viewport pinned scrollytelling sequence
    mm.add('(min-width: 48rem)', () => {
      teamSection.classList.add('is-pinned-mode');

      const totalStages = stages.length;
      const rawStops = [];

      stages.forEach((stage, i) => {
        const choreo = getVariantChoreography(stage.dataset.variant);
        gsap.set(stage, {
          autoAlpha: i === 0 ? 1 : 0,
          pointerEvents: i === 0 ? 'auto' : 'none',
          zIndex: i === 0 ? 2 : 1,
        });

        const portrait0 = stage.querySelector('.stage-portrait');
        const bg0 = stage.querySelector('.portrait-depth-bg');
        const photo0 = stage.querySelector('.portrait-photo, .portrait-depth-art');
        const sweep0 = stage.querySelector('.portrait-light-sweep');
        const fg0 = stage.querySelector('.portrait-depth-fg');
        const num0 = stage.querySelector('.stage-bg-numeral');

        if (i === 0) {
          if (portrait0) gsap.set(portrait0, { clipPath: choreo.settledClip });
          if (bg0) gsap.set(bg0, { yPercent: -5 });
          if (photo0) gsap.set(photo0, { scale: 1, yPercent: 2 });
          if (sweep0) gsap.set(sweep0, { xPercent: -65, opacity: 0 });
          if (fg0) gsap.set(fg0, { y: 4 });
          if (num0) gsap.set(num0, { y: 10, opacity: 1 });
        }
      });

      const tl = gsap.timeline({ defaults: { ease: 'none' } });

      stages.forEach((stage, i) => {
        const portrait = stage.querySelector('.stage-portrait');
        const depthBg = stage.querySelectorAll('.portrait-depth-bg');
        const depthArt = stage.querySelectorAll('.portrait-depth-art, .portrait-photo');
        const depthFg = stage.querySelectorAll('.portrait-depth-fg');
        const bgNumeral = stage.querySelector('.stage-bg-numeral');
        const staggerItems = stage.querySelectorAll('[data-stagger]');

        const dwellLabel = `member-${i}`;
        tl.addLabel(dwellLabel);
        rawStops[i] = tl.duration();

        // Subtle continuous depth drift while member is in focus
        const dwellDuration = 0.65;
        if (depthBg.length) {
          tl.to(depthBg, { yPercent: 5, duration: dwellDuration, ease: 'none' }, dwellLabel);
        }
        if (depthArt.length) {
          tl.to(depthArt, { scale: 1.045, yPercent: -3, duration: dwellDuration, ease: 'none' }, dwellLabel);
        }
        if (depthFg.length) {
          tl.to(depthFg, { y: -4, duration: dwellDuration, ease: 'none' }, dwellLabel);
        }
        if (bgNumeral) {
          tl.to(bgNumeral, { y: -18, duration: dwellDuration, ease: 'none' }, dwellLabel);
        }

        if (i < totalStages - 1) {
          const nextStage = stages[i + 1];
          const nextPortrait = nextStage.querySelector('.stage-portrait');
          const nextBg = nextStage.querySelectorAll('.portrait-depth-bg');
          const nextArt = nextStage.querySelectorAll('.portrait-depth-art, .portrait-photo');
          const nextSweep = nextStage.querySelector('.portrait-light-sweep');
          const nextFg = nextStage.querySelectorAll('.portrait-depth-fg');
          const nextNumeral = nextStage.querySelector('.stage-bg-numeral');
          const nextStaggers = nextStage.querySelectorAll('[data-stagger]');
          const choreo = getVariantChoreography(nextStage.dataset.variant);

          const exitAt = tl.duration();

          // Outgoing member yields pointer focus & glides smoothly back
          tl.set(stage, { pointerEvents: 'none', zIndex: 1 }, exitAt + 0.06);
          if (portrait) {
            tl.to(portrait, { scale: 0.92, x: 0, y: -32, opacity: 0, duration: 0.44, ease: 'power2.inOut' }, exitAt);
          }
          if (bgNumeral) {
            tl.to(bgNumeral, { y: -40, opacity: 0, duration: 0.38, ease: 'power2.in' }, exitAt);
          }
          if (staggerItems.length) {
            tl.to(
              staggerItems,
              { y: -20, opacity: 0, stagger: 0.03, duration: 0.34, ease: 'power2.in' },
              exitAt,
            );
          }
          tl.set(stage, { autoAlpha: 0 }, exitAt + 0.44);

          // Incoming member enters with masked aperture, specular sweep, depth parallax & typography
          const enterAt = exitAt + 0.22;
          tl.set(nextStage, { autoAlpha: 1, pointerEvents: 'auto', zIndex: 2 }, enterAt);

          if (nextNumeral) {
            tl.fromTo(nextNumeral, { y: 34, opacity: 0 }, { y: 10, opacity: 1, duration: 0.56, ease: 'power2.out' }, enterAt);
          }
          if (nextPortrait) {
            tl.fromTo(
              nextPortrait,
              choreo.entry,
              { x: 0, y: 0, scale: 1, opacity: 1, clipPath: choreo.settledClip, duration: 0.58, ease: 'power3.out' },
              enterAt,
            );
          }
          if (nextBg.length) {
            tl.fromTo(nextBg, { yPercent: 8 }, { yPercent: -5, duration: 0.58, ease: 'power2.out' }, enterAt);
          }
          if (nextArt.length) {
            tl.fromTo(
              nextArt,
              { scale: 0.94, yPercent: 6 },
              { scale: 1, yPercent: 2, duration: 0.58, ease: 'power2.out' },
              enterAt,
            );
          }
          if (nextSweep) {
            tl.fromTo(
              nextSweep,
              { xPercent: -70, opacity: 0 },
              { xPercent: 0, opacity: 0.85, duration: 0.28, ease: 'power2.out' },
              enterAt + 0.14,
            ).to(
              nextSweep,
              { xPercent: 70, opacity: 0, duration: 0.32, ease: 'power2.in' },
              enterAt + 0.42,
            );
          }
          if (nextFg.length) {
            tl.fromTo(nextFg, { y: 14, opacity: 0 }, { y: 4, opacity: 1, duration: 0.48, ease: 'power2.out' }, enterAt + 0.1);
          }
          if (nextStaggers.length) {
            tl.fromTo(
              nextStaggers,
              { y: 24, opacity: 0 },
              { y: 0, opacity: 1, stagger: 0.055, duration: 0.48, ease: 'power2.out' },
              enterAt + 0.08,
            );
          }
        }
      });

      const totalDuration = Math.max(0.01, tl.duration());
      stopProgressPoints = rawStops.map((timeSec, idx) =>
        idx === 0 ? 0.02 : Math.min(0.96, (timeSec + 0.22) / totalDuration),
      );

      activeScrollTrigger = ScrollTrigger.create({
        trigger: pinEl,
        start: 'top top',
        end: () => `+=${totalStages * 740}`,
        pin: true,
        scrub: 0.85,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        animation: tl,
        onUpdate: (self) => {
          const p = self.progress;
          let currentIdx = 0;
          for (let i = 0; i < stopProgressPoints.length; i++) {
            const boundary = i === 0 ? 0 : (stopProgressPoints[i - 1] + stopProgressPoints[i]) * 0.5;
            if (p >= boundary) {
              currentIdx = i;
            }
          }
          updateHudState(currentIdx, p);
        },
      });

      const onFocusIn = (e) => {
        const focusedStage = e.target.closest?.('.member-stage');
        if (!focusedStage) return;
        const idx = Number(focusedStage.dataset.index);
        if (!Number.isNaN(idx) && idx !== lastActiveIndex) {
          scrollToMemberIndex(idx);
        }
      };
      pinEl.addEventListener('focusin', onFocusIn);

      return () => {
        pinEl.removeEventListener('focusin', onFocusIn);
        activeScrollTrigger = null;
        teamSection.classList.remove('is-pinned-mode');
        if (backdropEl) backdropEl.style.removeProperty('--active-stage-glow');
      };
    });

    // Mobile: Unpinned vertical scrollytelling sequence (no scroll trap or clipped portraits)
    mm.add('(max-width: 47.999rem)', () => {
      stages.forEach((stage, i) => {
        const portrait = stage.querySelector('.stage-portrait');
        const depthArt = stage.querySelectorAll('.portrait-depth-art, .portrait-photo');
        const staggerItems = stage.querySelectorAll('[data-stagger]');

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: stage,
            start: 'top 86%',
            end: 'top 28%',
            scrub: 0.55,
          },
        });

        if (portrait) {
          tl.fromTo(portrait, { scale: 0.94, y: 28, opacity: 0.35 }, { scale: 1, y: 0, opacity: 1, ease: 'power2.out' }, 0);
        }
        if (staggerItems.length) {
          tl.fromTo(
            staggerItems,
            { y: 20, opacity: 0.2 },
            { y: 0, opacity: 1, stagger: 0.08, ease: 'power2.out' },
            0.06,
          );
        }

        if (depthArt.length) {
          gsap.fromTo(
            depthArt,
            { yPercent: 5 },
            {
              yPercent: -5,
              ease: 'none',
              scrollTrigger: {
                trigger: stage,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            },
          );
        }

        ScrollTrigger.create({
          trigger: stage,
          start: 'top center',
          end: 'bottom center',
          onEnter: () => updateHudState(i, (i + 1) / stages.length),
          onEnterBack: () => updateHudState(i, (i + 1) / stages.length),
        });
      });
    });
  }

  // Initial mount according to active pause state
  if (isMotionPaused) {
    window.gsap?.globalTimeline?.pause();
    mountStaticMode();
  } else {
    mountAnimatedMode();
  }

  // Recalculate trigger offsets after fonts or window resizes stabilize
  if (document.fonts?.ready) {
    document.fonts.ready.then(() => window.ScrollTrigger?.refresh());
  }
  window.addEventListener(
    'resize',
    () => {
      if (resizeRefreshTimer) clearTimeout(resizeRefreshTimer);
      resizeRefreshTimer = window.setTimeout(() => {
        window.ScrollTrigger?.refresh();
      }, 180);
    },
    { passive: true },
  );

  return {
    setPaused(paused, fromUser = false) {
      if (window.gsap) {
        if (paused) {
          window.gsap.globalTimeline.pause();
        } else {
          window.gsap.globalTimeline.resume();
        }
      }

      const teamRect = teamSection.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const inTeam = teamRect.top <= vh * 0.45 && teamRect.bottom >= vh * 0.25;
      const belowTeam = teamRect.bottom < vh * 0.25;
      const preservedIndex = lastActiveIndex;
      const prevHeight = document.documentElement.scrollHeight;
      const prevScrollY = window.scrollY;

      if (paused) {
        mountStaticMode();
      } else {
        mountAnimatedMode();
      }

      window.ScrollTrigger?.refresh();

      if (fromUser) {
        if (inTeam) {
          scrollToMemberIndex(preservedIndex, true);
          if (!paused && activeScrollTrigger?.animation) {
            const p = stopProgressPoints[preservedIndex] ?? 0;
            activeScrollTrigger.animation.progress(p);
            activeScrollTrigger.update();
            updateHudState(preservedIndex, p);
          } else {
            updateHudState(preservedIndex, (preservedIndex + 1) / stages.length);
          }
        } else if (belowTeam) {
          const deltaHeight = document.documentElement.scrollHeight - prevHeight;
          window.scrollTo({
            top: Math.max(0, prevScrollY + deltaHeight),
            behavior: 'auto',
          });
        }
      }
    },
  };
}

/* -------------------------------------------------------------------------
   8. Member Spotlight Native <dialog> with Discrete Exit Support
   ------------------------------------------------------------------------- */
let supportsDisplayTransition;
function canTransitionDisplay() {
  if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
  if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
    supportsDisplayTransition = false;
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  supportsDisplayTransition = getComputedStyle(probe).display === 'block';
  probe.remove();
  return supportsDisplayTransition;
}

function initMemberDialog() {
  const dialog = document.getElementById('member-dialog');
  const closeBtn = document.getElementById('dialog-close-btn');
  const prevBtn = document.getElementById('dialog-prev-btn');
  const nextBtn = document.getElementById('dialog-next-btn');
  const bodyEl = document.getElementById('dialog-body');
  const openDeckBtn = document.getElementById('open-deck-btn');

  if (!dialog) return;

  const badgeEl = document.getElementById('dialog-member-badge');
  const avatarEl = document.getElementById('dialog-member-avatar');
  const stepEl = document.getElementById('dialog-member-number');
  const nameEl = document.getElementById('dialog-member-name');
  const strengthsEl = document.getElementById('dialog-member-strengths');
  const detailLabelEl = document.getElementById('dialog-detail-label');
  const detailTextEl = document.getElementById('dialog-detail-text');
  const goalLabelEl = document.getElementById('dialog-goal-label');
  const goalTextEl = document.getElementById('dialog-goal-text');

  let currentIndex = 0;
  let lastTrigger = null;
  let switchTimer = null;
  let backdropPressOutside = false;

  function renderMember(index) {
    const member = TEAM_MEMBERS[index];
    if (!member) return;

    badgeEl.textContent = member.role;
    badgeEl.className = `role-badge ${member.badgeClass}`.trim();
    if (member.photo) {
      const img = document.createElement('img');
      img.src = member.photo;
      img.alt = '';
      img.width = member.photoWidth || 696;
      img.height = member.photoHeight || 1024;
      img.className = 'avatar-photo';
      img.addEventListener(
        'error',
        () => {
          avatarEl.textContent = member.initials;
        },
        { once: true },
      );
      avatarEl.replaceChildren(img);
    } else {
      avatarEl.textContent = member.initials;
    }
    stepEl.textContent = member.step;
    nameEl.textContent = member.name;

    strengthsEl.replaceChildren(
      ...member.strengths.map((item) => {
        const li = document.createElement('li');
        li.className = 'tag-pill';
        li.textContent = item;
        return li;
      }),
    );

    detailLabelEl.textContent = member.detailLabel;
    detailTextEl.textContent = member.detailText;
    goalLabelEl.textContent = member.goalLabel;
    goalTextEl.textContent = member.goalText;
  }

  function switchMember(delta) {
    const nextIndex = (currentIndex + delta + TEAM_MEMBERS.length) % TEAM_MEMBERS.length;
    currentIndex = nextIndex;

    if (switchTimer) {
      window.clearTimeout(switchTimer);
      switchTimer = null;
    }

    if (isMotionPaused || reducedMotionQuery.matches) {
      bodyEl.classList.remove('is-switching');
      renderMember(currentIndex);
      return;
    }

    bodyEl.classList.add('is-switching');
    switchTimer = window.setTimeout(() => {
      switchTimer = null;
      renderMember(currentIndex);
      bodyEl.classList.remove('is-switching');
    }, 150);
  }

  function openMemberById(memberId, triggerEl) {
    const foundIndex = TEAM_MEMBERS.findIndex((m) => m.id === memberId);
    currentIndex = foundIndex >= 0 ? foundIndex : 0;
    lastTrigger = triggerEl || document.activeElement;
    dialog.removeAttribute('data-closing');
    renderMember(currentIndex);
    dialog.showModal();
  }

  async function closeDialogAnimated() {
    if (!dialog.open || dialog.hasAttribute('data-closing')) return;

    if (isMotionPaused || reducedMotionQuery.matches || canTransitionDisplay()) {
      dialog.close();
    } else {
      dialog.setAttribute('data-closing', '');
      const animations = dialog.getAnimations();
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise((r) => setTimeout(r, 400)),
        ]);
      }
      dialog.removeAttribute('data-closing');
      if (dialog.open) dialog.close();
    }

    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  }

  function isPointerOutsideDialog(e) {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  }

  document.querySelectorAll('[data-open-member]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openMemberById(btn.dataset.openMember, btn);
    });
  });

  if (openDeckBtn) {
    openDeckBtn.addEventListener('click', () => {
      openMemberById('sumanth', openDeckBtn);
    });
  }

  closeBtn?.addEventListener('click', closeDialogAnimated);
  prevBtn?.addEventListener('click', () => switchMember(-1));
  nextBtn?.addEventListener('click', () => switchMember(1));

  // Require both press and release outside dialog bounds so text-selection drags don't close
  dialog.addEventListener('pointerdown', (e) => {
    backdropPressOutside = isPointerOutsideDialog(e);
  });

  dialog.addEventListener('pointerup', (e) => {
    if (backdropPressOutside && isPointerOutsideDialog(e)) {
      closeDialogAnimated();
    }
    backdropPressOutside = false;
  });

  dialog.addEventListener('cancel', (e) => {
    e.preventDefault();
    closeDialogAnimated();
  });

  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      switchMember(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      switchMember(1);
    }
  });
}

/* -------------------------------------------------------------------------
   9. Smooth Internal Anchor Scrolling (without fighting GSAP ScrollTrigger)
   ------------------------------------------------------------------------- */
function initSmoothAnchorNavigation() {
  document.querySelectorAll('a[href^="#"]:not([data-member-jump])').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      e.preventDefault();
      const headerOffset = targetId === '#hero' ? 0 : 76;
      const targetTop = Math.max(0, targetEl.getBoundingClientRect().top + window.scrollY - headerOffset);
      window.scrollTo({
        top: targetTop,
        behavior: isMotionPaused || reducedMotionQuery.matches ? 'auto' : 'smooth',
      });
    });
  });
}

/* -------------------------------------------------------------------------
   10. Cinematic Splash Screen Experience
   ------------------------------------------------------------------------- */
function initSplashIntro() {
  const splashEl = document.getElementById('splash-screen');
  const rootEl = document.documentElement;

  function releaseHeroEntrance() {
    rootEl.classList.remove('is-hero-waiting');
  }

  if (!splashEl || !rootEl.classList.contains('is-splash-active') || reducedMotionQuery.matches) {
    releaseHeroEntrance();
    rootEl.classList.remove('is-splash-active');
    if (splashEl) splashEl.setAttribute('hidden', '');
    return;
  }

  const stageEl = splashEl.querySelector('.splash-stage');
  const ambientEl = splashEl.querySelector('.splash-ambient');
  const sweepEl = splashEl.querySelector('.splash-rim-sweep');
  const logoWrapEl = splashEl.querySelector('.splash-logo-wrap');
  const logoAuraEl = splashEl.querySelector('.splash-logo-aura');
  const orbitEl = splashEl.querySelector('.splash-emblem-orbit');
  const wordmarkEl = splashEl.querySelector('.splash-wordmark');
  const taglineEl = splashEl.querySelector('.splash-tagline');
  const progressTrackEl = splashEl.querySelector('.splash-progress-track');
  const progressFillEl = splashEl.querySelector('.splash-progress-fill');
  const skipBtn = document.getElementById('splash-skip-btn');

  const backgroundRegions = [
    document.querySelector('.site-header'),
    document.getElementById('main-content'),
    document.querySelector('.site-footer'),
  ].filter(Boolean);

  let finished = false;
  let splashTl = null;
  let watchdogTimer = null;
  let fallbackTimers = [];

  // Prevent background scrolling & background focus while intro is active without shifting layout
  backgroundRegions.forEach((region) => {
    region.inert = true;
  });

  if (window.scrollY > 0) {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  const blockWheelOrTouch = (e) => {
    if (!finished) e.preventDefault();
  };

  const blockScrollKeys = (e) => {
    if (finished) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      skipSplash();
      return;
    }
    const scrollKeys = ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'];
    const isSpaceOutsideBtn = e.key === ' ' && document.activeElement !== skipBtn;
    if (scrollKeys.includes(e.key) || isSpaceOutsideBtn) {
      e.preventDefault();
    }
  };

  const clampScrollTop = () => {
    if (!finished && window.scrollY !== 0) {
      window.scrollTo(0, 0);
    }
  };

  const onHashChange = () => {
    if (!finished) cleanupSplash(true);
  };

  window.addEventListener('wheel', blockWheelOrTouch, { passive: false });
  window.addEventListener('touchmove', blockWheelOrTouch, { passive: false });
  window.addEventListener('keydown', blockScrollKeys);
  window.addEventListener('scroll', clampScrollTop, { passive: true });
  window.addEventListener('hashchange', onHashChange);

  function markIntroSeen() {
    try {
      window.sessionStorage?.setItem('terabyte_intro_seen', '1');
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }

  function cleanupSplash(restoreHeroFocus = false) {
    if (finished) return;
    finished = true;

    if (watchdogTimer) {
      window.clearTimeout(watchdogTimer);
      watchdogTimer = null;
    }
    fallbackTimers.forEach((id) => window.clearTimeout(id));
    fallbackTimers = [];

    const shouldMoveFocus = restoreHeroFocus && document.activeElement === skipBtn;

    releaseHeroEntrance();
    rootEl.classList.remove('is-splash-active');
    splashEl.setAttribute('hidden', '');
    splashEl.style.removeProperty('opacity');
    splashEl.style.removeProperty('transform');

    backgroundRegions.forEach((region) => {
      region.inert = false;
    });

    window.removeEventListener('wheel', blockWheelOrTouch);
    window.removeEventListener('touchmove', blockWheelOrTouch);
    window.removeEventListener('keydown', blockScrollKeys);
    window.removeEventListener('scroll', clampScrollTop);
    window.removeEventListener('hashchange', onHashChange);

    markIntroSeen();
    window.ScrollTrigger?.refresh();

    if (shouldMoveFocus) {
      document.getElementById('hero-title')?.focus({ preventScroll: true });
    }
  }

  function skipSplash() {
    if (finished) return;
    if (splashTl) {
      splashTl.kill();
      splashTl = null;
    }

    releaseHeroEntrance();
    markIntroSeen();

    if (!window.gsap || reducedMotionQuery.matches) {
      cleanupSplash(true);
      return;
    }

    window.gsap.to(splashEl, {
      opacity: 0,
      scale: 1.03,
      duration: 0.28,
      ease: 'power2.out',
      onComplete: () => cleanupSplash(true),
    });
  }

  skipBtn?.addEventListener('click', skipSplash);

  // If browser restores page from bfcache, clear splash cleanly without replaying
  window.addEventListener('pageshow', (e) => {
    if (e.persisted && !finished) {
      cleanupSplash(false);
    }
  });

  // Safety failsafe so page content can never stay blocked if animations stall
  watchdogTimer = window.setTimeout(() => cleanupSplash(false), 3600);

  // Fallback sequence when GSAP fails to load from CDN
  if (!window.gsap) {
    if (ambientEl) ambientEl.style.opacity = '1';
    if (logoWrapEl) logoWrapEl.style.opacity = '1';
    if (wordmarkEl) wordmarkEl.style.opacity = '1';
    if (taglineEl) taglineEl.style.opacity = '1';
    if (progressTrackEl) progressTrackEl.style.opacity = '1';
    if (progressFillEl) progressFillEl.style.transform = 'scaleX(1)';

    fallbackTimers.push(
      window.setTimeout(() => {
        releaseHeroEntrance();
        splashEl.style.transition = 'opacity 0.45s ease';
        splashEl.style.opacity = '0';
      }, 1750),
    );
    fallbackTimers.push(window.setTimeout(() => cleanupSplash(false), 2250));
    return;
  }

  const { gsap } = window;
  splashTl = gsap.timeline({
    defaults: { overwrite: 'auto' },
    onComplete: () => cleanupSplash(false),
  });

  // Scene 1: Logo Reveal (0.00s -> 0.90s)
  if (ambientEl) {
    splashTl.fromTo(ambientEl, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.9, ease: 'power2.out' }, 0);
  }
  if (logoWrapEl) {
    splashTl.fromTo(
      logoWrapEl,
      { opacity: 0, scale: 0.88, y: 12 },
      { opacity: 1, scale: 1, y: 0, duration: 0.85, ease: 'power3.out' },
      0.06,
    );
  }
  if (orbitEl) {
    splashTl.fromTo(orbitEl, { rotation: -12, transformOrigin: '50% 50%' }, { rotation: 0, duration: 1.4, ease: 'power2.out' }, 0.06);
  }
  if (logoAuraEl) {
    splashTl.fromTo(logoAuraEl, { opacity: 0.25, scale: 0.88 }, { opacity: 0.85, scale: 1.05, duration: 1.05, ease: 'sine.inOut' }, 0.12);
  }
  if (sweepEl) {
    splashTl
      .fromTo(sweepEl, { xPercent: -60, opacity: 0 }, { xPercent: 0, opacity: 0.9, duration: 0.55, ease: 'power2.out' }, 0.22)
      .to(sweepEl, { xPercent: 60, opacity: 0, duration: 0.55, ease: 'power2.in' }, 0.77);
  }

  // Scene 2: Brand Identity & Progress Hairline (0.78s -> 2.08s)
  if (wordmarkEl) {
    splashTl.fromTo(wordmarkEl, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out' }, 0.78);
  }
  if (taglineEl) {
    splashTl.fromTo(taglineEl, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.55, ease: 'power2.out' }, 0.96);
  }
  if (progressTrackEl) {
    splashTl.fromTo(progressTrackEl, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'power1.out' }, 0.85);
  }
  if (progressFillEl) {
    splashTl.fromTo(progressFillEl, { scaleX: 0 }, { scaleX: 1, duration: 1.22, ease: 'power2.inOut' }, 0.86);
  }

  // Scene 3: Cinematic Exit Handoff Synchronized with Hero Entrance (2.12s -> 2.68s)
  splashTl.add(() => releaseHeroEntrance(), 2.12);
  if (stageEl) {
    splashTl.to(stageEl, { scale: 1.035, y: -10, duration: 0.56, ease: 'power3.inOut' }, 2.12);
  }
  splashTl.to(splashEl, { opacity: 0, duration: 0.56, ease: 'power3.inOut' }, 2.12);
}

/* -------------------------------------------------------------------------
   Initialize Page
   ------------------------------------------------------------------------- */
initPortraitMedia();
const canvasController = initTopoCanvas();
initScrollFallbacks();
initScrollSpy();
initPointerSheen();
const ambientController = initAmbientGlowTimeline();
const closingController = initClosingTimeline();
const showcaseController = initCinematicTeamShowcase();
initMotionToggle([canvasController, ambientController, closingController, showcaseController]);
initMemberDialog();
initSmoothAnchorNavigation();
initSplashIntro();
})();
