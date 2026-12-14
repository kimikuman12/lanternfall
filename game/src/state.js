// LANTERNFALL state: the player's night, purse, log, gear and rank, with
// localStorage persistence when the browser allows it.

import { GEAR, BAITS } from './data.js';

export function createState() {
  return {
    screen: 'play',          // play | map | log | boss
    mode: 'story',
    night: 1,
    coins: 120,
    catchCount: 0,
    speciesSeen: 0,
    seen: {},                // speciesId -> count
    log: [],                 // {species, kg, value, night}
    rank: 0,
    waterIndex: 0,
    lantern: 'amber',
    baitId: 0,
    gear: { rod: 'rod1', lantern: 'lan1', boat: 'boat1' },
    owned: { rod1: true, lan1: true, boat1: true },
    contractsDone: 0,
    bossesBeaten: [],
    phase: 'idle',           // idle | charging | flying | waiting | bite | reeling | caught
    power: 0,
    bobber: null,            // {x, y, vx, vy}
    biteIn: 0,
    biteWindow: 0,
    hooked: null,            // {species, kg, value, progress, tension, surgePhase}
    lastCatch: null,
    message: 'Hold SPACE or mouse to cast. Keys 1-4 change lantern light.',
    messageUntil: 0,
    trialEnds: 0,
    trialCatches: 0,
  };
}

export function gearPower(state, kind) {
  const item = GEAR.find((g) => g.id === state.gear[kind]);
  return item ? item.power : 1;
}

export function currentBait(state) {
  return BAITS[state.baitId] || BAITS[0];
}

export function addCatch(state, species, kg) {
  const value = Math.round(species.baseValue * (0.6 + kg / species.maxKg) * gearPower(state, 'lantern'));
  state.catchCount += 1;
  if (!state.seen[species.id]) {
    state.seen[species.id] = 0;
    state.speciesSeen += 1;
  }
  state.seen[species.id] += 1;
  state.coins += value;
  const entry = { species, kg: +kg.toFixed(1), value, night: state.night, n: state.catchCount };
  state.log.unshift(entry);
  state.lastCatch = entry;
  // Rank rises with species discovered: one rank per eight new species.
  state.rank = Math.min(11, Math.floor(state.speciesSeen / 8));
  return entry;
}

export function buyGear(state, item) {
  if (state.owned[item.id]) {
    state.gear[item.kind] = item.id;
    return 'equipped';
  }
  if (state.coins < item.cost) return 'cannot afford';
  state.coins -= item.cost;
  state.owned[item.id] = true;
  state.gear[item.kind] = item.id;
  return 'bought';
}

const SAVE_KEY = 'lanternfall-save-v1';

export function saveState(state) {
  try {
    const { phase, bobber, hooked, ...rest } = state;
    localStorage.setItem(SAVE_KEY, JSON.stringify(rest));
  } catch { /* private mode: the night simply does not persist */ }
}

export function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return createState();
    const saved = JSON.parse(raw);
    const state = { ...createState(), ...saved, phase: 'idle', bobber: null, hooked: null, screen: 'play' };
    // Species objects in the log are rehydrated by id in main.js.
    return state;
  } catch {
    return createState();
  }
}
