/* ═══════════════════════════════════════════════════════
   VASANTH KASULA — CINEMATIC PORTFOLIO
   app.js — Three.js | GSAP ScrollTrigger | Particles
═══════════════════════════════════════════════════════ */

'use strict';

/* ──────────────────────────────────────
   1. LOADER
────────────────────────────────────── */
(function initLoader() {
  const loader  = document.getElementById('loader');
  const pctEl   = document.getElementById('loader-pct');
  let   pct     = 0;

  const interval = setInterval(() => {
    pct += Math.random() * 18 + 4;
    if (pct >= 100) { pct = 100; clearInterval(interval); }
    pctEl.textContent = Math.floor(pct);
    if (pct >= 100) {
      setTimeout(() => {
        loader.classList.add('hidden');
        startEverything();
      }, 300);
    }
  }, 80);
})();

/* ──────────────────────────────────────
   2. CUSTOM CURSOR
────────────────────────────────────── */
(function initCursor() {
  const cursor = document.getElementById('cursor');
  const trail  = document.getElementById('cursor-trail');
  if (!cursor || !trail) return;

  let mx = 0, my = 0, tx = 0, ty = 0;

  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    cursor.style.left = mx + 'px';
    cursor.style.top  = my + 'px';
  });

  (function animTrail() {
    tx += (mx - tx) * 0.12;
    ty += (my - ty) * 0.12;
    trail.style.left = tx + 'px';
    trail.style.top  = ty + 'px';
    requestAnimationFrame(animTrail);
  })();
})();

/* ──────────────────────────────────────
   3. NAV SCROLL EFFECT
────────────────────────────────────── */
(function initNav() {
  const nav = document.getElementById('nav');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 80);
  });
})();

/* ──────────────────────────────────────
   4. THREE.JS HERO ORB
────────────────────────────────────── */
function initHeroOrb() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const W = window.innerWidth, H = window.innerHeight;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setSize(W, H);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, W / H, 0.1, 1000);
  camera.position.z = 4.5;

  /* ── Central wireframe sphere (the "orb") ── */
  const orbGeo  = new THREE.IcosahedronGeometry(1.4, 4);
  const orbMat  = new THREE.MeshPhongMaterial({
    color: 0xb44fff, wireframe: true,
    transparent: true, opacity: 0.18
  });
  const orb = new THREE.Mesh(orbGeo, orbMat);
  scene.add(orb);

  /* ── Inner glowing sphere ── */
  const innerGeo = new THREE.SphereGeometry(1.0, 32, 32);
  const innerMat = new THREE.MeshPhongMaterial({
    color: 0x00d4ff,
    transparent: true, opacity: 0.06,
    side: THREE.FrontSide
  });
  const inner = new THREE.Mesh(innerGeo, innerMat);
  scene.add(inner);

  /* ── Ring torus ── */
  const ringGeo = new THREE.TorusGeometry(1.9, 0.006, 16, 120);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xb44fff, transparent: true, opacity: 0.3 });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = Math.PI * 0.35;
  scene.add(ring);

  const ring2Geo = new THREE.TorusGeometry(2.2, 0.004, 16, 120);
  const ring2Mat = new THREE.MeshBasicMaterial({ color: 0x00d4ff, transparent: true, opacity: 0.15 });
  const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
  ring2.rotation.x = Math.PI * 0.6;
  ring2.rotation.y = Math.PI * 0.2;
  scene.add(ring2);

  /* ── Floating particles ── */
  const PARTICLE_COUNT = 1400;
  const positions = new Float32Array(PARTICLE_COUNT * 3);
  const colors    = new Float32Array(PARTICLE_COUNT * 3);

  const colorOptions = [
    new THREE.Color(0xb44fff),
    new THREE.Color(0x00d4ff),
    new THREE.Color(0xff2d78),
    new THREE.Color(0xffd700),
    new THREE.Color(0x00ff9f),
  ];

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const r   = 2.5 + Math.random() * 5;
    const phi = Math.acos(2 * Math.random() - 1);
    const th  = Math.random() * Math.PI * 2;
    positions[i*3]   = r * Math.sin(phi) * Math.cos(th);
    positions[i*3+1] = r * Math.sin(phi) * Math.sin(th);
    positions[i*3+2] = r * Math.cos(phi);
    const c = colorOptions[Math.floor(Math.random() * colorOptions.length)];
    colors[i*3] = c.r; colors[i*3+1] = c.g; colors[i*3+2] = c.b;
  }

  const pgeo = new THREE.BufferGeometry();
  pgeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  pgeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const pmat = new THREE.PointsMaterial({
    size: 0.025, vertexColors: true,
    transparent: true, opacity: 0.7,
    sizeAttenuation: true
  });
  const particles = new THREE.Points(pgeo, pmat);
  scene.add(particles);

  /* ── Connecting lines from center ── */
  const lineGroup = new THREE.Group();
  for (let i = 0; i < 28; i++) {
    const phi = Math.acos(2 * Math.random() - 1);
    const th  = Math.random() * Math.PI * 2;
    const r   = 1.4 + Math.random() * 2.5;
    const pts = [
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(r * Math.sin(phi)*Math.cos(th), r * Math.sin(phi)*Math.sin(th), r * Math.cos(phi))
    ];
    const lg = new THREE.BufferGeometry().setFromPoints(pts);
    const lm = new THREE.LineBasicMaterial({
      color: 0xb44fff, transparent: true,
      opacity: Math.random() * 0.15 + 0.03
    });
    lineGroup.add(new THREE.Line(lg, lm));
  }
  scene.add(lineGroup);

  /* ── Lighting ── */
  scene.add(new THREE.AmbientLight(0x444488, 2));
  const pLight = new THREE.PointLight(0xb44fff, 3, 10);
  pLight.position.set(2, 2, 2);
  scene.add(pLight);
  const pLight2 = new THREE.PointLight(0x00d4ff, 2, 8);
  pLight2.position.set(-2, -1, 1);
  scene.add(pLight2);

  /* ── Mouse influence ── */
  let mouseX = 0, mouseY = 0;
  document.addEventListener('mousemove', e => {
    mouseX = (e.clientX / window.innerWidth  - 0.5) * 0.5;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 0.5;
  });

  /* ── Resize ── */
  window.addEventListener('resize', () => {
    const W = window.innerWidth, H = window.innerHeight;
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    renderer.setSize(W, H);
  });

  /* ── Animate ── */
  let t = 0;
  (function animate() {
    requestAnimationFrame(animate);
    t += 0.005;

    orb.rotation.y    = t * 0.3 + mouseX;
    orb.rotation.x    = t * 0.15 + mouseY;
    ring.rotation.z   = t * 0.4;
    ring2.rotation.z  = -t * 0.25;
    particles.rotation.y = t * 0.04;
    lineGroup.rotation.y = t * 0.06;

    // pulsing scale on orb
    const s = 1 + 0.02 * Math.sin(t * 2);
    orb.scale.setScalar(s);
    inner.scale.setScalar(1 + 0.04 * Math.sin(t * 1.5 + 1));

    camera.position.x += (mouseX * 0.3 - camera.position.x) * 0.05;
    camera.position.y += (-mouseY * 0.3 - camera.position.y) * 0.05;
    camera.lookAt(scene.position);

    renderer.render(scene, camera);
  })();
}

/* ──────────────────────────────────────
   5. THREE.JS CONTACT CANVAS (abstract)
────────────────────────────────────── */
function initContactCanvas() {
  const canvas = document.getElementById('contact-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  const W = canvas.parentElement.offsetWidth;
  const H = canvas.parentElement.offsetHeight;
  renderer.setSize(W, H);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(70, W/H, 0.1, 100);
  camera.position.z = 5;

  const COUNT  = 600;
  const pos    = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) {
    pos[i*3]   = (Math.random() - 0.5) * 12;
    pos[i*3+1] = (Math.random() - 0.5) * 8;
    pos[i*3+2] = (Math.random() - 0.5) * 6;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ size: 0.03, color: 0xb44fff, transparent: true, opacity: 0.5 });
  const pts = new THREE.Points(geo, mat);
  scene.add(pts);

  let t = 0;
  (function animate() {
    requestAnimationFrame(animate);
    t += 0.003;
    pts.rotation.y = t * 0.2;
    pts.rotation.x = t * 0.1;
    renderer.render(scene, camera);
  })();
}

/* ──────────────────────────────────────
   6. AVATAR CANVAS (abstract identity)
────────────────────────────────────── */
function initAvatarCanvas() {
  const canvas = document.getElementById('avatar-canvas');
  if (!canvas) return;
  const ctx  = canvas.getContext('2d');
  const W = canvas.width  = 200;
  const H = canvas.height = 200;
  const CX = W/2, CY = H/2;

  const nodes = Array.from({ length: 18 }, () => ({
    x: CX + (Math.random() - 0.5) * 140,
    y: CY + (Math.random() - 0.5) * 140,
    vx: (Math.random() - 0.5) * 0.6,
    vy: (Math.random() - 0.5) * 0.6,
    r: Math.random() * 3 + 1.5
  }));

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // radial gradient bg
    const grd = ctx.createRadialGradient(CX, CY, 0, CX, CY, 100);
    grd.addColorStop(0, 'rgba(180,79,255,0.12)');
    grd.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, W, H);

    // edges
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i+1; j < nodes.length; j++) {
        const d = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
        if (d < 70) {
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.strokeStyle = `rgba(180,79,255,${0.5 - d/140})`;
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      }
    }

    // nodes
    nodes.forEach(n => {
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI*2);
      ctx.fillStyle = '#b44fff';
      ctx.shadowColor = '#b44fff';
      ctx.shadowBlur  = 8;
      ctx.fill();
      ctx.shadowBlur  = 0;

      n.x += n.vx; n.y += n.vy;
      if (n.x < 10 || n.x > W-10) n.vx *= -1;
      if (n.y < 10 || n.y > H-10) n.vy *= -1;
    });

    requestAnimationFrame(draw);
  }
  draw();
}

/* ──────────────────────────────────────
   7. HERO STAT COUNTERS
────────────────────────────────────── */
function initCounters() {
  document.querySelectorAll('.hstat-num').forEach(el => {
    const target = parseInt(el.dataset.count, 10);
    let   current = 0;
    const step = target / 60;
    const interval = setInterval(() => {
      current += step;
      if (current >= target) { current = target; clearInterval(interval); }
      el.textContent = Math.floor(current);
    }, 25);
  });
}

/* ──────────────────────────────────────
   8. FLOATING SKILL ORBS
────────────────────────────────────── */
function initSkillOrbs() {
  const container = document.getElementById('skills-universe');
  if (!container) return;

  const skills = [
    'Python','TensorFlow','PyTorch','Scikit-learn','XGBoost',
    'LangChain','CrewAI','RAG','FAISS','OpenAI','Gemini',
    'HuggingFace','Pandas','NumPy','SQL','Streamlit','Flask',
    'Docker','AWS','Power BI','Matplotlib','NLP','MLOps',
    'Computer Vision','LLMs','PostgreSQL','MongoDB'
  ];

  skills.forEach((s, i) => {
    const el = document.createElement('div');
    el.className = 'skill-orb';
    el.textContent = s;
    const oy   = Math.random() * 120;
    const dur  = 14 + Math.random() * 16;
    const del  = -(Math.random() * dur);
    el.style.cssText = `--oy:${oy}px; animation-duration:${dur}s; animation-delay:${del}s; top:${oy}px;`;
    const c = ['#b44fff','#00d4ff','#ff2d78','#ffd700','#00ff9f'][i % 5];
    el.style.color  = c;
    el.style.borderColor = c + '44';
    el.style.background  = c + '0f';
    container.appendChild(el);
  });
}

/* ──────────────────────────────────────
   9. TILT CARDS
────────────────────────────────────── */
function initTilt() {
  document.querySelectorAll('.tilt-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect   = card.getBoundingClientRect();
      const cx = rect.left + rect.width  / 2;
      const cy = rect.top  + rect.height / 2;
      const dx = (e.clientX - cx) / (rect.width  / 2);
      const dy = (e.clientY - cy) / (rect.height / 2);
      const tiltX = dy * -7;
      const tiltY = dx *  7;
      card.style.transform = `perspective(800px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateZ(6px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

/* ──────────────────────────────────────
   10. SCROLL REVEAL
────────────────────────────────────── */
function initScrollReveal() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e, i) => {
      if (e.isIntersecting) {
        const delay = parseFloat(e.target.style.getPropertyValue('--delay') || '0') * 1000;
        setTimeout(() => e.target.classList.add('visible'), delay || i * 80);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right')
          .forEach(el => io.observe(el));
}

/* ──────────────────────────────────────
   11. GLITCH TEXT on HERO TITLE hover
────────────────────────────────────── */
function initGlitch() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$%';
  document.querySelectorAll('.title-line').forEach(el => {
    const original = el.textContent;
    let interval;
    el.addEventListener('mouseenter', () => {
      let iter = 0;
      clearInterval(interval);
      interval = setInterval(() => {
        el.textContent = original.split('').map((c, i) => {
          if (i < iter) return original[i];
          return chars[Math.floor(Math.random() * chars.length)];
        }).join('');
        if (iter >= original.length) clearInterval(interval);
        iter += 0.5;
      }, 30);
    });
    el.addEventListener('mouseleave', () => {
      clearInterval(interval);
      el.textContent = original;
    });
  });
}

/* ──────────────────────────────────────
   12. MOUSE PARTICLE TRAIL
────────────────────────────────────── */
function initMouseParticles() {
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:fixed;top:0;left:0;pointer-events:none;z-index:9990;opacity:0.5;';
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;

  window.addEventListener('resize', () => {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  });

  const sparks = [];
  document.addEventListener('mousemove', e => {
    if (Math.random() > 0.4) return;
    sparks.push({
      x: e.clientX, y: e.clientY,
      vx: (Math.random() - 0.5) * 2,
      vy: (Math.random() - 0.5) * 2 - 1,
      r: Math.random() * 2.5 + 0.5,
      life: 1,
      c: ['#b44fff','#00d4ff','#ff2d78'][Math.floor(Math.random()*3)]
    });
  });

  (function drawSparks() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx; s.y += s.vy; s.vy += 0.06;
      s.life -= 0.028;
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r * s.life, 0, Math.PI*2);
      ctx.fillStyle = s.c;
      ctx.globalAlpha = s.life;
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(drawSparks);
  })();
}

/* ──────────────────────────────────────
   13. GSAP SCROLL PARALLAX (if loaded)
────────────────────────────────────── */
function initGSAP() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
  gsap.registerPlugin(ScrollTrigger);

  // Hero content parallax
  gsap.to('.hero-content', {
    yPercent: -25,
    ease: 'none',
    scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true }
  });

  // Section titles
  gsap.utils.toArray('.section-title').forEach(el => {
    gsap.from(el, {
      x: -40, opacity: 0, duration: 1,
      scrollTrigger: { trigger: el, start: 'top 85%', toggleActions: 'play none none none' }
    });
  });

  // Project cards stagger
  gsap.utils.toArray('.proj-card').forEach((card, i) => {
    gsap.from(card, {
      y: 60, opacity: 0, duration: 0.8, delay: i * 0.1,
      scrollTrigger: { trigger: card, start: 'top 90%', toggleActions: 'play none none none' }
    });
  });

  // Timeline items
  gsap.utils.toArray('.tl-item').forEach((item, i) => {
    gsap.from(item, {
      x: i % 2 === 0 ? -50 : 50, opacity: 0, duration: 0.9,
      scrollTrigger: { trigger: item, start: 'top 88%', toggleActions: 'play none none none' }
    });
  });
}

/* ──────────────────────────────────────
   BOOT — called after loader
────────────────────────────────────── */
function startEverything() {
  initHeroOrb();
  initContactCanvas();
  initAvatarCanvas();
  initCounters();
  initSkillOrbs();
  initTilt();
  initScrollReveal();
  initGlitch();
  initMouseParticles();
  initGSAP();
}
