// ==================== CONSTANTS ====================
const PRINCESS_KEYS = ['hair', 'hairAcc', 'dress', 'shoes', 'acc', 'bg'];
const PRINCESS_OPTIONAL = ['hairAcc', 'acc'];
const CELEBRATE_CONFETTI = 40;
const BOUNCE_MS = 420;
const CHEER_MS = 720;
const SPARKLE_MS = 900;
const SPARKLE_COUNT = 8;
const SPARKLE_GLYPHS = ['✦', '✨', '⭐', '💖', '✧'];
const ALBUM_MAX = 8;
const INVITATIONS = [
  {
    id: 'ice_ball',
    title: '冰雪舞会邀请函',
    text: '💌 冰雪舞会邀请函：试试穿上「冰雪蓝纱裙」再戴上「小皇冠」吧！',
    steps: [
      { label: '冰雪蓝纱裙', done: (o) => o.dress === 'd_ice' },
      { label: '小皇冠', done: (o) => o.hairAcc === 'ha_crown' },
    ],
    check: (o) => o.dress === 'd_ice' && o.hairAcc === 'ha_crown',
  },
  {
    id: 'garden_picnic',
    title: '花园野餐邀请函',
    text: '💌 花园野餐邀请函：去「阳光花园」戴上「小红花」或背上「蝴蝶翅膀」吧！',
    steps: [
      { label: '阳光花园', done: (o) => o.bg === 'bg_garden' },
      {
        label: '小红花或蝴蝶翅膀',
        done: (o, accs) => o.hairAcc === 'ha_flower' || accs.includes('a_wings'),
      },
    ],
    check: (o, accs) =>
      o.bg === 'bg_garden' && (o.hairAcc === 'ha_flower' || accs.includes('a_wings')),
  },
  {
    id: 'star_party',
    title: '星空派对邀请函',
    text: '💌 星空派对邀请函：换上「紫色星空裙」，再拿一根「魔法棒」吧！',
    steps: [
      { label: '紫色星空裙', done: (o) => o.dress === 'd_star' },
      { label: '魔法棒', done: (o, accs) => accs.includes('a_wand') },
    ],
    check: (o, accs) => o.dress === 'd_star' && accs.includes('a_wand'),
  },
  {
    id: 'rainbow_day',
    title: '彩虹出游邀请函',
    text: '💌 彩虹出游邀请函：选「彩虹天空」背景，再挑一个闪亮发饰吧！',
    steps: [
      { label: '彩虹天空', done: (o) => o.bg === 'bg_rainbow' },
      { label: '闪亮发饰', done: (o) => Boolean(o.hairAcc) },
    ],
    check: (o) => o.bg === 'bg_rainbow' && Boolean(o.hairAcc),
  },
  {
    id: 'royal_ball',
    title: '金色舞会邀请函',
    text: '💌 金色舞会邀请函：来到「舞会」现场，戴上「珍珠项链」或穿上「水晶鞋」吧！',
    steps: [
      { label: '舞会背景', done: (o) => o.bg === 'bg_ball' },
      {
        label: '珍珠项链或水晶鞋',
        done: (o, accs) => accs.includes('a_pearl') || o.shoes === 's_crystal',
      },
    ],
    check: (o, accs) => o.bg === 'bg_ball' && (accs.includes('a_pearl') || o.shoes === 's_crystal'),
  },
  {
    id: 'fairy_tea',
    title: '精灵茶话会邀请函',
    text: '💌 精灵茶话会：换上「薄荷绿花边裙」或「黄色小雏菊裙」，再背上「小挎包」或「蝴蝶翅膀」！',
    steps: [
      { label: '薄荷裙或雏菊裙', done: (o) => o.dress === 'd_mint' || o.dress === 'd_daisy' },
      {
        label: '小挎包或蝴蝶翅膀',
        done: (o, accs) => accs.includes('a_bag') || accs.includes('a_wings'),
      },
    ],
    check: (o, accs) =>
      (o.dress === 'd_mint' || o.dress === 'd_daisy') &&
      (accs.includes('a_bag') || accs.includes('a_wings')),
  },
];

// ==================== GAME STATE ====================
const state = {
  screen: 'welcome',
  activeCat: 'hair',
  outfit: { ...PRINCESS_DEFAULT_OUTFIT },
  extraAcc: [],
  inviteIdx: -1,
  inviteSolved: false,
  solvedInvites: [],
};

// ==================== PURE LOGIC ====================
function isOptionalCat(cat) {
  return PRINCESS_OPTIONAL.includes(cat);
}

function itemsForCat(cat) {
  const category = PRINCESS_CATEGORIES.find((c) => c.key === cat);
  return category ? category.items : [];
}

function isValidId(cat, id) {
  return itemsForCat(cat).some((it) => it.id === id);
}

// Coerce a possibly-stale saved outfit into a valid one: keep valid ids,
// fall back to the default for mandatory slots and to null for optional slots.
function sanitizeOutfit(raw) {
  const out = {};
  for (const key of PRINCESS_KEYS) {
    const val = raw ? raw[key] : undefined;
    if (isValidId(key, val)) {
      out[key] = val;
    } else {
      out[key] = isOptionalCat(key) ? null : PRINCESS_DEFAULT_OUTFIT[key];
    }
  }
  return out;
}

// Random but always-valid outfit; optional slots may roll to "不戴" (null).
function buildRandomOutfit() {
  const out = {};
  for (const key of PRINCESS_KEYS) {
    const items = itemsForCat(key);
    if (isOptionalCat(key)) {
      const idx = Math.floor(Math.random() * (items.length + 1));
      out[key] = idx === items.length ? null : items[idx].id;
    } else {
      out[key] = items[Math.floor(Math.random() * items.length)].id;
    }
  }
  return out;
}

function getWornAccessories() {
  return Array.from(
    new Set(
      [state.outfit.acc, ...(Array.isArray(state.extraAcc) ? state.extraAcc : [])].filter(Boolean),
    ),
  );
}

function sanitizeExtraAcc(raw, primaryAcc) {
  if (!Array.isArray(raw)) return [];
  return Array.from(new Set(raw.filter((id) => id !== primaryAcc && isValidId('acc', id))));
}

// ==================== VIEW HELPERS ====================
function renderAll() {
  renderTabs(state.activeCat);
  renderTray(state.activeCat, state.outfit, state.extraAcc);
  renderDoll(state.outfit, state.extraAcc);
  renderStageBg(state.outfit.bg);
  checkInvitation();
}

function persist() {
  saveState('princess_outfit', state.outfit);
  saveState('princess_extra_acc', state.extraAcc);
}

function bounceDoll() {
  const doll = document.getElementById('doll');
  if (!doll) return;
  doll.classList.remove('bounce');
  // Force reflow so the animation restarts on repeated selections.
  void doll.offsetWidth;
  doll.classList.add('bounce');
  setTimeout(() => doll.classList.remove('bounce'), BOUNCE_MS);
}

let _happyTimer = null;

function flashHappyMood() {
  renderDoll(state.outfit, state.extraAcc, 'happy');
  if (_happyTimer) clearTimeout(_happyTimer);
  _happyTimer = setTimeout(() => {
    _happyTimer = null;
    renderDoll(state.outfit, state.extraAcc, 'normal');
  }, CHEER_MS + 180);
}

function cheerDoll() {
  const doll = document.getElementById('doll');
  if (!doll) return;
  doll.classList.remove('cheer');
  void doll.offsetWidth;
  doll.classList.add('cheer');
  flashHappyMood();
  setTimeout(() => doll.classList.remove('cheer'), CHEER_MS);
}

function spawnSparkles(count = SPARKLE_COUNT) {
  const box = document.getElementById('doll-sparkles');
  if (!box) return;
  for (let i = 0; i < count; i++) {
    const el = document.createElement('span');
    el.className = 'sparkle';
    el.textContent = SPARKLE_GLYPHS[i % SPARKLE_GLYPHS.length];
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
    const dist = 54 + Math.random() * 64;
    const dx = Math.round(Math.cos(angle) * dist);
    const dy = Math.round(Math.sin(angle) * dist - 12);
    el.style.left = `${42 + Math.random() * 16}%`;
    el.style.top = `${30 + Math.random() * 34}%`;
    el.style.setProperty('--dx', `${dx}px`);
    el.style.setProperty('--dy', `${dy}px`);
    el.style.animationDelay = `${(i * 0.03).toFixed(2)}s`;
    box.appendChild(el);
    setTimeout(() => el.remove(), SPARKLE_MS + 120);
  }
}

function renderWelcomePreview() {
  const preview = document.querySelector('#welcome .welcome-princess');
  if (preview) {
    preview.innerHTML = buildDollSvg(state.outfit, state.extraAcc);
  }
}

function loadSolvedInvites() {
  if (typeof loadState !== 'function') return [];
  const saved = loadState('princess_invites', []);
  if (!Array.isArray(saved)) return [];
  const valid = new Set(INVITATIONS.map((inv) => inv.id));
  return Array.from(new Set(saved.filter((id) => valid.has(id))));
}

function formatInvitationBanner(inv, matched, solvedCount, totalCount) {
  if (!matched) return inv.text;
  const progressNote = solvedCount > 0 ? `（已完成 ${solvedCount}/${totalCount}）` : '';
  return `✨ 太棒啦！你完成了「${inv.title}」${progressNote}！`;
}

function renderInvitation() {
  const banner = document.getElementById('invite-banner');
  const textEl = document.getElementById('invite-text');
  if (!banner || !textEl) return;
  if (state.inviteIdx < 0) {
    banner.hidden = true;
    return;
  }
  const inv = INVITATIONS[state.inviteIdx % INVITATIONS.length];
  const accs = getWornAccessories();
  banner.hidden = false;
  const matched = inv.check(state.outfit, accs);
  banner.classList.toggle('matched', matched);
  if (matched) {
    textEl.textContent = formatInvitationBanner(
      inv,
      true,
      state.solvedInvites.length,
      INVITATIONS.length,
    );
  } else {
    const chips = (inv.steps || [])
      .map((step) => {
        const ok = step.done(state.outfit, accs);
        return `<span class="invite-chip${ok ? ' done' : ''}">${ok ? '✅' : '⬜'} ${step.label}</span>`;
      })
      .join('');
    textEl.innerHTML = `<span class="invite-lead">💌 ${inv.title}：</span><span class="invite-chips">${chips}</span>`;
  }
}

function checkInvitation() {
  if (state.inviteIdx < 0) return;
  const inv = INVITATIONS[state.inviteIdx % INVITATIONS.length];
  const matched = inv.check(state.outfit, getWornAccessories());
  if (matched && !state.inviteSolved) {
    state.inviteSolved = true;
    if (!state.solvedInvites.includes(inv.id)) {
      state.solvedInvites.push(inv.id);
      saveState('princess_invites', state.solvedInvites);
    }
    playSound('victory');
    cheerDoll();
    spawnSparkles(SPARKLE_COUNT + 4);
    showConfetti(document.getElementById('confetti'), 24);
  } else if (!matched) {
    state.inviteSolved = false;
  }
  renderInvitation();
}

function syncAlbumButton() {
  const btn = document.getElementById('btn-album');
  if (!btn) return;
  const count = loadAlbum().length;
  btn.innerHTML = count > 0 ? `👑 <span class="album-count">${count}</span>` : '👑';
  btn.setAttribute('aria-label', count > 0 ? `公主纪念册（已收藏 ${count} 套）` : '公主纪念册');
}

function loadAlbum() {
  const saved = loadState('princess_album', []);
  if (!Array.isArray(saved)) return [];
  return saved
    .filter((entry) => entry && entry.outfit)
    .map((entry) => {
      const outfit = sanitizeOutfit(entry.outfit);
      return { outfit, extraAcc: sanitizeExtraAcc(entry.extraAcc, outfit.acc) };
    })
    .slice(0, ALBUM_MAX);
}

function saveToAlbum() {
  const album = loadAlbum();
  const entry = { outfit: { ...state.outfit }, extraAcc: [...state.extraAcc] };
  const sig = JSON.stringify(entry);
  const filtered = album.filter((item) => JSON.stringify(item) !== sig);
  filtered.unshift(entry);
  saveState('princess_album', filtered.slice(0, ALBUM_MAX));
  syncAlbumButton();
  playSound('sparkle');
  const btn = document.getElementById('btn-save-album');
  if (btn) {
    btn.textContent = '✓ 已存入纪念册';
    btn.disabled = true;
  }
}

function renderAlbumModal() {
  const grid = document.getElementById('album-grid');
  const empty = document.getElementById('album-empty');
  if (!grid || !empty) return;
  const album = loadAlbum();
  empty.hidden = album.length > 0;
  grid.innerHTML = '';
  album.forEach((entry, idx) => {
    const bg = findItem('bg', entry.outfit.bg);
    const card = document.createElement('div');
    card.className = 'album-card';
    card.innerHTML =
      `<button class="album-preview ${bg ? bg.cls : ''}" type="button" data-wear="${idx}" aria-label="换上第${idx + 1}套造型">` +
      buildDollSvg(entry.outfit, entry.extraAcc) +
      '</button>' +
      `<button class="album-del" type="button" data-del="${idx}" aria-label="删除造型">✕</button>`;
    grid.appendChild(card);
  });
}

function exportPhotoPng() {
  const bg = findItem('bg', state.outfit.bg);
  const dollSvg = buildDollSvg(state.outfit, state.extraAcc, 'happy');
  const img = new window.Image();
  img.onload = () => {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 640;
      canvas.height = 1040;
      const ctx = canvas.getContext('2d');
      const gradColors = {
        'bg-castle': ['#efd9ff', '#fbcfe8'],
        'bg-garden': ['#d7f2df', '#fff6cf'],
        'bg-ball': ['#5b4a86', '#caa24d'],
        'bg-rainbow': ['#c4e8ff', '#eafaff'],
      }[bg ? bg.cls : 'bg-castle'] || ['#efd9ff', '#fbcfe8'];
      const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
      grad.addColorStop(0, gradColors[0]);
      grad.addColorStop(1, gradColors[1]);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Soft keepsake sparkles & golden double frame
      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      [
        [88, 120, 8],
        [548, 150, 10],
        [102, 420, 6],
        [534, 480, 7],
        [96, 780, 9],
        [544, 740, 6],
      ].forEach(([sx, sy, sr]) => {
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.strokeStyle = 'rgba(255, 253, 247, 0.9)';
      ctx.lineWidth = 14;
      ctx.strokeRect(18, 18, canvas.width - 36, canvas.height - 36);
      ctx.strokeStyle = '#f2c86b';
      ctx.lineWidth = 4;
      ctx.strokeRect(28, 28, canvas.width - 56, canvas.height - 56);
      ctx.restore();

      ctx.drawImage(img, 40, 34, 560, 910);

      // Keepsake footer ribbon
      ctx.fillStyle = 'rgba(255, 253, 247, 0.9)';
      ctx.fillRect(140, 946, 360, 48);
      ctx.strokeStyle = '#f2c86b';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(140, 946, 360, 48);
      ctx.fillStyle = '#7d4471';
      ctx.font = 'bold 24px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('✨ 小公主换装纪念照 ✨', canvas.width / 2, 970);

      const link = document.createElement('a');
      link.download = '小公主换装纪念照.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
      playSound('ding');
    } catch {
      /* ignore export errors on restricted browsers */
    }
  };
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(dollSvg)}`;
}

// ==================== INTERACTIONS ====================
function setActiveCat(cat) {
  if (state.activeCat === cat) return;
  state.activeCat = cat;
  renderTabs(cat);
  renderTray(cat, state.outfit, state.extraAcc);
}

function selectItem(cat, id) {
  if (cat === 'acc') {
    const worn = getWornAccessories();
    if (worn.includes(id)) {
      const next = worn.filter((x) => x !== id);
      state.outfit = { ...state.outfit, acc: next[0] || null };
      state.extraAcc = next.slice(1);
      playSound('return');
    } else {
      const next = [...worn, id];
      state.outfit = { ...state.outfit, acc: next[0] || null };
      state.extraAcc = next.slice(1);
      playSound('sparkle');
      bounceDoll();
      spawnSparkles();
    }
    persist();
    renderTray(state.activeCat, state.outfit, state.extraAcc);
    renderDoll(state.outfit, state.extraAcc);
    checkInvitation();
    return;
  }

  const current = state.outfit[cat];
  if (isOptionalCat(cat) && current === id) {
    // Re-tapping a worn optional item takes it off.
    state.outfit = { ...state.outfit, [cat]: null };
    playSound('return');
  } else {
    state.outfit = { ...state.outfit, [cat]: id };
    playSound('buy');
    bounceDoll();
    spawnSparkles();
  }
  persist();
  renderTray(state.activeCat, state.outfit, state.extraAcc);
  renderDoll(state.outfit, state.extraAcc);
  if (cat === 'bg') renderStageBg(state.outfit.bg);
  checkInvitation();
}

function clearItem(cat) {
  if (cat === 'acc') {
    if (!state.outfit.acc && state.extraAcc.length === 0) return;
    state.outfit = { ...state.outfit, acc: null };
    state.extraAcc = [];
  } else {
    if (state.outfit[cat] === null) return;
    state.outfit = { ...state.outfit, [cat]: null };
  }
  playSound('return');
  persist();
  renderTray(state.activeCat, state.outfit, state.extraAcc);
  renderDoll(state.outfit, state.extraAcc);
  checkInvitation();
}

function onRandom() {
  state.outfit = buildRandomOutfit();
  state.extraAcc = [];
  playSound('ding');
  cheerDoll();
  spawnSparkles(SPARKLE_COUNT + 4);
  persist();
  renderAll();
}

function onReset() {
  state.outfit = { ...PRINCESS_DEFAULT_OUTFIT };
  state.extraAcc = [];
  playSound('return');
  bounceDoll();
  persist();
  renderAll();
}

function onDone() {
  const praise = PRINCESS_PRAISES[Math.floor(Math.random() * PRINCESS_PRAISES.length)];
  document.getElementById('celebrate-praise').textContent = praise;

  renderStageBg(state.outfit.bg, 'celebrate-doll', 'celebrate-decor');
  const figure = document.getElementById('celebrate-doll-figure');
  if (figure) {
    figure.innerHTML = buildDollSvg(state.outfit, state.extraAcc, 'happy');
  }
  const albumBtn = document.getElementById('btn-save-album');
  if (albumBtn) {
    albumBtn.disabled = false;
    albumBtn.textContent = '💖 存进纪念册';
  }

  const overlay = document.getElementById('celebrate');
  overlay.hidden = false;
  showConfetti(document.getElementById('confetti'), CELEBRATE_CONFETTI);
  playSound('victory');
}

function hideCelebrate() {
  document.getElementById('celebrate').hidden = true;
}

function startDressing() {
  state.activeCat = 'hair';
  showScreen('dressing');
  renderAll();
}

// ==================== EVENT DELEGATION ====================
function onTabsClick(e) {
  const btn = e.target.closest('button[data-cat]');
  if (!btn) return;
  setActiveCat(btn.dataset.cat);
}

function onTrayClick(e) {
  const btn = e.target.closest('button[data-cell]');
  if (!btn) return;
  const cat = btn.dataset.cat;
  if (btn.dataset.none === '1') {
    clearItem(cat);
  } else {
    selectItem(cat, btn.dataset.id);
  }
}

// ==================== INIT ====================
function initDressup() {
  state.outfit = sanitizeOutfit(loadState('princess_outfit', PRINCESS_DEFAULT_OUTFIT));
  state.extraAcc = sanitizeExtraAcc(loadState('princess_extra_acc', []), state.outfit.acc);
  state.solvedInvites = loadSolvedInvites();
  renderWelcomePreview();
  syncAlbumButton();

  document
    .getElementById('btn-start-dressup')
    .addEventListener('click', debounceClick(startDressing));
  document.getElementById('btn-random').addEventListener('click', debounceClick(onRandom));
  document.getElementById('btn-reset').addEventListener('click', debounceClick(onReset));
  document.getElementById('btn-done').addEventListener('click', debounceClick(onDone));
  document.getElementById('btn-continue').addEventListener('click', debounceClick(hideCelebrate));

  const savePhotoBtn = document.getElementById('btn-save-photo');
  if (savePhotoBtn) savePhotoBtn.addEventListener('click', debounceClick(exportPhotoPng));
  const saveAlbumBtn = document.getElementById('btn-save-album');
  if (saveAlbumBtn) saveAlbumBtn.addEventListener('click', debounceClick(saveToAlbum));

  const inviteBtn = document.getElementById('btn-invite');
  if (inviteBtn) {
    inviteBtn.addEventListener('click', () => {
      state.inviteIdx = state.inviteIdx < 0 ? 0 : (state.inviteIdx + 1) % INVITATIONS.length;
      state.inviteSolved = false;
      playSound('bell');
      renderInvitation();
    });
  }
  const inviteNextBtn = document.getElementById('btn-invite-next');
  if (inviteNextBtn) {
    inviteNextBtn.addEventListener('click', () => {
      state.inviteIdx = (state.inviteIdx + 1) % INVITATIONS.length;
      state.inviteSolved = false;
      playSound('bell');
      renderInvitation();
    });
  }
  const inviteCloseBtn = document.getElementById('btn-invite-close');
  if (inviteCloseBtn) {
    inviteCloseBtn.addEventListener('click', () => {
      state.inviteIdx = -1;
      state.inviteSolved = false;
      renderInvitation();
    });
  }

  const albumBtn = document.getElementById('btn-album');
  const albumOverlay = document.getElementById('album-overlay');
  const albumClose = document.getElementById('btn-album-close');
  const albumGrid = document.getElementById('album-grid');
  if (albumBtn && albumOverlay) {
    albumBtn.addEventListener('click', () => {
      playSound('bell');
      renderAlbumModal();
      albumOverlay.hidden = false;
    });
  }
  if (albumClose && albumOverlay) {
    albumClose.addEventListener('click', () => {
      albumOverlay.hidden = true;
    });
  }
  if (albumGrid && albumOverlay) {
    albumGrid.addEventListener('click', (e) => {
      const wear = e.target.closest('button[data-wear]');
      if (wear) {
        const album = loadAlbum();
        const item = album[Number(wear.dataset.wear)];
        if (item) {
          state.outfit = { ...item.outfit };
          state.extraAcc = [...item.extraAcc];
          persist();
          renderAll();
          playSound('sparkle');
          cheerDoll();
          albumOverlay.hidden = true;
        }
        return;
      }
      const del = e.target.closest('button[data-del]');
      if (del) {
        const album = loadAlbum();
        album.splice(Number(del.dataset.del), 1);
        saveState('princess_album', album);
        syncAlbumButton();
        playSound('return');
        renderAlbumModal();
      }
    });
  }

  document.getElementById('tabs').addEventListener('click', onTabsClick);
  document.getElementById('tray').addEventListener('click', onTrayClick);

  const doll = document.getElementById('doll');
  if (doll) {
    doll.addEventListener(
      'click',
      debounceClick(() => {
        playSound('sparkle');
        cheerDoll();
        spawnSparkles();
      }, 450),
    );
  }

  const celebrateOverlay = document.getElementById('celebrate');
  if (celebrateOverlay) {
    celebrateOverlay.addEventListener('click', (e) => {
      if (e.target === celebrateOverlay) hideCelebrate();
    });
  }
  if (albumOverlay) {
    albumOverlay.addEventListener('click', (e) => {
      if (e.target === albumOverlay) albumOverlay.hidden = true;
    });
  }
  if (typeof document.addEventListener === 'function') {
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (celebrateOverlay && !celebrateOverlay.hidden) hideCelebrate();
      if (albumOverlay && !albumOverlay.hidden) albumOverlay.hidden = true;
    });
  }
}

// Guard so this file can be loaded in a DOM-less test sandbox.
if (
  typeof document !== 'undefined' &&
  document.getElementById &&
  document.getElementById('welcome')
) {
  initDressup();
}
