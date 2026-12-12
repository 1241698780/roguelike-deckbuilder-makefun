// EMBERFALL — turn-based card combat.
// Player: 3 Ember per turn, draw 5, hand limit 10. Enemies telegraph intents.
// Implemented statuses: Strength, Dexterity, Weak, Vulnerable, Burn, Brine Rot.
// Burn and Brine Rot bypass Block; Block expires at the start of the owner's turn.

import { cardDef, enemyDef, relicDef, STATUS_INFO } from './data.js';

const HAND_LIMIT = 10;
const MAX_ENEMIES = 4;
const BASE_ENERGY = 3;

const POWER_NAMES = {
  emberheart: 'Emberheart',
  bulwark: 'Bulwark Sigil',
  stormglass: 'Stormglass',
  waxseal: 'Wax Seal',
};

function pushLog(combat, text) {
  if (typeof text === 'string' && text.length > 0) combat.log.push(text);
}

function pushFx(combat, kind, target, amount, label) {
  combat.fx.push({
    kind,
    target,
    amount: Number.isFinite(amount) ? amount : 0,
    label: label ? String(label) : kind,
  });
}

function livingEnemies(combat) {
  return combat.enemies.filter((enemy) => !enemy.dead);
}

export function aliveEnemies(combat) {
  if (!combat || !Array.isArray(combat.enemies)) return [];
  return livingEnemies(combat);
}

function statusName(status) {
  const info = STATUS_INFO[status];
  return info ? info.name : status;
}

function makeEnemy(combat, id, uid) {
  const def = enemyDef(id);
  if (!def) return null;
  const scale = Math.min(1.3, 1 + Math.max(0, combat.run.floor || 0) * 0.02);
  const hp = Math.max(1, Math.round(combat.run.rng.int(def.hpMin, def.hpMax) * scale));
  return {
    uid,
    id,
    name: def.name,
    art: def.art,
    kind: def.kind,
    hp,
    maxHp: hp,
    block: 0,
    statuses: { weak: 0, vulnerable: 0, burn: 0, rot: 0, strength: 0 },
    intent: null,
    dead: false,
    patternIndex: 0,
    phaseIndex: 0,
    phase: 0,
    acted: false,
  };
}

function drawCards(combat, count) {
  let drawn = 0;
  for (let i = 0; i < count; i += 1) {
    if (combat.hand.length >= HAND_LIMIT) {
      pushLog(combat, 'Your hand is full.');
      break;
    }
    if (combat.drawPile.length === 0) {
      if (combat.discardPile.length === 0) break;
      combat.drawPile = combat.run.rng.shuffle(combat.discardPile);
      combat.discardPile = [];
      pushLog(combat, 'The discard pile returns to the deck.');
    }
    const card = combat.drawPile.pop();
    if (!card) break;
    combat.hand.push(card);
    drawn += 1;
  }
  return drawn;
}

function phaseFor(def, enemy) {
  if (!def.phases || def.phases.length === 0) return 0;
  const fraction = enemy.maxHp > 0 ? enemy.hp / enemy.maxHp : 0;
  for (let i = 0; i < def.phases.length; i += 1) {
    if (fraction > def.phases[i].minHpPct) return i;
  }
  return def.phases.length - 1;
}

function chooseIntent(combat, enemy) {
  const def = enemyDef(enemy.id);
  if (!def) {
    enemy.intent = { kind: 'attack', name: 'Strike', amount: 4, hits: 1 };
    enemy.acted = false;
    return enemy.intent;
  }

  let pattern = def.pattern || [];
  let template;

  if (def.phases && def.phases.length > 0) {
    const nextPhase = phaseFor(def, enemy);
    if (nextPhase !== enemy.phase) {
      // A new phase opens on its first intent, so the heavy attack is always
      // telegraphed before it lands.
      enemy.phase = nextPhase;
      enemy.phaseIndex = 0;
    }
    pattern = def.phases[enemy.phase].pattern;
    const index = enemy.phaseIndex % pattern.length;
    template = pattern[index];
    enemy.phaseIndex += 1;
  } else {
    if (pattern.length === 0) pattern = [{ kind: 'attack', name: 'Strike', amount: 4 }];
    const index = enemy.patternIndex % pattern.length;
    template = pattern[index];
    enemy.patternIndex += 1;
  }

  const intent = {
    kind: template.kind,
    name: template.name,
    amount: Number.isFinite(template.amount) ? template.amount : 0,
    hits: Math.max(1, Number.isFinite(template.hits) ? template.hits : 1),
  };
  if (template.status) intent.status = template.status;
  if (template.telegraph) intent.telegraph = true;

  enemy.intent = intent;
  enemy.acted = false;
  return intent;
}

// Detect boss phase changes after damage or damage-over-time.
function syncBossPhase(combat, enemy) {
  if (enemy.dead) return;
  const def = enemyDef(enemy.id);
  if (!def || !def.phases) return;
  const next = phaseFor(def, enemy);
  if (next !== enemy.phase) {
    enemy.phase = next;
    enemy.phaseIndex = 0;
    pushLog(combat, `${enemy.name}'s light gutters. It enters a new phase!`);
    if (next === 1) {
      pushLog(combat, 'The water begins to boil.');
    } else if (next === 2) {
      pushLog(combat, 'The Drowned Sun bares its final, drowning corona.');
    }
    pushFx(combat, 'status', enemy.uid, 1, 'Phase');
    // The new phase opens immediately with its first intent so the heavy
    // attack is telegraphed before the boss acts again.
    chooseIntent(combat, enemy);
  }
}

function gainBlock(combat, base) {
  const amount = Math.max(0, Math.floor((Number(base) || 0) + (combat.statuses.dexterity || 0)));
  combat.block += amount;
  pushFx(combat, 'block', 'player', amount, 'Block');
  pushLog(combat, `You gain ${amount} Block.`);
  return amount;
}

function healPlayer(combat, amount) {
  const before = combat.run.hp;
  const healed = Math.min(
    Math.max(0, Math.floor(Number(amount) || 0)),
    Math.max(0, combat.run.maxHp - before),
  );
  combat.run.hp += healed;
  if (healed > 0) {
    pushFx(combat, 'heal', 'player', healed, 'Heal');
    pushLog(combat, `You recover ${healed} HP.`);
  }
  return healed;
}

function damageEnemy(combat, enemy, base, effect = {}) {
  if (!enemy || enemy.dead) return 0;

  let amount = Math.max(0, Math.floor(Number(base) || 0) + (combat.statuses.strength || 0));
  if (combat.statuses.weak > 0) amount = Math.floor(amount * 0.75);
  if (effect.bonusStatus && (enemy.statuses[effect.bonusStatus] || 0) > 0) {
    amount += Math.max(0, Math.floor(effect.bonusAmount || 0));
  }
  if (enemy.statuses.vulnerable > 0) amount = Math.floor(amount * 1.5);
  amount = Math.max(0, amount);

  const blocked = effect.pierce ? 0 : Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const hpLoss = Math.min(enemy.hp, Math.max(0, amount - blocked));
  enemy.hp -= hpLoss;

  pushFx(combat, 'damage', enemy.uid, amount, effect.pierce ? 'Pierce' : 'Damage');
  pushLog(
    combat,
    `${enemy.name} takes ${hpLoss} damage${blocked > 0 ? ` (${blocked} blocked)` : ''}.`,
  );

  if (enemy.hp <= 0) {
    enemy.hp = 0;
    enemy.dead = true;
    enemy.intent = null;
    pushLog(combat, `${enemy.name} is destroyed.`);
    pushFx(combat, 'status', enemy.uid, 0, 'Defeated');
  } else {
    syncBossPhase(combat, enemy);
  }
  return hpLoss;
}

function damagePlayer(combat, amount, source) {
  let incoming = Math.max(0, Math.floor(Number(amount) || 0));
  if (combat.statuses.vulnerable > 0) incoming = Math.floor(incoming * 1.5);

  const blocked = Math.min(combat.block, incoming);
  combat.block -= blocked;
  const hpLoss = Math.min(combat.run.hp, Math.max(0, incoming - blocked));
  combat.run.hp -= hpLoss;

  pushFx(combat, 'damage', 'player', incoming, source || 'Damage');
  pushLog(
    combat,
    `${source ? `${source} hits you` : 'You are hit'} for ${hpLoss} damage${
      blocked > 0 ? ` (${blocked} blocked)` : ''
    }.`,
  );
  return hpLoss;
}

function applyEnemyStatus(combat, enemy, status, amount) {
  if (!enemy || enemy.dead) return;
  const value = Math.max(0, Math.floor(Number(amount) || 0));
  if (value <= 0) return;
  enemy.statuses[status] = (enemy.statuses[status] || 0) + value;
  pushFx(combat, 'status', enemy.uid, value, statusName(status));
  pushLog(combat, `${enemy.name} gains ${value} ${statusName(status)}.`);
}

function applyPlayerStatus(combat, status, amount) {
  const value = Math.max(0, Math.floor(Number(amount) || 0));
  if (value <= 0) return;
  combat.statuses[status] = (combat.statuses[status] || 0) + value;
  pushFx(combat, 'status', 'player', value, statusName(status));
  pushLog(combat, `You gain ${value} ${statusName(status)}.`);
}

function addPower(combat, id, amount) {
  const value = Math.max(0, Math.floor(Number(amount) || 0));
  if (value <= 0) return;
  const existing = combat.powers.find((power) => power.id === id);
  if (existing) {
    existing.amount += value;
  } else {
    combat.powers.push({ id, name: POWER_NAMES[id] || id, amount: value });
  }
  pushLog(combat, `${POWER_NAMES[id] || id} resonates (${value}).`);
}

function checkCombatEnd(combat) {
  if (combat.over) return true;
  if (combat.enemies.length === 0) return false;
  if (!combat.enemies.every((enemy) => enemy.dead)) return false;

  combat.over = true;
  combat.victory = true;
  combat.phase = 'over';
  pushLog(combat, 'The last enemy falls. Victory.');
  pushFx(combat, 'status', 'player', 0, 'Victory');

  if (!combat.rewardsApplied) {
    combat.rewardsApplied = true;
    for (const id of combat.run.relics) {
      const relic = relicDef(id);
      if (relic && relic.healAfterBattle) healPlayer(combat, relic.healAfterBattle);
    }
  }
  return true;
}

function playerDeath(combat) {
  combat.run.hp = 0;
  combat.run.over = true;
  combat.run.victory = false;
  combat.over = true;
  combat.victory = false;
  combat.phase = 'over';
  pushLog(combat, 'The last Lantern-Keeper goes dark.');
  pushFx(combat, 'status', 'player', 0, 'Defeat');
}

function tickEnemyDot(combat, enemy, status) {
  const value = Math.max(0, enemy.statuses[status] || 0);
  if (value <= 0) return;
  enemy.hp -= value;
  pushFx(combat, 'damage', enemy.uid, value, STATUS_INFO[status].name);
  pushLog(combat, `${enemy.name} suffers ${value} ${STATUS_INFO[status].name}.`);
  enemy.statuses[status] = value - 1;
  if (enemy.hp <= 0) {
    enemy.hp = 0;
    enemy.dead = true;
    enemy.intent = null;
    pushLog(combat, `${enemy.name} is destroyed.`);
    pushFx(combat, 'status', enemy.uid, 0, 'Defeated');
  } else {
    syncBossPhase(combat, enemy);
  }
}

function tickPlayerDot(combat, status) {
  const value = Math.max(0, combat.statuses[status] || 0);
  if (value <= 0) return false;
  combat.run.hp -= value;
  pushFx(combat, 'damage', 'player', value, STATUS_INFO[status].name);
  pushLog(combat, `${STATUS_INFO[status].name} sears you for ${value}.`);
  combat.statuses[status] = value - 1;
  if (combat.run.hp <= 0) {
    playerDeath(combat);
    return true;
  }
  return false;
}

function summonMinion(combat, enemy, intent) {
  const count = Math.max(1, Math.floor(intent.amount || 1));
  let made = 0;
  for (let i = 0; i < count; i += 1) {
    if (livingEnemies(combat).length >= MAX_ENEMIES) break;
    const uid = `e${combat.enemySeq}`;
    combat.enemySeq += 1;
    const minion = makeEnemy(combat, 'lost-light', uid);
    if (!minion) break;
    combat.enemies.push(minion);
    chooseIntent(combat, minion);
    minion.acted = false;
    made += 1;
    pushFx(combat, 'status', minion.uid, 1, 'Summoned');
    pushLog(combat, `${enemy.name} draws a Lost Light out of the dark.`);
  }
  if (made === 0) pushLog(combat, 'The dark is already crowded; nothing answers.');
}

function actEnemy(combat, enemy) {
  const intent = enemy.intent || { kind: 'attack', name: 'Strike', amount: 4, hits: 1 };

  switch (intent.kind) {
    case 'attack':
    case 'special': {
      const hits = Math.max(1, Math.floor(intent.hits || 1));
      if (intent.kind === 'special') {
        pushLog(combat, `${enemy.name} unleashes ${intent.name}!`);
      }
      for (let i = 0; i < hits; i += 1) {
        if (combat.run.hp <= 0) break;
        let damage = Math.max(0, Math.floor(intent.amount || 0) + (enemy.statuses.strength || 0));
        if (enemy.statuses.weak > 0) damage = Math.floor(damage * 0.75);
        damagePlayer(combat, damage, `${enemy.name}'s ${intent.name}`);
      }
      break;
    }
    case 'block': {
      const amount = Math.max(0, Math.floor(intent.amount || 0));
      enemy.block += amount;
      pushFx(combat, 'block', enemy.uid, amount, 'Block');
      pushLog(combat, `${enemy.name} gains ${amount} Block.`);
      break;
    }
    case 'buff': {
      applyEnemyStatus(combat, enemy, intent.status || 'strength', intent.amount || 0);
      break;
    }
    case 'debuff': {
      applyPlayerStatus(combat, intent.status || 'weak', intent.amount || 0);
      break;
    }
    case 'summon': {
      summonMinion(combat, enemy, intent);
      break;
    }
    default: {
      const damage = Math.max(0, Math.floor(intent.amount || 0) + (enemy.statuses.strength || 0));
      damagePlayer(combat, damage, `${enemy.name}'s ${intent.name || 'Strike'}`);
      break;
    }
  }

  // Weak and Vulnerable on an enemy wear off after it acts.
  if (enemy.statuses.weak > 0) enemy.statuses.weak -= 1;
  if (enemy.statuses.vulnerable > 0) enemy.statuses.vulnerable -= 1;
  enemy.acted = true;
}

function applyEffects(combat, def, targetUid) {
  for (const effect of def.effects) {
    switch (effect.kind) {
      case 'damage': {
        const target = combat.enemies.find((enemy) => enemy.uid === targetUid && !enemy.dead);
        if (!target) break;
        const hits = Math.max(1, Math.floor(effect.hits || 1));
        for (let i = 0; i < hits; i += 1) {
          if (target.dead) break;
          damageEnemy(combat, target, effect.amount, effect);
        }
        break;
      }
      case 'damageAll': {
        const hits = Math.max(1, Math.floor(effect.hits || 1));
        for (let i = 0; i < hits; i += 1) {
          const targets = livingEnemies(combat);
          if (targets.length === 0) break;
          for (const target of targets) {
            if (!target.dead) damageEnemy(combat, target, effect.amount, effect);
          }
        }
        break;
      }
      case 'block': {
        gainBlock(combat, effect.amount);
        break;
      }
      case 'draw': {
        const drawn = drawCards(combat, Math.max(0, Math.floor(effect.amount || 0)));
        pushLog(combat, `You draw ${drawn} card${drawn === 1 ? '' : 's'}.`);
        break;
      }
      case 'energy': {
        const amount = Math.max(0, Math.floor(effect.amount || 0));
        combat.energy += amount;
        pushFx(combat, 'energy', 'player', amount, 'Ember');
        pushLog(combat, `You gain ${amount} Ember.`);
        break;
      }
      case 'heal': {
        healPlayer(combat, effect.amount);
        break;
      }
      case 'status': {
        const value = effect.amount || 0;
        const who = effect.who || 'self';
        if (who === 'self') {
          applyPlayerStatus(combat, effect.status, value);
        } else if (who === 'allEnemies') {
          for (const enemy of livingEnemies(combat).slice()) {
            applyEnemyStatus(combat, enemy, effect.status, value);
          }
        } else {
          const target = combat.enemies.find((enemy) => enemy.uid === targetUid && !enemy.dead);
          if (target) applyEnemyStatus(combat, target, effect.status, value);
        }
        break;
      }
      case 'power': {
        addPower(combat, effect.power, effect.amount);
        break;
      }
      default:
        break;
    }
  }
}

export function createCombat(run, enemyIds) {
  const ids = Array.isArray(enemyIds) ? enemyIds : [];
  const combat = {
    run,
    enemies: [],
    hand: [],
    drawPile: [],
    discardPile: [],
    exhaustPile: [],
    energy: 0,
    maxEnergy: BASE_ENERGY,
    turn: 1,
    block: 0,
    statuses: {
      strength: 0,
      dexterity: 0,
      weak: 0,
      vulnerable: 0,
      burn: 0,
      rot: 0,
    },
    powers: [],
    log: [],
    fx: [],
    over: false,
    victory: false,
    phase: 'player',
    enemySeq: 1,
    rewardsApplied: false,
  };

  for (const id of ids) {
    const enemy = makeEnemy(combat, id, `e${combat.enemySeq}`);
    combat.enemySeq += 1;
    if (enemy) combat.enemies.push(enemy);
  }

  combat.drawPile = run.rng.shuffle(
    run.deck.map((card) => ({ uid: card.uid, id: card.id, upgraded: Boolean(card.upgraded) })),
  );

  let extraDraw = 0;
  let extraEnergy = 0;
  for (const id of run.relics) {
    const relic = relicDef(id);
    if (!relic) continue;
    if (relic.combatStartBlock) {
      combat.block += relic.combatStartBlock;
      pushFx(combat, 'block', 'player', relic.combatStartBlock, 'Relic');
    }
    if (relic.strength) combat.statuses.strength += relic.strength;
    if (relic.dexterity) combat.statuses.dexterity += relic.dexterity;
    if (relic.turn1Draw) extraDraw += relic.turn1Draw;
    if (relic.turn1Energy) extraEnergy += relic.turn1Energy;
  }

  combat.energy = combat.maxEnergy + extraEnergy;
  if (combat.block > 0) pushLog(combat, `Your relics grant ${combat.block} Block.`);

  pushLog(combat, 'The emberlight gutters. Battle begins.');
  drawCards(combat, 5 + extraDraw);
  for (const enemy of livingEnemies(combat)) chooseIntent(combat, enemy);

  run.stats.battles += 1;
  if (combat.enemies.some((enemy) => enemy.kind === 'elite')) run.stats.elites += 1;

  return combat;
}

export function playable(combat, cardInstance) {
  if (!combat || !cardInstance) return false;
  if (combat.over || combat.phase !== 'player') return false;
  const def = cardDef(cardInstance.id, Boolean(cardInstance.upgraded));
  return combat.energy >= def.cost;
}

export function playCard(combat, handIndex, targetUid) {
  if (!combat || combat.over || combat.phase !== 'player') {
    return { ok: false, reason: 'It is not your turn.' };
  }
  if (!Number.isInteger(handIndex) || handIndex < 0 || handIndex >= combat.hand.length) {
    return { ok: false, reason: 'There is no card in that slot.' };
  }

  const instance = combat.hand[handIndex];
  const def = cardDef(instance.id, Boolean(instance.upgraded));

  if (combat.energy < def.cost) {
    return { ok: false, reason: 'Not enough Ember.' };
  }

  let targetUidResolved = null;
  if (def.target === 'enemy') {
    const alive = livingEnemies(combat);
    if (alive.length === 0) {
      return { ok: false, reason: 'There is no living enemy.' };
    }
    const requested = targetUid
      ? alive.find((enemy) => enemy.uid === targetUid)
      : null;
    targetUidResolved = (requested || alive[0]).uid;
  }

  combat.energy -= def.cost;
  combat.hand.splice(handIndex, 1);
  combat.run.stats.cardsPlayed += 1;

  pushLog(combat, `You play ${def.name}.`);
  applyEffects(combat, def, targetUidResolved);

  if (def.exhaust) {
    combat.exhaustPile.push(instance);
    pushLog(combat, `${def.name} is exhausted.`);
  } else if (def.type === 'power') {
    pushLog(combat, `${def.name} settles into your lantern.`);
  } else {
    combat.discardPile.push(instance);
  }

  checkCombatEnd(combat);
  return { ok: true };
}

export function endTurn(combat) {
  if (!combat || combat.over || combat.phase !== 'player') {
    return { ok: true };
  }

  const discarded = combat.hand.splice(0, combat.hand.length);
  for (const card of discarded) combat.discardPile.push(card);
  pushLog(combat, 'You end your turn.');

  combat.phase = 'enemy';

  // Snapshot the enemies that act this round; summons arrive afterwards.
  const acting = combat.enemies.filter((enemy) => !enemy.dead);
  for (const enemy of acting) {
    if (enemy.dead) continue;
    if (combat.run.hp <= 0) break;

    // Block from the enemy's previous action expires before it acts again.
    enemy.block = 0;

    tickEnemyDot(combat, enemy, 'burn');
    if (!enemy.dead) tickEnemyDot(combat, enemy, 'rot');
    if (enemy.dead) continue;

    actEnemy(combat, enemy);

    if (combat.run.hp <= 0) break;
  }

  if (combat.run.hp <= 0) {
    playerDeath(combat);
    return { ok: true };
  }

  // Player debuff durations tick after the enemy round, so a debuff applied
  // this round still shapes the coming player turn and the next enemy round.
  if (combat.statuses.weak > 0) combat.statuses.weak -= 1;
  if (combat.statuses.vulnerable > 0) combat.statuses.vulnerable -= 1;

  if (checkCombatEnd(combat)) return { ok: true };

  // ── New player turn ──────────────────────────────────────────────────────
  combat.phase = 'player';
  if (tickPlayerDot(combat, 'burn')) return { ok: true };
  if (tickPlayerDot(combat, 'rot')) return { ok: true };

  combat.block = 0;
  combat.energy = combat.maxEnergy;
  combat.turn += 1;
  combat.run.stats.turns += 1;

  let bonusDraw = 0;

  for (const id of combat.run.relics) {
    const relic = relicDef(id);
    if (relic && relic.turnStartDamageAll) {
      for (const enemy of livingEnemies(combat).slice()) {
        damageEnemy(combat, enemy, relic.turnStartDamageAll, {});
      }
    }
  }

  for (const power of combat.powers) {
    if (power.id === 'emberheart') {
      combat.energy += power.amount;
      pushFx(combat, 'energy', 'player', power.amount, 'Emberheart');
      pushLog(combat, `Emberheart grants ${power.amount} Ember.`);
    } else if (power.id === 'bulwark') {
      gainBlock(combat, power.amount);
    } else if (power.id === 'stormglass') {
      for (const enemy of livingEnemies(combat).slice()) {
        damageEnemy(combat, enemy, power.amount, {});
      }
    } else if (power.id === 'waxseal') {
      bonusDraw += power.amount;
    }
  }

  for (const enemy of livingEnemies(combat)) {
    if (enemy.acted) chooseIntent(combat, enemy);
    else enemy.acted = false;
  }

  drawCards(combat, 5 + bonusDraw);
  pushLog(combat, `Turn ${combat.turn}.`);

  if (checkCombatEnd(combat)) return { ok: true };

  return { ok: true };
}
