// LANTERNFALL fishing mechanics: the cast, the wait, the bite you must
// read, and the reel fight. Lantern colour and bait decide which species
// rise; tension decides whether they stay on. Mashing loses fish.

import { speciesInWater, WATERS } from './data.js';
import { gearPower, currentBait, addCatch } from './state.js';

// Which species rises: water pool, weighted by lantern affinity, rarity
// (prism lanterns and gilded bait pull rarer fish up), and cast distance.
export function rollSpecies(state, rng, castDistance) {
  const water = WATERS[state.waterIndex];
  const pool = speciesInWater(water.id);
  const bait = currentBait(state);
  const luck = gearPower(state, 'lantern') * bait.rarityLuck;
  let total = 0;
  const weights = pool.map((sp) => {
    let w = 10;
    if (sp.lantern === state.lantern) w *= 3.2;          // light they rise to
    if (bait.lantern === sp.lantern) w *= 1.6;
    const rarityRank = ['Common', 'Fine', 'Rare', 'Gilded', 'Mythic', 'First Fish'].indexOf(sp.rarity);
    w *= Math.pow(0.55, rarityRank) * Math.pow(luck, rarityRank * 0.55);
    w *= 0.7 + castDistance * (0.4 + rarityRank * 0.22); // far casts, bigger fish
    total += w;
    return w;
  });
  let roll = rng() * total;
  for (let i = 0; i < pool.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return pool[i];
  }
  return pool[pool.length - 1];
}

export function startCharge(state) {
  if (state.phase !== 'idle' && state.phase !== 'caught') return false;
  state.phase = 'charging';
  state.power = 0;
  state.lastCatch = null;
  return true;
}

export function releaseCast(state) {
  if (state.phase !== 'charging') return false;
  const power = Math.min(1, state.power);
  state.phase = 'flying';
  state.bobber = {
    x: 742, y: 208,
    vx: 180 + power * 330 * gearPower(state, 'rod'),
    vy: -190 - power * 90,
    distance: power,
  };
  return true;
}

// Advance the fishing state machine. input: {holding}. Returns an event
// string for sound/message handling: splash, bite, hooked, escaped, caught.
export function updateFishing(state, dt, input, rng, now) {
  const bait = currentBait(state);
  switch (state.phase) {
    case 'charging': {
      state.power = Math.min(1.15, state.power + dt * 0.85);
      return null;
    }
    case 'flying': {
      const b = state.bobber;
      b.vy += 620 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.y >= 512) {
        b.y = 512;
        state.phase = 'waiting';
        const sp = rollSpecies(state, rng, b.distance);
        state.pendingSpecies = sp;
        state.biteIn = (sp.patience / bait.biteSpeed) * (0.6 + rng() * 0.8);
        return 'splash';
      }
      return null;
    }
    case 'waiting': {
      state.biteIn -= dt;
      if (state.biteIn <= 0) {
        state.phase = 'bite';
        state.biteWindow = 0.85;
        return 'bite';
      }
      return null;
    }
    case 'bite': {
      state.biteWindow -= dt;
      if (state.biteWindow <= 0) {
        state.phase = 'idle';
        state.bobber = null;
        state.message = 'It slipped away. Watch the bobber, strike on the dip.';
        state.messageUntil = now + 3;
        return 'escaped';
      }
      return null;
    }
    case 'reeling': {
      const h = state.hooked;
      h.surgePhase += dt * (1.1 + h.species.surge * 0.5);
      const surge = Math.max(0, Math.sin(h.surgePhase)) * h.species.surge;
      // Holding reels in but builds tension; surges spike it. The green
      // band is where progress happens; red for long snaps the line.
      if (input.holding) {
        h.tension += dt * (0.55 + surge * 0.85) / gearPower(state, 'rod');
        h.progress += dt * 0.16 * gearPower(state, 'rod') * (h.tension < 0.82 ? 1 : 0.25);
      } else {
        h.tension -= dt * 0.85;
        h.progress -= dt * 0.035 * (0.5 + surge * 0.4);
      }
      h.tension = Math.max(0, Math.min(1.25, h.tension));
      h.progress = Math.max(0, h.progress);
      if (h.tension >= 1.18) {
        state.phase = 'idle';
        state.hooked = null;
        state.bobber = null;
        state.message = 'The line sang, then snapped. Ease off during surges.';
        state.messageUntil = now + 3.5;
        return 'escaped';
      }
      if (h.progress >= 1) {
        const entry = addCatch(state, h.species, h.kg);
        state.phase = 'caught';
        state.hooked = null;
        state.bobber = null;
        state.message = `${entry.species.name} landed. Press M for waters, L for log and shop.`;
        state.messageUntil = now + 5;
        return 'caught';
      }
      return null;
    }
    default:
      return null;
  }
}

// Strike: only counts inside the bite window.
export function strike(state, rng) {
  if (state.phase !== 'bite') return false;
  const sp = state.pendingSpecies;
  const kg = sp.minKg + Math.pow(rng(), 1.6) * (sp.maxKg - sp.minKg);
  state.hooked = {
    species: sp, kg,
    progress: 0.12, tension: 0.35,
    surgePhase: rng() * Math.PI,
  };
  state.phase = 'reeling';
  state.bobber = null;
  return true;
}
