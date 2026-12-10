// ==================== PRINCESS DRESS-UP DATA ====================
/* exported PRINCESS_HAIR, PRINCESS_HAIRACC, PRINCESS_DRESS, PRINCESS_SHOES, PRINCESS_ACC, PRINCESS_BG, PRINCESS_CATEGORIES, PRINCESS_DEFAULT_OUTFIT, PRINCESS_PRAISES */
// All wearable items are storybook-outlined SVG fragments drawn in the shared
// doll coordinate system: viewBox="0 0 320 520". Anchors:
//   head circle center (160,128) r~68 · eyes (133,138)/(187,138)
//   torso y~214-300 · dress hem y~400 · legs to y~455 · shoes y~450-485
//   hair accessory top-of-head (160,68) · necklace (160,222)
//   wand in right hand (238,290) · bag hung near (78,300)

const HAIR_THUMB = '58 28 204 340';

// ----- HAIR (mandatory, 5) -----
const PRINCESS_HAIR = [
  {
    id: 'h_twin',
    name: '双马尾',
    thumbBox: '50 46 220 220',
    back:
      '<path d="M160,46 C110,46 74,80 74,126 C74,152 84,168 98,172 C122,176 198,176 222,172 C236,168 246,152 246,126 C246,80 210,46 160,46 Z" fill="#A9734C" stroke="#6E462B" stroke-width="2.6"/>' +
      '<path d="M104,84 C80,86 64,106 60,136 C56,166 58,200 68,234 C74,254 72,274 84,284 C96,292 106,282 106,266 C106,248 98,236 100,214 C102,180 106,140 120,110 C124,96 118,82 104,84 Z" fill="#A9734C" stroke="#6E462B" stroke-width="2.5"/>' +
      '<path d="M216,84 C240,86 256,106 260,136 C264,166 262,200 252,234 C246,254 248,274 236,284 C224,292 214,282 214,266 C214,248 222,236 220,214 C218,180 214,140 200,110 C196,96 202,82 216,84 Z" fill="#A9734C" stroke="#6E462B" stroke-width="2.5"/>' +
      '<path d="M80,122 C72,154 74,202 84,240" stroke="#D5A67E" stroke-width="5.5" fill="none" stroke-linecap="round" opacity="0.72"/>' +
      '<path d="M240,122 C248,154 246,202 236,240" stroke="#D5A67E" stroke-width="5.5" fill="none" stroke-linecap="round" opacity="0.72"/>',
    front:
      '<path d="M92,118 C88,86 108,56 140,50 C150,48 170,48 180,50 C212,56 232,86 228,118 C222,125 216,126 210,124 C202,126 196,116 188,124 C182,126 176,116 168,124 C164,119 156,119 152,124 C146,126 138,116 132,124 C124,126 118,116 110,124 C104,126 98,125 92,118 Z" fill="#A9734C" stroke="#6E462B" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M114,82 Q160,66 206,82" stroke="#D9AD86" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.65"/>' +
      '<ellipse cx="101" cy="96" rx="8" ry="5.5" fill="#F594BA" stroke="#B84F7D" stroke-width="1.8"/>' +
      '<ellipse cx="117" cy="96" rx="8" ry="5.5" fill="#F594BA" stroke="#B84F7D" stroke-width="1.8"/>' +
      '<circle cx="109" cy="96" r="4.4" fill="#E36BA3" stroke="#B84F7D" stroke-width="1.5"/>' +
      '<ellipse cx="203" cy="96" rx="8" ry="5.5" fill="#F594BA" stroke="#B84F7D" stroke-width="1.8"/>' +
      '<ellipse cx="219" cy="96" rx="8" ry="5.5" fill="#F594BA" stroke="#B84F7D" stroke-width="1.8"/>' +
      '<circle cx="211" cy="96" r="4.4" fill="#E36BA3" stroke="#B84F7D" stroke-width="1.5"/>',
  },
  {
    id: 'h_long',
    name: '长直发',
    thumbBox: HAIR_THUMB,
    back:
      '<path d="M86,120 Q82,52 160,46 Q238,52 234,120 Q238,244 226,364 Q222,394 206,396 Q198,302 200,152 Q160,152 120,152 Q122,302 114,396 Q98,394 94,364 Q82,244 86,120 Z" fill="#322C3A" stroke="#1E1924" stroke-width="2.6"/>' +
      '<path d="M103,132 Q98,248 112,354" stroke="#625A70" stroke-width="5.5" fill="none" stroke-linecap="round" opacity="0.58"/>' +
      '<path d="M217,132 Q222,248 208,354" stroke="#625A70" stroke-width="5.5" fill="none" stroke-linecap="round" opacity="0.58"/>',
    front:
      '<path d="M94,120 Q92,62 160,54 Q228,62 226,120 Q222,102 208,105 L208,124 Q194,106 180,113 L180,124 Q168,106 160,108 Q152,106 140,124 L140,113 Q126,106 112,124 L112,105 Q98,102 94,120 Z" fill="#322C3A" stroke="#1E1924" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M114,88 Q160,72 206,88" stroke="#6F6680" stroke-width="4.8" fill="none" stroke-linecap="round" opacity="0.65"/>',
  },
  {
    id: 'h_curl',
    name: '金色卷发',
    thumbBox: HAIR_THUMB,
    back:
      '<path d="M84,140 Q76,58 160,48 Q244,58 236,140 Q250,168 234,196 Q244,224 222,238 Q226,214 206,210 Q212,188 196,188 Q160,202 124,188 Q108,188 114,210 Q94,214 98,238 Q76,224 86,196 Q70,168 84,140 Z" fill="#F2C249" stroke="#B6801C" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<circle cx="96" cy="154" r="9" fill="#FCE292" opacity="0.72"/>' +
      '<circle cx="224" cy="154" r="9" fill="#FCE292" opacity="0.72"/>' +
      '<circle cx="102" cy="204" r="8" fill="#FCE292" opacity="0.68"/>' +
      '<circle cx="218" cy="204" r="8" fill="#FCE292" opacity="0.68"/>',
    front:
      '<path d="M94,122 Q90,62 160,54 Q230,62 226,122 Q214,108 206,116 Q210,94 190,100 Q186,82 168,92 Q160,78 152,92 Q134,82 130,100 Q110,94 114,116 Q106,108 94,122 Z" fill="#F2C249" stroke="#B6801C" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M116,84 Q160,68 204,84" stroke="#FFF0B4" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.78"/>',
  },
  {
    id: 'h_bun',
    name: '丸子头',
    thumbBox: HAIR_THUMB,
    back:
      '<path d="M90,134 Q86,58 160,52 Q234,58 230,134 Q232,160 220,178 L100,178 Q88,160 90,134 Z" fill="#6F4A2F" stroke="#472C18" stroke-width="2.5"/>' +
      '<path d="M118,178 Q160,198 202,178 Q206,210 188,224 L132,224 Q114,210 118,178 Z" fill="#6F4A2F" stroke="#472C18" stroke-width="2.4"/>',
    front:
      '<ellipse cx="160" cy="52" rx="31" ry="26" fill="#6F4A2F" stroke="#472C18" stroke-width="2.5"/>' +
      '<path d="M138,76 Q160,84 182,76 Q180,86 160,88 Q140,86 138,76 Z" fill="#F48BB4" stroke="#B84C7A" stroke-width="1.8"/>' +
      '<path d="M144,44 Q160,36 176,44" stroke="#A67A54" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.75"/>' +
      '<path d="M96,120 Q94,68 160,62 Q226,68 224,120 Q206,100 176,104 Q168,86 150,92 Q120,92 110,110 Q102,110 96,120 Z" fill="#6F4A2F" stroke="#472C18" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M116,86 Q160,72 204,86" stroke="#A67A54" stroke-width="4.2" fill="none" stroke-linecap="round" opacity="0.65"/>',
  },
  {
    id: 'h_short',
    name: '粉色短发',
    thumbBox: HAIR_THUMB,
    back: '<path d="M88,128 Q84,56 160,48 Q236,56 232,128 Q236,184 220,214 Q210,192 206,152 Q160,170 114,152 Q110,192 100,214 Q84,184 88,128 Z" fill="#F59AC3" stroke="#BD5889" stroke-width="2.6"/>',
    front:
      '<path d="M92,126 Q90,62 160,54 Q230,62 228,126 Q210,102 190,108 Q176,88 160,92 Q144,88 130,108 Q110,102 92,126 Z" fill="#F59AC3" stroke="#BD5889" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M116,84 Q160,70 204,84" stroke="#FFD6E9" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.82"/>',
  },
];

// ----- HAIR ACCESSORY (optional, 4) -----
const PRINCESS_HAIRACC = [
  {
    id: 'ha_crown',
    name: '小皇冠',
    thumbBox: '120 42 80 58',
    svg:
      '<path d="M128,84 Q130,62 139,58 Q145,69 150,74 Q152,52 160,49 Q168,52 170,74 Q175,69 181,58 Q190,62 192,84 Q182,91 160,91 Q138,91 128,84 Z" fill="#FAD04C" stroke="#B67C16" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M132,83 Q160,90 188,83" stroke="#E09E22" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<circle cx="160" cy="67" r="4.4" fill="#F47CB0" stroke="#B84376" stroke-width="1.3"/>' +
      '<circle cx="144" cy="75" r="3.2" fill="#6EC2F0" stroke="#3682B2" stroke-width="1.2"/>' +
      '<circle cx="176" cy="75" r="3.2" fill="#6EC2F0" stroke="#3682B2" stroke-width="1.2"/>' +
      '<circle cx="158.5" cy="65.5" r="1.4" fill="#FFFFFF"/>' +
      '<path d="M160,42 Q161.5,47 166,48.5 Q161.5,50 160,55 Q158.5,50 154,48.5 Q158.5,47 160,42 Z" fill="#FFF8D6"/>',
  },
  {
    id: 'ha_bow',
    name: '蝴蝶结',
    thumbBox: '120 46 80 42',
    svg:
      '<path d="M160,66 Q128,46 122,66 Q128,86 160,72 Z" fill="#F26F78" stroke="#B03A44" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M160,66 Q192,46 198,66 Q192,86 160,72 Z" fill="#F26F78" stroke="#B03A44" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M134,63 Q144,60 152,66" stroke="#FFB6BC" stroke-width="2.6" fill="none" stroke-linecap="round"/>' +
      '<path d="M186,63 Q176,60 168,66" stroke="#FFB6BC" stroke-width="2.6" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="160" cy="68" rx="7.5" ry="9" fill="#D94D57" stroke="#9B2D36" stroke-width="2"/>',
  },
  {
    id: 'ha_flower',
    name: '小红花',
    thumbBox: '184 84 44 44',
    svg:
      '<g stroke="#C65585" stroke-width="1.6"><circle cx="204" cy="91" r="6.5" fill="#F9A3C9"/><circle cx="216" cy="99" r="6.5" fill="#F9A3C9"/><circle cx="211" cy="113" r="6.5" fill="#F9A3C9"/><circle cx="197" cy="113" r="6.5" fill="#F9A3C9"/><circle cx="192" cy="99" r="6.5" fill="#F9A3C9"/></g>' +
      '<circle cx="204" cy="103" r="5.6" fill="#FFE07A" stroke="#D19822" stroke-width="1.5"/>' +
      '<circle cx="202.5" cy="101.5" r="1.6" fill="#FFFFFF"/>',
  },
  {
    id: 'ha_star',
    name: '星星发卡',
    thumbBox: '96 86 40 40',
    svg:
      '<path d="M116,89 L120.5,101 L134,102 L123.5,110.5 L127.5,123.5 L116,115.5 L104.5,123.5 L108.5,110.5 L98,102 L111.5,101 Z" fill="#FFD854" stroke="#C6891A" stroke-width="2" stroke-linejoin="round"/>' +
      '<circle cx="114" cy="104" r="2.6" fill="#FFF8D4"/>',
  },
];

// ----- DRESS (mandatory, 6) -----
const DRESS_THUMB = '56 204 208 220';
const PRINCESS_DRESS = [
  {
    id: 'd_pink',
    name: '粉色公主裙',
    thumbBox: '60 200 200 218',
    svg:
      // scalloped lace petticoat hem
      '<g fill="#FFF5FA" stroke="#D98BB0" stroke-width="1.8"><ellipse cx="92" cy="404" rx="14" ry="9"/><ellipse cx="116" cy="408" rx="14" ry="9"/><ellipse cx="140" cy="410" rx="14" ry="9"/><ellipse cx="164" cy="410" rx="14" ry="9"/><ellipse cx="188" cy="408" rx="14" ry="9"/><ellipse cx="212" cy="406" rx="14" ry="9"/><ellipse cx="232" cy="402" rx="13" ry="9"/></g>' +
      // full layered ballgown skirt
      '<path d="M134,252 C112,262 100,308 86,352 C80,372 74,390 74,402 C102,414 218,414 246,402 C246,390 240,372 234,352 C220,308 208,262 186,252 Z" fill="#F28EB7" stroke="#B84F7D" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M136,254 C118,264 108,302 96,342 C90,360 86,374 86,380 C114,390 206,390 234,380 C234,374 230,360 224,342 C212,302 202,264 184,254 Z" fill="#F9B4D4"/>' +
      '<path d="M140,256 C126,268 118,298 110,330 C106,344 102,354 102,358 C126,366 194,366 218,358 C218,354 214,344 210,330 C202,298 194,268 180,256 Z" fill="#FDD7E8"/>' +
      // soft pleated shading lines
      '<path d="M136,278 Q122,340 112,396 M160,278 V402 M184,278 Q198,340 208,396" stroke="#E075A2" stroke-width="2" fill="none" opacity="0.45"/>' +
      // sparkles & hearts
      '<path d="M110,348 Q111,353 116,354 Q111,355 110,360 Q109,355 104,354 Q109,353 110,348 Z" fill="#FFFFFF"/>' +
      '<path d="M210,348 Q211,353 216,354 Q211,355 210,360 Q209,355 204,354 Q209,353 210,348 Z" fill="#FFFFFF"/>' +
      '<path d="M160,382 Q161,387 166,388 Q161,389 160,394 Q159,389 154,388 Q159,387 160,382 Z" fill="#FFFFFF"/>' +
      // puff sleeves
      '<path d="M116,206 C103,208 96,220 100,234 C104,244 118,245 128,236 C134,228 134,214 126,208 C123,205 119,205 116,206 Z" fill="#F9B4D4" stroke="#B84F7D" stroke-width="2.2"/>' +
      '<path d="M204,206 C217,208 224,220 220,234 C216,244 202,245 192,236 C186,228 186,214 194,208 C197,205 201,205 204,206 Z" fill="#F9B4D4" stroke="#B84F7D" stroke-width="2.2"/>' +
      // fitted corset bodice
      '<path d="M132,214 C132,206 140,204 150,206 C155,214 165,214 170,206 C180,204 188,206 188,214 C190,230 189,246 185,256 C174,262 146,262 135,256 C131,246 130,230 132,214 Z" fill="#EB82AF" stroke="#B84F7D" stroke-width="2.3"/>' +
      '<path d="M138,212 C146,210 154,216 160,216 C166,216 174,210 182,212" stroke="#FFE4F0" stroke-width="3.2" fill="none" stroke-linecap="round"/>' +
      // waist ribbon bow + jewel
      '<path d="M158,252 C144,242 130,245 128,255 C130,265 144,264 158,258 Z" fill="#E36BA3" stroke="#A63E6D" stroke-width="1.8"/>' +
      '<path d="M162,252 C176,242 190,245 192,255 C190,265 176,264 162,258 Z" fill="#E36BA3" stroke="#A63E6D" stroke-width="1.8"/>' +
      '<path d="M156,259 C150,274 148,286 155,292 C160,287 160,272 160,262 Z" fill="#E36BA3" stroke="#A63E6D" stroke-width="1.6"/>' +
      '<path d="M164,259 C170,274 172,286 165,292 C160,287 160,272 160,262 Z" fill="#E36BA3" stroke="#A63E6D" stroke-width="1.6"/>' +
      '<circle cx="160" cy="255" r="6" fill="#FFD764" stroke="#B67C16" stroke-width="1.6"/>',
  },
  {
    id: 'd_ice',
    name: '冰雪蓝纱裙',
    thumbBox: DRESS_THUMB,
    svg:
      // sheer icy cape shimmer behind skirt
      '<path d="M124,218 Q90,308 72,406 Q160,428 248,406 Q230,308 196,218 Z" fill="#DFF4FF" opacity="0.6"/>' +
      // main ice gown
      '<path d="M134,256 Q108,322 86,404 Q160,424 234,404 Q212,322 186,256 Z" fill="#9ED6F4" stroke="#4D8BB8" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M104,338 Q160,364 216,338 L226,374 Q160,398 94,374 Z" fill="#D5F0FF" opacity="0.88"/>' +
      '<path d="M90,382 Q160,408 230,382 L234,404 Q160,424 86,404 Z" fill="#EFF9FF" stroke="#75B5DF" stroke-width="1.6"/>' +
      // puff ice sleeves
      '<path d="M116,208 C104,210 98,224 103,236 C108,244 122,244 130,234 C134,224 132,212 124,208 Z" fill="#CBEBFC" stroke="#4D8BB8" stroke-width="2.2"/>' +
      '<path d="M204,208 C216,210 222,224 217,236 C212,244 198,244 190,234 C186,224 188,212 196,208 Z" fill="#CBEBFC" stroke="#4D8BB8" stroke-width="2.2"/>' +
      // bodice + snowflake brooch
      '<path d="M132,216 Q160,206 188,216 L186,260 Q160,268 134,260 Z" fill="#82C5EC" stroke="#4D8BB8" stroke-width="2.3"/>' +
      '<path d="M138,218 Q160,232 182,218" stroke="#FFFFFF" stroke-width="3.6" fill="none" stroke-linecap="round"/>' +
      '<rect x="130" y="254" width="60" height="11" rx="5.5" fill="#63AEDB" stroke="#457FA8" stroke-width="1.8"/>' +
      '<path d="M160,248 L163,256 L171,259 L163,262 L160,270 L157,262 L149,259 L157,256 Z" fill="#FFFFFF" stroke="#4D8BB8" stroke-width="1.2"/>' +
      // snowflakes on skirt
      '<g stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"><path d="M126,322 V338 M118,330 H134 M120,324 L132,336 M132,324 L120,336"/><path d="M192,318 V334 M184,326 H200 M186,320 L198,332 M198,320 L186,332"/><path d="M160,360 V376 M152,368 H168 M154,362 L166,374 M166,362 L154,374"/></g>',
  },
  {
    id: 'd_daisy',
    name: '黄色小雏菊裙',
    thumbBox: DRESS_THUMB,
    svg:
      // scalloped sunny hem
      '<path d="M84,402 Q160,422 236,402 L233,414 Q160,432 87,414 Z" fill="#F5BE38" stroke="#B87E16" stroke-width="2"/>' +
      // buttercup yellow skirt
      '<path d="M134,256 Q106,324 84,402 Q160,420 236,402 Q214,324 186,256 Z" fill="#FFE27D" stroke="#C58B1E" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M134,276 Q120,340 108,400 M160,276 V406 M186,276 Q200,340 212,400" stroke="#EAB234" stroke-width="2" fill="none" opacity="0.5"/>' +
      // puff sleeves
      '<path d="M116,208 C104,210 98,224 103,236 C108,244 122,244 130,234 C134,224 132,212 124,208 Z" fill="#FFE99A" stroke="#C58B1E" stroke-width="2.2"/>' +
      '<path d="M204,208 C216,210 222,224 217,236 C212,244 198,244 190,234 C186,224 188,212 196,208 Z" fill="#FFE99A" stroke="#C58B1E" stroke-width="2.2"/>' +
      // bodice + sage waist ribbon
      '<path d="M132,216 Q160,206 188,216 L186,260 Q160,268 134,260 Z" fill="#FFD966" stroke="#C58B1E" stroke-width="2.3"/>' +
      '<path d="M138,216 Q160,226 182,216" stroke="#FFF9E0" stroke-width="3.5" fill="none" stroke-linecap="round"/>' +
      '<rect x="130" y="254" width="60" height="11" rx="5.5" fill="#77B86C" stroke="#4A8541" stroke-width="1.8"/>' +
      // embroidered daisies
      '<g><circle cx="124" cy="338" r="5" fill="#FFFFFF"/><circle cx="133" cy="344" r="5" fill="#FFFFFF"/><circle cx="130" cy="354" r="5" fill="#FFFFFF"/><circle cx="118" cy="354" r="5" fill="#FFFFFF"/><circle cx="115" cy="344" r="5" fill="#FFFFFF"/><circle cx="124" cy="347" r="4.2" fill="#F4AE24"/></g>' +
      '<g><circle cx="192" cy="332" r="5" fill="#FFFFFF"/><circle cx="201" cy="338" r="5" fill="#FFFFFF"/><circle cx="198" cy="348" r="5" fill="#FFFFFF"/><circle cx="186" cy="348" r="5" fill="#FFFFFF"/><circle cx="183" cy="338" r="5" fill="#FFFFFF"/><circle cx="192" cy="341" r="4.2" fill="#F4AE24"/></g>' +
      '<g><circle cx="158" cy="376" r="5" fill="#FFFFFF"/><circle cx="167" cy="382" r="5" fill="#FFFFFF"/><circle cx="164" cy="392" r="5" fill="#FFFFFF"/><circle cx="152" cy="392" r="5" fill="#FFFFFF"/><circle cx="149" cy="382" r="5" fill="#FFFFFF"/><circle cx="158" cy="385" r="4.2" fill="#F4AE24"/></g>',
  },
  {
    id: 'd_star',
    name: '紫色星空裙',
    thumbBox: DRESS_THUMB,
    svg:
      // twilight starry outer layer
      '<path d="M134,256 Q104,324 80,400 Q100,414 120,402 Q140,416 160,404 Q180,416 200,402 Q220,414 240,400 Q216,324 186,256 Z" fill="#9D84D8" stroke="#62499E" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M138,262 Q118,316 104,364 Q134,378 160,368 Q186,378 216,364 Q202,316 182,262 Z" fill="#C4B0F0" opacity="0.72"/>' +
      // puff sleeves
      '<path d="M116,208 C104,210 98,224 103,236 C108,244 122,244 130,234 C134,224 132,212 124,208 Z" fill="#C4B0F0" stroke="#62499E" stroke-width="2.2"/>' +
      '<path d="M204,208 C216,210 222,224 217,236 C212,244 198,244 190,234 C186,224 188,212 196,208 Z" fill="#C4B0F0" stroke="#62499E" stroke-width="2.2"/>' +
      // velvet starry bodice
      '<path d="M132,216 Q160,206 188,216 L186,260 Q160,268 134,260 Z" fill="#8C71CC" stroke="#62499E" stroke-width="2.3"/>' +
      '<rect x="130" y="254" width="60" height="11" rx="5.5" fill="#FFD966" stroke="#B6801C" stroke-width="1.8"/>' +
      // golden stars & crescent moon
      '<path d="M126,332 L129,340 L137,340 L131,345 L133,353 L126,348 L119,353 L121,345 L115,340 L123,340 Z" fill="#FFF19E"/>' +
      '<path d="M186,320 L189,328 L197,328 L191,333 L193,341 L186,336 L179,341 L181,333 L175,328 L183,328 Z" fill="#FFF19E"/>' +
      '<path d="M156,368 L159,376 L167,376 L161,381 L163,389 L156,384 L149,389 L151,381 L145,376 L153,376 Z" fill="#FFF19E"/>' +
      '<path d="M204,358 A10,10 0 1 0 214,372 A7.5,7.5 0 1 1 204,358 Z" fill="#FFF19E"/>' +
      '<circle cx="138" cy="382" r="2.6" fill="#FFFFFF"/><circle cx="176" cy="364" r="2.2" fill="#FFFFFF"/>',
  },
  {
    id: 'd_red',
    name: '红色蓬蓬裙',
    thumbBox: DRESS_THUMB,
    svg:
      // royal gold-trimmed velvet hem
      '<path d="M68,404 Q86,395 102,404 Q120,395 136,404 Q154,395 170,404 Q188,395 204,404 Q222,395 238,404 Q248,399 252,404 L250,416 Q160,434 70,416 Z" fill="#C93F3C" stroke="#8C2220" stroke-width="2"/>' +
      // dramatic puff ballgown
      '<path d="M134,254 Q102,276 82,344 Q72,380 68,404 Q160,424 252,404 Q248,380 238,344 Q218,276 186,254 Z" fill="#EC6562" stroke="#A63230" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M136,262 Q114,320 98,388 Q160,404 222,388 Q206,320 184,262 Z" fill="#F68984" opacity="0.55"/>' +
      '<path d="M74,396 Q160,416 246,396" stroke="#FFD666" stroke-width="3.2" fill="none" stroke-dasharray="6 5"/>' +
      // puff sleeves
      '<path d="M114,206 C100,208 94,224 100,238 C106,246 122,246 130,234 C134,224 132,210 122,206 Z" fill="#F27975" stroke="#A63230" stroke-width="2.2"/>' +
      '<path d="M206,206 C220,208 226,224 220,238 C214,246 198,246 190,234 C186,224 188,210 198,206 Z" fill="#F27975" stroke="#A63230" stroke-width="2.2"/>' +
      // corset bodice + golden lace collar
      '<path d="M132,216 Q160,206 188,216 L186,260 Q160,268 134,260 Z" fill="#DF504C" stroke="#A63230" stroke-width="2.3"/>' +
      '<path d="M138,216 Q160,228 182,216" stroke="#FFE394" stroke-width="3.2" fill="none" stroke-linecap="round"/>' +
      '<rect x="128" y="254" width="64" height="12" rx="6" fill="#C43835" stroke="#8C2220" stroke-width="1.8"/>' +
      '<circle cx="160" cy="260" r="6" fill="#FFD666" stroke="#A67214" stroke-width="1.6"/>',
  },
  {
    id: 'd_mint',
    name: '薄荷绿花边裙',
    thumbBox: DRESS_THUMB,
    svg:
      // cream lace petticoat ruffle
      '<path d="M88,400 Q100,414 112,400 Q124,414 136,400 Q148,414 160,400 Q172,414 184,400 Q196,414 208,400 Q220,414 232,400 L230,412 Q160,428 90,412 Z" fill="#F2FFF8" stroke="#62B28B" stroke-width="1.8"/>' +
      // mint skirt
      '<path d="M134,256 Q108,324 88,400 Q160,418 232,400 Q212,324 186,256 Z" fill="#9BE2C0" stroke="#4D9B76" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M136,274 Q122,338 110,398 M160,274 V404 M184,274 Q198,338 210,398" stroke="#6DC29A" stroke-width="2" fill="none" opacity="0.5"/>' +
      // puff sleeves
      '<path d="M116,208 C104,210 98,224 103,236 C108,244 122,244 130,234 C134,224 132,212 124,208 Z" fill="#B8EED4" stroke="#4D9B76" stroke-width="2.2"/>' +
      '<path d="M204,208 C216,210 222,224 217,236 C212,244 198,244 190,234 C186,224 188,212 196,208 Z" fill="#B8EED4" stroke="#4D9B76" stroke-width="2.2"/>' +
      // bodice + blush ribbon sash
      '<path d="M132,216 Q160,206 188,216 L186,260 Q160,268 134,260 Z" fill="#84D4AE" stroke="#4D9B76" stroke-width="2.3"/>' +
      '<path d="M138,216 Q160,226 182,216" stroke="#F0FFF8" stroke-width="3.2" fill="none" stroke-linecap="round"/>' +
      '<rect x="130" y="254" width="60" height="11" rx="5.5" fill="#F59CC2" stroke="#BF5D8A" stroke-width="1.8"/>' +
      // rose blossoms on skirt
      '<g><circle cx="130" cy="338" r="4.2" fill="#F79AC2"/><circle cx="136" cy="343" r="4.2" fill="#F79AC2"/><circle cx="134" cy="350" r="4.2" fill="#F79AC2"/><circle cx="126" cy="350" r="4.2" fill="#F79AC2"/><circle cx="124" cy="343" r="4.2" fill="#F79AC2"/><circle cx="130" cy="344" r="3" fill="#FFE07A"/></g>' +
      '<g><circle cx="188" cy="332" r="4.2" fill="#F79AC2"/><circle cx="194" cy="337" r="4.2" fill="#F79AC2"/><circle cx="192" cy="344" r="4.2" fill="#F79AC2"/><circle cx="184" cy="344" r="4.2" fill="#F79AC2"/><circle cx="182" cy="337" r="4.2" fill="#F79AC2"/><circle cx="188" cy="338" r="3" fill="#FFE07A"/></g>' +
      '<g><circle cx="158" cy="376" r="4.2" fill="#F79AC2"/><circle cx="164" cy="381" r="4.2" fill="#F79AC2"/><circle cx="162" cy="388" r="4.2" fill="#F79AC2"/><circle cx="154" cy="388" r="4.2" fill="#F79AC2"/><circle cx="152" cy="381" r="4.2" fill="#F79AC2"/><circle cx="158" cy="382" r="3" fill="#FFE07A"/></g>',
  },
];

// ----- SHOES (mandatory, 4) -----
const SHOES_THUMB = '118 444 84 54';
const PRINCESS_SHOES = [
  {
    id: 's_crystal',
    name: '水晶鞋',
    thumbBox: '124 434 72 72',
    svg:
      '<path d="M138,452 C130,455 126,464 129,473 C132,481 142,485 152,484 C160,483 166,477 165,468 C164,459 158,451 150,450 C145,449 141,450 138,452 Z" fill="#CBEAF9" stroke="#629EC4" stroke-width="2"/>' +
      '<ellipse cx="144" cy="463" rx="7" ry="3.5" fill="#FFFFFF" opacity="0.92"/>' +
      '<circle cx="147" cy="455" r="3.4" fill="#8CC6EA"/>' +
      '<path d="M182,452 C190,455 194,464 191,473 C188,481 178,485 168,484 C160,483 154,477 155,468 C156,459 162,451 170,450 C175,449 179,450 182,452 Z" fill="#CBEAF9" stroke="#629EC4" stroke-width="2"/>' +
      '<ellipse cx="176" cy="463" rx="7" ry="3.5" fill="#FFFFFF" opacity="0.92"/>' +
      '<circle cx="173" cy="455" r="3.4" fill="#8CC6EA"/>',
  },
  {
    id: 's_mary',
    name: '红色小皮鞋',
    thumbBox: SHOES_THUMB,
    svg:
      '<path d="M128,462 Q125,479 140,484 L162,484 Q166,471 159,462 Q145,455 128,462 Z" fill="#E35450" stroke="#962926" stroke-width="2"/>' +
      '<path d="M140,463 Q150,457 159,463" stroke="#962926" stroke-width="3" fill="none"/>' +
      '<circle cx="150" cy="461" r="2.8" fill="#FFD854"/>' +
      '<path d="M192,462 Q195,479 180,484 L158,484 Q154,471 161,462 Q175,455 192,462 Z" fill="#E35450" stroke="#962926" stroke-width="2"/>' +
      '<path d="M180,463 Q170,457 161,463" stroke="#962926" stroke-width="3" fill="none"/>' +
      '<circle cx="170" cy="461" r="2.8" fill="#FFD854"/>',
  },
  {
    id: 's_ballet',
    name: '粉色芭蕾鞋',
    thumbBox: SHOES_THUMB,
    svg:
      '<path d="M130,466 Q127,481 141,484 L160,484 Q164,472 157,466 Q145,460 130,466 Z" fill="#F9B0CE" stroke="#BD5A86" stroke-width="2"/>' +
      '<path d="M140,466 L151,448 M153,466 L140,448" stroke="#DE6A9D" stroke-width="2.6" stroke-linecap="round"/>' +
      '<circle cx="146" cy="451" r="3.4" fill="#DE6A9D"/>' +
      '<path d="M190,466 Q193,481 179,484 L160,484 Q156,472 163,466 Q175,460 190,466 Z" fill="#F9B0CE" stroke="#BD5A86" stroke-width="2"/>' +
      '<path d="M180,466 L169,448 M167,466 L180,448" stroke="#DE6A9D" stroke-width="2.6" stroke-linecap="round"/>' +
      '<circle cx="174" cy="451" r="3.4" fill="#DE6A9D"/>',
  },
  {
    id: 's_boot',
    name: '黄色小靴子',
    thumbBox: SHOES_THUMB,
    svg:
      '<path d="M130,452 L130,474 Q131,483 143,484 L160,484 L160,452 Q145,448 130,452 Z" fill="#F7C748" stroke="#B6801C" stroke-width="2"/>' +
      '<rect x="127" y="448" width="35" height="7" rx="3.5" fill="#FFF2B8" stroke="#B6801C" stroke-width="1.8"/>' +
      '<path d="M190,452 L190,474 Q189,483 177,484 L160,484 L160,452 Q175,448 190,452 Z" fill="#F7C748" stroke="#B6801C" stroke-width="2"/>' +
      '<rect x="158" y="448" width="35" height="7" rx="3.5" fill="#FFF2B8" stroke="#B6801C" stroke-width="1.8"/>',
  },
];

// ----- ACCESSORY (optional, 4) — `layer` picks the doll layer -----
const PRINCESS_ACC = [
  {
    id: 'a_pearl',
    name: '珍珠项链',
    layer: 'accFront',
    thumbBox: '128 210 64 34',
    svg:
      '<path d="M138,220 Q160,239 182,220" stroke="#D9BF82" stroke-width="2" fill="none"/>' +
      '<g fill="#FFFDF5" stroke="#D1B574" stroke-width="1.2"><circle cx="140" cy="221" r="3.6"/><circle cx="149" cy="228" r="3.8"/><circle cx="160" cy="231" r="4.5"/><circle cx="171" cy="228" r="3.8"/><circle cx="180" cy="221" r="3.6"/></g>' +
      '<circle cx="158.8" cy="229.6" r="1.4" fill="#FFFFFF"/>',
  },
  {
    id: 'a_wand',
    name: '魔法棒',
    layer: 'accFront',
    thumbBox: '226 230 48 80',
    svg:
      '<path d="M234,302 L250,250" stroke="#D49622" stroke-width="5.5" stroke-linecap="round"/>' +
      '<path d="M234,302 L250,250" stroke="#FFE184" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M250,234 L255.5,246.5 L269,247.5 L258.5,256.5 L261.5,270 L250,262 L238.5,270 L241.5,256.5 L231,247.5 L244.5,246.5 Z" fill="#FFE07A" stroke="#C48418" stroke-width="2" stroke-linejoin="round"/>' +
      '<circle cx="250" cy="252" r="3.8" fill="#F48BB4"/>' +
      '<circle cx="248.8" cy="250.8" r="1.2" fill="#FFFFFF"/>',
  },
  {
    id: 'a_bag',
    name: '小挎包',
    layer: 'accFront',
    thumbBox: '48 224 64 116',
    svg:
      '<path d="M108,232 Q86,268 74,300" stroke="#D86A98" stroke-width="4" fill="none"/>' +
      '<path d="M56,302 Q54,330 74,336 Q94,330 92,302 Q74,294 56,302 Z" fill="#F9B0CE" stroke="#B84F7D" stroke-width="2.2"/>' +
      '<path d="M56,302 Q74,316 92,302" stroke="#D86A98" stroke-width="2.5" fill="none"/>' +
      '<circle cx="74" cy="315" r="4.5" fill="#FFD854" stroke="#B67C16" stroke-width="1.4"/>',
  },
  {
    id: 'a_wings',
    name: '蝴蝶翅膀',
    layer: 'wingsBack',
    thumbBox: '34 208 252 152',
    svg:
      '<g stroke="#D686B0" stroke-width="2.2">' +
      '<path d="M158,244 Q94,200 52,238 Q34,262 60,292 Q40,322 80,346 Q124,342 158,300 Z" fill="#FAD2E8" opacity="0.82"/>' +
      '<path d="M162,244 Q226,200 268,238 Q286,262 260,292 Q280,322 240,346 Q196,342 162,300 Z" fill="#FAD2E8" opacity="0.82"/>' +
      '</g>' +
      '<path d="M158,252 Q110,224 78,246 Q64,264 84,284 Q70,308 98,324 Q128,318 158,292 Z" fill="#DDF3FF" opacity="0.72"/>' +
      '<path d="M162,252 Q210,224 242,246 Q256,264 236,284 Q250,308 222,324 Q192,318 162,292 Z" fill="#DDF3FF" opacity="0.72"/>' +
      '<circle cx="84" cy="260" r="6" fill="#FFFFFF" opacity="0.85"/><circle cx="100" cy="304" r="4.5" fill="#FFF2A8" opacity="0.9"/>' +
      '<circle cx="236" cy="260" r="6" fill="#FFFFFF" opacity="0.85"/><circle cx="220" cy="304" r="4.5" fill="#FFF2A8" opacity="0.9"/>',
  },
];

// ----- BACKGROUND (mandatory, 4) — CSS class on the stage, no doll SVG -----
const PRINCESS_BG = [
  {
    id: 'bg_castle',
    name: '城堡',
    cls: 'bg-castle',
    swatch: 'linear-gradient(180deg,#efd9ff,#fbcfe8)',
    emoji: '🏰',
  },
  {
    id: 'bg_garden',
    name: '花园',
    cls: 'bg-garden',
    swatch: 'linear-gradient(180deg,#d7f2df,#fff6cf)',
    emoji: '🌷',
  },
  {
    id: 'bg_ball',
    name: '舞会',
    cls: 'bg-ball',
    swatch: 'linear-gradient(180deg,#5b4a86,#caa24d)',
    emoji: '✨',
  },
  {
    id: 'bg_rainbow',
    name: '彩虹天空',
    cls: 'bg-rainbow',
    swatch: 'linear-gradient(180deg,#c4e8ff,#eafaff)',
    emoji: '🌈',
  },
];

// ----- CATEGORIES (tab order) -----
const PRINCESS_CATEGORIES = [
  { key: 'hair', label: '发型', emoji: '💇', optional: false, items: PRINCESS_HAIR },
  { key: 'hairAcc', label: '发饰', emoji: '👑', optional: true, items: PRINCESS_HAIRACC },
  { key: 'dress', label: '裙子', emoji: '👗', optional: false, items: PRINCESS_DRESS },
  { key: 'shoes', label: '鞋子', emoji: '👟', optional: false, items: PRINCESS_SHOES },
  { key: 'acc', label: '配饰', emoji: '💎', optional: true, items: PRINCESS_ACC },
  { key: 'bg', label: '背景', emoji: '🏰', optional: false, items: PRINCESS_BG },
];

const PRINCESS_DEFAULT_OUTFIT = {
  hair: 'h_twin',
  hairAcc: null,
  dress: 'd_pink',
  shoes: 's_crystal',
  acc: null,
  bg: 'bg_castle',
};

const PRINCESS_PRAISES = [
  '哇，真漂亮！',
  '太美啦，像仙女一样！',
  '这套搭配真棒！',
  '小公主闪闪发光！',
  '好看极了，转个圈吧！',
  '美美的小公主诞生啦！',
];
