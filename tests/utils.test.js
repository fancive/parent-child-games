import assert from 'node:assert/strict';
import { test, describe, beforeEach } from 'node:test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));

let oscillatorCount = 0;
const dispatchedEvents = [];

// Build a minimal browser-like sandbox
const sandbox = {
  setTimeout: globalThis.setTimeout,
  clearTimeout: globalThis.clearTimeout,
  Math: globalThis.Math,
  JSON: globalThis.JSON,
  Float32Array: globalThis.Float32Array,
  String: globalThis.String,
  Boolean: globalThis.Boolean,
  Error: globalThis.Error,
  console: globalThis.console,
  CustomEvent: class {
    constructor(type, init = {}) {
      this.type = type;
      this.detail = init.detail;
    }
  },
  dispatchEvent(ev) {
    dispatchedEvents.push(ev);
  },
  navigator: { vibrate: () => true },
  document: {
    getElementById: () => null,
    head: { appendChild: () => {} },
    createElement: () => {
      const attrs = {};
      return {
        id: '',
        textContent: '',
        style: { cssText: '' },
        children: [],
        attributes: attrs,
        setAttribute(k, v) {
          attrs[k] = String(v);
        },
        getAttribute(k) {
          return k in attrs ? attrs[k] : null;
        },
        appendChild(c) {
          this.children.push(c);
        },
        remove() {
          if (this._parent) this._parent.removeChild(this);
        },
      };
    },
    createDocumentFragment: () => ({
      children: [],
      appendChild(c) {
        this.children.push(c);
      },
    }),
  },
  window: {},
  AudioContext: class {
    constructor() {
      this.currentTime = 0;
      this.destination = {};
      this.sampleRate = 44100;
      this.state = 'running';
    }
    createOscillator() {
      oscillatorCount++;
      return {
        connect() {},
        start() {},
        stop() {},
        type: 'sine',
        frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {}, value: 0 },
      };
    }
    createGain() {
      return {
        connect() {},
        gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} },
      };
    }
    createBuffer(_ch, len) {
      return { getChannelData: () => new Float32Array(len) };
    }
    createBufferSource() {
      return { connect() {}, start() {}, buffer: null };
    }
  },
  localStorage: (() => {
    let store = {};
    return {
      getItem: (k) => (k in store ? store[k] : null),
      setItem: (k, v) => {
        store[k] = String(v);
      },
      removeItem: (k) => {
        delete store[k];
      },
      clear: () => {
        store = {};
      },
      _store: () => store,
    };
  })(),
};
sandbox.window = sandbox;

// Execute shared/utils.js in the sandbox so function declarations become sandbox properties
const utilsCode = readFileSync(join(__dirname, '..', 'shared', 'utils.js'), 'utf-8');
vm.createContext(sandbox);
vm.runInContext(utilsCode, sandbox);

const {
  playSound,
  isSoundEnabled,
  setSoundEnabled,
  toggleSound,
  vibrate,
  debounceClick,
  saveState,
  loadState,
  showConfetti,
} = sandbox;

describe('playSound', () => {
  test('does not throw for known sound types', () => {
    for (const type of [
      'buy',
      'return',
      'error',
      'splash',
      'chop',
      'plop',
      'sizzle',
      'fanfare',
      'bell',
      'ding',
      'note',
      'pop',
      'sparkle',
      'gentleNo',
      'victory',
    ]) {
      assert.doesNotThrow(() => playSound(type, 3));
    }
  });

  test('does not throw for unknown sound type', () => {
    assert.doesNotThrow(() => playSound('nonexistent'));
  });

  test('respects global mute state', () => {
    sandbox.localStorage.clear();
    oscillatorCount = 0;
    playSound('ding');
    assert.equal(oscillatorCount, 1);

    setSoundEnabled(false);
    playSound('ding');
    assert.equal(oscillatorCount, 1, 'should not create oscillator while muted');

    setSoundEnabled(true);
    playSound('ding');
    assert.equal(oscillatorCount, 2, 'should resume audio when unmuted');
  });
});

describe('global sound state', () => {
  beforeEach(() => {
    sandbox.localStorage.clear();
    dispatchedEvents.length = 0;
  });

  test('defaults to enabled when localStorage is empty', () => {
    assert.equal(isSoundEnabled(), true);
  });

  test('persists sound preference and dispatches pcg:soundchange', () => {
    assert.equal(setSoundEnabled(false), false);
    assert.equal(sandbox.localStorage.getItem('pcg_sound_enabled'), 'false');
    assert.equal(isSoundEnabled(), false);
    assert.equal(dispatchedEvents.length, 1);
    assert.equal(dispatchedEvents[0].type, 'pcg:soundchange');
    assert.equal(dispatchedEvents[0].detail.enabled, false);
  });

  test('toggleSound flips persisted state', () => {
    assert.equal(toggleSound(), false);
    assert.equal(isSoundEnabled(), false);
    assert.equal(toggleSound(), true);
    assert.equal(isSoundEnabled(), true);
  });
});

describe('vibrate', () => {
  test('does not throw', () => {
    assert.doesNotThrow(() => vibrate(30));
    assert.doesNotThrow(() => vibrate([30, 50, 30]));
  });
});

describe('debounceClick', () => {
  test('calls function on first invocation', () => {
    let count = 0;
    const fn = debounceClick(() => {
      count++;
    }, 50);
    fn();
    assert.equal(count, 1);
  });

  test('blocks rapid re-invocations', () => {
    let count = 0;
    const fn = debounceClick(() => {
      count++;
    }, 50);
    fn();
    fn();
    fn();
    assert.equal(count, 1);
  });
});

describe('saveState / loadState', () => {
  beforeEach(() => {
    sandbox.localStorage.clear();
  });

  test('saves and loads a string value', () => {
    saveState('test-key', 'hello');
    assert.equal(loadState('test-key'), 'hello');
  });

  test('saves and loads an object', () => {
    const obj = { a: 1, b: [2, 3] };
    saveState('obj-key', obj);
    assert.deepEqual(loadState('obj-key'), obj);
  });

  test('returns default for missing key', () => {
    assert.equal(loadState('missing'), null);
    assert.equal(loadState('missing', 42), 42);
  });

  test('prefixes keys with pcg_', () => {
    saveState('mykey', 'val');
    assert.equal(sandbox.localStorage.getItem('pcg_mykey'), '"val"');
    assert.equal(sandbox.localStorage.getItem('mykey'), null);
  });
});

describe('showConfetti', () => {
  test('appends children to container without throwing', () => {
    const children = [];
    const container = {
      get children() {
        return children;
      },
      removeChild(c) {
        const i = children.indexOf(c);
        if (i >= 0) children.splice(i, 1);
      },
      appendChild(frag) {
        children.push(frag);
      },
    };
    assert.doesNotThrow(() => showConfetti(container, 3));
    assert.ok(children.length > 0, 'should have appended at least one child');
  });

  test('preserves non-confetti children across repeated bursts', () => {
    const nav = { id: 'nav', attributes: {} };
    const main = { id: 'main', attributes: {} };
    const overlay = { id: 'celebration-overlay', attributes: {} };
    const children = [nav, main, overlay];
    const container = {
      get children() {
        return children;
      },
      removeChild(c) {
        const i = children.indexOf(c);
        if (i >= 0) children.splice(i, 1);
      },
      appendChild(frag) {
        const list = frag.children ? frag.children : [frag];
        for (const item of list) {
          item._parent = container;
          children.push(item);
        }
      },
      querySelectorAll(sel) {
        if (sel === '[data-pcg-confetti="1"]') {
          return children.filter((c) => c.attributes && c.attributes['data-pcg-confetti'] === '1');
        }
        return [];
      },
    };

    showConfetti(container, 40);
    showConfetti(container, 28);

    assert.ok(children.includes(nav), 'nav must not be removed by confetti cleanup');
    assert.ok(children.includes(main), 'main must not be removed by confetti cleanup');
    assert.ok(children.includes(overlay), 'overlay must not be removed by confetti cleanup');
    const confettiCount = container.querySelectorAll('[data-pcg-confetti="1"]').length;
    assert.equal(confettiCount, 58, 'should trim excess old confetti down to 30 before adding 28');
  });

  test('skips spawning confetti when prefers-reduced-motion is enabled', () => {
    const children = [];
    const container = {
      get children() {
        return children;
      },
      appendChild(frag) {
        children.push(frag);
      },
    };
    sandbox.matchMedia = () => ({ matches: true });
    try {
      showConfetti(container, 12);
      assert.equal(children.length, 0);
    } finally {
      delete sandbox.matchMedia;
    }
  });
});
