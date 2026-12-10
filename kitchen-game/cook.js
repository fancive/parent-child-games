// ===== STATE =====
const state = loadGameState();
const cart = state.cart;
if (cart.length === 0) {
  window.location.replace('index.html');
}

const usedIngredients = new Set();
const STEP_EMOJI = { wash: '🫧', cut: '🔪', pot: '🍳', stir: '🔥', plate: '🍽️' };
const COOK_STYLES = {
  salad: {
    mode: 'mix',
    stepIcon: '🥣',
    potHint: '👆 把食材放进大木碗！',
    actionHint: '👆 点一点或划一划，拌匀沙拉！',
    vessel: '🥣',
    tool: '🥢',
    label: '搅拌进度',
    doneLabel: '🎉 拌好啦！',
    doneHint: '✅ 清爽沙拉拌好啦！',
    noFire: true,
  },
  bake: {
    mode: 'bake',
    stepIcon: '♨️',
    potHint: '👆 把食材摆到烤盘上！',
    actionHint: '👆 点一点烤盘，给小烤箱升温！',
    vessel: '♨️',
    tool: '🔥',
    label: '烘烤温度',
    doneLabel: '🔔 叮！香喷喷出炉啦！',
    doneHint: '✅ 金黄香脆出炉啦！',
    noFire: false,
  },
  stir: {
    mode: 'stir',
    stepIcon: '🔥',
    potHint: '👆 把食材放进锅里！',
    actionHint: '👆 点一点或左右划动，翻炒起来！',
    vessel: '🍳',
    tool: '🥄',
    label: '翻炒进度',
    doneLabel: '🎉 熟啦，好香！',
    doneHint: '✅ 烹饪完成！',
    noFire: false,
  },
};
const TASTERS = [
  { emoji: '🐻', name: '小熊', react: '啊呜！太好吃啦，比蜂蜜还香！💖' },
  { emoji: '🐰', name: '小兔', react: '咔嚓咔嚓！这是我吃过最棒的大餐！✨' },
  { emoji: '🐱', name: '小猫', react: '喵呜～鲜掉眉毛啦，小厨师真厉害！🌟' },
  { emoji: '🐶', name: '小狗', react: '汪汪！一口接一口停不下来！💛' },
  { emoji: '🐼', name: '熊猫', react: '太香啦！明天还要来你家吃饭！🎉' },
];
const COOKED_ALBUM_KEY = 'kitchen_cooked_v1';

function getCookStyle(r) {
  if (!r) return COOK_STYLES.stir;
  if (r.id === 'salad') return COOK_STYLES.salad;
  if (['pizza', 'burger', 'cheesyrice', 'butterchicken'].includes(r.id)) return COOK_STYLES.bake;
  return COOK_STYLES.stir;
}

function loadCookedAlbum() {
  const saved = loadState(COOKED_ALBUM_KEY, {});
  return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
}

function recordCookedRecipe(recipeId, stars) {
  const album = loadCookedAlbum();
  album[recipeId] = Math.max(Number(album[recipeId] || 0), stars);
  saveState(COOKED_ALBUM_KEY, album);
  return album;
}

let recipe = null;
let cookSession = 0;
let currentTaster = TASTERS[0];
let stepList = [];
let stepIdx = 0;
let stepIngs = []; // all ingredient ids for this cook
let washList = [],
  cutList = [];
let washedSet, cutIdx, chopCnt, potSet, stirProg, stirDir;
const CHOPS = 3;

function available() {
  return cart.filter((id) => !usedIngredients.has(id));
}

// ===== EVENTS =====
document.getElementById('btn-back-shop').addEventListener('click', () => {
  localStorage.setItem('pcg_kitchen-back-to-shop', '1');
  navigateTo('index.html');
});
document.getElementById('btn-change-dish').addEventListener('click', backToRecipes);
document.getElementById('btn-cook-again').addEventListener('click', () => {
  document.getElementById('celebration-overlay').classList.remove('active');
  recipe = null;
  backToRecipes();
});
document.getElementById('btn-restart').addEventListener('click', () => {
  clearGameState();
  navigateTo('index.html');
});

// ===== RECIPE SELECTION =====
function showRecipes() {
  document.getElementById('recipe-selection').style.display = '';
  document.getElementById('cooking-steps').style.display = 'none';
  const cards = document.getElementById('recipe-cards');
  cards.innerHTML = '';
  const avail = available();
  const album = loadCookedAlbum();
  const friendOrder = typeof loadKitchenOrder === 'function' ? loadKitchenOrder() : null;
  const albumEl = document.getElementById('cooked-album');
  if (albumEl) {
    const count = Object.keys(album).length;
    albumEl.textContent =
      count > 0
        ? `📖 拿手菜图鉴：已点亮 ${count} / ${RECIPES.length} 道菜`
        : '📖 做完菜会点亮你的小厨师图鉴哦！';
  }

  RECIPES.forEach((r, i) => {
    const hasAll = r.required.every((id) => avail.includes(id));
    const missing = r.required.filter((id) => !avail.includes(id));
    const bestStars = album[r.id] || 0;
    const isOrdered = friendOrder && friendOrder.recipeId === r.id;
    const card = document.createElement('div');
    card.className =
      'recipe-card ' + (hasAll ? 'available' : 'unavailable') + (isOrdered ? ' is-ordered' : '');
    card.style.animationDelay = i * 70 + 'ms';
    card.innerHTML = `
      ${isOrdered ? `<div class="rc-order-tag">${friendOrder.animalEmoji} ${friendOrder.animalName}点的菜！</div>` : ''}
      <div class="rc-emoji">${r.emoji}</div>
      <div class="rc-name">${r.name}${bestStars ? ` <span class="rc-badge">${'⭐'.repeat(bestStars)}</span>` : ''}</div>
      <div class="rc-ingredients">必要: ${r.required
        .map((id) => {
          const g = getIngredient(id);
          const h = avail.includes(id);
          return `<span style="opacity:${h ? 1 : 0.4}">${h ? '' : '❌'}${g.emoji}${g.name}</span>`;
        })
        .join(' ')}</div>
      <div class="rc-ingredients">可选: ${r.optional
        .map(
          (id) =>
            `<span style="opacity:${avail.includes(id) ? 1 : 0.4}">${getIngredient(id).emoji}</span>`,
        )
        .join('')}</div>
      ${!hasAll ? `<div class="rc-missing">缺少: ${missing.map((id) => getIngredient(id).name).join('、')}</div>` : ''}`;
    if (hasAll) card.addEventListener('click', () => selectRecipe(r));
    cards.appendChild(card);
  });
}

function backToRecipes() {
  cookSession += 1;
  recipe = null;
  showRecipes();
}

// ===== COOKING STEPS =====
function selectRecipe(r) {
  cookSession += 1;
  recipe = r;
  const avail = available();
  stepIngs = [...r.required, ...r.optional.filter((id) => avail.includes(id))];
  washList = stepIngs.filter((id) => getIngredient(id).wash);
  cutList = stepIngs.filter((id) => getIngredient(id).cut);

  stepList = [];
  if (washList.length) stepList.push('wash');
  if (cutList.length) stepList.push('cut');
  stepList.push('pot', 'stir', 'plate');

  stepIdx = 0;
  washedSet = new Set();
  cutIdx = 0;
  chopCnt = 0;
  potSet = new Set();
  stirProg = 0;
  stirDir = false;

  playSound('bell');
  document.getElementById('recipe-selection').style.display = 'none';
  document.getElementById('cooking-steps').style.display = 'flex';
  document.getElementById('cooking-dish-name').textContent = r.emoji + ' ' + r.name;
  renderStep();
}

function renderProgress() {
  const bar = document.getElementById('step-progress');
  bar.innerHTML = '';
  stepList.forEach((s, i) => {
    if (i) {
      const ln = document.createElement('div');
      ln.className = 'progress-line' + (i <= stepIdx ? ' done' : '');
      bar.appendChild(ln);
    }
    const d = document.createElement('div');
    d.className = 'progress-dot';
    if (i < stepIdx) d.classList.add('done');
    else if (i === stepIdx) d.classList.add('active');
    d.textContent = s === 'stir' ? getCookStyle(recipe).stepIcon : STEP_EMOJI[s];
    bar.appendChild(d);
  });
}

function renderStep() {
  renderProgress();
  const box = document.getElementById('step-content');
  const hint = document.getElementById('step-hint');
  box.innerHTML = '';
  const inner = document.createElement('div');
  inner.className = 'step-inner';
  box.appendChild(inner);

  const fn = {
    wash: renderWash,
    cut: renderCut,
    pot: renderPot,
    stir: renderStir,
    plate: renderPlate,
  };
  fn[stepList[stepIdx]](inner, hint);
}

function nextStep() {
  const dots = document.querySelectorAll('#step-progress .progress-dot');
  if (dots[stepIdx]) dots[stepIdx].classList.add('just-done');
  stepIdx++;
  if (stepIdx < stepList.length) {
    playSound('ding');
    renderStep();
  }
}

// ----- WASH -----
function renderWash(box, hint) {
  hint.textContent = '👆 点击食材洗一洗！';
  box.innerHTML = `
    <div class="wash-scene">
      <div class="sink">
        <div class="faucet">🚰</div>
        <div class="water-stream"></div>
        <span class="sink-item" id="sink-cur" style="opacity:0"></span>
      </div>
      <div class="wash-items" id="wash-items"></div>
    </div>`;
  const container = document.getElementById('wash-items');
  washList.forEach((id) => {
    const ing = getIngredient(id);
    const el = document.createElement('div');
    el.className = 'wash-item dirty';
    el.dataset.id = id;
    el.innerHTML = `<span class="wi-emoji">${ing.emoji}</span><span class="wi-name">${ing.name}</span>`;
    el.addEventListener(
      'click',
      debounceClick(() => doWash(id), 600),
    );
    container.appendChild(el);
  });
}

function doWash(id) {
  if (washedSet.has(id)) return;
  const el = document.querySelector(`.wash-item[data-id="${id}"]`);
  if (!el) return;
  playSound('splash');

  const cur = document.getElementById('sink-cur');
  cur.textContent = getIngredient(id).emoji;
  cur.style.opacity = '1';

  const sink = document.querySelector('.sink');
  for (let i = 0; i < 3; i++) {
    const s = document.createElement('span');
    s.className = 'sink-splash';
    s.textContent = '💧';
    s.style.left = 30 + Math.random() * 40 + '%';
    s.style.top = 20 + Math.random() * 30 + '%';
    sink.appendChild(s);
    setTimeout(() => s.remove(), 500);
  }

  el.classList.add('washing');
  const session = cookSession;
  setTimeout(() => {
    if (session !== cookSession) return;
    washedSet.add(id);
    el.classList.remove('washing', 'dirty');
    el.classList.add('washed');
    cur.style.opacity = '0';
    const left = washList.length - washedSet.size;
    const h = document.getElementById('step-hint');
    if (!left) {
      h.textContent = '✅ 全部洗好啦！';
      setTimeout(() => {
        if (session === cookSession) nextStep();
      }, 700);
    } else h.textContent = `👆 还有 ${left} 个要洗！`;
  }, 550);
}

// ----- CUT -----
function renderCut(box, hint) {
  cutIdx = 0;
  chopCnt = 0;
  hint.textContent = '👆 点击砧板切一切！';
  const first = getIngredient(cutList[0]);
  box.innerHTML = `
    <div class="cut-scene">
      <div class="cutting-board" id="board">
        <span class="board-item" id="board-item">${first.emoji}</span>
        <span class="knife" id="knife">🔪</span>
      </div>
      <div class="cut-counter" id="cut-counter">
        <span>切 ${first.name}：</span>
        ${Array.from({ length: CHOPS }, (_, i) => `<span class="chop-dot" id="cd-${i}"></span>`).join('')}
      </div>
      <div class="chopped-bowl" id="bowl">🥣 </div>
    </div>`;
  document.getElementById('board').addEventListener('click', debounceClick(doChop, 180));
}

function doChop() {
  if (cutIdx >= cutList.length) return;
  const knife = document.getElementById('knife');
  const item = document.getElementById('board-item');
  knife.classList.remove('chop');
  void knife.offsetWidth;
  knife.classList.add('chop');
  item.style.transform = 'scale(0.85)';
  setTimeout(() => (item.style.transform = ''), 90);
  playSound('chop');

  // Particles
  const board = document.getElementById('board');
  for (let i = 0; i < 2; i++) {
    const p = document.createElement('span');
    p.className = 'chop-fx';
    p.textContent = '✨';
    p.style.left = 40 + Math.random() * 20 + '%';
    p.style.top = 30 + Math.random() * 20 + '%';
    p.style.setProperty('--dx', Math.random() * 50 - 25 + 'px');
    p.style.setProperty('--dy', Math.random() * -35 - 10 + 'px');
    board.appendChild(p);
    setTimeout(() => p.remove(), 400);
  }

  chopCnt++;
  const dot = document.getElementById('cd-' + (chopCnt - 1));
  if (dot) dot.classList.add('filled');

  if (chopCnt >= CHOPS) {
    const ing = getIngredient(cutList[cutIdx]);
    const bowl = document.getElementById('bowl');
    const ci = document.createElement('span');
    ci.className = 'chopped-item';
    ci.textContent = ing.emoji;
    bowl.appendChild(ci);

    cutIdx++;
    chopCnt = 0;
    if (cutIdx >= cutList.length) {
      document.getElementById('step-hint').textContent = '✅ 全部切好啦！';
      const session = cookSession;
      setTimeout(() => {
        if (session === cookSession) nextStep();
      }, 700);
    } else {
      const next = getIngredient(cutList[cutIdx]);
      item.textContent = next.emoji;
      document.getElementById('cut-counter').innerHTML =
        `<span>切 ${next.name}：</span>` +
        Array.from({ length: CHOPS }, (_, i) => `<span class="chop-dot" id="cd-${i}"></span>`).join(
          '',
        );
      document.getElementById('step-hint').textContent =
        `👆 继续切 ${next.name}！(${cutIdx + 1}/${cutList.length})`;
    }
  }
}

// ----- POT -----
function renderPot(box, hint) {
  potSet = new Set();
  const style = getCookStyle(recipe);
  hint.textContent = style.potHint;
  const vessel = style.mode === 'stir' ? recipe.pot : style.vessel;
  box.innerHTML = `
    <div class="pot-scene">
      <div class="stove ${style.noFire ? 'no-fire' : ''}">
        <span class="stove-pot">${vessel}</span>
        ${style.noFire ? '' : '<div class="stove-fire"><span>🔥</span><span>🔥</span><span>🔥</span></div>'}
        <div class="pot-steam" id="pot-steam"></div>
        <div class="pot-contents" id="pot-contents"></div>
      </div>
      <div class="pot-items" id="pot-items"></div>
    </div>`;
  const container = document.getElementById('pot-items');
  stepIngs.forEach((id) => {
    const ing = getIngredient(id);
    const el = document.createElement('div');
    el.className = 'pot-item';
    el.dataset.id = id;
    el.innerHTML = `<span class="pi-emoji">${ing.emoji}</span><span class="pi-name">${ing.name}</span>`;
    el.addEventListener(
      'click',
      debounceClick(() => doPot(id), 450),
    );
    container.appendChild(el);
  });
}

function doPot(id) {
  if (potSet.has(id)) return;
  const el = document.querySelector(`.pot-item[data-id="${id}"]`);
  if (!el) return;
  const style = getCookStyle(recipe);
  el.classList.add('flying');
  playSound('plop');
  const session = cookSession;
  setTimeout(() => {
    if (session !== cookSession) return;
    potSet.add(id);
    el.classList.remove('flying');
    el.classList.add('added');
    const pc = document.getElementById('pot-contents');
    const s = document.createElement('span');
    s.textContent = getIngredient(id).emoji;
    pc.appendChild(s);
    if (!style.noFire) playSound('sizzle');
    if (potSet.size >= 2 && !style.noFire) {
      const steam = document.getElementById('pot-steam');
      if (!steam.children.length) steam.innerHTML = '<span>💨</span><span>💨</span><span>💨</span>';
    }
    const left = stepIngs.length - potSet.size;
    const h = document.getElementById('step-hint');
    if (!left) {
      h.textContent = '✅ 全部放进去啦！';
      setTimeout(() => {
        if (session === cookSession) nextStep();
      }, 700);
    } else h.textContent = `👆 还有 ${left} 个食材！`;
  }, 380);
}

// ----- STIR / MIX / BAKE -----
function renderStir(box, hint) {
  stirProg = 0;
  stirDir = false;
  const style = getCookStyle(recipe);
  hint.textContent = style.actionHint;
  const vessel = style.mode === 'stir' ? recipe.pot : style.vessel;
  box.innerHTML = `
    <div class="stir-scene mode-${style.mode}">
      <div class="stir-pot" id="stir-pot">
        <span class="stir-pot-emoji">${vessel}</span>
        <span class="stir-spatula" id="spatula">${style.tool}</span>
        ${style.noFire ? '' : '<div class="stir-fire small" id="stir-fire"><span>🔥</span><span>🔥</span><span>🔥</span><span>🔥</span><span>🔥</span></div>'}
        <div class="stir-steam" id="stir-steam">
          ${style.noFire ? '' : '<span style="font-size:1.1rem;animation:steam-rise 1s ease-in-out infinite">💨</span><span style="font-size:0.9rem;animation:steam-rise 1s ease-in-out infinite .3s">💨</span>'}
        </div>
      </div>
      <div class="stir-label" id="stir-label">${style.label}</div>
      <div class="progress-bar"><div class="progress-fill" id="stir-fill"></div></div>
    </div>`;
  const potEl = document.getElementById('stir-pot');
  potEl.addEventListener('click', doStir);
  let lastSwipe = 0;
  potEl.addEventListener('pointermove', (e) => {
    if (e.buttons === 0 && e.pointerType === 'mouse') return;
    const now = performance.now();
    if (now - lastSwipe > 210) {
      lastSwipe = now;
      doStir();
    }
  });
}

function doStir() {
  if (stirProg >= 100) return;
  const style = getCookStyle(recipe);
  stirProg = Math.min(stirProg + 10, 100);
  vibrate(12);

  stirDir = !stirDir;
  const spatula = document.getElementById('spatula');
  if (spatula) spatula.className = 'stir-spatula ' + (stirDir ? 'left' : 'right');
  const pot = document.getElementById('stir-pot');
  pot.classList.add('stirring');
  setTimeout(() => pot.classList.remove('stirring'), 200);

  const fire = document.getElementById('stir-fire');
  if (fire) {
    if (stirProg > 60) fire.className = 'stir-fire big';
    else if (stirProg > 30) fire.className = 'stir-fire medium';
  }

  if (!style.noFire && stirProg > 50) {
    document.getElementById('stir-steam').innerHTML = `
      <span style="font-size:1.4rem;animation:steam-rise .7s ease-in-out infinite">💨</span>
      <span style="font-size:1.2rem;animation:steam-rise .7s ease-in-out infinite .2s">💨</span>
      <span style="font-size:1rem;animation:steam-rise .7s ease-in-out infinite .4s">💨</span>`;
  }

  document.getElementById('stir-fill').style.width = stirProg + '%';
  if (style.mode === 'mix') playSound('note', Math.floor(stirProg / 10));
  else if (style.mode === 'bake') playSound('note', Math.floor(stirProg / 10));
  else if (stirProg % 20 === 0) playSound('sizzle');
  else playSound('pop', Math.floor(stirProg / 15));

  const h = document.getElementById('step-hint');
  if (stirProg < 40) h.textContent = style.actionHint;
  else if (stirProg < 80)
    h.textContent = style.noFire ? '🥗 拌得越来越均匀啦！' : '🔥 好香啊！继续！';
  else if (stirProg < 100) h.textContent = '✨ 马上就好啦！';

  if (stirProg >= 100) {
    h.textContent = style.doneHint;
    document.getElementById('stir-label').textContent = style.doneLabel;
    playSound(style.mode === 'bake' ? 'ding' : 'fanfare');
    const session = cookSession;
    setTimeout(() => {
      if (session === cookSession) nextStep();
    }, 850);
  }
}

// ----- PLATE -----
function renderPlate(box, hint) {
  let garnishes = 0;
  let served = false;
  const garnishIcons = [
    ['🌿', '撒香叶'],
    ['✨', '撒星光'],
    ['🚩', '插小旗'],
  ];
  hint.textContent = '🍽️ 给美食加上点缀，再端上桌吧！';
  box.innerHTML = `
    <div class="plate-scene">
      <div class="plate" id="plate-stage">
        <span class="plate-dish">${recipe.emoji}</span>
        <div class="plate-garnishes" id="plate-garnishes"></div>
        <div class="plate-sparkles">
          <span class="plate-sparkle" style="top:0;left:10%">✨</span>
          <span class="plate-sparkle" style="top:5%;right:15%;animation-delay:.3s">✨</span>
          <span class="plate-sparkle" style="bottom:10%;left:5%;animation-delay:.6s">⭐</span>
          <span class="plate-sparkle" style="bottom:5%;right:10%;animation-delay:.9s">✨</span>
        </div>
      </div>
      <div class="garnish-bar" id="garnish-bar">
        ${garnishIcons
          .map(
            ([icon, text], idx) =>
              `<button class="btn btn-secondary garnish-btn" type="button" data-g="${idx}">${icon} ${text}</button>`,
          )
          .join('')}
      </div>
      <button class="btn btn-primary serve-btn" id="btn-serve-dish" type="button">🔔 端上桌请大家吃！</button>
    </div>`;

  stepIngs.forEach((id) => usedIngredients.add(id));
  saveGameState(state.money, available());

  const finishServe = () => {
    if (served) return;
    served = true;
    playSound('victory');
    showCelebration();
  };

  box.querySelectorAll('.garnish-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.disabled) return;
      btn.disabled = true;
      const idx = Number(btn.dataset.g);
      const badge = document.createElement('span');
      badge.className = `plate-garnish g-${idx}`;
      badge.textContent = garnishIcons[idx][0];
      document.getElementById('plate-garnishes').appendChild(badge);
      garnishes += 1;
      playSound('note', garnishes + 5);
      if (garnishes === garnishIcons.length) {
        hint.textContent = '✨ 摆盘太漂亮啦！正在端上桌...';
        const session = cookSession;
        setTimeout(() => {
          if (session === cookSession) finishServe();
        }, 650);
      }
    });
  });

  document.getElementById('btn-serve-dish').addEventListener('click', finishServe);
}

// ===== CELEBRATION =====
function showCelebration() {
  document.getElementById('celeb-dish').textContent = recipe.emoji;
  const optUsed = stepIngs.filter((id) => recipe.optional.includes(id)).length;
  const stars = Math.min(optUsed + 1, 3);
  recordCookedRecipe(recipe.id, stars);

  const friendOrder = typeof loadKitchenOrder === 'function' ? loadKitchenOrder() : null;
  const matchedOrder = friendOrder && friendOrder.recipeId === recipe.id;
  if (matchedOrder) {
    currentTaster = {
      emoji: friendOrder.animalEmoji,
      name: friendOrder.animalName,
      react: `哇！正是我最想吃的${recipe.name}，太幸福啦！💖`,
    };
  } else {
    currentTaster = TASTERS[Math.floor(Math.random() * TASTERS.length)];
  }
  const animalEl = document.getElementById('taster-animal');
  const bubbleEl = document.getElementById('taster-bubble');
  const tasteBtn = document.getElementById('btn-taste');
  if (animalEl) {
    animalEl.textContent = currentTaster.emoji;
    animalEl.classList.remove('eating');
  }
  if (bubbleEl) {
    bubbleEl.textContent = matchedOrder
      ? `${currentTaster.name}开心跑来：我点的${recipe.name}做好啦！`
      : `${currentTaster.name}闻到香味跑来啦！`;
  }
  if (tasteBtn) {
    tasteBtn.hidden = false;
    tasteBtn.onclick = () => {
      playSound('sparkle');
      if (animalEl) animalEl.classList.add('eating');
      if (bubbleEl) bubbleEl.textContent = currentTaster.react;
      tasteBtn.hidden = true;
      showConfetti(document.body, 28);
    };
  }

  document.getElementById('celeb-title').textContent = ['不错哦！', '太棒了！', '完美大厨！'][
    stars - 1
  ];
  document.getElementById('celeb-msg').textContent = [
    `你做了一道${recipe.name}！`,
    `好厉害！你的${recipe.name}真好看！`,
    `哇！最棒的小厨师！${recipe.name}一定超好吃！`,
  ][stars - 1];
  document.getElementById('celeb-stars').textContent = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);

  const avail = available();
  document.getElementById('btn-cook-again').style.display = RECIPES.some((r) =>
    r.required.every((id) => avail.includes(id)),
  )
    ? ''
    : 'none';

  document.getElementById('celebration-overlay').classList.add('active');
  showConfetti(document.body, 40);
}

// ===== INIT =====
showRecipes();
