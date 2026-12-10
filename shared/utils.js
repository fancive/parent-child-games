// shared/utils.js — cross-game utilities for parent-child-games
/* exported isSoundEnabled, setSoundEnabled, toggleSound, vibrate, playSound, showConfetti, debounceClick, saveState, loadState */

// ===== AUDIO =====
const _PCG_SOUND_KEY = 'sound_enabled';
const _PCG_SCALE = [
  261.6, 293.7, 329.6, 349.2, 392.0, 440.0, 493.9, 523.3, 587.3, 659.3, 698.5, 784.0,
];
let _pcgAudioCtx;

function _pcgGetAudio() {
  if (!_pcgAudioCtx) _pcgAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (_pcgAudioCtx.state === 'suspended' && typeof _pcgAudioCtx.resume === 'function') {
    _pcgAudioCtx.resume().catch(() => {});
  }
  return _pcgAudioCtx;
}

/**
 * Return whether global game sound is enabled (defaults to true).
 * @returns {boolean}
 */
function isSoundEnabled() {
  return loadState(_PCG_SOUND_KEY, true) !== false;
}

/**
 * Persist global sound preference and notify listeners.
 * @param {boolean} enabled
 * @returns {boolean} New sound state
 */
function setSoundEnabled(enabled) {
  const next = Boolean(enabled);
  saveState(_PCG_SOUND_KEY, next);
  try {
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
      const EventCtor = typeof CustomEvent === 'function' ? CustomEvent : null;
      if (EventCtor) {
        window.dispatchEvent(new EventCtor('pcg:soundchange', { detail: { enabled: next } }));
      }
    }
  } catch (e) {}
  return next;
}

/**
 * Toggle global sound preference.
 * @returns {boolean} New sound state
 */
function toggleSound() {
  return setSoundEnabled(!isSoundEnabled());
}

/**
 * Trigger device vibration if supported.
 * @param {number|number[]} pattern - Vibration duration (ms) or pattern array
 */
function vibrate(pattern) {
  try {
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
    navigator.vibrate && navigator.vibrate(pattern);
  } catch (e) {}
}

/**
 * Play a synthesized sound effect via Web Audio API.
 * Respects global mute setting via isSoundEnabled().
 * @param {'buy'|'return'|'error'|'splash'|'chop'|'plop'|'sizzle'|'fanfare'|'bell'|'ding'|'note'|'pop'|'sparkle'|'gentleNo'|'victory'} type
 * @param {number} [step=0] - Optional scale index for melodic sounds ('note', 'pop')
 */
function playSound(type, step = 0) {
  if (!isSoundEnabled()) return;
  try {
    const ctx = _pcgGetAudio();
    const t = ctx.currentTime;

    const makeOsc = (freq, dur, vol = 0.2, wave = 'sine') => {
      const o = ctx.createOscillator(),
        g = ctx.createGain();
      o.connect(g);
      g.connect(ctx.destination);
      o.type = wave;
      o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.01, t + dur);
      o.start(t);
      o.stop(t + dur);
      return o;
    };

    const makeNoise = (dur, vol = 0.15) => {
      const bs = ctx.sampleRate * dur;
      const buf = ctx.createBuffer(1, bs, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < bs; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / bs);
      const s = ctx.createBufferSource();
      s.buffer = buf;
      const g = ctx.createGain();
      s.connect(g);
      g.connect(ctx.destination);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.01, t + dur);
      s.start(t);
    };

    switch (type) {
      case 'buy': {
        const o = makeOsc(800, 0.12);
        o.frequency.exponentialRampToValueAtTime(1200, t + 0.08);
        vibrate(30);
        break;
      }
      case 'return': {
        const o = makeOsc(600, 0.12);
        o.frequency.exponentialRampToValueAtTime(300, t + 0.12);
        vibrate(20);
        break;
      }
      case 'error': {
        makeOsc(200, 0.2, 0.15, 'square');
        vibrate([40, 20, 40]);
        break;
      }
      case 'splash': {
        const o = makeOsc(1000, 0.2);
        o.frequency.exponentialRampToValueAtTime(400, t + 0.15);
        vibrate(25);
        break;
      }
      case 'chop': {
        makeNoise(0.08, 0.25);
        vibrate(20);
        break;
      }
      case 'plop': {
        const o = makeOsc(500, 0.15, 0.25);
        o.frequency.exponentialRampToValueAtTime(250, t + 0.1);
        vibrate(20);
        break;
      }
      case 'sizzle': {
        makeNoise(0.3, 0.1);
        break;
      }
      case 'fanfare': {
        [0, 0.12, 0.24, 0.4].forEach((dt, i) => {
          const o = ctx.createOscillator(),
            g = ctx.createGain();
          o.connect(g);
          g.connect(ctx.destination);
          o.frequency.value = [523, 659, 784, 1047][i];
          g.gain.setValueAtTime(0.18, t + dt);
          g.gain.exponentialRampToValueAtTime(0.01, t + dt + 0.25);
          o.start(t + dt);
          o.stop(t + dt + 0.25);
        });
        vibrate([30, 50, 30, 50, 100]);
        break;
      }
      case 'bell': {
        makeOsc(1200, 0.4);
        vibrate(25);
        break;
      }
      case 'ding': {
        const o = makeOsc(880, 0.5, 0.25);
        o.frequency.setValueAtTime(1320, t + 0.1);
        vibrate(20);
        break;
      }
      case 'note': {
        const idx = Math.abs(Math.floor(step)) % _PCG_SCALE.length;
        const freq = _PCG_SCALE[idx];
        makeOsc(freq, 0.22, 0.2, 'triangle');
        makeOsc(freq * 2, 0.12, 0.06, 'sine');
        vibrate(12);
        break;
      }
      case 'pop': {
        const idx = Math.min(Math.max(0, Math.floor(step)), _PCG_SCALE.length - 1);
        const base = _PCG_SCALE[idx] * 1.25;
        const o = makeOsc(base, 0.13, 0.18, 'sine');
        o.frequency.exponentialRampToValueAtTime(base * 1.45, t + 0.09);
        vibrate(15);
        break;
      }
      case 'sparkle': {
        [0, 0.07, 0.14].forEach((dt, i) => {
          const o = ctx.createOscillator(),
            g = ctx.createGain();
          o.connect(g);
          g.connect(ctx.destination);
          o.type = 'triangle';
          o.frequency.value = [659.3, 880, 1174.7][i];
          g.gain.setValueAtTime(0.14, t + dt);
          g.gain.exponentialRampToValueAtTime(0.01, t + dt + 0.2);
          o.start(t + dt);
          o.stop(t + dt + 0.2);
        });
        vibrate(18);
        break;
      }
      case 'gentleNo': {
        [0, 0.12].forEach((dt, i) => {
          const o = ctx.createOscillator(),
            g = ctx.createGain();
          o.connect(g);
          g.connect(ctx.destination);
          o.type = 'sine';
          o.frequency.value = i === 0 ? 330 : 262;
          g.gain.setValueAtTime(0.14, t + dt);
          g.gain.exponentialRampToValueAtTime(0.01, t + dt + 0.14);
          o.start(t + dt);
          o.stop(t + dt + 0.14);
        });
        vibrate(25);
        break;
      }
      case 'victory': {
        [523.3, 659.3, 784, 659.3, 880, 1046.5].forEach((freq, i) => {
          const dt = i * 0.11;
          const o = ctx.createOscillator(),
            g = ctx.createGain();
          o.connect(g);
          g.connect(ctx.destination);
          o.type = 'triangle';
          o.frequency.value = freq;
          g.gain.setValueAtTime(0.18, t + dt);
          g.gain.exponentialRampToValueAtTime(0.01, t + dt + (i === 5 ? 0.36 : 0.18));
          o.start(t + dt);
          o.stop(t + dt + (i === 5 ? 0.36 : 0.18));
        });
        vibrate([25, 40, 25, 40, 90]);
        break;
      }
    }
  } catch (e) {}
}

// ===== CONFETTI =====
function _pcgPrefersReducedMotion() {
  try {
    return (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  } catch (e) {
    return false;
  }
}

function _pcgHasConfettiKeyframe() {
  try {
    if (typeof document === 'undefined' || !document.styleSheets) return false;
    for (const sheet of document.styleSheets) {
      let rules;
      try {
        rules = sheet.cssRules;
      } catch (e) {
        continue;
      }
      if (!rules) continue;
      for (const rule of rules) {
        if (rule.name === 'pcgConfettiFall') return true;
      }
    }
  } catch (e) {}
  return false;
}

function _pcgEnsureConfettiStyle() {
  try {
    if (document.getElementById('_pcg_confetti_style') || _pcgHasConfettiKeyframe()) return;
    const s = document.createElement('style');
    s.id = '_pcg_confetti_style';
    s.textContent =
      '@keyframes pcgConfettiFall{to{transform:translateY(110dvh) rotate(720deg);opacity:0}}';
    document.head.appendChild(s);
  } catch (e) {}
}

/**
 * Spawn falling confetti pieces inside a container element.
 * Respects prefers-reduced-motion: reduce.
 * @param {HTMLElement} container - DOM element to append confetti into
 * @param {number} [count=30] - Number of confetti pieces to create
 */
function showConfetti(container, count = 30) {
  if (!container || _pcgPrefersReducedMotion()) return;
  _pcgEnsureConfettiStyle();
  if (typeof container.querySelectorAll === 'function') {
    const existing = container.querySelectorAll('[data-pcg-confetti="1"]');
    for (let i = 0; i < existing.length - 30; i++) {
      existing[i].remove();
    }
  } else {
    while (container.children.length > 30) container.removeChild(container.firstChild);
  }
  const colors = [
    '#FF6B6B',
    '#4ECDC4',
    '#FFE66D',
    '#95E1D3',
    '#F38181',
    '#AA96DA',
    '#FCBAD3',
    '#A8D8EA',
  ];
  const frag = document.createDocumentFragment();

  for (let i = 0; i < count; i++) {
    const el = document.createElement('div');
    if (typeof el.setAttribute === 'function') el.setAttribute('data-pcg-confetti', '1');
    const dur = +(1.5 + Math.random() * 2).toFixed(2);
    const delay = +(Math.random() * 0.5).toFixed(2);
    el.style.cssText =
      'position:fixed;top:-10px;pointer-events:none;z-index:9999;' +
      `left:${(Math.random() * 100).toFixed(1)}%;` +
      `width:${8 + ((Math.random() * 8) | 0)}px;height:${8 + ((Math.random() * 8) | 0)}px;` +
      `background:${colors[(Math.random() * colors.length) | 0]};` +
      `border-radius:${Math.random() > 0.5 ? '50%' : '2px'};` +
      `animation:pcgConfettiFall ${dur}s linear ${delay}s forwards`;
    frag.appendChild(el);
    setTimeout(() => el.remove(), (dur + delay + 0.1) * 1000);
  }

  container.appendChild(frag);
}

// ===== DEBOUNCE =====
/**
 * Create a click handler that blocks rapid re-invocations.
 * @param {Function} fn - The handler to debounce
 * @param {number} [ms=300] - Blocking window in milliseconds
 * @returns {Function} Debounced handler
 */
function debounceClick(fn, ms = 300) {
  let blocked = false;
  return function (...args) {
    if (blocked) return;
    blocked = true;
    fn.apply(this, args);
    setTimeout(() => {
      blocked = false;
    }, ms);
  };
}

// ===== STATE =====
/**
 * Save a value to localStorage with pcg_ prefix.
 * @param {string} key - Storage key (auto-prefixed with pcg_)
 * @param {*} value - Value to store (JSON-serialized)
 */
function saveState(key, value) {
  try {
    localStorage.setItem('pcg_' + key, JSON.stringify(value));
  } catch (e) {}
}

/**
 * Load a value from localStorage with pcg_ prefix.
 * @param {string} key - Storage key (auto-prefixed with pcg_)
 * @param {*} [defaultValue=null] - Fallback if key is missing or corrupt
 * @returns {*} Parsed value or defaultValue
 */
function loadState(key, defaultValue = null) {
  try {
    const raw = localStorage.getItem('pcg_' + key);
    return raw === null ? defaultValue : JSON.parse(raw);
  } catch (e) {
    return defaultValue;
  }
}
