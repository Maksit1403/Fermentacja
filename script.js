/* =========================================================
   L’Atelier du Cacao — Interactions (vanilla ES6)
   ========================================================= */
(() => {
  'use strict';

  /* Always start at the top of the page on load/refresh */
  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }
  if (window.location.hash) {
    history.replaceState(null, '', window.location.pathname + window.location.search);
  }
  window.scrollTo(0, 0);

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Bespoke Cocoa Curtain & Golden Seed Spill Intro ---------- */
  const intro = $('#cacaoIntro');
  const seedCanvas = $('#seedCanvas');

  if (intro && seedCanvas && !reduceMotion) {
    document.body.style.overflow = 'hidden';
    const ctx = seedCanvas.getContext('2d');
    let width = (seedCanvas.width = window.innerWidth);
    let height = (seedCanvas.height = window.innerHeight);

    const onIntroResize = () => {
      width = seedCanvas.width = window.innerWidth;
      height = seedCanvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onIntroResize);

    const particles = [];
    const palette = ['#B68F4C', '#D4AF6A', '#44593A', '#E5C687', '#5E7851'];

    const spawnSeeds = () => {
      const cx = width / 2;
      const cy = height / 2;

      for (let i = 0; i < 42; i++) {
        const spreadAngle = (Math.random() - 0.5) * Math.PI * 0.95 - Math.PI / 2;
        const speed = 2.5 + Math.random() * 6;
        const dir = Math.random() > 0.5 ? 1 : -1;

        particles.push({
          x: cx + (Math.random() - 0.5) * 8,
          y: cy + (Math.random() - 0.5) * 180,
          vx: Math.cos(spreadAngle) * speed * dir * 0.9,
          vy: Math.sin(spreadAngle) * speed - 1.2,
          gravity: 0.22 + Math.random() * 0.08,
          drag: 0.985,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.16,
          size: 3.5 + Math.random() * 2.5,
          color: palette[Math.floor(Math.random() * palette.length)],
          alpha: 0.95
        });
      }
    };

    let animating = false;
    const renderParticles = () => {
      if (!animating) return;
      ctx.clearRect(0, 0, width, height);

      particles.forEach((p) => {
        p.vx *= p.drag;
        p.vy += p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vRot;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;

        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.bezierCurveTo(p.size * 0.75, -p.size * 0.2, p.size * 0.65, p.size * 0.8, 0, p.size);
        ctx.bezierCurveTo(-p.size * 0.65, p.size * 0.8, -p.size * 0.75, -p.size * 0.2, 0, -p.size);
        ctx.fill();
        ctx.restore();
      });

      requestAnimationFrame(renderParticles);
    };

    // 1. Hairline gold fracture cracks down the center
    setTimeout(() => intro.classList.add('is-cracking'), 180);

    // 2. Cocoa curtains part smoothly directly onto the already-rendered hero
    setTimeout(() => {
      window.scrollTo(0, 0);
      intro.classList.add('is-open');
      document.body.style.overflow = '';
      animating = true;
      spawnSeeds();
      renderParticles();
    }, 520);

    // 3. Clean up overlay after curtain finishes sliding
    setTimeout(() => {
      intro.classList.add('is-done');
      animating = false;
      window.removeEventListener('resize', onIntroResize);
      intro.remove();
    }, 1650);
  } else if (intro) {
    intro.remove();
  }

  /* ---------- Cursor glow ---------- */
  const glow = $('#cursorGlow');
  if (glow && finePointer && !reduceMotion) {
    let tx = -1000, ty = -1000, cx = tx, cy = ty, running = false;
    const loop = () => {
      cx += (tx - cx) * 0.14;
      cy += (ty - cy) * 0.14;
      glow.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      if (Math.abs(tx - cx) > 0.3 || Math.abs(ty - cy) > 0.3) {
        requestAnimationFrame(loop);
      } else {
        running = false;
      }
    };
    window.addEventListener('mousemove', (e) => {
      tx = e.clientX; ty = e.clientY;
      if (cx === -1000) { cx = tx; cy = ty; }
      glow.classList.add('is-visible');
      if (!running) { running = true; requestAnimationFrame(loop); }
    }, { passive: true });
    document.addEventListener('mouseleave', () => glow.classList.remove('is-visible'));
  }

  /* ---------- Scroll progress + header state ---------- */
  const progress = $('#scrollProgress');
  const header = $('#siteHeader');
  let ticking = false;
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
    if (progress) progress.style.transform = `scaleX(${ratio})`;
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 10);
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ---------- Smooth anchor scrolling ---------- */
  $$('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('href');
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      history.replaceState(null, '', id);
    });
  });

  /* Active nav link highlighting */
  const navLinks = $$('.main-nav a');
  if ('IntersectionObserver' in window && navLinks.length) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((a) => a.classList.toggle('is-current', a.getAttribute('href') === `#${entry.target.id}`));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navLinks.forEach((a) => {
      const sec = document.querySelector(a.getAttribute('href'));
      if (sec) navObserver.observe(sec);
    });
  }

  /* ---------- Reveal on scroll ---------- */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach((el) => revealObserver.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- Magnetic buttons ---------- */
  if (finePointer && !reduceMotion) {
    $$('.magnetic').forEach((el) => {
      const strength = 0.28;
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - (r.left + r.width / 2);
        const y = e.clientY - (r.top + r.height / 2);
        el.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
      });
      el.addEventListener('mouseleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------- Dossier button roll-out ---------- */
  const dossierBtn = $('#dossierOpen');
  if (dossierBtn) setTimeout(() => dossierBtn.classList.add('is-rolled'), 1200);

  /* ---------- 3D tilt pedestal ---------- */
  const pedestal = $('#pedestal');
  const tiltCard = $('#tiltCard');
  if (pedestal && tiltCard && finePointer && !reduceMotion) {
    const maxTilt = 16;
    pedestal.addEventListener('mousemove', (e) => {
      const r = pedestal.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      tiltCard.classList.add('is-tilting');
      tiltCard.style.transform = `perspective(1000px) rotateX(${(-py * maxTilt).toFixed(2)}deg) rotateY(${(px * maxTilt * 1.4).toFixed(2)}deg)`;
    });
    pedestal.addEventListener('mouseleave', () => {
      tiltCard.classList.remove('is-tilting');
      tiltCard.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)';
    });
  }

  /* ---------- Cross-fade helper ---------- */
  const swap = (container, update, delay = 260) => {
    if (!container) { update(); return; }
    container.classList.add('is-swapping');
    clearTimeout(container._swapTimer);
    container._swapTimer = setTimeout(() => {
      update();
      container.classList.remove('is-swapping');
    }, reduceMotion ? 0 : delay);
  };

  const renderPills = (list, items) => {
    list.innerHTML = '';
    items.forEach((t) => {
      const li = document.createElement('li');
      li.textContent = t;
      list.appendChild(li);
    });
  };

  /* Keyboard arrow navigation for tablists */
  const enableArrowKeys = (buttons, activate) => {
    buttons.forEach((btn, i) => {
      btn.addEventListener('keydown', (e) => {
        let next = null;
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = (i + 1) % buttons.length;
        if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = (i - 1 + buttons.length) % buttons.length;
        if (next === null) return;
        e.preventDefault();
        buttons[next].focus();
        activate(next);
      });
    });
  };

  /* ---------- Packaging architecture ---------- */
  const LAYERS = [
    {
      icon: '📦',
      badge: 'Layer 01 · Outer Shell',
      title: 'Recycled Kraft Outer Sleeve',
      desc: 'A rigid, 400gsm FSC-certified recycled kraft board forms the protective shell. Unlike seed paper, it holds its shape in humid shops and pockets, while a precision circular die-cut window reveals the sachet inside — turning the packaging into a display case.',
      pills: ['FSC® Recycled', '400gsm Rigid Board', 'Circular Die-Cut']
    },
    {
      icon: '🌱',
      badge: 'Layer 02 · Living Core',
      title: 'Flavor-Matched Seed Sachet',
      desc: 'Seeds of the very botanical you taste are sealed in a breathable glassine sachet that keeps them dry and dormant on the shelf. Once planted, the sachet softens and dissolves into the soil — no tearing, no residue, no waste.',
      pills: ['Soil-Dissolvable Glassine', 'Moisture-Shielded', 'Non-GMO Seeds']
    },
    {
      icon: '🍫',
      badge: 'Layer 03 · The Heart',
      title: '70% Swiss Dark Couverture',
      desc: 'Single-origin cacao conched and tempered in Switzerland into a 100 g bar of 70% dark couverture. Wrapped in a recyclable, food-safe foil liner that guards aroma and snap — then slides out cleanly from the kraft sleeve.',
      pills: ['70% Single-Origin', 'Swiss Conched', 'Recyclable Foil Liner']
    }
  ];

  const archTabs = $$('.arch-tab');
  const archInner = $('#archCard .fade-swap');
  const archIcon = $('#archIcon');
  const archBadge = $('#archBadge');
  const archTitle = $('#archTitleText');
  const archDesc = $('#archDesc');
  const archPills = $('#archPills');
  let currentLayer = 0;

  const setLayer = (idx) => {
    if (idx === currentLayer) return;
    currentLayer = idx;
    archTabs.forEach((t, i) => {
      t.classList.toggle('is-active', i === idx);
      t.setAttribute('aria-selected', i === idx ? 'true' : 'false');
      t.tabIndex = i === idx ? 0 : -1;
    });
    const d = LAYERS[idx];
    swap(archInner, () => {
      archIcon.textContent = d.icon;
      archBadge.textContent = d.badge;
      archTitle.textContent = d.title;
      archDesc.textContent = d.desc;
      renderPills(archPills, d.pills);
    });
  };
  archTabs.forEach((tab, i) => {
    tab.tabIndex = i === 0 ? 0 : -1;
    tab.addEventListener('click', () => setLayer(i));
  });
  enableArrowKeys(archTabs, setLayer);

  /* ---------- Botanical editions ---------- */
  const EDITIONS = [
    {
      accent: '#44593A',
      badge: 'Edition N° 01 · Herbal',
      title: 'Menthe Crémeuse',
      desc: 'Cool peppermint folded into velvety 70% couverture. A clean, bright finish that lifts the cacao’s deep roasted notes — the most refreshing bar in the atelier.',
      origin: 'Ecuador · Arriba Nacional',
      seed: 'Peppermint',
      sprout: '10–15 days',
      emoji: '🌿',
      latin: 'Mentha × piperita'
    },
    {
      accent: '#8E3B3B',
      badge: 'Edition N° 02 · Fruit',
      title: 'Fraise des Bois',
      desc: 'Freeze-dried wild strawberry scattered through 70% dark chocolate. Jammy, tangy and gently floral, with a red-fruit brightness that echoes the cacao’s natural acidity.',
      origin: 'Peru · Piura Blanco',
      seed: 'Wild Strawberry',
      sprout: '14–21 days',
      emoji: '🍓',
      latin: 'Fragaria vesca'
    },
    {
      accent: '#B66A24',
      badge: 'Edition N° 03 · Floral',
      title: 'Orange & Fleur d’Oranger',
      desc: 'Candied orange peel and a breath of orange-blossom water over 70% couverture. Warm, sunny and perfumed — paired with golden calendula seeds to bloom on your windowsill.',
      origin: 'Madagascar · Sambirano',
      seed: 'Calendula',
      sprout: '7–10 days',
      emoji: '🌼',
      latin: 'Calendula officinalis'
    }
  ];

  const edPills = $$('.edition-pill');
  const edSection = $('#editions');
  const edInfo = $('#editionCard .edition-info');
  const edOrb = $('#edOrb');
  const edEls = {
    badge: $('#edBadge'), title: $('#edTitle2'), desc: $('#edDesc'),
    origin: $('#edOrigin'), seed: $('#edSeed'), sprout: $('#edSprout'),
    emoji: $('#edEmoji'), latin: $('#edLatin')
  };
  let currentEd = 0;

  const setEdition = (idx) => {
    if (idx === currentEd) return;
    currentEd = idx;
    const d = EDITIONS[idx];
    edPills.forEach((p, i) => {
      p.classList.toggle('is-active', i === idx);
      p.setAttribute('aria-selected', i === idx ? 'true' : 'false');
      p.tabIndex = i === idx ? 0 : -1;
    });
    edSection.style.setProperty('--ed-accent', d.accent);

    swap(edInfo, () => {
      edEls.badge.textContent = d.badge;
      edEls.title.textContent = d.title;
      edEls.desc.textContent = d.desc;
      edEls.origin.textContent = d.origin;
      edEls.seed.textContent = d.seed;
      edEls.sprout.textContent = d.sprout;
    });

    edOrb.classList.remove('is-morphing');
    void edOrb.offsetWidth;
    edOrb.classList.add('is-morphing');
    setTimeout(() => {
      edEls.emoji.textContent = d.emoji;
      edEls.latin.textContent = d.latin;
    }, reduceMotion ? 0 : 340);
  };
  edOrb.addEventListener('animationend', () => edOrb.classList.remove('is-morphing'));
  edPills.forEach((pill, i) => {
    pill.tabIndex = i === 0 ? 0 : -1;
    pill.addEventListener('click', () => setEdition(i));
  });
  enableArrowKeys(edPills, setEdition);

  /* ---------- 30-Day lifecycle ---------- */
  const STAGES = [
    {
      day: 'Day 0', icon: '🍫', title: 'Unbox & Savor',
      desc: 'Slide open the kraft sleeve and enjoy your 70% Swiss dark chocolate. Keep the glassine seed sachet — it’s the beginning of your second gift.'
    },
    {
      day: 'Day 1', icon: '🪴', title: 'Plant & Water',
      desc: 'Place the whole sachet 1 cm deep in a pot of moist soil — no need to open it. Water gently and set it on a bright windowsill. The glassine begins to dissolve.'
    },
    {
      day: 'Day 10', icon: '🌱', title: 'First Sprouts Emerge',
      desc: 'Tiny green shoots break through the surface as the sachet melts into the soil. Keep the soil lightly moist and turn the pot every few days for even growth.'
    },
    {
      day: 'Day 30', icon: '🌿', title: 'Harvest & Enjoy',
      desc: 'Your botanical is ready. Pinch fresh leaves or blooms for tea, desserts or garnish — the flavor of your chocolate, now growing in your home.'
    }
  ];

  const range = $('#lifecycleRange');
  const dayBtns = $$('.day-btn');
  const stageBadge = $('#stageBadge');
  const stageIcon = $('#stageIcon');
  const stageText = $('#stageText');
  const stageDay = $('#stageDay');
  const stageTitle = $('#stageTitle');
  const stageDesc = $('#stageDesc');
  let currentStage = 0;

  const paintRange = (v) => range.style.setProperty('--pct', `${(v / 3) * 100}%`);

  const setStage = (idx) => {
    idx = Math.max(0, Math.min(3, Number(idx)));
    range.value = idx;
    paintRange(idx);
    range.setAttribute('aria-valuetext', `${STAGES[idx].day}: ${STAGES[idx].title}`);
    dayBtns.forEach((b, i) => {
      b.classList.toggle('is-active', i === idx);
      b.setAttribute('aria-pressed', i === idx ? 'true' : 'false');
    });
    if (idx === currentStage) return;
    currentStage = idx;
    const s = STAGES[idx];

    stageBadge.classList.remove('is-popping');
    void stageBadge.offsetWidth;
    stageBadge.classList.add('is-popping');
    setTimeout(() => { stageIcon.textContent = s.icon; }, reduceMotion ? 0 : 200);

    swap(stageText, () => {
      stageDay.textContent = s.day;
      stageTitle.textContent = s.title;
      stageDesc.textContent = s.desc;
    }, 220);
  };

  range.addEventListener('input', (e) => setStage(e.target.value));
  dayBtns.forEach((b) => b.addEventListener('click', () => setStage(b.dataset.step)));
  setStage(0);

  /* ---------- Dossier drawer ---------- */
  const drawer = $('#dossier');
  const backdrop = $('#drawerBackdrop');
  const closeBtn = $('#dossierClose');
  let lastFocus = null;

  const openDrawer = () => {
    lastFocus = document.activeElement;
    backdrop.hidden = false;
    requestAnimationFrame(() => {
      backdrop.classList.add('is-open');
      drawer.classList.add('is-open');
    });
    drawer.setAttribute('aria-hidden', 'false');
    dossierBtn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('drawer-open');
    setTimeout(() => closeBtn.focus(), 80);
  };

  const closeDrawer = () => {
    backdrop.classList.remove('is-open');
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    dossierBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('drawer-open');
    setTimeout(() => { if (!drawer.classList.contains('is-open')) backdrop.hidden = true; }, 500);
    if (lastFocus) lastFocus.focus();
  };

  dossierBtn.addEventListener('click', openDrawer);
  closeBtn.addEventListener('click', closeDrawer);
  backdrop.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', (e) => {
    if (!drawer.classList.contains('is-open')) return;
    if (e.key === 'Escape') { closeDrawer(); return; }
    if (e.key === 'Tab') {
      const focusables = $$('button, a[href], [tabindex]:not([tabindex="-1"])', drawer);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
})();
