// EMBERFALL — static game data: cards, enemies, relics, events, statuses.
// All content is original to this game. Combat interprets the effect objects
// below; every card carries a base list and an upgraded list so cardDef can
// return a ready-to-play definition without mutating the source data.

// Effect kinds understood by combat.js:
//   damage       {amount, hits?, pierce?, bonusStatus?, bonusAmount?}
//   damageAll    {amount, hits?}
//   block        {amount}
//   draw         {amount}
//   energy       {amount}
//   heal         {amount}
//   status       {status, amount, who: 'enemy'|'allEnemies'|'self'}
//   power        {power, amount}

export const CARDS = [
  // ── Starter cards ────────────────────────────────────────────────────────
  {
    id: 'keeper-strike',
    name: "Keeper's Strike",
    cost: 1,
    type: 'attack',
    rarity: 'starter',
    target: 'enemy',
    motif: 'flame',
    text: 'Deal 7 damage.',
    upText: 'Deal 10 damage.',
    effects: [{ kind: 'damage', amount: 7 }],
    upgradedEffects: [{ kind: 'damage', amount: 10 }],
  },
  {
    id: 'lantern-guard',
    name: 'Lantern Guard',
    cost: 1,
    type: 'skill',
    rarity: 'starter',
    target: 'self',
    motif: 'lantern',
    text: 'Gain 7 Block.',
    upText: 'Gain 10 Block.',
    effects: [{ kind: 'block', amount: 7 }],
    upgradedEffects: [{ kind: 'block', amount: 10 }],
  },
  {
    id: 'last-ember',
    name: 'Last Ember',
    cost: 1,
    type: 'attack',
    rarity: 'starter',
    target: 'enemy',
    motif: 'ember',
    text: 'Deal 12 damage. Exhaust.',
    upText: 'Deal 16 damage. Exhaust.',
    exhaust: true,
    effects: [{ kind: 'damage', amount: 12 }],
    upgradedEffects: [{ kind: 'damage', amount: 16 }],
  },

  // ── Common attacks ───────────────────────────────────────────────────────
  {
    id: 'tide-slash',
    name: 'Tide Slash',
    cost: 1,
    type: 'attack',
    rarity: 'common',
    target: 'enemy',
    motif: 'wave',
    text: 'Deal 5 damage twice.',
    upText: 'Deal 7 damage twice.',
    effects: [{ kind: 'damage', amount: 5, hits: 2 }],
    upgradedEffects: [{ kind: 'damage', amount: 7, hits: 2 }],
  },
  {
    id: 'hook-drag',
    name: 'Hook Drag',
    cost: 1,
    type: 'attack',
    rarity: 'common',
    target: 'enemy',
    motif: 'hook',
    text: 'Deal 4 damage. Apply 1 Vulnerable.',
    upText: 'Deal 6 damage. Apply 2 Vulnerable.',
    effects: [
      { kind: 'damage', amount: 4 },
      { kind: 'status', status: 'vulnerable', amount: 1, who: 'enemy' },
    ],
    upgradedEffects: [
      { kind: 'damage', amount: 6 },
      { kind: 'status', status: 'vulnerable', amount: 2, who: 'enemy' },
    ],
  },
  {
    id: 'moth-dust',
    name: 'Moth Dust',
    cost: 0,
    type: 'attack',
    rarity: 'common',
    target: 'enemy',
    motif: 'moth',
    text: 'Deal 3 damage. Apply 1 Weak.',
    upText: 'Deal 5 damage. Apply 2 Weak.',
    effects: [
      { kind: 'damage', amount: 3 },
      { kind: 'status', status: 'weak', amount: 1, who: 'enemy' },
    ],
    upgradedEffects: [
      { kind: 'damage', amount: 5 },
      { kind: 'status', status: 'weak', amount: 2, who: 'enemy' },
    ],
  },
  {
    id: 'brine-spit',
    name: 'Brine Spit',
    cost: 1,
    type: 'attack',
    rarity: 'common',
    target: 'enemy',
    motif: 'salt',
    text: 'Deal 7 damage. Apply 2 Brine Rot.',
    upText: 'Deal 10 damage. Apply 3 Brine Rot.',
    effects: [
      { kind: 'damage', amount: 7 },
      { kind: 'status', status: 'rot', amount: 2, who: 'enemy' },
    ],
    upgradedEffects: [
      { kind: 'damage', amount: 10 },
      { kind: 'status', status: 'rot', amount: 3, who: 'enemy' },
    ],
  },
  {
    id: 'glass-shard',
    name: 'Glass Shard',
    cost: 1,
    type: 'attack',
    rarity: 'common',
    target: 'enemy',
    motif: 'glass',
    text: 'Deal 8 damage. If the target is Vulnerable, deal 4 more.',
    upText: 'Deal 11 damage. If the target is Vulnerable, deal 5 more.',
    effects: [{ kind: 'damage', amount: 8, bonusStatus: 'vulnerable', bonusAmount: 4 }],
    upgradedEffects: [{ kind: 'damage', amount: 11, bonusStatus: 'vulnerable', bonusAmount: 5 }],
  },
  {
    id: 'anchor-swing',
    name: 'Anchor Swing',
    cost: 2,
    type: 'attack',
    rarity: 'common',
    target: 'enemy',
    motif: 'anchor',
    text: 'Deal 14 damage. Gain 4 Block.',
    upText: 'Deal 18 damage. Gain 6 Block.',
    effects: [
      { kind: 'damage', amount: 14 },
      { kind: 'block', amount: 4 },
    ],
    upgradedEffects: [
      { kind: 'damage', amount: 18 },
      { kind: 'block', amount: 6 },
    ],
  },
  {
    id: 'wave-crash',
    name: 'Wave Crash',
    cost: 2,
    type: 'attack',
    rarity: 'common',
    target: 'all',
    motif: 'wave',
    text: 'Deal 8 damage to ALL enemies.',
    upText: 'Deal 11 damage to ALL enemies.',
    effects: [{ kind: 'damageAll', amount: 8 }],
    upgradedEffects: [{ kind: 'damageAll', amount: 11 }],
  },
  {
    id: 'bell-toll',
    name: 'Bell Toll',
    cost: 2,
    type: 'attack',
    rarity: 'common',
    target: 'all',
    motif: 'bell',
    text: 'Deal 6 damage to ALL enemies. Apply 1 Weak to ALL enemies.',
    upText: 'Deal 8 damage to ALL enemies. Apply 1 Weak to ALL enemies.',
    effects: [
      { kind: 'damageAll', amount: 6 },
      { kind: 'status', status: 'weak', amount: 1, who: 'allEnemies' },
    ],
    upgradedEffects: [
      { kind: 'damageAll', amount: 8 },
      { kind: 'status', status: 'weak', amount: 1, who: 'allEnemies' },
    ],
  },
  {
    id: 'stone-skipper',
    name: 'Stone Skipper',
    cost: 1,
    type: 'attack',
    rarity: 'common',
    target: 'enemy',
    motif: 'stone',
    text: 'Deal 6 damage. Draw 1 card.',
    upText: 'Deal 8 damage. Draw 1 card.',
    effects: [
      { kind: 'damage', amount: 6 },
      { kind: 'draw', amount: 1 },
    ],
    upgradedEffects: [
      { kind: 'damage', amount: 8 },
      { kind: 'draw', amount: 1 },
    ],
  },
  {
    id: 'gale-slash',
    name: 'Gale Slash',
    cost: 1,
    type: 'attack',
    rarity: 'common',
    target: 'all',
    motif: 'wind',
    text: 'Deal 5 damage to ALL enemies.',
    upText: 'Deal 7 damage to ALL enemies.',
    effects: [{ kind: 'damageAll', amount: 5 }],
    upgradedEffects: [{ kind: 'damageAll', amount: 7 }],
  },
  {
    id: 'shell-crack',
    name: 'Shell Crack',
    cost: 1,
    type: 'attack',
    rarity: 'common',
    target: 'enemy',
    motif: 'shell',
    text: 'Deal 9 damage. Ignores Block.',
    upText: 'Deal 12 damage. Ignores Block.',
    effects: [{ kind: 'damage', amount: 9, pierce: true }],
    upgradedEffects: [{ kind: 'damage', amount: 12, pierce: true }],
  },
  {
    id: 'thread-pull',
    name: 'Thread Pull',
    cost: 0,
    type: 'attack',
    rarity: 'common',
    target: 'enemy',
    motif: 'thread',
    text: 'Deal 3 damage. Apply 2 Vulnerable.',
    upText: 'Deal 5 damage. Apply 3 Vulnerable.',
    effects: [
      { kind: 'damage', amount: 3 },
      { kind: 'status', status: 'vulnerable', amount: 2, who: 'enemy' },
    ],
    upgradedEffects: [
      { kind: 'damage', amount: 5 },
      { kind: 'status', status: 'vulnerable', amount: 3, who: 'enemy' },
    ],
  },

  // ── Uncommon attacks ─────────────────────────────────────────────────────
  {
    id: 'sun-lance',
    name: 'Sun Lance',
    cost: 2,
    type: 'attack',
    rarity: 'uncommon',
    target: 'enemy',
    motif: 'sun',
    text: 'Deal 16 damage. Apply 2 Burn.',
    upText: 'Deal 22 damage. Apply 3 Burn.',
    effects: [
      { kind: 'damage', amount: 16 },
      { kind: 'status', status: 'burn', amount: 2, who: 'enemy' },
    ],
    upgradedEffects: [
      { kind: 'damage', amount: 22 },
      { kind: 'status', status: 'burn', amount: 3, who: 'enemy' },
    ],
  },
  {
    id: 'ember-burst',
    name: 'Ember Burst',
    cost: 1,
    type: 'attack',
    rarity: 'uncommon',
    target: 'enemy',
    motif: 'ember',
    text: 'Deal 10 damage. Exhaust.',
    upText: 'Deal 14 damage. Exhaust.',
    exhaust: true,
    effects: [{ kind: 'damage', amount: 10 }],
    upgradedEffects: [{ kind: 'damage', amount: 14 }],
  },
  {
    id: 'moon-cut',
    name: 'Moon Cut',
    cost: 1,
    type: 'attack',
    rarity: 'uncommon',
    target: 'enemy',
    motif: 'moon',
    text: 'Deal 5 damage twice. If the target is Weak, deal 3 more per hit.',
    upText: 'Deal 6 damage twice. If the target is Weak, deal 4 more per hit.',
    effects: [{ kind: 'damage', amount: 5, hits: 2, bonusStatus: 'weak', bonusAmount: 3 }],
    upgradedEffects: [{ kind: 'damage', amount: 6, hits: 2, bonusStatus: 'weak', bonusAmount: 4 }],
  },
  {
    id: 'flame-fan',
    name: 'Flame Fan',
    cost: 2,
    type: 'attack',
    rarity: 'uncommon',
    target: 'enemy',
    motif: 'flame',
    text: 'Deal 6 damage 3 times.',
    upText: 'Deal 8 damage 3 times.',
    effects: [{ kind: 'damage', amount: 6, hits: 3 }],
    upgradedEffects: [{ kind: 'damage', amount: 8, hits: 3 }],
  },

  // ── Skills ───────────────────────────────────────────────────────────────
  {
    id: 'droplet-ward',
    name: 'Droplet Ward',
    cost: 1,
    type: 'skill',
    rarity: 'common',
    target: 'self',
    motif: 'drop',
    text: 'Gain 5 Block. Draw 1 card.',
    upText: 'Gain 8 Block. Draw 1 card.',
    effects: [
      { kind: 'block', amount: 5 },
      { kind: 'draw', amount: 1 },
    ],
    upgradedEffects: [
      { kind: 'block', amount: 8 },
      { kind: 'draw', amount: 1 },
    ],
  },
  {
    id: 'lantern-flare',
    name: 'Lantern Flare',
    cost: 1,
    type: 'skill',
    rarity: 'common',
    target: 'all',
    motif: 'lantern',
    text: 'Apply 2 Weak to ALL enemies.',
    upText: 'Apply 3 Weak to ALL enemies.',
    effects: [{ kind: 'status', status: 'weak', amount: 2, who: 'allEnemies' }],
    upgradedEffects: [{ kind: 'status', status: 'weak', amount: 3, who: 'allEnemies' }],
  },
  {
    id: 'brine-bind',
    name: 'Brine Bind',
    cost: 1,
    type: 'skill',
    rarity: 'uncommon',
    target: 'enemy',
    motif: 'salt',
    text: 'Apply 2 Vulnerable and 2 Weak.',
    upText: 'Apply 3 Vulnerable and 3 Weak.',
    effects: [
      { kind: 'status', status: 'vulnerable', amount: 2, who: 'enemy' },
      { kind: 'status', status: 'weak', amount: 2, who: 'enemy' },
    ],
    upgradedEffects: [
      { kind: 'status', status: 'vulnerable', amount: 3, who: 'enemy' },
      { kind: 'status', status: 'weak', amount: 3, who: 'enemy' },
    ],
  },
  {
    id: 'tide-call',
    name: 'Tide Call',
    cost: 1,
    type: 'skill',
    rarity: 'uncommon',
    target: 'self',
    motif: 'tide',
    text: 'Draw 2 cards.',
    upText: 'Draw 3 cards.',
    effects: [{ kind: 'draw', amount: 2 }],
    upgradedEffects: [{ kind: 'draw', amount: 3 }],
  },
  {
    id: 'ember-surge',
    name: 'Ember Surge',
    cost: 0,
    type: 'skill',
    rarity: 'uncommon',
    target: 'self',
    motif: 'ember',
    text: 'Gain 2 Ember. Exhaust.',
    upText: 'Gain 3 Ember. Exhaust.',
    exhaust: true,
    effects: [{ kind: 'energy', amount: 2 }],
    upgradedEffects: [{ kind: 'energy', amount: 3 }],
  },
  {
    id: 'stone-skin',
    name: 'Stone Skin',
    cost: 1,
    type: 'skill',
    rarity: 'common',
    target: 'self',
    motif: 'stone',
    text: 'Gain 8 Block.',
    upText: 'Gain 11 Block.',
    effects: [{ kind: 'block', amount: 8 }],
    upgradedEffects: [{ kind: 'block', amount: 11 }],
  },
  {
    id: 'moth-veil',
    name: 'Moth Veil',
    cost: 1,
    type: 'skill',
    rarity: 'common',
    target: 'self',
    motif: 'moth',
    text: 'Gain 4 Block. Apply 1 Weak to ALL enemies.',
    upText: 'Gain 7 Block. Apply 1 Weak to ALL enemies.',
    effects: [
      { kind: 'block', amount: 4 },
      { kind: 'status', status: 'weak', amount: 1, who: 'allEnemies' },
    ],
    upgradedEffects: [
      { kind: 'block', amount: 7 },
      { kind: 'status', status: 'weak', amount: 1, who: 'allEnemies' },
    ],
  },
  {
    id: 'glass-ward',
    name: 'Glass Ward',
    cost: 1,
    type: 'skill',
    rarity: 'uncommon',
    target: 'self',
    motif: 'glass',
    text: 'Gain 10 Block.',
    upText: 'Gain 14 Block.',
    effects: [{ kind: 'block', amount: 10 }],
    upgradedEffects: [{ kind: 'block', amount: 14 }],
  },
  {
    id: 'thread-weave',
    name: 'Thread Weave',
    cost: 1,
    type: 'skill',
    rarity: 'uncommon',
    target: 'self',
    motif: 'thread',
    text: 'Gain 6 Block. Draw 1 card.',
    upText: 'Gain 9 Block. Draw 1 card.',
    effects: [
      { kind: 'block', amount: 6 },
      { kind: 'draw', amount: 1 },
    ],
    upgradedEffects: [
      { kind: 'block', amount: 9 },
      { kind: 'draw', amount: 1 },
    ],
  },
  {
    id: 'drop-of-life',
    name: 'Drop of Life',
    cost: 1,
    type: 'skill',
    rarity: 'uncommon',
    target: 'self',
    motif: 'drop',
    text: 'Heal 4 HP. Gain 4 Block.',
    upText: 'Heal 6 HP. Gain 6 Block.',
    effects: [
      { kind: 'heal', amount: 4 },
      { kind: 'block', amount: 4 },
    ],
    upgradedEffects: [
      { kind: 'heal', amount: 6 },
      { kind: 'block', amount: 6 },
    ],
  },
  {
    id: 'salt-circle',
    name: 'Salt Circle',
    cost: 1,
    type: 'skill',
    rarity: 'common',
    target: 'all',
    motif: 'salt',
    text: 'Apply 2 Brine Rot to ALL enemies.',
    upText: 'Apply 3 Brine Rot to ALL enemies.',
    effects: [{ kind: 'status', status: 'rot', amount: 2, who: 'allEnemies' }],
    upgradedEffects: [{ kind: 'status', status: 'rot', amount: 3, who: 'allEnemies' }],
  },
  {
    id: 'bell-chime',
    name: 'Bell Chime',
    cost: 1,
    type: 'skill',
    rarity: 'common',
    target: 'self',
    motif: 'bell',
    text: 'Gain 1 Ember. Draw 1 card.',
    upText: 'Gain 1 Ember. Draw 1 card.',
    upCost: 0,
    effects: [
      { kind: 'energy', amount: 1 },
      { kind: 'draw', amount: 1 },
    ],
    upgradedEffects: [
      { kind: 'energy', amount: 1 },
      { kind: 'draw', amount: 1 },
    ],
  },
  {
    id: 'wind-step',
    name: 'Wind Step',
    cost: 0,
    type: 'skill',
    rarity: 'common',
    target: 'self',
    motif: 'wind',
    text: 'Draw 2 cards. Exhaust.',
    upText: 'Draw 3 cards. Exhaust.',
    exhaust: true,
    effects: [{ kind: 'draw', amount: 2 }],
    upgradedEffects: [{ kind: 'draw', amount: 3 }],
  },
  {
    id: 'moon-tide',
    name: 'Moon Tide',
    cost: 1,
    type: 'skill',
    rarity: 'uncommon',
    target: 'self',
    motif: 'moon',
    text: 'Gain 1 Dexterity.',
    upText: 'Gain 2 Dexterity.',
    effects: [{ kind: 'status', status: 'dexterity', amount: 1, who: 'self' }],
    upgradedEffects: [{ kind: 'status', status: 'dexterity', amount: 2, who: 'self' }],
  },

  // ── Rare skills ──────────────────────────────────────────────────────────
  {
    id: 'key-insight',
    name: 'Key Insight',
    cost: 1,
    type: 'skill',
    rarity: 'rare',
    target: 'self',
    motif: 'key',
    text: 'Draw 3 cards.',
    upText: 'Draw 3 cards.',
    upCost: 0,
    effects: [{ kind: 'draw', amount: 3 }],
    upgradedEffects: [{ kind: 'draw', amount: 3 }],
  },
  {
    id: 'anchor-hold',
    name: 'Anchor Hold',
    cost: 2,
    type: 'skill',
    rarity: 'rare',
    target: 'self',
    motif: 'anchor',
    text: 'Gain 14 Block.',
    upText: 'Gain 18 Block.',
    effects: [{ kind: 'block', amount: 14 }],
    upgradedEffects: [{ kind: 'block', amount: 18 }],
  },
  {
    id: 'sun-blessing',
    name: 'Sun Blessing',
    cost: 1,
    type: 'skill',
    rarity: 'rare',
    target: 'self',
    motif: 'sun',
    text: 'Heal 6 HP. Exhaust.',
    upText: 'Heal 10 HP. Exhaust.',
    exhaust: true,
    effects: [{ kind: 'heal', amount: 6 }],
    upgradedEffects: [{ kind: 'heal', amount: 10 }],
  },

  // ── Powers: persistent effects for the rest of combat ───────────────────
  {
    id: 'drowned-oath',
    name: 'Drowned Oath',
    cost: 2,
    type: 'power',
    rarity: 'rare',
    target: 'self',
    motif: 'tide',
    text: 'Gain 2 Strength and 2 Dexterity.',
    upText: 'Gain 3 Strength and 3 Dexterity.',
    effects: [
      { kind: 'status', status: 'strength', amount: 2, who: 'self' },
      { kind: 'status', status: 'dexterity', amount: 2, who: 'self' },
    ],
    upgradedEffects: [
      { kind: 'status', status: 'strength', amount: 3, who: 'self' },
      { kind: 'status', status: 'dexterity', amount: 3, who: 'self' },
    ],
  },
  {
    id: 'stormglass',
    name: 'Stormglass',
    cost: 2,
    type: 'power',
    rarity: 'rare',
    target: 'self',
    motif: 'glass',
    text: 'At the start of your turn, deal 4 damage to ALL enemies.',
    upText: 'At the start of your turn, deal 6 damage to ALL enemies.',
    effects: [{ kind: 'power', power: 'stormglass', amount: 4 }],
    upgradedEffects: [{ kind: 'power', power: 'stormglass', amount: 6 }],
  },
  {
    id: 'emberheart',
    name: 'Emberheart',
    cost: 1,
    type: 'power',
    rarity: 'rare',
    target: 'self',
    motif: 'ember',
    text: 'At the start of your turn, gain 1 Ember.',
    upText: 'At the start of your turn, gain 1 Ember.',
    upCost: 0,
    effects: [{ kind: 'power', power: 'emberheart', amount: 1 }],
    upgradedEffects: [{ kind: 'power', power: 'emberheart', amount: 1 }],
  },
  {
    id: 'bulwark-sigil',
    name: 'Bulwark Sigil',
    cost: 1,
    type: 'power',
    rarity: 'uncommon',
    target: 'self',
    motif: 'lantern',
    text: 'At the start of your turn, gain 4 Block.',
    upText: 'At the start of your turn, gain 6 Block.',
    effects: [{ kind: 'power', power: 'bulwark', amount: 4 }],
    upgradedEffects: [{ kind: 'power', power: 'bulwark', amount: 6 }],
  },
  {
    id: 'wax-seal',
    name: 'Wax Seal',
    cost: 1,
    type: 'power',
    rarity: 'uncommon',
    target: 'self',
    motif: 'bell',
    text: 'At the start of your turn, draw 1 extra card.',
    upText: 'At the start of your turn, draw 2 extra cards.',
    effects: [{ kind: 'power', power: 'waxseal', amount: 1 }],
    upgradedEffects: [{ kind: 'power', power: 'waxseal', amount: 2 }],
  },
  {
    id: 'lantern-vigil',
    name: 'Lantern Vigil',
    cost: 1,
    type: 'power',
    rarity: 'uncommon',
    target: 'self',
    motif: 'eye',
    text: 'Gain 2 Strength.',
    upText: 'Gain 3 Strength.',
    effects: [{ kind: 'status', status: 'strength', amount: 2, who: 'self' }],
    upgradedEffects: [{ kind: 'status', status: 'strength', amount: 3, who: 'self' }],
  },
];

const CARD_INDEX = new Map(CARDS.map((card) => [card.id, card]));

// Return a playable definition. Upgraded cards swap in their upgraded effect
// list and rules text, and apply upCost when the card's cost changes.
export function cardDef(id, upgraded = false) {
  const base = CARD_INDEX.get(id) || CARDS[0];
  const effects = (upgraded && base.upgradedEffects ? base.upgradedEffects : base.effects) || [];
  return {
    ...base,
    cost: upgraded && base.upCost != null ? base.upCost : base.cost,
    text: upgraded ? base.upText : base.text,
    effects: effects.map((effect) => ({ ...effect })),
    upgraded: Boolean(upgraded),
  };
}

// Five strikes, four guards, and one last ember.
export const STARTER_DECK = [
  'keeper-strike',
  'keeper-strike',
  'keeper-strike',
  'keeper-strike',
  'keeper-strike',
  'lantern-guard',
  'lantern-guard',
  'lantern-guard',
  'lantern-guard',
  'last-ember',
];

// ── Enemies ────────────────────────────────────────────────────────────────
// Each pattern is a distinct repeating intent cycle. kind drives behavior:
// attack / block / buff / debuff / summon / special. The boss carries three
// phase patterns chosen by remaining HP fraction (above 66%, above 33%, below).

export const ENEMIES = [
  {
    id: 'brine-hound',
    name: 'Brine Hound',
    kind: 'normal',
    art: 'brine-hound',
    tier: 1,
    hpMin: 20,
    hpMax: 25,
    pattern: [
      { kind: 'attack', name: 'Brine Bite', amount: 5 },
      { kind: 'debuff', name: 'Salt Spray', status: 'weak', amount: 1 },
      { kind: 'attack', name: 'Savage Maul', amount: 7 },
    ],
  },
  {
    id: 'lantern-moth',
    name: 'Lantern Moth',
    kind: 'normal',
    art: 'lantern-moth',
    tier: 1,
    hpMin: 14,
    hpMax: 18,
    pattern: [
      { kind: 'debuff', name: 'Glitter Dust', status: 'weak', amount: 1 },
      { kind: 'attack', name: 'Wing Slash', amount: 3, hits: 2 },
      { kind: 'block', name: 'Veil of Wings', amount: 5 },
    ],
  },
  {
    id: 'salt-wraith',
    name: 'Salt Wraith',
    kind: 'normal',
    art: 'salt-wraith',
    tier: 2,
    hpMin: 24,
    hpMax: 30,
    pattern: [
      { kind: 'attack', name: 'Salt Lash', amount: 8 },
      { kind: 'debuff', name: 'Withering Gaze', status: 'vulnerable', amount: 2 },
      { kind: 'attack', name: 'Grave Chill', amount: 4, hits: 2 },
    ],
  },
  {
    id: 'drowned-choir',
    name: 'Drowned Choir',
    kind: 'normal',
    art: 'drowned-choir',
    tier: 3,
    hpMin: 30,
    hpMax: 36,
    pattern: [
      { kind: 'summon', name: 'Call the Lost', amount: 1 },
      { kind: 'attack', name: 'Funeral Dirge', amount: 4, hits: 2 },
      { kind: 'debuff', name: 'Drowning Hymn', status: 'weak', amount: 2 },
    ],
  },
  {
    id: 'hook-fiend',
    name: 'Hook Fiend',
    kind: 'normal',
    art: 'hook-fiend',
    tier: 2,
    hpMin: 26,
    hpMax: 32,
    pattern: [
      { kind: 'attack', name: 'Hook Rend', amount: 6 },
      { kind: 'attack', name: 'Double Drag', amount: 4, hits: 2 },
      { kind: 'block', name: 'Brace', amount: 6 },
    ],
  },
  {
    id: 'glass-eel',
    name: 'Glass Eel',
    kind: 'normal',
    art: 'glass-eel',
    tier: 1,
    hpMin: 18,
    hpMax: 22,
    pattern: [
      { kind: 'attack', name: 'Glass Fangs', amount: 3, hits: 3 },
      { kind: 'buff', name: 'Charge', status: 'strength', amount: 2 },
      { kind: 'attack', name: 'Shard Rush', amount: 8 },
    ],
  },
  {
    id: 'bell-ringer',
    name: 'Bell Ringer',
    kind: 'normal',
    art: 'bell-ringer',
    tier: 2,
    hpMin: 28,
    hpMax: 34,
    pattern: [
      { kind: 'buff', name: 'Solemn Toll', status: 'strength', amount: 2 },
      { kind: 'attack', name: 'Clapper Strike', amount: 7 },
      { kind: 'debuff', name: 'Ringing Wound', status: 'vulnerable', amount: 2 },
    ],
  },
  {
    id: 'tide-crab',
    name: 'Tide Crab',
    kind: 'normal',
    art: 'tide-crab',
    tier: 2,
    hpMin: 34,
    hpMax: 40,
    pattern: [
      { kind: 'block', name: 'Shell Up', amount: 8 },
      { kind: 'attack', name: 'Crushing Claw', amount: 9 },
      { kind: 'debuff', name: 'Tidal Scour', status: 'rot', amount: 2 },
    ],
  },
  {
    id: 'tidewarden',
    name: 'Tidewarden',
    kind: 'elite',
    art: 'tidewarden',
    tier: 3,
    hpMin: 70,
    hpMax: 80,
    pattern: [
      { kind: 'attack', name: "Warden's Trident", amount: 11 },
      { kind: 'buff', name: 'Tide Surge', status: 'strength', amount: 3 },
      { kind: 'debuff', name: 'Undertow Grip', status: 'vulnerable', amount: 2 },
      { kind: 'attack', name: 'Riptide', amount: 7, hits: 2 },
    ],
  },
  {
    id: 'bell-eater',
    name: 'Bell-Eater',
    kind: 'elite',
    art: 'bell-eater',
    tier: 3,
    hpMin: 80,
    hpMax: 92,
    pattern: [
      { kind: 'buff', name: 'Devour the Peal', status: 'strength', amount: 4 },
      { kind: 'attack', name: 'Gong Crusher', amount: 9, hits: 2 },
      { kind: 'debuff', name: 'Dissonant Wail', status: 'weak', amount: 2 },
      { kind: 'special', name: 'Funeral Knell', amount: 18 },
    ],
  },
  {
    id: 'lost-light',
    name: 'Lost Light',
    kind: 'minion',
    art: 'lost-light',
    tier: 0,
    hpMin: 8,
    hpMax: 12,
    pattern: [
      { kind: 'attack', name: 'Flicker', amount: 3 },
      { kind: 'debuff', name: 'Dim', status: 'weak', amount: 1 },
      { kind: 'attack', name: 'Guttering Spark', amount: 2, hits: 2 },
    ],
  },
  {
    id: 'drowned-sun',
    name: 'The Drowned Sun',
    kind: 'boss',
    art: 'drowned-sun',
    tier: 3,
    hpMin: 140,
    hpMax: 160,
    phases: [
      {
        minHpPct: 0.66,
        pattern: [
          { kind: 'attack', name: 'Drowned Gaze', amount: 9 },
          { kind: 'debuff', name: 'Black Tide', status: 'rot', amount: 2 },
          { kind: 'attack', name: 'Sunken Palm', amount: 5, hits: 2 },
          { kind: 'block', name: 'Eclipse', amount: 10 },
        ],
      },
      {
        minHpPct: 0.33,
        pattern: [
          { kind: 'attack', name: 'Scalding Ray', amount: 6, hits: 2 },
          { kind: 'summon', name: 'Call the Lost', amount: 2 },
          { kind: 'attack', name: 'Undertow', amount: 8, hits: 2 },
          { kind: 'buff', name: 'Kindled Wrath', status: 'strength', amount: 2 },
        ],
      },
      {
        minHpPct: 0,
        pattern: [
          { kind: 'special', name: 'The Drowned Sun Falls', amount: 30, hits: 1, telegraph: true },
          { kind: 'attack', name: 'Solar Flare', amount: 7, hits: 2 },
          { kind: 'debuff', name: 'Boiling Brine', status: 'vulnerable', amount: 2 },
          { kind: 'summon', name: 'Last Light', amount: 2 },
        ],
      },
    ],
  },
];

const ENEMY_INDEX = new Map(ENEMIES.map((enemy) => [enemy.id, enemy]));

export function enemyDef(id) {
  return ENEMY_INDEX.get(id) || null;
}

// ── Relics ─────────────────────────────────────────────────────────────────
// Hook fields are read by state.js (pickup, gold, shop) and combat.js
// (combat start, first turn, turn start, post-battle healing).

export const RELICS = [
  {
    id: 'keepers-lantern',
    name: "Keeper's Lantern",
    icon: 'lantern',
    text: 'At the start of combat, gain 8 Block.',
    combatStartBlock: 8,
  },
  {
    id: 'tideglass-lens',
    name: 'Tideglass Lens',
    icon: 'tide',
    text: 'Draw 1 additional card on your first turn.',
    turn1Draw: 1,
  },
  {
    id: 'ember-crucible',
    name: 'Ember Crucible',
    icon: 'ember',
    text: 'Gain 1 additional Ember on your first turn.',
    turn1Energy: 1,
  },
  {
    id: 'anchor-chain',
    name: 'Anchor Chain',
    icon: 'anchor',
    text: 'Start each combat with 1 Strength.',
    strength: 1,
  },
  {
    id: 'moth-pin',
    name: 'Moth Pin',
    icon: 'eye',
    text: 'Start each combat with 1 Dexterity.',
    dexterity: 1,
  },
  {
    id: 'shell-charm',
    name: 'Shell Charm',
    icon: 'shell',
    text: 'Heal 6 HP after each battle.',
    healAfterBattle: 6,
  },
  {
    id: 'bell-of-plenty',
    name: 'Bell of Plenty',
    icon: 'bell',
    text: 'Gain 25% more gold.',
    goldBonus: 0.25,
  },
  {
    id: 'salt-merchant-key',
    name: 'Salt Merchant Key',
    icon: 'key',
    text: 'Shop prices are 20% lower.',
    shopDiscount: 0.2,
  },
  {
    id: 'thread-of-dawn',
    name: 'Thread of Dawn',
    icon: 'thread',
    text: 'At the start of your turn, deal 3 damage to ALL enemies.',
    turnStartDamageAll: 3,
  },
  {
    id: 'sunstone',
    name: 'Sunstone',
    icon: 'sun',
    text: 'Gain 12 max HP when picked up.',
    maxHp: 12,
  },
];

const RELIC_INDEX = new Map(RELICS.map((relic) => [relic.id, relic]));

export function relicDef(id) {
  return RELIC_INDEX.get(id) || null;
}

// ── Events ─────────────────────────────────────────────────────────────────
// Each choice has a resolve(run, api) function. state.resolveEventChoice builds
// api from its own helpers (heal, hurtNonLethal, gainGold, spendGold,
// grantRandomRelic, addRandomCard, upgradeRandomCard, raiseMaxHp), clamps the
// result, and returns the message. Every event has a free, safe way out.

export const EVENTS = [
  {
    id: 'ember-shrine',
    name: 'Shrine of the Last Ember',
    art: 'shrine',
    text: 'A brass shrine leans in the silt, its coals still whispering. Something beneath the grate wants an offering. The air smells of warm metal and old rain.',
    choices: [
      {
        label: 'Offer 25 gold',
        detail: 'Gain a random relic.',
        resolve(run, api) {
          if (run.gold < 25) return 'The coals dim. Your purse is too light for an offering.';
          run.gold -= 25;
          const name = api.grantRandomRelic();
          return name
            ? `The shrine accepts your gold. You receive ${name}.`
            : 'The shrine accepts your gold, but its reliquary is empty.';
        },
      },
      {
        label: 'Warm your hands',
        detail: 'Heal 10 HP.',
        resolve(run, api) {
          const healed = api.heal(10);
          return healed > 0
            ? `The coals remember warmth. You recover ${healed} HP.`
            : 'The warmth settles into you, but you are already whole.';
        },
      },
      {
        label: 'Leave the shrine',
        detail: 'Nothing happens.',
        resolve() {
          return 'You leave the coals to their slow dying.';
        },
      },
    ],
  },
  {
    id: 'salt-wreck',
    name: 'The Salt-Wreck',
    art: 'wreck',
    text: 'A ship lies broken across the trench, its ribs furred with salt. Something glints in the hold, and something else moves beneath the keel.',
    choices: [
      {
        label: 'Salvage the hold',
        detail: 'Gain 30 gold and lose 6 HP.',
        resolve(run, api) {
          const lost = api.hurtNonLethal(6);
          api.gainGold(30);
          return `You pry 30 gold from the wreck and cut yourself on the salt. You lose ${lost} HP.`;
        },
      },
      {
        label: 'Dive for relics',
        detail: 'Lose 15 HP. Gain a random relic.',
        resolve(run, api) {
          const lost = api.hurtNonLethal(15);
          const name = api.grantRandomRelic();
          return name
            ? `The cold nearly takes you. You lose ${lost} HP and surface with ${name}.`
            : `The cold nearly takes you. You lose ${lost} HP, but find only empty shells.`;
        },
      },
      {
        label: 'Leave the wreck',
        detail: 'Nothing happens.',
        resolve() {
          return 'You let the wreck keep its secrets.';
        },
      },
    ],
  },
  {
    id: 'moon-well',
    name: 'The Moon Well',
    art: 'well',
    text: 'A ring of pale stone holds water so still it shows a sky you do not recognize. A moon floats there, whole and unbroken, though the abyss above is dark.',
    choices: [
      {
        label: 'Drink deeply',
        detail: 'Heal 14 HP.',
        resolve(run, api) {
          const healed = api.heal(14);
          return `The water is cold and bright. You recover ${healed} HP.`;
        },
      },
      {
        label: 'Toss 15 gold into the well',
        detail: 'Spend 15 gold. Gain 5 max HP.',
        resolve(run, api) {
          if (run.gold < 15) return 'You have no coin to give the moon. It does not blame you.';
          run.gold -= 15;
          api.raiseMaxHp(5);
          return 'The coin turns to light before it lands. Your lungs feel deeper. Gain 5 max HP.';
        },
      },
      {
        label: 'Step away',
        detail: 'Nothing happens.',
        resolve() {
          return 'You leave the moon to its reflection.';
        },
      },
    ],
  },
  {
    id: 'drowned-mirror',
    name: 'The Drowned Mirror',
    art: 'mirror',
    text: 'A tall mirror stands upright in the current, framed in black coral. Your reflection is a half-second late, and it is smiling with too many teeth.',
    choices: [
      {
        label: 'Gaze into the mirror',
        detail: 'Upgrade a random card in your deck.',
        resolve(run, api) {
          const name = api.upgradeRandomCard();
          return name
            ? `Your reflection reaches out and sharpens ${name}. It is upgraded.`
            : 'Your reflection studies a deck already honed to its limit.';
        },
      },
      {
        label: 'Shatter the glass',
        detail: 'Gain 35 gold and lose 8 HP.',
        resolve(run, api) {
          const lost = api.hurtNonLethal(8);
          api.gainGold(35);
          return `The mirror breaks into coins and teeth. Gain 35 gold, lose ${lost} HP.`;
        },
      },
      {
        label: 'Turn away',
        detail: 'Nothing happens.',
        resolve() {
          return 'You do not look back. That is the only safe way to leave a mirror.';
        },
      },
    ],
  },
  {
    id: 'ember-garden',
    name: 'The Ember Garden',
    art: 'garden',
    text: 'Black kelp grows in neat rows around a fissure of warm light. Pale fruit glows on the vines, and one flower is opening as you watch.',
    choices: [
      {
        label: 'Harvest the emberfruit',
        detail: 'Heal 8 HP and gain 15 gold.',
        resolve(run, api) {
          const healed = api.heal(8);
          api.gainGold(15);
          return `The fruit tastes of sunlight. You recover ${healed} HP and find 15 gold among the roots.`;
        },
      },
      {
        label: 'Pick the black bloom',
        detail: 'Lose 4 HP. Gain a random uncommon card.',
        resolve(run, api) {
          const lost = api.hurtNonLethal(4);
          const name = api.addRandomCard('uncommon');
          return name
            ? `The bloom's sap burns. You lose ${lost} HP and gain ${name}.`
            : `The bloom's sap burns. You lose ${lost} HP, and the flower closes empty.`;
        },
      },
      {
        label: 'Leave the garden',
        detail: 'Nothing happens.',
        resolve() {
          return 'You leave the warm rows to grow in the dark.';
        },
      },
    ],
  },
  {
    id: 'sunken-door',
    name: 'The Sunken Door',
    art: 'door',
    text: 'A door of green bronze stands alone at the bottom of a stair, its hinges furred with coral. Warm light leaks from the cracks, and the handle is wet.',
    choices: [
      {
        label: 'Open the door',
        detail: 'Lose 12 HP. Gain a random relic.',
        resolve(run, api) {
          const lost = api.hurtNonLethal(12);
          const name = api.grantRandomRelic();
          return name
            ? `Light pours over you like boiling water. You lose ${lost} HP and gain ${name}.`
            : `Light pours over you like boiling water. You lose ${lost} HP, but the room beyond is bare.`;
        },
      },
      {
        label: 'Pry the hinges loose',
        detail: 'Gain 45 gold and lose 6 HP.',
        resolve(run, api) {
          const lost = api.hurtNonLethal(6);
          api.gainGold(45);
          return `The bronze gives way. Gain 45 gold, lose ${lost} HP.`;
        },
      },
      {
        label: 'Leave the door closed',
        detail: 'Nothing happens.',
        resolve() {
          return 'You climb back into the dark. The door stays warm behind you.';
        },
      },
    ],
  },
];

// ── Status reference ───────────────────────────────────────────────────────
// Icon names match the UI's icon set exactly.

export const STATUS_INFO = {
  weak: {
    name: 'Weak',
    icon: 'weak',
    desc: 'Deals 25% less attack damage.',
  },
  vulnerable: {
    name: 'Vulnerable',
    icon: 'vulnerable',
    desc: 'Takes 50% more attack damage.',
  },
  burn: {
    name: 'Burn',
    icon: 'burn',
    desc: 'Loses HP equal to Burn when it acts, then Burn decreases by 1.',
  },
  rot: {
    name: 'Brine Rot',
    icon: 'rot',
    desc: 'Loses HP equal to Brine Rot at the start of its turn, then Brine Rot decreases by 1.',
  },
  strength: {
    name: 'Strength',
    icon: 'strength',
    desc: 'Adds damage to each attack hit.',
  },
  dexterity: {
    name: 'Dexterity',
    icon: 'dexterity',
    desc: 'Adds Block whenever Block is gained.',
  },
};
