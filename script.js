/* ==========================================================================
   EDITABLE PHOTO GALLERY ARRAY
   Add or update your personal memories below!
   Just place your photos inside the "images/" folder and add entries here.
   ========================================================================== */

const birthdayPhotos = [
  {
    src: "images/photo1.jpg",
    caption: "That smile of yours, Meenu — still my favourite sight in the world ❤️",
    date: "My Forever Favourite Person"
  },
  {
    src: "images/photo2.jpg",
    caption: "From our endless teasing to laughing till we couldn't breathe ✨",
    date: " Best Memories"
  },
  {
    src: "images/photo3.jpg",
    caption: "No matter how grown up we get, you'll always be my little princess 💗",
    date: "My Beautiful Sister"
  },
  {
    src: "images/photo4.jpg",
    caption: "So proud of the amazing girl you're becoming — keep glowing just the way you are 🌸",
    date: "Always Proud of You"
  }
];

/* ==========================================================================
   STORY CONFIGURATION & CONSTANTS
   ========================================================================== */

const SCENE_META = {
  "scene-1": { label: "CH 01 // THE BEGINNING", skyMode: "calm", petals: false },
  "scene-2": { label: "CH 02 // HOLOGRAM LETTER", skyMode: "calm", petals: true },
  "scene-3": { label: "CH 03 // BIG REVEAL", skyMode: "gold", petals: true },
  "scene-4": { label: "CH 04 // MEMORY VAULT", skyMode: "calm", petals: false },
  "scene-5": { label: "CH 05 // MEMORY CINEMA", skyMode: "calm", petals: false },
  "scene-7": { label: "CH 06 // WORDS THAT MATTER", skyMode: "gold", petals: true },
  "scene-8": { label: "CH 07 // SECRET ARTIFACT", skyMode: "gold", petals: false },
  "scene-9": { label: "CH 08 // STARLIGHT FINALE", skyMode: "finale", petals: false }
};

const CINEMA_QUOTES = [
  "Years pass by, Meenu, yet the sound of our childhood laughter still echoes in my heart...",
  "We teased, we fought, we made up in five minutes — and somehow those silly moments became my greatest treasures.",
  "No matter how far life ever takes us, a brother's heart never forgets the sister he grew up protecting. ❤️"
];

const WORDS_MESSAGES = [
  "Meenu, you are not just my sister — you are my childhood, my safest comfort, and the one person whose happiness I quietly pray for before my own.",
  "Even when we argue over silly things and pretend to be annoyed, remember this: if the world ever feels too heavy, my shoulder will always be waiting for you without a single question.",
  "Every day, I pray for your good health, your boldest dreams, your peace of mind, and the kind of success that makes your eyes light up. You will never face a single storm alone — your brother is always right behind you."
];

/* ==========================================================================
   GLOBAL STATE
   ========================================================================== */

const state = {
  currentScene: "scene-1",
  visitedScenes: new Set(["scene-1"]),
  musicStarted: false,
  musicPlaying: false,
  usingFallbackSynth: false,
  galleryIndex: 0,
  galleryAutoSlide: true,
  galleryTimer: null,
  cinemaIndex: 0,
  cinemaPlaying: true,
  cinemaProgress: 0,
  cinemaTimer: null,
  wordsIndex: 0,
  wordsTypingToken: 0,
  giftOpened: false,
  wishMade: false,
  lightboxIndex: 0,
  skyMode: "calm",
  warpBoost: false,
  petalsActive: false
};

const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ==========================================================================
   UTILITIES
   ========================================================================== */

const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => Array.from(parent.querySelectorAll(selector));

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function randomBetween(min, max) {
  return Math.random() * (max - min) + min;
}

/**
 * Generates an aesthetic futuristic SVG fallback image if a photo file
 * has not been placed into images/ yet, preventing broken image icons.
 */
function buildFallbackPhotoDataUri(photo, index) {
  const palettes = [
    ["#0c1638", "#472166", "#5be7ff"],
    ["#141236", "#6b1f58", "#ff4f9a"],
    ["#0d1e3a", "#3d2770", "#ffd97d"]
  ];
  const [c1, c2, accent] = palettes[index % palettes.length];
  const safeCaption = (photo.caption || "Precious Memory").replace(/[<>&"]/g, "");
  const safeDate = (photo.date || "Forever").replace(/[<>&"]/g, "");

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 630">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${c1}" />
          <stop offset="55%" stop-color="${c2}" />
          <stop offset="100%" stop-color="#040612" />
        </linearGradient>
        <radialGradient id="glow" cx="50%" cy="42%" r="48%">
          <stop offset="0%" stop-color="${accent}" stop-opacity="0.45" />
          <stop offset="100%" stop-color="${accent}" stop-opacity="0" />
        </radialGradient>
      </defs>
      <rect width="600" height="630" fill="url(#bg)" />
      <rect width="600" height="630" fill="url(#glow)" />
      <circle cx="300" cy="260" r="120" fill="none" stroke="${accent}" stroke-width="1" stroke-dasharray="6 6" opacity="0.5" />
      <path d="M300 345 C300 345 215 288 215 228 C215 192 244 170 274 170 C292 170 300 185 300 185 C300 185 308 170 326 170 C356 170 385 192 385 228 C385 288 300 345 300 345 Z"
            fill="none" stroke="${accent}" stroke-width="3.5" opacity="0.95" />
      <text x="300" y="430" text-anchor="middle" fill="#f8f6ff" font-family="Georgia, serif" font-size="25">${safeCaption}</text>
      <text x="300" y="470" text-anchor="middle" fill="${accent}" font-family="sans-serif" font-size="13" letter-spacing="4">${safeDate.toUpperCase()}</text>
    </svg>
  `.trim();

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function attachSafeImage(imgEl, photo, index) {
  imgEl.src = photo.src;
  imgEl.alt = photo.caption || `Birthday memory ${index + 1}`;
  imgEl.dataset.fallbackApplied = "false";
  imgEl.onerror = () => {
    if (imgEl.dataset.fallbackApplied === "true") return;
    imgEl.dataset.fallbackApplied = "true";
    imgEl.src = buildFallbackPhotoDataUri(photo, index);
  };
}

/**
 * Reusable Typewriter Effect
 */
async function typeText(element, text, speed = 40, tokenCheck = null) {
  element.textContent = "";
  element.classList.add("type-caret");

  const chars = Array.from(text);
  for (let i = 0; i < chars.length; i++) {
    if (tokenCheck && !tokenCheck()) {
      element.classList.remove("type-caret");
      return false;
    }
    element.textContent += chars[i];
    const pause = chars[i] === "," || chars[i] === "." ? speed * 3.1 : speed;
    await wait(pause);
  }

  element.classList.remove("type-caret");
  return true;
}

/* ==========================================================================
   PRELOADER WITH TELEMETRY COUNTER
   ========================================================================== */

function runPreloader() {
  const preloader = $("#preloader");
  const fill = $("#preloaderFill");
  const percentEl = $("#preloaderPercent");
  let progress = 0;

  const interval = setInterval(() => {
    progress = Math.min(100, Math.round(progress + randomBetween(14, 26)));
    fill.style.width = `${progress}%`;
    if (percentEl) percentEl.textContent = `${progress}%`;

    if (progress >= 100) {
      clearInterval(interval);
      setTimeout(() => {
        preloader.classList.add("done");
        startScene1Sequence();
      }, 360);
    }
  }, 135);
}

/* ==========================================================================
   CUSTOM RETICLE CURSOR & PLASMA SPARKLES
   ========================================================================== */

function initCursorAndSparkles() {
  const cursor = $("#customCursor");
  const canvas = $("#sparkleCanvas");
  const ctx = canvas.getContext("2d");
  const sparkles = [];
  let pointerX = -100;
  let pointerY = -100;
  let lastSpawn = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resize();
  window.addEventListener("resize", resize);

  function spawnSparkles(x, y, count = 2) {
    const colors = ["#5be7ff", "#ff4f9a", "#ffd97d", "#ffffff"];
    for (let i = 0; i < count; i++) {
      sparkles.push({
        x: x + randomBetween(-6, 6),
        y: y + randomBetween(-6, 6),
        vx: randomBetween(-1.0, 1.0),
        vy: randomBetween(-1.3, 0.4),
        size: randomBetween(1.4, 3.3),
        alpha: 1,
        decay: randomBetween(0.024, 0.045),
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
  }

  window.addEventListener("mousemove", (e) => {
    pointerX = e.clientX;
    pointerY = e.clientY;
    cursor.style.left = `${pointerX}px`;
    cursor.style.top = `${pointerY}px`;
    cursor.classList.add("visible");

    const now = performance.now();
    if (now - lastSpawn > 20) {
      spawnSparkles(pointerX, pointerY, 2);
      lastSpawn = now;
    }
  });

  window.addEventListener("mousedown", () => {
    cursor.classList.add("pressing");
    spawnSparkles(pointerX, pointerY, 10);
  });

  window.addEventListener("mouseup", () => cursor.classList.remove("pressing"));
  document.addEventListener("mouseleave", () => cursor.classList.remove("visible"));

  function tick() {
    if (REDUCED_MOTION) return;
    if (!document.hidden) {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      for (let i = sparkles.length - 1; i >= 0; i--) {
        const s = sparkles[i];
        s.x += s.vx;
        s.y += s.vy;
        s.alpha -= s.decay;
        if (s.alpha <= 0) {
          sparkles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = s.alpha;
        ctx.fillStyle = s.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    requestAnimationFrame(tick);
  }

  tick();
}

/* ==========================================================================
   3D DEPTH WARP STARFIELD + GOLDEN DUST + SHOOTING STARS
   ========================================================================== */

function initSkyCanvas() {
  const canvas = $("#skyCanvas");
  const ctx = canvas.getContext("2d");
  const warpStars = [];
  const goldDust = [];
  const shootingStars = [];

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resize();
  window.addEventListener("resize", resize);

  const starColors = ["#ffffff", "#bff5ff", "#ffd4ea", "#ffe9b0"];
  for (let i = 0; i < 190; i++) {
    warpStars.push({
      x: randomBetween(-1, 1),
      y: randomBetween(-1, 1),
      z: randomBetween(0.08, 1),
      color: starColors[Math.floor(Math.random() * starColors.length)]
    });
  }

  for (let i = 0; i < 48; i++) {
    const dustColors = ["#ffd97d", "#ff79b3", "#ffe6a7", "#5be7ff"];
    goldDust.push({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vy: randomBetween(-0.55, -0.18),
      vx: randomBetween(-0.22, 0.22),
      r: randomBetween(1.1, 2.9),
      alpha: randomBetween(0.3, 0.85),
      color: dustColors[i % dustColors.length]
    });
  }

  function maybeSpawnShootingStar() {
    if (Math.random() < 0.01 && shootingStars.length < 2) {
      shootingStars.push({
        x: randomBetween(window.innerWidth * 0.12, window.innerWidth * 0.85),
        y: randomBetween(24, window.innerHeight * 0.35),
        vx: randomBetween(8, 13),
        vy: randomBetween(3.2, 6),
        len: randomBetween(80, 140),
        alpha: 1
      });
    }
  }

  function render() {
    if (document.hidden) {
      requestAnimationFrame(render);
      return;
    }

    const w = window.innerWidth;
    const h = window.innerHeight;
    const cx = w / 2;
    const cy = h / 2;
    ctx.clearRect(0, 0, w, h);

    const speed = REDUCED_MOTION ? 0 : (state.warpBoost ? 0.022 : 0.0014);

    // 3D Starfield projection
    for (const st of warpStars) {
      const prevZ = st.z;
      st.z -= speed;
      if (st.z <= 0.02) {
        st.x = randomBetween(-1, 1);
        st.y = randomBetween(-1, 1);
        st.z = 1;
        continue;
      }

      const sx = cx + (st.x / st.z) * (w * 0.48);
      const sy = cy + (st.y / st.z) * (h * 0.48);
      if (sx < -20 || sx > w + 20 || sy < -20 || sy > h + 20) continue;

      const depthFactor = 1 - st.z;
      const radius = Math.max(0.5, depthFactor * 2.1);

      if (state.warpBoost) {
        const px = cx + (st.x / prevZ) * (w * 0.48);
        const py = cy + (st.y / prevZ) * (h * 0.48);
        ctx.strokeStyle = st.color;
        ctx.globalAlpha = Math.min(0.95, depthFactor + 0.2);
        ctx.lineWidth = radius;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(sx, sy);
        ctx.stroke();
      } else {
        ctx.globalAlpha = Math.min(0.95, depthFactor * 0.9 + 0.15);
        ctx.fillStyle = st.color;
        ctx.beginPath();
        ctx.arc(sx, sy, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Floating birthday golden & rose sparkles across every scene (intensified in celebration scenes)
    const dustMultiplier = (state.skyMode === "gold" || state.skyMode === "finale") ? 1 : 0.45;
    for (const p of goldDust) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.y < -10) {
        p.y = h + 10;
        p.x = Math.random() * w;
      }
      ctx.save();
      ctx.globalAlpha = p.alpha * dustMultiplier;
      ctx.fillStyle = p.color;
      ctx.shadowBlur = 10;
      ctx.shadowColor = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Shooting stars
    maybeSpawnShootingStar();
    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const sh = shootingStars[i];
      sh.x += sh.vx;
      sh.y += sh.vy;
      sh.alpha -= 0.02;

      if (sh.alpha <= 0) {
        shootingStars.splice(i, 1);
        continue;
      }

      const grad = ctx.createLinearGradient(sh.x, sh.y, sh.x - sh.len, sh.y - sh.len * 0.45);
      grad.addColorStop(0, `rgba(255, 224, 150, ${sh.alpha})`);
      grad.addColorStop(1, "rgba(255, 121, 179, 0)");
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(sh.x, sh.y);
      ctx.lineTo(sh.x - sh.len, sh.y - sh.len * 0.45);
      ctx.stroke();
    }

    ctx.globalAlpha = 1;
    if (!REDUCED_MOTION) requestAnimationFrame(render);
  }

  render();
}

/* ==========================================================================
   FLOATING ROSE PETALS CANVAS (SCENE 2 & SCENE 7)
   ========================================================================== */

function initPetalsCanvas() {
  const canvas = $("#petalsCanvas");
  const ctx = canvas.getContext("2d");
  const petals = [];

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resize();
  window.addEventListener("resize", resize);

  function createPetal(startTop = false) {
    const shades = ["#f49ec0", "#e87aa4", "#f9c6d8", "#d96b96"];
    return {
      x: Math.random() * window.innerWidth,
      y: startTop ? -25 : Math.random() * window.innerHeight,
      vy: randomBetween(0.65, 1.45),
      vx: randomBetween(-0.4, 0.4),
      size: randomBetween(6, 12),
      rot: Math.random() * Math.PI * 2,
      vRot: randomBetween(-0.02, 0.02),
      swayPhase: Math.random() * Math.PI * 2,
      color: shades[Math.floor(Math.random() * shades.length)],
      alpha: randomBetween(0.38, 0.72)
    };
  }

  const petalCount = window.innerWidth < 640 ? 10 : 16;
  for (let i = 0; i < petalCount; i++) {
    petals.push(createPetal(false));
  }

  let canvasCleared = true;

  function render() {
    if (REDUCED_MOTION) return;
    const w = window.innerWidth;
    const h = window.innerHeight;

    if (state.petalsActive && !document.hidden) {
      canvasCleared = false;
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        p.swayPhase += 0.022;
        p.x += p.vx + Math.sin(p.swayPhase) * 0.55;
        p.y += p.vy;
        p.rot += p.vRot;

        if (p.y > h + 25) petals[i] = createPetal(true);

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = p.alpha;
        ctx.shadowBlur = 8;
        ctx.shadowColor = p.color;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(0, -p.size * 0.6);
        ctx.bezierCurveTo(p.size, -p.size * 0.4, p.size * 0.9, p.size * 0.8, 0, p.size);
        ctx.bezierCurveTo(-p.size * 0.9, p.size * 0.8, -p.size, -p.size * 0.4, 0, -p.size * 0.6);
        ctx.fill();
        ctx.restore();
      }
    } else if (!canvasCleared) {
      ctx.clearRect(0, 0, w, h);
      canvasCleared = true;
    }

    requestAnimationFrame(render);
  }

  render();
}

/* ==========================================================================
   CELEBRATION ENGINE: SUBTLE FIREWORKS (BEHIND CONTENT) + EDGE SPARKLERS + CONFETTI
   ========================================================================== */

const CelebrationFX = (() => {
  const fwCanvas = $("#fireworksCanvas");
  const fwCtx = fwCanvas.getContext("2d");
  const canvas = $("#celebrationCanvas");
  const ctx = canvas.getContext("2d");

  const confetti = [];
  const fireworks = [];
  const fwParticles = [];
  const particles = [];
  const edgeSparks = [];
  let confettiContinuous = false;
  let lastEdgeSparkAt = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    [fwCanvas, canvas].forEach((c) => {
      c.width = window.innerWidth * dpr;
      c.height = window.innerHeight * dpr;
    });
    fwCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resize();
  window.addEventListener("resize", resize);

  // Refined muted gold, rose gold, soft pink, subtle purple, and champagne palette
  const fwPalette = ["#e5c176", "#e7a497", "#f2a8c8", "#b496d8", "#f7e4bc"];
  const confettiPalette = ["#f5d07a", "#f7e4bc", "#f3a6c8", "#e8a598", "#d7c0ef"];

  function spawnConfettiBatch(count = 55) {
    if (REDUCED_MOTION) return;
    const w = window.innerWidth;
    const capped = w < 640 ? Math.min(count, 32) : count;
    for (let i = 0; i < capped; i++) {
      confetti.push({
        x: Math.random() * w,
        y: randomBetween(-120, -10),
        vx: randomBetween(-1.1, 1.1),
        vy: randomBetween(1.8, 3.6),
        w: randomBetween(5, 9),
        h: randomBetween(4, 7),
        tilt: randomBetween(0, Math.PI * 2),
        tiltSpeed: randomBetween(0.04, 0.1),
        color: confettiPalette[Math.floor(Math.random() * confettiPalette.length)],
        alpha: 0.88
      });
    }
  }

  function launchFirework(targetX = null, targetY = null, goldenOnly = false) {
    if (REDUCED_MOTION || document.hidden) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const x = targetX ?? randomBetween(w * 0.14, w * 0.86);
    const y = targetY ?? randomBetween(h * 0.14, h * 0.42);
    const hueColor = goldenOnly
      ? (Math.random() > 0.4 ? "#e5c176" : "#f7e4bc")
      : fwPalette[Math.floor(Math.random() * fwPalette.length)];

    fireworks.push({
      x: x + randomBetween(-28, 28),
      y: h + 10,
      prevX: x,
      prevY: h + 10,
      tx: x,
      ty: y,
      speed: randomBetween(6.5, 9.5),
      color: hueColor
    });
  }

  function explodeFirework(x, y, color, count = 28) {
    const particleCount = window.innerWidth < 640 ? 20 : count;
    for (let i = 0; i < particleCount; i++) {
      const angle = (Math.PI * 2 * i) / particleCount + randomBetween(-0.08, 0.08);
      const speed = randomBetween(1.2, 3.6);
      fwParticles.push({
        x,
        y,
        prevX: x,
        prevY: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        gravity: 0.042,
        friction: 0.965,
        size: randomBetween(1.2, 2.4),
        alpha: 0.92,
        decay: randomBetween(0.015, 0.025),
        color: i % 4 === 0 ? "#f7e4bc" : color
      });
    }
  }

  function spawnEdgeSparkler(now) {
    const sparkScenes = state.currentScene === "scene-3" || state.currentScene === "scene-8" || state.currentScene === "scene-9";
    if (!sparkScenes || REDUCED_MOTION || document.hidden) return;
    const interval = window.innerWidth < 640 ? 150 : 95;
    if (now - lastEdgeSparkAt < interval || edgeSparks.length > 48) return;
    lastEdgeSparkAt = now;

    const w = window.innerWidth;
    const h = window.innerHeight;
    const isLeft = Math.random() > 0.5;
    const originX = isLeft ? randomBetween(8, Math.max(24, w * 0.045)) : randomBetween(Math.min(w - 24, w * 0.955), w - 8);
    const originY = randomBetween(h * 0.22, h * 0.82);

    // Subtle spark cluster + occasional tiny glowing burst
    const burstCount = Math.random() < 0.14 ? 5 : 2;
    for (let i = 0; i < burstCount; i++) {
      const angle = randomBetween(0, Math.PI * 2);
      const spd = randomBetween(0.35, 1.35);
      edgeSparks.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 0.25,
        size: randomBetween(1, 2.2),
        alpha: randomBetween(0.55, 0.9),
        decay: randomBetween(0.018, 0.032),
        color: i % 2 === 0 ? "#ffd97d" : "#f7e4bc"
      });
    }
  }

  function burstHeartsAndGold(x, y, count = 28) {
    if (REDUCED_MOTION) return;
    for (let i = 0; i < count; i++) {
      const angle = randomBetween(0, Math.PI * 2);
      const speed = randomBetween(1.8, 5.2);
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.2,
        gravity: 0.06,
        friction: 0.98,
        size: randomBetween(5, 10),
        alpha: 0.95,
        decay: randomBetween(0.012, 0.022),
        color: i % 3 === 0 ? "#f7e4bc" : i % 2 === 0 ? "#f2a8c8" : "#e5c176",
        isHeart: i % 2 === 0
      });
    }
  }

  function drawHeart(x, y, size, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.shadowBlur = 8;
    ctx.shadowColor = color;
    ctx.beginPath();
    const s = size * 0.55;
    ctx.moveTo(0, s * 0.4);
    ctx.bezierCurveTo(-s, -s * 0.5, -s * 1.4, s * 0.6, 0, s * 1.4);
    ctx.bezierCurveTo(s * 1.4, s * 0.6, s, -s * 0.5, 0, s * 0.4);
    ctx.fill();
    ctx.restore();
  }

  function render(now = 0) {
    if (REDUCED_MOTION) return;
    if (document.hidden) {
      requestAnimationFrame(render);
      return;
    }

    const w = window.innerWidth;
    const h = window.innerHeight;
    fwCtx.clearRect(0, 0, w, h);
    ctx.clearRect(0, 0, w, h);

    if (confettiContinuous && confetti.length < 40) {
      spawnConfettiBatch(12);
    }

    // Subtle Fireworks Layer (behind all content)
    for (let i = fireworks.length - 1; i >= 0; i--) {
      const f = fireworks[i];
      const dx = f.tx - f.x;
      const dy = f.ty - f.y;
      const dist = Math.hypot(dx, dy);

      if (dist < f.speed + 4) {
        explodeFirework(f.tx, f.ty, f.color);
        fireworks.splice(i, 1);
        continue;
      }

      f.prevX = f.x;
      f.prevY = f.y;
      f.x += (dx / dist) * f.speed;
      f.y += (dy / dist) * f.speed;

      fwCtx.save();
      fwCtx.strokeStyle = f.color;
      fwCtx.globalAlpha = 0.72;
      fwCtx.lineWidth = 1.6;
      fwCtx.shadowBlur = 10;
      fwCtx.shadowColor = f.color;
      fwCtx.beginPath();
      fwCtx.moveTo(f.prevX, f.prevY);
      fwCtx.lineTo(f.x, f.y);
      fwCtx.stroke();
      fwCtx.restore();
    }

    for (let i = fwParticles.length - 1; i >= 0; i--) {
      const p = fwParticles[i];
      p.prevX = p.x;
      p.prevY = p.y;
      p.vx *= p.friction;
      p.vy *= p.friction;
      p.vy += p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= p.decay;

      if (p.alpha <= 0) {
        fwParticles.splice(i, 1);
        continue;
      }

      fwCtx.save();
      fwCtx.globalAlpha = p.alpha;
      fwCtx.strokeStyle = p.color;
      fwCtx.lineWidth = p.size;
      fwCtx.shadowBlur = 9;
      fwCtx.shadowColor = p.color;
      fwCtx.beginPath();
      fwCtx.moveTo(p.prevX, p.prevY);
      fwCtx.lineTo(p.x, p.y);
      fwCtx.stroke();
      fwCtx.restore();
    }

    // Confetti & Heart Bursts Layer
    for (let i = confetti.length - 1; i >= 0; i--) {
      const c = confetti[i];
      c.tilt += c.tiltSpeed;
      c.x += c.vx + Math.sin(c.tilt) * 0.75;
      c.y += c.vy;

      if (c.y > h + 20) {
        confetti.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.tilt);
      ctx.scale(1, Math.cos(c.tilt));
      ctx.globalAlpha = c.alpha;
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      ctx.restore();
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.vx *= p.friction;
      p.vy *= p.friction;
      p.vy += p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= p.decay;

      if (p.alpha <= 0) {
        particles.splice(i, 1);
        continue;
      }

      if (p.isHeart) {
        drawHeart(p.x, p.y, p.size, p.color, p.alpha);
      } else {
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 8;
        ctx.shadowColor = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Golden Edge Sparklers
    spawnEdgeSparkler(now);
    for (let i = edgeSparks.length - 1; i >= 0; i--) {
      const sp = edgeSparks[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.alpha -= sp.decay;
      if (sp.alpha <= 0) {
        edgeSparks.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = sp.alpha;
      ctx.fillStyle = sp.color;
      ctx.shadowBlur = 8;
      ctx.shadowColor = sp.color;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    requestAnimationFrame(render);
  }

  requestAnimationFrame(render);

  return {
    startConfetti(continuous = false) {
      confettiContinuous = continuous;
      spawnConfettiBatch(55);
    },
    stopConfetti() {
      confettiContinuous = false;
    },
    launchShow(bursts = 3, intervalMs = 460, goldenOnly = false) {
      for (let i = 0; i < bursts; i++) {
        setTimeout(() => launchFirework(null, null, goldenOnly), i * intervalMs);
      }
    },
    burstHeartsAndGold
  };
})();

/* ==========================================================================
   AMBIENT HEARTS & PRISM BALLOONS
   ========================================================================== */

function initAmbientHearts() {
  if (REDUCED_MOTION) return;
  const layer = $("#ambientHeartsLayer");
  const glyphs = ["❤", "💗", "💖", "✦"];

  setInterval(() => {
    if (document.hidden || state.currentScene === "scene-5" || layer.childElementCount > 14) return;
    const el = document.createElement("span");
    el.className = "ambient-heart";
    el.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
    el.style.left = `${randomBetween(4, 96)}%`;
    el.style.fontSize = `${randomBetween(11, 20)}px`;
    el.style.setProperty("--drift", `${randomBetween(-45, 45)}px`);
    const duration = randomBetween(9, 15);
    el.style.animationDuration = `${duration}s`;
    layer.appendChild(el);
    setTimeout(() => el.remove(), duration * 1000);
  }, 1000);
}

function releaseBalloons(count = 6) {
  if (REDUCED_MOTION) return;
  const layer = $("#balloonsLayer");
  // Elegant golden, blush-pink, and champagne balloons strictly along outer edges
  const colors = [
    "radial-gradient(circle at 30% 30%, #fff0c2, #d49b35)",
    "radial-gradient(circle at 30% 30%, #ffd5e5, #d96b96)",
    "radial-gradient(circle at 30% 30%, #fff4dc, #dfc08c)"
  ];

  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      if (document.hidden) return;
      const b = document.createElement("div");
      b.className = "balloon";
      const leftEdge = i % 2 === 0 ? randomBetween(3, 12) : randomBetween(86, 94);
      b.style.left = `${leftEdge}%`;
      b.style.background = colors[i % colors.length];
      b.style.opacity = "0.86";
      b.style.setProperty("--sway", `${randomBetween(-22, 22)}px`);
      const duration = randomBetween(14, 19);
      b.style.animationDuration = `${duration}s`;
      layer.appendChild(b);
      setTimeout(() => b.remove(), duration * 1000);
    }, i * 480);
  }
}

/* ==========================================================================
   PERSISTENT AUDIO DECK (SCENE 6 + GRACEFUL WEB AUDIO FALLBACK)
   ========================================================================== */

const MusicController = (() => {
  const STORAGE_KEY = "meenu_bg_music_prefs";
  const DEFAULT_VOLUME = 0.3;
  const FADE_IN_MS = 650;
  const FADE_OUT_MS = 450;

  const audio = $("#bgMusic");
  const player = $("#musicPlayer");
  const statusText = $("#musicStatusText");
  const discBtn = $("#musicToggleBtn");
  const playSmallBtn = $("#playPauseSmallBtn");
  const volumeSlider = $("#volumeSlider");
  const muteBtn = $("#muteBtn");
  const collapseBtn = $("#collapsePlayerBtn");

  let audioCtx = null;
  let gainNode = null;
  let synthTimer = null;
  let noteStep = 0;
  let fadeRaf = null;
  let isStarting = false;
  let isFadingOut = false;
  let sessionPaused = false;
  let cleanupGestureListeners = null;

  const melody = [
    [392.0, 0.35], [392.0, 0.25], [440.0, 0.6], [392.0, 0.6], [523.25, 0.6], [493.88, 1.1],
    [392.0, 0.35], [392.0, 0.25], [440.0, 0.6], [392.0, 0.6], [587.33, 0.6], [523.25, 1.1],
    [392.0, 0.35], [392.0, 0.25], [783.99, 0.6], [659.25, 0.6], [523.25, 0.6], [493.88, 0.6], [440.0, 1.0],
    [698.46, 0.35], [698.46, 0.25], [659.25, 0.6], [523.25, 0.6], [587.33, 0.6], [523.25, 1.3]
  ];

  function loadPrefs() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const vol = typeof parsed.volume === "number" && !Number.isNaN(parsed.volume)
          ? Math.min(1, Math.max(0, parsed.volume))
          : DEFAULT_VOLUME;
        return {
          muted: Boolean(parsed.muted),
          volume: vol
        };
      }
    } catch {
      // Ignore storage access errors (e.g. private browsing)
    }
    return { muted: false, volume: DEFAULT_VOLUME };
  }

  function savePrefs() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        muted: prefs.muted,
        volume: prefs.volume
      }));
    } catch {
      // Ignore storage quota/access errors
    }
  }

  const prefs = loadPrefs();
  volumeSlider.value = String(prefs.volume);
  audio.muted = prefs.muted;
  setSafeVolume(prefs.muted ? 0 : prefs.volume);

  function setSafeVolume(val) {
    const clamped = Math.min(1, Math.max(0, val));
    try {
      audio.volume = clamped;
    } catch {
      // iOS Safari treats HTMLMediaElement.volume as read-only
    }
  }

  function getTargetVolume() {
    return prefs.muted ? 0 : prefs.volume;
  }

  function cancelFade() {
    if (fadeRaf !== null) {
      cancelAnimationFrame(fadeRaf);
      fadeRaf = null;
    }
    isFadingOut = false;
  }

  function fadeVolumeTo(target, durationMs, onComplete = null) {
    cancelFade();
    const clampedTarget = Math.min(1, Math.max(0, target));
    const startVol = typeof audio.volume === "number" ? audio.volume : clampedTarget;
    if (Math.abs(startVol - clampedTarget) < 0.005 || durationMs <= 0) {
      setSafeVolume(clampedTarget);
      if (onComplete) onComplete();
      return;
    }

    const startTime = performance.now();
    const step = (now) => {
      const progress = Math.min(1, (now - startTime) / durationMs);
      // Smooth ease-in-out curve
      const eased = progress < 0.5
        ? 2 * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 2) / 2;
      setSafeVolume(startVol + (clampedTarget - startVol) * eased);

      if (progress < 1) {
        fadeRaf = requestAnimationFrame(step);
      } else {
        fadeRaf = null;
        setSafeVolume(clampedTarget);
        if (onComplete) onComplete();
      }
    };
    fadeRaf = requestAnimationFrame(step);
  }

  function rampSynthGain(target, durationSec) {
    if (!audioCtx || !gainNode) return;
    const now = audioCtx.currentTime;
    try {
      gainNode.gain.cancelScheduledValues(now);
      gainNode.gain.setValueAtTime(gainNode.gain.value, now);
      gainNode.gain.linearRampToValueAtTime(Math.max(0, target), now + durationSec);
    } catch {
      gainNode.gain.value = Math.max(0, target);
    }
  }

  function syncMuteUI() {
    const isMuted = prefs.muted || prefs.volume === 0;
    muteBtn.textContent = isMuted ? "🔇" : "🔊";
    const label = isMuted ? "Unmute" : "Mute";
    muteBtn.title = label;
    muteBtn.setAttribute("aria-label", label);
  }

  function updateUI(playing) {
    state.musicPlaying = playing;
    player.classList.toggle("playing", playing);

    const actionLabel = playing ? "Pause Music" : "Play Music";
    playSmallBtn.textContent = playing ? "⏸" : "▶";
    playSmallBtn.title = actionLabel;
    playSmallBtn.setAttribute("aria-label", actionLabel);
    discBtn.title = actionLabel;
    discBtn.setAttribute("aria-label", actionLabel);

    syncMuteUI();

    if (sessionPaused && !playing) {
      statusText.textContent = "AUDIO // PAUSED";
    } else if (playing) {
      statusText.textContent = state.usingFallbackSynth ? "AUDIO // MUSIC BOX ✨" : "AUDIO // BIRTHDAY SONG ❤️";
    } else {
      statusText.textContent = "AUDIO // STANDBY";
    }
  }

  function removeGestureListeners() {
    if (cleanupGestureListeners) {
      cleanupGestureListeners();
      cleanupGestureListeners = null;
    }
  }

  function playSynthNote(freq, dur) {
    if (!audioCtx || !gainNode) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const harmonic = audioCtx.createOscillator();
    const noteGain = audioCtx.createGain();
    const harmGain = audioCtx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    harmonic.type = "triangle";
    harmonic.frequency.setValueAtTime(freq * 2, now);

    noteGain.gain.setValueAtTime(0.001, now);
    noteGain.gain.exponentialRampToValueAtTime(0.2, now + 0.015);
    noteGain.gain.exponentialRampToValueAtTime(0.0008, now + dur * 1.35);

    harmGain.gain.setValueAtTime(0.001, now);
    harmGain.gain.exponentialRampToValueAtTime(0.055, now + 0.01);
    harmGain.gain.exponentialRampToValueAtTime(0.0005, now + dur * 0.85);

    osc.connect(noteGain);
    harmonic.connect(harmGain);
    noteGain.connect(gainNode);
    harmGain.connect(gainNode);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + dur * 1.4);
    harmonic.stop(now + dur * 0.9);
  }

  function startSynthFallback() {
    // Ensure HTML5 audio is stopped so the two engines never overlap
    try {
      audio.pause();
    } catch {
      // Ignore
    }
    state.usingFallbackSynth = true;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    if (!audioCtx) {
      audioCtx = new AudioContextClass();
      gainNode = audioCtx.createGain();
      gainNode.gain.value = 0;
      gainNode.connect(audioCtx.destination);
    }
    if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});

    stopSynthLoop();
    state.musicStarted = true;
    updateUI(true);
    rampSynthGain(getTargetVolume() * 0.7, FADE_IN_MS / 1000);

    const scheduleNext = () => {
      if (!state.musicPlaying || !state.usingFallbackSynth) return;
      const [freq, dur] = melody[noteStep % melody.length];
      playSynthNote(freq, dur);
      noteStep++;
      synthTimer = setTimeout(scheduleNext, dur * 780);
    };
    scheduleNext();
    removeGestureListeners();
  }

  function stopSynthLoop() {
    if (synthTimer) {
      clearTimeout(synthTimer);
      synthTimer = null;
    }
  }

  async function start({ fromAutoplay = false, userInitiated = false } = {}) {
    if (userInitiated) {
      sessionPaused = false;
    } else if (sessionPaused) {
      updateUI(false);
      return;
    }

    if (isStarting) return;

    // If currently fading out, cancel the fade and smoothly fade back in
    if (isFadingOut) {
      cancelFade();
      if (state.usingFallbackSynth) {
        updateUI(true);
        rampSynthGain(getTargetVolume() * 0.7, FADE_IN_MS / 1000);
      } else {
        updateUI(true);
        fadeVolumeTo(getTargetVolume(), FADE_IN_MS);
      }
      return;
    }

    // Never start twice / overlap
    if (state.musicPlaying && (state.usingFallbackSynth || !audio.paused)) return;

    if (state.usingFallbackSynth) {
      startSynthFallback();
      return;
    }

    isStarting = true;
    state.musicStarted = true;

    try {
      audio.muted = prefs.muted;
      setSafeVolume(0);
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === "function") {
        await playPromise;
      }
      updateUI(true);
      fadeVolumeTo(getTargetVolume(), FADE_IN_MS);
      removeGestureListeners();
    } catch (err) {
      if (err && err.name === "NotAllowedError") {
        // Browser blocked unmuted autoplay; keep listeners active so it starts the instant browser permits
        state.musicStarted = false;
        setSafeVolume(getTargetVolume());
        updateUI(false);
        return;
      }
      if (fromAutoplay) {
        state.musicStarted = false;
        setSafeVolume(getTargetVolume());
        updateUI(false);
        return;
      }
      startSynthFallback();
    } finally {
      isStarting = false;
    }
  }

  function pause({ userInitiated = false } = {}) {
    if (userInitiated) {
      sessionPaused = true;
      removeGestureListeners();
    }

    if (!state.musicPlaying && audio.paused) {
      updateUI(false);
      return;
    }

    if (state.usingFallbackSynth) {
      cancelFade();
      isFadingOut = true;
      rampSynthGain(0, FADE_OUT_MS / 1000);
      setTimeout(() => {
        if (!isFadingOut) return;
        isFadingOut = false;
        stopSynthLoop();
        updateUI(false);
      }, FADE_OUT_MS);
      return;
    }

    isFadingOut = true;
    fadeVolumeTo(0, FADE_OUT_MS, () => {
      isFadingOut = false;
      audio.pause();
      setSafeVolume(getTargetVolume());
      updateUI(false);
    });
  }

  function toggle() {
    if (state.musicPlaying && !isFadingOut) {
      pause({ userInitiated: true });
    } else {
      start({ userInitiated: true });
    }
  }

  function autoPlayOnNavigate() {
    if (sessionPaused || state.musicPlaying || isStarting) return;
    start({ fromAutoplay: false, userInitiated: false });
  }

  function setVolume(val) {
    const clamped = Math.min(1, Math.max(0, Number(val)));
    if (Number.isNaN(clamped)) return;
    cancelFade();
    prefs.volume = clamped;
    prefs.muted = clamped === 0;
    volumeSlider.value = String(clamped);
    audio.muted = prefs.muted;
    setSafeVolume(getTargetVolume());
    if (gainNode) rampSynthGain(getTargetVolume() * 0.7, 0.08);
    savePrefs();
    syncMuteUI();
  }

  function toggleMute() {
    cancelFade();
    prefs.muted = !prefs.muted;
    audio.muted = prefs.muted;
    setSafeVolume(getTargetVolume());
    if (gainNode) rampSynthGain(getTargetVolume() * 0.7, 0.08);
    savePrefs();
    syncMuteUI();
  }

  // Keep UI synced with native media events (when not driven by a fade-out)
  audio.addEventListener("play", () => {
    if (!state.usingFallbackSynth) {
      state.musicStarted = true;
      updateUI(true);
    }
  });

  audio.addEventListener("pause", () => {
    if (!state.usingFallbackSynth && !isFadingOut) {
      updateUI(false);
    }
  });

  function initAutoStart() {
    // Ensure native <audio> loop and autoplay properties are set
    audio.autoplay = true;
    audio.loop = true;

    // Pick up playback immediately if native HTML autoplay already started
    if (!audio.paused) {
      state.musicStarted = true;
      updateUI(true);
      fadeVolumeTo(getTargetVolume(), FADE_IN_MS);
      return;
    }

    updateUI(false);

    const gestureEvents = ["pointerdown", "click", "touchstart", "touchend", "keydown", "scroll"];
    const startOnGesture = (e) => {
      if (e.target && e.target.closest && e.target.closest("#musicPlayer")) {
        return;
      }
      if (sessionPaused || state.musicPlaying || isStarting) {
        removeGestureListeners();
        return;
      }
      start({ fromAutoplay: false, userInitiated: false });
    };

    cleanupGestureListeners = () => {
      gestureEvents.forEach((evt) => document.removeEventListener(evt, startOnGesture));
    };

    gestureEvents.forEach((evt) => {
      const opts = (evt === "touchstart" || evt === "scroll") ? { passive: true } : undefined;
      document.addEventListener(evt, startOnGesture, opts);
    });

    // Retry playback whenever the browser becomes ready or restores/shows the page
    const retryIfAllowed = () => {
      if (!sessionPaused && !state.musicPlaying && !isStarting) {
        start({ fromAutoplay: true });
      }
    };

    audio.addEventListener("canplay", retryIfAllowed, { once: true });
    window.addEventListener("load", retryIfAllowed, { once: true });
    window.addEventListener("pageshow", retryIfAllowed);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) retryIfAllowed();
    });

    // Attempt autoplay immediately on load
    start({ fromAutoplay: true });
  }

  discBtn.addEventListener("click", toggle);
  playSmallBtn.addEventListener("click", toggle);

  volumeSlider.addEventListener("input", (e) => setVolume(parseFloat(e.target.value)));
  muteBtn.addEventListener("click", toggleMute);

  collapseBtn.addEventListener("click", () => {
    player.classList.toggle("minimized");
  });

  return { start, pause, toggle, autoPlayOnNavigate, setVolume, toggleMute, initAutoStart };
})();

// Expose globally for convenience across scripts or routes
window.MusicController = MusicController;

/* ==========================================================================
   CINEMATIC WARP SCENE ROUTER
   ========================================================================== */

let finaleFireworkInterval = null;

async function goToScene(sceneId) {
  if (sceneId === state.currentScene) return;

  const veil = $("#sceneVeil");
  const currentEl = $(`#${state.currentScene}`);
  const nextEl = $(`#${sceneId}`);
  if (!nextEl) return;

  // Brief star-warp burst during scene transition
  state.warpBoost = true;
  veil.classList.add("active");
  await wait(420);

  if (currentEl) currentEl.classList.remove("active");
  nextEl.classList.add("active");
  if (nextEl.classList.contains("scrollable-scene")) nextEl.scrollTop = 0;

  state.currentScene = sceneId;
  state.visitedScenes.add(sceneId);

  const meta = SCENE_META[sceneId] || {};
  state.skyMode = meta.skyMode || "calm";
  state.petalsActive = Boolean(meta.petals);
  $("#chapterPill").textContent = meta.label || "";

  $$(".chapter-dot").forEach((dot) => {
    const target = dot.dataset.scene;
    dot.classList.toggle("active", target === sceneId);
    dot.classList.toggle("visited", state.visitedScenes.has(target));
  });

  onEnterScene(sceneId);

  await wait(160);
  veil.classList.remove("active");
  setTimeout(() => {
    state.warpBoost = false;
  }, 350);
}

function onEnterScene(sceneId) {
  if (sceneId !== "scene-9" && finaleFireworkInterval) {
    clearInterval(finaleFireworkInterval);
    finaleFireworkInterval = null;
  }
  if (sceneId !== "scene-3" && sceneId !== "scene-8") {
    CelebrationFX.stopConfetti();
  }
  if (sceneId !== "scene-3") {
    const balloonsLayer = $("#balloonsLayer");
    if (balloonsLayer) balloonsLayer.innerHTML = "";
  }

  if (sceneId === "scene-3") {
    triggerBirthdayReveal();
  } else if (sceneId === "scene-4") {
    observeGalleryScrollReveals();
    startGalleryAutoSlide();
  } else if (sceneId === "scene-5") {
    startCinemaLoop();
  } else if (sceneId === "scene-7") {
    startWordsSequence();
  } else if (sceneId === "scene-9") {
    CelebrationFX.launchShow(3, 520);
    finaleFireworkInterval = setInterval(() => {
      if (state.currentScene === "scene-9" && !document.hidden) {
        CelebrationFX.launchShow(1, 500);
      }
    }, 4800);
  }
}

/* ==========================================================================
   SCENE 1: THE MYSTERIOUS BEGINNING
   ========================================================================== */

async function startScene1Sequence() {
  const greetingEl = $("#scene1Greeting");
  const subEl = $("#scene1Sub");
  const envelopeWrap = $("#envelopeWrapper");
  const unlockBtn = $("#unlockBtn");
  const envelope = $("#magicEnvelope");

  envelope.classList.remove("opening");
  envelopeWrap.classList.remove("appeared");
  unlockBtn.classList.remove("revealed");

  await wait(240);
  await typeText(greetingEl, "Hey Meenu! ❤️", 62);
  await wait(260);
  await typeText(subEl, "Your brother put a little piece of his heart inside this for you...", 36);

  envelopeWrap.classList.add("appeared");
  await wait(620);
  unlockBtn.classList.add("revealed");
}

function initScene1Events() {
  const unlockBtn = $("#unlockBtn");
  const envelope = $("#magicEnvelope");

  unlockBtn.addEventListener("click", async () => {
    MusicController.autoPlayOnNavigate();
    envelope.classList.add("opening");
    const rect = envelope.getBoundingClientRect();
    CelebrationFX.burstHeartsAndGold(rect.left + rect.width / 2, rect.top + rect.height / 2, 32);

    await wait(1250);
    goToScene("scene-2");
  });
}

/* ==========================================================================
   SCENE 2: A LETTER FROM THE HEART
   ========================================================================== */

function initScene2Events() {
  $("#letterContinueBtn").addEventListener("click", () => {
    MusicController.autoPlayOnNavigate();
    goToScene("scene-3");
  });
}

/* ==========================================================================
   SCENE 3: THE BIG BIRTHDAY REVEAL
   ========================================================================== */

async function triggerBirthdayReveal() {
  const blackout = $("#revealBlackout");
  const cake = $("#birthdayCake");
  const outcome = $("#wishOutcome");
  const wishBtn = $("#makeWishBtn");
  const toGalleryBtn = $("#toGalleryBtn");

  if (!state.wishMade) {
    cake.classList.remove("blown-out");
    outcome.classList.remove("visible");
    wishBtn.style.display = "inline-flex";
    toGalleryBtn.classList.remove("revealed");
  }

  blackout.classList.add("dark");
  await wait(950);
  blackout.classList.remove("dark");

  CelebrationFX.startConfetti(false);
  CelebrationFX.launchShow(4, 480);
  releaseBalloons(6);
}

function initScene3Events() {
  const makeWishBtn = $("#makeWishBtn");
  const toGalleryBtn = $("#toGalleryBtn");
  const cake = $("#birthdayCake");
  const outcome = $("#wishOutcome");

  makeWishBtn.addEventListener("click", async () => {
    if (state.wishMade) return;
    state.wishMade = true;

    cake.classList.add("blown-out");
    const rect = cake.getBoundingClientRect();
    CelebrationFX.burstHeartsAndGold(rect.left + rect.width / 2, rect.top + 35, 28);
    CelebrationFX.launchShow(3, 380, true);

    await wait(550);
    outcome.classList.add("visible");
    makeWishBtn.style.display = "none";

    await wait(680);
    toGalleryBtn.classList.add("revealed");
  });

  toGalleryBtn.addEventListener("click", () => goToScene("scene-4"));
}

/* ==========================================================================
   SCENE 4: HOLOGRAPHIC MEMORY VAULT + LIGHTBOX
   ========================================================================== */

function createPolaroidElement(photo, index, isFeatured = false) {
  const card = document.createElement("article");
  card.className = `polaroid-card ${isFeatured ? "featured-enter" : "collage-item"}`;
  if (!isFeatured) {
    const tilts = [-3, 2.5, -1.8, 3.2, -2.4, 2];
    card.style.setProperty("--tilt", `${tilts[index % tilts.length]}deg`);
  }

  const glare = document.createElement("div");
  glare.className = "polaroid-glare";

  const photoWrap = document.createElement("div");
  photoWrap.className = "polaroid-photo-wrap";

  const img = document.createElement("img");
  attachSafeImage(img, photo, index);
  photoWrap.appendChild(img);

  const heartsBurst = document.createElement("div");
  heartsBurst.className = "polaroid-hearts-burst";
  const heartPositions = [
    { top: "-8px", left: "10%", delay: "0s", glyph: "💗" },
    { top: "14%", right: "-10px", delay: "1.1s", glyph: "✦" },
    { bottom: "18%", left: "-10px", delay: "2.1s", glyph: "❤️" }
  ];
  heartPositions.forEach((pos) => {
    const h = document.createElement("span");
    h.className = "mini-float-heart";
    h.textContent = pos.glyph;
    if (pos.top) h.style.top = pos.top;
    if (pos.bottom) h.style.bottom = pos.bottom;
    if (pos.left) h.style.left = pos.left;
    if (pos.right) h.style.right = pos.right;
    h.style.animationDelay = pos.delay;
    heartsBurst.appendChild(h);
  });

  const capBox = document.createElement("div");
  capBox.className = "polaroid-caption-box";

  const cap = document.createElement("p");
  cap.className = "polaroid-caption";
  cap.textContent = photo.caption;

  const date = document.createElement("span");
  date.className = "polaroid-date";
  date.textContent = photo.date || "Forever Memory";

  capBox.append(cap, date);
  card.append(glare, photoWrap, heartsBurst, capBox);

  // 3D tilt + holographic specular glare tracking
  card.addEventListener("mousemove", (e) => {
    const r = card.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * 100;
    const py = ((e.clientY - r.top) / r.height) * 100;
    const rx = ((e.clientY - r.top) / r.height - 0.5) * -15;
    const ry = ((e.clientX - r.left) / r.width - 0.5) * 15;
    card.style.setProperty("--mx", `${px}%`);
    card.style.setProperty("--my", `${py}%`);
    card.style.transform = `perspective(950px) rotateX(${rx}deg) rotateY(${ry}deg) scale(1.035)`;
  });

  card.addEventListener("mouseleave", () => {
    card.style.transform = isFeatured ? "" : `rotate(var(--tilt, 0deg))`;
  });

  card.addEventListener("click", () => openLightbox(index));
  return card;
}

function renderFeaturedPolaroid() {
  if (!birthdayPhotos.length) return;
  const slot = $("#featuredCardSlot");
  slot.innerHTML = "";
  const photo = birthdayPhotos[state.galleryIndex];
  slot.appendChild(createPolaroidElement(photo, state.galleryIndex, true));

  $$(".polaroid-dot").forEach((dot, idx) => {
    dot.classList.toggle("active", idx === state.galleryIndex);
  });
}

function buildGallery() {
  const dotsWrap = $("#polaroidDots");
  const collage = $("#polaroidCollage");
  dotsWrap.innerHTML = "";
  collage.innerHTML = "";

  birthdayPhotos.forEach((photo, idx) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "polaroid-dot";
    dot.setAttribute("aria-label", `Show photo ${idx + 1}`);
    dot.addEventListener("click", () => {
      state.galleryIndex = idx;
      renderFeaturedPolaroid();
      restartGalleryAutoSlideIfNeeded();
    });
    dotsWrap.appendChild(dot);

    collage.appendChild(createPolaroidElement(photo, idx, false));
  });

  renderFeaturedPolaroid();
}

function startGalleryAutoSlide() {
  clearInterval(state.galleryTimer);
  if (!state.galleryAutoSlide || birthdayPhotos.length <= 1) return;
  state.galleryTimer = setInterval(() => {
    if (state.currentScene === "scene-4") {
      state.galleryIndex = (state.galleryIndex + 1) % birthdayPhotos.length;
      renderFeaturedPolaroid();
    }
  }, 4200);
}

function restartGalleryAutoSlideIfNeeded() {
  if (state.galleryAutoSlide) startGalleryAutoSlide();
}

function observeGalleryScrollReveals() {
  const targets = $$("#scene-4 .reveal-on-scroll");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add("in-view");
      });
    },
    { root: $("#scene-4"), threshold: 0.12 }
  );
  targets.forEach((el) => observer.observe(el));
}

function openLightbox(index) {
  state.lightboxIndex = index;
  updateLightboxContent();
  $("#lightboxModal").classList.add("open");
}

function closeLightbox() {
  $("#lightboxModal").classList.remove("open");
}

function updateLightboxContent() {
  if (!birthdayPhotos.length) return;
  const photo = birthdayPhotos[state.lightboxIndex];
  const img = $("#lightboxImg");
  attachSafeImage(img, photo, state.lightboxIndex);
  $("#lightboxCaption").textContent = photo.caption;
  $("#lightboxDate").textContent = photo.date || "";
}

function initScene4AndLightboxEvents() {
  buildGallery();

  $("#prevPolaroidBtn").addEventListener("click", () => {
    state.galleryIndex = (state.galleryIndex - 1 + birthdayPhotos.length) % birthdayPhotos.length;
    renderFeaturedPolaroid();
    restartGalleryAutoSlideIfNeeded();
  });

  $("#nextPolaroidBtn").addEventListener("click", () => {
    state.galleryIndex = (state.galleryIndex + 1) % birthdayPhotos.length;
    renderFeaturedPolaroid();
    restartGalleryAutoSlideIfNeeded();
  });

  $("#toggleAutoSlideBtn").addEventListener("click", () => {
    state.galleryAutoSlide = !state.galleryAutoSlide;
    $("#autoSlideIcon").textContent = state.galleryAutoSlide ? "⏸" : "▶";
    $("#autoSlideState").textContent = state.galleryAutoSlide ? "ON" : "OFF";
    if (state.galleryAutoSlide) startGalleryAutoSlide();
    else clearInterval(state.galleryTimer);
  });

  $("#toCinemaBtn").addEventListener("click", () => goToScene("scene-5"));

  $("#lightboxClose").addEventListener("click", closeLightbox);
  $("#lightboxModal").addEventListener("click", (e) => {
    if (e.target.id === "lightboxModal") closeLightbox();
  });

  $("#lightboxPrev").addEventListener("click", () => {
    state.lightboxIndex = (state.lightboxIndex - 1 + birthdayPhotos.length) % birthdayPhotos.length;
    updateLightboxContent();
  });

  $("#lightboxNext").addEventListener("click", () => {
    state.lightboxIndex = (state.lightboxIndex + 1) % birthdayPhotos.length;
    updateLightboxContent();
  });
}

/* ==========================================================================
   SCENE 5: THE MEMORY CINEMA
   ========================================================================== */

function buildCinemaSlides() {
  const container = $("#cinemaSlides");
  container.innerHTML = "";

  birthdayPhotos.forEach((photo, idx) => {
    const slide = document.createElement("div");
    slide.className = `cinema-slide ${idx % 2 === 0 ? "zoom-in" : "zoom-out"}`;
    const img = document.createElement("img");
    attachSafeImage(img, photo, idx);
    slide.appendChild(img);
    container.appendChild(slide);
  });
}

function showCinemaSlide(index) {
  if (!birthdayPhotos.length) return;
  const slides = $$("#cinemaSlides .cinema-slide");
  state.cinemaIndex = (index + birthdayPhotos.length) % birthdayPhotos.length;

  slides.forEach((sl, idx) => sl.classList.toggle("active", idx === state.cinemaIndex));

  const activeImg = slides[state.cinemaIndex]?.querySelector("img");
  const photo = birthdayPhotos[state.cinemaIndex];
  const bgUrl = activeImg?.src || photo.src;
  $("#cinemaBackdrop").style.backgroundImage = `url("${bgUrl}")`;

  const frameCode = $("#cinemaFrameCode");
  if (frameCode) {
    const num = String(state.cinemaIndex + 1).padStart(2, "0");
    const total = String(birthdayPhotos.length).padStart(2, "0");
    frameCode.textContent = `FRAME ${num} / ${total}`;
  }

  const quoteEl = $("#cinemaQuote");
  quoteEl.classList.add("switching");
  setTimeout(() => {
    quoteEl.textContent = CINEMA_QUOTES[state.cinemaIndex % CINEMA_QUOTES.length];
    $("#cinemaPhotoMeta").textContent = `${photo.caption} · ${photo.date || ""}`;
    quoteEl.classList.remove("switching");
  }, 260);

  state.cinemaProgress = 0;
  $("#cinemaProgressFill").style.width = "0%";
}

function startCinemaLoop() {
  clearInterval(state.cinemaTimer);
  showCinemaSlide(state.cinemaIndex);

  const slideDurationMs = 5600;
  const stepMs = 80;

  state.cinemaTimer = setInterval(() => {
    if (state.currentScene !== "scene-5" || !state.cinemaPlaying) return;
    state.cinemaProgress += (stepMs / slideDurationMs) * 100;
    $("#cinemaProgressFill").style.width = `${Math.min(100, state.cinemaProgress)}%`;

    if (state.cinemaProgress >= 100) showCinemaSlide(state.cinemaIndex + 1);
  }, stepMs);
}

function initScene5Events() {
  buildCinemaSlides();

  $("#cinemaPrevBtn").addEventListener("click", () => showCinemaSlide(state.cinemaIndex - 1));
  $("#cinemaNextBtn").addEventListener("click", () => showCinemaSlide(state.cinemaIndex + 1));

  $("#cinemaPlayPauseBtn").addEventListener("click", () => {
    state.cinemaPlaying = !state.cinemaPlaying;
    $("#cinemaPlayPauseBtn").textContent = state.cinemaPlaying ? "⏸ Pause" : "▶ Play";
  });

  $("#toWordsBtn").addEventListener("click", () => goToScene("scene-7"));
}

/* ==========================================================================
   SCENE 7: WORDS THAT MATTER
   ========================================================================== */

function renderWordsDots() {
  const dots = $("#wordsStepDots");
  dots.innerHTML = "";
  WORDS_MESSAGES.forEach((_, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `words-dot ${idx === state.wordsIndex ? "active" : ""}`;
    btn.setAttribute("aria-label", `Thought ${idx + 1}`);
    btn.addEventListener("click", () => showWordMessage(idx));
    dots.appendChild(btn);
  });
}

async function showWordMessage(index) {
  state.wordsIndex = index;
  state.wordsTypingToken++;
  const myToken = state.wordsTypingToken;

  renderWordsDots();
  const msgEl = $("#wordsMessage");
  const nextBtn = $("#nextWordBtn");
  const toGiftBtn = $("#toGiftBtn");

  nextBtn.disabled = true;
  await typeText(msgEl, WORDS_MESSAGES[index], 30, () => myToken === state.wordsTypingToken);
  if (myToken !== state.wordsTypingToken) return;

  nextBtn.disabled = false;
  if (index === WORDS_MESSAGES.length - 1) {
    nextBtn.textContent = "Read Again ↺";
    toGiftBtn.classList.add("revealed");
  } else {
    nextBtn.textContent = "Read Next Promise ✨";
  }
}

function startWordsSequence() {
  $("#toGiftBtn").classList.remove("revealed");
  showWordMessage(0);
}

function initScene7Events() {
  $("#nextWordBtn").addEventListener("click", () => {
    const nextIdx = (state.wordsIndex + 1) % WORDS_MESSAGES.length;
    showWordMessage(nextIdx);
  });

  $("#toGiftBtn").addEventListener("click", () => goToScene("scene-8"));
}

/* ==========================================================================
   SCENE 8: THE SECRET GIFT
   ========================================================================== */

function initScene8Events() {
  const box = $("#giftBoxBtn");
  const burst = $("#giftLightBurst");
  const card = $("#secretGiftMessage");
  const hint = $("#giftHint");

  box.addEventListener("click", async () => {
    if (state.giftOpened) return;
    state.giftOpened = true;
    hint.textContent = "Opening your brother's promise...";

    box.classList.add("shaking");
    await wait(650);
    box.classList.remove("shaking");

    box.classList.add("untied");
    await wait(380);

    box.classList.add("opened");
    burst.classList.add("active");

    const rect = box.getBoundingClientRect();
    CelebrationFX.burstHeartsAndGold(rect.left + rect.width / 2, rect.top + 35, 56);
    CelebrationFX.startConfetti(false);

    await wait(600);
    hint.textContent = "Unlocked with all my love ❤️";
    card.classList.add("revealed");
  });

  $("#toFinaleBtn").addEventListener("click", () => goToScene("scene-9"));
}

/* ==========================================================================
   SCENE 9: MAGICAL ENDING & RESTART
   ========================================================================== */

function resetExperience() {
  state.wishMade = false;
  state.giftOpened = false;
  state.galleryIndex = 0;
  state.cinemaIndex = 0;
  state.wordsIndex = 0;
  state.visitedScenes = new Set(["scene-1"]);

  $("#birthdayCake").classList.remove("blown-out");
  $("#wishOutcome").classList.remove("visible");
  $("#makeWishBtn").style.display = "inline-flex";
  $("#toGalleryBtn").classList.remove("revealed");

  const box = $("#giftBoxBtn");
  box.classList.remove("shaking", "untied", "opened");
  $("#giftLightBurst").classList.remove("active");
  $("#secretGiftMessage").classList.remove("revealed");
  $("#giftHint").textContent = "Tap the glowing gift box to read what's locked inside";

  goToScene("scene-1").then(() => startScene1Sequence());
}

function initScene9AndGlobalControls() {
  $("#restartBtn").addEventListener("click", resetExperience);

  $$(".chapter-dot").forEach((dot) => {
    dot.addEventListener("click", () => {
      const target = dot.dataset.scene;
      if (target !== "scene-1") MusicController.autoPlayOnNavigate();
      goToScene(target);
    });
  });

  $("#fullscreenBtn").addEventListener("click", () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  });

  window.addEventListener("keydown", (e) => {
    const lightboxOpen = $("#lightboxModal").classList.contains("open");
    if (e.key === "Escape" && lightboxOpen) {
      closeLightbox();
    } else if (e.key === "ArrowLeft") {
      if (lightboxOpen) $("#lightboxPrev").click();
      else if (state.currentScene === "scene-4") $("#prevPolaroidBtn").click();
      else if (state.currentScene === "scene-5") $("#cinemaPrevBtn").click();
    } else if (e.key === "ArrowRight") {
      if (lightboxOpen) $("#lightboxNext").click();
      else if (state.currentScene === "scene-4") $("#nextPolaroidBtn").click();
      else if (state.currentScene === "scene-5") $("#cinemaNextBtn").click();
    }
  });
}

/* ==========================================================================
   BOOTSTRAPPING
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initCursorAndSparkles();
  initSkyCanvas();
  initPetalsCanvas();
  initAmbientHearts();

  initScene1Events();
  initScene2Events();
  initScene3Events();
  initScene4AndLightboxEvents();
  initScene5Events();
  initScene7Events();
  initScene8Events();
  initScene9AndGlobalControls();
  MusicController.initAutoStart();

  runPreloader();
});
