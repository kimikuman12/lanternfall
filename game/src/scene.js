// LANTERNFALL scene painter: the uphill river at night. Every frame of the
// game (and every screenshot) is drawn by these functions on a 1280x720
// canvas: gradient sky, a waterfall fish climb, a lantern boat, a fisherman
// leaning into a bent rod, and fish painted from their species' body plan.

import { LANTERNS, makeRng } from './data.js';

export const W = 1280;
export const H = 720;
export const HORIZON = 472;

export function vgrad(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

export function glow(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function ellipse(ctx, x, y, rx, ry, color, alpha = 1, rot = 0) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function poly(ctx, pts, color, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function strokePath(ctx, pts, color, width, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.stroke();
  ctx.restore();
}

export function curve(ctx, p0, p1, p2, p3, color, width, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(p0[0], p0[1]);
  ctx.bezierCurveTo(p1[0], p1[1], p2[0], p2[1], p3[0], p3[1]);
  ctx.stroke();
  ctx.restore();
}

// A paper lantern: warm core, ribbed shell, cap and tassel, real glow.
export function paintLantern(ctx, x, y, r, color, glowColor, t = 0) {
  const sway = Math.sin(t * 1.3 + x * 0.01) * 2;
  x += sway;
  glow(ctx, x, y, r * 4.2, glowColor, 0.5);
  ellipse(ctx, x, y, r, r * 0.86, color, 0.96);
  ellipse(ctx, x - r * 0.25, y - r * 0.2, r * 0.55, r * 0.42, '#fff6dd', 0.85);
  ctx.save();
  ctx.strokeStyle = 'rgba(90,30,20,0.35)';
  ctx.lineWidth = Math.max(1, r * 0.07);
  for (const f of [-0.62, -0.32, 0, 0.32, 0.62]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(f) * r + r * 0.12, r * 0.86, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  poly(ctx, [[x - r * 0.34, y - r * 0.98], [x + r * 0.34, y - r * 0.98], [x + r * 0.26, y - r * 0.78], [x - r * 0.26, y - r * 0.78]], '#5e2c1a');
  strokePath(ctx, [[x, y + r * 0.86], [x + sway, y + r * 1.5]], '#c8402e', Math.max(1.4, r * 0.12));
}

// A fish painted from its body plan: koi, sleek, deep, long or round.
// Head points +x; length is nose to tail fork. Patches, scale arcs, fins,
// eye and (for koi) barbels make each species read as itself at a glance.
export function paintFish(ctx, x, y, len, angle, pal, opts = {}) {
  const bodyW = { koi: 0.30, sleek: 0.20, deep: 0.40, long: 0.15, round: 0.44 }[opts.body || 'koi'];
  const hw = len * bodyW / 2;              // half width of the body
  const nose = len * 0.5, tailBase = -len * 0.34;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (opts.flip) ctx.scale(1, -1);

  // Forked tail fin, translucent, behind the body.
  ctx.save();
  ctx.globalAlpha = 0.82;
  ctx.fillStyle = pal.fin;
  ctx.beginPath();
  ctx.moveTo(tailBase + len * 0.04, 0);
  ctx.bezierCurveTo(-len * 0.46, -hw * 1.5, -len * 0.54, -hw * 1.9, -len * 0.56, -hw * 2.0);
  ctx.bezierCurveTo(-len * 0.47, -hw * 0.55, -len * 0.45, -hw * 0.2, -len * 0.44, 0);
  ctx.bezierCurveTo(-len * 0.45, hw * 0.2, -len * 0.47, hw * 0.55, -len * 0.56, hw * 2.0);
  ctx.bezierCurveTo(-len * 0.54, hw * 1.9, -len * 0.46, hw * 1.5, tailBase + len * 0.04, 0);
  ctx.fill();
  ctx.restore();
  // Tail rays.
  for (const f of [-1.4, -0.7, 0, 0.7, 1.4]) {
    curve(ctx, [tailBase, 0], [-len * 0.44, hw * f * 0.7], [-len * 0.5, hw * f], [-len * 0.545, hw * f * 1.32], pal.ray, Math.max(1, len * 0.006), 0.5);
  }

  // Dorsal fin along the back.
  ctx.save();
  ctx.globalAlpha = 0.85;
  ctx.fillStyle = pal.fin;
  ctx.beginPath();
  ctx.moveTo(len * 0.16, -hw * 0.92);
  ctx.bezierCurveTo(len * 0.02, -hw * 1.55, -len * 0.2, -hw * 1.5, -len * 0.3, -hw * 0.72);
  ctx.bezierCurveTo(-len * 0.14, -hw * 0.95, len * 0.04, -hw * 0.98, len * 0.16, -hw * 0.92);
  ctx.fill();
  ctx.restore();

  // Body: one smooth bezier silhouette, gradient back-to-belly.
  const g = ctx.createLinearGradient(0, -hw, 0, hw);
  g.addColorStop(0, pal.back);
  g.addColorStop(0.45, pal.side);
  g.addColorStop(1, pal.belly);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(nose, 0);
  ctx.bezierCurveTo(len * 0.34, -hw * 1.02, len * 0.05, -hw * 1.06, -len * 0.18, -hw * 0.82);
  ctx.bezierCurveTo(-len * 0.3, -hw * 0.6, tailBase, -hw * 0.34, tailBase, 0);
  ctx.bezierCurveTo(tailBase, hw * 0.34, -len * 0.3, hw * 0.62, -len * 0.16, hw * 0.86);
  ctx.bezierCurveTo(len * 0.06, hw * 1.08, len * 0.36, hw * 0.98, nose, 0);
  ctx.fill();

  // Colour patches, kept inside the silhouette.
  if (pal.patch) {
    const patches = opts.patches || [[0.22, -0.38, 0.11, 0.42], [0.02, 0.34, 0.13, 0.46], [-0.2, -0.26, 0.09, 0.36], [0.38, 0.3, 0.06, 0.28], [-0.08, -0.52, 0.07, 0.3]];
    for (const [px, py, prx, pry] of patches) {
      ellipse(ctx, len * px, hw * py, len * prx * 0.62, hw * pry, pal.patch, opts.patchAlpha ?? 0.88, px * 2);
      ellipse(ctx, len * (px + prx * 0.4), hw * (py + 0.16), len * prx * 0.36, hw * pry * 0.62, pal.patch, (opts.patchAlpha ?? 0.88) * 0.9, px * 3);
    }
  }
  // Scale arcs in offset rows.
  ctx.save();
  ctx.strokeStyle = pal.scale;
  ctx.globalAlpha = len < 110 ? 0.22 : 0.3;
  ctx.lineWidth = Math.max(1, len * 0.006);
  const rows = 4, cols = len > 520 ? 10 : 7;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const sx = len * (0.3 - c * (0.6 / cols)) + (r % 2) * len * 0.03;
      const sy = hw * (-0.62 + r * 0.42);
      const sr = Math.min(len * 0.042, 21);
      ctx.beginPath();
      ctx.arc(sx, sy, sr, -0.4, Math.PI * 0.75);
      ctx.stroke();
    }
  }
  ctx.restore();
  // Gill curve and lateral line.
  curve(ctx, [len * 0.3, -hw * 0.78], [len * 0.22, -hw * 0.3], [len * 0.22, hw * 0.3], [len * 0.3, hw * 0.78], pal.scale, Math.max(1.2, len * 0.01), 0.65);
  curve(ctx, [len * 0.28, -hw * 0.05], [len * 0.05, -hw * 0.16], [-len * 0.18, -hw * 0.1], [tailBase + 2, 0], pal.scale, Math.max(1, len * 0.006), 0.45);

  // Pectoral fin, translucent, angled back.
  ctx.save();
  ctx.globalAlpha = 0.8;
  ctx.fillStyle = pal.fin;
  ctx.beginPath();
  ctx.moveTo(len * 0.2, hw * 0.42);
  ctx.bezierCurveTo(len * 0.08, hw * 1.25, -len * 0.04, hw * 1.5, -len * 0.08, hw * 1.42);
  ctx.bezierCurveTo(len * 0.02, hw * 0.95, len * 0.1, hw * 0.6, len * 0.2, hw * 0.42);
  ctx.fill();
  ctx.restore();

  // Eye, mouth, koi barbels.
  ellipse(ctx, len * 0.37, -hw * 0.34, len * 0.019, len * 0.019, '#1a1024');
  ellipse(ctx, len * 0.376, -hw * 0.365, len * 0.007, len * 0.007, '#ffffff', 0.95);
  curve(ctx, [nose - len * 0.005, hw * 0.1], [len * 0.455, hw * 0.22], [len * 0.42, hw * 0.26], [len * 0.395, hw * 0.2], '#5e2430', Math.max(1.4, len * 0.009), 0.9);
  if ((opts.body || 'koi') === 'koi') {
    curve(ctx, [len * 0.47, hw * 0.16], [len * 0.52, hw * 0.42], [len * 0.5, hw * 0.66], [len * 0.45, hw * 0.8], pal.belly, Math.max(1.2, len * 0.008), 0.95);
    curve(ctx, [len * 0.47, -hw * 0.02], [len * 0.53, hw * 0.1], [len * 0.53, hw * 0.3], [len * 0.49, hw * 0.42], pal.belly, Math.max(1.2, len * 0.008), 0.9);
  }
  ctx.restore();
  return { mouthX: x + Math.cos(angle) * nose, mouthY: y + Math.sin(angle) * nose };
}

export function fishPalette(species) {
  const h = species ? species.hue : 38;
  return {
    back: `hsl(${h}, 72%, 46%)`,
    side: `hsl(${h}, 85%, 62%)`,
    belly: `hsl(${(h + 24) % 360}, 90%, 84%)`,
    fin: `hsla(${(h + 12) % 360}, 85%, 66%, 0.85)`,
    patch: `hsl(${(h + 150) % 360}, 78%, 52%)`,
    scale: `hsl(${h}, 60%, 34%)`,
    ray: `hsl(${h}, 70%, 40%)`,
  };
}

export const HERO_KOI = {
  back: '#e8762c', side: '#ffb347', belly: '#fff0d0', fin: 'rgba(255,150,70,0.85)',
  patch: '#d63c2e', scale: '#b3541e', ray: '#c45a24',
};

// The night sky: dusk gradient, first stars, and the low moon the fish
// are climbing toward.
export function paintSky(ctx, water, t = 0) {
  ctx.fillStyle = vgrad(ctx, 0, HORIZON + 40, [
    [0, water.sky[0]], [0.42, water.sky[1]], [0.78, water.sky[2]], [1, water.sky[2]],
  ]);
  ctx.fillRect(0, 0, W, HORIZON + 40);
  const rng = makeRng(77);
  for (let i = 0; i < 130; i++) {
    const sx = rng() * W, sy = rng() * 300;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.7 + i * 1.7));
    ellipse(ctx, sx, sy, 1.4, 1.4, '#ffffff', tw * (1 - sy / 340));
  }
  // Low harvest moon, right of centre, halo first.
  glow(ctx, 902, 318, 300, '#ffb347', 0.55);
  ellipse(ctx, 902, 318, 138, 138, '#ffd98a');
  ellipse(ctx, 902, 318, 128, 128, '#ffe9b8');
  ellipse(ctx, 856, 278, 22, 17, '#f2cf8f', 0.55);
  ellipse(ctx, 946, 352, 30, 22, '#f2cf8f', 0.45);
  ellipse(ctx, 918, 262, 13, 10, '#f2cf8f', 0.5);
  // Thin dusk clouds crossing the moon.
  for (const [cx, cy, cw, a] of [[820, 300, 300, 0.34], [980, 372, 360, 0.3], [300, 150, 420, 0.22], [1080, 130, 380, 0.2]]) {
    ellipse(ctx, cx, cy, cw / 2, 15, '#3b1d5e', a);
    ellipse(ctx, cx + 40, cy + 12, cw / 3, 11, '#5e2c6e', a * 0.8);
  }
}

// Layered ridges and the two cliffs that frame the falls.
export function paintRidges(ctx, water) {
  const ridge = (base, amp, color, seed, alpha = 1) => {
    const rng = makeRng(seed);
    const pts = [[-20, HORIZON + 6]];
    for (let x = -20; x <= W + 20; x += 90) pts.push([x, base - rng() * amp]);
    pts.push([W + 20, HORIZON + 6]);
    poly(ctx, pts, color, alpha);
  };
  ridge(430, 130, water.hill, 5, 0.55);
  ridge(462, 92, water.hill, 9, 0.8);
  // Left headland with a pine crest.
  poly(ctx, [[-20, HORIZON + 8], [-20, 300], [70, 252], [180, 300], [300, 396], [392, HORIZON + 8]], '#1c1238');
  poly(ctx, [[-20, HORIZON + 8], [-20, 356], [90, 318], [210, 372], [320, HORIZON + 8]], '#241647');
  const rng = makeRng(31);
  for (let i = 0; i < 16; i++) {
    const px = 6 + rng() * 250, py = 268 + rng() * 96, ph = 34 + rng() * 40;
    poly(ctx, [[px, py - ph], [px - ph * 0.3, py], [px + ph * 0.3, py]], '#150d2e');
    poly(ctx, [[px, py - ph * 0.72], [px - ph * 0.42, py + 4], [px + ph * 0.42, py + 4]], '#150d2e', 0.9);
  }
  // Right cliff the falls pour from.
  poly(ctx, [[1046, HORIZON + 8], [1072, 300], [1130, 232], [1226, 208], [1300, 250], [1300, HORIZON + 8]], '#1c1238');
  poly(ctx, [[1108, HORIZON + 8], [1124, 316], [1176, 262], [1246, 252], [1300, 300], [1300, HORIZON + 8]], '#2a1b4e');
  for (let i = 0; i < 9; i++) {
    const px = 1140 + rng() * 140, py = 216 + rng() * 44, ph = 26 + rng() * 30;
    poly(ctx, [[px, py - ph], [px - ph * 0.32, py], [px + ph * 0.32, py]], '#150d2e');
  }
}

// The waterfall, and the twist made visible: glowing fish leaping UP it,
// against the falling water, toward the lantern light above.
export function paintWaterfall(ctx, t = 0) {
  const x0 = 1006, x1 = 1108, top = 252;
  const g = ctx.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, 'rgba(140,220,230,0.25)');
  g.addColorStop(0.5, 'rgba(220,250,255,0.92)');
  g.addColorStop(1, 'rgba(140,220,230,0.3)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x0 + 26, top);
  ctx.bezierCurveTo(x0 + 8, 330, x0 - 6, 420, x0 - 30, HORIZON + 26);
  ctx.lineTo(x1 + 38, HORIZON + 26);
  ctx.bezierCurveTo(x1 + 14, 410, x1 + 2, 330, x1 - 22, top);
  ctx.bezierCurveTo(x1 - 44, top - 14, x0 + 48, top - 14, x0 + 26, top);
  ctx.closePath();
  ctx.fill();
  // Rock lip over the top of the falls.
  poly(ctx, [[x0 + 2, top + 6], [x0 + 30, top - 26], [x1 - 18, top - 30], [x1 + 16, top + 2], [x1 - 30, top + 12], [x0 + 34, top + 14]], '#241647');
  // Falling streaks.
  const rng = makeRng(53);
  for (let i = 0; i < 26; i++) {
    const sx = x0 + 8 + rng() * (x1 - x0 - 10);
    const off = (rng() * 240 + t * 190) % 240;
    strokePath(ctx, [[sx, top + 12 + off], [sx - 3, top + 62 + off]], '#ffffff', 2.4, 0.5);
  }
  // Mist where the falls land.
  for (const [mx, my, mr, a] of [[1056, 486, 96, 0.4], [1006, 500, 64, 0.34], [1118, 498, 70, 0.34]]) {
    ellipse(ctx, mx, my, mr, mr * 0.3, '#dff6ff', a);
  }
  // Fish climbing the falls: bright bodies angled up, droplet trails below.
  const climbers = [
    { x: 1046, y: 408, len: 92, c: '#ffb347' },
    { x: 1086, y: 322, len: 72, c: '#ff7d9c' },
    { x: 1032, y: 286, len: 56, c: '#4fe3c1' },
  ];
  for (const f of climbers) {
    glow(ctx, f.x, f.y, f.len * 0.85, f.c, 0.5);
    paintFish(ctx, f.x, f.y, f.len, -1.12, {
      back: f.c, side: f.c, belly: '#fff6dd', fin: f.c, patch: null, scale: 'rgba(60,20,40,0.6)', ray: f.c,
    }, { body: 'sleek' });
    for (let d = 0; d < 7; d++) {
      ellipse(ctx, f.x - 8 - d * 3, f.y + f.len * 0.34 + d * 11, 3.2 - d * 0.3, 4.6 - d * 0.4, '#dff6ff', 0.75 - d * 0.09);
    }
  }
}

// The river surface: deep gradient, moon glitter path, lantern reflections,
// drifting wave arcs and the splash rings under the leaping fish.
export function paintWater(ctx, water, t = 0) {
  ctx.fillStyle = vgrad(ctx, HORIZON, H, [[0, water.water[0]], [0.35, water.water[1]], [1, '#060d1e']]);
  ctx.fillRect(0, HORIZON, W, H - HORIZON);
  // Horizon light band.
  ctx.fillStyle = vgrad(ctx, HORIZON - 4, HORIZON + 42, [[0, 'rgba(255,179,71,0.5)'], [1, 'rgba(255,179,71,0)']]);
  ctx.fillRect(0, HORIZON - 4, W, 46);
  const rng = makeRng(97);
  // Moon glitter column.
  for (let i = 0; i < 64; i++) {
    const gy = HORIZON + 10 + Math.pow(rng(), 1.5) * 220;
    const spread = 26 + (gy - HORIZON) * 0.55;
    const gx = 902 + (rng() - 0.5) * 2 * spread + Math.sin(t * 1.6 + i) * 4;
    const gw = 12 + rng() * 44 * (0.4 + (gy - HORIZON) / 220);
    strokePath(ctx, [[gx - gw / 2, gy], [gx + gw / 2, gy]], rng() > 0.4 ? '#ffd98a' : '#ffb347', 2.6, 0.24 + rng() * 0.4);
  }
  // Lantern reflections under the boat.
  for (let i = 0; i < 30; i++) {
    const gy = 636 + rng() * 66;
    const gx = 170 + rng() * 400 + Math.sin(t * 2 + i * 2.1) * 5;
    strokePath(ctx, [[gx - 16 - rng() * 22, gy], [gx + 16 + rng() * 22, gy]], ['#ffb347', '#ff7d9c', '#4fe3c1'][i % 3], 2.4, 0.2 + rng() * 0.3);
  }
  // Wave arcs.
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < 42; i++) {
    const wx = rng() * W, wy = HORIZON + 26 + rng() * 216, wr = 16 + rng() * 42;
    ctx.strokeStyle = 'rgba(190,235,255,0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(wx, wy, wr, Math.PI * 1.08, Math.PI * 1.52);
    ctx.stroke();
  }
  ctx.restore();
}

export function paintSplash(ctx, x, y, scale, t = 0) {
  for (let i = 0; i < 3; i++) {
    ctx.save();
    ctx.strokeStyle = 'rgba(223,246,255,0.5)';
    ctx.lineWidth = 3 - i * 0.6;
    ctx.beginPath();
    ctx.ellipse(x, y, scale * (0.55 + i * 0.34), scale * (0.13 + i * 0.07), 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  const rng = makeRng(41);
  for (let i = 0; i < 30; i++) {
    const a = -Math.PI * (0.12 + rng() * 0.76);
    const d = scale * (0.35 + rng() * 0.95);
    ellipse(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.72, 2.6 + rng() * 2.6, 3.6 + rng() * 3.4, '#eaf9ff', 0.55 + rng() * 0.4);
  }
}

// The lantern boat: curved wooden hull, mast, a string of paper lanterns,
// crates, a coiled net and the day's bucket.
export function paintBoat(ctx, t = 0) {
  // Hull shadow on the water.
  ellipse(ctx, 360, 668, 300, 26, '#040a18', 0.55);
  // Hull body with a warm gradient and a raised bow.
  const g = ctx.createLinearGradient(0, 540, 0, 680);
  g.addColorStop(0, '#7a4426');
  g.addColorStop(0.5, '#5e3018');
  g.addColorStop(1, '#33190c');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(104, 556);
  ctx.bezierCurveTo(200, 592, 420, 600, 548, 574);
  ctx.bezierCurveTo(596, 564, 626, 540, 640, 506);   // bow sweeping up
  ctx.bezierCurveTo(600, 596, 520, 650, 392, 664);
  ctx.bezierCurveTo(252, 678, 140, 646, 104, 556);
  ctx.fill();
  // Plank lines following the hull curve.
  for (const [dy, a] of [[26, 0.5], [52, 0.42], [78, 0.34]]) {
    curve(ctx, [122, 556 + dy * 0.4], [260, 600 + dy * 0.55], [470, 606 + dy * 0.4], [596, 566 + dy * 0.1], '#2c1508', 3, a);
  }
  // Gunwale rim, catching lantern light.
  curve(ctx, [104, 556], [230, 596], [470, 604], [640, 506], '#ffb347', 6, 0.9);
  curve(ctx, [104, 556], [230, 596], [470, 604], [640, 506], '#8a5426', 3, 1);
  // Deck boards.
  poly(ctx, [[150, 574], [540, 588], [520, 606], [176, 594]], '#8a5a30');
  for (let i = 0; i < 7; i++) {
    strokePath(ctx, [[196 + i * 48, 578 + i * 1.4], [188 + i * 48, 596 + i * 1.4]], '#5e3a1c', 2.4, 0.7);
  }
  // Mast and its big lantern.
  strokePath(ctx, [[196, 584], [188, 318]], '#3a2010', 11);
  strokePath(ctx, [[196, 584], [188, 318]], '#6e4423', 5);
  paintLantern(ctx, 188, 292, 30, '#ffd166', '#ff9a2e', t);
  // Lantern string from mast to stern post.
  curve(ctx, [188, 330], [150, 396], [118, 440], [112, 512], 'rgba(20,12,30,0.85)', 2.6);
  const stringCols = [['#ff7d9c', '#ff4f7d'], ['#4fe3c1', '#18bfa0'], ['#ffd166', '#ff9a2e'], ['#b78cff', '#8a5cff']];
  [[168, 382], [140, 428], [122, 472], [114, 516]].forEach(([lx, ly], i) => {
    paintLantern(ctx, lx, ly, 17 - i, stringCols[i][0], stringCols[i][1], t + i);
  });
  // Bow post lantern, the one the fish are rising to.
  strokePath(ctx, [[612, 560], [628, 478]], '#3a2010', 8);
  paintLantern(ctx, 634, 452, 24, '#ffb347', '#ff9a2e', t + 2);
  // Crates, bucket and coiled net on deck.
  poly(ctx, [[226, 540], [282, 544], [280, 584], [228, 582]], '#9c6a36');
  poly(ctx, [[226, 540], [282, 544], [280, 556], [228, 553]], '#b9834a');
  strokePath(ctx, [[228, 560], [281, 564]], '#6e4423', 3);
  poly(ctx, [[492, 548], [532, 550], [526, 590], [498, 590]], '#4e6e7e');
  ellipse(ctx, 512, 549, 20, 6, '#9fd8e8');
  ctx.save();
  ctx.strokeStyle = '#c8b088';
  ctx.lineWidth = 3;
  for (const r of [26, 19, 12]) {
    ctx.beginPath();
    ctx.ellipse(452, 584, r, r * 0.36, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

// The fisherman, large and mid-fight: straw hat, teal coat, amber sash,
// leaning back against the pull of the fish, both hands on the rod.
export function paintFisherman(ctx, lean = 0.16) {
  const ink = '#1a1230';
  ctx.save();
  ctx.translate(352, 592);
  ctx.rotate(-lean * 0.35);
  // Legs braced apart, boots on the deck.
  poly(ctx, [[-16, -118], [8, -118], [26, -8], [2, -4], [-8, -70], [-34, -6], [-58, -10]], '#2c2444');
  poly(ctx, [[-62, -12], [-30, -8], [-28, 2], [-64, 2]], ink);
  poly(ctx, [[0, -8], [34, -6], [38, 3], [0, 3]], ink);
  // Coat: deep teal, flaring at the hem, amber sash.
  const coat = ctx.createLinearGradient(0, -252, 0, -104);
  coat.addColorStop(0, '#1d5f6e');
  coat.addColorStop(1, '#0f3644');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-34, -104);
  ctx.bezierCurveTo(-44, -170, -36, -224, -14, -250);
  ctx.bezierCurveTo(14, -262, 40, -248, 46, -214);
  ctx.bezierCurveTo(50, -172, 44, -132, 38, -104);
  ctx.bezierCurveTo(14, -92, -16, -92, -34, -104);
  ctx.fill();
  poly(ctx, [[-38, -152], [46, -162], [44, -138], [-36, -128]], '#e8762c');
  poly(ctx, [[30, -140], [52, -104], [38, -98], [24, -128]], '#c45a24');
  // Rim light down the coat's right edge.
  curve(ctx, [44, -222], [50, -180], [46, -140], [38, -106], '#ffb347', 4, 0.85);
  // Head in profile, looking up at the fish; straw hat with a wide brim.
  ellipse(ctx, 16, -272, 25, 29, '#e8a87c');
  poly(ctx, [[34, -282], [52, -268], [36, -260]], '#e8a87c');        // nose
  ellipse(ctx, 26, -278, 3.4, 3.4, ink);                              // eye
  curve(ctx, [38, -252], [30, -244], [20, -242], [12, -246], '#8a4a2c', 3.4); // grin
  ellipse(ctx, 2, -250, 15, 12, '#5e3a24', 0.9);                      // beard shadow
  ctx.save();
  ctx.translate(12, -296);
  ctx.rotate(-0.1);
  ellipse(ctx, 0, 0, 58, 13, '#d8a84e');
  ellipse(ctx, 0, -3, 58, 12, '#e8bc66');
  ctx.beginPath();
  ctx.moveTo(-30, -4);
  ctx.bezierCurveTo(-26, -34, 26, -34, 30, -4);
  ctx.closePath();
  ctx.fillStyle = '#d8a84e';
  ctx.fill();
  poly(ctx, [[-30, -12], [30, -12], [30, -4], [-30, -4]], '#c8402e');
  ctx.restore();
  // Arms reaching forward and up to the rod grip, sleeves then forearms.
  strokePath(ctx, [[34, -226], [70, -200]], '#17505e', 26);
  strokePath(ctx, [[70, -200], [108, -170]], '#e8a87c', 17);
  strokePath(ctx, [[26, -202], [60, -176]], '#0f3644', 24);
  strokePath(ctx, [[60, -176], [94, -148]], '#d89468', 16);
  ellipse(ctx, 110, -168, 12, 10, '#e8a87c');
  ellipse(ctx, 96, -146, 11, 9, '#d89468');
  ctx.restore();
  return { gripX: 352 + 108, gripY: 592 - 158 };
}

// The bent rod and the line running to the fish's mouth.
export function paintRodAndLine(ctx, grip, tip, mouth, tension = 0.8) {
  const bend = 60 + tension * 90;
  curve(ctx, [grip.gripX - 26, grip.gripY + 30], [grip.gripX + 90, grip.gripY - 60],
    [tip[0] - bend, tip[1] + 66], tip, '#3a2010', 7);
  curve(ctx, [grip.gripX - 26, grip.gripY + 30], [grip.gripX + 90, grip.gripY - 60],
    [tip[0] - bend, tip[1] + 66], tip, '#a86e36', 3);
  ellipse(ctx, grip.gripX - 34, grip.gripY + 34, 11, 11, '#8a8f9c');
  ellipse(ctx, grip.gripX - 34, grip.gripY + 34, 5, 5, '#3a3f4c');
  // Line: taut curve from tip to mouth, catching the light.
  const midX = (tip[0] + mouth[0]) / 2, midY = (tip[1] + mouth[1]) / 2 + 26 - tension * 18;
  curve(ctx, tip, [midX - 30, midY], [midX + 30, midY], mouth, 'rgba(255,246,221,0.95)', 2.6);
  ellipse(ctx, mouth[0], mouth[1], 5, 5, '#ffd166');
}

// Foreground reeds and fireflies frame the shot.
export function paintForeground(ctx, t = 0) {
  const rng = makeRng(123);
  for (const side of [0, 1]) {
    for (let i = 0; i < 22; i++) {
      const bx = side ? W - rng() * 130 : rng() * 130;
      const bh = 90 + rng() * 170;
      const sway = Math.sin(t * 0.9 + i * 1.3) * 7;
      curve(ctx, [bx, H + 6], [bx + sway * 0.3, H - bh * 0.55], [bx + sway, H - bh * 0.85], [bx + sway * 1.5, H - bh],
        i % 3 ? '#0d1f26' : '#14323a', 5.5, 0.96);
      if (i % 4 === 0) ellipse(ctx, bx + sway * 1.5, H - bh - 8, 5, 17, '#2c1c10', 0.95, sway * 0.02);
    }
  }
  for (let i = 0; i < 26; i++) {
    const fx = rng() * W, fy = 240 + rng() * 380;
    const a = 0.3 + 0.7 * Math.abs(Math.sin(t * 1.4 + i * 2.3));
    glow(ctx, fx, fy, 13, '#ffe98a', a * 0.75);
    ellipse(ctx, fx, fy, 2.2, 2.2, '#fff6c8', a);
  }
}

// The hero composition: everything the cover screenshot shows. The giant
// koi is on the line, mid-leap, tail still in its splash.
export function paintHeroScene(ctx, water, t = 0, opts = {}) {
  paintSky(ctx, water, t);
  paintRidges(ctx, water);
  paintWaterfall(ctx, t);
  paintWater(ctx, water, t);
  const koi = opts.koi === null ? null : (opts.koi || { x: 748, y: 428, len: 452, angle: -0.56 });
  let mouth = { mouthX: 880, mouthY: 520 };
  if (koi) {
    paintSplash(ctx, 552, 570, 112, t);
    mouth = paintFish(ctx, koi.x, koi.y, koi.len, koi.angle, opts.koiPalette || HERO_KOI, { body: opts.koiBody || 'koi' });
  }
  // Droplets trailing the leap.
  const rng = makeRng(67);
  for (let i = 0; i < 36; i++) {
    const f = rng();
    const dx = 560 + f * 330 + (rng() - 0.5) * 60;
    const dy = 556 - Math.sin(f * Math.PI) * 190 + (rng() - 0.5) * 70;
    ellipse(ctx, dx, dy, 2 + rng() * 2.6, 3 + rng() * 3.4, '#eaf9ff', 0.35 + rng() * 0.5);
  }
  paintBoat(ctx, t);
  const grip = paintFisherman(ctx, opts.lean ?? 0.16);
  const lineEnd = opts.lineEnd || [mouth.mouthX, mouth.mouthY];
  paintRodAndLine(ctx, grip, [742, 208], lineEnd, opts.tension ?? 0.82);
  paintForeground(ctx, t);
  return { mouth, grip };
}

export { LANTERNS };
