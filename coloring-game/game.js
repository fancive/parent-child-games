/* global ColoringBook */
(() => {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.querySelector('#drawing');
  const status = document.querySelector('#save-status');
  const colors = [
    ['珊瑚红', '#ef6b70'],
    ['橘子橙', '#f5a34d'],
    ['太阳黄', '#f5d65b'],
    ['嫩芽绿', '#a5cc65'],
    ['森林绿', '#55a888'],
    ['天空蓝', '#79c8e6'],
    ['海洋蓝', '#628edd'],
    ['葡萄紫', '#a28ad2'],
    ['樱花粉', '#f2b6cf'],
    ['可可棕', '#ad8064'],
    ['石墨灰', '#52616b'],
    ['云朵白', '#ffffff'],
  ];
  const pages = [
    ['garden', '🌷', '小花园', '花园里的好朋友'],
    ['cat', '🐱', '小猫咪', '小猫的午后时光'],
    ['rocket', '🚀', '小火箭', '去星星家做客'],
    ['dinosaur', '🦕', '小恐龙', '小恐龙去散步'],
    ['ocean', '🐠', '海底世界', '海底朋友游呀游'],
    ['castle', '🏰', '童话城堡', '欢迎来到彩虹城堡'],
    ['blank', '✏️', '自由画', '这里装着你的想象'],
  ];
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem('pcg-coloring-v1') || '{}');
  } catch {
    status.textContent = '暂时无法读取作品，可以继续画';
  }
  const book = new ColoringBook(saved);
  let pageId = 'garden';
  let color = colors[0][1];
  let tool = 'fill';
  let active = null;
  let rainbowMode = false;
  let rainbowStep = 0;
  const RAINBOW_HEXES = [
    '#ef6b70',
    '#f5a34d',
    '#f5d65b',
    '#a5cc65',
    '#79c8e6',
    '#a28ad2',
    '#f2b6cf',
  ];
  const PARENT_PROMPTS = [
    '💡 亲子合作：爸爸妈妈涂左边，宝贝涂右边！',
    '💡 色彩小挑战：试试只用 3 种颜色完成这幅画！',
    '💡 故事时间：把天空或背景涂成夜晚，猜猜小伙伴在干嘛？',
    '💡 创意大变身：给主角换上现实里没见过的奇幻颜色吧！',
    '💡 自由加画：切到「✎ 自由画」，给画里添上一位新朋友！',
  ];
  let promptIndex = -1;
  const bgLabels = {
    garden: '天空',
    cat: '小房间',
    rocket: '太空',
    dinosaur: '天空',
    ocean: '大海',
    castle: '天空',
  };
  let detailsLayer = null;
  let activeSvgTarget = svg;
  let activeSceneId = pageId;
  let activeInteractive = true;
  function element(tag, attrs = {}) {
    const node = document.createElementNS(ns, tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    return node;
  }
  function bindRegion(node, id, name) {
    node.dataset.region = id;
    node.setAttribute('tabindex', '0');
    node.setAttribute('role', 'button');
    node.setAttribute('aria-label', name);
    node.addEventListener('click', () => fill(id));
    node.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        fill(id);
      }
    });
  }
  function shape(tag, attrs, id, name) {
    const node = element(tag, {
      stroke: '#52616b',
      'stroke-width': 4,
      'stroke-linejoin': 'round',
      fill: id ? book.pages[activeSceneId].fills[id] || '#ffffff' : 'none',
      ...attrs,
    });
    if (id && activeInteractive) bindRegion(node, id, name);
    activeSvgTarget.append(node);
  }
  function detail(tag, attrs) {
    const node = element(tag, {
      stroke: '#52616b',
      'stroke-width': 4,
      'stroke-linejoin': 'round',
      fill: 'none',
      ...attrs,
    });
    (detailsLayer || activeSvgTarget).append(node);
  }
  function eye(cx, cy, r) {
    detail('circle', { cx, cy, r, fill: '#52616b', stroke: 'none' });
    detail('circle', {
      cx: cx - r * 0.3,
      cy: cy - r * 0.3,
      r: Math.max(2, r * 0.34),
      fill: '#ffffff',
      stroke: 'none',
    });
  }
  function nextActiveColor() {
    if (!rainbowMode) return color;
    const hex = RAINBOW_HEXES[rainbowStep % RAINBOW_HEXES.length];
    rainbowStep += 1;
    return hex;
  }
  const celebratedPages = new Set();
  function checkSceneCompletion() {
    if (pageId === 'blank' || celebratedPages.has(pageId)) return;
    const regions = Array.from(svg.querySelectorAll('[data-region]')).filter(
      (n) => n.dataset.region !== 'bg',
    );
    if (!regions.length) return;
    const allFilled = regions.every((n) => {
      const val = book.pages[pageId].fills[n.dataset.region];
      return val && val.toLowerCase() !== '#ffffff';
    });
    if (allFilled) {
      celebratedPages.add(pageId);
      playSound('sparkle');
      document.querySelector('#hint').textContent =
        '✨ 太棒啦！所有小伙伴都穿上漂亮颜色啦，点「✨ 展示作品」裱进画框看看吧！';
    }
  }
  function fill(id) {
    if (tool === 'brush') return;
    const fillHex = tool === 'erase' ? '#ffffff' : nextActiveColor();
    if (
      book.change(pageId, (p) => {
        p.fills[id] = fillHex;
      })
    ) {
      const target = svg.querySelector(`[data-region="${id}"]`);
      if (target) {
        target.setAttribute('fill', book.pages[pageId].fills[id]);
        target.classList.remove('just-filled');
        void target.getBoundingClientRect();
        target.classList.add('just-filled');
      }
      if (tool === 'erase') {
        playSound('return');
      } else {
        const filledCount = Object.values(book.pages[pageId].fills).filter(
          (v) => v && v.toLowerCase() !== '#ffffff',
        ).length;
        playSound('pop', filledCount);
      }
      save();
      updatePageBadges();
      if (tool !== 'erase') checkSceneCompletion();
    }
  }
  function renderSceneInto(targetSvg, targetPageId, interactive) {
    activeSvgTarget = targetSvg;
    activeSceneId = targetPageId;
    activeInteractive = interactive;
    const bgRect = element('rect', {
      width: 720,
      height: 520,
      fill: bgLabels[targetPageId] ? book.pages[targetPageId].fills.bg || '#ffffff' : '#ffffff',
    });
    if (bgLabels[targetPageId] && interactive) bindRegion(bgRect, 'bg', bgLabels[targetPageId]);
    targetSvg.replaceChildren(bgRect);
    detailsLayer = element('g', {
      ...(interactive ? { id: 'details' } : {}),
      'pointer-events': 'none',
    });
    if (targetPageId === 'garden') {
      shape(
        'path',
        { d: 'M35 438 Q180 357 340 435 Q535 364 685 440 L685 495 L35 495 Z' },
        'grass',
        '草地',
      );
      shape('circle', { cx: 591, cy: 96, r: 46 }, 'sun', '太阳');
      shape(
        'path',
        {
          d: 'M73 107 C48 73 87 42 116 61 C131 17 190 34 193 67 C247 54 265 114 223 127 L93 127 Q73 127 73 107Z',
        },
        'cloud',
        '云朵',
      );
      shape('path', { d: 'M258 420 L258 266 M462 419 L462 245' });
      shape('path', { d: 'M256 363 Q174 359 174 306 Q255 306 256 363Z' }, 'leaf-left', '左边叶子');
      shape('path', { d: 'M463 343 Q544 338 544 291 Q466 287 463 343Z' }, 'leaf-right', '右边叶子');
      for (const [x, y, prefix] of [
        [258, 233, 'flower'],
        [462, 221, 'little'],
      ]) {
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          shape(
            'ellipse',
            { cx: x + Math.sin(a) * 43, cy: y + Math.cos(a) * 43, rx: 29, ry: 31 },
            `${prefix}-${i}`,
            `花瓣 ${i + 1}`,
          );
        }
        shape('circle', { cx: x, cy: y, r: 30 }, `${prefix}-center`, '花心');
        detail('path', { d: `M${x - 12} ${y + 6} Q${x} ${y + 20} ${x + 12} ${y + 6}` });
      }
    } else if (targetPageId === 'cat') {
      shape('ellipse', { cx: 360, cy: 454, rx: 215, ry: 35 }, 'rug', '小地毯');
      shape(
        'path',
        { d: 'M433 393 C580 447 586 298 539 308 C498 321 558 362 438 357 Z' },
        'tail',
        '猫尾巴',
      );
      shape('ellipse', { cx: 356, cy: 348, rx: 103, ry: 112 }, 'body', '猫咪身体');
      shape(
        'path',
        {
          d: 'M245 201 L240 83 L321 143 Q357 130 391 143 L475 83 L466 208 C510 349 207 344 245 201Z',
        },
        'head',
        '猫咪脑袋',
      );
      shape('path', { d: 'M259 116 L267 185 L303 155 Z' }, 'ear-left', '左耳朵');
      shape('path', { d: 'M455 116 L444 185 L409 155 Z' }, 'ear-right', '右耳朵');
      shape('ellipse', { cx: 319, cy: 432, rx: 40, ry: 24 }, 'paw-left', '左爪爪');
      shape('ellipse', { cx: 399, cy: 432, rx: 40, ry: 24 }, 'paw-right', '右爪爪');
      detail('path', {
        d: 'M300 235 Q314 212 328 235 M387 235 Q401 212 415 235 M345 259 L367 259 L356 270Z M356 270 Q339 289 327 271 M356 270 Q373 289 386 271 M287 255 L219 242 M287 270 L215 277 M426 255 L492 242 M426 270 L495 277',
      });
      shape('circle', { cx: 159, cy: 389, r: 37 }, 'ball', '毛线球');
      detail('path', { d: 'M139 358 Q187 383 151 425 M124 386 Q160 366 190 398' });
    } else if (targetPageId === 'rocket') {
      shape(
        'ellipse',
        { cx: 140, cy: 140, rx: 91, ry: 21, transform: 'rotate(-25 140 140)' },
        'ring',
        '行星光环',
      );
      shape('circle', { cx: 140, cy: 140, r: 59 }, 'planet', '小行星');
      detail('path', {
        d: 'M86 165 Q148 164 194 115',
        'stroke-linecap': 'round',
      });
      shape('path', { d: 'M310 353 Q293 430 359 485 Q423 430 407 353Z' }, 'flame', '火箭火焰');
      shape('path', { d: 'M308 269 Q235 298 241 389 L313 358Z' }, 'fin-left', '左翅膀');
      shape('path', { d: 'M410 269 Q482 298 477 389 L407 358Z' }, 'fin-right', '右翅膀');
      shape('path', { d: 'M303 350 Q275 171 360 64 Q445 171 417 350Z' }, 'ship', '火箭船身');
      shape('path', { d: 'M310 156 Q324 107 360 64 Q397 109 410 156Z' }, 'nose', '火箭尖尖');
      shape('circle', { cx: 360, cy: 222, r: 39 }, 'window', '圆圆窗户');
      for (const [x, y, id] of [
        [572, 89, 'star-one'],
        [565, 300, 'star-two'],
        [141, 353, 'star-three'],
      ])
        shape(
          'path',
          { d: `M${x} ${y - 30} l9 20 23 3 -17 16 4 23 -19 -11 -20 11 4 -23 -17 -16 24 -3Z` },
          id,
          '小星星',
        );
    } else if (targetPageId === 'dinosaur') {
      shape('ellipse', { cx: 360, cy: 467, rx: 310, ry: 31 }, 'dinosaur-grass', '恐龙脚下的草地');
      shape(
        'path',
        { d: 'M240 342 Q119 291 67 359 Q142 347 264 402Z' },
        'dinosaur-tail',
        '恐龙尾巴',
      );
      shape('ellipse', { cx: 342, cy: 342, rx: 139, ry: 94 }, 'dinosaur-body', '恐龙身体');
      shape(
        'path',
        { d: 'M431 342 Q437 221 510 193 L565 253 Q493 283 481 381Z' },
        'dinosaur-neck',
        '恐龙脖子',
      );
      shape('ellipse', { cx: 548, cy: 203, rx: 82, ry: 65 }, 'dinosaur-head', '恐龙脑袋');
      shape('ellipse', { cx: 365, cy: 359, rx: 76, ry: 49 }, 'dinosaur-belly', '恐龙肚皮');
      shape('path', { d: 'M271 405 L268 470 L326 470 L334 416Z' }, 'dinosaur-leg-left', '恐龙左腿');
      shape(
        'path',
        { d: 'M407 411 L414 470 L472 470 L465 387Z' },
        'dinosaur-leg-right',
        '恐龙右腿',
      );
      for (const [x, y, id] of [
        [274, 282, 'dinosaur-spot-one'],
        [345, 310, 'dinosaur-spot-two'],
        [415, 278, 'dinosaur-spot-three'],
      ])
        shape('circle', { cx: x, cy: y, r: 22 }, id, '恐龙身上的圆点');
      for (const [x, y, id] of [
        [249, 258, 'dinosaur-plate-one'],
        [321, 233, 'dinosaur-plate-two'],
        [394, 247, 'dinosaur-plate-three'],
      ])
        shape(
          'path',
          { d: `M${x - 28} ${y + 26} L${x} ${y - 28} L${x + 30} ${y + 25}Z` },
          id,
          '恐龙背上的小尖角',
        );
      eye(576, 187, 8);
      detail('path', { d: 'M555 225 Q583 243 608 219', 'stroke-linecap': 'round' });
      shape('circle', { cx: 114, cy: 100, r: 43 }, 'dinosaur-sun', '太阳');
    } else if (targetPageId === 'ocean') {
      shape(
        'path',
        {
          d: 'M26 415 Q115 367 202 419 Q290 365 379 419 Q473 362 566 419 Q630 386 694 413 L694 497 L26 497Z',
        },
        'seabed',
        '海底沙滩',
      );
      shape('ellipse', { cx: 361, cy: 251, rx: 136, ry: 82 }, 'fish', '大鱼身体');
      shape('path', { d: 'M231 252 L119 170 Q132 252 119 335Z' }, 'fish-tail', '大鱼尾巴');
      shape('path', { d: 'M333 173 Q378 100 421 185Z' }, 'fish-fin-top', '大鱼上面的鱼鳍');
      shape('path', { d: 'M341 328 Q385 382 418 318Z' }, 'fish-fin-bottom', '大鱼下面的鱼鳍');
      shape('path', { d: 'M420 246 Q481 203 493 257 Q453 286 420 275Z' }, 'fish-face', '大鱼脸蛋');
      eye(457, 240, 9);
      detail('path', { d: 'M468 274 Q488 286 503 269', 'stroke-linecap': 'round' });
      for (const [x, y, r, id] of [
        [552, 185, 24, 'bubble-one'],
        [596, 125, 15, 'bubble-two'],
        [627, 78, 9, 'bubble-three'],
      ])
        shape('circle', { cx: x, cy: y, r }, id, '圆圆的泡泡');
      shape('path', { d: 'M82 450 Q51 391 91 341 Q129 398 104 456Z' }, 'seaweed-left', '左边海草');
      shape(
        'path',
        { d: 'M586 456 Q552 387 593 332 Q637 393 611 458Z' },
        'seaweed-right',
        '右边海草',
      );
      shape('path', { d: 'M493 454 Q523 391 553 454Z' }, 'shell', '小贝壳');
      detail('path', { d: 'M507 441 L523 405 L539 442 M523 405 L523 454' });
    } else if (targetPageId === 'castle') {
      shape(
        'path',
        {
          d: 'M62 430 A298 298 0 0 1 658 430 L626 430 A266 266 0 0 0 94 430 Z',
        },
        'castle-rainbow-1',
        '彩虹外圈',
      );
      shape(
        'path',
        {
          d: 'M94 430 A266 266 0 0 1 626 430 L594 430 A234 234 0 0 0 126 430 Z',
        },
        'castle-rainbow-2',
        '彩虹中圈',
      );
      shape(
        'path',
        {
          d: 'M126 430 A234 234 0 0 1 594 430 L562 430 A202 202 0 0 0 158 430 Z',
        },
        'castle-rainbow-3',
        '彩虹内圈',
      );
      shape(
        'path',
        { d: 'M34 441 Q182 389 337 435 Q527 380 686 440 L686 497 L34 497Z' },
        'castle-grass',
        '城堡前的草地',
      );
      shape('rect', { x: 255, y: 206, width: 211, height: 250 }, 'castle-center', '城堡大厅');
      shape('rect', { x: 135, y: 254, width: 127, height: 202 }, 'castle-left', '左边塔楼');
      shape('rect', { x: 459, y: 254, width: 127, height: 202 }, 'castle-right', '右边塔楼');
      shape('path', { d: 'M118 258 L198 141 L279 258Z' }, 'castle-roof-left', '左边屋顶');
      shape('path', { d: 'M442 258 L522 141 L603 258Z' }, 'castle-roof-right', '右边屋顶');
      shape('path', { d: 'M237 211 L360 73 L483 211Z' }, 'castle-roof-center', '中间屋顶');
      shape('path', { d: 'M360 73 L360 29 L430 51 L360 73Z' }, 'castle-flag', '城堡旗子');
      shape(
        'path',
        { d: 'M319 456 L319 377 Q360 329 401 377 L401 456Z' },
        'castle-door',
        '城堡大门',
      );
      for (const [x, y, id, name] of [
        [198, 326, 'castle-window-left', '左边窗户'],
        [360, 273, 'castle-window-center', '中间窗户'],
        [522, 326, 'castle-window-right', '右边窗户'],
      ])
        shape('circle', { cx: x, cy: y, r: 25 }, id, name);
      shape(
        'path',
        {
          d: 'M73 136 C42 99 85 65 118 88 C135 43 192 60 196 96 C245 83 269 139 228 154 L94 154 Q73 154 73 136Z',
        },
        'castle-cloud',
        '云朵',
      );
      shape('circle', { cx: 611, cy: 91, r: 40 }, 'castle-sun', '太阳');
    }
    const strokes = element('g', {
      ...(interactive ? { id: 'strokes' } : {}),
      'pointer-events': 'none',
      ...(bgLabels[targetPageId] ? { 'stroke-opacity': '0.88' } : {}),
    });
    for (const stroke of book.pages[targetPageId].strokes) strokes.append(strokeNode(stroke));
    targetSvg.append(strokes, detailsLayer);
    activeSvgTarget = svg;
    activeSceneId = pageId;
    activeInteractive = true;
  }
  function render() {
    renderSceneInto(svg, pageId, true);
    updateButtons();
  }
  function strokeNode(s) {
    return element('path', {
      d: s.d,
      stroke: s.color,
      'stroke-width': s.width,
      fill: 'none',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    });
  }
  function updateButtons() {
    document.querySelector('#undo').disabled = !book.histories[pageId].length;
    document.querySelector('#redo').disabled = !book.futures[pageId].length;
  }
  function hasArtwork(id) {
    const p = book.pages[id];
    if (!p) return false;
    return (
      p.strokes.length > 0 ||
      Object.values(p.fills).some((hex) => hex && hex.toLowerCase() !== '#ffffff')
    );
  }
  function updatePageBadges() {
    document.querySelectorAll('#pages button').forEach((btn, idx) => {
      const id = pages[idx]?.[0];
      const drawn = Boolean(id && hasArtwork(id));
      btn.classList.toggle('has-art', drawn);
      if (drawn) btn.setAttribute('aria-description', '已有作品');
      else btn.removeAttribute('aria-description');
    });
  }
  function save() {
    updateButtons();
    updatePageBadges();
    try {
      localStorage.setItem('pcg-coloring-v1', JSON.stringify(book.pages));
      status.textContent = '✓ 已自动保存';
    } catch {
      status.textContent = '保存空间不足，请点“保存图片”留住作品';
    }
  }
  function selectTool(next) {
    finish();
    tool = next;
    document
      .querySelectorAll('[data-tool]')
      .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tool === tool)));
    document.querySelector('#hint').textContent =
      tool === 'fill'
        ? '先选一支蜡笔，再点点画里的空白，颜色就住进去啦。'
        : tool === 'brush'
          ? '按住画纸画一画，试试画出自己的小故事。'
          : '点图案擦掉颜色；点画过的线，可以擦掉整笔。';
    svg.style.cursor = tool === 'brush' ? 'crosshair' : 'pointer';
    svg
      .querySelector('#strokes')
      .setAttribute('pointer-events', tool === 'erase' ? 'stroke' : 'none');
  }
  function point(e) {
    const ctm = svg.getScreenCTM();
    if (!ctm) return '360.0 260.0';
    const p = svg.createSVGPoint();
    p.x = e.clientX;
    p.y = e.clientY;
    const result = p.matrixTransform(ctm.inverse());
    return `${Math.max(0, Math.min(720, result.x)).toFixed(1)} ${Math.max(0, Math.min(520, result.y)).toFixed(1)}`;
  }
  svg.addEventListener('pointerdown', (e) => {
    if (active || (e.pointerType === 'mouse' && e.button !== 0)) return;
    if (tool === 'erase' && e.target.parentNode?.id === 'strokes') {
      const index = Array.from(e.target.parentNode.children).indexOf(e.target);
      book.change(pageId, (p) => p.strokes.splice(index, 1));
      playSound('return');
      render();
      selectTool(tool);
      save();
      return;
    }
    if (tool !== 'brush') return;
    e.preventDefault();
    svg.setPointerCapture(e.pointerId);
    const pos = point(e);
    const strokeColor = nextActiveColor();
    const stroke = {
      color: strokeColor,
      width: Number(document.querySelector('#size').value),
      d: `M${pos} L${pos}`,
    };
    active = { id: e.pointerId, stroke, node: strokeNode(stroke) };
    svg.querySelector('#strokes').append(active.node);
  });
  svg.addEventListener('pointermove', (e) => {
    if (!active || active.id !== e.pointerId) return;
    if (active.stroke.d.length >= 99000) {
      finish();
      return;
    }
    active.stroke.d += ` L${point(e)}`;
    active.node.setAttribute('d', active.stroke.d);
  });
  function finish(e) {
    if (!active || (e && e.pointerId !== active.id)) return;
    const completed = active;
    active = null;
    book.change(pageId, (p) => {
      p.strokes.push(completed.stroke);
    });
    if (svg.hasPointerCapture(completed.id)) svg.releasePointerCapture(completed.id);
    save();
  }
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((name) =>
    svg.addEventListener(name, finish),
  );
  window.addEventListener('pagehide', () => finish());
  for (const [id, emoji, label, title] of pages) {
    const button = document.createElement('button');
    button.innerHTML = `<span aria-hidden="true">${emoji}</span>${label}`;
    button.setAttribute('aria-label', label);
    button.setAttribute('aria-pressed', String(id === pageId));
    button.addEventListener('click', () => {
      finish();
      pageId = id;
      playSound('bell');
      document
        .querySelectorAll('#pages button')
        .forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
      document.querySelector('#page-title').textContent = title;
      render();
      selectTool(id === 'blank' ? 'brush' : 'fill');
    });
    document.querySelector('#pages').append(button);
  }
  colors.forEach(([name, hex], idx) => {
    const button = document.createElement('button');
    button.style.setProperty('--color', hex);
    button.setAttribute('aria-label', name);
    button.setAttribute('aria-pressed', String(hex === color));
    button.addEventListener('click', () => {
      color = hex;
      rainbowMode = false;
      const rb = document.querySelector('#rainbow-btn');
      if (rb) rb.setAttribute('aria-pressed', 'false');
      playSound('note', idx);
      document
        .querySelectorAll('#colors button')
        .forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
      document.querySelector('#color-name').textContent = `正在用：${name}`;
      if (tool === 'erase') selectTool(pageId === 'blank' ? 'brush' : 'fill');
    });
    document.querySelector('#colors').append(button);
  });
  document
    .querySelectorAll('[data-tool]')
    .forEach((b) => b.addEventListener('click', () => selectTool(b.dataset.tool)));
  for (const action of ['undo', 'redo'])
    document.querySelector(`#${action}`).addEventListener('click', () => {
      finish();
      book[action](pageId);
      playSound(action === 'undo' ? 'return' : 'buy');
      render();
      selectTool(tool);
      save();
    });
  const dialog = document.querySelector('#clear-dialog');
  document.querySelector('#clear').addEventListener('click', () => {
    finish();
    dialog.showModal();
  });
  dialog.addEventListener('close', () => {
    if (dialog.returnValue === 'clear') {
      book.change(pageId, (p) => {
        p.fills = {};
        p.strokes = [];
      });
      playSound('splash');
      render();
      selectTool(tool);
      save();
    }
  });
  function exportPng() {
    finish();
    const copy = svg.cloneNode(true);
    copy.setAttribute('width', '1440');
    copy.setAttribute('height', '1040');
    const picture = document.createElement('img');
    picture.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 1440;
        canvas.height = 1040;
        canvas.getContext('2d').drawImage(picture, 0, 0);
        const link = document.createElement('a');
        link.download = `小小画室-${pages.find((p) => p[0] === pageId)[2]}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
        playSound('ding');
        status.textContent = '图片已生成，请在下载中查看';
      } catch {
        status.textContent = '图片没有保存成功，请再试一次';
      }
    };
    picture.onerror = () => {
      status.textContent = '图片没有生成成功，请再试一次';
    };
    picture.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(copy.outerHTML)}`;
  }
  document.querySelector('#download').addEventListener('click', exportPng);
  const showcaseDialog = document.querySelector('#showcase-dialog');
  const showcaseFrame = document.querySelector('#showcase-frame');
  const showcaseCaption = document.querySelector('#showcase-caption');
  const SHOWCASE_LINES = {
    garden: '小花和太阳在风里轻轻摇摆，好美的花园！',
    cat: '小猫咪开心得摇起了尾巴，喵呜～',
    rocket: '小火箭点亮引擎，准备飞向闪闪星空啦！',
    dinosaur: '小恐龙开心地迈着大步散步呢！',
    ocean: '大鱼摆动尾巴，吐出圆圆的小泡泡！',
    castle: '彩虹挂在城堡上空，像童话故事一样美！',
    blank: '这幅独一无二的画装满了你的奇思妙想！',
  };
  document.querySelector('#showcase').addEventListener('click', () => {
    finish();
    const clone = svg.cloneNode(true);
    clone.removeAttribute('id');
    clone.querySelectorAll('[tabindex]').forEach((el) => {
      el.removeAttribute('tabindex');
      el.removeAttribute('role');
    });
    clone.classList.add('alive-art', `alive-${pageId}`);
    showcaseFrame.replaceChildren(clone);
    showcaseCaption.textContent = SHOWCASE_LINES[pageId] || SHOWCASE_LINES.blank;
    showcaseDialog.showModal();
    playSound('victory');
    showConfetti(document.body, 36);
  });
  document.querySelector('#showcase-save').addEventListener('click', exportPng);
  const rainbowBtn = document.querySelector('#rainbow-btn');
  if (rainbowBtn) {
    rainbowBtn.addEventListener('click', () => {
      rainbowMode = !rainbowMode;
      rainbowBtn.setAttribute('aria-pressed', String(rainbowMode));
      if (rainbowMode) {
        playSound('sparkle');
        if (tool === 'erase') selectTool(pageId === 'blank' ? 'brush' : 'fill');
        document.querySelector('#color-name').textContent =
          '正在用：🌈 彩虹魔法笔（涂色和画线都会变色！）';
      } else {
        playSound('return');
        const current = colors.find((c) => c[1] === color);
        document.querySelector('#color-name').textContent =
          `正在用：${current ? current[0] : '珊瑚红'}`;
      }
    });
  }
  const promptBtn = document.querySelector('#prompt-btn');
  if (promptBtn) {
    promptBtn.addEventListener('click', () => {
      promptIndex = (promptIndex + 1) % PARENT_PROMPTS.length;
      document.querySelector('#hint').textContent = PARENT_PROMPTS[promptIndex];
      playSound('ding');
    });
  }
  const galleryBtn = document.querySelector('#gallery-btn');
  const galleryDialog = document.querySelector('#gallery-dialog');
  const galleryGrid = document.querySelector('#gallery-grid');
  if (galleryBtn && galleryDialog && galleryGrid) {
    galleryBtn.addEventListener('click', () => {
      finish();
      galleryGrid.replaceChildren();
      pages.forEach(([id, emoji, label], idx) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = `gallery-card ${hasArtwork(id) ? 'done' : ''}`;
        const p = book.pages[id];
        const fillCount = Object.values(p.fills).filter(
          (hex) => hex && hex.toLowerCase() !== '#ffffff',
        ).length;
        const thumbWrap = document.createElement('div');
        thumbWrap.className = 'gallery-thumb';
        const thumbSvg = element('svg', {
          viewBox: '0 0 720 520',
          'aria-hidden': 'true',
        });
        renderSceneInto(thumbSvg, id, false);
        thumbWrap.append(thumbSvg);

        const titleEl = document.createElement('strong');
        titleEl.textContent = `${emoji} ${label}`;
        const metaEl = document.createElement('small');
        metaEl.textContent = hasArtwork(id)
          ? `已涂 ${fillCount} 处 · ${p.strokes.length} 笔`
          : '等你来画';

        card.append(thumbWrap, titleEl, metaEl);
        card.addEventListener('click', () => {
          galleryDialog.close();
          document.querySelectorAll('#pages button')[idx]?.click();
        });
        galleryGrid.append(card);
      });
      playSound('bell');
      galleryDialog.showModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (!(e.metaKey || e.ctrlKey) || e.altKey) return;
    if (dialog.open || galleryDialog?.open || showcaseDialog?.open) return;
    const key = e.key.toLowerCase();
    if (key === 'z' && !e.shiftKey) {
      if (!book.histories[pageId].length) return;
      e.preventDefault();
      document.querySelector('#undo').click();
    } else if ((key === 'z' && e.shiftKey) || key === 'y') {
      if (!book.futures[pageId].length) return;
      e.preventDefault();
      document.querySelector('#redo').click();
    }
  });
  const sfxBtn = document.querySelector('#sfx');
  if (sfxBtn) {
    const syncSfx = () => {
      const on = isSoundEnabled();
      sfxBtn.setAttribute('aria-pressed', String(on));
      sfxBtn.textContent = on ? '🔊' : '🔇';
    };
    syncSfx();
    sfxBtn.addEventListener('click', () => {
      const next = !isSoundEnabled();
      setSoundEnabled(next);
      syncSfx();
      if (next) playSound('note', 7);
    });
    window.addEventListener('pcg:soundchange', syncSfx);
    window.addEventListener('storage', (e) => {
      if (!e || e.key === 'pcg_sound_enabled') syncSfx();
    });
  }
  render();
  updatePageBadges();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => {});
})();
