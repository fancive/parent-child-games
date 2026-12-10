import assert from 'node:assert/strict';
import { test, describe } from 'node:test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const initCode = readFileSync(join(__dirname, '..', 'shared', 'init.js'), 'utf-8');

const sandbox = {
  Array,
  Boolean,
  Date,
  JSON,
  Number,
  Object,
  String,
  console,
  localStorage: { getItem: () => null, setItem() {} },
};
vm.createContext(sandbox);
vm.runInContext(initCode, sandbox);

const { computeTownProgress, getTimeGreeting } = sandbox;

describe('shared/init.js — computeTownProgress', () => {
  test('returns empty summary when no saves exist', () => {
    const res = computeTownProgress(() => null);
    assert.equal(res.visited, 0);
    assert.deepEqual(Array.from(res.visitedKeys), []);
    assert.deepEqual(Object.keys(res.badges), []);
  });

  test('reads English Rainbow Island stickers stored as an array of ids', () => {
    const store = {
      'english-rainbow-island-v1': {
        version: 1,
        stickers: ['theme-1', 'theme-2', 'phonics-1'],
      },
    };
    const res = computeTownProgress((k) => store[k] || null);
    assert.equal(res.visited, 1);
    assert.equal(res.badges.english, '🌈 已集 3 / 10 枚贴纸');
  });

  test('remains compatible with legacy object-shaped English stickers', () => {
    const store = {
      'english-rainbow-island-v1': {
        stickers: { theme: ['u1', 'u2'], phonics: ['p1'] },
      },
    };
    const res = computeTownProgress((k) => store[k] || null);
    assert.equal(res.visited, 1);
    assert.equal(res.badges.english, '🌈 已集 3 / 10 枚贴纸');
  });

  test('aggregates progress badges across all 6 games', () => {
    const store = {
      'english-rainbow-island-v1': { stickers: ['theme-1'] },
      pcg_kitchen_cooked_v1: { pizza: 3, salad: 2 },
      pcg_bear_supermarket_v1: { dayNumber: 2, totalEarnings: 88, decors: ['flags', 'balloons'] },
      'pcg-coloring-v1': {
        garden: { fills: { sun: '#f5d65b' }, strokes: [] },
        blank: { fills: {}, strokes: [{ d: 'M0 0 L10 10', color: '#ef6b70', width: 10 }] },
        cat: { fills: { body: '#ffffff' }, strokes: [] },
      },
      'pcg-number-adventure-v1': { completed: 5 },
      pcg_princess_album: [{ outfit: { dress: 'd_pink' }, extraAcc: [] }],
    };
    const res = computeTownProgress((k) => store[k] || null);
    assert.equal(res.visited, 6);
    assert.equal(res.badges.english, '🌈 已集 1 / 10 枚贴纸');
    assert.equal(res.badges.kitchen, '📖 已点亮 2 / 10 道拿手菜');
    assert.equal(res.badges.bear, '🏪 第 2 天 · 💰88元 · 🎀2');
    assert.equal(res.badges.coloring, '🖼️ 已创作 2 / 7 幅画');
    assert.equal(res.badges.number, '🏅 野餐徽章 5 / 12');
    assert.equal(res.badges.princess, '👑 纪念册已收藏 1 套造型');
  });

  test('ignores malformed or empty records safely', () => {
    const store = {
      'english-rainbow-island-v1': { stickers: [] },
      pcg_kitchen_cooked_v1: [],
      pcg_bear_supermarket_v1: { dayNumber: 1, totalEarnings: 0 },
      'pcg-coloring-v1': { garden: { fills: { bg: '#FFFFFF' }, strokes: [] } },
      'pcg-number-adventure-v1': { completed: 0 },
      pcg_princess_album: [],
    };
    const res = computeTownProgress((k) => store[k] || null);
    assert.equal(res.visited, 0);
  });
});

describe('shared/init.js — getTimeGreeting', () => {
  test('returns warm greetings across times of day', () => {
    assert.match(getTimeGreeting(8), /早上好/);
    assert.match(getTimeGreeting(12), /中午好/);
    assert.match(getTimeGreeting(15), /下午好/);
    assert.match(getTimeGreeting(20), /晚上好/);
    assert.match(getTimeGreeting(23), /晚安时光/);
  });
});
