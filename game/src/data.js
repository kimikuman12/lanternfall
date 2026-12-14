// LANTERNFALL data: every water, species, bait, contract, boss and mode in the
// game, generated deterministically from authored tables so the catalogue is
// exactly as large as the title claims: 12 waters, 96 species, 24 baits,
// 48 contracts, 6 river bosses, 7 modes, 12 ranks.

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function rng() {
    s ^= s << 13; s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

export const LANTERNS = [
  { id: 'amber',  name: 'Amber',  color: '#ffb347', glow: '#ff9a2e', rises: 'gold and river species' },
  { id: 'rose',   name: 'Rose',   color: '#ff7d9c', glow: '#ff4f7d', rises: 'blossom and reef species' },
  { id: 'teal',   name: 'Teal',   color: '#4fe3c1', glow: '#18bfa0', rises: 'deep and storm species' },
  { id: 'violet', name: 'Violet', color: '#b78cff', glow: '#8a5cff', rises: 'moon and ember species' },
];

// Each water: palette drives the painted scene, theme drives species names,
// icon drives its map tile. unlock = rank needed to sail there.
export const WATERS = [
  { id: 'home-reach',   name: 'Home Reach',    icon: 'falls',   unlock: 0,  sky: ['#141038', '#93336b', '#ffb347'], water: ['#1d5f6e', '#0b2438'], hill: '#2a1b4e', accent: '#ffb347',
    pre: ['Sunscale', 'Amber', 'Reed', 'Copper', 'Lantern', 'Honey', 'Ember', 'Dusk'], kind: ['Koi', 'Dace', 'Perch', 'Minnow', 'Carp', 'Bream', 'Trout', 'Chub'] },
  { id: 'bamboo-shallows', name: 'Bamboo Shallows', icon: 'bamboo', unlock: 1, sky: ['#0c2b26', '#1d6e5a', '#cfe8a8'], water: ['#2e8f74', '#0d3a30'], hill: '#123c2e', accent: '#b7e26b',
    pre: ['Bamboo', 'Jade', 'Mist', 'Panda', 'Shoot', 'Verdant', 'Rain', 'Moss'], kind: ['Loach', 'Goby', 'Barb', 'Catfish', 'Rasbora', 'Snakehead', 'Eel', 'Pleco'] },
  { id: 'rosewater-reef', name: 'Rosewater Reef', icon: 'reef', unlock: 2, sky: ['#2b1040', '#b13a6e', '#ffc4a3'], water: ['#c65d7b', '#3a1c4e'], hill: '#4e2050', accent: '#ff7d9c',
    pre: ['Coral', 'Blossom', 'Pearl', 'Rosy', 'Anemone', 'Petal', 'Shell', 'Tidepool'], kind: ['Wrasse', 'Damsel', 'Parrotfish', 'Seahorse', 'Tang', 'Goby', 'Lionfish', 'Clownfish'] },
  { id: 'storm-shelf',  name: 'Storm Shelf',   icon: 'storm',   unlock: 3,  sky: ['#0a1626', '#274b6e', '#9fd8e8'], water: ['#2c6e8f', '#0a2438'], hill: '#16283e', accent: '#7dd7f0',
    pre: ['Storm', 'Gale', 'Foam', 'Thunder', 'Breaker', 'Squall', 'Salt', 'Whitecap'], kind: ['Mackerel', 'Bonito', 'Sardine', 'Anchovy', 'Herring', 'Mullet', 'Jack', 'Barracuda'] },
  { id: 'crystal-cavern', name: 'Crystal Cavern', icon: 'cave', unlock: 4, sky: ['#0d0a24', '#33256e', '#8a7dff'], water: ['#3a2e7e', '#120e30'], hill: '#1c1440', accent: '#b78cff',
    pre: ['Crystal', 'Geode', 'Prism', 'Quartz', 'Echo', 'Glimmer', 'Cavern', 'Opal'], kind: ['Blindfish', 'Tetra', 'Cave Eel', 'Shrimp', 'Gudgeon', 'Danio', 'Molly', 'Sculpin'] },
  { id: 'ember-caldera', name: 'Ember Caldera', icon: 'volcano', unlock: 5, sky: ['#1c0a10', '#7e2430', '#ff8a3d'], water: ['#8f3a2c', '#2c0f14'], hill: '#33141c', accent: '#ff6b35',
    pre: ['Ember', 'Magma', 'Ash', 'Cinder', 'Obsidian', 'Sulphur', 'Flame', 'Basalt'], kind: ['Gourami', 'Cichlid', 'Killifish', 'Betta', 'Fire Eel', 'Discus', 'Arowana', 'Knife'] },
  { id: 'frostmere',    name: 'Frostmere',     icon: 'ice',     unlock: 6,  sky: ['#10203c', '#4e7ea8', '#e8f4ff'], water: ['#7fb8d8', '#1c3a56'], hill: '#24405e', accent: '#cfeaff',
    pre: ['Frost', 'Glacier', 'Snow', 'Aurora', 'Icicle', 'Winter', 'Pale', 'Rime'], kind: ['Char', 'Grayling', 'Whitefish', 'Burbot', 'Pike', 'Smelt', 'Vendace', 'Taimen'] },
  { id: 'dune-oasis',   name: 'Dune Oasis',    icon: 'desert',  unlock: 7,  sky: ['#2c1408', '#b45a28', '#ffd98a'], water: ['#3fae9c', '#14423c'], hill: '#5e3418', accent: '#ffd166',
    pre: ['Dune', 'Mirage', 'Saffron', 'Oasis', 'Nomad', 'Amber', 'Sun', 'Palm'], kind: ['Tilapia', 'Mudfish', 'Lungfish', 'Gar', 'Bowfin', 'Sturgeon', 'Paddlefish', 'Shad'] },
  { id: 'lantern-harbour', name: 'Lantern Harbour', icon: 'harbour', unlock: 8, sky: ['#101c3c', '#3c4e8f', '#ffb37d'], water: ['#2c4e7e', '#0e1c34'], hill: '#1c2c4e', accent: '#ffcf87',
    pre: ['Harbour', 'Festival', 'Paper', 'Candle', 'Market', 'Signal', 'Ferry', 'Beacon'], kind: ['Croaker', 'Pomfret', 'Threadfin', 'Grunt', 'Snapper', 'Grouper', 'Seabream', 'Flounder'] },
  { id: 'mangrove-maze', name: 'Mangrove Maze', icon: 'mangrove', unlock: 9, sky: ['#14261a', '#3e6e3a', '#e8d88a'], water: ['#4e7e46', '#16281a'], hill: '#1e3a22', accent: '#a8d86b',
    pre: ['Mangrove', 'Root', 'Swamp', 'Firefly', 'Tangle', 'Mudskipper', 'Bog', 'Canopy'], kind: ['Archerfish', 'Mudskipper', 'Tarpon', 'Snook', 'Permit', 'Bonefish', 'Ladyfish', 'Needlefish'] },
  { id: 'moonlake',     name: 'Moonlake',      icon: 'moon',    unlock: 10, sky: ['#0a0e2c', '#2c3670', '#c8d4ff'], water: ['#36488f', '#0c1230'], hill: '#1a2148', accent: '#e8ecff',
    pre: ['Moon', 'Star', 'Comet', 'Lunar', 'Midnight', 'Silver', 'Dream', 'Eclipse'], kind: ['Mola', 'Opah', 'Ribbonfish', 'Oarfish', 'Hatchetfish', 'Lanternfish', 'Viperfish', 'Angler'] },
  { id: 'the-uphill',   name: 'The Uphill',    icon: 'uphill',  unlock: 11, sky: ['#160a30', '#5e2c7e', '#ff9a5c'], water: ['#5e3a8f', '#160e34'], hill: '#2c1a4e', accent: '#ffb347',
    pre: ['Uphill', 'Summit', 'Skyfall', 'Reverse', 'Ascendant', 'Waterfall', 'Zenith', 'First'], kind: ['Koi', 'Salmon', 'Sturgeon', 'Arowana', 'Catfish', 'Eel', 'Trout', 'Leviathan'] },
];

const RARITIES = [
  { name: 'Common',   weight: 46, value: 1,   color: '#c8d4e0' },
  { name: 'Fine',     weight: 28, value: 2.2, color: '#7dd7a8' },
  { name: 'Rare',     weight: 15, value: 5,   color: '#6bb8ff' },
  { name: 'Gilded',   weight: 7,  value: 12,  color: '#ffd166' },
  { name: 'Mythic',   weight: 3,  value: 30,  color: '#ff7d9c' },
  { name: 'First Fish', weight: 1, value: 80, color: '#b78cff' },
];

// 96 species: 8 per water. Body plan, palette and fight behaviour all derive
// from the species index, so every fish the painter draws looks like itself.
export const SPECIES = [];
WATERS.forEach((water, wi) => {
  for (let i = 0; i < 8; i++) {
    const rng = makeRng(1000 + wi * 97 + i * 13);
    // Rarity ladder per water, rotated so every water holds a full spread
    // and the last slot of The Uphill is the one First Fish.
    const ladder = [0, 1, 0, 2, 1, 3, 0, 4];
    const rarity = RARITIES[wi === 11 && i === 7 ? 5 : ladder[(i + wi) % 8]];
    SPECIES.push({
      id: wi * 8 + i,
      name: `${water.pre[i]} ${water.kind[i]}`,
      water: water.id,
      waterName: water.name,
      rarity: rarity.name,
      rarityColor: rarity.color,
      lantern: LANTERNS[(wi + i) % 4].id,
      phase: ['dusk', 'deep night', 'moonrise', 'first light'][(wi + i * 2) % 4],
      minKg: +(0.2 + rng() * 2 + wi * 0.35).toFixed(1),
      maxKg: +(2.5 + rng() * 9 + wi * 1.6).toFixed(1),
      baseValue: Math.round((6 + wi * 5) * rarity.value),
      body: ['koi', 'sleek', 'deep', 'long', 'round'][(wi + i) % 5],
      hue: Math.floor(rng() * 360),
      surge: +(0.6 + rng() * 1.5 + wi * 0.08).toFixed(2), // reel-fight strength
      patience: +(2.2 + rng() * 4).toFixed(1),            // seconds to bite
    });
  }
});

export const BAITS = [];
{
  const kinds = ['Moth', 'Firefly Jar', 'Moon Shrimp', 'Ember Worm', 'Petal Fly', 'Star Anise', 'Glow Grub', 'River Pearl'];
  const grades = ['Plain', 'Spiced', 'Gilded'];
  grades.forEach((grade, gi) => kinds.forEach((kind, ki) => {
    BAITS.push({
      id: gi * 8 + ki, name: `${grade} ${kind}`, grade,
      cost: [0, 40, 140][gi] + ki * 6,
      biteSpeed: 1 + gi * 0.45 + ki * 0.03,
      rarityLuck: 1 + gi * 0.8,
      lantern: LANTERNS[ki % 4].id,
    });
  }));
}

// 48 contracts: a named buyer, a target species, a count, a deadline in nights.
export const CONTRACTS = [];
{
  const buyers = ['Widow Ansel', 'The Ferry Guild', 'Chef Maro', 'Sister Pell', 'Old Tam', 'The Lanternwrights',
    'Captain Rho', 'Mama Sef', 'The Night Market', 'Brother Ivo', 'Aunt Cress', 'The Uphill Post'];
  for (let i = 0; i < 48; i++) {
    const sp = SPECIES[(i * 37 + 11) % SPECIES.length];
    CONTRACTS.push({
      id: i, buyer: buyers[i % buyers.length], speciesId: sp.id, species: sp.name,
      count: 1 + (i % 4), nights: 2 + (i % 5),
      reward: Math.round(sp.baseValue * (1 + (i % 4)) * 1.9),
      note: ['for the festival table', 'before the river turns', 'alive, in a bucket', 'the bigger the better',
        'for a wedding feast', 'to settle a wager'][i % 6],
    });
  }
}

export const BOSSES = [
  { name: 'Old Mother Uphill', water: 'The Uphill',      kg: 412, color: '#ffb347', pattern: 'vermillion', trait: 'She swims up the falls carrying the first lantern.' },
  { name: 'The Drowned Bell',  water: 'Lantern Harbour', kg: 288, color: '#7dd7f0', pattern: 'rings',      trait: 'Its scales chime when the tide forgets to fall.' },
  { name: 'Grandfather Frost', water: 'Frostmere',       kg: 356, color: '#e8f4ff', pattern: 'pale',       trait: 'Asleep under the ice since the river learned to climb.' },
  { name: 'The Ember Widow',   water: 'Ember Caldera',   kg: 264, color: '#ff6b35', pattern: 'cinder',     trait: 'She nests in warm ash and bites only violet light.' },
  { name: 'Sister Moonlake',   water: 'Moonlake',        kg: 301, color: '#b78cff', pattern: 'stars',      trait: 'Half fish, half reflection; hook the real half.' },
  { name: 'The Root King',     water: 'Mangrove Maze',   kg: 377, color: '#a8d86b', pattern: 'moss',       trait: 'The maze is his beard. The river is his road home.' },
];

export const MODES = [
  { id: 'story',    name: 'Story Night',    blurb: 'Sail the twelve waters, light every lantern, meet Old Mother.' },
  { id: 'drift',    name: 'Free Drift',     blurb: 'No clock, no quota. Fish the uphill river as long as you like.' },
  { id: 'trials',   name: 'Lantern Trials', blurb: 'Ninety seconds, one lantern colour, as many rises as you can land.' },
  { id: 'boss',     name: 'Boss Hunt',      blurb: 'Six river bosses. One line. Bring a strong rod and a calm hand.' },
  { id: 'contracts', name: 'Contract Board', blurb: 'Forty-eight buyers want named fish by named nights.' },
  { id: 'endless',  name: 'Endless Uphill', blurb: 'The falls get taller every night. How high can your lantern climb?' },
  { id: 'daily',    name: 'Daily Lantern',  blurb: 'One seeded river for everyone, today only. Same fish, same luck.' },
];

export const RANKS = ['Candlehand', 'Wick Keeper', 'Lantern Boy', 'River Runner', 'Falls Fisher', 'Night Angler',
  'Lanternwright', 'Uphill Pilot', 'Moon Fisher', 'Boss Friend', 'Keeper of the Reach', 'First Lantern'];

export const GEAR = [
  { id: 'rod1', kind: 'rod',     name: 'Bamboo Rod',        cost: 0,    power: 1.0,  blurb: 'Bends like it means it.' },
  { id: 'rod2', kind: 'rod',     name: 'Ashwood Rod',       cost: 220,  power: 1.35, blurb: 'Calmer surges, longer casts.' },
  { id: 'rod3', kind: 'rod',     name: 'Uphill Rod',        cost: 750,  power: 1.8,  blurb: 'Cut from a downstream tree.' },
  { id: 'lan1', kind: 'lantern', name: 'Paper Lantern',     cost: 0,    power: 1.0,  blurb: 'One warm colour of light.' },
  { id: 'lan2', kind: 'lantern', name: 'Prism Lantern',     cost: 340,  power: 1.5,  blurb: 'Rarer fish rise to split light.' },
  { id: 'lan3', kind: 'lantern', name: 'First Lantern',     cost: 1400, power: 2.2,  blurb: 'The one Old Mother carried up.' },
  { id: 'boat1', kind: 'boat',   name: 'Flat Skiff',        cost: 0,    power: 1.0,  blurb: 'Leaks politely.' },
  { id: 'boat2', kind: 'boat',   name: 'Lantern Barge',     cost: 520,  power: 1.4,  blurb: 'Room for contracts and company.' },
  { id: 'boat3', kind: 'boat',   name: 'Falls Runner',      cost: 1800, power: 2.0,  blurb: 'Built to sail up water.' },
];

export function speciesInWater(waterId) {
  return SPECIES.filter((s) => s.water === waterId);
}
