// EMBERFALL — run state, rewards, shops, encounters, and event resolution.
// Everything random draws from run.rng so a seed fully determines a run.

import { createRng } from './rng.js';
import {
  CARDS,
  STARTER_DECK,
  cardDef,
  enemyDef,
  RELICS,
  relicDef,
  EVENTS,
} from './data.js';
import { generateMap } from './map.js';

const HERO_MAX_HP = 76;
const STARTING_GOLD = 99;

const NORMAL_IDS = [
  'brine-hound',
  'lantern-moth',
  'glass-eel',
  'salt-wraith',
  'hook-fiend',
  'tide-crab',
  'drowned-choir',
  'bell-ringer',
];

export function createRun(seed) {
  const rng = createRng(seed);
  let nextUid = 1;
  const deck = STARTER_DECK.map((id) => {
    const instance = { uid: String(nextUid), id, upgraded: false };
    nextUid += 1;
    return instance;
  });

  return {
    seed,
    rng,
    hp: HERO_MAX_HP,
    maxHp: HERO_MAX_HP,
    gold: STARTING_GOLD,
    deck,
    relics: [],
    map: generateMap(rng),
    currentNodeId: null,
    floor: 0,
    nextUid,
    removeCost: 75,
    stats: {
      battles: 0,
      elites: 0,
      turns: 0,
      cardsPlayed: 0,
      startedAt: Date.now(),
    },
    over: false,
    victory: false,
  };
}

export function addCard(run, id) {
  const instance = { uid: String(run.nextUid), id, upgraded: false };
  run.nextUid += 1;
  run.deck.push(instance);
  return instance;
}

export function removeCard(run, uid) {
  const index = run.deck.findIndex((card) => card.uid === uid);
  if (index < 0) return null;
  return run.deck.splice(index, 1)[0];
}

export function upgradeCard(run, uid) {
  const card = run.deck.find((entry) => entry.uid === uid);
  if (!card || card.upgraded) return false;
  card.upgraded = true;
  return true;
}

export function healRun(run, amount) {
  const heal = Math.max(0, Math.floor(Number(amount) || 0));
  const actual = Math.min(heal, Math.max(0, run.maxHp - run.hp));
  run.hp += actual;
  return actual;
}

export function hurtRun(run, amount) {
  const damage = Math.max(0, Math.floor(Number(amount) || 0));
  const before = run.hp;
  run.hp = Math.max(0, run.hp - damage);
  if (run.hp <= 0) {
    run.hp = 0;
    run.over = true;
    run.victory = false;
  }
  return before - run.hp;
}

// ── Card and relic rewards ─────────────────────────────────────────────────

export function rewardChoices(run, count = 3) {
  const wanted = Math.max(0, Math.floor(count));
  const pool = CARDS.filter((card) => card.rarity !== 'starter');
  const chosen = [];
  let guard = 0;

  while (chosen.length < wanted && guard < 200) {
    guard += 1;
    const rarity = run.rng.weighted([
      ['common', 6],
      ['uncommon', 3],
      ['rare', 1],
    ]);
    const candidates = pool.filter(
      (card) => card.rarity === rarity && !chosen.includes(card.id),
    );
    if (candidates.length > 0) {
      chosen.push(run.rng.pick(candidates).id);
      continue;
    }
    const remaining = pool.filter((card) => !chosen.includes(card.id));
    if (remaining.length === 0) break;
    chosen.push(run.rng.pick(remaining).id);
  }

  return chosen;
}

function relicGoldMultiplier(run) {
  let multiplier = 1;
  for (const id of run.relics) {
    const relic = relicDef(id);
    if (relic && relic.goldBonus) multiplier += relic.goldBonus;
  }
  return multiplier;
}

export function goldReward(run, elite = false) {
  const base = elite ? run.rng.int(32, 52) : run.rng.int(14, 28);
  const depthBonus = Math.floor(run.floor * 1.5);
  return Math.max(1, Math.round((base + depthBonus) * relicGoldMultiplier(run)));
}

export function randomRelic(run) {
  const owned = new Set(run.relics);
  const available = RELICS.filter((relic) => !owned.has(relic.id));
  if (available.length === 0) return null;
  return run.rng.pick(available).id;
}

export function grantRelic(run, id) {
  const relic = relicDef(id);
  if (!relic) return false;
  if (run.relics.includes(id)) return false;

  run.relics.push(id);
  if (relic.maxHp) {
    run.maxHp += relic.maxHp;
    run.hp = Math.min(run.maxHp, run.hp + relic.maxHp);
  }
  return true;
}

// ── Shop ───────────────────────────────────────────────────────────────────

function shopDiscount(run) {
  let discount = 0;
  for (const id of run.relics) {
    const relic = relicDef(id);
    if (relic && relic.shopDiscount) discount += relic.shopDiscount;
  }
  return Math.min(0.5, discount);
}

function cardPrice(def, rng) {
  if (def.rarity === 'rare') return 105 + rng.int(0, 35);
  if (def.rarity === 'uncommon') return 70 + rng.int(0, 25);
  return 45 + rng.int(0, 20);
}

export function shopStock(run) {
  const discount = shopDiscount(run);
  const price = (value) => Math.max(1, Math.floor(value * (1 - discount)));

  const cards = rewardChoices(run, 4).map((id) => ({
    id,
    price: price(cardPrice(cardDef(id, false), run.rng)),
    sold: false,
  }));

  const relicId = randomRelic(run);
  const relic = relicId
    ? { id: relicId, price: price(155 + run.rng.int(0, 45)), sold: false }
    : null;

  return { cards, relic, removePrice: run.removeCost };
}

// ── Encounters ─────────────────────────────────────────────────────────────

export function encounterFor(run, node) {
  const type = node && node.type ? node.type : 'battle';
  const floor = node && Number.isFinite(node.floor) ? node.floor : run.floor;

  if (type === 'boss') return ['drowned-sun'];
  if (type === 'elite') {
    return [run.rng.pick(['tidewarden', 'bell-eater'])];
  }
  if (type !== 'battle') return [];

  let count;
  if (floor <= 1) count = run.rng.int(1, 2);
  else if (floor <= 6) count = 2;
  else if (floor <= 9) count = run.rng.chance(0.7) ? 2 : 3;
  else count = run.rng.chance(0.55) ? 2 : 3;

  const maxTier = floor <= 1 ? 1 : floor <= 4 ? 2 : 3;
  const pool = NORMAL_IDS.filter((id) => {
    const def = enemyDef(id);
    return def && (def.tier || 1) <= maxTier;
  });
  const source = pool.length > 0 ? pool : NORMAL_IDS;
  const ids = [];
  for (let i = 0; i < count; i += 1) {
    const fresh = source.filter((id) => !ids.includes(id));
    const choices = fresh.length > 0 ? fresh : source;
    ids.push(run.rng.pick(choices));
  }
  return ids;
}

// ── Events ─────────────────────────────────────────────────────────────────

export function resolveEventChoice(run, eventDef, choiceIndex) {
  const event =
    typeof eventDef === 'string'
      ? EVENTS.find((entry) => entry.id === eventDef)
      : eventDef;
  if (!event || !Array.isArray(event.choices) || event.choices.length === 0) {
    return 'Nothing happens.';
  }

  let index = Number.isInteger(choiceIndex) ? choiceIndex : 0;
  if (index < 0 || index >= event.choices.length) index = event.choices.length - 1;
  const choice = event.choices[index];

  const api = {
    heal(amount) {
      return healRun(run, amount);
    },
    hurtNonLethal(amount) {
      const safe = Math.max(0, run.hp - 1);
      const actual = Math.min(Math.max(0, Math.floor(Number(amount) || 0)), safe);
      run.hp -= actual;
      return actual;
    },
    gainGold(amount) {
      run.gold += Math.max(0, Math.floor(Number(amount) || 0));
      return run.gold;
    },
    spendGold(amount) {
      const cost = Math.max(0, Math.floor(Number(amount) || 0));
      if (run.gold < cost) return false;
      run.gold -= cost;
      return true;
    },
    grantRandomRelic() {
      const id = randomRelic(run);
      if (!id) return null;
      grantRelic(run, id);
      const relic = relicDef(id);
      return relic ? relic.name : id;
    },
    addRandomCard(rarity) {
      let pool = CARDS.filter(
        (card) => card.rarity !== 'starter' && (!rarity || card.rarity === rarity),
      );
      if (pool.length === 0) pool = CARDS.filter((card) => card.rarity !== 'starter');
      if (pool.length === 0) return null;
      const def = run.rng.pick(pool);
      addCard(run, def.id);
      return def.name;
    },
    upgradeRandomCard() {
      const candidates = run.deck.filter((card) => !card.upgraded);
      if (candidates.length === 0) return null;
      const card = run.rng.pick(candidates);
      card.upgraded = true;
      return cardDef(card.id, false).name;
    },
    raiseMaxHp(amount) {
      const gain = Math.max(0, Math.floor(Number(amount) || 0));
      run.maxHp += gain;
      run.hp = Math.min(run.maxHp, run.hp + gain);
      return gain;
    },
  };

  let message;
  try {
    message = choice.resolve ? choice.resolve(run, api) : choice.detail;
  } catch (error) {
    message = 'The moment slips away before anything can be claimed.';
  }

  // The abyss can take almost everything, but an event must never soft-lock
  // the run: gold is clamped and HP cannot fall below 1 here.
  run.gold = Math.max(0, Math.floor(run.gold));
  if (!Number.isFinite(run.hp)) run.hp = run.maxHp;
  run.hp = Math.max(1, Math.min(run.maxHp, Math.floor(run.hp)));

  return typeof message === 'string' && message.length > 0
    ? message
    : 'Nothing happens.';
}

// ── Run summary ────────────────────────────────────────────────────────────

export function runSummary(run) {
  return {
    depth: run.floor + 1,
    battles: run.stats.battles,
    turns: run.stats.turns,
    deckSize: run.deck.length,
    relics: run.relics.length,
    gold: run.gold,
    seconds: Math.max(0, Math.floor((Date.now() - run.stats.startedAt) / 1000)),
  };
}
