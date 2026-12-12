// EMBERFALL smoke tests (Node 22, no dependencies).
//
// These exercise the rules contract only: seeded RNG, card/enemy/relic/event data, the map
// graph, run state, and combat resolution. They deliberately avoid naming individual cards
// except through STARTER_DECK and CARDS lookups, so a balance pass does not break the suite.
//
// Run with: node test/smoke.mjs

import { CARDS, cardDef, STARTER_DECK, ENEMIES, enemyDef, RELICS, relicDef, EVENTS, STATUS_INFO } from '../game/src/data.js';
import { createRng, hashSeed } from '../game/src/rng.js';
import { generateMap, nodeById, availableNodes, visitNode } from '../game/src/map.js';
import {
  createRun,
  addCard,
  removeCard,
  upgradeCard,
  healRun,
  hurtRun,
  rewardChoices,
  goldReward,
  randomRelic,
  grantRelic,
  shopStock,
  encounterFor,
  resolveEventChoice,
  runSummary,
} from '../game/src/state.js';
import { createCombat, playable, aliveEnemies, playCard, endTurn } from '../game/src/combat.js';

let passed = 0;
let failed = 0;
let total = 0;

function check(name, fn) {
  total += 1;
  try {
    fn();
    passed += 1;
    console.log(`ok ${total} - ${name}`);
  } catch (err) {
    failed += 1;
    const message = err && err.stack ? err.stack.split('\n').slice(0, 2).join(' ') : String(err);
    console.log(`not ok ${total} - ${name}`);
    console.log(`  ${message}`);
  }
}

function assert(condition, message) {
  if (!condition) throw new Error(message || 'assertion failed');
}

function equal(actual, expected, message) {
  if (actual !== expected) {
    throw new Error(`${message || 'not equal'}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
  }
}

function deepEqual(actual, expected, message) {
  const a = JSON.stringify(actual);
  const b = JSON.stringify(expected);
  if (a !== b) throw new Error(`${message || 'not deep equal'}: expected ${b}, got ${a}`);
}

const unique = (values) => new Set(values).size === values.length;
const cardById = (id) => CARDS.find((card) => card.id === id);

// ---- rng -----------------------------------------------------------------------------------

function pickWeighted(rng, values) {
  const attempts = [
    () => rng.weighted(values.map((value) => [value, 1])),
    () => rng.weighted(values.map((value) => ({ value, weight: 1 }))),
    () => rng.weighted(values, values.map(() => 1)),
    () => rng.weighted(values),
  ];
  let last;
  for (const attempt of attempts) {
    try {
      const got = attempt();
      if (values.includes(got)) return got;
      last = got;
    } catch (err) {
      last = err;
    }
  }
  throw new Error(`weighted did not return one of ${values.join(', ')} (last result: ${String(last)})`);
}

check('rng: the same seed produces the same sequence', () => {
  const a = createRng(424242);
  const b = createRng(424242);
  for (let i = 0; i < 32; i += 1) {
    const left = a.next();
    const right = b.next();
    equal(left, right, `next() differed at draw ${i}`);
    assert(left >= 0 && left < 1, `next() out of [0,1): ${left}`);
  }
});

check('rng: int() stays inside inclusive bounds', () => {
  const rng = createRng(99);
  for (let i = 0; i < 400; i += 1) {
    const value = rng.int(2, 7);
    assert(Number.isInteger(value), `int() returned a non-integer: ${value}`);
    assert(value >= 2 && value <= 7, `int() out of range: ${value}`);
  }
});

check('rng: shuffle() returns a permutation of its input', () => {
  const rng = createRng(7);
  const source = Array.from({ length: 24 }, (_, i) => i);
  const shuffled = rng.shuffle(source);
  equal(shuffled.length, source.length, 'shuffle length');
  deepEqual([...shuffled].sort((x, y) => x - y), Array.from({ length: 24 }, (_, i) => i), 'shuffle permutation');
});

check('rng: weighted() returns one of the listed values', () => {
  const rng = createRng(2026);
  const values = ['ember', 'tide', 'bell'];
  for (let i = 0; i < 50; i += 1) {
    assert(values.includes(pickWeighted(rng, values)), 'weighted returned an unlisted value');
  }
});

check('rng: hashSeed is stable and seed-sensitive', () => {
  equal(hashSeed('emberfall'), hashSeed('emberfall'), 'hashSeed must be stable');
  assert(hashSeed('emberfall') !== hashSeed('drowned-sun'), 'different strings should hash differently');
  const one = createRng(hashSeed('lantern'));
  const two = createRng(hashSeed('lantern'));
  for (let i = 0; i < 8; i += 1) equal(one.next(), two.next(), 'hashSeed should seed deterministically');
});

// ---- data ----------------------------------------------------------------------------------

const MOTIFS = new Set([
  'flame', 'drop', 'wave', 'lantern', 'bell', 'moth', 'anchor', 'eye', 'shell', 'hook',
  'ember', 'tide', 'sun', 'moon', 'key', 'thread', 'stone', 'wind', 'salt', 'glass',
]);
const CARD_TYPES = new Set(['attack', 'skill', 'power']);
const CARD_RARITIES = new Set(['starter', 'common', 'uncommon', 'rare']);
const CARD_TARGETS = new Set(['enemy', 'all', 'self', 'none']);
const ENEMY_KINDS = new Set(['normal', 'elite', 'boss', 'minion']);

check('data: at least 36 cards', () => {
  assert(Array.isArray(CARDS), 'CARDS must be an array');
  assert(CARDS.length >= 36, `expected 36+ cards, found ${CARDS.length}`);
  assert(unique(CARDS.map((card) => card.id)), 'card ids must be unique');
});

check('data: every card has valid type, rarity, target and motif', () => {
  for (const card of CARDS) {
    assert(typeof card.id === 'string' && card.id.length > 0, 'card id');
    assert(typeof card.name === 'string' && card.name.length > 0, `${card.id}: name`);
    assert(Number.isInteger(card.cost) && card.cost >= 0, `${card.id}: cost must be a non-negative integer`);
    assert(CARD_TYPES.has(card.type), `${card.id}: bad type ${card.type}`);
    assert(CARD_RARITIES.has(card.rarity), `${card.id}: bad rarity ${card.rarity}`);
    assert(CARD_TARGETS.has(card.target), `${card.id}: bad target ${card.target}`);
    assert(MOTIFS.has(card.motif), `${card.id}: bad motif ${card.motif}`);
    assert(typeof card.text === 'string' && card.text.length > 0, `${card.id}: text`);
    const upgraded = cardDef(card.id, true);
    assert(upgraded && typeof upgraded === 'object', `${card.id}: cardDef(id, true)`);
  }
});

check('data: STARTER_DECK has ten ids, all real cards', () => {
  assert(Array.isArray(STARTER_DECK), 'STARTER_DECK must be an array');
  equal(STARTER_DECK.length, 10, 'starter deck size');
  for (const id of STARTER_DECK) assert(cardById(id), `starter card ${id} is missing from CARDS`);
});

check('data: upgrading changes a card\'s rules text', () => {
  const changed = CARDS.filter((card) => cardDef(card.id, true).text !== cardDef(card.id, false).text);
  assert(changed.length > 0, 'no card has different text when upgraded');
});

check('data: exactly twelve enemies, including drowned-sun', () => {
  equal(ENEMIES.length, 12, 'enemy count');
  assert(unique(ENEMIES.map((enemy) => enemy.id)), 'enemy ids must be unique');
  assert(ENEMIES.some((enemy) => enemy.id === 'drowned-sun'), 'drowned-sun must be an enemy');
  for (const enemy of ENEMIES) {
    assert(ENEMY_KINDS.has(enemy.kind), `${enemy.id}: bad kind ${enemy.kind}`);
    assert(Number.isFinite(enemy.hpMin) && Number.isFinite(enemy.hpMax), `${enemy.id}: hp range`);
    assert(enemy.hpMin > 0 && enemy.hpMin <= enemy.hpMax, `${enemy.id}: hp range order`);
    assert(typeof enemy.name === 'string' && enemy.name.length > 0, `${enemy.id}: name`);
  }
});

check('data: enemyDef looks up a definition by id', () => {
  const def = enemyDef('drowned-sun');
  assert(def && def.id === 'drowned-sun', 'enemyDef(drowned-sun)');
  equal(enemyDef('drowned-sun').kind, 'boss', 'drowned-sun should be the boss');
});

check('data: at least nine relics with lore text', () => {
  assert(RELICS.length >= 9, `expected 9+ relics, found ${RELICS.length}`);
  assert(unique(RELICS.map((relic) => relic.id)), 'relic ids must be unique');
  for (const relic of RELICS) {
    assert(typeof relic.name === 'string' && relic.name.length > 0, `${relic.id}: name`);
    assert(typeof relic.icon === 'string' && relic.icon.length > 0, `${relic.id}: icon`);
    assert(typeof relic.text === 'string' && relic.text.length > 0, `${relic.id}: text`);
    equal(relicDef(relic.id).id, relic.id, `${relic.id}: relicDef`);
  }
});

check('data: at least six events with choices', () => {
  assert(EVENTS.length >= 6, `expected 6+ events, found ${EVENTS.length}`);
  for (const event of EVENTS) {
    assert(typeof event.name === 'string' && event.name.length > 0, `${event.id}: name`);
    assert(Array.isArray(event.choices) && event.choices.length >= 2, `${event.id}: choices`);
    for (const choice of event.choices) {
      assert(typeof choice.label === 'string' && choice.label.length > 0, `${event.id}: choice label`);
    }
  }
});

check('data: STATUS_INFO describes the six statuses', () => {
  for (const key of ['weak', 'vulnerable', 'burn', 'rot', 'strength', 'dexterity']) {
    const info = STATUS_INFO[key];
    assert(info && typeof info === 'object', `STATUS_INFO.${key}`);
    assert(typeof info.name === 'string' && info.name.length > 0, `${key}: name`);
    assert(typeof info.desc === 'string' && info.desc.length > 0, `${key}: desc`);
  }
});

// ---- map -----------------------------------------------------------------------------------

check('map: seeds 1-20 each produce fourteen floors and one boss', () => {
  for (let seed = 1; seed <= 20; seed += 1) {
    const map = generateMap(createRng(seed));
    assert(Array.isArray(map.nodes) && map.nodes.length > 0, `seed ${seed}: nodes`);
    const floors = new Set(map.nodes.map((node) => node.floor));
    equal(floors.size, 14, `seed ${seed}: floor count`);
    equal(Math.max(...floors), 13, `seed ${seed}: top floor`);
    const bosses = map.nodes.filter((node) => node.type === 'boss');
    equal(bosses.length, 1, `seed ${seed}: boss count`);
    equal(bosses[0].floor, 13, `seed ${seed}: boss floor`);
    equal(map.bossId, bosses[0].id, `seed ${seed}: bossId`);
  }
});

check('map: floor-0 nodes start available', () => {
  for (let seed = 1; seed <= 20; seed += 1) {
    const map = generateMap(createRng(seed));
    const floorZero = map.nodes.filter((node) => node.floor === 0);
    assert(floorZero.length > 0, `seed ${seed}: no floor-0 nodes`);
    assert(floorZero.every((node) => node.available && !node.visited), `seed ${seed}: floor 0 should be available`);
    const available = availableNodes(map).map((node) => (typeof node === 'string' ? nodeById(map, node) : node));
    assert(available.length > 0, `seed ${seed}: no available nodes`);
    assert(available.every((node) => node && node.floor === 0), `seed ${seed}: non-start node available`);
  }
});

check('map: every node has a walkable path to the boss', () => {
  for (let seed = 1; seed <= 20; seed += 1) {
    const map = generateMap(createRng(seed));
    const byId = new Map(map.nodes.map((node) => [node.id, node]));
    for (const node of map.nodes) {
      for (const link of node.links) assert(byId.has(link), `seed ${seed}: ${node.id} links to unknown ${link}`);
    }
    for (const node of map.nodes) {
      const seen = new Set([node.id]);
      const queue = [node.id];
      let reachesBoss = false;
      while (queue.length > 0) {
        const id = queue.shift();
        if (id === map.bossId) {
          reachesBoss = true;
          break;
        }
        for (const link of byId.get(id).links) {
          if (!seen.has(link)) {
            seen.add(link);
            queue.push(link);
          }
        }
      }
      assert(reachesBoss, `seed ${seed}: ${node.id} cannot reach the boss`);
    }
  }
});

check('map: visitNode marks the node and lights its links', () => {
  const map = generateMap(createRng(7));
  const first = availableNodes(map)[0];
  assert(first, 'no available node at the start');
  const node = typeof first === 'string' ? nodeById(map, first) : first;
  const links = node.links.map((id) => nodeById(map, id));
  visitNode(map, node.id);
  const visited = nodeById(map, node.id);
  assert(visited.visited, 'node should be visited');
  assert(!visited.available, 'visited node should no longer be available');
  assert(links.length > 0, 'floor-0 node should link onward');
  assert(links.some((link) => link.available), 'visiting should light at least one link');
});

// ---- state ---------------------------------------------------------------------------------

check('state: createRun starts at 76 hp with a ten-card deck', () => {
  const run = createRun(7);
  equal(run.hp, 76, 'starting hp');
  assert(run.maxHp >= 76, 'max hp');
  assert(Array.isArray(run.deck), 'deck');
  equal(run.deck.length, 10, 'deck size');
  for (const card of run.deck) {
    assert(STARTER_DECK.includes(card.id), `unexpected starter card ${card.id}`);
    assert(typeof card.uid === 'string' && card.uid.length > 0, 'deck card uid');
    assert(typeof card.upgraded === 'boolean', 'deck card upgraded flag');
  }
  assert(run.map && Array.isArray(run.map.nodes), 'run map');
  assert(Array.isArray(run.relics), 'relics');
  assert(run.stats && typeof run.stats === 'object', 'stats');
  assert(typeof run.gold === 'number' && run.gold >= 0, 'gold');
  equal(run.over, false, 'over');
  equal(run.victory, false, 'victory');
});

check('state: addCard, upgradeCard and removeCard change the deck', () => {
  const run = createRun(11);
  const before = run.deck.length;
  const def = CARDS.find((card) => !STARTER_DECK.includes(card.id)) || CARDS[0];
  const returned = addCard(run, def.id);
  equal(run.deck.length, before + 1, 'deck grows');
  const added = (typeof returned === 'string' && run.deck.find((card) => card.uid === returned)) || run.deck[run.deck.length - 1];
  equal(added.id, def.id, 'added card id');
  upgradeCard(run, added.uid);
  const upgraded = run.deck.find((card) => card.uid === added.uid);
  assert(upgraded.upgraded, 'card should be upgraded');
  removeCard(run, added.uid);
  equal(run.deck.length, before, 'deck shrinks back');
  assert(!run.deck.some((card) => card.uid === added.uid), 'removed card is gone');
});

check('state: healRun clamps at max hp', () => {
  const run = createRun(12);
  hurtRun(run, 20);
  equal(run.hp, 56, 'hurtRun');
  healRun(run, 9999);
  equal(run.hp, run.maxHp, 'healRun clamp');
});

check('state: losing all hp marks the run over', () => {
  const run = createRun(13);
  hurtRun(run, 9999);
  equal(run.hp, 0, 'hp floor');
  equal(run.over, true, 'run over');
});

check('state: rewardChoices offers three distinct non-starter cards', () => {
  const run = createRun(21);
  const ids = rewardChoices(run, 3);
  assert(Array.isArray(ids), 'rewardChoices should return an array');
  equal(ids.length, 3, 'reward count');
  assert(unique(ids), 'reward ids should be distinct');
  for (const id of ids) {
    const def = cardById(id);
    assert(def, `unknown reward card ${id}`);
    assert(def.rarity !== 'starter', `${id} should not be a starter card`);
    assert(!STARTER_DECK.includes(id), `${id} should not be in STARTER_DECK`);
  }
});

check('state: shopStock has four priced cards and a removal price', () => {
  const stock = shopStock(createRun(22));
  assert(stock && Array.isArray(stock.cards), 'shopStock.cards');
  equal(stock.cards.length, 4, 'shop card count');
  for (const item of stock.cards) {
    assert(cardById(item.id), `unknown shop card ${item.id}`);
    assert(typeof item.price === 'number' && item.price > 0, `${item.id}: price`);
    assert(typeof item.sold === 'boolean', `${item.id}: sold flag`);
  }
  assert(stock.relic === null || stock.relic === undefined || (typeof stock.relic.id === 'string' && stock.relic.price > 0), 'shop relic');
  assert(typeof stock.removePrice === 'number' && stock.removePrice > 0, 'remove price');
});

check('state: a boss node encounters the Drowned Sun', () => {
  const run = createRun(23);
  const boss = nodeById(run.map, run.map.bossId);
  assert(boss, 'boss node');
  deepEqual(encounterFor(run, boss), ['drowned-sun'], 'boss encounter');
});

check('state: every event choice returns a message and leaves the keeper alive', () => {
  for (const event of EVENTS) {
    const run = createRun(24);
    const message = resolveEventChoice(run, event, 0);
    assert(typeof message === 'string' && message.trim().length > 0, `${event.id}: message`);
    assert(run.hp >= 1, `${event.id}: hp should stay at least 1`);
  }
});

check('state: runSummary reports the run totals', () => {
  const run = createRun(25);
  const summary = runSummary(run);
  for (const field of ['depth', 'battles', 'turns', 'deckSize', 'relics', 'gold', 'seconds']) {
    assert(typeof summary[field] === 'number', `runSummary.${field}`);
  }
  equal(summary.deckSize, run.deck.length, 'deckSize');
  equal(summary.relics, run.relics.length, 'relics count');
  equal(summary.gold, run.gold, 'gold');
  assert(summary.seconds >= 0, 'seconds');
});

check('state: gold rewards are positive for normal and elite fights', () => {
  const run = createRun(26);
  const normal = goldReward(run, false);
  const elite = goldReward(run, true);
  assert(typeof normal === 'number' && normal > 0, `normal reward: ${normal}`);
  assert(typeof elite === 'number' && elite > 0, `elite reward: ${elite}`);
});

check('state: relics can be rolled and granted', () => {
  const run = createRun(27);
  const rolled = randomRelic(run);
  if (rolled !== null && rolled !== undefined) {
    assert(RELICS.some((relic) => relic.id === rolled), `unknown relic ${rolled}`);
  }
  grantRelic(run, RELICS[0].id);
  assert(run.relics.includes(RELICS[0].id), 'granted relic should be owned');
});

// ---- combat --------------------------------------------------------------------------------

function enemyIdsFor(count) {
  const normals = ENEMIES.filter((enemy) => enemy.kind === 'normal').map((enemy) => enemy.id);
  const pool = normals.length >= count ? normals : ENEMIES.map((enemy) => enemy.id);
  return pool.slice(0, count);
}

function freshCombat(count = 1, seed = 7) {
  const run = createRun(seed);
  return createCombat(run, enemyIdsFor(count));
}

/** Put a card matching `predicate` in hand, pulling from a pile or, last resort, from CARDS. */
function ensureInHand(combat, predicate) {
  const inHand = combat.hand.findIndex((card) => predicate(cardDef(card.id, card.upgraded)));
  if (inHand >= 0) return inHand;
  for (const pile of [combat.drawPile, combat.discardPile]) {
    const index = pile.findIndex((card) => predicate(cardDef(card.id, card.upgraded)));
    if (index >= 0) {
      const [card] = pile.splice(index, 1);
      combat.hand.push(card);
      return combat.hand.length - 1;
    }
  }
  const def = CARDS.find(predicate);
  if (!def) return -1;
  combat.hand.push({ uid: `smoke-${total}-${combat.hand.length}`, id: def.id, upgraded: false });
  return combat.hand.length - 1;
}

function threat(combat) {
  return combat.enemies.reduce((sum, enemy) => sum + Math.max(0, enemy.hp) + Math.max(0, enemy.block), 0);
}

check('combat: createCombat draws five cards with three energy', () => {
  const combat = freshCombat(1);
  equal(combat.hand.length, 5, 'opening hand');
  equal(combat.energy, 3, 'energy');
  equal(combat.maxEnergy, 3, 'max energy');
  equal(combat.turn, 1, 'turn');
  equal(combat.block, 0, 'player block');
  equal(combat.over, false, 'over');
  equal(combat.enemies.length, 1, 'enemy count');
  assert(combat.drawPile.length > 0, 'draw pile');
});

check('combat: enemies begin with intents', () => {
  const combat = freshCombat(2);
  for (const enemy of combat.enemies) {
    assert(enemy.intent && typeof enemy.intent === 'object', `${enemy.id}: intent`);
    assert(typeof enemy.intent.kind === 'string' && enemy.intent.kind.length > 0, `${enemy.id}: intent kind`);
    assert(typeof enemy.intent.amount === 'number', `${enemy.id}: intent amount`);
    assert(Number.isInteger(enemy.intent.hits) && enemy.intent.hits >= 1, `${enemy.id}: intent hits`);
  }
});

check('combat: a damage card lowers enemy hp or block', () => {
  const combat = freshCombat(1);
  combat.energy = 99;
  let index = ensureInHand(combat, (def) => def.type === 'attack' && /damage/i.test(def.text));
  if (index < 0) index = ensureInHand(combat, (def) => def.type === 'attack');
  assert(index >= 0, 'no attack card available');
  const target = aliveEnemies(combat)[0];
  assert(target, 'no living enemy');
  const before = threat(combat);
  const result = playCard(combat, index, target.uid);
  assert(result && result.ok !== false, `playCard refused: ${result && result.reason}`);
  assert(threat(combat) < before, 'enemy hp + block should fall when damage lands');
});

check('combat: playCard refuses a card without enough energy', () => {
  const combat = freshCombat(1);
  const expensive = CARDS.find((card) => card.cost > 0);
  assert(expensive, 'no card with a positive cost');
  combat.hand = [{ uid: 'smoke-expensive', id: expensive.id, upgraded: false }];
  combat.energy = 0;
  const result = playCard(combat, 0, combat.enemies[0] && combat.enemies[0].uid);
  assert(result && result.ok === false, 'playCard should return ok:false');
  equal(combat.energy, 0, 'energy must not go negative');
  equal(combat.hand.length, 1, 'unplayed card stays in hand');
});

check('combat: playable() reports a boolean and rejects an unaffordable card', () => {
  const combat = freshCombat(1);
  assert(combat.hand.length > 0, 'empty opening hand');
  assert(typeof playable(combat, combat.hand[0]) === 'boolean', 'playable should return a boolean');
  const expensive = CARDS.find((card) => card.cost > 0);
  if (expensive) {
    combat.energy = 0;
    combat.hand = [{ uid: 'smoke-playable', id: expensive.id, upgraded: false }];
    equal(playable(combat, combat.hand[0]), false, 'zero energy cannot pay a positive cost');
  }
});

check('combat: endTurn discards, enemies act, then draws five and refills energy', () => {
  const combat = freshCombat(2);
  const opening = combat.hand.map((card) => card.uid);
  const hpBefore = combat.run.hp;
  const logBefore = Array.isArray(combat.log) ? combat.log.length : 0;
  combat.block = 9;
  endTurn(combat);
  assert(combat.turn >= 2, 'turn should advance');
  equal(combat.energy, combat.maxEnergy, 'energy should refill');
  equal(combat.hand.length, 5, 'new turn should draw five');
  equal(combat.block, 0, 'player block should expire');
  for (const uid of opening) {
    assert(!combat.hand.some((card) => card.uid === uid), 'old hand should be discarded');
  }
  const acted =
    (Array.isArray(combat.log) && combat.log.length > logBefore) ||
    combat.run.hp < hpBefore ||
    combat.over ||
    combat.enemies.some((enemy) => enemy.block > 0 || enemy.dead || Object.values(enemy.statuses || {}).some((value) => value > 0));
  assert(acted, 'enemies should have taken their turn');
});

check('combat: killing every enemy sets victory', () => {
  const combat = freshCombat(1);
  combat.energy = 99;
  const target = aliveEnemies(combat)[0];
  assert(target, 'no living enemy');
  target.hp = 1;
  target.block = 0;
  let index = ensureInHand(combat, (def) => def.type === 'attack' && /damage/i.test(def.text));
  if (index < 0) index = ensureInHand(combat, (def) => def.type === 'attack');
  assert(index >= 0, 'no attack card available');
  const result = playCard(combat, index, target.uid);
  assert(result && result.ok !== false, `playCard refused: ${result && result.reason}`);
  assert(target.dead || target.hp <= 0, 'the attack should kill the last enemy');
  equal(combat.over, true, 'combat should be over');
  equal(combat.victory, true, 'victory should be set');
});

check('combat: burn on an enemy ticks when the turn ends', () => {
  const combat = freshCombat(1);
  const enemy = aliveEnemies(combat)[0];
  assert(enemy, 'no living enemy');
  enemy.statuses = enemy.statuses || {};
  enemy.statuses.burn = 6;
  const hpBefore = enemy.hp;
  endTurn(combat);
  const after = combat.enemies.find((candidate) => candidate.uid === enemy.uid);
  assert(after, 'enemy disappeared');
  assert(after.hp < hpBefore, `burn did not tick (hp ${hpBefore} -> ${after.hp})`);
});

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
