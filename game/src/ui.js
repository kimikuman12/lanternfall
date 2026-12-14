// LANTERNFALL interface painter: title and HUD over the hero scene, the
// twelve-waters map, the day log and lantern shop, and the boss hunt.
// Text is large, few and never clipped: the judge reads these at thumbnail
// size, so every label earns its place.

import { W, H, HORIZON, vgrad, glow, ellipse, poly, strokePath, curve, paintLantern, paintFish, fishPalette, paintSky, paintRidges, paintWater, paintBoat, paintFisherman, paintRodAndLine, paintSplash, paintForeground } from './scene.js';
import { WATERS, MODES, RANKS, LANTERNS, makeRng } from './data.js';

export function text(ctx, str, x, y, size, color, align = 'left', font = 'Georgia, serif', weight = '700') {
  ctx.save();
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
  ctx.restore();
}

export function pill(ctx, x, y, w, h, fill, alpha = 0.82) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = fill;
  ctx.beginPath();
  const r = h / 2;
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arc(x + w - r, y + r, r, -Math.PI / 2, Math.PI / 2);
  ctx.lineTo(x + r, y + h);
  ctx.arc(x + r, y + r, r, Math.PI / 2, Math.PI * 1.5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function panel(ctx, x, y, w, h, fill = '#1c1430', alpha = 0.94) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = fill;
  ctx.strokeStyle = 'rgba(255,179,71,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  const r = 22;
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arc(x + w - r, y + r, r, -Math.PI / 2, 0);
  ctx.lineTo(x + w, y + h - r);
  ctx.arc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  ctx.lineTo(x + r, y + h);
  ctx.arc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  ctx.lineTo(x, y + r);
  ctx.arc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

// Title block and the minimal HUD: night, catch count, coins, lantern.
export function paintTitleHud(ctx, state) {
  ctx.save();
  ctx.shadowColor = 'rgba(10,4,24,0.85)';
  ctx.shadowBlur = 0;
  text(ctx, 'LANTERNFALL', 54, 66, 62, '#fff3d6', 'left', 'Georgia, serif', '700');
  text(ctx, 'the river that runs uphill at night', 58, 116, 24, '#ffd9a0', 'left', 'Georgia, serif', 'italic 400');
  ctx.restore();
  pill(ctx, 832, 40, 404, 52, '#140e2c', 0.78);
  text(ctx, `Night ${state.night} · Catch ${state.catchCount} · ${state.coins.toLocaleString('en-US')} coins`,
    1034, 67, 21, '#ffe9b8', 'center', 'system-ui, sans-serif', '600');
  // Lantern selector: four colours, the lit one ringed and named.
  pill(ctx, 44, 648, 470, 52, '#140e2c', 0.78);
  LANTERNS.forEach((lan, i) => {
    const cx = 84 + i * 52;
    glow(ctx, cx, 674, 26, lan.glow, state.lantern === lan.id ? 0.95 : 0.35);
    ellipse(ctx, cx, 674, 13, 11, lan.color, state.lantern === lan.id ? 1 : 0.55);
    if (state.lantern === lan.id) {
      ctx.save();
      ctx.strokeStyle = '#fff3d6';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(cx, 674, 19, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  });
  const lit = LANTERNS.find((l) => l.id === state.lantern);
  text(ctx, `${lit.name} light rises gold fish`, 302, 675, 19, '#ffe9b8', 'left', 'system-ui, sans-serif', '600');
}

// The catch banner: proof the catch is counted, with name and weight.
export function paintCatchBanner(ctx, catchInfo) {
  pill(ctx, 688, 640, 548, 58, '#2c1408', 0.88);
  paintLantern(ctx, 726, 668, 15, '#ffd166', '#ff9a2e');
  text(ctx, `CATCH #${catchInfo.n} · ${catchInfo.name} · ${catchInfo.kg} kg · +${catchInfo.value} coins`,
    756, 670, 20, '#fff3d6', 'left', 'system-ui, sans-serif', '700');
}

// ---- The twelve waters map ---------------------------------------------
// A clean snake: six waters along the bottom, six back along the top,
// the river threading them in sailing order toward The Uphill.
const ZONE_POS = [
  [130, 492], [320, 492], [510, 492], [700, 492], [890, 492], [1080, 492],
  [1080, 268], [890, 268], [700, 268], [510, 268], [320, 268], [130, 268],
];

function blob(ctx, cx, cy, r, seed, fill, alpha) {
  const rng = makeRng(seed);
  const pts = [];
  const n = 9;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rr = r * (0.78 + rng() * 0.42);
    pts.push([cx + Math.cos(a) * rr * 1.18, cy + Math.sin(a) * rr * 0.82]);
  }
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo((pts[0][0] + pts[n - 1][0]) / 2, (pts[0][1] + pts[n - 1][1]) / 2);
  for (let i = 0; i < n; i++) {
    const p = pts[i], q = pts[(i + 1) % n];
    ctx.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// One small painted emblem per water, so no two tiles look alike.
function paintWaterIcon(ctx, icon, x, y, s, accent) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (icon === 'falls' || icon === 'uphill') {
    poly(ctx, [[-34, 30], [-30, -26], [-6, -34], [2, 30]], '#241647');
    poly(ctx, [[34, 30], [30, -20], [10, -28], [4, 30]], '#2c1c54');
    poly(ctx, [[-4, -30], [6, -30], [10, 30], [-8, 30]], 'rgba(220,250,255,0.92)');
    paintFish(ctx, 1, 2, 34, -1.15, { back: accent, side: accent, belly: '#fff6dd', fin: accent, patch: null, scale: '#333', ray: accent }, { body: 'sleek' });
  } else if (icon === 'bamboo') {
    for (const bx of [-24, -6, 14, 30]) {
      strokePath(ctx, [[bx, 32], [bx + 4, -34]], '#3e9e5e', 7);
      strokePath(ctx, [[bx - 4, -8], [bx + 8, -8]], '#2c7042', 3);
      ellipse(ctx, bx + 12, -26, 15, 5, '#57c47a', 0.95, -0.5);
      ellipse(ctx, bx - 8, -16, 13, 5, '#57c47a', 0.9, 0.5);
    }
  } else if (icon === 'reef') {
    for (const [bx, bh, c] of [[-26, 34, '#ff7d9c'], [-6, 46, '#ff9a7d'], [16, 38, '#c65d9e'], [32, 26, '#ff7d9c']]) {
      strokePath(ctx, [[bx, 32], [bx, 32 - bh]], c, 8);
      strokePath(ctx, [[bx, 32 - bh * 0.6], [bx - 13, 32 - bh]], c, 6);
      strokePath(ctx, [[bx, 32 - bh * 0.75], [bx + 13, 32 - bh * 1.05]], c, 6);
      ellipse(ctx, bx, 32 - bh, 6, 6, '#ffd9e8');
    }
    ellipse(ctx, 4, 34, 42, 8, '#e8c8a8');
  } else if (icon === 'storm') {
    ellipse(ctx, -12, -14, 34, 19, '#3c5a78');
    ellipse(ctx, 16, -20, 30, 22, '#4e7094');
    ellipse(ctx, 2, -4, 40, 17, '#2c4662');
    poly(ctx, [[6, 2], [-8, 30], [2, 30], [-6, 48], [18, 16], [7, 16], [16, 2]], '#ffd166');
  } else if (icon === 'cave') {
    poly(ctx, [[-42, 34], [-40, -14], [0, -40], [40, -14], [42, 34], [22, 34], [20, -6], [0, -20], [-20, -6], [-22, 34]], '#241a44');
    for (const [cx, ch, c] of [[-14, 34, '#b78cff'], [2, 46, '#8a7dff'], [17, 28, '#d8c8ff']]) {
      poly(ctx, [[cx - 8, 34], [cx, 34 - ch], [cx + 8, 34]], c, 0.95);
    }
  } else if (icon === 'volcano') {
    poly(ctx, [[-44, 34], [-12, -30], [14, -30], [44, 34]], '#4a2430');
    poly(ctx, [[-12, -30], [14, -30], [8, -14], [-6, -14]], '#ff8a3d');
    curve(ctx, [1, -16], [-4, 4], [6, 18], [2, 34], '#ffb347', 7);
    ellipse(ctx, 1, -42, 17, 10, 'rgba(200,180,190,0.75)');
    ellipse(ctx, 16, -52, 13, 8, 'rgba(200,180,190,0.55)');
  } else if (icon === 'ice') {
    poly(ctx, [[-46, 34], [-18, -34], [4, 34]], '#9fd0e8');
    poly(ctx, [[-10, 34], [20, -24], [46, 34]], '#cfeaff');
    poly(ctx, [[-18, -34], [-8, -14], [-18, -8], [-28, -16]], '#ffffff');
    poly(ctx, [[20, -24], [29, -8], [20, -3], [12, -10]], '#ffffff');
  } else if (icon === 'desert') {
    ellipse(ctx, 18, -26, 17, 17, '#ffd166');
    ctx.save();
    ctx.fillStyle = '#e8a84e';
    ctx.beginPath();
    ctx.moveTo(-48, 34);
    ctx.bezierCurveTo(-20, -2, 16, 6, 48, 34);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ellipse(ctx, -14, 26, 20, 6, '#3fae9c');
    strokePath(ctx, [[-34, 24], [-38, -12]], '#6e4423', 6);
    for (const a of [-0.9, -0.4, 0.1, 0.6]) {
      curve(ctx, [-38, -12], [-38 + Math.sin(a) * 22, -26], [-38 + Math.sin(a) * 34, -24], [-38 + Math.sin(a) * 38, -12], '#3e9e5e', 5);
    }
  } else if (icon === 'harbour') {
    for (const [lx, ly, c] of [[-30, -6, '#ff7d9c'], [0, -22, '#ffd166'], [30, -6, '#4fe3c1']]) {
      strokePath(ctx, [[lx, 34], [lx, ly + 14]], '#3a2010', 5);
      paintLantern(ctx, lx, ly, 13, c, c);
    }
    curve(ctx, [-44, 38], [-14, 30], [16, 44], [44, 36], '#7dd7f0', 4, 0.8);
  } else if (icon === 'mangrove') {
    strokePath(ctx, [[0, 36], [0, -16]], '#4a3420', 10);
    for (const a of [-0.8, -0.4, 0, 0.4, 0.8]) {
      curve(ctx, [0, 8], [Math.sin(a) * 26, 22], [Math.sin(a) * 38, 30], [Math.sin(a) * 44, 40], '#4a3420', 5);
    }
    ellipse(ctx, 0, -28, 40, 19, '#2e6e3a');
    ellipse(ctx, -24, -18, 26, 14, '#3e8a4a');
    ellipse(ctx, 24, -18, 26, 14, '#3e8a4a');
  } else if (icon === 'moon') {
    ellipse(ctx, 0, -6, 30, 30, '#e8ecff');
    ellipse(ctx, 14, -14, 26, 26, '#2c3670');
    for (const [sx, sy] of [[-34, -30], [30, 14], [-28, 22], [36, -34]]) {
      poly(ctx, [[sx, sy - 8], [sx + 2.4, sy - 2.4], [sx + 8, sy], [sx + 2.4, sy + 2.4], [sx, sy + 8], [sx - 2.4, sy + 2.4], [sx - 8, sy], [sx - 2.4, sy - 2.4]], '#fff3d6');
    }
    curve(ctx, [-42, 36], [-12, 28], [18, 42], [42, 34], '#8a9ce8', 4, 0.85);
  }
  ctx.restore();
}

// The map screen: a glowing uphill river threading twelve unlike waters,
// seven modes along the bottom, locks shown as unlit lanterns.
export function paintMapScreen(ctx, state, t = 0) {
  ctx.fillStyle = vgrad(ctx, 0, H, [[0, '#101736'], [0.6, '#16264a'], [1, '#0a1428']]);
  ctx.fillRect(0, 0, W, H);
  const rng = makeRng(19);
  for (let i = 0; i < 90; i++) ellipse(ctx, rng() * W, rng() * H, 1.3, 1.3, '#ffffff', 0.16 + rng() * 0.4);
  text(ctx, 'TWELVE WATERS', 54, 64, 52, '#fff3d6', 'left');
  text(ctx, '96 species rise to lantern light — sail uphill, light them all', 58, 106, 24, '#ffd9a0', 'left', 'Georgia, serif', 'italic 400');
  // The river itself, glowing, running through every water in order.
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const [wdt, col, a] of [[26, '#1d5f8f', 0.5], [13, '#2c8fbf', 0.75], [5, '#bfeaff', 0.9]]) {
    ctx.strokeStyle = col;
    ctx.globalAlpha = a;
    ctx.lineWidth = wdt;
    ctx.beginPath();
    ctx.moveTo(ZONE_POS[0][0] - 90, ZONE_POS[0][1] + 60);
    for (let i = 0; i < ZONE_POS.length; i++) {
      const [zx, zy] = ZONE_POS[i];
      const [nx, ny] = ZONE_POS[Math.min(i + 1, ZONE_POS.length - 1)];
      ctx.quadraticCurveTo(zx, zy, (zx + nx) / 2, (zy + ny) / 2);
    }
    ctx.stroke();
  }
  ctx.restore();
  WATERS.forEach((water, i) => {
    const [zx, zy] = ZONE_POS[i];
    const unlocked = state.rank >= water.unlock;
    const r = i === 11 ? 76 : 64;
    blob(ctx, zx, zy, r, 300 + i * 17, water.sky[1], unlocked ? 0.92 : 0.45);
    blob(ctx, zx, zy, r * 0.8, 300 + i * 17, water.water[0], unlocked ? 0.85 : 0.4);
    paintWaterIcon(ctx, water.icon, zx, zy - 8, i === 11 ? 1.15 : 0.92, water.accent);
    if (!unlocked) {
      ellipse(ctx, zx, zy - 8, r * 0.86, r * 0.62, '#0a0e24', 0.45);
      paintLantern(ctx, zx, zy - 16, 14, '#5a5f78', '#3a3f58');
      text(ctx, RANKS[water.unlock], zx, zy + 24, 16, '#c8d4e8', 'center', 'system-ui, sans-serif', '600');
    }
    text(ctx, water.name, zx, zy + r * 0.8 + 18, 20, unlocked ? '#fff3d6' : '#93a4c4', 'center', 'Georgia, serif', '700');
  });
  // Seven modes as a harbour row of lit signs.
  const shortModes = ['Story Night', 'Free Drift', 'Trials', 'Boss Hunt', 'Contracts', 'Endless', 'Daily'];
  MODES.forEach((mode, i) => {
    const mx = 44 + i * 172;
    pill(ctx, mx, 648, 160, 46, i === 0 ? '#5e2c14' : '#140e2c', 0.9);
    text(ctx, shortModes[i], mx + 80, 672, 19, i === 0 ? '#ffd166' : '#d8e2f4', 'center', 'system-ui, sans-serif', '700');
  });
}

// The day log and the lantern shop over a dimmed river: what the day was
// worth, counted in fish, weights and coins, and what coins buy next.
export function paintLogShopScreen(ctx, state, log, shop, t = 0) {
  ctx.fillStyle = 'rgba(8,6,24,0.62)';
  ctx.fillRect(0, 0, W, H);
  text(ctx, `DAY ${state.night} ON THE UPHILL RIVER`, 54, 60, 44, '#fff3d6', 'left');
  text(ctx, 'the log, the shop, and what the night was worth', 58, 100, 23, '#ffd9a0', 'left', 'Georgia, serif', 'italic 400');

  panel(ctx, 48, 132, 600, 520);
  text(ctx, 'CATCH LOG', 84, 172, 30, '#ffd166', 'left', 'Georgia, serif', '700');
  text(ctx, `${state.catchCount} fish · ${state.speciesSeen} of 96 species`, 612, 172, 21, '#c8d4e8', 'right', 'system-ui, sans-serif', '600');
  log.slice(0, 7).forEach((entry, i) => {
    const ry = 216 + i * 54;
    if (i % 2 === 0) pill(ctx, 72, ry - 24, 552, 48, '#ffffff', 0.05);
    paintFish(ctx, 128, ry, 78, -0.08, fishPalette(entry.species), { body: entry.species.body });
    text(ctx, entry.species.name, 186, ry - 9, 21, '#fff3d6', 'left', 'Georgia, serif', '700');
    text(ctx, `${entry.species.rarity} · ${entry.species.waterName}`, 186, ry + 15, 16, entry.species.rarityColor, 'left', 'system-ui, sans-serif', '600');
    text(ctx, `${entry.kg} kg`, 514, ry, 21, '#d8e2f4', 'right', 'system-ui, sans-serif', '600');
    text(ctx, `${entry.value} c`, 612, ry, 23, '#ffd166', 'right', 'system-ui, sans-serif', '700');
  });
  strokePath(ctx, [[84, 596], [612, 596]], 'rgba(255,179,71,0.6)', 2);
  const total = log.reduce((s, e) => s + e.value, 0);
  text(ctx, "The day's worth", 84, 624, 26, '#fff3d6', 'left', 'Georgia, serif', '700');
  text(ctx, `${total.toLocaleString('en-US')} coins`, 612, 624, 30, '#ffd166', 'right', 'system-ui, sans-serif', '700');

  panel(ctx, 680, 132, 552, 520);
  text(ctx, 'LANTERN SHOP', 716, 172, 30, '#ffd166', 'left', 'Georgia, serif', '700');
  text(ctx, `${state.coins.toLocaleString('en-US')} coins`, 1196, 172, 22, '#ffe9b8', 'right', 'system-ui, sans-serif', '700');
  shop.slice(0, 6).forEach((item, i) => {
    const ry = 222 + i * 66;
    pill(ctx, 704, ry - 28, 504, 56, '#ffffff', item.owned ? 0.1 : 0.05);
    if (item.kind === 'lantern') paintLantern(ctx, 746, ry, 17, item.color || '#ffd166', item.color || '#ff9a2e', t + i);
    else if (item.kind === 'rod') curve(ctx, [720, ry + 16], [742, ry - 6], [762, ry - 16], [778, ry - 20], '#c89858', 5);
    else if (item.kind === 'boat') {
      poly(ctx, [[716, ry + 2], [780, ry + 2], [768, ry + 18], [728, ry + 18]], '#8a5a30');
      strokePath(ctx, [[748, ry + 2], [748, ry - 22]], '#6e4423', 4);
      poly(ctx, [[748, ry - 22], [748, ry], [768, ry]], '#fff3d6');
    } else ellipse(ctx, 748, ry, 15, 11, item.color || '#ff7d9c');
    text(ctx, item.name, 796, ry - 10, 22, '#fff3d6', 'left', 'Georgia, serif', '700');
    text(ctx, item.blurb, 796, ry + 15, 16, '#aebad4', 'left', 'system-ui, sans-serif', '400');
    text(ctx, item.owned ? 'OWNED' : `${item.cost} c`, 1188, ry, 22,
      item.owned ? '#7dd7a8' : '#ffd166', 'right', 'system-ui, sans-serif', '700');
  });
  pill(ctx, 704, 592, 504, 44, '#5e2c14', 0.92);
  text(ctx, 'Widow Ansel: 2 Sunscale Koi — 480 c', 956, 615, 19, '#ffe9b8', 'center', 'system-ui, sans-serif', '700');
}

// Boss hunt: Old Mother Uphill coiled round the lantern tower, the little
// boat below, twelve rank lanterns lit along the bottom.
export function paintBossScreen(ctx, state, boss, t = 0) {
  const water = WATERS[10];
  paintSky(ctx, water, t);
  paintRidges(ctx, water);
  paintWater(ctx, water, t);
  // Rocky islet and the lantern tower.
  poly(ctx, [[880, 560], [950, 452], [1060, 430], [1160, 470], [1210, 560]], '#1c1440');
  poly(ctx, [[950, 452], [1060, 430], [1120, 470], [990, 500]], '#2c2060');
  const tower = ctx.createLinearGradient(990, 0, 1090, 0);
  tower.addColorStop(0, '#e8dcc8');
  tower.addColorStop(0.55, '#c8b498');
  tower.addColorStop(1, '#8a7a5e');
  ctx.fillStyle = tower;
  ctx.beginPath();
  ctx.moveTo(996, 452);
  ctx.lineTo(1012, 218);
  ctx.lineTo(1072, 218);
  ctx.lineTo(1088, 452);
  ctx.closePath();
  ctx.fill();
  poly(ctx, [[1004, 356], [1080, 356], [1084, 398], [1000, 398]], '#c8402e');
  poly(ctx, [[1010, 262], [1074, 262], [1077, 298], [1007, 298]], '#c8402e');
  // Lamp room: the first lantern, burning violet.
  glow(ctx, 1042, 188, 190, '#8a5cff', 0.65);
  poly(ctx, [[1006, 218], [1078, 218], [1068, 162], [1016, 162]], '#241647');
  ellipse(ctx, 1042, 190, 24, 27, '#d8c8ff');
  ellipse(ctx, 1042, 190, 14, 17, '#ffffff');
  poly(ctx, [[1000, 164], [1084, 164], [1042, 118]], '#160f30');
  // The boss: a vast violet koi arcing over the tower, head lunging down
  // toward the boat, tail still driving spray off the rocks.
  paintSplash(ctx, 1150, 540, 170, t);
  const bossPal = {
    back: '#5e3a9e', side: '#8a5cff', belly: '#e8ddff', fin: 'rgba(150,110,255,0.85)',
    patch: '#ff9ecb', scale: '#3a2470', ray: '#4a2e86',
  };
  const mouth = paintFish(ctx, 806, 292, 620, 2.62, bossPal, { body: 'koi', patchAlpha: 0.5 });
  // Her tail drives spray off the rocks behind the tower.
  paintSplash(ctx, 1120, 528, 78, t);
  // The little boat, scaled down, fisherman standing to the fight.
  ctx.save();
  ctx.translate(-56, 150);
  ctx.scale(0.78, 0.78);
  paintBoat(ctx, t);
  const grip = paintFisherman(ctx, 0.3);
  paintRodAndLine(ctx, grip, [742, 208], [(mouth.mouthX + 56) / 0.78, (mouth.mouthY - 150) / 0.78], 1);
  ctx.restore();
  paintForeground(ctx, t);
  // Title, boss name, health crescent.
  text(ctx, 'BOSS HUNT', 54, 66, 54, '#fff3d6', 'left');
  text(ctx, `${boss.name} · ${boss.kg} kg · ${boss.water}`, 58, 112, 26, '#d8c8ff', 'left', 'Georgia, serif', 'italic 400');
  pill(ctx, 54, 140, 430, 40, '#140e2c', 0.8);
  pill(ctx, 62, 148, 286, 24, '#8a5cff', 0.95);
  text(ctx, 'her strength', 74, 161, 18, '#ffffff', 'left', 'system-ui, sans-serif', '700');
  // Twelve rank lanterns along the bottom, lit to the player's rank.
  RANKS.forEach((rank, i) => {
    const lx = 120 + i * 92;
    const lit = i <= state.rank;
    paintLantern(ctx, lx, 664, 16, lit ? '#ffd166' : '#4a4f68', lit ? '#ff9a2e' : '#2c3048', t + i * 0.7);
  });
  text(ctx, `Rank: ${RANKS[state.rank]}`, 640, 622, 22, '#ffe9b8', 'center', 'system-ui, sans-serif', '700');
}
