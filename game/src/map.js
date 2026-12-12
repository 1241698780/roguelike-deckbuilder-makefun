// EMBERFALL — branching abyss map.
// Fourteen floors descend toward The Drowned Sun. Player columns live on a
// five-lane grid (1..5) so every node always has a neighbour on the next
// floor within one column, which keeps the link rule honest.

const TOTAL_FLOORS = 14;
const BOSS_FLOOR = 13;
const MAX_LINKS = 3;

function columnsFor(count, rng) {
  if (count >= 4) return [1, 2, 4, 5];
  if (count === 3) return rng.chance(0.5) ? [1, 3, 5] : [2, 3, 4];
  if (count === 2) return [2, 4];
  return [3];
}

function makeNode(floor, index, col) {
  return {
    id: `n-${floor}-${index}`,
    floor,
    col,
    type: 'battle',
    links: [],
    visited: false,
    available: false,
  };
}

function pickForcedType(slots, used, rng, type, goal, eligible) {
  if (goal <= 0) return 0;
  const candidates = rng.shuffle(
    slots.filter((slot) => !used.has(slot.id) && eligible(slot.floor)),
  );
  let assigned = 0;
  for (const slot of candidates) {
    if (assigned >= goal) break;
    slot.type = type;
    used.add(slot.id);
    assigned += 1;
  }
  return assigned;
}

export function generateMap(rng) {
  if (!rng || typeof rng.int !== 'function') {
    throw new Error('generateMap requires a seeded rng');
  }

  const floors = [];
  for (let floor = 0; floor < TOTAL_FLOORS; floor += 1) {
    let count;
    let cols;
    if (floor === 0) {
      count = 3;
      cols = columnsFor(3, rng);
    } else if (floor === BOSS_FLOOR) {
      count = 1;
      cols = [3];
    } else if (floor === BOSS_FLOOR - 1) {
      // The floor above the boss must stay within one column of its single
      // node, so every penultimate node can link to the boss.
      count = rng.int(2, 3);
      cols = count === 3 ? [2, 3, 4] : [2, 4];
    } else {
      count = rng.int(2, 4);
      cols = columnsFor(count, rng);
    }

    const row = cols.map((col, index) => makeNode(floor, index, col));
    row.sort((a, b) => a.col - b.col);
    floors.push(row);
  }

  // Floor 0 is the landing; the final floor is the boss.
  for (const node of floors[0]) {
    node.type = 'battle';
    node.available = true;
  }
  floors[BOSS_FLOOR][0].type = 'boss';

  // Type the twelve middle floors. Forced placements guarantee the map's
  // minimum counts before weighted filler is applied.
  const slots = [];
  for (let floor = 1; floor < BOSS_FLOOR; floor += 1) {
    for (const node of floors[floor]) slots.push(node);
  }
  const used = new Set();

  const guaranteed = { elite: 0, shop: 0, rest: 0, treasure: 0, event: 0 };
  guaranteed.elite = pickForcedType(slots, used, rng, 'elite', 2, (f) => f >= 3 && f <= 11);
  guaranteed.shop = pickForcedType(slots, used, rng, 'shop', 2, (f) => f >= 2 && f <= 11);
  guaranteed.rest = pickForcedType(slots, used, rng, 'rest', 3, (f) => f >= 2 && f <= 12);
  guaranteed.treasure = pickForcedType(slots, used, rng, 'treasure', 1, (f) => f >= 1 && f <= 11);
  guaranteed.event = pickForcedType(slots, used, rng, 'event', 2, (f) => f >= 1 && f <= 12);

  const typeCount = { ...guaranteed };

  for (const slot of slots) {
    if (used.has(slot.id)) continue;
    const floor = slot.floor;
    const options = [['battle', 58]];

    if (floor >= 1 && floor <= 11 && typeCount.treasure < 2) {
      options.push(['treasure', 6]);
    }
    if (floor >= 1 && floor <= 12 && typeCount.event < 4) {
      options.push(['event', 10]);
    }
    if (floor >= 2 && floor <= 11 && typeCount.shop < 3) {
      options.push(['shop', 7]);
    }
    if (floor >= 2 && floor <= 12 && typeCount.rest < 3) {
      options.push(['rest', 9]);
    }
    if (floor >= 3 && floor <= 11 && typeCount.elite < 3) {
      options.push(['elite', 7]);
    }

    const chosen = rng.weighted(options) || 'battle';
    slot.type = chosen;
    typeCount[chosen] = (typeCount[chosen] || 0) + 1;
  }

  // Link each floor to the next. Incoming links are placed first so no node is
  // stranded; then every current node is given at least one outgoing link; a
  // few extra branches are sprinkled in without exceeding three.
  for (let floor = 0; floor < BOSS_FLOOR; floor += 1) {
    const current = floors[floor];
    const next = floors[floor + 1];

    for (const target of next) {
      const candidates = current
        .filter((node) => Math.abs(node.col - target.col) <= 1)
        .sort((a, b) => Math.abs(a.col - target.col) - Math.abs(b.col - target.col));
      const open = candidates.filter((node) => node.links.length < MAX_LINKS);
      const source = open[0] || candidates[0] || current[0];
      if (source && !source.links.includes(target.id)) source.links.push(target.id);
    }

    for (const node of current) {
      if (node.links.length > 0) continue;
      const candidates = next
        .filter((target) => Math.abs(node.col - target.col) <= 1)
        .sort((a, b) => Math.abs(a.col - node.col) - Math.abs(b.col - node.col));
      const target = candidates[0] || next[0];
      if (target) node.links.push(target.id);
    }

    for (const node of current) {
      const room = MAX_LINKS - node.links.length;
      if (room <= 0) continue;
      const candidates = rng.shuffle(
        next.filter(
          (target) =>
            !node.links.includes(target.id) && Math.abs(node.col - target.col) <= 1,
        ),
      );
      const extras = Math.min(room, rng.int(0, Math.min(2, candidates.length)));
      for (let i = 0; i < extras; i += 1) node.links.push(candidates[i].id);
    }
  }

  const nodes = floors.flat();
  const bossId = floors[BOSS_FLOOR][0].id;
  return { nodes, bossId };
}

export function nodeById(map, id) {
  if (!map || !Array.isArray(map.nodes)) return null;
  return map.nodes.find((node) => node.id === id) || null;
}

export function availableNodes(map) {
  if (!map || !Array.isArray(map.nodes)) return [];
  return map.nodes.filter((node) => node.available && !node.visited);
}

export function visitNode(map, id) {
  const node = nodeById(map, id);
  if (!node) return null;

  node.visited = true;
  for (const other of map.nodes) {
    if (other.floor === node.floor) other.available = false;
  }
  for (const linkId of node.links) {
    const target = nodeById(map, linkId);
    if (target) target.available = true;
  }
  return node;
}
