// LANTERNFALL main: boot, input, the frame loop, and screen routing.
// Play: hold to charge a cast, release to throw, strike on the bobber dip,
// then hold and ease to keep tension out of the red while the fish surges.
// Keys: 1-4 lantern colour, M waters map, L log and shop, B boss hunt,
// arrows sail between unlocked waters, E ends the night.

import { W, H, paintHeroScene, paintFish, fishPalette, ellipse, glow, strokePath } from './scene.js';
import { paintTitleHud, paintCatchBanner, paintMapScreen, paintLogShopScreen, paintBossScreen, text, pill } from './ui.js';
import { WATERS, SPECIES, GEAR, BAITS, BOSSES, LANTERNS, makeRng } from './data.js';
import { createState, loadState, saveState, buyGear } from './state.js';
import { startCharge, releaseCast, updateFishing, strike } from './fishing.js';
import { unlockAudio, playEvent } from './audio.js';
import { renderShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const rng = makeRng(Number(params.get('seed')) || (Date.now() % 100000));

let state = shot ? createState() : loadState();
// Rehydrate log species saved as plain objects.
state.log = (state.log || []).map((e) => ({
  ...e,
  species: SPECIES[e.species?.id ?? 0] || SPECIES[0],
}));
const input = { holding: false };
let started = performance.now() / 1000;

function shopItems() {
  const gear = GEAR.map((g) => ({ ...g, owned: !!state.owned[g.id], color: g.kind === 'lantern' ? '#b78cff' : undefined }));
  const baits = BAITS.slice(8, 12).map((b) => ({
    ...b, kind: 'bait', owned: state.baitId === b.id, color: '#ff7d9c',
    blurb: `Bites ${b.biteSpeed.toFixed(1)}x faster, rarer rises.`,
  }));
  return [...gear.slice(1, 4), ...baits.slice(0, 2), gear[5]];
}

function drawPlay(t) {
  const water = WATERS[state.waterIndex];
  const opts = { koi: null, tension: 0.25, lean: 0.1 };
  if (state.phase === 'reeling' && state.hooked) {
    const h = state.hooked;
    const leap = 0.35 + h.progress * 0.65;
    opts.koi = {
      x: 880 - h.progress * 190,
      y: 520 - leap * 150 + Math.sin(t * 7) * 14,
      len: 210 + Math.min(240, h.kg * 26),
      angle: -0.9 + h.progress * 0.45 + Math.sin(t * 7) * 0.08,
    };
    opts.koiPalette = fishPalette(h.species);
    opts.koiBody = h.species.body;
    opts.tension = h.tension;
    opts.lean = 0.1 + h.tension * 0.22;
  } else if (state.phase === 'caught' && state.lastCatch) {
    opts.koi = { x: 748, y: 428, len: 452, angle: -0.56 };
    opts.koiPalette = fishPalette(state.lastCatch.species);
    opts.koiBody = state.lastCatch.species.body;
    opts.tension = 0.82;
  } else if (state.bobber) {
    opts.lineEnd = [state.bobber.x, state.bobber.y];
  } else {
    opts.lineEnd = [806, 470 + Math.sin(t * 2) * 8];
  }
  paintHeroScene(ctx, water, t, opts);

  // Bobber and bite rings.
  if (state.bobber && (state.phase === 'waiting' || state.phase === 'bite' || state.phase === 'flying')) {
    const b = state.bobber;
    const dip = state.phase === 'bite' ? 12 : Math.sin(t * 3.2) * 3;
    if (state.phase !== 'flying') {
      for (let i = 0; i < 2; i++) {
        ctx.save();
        ctx.strokeStyle = state.phase === 'bite' ? 'rgba(255,209,102,0.95)' : 'rgba(223,246,255,0.55)';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(b.x, 516, 22 + i * 18 + Math.sin(t * 4 + i) * 4, 6 + i * 4, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }
    ellipse(ctx, b.x, b.y + dip, 9, 9, '#e8452e');
    ellipse(ctx, b.x, b.y + dip - 4, 9, 5, '#fff3d6');
    if (state.phase === 'bite') {
      glow(ctx, b.x, b.y - 34, 44, '#ffd166', 0.8);
      text(ctx, 'STRIKE!', b.x, b.y - 52, 34, '#ffd166', 'center', 'Georgia, serif', '700');
    }
  }
  // Fish shadows rising to the lantern light while waiting.
  if (state.phase === 'waiting' || state.phase === 'idle') {
    for (let i = 0; i < 3; i++) {
      const fx = 760 + i * 130 + Math.sin(t * 0.7 + i * 2.2) * 36;
      paintFish(ctx, fx, 556 + i * 34, 120 - i * 18, Math.sin(t + i) * 0.12,
        { back: 'rgba(10,20,40,0.55)', side: 'rgba(10,20,40,0.45)', belly: 'rgba(10,20,40,0.35)', fin: 'rgba(10,20,40,0.4)', patch: null, scale: 'rgba(0,0,0,0.3)', ray: 'rgba(0,0,0,0.3)' },
        { body: 'sleek' });
    }
  }

  paintTitleHud(ctx, state);
  if (state.phase === 'caught' && state.lastCatch) {
    paintCatchBanner(ctx, {
      n: state.lastCatch.n, name: state.lastCatch.species.name,
      kg: state.lastCatch.kg, value: state.lastCatch.value,
    });
  }
  // Cast power and reel tension meters.
  if (state.phase === 'charging') {
    pill(ctx, 490, 614, 300, 26, '#140e2c', 0.85);
    pill(ctx, 496, 620, 288 * Math.min(1, state.power), 14, state.power > 1 ? '#e8452e' : '#ffb347', 0.95);
    text(ctx, 'CAST POWER', 640, 600, 18, '#ffe9b8', 'center', 'system-ui, sans-serif', '700');
  }
  if (state.phase === 'reeling' && state.hooked) {
    const h = state.hooked;
    pill(ctx, 440, 614, 400, 26, '#140e2c', 0.85);
    pill(ctx, 446, 620, 388 * 0.82, 14, '#4fe3a1', 0.9);
    pill(ctx, 446 + 388 * 0.82, 620, 388 * 0.18, 14, '#e8452e', 0.95);
    strokePath(ctx, [[446 + 388 * Math.min(1, h.tension), 612], [446 + 388 * Math.min(1, h.tension), 648]], '#ffffff', 4);
    text(ctx, `${h.species.name} · ${h.kg.toFixed(1)} kg — hold to reel, ease on surges`, 640, 598, 20, '#fff3d6', 'center', 'system-ui, sans-serif', '700');
  }
  const now = performance.now() / 1000;
  if (state.message && now < state.messageUntil) {
    pill(ctx, 340, 148, 600, 44, '#140e2c', 0.82);
    text(ctx, state.message, 640, 171, 20, '#ffe9b8', 'center', 'system-ui, sans-serif', '600');
  }
  text(ctx, `${water.name} · ${state.mode} · M map · L log/shop · B boss · E end night`,
    640, 700, 17, 'rgba(255,243,214,0.75)', 'center', 'system-ui, sans-serif', '600');
}

function frame() {
  const t = performance.now() / 1000 - started;
  if (shot) {
    renderShot(ctx, shot, 2.4);
    return;
  }
  const dt = Math.min(0.05, frame.last ? t - frame.last : 0.016);
  frame.last = t;
  if (state.screen === 'play') {
    const event = updateFishing(state, dt, input, rng, performance.now() / 1000);
    if (event) {
      playEvent(event);
      if (event === 'caught' || event === 'escaped') saveState(state);
    }
    drawPlay(t);
  } else if (state.screen === 'map') {
    paintMapScreen(ctx, state, t);
    text(ctx, 'Click a lit water to sail there · M or Esc to return', 640, 700, 18, 'rgba(255,243,214,0.85)', 'center', 'system-ui, sans-serif', '600');
  } else if (state.screen === 'log') {
    paintHeroScene(ctx, WATERS[state.waterIndex], t, { koi: null, lineEnd: [920, 516], tension: 0.25 });
    const log = state.log.length ? state.log : [{ species: SPECIES[0], kg: 1.2, value: 18 }];
    paintLogShopScreen(ctx, state, log, shopItems(), t);
    text(ctx, 'Click a shop row to buy or equip · L or Esc to return', 640, 700, 18, 'rgba(255,243,214,0.9)', 'center', 'system-ui, sans-serif', '600');
  } else if (state.screen === 'boss') {
    paintBossScreen(ctx, state, BOSSES[4], t);
    text(ctx, 'Boss Hunt: land her in Free Drift at Moonlake, violet light · B or Esc to return', 640, 700, 18, 'rgba(255,243,214,0.9)', 'center', 'system-ui, sans-serif', '600');
  }
  requestAnimationFrame(frame);
}

function press() {
  unlockAudio();
  if (state.screen !== 'play') return;
  input.holding = true;
  if (state.phase === 'bite') {
    if (strike(state, rng)) playEvent('hooked');
  } else {
    startCharge(state);
  }
}

function release() {
  input.holding = false;
  if (state.screen === 'play') releaseCast(state);
}

canvas.addEventListener('pointerdown', (e) => {
  unlockAudio();
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) / rect.width * W;
  const y = (e.clientY - rect.top) / rect.height * H;
  if (state.screen === 'log') {
    const items = shopItems();
    items.forEach((item, i) => {
      const ry = 222 + i * 66;
      if (x > 704 && x < 1208 && Math.abs(y - ry) < 30) {
        if (item.kind === 'bait') {
          if (state.coins >= item.cost && state.baitId !== item.id) {
            state.coins -= item.cost;
            state.baitId = item.id;
            playEvent('coin');
          }
        } else {
          const result = buyGear(state, item);
          if (result !== 'cannot afford') playEvent('coin');
        }
        saveState(state);
      }
    });
    return;
  }
  if (state.screen === 'map') {
    // Nearest unlocked water by the map's zone layout order.
    const zones = [[130, 492], [320, 492], [510, 492], [700, 492], [890, 492], [1080, 492],
      [1080, 268], [890, 268], [700, 268], [510, 268], [320, 268], [130, 268]];
    let best = -1, bestD = 110;
    zones.forEach(([zx, zy], i) => {
      const d = Math.hypot(x - zx, y - zy);
      if (d < bestD && state.rank >= WATERS[i].unlock) { bestD = d; best = i; }
    });
    if (best >= 0) {
      state.waterIndex = best;
      state.screen = 'play';
      state.message = `Sailed to ${WATERS[best].name}. The fish are rising.`;
      state.messageUntil = performance.now() / 1000 + 3.5;
    }
    return;
  }
  press();
});
window.addEventListener('pointerup', release);
window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  const key = e.key.toLowerCase();
  if (key === ' ') { e.preventDefault(); press(); }
  else if (key >= '1' && key <= '4') state.lantern = LANTERNS[Number(key) - 1].id;
  else if (key === 'm') state.screen = state.screen === 'map' ? 'play' : 'map';
  else if (key === 'l') state.screen = state.screen === 'log' ? 'play' : 'log';
  else if (key === 'b') state.screen = state.screen === 'boss' ? 'play' : 'boss';
  else if (key === 'escape') state.screen = 'play';
  else if (key === 'arrowright') {
    const next = Math.min(WATERS.length - 1, state.waterIndex + 1);
    if (state.rank >= WATERS[next].unlock) state.waterIndex = next;
  } else if (key === 'arrowleft') {
    state.waterIndex = Math.max(0, state.waterIndex - 1);
  } else if (key === 'e' && state.screen === 'play') {
    state.night += 1;
    state.phase = 'idle';
    state.hooked = null;
    state.bobber = null;
    state.message = `Night ${state.night}. The river is already running uphill.`;
    state.messageUntil = performance.now() / 1000 + 4;
    saveState(state);
  }
});
window.addEventListener('keyup', (e) => {
  if (e.key === ' ') release();
});

state.messageUntil = performance.now() / 1000 + 6;
requestAnimationFrame(frame);
