// ==================== CONSTANTS ====================
const MAX_CUSTOMERS_PER_DAY = 8;
const MAX_NEGOTIATION_ROUNDS = 3;
const MAX_PRICE = 99;
const MIN_PRICE = 1;
const RECENT_CUSTOMER_MEMORY = 4;
const CONFETTI_COUNT = 25;
const STAR_THRESHOLDS = [25, 45, 65, 85, 110];
const BEAR_SAVE_KEY = 'bear_supermarket_v1';
const STAR_LABELS = [
  '继续加油哦！',
  '不错不错！',
  '很棒！',
  '太厉害了！',
  '超级售货员！',
  '传说级售货员！',
];
const CONFETTI_STAR_THRESHOLD = 3;

// ==================== GAME STATE ====================
const state = {
  screen: 'welcome',
  phase: 'idle',
  totalEarnings: 0,
  todayEarnings: 0,
  customersServed: 0,
  todayCustomers: 0,
  maxCustomersPerDay: MAX_CUSTOMERS_PER_DAY,
  dayNumber: 1,
  currentCustomer: null,
  currentToy: null,
  handedCurrentToy: false,
  myPrice: 0,
  customerBudget: 0,
  customerOffer: 0,
  round: 0,
  maxRounds: MAX_NEGOTIATION_ROUNDS,
  inventory: JSON.parse(JSON.stringify(TOYS)),
  itemsSoldToday: 0,
  recentCustomerIndices: [],
  decors: [],
};

// ==================== UTILITY ====================
let _bearTimerToken = 0;

function cancelBearTimers() {
  _bearTimerToken += 1;
}

function scheduleBear(fn, ms) {
  const token = _bearTimerToken;
  setTimeout(() => {
    if (token !== _bearTimerToken) return;
    fn();
  }, ms);
}

function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function computeInitialOffer(budget) {
  if (budget <= 1) return 1;
  if (budget <= 3) return budget - 1;
  const ratio = 0.75 + Math.random() * 0.1;
  return clamp(Math.round(budget * ratio), 1, budget - 1);
}

function saveBearProgress() {
  saveState(BEAR_SAVE_KEY, {
    totalEarnings: state.totalEarnings,
    customersServed: state.customersServed,
    dayNumber: state.dayNumber,
    decors: Array.isArray(state.decors) ? state.decors : [],
    inventory: state.inventory.map((t) => ({ id: t.id, stock: t.stock })),
  });
}

function loadBearProgress() {
  const saved = loadState(BEAR_SAVE_KEY, null);
  if (!saved || typeof saved !== 'object') return null;
  const totalEarnings = Number(saved.totalEarnings);
  const customersServed = Number(saved.customersServed);
  const dayNumber = Number(saved.dayNumber);
  if (
    !Number.isFinite(totalEarnings) ||
    totalEarnings < 0 ||
    !Number.isFinite(customersServed) ||
    customersServed < 0 ||
    !Number.isFinite(dayNumber) ||
    dayNumber < 1
  ) {
    return null;
  }
  const stockById = new Map();
  if (Array.isArray(saved.inventory)) {
    for (const item of saved.inventory) {
      if (item && Number.isFinite(Number(item.stock))) {
        stockById.set(item.id, Number(item.stock));
      }
    }
  }
  const inventory = TOYS.map((toy) => {
    const savedStock = stockById.has(toy.id) ? stockById.get(toy.id) : toy.stock;
    return { ...toy, stock: clamp(Math.round(savedStock), 0, toy.maxStock) };
  });
  const validDecorIds = new Set(SHOP_DECORS.map((d) => d.id));
  const decors = Array.isArray(saved.decors)
    ? [...new Set(saved.decors.filter((id) => validDecorIds.has(id)))]
    : [];
  return {
    totalEarnings: Math.round(totalEarnings),
    customersServed: Math.round(customersServed),
    dayNumber: Math.round(dayNumber),
    decors,
    inventory,
  };
}

function updateWelcomeButtons() {
  const continueBtn = document.getElementById('btn-continue');
  const startBtn = document.getElementById('btn-start');
  if (!continueBtn || !startBtn) return;
  const saved = loadBearProgress();
  if (saved && (saved.dayNumber > 1 || saved.totalEarnings > 0 || saved.customersServed > 0)) {
    continueBtn.hidden = false;
    continueBtn.textContent = `继续第${saved.dayNumber}天（💰${saved.totalEarnings}元）`;
    startBtn.textContent = '重新开始营业';
  } else {
    continueBtn.hidden = true;
    startBtn.textContent = '开始营业！';
  }
}

// ==================== GAME LOGIC ====================
function startGame() {
  cancelBearTimers();
  playSound('bell');
  state.totalEarnings = 0;
  state.todayEarnings = 0;
  state.customersServed = 0;
  state.todayCustomers = 0;
  state.dayNumber = 1;
  state.itemsSoldToday = 0;
  state.inventory = JSON.parse(JSON.stringify(TOYS));
  state.recentCustomerIndices = [];
  state.decors = [];
  saveBearProgress();

  showScreen('game');
  renderHeader();
  renderInventory();
  clearChat();
  showIdleState();
}

function continueGame() {
  const saved = loadBearProgress();
  if (!saved) {
    startGame();
    return;
  }
  cancelBearTimers();
  playSound('bell');
  state.totalEarnings = saved.totalEarnings;
  state.todayEarnings = 0;
  state.customersServed = saved.customersServed;
  state.todayCustomers = 0;
  state.dayNumber = saved.dayNumber;
  state.itemsSoldToday = 0;
  state.inventory = saved.inventory;
  state.decors = saved.decors || [];
  state.recentCustomerIndices = [];
  if (state.inventory.every((t) => t.stock <= 0)) {
    state.inventory.forEach((toy) => {
      toy.stock = Math.min(toy.maxStock, rand(1, 2));
    });
  }
  saveBearProgress();

  showScreen('game');
  renderHeader();
  renderInventory();
  clearChat();
  showIdleState();
}

function showIdleState() {
  cancelBearTimers();
  state.phase = 'idle';
  state.currentCustomer = null;
  state.currentToy = null;
  state.handedCurrentToy = false;
  renderInventory();

  const inStock = state.inventory.filter((t) => t.stock > 0);
  if (inStock.length === 0) {
    endDay();
    return;
  }

  if (state.todayCustomers >= state.maxCustomersPerDay) {
    endDay();
    return;
  }

  const chat = document.getElementById('chat-area');
  chat.innerHTML = `
    <div class="idle-prompt">
      <button type="button" class="idle-bear" data-action="pet-bear" aria-label="和小熊打招呼">🐻</button>
      <div class="idle-text" id="idle-text">等待下一位顾客...</div>
    </div>
  `;

  renderActions(`
    <button class="action-btn next" data-action="next-customer">
      🔔 迎接下一位顾客！
    </button>
    <button class="action-btn secondary action-btn-spaced" data-action="end-day">
      🌙 今天打烊
    </button>
  `);
}

function nextCustomer() {
  cancelBearTimers();
  clearChat();
  const inStock = state.inventory.filter((t) => t.stock > 0);
  if (inStock.length === 0 || state.todayCustomers >= state.maxCustomersPerDay) {
    endDay();
    return;
  }
  playSound('bell');
  state.todayCustomers++;
  state.round = 0;
  state.handedCurrentToy = false;

  let ci;
  do {
    ci = Math.floor(Math.random() * CUSTOMERS.length);
  } while (state.recentCustomerIndices.includes(ci) && CUSTOMERS.length > 3);
  state.recentCustomerIndices.push(ci);
  if (state.recentCustomerIndices.length > RECENT_CUSTOMER_MEMORY)
    state.recentCustomerIndices.shift();

  state.currentCustomer = { ...CUSTOMERS[ci] };
  state.currentToy = inStock[Math.floor(Math.random() * inStock.length)];

  const range = BUDGET_RANGES[state.currentCustomer.personality];
  const ratio = range.min + Math.random() * (range.max - range.min);
  state.customerBudget = Math.max(1, Math.round(state.currentToy.price * ratio));

  state.phase = 'greeting';
  renderInventory();

  const pMeta = PERSONALITY_LINES[state.currentCustomer.personality];
  const greeting = pMeta ? pMeta.greet : pick(GREETINGS);
  const badgeHtml = pMeta
    ? `<div class="customer-tag">${state.currentCustomer.name} · ${pMeta.badge}</div>`
    : '';
  const want = pick(WANT_PHRASES)(state.currentToy.name);
  addChatMessage('customer', greeting, badgeHtml);

  scheduleBear(() => {
    addChatMessage('customer', want);
    scheduleBear(() => {
      addToyDisplay(state.currentToy);
      scheduleBear(() => {
        addChatMessage('system', '给这位顾客报个价吧！（也可以点货架上的玩具递给TA）');
        showPriceSetter();
      }, 300);
    }, 400);
  }, 500);
}

function renderMoneyVisual(price) {
  const safePrice = Math.max(0, Math.floor(Number(price) || 0));
  const tens = Math.floor(safePrice / 10);
  const ones = safePrice % 10;
  const parts = [];
  if (tens > 5) {
    parts.push(`<span class="bill-chip">💵10×${tens}</span>`);
  } else {
    for (let i = 0; i < tens; i++) {
      parts.push('<span class="bill-chip">💵10</span>');
    }
  }
  for (let i = 0; i < ones; i++) {
    parts.push('<span class="coin-chip">🪙</span>');
  }
  return parts.join('');
}

function showPriceSetter() {
  state.phase = 'pricing';
  state.myPrice = state.currentToy.price;
  const cost = Math.max(1, Math.floor(state.currentToy.price * 0.5));

  function renderPriceUI() {
    const lowHint =
      state.myPrice < cost
        ? `<div class="cost-warn">😅 进货花了 ${cost}元，卖贵一点才不亏本哦！</div>`
        : '';
    renderActions(`
      <div class="price-hint">
        标价 ${state.currentToy.price}元 · 库存 ${state.currentToy.stock}个
        ${state.currentToy.stock <= 2 ? ' · <span class="stock-low-warn">快卖完啦！</span>' : ''}
      </div>
      <div class="price-setter">
        <button class="price-btn minus" data-action="price-down">−</button>
        <div class="price-display">${state.myPrice}<small>元</small></div>
        <button class="price-btn plus" data-action="price-up">+</button>
      </div>
      <div class="money-visual" aria-hidden="true">${renderMoneyVisual(state.myPrice)}</div>
      ${lowHint}
      <div class="action-buttons">
        <button class="action-btn primary" data-action="confirm-price">
          💬 就卖 ${state.myPrice} 元！
        </button>
      </div>
    `);
  }

  renderPriceUI();

  let _priceAdjusting = false;
  window.adjustPrice = function (delta) {
    if (_priceAdjusting) return;
    _priceAdjusting = true;
    const prev = state.myPrice;
    state.myPrice = clamp(state.myPrice + delta, MIN_PRICE, MAX_PRICE);
    if (state.myPrice !== prev) {
      playSound(delta > 0 ? 'buy' : 'return');
    }
    renderPriceUI();
    setTimeout(() => {
      _priceAdjusting = false;
    }, 80);
  };
}

function confirmPrice() {
  state.phase = 'response';
  playSound('ding');
  addChatMessage('bear', `这个${state.currentToy.name}卖${state.myPrice}元！`);
  renderActions('');

  scheduleBear(() => {
    const tooExpensive =
      state.myPrice >
      Math.max(Math.round(state.currentToy.price * 1.5), state.currentToy.price + 6);
    if (state.customerBudget >= state.myPrice && !tooExpensive) {
      addChatMessage('customer', pick(AFFORDABLE_PHRASES));
      scheduleBear(() => completeDeal(state.myPrice), 600);
    } else {
      state.customerOffer = computeInitialOffer(state.customerBudget);
      const pMeta = PERSONALITY_LINES[state.currentCustomer.personality];
      const phrase = tooExpensive
        ? `哇，有点贵啦！我先出${state.customerOffer}元，可以吗？`
        : pMeta
          ? pMeta.bargain(state.customerOffer)
          : pick(CANT_AFFORD_PHRASES)(state.customerOffer);
      addChatMessage('customer', phrase);
      scheduleBear(() => showNegotiationOptions(), 500);
    }
  }, 600);
}

function showNegotiationOptions() {
  state.phase = 'negotiating';
  state.round++;

  if (state.round > state.maxRounds) {
    customerLeaves();
    return;
  }

  const diff = state.myPrice - state.customerOffer;
  let counterOptions = [];
  if (diff >= 3) {
    const step = Math.max(1, Math.floor(diff / 3));
    for (let p = state.customerOffer + step; p < state.myPrice; p += step) {
      counterOptions.push(p);
    }
    if (counterOptions.length > 3) counterOptions = counterOptions.slice(0, 3);
  } else if (diff === 2) {
    counterOptions = [state.customerOffer + 1];
  }

  let counterHtml = '';
  if (counterOptions.length > 0) {
    counterHtml = `
      <div class="counter-prompt">或者便宜一点？</div>
      <div class="counter-options">
        ${counterOptions.map((p) => `<button class="counter-option" data-action="counter-offer" data-price="${p}">${p}元</button>`).join('')}
      </div>
    `;
  }

  const roundNote =
    state.round >= state.maxRounds
      ? `💬 最后一轮讲价（${state.round}/${state.maxRounds}）`
      : `💬 讲价第 ${state.round} / ${state.maxRounds} 轮`;

  renderActions(`
    <div class="neg-round-pill">${roundNote}</div>
    <div class="action-buttons">
      <button class="action-btn accept" data-action="accept-offer">
        😊 好吧，${state.customerOffer}元卖给你！
      </button>
      <button class="action-btn reject" data-action="reject-offer">
        😤 不行，太少了！
      </button>
      ${counterHtml}
    </div>
  `);
}

function acceptOffer() {
  playSound('buy');
  addChatMessage('bear', `好吧，${state.customerOffer}元卖给你！`);
  renderActions('');
  scheduleBear(() => {
    addChatMessage('customer', pick(ACCEPT_PHRASES));
    scheduleBear(() => completeDeal(state.customerOffer), 500);
  }, 400);
}

function rejectOffer() {
  playSound('return');
  addChatMessage('bear', '不行哦，太少了！');
  renderActions('');
  scheduleBear(() => {
    if (state.round >= state.maxRounds || state.customerOffer >= state.customerBudget) {
      addChatMessage('customer', pick(LEAVE_PHRASES));
      scheduleBear(() => customerLeaves(), 600);
    } else {
      const remaining = state.customerBudget - state.customerOffer;
      const raise = rand(1, Math.max(1, Math.ceil(remaining * 0.6)));
      const newOffer = Math.min(state.customerBudget, state.customerOffer + raise);

      state.customerOffer = newOffer;
      const phrase = pick(COUNTER_RESPONSE)(newOffer);
      addChatMessage('customer', phrase);
      scheduleBear(() => showNegotiationOptions(), 400);
    }
  }, 500);
}

function evaluateCounterOffer(price, budget, currentOffer, round, maxRounds) {
  if (price <= budget) return { outcome: 'accept', nextOffer: currentOffer };
  if (round >= maxRounds) return { outcome: 'leave', nextOffer: currentOffer };
  const remaining = budget - currentOffer;
  const nextOffer =
    remaining > 0
      ? Math.min(budget, currentOffer + rand(1, Math.max(1, Math.ceil(remaining * 0.7))))
      : currentOffer;
  return { outcome: 'counter', nextOffer };
}

function makeCounterOffer(price) {
  state.myPrice = price;
  playSound('ding');
  addChatMessage('bear', `那${price}元行不行？`);
  renderActions('');

  scheduleBear(() => {
    const decision = evaluateCounterOffer(
      price,
      state.customerBudget,
      state.customerOffer,
      state.round,
      state.maxRounds,
    );
    if (decision.outcome === 'accept') {
      addChatMessage('customer', pick(ACCEPT_PHRASES));
      scheduleBear(() => completeDeal(price), 500);
    } else if (decision.outcome === 'leave') {
      addChatMessage('customer', pick(LEAVE_PHRASES));
      scheduleBear(() => customerLeaves(), 600);
    } else {
      state.customerOffer = decision.nextOffer;
      const phrase = pick(COUNTER_RESPONSE)(state.customerOffer);
      addChatMessage('customer', phrase);
      scheduleBear(() => showNegotiationOptions(), 400);
    }
  }, 600);
}

function renderNextCustomerActions(emoji) {
  const hasStock = state.inventory.some((t) => t.stock > 0);
  const canContinueDay = hasStock && state.todayCustomers < state.maxCustomersPerDay;
  if (canContinueDay) {
    renderActions(`
      <button class="action-btn next" data-action="next-customer">
        ${emoji} 迎接下一位顾客
      </button>
      <button class="action-btn secondary action-btn-spaced" data-action="end-day">
        🌙 今天打烊
      </button>
    `);
  } else {
    renderActions(`
      <button class="action-btn next" data-action="end-day">
        🌙 查看今日成绩
      </button>
    `);
  }
}

function completeDeal(finalPrice) {
  state.phase = 'deal';
  state.totalEarnings += finalPrice;
  state.todayEarnings += finalPrice;
  state.customersServed++;
  state.itemsSoldToday++;

  const toy = state.inventory.find((t) => t.id === state.currentToy.id);
  if (toy) toy.stock--;
  saveBearProgress();

  renderHeader();
  renderInventory();
  playSound('fanfare');

  const chat = document.getElementById('chat-area');
  chat.insertAdjacentHTML(
    'beforeend',
    `
    <div class="deal-celebration">
      <div class="deal-emoji">🎉</div>
      <div class="deal-text">成交！</div>
      <div class="deal-amount">+${finalPrice}元</div>
    </div>
  `,
  );
  scrollChatToBottom();

  showConfetti(document.getElementById('confetti'), CONFETTI_COUNT);
  showCoinAnimation(finalPrice);

  renderNextCustomerActions('🔔');
}

function customerLeaves() {
  state.phase = 'nodeal';
  playSound('return');

  const chat = document.getElementById('chat-area');
  chat.insertAdjacentHTML(
    'beforeend',
    `
    <div class="nodeal-card">
      <div class="no-deal-face">😢</div>
      <div class="nodeal-text">顾客走了...没关系，下一位会更好！</div>
    </div>
  `,
  );
  scrollChatToBottom();

  renderNextCustomerActions('💪');
}

function endDay() {
  cancelBearTimers();
  showScreen('summary');

  let stars = 0;
  for (let i = 0; i < STAR_THRESHOLDS.length; i++) {
    if (state.todayEarnings >= STAR_THRESHOLDS[i]) stars = i + 1;
  }

  document.getElementById('summary-stars').textContent = '⭐'.repeat(stars) + '☆'.repeat(5 - stars);
  document.getElementById('summary-star-label').textContent = STAR_LABELS[stars];

  document.getElementById('summary-stats').innerHTML = `
    <div class="summary-stat">
      <div class="summary-stat-value">${state.todayEarnings}元</div>
      <div class="summary-stat-label">今日收入</div>
    </div>
    <div class="summary-stat">
      <div class="summary-stat-value">${state.totalEarnings}元</div>
      <div class="summary-stat-label">总收入</div>
    </div>
    <div class="summary-stat">
      <div class="summary-stat-value">${state.itemsSoldToday}件</div>
      <div class="summary-stat-label">今日售出</div>
    </div>
    <div class="summary-stat">
      <div class="summary-stat-value">${state.todayCustomers}位</div>
      <div class="summary-stat-label">接待顾客</div>
    </div>
  `;

  renderShopUpgrades();

  if (stars >= CONFETTI_STAR_THRESHOLD) {
    playSound('fanfare');
    showConfetti(document.getElementById('confetti'), CONFETTI_COUNT);
  } else {
    playSound('ding');
  }
}

function renderShopUpgrades() {
  const box = document.getElementById('shop-upgrade-area');
  if (!box) return;
  const owned = new Set(state.decors || []);
  box.innerHTML =
    '<div class="upgrade-title">🎀 用赚到的金币装扮小熊超市</div>' +
    '<div class="upgrade-grid">' +
    SHOP_DECORS.map((d) => {
      const has = owned.has(d.id);
      const canBuy = !has && state.totalEarnings >= d.price;
      return `<button class="upgrade-btn ${has ? 'owned' : ''}" data-decor="${d.id}" ${
        has || !canBuy ? 'disabled' : ''
      }>${d.emoji} ${d.name}<small>${has ? '✓ 已装扮' : `💰${d.price}元`}</small></button>`;
    }).join('') +
    '</div>';
}

function buyDecor(id) {
  const item = SHOP_DECORS.find((d) => d.id === id);
  if (!item || (state.decors && state.decors.includes(id))) return;
  if (state.totalEarnings < item.price) return;
  state.totalEarnings -= item.price;
  state.decors = [...(state.decors || []), id];
  saveBearProgress();
  playSound('victory');
  showConfetti(document.getElementById('confetti'), 24);
  renderHeader();
  renderShopUpgrades();
  const stats = document.getElementById('summary-stats');
  if (stats && stats.children[1]) {
    const valEl = stats.children[1].querySelector('.summary-stat-value');
    if (valEl) valEl.textContent = `${state.totalEarnings}元`;
  }
}

function startNewDay() {
  cancelBearTimers();
  playSound('bell');
  state.dayNumber++;
  state.todayEarnings = 0;
  state.todayCustomers = 0;
  state.itemsSoldToday = 0;
  state.recentCustomerIndices = [];

  state.inventory.forEach((toy) => {
    const add = rand(1, 2);
    toy.stock = Math.min(toy.maxStock, toy.stock + add);
  });
  saveBearProgress();

  showScreen('game');
  renderHeader();
  renderInventory();
  clearChat();
  showIdleState();
}

function backToWelcome() {
  cancelBearTimers();
  updateWelcomeButtons();
  showScreen('welcome');
}

// ==================== EVENT BINDINGS ====================
const _btnContinue = document.getElementById('btn-continue');
if (_btnContinue) _btnContinue.addEventListener('click', continueGame);
document.getElementById('btn-start').addEventListener('click', startGame);
document.getElementById('btn-new-day').addEventListener('click', startNewDay);
document.getElementById('btn-back-welcome').addEventListener('click', backToWelcome);

const _upgradeArea = document.getElementById('shop-upgrade-area');
if (_upgradeArea) {
  _upgradeArea.addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-decor]');
    if (!btn || btn.disabled) return;
    buyDecor(btn.dataset.decor);
  });
}

function handToyToCustomer() {
  if (!state.currentToy || state.phase !== 'pricing' || state.handedCurrentToy) return false;
  state.handedCurrentToy = true;
  state.customerBudget += 1;
  playSound('sparkle');
  if (typeof renderInventory === 'function') renderInventory();
  if (typeof addChatMessage === 'function') {
    addChatMessage(
      'bear',
      `来啦！我把${state.currentToy.emoji}${state.currentToy.name}轻轻递到柜台上啦！`,
    );
  }
  scheduleBear(() => {
    if (
      state.phase === 'pricing' &&
      state.currentCustomer &&
      typeof addChatMessage === 'function'
    ) {
      addChatMessage('customer', '哇，小掌柜服务真周到！我愿意多出一点点哦！😊');
    }
  }, 260);
  return true;
}

const _invGrid = document.getElementById('inventory-grid');
if (_invGrid) {
  _invGrid.addEventListener('click', (event) => {
    const card = event.target.closest('.toy-card.highlight');
    if (card) handToyToCustomer();
  });
  _invGrid.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const card = event.target.closest('.toy-card.highlight');
    if (card) {
      event.preventDefault();
      handToyToCustomer();
    }
  });
}

const _mobileInv = document.getElementById('mobile-inventory');
if (_mobileInv) {
  _mobileInv.addEventListener('click', (event) => {
    const chip = event.target.closest('.mobile-toy-chip.highlight');
    if (chip) handToyToCustomer();
  });
  _mobileInv.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const chip = event.target.closest('.mobile-toy-chip.highlight');
    if (chip) {
      event.preventDefault();
      handToyToCustomer();
    }
  });
}

const _chatArea = document.getElementById('chat-area');
if (_chatArea) {
  const bearCheers = [
    '小熊店长精神满满！准备迎接下一位小伙伴～',
    '咔嚓咔嚓整理好货架啦，欢迎光临！',
    '今天也要笑眯眯地做生意哦！',
  ];
  let bearCheerIdx = 0;
  _chatArea.addEventListener('click', (event) => {
    const bearBtn = event.target.closest('[data-action="pet-bear"]');
    if (!bearBtn) return;
    playSound('sparkle');
    const idleText = document.getElementById('idle-text');
    if (idleText) {
      idleText.textContent = bearCheers[bearCheerIdx % bearCheers.length];
      bearCheerIdx += 1;
    }
  });
}

updateWelcomeButtons();

// Dynamic buttons use delegated listeners so taps work under script-src 'self'.
document.getElementById('action-area').addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button || !event.currentTarget.contains(button)) return;
  const actions = {
    'next-customer': nextCustomer,
    'end-day': endDay,
    'price-down': () => window.adjustPrice(-1),
    'price-up': () => window.adjustPrice(1),
    'confirm-price': confirmPrice,
    'counter-offer': () => makeCounterOffer(Number(button.dataset.price)),
    'accept-offer': acceptOffer,
    'reject-offer': rejectOffer,
    idle: showIdleState,
  };
  actions[button.dataset.action]?.();
});
