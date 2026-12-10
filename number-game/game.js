(function () {
  'use strict';
  const { Adventure, LEVELS, LENGTH, questions } = window.NumberAdventure;
  const $ = (id) => document.getElementById(id);
  // Keep the existing key so version 1 saves can migrate without losing arithmetic progress.
  const SAVE_KEY = 'pcg-number-adventure-v1';
  let saved = null;
  let storageAvailable = true;
  try {
    saved = localStorage.getItem(SAVE_KEY);
  } catch {
    storageAvailable = false;
  }
  const game = new Adventure(saved);
  const canSpeak = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  let voice = false;
  let freePlay = false;
  let practiceRound = null;
  let lastStage = 0;
  let counted = 0;
  let countClicks = 0;

  function activeRound() {
    return practiceRound || game.progress.round;
  }

  function activeQuestion() {
    if (practiceRound) return practiceRound.items[practiceRound.index];
    return game.question;
  }
  const STAGE_VISUALS = [
    { icon: '🥕', tenBadge: '10', item: '胡萝卜', unit: '根' },
    { icon: '🍓', tenBadge: '10', item: '草莓', unit: '颗' },
    { icon: '🌟', tenBadge: '10', item: '星星', unit: '颗' },
    { icon: '🧱', tenBadge: '10', item: '彩虹积木', unit: '块' },
    { icon: '🌰', tenBadge: '🧺10', item: '松果', unit: '颗' },
    { icon: '🍄', tenBadge: '🧺10', item: '小蘑菇', unit: '朵' },
    { icon: '☁️', tenBadge: '🏰10', item: '小云朵', unit: '朵' },
    { icon: '🪐', tenBadge: '🚀10', item: '小星球', unit: '颗' },
    { icon: '🌻', tenBadge: '🍯10', item: '花朵', unit: '朵' },
    { icon: '🌙', tenBadge: '✨10', item: '月光石', unit: '颗' },
    { icon: '💎', tenBadge: '⛏️10', item: '宝石', unit: '颗' },
    { icon: '☀️', tenBadge: '⛺10', item: '阳光果', unit: '颗' },
  ];

  function buildRabbitSvg(mood = 'curious') {
    const eyes =
      mood === 'cheer'
        ? '<path d="M35 58 Q41 51 47 58 M63 58 Q69 51 75 58" stroke="#3c332d" stroke-width="3.5" fill="none" stroke-linecap="round"/>'
        : mood === 'encourage'
          ? '<circle cx="41" cy="56" r="4" fill="#3c332d"/><circle cx="69" cy="56" r="4" fill="#3c332d"/><path d="M35 49 L46 51 M75 49 L64 51" stroke="#6f5f53" stroke-width="2.4" stroke-linecap="round"/>'
          : '<circle cx="41" cy="56" r="4.5" fill="#3c332d"/><circle cx="69" cy="56" r="4.5" fill="#3c332d"/><circle cx="39.5" cy="54.2" r="1.7" fill="#fff"/><circle cx="67.5" cy="54.2" r="1.7" fill="#fff"/>';
    const mouth =
      mood === 'cheer'
        ? '<path d="M47 68 Q55 78 63 68" stroke="#c86b58" stroke-width="3" fill="#f7b2a6" stroke-linecap="round"/>'
        : mood === 'counting'
          ? '<circle cx="55" cy="70" r="3.6" fill="#e88c7d"/>'
          : '<path d="M49 69 Q55 74 61 69" stroke="#6f5f53" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
    const paw =
      mood === 'cheer'
        ? '<ellipse cx="89" cy="63" rx="8" ry="11" fill="#fffef9" stroke="#d8cfc2" stroke-width="2.5" transform="rotate(25 89 63)"/><text x="86" y="47" font-size="16">✨</text>'
        : '';
    return (
      '<svg viewBox="0 0 110 100" xmlns="http://www.w3.org/2000/svg">' +
      '<ellipse cx="38" cy="24" rx="10" ry="22" fill="#fffef9" stroke="#d8cfc2" stroke-width="2.5" transform="rotate(-10 38 24)"/>' +
      '<ellipse cx="38" cy="25" rx="5" ry="14" fill="#f7c4cf" transform="rotate(-10 38 25)"/>' +
      '<ellipse cx="72" cy="24" rx="10" ry="22" fill="#fffef9" stroke="#d8cfc2" stroke-width="2.5" transform="rotate(10 72 24)"/>' +
      '<ellipse cx="72" cy="25" rx="5" ry="14" fill="#f7c4cf" transform="rotate(10 72 25)"/>' +
      '<ellipse cx="55" cy="62" rx="31" ry="27" fill="#fffef9" stroke="#d8cfc2" stroke-width="2.5"/>' +
      '<ellipse cx="32" cy="65" rx="6" ry="3.8" fill="#f6b3c2" opacity="0.7"/>' +
      '<ellipse cx="78" cy="65" rx="6" ry="3.8" fill="#f6b3c2" opacity="0.7"/>' +
      eyes +
      '<ellipse cx="55" cy="63" rx="3.4" ry="2.4" fill="#e6919c"/>' +
      mouth +
      paw +
      '</svg>'
    );
  }

  function setRabbitMood(mood) {
    const el = $('rabbit-buddy');
    if (!el) return;
    el.className = `rabbit-buddy mood-${mood}`;
    el.innerHTML = buildRabbitSvg(mood);
  }
  function persist() {
    try {
      localStorage.setItem(SAVE_KEY, game.serialize());
      storageAvailable = true;
    } catch {
      storageAvailable = false;
    }
    $('storage-note').textContent = storageAvailable
      ? ''
      : '这次可以继续玩，但浏览器无法保存进度。请先不要关闭页面。';
  }
  function speak(text, force = false) {
    if (!canSpeak || (!voice && !force)) return;
    try {
      window.speechSynthesis.cancel();
      const message = new window.SpeechSynthesisUtterance(text);
      message.lang = 'zh-CN';
      message.rate = 0.85;
      window.speechSynthesis.speak(message);
    } catch {
      /* Visual instructions remain available. */
    }
  }
  function screen(name, title) {
    if (canSpeak) window.speechSynthesis.cancel();
    ['map', 'play', 'celebrate'].forEach((id) => {
      $(id).hidden = id !== name;
    });
    if (title) $(title).focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
  function renderMap(focus = true) {
    $('map-description').textContent =
      `从 10 以内到 ${LEVELS.at(-1).max} 以内，再挑战进位、退位和填空，走过 ${LEVELS.length} 站，集齐野餐徽章。`;
    $('stages').replaceChildren();
    LEVELS.forEach((level, index) => {
      if (index % 2 === 0) {
        const group = document.createElement('section');
        group.className = 'stage-group';
        const heading = document.createElement('h2');
        heading.id = `tier-${index / 2}`;
        heading.innerHTML = `<span>第 ${index + 1}–${Math.min(index + 2, LEVELS.length)} 关</span>${level.max} 以内`;
        group.setAttribute('aria-labelledby', heading.id);
        const pair = document.createElement('div');
        pair.className = 'stage-pair';
        group.append(heading, pair);
        $('stages').appendChild(group);
      }
      const complete = index < game.progress.completed;
      const locked = !freePlay && index > game.progress.completed;
      const button = document.createElement('button');
      button.className = 'stage';
      button.dataset.stage = index;
      button.disabled = locked;
      const label = locked
        ? '先完成上一站'
        : complete
          ? '✓ 已完成 · 再玩一次'
          : index > game.progress.completed
            ? '自由试玩'
            : '出发';
      button.innerHTML = `<span class="stage-icon" aria-hidden="true">${level.icon}</span><span class="stage-number">第 ${index + 1} 关 · ${level.max} 以内</span><strong>${level.name}</strong><small>${level.skill}</small><span class="stage-state">${label}</span>`;
      button.setAttribute(
        'aria-label',
        `第 ${index + 1} 关，${level.max} 以内，${level.name}，${level.skill}，${label}`,
      );
      button.addEventListener('click', () => {
        if (index > game.progress.completed) {
          const seed = Math.floor(Math.random() * 4294967296);
          practiceRound = {
            stage: index,
            index: 0,
            solved: false,
            items: questions(index, seed),
          };
          playSound('bell');
          renderQuestion();
          return;
        }
        practiceRound = null;
        if (game.progress.round?.stage !== index) game.start(index);
        else if (complete) game.start(index);
        persist();
        renderQuestion();
      });
      $('stages').lastElementChild.querySelector('.stage-pair').appendChild(button);
    });
    const r = game.progress.round;
    $('resume').hidden = !r;
    if (r) $('resume').textContent = `继续${LEVELS[r.stage].name} · 第 ${r.index + 1} 题`;
    const collected = LEVELS.slice(0, game.progress.completed)
      .map((level) => level.icon)
      .join(' ');
    $('collection').textContent =
      game.progress.completed === LEVELS.length
        ? `${collected} ${LEVELS.length} 枚徽章集齐啦！也可以再去玩一遍。`
        : `🧺 野餐徽章 ${game.progress.completed} / ${LEVELS.length}${collected ? ` · ${collected}` : ''}`;
    const mapRabbit = document.querySelector('.scenery.rabbit');
    if (mapRabbit) {
      const ratio = Math.min(game.progress.completed, LEVELS.length - 1) / (LEVELS.length - 1);
      mapRabbit.style.left = `${Math.round(12 + ratio * 70)}%`;
    }
    screen('map', focus ? 'map-title' : null);
  }
  function makePile(amount, title, options) {
    const {
      icon,
      tenBadge = '10',
      given = false,
      tenFrames = false,
      independent = false,
      grouped = false,
      item,
      unit,
    } = options;
    let pileCount = 0;
    const pile = document.createElement('div');
    pile.className = given ? 'pile given' : 'pile';
    const label = document.createElement('p');
    label.className = 'pile-label';
    label.textContent = title;
    const tokens = document.createElement('div');
    tokens.className = grouped ? 'place-value' : tenFrames ? 'ten-groups' : 'tokens';
    pile.append(label, tokens);
    if (amount === 0) {
      const zero = document.createElement('p');
      zero.className = 'zero';
      zero.textContent =
        independent || given ? `这里没有${item}，就是 0。` : '全都送走啦！一个也没有，就是 0。';
      tokens.appendChild(zero);
    }
    function makeToken(value, index) {
      const token = document.createElement(given ? 'span' : 'button');
      token.className = `token${grouped ? (value === 10 ? ' ten-token' : ' one-token') : ''}`;
      token.textContent = value === 10 ? tenBadge : icon;
      const tokenLabel =
        value === 10
          ? `一组10${unit}${item}，${title}，第 ${index + 1} 组`
          : `${title}，第 ${index + 1} ${unit}${item}`;
      token.setAttribute(
        'aria-label',
        given ? `${tokenLabel}，已送走` : `${tokenLabel}，点一点数数`,
      );
      if (!given) {
        token.setAttribute('aria-pressed', 'false');
        token.addEventListener('click', () => {
          if (token.classList.contains('counted')) return;
          if (independent) pileCount += value;
          else counted += value;
          countClicks += 1;
          token.classList.add('counted');
          token.setAttribute('aria-pressed', 'true');
          const badge = document.createElement('span');
          badge.className = 'count-badge';
          badge.textContent = independent ? pileCount : counted;
          token.appendChild(badge);
          playSound('note', countClicks - 1);
          setRabbitMood('counting');
          if ($('recount')) $('recount').hidden = false;
          $('count-help').textContent = independent
            ? `${title}，数到 ${pileCount} ${unit}啦！每个托盘分开数。`
            : grouped
              ? `数到 ${counted} ${unit}啦！十位一组数 10，个位一个数 1。`
              : `数到 ${counted} 啦！每个物品只数一次。`;
          speak(String(independent ? pileCount : counted));
        });
      }
      return token;
    }
    if (grouped) {
      const tens = Math.floor(amount / 10);
      const ones = amount % 10;
      [
        [tens, 10, `十位 · 每组 10 ${unit}`, 'block-tens'],
        [ones, 1, `个位 · 每个 1 ${unit}`, 'block-ones'],
      ].forEach(([quantity, value, caption, className]) => {
        if (!quantity) return;
        const section = document.createElement('div');
        section.className = `value-section ${className}`;
        const heading = document.createElement('p');
        heading.className = 'value-label';
        heading.textContent = caption;
        const group = document.createElement('div');
        group.className = 'value-tokens';
        for (let i = 0; i < quantity; i++) group.appendChild(makeToken(value, i));
        section.append(heading, group);
        tokens.appendChild(section);
      });
    } else {
      let tokenGroup = tokens;
      for (let i = 0; i < amount; i++) {
        if (tenFrames && i % 10 === 0) {
          tokenGroup = document.createElement('div');
          tokenGroup.className = 'ten-group';
          tokenGroup.setAttribute('aria-label', `每框最多 10 ${unit}${item}`);
          tokens.appendChild(tokenGroup);
        }
        tokenGroup.appendChild(makeToken(1, i));
      }
    }
    return pile;
  }

  function makeHandsOnSubtraction(q, options, alreadySent = false) {
    const { icon, tenFrames = false, item, unit } = options;
    let sent = alreadySent ? q.b : 0;
    const wrap = document.createElement('div');
    wrap.className = 'pile hands-on-sub';
    const top = document.createElement('div');
    top.className = 'sub-bar';
    const label = document.createElement('p');
    label.className = 'pile-label';
    const sendBtn = document.createElement('button');
    sendBtn.type = 'button';
    sendBtn.className = 'quiet send-btn';
    top.append(label, sendBtn);
    const tokens = document.createElement('div');
    tokens.className = tenFrames ? 'ten-groups' : 'tokens';
    wrap.append(top, tokens);

    const tokenButtons = [];
    function updateStatus() {
      const leftToSend = q.b - sent;
      if (leftToSend > 0) {
        label.textContent = `原来有 ${q.a} ${unit}${item} · 还要送走 ${leftToSend} ${unit}`;
        sendBtn.hidden = false;
        sendBtn.textContent = `🧺 帮我送走 ${leftToSend} ${unit}`;
      } else {
        label.textContent =
          q.answer === 0
            ? '全都送走啦！一个也没留下，就是 0'
            : `已送走 ${q.b} ${unit}，点亮剩下的数一数吧！`;
        sendBtn.hidden = true;
      }
    }

    function sendOne(btn) {
      if (btn.classList.contains('sent-away') || sent >= q.b) return;
      sent += 1;
      btn.classList.add('sent-away');
      btn.disabled = true;
      btn.setAttribute('aria-label', `已送给朋友的${item}`);
      playSound('plop');
      setRabbitMood('counting');
      if ($('recount')) $('recount').hidden = false;
      updateStatus();
      if (sent === q.b) {
        $('count-help').textContent =
          q.answer === 0
            ? '全都送走啦！一个也没留下，就是 0。'
            : `送走 ${q.b} ${unit}啦！现在点一点剩下的${item}数一数。`;
      }
    }

    sendBtn.addEventListener('click', () => {
      for (const btn of tokenButtons) {
        if (sent >= q.b) break;
        if (!btn.classList.contains('sent-away')) sendOne(btn);
      }
    });

    let groupEl = tokens;
    for (let i = 0; i < q.a; i++) {
      if (tenFrames && i % 10 === 0) {
        groupEl = document.createElement('div');
        groupEl.className = 'ten-group';
        tokens.appendChild(groupEl);
      }
      const btn = document.createElement('button');
      btn.className = 'token';
      btn.textContent = icon;
      btn.setAttribute('aria-pressed', 'false');
      btn.setAttribute('aria-label', `第 ${i + 1} ${unit}${item}`);
      if (alreadySent && i < q.b) {
        btn.classList.add('sent-away');
        btn.disabled = true;
      }
      btn.addEventListener('click', () => {
        if (btn.classList.contains('sent-away')) return;
        if (sent < q.b) {
          sendOne(btn);
          return;
        }
        if (btn.classList.contains('counted')) return;
        counted += 1;
        countClicks += 1;
        btn.classList.add('counted');
        btn.setAttribute('aria-pressed', 'true');
        const badge = document.createElement('span');
        badge.className = 'count-badge';
        badge.textContent = counted;
        btn.appendChild(badge);
        playSound('note', countClicks - 1);
        setRabbitMood('counting');
        if ($('recount')) $('recount').hidden = false;
        $('count-help').textContent = `剩下的数到 ${counted} ${unit}啦！`;
        speak(String(counted));
      });
      tokenButtons.push(btn);
      groupEl.appendChild(btn);
    }
    updateStatus();
    return wrap;
  }
  function missingEquation(q, solved = false, spoken = false) {
    const blank = spoken ? '方框' : '□';
    const a = q.unknown === 'a' && !solved ? blank : q.a;
    const b = q.unknown === 'b' && !solved ? blank : q.b;
    const operation = spoken ? (q.operation === '+' ? '加' : '减') : q.operation;
    return `${a} ${operation} ${b} ${spoken ? '等于' : '='} ${q.result}`;
  }
  function questionSpeech() {
    const q = activeQuestion();
    const r = activeRound();
    return q.unknown
      ? `${missingEquation(q, false, true)}。请找出方框里的数字。`
      : `${$('story').textContent}${q.a} ${q.operation === '+' || LEVELS[r.stage].kind === 'addition' ? '加' : '减'} ${q.b} 等于几？${$('question-title').textContent}`;
  }
  function hiddenPile(title) {
    const pile = document.createElement('div');
    pile.className = 'pile mystery-pile';
    const label = document.createElement('p');
    label.className = 'pile-label';
    label.textContent = title;
    const number = document.createElement('div');
    number.id = 'hidden-number';
    number.className = 'hidden-number';
    number.textContent = '?';
    number.setAttribute('aria-label', '藏起来的数量，填入方框');
    pile.append(label, number);
    return pile;
  }
  function renderMissingObjects(q, level, visual) {
    const knownPile = (amount, title) =>
      makePile(amount, `${title} · ${amount} ${visual.unit}`, {
        icon: visual.icon,
        tenBadge: visual.tenBadge,
        tenFrames: level.max === 20,
        grouped: level.max > 20,
        independent: true,
        item: visual.item,
        unit: visual.unit,
      });
    const diagram = document.createElement('div');
    diagram.className = 'part-whole';
    const whole = document.createElement('div');
    whole.className = 'whole';
    const parts = document.createElement('div');
    parts.className = 'parts';
    const join = document.createElement('span');
    join.className = 'part-join';
    join.textContent = '+';
    join.setAttribute('aria-hidden', 'true');
    if (q.operation === '+') {
      whole.appendChild(knownPile(q.result, '合起来一共'));
      const first =
        q.unknown === 'a' ? hiddenPile('藏起来的一部分') : knownPile(q.a, '已知的一部分');
      const second =
        q.unknown === 'b' ? hiddenPile('藏起来的一部分') : knownPile(q.b, '已知的一部分');
      parts.append(first, join, second);
    } else {
      whole.appendChild(
        q.unknown === 'a' ? hiddenPile('原来一共有几块？') : knownPile(q.a, '原来一共'),
      );
      parts.append(
        q.unknown === 'b' ? hiddenPile('拿走了几块？') : knownPile(q.b, '拿走的'),
        join,
        knownPile(q.result, '剩下的'),
      );
    }
    const relation = document.createElement('p');
    relation.className = 'part-relation';
    relation.textContent = '一共的数量 = 两部分合起来';
    diagram.append(whole, relation, parts);
    $('objects').appendChild(diagram);
  }
  function renderQuestion() {
    const r = activeRound();
    if (!r) {
      renderMap();
      return;
    }
    counted = 0;
    countClicks = 0;
    if ($('recount')) $('recount').hidden = true;
    const q = activeQuestion();
    const level = LEVELS[r.stage];
    const visual = STAGE_VISUALS[r.stage] || {
      icon: level.icon,
      tenBadge: '10',
      item: level.item,
      unit: '个',
    };
    $('play').dataset.tier = String(Math.floor(r.stage / 2));
    setRabbitMood(r.solved ? 'cheer' : 'curious');
    $('stage-name').textContent =
      `${level.icon} 第 ${r.stage + 1} 关 · ${level.name} · ${level.max} 以内${practiceRound ? ' · 自由试玩' : ''}`;
    $('progress-label').textContent = `${r.index + 1} / ${LENGTH}`;
    $('steps').innerHTML = Array.from(
      { length: LENGTH },
      (_, i) =>
        `<span class="step ${i < r.index ? 'done' : i === r.index ? 'current' : ''}" aria-hidden="true"></span>`,
    ).join('');
    $('steps').setAttribute('aria-label', `第 ${r.index + 1} 题，共 ${LENGTH} 题`);
    const missing = level.kind === 'missing';
    const advanced = level.max > 10;
    const grouped = level.max > 20;
    const addition = level.kind === 'addition' || q.operation === '+';
    const unit = visual.unit;
    const item = visual.item;
    const pileOptions = {
      icon: visual.icon,
      tenBadge: visual.tenBadge,
      tenFrames: advanced && !grouped,
      grouped,
      item,
      unit,
    };
    $('story').textContent = missing
      ? `小兔在${level.name}藏起了一个数字，算式两边要一样多。`
      : addition
        ? grouped
          ? `小兔收集了 ${q.a} ${unit}${item}，又找到 ${q.b} ${unit}。`
          : `${advanced ? '亮了' : '摘了'} ${q.a} ${unit}${item}，又${advanced ? '亮了' : '摘了'} ${q.b} ${unit}。`
        : `有 ${q.a} ${unit}${item}，要送给朋友 ${q.b} ${unit}。`;
    $('question-title').textContent = missing
      ? '方框里应该填几？'
      : addition
        ? `一共有几${unit}${item}？`
        : `还剩下几${unit}${item}？`;
    $('equation').textContent = missing
      ? missingEquation(q)
      : `${q.a} ${addition ? '+' : '−'} ${q.b} = ?`;
    $('equation').setAttribute(
      'aria-label',
      missing ? missingEquation(q, false, true) : `${q.a} ${addition ? '加' : '减'} ${q.b} 等于几`,
    );
    $('objects').replaceChildren();
    $('objects').classList.toggle('advanced', advanced);
    $('objects').classList.toggle('missing', missing);
    $('objects').classList.toggle('grouped', grouped);
    if (missing) {
      renderMissingObjects(q, level, visual);
    } else if (addition) {
      const plus = document.createElement('span');
      plus.className = 'operator';
      plus.textContent = '+';
      plus.setAttribute('aria-hidden', 'true');
      $('objects').append(
        makePile(q.a, grouped ? '原来有的' : advanced ? '先亮起的' : '先摘的', pileOptions),
        plus,
        makePile(q.b, grouped ? '又找到的' : advanced ? '又亮起的' : '又摘的', pileOptions),
      );
    } else if (!grouped) {
      $('objects').append(makeHandsOnSubtraction(q, pileOptions, r.solved));
    } else {
      $('objects').append(
        makePile(q.b, '送给朋友的', { ...pileOptions, given: true }),
        makePile(q.answer, '留下的', pileOptions),
      );
    }
    $('count-help').textContent = missing
      ? grouped
        ? `十位每组 10 ${unit}，个位每个 1。每个托盘分开数，问号表示藏起来的数量。`
        : '点一点已知的物品，每组分开数。问号只表示藏起来的一部分。'
      : grouped
        ? addition
          ? `十位每组 10 ${unit}，个位每个 1。点一点，把两个托盘合起来数。`
          : q.answer === 0
            ? '全都送走了，就是 0。'
            : `十位每组 10 ${unit}，个位每个 1。只点留下的${item}，送走的不用数。`
        : !addition
          ? `先点一点送走 ${q.b} ${unit}${item}，再数剩下的；也可以直接选答案！`
          : advanced
            ? '每框最多 10 颗。先找出一组十，再加上剩下的。'
            : '点一点物品，一起数数。';
    $('feedback').textContent = '';
    $('next').hidden = true;
    $('next').textContent = r.index === LENGTH - 1 ? '领取野餐徽章' : '下一题';
    $('answers').replaceChildren();
    q.options.forEach((value) => {
      const button = document.createElement('button');
      button.className = 'answer';
      button.textContent = value;
      button.setAttribute('aria-label', `答案 ${value}`);
      button.addEventListener('click', () => {
        let outcome;
        if (practiceRound) {
          if (practiceRound.solved) outcome = 'ignored';
          else if (value !== q.answer) outcome = 'retry';
          else {
            practiceRound.solved = true;
            outcome = 'correct';
          }
        } else {
          outcome = game.answer(value);
        }
        if (outcome === 'ignored') return;
        if (outcome === 'retry') {
          button.classList.remove('retry');
          void button.offsetWidth;
          button.classList.add('retry');
          playSound('gentleNo');
          setRabbitMood('encourage');
          $('feedback').textContent = missing
            ? '再试试，把选的数放进方框，两边一样多吗？'
            : '再数一数就好啦，点一点物品来帮忙。';
          speak($('feedback').textContent);
        } else {
          if (!practiceRound) persist();
          playSound('sparkle');
          showCorrect();
        }
      });
      $('answers').appendChild(button);
    });
    screen('play', 'question-title');
    if (r.solved) showCorrect(false);
    else speak(questionSpeech());
  }
  function showCorrect(announce = true) {
    const q = activeQuestion();
    const r = activeRound();
    setRabbitMood('cheer');
    for (const button of $('answers').children) {
      button.disabled = true;
      button.classList.remove('retry');
      if (Number(button.textContent) === q.answer) button.classList.add('correct');
    }
    if (q.unknown) {
      $('equation').textContent = missingEquation(q, true);
      $('equation').setAttribute('aria-label', missingEquation(q, true, true));
      $('hidden-number').textContent = q.answer;
      $('hidden-number').classList.add('revealed');
      $('hidden-number').setAttribute('aria-label', `藏起来的是 ${q.answer} 块积木`);
      $('feedback').textContent =
        q.operation === '+'
          ? `✓ ${q.a} 和 ${q.b} 合起来是 ${q.result}，方框里填 ${q.answer}！`
          : `✓ 原来有 ${q.a} 块，拿走 ${q.b} 块，还剩 ${q.result} 块，方框里填 ${q.answer}！`;
      $('count-help').textContent = '把找到的数字放回算式，两边一样多啦！';
    } else {
      const addition = LEVELS[r.stage].kind === 'addition' || q.operation === '+';
      $('equation').textContent = `${q.a} ${addition ? '+' : '−'} ${q.b} = ${q.answer}`;
      $('equation').setAttribute(
        'aria-label',
        `${q.a} ${addition ? '加' : '减'} ${q.b} 等于 ${q.answer}`,
      );
      $('feedback').textContent =
        `✓ ${q.a} ${addition ? '加' : '减'} ${q.b} 等于 ${q.answer}，答对啦！小兔和你击个掌。`;
    }
    $('next').hidden = false;
    if (announce) {
      speak($('feedback').textContent);
      $('next').focus({ preventScroll: true });
    }
  }
  function renderReward() {
    const all = game.progress.completed === LEVELS.length;
    $('reward-subtitle').textContent = `${LEVELS[lastStage].name} · ${LENGTH} 题完成`;
    $('reward-title').textContent = all
      ? '开饭啦，数字小探险家！'
      : `收好你的${LEVELS[lastStage].reward}！`;
    $('reward-description').textContent = all
      ? `从 10 以内到 ${LEVELS.at(-1).max} 以内，你找齐了 ${LEVELS.length} 枚徽章。谢谢你陪小兔走到${LEVELS.at(-1).name}！`
      : '这一站完成啦！带着新本领，去看看下一站吧。';
    $('badges').innerHTML = LEVELS.slice(0, game.progress.completed)
      .map(
        (level) =>
          `<div class="badge"><span aria-hidden="true">${level.icon}</span>${level.reward}</div>`,
      )
      .join('');
    $('continue').textContent = all ? '再去冒险' : `去${LEVELS[game.progress.completed].name}`;
    screen('celebrate', 'reward-title');
    playSound('victory');
    showConfetti(document.body, 36);
    speak($('reward-title').textContent);
  }
  if ($('recount')) {
    $('recount').addEventListener('click', () => {
      playSound('return');
      renderQuestion();
    });
  }
  $('next').addEventListener('click', () => {
    if (practiceRound) {
      if (!practiceRound.solved) return;
      if (practiceRound.index === LENGTH - 1) {
        practiceRound = null;
        playSound('victory');
        showConfetti(document.body, 32);
        renderMap();
      } else {
        practiceRound.index += 1;
        practiceRound.solved = false;
        renderQuestion();
      }
      return;
    }
    if (!game.progress.round) return;
    lastStage = game.progress.round.stage;
    const outcome = game.next();
    persist();
    if (outcome === 'complete') renderReward();
    else if (outcome === 'question') renderQuestion();
  });
  $('to-map').addEventListener('click', () => {
    practiceRound = null;
    renderMap();
  });
  $('reward-map').addEventListener('click', () => {
    practiceRound = null;
    renderMap();
  });
  $('resume').addEventListener('click', () => {
    practiceRound = null;
    renderQuestion();
  });
  const parentUnlockBtn = $('parent-unlock');
  if (parentUnlockBtn) {
    parentUnlockBtn.addEventListener('click', () => {
      freePlay = !freePlay;
      parentUnlockBtn.setAttribute('aria-pressed', String(freePlay));
      parentUnlockBtn.textContent = `⚙ 家长自由试玩：${freePlay ? '开（全站开放）' : '关'}`;
      playSound('bell');
      renderMap(false);
    });
  }
  $('continue').addEventListener('click', () => {
    if (game.progress.completed === LEVELS.length) renderMap();
    else {
      game.start(game.progress.completed);
      persist();
      renderQuestion();
    }
  });
  const sfxBtn = $('sfx');
  function syncSfxBtn() {
    if (!sfxBtn) return;
    const on = typeof isSoundEnabled === 'function' ? isSoundEnabled() : true;
    sfxBtn.setAttribute('aria-pressed', String(on));
    sfxBtn.textContent = on ? '🔊 音效开' : '🔇 音效关';
  }
  if (sfxBtn) {
    syncSfxBtn();
    sfxBtn.addEventListener('click', () => {
      const next = typeof isSoundEnabled === 'function' ? !isSoundEnabled() : false;
      if (typeof setSoundEnabled === 'function') setSoundEnabled(next);
      syncSfxBtn();
      if (next) playSound('ding');
    });
  }
  function syncVoiceButton() {
    $('voice').setAttribute('aria-pressed', String(voice));
    $('voice').textContent = `读题：${voice ? '开' : '关'}`;
  }
  $('voice').disabled = !canSpeak;
  $('read').disabled = !canSpeak;
  if (!canSpeak) {
    $('voice').textContent = '读题不可用';
    $('read').textContent = '可以看图数数';
  } else {
    syncVoiceButton();
  }
  $('voice').addEventListener('click', () => {
    voice = !voice;
    syncVoiceButton();
    if (!voice) window.speechSynthesis.cancel();
    else speak('一起开始数字冒险吧。');
  });
  window.addEventListener('pcg:soundchange', () => {
    syncSfxBtn();
  });
  window.addEventListener('storage', (event) => {
    if (!event || event.key === 'pcg_sound_enabled') {
      syncSfxBtn();
    }
  });
  $('read').addEventListener('click', () => speak(questionSpeech(), true));
  const rabbitBuddy = $('rabbit-buddy');
  if (rabbitBuddy) {
    rabbitBuddy.addEventListener('click', () => {
      playSound('pop', 5);
      setRabbitMood('cheer');
      setTimeout(() => {
        const cur = activeRound();
        if (cur && !cur.solved) setRabbitMood('curious');
      }, 650);
    });
  }
  window.addEventListener('pagehide', () => {
    if (canSpeak) window.speechSynthesis.cancel();
  });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => {});
  persist();
  renderMap(false);
})();
