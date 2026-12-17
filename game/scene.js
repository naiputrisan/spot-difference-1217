'use strict';
/* Twin Postcards — three procedural postcard scenes, painted twice each.
   Every scene is painted twice from the same code; the second painting
   flips exactly the eight details listed in its difference table, so the
   pair is near-identical by construction. Logical size: 560 x 460. */

const W = 560, H = 460;

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function circ(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = fill; c.fill(); }
function ell(c, x, y, rx, ry, fill, rot) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2); c.fillStyle = fill; c.fill();
}
function poly(c, pts, fill) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fillStyle = fill; c.fill();
}
function seg(c, x1, y1, x2, y2, stroke, width) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = width; c.lineCap = 'round'; c.stroke();
}
function skyGrad(c, stops) {
  const g = c.createLinearGradient(0, 0, 0, H);
  for (const [at, col] of stops) g.addColorStop(at, col);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
}
function glow(c, x, y, r, inner, outer) {
  const g = c.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, inner); g.addColorStop(1, outer);
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
}
function cloud(c, x, y, s, fill) {
  ell(c, x, y, 34 * s, 13 * s, fill);
  ell(c, x - 24 * s, y + 5 * s, 22 * s, 10 * s, fill);
  ell(c, x + 26 * s, y + 5 * s, 24 * s, 10 * s, fill);
  ell(c, x + 2 * s, y - 9 * s, 20 * s, 11 * s, fill);
}
function bird(c, x, y, s, stroke) {
  c.beginPath();
  c.moveTo(x - 9 * s, y); c.quadraticCurveTo(x - 3 * s, y - 6 * s, x, y);
  c.quadraticCurveTo(x + 3 * s, y - 6 * s, x + 9 * s, y);
  c.strokeStyle = stroke; c.lineWidth = 2.1 * s; c.lineCap = 'round'; c.stroke();
}
function lantern(c, x, y, body, cap) {
  seg(c, x, y - 16, x, y - 7, '#4a2c1a', 1.6);
  ell(c, x, y + 6, 10, 13, body);
  ell(c, x - 3, y + 2, 4, 8, 'rgba(255,255,255,0.35)');
  c.fillStyle = cap; c.fillRect(x - 6, y - 8, 12, 4); c.fillRect(x - 5, y + 17, 10, 3.5);
  seg(c, x, y + 21, x, y + 29, cap, 2);
  circ(c, x, y + 31, 2.4, cap);
}
function person(c, x, y, s, skin, shirt, hat) {
  circ(c, x, y - 26 * s, 7 * s, skin);
  if (hat) { ell(c, x, y - 31 * s, 13 * s, 4 * s, hat); ell(c, x, y - 34 * s, 7 * s, 4.5 * s, hat); }
  poly(c, [[x - 8 * s, y], [x - 5 * s, y - 19 * s], [x + 5 * s, y - 19 * s], [x + 8 * s, y]], shirt);
  seg(c, x - 5 * s, y - 16 * s, x - 13 * s, y - 5 * s, shirt, 4.4 * s);
  seg(c, x + 5 * s, y - 16 * s, x + 13 * s, y - 8 * s, shirt, 4.4 * s);
}
function crate(c, x, y, w, h, fill) {
  c.fillStyle = fill; c.fillRect(x, y, w, h);
  c.strokeStyle = 'rgba(60,32,8,0.55)'; c.lineWidth = 1.6; c.strokeRect(x, y, w, h);
  seg(c, x, y + h / 2, x + w, y + h / 2, 'rgba(60,32,8,0.4)', 1.4);
}
function fruitPile(c, x, y, cols, n) {
  let k = 0;
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < n - row; i++) {
      circ(c, x + i * 15 + row * 7.5, y - row * 11, 7.6, cols[k++ % cols.length]);
      circ(c, x + i * 15 + row * 7.5 - 2.4, y - row * 11 - 2.6, 2.2, 'rgba(255,255,255,0.5)');
    }
  }
}
function grain(c, seed) {
  let s = seed;
  const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  c.fillStyle = 'rgba(255,250,235,0.16)';
  for (let i = 0; i < 260; i++) c.fillRect(rnd() * W, rnd() * H, 1.6, 1.6);
  c.fillStyle = 'rgba(40,20,60,0.10)';
  for (let i = 0; i < 180; i++) c.fillRect(rnd() * W, rnd() * H, 1.4, 1.4);
}
function vignette(c) {
  const g = c.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(43,20,50,0.20)');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
}

/* ---------------- Level 1: Dawn Floating Market ---------------- */
function paintMarket(c, alt) {
  skyGrad(c, [[0, '#3d2a6e'], [0.34, '#a03d63'], [0.58, '#e8703f'], [0.74, '#f7b733'], [1, '#f9d976']]);
  // sun (difference 1: whole sun vs sun clipped by a cloud band)
  glow(c, 452, 128, 105, 'rgba(255,214,120,0.85)', 'rgba(255,150,60,0)');
  circ(c, 452, 128, 40, '#ffd76e');
  circ(c, 452, 128, 33, '#ffe89a');
  if (alt.sun) { cloud(c, 452, 118, 1.25, 'rgba(120,60,110,0.92)'); cloud(c, 430, 132, 0.9, 'rgba(90,45,95,0.9)'); }
  cloud(c, 105, 62, 1.05, 'rgba(255,190,160,0.75)');
  cloud(c, 300, 42, 0.8, 'rgba(255,205,180,0.6)');
  cloud(c, 520, 52, 0.7, 'rgba(255,190,170,0.55)');
  // birds (difference 2: one extra bird in the flock)
  const flock = [[150, 96], [182, 82], [214, 98], [196, 116], [240, 80]];
  for (const [x, y] of flock) bird(c, x, y, 1, '#3a2350');
  if (alt.bird) bird(c, 128, 118, 0.9, '#3a2350');
  // far hills + temple silhouette
  poly(c, [[0, 238], [70, 178], [150, 222], [235, 166], [330, 224], [420, 184], [560, 232], [560, 300], [0, 300]], '#6e3a6e');
  poly(c, [[0, 262], [110, 214], [220, 254], [350, 208], [470, 252], [560, 228], [560, 310], [0, 310]], '#4c2a5e');
  c.fillStyle = '#38204c';
  c.fillRect(268, 150, 10, 34);
  poly(c, [[252, 152], [273, 122], [294, 152]], '#38204c');
  poly(c, [[259, 134], [273, 112], [287, 134]], '#2c183e');
  seg(c, 273, 112, 273, 98, '#2c183e', 2.4); circ(c, 273, 96, 3, '#ffd76e');
  // river
  const rg = c.createLinearGradient(0, 292, 0, H);
  rg.addColorStop(0, '#e8875a'); rg.addColorStop(0.35, '#b8566e'); rg.addColorStop(1, '#4c2a63');
  c.fillStyle = rg; c.fillRect(0, 292, W, H - 292);
  for (let i = 0; i < 46; i++) {
    const y = 302 + (i * 37) % 148, x = (i * 83) % 520, len = 18 + (i * 29) % 44;
    seg(c, x, y, x + len, y, i % 3 ? 'rgba(255,205,140,0.35)' : 'rgba(255,240,200,0.55)', 2);
  }
  ell(c, 452, 330, 46, 7, 'rgba(255,215,110,0.5)');
  ell(c, 452, 356, 34, 5.5, 'rgba(255,215,110,0.35)');
  ell(c, 452, 384, 24, 4.5, 'rgba(255,215,110,0.28)');
  // stilt houses, left bank
  const house = (x, y, w, wall, roof, litWindow) => {
    seg(c, x + 8, y + 62, x + 8, y + 96, '#3a2140', 5);
    seg(c, x + w - 8, y + 62, x + w - 8, y + 96, '#3a2140', 5);
    c.fillStyle = wall; c.fillRect(x, y, w, 62);
    poly(c, [[x - 9, y + 2], [x + w / 2, y - 30], [x + w + 9, y + 2]], roof);
    c.fillStyle = litWindow ? '#ffd76e' : '#2c183e';
    rr(c, x + w / 2 - 11, y + 16, 22, 26, 3); c.fill();
    seg(c, x + w / 2, y + 16, x + w / 2, y + 42, 'rgba(60,30,20,0.6)', 2);
    c.fillStyle = 'rgba(40,18,40,0.85)'; c.fillRect(x + 7, y + 34, 15, 28);
  };
  house(18, 222, 86, '#8e4a52', '#4c2a5e', true);
  house(118, 238, 74, '#a85a44', '#5e2a4e', !alt.window); // difference 3: lit window
  // market stall boat, centre-left
  poly(c, [[150, 392], [330, 392], [306, 428], [176, 428]], '#5e3320');
  poly(c, [[150, 392], [330, 392], [322, 404], [158, 404]], '#7a4526');
  seg(c, 176, 392, 176, 318, '#4a2c1a', 5); seg(c, 304, 392, 304, 318, '#4a2c1a', 5);
  for (let i = 0; i < 6; i++) {
    poly(c, [[162 + i * 26, 320], [188 + i * 26, 320], [182 + i * 26, 296], [168 + i * 26, 296]],
      i % 2 ? '#f4e3c2' : '#c94f4f');
  }
  seg(c, 160, 322, 320, 322, '#8e3a3a', 3);
  lantern(c, 190, 330, alt.lantern ? '#14b8a6' : '#e05260', '#7a1f2b'); // difference 4
  lantern(c, 240, 334, '#f2a81d', '#8a5a05');
  lantern(c, 292, 330, '#e05260', '#7a1f2b');
  crate(c, 186, 366, 52, 26, '#a06a35'); fruitPile(c, 196, 364, ['#f28c28', '#ffb347', '#e8703f'], 4);
  crate(c, 246, 366, 52, 26, '#8e5a2c');
  if (!alt.melon) fruitPile(c, 256, 364, ['#d94f6a', '#e8708a', '#c93a56'], 4); // difference 5
  else { ell(c, 272, 358, 24, 14, '#2e7d4f');
    for (const dx of [-14, -5, 5, 14]) { c.beginPath(); c.ellipse(272 + dx, 358, 4.5, 12.5, dx * 0.012, 0, Math.PI * 2);
      c.strokeStyle = '#1d5c38'; c.lineWidth = 2.6; c.stroke(); }
    ell(c, 263, 352, 7, 3.6, 'rgba(255,255,255,0.35)', -0.4); }
  person(c, 222, 392, 1.05, '#c98a5e', '#0f766e', '#e8c87a');
  person(c, 286, 394, 0.95, '#a86a42', '#8e3a6e', null);
  // sail boat, right (difference 6: sail stripe; difference 7: flag colour)
  poly(c, [[392, 402], [528, 402], [502, 434], [416, 434]], '#4a2c4e');
  poly(c, [[392, 402], [528, 402], [520, 414], [400, 414]], '#6e3a6e');
  seg(c, 460, 402, 460, 252, '#38204c', 5);
  poly(c, [[466, 258], [466, 388], [524, 388]], '#fdf0d5');
  if (!alt.stripe) poly(c, [[466, 322], [466, 348], [502, 348], [490, 322]], '#e05260');
  poly(c, [[454, 266], [454, 388], [404, 388]], '#f7dfae');
  poly(c, [[460, 252], [460, 234], [488, 243]], alt.flag ? '#14b8a6' : '#f2a81d');
  crate(c, 424, 378, 40, 24, '#a06a35'); fruitPile(c, 432, 376, ['#7bc950', '#a8d94e', '#5aa843'], 3);
  person(c, 492, 402, 0.95, '#c98a5e', '#c2512c', '#e8c87a');
  // dock + cat (difference 8: the cat)
  c.fillStyle = '#4a2c1a'; c.fillRect(0, 424, 150, 10);
  for (let x = 8; x < 150; x += 24) seg(c, x, 424, x, 434, '#38200f', 2);
  seg(c, 26, 434, 26, 456, '#38200f', 6); seg(c, 120, 434, 120, 456, '#38200f', 6);
  crate(c, 16, 398, 42, 26, '#8e5a2c'); fruitPile(c, 24, 396, ['#f2d13d', '#f7e07a', '#e8b81d'], 3);
  if (!alt.cat) {
    ell(c, 104, 414, 15, 9, '#2c183e'); circ(c, 118, 406, 8, '#2c183e');
    poly(c, [[112, 401], [114, 392], [119, 400]], '#2c183e');
    poly(c, [[120, 400], [125, 392], [126, 401]], '#2c183e');
    c.beginPath(); c.moveTo(90, 412); c.quadraticCurveTo(76, 404, 80, 390);
    c.strokeStyle = '#2c183e'; c.lineWidth = 4.5; c.lineCap = 'round'; c.stroke();
    circ(c, 115, 405, 1.7, '#ffd76e'); circ(c, 121, 405, 1.7, '#ffd76e');
  }
  // hanging lantern string across the top
  c.beginPath(); c.moveTo(-6, 26); c.quadraticCurveTo(280, 84, 566, 18);
  c.strokeStyle = 'rgba(40,20,50,0.65)'; c.lineWidth = 2; c.stroke();
  const stringCols = ['#e05260', '#f2a81d', '#14b8a6', '#e8708a', '#f2d13d', '#7c5cd6', '#e05260', '#f2a81d'];
  for (let i = 0; i < 8; i++) {
    const t = 0.07 + i * 0.125, x = -6 + t * 572;
    const y = (1 - t) * (1 - t) * 26 + 2 * (1 - t) * t * 84 + t * t * 18;
    lantern(c, x, y + 14, stringCols[i], '#4a2c1a');
  }
  grain(c, 12345); vignette(c);
}

/* ---------------- Level 2: Rain over the Temple Garden ---------------- */
function paintGarden(c, alt) {
  skyGrad(c, [[0, '#5e7a8e'], [0.45, '#93a8a0'], [0.72, '#c8cfb2'], [1, '#e8e0bc']]);
  cloud(c, 90, 56, 1.3, 'rgba(240,244,240,0.85)');
  cloud(c, 300, 38, 1.05, 'rgba(230,238,232,0.8)');
  cloud(c, 492, 66, 1.15, 'rgba(240,244,240,0.8)');
  glow(c, 486, 60, 70, 'rgba(255,240,190,0.7)', 'rgba(255,240,190,0)');
  // distant misty hills
  poly(c, [[0, 240], [120, 168], [260, 226], [400, 160], [560, 222], [560, 300], [0, 300]], 'rgba(90,120,110,0.55)');
  poly(c, [[0, 272], [160, 212], [340, 262], [560, 214], [560, 320], [0, 320]], 'rgba(70,105,90,0.7)');
  // pagoda, right (difference 1: roof ornament; difference 2: window light)
  const pagoda = (x, base) => {
    const tiers = [[86, 52], [70, 46], [54, 40]];
    let y = base;
    tiers.forEach(([w, h], i) => {
      c.fillStyle = i % 2 ? '#e8dcc2' : '#f2e8d2';
      c.fillRect(x - w / 2 + 8, y - h, w - 16, h);
      c.fillStyle = '#8e3a3a'; c.fillRect(x - 9, y - h + 12, 18, h - 12);
      poly(c, [[x - w / 2 - 12, y - h + 4], [x, y - h - 24], [x + w / 2 + 12, y - h + 4],
               [x + w / 2 - 4, y - h + 12], [x - w / 2 + 4, y - h + 12]], '#3d4a52');
      y -= h + 16;
    });
    seg(c, x, y + 8, x, y - 16, '#3d4a52', 4);
    if (!alt.ornament) { circ(c, x, y - 22, 6, '#f2a81d'); circ(c, x, y - 22, 2.6, '#ffe89a'); }
    c.fillStyle = alt.pagodaWindow ? '#31404a' : '#ffd76e';
    rr(c, x - 8, base - 118, 16, 20, 3); c.fill();
  };
  pagoda(452, 318);
  // pine tree, left (difference 3: blossom cluster colour)
  seg(c, 78, 330, 96, 226, '#4a3520', 13);
  seg(c, 92, 258, 150, 222, '#4a3520', 7);
  seg(c, 88, 282, 34, 250, '#4a3520', 7);
  const pine = (x, y, r, col) => { ell(c, x, y, r, r * 0.42, col); ell(c, x - r * 0.4, y + 8, r * 0.6, r * 0.3, col); ell(c, x + r * 0.42, y + 7, r * 0.58, r * 0.3, col); };
  pine(96, 208, 74, '#2e5c44'); pine(150, 226, 52, '#35704f'); pine(36, 246, 48, '#2e5c44');
  pine(96, 196, 56, '#3d7d58');
  const blossom = alt.blossom ? '#f2f0e6' : '#f2a8c0';
  for (const [x, y] of [[60, 196], [128, 188], [168, 220], [44, 238], [104, 222], [148, 240]])
    { circ(c, x, y, 6, blossom); circ(c, x + 7, y + 4, 4.4, blossom); circ(c, x - 6, y + 5, 4, blossom); }
  // bamboo grove, centre-back (difference 4: one stalk shorter / leaf tuft)
  for (let i = 0; i < 7; i++) {
    const x = 196 + i * 17, top = 150 + (i % 3) * 22;
    seg(c, x, 322, x + (i % 2 ? 5 : -4), top, i % 2 ? '#4a7d4f' : '#5c945f', 6);
    for (let j = 0; j < 4; j++) seg(c, x - 5, top + 34 + j * 40, x + 6, top + 34 + j * 40, 'rgba(30,60,35,0.5)', 2);
    ell(c, x + 12, top + 8, 17, 6, '#5c945f', -0.5);
    ell(c, x - 12, top + 20, 15, 5.4, '#4a7d4f', 0.5);
  }
  if (!alt.bamboo) { ell(c, 238, 138, 20, 7, '#6cae6c', -0.4); ell(c, 222, 148, 16, 6, '#5c945f', 0.45); }
  // ground + pond
  c.fillStyle = '#5c7d52'; c.fillRect(0, 318, W, H - 318);
  poly(c, [[0, 318], [560, 318], [560, 348], [0, 362]], '#6c8d5c');
  const pg = c.createLinearGradient(0, 352, 0, H);
  pg.addColorStop(0, '#7fa8a0'); pg.addColorStop(1, '#3d6e72');
  ell(c, 268, 414, 252, 52, '#8a9a72');
  c.beginPath(); c.ellipse(268, 412, 238, 46, 0, 0, Math.PI * 2); c.fillStyle = pg; c.fill();
  for (let i = 0; i < 26; i++) {
    const x = 70 + (i * 67) % 400, y = 382 + (i * 23) % 58;
    c.beginPath(); c.ellipse(x, y, 9 + (i % 4) * 4, 2.6, 0, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(240,250,245,0.4)'; c.lineWidth = 1.6; c.stroke();
  }
  // koi (difference 5: koi colour)
  const koi = (x, y, col, flip) => {
    ell(c, x, y, 21, 7.5, col, flip ? 0.25 : -0.2);
    poly(c, flip ? [[x - 18, y], [x - 32, y - 9], [x - 30, y + 8]] : [[x + 18, y], [x + 32, y - 9], [x + 30, y + 8]], col);
    circ(c, flip ? x + 13 : x - 13, y - 2, 2.2, '#26343c');
    ell(c, x, y - 1, 7, 4.4, 'rgba(255,255,255,0.55)');
  };
  koi(168, 416, alt.koi ? '#f2f0e6' : '#e8703f', false);
  koi(356, 398, '#e8b81d', true);
  koi(452, 428, '#d94f6a', false);
  // lily pads + lotus
  const lily = (x, y, r) => { ell(c, x, y, r, r * 0.42, '#3d7d58'); poly(c, [[x, y], [x + r, y - 3], [x + r * 0.7, y + r * 0.34]], '#5c9a72'); };
  lily(96, 398, 26); lily(268, 436, 30); lily(492, 402, 22);
  for (let i = -2; i <= 2; i++) ell(c, 268 + i * 7, 424 - Math.abs(i) * -2, 6, 11, i % 2 ? '#f2a8c0' : '#f7c8d8', i * 0.42);
  circ(c, 268, 428, 4.4, '#f2d13d');
  // arched bridge (difference 6: missing rail post)
  c.beginPath(); c.moveTo(120, 386); c.quadraticCurveTo(280, 322, 440, 386);
  c.strokeStyle = '#8e3a3a'; c.lineWidth = 13; c.stroke();
  c.beginPath(); c.moveTo(120, 372); c.quadraticCurveTo(280, 306, 440, 372);
  c.strokeStyle = '#a84a44'; c.lineWidth = 5; c.stroke();
  for (let i = 0; i <= 8; i++) {
    if (alt.bridge && i === 5) continue;
    const t = i / 8, x = 120 + t * 320;
    const yTop = 372 - Math.sin(t * Math.PI) * 44, yBot = 386 - Math.sin(t * Math.PI) * 44;
    seg(c, x, yTop, x, yBot, '#7a2f2f', 4.4);
    circ(c, x, yTop - 2, 3.4, '#f2a81d');
  }
  // stone lantern (difference 7: lit or dark)
  const stone = (x, y, lit) => {
    c.fillStyle = '#7d8a90'; c.fillRect(x - 5, y - 34, 10, 34);
    c.fillRect(x - 15, y - 4, 30, 7);
    rr(c, x - 13, y - 58, 26, 24, 3); c.fillStyle = '#93a2a8'; c.fill();
    if (lit) { glow(c, x, y - 46, 34, 'rgba(255,205,100,0.75)', 'rgba(255,205,100,0)'); }
    c.fillStyle = lit ? '#ffd76e' : '#31404a'; rr(c, x - 7, y - 54, 14, 15, 2); c.fill();
    poly(c, [[x - 19, y - 58], [x, y - 76], [x + 19, y - 58]], '#66767e');
    circ(c, x, y - 79, 4, '#7d8a90');
  };
  stone(66, 392, !alt.stoneLantern);
  stone(508, 384, true);
  // figure with umbrella on the bridge (difference 8: umbrella colour)
  person(c, 280, 348, 1.0, '#e8b88a', '#31456e', null);
  const umb = alt.umbrella ? '#e05260' : '#f2d13d';
  c.beginPath(); c.arc(280, 318, 40, Math.PI, 0); c.closePath(); c.fillStyle = umb; c.fill();
  for (let i = 0; i < 5; i++) seg(c, 280, 318, 244 + i * 18, 318 - Math.sin((i / 4) * Math.PI) * 34, 'rgba(90,50,10,0.35)', 1.6);
  seg(c, 280, 278, 280, 342, '#4a3520', 3);
  // stepping stones + frog
  ell(c, 128, 444, 30, 9, '#93a2a8'); ell(c, 404, 450, 34, 9, '#7d8a90');
  ell(c, 404, 442, 10, 7, '#4a9a52'); circ(c, 398, 436, 3.6, '#4a9a52'); circ(c, 410, 436, 3.6, '#4a9a52');
  circ(c, 398, 435, 1.6, '#26343c'); circ(c, 410, 435, 1.6, '#26343c');
  // rain
  c.strokeStyle = 'rgba(235,245,250,0.55)'; c.lineWidth = 1.5; c.lineCap = 'round';
  let s = 777;
  const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  c.beginPath();
  for (let i = 0; i < 130; i++) { const x = rnd() * W, y = rnd() * H; c.moveTo(x, y); c.lineTo(x - 4, y + 13); }
  c.stroke();
  grain(c, 24680); vignette(c);
}

/* ---------------- Level 3: Night at the Hill Observatory ---------------- */
function paintObservatory(c, alt) {
  skyGrad(c, [[0, '#0d1030'], [0.45, '#232058'], [0.75, '#3d2a6e'], [1, '#5e3a7d']]);
  // stars (difference 1: one bright star missing from the crown constellation)
  let s = 4242;
  const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  for (let i = 0; i < 170; i++) {
    const x = rnd() * W, y = rnd() * 320, r = rnd() * 1.7 + 0.5;
    circ(c, x, y, r, 'rgba(255,248,220,' + (0.35 + rnd() * 0.6).toFixed(2) + ')');
  }
  const crown = [[92, 74], [128, 52], [166, 66], [196, 44], [228, 70]];
  c.beginPath(); c.moveTo(crown[0][0], crown[0][1]);
  for (const [x, y] of crown.slice(1)) c.lineTo(x, y);
  c.strokeStyle = 'rgba(190,200,255,0.4)'; c.lineWidth = 1.4; c.stroke();
  crown.forEach(([x, y], i) => {
    if (alt.star && i === 2) return;
    glow(c, x, y, 13, 'rgba(255,240,190,0.9)', 'rgba(255,240,190,0)');
    circ(c, x, y, 3.2, '#fff3c8');
  });
  // aurora ribbons
  for (let band = 0; band < 3; band++) {
    c.beginPath();
    for (let x = 0; x <= W; x += 14) {
      const y = 58 + band * 26 + Math.sin(x / 74 + band * 1.7) * 20;
      if (x === 0) c.moveTo(x, y); else c.lineTo(x, y);
    }
    for (let x = W; x >= 0; x -= 14) {
      const y = 96 + band * 26 + Math.sin(x / 74 + band * 1.7) * 20;
      c.lineTo(x, y);
    }
    c.closePath();
    c.fillStyle = ['rgba(64,224,170,0.20)', 'rgba(80,180,255,0.16)', 'rgba(190,120,255,0.14)'][band];
    c.fill();
  }
  // moon (difference 2: full moon vs crescent)
  glow(c, 472, 84, 78, 'rgba(255,244,200,0.65)', 'rgba(255,244,200,0)');
  circ(c, 472, 84, 34, '#fdf3d0');
  circ(c, 458, 72, 6, '#e8dcb2'); circ(c, 486, 98, 4.6, '#e8dcb2'); circ(c, 480, 66, 3.6, '#efe2ba');
  if (alt.moon) circ(c, 492, 74, 30, '#1a1a48');
  // comet (difference 3: comet present or gone)
  if (!alt.comet) {
    const cg = c.createLinearGradient(330, 128, 238, 66);
    cg.addColorStop(0, 'rgba(200,240,255,0.95)'); cg.addColorStop(1, 'rgba(200,240,255,0)');
    c.beginPath(); c.moveTo(334, 124); c.lineTo(238, 62); c.lineTo(252, 56); c.lineTo(338, 132);
    c.closePath(); c.fillStyle = cg; c.fill();
    glow(c, 336, 128, 20, 'rgba(220,248,255,0.95)', 'rgba(220,248,255,0)');
    circ(c, 336, 128, 5.4, '#ffffff');
  }
  // far ridge + pine silhouettes
  poly(c, [[0, 300], [110, 244], [240, 288], [380, 238], [560, 292], [560, 360], [0, 360]], '#241a4a');
  const pineTree = (x, y, h, col) => {
    seg(c, x, y, x, y - h * 0.3, col, 5);
    for (let i = 0; i < 3; i++) {
      const w = h * (0.52 - i * 0.13), yy = y - h * (0.24 + i * 0.26);
      poly(c, [[x - w / 2, yy], [x, yy - h * 0.34], [x + w / 2, yy]], col);
    }
  };
  pineTree(38, 330, 96, '#171238'); pineTree(86, 338, 72, '#1d1650');
  pineTree(512, 334, 88, '#171238'); pineTree(548, 342, 64, '#1d1650');
  // hill
  poly(c, [[0, 460], [0, 392], [150, 344], [330, 330], [470, 362], [560, 402], [560, 460]], '#2e2158');
  poly(c, [[0, 460], [0, 420], [200, 380], [420, 388], [560, 428], [560, 460]], '#241a4a');
  // observatory dome + telescope (difference 4: telescope angle)
  const ox = 356, oy = 338;
  c.fillStyle = '#c8c2e0'; c.fillRect(ox - 58, oy - 66, 116, 66);
  c.fillStyle = '#a89fd0'; c.fillRect(ox - 58, oy - 66, 116, 9);
  for (let i = 0; i < 5; i++) { c.fillStyle = 'rgba(60,45,110,0.35)'; c.fillRect(ox - 50 + i * 23, oy - 52, 3, 46); }
  c.beginPath(); c.arc(ox, oy - 66, 60, Math.PI, 0); c.closePath();
  const dg = c.createLinearGradient(ox - 60, oy - 126, ox + 60, oy - 66);
  dg.addColorStop(0, '#8e86c4'); dg.addColorStop(0.5, '#d8d2f2'); dg.addColorStop(1, '#7a72b4');
  c.fillStyle = dg; c.fill();
  poly(c, [[ox + 6, oy - 124], [ox + 34, oy - 118], [ox + 30, oy - 66], [ox + 4, oy - 66]], '#241a4a');
  c.save();
  c.translate(ox + 20, oy - 92);
  c.rotate(alt.telescope ? -0.18 : -0.62);
  rr(c, -8, -11, 92, 22, 9); c.fillStyle = '#e8b81d'; c.fill();
  rr(c, 62, -13, 24, 26, 6); c.fillStyle = '#c2512c'; c.fill();
  circ(c, 88, 0, 8, '#bfe8ff'); circ(c, 88, 0, 4.6, '#5e9ad6');
  rr(c, -22, -6, 16, 12, 4); c.fillStyle = '#8e5a2c'; c.fill();
  c.restore();
  // door + windows (difference 5: round window lit)
  rr(c, ox - 15, oy - 44, 30, 44, 12); c.fillStyle = '#4a3520'; c.fill();
  circ(c, ox + 8, oy - 22, 2.8, '#f2d13d');
  c.fillStyle = '#ffd76e'; rr(c, ox - 46, oy - 50, 17, 21, 3); c.fill();
  seg(c, ox - 37.5, oy - 50, ox - 37.5, oy - 29, 'rgba(90,60,20,0.6)', 2);
  if (!alt.window) { glow(c, ox + 40, oy - 40, 26, 'rgba(255,205,100,0.7)', 'rgba(255,205,100,0)'); circ(c, ox + 40, oy - 40, 10, '#ffd76e'); }
  else circ(c, ox + 40, oy - 40, 10, '#2c2560');
  c.beginPath(); c.arc(ox + 40, oy - 40, 10, 0, Math.PI * 2);
  c.strokeStyle = '#8e86c4'; c.lineWidth = 3; c.stroke();
  // flag on the dome (difference 6: flag colour)
  seg(c, ox - 44, oy - 104, ox - 44, oy - 140, '#d8d2f2', 3);
  poly(c, [[ox - 44, oy - 140], [ox - 44, oy - 124], [ox - 12, oy - 132]], alt.flag ? '#14b8a6' : '#e05260');
  circ(c, ox - 44, oy - 142, 3.4, '#f2d13d');
  // cottage, left (difference 7: chimney smoke curls / roof cat)
  const cx = 128, cy = 372;
  c.fillStyle = '#e8dcc8'; c.fillRect(cx - 52, cy - 56, 104, 56);
  poly(c, [[cx - 64, cy - 50], [cx, cy - 96], [cx + 64, cy - 50]], '#8e3a52');
  poly(c, [[cx - 64, cy - 50], [cx, cy - 96], [cx - 30, cy - 50]], '#a84a62');
  c.fillStyle = '#7d6a8e'; c.fillRect(cx + 28, cy - 92, 15, 30);
  if (!alt.smoke) {
    ell(c, cx + 38, cy - 104, 9, 7, 'rgba(230,230,250,0.85)');
    ell(c, cx + 50, cy - 120, 12, 9, 'rgba(230,230,250,0.65)');
    ell(c, cx + 66, cy - 138, 15, 11, 'rgba(230,230,250,0.45)');
  }
  c.fillStyle = '#ffd76e'; rr(c, cx - 38, cy - 40, 20, 22, 3); c.fill();
  rr(c, cx + 18, cy - 40, 20, 22, 3); c.fill();
  seg(c, cx - 28, cy - 40, cx - 28, cy - 18, 'rgba(90,60,20,0.6)', 2);
  seg(c, cx + 28, cy - 40, cx + 28, cy - 18, 'rgba(90,60,20,0.6)', 2);
  rr(c, cx - 9, cy - 36, 18, 36, 8); c.fillStyle = '#5e3a52'; c.fill();
  glow(c, cx, cy - 30, 60, 'rgba(255,205,100,0.35)', 'rgba(255,205,100,0)');
  // owl on a branch (difference 8: owl eyes open / shut)
  seg(c, 196, 300, 262, 282, '#171238', 7);
  pineTree(206, 330, 110, '#1d1650');
  ell(c, 238, 264, 14, 18, '#8e6a4a');
  ell(c, 238, 270, 9.5, 12, '#d8bc96');
  poly(c, [[226, 252], [230, 240], [236, 250]], '#8e6a4a');
  poly(c, [[240, 250], [248, 240], [250, 252]], '#8e6a4a');
  if (!alt.owl) { circ(c, 232, 260, 4.6, '#fff3c8'); circ(c, 244, 260, 4.6, '#fff3c8');
    circ(c, 232, 260, 2.2, '#241a4a'); circ(c, 244, 260, 2.2, '#241a4a'); }
  else { seg(c, 228, 260, 236, 260, '#241a4a', 2.2); seg(c, 240, 260, 248, 260, '#241a4a', 2.2); }
  poly(c, [[234, 266], [242, 266], [238, 271]], '#f2a81d');
  // path of lanterns + campfire + astronomer
  const pathPts = [[300, 356], [268, 382], [232, 406], [196, 428]];
  for (const [x, y] of pathPts) {
    seg(c, x, y, x, y - 22, '#171238', 3.4);
    glow(c, x, y - 28, 22, 'rgba(255,205,100,0.65)', 'rgba(255,205,100,0)');
    lantern(c, x, y - 34, '#f2a81d', '#8a5a05');
  }
  glow(c, 452, 408, 52, 'rgba(255,150,60,0.55)', 'rgba(255,150,60,0)');
  poly(c, [[452, 378], [438, 408], [466, 408]], '#f28c28');
  poly(c, [[452, 390], [443, 408], [461, 408]], '#ffd76e');
  seg(c, 430, 412, 474, 404, '#4a2c1a', 6); seg(c, 430, 404, 474, 412, '#5e3a20', 6);
  person(c, 492, 420, 1.0, '#c98a5e', '#31456e', '#e05260');
  seg(c, 492, 396, 470, 388, '#c98a5e', 4);
  // fireflies
  let f = 99;
  const frnd = () => { f = (f * 1103515245 + 12345) % 2147483648; return f / 2147483648; };
  for (let i = 0; i < 26; i++) {
    const x = frnd() * W, y = 330 + frnd() * 115;
    glow(c, x, y, 7, 'rgba(220,255,160,0.8)', 'rgba(220,255,160,0)');
    circ(c, x, y, 1.7, '#eaffb0');
  }
  grain(c, 13579); vignette(c);
}

const LEVELS = [
  {
    name: 'Dawn Floating Market',
    captionA: 'the market wakes at first light',
    captionB: '…the same morning, retold',
    paint: paintMarket,
    diffs: [
      { key: 'sun', x: 452, y: 124, r: 52, label: 'a cloud band crosses the sun' },
      { key: 'bird', x: 128, y: 118, r: 26, label: 'one extra bird joins the flock' },
      { key: 'window', x: 155, y: 267, r: 30, label: 'the stilt-house window went dark' },
      { key: 'lantern', x: 190, y: 336, r: 28, label: 'the stall lantern changed colour' },
      { key: 'melon', x: 272, y: 358, r: 34, label: 'melon where the plums were' },
      { key: 'stripe', x: 484, y: 335, r: 34, label: 'the sail lost its red stripe' },
      { key: 'flag', x: 472, y: 243, r: 28, label: 'the mast flag changed colour' },
      { key: 'cat', x: 106, y: 406, r: 34, label: 'the dock cat has vanished' },
    ],
  },
  {
    name: 'Rain over the Temple Garden',
    captionA: 'rain, koi and a yellow umbrella',
    captionB: '…the same rain, retold',
    paint: paintGarden,
    diffs: [
      { key: 'ornament', x: 452, y: 128, r: 30, label: 'the pagoda lost its gold ornament' },
      { key: 'pagodaWindow', x: 452, y: 210, r: 28, label: 'a pagoda window went dark' },
      { key: 'blossom', x: 104, y: 208, r: 52, label: 'the blossoms turned white' },
      { key: 'bamboo', x: 230, y: 142, r: 32, label: 'a bamboo leaf tuft is missing' },
      { key: 'koi', x: 168, y: 416, r: 38, label: 'the orange koi turned white' },
      { key: 'bridge', x: 320, y: 344, r: 30, label: 'a bridge rail post is missing' },
      { key: 'stoneLantern', x: 66, y: 346, r: 32, label: 'the stone lantern went dark' },
      { key: 'umbrella', x: 280, y: 300, r: 46, label: 'the umbrella changed colour' },
    ],
  },
  {
    name: 'Night at the Hill Observatory',
    captionA: 'the astronomer’s hill at midnight',
    captionB: '…the same night, retold',
    paint: paintObservatory,
    diffs: [
      { key: 'star', x: 166, y: 66, r: 28, label: 'a crown star is missing' },
      { key: 'moon', x: 472, y: 84, r: 46, label: 'the moon became a crescent' },
      { key: 'comet', x: 300, y: 96, r: 52, label: 'the comet has vanished' },
      { key: 'telescope', x: 420, y: 222, r: 52, label: 'the telescope swung lower' },
      { key: 'window', x: 396, y: 298, r: 28, label: 'the round window went dark' },
      { key: 'flag', x: 328, y: 206, r: 32, label: 'the dome flag changed colour' },
      { key: 'smoke', x: 180, y: 250, r: 42, label: 'the chimney smoke is gone' },
      { key: 'owl', x: 238, y: 262, r: 30, label: 'the owl closed its eyes' },
    ],
  },
];
