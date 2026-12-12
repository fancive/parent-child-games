let money = STARTING_MONEY;
let cart = [];
const ORDER_ANIMALS = [
  ['🐰', '小兔'],
  ['🐻', '小熊'],
  ['🐱', '小猫'],
  ['🐼', '熊猫'],
];
let orderIdx = Math.floor(Math.random() * RECIPES.length);
let orderAnimal = ORDER_ANIMALS[Math.floor(Math.random() * ORDER_ANIMALS.length)];

function persistCurrentOrder() {
  const target = RECIPES[orderIdx % RECIPES.length];
  if (!target || typeof saveKitchenOrder !== 'function') return;
  saveKitchenOrder({
    recipeId: target.id,
    animalEmoji: orderAnimal[0],
    animalName: orderAnimal[1],
  });
}

function renderOrderBanner() {
  const banner = document.getElementById('order-banner');
  const textEl = document.getElementById('order-text');
  const target = RECIPES[orderIdx % RECIPES.length];
  if (!target) return;
  persistCurrentOrder();
  const ready = target.required.every((id) => cart.includes(id));
  if (banner && textEl) {
    banner.classList[ready ? 'add' : 'remove']('order-ready');
    const needIcons = target.required
      .map((id) => {
        const g = getIngredient(id);
        return `${cart.includes(id) ? '✅' : ''}${g.emoji}${g.name}`;
      })
      .join(' + ');
    textEl.textContent = ready
      ? `🎉 ${orderAnimal[0]} ${orderAnimal[1]}想吃的 ${target.emoji}${target.name} 买齐啦！`
      : `${orderAnimal[0]} ${orderAnimal[1]}想吃 ${target.emoji}${target.name}：${needIcons}`;
  }
  if (typeof document.querySelectorAll === 'function') {
    document.querySelectorAll('.shop-item').forEach((el) => {
      const id = el.dataset.id;
      el.classList.toggle('order-needed', !cart.includes(id) && target.required.includes(id));
    });
  }
}

// ===== SHELVES =====
function buildShelves() {
  const shelves = document.getElementById('shelves');
  const frag = document.createDocumentFragment();
  const categories = {};
  ALL_INGREDIENTS.forEach((ing) => {
    (categories[ing.category] ||= []).push(ing);
  });
  const catEmojis = { 蔬菜: '🥦', 蛋奶: '🥛', 肉类: '🥩', 主食: '🍚', 调料: '🧂' };

  let idx = 0;
  for (const [cat, items] of Object.entries(categories)) {
    const section = document.createElement('div');
    section.className = 'shelf-section';
    section.innerHTML = `<div class="shelf-label">${catEmojis[cat] || ''} ${cat}</div>`;
    const grid = document.createElement('div');
    grid.className = 'shelf-items';

    for (const ing of items) {
      const el = document.createElement('button');
      el.type = 'button';
      el.disabled = cart.includes(ing.id);
      el.className = 'shop-item' + (el.disabled ? ' bought' : '');
      el.dataset.id = ing.id;
      el.innerHTML = `
        <span class="food-icon" aria-hidden="true"></span>
        <span class="item-name">${ing.name}</span>
        <span class="item-price">${ing.price}元</span>`;
      el.addEventListener('click', onShopItemClick);
      if (!cart.includes(ing.id)) {
        el.style.animationDelay = idx * 22 + 'ms';
        el.classList.add('entering');
      }
      grid.appendChild(el);
      idx++;
    }
    section.appendChild(grid);
    frag.appendChild(section);
  }
  shelves.appendChild(frag);
}

// Debounced buy
const onShopItemClick = debounceClick(function (e) {
  const el = this;
  const id = el.dataset.id;
  const ing = getIngredient(id);
  if (!ing || cart.includes(id)) return;

  if (money < ing.price) {
    playSound('error');
    flashClass('wallet', 'shake', 400);
    el.classList.add('cant-afford');
    setTimeout(() => el.classList.remove('cant-afford'), 300);
    return;
  }

  money -= ing.price;
  cart.push(id);
  playSound('buy');
  document.getElementById('wallet-amount').textContent = money;
  flashClass('wallet', 'pulse', 300);

  // Ripple
  spawnRipple(el, e);

  // Fly to cart
  flyToCart(ing, el);

  // Mark bought
  el.classList.add('bought');
  el.disabled = true;
  updateGoHomeBtn();
}, 200);

function spawnRipple(el, e) {
  const rect = el.getBoundingClientRect();
  const x = (e.clientX || rect.left + rect.width / 2) - rect.left;
  const y = (e.clientY || rect.top + rect.height / 2) - rect.top;
  const r = document.createElement('span');
  r.className = 'ripple';
  r.style.cssText = `left:${x}px;top:${y}px;width:40px;height:40px;margin:-20px 0 0 -20px;`;
  el.appendChild(r);
  setTimeout(() => r.remove(), 500);
}

function flyToCart(ing, fromEl) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    appendCartItem(ing.id);
    return;
  }
  const fromRect = fromEl.getBoundingClientRect();
  const cartRect = document.getElementById('cart-area').getBoundingClientRect();
  const clone = document.createElement('div');
  clone.className = 'flying-item food-icon';
  clone.dataset.id = ing.id;
  const sx = fromRect.left + fromRect.width / 2 - 20;
  const sy = fromRect.top;
  const tx = cartRect.left + cartRect.width / 2 - 20;
  const ty = cartRect.top + 10;
  clone.style.left = sx + 'px';
  clone.style.top = sy + 'px';
  document.body.appendChild(clone);

  const dur = 400;
  const start = performance.now();
  (function tick(now) {
    const p = Math.min((now - start) / dur, 1);
    const ease = 1 - (1 - p) ** 3;
    clone.style.left = sx + (tx - sx) * ease + 'px';
    clone.style.top = sy + (ty - sy) * ease - 70 * Math.sin(p * Math.PI) + 'px';
    clone.style.transform = `scale(${1 - p * 0.5}) rotate(${p * 360}deg)`;
    clone.style.opacity = 1 - p * 0.3;
    if (p < 1) return requestAnimationFrame(tick);
    clone.remove();
    appendCartItem(ing.id);
    flashClass('cart-area', 'bounce', 350);
  })(performance.now());
}

// ===== CART =====
function makeCartItem(ing) {
  const el = document.createElement('button');
  el.type = 'button';
  el.className = 'cart-item';
  el.dataset.id = ing.id;
  el.ariaLabel = `退回${ing.name}`;
  el.innerHTML = `<span class="food-icon" aria-hidden="true"></span><span class="ci-name">${ing.name}</span>`;
  el.addEventListener('click', onCartItemClick);
  return el;
}

function appendCartItem(id) {
  const el = makeCartItem(getIngredient(id));
  el.classList.add('entering');
  document.getElementById('cart-items').appendChild(el);
  setTimeout(() => el.classList.remove('entering'), 400);
  updateCartBadge();
}

const onCartItemClick = debounceClick(function () {
  const el = this;
  const id = el.dataset.id;
  const idx = cart.indexOf(id);
  if (idx === -1) return;

  playSound('return');
  el.classList.add('removing');
  setTimeout(() => {
    const curIdx = cart.indexOf(id);
    if (curIdx === -1) return;
    el.remove();
    const ing = getIngredient(id);
    cart.splice(curIdx, 1);
    money += ing.price;
    document.getElementById('wallet-amount').textContent = money;
    flashClass('wallet', 'pulse', 300);
    // Un-gray shop item
    const shopEl = document.querySelector(`.shop-item[data-id="${id}"]`);
    if (shopEl) {
      shopEl.classList.remove('bought');
      shopEl.disabled = false;
    }
    updateCartBadge();
    updateGoHomeBtn();
  }, 300);
}, 350);

function syncCartDOM() {
  const container = document.getElementById('cart-items');
  container.innerHTML = '';
  cart.forEach((id) => container.appendChild(makeCartItem(getIngredient(id))));
}

function updateCartBadge() {
  const badge = document.getElementById('cart-count');
  if (cart.length > 0) {
    badge.style.display = '';
    badge.textContent = cart.length;
    badge.classList.remove('pop');
    void badge.offsetWidth;
    badge.classList.add('pop');
  } else {
    badge.style.display = 'none';
  }
}

function getMakeableRecipes() {
  return RECIPES.filter((r) => r.required.every((id) => cart.includes(id)));
}

function findClosestRecipeSuggestion() {
  let best = null;
  for (const r of RECIPES) {
    const missing = r.required.filter((id) => !cart.includes(id));
    if (missing.length === 0) continue;
    const cost = missing.reduce((sum, id) => sum + getIngredient(id).price, 0);
    const affordable = cost <= money;
    if (
      !best ||
      (affordable && !best.affordable) ||
      (affordable === best.affordable &&
        (missing.length < best.missing.length ||
          (missing.length === best.missing.length && cost < best.cost)))
    ) {
      best = { recipe: r, missing, cost, affordable };
    }
  }
  return best;
}

function clearSuggestedItems() {
  if (typeof document.querySelectorAll !== 'function') return;
  document.querySelectorAll('.shop-item.suggest-needed').forEach((el) => {
    el.classList.remove('suggest-needed');
  });
}

function updateGoHomeBtn() {
  renderOrderBanner();
  const btn = document.getElementById('btn-go-home');
  const hint = document.getElementById('shop-hint');
  btn.disabled = cart.length === 0;
  const makeable = getMakeableRecipes();
  if (cart.length === 0) {
    btn.textContent = '🏠 回家做饭！';
    if (hint) {
      hint.textContent = '';
      hint.classList.remove('warn');
    }
    return;
  }
  if (makeable.length > 0) {
    clearSuggestedItems();
    btn.textContent = `🏠 回家做饭（可做 ${makeable.length} 道菜）`;
    if (hint) {
      hint.textContent = `已可做：${makeable
        .slice(0, 3)
        .map((r) => r.emoji)
        .join('')}`;
      hint.classList.remove('warn');
    }
  } else {
    btn.textContent = '🏠 回家做饭！';
    const suggestion = findClosestRecipeSuggestion();
    if (hint && suggestion) {
      const names = suggestion.missing
        .map((id) => getIngredient(id).emoji + getIngredient(id).name)
        .join('、');
      hint.textContent = suggestion.affordable
        ? `还差 ${names} 就能做${suggestion.recipe.name}`
        : '点购物车里的食材可退货换别的哦';
      hint.classList.add('warn');
    }
  }
}

// ===== NAVIGATE =====
function goHome() {
  if (cart.length === 0) return;
  const makeable = getMakeableRecipes();
  if (makeable.length === 0) {
    playSound('return');
    const suggestion = findClosestRecipeSuggestion();
    clearSuggestedItems();
    const hint = document.getElementById('shop-hint');
    if (suggestion && suggestion.affordable) {
      const names = suggestion.missing
        .map((id) => getIngredient(id).emoji + getIngredient(id).name)
        .join('、');
      if (hint) {
        hint.textContent = `💡 再买 ${names} 就能做 ${suggestion.recipe.emoji}${suggestion.recipe.name} 啦！`;
        hint.classList.add('warn');
        flashClass('shop-hint', 'pulse', 350);
      }
      if (typeof document.querySelector === 'function') {
        let firstEl = null;
        suggestion.missing.forEach((id) => {
          const el = document.querySelector(`.shop-item[data-id="${id}"]`);
          if (el) {
            el.classList.add('suggest-needed');
            if (!firstEl) firstEl = el;
          }
        });
        if (firstEl && typeof firstEl.scrollIntoView === 'function') {
          firstEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    } else if (hint) {
      hint.textContent = '💡 钱不够凑成菜啦，点购物车里的食材退货重选吧！';
      hint.classList.add('warn');
      flashClass('shop-hint', 'pulse', 350);
      flashClass('cart-area', 'bounce', 350);
    }
    return;
  }
  saveGameState(money, cart);
  persistCurrentOrder();
  playSound('bell');
  navigateTo('ride.html');
}

// ===== RECIPE BOOK =====
function openRecipeBook() {
  const list = document.getElementById('rb-list');
  list.innerHTML = '';
  RECIPES.forEach((recipe, rIdx) => {
    const hasAll = recipe.required.every((id) => cart.includes(id));
    const cost = recipe.required.reduce((s, id) => s + getIngredient(id).price, 0);
    const isTarget = rIdx === orderIdx % RECIPES.length;
    const card = document.createElement('div');
    card.className = 'rb-card' + (hasAll ? ' can-make' : '') + (isTarget ? ' is-order-target' : '');
    if (typeof card.setAttribute === 'function') {
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      card.setAttribute('aria-label', `设为目标菜谱：${recipe.name}`);
    }
    card.innerHTML = `
      <div class="rb-card-emoji">${recipe.emoji}</div>
      <div class="rb-card-info">
        <div class="rb-card-name">${recipe.name}${hasAll ? ' ✅' : ''}${isTarget ? ' <span class="rb-target-tag">当前目标</span>' : ''}</div>
        <div class="rb-card-row"><span class="label">必要:</span>${recipe.required
          .map((id) => {
            const ing = getIngredient(id);
            const has = cart.includes(id);
            return `<span class="rb-ing ${has ? 'has' : 'missing'}">${has ? '✅' : '⬜'}${ing.emoji}${ing.name}</span>`;
          })
          .join('')}</div>
        <div class="rb-card-row"><span class="label">可选:</span>${recipe.optional
          .map((id) => {
            const ing = getIngredient(id);
            return `<span class="rb-ing ${cart.includes(id) ? 'has' : 'missing'}">${ing.emoji}</span>`;
          })
          .join('')}</div>
        <div class="rb-card-cost">必要食材共 ${cost} 元 · 点一下设为采购目标</div>
      </div>`;
    const chooseTarget = () => {
      orderIdx = rIdx;
      persistCurrentOrder();
      renderOrderBanner();
      closeRecipeBook();
      playSound('sparkle');
      flashClass('order-banner', 'pulse', 350);
    };
    card.addEventListener('click', chooseTarget);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        chooseTarget();
      }
    });
    list.appendChild(card);
  });
  document.getElementById('recipe-book-overlay').classList.add('active');
  playSound('bell');
}

function closeRecipeBook() {
  document.getElementById('recipe-book-overlay').classList.remove('active');
}

// ===== UTILS =====
function flashClass(id, cls, ms) {
  const el = document.getElementById(id);
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
  setTimeout(() => el.classList.remove(cls), ms);
}

// ===== INIT =====
(function init() {
  if (localStorage.getItem('pcg_kitchen-back-to-shop')) {
    const state = loadGameState();
    money = state.money;
    cart = state.cart;
    if (cart.length === 0 && money < 3) {
      money = STARTING_MONEY;
    }
    const prevOrder = typeof loadKitchenOrder === 'function' ? loadKitchenOrder() : null;
    if (prevOrder) {
      const foundIdx = RECIPES.findIndex((r) => r.id === prevOrder.recipeId);
      if (foundIdx >= 0) orderIdx = foundIdx;
      const foundAnimal = ORDER_ANIMALS.find(
        ([emoji, name]) => emoji === prevOrder.animalEmoji && name === prevOrder.animalName,
      );
      if (foundAnimal) orderAnimal = foundAnimal;
    }
    localStorage.removeItem('pcg_kitchen-back-to-shop');
  }
  document.getElementById('wallet-amount').textContent = money;
  buildShelves();
  syncCartDOM();
  updateCartBadge();
  updateGoHomeBtn();

  document.getElementById('btn-go-home').addEventListener('click', goHome);
  const swapBtn = document.getElementById('btn-swap-order');
  if (swapBtn) {
    swapBtn.addEventListener('click', () => {
      orderIdx = (orderIdx + 1) % RECIPES.length;
      orderAnimal = ORDER_ANIMALS[(ORDER_ANIMALS.indexOf(orderAnimal) + 1) % ORDER_ANIMALS.length];
      playSound('bell');
      renderOrderBanner();
    });
  }
  document.getElementById('btn-recipe').addEventListener('click', openRecipeBook);
  document.getElementById('btn-rb-close').addEventListener('click', closeRecipeBook);
  document.getElementById('recipe-book-overlay').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeRecipeBook();
  });
  if (typeof document.addEventListener === 'function') {
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeRecipeBook();
    });
  }
})();
