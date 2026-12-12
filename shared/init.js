/* exported computeTownProgress, getTimeGreeting */

if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

const _PCG_LAST_GAME_KEY = 'pcg_last_game';
const _PCG_GAME_KEYS = ['english', 'kitchen', 'bear', 'coloring', 'number', 'princess'];

/**
 * Choose a greeting for the time of day.
 * @param {number} [hour]
 * @returns {string}
 */
function getTimeGreeting(hour = new Date().getHours()) {
  if (hour >= 5 && hour < 11) return '早上好';
  if (hour >= 11 && hour < 14) return '中午好';
  if (hour >= 14 && hour < 18) return '下午好';
  if (hour >= 18 && hour < 22) return '晚上好';
  return '晚安时光';
}

/**
 * Derive progress badges across all 6 games from a JSON reader function.
 * Supports both current and legacy storage formats without mutating saves.
 * @param {(key: string) => any} readJson
 * @returns {{ badges: Record<string, string>, visitedKeys: string[], visited: number }}
 */
function computeTownProgress(readJson) {
  const badges = {};

  const english = readJson('english-rainbow-island-v1');
  if (english && typeof english === 'object' && english.stickers) {
    let stickers = 0;
    if (Array.isArray(english.stickers)) {
      stickers = english.stickers.filter((id) => typeof id === 'string' && id.length > 0).length;
    } else if (typeof english.stickers === 'object') {
      stickers = Object.values(english.stickers).reduce(
        (sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0),
        0,
      );
    }
    if (stickers > 0) badges.english = `🌈 已集 ${stickers} / 10 枚贴纸`;
  }

  const kitchen = readJson('pcg_kitchen_cooked_v1');
  if (kitchen && typeof kitchen === 'object' && !Array.isArray(kitchen)) {
    const dishes = Object.keys(kitchen).length;
    if (dishes > 0) badges.kitchen = `📖 已点亮 ${dishes} / 10 道拿手菜`;
  }

  const bear = readJson('pcg_bear_supermarket_v1');
  if (bear && typeof bear === 'object' && (bear.dayNumber > 1 || bear.totalEarnings > 0)) {
    const decors =
      Array.isArray(bear.decors) && bear.decors.length > 0 ? ` · 🎀${bear.decors.length}` : '';
    badges.bear = `🏪 第 ${bear.dayNumber || 1} 天 · 💰${bear.totalEarnings || 0}元${decors}`;
  }

  const coloring = readJson('pcg-coloring-v1');
  if (coloring && typeof coloring === 'object' && !Array.isArray(coloring)) {
    const drawn = Object.values(coloring).filter(
      (p) =>
        p &&
        ((Array.isArray(p.strokes) && p.strokes.length > 0) ||
          (p.fills &&
            Object.values(p.fills).some(
              (c) => typeof c === 'string' && c && c.toLowerCase() !== '#ffffff',
            ))),
    ).length;
    if (drawn > 0) badges.coloring = `🖼️ 已创作 ${drawn} / 7 幅画`;
  }

  const numAdv = readJson('pcg-number-adventure-v1');
  if (numAdv && typeof numAdv === 'object' && Number(numAdv.completed) > 0) {
    badges.number = `🏅 野餐徽章 ${numAdv.completed} / 12`;
  }

  const album = readJson('pcg_princess_album');
  if (Array.isArray(album) && album.length > 0) {
    badges.princess = `👑 纪念册已收藏 ${album.length} 套造型`;
  }

  const visitedKeys = _PCG_GAME_KEYS.filter((k) => Boolean(badges[k]));
  return { badges, visitedKeys, visited: visitedKeys.length };
}

(function hydrateLobby() {
  if (typeof document === 'undefined' || typeof document.querySelector !== 'function') return;

  function readJson(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  const cards = document.querySelectorAll('.game-card[data-game]');
  const records = document.querySelector('.record-list');

  function refreshLobby() {
    document.getElementById('lobby-greeting').textContent = getTimeGreeting();
    const { badges, visited } = computeTownProgress(readJson);
    document.getElementById('town-summary').textContent = visited
      ? `已经在 ${visited} 个游戏里留下了足迹！`
      : '完成一次挑战或保存作品，就能在这里看到记录。';

    let lastGame;
    try {
      lastGame = localStorage.getItem(_PCG_LAST_GAME_KEY);
    } catch {
      // Private browsing may disable storage.
    }
    records.replaceChildren();
    cards.forEach((card) => {
      const key = card.dataset.game;
      card.querySelector('.recent-ribbon')?.remove();
      if (key === lastGame) {
        const ribbon = document.createElement('span');
        ribbon.className = 'recent-ribbon';
        ribbon.textContent = '上次玩过';
        card.querySelector('.card-art').appendChild(ribbon);
      }
      const item = document.createElement('li');
      const title = document.createElement('strong');
      title.textContent = card.querySelector('h2').textContent;
      const badge = document.createElement('span');
      badge.textContent = badges[key] || '还没有记录';
      item.append(card.querySelector('img').cloneNode(), title, badge);
      records.appendChild(item);
    });
  }

  cards.forEach((card) => {
    card.addEventListener('click', () => {
      try {
        localStorage.setItem(_PCG_LAST_GAME_KEY, card.dataset.game);
      } catch {
        // The link still works without storage.
      }
    });
  });
  document.querySelectorAll('[data-dialog]').forEach((button) => {
    const dialog = document.getElementById(button.dataset.dialog);
    button.addEventListener('click', () => dialog.showModal());
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      )
        dialog.close();
    });
  });

  refreshLobby();
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
      refreshLobby();
      syncSoundButtons();
    }
  });
  window.addEventListener('storage', refreshLobby);
})();
