// LANTERNFALL screenshot scenes: deterministic frames of the real game,
// reached in the browser with ?shot=hero|map|log|boss&seed=1 and rendered
// headlessly by tools/render-shots.mjs through the same painting code.

import { paintHeroScene } from './scene.js';
import { paintTitleHud, paintCatchBanner, paintMapScreen, paintLogShopScreen, paintBossScreen } from './ui.js';
import { WATERS, SPECIES, GEAR, BAITS, BOSSES } from './data.js';
import { createState } from './state.js';

export function shotState() {
  const state = createState();
  state.night = 12;
  state.coins = 1240;
  state.catchCount = 14;
  state.speciesSeen = 37;
  state.rank = 8;
  state.lantern = 'amber';
  return state;
}

export function shotLog() {
  const picks = [
    [0, 8.4, 212], [26, 3.1, 148], [41, 5.6, 264], [13, 1.8, 64],
    [58, 7.9, 318], [72, 2.4, 96], [88, 11.2, 402],
  ];
  return picks.map(([idx, kg, value]) => ({ species: SPECIES[idx], kg, value }));
}

export function shotShop() {
  const gear = GEAR.filter((g) => ['rod2', 'lan2', 'boat2', 'rod3'].includes(g.id))
    .map((g) => ({ ...g, owned: g.id === 'rod2' }));
  const baits = [BAITS[11], BAITS[18]].map((b) => ({
    ...b, kind: 'bait', owned: false,
    blurb: `Bites ${b.biteSpeed.toFixed(1)}x faster, rarer rises.`,
    color: '#ff7d9c',
  }));
  const lantern = { ...gear[1], color: '#b78cff' };
  return [gear[0], lantern, gear[2], baits[0], baits[1], gear[3]];
}

export function renderShot(ctx, name, t = 2.4) {
  const state = shotState();
  if (name === 'map') {
    paintMapScreen(ctx, state, t);
  } else if (name === 'log') {
    paintHeroScene(ctx, WATERS[0], t, { koi: null, lineEnd: [920, 516], tension: 0.25 });
    paintLogShopScreen(ctx, state, shotLog(), shotShop(), t);
  } else if (name === 'boss') {
    state.rank = 7;
    paintBossScreen(ctx, state, BOSSES[4], t);
  } else {
    paintHeroScene(ctx, WATERS[0], t, {});
    paintTitleHud(ctx, state);
    paintCatchBanner(ctx, { n: 14, name: 'Sunscale Koi', kg: 8.4, value: 212 });
  }
}
