if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js');
}

(function hydrateTownProgress() {
  function readJson(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function showBadge(key, text) {
    const el = document.querySelector(`[data-progress="${key}"]`);
    if (!el || !text) return false;
    el.textContent = text;
    el.hidden = false;
    return true;
  }

  let visited = 0;

  const english = readJson('english-rainbow-island-v1');
  if (english && typeof english === 'object' && english.stickers) {
    const stickers = Object.values(english.stickers).reduce(
      (sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0),
      0,
    );
    if (stickers > 0 && showBadge('english', `🌈 已集 ${stickers} 枚贴纸`)) visited++;
  }

  const kitchen = readJson('pcg_kitchen_cooked_v1');
  if (kitchen && typeof kitchen === 'object') {
    const dishes = Object.keys(kitchen).length;
    if (dishes > 0 && showBadge('kitchen', `📖 已点亮 ${dishes} / 10 道拿手菜`)) visited++;
  }

  const bear = readJson('pcg_bear_supermarket_v1');
  if (bear && typeof bear === 'object' && (bear.dayNumber > 1 || bear.totalEarnings > 0)) {
    const decors =
      Array.isArray(bear.decors) && bear.decors.length > 0 ? ` · 🎀${bear.decors.length}` : '';
    if (
      showBadge('bear', `🏪 第 ${bear.dayNumber || 1} 天 · 💰${bear.totalEarnings || 0}元${decors}`)
    ) {
      visited++;
    }
  }

  const coloring = readJson('pcg-coloring-v1');
  if (coloring && typeof coloring === 'object') {
    const drawn = Object.values(coloring).filter(
      (p) =>
        p &&
        ((Array.isArray(p.strokes) && p.strokes.length > 0) ||
          (p.fills && Object.values(p.fills).some((c) => c && c.toLowerCase() !== '#ffffff'))),
    ).length;
    if (drawn > 0 && showBadge('coloring', `🖼️ 已创作 ${drawn} / 7 幅画`)) visited++;
  }

  const numAdv = readJson('pcg-number-adventure-v1');
  if (numAdv && typeof numAdv === 'object' && Number(numAdv.completed) > 0) {
    if (showBadge('number', `🏅 野餐徽章 ${numAdv.completed} / 12`)) visited++;
  }

  const album = readJson('pcg_princess_album');
  if (Array.isArray(album) && album.length > 0) {
    if (showBadge('princess', `👑 纪念册已收藏 ${album.length} 套造型`)) visited++;
  }

  const summary = document.getElementById('town-summary');
  if (summary && visited > 0) {
    summary.textContent = `✨ 宝贝已在小屋的 ${visited} / 6 个地方留下了成长足迹！`;
    summary.hidden = false;
  }
})();
