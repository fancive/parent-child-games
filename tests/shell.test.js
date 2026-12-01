import assert from 'node:assert/strict';
import { test, describe, beforeEach } from 'node:test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const utilsCode = readFileSync(join(__dirname, '..', 'shared', 'utils.js'), 'utf-8');
const shellCode = readFileSync(join(__dirname, '..', 'shared', 'shell.js'), 'utf-8');

function createFakeButton(attrs = {}) {
  const listeners = {};
  const attrMap = { ...attrs };
  return {
    innerHTML: '',
    textContent: '',
    getAttribute: (name) => (name in attrMap ? attrMap[name] : null),
    setAttribute: (name, val) => {
      attrMap[name] = String(val);
    },
    addEventListener: (type, fn) => {
      listeners[type] = listeners[type] || [];
      listeners[type].push(fn);
    },
    click() {
      (listeners.click || []).forEach((fn) => fn());
    },
  };
}

function createShellEnv(buttons, initialStorage = {}) {
  const store = { ...initialStorage };
  const windowListeners = {};
  const sandbox = {
    setTimeout: globalThis.setTimeout,
    clearTimeout: globalThis.clearTimeout,
    Math: globalThis.Math,
    JSON: globalThis.JSON,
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
    addEventListener(type, fn) {
      windowListeners[type] = windowListeners[type] || [];
      windowListeners[type].push(fn);
    },
    dispatchEvent(ev) {
      (windowListeners[ev.type] || []).forEach((fn) => fn(ev));
    },
    navigator: { vibrate: () => true },
    document: {
      readyState: 'complete',
      querySelectorAll: (sel) => (sel === '[data-pcg-sound-toggle]' ? buttons : []),
      getElementById: () => null,
      head: { appendChild: () => {} },
    },
    localStorage: {
      getItem: (k) => (k in store ? store[k] : null),
      setItem: (k, v) => {
        store[k] = String(v);
      },
      removeItem: (k) => {
        delete store[k];
      },
    },
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(utilsCode, sandbox);
  vm.runInContext(shellCode, sandbox);
  return { sandbox, store };
}

describe('shared/shell.js', () => {
  let btnDefault;
  let btnText;

  beforeEach(() => {
    btnDefault = createFakeButton();
    btnText = createFakeButton({ 'data-pcg-sound-style': 'text' });
  });

  test('initializes sound buttons to enabled by default', () => {
    createShellEnv([btnDefault, btnText]);
    assert.equal(btnDefault.getAttribute('aria-pressed'), 'true');
    assert.equal(btnDefault.getAttribute('aria-label'), '关闭游戏声音');
    assert.ok(btnDefault.innerHTML.includes('声音开'));
    assert.equal(btnText.textContent, '♪ 声音开');
  });

  test('honors persisted muted state from localStorage on load', () => {
    createShellEnv([btnDefault, btnText], { pcg_sound_enabled: 'false' });
    assert.equal(btnDefault.getAttribute('aria-pressed'), 'false');
    assert.equal(btnDefault.getAttribute('aria-label'), '开启游戏声音');
    assert.ok(btnDefault.innerHTML.includes('声音关'));
    assert.equal(btnText.textContent, '♪ 声音关');
  });

  test('clicking a sound toggle flips persisted state and syncs all buttons', () => {
    const { store } = createShellEnv([btnDefault, btnText]);
    btnDefault.click();
    assert.equal(store.pcg_sound_enabled, 'false');
    assert.equal(btnDefault.getAttribute('aria-pressed'), 'false');
    assert.equal(btnText.getAttribute('aria-pressed'), 'false');
    assert.equal(btnText.textContent, '♪ 声音关');

    btnText.click();
    assert.equal(store.pcg_sound_enabled, 'true');
    assert.equal(btnDefault.getAttribute('aria-pressed'), 'true');
    assert.ok(btnDefault.innerHTML.includes('声音开'));
  });

  test('re-syncs buttons when receiving a storage event from another tab', () => {
    const { sandbox, store } = createShellEnv([btnDefault]);
    store.pcg_sound_enabled = 'false';
    sandbox.dispatchEvent({ type: 'storage', key: 'pcg_sound_enabled' });
    assert.equal(btnDefault.getAttribute('aria-pressed'), 'false');
    assert.ok(btnDefault.innerHTML.includes('声音关'));
  });
});
