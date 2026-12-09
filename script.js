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

    const runReveal = () => {
      // Force two animation frames so the browser guarantees the hero is painted behind the curtains
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          intro.classList.add('is-cracking');

          setTimeout(() => {
            window.scrollTo(0, 0);
            intro.classList.add('is-open');
            document.body.style.overflow = '';
            animating = true;
            spawnSeeds();
            renderParticles();
          }, 360);

          setTimeout(() => {
            intro.classList.add('is-done');
            animating = false;
            window.removeEventListener('resize', onIntroResize);
            intro.remove();
          }, 1450);
        });
      });
    };

    // Wait until stylesheet & DOM are completely loaded before opening curtains
    if (document.readyState === 'complete') {
      runReveal();
    } else {
      window.addEventListener('load', runReveal, { once: true });
    }
  } else if (intro) {
    intro.remove();
  }
