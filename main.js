/* ══════════════════════════════════════════════════════════
   The future is being born.
   A seed of noise gathers itself into a shape.
   ══════════════════════════════════════════════════════════ */
(() => {
  'use strict';

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── year + Δ ticker ──────────────────────────────────── */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ── days in ───────────────────────────────────────────
     EDIT ME: the day you started building toward it.
     Months are zero-based — Date.UTC(2026, 0, 1) is 1 Jan 2026.  */
  const BUILDING_SINCE = Date.UTC(2026, 0, 1);

  const ticker = document.getElementById('ticker');
  if (ticker) {
    const days = Math.max(0, Math.floor((Date.now() - BUILDING_SINCE) / 86400000));
    ticker.textContent = String(days).padStart(4, '0');
  }

  /* ── staggered reveals ────────────────────────────────── */
  const revealables = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window) || reduced) {
    revealables.forEach(el => el.classList.add('in'));
  } else {
    const hero = document.querySelectorAll('.hero .reveal');
    hero.forEach(el => el.classList.add('in'));

    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const sibs = Array.from(el.parentElement.querySelectorAll(':scope > .reveal'));
        const i = Math.max(0, sibs.indexOf(el));
        if (!el.style.getPropertyValue('--d')) el.style.setProperty('--d', `${i * 110}ms`);
        el.classList.add('in');
        obs.unobserve(el);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });

    revealables.forEach(el => { if (!el.closest('.hero')) io.observe(el); });
  }

  /* ── the field ────────────────────────────────────────── */
  const canvas = document.getElementById('genesis');
  if (!canvas) return;
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  const EMBER = [255, 138, 91];
  const HOT   = [255, 196, 163];
  const GOLD  = [240, 217, 168];

  let W = 0, H = 0, DPR = 1, SCALE = 1;
  let particles = [];
  const RINGS = [
    { inc: 0.00, spin: 0.00, r: 1.00, ecc: 1.00, pts: [] },
    { inc: 1.15, spin: 0.75, r: 0.78, ecc: 0.94, pts: [] },
    { inc: -0.72, spin: -1.1, r: 1.24, ecc: 0.88, pts: [] }
  ];

  const rand = (a, b) => a + Math.random() * (b - a);

  function build() {
    const area = W * H;
    const count = Math.round(Math.min(1500, Math.max(420, area / 2400)));
    particles = [];
    RINGS.forEach(r => (r.pts = []));

    for (let i = 0; i < count; i++) {
      const onRing = Math.random() < 0.46;
      const p = {
        onRing,
        ring: onRing ? (i % RINGS.length) : -1,
        t: Math.random() * Math.PI * 2,
        theta: Math.random() * Math.PI * 2,
        phi: Math.acos(rand(-1, 1)),
        // core-weighted radius for the cloud
        rad: onRing ? rand(0.97, 1.03) : Math.pow(Math.random(), 0.55) * 0.98 + 0.06,
        jit: rand(-0.035, 0.035),
        phase: Math.random() * Math.PI * 2,
        drift: rand(0.25, 0.9),
        sx: rand(-14, 14), sy: rand(-14, 14), sz: rand(-14, 14) // seed scatter
      };
      particles.push(p);
      if (onRing) RINGS[p.ring].pts.push(p);
    }
    RINGS.forEach(r => r.pts.sort((a, b) => a.t - b.t));
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    DPR = Math.min(2, window.devicePixelRatio || 1);
    W = Math.max(1, rect.width);
    H = Math.max(1, rect.height);
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    SCALE = Math.min(W, H) * 0.34;
    build();
  }

  /* base position on the structure, unit-ish space */
  function basePos(p, time) {
    if (p.onRing) {
      const R = RINGS[p.ring];
      const t = p.t + time * 0.055 * p.drift * (p.ring % 2 ? -1 : 1);
      const rr = (R.r + p.jit) * p.rad;
      let x = Math.cos(t) * rr;
      let y = Math.sin(t) * rr * R.ecc;
      let z = Math.sin(t * 2 + p.phase) * 0.04;
      // inclination about X
      const cy = Math.cos(R.inc), sy = Math.sin(R.inc);
      let y2 = y * cy - z * sy, z2 = y * sy + z * cy;
      // spin about Z
      const cz = Math.cos(R.spin), sz = Math.sin(R.spin);
      return { x: x * cz - y2 * sz, y: x * sz + y2 * cz, z: z2 };
    }
    const th = p.theta + time * 0.02 * p.drift;
    const r = p.rad * (1 + 0.05 * Math.sin(time * 0.7 + p.phase));
    const st = Math.sin(p.phi);
    return { x: Math.cos(th) * st * r, y: Math.cos(p.phi) * r * 0.82, z: Math.sin(th) * st * r };
  }

  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  if (!reduced) {
    addEventListener('pointermove', e => {
      mouse.tx = (e.clientX / innerWidth - 0.5) * 2;
      mouse.ty = (e.clientY / innerHeight - 0.5) * 2;
    }, { passive: true });
  }

  const ease = x => 1 - Math.pow(1 - x, 3.2);
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  const mix = (a, b, t) => [
    a[0] + (b[0] - a[0]) * t | 0,
    a[1] + (b[1] - a[1]) * t | 0,
    a[2] + (b[2] - a[2]) * t | 0
  ];

  const BIRTH_MS = 3600;
  let start = performance.now();
  let scrollFade = 1;

  function draw(now) {
    const time = (now - start) / 1000;
    const birth = reduced ? 1 : ease(Math.min(1, (now - start) / BIRTH_MS));

    mouse.x += (mouse.tx - mouse.x) * 0.045;
    mouse.y += (mouse.ty - mouse.y) * 0.045;

    ctx.clearRect(0, 0, W, H);
    if (scrollFade <= 0.01) { if (!reduced) requestAnimationFrame(draw); return; }

    const cx = W * (W > 1080 ? 0.63 : 0.5);
    const cy = H * (W < 720 ? 0.4 : 0.47);
    const ry = time * 0.075 + mouse.x * 0.55;
    const rx = -0.34 + mouse.y * 0.22 + Math.sin(time * 0.16) * 0.06;
    const breath = 1 + 0.035 * Math.sin(time * 0.55);
    const F = 900;

    const project = p => {
      const b = basePos(p, time);
      let x = b.x * SCALE * breath, y = b.y * SCALE * breath, z = b.z * SCALE * breath;
      // rotate Y
      let cA = Math.cos(ry), sA = Math.sin(ry);
      let x1 = x * cA + z * sA, z1 = -x * sA + z * cA;
      // rotate X
      cA = Math.cos(rx); sA = Math.sin(rx);
      const y1 = y * cA - z1 * sA, z2 = y * sA + z1 * cA;
      const k = F / (F + z2);
      // interpolate out of the seed
      const bx = p.sx, by = p.sy, bz = p.sz;
      const px = cx + (bx + (x1 * k - bx) * birth);
      const py = cy + (by + (y1 * k - by) * birth);
      return { x: px, y: py, k, depth: (z2 + SCALE) / (SCALE * 2), z: z2, bz };
    };

    ctx.globalCompositeOperation = 'lighter';

    /* orbital filaments */
    if (birth > 0.45) {
      const fa = (birth - 0.45) / 0.55;
      RINGS.forEach((R, ri) => {
        if (R.pts.length < 8) return;
        ctx.beginPath();
        R.pts.forEach((p, i) => {
          const q = project(p);
          i === 0 ? ctx.moveTo(q.x, q.y) : ctx.lineTo(q.x, q.y);
        });
        ctx.closePath();
        ctx.lineWidth = 0.6;
        ctx.strokeStyle = rgba(ri === 1 ? GOLD : EMBER, 0.1 * fa * scrollFade);
        ctx.stroke();
      });
    }

    /* particles */
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const q = project(p);
      const d = Math.max(0, Math.min(1, q.depth));
      const twinkle = 0.72 + 0.28 * Math.sin(time * 1.7 + p.phase);
      const size = (p.onRing ? 1.05 : 1.5) * q.k * (0.55 + d * 0.85);
      const col = p.onRing ? mix(EMBER, GOLD, d) : mix(HOT, EMBER, 1 - p.rad);
      const alpha = (p.onRing ? 0.62 : 0.42) * (0.35 + d * 0.9) * twinkle *
                    (0.25 + 0.75 * birth) * scrollFade;

      ctx.beginPath();
      ctx.arc(q.x, q.y, Math.max(0.25, size), 0, 6.2832);
      ctx.fillStyle = rgba(col, alpha);
      ctx.fill();
    }

    /* core */
    const coreR = SCALE * (0.06 + 0.5 * (1 - birth));
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(6, coreR * 3.4));
    g.addColorStop(0, rgba(HOT, 0.5 * scrollFade * (1.2 - birth * 0.5)));
    g.addColorStop(0.35, rgba(EMBER, 0.16 * scrollFade));
    g.addColorStop(1, rgba(EMBER, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(6, coreR * 3.4), 0, 6.2832);
    ctx.fill();

    ctx.globalCompositeOperation = 'source-over';

    if (!reduced) requestAnimationFrame(draw);
  }

  /* scroll fade — quiets the field as the page moves past it */
  const onScroll = () => {
    const hero = document.getElementById('hero');
    if (!hero) return;
    const h = hero.offsetHeight || innerHeight;
    scrollFade = Math.max(0, Math.min(1, 1 - (scrollY / h) * 1.25));
  };
  addEventListener('scroll', onScroll, { passive: true });

  let rt;
  addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(() => { resize(); if (reduced) draw(performance.now()); }, 160);
  });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !reduced) start = performance.now() - BIRTH_MS;
  });

  resize();
  onScroll();
  if (reduced) draw(performance.now());
  else requestAnimationFrame(now => { start = now; draw(now); });
})();
