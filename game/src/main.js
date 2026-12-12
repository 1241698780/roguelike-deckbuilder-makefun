// EMBERFALL — run controller. Owns game state, input and screen flow.
import { CARDS, EVENTS, cardDef } from './data.js';
import { createRun, addCard, removeCard, upgradeCard, healRun, rewardChoices, goldReward, randomRelic, grantRelic, shopStock, encounterFor, resolveEventChoice } from './state.js';
import { nodeById, availableNodes, visitNode } from './map.js';
import { createCombat, playable, playCard, endTurn, aliveEnemies } from './combat.js';
import { renderApp, showFx } from './ui.js';
import { sfx, toggleMute, isMuted } from './audio.js';

const params = new URLSearchParams(window.location.search);
const initialSeed = params.get('seed') || makeSeed();
const shot = params.get('shot');

function makeSeed() {
  return `ABYSS-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

const game = {
  screen: 'title',
  seed: initialSeed,
  run: null,
  combat: null,
  reward: null,
  shop: null,
  event: null,
  treasure: null,
  restMode: null,
  removeMode: false,
  message: '',
  overlay: null,
  selectedUid: null,
  muted: isMuted(),
  shot: Boolean(shot),
};

let messageTimer = null;

function roll(run) {
  try {
    if (typeof run?.rng === 'function') return run.rng();
    if (run?.rng && typeof run.rng.next === 'function') return run.rng.next();
    if (run?.rng && typeof run.rng.random === 'function') return run.rng.random();
  } catch {
    /* fall through to a non-seeded roll */
  }
  return Math.random();
}

function clearTransient() {
  game.reward = null;
  game.shop = null;
  game.event = null;
  game.treasure = null;
  game.restMode = null;
  game.removeMode = false;
  game.overlay = null;
  game.selectedUid = null;
  game.message = '';
}

function setMessage(text) {
  game.message = text;
  if (messageTimer) window.clearTimeout(messageTimer);
  if (game.shot) return;
  messageTimer = window.setTimeout(() => {
    game.message = '';
    render();
  }, 2100);
}

function render() {
  renderApp(game);
}

function flash(text) {
  setMessage(text);
  render();
}

function startRun(seed = game.seed) {
  game.seed = seed || makeSeed();
  game.run = createRun(game.seed);
  game.screen = 'map';
  game.combat = null;
  clearTransient();
  game.muted = isMuted();
  sfx('turn');
  render();
}

function currentType() {
  const node = game.run?.map?.nodes?.find((n) => n.id === game.run.currentNodeId);
  return node?.type || 'battle';
}

function isBossNode() {
  return currentType() === 'boss';
}

function syncCombatHp() {
  const combat = game.combat;
  if (!combat || !game.run) return;
  if (typeof combat.hp === 'number') game.run.hp = Math.max(0, combat.hp);
  if (typeof combat.maxHp === 'number') game.run.maxHp = Math.max(1, combat.maxHp);
}

function takeFx() {
  const list = Array.isArray(game.combat?.fx) ? game.combat.fx.slice() : [];
  if (game.combat) game.combat.fx = [];
  return list;
}

function renderWithFx(fx) {
  render();
  if (fx && fx.length) {
    // Wait for the new DOM before anchoring floating numbers to their targets.
    window.requestAnimationFrame(() => showFx(fx));
  }
}

function openMap() {
  syncCombatHp();
  game.combat = null;
  game.screen = 'map';
  game.selectedUid = null;
  game.overlay = null;
  render();
}

function visitMapNode(id) {
  const run = game.run;
  if (!run) return;
  const node = nodeById(run.map, id);
  if (!node) return;
  if (!node.available || node.visited) {
    flash('That landing is dark. Follow the ember-lit path.');
    return;
  }
  visitNode(run.map, id);
  run.currentNodeId = id;
  run.floor = Number(node.floor) || 0;
  game.overlay = null;
  game.selectedUid = null;
  game.message = '';

  const type = node.type || 'battle';
  if (type === 'battle' || type === 'elite' || type === 'boss') {
    const enemyIds = encounterFor(run, node);
    game.combat = createCombat(run, enemyIds);
    game.screen = 'combat';
    sfx('turn');
  } else if (type === 'shop') {
    game.shop = shopStock(run);
    game.removeMode = false;
    game.screen = 'shop';
    sfx('coin');
  } else if (type === 'rest') {
    game.restMode = null;
    game.screen = 'rest';
    sfx('heal');
  } else if (type === 'event') {
    const index = EVENTS.length ? Math.floor(roll(run) * EVENTS.length) : 0;
    game.event = { def: EVENTS[Math.min(index, EVENTS.length - 1)], result: null };
    game.screen = 'event';
    sfx('turn');
  } else if (type === 'treasure') {
    const gold = 30 + Math.floor(roll(run) * 31) + (Number(run.floor) || 0) * 2;
    const relicId = roll(run) < 0.46 ? randomRelic(run) : null;
    game.treasure = { gold, relicId };
    game.screen = 'treasure';
    sfx('coin');
  } else {
    openMap();
    return;
  }
  render();
}

function settleCombat() {
  const combat = game.combat;
  if (!combat || !game.run) return false;
  if (combat._settled) return true;
  syncCombatHp();
  let alive = [];
  try {
    alive = aliveEnemies(combat) || [];
  } catch {
    alive = (combat.enemies || []).filter((e) => !e.dead);
  }
  const won = combat.victory === true || (combat.over === true && alive.length === 0);
  const lost = !won && (combat.over === true || game.run.hp <= 0);
  if (!won && !lost) return false;

  combat._settled = true;
  game.selectedUid = null;
  game.overlay = null;

  if (lost) {
    game.run.hp = 0;
    game.run.over = true;
    game.run.victory = false;
    game.screen = 'defeat';
    game.combat = null;
    game.reward = null;
    sfx('defeat');
    render();
    return true;
  }

  const nodeType = currentType();
  const big = nodeType === 'elite' || nodeType === 'boss';
  game.run.stats.battles = (game.run.stats.battles || 0) + 1;

  let gold = 0;
  try {
    const rewardGold = goldReward(game.run, big);
    gold = Number(rewardGold && typeof rewardGold === 'object' ? rewardGold.gold ?? rewardGold.amount : rewardGold) || 0;
  } catch {
    gold = 0;
  }
  game.run.gold = (game.run.gold || 0) + gold;

  let relicId = null;
  if (big) {
    try {
      relicId = randomRelic(game.run);
      if (relicId) grantRelic(game.run, relicId);
    } catch {
      relicId = null;
    }
  }

  let choices = [];
  try {
    choices = rewardChoices(game.run, 3) || [];
  } catch {
    choices = [];
  }
  game.reward = { cards: choices, gold, relicId };
  game.combat = null;
  game.screen = 'reward';
  sfx('victory');
  render();
  return true;
}

function playHandCard(index, targetUid = null) {
  const combat = game.combat;
  if (!combat || game.overlay) return;
  const card = (combat.hand || [])[index];
  if (!card) return;
  let can = false;
  try {
    can = Boolean(playable(combat, card));
  } catch {
    can = false;
  }
  if (!can) {
    flash('Not enough Ember — or the card will not answer.');
    return;
  }
  const result = playCard(combat, index, targetUid);
  if (!result || !result.ok) {
    flash(result?.reason || 'The card will not answer.');
    return;
  }
  game.run.stats.cardsPlayed = (game.run.stats.cardsPlayed || 0) + 1;
  game.selectedUid = null;
  const fx = takeFx();
  syncCombatHp();
  const kinds = fx.map((f) => f?.kind);
  if (kinds.includes('damage')) sfx('hit');
  else if (kinds.includes('block')) sfx('block');
  else if (kinds.includes('heal')) sfx('heal');
  else sfx('card');
  if (!settleCombat()) {
    renderWithFx(fx);
  } else if (fx.length) {
    window.requestAnimationFrame(() => showFx(fx));
  }
}

function chooseHandCard(index) {
  const combat = game.combat;
  if (!combat || game.screen !== 'combat' || game.overlay) return;
  const card = (combat.hand || [])[index];
  if (!card) return;
  let can = false;
  try {
    can = Boolean(playable(combat, card));
  } catch {
    can = false;
  }
  if (!can) {
    flash('Not enough Ember — or the card will not answer.');
    return;
  }
  const def = cardDef(card.id, card.upgraded);
  if (def.target === 'enemy') {
    game.selectedUid = game.selectedUid === card.uid ? null : card.uid;
    sfx('click');
    render();
    return;
  }
  playHandCard(index, null);
}

function chooseEnemy(uid) {
  const combat = game.combat;
  if (!combat || game.screen !== 'combat' || game.overlay) return;
  const cardIndex = (combat.hand || []).findIndex((c) => c.uid === game.selectedUid);
  if (cardIndex < 0) return;
  const enemy = (combat.enemies || []).find((e) => e.uid === uid);
  if (!enemy || enemy.dead) {
    flash('That foe is already water and memory.');
    return;
  }
  playHandCard(cardIndex, uid);
}

function endPlayerTurn() {
  const combat = game.combat;
  if (!combat || game.screen !== 'combat' || game.overlay) return;
  game.selectedUid = null;
  const result = endTurn(combat);
  if (!result || !result.ok) {
    flash(result?.reason || 'The turn refuses to end.');
    return;
  }
  game.run.stats.turns = (game.run.stats.turns || 0) + 1;
  const fx = takeFx();
  syncCombatHp();
  sfx('turn');
  if (!settleCombat()) renderWithFx(fx);
}

function finishReward() {
  const run = game.run;
  const boss = isBossNode();
  game.reward = null;
  game.selectedUid = null;
  game.overlay = null;
  if (boss) {
    run.over = true;
    run.victory = true;
    game.screen = 'victory';
    sfx('victory');
    render();
  } else {
    game.screen = 'map';
    render();
  }
}

function takeRewardCard(id) {
  if (!game.reward || !game.run) return;
  if (!id) return;
  addCard(game.run, id);
  sfx('coin');
  finishReward();
}

function rerollSeed() {
  if (game.screen !== 'title' && game.run) {
    flash('The seed is already cast into the deep.');
    return;
  }
  game.seed = makeSeed();
  sfx('click');
  render();
}

function handleAction(action, el) {
  const dataset = el.dataset || {};
  switch (action) {
    case 'start':
      startRun();
      break;
    case 'help':
      game.overlay = 'help';
      sfx('click');
      render();
      break;
    case 'deck':
      if (!game.run) return;
      game.overlay = game.overlay === 'deck' ? null : 'deck';
      sfx('click');
      render();
      break;
    case 'close-overlay':
      if (game.removeMode) {
        game.removeMode = false;
      } else if (game.restMode) {
        game.restMode = null;
      } else {
        game.overlay = null;
      }
      sfx('click');
      render();
      break;
    case 'mute':
      game.muted = toggleMute();
      render();
      break;
    case 'seed-reroll':
      rerollSeed();
      break;
    case 'node':
      visitMapNode(dataset.id);
      break;
    case 'card':
      chooseHandCard(Number(dataset.index));
      break;
    case 'enemy':
      chooseEnemy(dataset.uid);
      break;
    case 'end-turn':
      endPlayerTurn();
      break;
    case 'reward-card':
      takeRewardCard(dataset.id);
      break;
    case 'reward-skip':
      if (!game.reward) return;
      finishReward();
      break;
    case 'shop-card': {
      const run = game.run;
      const stock = game.shop;
      const item = stock?.cards?.[Number(dataset.index)];
      if (!run || !item || item.sold) return;
      if ((run.gold || 0) < item.price) {
        flash('Not enough gold. The merchant does not haggle with the drowned.');
        return;
      }
      run.gold -= item.price;
      addCard(run, item.id);
      item.sold = true;
      sfx('coin');
      render();
      break;
    }
    case 'shop-relic': {
      const run = game.run;
      const item = game.shop?.relic;
      if (!run || !item || item.sold) return;
      if ((run.gold || 0) < item.price) {
        flash('Not enough gold for that relic.');
        return;
      }
      run.gold -= item.price;
      grantRelic(run, item.id);
      item.sold = true;
      sfx('coin');
      render();
      break;
    }
    case 'shop-remove': {
      const run = game.run;
      const price = game.shop?.removePrice ?? run?.removeCost ?? 50;
      if (!run || (run.deck || []).length <= 1) {
        flash('You cannot feed the tide your last card.');
        return;
      }
      if ((run.gold || 0) < price) {
        flash('Not enough gold to feed a card to the tide.');
        return;
      }
      game.removeMode = true;
      game.overlay = null;
      sfx('click');
      render();
      break;
    }
    case 'remove-card': {
      const run = game.run;
      if (!run || !game.removeMode) return;
      const price = game.shop?.removePrice ?? run.removeCost ?? 50;
      if ((run.gold || 0) < price) {
        flash('Not enough gold.');
        return;
      }
      run.gold -= price;
      removeCard(run, dataset.uid);
      game.removeMode = false;
      sfx('heal');
      flash('The tide takes the card without a sound. It does not give it back.');
      break;
    }
    case 'shop-leave':
      if (game.removeMode) {
        game.removeMode = false;
        render();
        return;
      }
      game.shop = null;
      game.screen = 'map';
      game.overlay = null;
      sfx('click');
      render();
      break;
    case 'rest-heal': {
      const run = game.run;
      if (!run) return;
      const amount = Math.max(1, Math.ceil(run.maxHp * 0.3));
      healRun(run, amount);
      game.restMode = null;
      game.screen = 'map';
      sfx('heal');
      render();
      break;
    }
    case 'rest-upgrade':
      game.restMode = 'upgrade';
      game.overlay = null;
      sfx('click');
      render();
      break;
    case 'upgrade-card': {
      if (!game.run || !dataset.uid) return;
      upgradeCard(game.run, dataset.uid);
      game.restMode = null;
      game.screen = 'map';
      sfx('heal');
      render();
      break;
    }
    case 'event-choice': {
      if (!game.event || !game.run) return;
      const index = Number(dataset.index);
      let message = '';
      try {
        message = resolveEventChoice(game.run, game.event.def, index);
      } catch {
        message = 'The landing falls silent.';
      }
      game.event.result = String(message || 'The dark considers you, and says nothing.');
      game.event.choiceIndex = index;
      if ((game.run.hp || 0) <= 0) {
        game.run.hp = 0;
        game.run.over = true;
        game.run.victory = false;
        game.event = null;
        game.screen = 'defeat';
        sfx('defeat');
        render();
        return;
      }
      sfx('turn');
      render();
      break;
    }
    case 'event-continue':
      game.event = null;
      game.screen = 'map';
      game.overlay = null;
      render();
      break;
    case 'treasure-claim': {
      const run = game.run;
      const treasure = game.treasure;
      if (!run || !treasure) return;
      run.gold = (run.gold || 0) + (treasure.gold || 0);
      if (treasure.relicId) grantRelic(run, treasure.relicId);
      game.treasure = null;
      game.screen = 'map';
      sfx('coin');
      render();
      break;
    }
    case 'restart':
      startRun(game.seed);
      break;
    default:
      break;
  }
}

function advanceShotRun(run, steps) {
  for (let i = 0; i < steps; i += 1) {
    let options = [];
    try {
      options = availableNodes(run.map) || [];
    } catch {
      options = [];
    }
    if (!options.length) break;
    const node = options.find((n) => n.type === 'battle') || options[0];
    visitNode(run.map, node.id);
    run.currentNodeId = node.id;
    run.floor = Number(node.floor) || 0;
  }
}

function shotCard(index, prefix, upgraded = false) {
  const def = CARDS[index % Math.max(1, CARDS.length)];
  if (!def) return { uid: `${prefix}-${index}`, id: 'ember-lance', upgraded };
  return { uid: `${prefix}-${index}`, id: def.id, upgraded };
}

function stageCombatShot() {
  const run = createRun(game.seed);
  advanceShotRun(run, 4);
  game.run = run;
  game.combat = createCombat(run, ['brine-hound', 'lantern-moth']);
  const combat = game.combat;
  if (!combat) {
    game.screen = 'map';
    return;
  }
  run.hp = Math.max(1, Math.min(run.maxHp, Math.round(run.maxHp * 0.66)));
  run.gold = 137;
  run.floor = Math.max(run.floor, 3);
  combat.turn = 4;
  combat.phase = 'YOUR TURN';
  combat.energy = 2;
  combat.maxEnergy = 3;
  combat.block = 9;
  combat.statuses = { ...(combat.statuses || {}), strength: 1, dexterity: 2 };
  combat.over = false;
  combat.victory = false;

  const picks = [];
  const used = new Set();
  const addPick = (predicate) => {
    const def = (CARDS || []).find((c) => !used.has(c.id) && predicate(c));
    if (def) {
      used.add(def.id);
      picks.push(def);
    }
  };
  addPick((c) => c.target === 'all');
  addPick((c) => c.type === 'power');
  addPick((c) => c.rarity === 'rare');
  addPick((c) => c.type === 'skill' && c.target === 'self');
  addPick((c) => c.type === 'attack' && Number(c.cost) <= 2);
  while (picks.length < 5 && CARDS.length) {
    const next = CARDS.find((c) => !used.has(c.id)) || CARDS[picks.length % CARDS.length];
    if (!next) break;
    used.add(next.id);
    picks.push(next);
  }
  combat.hand = picks.slice(0, 5).map((def, i) => ({
    uid: `stage-hand-${i}`,
    id: def.id,
    upgraded: i === 3,
  }));
  combat.drawPile = Array.from({ length: 7 }, (_, i) => shotCard(i + 8, 'stage-draw', i === 1));
  combat.discardPile = Array.from({ length: 4 }, (_, i) => shotCard(i + 18, 'stage-discard'));
  combat.exhaustPile = [shotCard(3, 'stage-exhaust')];

  (combat.enemies || []).forEach((enemy, i) => {
    const max = Number(enemy.maxHp) || 40;
    enemy.hp = Math.max(6, max - (i === 0 ? 17 : 9));
    enemy.block = i === 0 ? 6 : 0;
    enemy.statuses = { ...(enemy.statuses || {}), weak: i === 0 ? 2 : 0, vulnerable: i === 1 ? 1 : 0 };
    enemy.dead = false;
    enemy.intent = i === 0
      ? { kind: 'attack', amount: 9, hits: 2, name: 'Rend' }
      : { kind: 'debuff', amount: 2, name: 'Douse the Wick' };
  });
  combat.log = [
    'The Lantern-Keeper plays Cinder Arc.',
    'Brine-Hound takes 12 damage and gains 2 Weak.',
    'Lantern-Moth whispers: the wick will drown.',
    'The tide presses close. Ember: 2.',
  ];
  combat.fx = [];
  game.screen = 'combat';
  game.overlay = null;
  game.selectedUid = null;
}

function stageMapShot() {
  const run = createRun(game.seed);
  advanceShotRun(run, 6);
  run.hp = Math.max(1, Math.round(run.maxHp * 0.68));
  run.gold = 211;
  for (let i = 0; i < 2; i += 1) {
    const relicId = randomRelic(run);
    if (relicId) grantRelic(run, relicId);
  }
  game.run = run;
  game.screen = 'map';
  game.overlay = null;
  game.selectedUid = null;
}

function stageRewardShot() {
  const run = createRun(game.seed);
  advanceShotRun(run, 5);
  run.hp = Math.max(1, Math.round(run.maxHp * 0.74));
  run.gold = 184;
  let cards = rewardChoices(run, 3) || [];
  cards = cards.filter(Boolean).slice(0, 3);
  const fallback = (CARDS || []).map((c) => c.id);
  while (cards.length < 3 && fallback.length) {
    const next = fallback.find((id) => !cards.includes(id));
    if (!next) break;
    cards.push(next);
  }
  game.run = run;
  game.reward = { cards, gold: 47, relicId: null };
  game.screen = 'reward';
  game.overlay = null;
  game.selectedUid = null;
}

function stageShotMode() {
  if (!shot) return;
  game.shot = true;
  if (shot === 'title') {
    game.screen = 'title';
    return;
  }
  if (shot === 'combat') {
    stageCombatShot();
    return;
  }
  if (shot === 'map') {
    stageMapShot();
    return;
  }
  if (shot === 'reward') {
    stageRewardShot();
    return;
  }
  game.screen = 'title';
}

function handleKeydown(event) {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  const key = String(event.key || '').toLowerCase();
  const tag = event.target?.tagName || '';
  if ((key === ' ' || key === 'spacebar' || key === 'enter') && /^(BUTTON|A|INPUT|TEXTAREA|SELECT)$/.test(tag)) {
    return;
  }
  if (key === 'm') {
    event.preventDefault();
    game.muted = toggleMute();
    render();
    return;
  }
  if (key === 'escape') {
    let changed = false;
    if (game.overlay) {
      game.overlay = null;
      changed = true;
    } else if (game.removeMode) {
      game.removeMode = false;
      changed = true;
    } else if (game.restMode) {
      game.restMode = null;
      changed = true;
    } else if (game.selectedUid) {
      game.selectedUid = null;
      changed = true;
    }
    if (changed) {
      sfx('click');
      render();
    }
    return;
  }
  if (game.overlay) {
    if (key === 'd' && game.overlay === 'deck') {
      game.overlay = null;
      sfx('click');
      render();
    } else if (key === 'h' && game.overlay === 'help') {
      game.overlay = null;
      sfx('click');
      render();
    }
    return;
  }
  if (game.removeMode || game.restMode) return;
  if (game.screen === 'combat' && /^[1-9]$/.test(key)) {
    event.preventDefault();
    chooseHandCard(Number(key) - 1);
    return;
  }
  if (game.screen === 'combat' && (key === 'e' || key === ' ' || key === 'spacebar')) {
    event.preventDefault();
    endPlayerTurn();
    return;
  }
  if (key === 'd' && game.run) {
    event.preventDefault();
    game.overlay = 'deck';
    sfx('click');
    render();
    return;
  }
  if (key === 'h') {
    event.preventDefault();
    game.overlay = 'help';
    sfx('click');
    render();
    return;
  }
  if (key === 'enter') {
    if (game.screen === 'title') {
      event.preventDefault();
      startRun();
    } else if (game.screen === 'victory' || game.screen === 'defeat') {
      event.preventDefault();
      startRun(game.seed);
    } else if (game.screen === 'event' && game.event?.result) {
      event.preventDefault();
      game.event = null;
      game.screen = 'map';
      render();
    } else if (game.screen === 'treasure') {
      event.preventDefault();
      handleAction('treasure-claim', { dataset: {} });
    }
  }
}

function handleClick(event) {
  const target = event.target;
  const trigger = target && target.closest ? target.closest('[data-action]') : null;
  const app = document.getElementById('app');
  if (!trigger || !app || !app.contains(trigger)) return;
  event.preventDefault();
  handleAction(trigger.dataset.action, trigger);
}

let booted = false;
function boot() {
  if (booted) return;
  booted = true;
  stageShotMode();
  render();
  document.addEventListener('click', handleClick);
  document.addEventListener('keydown', handleKeydown);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}

