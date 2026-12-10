// ==================== RENDERING ====================
/* exported BODY_SVG, findItem, buildDollSvg, renderDoll, renderStageBg, renderTabs, renderTray, showScreen */
// Illustrated storybook doll body with warm hand-drawn outlines, soft shading,
// expressive sparkling eyes, and cute blush. Every wearable item in data.js
// aligns to these shared viewBox="0 0 320 520" anchors.
const BODY_SVG =
  '<g class="doll-body">' +
  // subtle stage shadow under feet
  '<ellipse cx="160" cy="480" rx="52" ry="11" fill="#8E6482" opacity="0.18"/>' +
  // torso + hips
  '<path d="M132,212 C127,240 127,272 134,302 L186,302 C193,272 193,240 188,212 C170,205 150,205 132,212 Z" fill="#FFE4CC" stroke="#8C5E58" stroke-width="2.2" stroke-linejoin="round"/>' +
  // graceful legs with soft knee blush
  '<path d="M140,384 C138,410 138,434 141,454 C142,463 155,463 156,454 C158,434 158,410 157,384 C151,380 146,380 140,384 Z" fill="#FFE4CC" stroke="#8C5E58" stroke-width="2.2" stroke-linejoin="round"/>' +
  '<path d="M180,384 C182,410 182,434 179,454 C178,463 165,463 164,454 C162,434 162,410 163,384 C169,380 174,380 180,384 Z" fill="#FFE4CC" stroke="#8C5E58" stroke-width="2.2" stroke-linejoin="round"/>' +
  '<ellipse cx="148" cy="422" rx="6" ry="3.5" fill="#F5B4A8" opacity="0.45"/>' +
  '<ellipse cx="172" cy="422" rx="6" ry="3.5" fill="#F5B4A8" opacity="0.45"/>' +
  // graceful swept arms with soft hands
  '<path d="M130,214 C110,232 92,255 86,278 C81,292 90,306 104,304 C116,302 121,292 117,280 C126,260 140,240 149,222 C144,214 136,210 130,214 Z" fill="#FFE4CC" stroke="#8C5E58" stroke-width="2.2" stroke-linejoin="round"/>' +
  '<path d="M190,214 C210,232 228,255 234,278 C239,292 230,306 216,304 C204,302 199,292 203,280 C194,260 180,240 171,222 C176,214 184,210 190,214 Z" fill="#FFE4CC" stroke="#8C5E58" stroke-width="2.2" stroke-linejoin="round"/>' +
  // neck + chin shadow
  '<path d="M147,194 C145,204 146,212 153,217 C158,220 162,220 167,217 C174,212 175,204 173,194 Z" fill="#FFE4CC" stroke="#8C5E58" stroke-width="2.1"/>' +
  '<ellipse cx="160" cy="201" rx="14" ry="5" fill="#F2BE9C" opacity="0.65"/>' +
  // cute ears
  '<ellipse cx="91" cy="138" rx="9" ry="12" fill="#FFE4CC" stroke="#8C5E58" stroke-width="2.2"/>' +
  '<ellipse cx="92" cy="139" rx="4.5" ry="6.5" fill="#F6B8B0" opacity="0.55"/>' +
  '<ellipse cx="229" cy="138" rx="9" ry="12" fill="#FFE4CC" stroke="#8C5E58" stroke-width="2.2"/>' +
  '<ellipse cx="228" cy="139" rx="4.5" ry="6.5" fill="#F6B8B0" opacity="0.55"/>' +
  // round storybook head (center 160,128)
  '<path d="M160,58 C199,58 230,89 230,128 C230,167 199,198 160,198 C121,198 90,167 90,128 C90,89 121,58 160,58 Z" fill="#FFE4CC" stroke="#8C5E58" stroke-width="2.4"/>' +
  // soft chin/cheek warmth
  '<ellipse cx="116" cy="157" rx="14" ry="8.5" fill="#F8A3B8" opacity="0.52"/>' +
  '<ellipse cx="204" cy="157" rx="14" ry="8.5" fill="#F8A3B8" opacity="0.52"/>' +
  '<circle cx="111" cy="154" r="2.2" fill="#FFFFFF" opacity="0.72"/>' +
  '<circle cx="209" cy="154" r="2.2" fill="#FFFFFF" opacity="0.72"/>' +
  // delicate arched eyebrows
  '<path d="M122,115 Q133,109 144,114" stroke="#8C5E58" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
  '<path d="M176,114 Q187,109 198,115" stroke="#8C5E58" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
  // sparkling layered storybook eyes (anchors 133/187,138)
  '<g class="doll-eyes">' +
  // sclera
  '<ellipse cx="133" cy="139" rx="13.5" ry="16" fill="#FFFFFF"/>' +
  '<ellipse cx="187" cy="139" rx="13.5" ry="16" fill="#FFFFFF"/>' +
  // plum-brown iris
  '<ellipse cx="133.5" cy="140" rx="11.5" ry="14" fill="#4E3852"/>' +
  '<ellipse cx="186.5" cy="140" rx="11.5" ry="14" fill="#4E3852"/>' +
  // warm lower iris glow
  '<path d="M124,144 Q133.5,155 143,144 Q133.5,149 124,144 Z" fill="#A075A8" opacity="0.85"/>' +
  '<path d="M177,144 Q186.5,155 196,144 Q186.5,149 177,144 Z" fill="#A075A8" opacity="0.85"/>' +
  // deep pupil
  '<ellipse cx="133.5" cy="139" rx="6.2" ry="7.5" fill="#2E1F33"/>' +
  '<ellipse cx="186.5" cy="139" rx="6.2" ry="7.5" fill="#2E1F33"/>' +
  // glossy highlights
  '<circle cx="128.5" cy="132.5" r="4.8" fill="#FFFFFF"/>' +
  '<circle cx="181.5" cy="132.5" r="4.8" fill="#FFFFFF"/>' +
  '<circle cx="138" cy="145.5" r="2.3" fill="#FFFFFF" opacity="0.92"/>' +
  '<circle cx="191" cy="145.5" r="2.3" fill="#FFFFFF" opacity="0.92"/>' +
  // upper lash arch + outer lashes
  '<path d="M119,134 Q133,119 147,133" stroke="#422E44" stroke-width="3.6" fill="none" stroke-linecap="round"/>' +
  '<path d="M119,133 L114,129 M122,128 L118,123" stroke="#422E44" stroke-width="2.4" stroke-linecap="round"/>' +
  '<path d="M173,133 Q187,119 201,134" stroke="#422E44" stroke-width="3.6" fill="none" stroke-linecap="round"/>' +
  '<path d="M201,133 L206,129 M198,128 L202,123" stroke="#422E44" stroke-width="2.4" stroke-linecap="round"/>' +
  '</g>' +
  // cute button nose + rosy storybook smile
  '<ellipse cx="160" cy="154" rx="2.6" ry="1.9" fill="#E8AE92"/>' +
  '<path d="M150,164 Q160,174 170,164" stroke="#D9708B" stroke-width="3.2" fill="none" stroke-linecap="round"/>' +
  '<path d="M153,166 Q160,173 167,166 Z" fill="#F29DB2" opacity="0.75"/>' +
  '</g>';

// Look up a wearable item by category key + id (null id → null).
function findItem(cat, id) {
  if (!id) return null;
  const category = PRINCESS_CATEGORIES.find((c) => c.key === cat);
  if (!category) return null;
  return category.items.find((it) => it.id === id) || null;
}

// Assemble the full doll SVG for a given outfit, back-to-front.
function buildDollSvg(outfit, extraAcc = [], mood = 'normal') {
  const hair = findItem('hair', outfit.hair);
  const hairAcc = findItem('hairAcc', outfit.hairAcc);
  const dress = findItem('dress', outfit.dress);
  const shoes = findItem('shoes', outfit.shoes);
  const accIds = Array.from(
    new Set([outfit.acc, ...(Array.isArray(extraAcc) ? extraAcc : [])].filter(Boolean)),
  );
  const accItems = accIds.map((id) => findItem('acc', id)).filter(Boolean);
  const wingsBack = accItems
    .filter((item) => item.layer === 'wingsBack')
    .map((item) => item.svg)
    .join('');
  const accFront = accItems
    .filter((item) => item.layer === 'accFront')
    .map((item) => item.svg)
    .join('');

  const bodySvg =
    mood === 'happy'
      ? BODY_SVG.replace(
          /<g class="doll-eyes">[\s\S]*?<\/g>/,
          '<g class="doll-eyes-happy">' +
            '<path d="M119,141 Q133,124 147,141" stroke="#4E3852" stroke-width="4.4" fill="none" stroke-linecap="round"/>' +
            '<path d="M119,140 L114,136" stroke="#4E3852" stroke-width="2.4" stroke-linecap="round"/>' +
            '<path d="M173,141 Q187,124 201,141" stroke="#4E3852" stroke-width="4.4" fill="none" stroke-linecap="round"/>' +
            '<path d="M201,140 L206,136" stroke="#4E3852" stroke-width="2.4" stroke-linecap="round"/>' +
            '</g>',
        )
      : BODY_SVG;
  const hairAccTransform = outfit.hair === 'h_bun' ? ' transform="translate(0,-16)"' : '';

  return (
    '<svg class="doll-svg" viewBox="0 0 320 520" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="小公主">' +
    '<g class="layer-wingsBack">' +
    wingsBack +
    '</g>' +
    '<g class="layer-hairBack">' +
    (hair ? hair.back : '') +
    '</g>' +
    bodySvg +
    '<g class="layer-shoes">' +
    (shoes ? shoes.svg : '') +
    '</g>' +
    '<g class="layer-dress">' +
    (dress ? dress.svg : '') +
    '</g>' +
    '<g class="layer-accFront">' +
    accFront +
    '</g>' +
    '<g class="layer-hairFront">' +
    (hair ? hair.front : '') +
    '</g>' +
    `<g class="layer-hairAcc"${hairAccTransform}>` +
    (hairAcc ? hairAcc.svg : '') +
    '</g>' +
    '</svg>'
  );
}

function renderDoll(outfit, extraAcc = [], mood = 'normal') {
  const el = document.getElementById('doll');
  if (el) el.innerHTML = buildDollSvg(outfit, extraAcc, mood);
}

// ---- Illustrated stage scenes -------------------------------------------
const SCENE_CLOUD =
  '<svg viewBox="0 0 120 70" xmlns="http://www.w3.org/2000/svg"><g fill="#ffffff" opacity="0.92">' +
  '<ellipse cx="40" cy="44" rx="26" ry="20"/><ellipse cx="70" cy="37" rx="30" ry="24"/>' +
  '<ellipse cx="97" cy="46" rx="22" ry="17"/><rect x="34" y="44" width="70" height="21" rx="10"/>' +
  '</g></svg>';

const SCENE_PEDESTAL =
  '<svg viewBox="0 0 260 66" xmlns="http://www.w3.org/2000/svg">' +
  '<ellipse cx="130" cy="42" rx="116" ry="20" fill="#FFF8FD" opacity="0.72"/>' +
  '<ellipse cx="130" cy="40" rx="94" ry="14" fill="#F8D8EA" stroke="#EAB8D5" stroke-width="2" opacity="0.9"/>' +
  '<ellipse cx="130" cy="39" rx="70" ry="8" fill="#FFF2F9" opacity="0.85"/>' +
  '</svg>';

const SCENE_CASTLE =
  '<svg viewBox="0 0 240 165" xmlns="http://www.w3.org/2000/svg">' +
  '<path d="M120,8 L120,28 L138,20 Z" fill="#F48FB8"/>' +
  '<path d="M52,32 L52,48 L66,41 Z" fill="#F7C75C"/>' +
  '<path d="M188,32 L188,48 L202,41 Z" fill="#F7C75C"/>' +
  '<path d="M36,68 L52,34 L68,68 Z" fill="#BA9CE8" stroke="#9B7BD2" stroke-width="2"/>' +
  '<path d="M172,68 L188,34 L204,68 Z" fill="#BA9CE8" stroke="#9B7BD2" stroke-width="2"/>' +
  '<path d="M98,54 L120,16 L142,54 Z" fill="#F298C0" stroke="#D573A0" stroke-width="2"/>' +
  '<circle cx="120" cy="16" r="4" fill="#FFD85E"/>' +
  '<g fill="#DECFF6" stroke="#B69EE2" stroke-width="2">' +
  '<rect x="38" y="66" width="28" height="92" rx="2"/>' +
  '<rect x="174" y="66" width="28" height="92" rx="2"/>' +
  '<rect x="100" y="52" width="40" height="106" rx="2"/>' +
  '<rect x="64" y="94" width="112" height="64" rx="3"/>' +
  '</g>' +
  '<path d="M107,158 L107,124 Q120,110 133,124 L133,158 Z" fill="#B596E6"/>' +
  '<rect x="47" y="84" width="10" height="16" rx="5" fill="#FFF2B8"/>' +
  '<rect x="183" y="84" width="10" height="16" rx="5" fill="#FFF2B8"/>' +
  '<circle cx="120" cy="76" r="7" fill="#FFF2B8"/>' +
  '</svg>';

const SCENE_RAINBOW =
  '<svg viewBox="0 0 220 118" xmlns="http://www.w3.org/2000/svg" fill="none" stroke-linecap="round">' +
  '<path d="M18,110 A92,92 0 0 1 202,110" stroke="#FF9AA8" stroke-width="11"/>' +
  '<path d="M30,110 A80,80 0 0 1 190,110" stroke="#FFCF94" stroke-width="11"/>' +
  '<path d="M42,110 A68,68 0 0 1 178,110" stroke="#FFF19E" stroke-width="11"/>' +
  '<path d="M54,110 A56,56 0 0 1 166,110" stroke="#B4E7AB" stroke-width="11"/>' +
  '<path d="M66,110 A44,44 0 0 1 154,110" stroke="#9FD2F5" stroke-width="11"/>' +
  '<path d="M78,110 A32,32 0 0 1 142,110" stroke="#CAB4F0" stroke-width="11"/>' +
  '</svg>';

const SCENE_SUN =
  '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">' +
  '<circle cx="50" cy="50" r="40" fill="#FFE898" opacity="0.35"/>' +
  '<g fill="#FFE07A"><rect x="46" y="4" width="8" height="14" rx="4"/><rect x="46" y="82" width="8" height="14" rx="4"/>' +
  '<rect x="82" y="46" width="14" height="8" rx="4"/><rect x="4" y="46" width="14" height="8" rx="4"/>' +
  '<rect x="72" y="15" width="8" height="14" rx="4" transform="rotate(45 76 22)"/>' +
  '<rect x="20" y="71" width="8" height="14" rx="4" transform="rotate(45 24 78)"/>' +
  '<rect x="72" y="71" width="8" height="14" rx="4" transform="rotate(-45 76 78)"/>' +
  '<rect x="20" y="15" width="8" height="14" rx="4" transform="rotate(-45 24 22)"/></g>' +
  '<circle cx="50" cy="50" r="24" fill="#FFD24C"/><circle cx="42" cy="42" r="7" fill="#FFF0A8"/></svg>';

const SCENE_FLOWERBED =
  '<svg viewBox="0 0 240 96" xmlns="http://www.w3.org/2000/svg">' +
  '<path d="M0,74 Q64,46 128,62 Q188,76 240,56 L240,96 L0,96 Z" fill="#BBE7B5"/>' +
  '<path d="M0,84 Q78,64 156,78 Q206,86 240,74 L240,96 L0,96 Z" fill="#9ED998"/>' +
  '<g stroke="#6BBF7E" stroke-width="4.5" stroke-linecap="round"><path d="M34,88 L34,54"/><path d="M78,86 L78,48"/>' +
  '<path d="M124,90 L124,56"/><path d="M170,86 L170,50"/><path d="M210,88 L210,56"/></g>' +
  '<circle cx="34" cy="48" r="12" fill="#F79AC2"/><circle cx="34" cy="48" r="5" fill="#FFE07A"/>' +
  '<circle cx="78" cy="42" r="13" fill="#B39DE6"/><circle cx="78" cy="42" r="5" fill="#FFE07A"/>' +
  '<circle cx="124" cy="50" r="12" fill="#F0736F"/><circle cx="124" cy="50" r="5" fill="#FFE07A"/>' +
  '<circle cx="170" cy="44" r="13" fill="#FFD24C"/><circle cx="170" cy="44" r="5" fill="#F5A742"/>' +
  '<circle cx="210" cy="50" r="11" fill="#7FC0E8"/><circle cx="210" cy="50" r="5" fill="#FFE07A"/></svg>';

const SCENE_DRAPES =
  '<svg viewBox="0 0 240 160" xmlns="http://www.w3.org/2000/svg">' +
  '<path d="M0,0 H70 Q44,64 16,130 Q8,148 0,160 Z" fill="#7A4C88" opacity="0.48"/>' +
  '<path d="M240,0 H170 Q196,64 224,130 Q232,148 240,160 Z" fill="#7A4C88" opacity="0.48"/>' +
  '<path d="M0,0 Q34,34 68,0" stroke="#F5D77A" stroke-width="4" fill="none"/>' +
  '<path d="M172,0 Q206,34 240,0" stroke="#F5D77A" stroke-width="4" fill="none"/>' +
  '</svg>';

const SCENE_CHANDELIER =
  '<svg viewBox="0 0 120 96" xmlns="http://www.w3.org/2000/svg">' +
  '<rect x="57" y="0" width="6" height="18" rx="3" fill="#E9C868"/>' +
  '<path d="M18,30 Q60,8 102,30 Q102,48 60,54 Q18,48 18,30 Z" fill="#F5D77A" stroke="#D2A73E" stroke-width="2"/>' +
  '<path d="M18,30 Q60,20 102,30" stroke="#E9C868" stroke-width="3" fill="none"/>' +
  '<circle cx="30" cy="50" r="6" fill="#FFE9A8"/><circle cx="60" cy="56" r="6" fill="#FFE9A8"/>' +
  '<circle cx="90" cy="50" r="6" fill="#FFE9A8"/>' +
  '<path d="M30,56 L30,74" stroke="#E9C868" stroke-width="2"/><circle cx="30" cy="78" r="5" fill="#FFF3C6"/>' +
  '<path d="M60,62 L60,82" stroke="#E9C868" stroke-width="2"/><circle cx="60" cy="86" r="5" fill="#FFF3C6"/>' +
  '<path d="M90,56 L90,74" stroke="#E9C868" stroke-width="2"/><circle cx="90" cy="78" r="5" fill="#FFF3C6"/></svg>';

function decor(cls, style, inner) {
  return `<span class="decor ${cls}" style="${style}">${inner}</span>`;
}

const STAGE_SCENES = {
  'bg-castle':
    decor('d-scene-hero', 'left:8%;bottom:2%;width:84%;opacity:.72', SCENE_CASTLE) +
    decor('d-floor', 'left:8%;bottom:0;width:84%', SCENE_PEDESTAL) +
    decor('d-cloud', 'left:6%;top:12%;width:30%;opacity:.92', SCENE_CLOUD) +
    decor('d-cloud d-cloud-slow', 'right:5%;top:28%;width:24%;opacity:.78', SCENE_CLOUD) +
    decor('d-twinkle', 'right:16%;top:9%;font-size:24px', '✨') +
    decor('d-twinkle d-twinkle-b', 'left:12%;top:42%;font-size:18px', '⭐'),
  'bg-garden':
    decor('d-pulse', 'right:8%;top:7%;width:24%', SCENE_SUN) +
    decor('d-scene-hero', 'left:0;bottom:0;width:100%;opacity:.95', SCENE_FLOWERBED) +
    decor('d-floor', 'left:12%;bottom:1%;width:76%;opacity:.65', SCENE_PEDESTAL) +
    decor('d-flutter', 'left:14%;top:28%;font-size:28px', '🦋') +
    decor('d-flutter d-flutter-b', 'right:18%;top:44%;font-size:22px', '🦋') +
    decor('d-petal', 'left:44%;top:-6%;font-size:20px', '🌸'),
  'bg-ball':
    decor('d-drapes', 'left:0;top:0;width:100%', SCENE_DRAPES) +
    decor('d-pulse', 'left:33%;top:-2%;width:34%', SCENE_CHANDELIER) +
    decor('d-floor', 'left:8%;bottom:0;width:84%;opacity:.82', SCENE_PEDESTAL) +
    decor('d-glow', 'left:6%;bottom:10%;width:40%;height:46%', '') +
    decor('d-glow d-glow-b', 'right:4%;top:20%;width:36%;height:42%', '') +
    decor('d-float', 'left:16%;bottom:4%;font-size:24px', '🎶') +
    decor('d-float d-float-b', 'right:18%;bottom:2%;font-size:20px', '🎵') +
    decor('d-twinkle', 'right:12%;top:12%;font-size:22px', '✨'),
  'bg-rainbow':
    decor('d-scene-hero', 'left:10%;top:6%;width:80%;opacity:.9', SCENE_RAINBOW) +
    decor('d-floor', 'left:10%;bottom:0;width:80%;opacity:.85', SCENE_PEDESTAL) +
    decor('d-cloud', 'left:4%;top:38%;width:30%;opacity:.95', SCENE_CLOUD) +
    decor('d-cloud d-cloud-slow', 'right:2%;bottom:22%;width:26%;opacity:.92', SCENE_CLOUD) +
    decor('d-float', 'left:20%;bottom:0%;font-size:28px', '🎈') +
    decor('d-float d-float-b', 'right:22%;bottom:-2%;font-size:24px', '🎈'),
};

function renderStageBg(bgId, stageId = 'stage', decorId = 'stage-decor') {
  const stage = document.getElementById(stageId);
  if (!stage) return;
  const bg = findItem('bg', bgId);
  const cls = bg ? bg.cls : '';
  const baseClass = stageId === 'stage' ? 'stage' : 'celebrate-doll';
  stage.className = baseClass + (cls ? ' ' + cls : '');
  const decorBox = document.getElementById(decorId);
  if (decorBox && decorBox.dataset.scene !== cls) {
    decorBox.dataset.scene = cls;
    decorBox.innerHTML = STAGE_SCENES[cls] || '';
  }
}

// ==================== WARDROBE ====================
function renderTabs(activeCat) {
  const el = document.getElementById('tabs');
  if (!el) return;
  const frag = document.createDocumentFragment();
  for (const c of PRINCESS_CATEGORIES) {
    const isActive = c.key === activeCat;
    const b = document.createElement('button');
    b.className = 'tab' + (isActive ? ' active' : '');
    b.dataset.cat = c.key;
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', isActive ? 'true' : 'false');
    b.innerHTML =
      `<span class="tab-emoji" aria-hidden="true">${c.emoji}</span>` +
      `<span class="tab-label">${c.label}</span>`;
    frag.appendChild(b);
  }
  el.innerHTML = '';
  el.appendChild(frag);
}

// Small SVG (or gradient swatch) preview shown inside a tray cell.
function thumbMarkup(cat, item) {
  if (cat === 'bg') {
    return (
      `<span class="bg-swatch" style="background:${item.swatch}">` +
      `<span class="bg-emoji" aria-hidden="true">${item.emoji}</span></span>`
    );
  }
  if (cat === 'hair') {
    return (
      `<svg class="thumb" viewBox="${item.thumbBox}" xmlns="http://www.w3.org/2000/svg">` +
      item.back +
      '<ellipse cx="160" cy="128" rx="60" ry="64" fill="#FFE9D6" stroke="#B68B82" stroke-width="3"/>' +
      item.front +
      '</svg>'
    );
  }
  return `<svg class="thumb" viewBox="${item.thumbBox}" xmlns="http://www.w3.org/2000/svg">${item.svg}</svg>`;
}

function buildItemCell(cat, item, isSel) {
  const b = document.createElement('button');
  b.className = 'cell' + (isSel ? ' selected' : '');
  b.dataset.cell = '1';
  b.dataset.cat = cat;
  b.dataset.id = item.id;
  b.setAttribute('aria-label', item.name);
  b.setAttribute('aria-pressed', isSel ? 'true' : 'false');
  b.innerHTML =
    thumbMarkup(cat, item) +
    (isSel ? '<span class="check" aria-hidden="true">✓</span>' : '') +
    `<span class="cell-name">${item.name}</span>`;
  return b;
}

function buildNoneCell(cat, isSel) {
  const b = document.createElement('button');
  b.className = 'cell none-cell' + (isSel ? ' selected' : '');
  b.dataset.cell = '1';
  b.dataset.cat = cat;
  b.dataset.none = '1';
  b.setAttribute('aria-label', '不戴');
  b.setAttribute('aria-pressed', isSel ? 'true' : 'false');
  b.innerHTML =
    '<span class="none-mark" aria-hidden="true">🚫</span>' +
    (isSel ? '<span class="check" aria-hidden="true">✓</span>' : '') +
    '<span class="cell-name">不戴</span>';
  return b;
}

function renderTray(activeCat, outfit, extraAcc = []) {
  const el = document.getElementById('tray');
  if (!el) return;
  const category = PRINCESS_CATEGORIES.find((c) => c.key === activeCat);
  if (!category) return;

  const selected = outfit[activeCat];
  const wornAccSet =
    activeCat === 'acc'
      ? new Set([outfit.acc, ...(Array.isArray(extraAcc) ? extraAcc : [])].filter(Boolean))
      : null;
  const frag = document.createDocumentFragment();
  if (category.optional) {
    const isNone = wornAccSet ? wornAccSet.size === 0 : selected === null;
    frag.appendChild(buildNoneCell(activeCat, isNone));
  }
  for (const item of category.items) {
    const isSel = wornAccSet ? wornAccSet.has(item.id) : selected === item.id;
    frag.appendChild(buildItemCell(activeCat, item, isSel));
  }
  el.innerHTML = '';
  el.appendChild(frag);
}

// ==================== SCREEN MANAGEMENT ====================
function showScreen(name) {
  document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
  const target = document.getElementById(name);
  if (target) target.classList.add('active');
}
