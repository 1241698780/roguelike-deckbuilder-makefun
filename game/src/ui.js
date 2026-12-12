// EMBERFALL — all screen markup. Pure functions, no side effects except showFx.
import {
  CARDS,
  ENEMIES,
  RELICS,
  STARTER_DECK,
  STATUS_INFO,
  cardDef,
  relicDef,
} from './data.js';
import { playable } from './combat.js';
import { runSummary } from './state.js';
import {
  cardMotif,
  enemyArt,
  eventArt,
  keeperArt,
  relicIcon,
  uiIcon,
} from './art.js';

const esc = (value) =>
  String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
const titleCase = (s) => String(s || '').replace(/(^|[- ])\w/g, (m) => m.toUpperCase());

const LOCATION = {
  battle: 'The Drowned Stair',
  elite: 'A Guttering Threshold',
  boss: 'The Court of the Drowned Sun',
  shop: 'The Salt-Market',
  rest: 'The Last Warm Hearth',
  event: 'An Unmarked Landing',
  treasure: 'The Silted Vault',
  map: 'The Descent',
  title: 'The Edge of the Abyss',
};

function hpPercent(value, max) {
  if (!max || max <= 0) return 0;
  return clamp(Math.round((value / max) * 100), 0, 100);
}

function hpBar(current, max, extra = '') {
  const hp = Math.max(0, Number(current) || 0);
  const top = Math.max(1, Number(max) || 1);
  return `<div class="hp-bar ${extra}" role="meter" aria-valuemin="0" aria-valuemax="${top}" aria-valuenow="${hp}">
    <span class="hp-track"><span class="hp-fill" style="width:${hpPercent(hp, top)}%"></span></span>
    <span class="hp-text">${hp} / ${top}</span>
  </div>`;
}

function statusChips(statuses) {
  if (!statuses) return '';
  const chips = Object.entries(statuses)
    .filter(([, value]) => Number(value) !== 0 && value !== false && value != null)
    .map(([key, value]) => {
      const info = STATUS_INFO[key] || { name: titleCase(key), icon: key, desc: '' };
      return `<span class="status-chip" title="${esc(info.desc || info.name)}">${uiIcon(info.icon || key)}<b>${esc(info.name)}</b><span>${esc(value)}</span></span>`;
    })
    .join('');
  return chips ? `<div class="status-row">${chips}</div>` : '';
}

function blockChip(block) {
  return Number(block) > 0
    ? `<span class="block-chip" title="Block absorbs incoming damage">${uiIcon('block')}<b>${block}</b></span>`
    : '';
}

function topbar(game, location) {
  const run = game.run;
  if (!run) return '';
  const floor = Number(run.floor) || 0;
  const hp = Math.max(0, Number(run.hp) || 0);
  const maxHp = Math.max(1, Number(run.maxHp) || 1);
  return `<header class="topbar">
    <div class="brand">
      <span class="brand-mark">${cardMotif('lantern')}</span>
      <span>EMBERFALL</span>
    </div>
    <div class="depth-label">DEPTH <b>${clamp(floor + 1, 1, 14)}</b><span> / 14</span></div>
    <div class="location-label">${esc(location || LOCATION.map)}</div>
    <div class="topbar-stats">
      <div class="stat-pill hp-pill">
        ${uiIcon('heart')}
        ${hpBar(hp, maxHp)}
      </div>
      <span class="stat-pill gold-text" title="Gold">${uiIcon('coin')}<b>${run.gold ?? 0}</b></span>
      <button class="stat-pill deck-pill" data-action="deck" title="View deck (D)" aria-label="View deck">
        ${uiIcon('deck')}<b>${run.deck ? run.deck.length : 0}</b>
      </button>
      <button class="icon-btn" data-action="mute" title="${game.muted ? 'Unmute' : 'Mute'} (M)" aria-label="${game.muted ? 'Unmute' : 'Mute'}">${uiIcon(game.muted ? 'mute' : 'sound')}</button>
      <button class="icon-btn" data-action="help" title="How to play (H)" aria-label="How to play">${uiIcon('help')}</button>
    </div>
  </header>`;
}

function miniCard(card) {
  const def = cardDef(card.id, card.upgraded);
  return `<span class="mini-card rarity-${esc(def.rarity)} ${card.upgraded ? 'is-upgraded' : ''}">
    <span class="mini-cost">${esc(def.cost)}</span>
    <span class="mini-name">${esc(def.name)}${card.upgraded ? '+' : ''}</span>
    <span class="mini-art">${cardMotif(def.motif)}</span>
    <span class="mini-type">${esc(def.type)}</span>
  </span>`;
}

function cardMarkup(card, opts = {}) {
  const def = cardDef(card.id, card.upgraded);
  const tag = opts.tag || 'button';
  const attrs = opts.attrs || '';
  const classes = [
    'card',
    `rarity-${def.rarity}`,
    card.upgraded ? 'is-upgraded' : '',
    opts.selected ? 'is-selected' : '',
    opts.playable === true ? 'is-playable' : '',
    opts.playable === false ? 'is-unplayable' : '',
    opts.extraClass || '',
  ]
    .filter(Boolean)
    .join(' ');
  const style = opts.style ? ` style="${opts.style}"` : '';
  return `<${tag} class="${classes}" ${attrs}${style}>
    <span class="card-cost">${esc(def.cost)}</span>
    <span class="card-name">${esc(def.name)}${card.upgraded ? '<span class="upgrade-mark">+</span>' : ''}</span>
    <span class="card-art">${cardMotif(def.motif)}</span>
    <span class="card-type">${esc(def.type)}${def.target === 'all' ? ' · all' : ''}</span>
    <span class="card-text">${esc(def.text)}</span>
    <span class="card-rarity">${esc(def.rarity)}</span>
  </${tag}>`;
}

function starterPreview() {
  const counts = new Map();
  STARTER_DECK.forEach((id) => counts.set(id, (counts.get(id) || 0) + 1));
  return [...counts.entries()]
    .map(([id, count]) => {
      const def = cardDef(id, false);
      return `<div class="starter-slot">
        ${miniCard({ id, upgraded: false })}
        <span class="starter-count">×${count}</span>
        <span class="starter-type">${esc(def.type)}</span>
      </div>`;
    })
    .join('');
}

function titleScreen(game) {
  return `<main class="screen title-screen">
    <div class="title-hero">
      <div class="title-copy">
        <div class="title-eyebrow"><span></span>THE LAST LANTERN-KEEPER · DESCENT XIV<span></span></div>
        <h1 class="title-name">EMBER<span>FALL</span></h1>
        <p class="title-sub">A Lantern-Keeper's Descent</p>
        <p class="title-blurb">Fourteen floors below the drowned world, something old still burns. Carry the last lantern down. Spend its embers. Do not let the dark take the light.</p>
        <div class="title-actions">
          <button class="btn btn-primary" data-action="start">${uiIcon('arrow')} Start Run</button>
          <button class="btn btn-ghost" data-action="help">${uiIcon('help')} How to Play</button>
        </div>
        <button class="seed-pill" data-action="seed-reroll" title="Click to reroll the seed">
          <span>SEED</span><code>${esc(game.seed)}</code><span class="seed-reroll">↻</span>
        </button>
        <div class="title-stats">
          <div class="title-stat"><span class="title-stat-num">${CARDS.length}</span><span class="title-stat-label">Cards</span></div>
          <div class="title-stat"><span class="title-stat-num">${ENEMIES.length}</span><span class="title-stat-label">Foes</span></div>
          <div class="title-stat"><span class="title-stat-num">14</span><span class="title-stat-label">Floors</span></div>
          <div class="title-stat"><span class="title-stat-num">${RELICS.length}</span><span class="title-stat-label">Relics</span></div>
        </div>
      </div>
      <figure class="keeper-frame">
        ${keeperArt()}
        <figcaption class="keeper-caption"><b>The Lantern-Keeper</b><span>Last bearer of the ember. The abyss knows their name.</span></figcaption>
      </figure>
    </div>
    <div class="title-panels">
      <section class="panel starter-deck-panel">
        <h2 class="panel-title">THE LAST LANTERN'S DECK</h2>
        <div class="starter-deck">${starterPreview()}</div>
        <p class="empty-note">Strike with ember. Guard with tide. Every card you find is a choice about what you are willing to burn.</p>
      </section>
      <section class="panel howto-panel">
        <h2 class="panel-title">HOW TO DESCEND</h2>
        <div class="howto-grid">
          <div class="howto-item"><b>01 · Spend Ember</b><span>Each turn grants three Ember. Cards cost Ember; unused Ember does not carry over.</span></div>
          <div class="howto-item"><b>02 · Read Intents</b><span>Enemy badges show exactly what comes next. Block the blow, or make it miss.</span></div>
          <div class="howto-item"><b>03 · Build a Deck</b><span>Take rewards, buy relics, and remove dead weight. Small decks draw their answers.</span></div>
          <div class="howto-item"><b>04 · Choose the Route</b><span>Rest, treasure, shops and strange lights wait between you and the Drowned Sun.</span></div>
        </div>
      </section>
    </div>
    <p class="controls-hint"><span class="kbd">ENTER</span> begin <span class="kbd">1–9</span> play card <span class="kbd">E</span> end turn <span class="kbd">D</span> deck <span class="kbd">H</span> help <span class="kbd">M</span> mute</p>
  </main>`;
}

function positionNodes(run) {
  const nodes = run.map?.nodes || [];
  const maxFloor = Math.max(1, ...nodes.map((n) => Number(n.floor) || 0));
  const byFloor = new Map();
  nodes.forEach((node) => {
    const f = Number(node.floor) || 0;
    if (!byFloor.has(f)) byFloor.set(f, []);
    byFloor.get(f).push(node);
  });
  const pos = new Map();
  byFloor.forEach((row) => {
    const sorted = row.slice().sort((a, b) => (Number(a.col) || 0) - (Number(b.col) || 0));
    sorted.forEach((node, index) => {
      // Spread every floor across the full map width so lanes read as a path,
      // not as narrow vertical columns. A lone node (the boss) sits centred.
      const wobble = sorted.length === 1 ? 0 : Math.sin((Number(node.floor) || 0) * 1.9 + index * 0.7) * 4.5;
      const baseX = sorted.length === 1 ? 50 : 8 + (index / (sorted.length - 1)) * 84;
      const x = clamp(baseX + wobble, 5.5, 94.5);
      const y = 95 - ((Number(node.floor) || 0) / maxFloor) * 90;
      pos.set(node.id, { x, y });
    });
  });
  return pos;
}

function mapScreen(game) {
  const run = game.run;
  const nodes = run.map?.nodes || [];
  const pos = positionNodes(run);
  const nodeById = new Map(nodes.map((node) => [node.id, node]));
  const links = [];
  nodes.forEach((node) => {
    const from = pos.get(node.id);
    if (!from) return;
    (node.links || []).forEach((toId) => {
      const to = pos.get(toId);
      const target = nodeById.get(toId);
      if (!to || !target) return;
      const visited = node.visited && target.visited;
      const open = node.visited && target.available && !target.visited;
      const classes = ['map-link', visited ? 'map-link-visited' : '', open ? 'map-link-open' : '']
        .filter(Boolean)
        .join(' ');
      links.push(`<line class="${classes}" x1="${from.x.toFixed(2)}" y1="${from.y.toFixed(2)}" x2="${to.x.toFixed(2)}" y2="${to.y.toFixed(2)}" vector-effect="non-scaling-stroke"/>`);
    });
  });
  const nodeMarkup = nodes
    .map((node) => {
      const p = pos.get(node.id);
      if (!p) return '';
      const stateClass = node.visited ? 'is-visited' : node.available ? 'is-available' : 'is-locked';
      const icon = uiIcon(node.type === 'battle' ? 'battle' : node.type);
      return `<button class="map-node node-${esc(node.type)} ${stateClass}" style="left:${p.x.toFixed(2)}%;top:${p.y.toFixed(2)}%" data-action="node" data-id="${esc(node.id)}" aria-label="${esc(titleCase(node.type))} at depth ${node.floor + 1}" title="${esc(titleCase(node.type))} · depth ${node.floor + 1}" ${node.available ? '' : 'aria-disabled="true"'}>
        <span class="node-icon">${icon}</span>
      </button>`;
    })
    .join('');
  const relics = (run.relics || [])
    .map((id) => {
      const def = relicDef(id);
      return `<span class="relic-chip" title="${esc(def.text)}">${relicIcon(def.icon)}<b>${esc(def.name)}</b></span>`;
    })
    .join('');
  const upgraded = (run.deck || []).filter((c) => c.upgraded).length;
  const legend = [
    ['battle', 'Battle'],
    ['elite', 'Elite'],
    ['shop', 'Shop'],
    ['rest', 'Rest'],
    ['event', 'Event'],
    ['treasure', 'Treasure'],
    ['boss', 'Boss'],
  ]
    .map(([type, name]) => `<span class="legend-item legend-${type}">${uiIcon(type)}${name}</span>`)
    .join('');
  return `<main class="screen map-screen">
    ${topbar(game, LOCATION.map)}
    <header class="map-head">
      <div>
        <h1 class="map-title">DESCEND THE ABYSS</h1>
        <p class="map-sub">Every landing is a promise. Every promise has teeth.</p>
      </div>
      <div class="map-legend">${legend}</div>
    </header>
    <div class="map-layout">
      <div class="map-wrap">
        <svg class="map-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${links.join('')}</svg>
        ${nodeMarkup}
      </div>
      <aside class="side-panel">
        <h2 class="panel-title">THE LONG DARK</h2>
        <div class="relic-row">${relics || '<p class="empty-note">No relics yet. The abyss is generous only once.</p>'}</div>
        <div class="deck-summary">
          <div><span class="deck-summary-label">Deck</span><b>${run.deck?.length || 0}</b></div>
          <div><span class="deck-summary-label">Upgraded</span><b>${upgraded}</b></div>
          <div><span class="deck-summary-label">Vitality</span><b class="hp-text">${run.hp} / ${run.maxHp}</b></div>
          <div><span class="deck-summary-label">Gold</span><b class="gold-text">${run.gold}</b></div>
          <div><span class="deck-summary-label">Depth</span><b>${clamp((run.floor || 0) + 1, 1, 14)} / 14</b></div>
        </div>
        <button class="btn btn-ghost" data-action="deck">${uiIcon('deck')} Inspect Deck</button>
        <p class="empty-note">Available landings pulse with lantern-light. Visited landings stay ember-warm behind you.</p>
      </aside>
    </div>
  </main>`;
}

function currentNodeType(run) {
  const node = run?.map?.nodes?.find((n) => n.id === run.currentNodeId);
  return node?.type || 'battle';
}

function intentBadge(intent) {
  if (!intent) return '';
  const rawKind = String(intent.kind || 'special').toLowerCase();
  const kind = ['attack', 'block', 'defend', 'buff', 'debuff', 'summon', 'special'].includes(rawKind)
    ? rawKind === 'defend'
      ? 'block'
      : rawKind
    : 'special';
  const icons = {
    attack: 'battle',
    block: 'block',
    buff: 'strength',
    debuff: 'weak',
    summon: 'event',
    special: 'elite',
  };
  const amount = intent.amount != null ? `${esc(intent.amount)}` : '';
  const hits = Number(intent.hits) > 1 ? `<small>×${esc(intent.hits)}</small>` : '';
  return `<div class="intent-badge intent-${kind}" title="${esc(intent.name || intent.kind)}">
    <span class="intent-icon">${uiIcon(icons[kind])}</span>
    ${amount ? `<b class="intent-amount">${amount}${hits}</b>` : ''}
    <span class="intent-name">${esc(intent.name || titleCase(kind))}</span>
  </div>`;
}

function logText(entry) {
  if (entry == null) return '';
  if (typeof entry === 'string') return entry;
  if (typeof entry === 'object') return entry.text || entry.message || entry.label || '';
  return String(entry);
}

function combatScreen(game) {
  const combat = game.combat;
  if (!combat) return mapScreen(game);
  const run = game.run;
  const hp = combat.hp ?? combat.run?.hp ?? run.hp;
  const maxHp = combat.maxHp ?? combat.run?.maxHp ?? run.maxHp;
  const selectedCard = (combat.hand || []).find((c) => c.uid === game.selectedUid);
  let selectedDef = null;
  if (selectedCard) selectedDef = cardDef(selectedCard.id, selectedCard.upgraded);
  const targetMode = Boolean(selectedDef && selectedDef.target === 'enemy');
  const enemies = combat.enemies || [];
  const hand = combat.hand || [];
  const logs = (combat.log || []).map(logText).filter(Boolean).slice(-4);
  const nodeType = currentNodeType(run);
  const location = LOCATION[nodeType] || LOCATION.battle;
  const handSize = hand.length;
  const cardWidth = handSize <= 5 ? 150 : handSize === 6 ? 142 : 134;
  const spacing = handSize <= 1 ? cardWidth : Math.min(cardWidth - 24, (660 - cardWidth) / (handSize - 1));
  const overlap = Math.max(20, cardWidth - spacing);

  const enemyMarkup = enemies
    .map((enemy) => {
      const targetable = targetMode && !enemy.dead;
      const artId = enemy.art || enemy.id;
      return `<div class="enemy ${enemy.dead ? 'is-dead' : ''} ${targetable ? 'is-targetable' : ''} ${enemy.kind ? `enemy-${esc(enemy.kind)}` : ''}" data-action="enemy" data-uid="${esc(enemy.uid)}" data-fx-target="${esc(enemy.uid)}" role="button" tabindex="${enemy.dead ? -1 : 0}" aria-label="${esc(enemy.name)}${enemy.dead ? ', defeated' : ''}">
        ${enemy.dead ? '' : intentBadge(enemy.intent)}
        <div class="enemy-art">${enemyArt(artId)}</div>
        <div class="enemy-panel">
          <div class="name-row"><strong class="enemy-name">${esc(enemy.name)}</strong>${blockChip(enemy.block)}</div>
          <div class="enemy-hp">${hpBar(enemy.hp, enemy.maxHp)}</div>
          ${statusChips(enemy.statuses)}
        </div>
      </div>`;
    })
    .join('');

  const cards = hand
    .map((card, index) => {
      const isSelected = card.uid === game.selectedUid;
      let canPlay = false;
      try {
        canPlay = Boolean(playable(combat, card));
      } catch {
        canPlay = false;
      }
      const n = hand.length;
      const mid = (n - 1) / 2;
      const rot = Math.max(-12, Math.min(12, (index - mid) * (n > 6 ? 2.4 : 3.8)));
      const lift = isSelected ? -36 : Math.abs(index - mid) * 1.5;
      return cardMarkup(card, {
        attrs: `data-action="card" data-index="${index}" data-uid="${esc(card.uid)}" aria-label="${esc(cardDef(card.id, card.upgraded).name)}"`,
        playable: canPlay,
        selected: isSelected,
        style: `--rot:${rot.toFixed(2)}deg;--lift:${lift.toFixed(1)}px;z-index:${isSelected ? hand.length + 10 : index + 1}`,
      });
    })
    .join('');

  return `<main class="screen combat-screen">
    ${topbar(game, location)}
    <header class="combat-head">
      <div class="turn-banner"><span>TURN</span><b>${esc(combat.turn)}</b><em>${esc(combat.phase || 'YOUR MOVE')}</em></div>
      <div class="combat-log">
        ${logs.length ? logs.map((line) => `<p>${esc(line)}</p>`).join('') : '<p>The lantern gutters. The dark leans closer.</p>'}
      </div>
    </header>
    <section class="arena">
      <div class="player-side" data-fx-target="player">
        <div class="keeper-art">${keeperArt()}</div>
        <div class="player-panel">
          <div class="name-row">
            <strong>The Lantern-Keeper</strong>
            ${blockChip(combat.block)}
          </div>
          <div class="enemy-hp">${hpBar(hp, maxHp)}</div>
          ${statusChips(combat.statuses)}
        </div>
      </div>
      <div class="enemy-side">
        ${enemyMarkup || '<p class="empty-note">Only ash remains.</p>'}
      </div>
    </section>
    <section class="hand-zone">
      <div class="energy-orb" title="Ember remaining">
        ${uiIcon('energy')}
        <span class="energy-num">${esc(combat.energy)}<small>/${esc(combat.maxEnergy)}</small></span>
      </div>
      <div class="pile pile-draw" title="Draw pile">
        ${uiIcon('draw')}<span class="pile-count">${(combat.drawPile || []).length}</span><span class="pile-label">Draw</span>
      </div>
      <div class="hand" style="--hand-size:${hand.length};--card-w:${cardWidth}px;--overlap:${overlap.toFixed(1)}px">
        ${cards || '<p class="empty-note">The hand is empty. End the turn and trust the lantern.</p>'}
      </div>
      <div class="pile pile-discard" title="Discard pile">
        ${uiIcon('discard')}<span class="pile-count">${(combat.discardPile || []).length}</span><span class="pile-label">Discard</span>
      </div>
      <div class="pile pile-exhaust" title="Exhausted cards">
        ${uiIcon('exhaust')}<span class="pile-count">${(combat.exhaustPile || []).length}</span><span class="pile-label">Exhaust</span>
      </div>
      <button class="btn btn-primary end-turn-btn" data-action="end-turn">End Turn <span class="kbd">E</span></button>
    </section>
    ${targetMode ? `<p class="target-hint">Choose a foe for <b>${esc(selectedDef.name)}</b>.</p>` : ''}
  </main>`;
}

function rewardCardMarkup(id, index) {
  const card = { uid: `reward-${index}`, id, upgraded: false };
  return `<button class="reward-card-wrap" data-action="reward-card" data-id="${esc(id)}" aria-label="Take ${esc(cardDef(id, false).name)}">
    ${cardMarkup(card, { tag: 'span', extraClass: 'reward-card' })}
  </button>`;
}

function rewardScreen(game) {
  const reward = game.reward || { cards: [], gold: 0, relicId: null };
  const relic = reward.relicId ? relicDef(reward.relicId) : null;
  return `<main class="screen choice-screen reward-screen">
    ${topbar(game, 'The Dark Yields')}
    <header class="choice-head">
      <span class="choice-kicker">VICTORY · THE LANTERN HOLDS</span>
      <h1 class="choice-title">THE DARK YIELDS</h1>
      <p class="choice-sub">Take one ember from the wreckage. Leave the rest to the water.</p>
    </header>
    <div class="gold-banner">${uiIcon('coin')} <b>+${esc(reward.gold || 0)}</b> <span>gold recovered</span></div>
    ${relic ? `<div class="relic-banner">${relicIcon(relic.icon)}<div><b>${esc(relic.name)}</b><span>${esc(relic.text)}</span></div></div>` : ''}
    <div class="reward-cards">${(reward.cards || []).map(rewardCardMarkup).join('')}</div>
    <button class="btn btn-ghost skip-btn" data-action="reward-skip">${uiIcon('arrow')} Leave them to the deep</button>
  </main>`;
}

function shopCardMarkup(item, index, run) {
  const def = cardDef(item.id, false);
  const affordable = run.gold >= item.price;
  const state = [item.sold ? 'is-sold' : '', !item.sold && !affordable ? 'is-unaffordable' : ''].filter(Boolean).join(' ');
  return `<button class="shop-item ${state}" data-action="shop-card" data-index="${index}" aria-label="${esc(def.name)} for ${esc(item.price)} gold">
    ${cardMarkup({ uid: `shop-${index}`, id: item.id, upgraded: false }, { tag: 'span' })}
    <span class="price-tag">${uiIcon('coin')}${item.sold ? 'SOLD' : esc(item.price)}</span>
  </button>`;
}

function shopScreen(game) {
  const run = game.run;
  const stock = game.shop || { cards: [], relic: null, removePrice: run.removeCost || 50 };
  const relic = stock.relic ? relicDef(stock.relic.id) : null;
  const removePrice = stock.removePrice ?? run.removeCost ?? 50;
  const canRemove = run.gold >= removePrice && (run.deck || []).length > 1;
  return `<main class="screen choice-screen shop-screen">
    ${topbar(game, LOCATION.shop)}
    <header class="choice-head">
      <span class="choice-kicker">THE SALT-MARKET · DEPTH ${clamp((run.floor || 0) + 1, 1, 14)}</span>
      <h1 class="choice-title">BUY WHAT THE TIDE LEFT</h1>
      <p class="choice-sub">A relic, a sharper edge, or one less mistake in your deck. The merchant accepts gold and nothing else.</p>
    </header>
    <div class="gold-banner">${uiIcon('coin')} <b>${run.gold}</b> <span>gold in your purse</span></div>
    <div class="shop-grid">
      ${(stock.cards || []).length ? stock.cards.map((item, i) => shopCardMarkup(item, i, run)).join('') : '<p class="empty-note">The card racks have been picked clean.</p>'}
      ${relic ? `<button class="shop-item relic-shop-item ${stock.relic.sold ? 'is-sold' : run.gold < stock.relic.price ? 'is-unaffordable' : ''}" data-action="shop-relic" aria-label="${esc(relic.name)} for ${esc(stock.relic.price)} gold">
        <span class="relic-icon">${relicIcon(relic.icon)}</span>
        <span class="relic-copy"><b>${esc(relic.name)}</b><span>${esc(relic.text)}</span></span>
        <span class="price-tag">${uiIcon('coin')}${stock.relic.sold ? 'SOLD' : esc(stock.relic.price)}</span>
      </button>` : '<p class="empty-note">No relic surfaced today.</p>'}
      <button class="shop-item remove-service ${canRemove ? '' : 'is-unaffordable'}" data-action="shop-remove" ${canRemove ? '' : 'disabled'} aria-label="Remove a card for ${removePrice} gold">
        <span class="service-icon">${uiIcon('discard')}</span>
        <span class="service-copy"><b>Feed a card to the tide</b><span>Permanently remove one card from your deck. The water remembers.</span></span>
        <span class="price-tag">${uiIcon('coin')}${removePrice}</span>
      </button>
    </div>
    <button class="btn btn-ghost leave-btn" data-action="shop-leave">${uiIcon('arrow')} Leave the market</button>
    ${game.removeMode ? deckPickerOverlay(game, 'remove-card', 'FEED A CARD TO THE TIDE', 'Choose one card to remove. This cannot be undone.') : ''}
  </main>`;
}

function restScreen(game) {
  const run = game.run;
  const healAmount = Math.max(1, Math.ceil(run.maxHp * 0.3));
  const unupgraded = (run.deck || []).filter((c) => !c.upgraded);
  return `<main class="screen choice-screen rest-screen">
    ${topbar(game, LOCATION.rest)}
    <header class="choice-head">
      <span class="choice-kicker">THE LAST WARM HEARTH</span>
      <h1 class="choice-title">A MOMENT OF WARMTH</h1>
      <p class="choice-sub">The abyss cannot reach this small circle of emberlight. Heal, or make a card remember what it is for.</p>
    </header>
    <div class="rest-options">
      <button class="rest-option" data-action="rest-heal">
        <span class="rest-icon">${uiIcon('heart')}</span>
        <b>Mend the Keeper</b>
        <span>Restore <strong>${healAmount} vitality</strong> (30% of maximum).</span>
        <small>${run.hp} / ${run.maxHp} now</small>
      </button>
      <button class="rest-option" data-action="rest-upgrade">
        <span class="rest-icon">${uiIcon('elite')}</span>
        <b>Temper a Card</b>
        <span>Upgrade one card for the road ahead.</span>
        <small>${unupgraded.length} card${unupgraded.length === 1 ? '' : 's'} can still be tempered</small>
      </button>
    </div>
    ${game.restMode === 'upgrade'
      ? `<section class="panel rest-upgrade-panel">
          <div class="overlay-head"><div><h2 class="panel-title">CHOOSE A CARD TO TEMPER</h2><p class="empty-note">Upgrades are permanent for this run.</p></div><button class="close-btn" data-action="close-overlay" aria-label="Cancel">${uiIcon('close')}</button></div>
          <div class="deck-grid">
            ${unupgraded.length
              ? unupgraded.map((card) => `<button class="deck-pick" data-action="upgrade-card" data-uid="${esc(card.uid)}" aria-label="Upgrade ${esc(cardDef(card.id, card.upgraded).name)}">${miniCard(card)}</button>`).join('')
              : '<p class="empty-note">Every card already shines. Take the warmth instead.</p>'}
          </div>
        </section>`
      : ''}
  </main>`;
}

function eventScreen(game) {
  const event = game.event;
  if (!event) return mapScreen(game);
  const def = event.def;
  return `<main class="screen choice-screen event-screen">
    ${topbar(game, LOCATION.event)}
    <div class="event-art">${eventArt(def.art || 'shrine')}</div>
    <header class="choice-head">
      <span class="choice-kicker">AN UNMARKED LANDING</span>
      <h1 class="choice-title">${esc(def.name)}</h1>
      <p class="choice-sub event-text">${esc(def.text)}</p>
    </header>
    ${event.result
      ? `<div class="result-banner">${esc(event.result)}</div><button class="btn btn-primary" data-action="event-continue">${uiIcon('arrow')} Continue the descent</button>`
      : `<div class="event-choices">${(def.choices || []).map((choice, i) => `<button class="event-choice" data-action="event-choice" data-index="${i}"><b>${esc(choice.label)}</b><span>${esc(choice.detail)}</span></button>`).join('')}</div>`}
  </main>`;
}

function treasureScreen(game) {
  const treasure = game.treasure || { gold: 0, relicId: null };
  const relic = treasure.relicId ? relicDef(treasure.relicId) : null;
  return `<main class="screen choice-screen treasure-screen">
    ${topbar(game, LOCATION.treasure)}
    <div class="event-art treasure-art">${eventArt('door')}</div>
    <header class="choice-head">
      <span class="choice-kicker">THE SILTED VAULT</span>
      <h1 class="choice-title">A CHEST, STILL WARM</h1>
      <p class="choice-sub">Someone closed this lid a long time ago. The ember inside has not forgiven them.</p>
    </header>
    <div class="gold-banner">${uiIcon('coin')} <b>+${esc(treasure.gold || 0)}</b> <span>gold found</span></div>
    ${relic ? `<div class="relic-banner">${relicIcon(relic.icon)}<div><b>${esc(relic.name)}</b><span>${esc(relic.text)}</span></div></div>` : '<p class="empty-note">No relic — only old silt and a folded prayer.</p>'}
    <button class="btn btn-primary" data-action="treasure-claim">${uiIcon('treasure')} Claim what remains</button>
  </main>`;
}

function endScreen(game, victory) {
  const run = game.run;
  let summary;
  try {
    summary = runSummary(run);
  } catch {
    summary = {
      depth: run?.floor || 0,
      battles: run?.stats?.battles || 0,
      turns: run?.stats?.turns || 0,
      deckSize: run?.deck?.length || 0,
      relics: run?.relics?.length || 0,
      gold: run?.gold || 0,
      seconds: 0,
    };
  }
  const seconds = Math.max(0, Number(summary.seconds) || 0);
  const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  const relicCount = Array.isArray(summary.relics) ? summary.relics.length : Number(summary.relics) || 0;
  const items = [
    ['Depth', `${clamp(Number(summary.depth) || 0, 0, 14)} / 14`],
    ['Battles', summary.battles ?? 0],
    ['Turns', summary.turns ?? 0],
    ['Deck', summary.deckSize ?? 0],
    ['Relics', relicCount],
    ['Gold', summary.gold ?? 0],
    ['Time', time],
  ];
  return `<main class="screen choice-screen end-screen ${victory ? 'victory-screen' : 'defeat-screen'}">
    ${topbar(game, victory ? 'The Drowned Sun' : 'The Edge of the Abyss')}
    <div class="end-mark">${victory ? relicIcon('sun') : cardMotif('lantern')}</div>
    <header class="choice-head">
      <span class="choice-kicker">${victory ? 'THE DESCENT ENDS · THE LIGHT ENDURES' : 'THE DESCENT ENDS · THE LANTERN IS DARK'}</span>
      <h1 class="choice-title">${victory ? 'THE DROWNED SUN IS DARKENED' : 'THE LANTERN GOES OUT'}</h1>
      <p class="choice-sub">${victory
        ? 'Far above, the last ember rises through black water like a second dawn. The abyss is quiet. For now.'
        : 'The dark closes over the wick. Somewhere above, a door no one will open waits for another keeper.'}</p>
    </header>
    <div class="summary-grid">
      ${items.map(([label, value]) => `<div class="summary-item"><span>${esc(label)}</span><b>${esc(value)}</b></div>`).join('')}
    </div>
    <button class="btn btn-primary" data-action="restart">${uiIcon('arrow')} Descend Again</button>
  </main>`;
}

function deckPickerOverlay(game, action, title, note) {
  const run = game.run;
  return `<div class="overlay">
    <section class="overlay-card" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      <div class="overlay-head">
        <div><h2 class="panel-title">${esc(title)}</h2><p class="empty-note">${esc(note)}</p></div>
        <button class="close-btn" data-action="close-overlay" aria-label="Close">${uiIcon('close')}</button>
      </div>
      <div class="deck-grid">
        ${(run.deck || []).map((card) => `<button class="deck-pick" data-action="${esc(action)}" data-uid="${esc(card.uid)}" aria-label="${esc(cardDef(card.id, card.upgraded).name)}">${miniCard(card)}</button>`).join('')}
      </div>
    </section>
  </div>`;
}

function deckOverlay(game) {
  const run = game.run;
  return `<div class="overlay">
    <section class="overlay-card" role="dialog" aria-modal="true" aria-label="Your deck">
      <div class="overlay-head">
        <div><h2 class="panel-title">THE KEEPER'S DECK</h2><p class="empty-note">${run.deck?.length || 0} cards · ${(run.deck || []).filter((c) => c.upgraded).length} tempered</p></div>
        <button class="close-btn" data-action="close-overlay" aria-label="Close deck">${uiIcon('close')}</button>
      </div>
      <div class="deck-grid">
        ${(run.deck || []).map((card) => `<div class="deck-slot">${miniCard(card)}</div>`).join('')}
      </div>
    </section>
  </div>`;
}

function helpOverlay() {
  const statuses = Object.entries(STATUS_INFO)
    .map(([key, info]) => `<div class="howto-item"><b>${uiIcon(info.icon || key)} ${esc(info.name)}</b><span>${esc(info.desc)}</span></div>`)
    .join('');
  return `<div class="overlay">
    <section class="overlay-card help-overlay-card" role="dialog" aria-modal="true" aria-label="How to play">
      <div class="overlay-head">
        <div><h2 class="panel-title">HOW TO DESCEND</h2><p class="empty-note">A compact field guide for the last keeper.</p></div>
        <button class="close-btn" data-action="close-overlay" aria-label="Close help">${uiIcon('close')}</button>
      </div>
      <div class="help-body">
        <div class="howto-grid">
          <div class="howto-item"><b>Spend Ember</b><span>You begin each turn with 3 Ember. Cards cost Ember, and any unspent Ember is lost when you end the turn.</span></div>
          <div class="howto-item"><b>Read Intents</b><span>Every enemy shows its next move above its head. Attack values already include strength and weakness.</span></div>
          <div class="howto-item"><b>Build a Deck</b><span>Take one card after each victory, buy from markets, and remove cards that no longer serve the lantern.</span></div>
          <div class="howto-item"><b>Choose the Route</b><span>Only pulsing landings can be visited. The boss waits at the top of the drowned stair.</span></div>
        </div>
        <h3 class="panel-title">STATUS &amp; AILMENTS</h3>
        <div class="howto-grid status-help-grid">${statuses}</div>
        <h3 class="panel-title">CONTROLS</h3>
        <p class="controls-hint"><span class="kbd">1–9</span> play or select card <span class="kbd">E</span> / <span class="kbd">SPACE</span> end turn <span class="kbd">ESC</span> cancel <span class="kbd">D</span> deck <span class="kbd">H</span> help <span class="kbd">M</span> mute</p>
      </div>
    </section>
  </div>`;
}

export function renderApp(game) {
  const app = document.getElementById('app');
  if (!app) return;
  let screen = titleScreen(game);
  if (game.screen === 'map') screen = mapScreen(game);
  else if (game.screen === 'combat') screen = combatScreen(game);
  else if (game.screen === 'reward') screen = rewardScreen(game);
  else if (game.screen === 'shop') screen = shopScreen(game);
  else if (game.screen === 'rest') screen = restScreen(game);
  else if (game.screen === 'event') screen = eventScreen(game);
  else if (game.screen === 'treasure') screen = treasureScreen(game);
  else if (game.screen === 'victory') screen = endScreen(game, true);
  else if (game.screen === 'defeat') screen = endScreen(game, false);

  let overlay = '';
  if (game.overlay === 'deck') overlay = deckOverlay(game);
  else if (game.overlay === 'help') overlay = helpOverlay();

  const toast = game.message ? `<div class="message-toast" role="status" aria-live="polite">${esc(game.message)}</div>` : '';

  app.innerHTML = `<div class="app-shell ${game.shot ? 'is-shot' : ''}">
    ${screen}
    ${overlay}
    ${toast}
    <div class="fx-layer" id="fx-layer" aria-hidden="true"></div>
  </div>`;
}

export function showFx(fxList) {
  const layer = document.getElementById('fx-layer');
  if (!layer || !Array.isArray(fxList)) return;
  const layerRect = layer.getBoundingClientRect();
  fxList.forEach((fx, index) => {
    if (!fx) return;
    const rawTarget = String(fx.target ?? 'player').replaceAll('"', '\\"');
    const target = document.querySelector(`[data-fx-target="${rawTarget}"]`);
    if (!target) return;
    const rect = target.getBoundingClientRect();
    const kind = ['damage', 'block', 'heal', 'status'].includes(fx.kind) ? fx.kind : 'status';
    const el = document.createElement('div');
    const amount = Number(fx.amount);
    let text = fx.label;
    if (!text) {
      if (fx.kind === 'damage') text = `-${Math.abs(amount) || 0}`;
      else if (fx.kind === 'block') text = `+${Math.abs(amount) || 0} block`;
      else if (fx.kind === 'heal') text = `+${Math.abs(amount) || 0}`;
      else if (fx.kind === 'energy') text = `+${Math.abs(amount) || 0} ember`;
      else text = String(fx.amount ?? '');
    }
    el.className = `fx-float fx-${kind}`;
    el.textContent = text;
    el.style.left = `${rect.left - layerRect.left + rect.width / 2}px`;
    el.style.top = `${rect.top - layerRect.top + rect.height * 0.42}px`;
    el.style.animationDelay = `${index * 0.035}s`;
    layer.appendChild(el);
    window.setTimeout(() => el.remove(), 1150);
  });
}

