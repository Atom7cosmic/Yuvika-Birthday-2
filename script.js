/* ═══════════════════════════════════════════════════════════════════
   script.js — Romantic Birthday Website for Yuvika 💕
   Sections:
     1. Utility helpers
     2. Heart particles (both screens)
     3. Sparkle particles (Screen 2)
     4. Screen transition + audio trigger
     5. Typewriter effect (Screen 2)
     6. DVD bounce + corner detection + photo cycling (Screen 2)
     7. Audio toggle control
     8. Init
   ═══════════════════════════════════════════════════════════════════ */

'use strict';

/* ──────────────────────────────────────────────
   1. UTILITY HELPERS
   ────────────────────────────────────────────── */
const rand = (min, max) => Math.random() * (max - min) + min;
const randInt = (min, max) => Math.floor(rand(min, max + 1));

/* ──────────────────────────────────────────────
   2. FLOATING HEART PARTICLES
   ────────────────────────────────────────────── */
const HEART_EMOJIS = ['❤️', '🩷', '💕', '💗', '💓', '🌸', '💖'];

function createHeartParticle(container, forScreen2 = false) {
  const el = document.createElement('span');
  el.className = 'heart-particle';
  el.setAttribute('aria-hidden', 'true');
  el.textContent = HEART_EMOJIS[randInt(0, HEART_EMOJIS.length - 1)];

  const size  = rand(0.9, 2.2);          // rem
  const left  = rand(2, 98);             // %
  const dur   = rand(8, 20);             // seconds
  const delay = rand(0, dur);            // stagger

  el.style.cssText = `
    left: ${left}%;
    font-size: ${size}rem;
    animation-duration: ${dur}s;
    animation-delay: -${delay}s;
    opacity: 0;
  `;

  // Screen 2 hearts are slightly more opaque / faster
  if (forScreen2) {
    el.style.fontSize = `${rand(1.0, 2.6)}rem`;
    el.style.animationDuration = `${rand(6, 16)}s`;
  }

  container.appendChild(el);
  return el;
}

function initHearts(containerId, count, forScreen2 = false) {
  const container = document.getElementById(containerId);
  if (!container) return;
  for (let i = 0; i < count; i++) {
    createHeartParticle(container, forScreen2);
  }
}

/* ──────────────────────────────────────────────
   3. SPARKLE PARTICLES (Screen 2)
   ────────────────────────────────────────────── */
function initSparkles(containerId, count) {
  const container = document.getElementById(containerId);
  if (!container) return;

  for (let i = 0; i < count; i++) {
    const el = document.createElement('span');
    el.className = 'sparkle';
    el.setAttribute('aria-hidden', 'true');

    const top   = rand(5, 95);
    const left  = rand(5, 95);
    const dur   = rand(2, 5);
    const delay = rand(0, dur);
    const size  = rand(3, 9);

    // Mix gold and pink sparkles
    const colors = ['#ffd700', '#ffb347', '#ff6b8a', '#ff1a6b', '#ffffff'];
    const color  = colors[randInt(0, colors.length - 1)];

    el.style.cssText = `
      top: ${top}%;
      left: ${left}%;
      width: ${size}px;
      height: ${size}px;
      background: ${color};
      animation-duration: ${dur}s;
      animation-delay: -${delay}s;
    `;

    container.appendChild(el);
  }
}

/* ──────────────────────────────────────────────
   4. SCREEN TRANSITION + AUDIO TRIGGER
   ────────────────────────────────────────────── */
const audio       = document.getElementById('bgAudio');
const screen1     = document.getElementById('screen1');
const screen2     = document.getElementById('screen2');
const enterBtn    = document.getElementById('enterBtn');
const audioToggle = document.getElementById('audioToggle');

let screen2Initialized = false;

enterBtn.addEventListener('click', () => {
  // ➀ Start audio (satisfies browser autoplay policy — user gesture)
  audio.play().catch(() => {
    // Autoplay blocked in some edge cases; user can tap again
    console.warn('Audio autoplay blocked. User needs another interaction.');
  });

  // ➁ Fade Screen 1 out
  screen1.classList.add('exit');
  screen1.classList.remove('active');
  screen1.setAttribute('aria-hidden', 'true');

  // ➂ After transition, show Screen 2
  setTimeout(() => {
    screen1.style.display = 'none';

    screen2.classList.add('active');
    screen2.removeAttribute('aria-hidden');

    // Show the audio toggle button
    audioToggle.classList.add('visible');

    // ➃ Initialize Screen 2 content once
    if (!screen2Initialized) {
      screen2Initialized = true;
      initScreen2();
    }
  }, 800); // Matches CSS transition duration
});

/* ──────────────────────────────────────────────
   5. TYPEWRITER EFFECT
   ────────────────────────────────────────────── */
const BIRTHDAY_MESSAGE = `Happy birthday Yuvika ❤️ my love❤️✨
may your this day be blessed and you prosper and be successful in life🫂🥰

Every year I get to celebrate you feels like a gift to me too.❤️🥂
Thank you for filling my life with so much warmth and laughter.
I promise to keep making you smile, today and always.
Here's to more birthdays, more memories, and forever with you. 💕
I'm sorry for the deeds I've done ,please excuse that mess and let's forget these things and move on with a good and better future in life☺️❤️❤️.`;

function startTypewriter(elementId) {
  const el = document.getElementById(elementId);
  if (!el) return;

  const chars   = [...BIRTHDAY_MESSAGE]; // spread for proper emoji handling
  let index     = 0;
  let direction = 'typing';              // 'typing' | 'pausing' | 'erasing'
  let pauseTimer;
  let charTimer;

  const TYPE_SPEED_MS  = 38;   // ms per character while typing
  const ERASE_SPEED_MS = 14;   // ms per character while erasing
  const PAUSE_AFTER_MS = 4500; // pause after full message displayed
  const PAUSE_CLEAR_MS = 1200; // pause before retyping

  function tick() {
    if (direction === 'typing') {
      if (index < chars.length) {
        el.textContent += chars[index++];
        charTimer = setTimeout(tick, TYPE_SPEED_MS);
      } else {
        // Fully typed — pause before erasing
        direction = 'pausing';
        pauseTimer = setTimeout(() => {
          direction = 'erasing';
          tick();
        }, PAUSE_AFTER_MS);
      }
    } else if (direction === 'erasing') {
      if (el.textContent.length > 0) {
        // Erase by codepoint to handle multi-byte emoji correctly
        const codePoints = [...el.textContent];
        codePoints.pop();
        el.textContent = codePoints.join('');
        charTimer = setTimeout(tick, ERASE_SPEED_MS);
      } else {
        index     = 0;
        direction = 'typing';
        pauseTimer = setTimeout(tick, PAUSE_CLEAR_MS);
      }
    }
  }

  // Small delay before starting so screen transition feels settled
  setTimeout(tick, 600);
}

/* ──────────────────────────────────────────────
   6. DVD BOUNCE + CORNER DETECTION + PHOTO CYCLING
   ────────────────────────────────────────────── */
const PHOTOS = [
  'assets/photos/photo1.jpg',
  'assets/photos/photo2.jpg',
  'assets/photos/photo3.jpg',
  'assets/photos/photo4.jpg',
  'assets/photos/photo5.jpg',
  'assets/photos/photo6.jpg',
];

// Subtle border-color palette for each photo swap
const BORDER_COLORS = [
  'rgba(255,255,255,0.9)',
  'rgba(255,215,0,0.85)',
  'rgba(255,107,138,0.9)',
  'rgba(255,179,71,0.85)',
  'rgba(200,255,220,0.8)',
  'rgba(255,200,220,0.9)',
];

function startDVDBounce() {
  const arena = document.getElementById('dvdArena');
  const img   = document.getElementById('dvdPhoto');
  if (!arena || !img) return;

  let photoIndex = 0;

  // Compute photo size from its CSS (it is set via CSS clamp)
  // We read after layout for accuracy
  function getPhotoSize() {
    const w = img.offsetWidth;
    const h = img.offsetHeight;
    return { w, h };
  }

  // Arena bounds
  function getArenaBounds() {
    return {
      W: arena.offsetWidth,
      H: arena.offsetHeight,
    };
  }

  // Initial position: roughly centred
  const { W, H } = getArenaBounds();
  const { w, h } = getPhotoSize();

  let x = W / 2 - w / 2;
  let y = H / 3 - h / 2;

  // Velocity in px/frame (at 60fps ~= 1.4px per frame = ~84px/s)
  const SPEED = 1.6;
  const angle = rand(25, 65) * (Math.PI / 180); // degrees → radians
  let vx = SPEED * Math.cos(angle) * (Math.random() < 0.5 ? 1 : -1);
  let vy = SPEED * Math.sin(angle) * (Math.random() < 0.5 ? 1 : -1);

  // Cooldown so rapid multi-frame edge contact only counts once
  let swapCooldown = 0;
  const SWAP_COOLDOWN_FRAMES = 8;

  function swapPhoto() {
    photoIndex = (photoIndex + 1) % PHOTOS.length;
    img.src = PHOTOS[photoIndex];

    // Tint border color
    const color = BORDER_COLORS[photoIndex];
    img.style.borderColor = color;
    img.style.boxShadow   = `0 8px 32px rgba(0,0,0,0.35), 0 0 0 2px ${color}`;
  }

  let rafId;

  function frame() {
    const bounds = getArenaBounds();
    const size   = getPhotoSize();
    const maxX   = bounds.W - size.w;
    const maxY   = bounds.H - size.h;

    let wallHit = false;

    // Move
    x += vx;
    y += vy;

    // Clamp & bounce horizontal
    if (x <= 0) {
      x = 0;
      vx = Math.abs(vx);
      wallHit = true;
    } else if (x >= maxX) {
      x = maxX;
      vx = -Math.abs(vx);
      wallHit = true;
    }

    // Clamp & bounce vertical
    if (y <= 0) {
      y = 0;
      vy = Math.abs(vy);
      wallHit = true;
    } else if (y >= maxY) {
      y = maxY;
      vy = -Math.abs(vy);
      wallHit = true;
    }

    // Swap photo on every wall hit (with cooldown to avoid double-swap on corners)
    if (wallHit && swapCooldown <= 0) {
      swapPhoto();
      swapCooldown = SWAP_COOLDOWN_FRAMES;
    }
    if (swapCooldown > 0) swapCooldown--;

    // Apply position via CSS transform for GPU compositing
    img.style.left = `${x}px`;
    img.style.top  = `${y}px`;

    rafId = requestAnimationFrame(frame);
  }

  // Wait for img to be painted so offsetWidth is correct
  img.addEventListener('load', () => {
    // Re-snap position if needed after first real image loads
  }, { once: true });

  rafId = requestAnimationFrame(frame);

  // Recompute on resize (velocity stays the same, position clamped next frame)
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      // Next frame will naturally clamp to new bounds
    }, 100);
  });
}

/* ──────────────────────────────────────────────
   7. AUDIO TOGGLE CONTROL
   ────────────────────────────────────────────── */
let audioMuted = false;

audioToggle.addEventListener('click', () => {
  if (audio.paused) {
    audio.play();
    audioToggle.textContent  = '🎵';
    audioToggle.setAttribute('aria-label', 'Pause music');
    audioMuted = false;
  } else {
    audio.pause();
    audioToggle.textContent  = '🔇';
    audioToggle.setAttribute('aria-label', 'Play music');
    audioMuted = true;
  }
});

/* ──────────────────────────────────────────────
   8. INIT
   ────────────────────────────────────────────── */

// Init Screen 1 hearts immediately
initHearts('heartsLayer1', 20, false);

// Screen 2 content initialised lazily (on first transition)
function initScreen2() {
  initHearts('heartsLayer2', 28, true);
  initSparkles('sparkleLayer', 40);
  startTypewriter('typewriterText');
  // Small delay for DVD so the screen paint settles
  setTimeout(startDVDBounce, 300);
}

// ── Accessibility: allow keyboard activation of the enter button ──
enterBtn.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    enterBtn.click();
  }
});
