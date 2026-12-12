// The run engine: map generation, turn-based card combat with telegraphed
// intents, rewards, shops, rests and events across 3 acts. DOM-free, so the
// whole game can be simulated and tested in Node.

import { Rng } from './rng.js';
import { CARDS, CARD_BY_ID, STARTER_DECK, cardFx, cardCost, needsTarget, draftPool } from './cards.js';
import { ACTS, FOES_BY_ACT, ELITES_BY_ACT, BOSSES, FOE_BY_ID, RELICS, OILS, EVENTS } from './foes.js';

export const NODE_META = {
  battle: { icon: '⚔️', label: 'Battle' },
  elite: { icon: '👹', label: 'Elite' },
  shop: { icon: '🏮', label: 'Night Market' },
  rest: { icon: '🔥', label: 'Rest' },
  event: { icon: '❓', label: 'Event' },
  treasure: { icon: '🧰', label: 'Treasure' },
  boss: { icon: '🌑', label: 'Boss' },
};

let uidCounter = 1;
const uid = () => uidCounter++;

export function newRun(seedWord) {
  const rng = new Rng(seedWord);
  const run = {
    seedWord, rng, act: 0, hp: 80, maxHp: 80, gold: 60,
    deck: STARTER_DECK.map((id) => ({ uid: uid(), id, up: false })),
    relics: [], oils: [], map: null, currentNode: null, visited: [],
    combat: null, pendingReward: null, shop: null, event: null,
    stats: { battles: 0, elites: 0, bosses: 0, cardsPlayed: 0, goldEarned: 0, turns: 0 },
    over: false, won: false, reviveUsed: false, eclipseEnergy: false,
  };
  run.map = generateMap(rng, 0);
  return run;
}

export function hasRelic(run, hook) {
  return run.relics.some((id) => RELICS.find((r) => r.id === id)?.hook === hook);
}
export function relicById(id) { return RELICS.find((r) => r.id === id); }
export function oilSlots(run) { return 3 + (hasRelic(run, 'extraOilSlot') ? 1 : 0); }

// ---------- map ----------
export function generateMap(rng, act) {
  const rows = 8;
  const nodes = [];
  const byRow = [];
  for (let row = 0; row < rows; row++) {
    const count = row === 0 ? 3 : rng.int(2, 4);
    const rowNodes = [];
    for (let col = 0; col < count; col++) {
      let type;
      if (row === 0) type = 'battle';
      else if (row === rows - 1) type = rng.chance(0.6) ? 'rest' : 'shop';
      else if (row === 4 && col === 0) type = 'treasure';
      else {
        type = rng.weighted([
          ['battle', 46], ['event', 16], ['elite', row >= 2 ? 13 : 0],
          ['rest', 10], ['shop', 9], ['treasure', 4],
        ]);
      }
      const node = {
        id: `a${act}r${row}c${col}`, row, col, type,
        x: (col + 0.5) / count + rng.next() * 0.04 - 0.02, links: [],
      };
      rowNodes.push(node);
      nodes.push(node);
    }
    byRow.push(rowNodes);
  }
  const boss = { id: `a${act}boss`, row: rows, col: 0, type: 'boss', x: 0.5, links: [] };
  nodes.push(boss);
  byRow.push([boss]);
  for (let row = 0; row < rows; row++) {
    for (const node of byRow[row]) {
      const next = byRow[row + 1];
      const sorted = [...next].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.links.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.links.push(sorted[1].id);
    }
    // every next-row node keeps at least one path in
    for (const target of byRow[row + 1]) {
      if (!byRow[row].some((n) => n.links.includes(target.id))) {
        const nearest = [...byRow[row]].sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.links.push(target.id);
      }
    }
  }
  return { act, rows: rows + 1, nodes, byRow };
}

export function nodeById(run, id) { return run.map.nodes.find((n) => n.id === id); }

export function availableNodes(run) {
  if (!run.currentNode) return run.map.byRow[0];
  const current = nodeById(run, run.currentNode);
  return current.links.map((id) => nodeById(run, id));
}

// ---------- combat setup ----------
function makeEnemy(run, foeDef, kind) {
  const scale = 1 + run.act * 0.03;
  let hp = Math.round(foeDef.hp * scale * run.rng.next() * 0.12 + foeDef.hp * scale * 0.94);
  if (kind === 'boss' && hasRelic(run, 'bossWeak')) hp = Math.round(hp * 0.9);
  return {
    uid: uid(), foeId: foeDef.id, name: foeDef.name, art: foeDef.art, tint: foeDef.tint,
    hp, maxHp: hp, block: 0, presence: 0, exposed: 0, dimmed: 0, curse: 0, threads: 0,
    moves: foeDef.moves, moveIdx: run.rng.int(0, foeDef.moves.length - 1), kind, dead: false,
  };
}

export function startCombat(run, kind) {
  const rng = run.rng;
  let foes;
  if (kind === 'boss') foes = [BOSSES[run.act]];
  else if (kind === 'elite') foes = [rng.pick(ELITES_BY_ACT[run.act])];
  else {
    const pool = FOES_BY_ACT[run.act];
    const count = rng.weighted([[1, 42], [2, 46], [3, 12]]);
    foes = Array.from({ length: count }, () => rng.pick(pool));
  }
  const combat = {
    kind, turn: 0, energy: 0, maxEnergy: 3 + (run.eclipseEnergy ? 1 : 0),
    enemies: foes.map((f) => makeEnemy(run, f, kind)),
    hero: { block: 0, presence: 0, exposed: 0, dimmed: 0, curse: 0,
      barrier: 0, thorns: 0, regen: 0, storm: 0, drawPerTurn: 0, energyPerTurn: 0 },
    hand: [], drawPile: rng.shuffle(run.deck.map((c) => ({ ...c }))),
    discard: [], exhaust: [], cardsThisTurn: 0, firstAttackDone: false, log: [],
  };
  run.combat = combat;
  const events = [];
  if (hasRelic(run, 'startBlock6')) combat.hero.block += 6;
  if (hasRelic(run, 'startPresence1')) combat.hero.presence += 1;
  if (hasRelic(run, 'startDimmed')) combat.enemies.forEach((e) => { e.dimmed += 1; });
  beginPlayerTurn(run, events, true);
  return events;
}

function drawCards(run, n, events) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) break;
    if (c.drawPile.length === 0) {
      if (c.discard.length === 0) break;
      c.drawPile = run.rng.shuffle(c.discard);
      c.discard = [];
      events.push({ type: 'log', text: 'The discard pile is shuffled back into the deck.' });
    }
    c.hand.push(c.drawPile.pop());
  }
}

function beginPlayerTurn(run, events, first = false) {
  const c = run.combat;
  c.turn++;
  run.stats.turns++;
  c.cardsThisTurn = 0;
  const keep = hasRelic(run, 'keepHalfBlock') ? Math.floor(c.hero.block / 2) : 0;
  c.hero.block = keep + c.hero.barrier;
  c.energy = c.maxEnergy + c.hero.energyPerTurn + (first && hasRelic(run, 'startEnergy') ? 1 : 0);
  if (c.hero.regen) healHero(run, c.hero.regen, events);
  if (hasRelic(run, 'stormStart')) {
    for (const e of livingEnemies(run)) damageEnemy(run, e, 3, events, 'Storm Drum');
  }
  if (hasRelic(run, 'threadEachTurn')) {
    const alive = livingEnemies(run);
    if (alive.length) run.rng.pick(alive).threads += 1;
  }
  let draw = 5 + c.hero.drawPerTurn + (first && hasRelic(run, 'firstDraw') ? 1 : 0);
  drawCards(run, draw, events);
  events.push({ type: 'log', text: `Turn ${c.turn}. The gamelan holds its breath.` });
}

export function livingEnemies(run) {
  return run.combat ? run.combat.enemies.filter((e) => !e.dead) : [];
}

export function intentOf(enemy) {
  const move = enemy.moves[enemy.moveIdx % enemy.moves.length];
  if (move.kind === 'hit') {
    let dmg = move.dmg + enemy.presence;
    if (enemy.dimmed > 0) dmg = Math.floor(dmg * 0.75);
    return { ...move, shownDmg: Math.max(0, dmg) };
  }
  return move;
}

export function intentText(enemy) {
  const m = intentOf(enemy);
  switch (m.kind) {
    case 'hit': return { icon: '⚔️', text: m.hits > 1 ? `${m.shownDmg}×${m.hits}` : `${m.shownDmg}`, cls: 'attack',
      label: `Attacks for ${m.shownDmg}${m.hits > 1 ? `, ${m.hits} times` : ''}` };
    case 'guard': return { icon: '🛡️', text: `${m.amount}`, cls: 'defend', label: `Gains ${m.amount} Guard` };
    case 'buff': return { icon: '⬆️', text: `+${m.amount}`, cls: 'buff', label: `Gains ${m.amount} Presence` };
    case 'curse': return { icon: '☠️', text: `${m.amount}`, cls: 'buff', label: `Curses you for ${m.amount}` };
    case 'dim': return { icon: '🌫️', text: `${m.amount}`, cls: 'buff', label: `Dims you (${m.amount}): you deal 25% less` };
    case 'expose': return { icon: '🎯', text: `${m.amount}`, cls: 'buff', label: `Exposes you (${m.amount}): you take +50%` };
    case 'heal': return { icon: '💚', text: `${m.amount}`, cls: 'defend', label: `Heals ${m.amount} HP` };
    case 'summon': return { icon: '👥', text: '', cls: 'buff', label: 'Summons help' };
    default: return { icon: '❓', text: '', cls: '', label: 'Unknown' };
  }
}

// ---------- damage helpers ----------
function healHero(run, amount, events) {
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + amount);
  if (run.hp > before) events.push({ type: 'heal', target: 'hero', amount: run.hp - before });
}

function damageHero(run, amount, events, source = '') {
  const c = run.combat;
  let dmg = amount;
  if (c && c.hero.exposed > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = c ? Math.min(c.hero.block, dmg) : 0;
  if (c) c.hero.block -= blocked;
  const lost = dmg - blocked;
  run.hp -= lost;
  events.push({ type: 'heroHit', amount: lost, blocked, source });
  if (run.hp <= 0) {
    if (hasRelic(run, 'revive') && !run.reviveUsed) {
      run.reviveUsed = true;
      run.hp = Math.max(1, Math.round(run.maxHp * 0.3));
      events.push({ type: 'log', text: 'The Ancestor Bead cracks. Aruna stands back up!' });
      events.push({ type: 'revive' });
    } else {
      run.hp = 0;
      run.over = true;
      run.won = false;
      events.push({ type: 'defeat' });
    }
  }
  return lost;
}

function damageEnemy(run, enemy, base, events, source = '') {
  if (enemy.dead) return 0;
  let dmg = base;
  if (enemy.exposed > 0) {
    dmg = Math.floor(dmg * (hasRelic(run, 'exposedBoost') ? 1.75 : 1.5));
  }
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const lost = dmg - blocked;
  enemy.hp -= lost;
  events.push({ type: 'enemyHit', uid: enemy.uid, amount: lost, blocked, source });
  if (enemy.hp <= 0 && !enemy.dead) {
    enemy.hp = 0;
    enemy.dead = true;
    events.push({ type: 'enemyDown', uid: enemy.uid, name: enemy.name });
    events.push({ type: 'log', text: `${enemy.name} folds into the screen.` });
  }
  return lost;
}

function heroAttackDamage(run, base) {
  const c = run.combat;
  let dmg = base + c.hero.presence;
  if (c.hero.dimmed > 0) dmg = Math.floor(dmg * 0.75);
  return Math.max(0, dmg);
}

// ---------- playing cards ----------
export function canPlay(run, handIndex) {
  const c = run.combat;
  if (!c || run.over) return false;
  const inst = c.hand[handIndex];
  return inst && cardCost(inst) <= c.energy;
}

export function playCard(run, handIndex, targetUid = null) {
  const c = run.combat;
  const events = [];
  const inst = c.hand[handIndex];
  if (!inst || !canPlay(run, handIndex)) return events;
  const def = CARD_BY_ID[inst.id];
  const fx = cardFx(inst);
  c.energy -= cardCost(inst);
  c.hand.splice(handIndex, 1);
  c.cardsThisTurn++;
  run.stats.cardsPlayed++;
  const tempo = c.cardsThisTurn % 3 === 0;
  events.push({ type: 'cardPlayed', name: def.name, tempo });
  if (tempo) events.push({ type: 'log', text: 'Tempo! The third card lands with the gong.' });

  const alive = livingEnemies(run);
  let target = alive.find((e) => e.uid === targetUid) || alive[0];
  const targets = fx.aoe ? alive : (target ? [target] : []);

  if (fx.selfDmg) damageHero(run, fx.selfDmg, events, def.name);
  if (fx.threadAll) for (const e of alive) e.threads += fx.threadAll;
  if (fx.thread && target) target.threads += fx.thread;
  if (fx.exposed && target) target.exposed += fx.exposed;
  if (fx.dimmed && target) target.dimmed += fx.dimmed;
  if (fx.aoeDimmed) for (const e of alive) e.dimmed += fx.aoeDimmed;
  if (fx.curse && target) target.curse += fx.curse + (hasRelic(run, 'curseBonus') ? 2 : 0);

  if (fx.dmg || fx.spendThread) {
    const hits = fx.hits || 1;
    for (const e of targets) {
      let total = fx.dmg || 0;
      if (fx.spendThread && e.threads > 0) {
        const per = fx.spendThread + (hasRelic(run, 'threadBonus') ? 2 : 0);
        total += per * e.threads;
        events.push({ type: 'log', text: `${e.threads} Threads snap tight on ${e.name}.` });
        e.threads = 0;
      }
      for (let h = 0; h < hits; h++) {
        let dmg = heroAttackDamage(run, total);
        if (tempo && h === 0) dmg += 4;
        if (!c.firstAttackDone && hasRelic(run, 'firstHitBonus')) dmg += 8;
        if ((e.kind === 'elite' || e.kind === 'boss') && hasRelic(run, 'eliteBane')) dmg += 3;
        damageEnemy(run, e, dmg, events, def.name);
      }
    }
    c.firstAttackDone = true;
  }
  if (fx.block) { c.hero.block += fx.block; events.push({ type: 'block', target: 'hero', amount: fx.block }); }
  if (fx.presence) c.hero.presence += fx.presence;
  if (fx.barrier) c.hero.barrier += fx.barrier;
  if (fx.thorns) c.hero.thorns += fx.thorns;
  if (fx.regen) c.hero.regen += fx.regen;
  if (fx.storm) c.hero.storm += fx.storm;
  if (fx.drawPerTurn) c.hero.drawPerTurn += fx.drawPerTurn;
  if (fx.energyPerTurn) c.hero.energyPerTurn += fx.energyPerTurn;
  if (fx.energy) c.energy += fx.energy;
  if (fx.heal) healHero(run, fx.heal, events);
  if (fx.gold) gainGold(run, fx.gold, events);
  if (fx.draw) drawCards(run, fx.draw, events);
  if (tempo && hasRelic(run, 'tempoDraw')) drawCards(run, 1, events);

  if (def.type === 'power' || fx.exhaust) c.exhaust.push(inst);
  else c.discard.push(inst);

  checkCombatEnd(run, events);
  return events;
}

export function gainGold(run, amount, events) {
  const total = hasRelic(run, 'goldBonus') ? Math.round(amount * 1.25) : amount;
  run.gold += total;
  run.stats.goldEarned += total;
  events.push({ type: 'gold', amount: total });
  return total;
}

function checkCombatEnd(run, events) {
  if (!run.combat || run.over) return;
  if (livingEnemies(run).length === 0) {
    const kind = run.combat.kind;
    run.stats[kind === 'boss' ? 'bosses' : kind === 'elite' ? 'elites' : 'battles']++;
    events.push({ type: 'victory', kind });
    buildReward(run, kind);
    run.combat = null;
  }
}

function buildReward(run, kind) {
  const rng = run.rng;
  const goldBase = kind === 'boss' ? rng.int(80, 105) : kind === 'elite' ? rng.int(42, 60) : rng.int(16, 32);
  const draftCount = hasRelic(run, 'extraDraft') ? 4 : 3;
  const cards = [];
  const seen = new Set();
  while (cards.length < draftCount) {
    const def = rng.pick(draftPool(rng, run.act));
    if (seen.has(def.id)) continue;
    seen.add(def.id);
    cards.push({ uid: uid(), id: def.id, up: rng.chance(0.12) });
  }
  const reward = { kind, gold: goldBase, cards, relic: null, oil: null, taken: false };
  if (kind === 'elite' || kind === 'boss') reward.relic = randomRelic(run);
  if (rng.chance(0.38)) reward.oil = rng.pick(OILS).id;
  if (hasRelic(run, 'healAfterFight')) run.hp = Math.min(run.maxHp, run.hp + 6);
  run.pendingReward = reward;
}

export function randomRelic(run) {
  const owned = new Set(run.relics);
  const pool = RELICS.filter((r) => !owned.has(r.id));
  return pool.length ? run.rng.pick(pool).id : null;
}

export function gainRelic(run, relicId, events = []) {
  if (!relicId || run.relics.includes(relicId)) return events;
  run.relics.push(relicId);
  const relic = relicById(relicId);
  if (relic.hook === 'maxHp12') { run.maxHp += 12; run.hp += 12; }
  events.push({ type: 'relic', name: relic.name });
  return events;
}

export function claimReward(run, cardUid = null) {
  const reward = run.pendingReward;
  if (!reward || reward.taken) return [];
  const events = [];
  gainGold(run, reward.gold, events);
  if (cardUid) {
    const picked = reward.cards.find((c) => c.uid === cardUid);
    if (picked) { run.deck.push({ uid: uid(), id: picked.id, up: picked.up }); events.push({ type: 'cardGained', id: picked.id }); }
  }
  if (reward.relic) gainRelic(run, reward.relic, events);
  if (reward.oil && run.oils.length < oilSlots(run)) run.oils.push(reward.oil);
  reward.taken = true;
  run.pendingReward = null;
  return events;
}

// ---------- enemy turn ----------
export function endTurn(run) {
  const c = run.combat;
  const events = [];
  if (!c || run.over) return events;
  if (c.hero.storm) {
    for (const e of livingEnemies(run)) damageEnemy(run, e, c.hero.storm, events, 'Storm Gamelan');
    checkCombatEnd(run, events);
    if (!run.combat) return events;
  }
  if (hasRelic(run, 'endBlock3')) c.hero.block += 3;
  c.discard.push(...c.hand);
  c.hand = [];
  // hero curse ticks
  if (c.hero.curse > 0) {
    run.hp -= c.hero.curse;
    events.push({ type: 'heroHit', amount: c.hero.curse, blocked: 0, source: 'Curse' });
    c.hero.curse = Math.max(0, c.hero.curse - 1);
    if (run.hp <= 0) { damageHero(run, 0, events); if (run.over) return events; }
  }
  for (const enemy of [...c.enemies]) {
    if (enemy.dead || run.over) continue;
    // curse ticks on the enemy first
    if (enemy.curse > 0) {
      enemy.hp -= enemy.curse;
      events.push({ type: 'enemyHit', uid: enemy.uid, amount: enemy.curse, blocked: 0, source: 'Curse' });
      enemy.curse = Math.max(0, enemy.curse - 1);
      if (enemy.hp <= 0) { enemy.hp = 0; enemy.dead = true; events.push({ type: 'enemyDown', uid: enemy.uid, name: enemy.name }); continue; }
    }
    enemy.block = 0;
    const move = intentOf(enemy);
    events.push({ type: 'enemyAct', uid: enemy.uid, kind: move.kind });
    if (move.kind === 'hit') {
      for (let h = 0; h < (move.hits || 1); h++) {
        damageHero(run, move.shownDmg, events, enemy.name);
        if (c.hero.thorns && !enemy.dead) damageEnemy(run, enemy, c.hero.thorns, events, 'Thorns');
        if (run.over) return events;
      }
    } else if (move.kind === 'guard') enemy.block += move.amount;
    else if (move.kind === 'buff') enemy.presence += move.amount;
    else if (move.kind === 'curse') c.hero.curse += move.amount;
    else if (move.kind === 'dim') c.hero.dimmed += move.amount;
    else if (move.kind === 'expose') c.hero.exposed += move.amount;
    else if (move.kind === 'heal') enemy.hp = Math.min(enemy.maxHp, enemy.hp + move.amount);
    else if (move.kind === 'summon' && livingEnemies(run).length < 3) {
      const summoned = makeEnemy(run, FOE_BY_ID[move.foeId], 'battle');
      c.enemies.push(summoned);
      events.push({ type: 'summon', name: summoned.name });
    }
    enemy.moveIdx++;
    if (enemy.exposed > 0) enemy.exposed--;
    if (enemy.dimmed > 0) enemy.dimmed--;
  }
  if (c.hero.exposed > 0) c.hero.exposed--;
  if (c.hero.dimmed > 0) c.hero.dimmed--;
  checkCombatEnd(run, events);
  if (run.combat && !run.over) beginPlayerTurn(run, events);
  return events;
}

// ---------- oils ----------
export function useOil(run, oilIndex, targetUid = null) {
  const events = [];
  const oilId = run.oils[oilIndex];
  if (!oilId || !run.combat) return events;
  const oil = OILS.find((o) => o.id === oilId);
  const boost = hasRelic(run, 'oilBoost') ? 1.4 : 1;
  const fx = oil.fx;
  const c = run.combat;
  const alive = livingEnemies(run);
  const target = alive.find((e) => e.uid === targetUid) || alive[0];
  if (fx.dmg && target) damageEnemy(run, target, Math.round(fx.dmg * boost), events, oil.name);
  if (fx.curse && target) target.curse += Math.round(fx.curse * boost);
  if (fx.block) { c.hero.block += Math.round(fx.block * boost); events.push({ type: 'block', target: 'hero', amount: Math.round(fx.block * boost) }); }
  if (fx.energy) c.energy += fx.energy;
  if (fx.heal) healHero(run, Math.round(fx.heal * boost), events);
  if (fx.presence) c.hero.presence += fx.presence;
  if (fx.threadAll) for (const e of alive) e.threads += fx.threadAll;
  if (fx.draw) drawCards(run, fx.draw, events);
  run.oils.splice(oilIndex, 1);
  events.push({ type: 'oilUsed', name: oil.name });
  checkCombatEnd(run, events);
  return events;
}

// ---------- nodes: shop, rest, event, treasure ----------
export function generateShop(run) {
  const rng = run.rng;
  const discount = hasRelic(run, 'shopDiscount') ? 0.8 : 1;
  const price = (base) => Math.round(base * discount * rng.next() * 0.2 + base * discount * 0.9);
  const cards = [];
  const seen = new Set();
  while (cards.length < 5) {
    const def = rng.pick(draftPool(rng, run.act));
    if (seen.has(def.id)) continue;
    seen.add(def.id);
    const base = def.rarity === 'rare' ? 150 : def.rarity === 'uncommon' ? 85 : 50;
    cards.push({ uid: uid(), id: def.id, up: rng.chance(0.15), price: price(base), sold: false });
  }
  const relics = [];
  for (let i = 0; i < 2; i++) {
    const id = randomRelic(run);
    if (id && !relics.some((r) => r.id === id)) relics.push({ id, price: price(160), sold: false });
  }
  const oils = [0, 1].map(() => ({ id: rng.pick(OILS).id, price: price(45), sold: false }));
  run.shop = { cards, relics, oils, removePrice: price(75), removeUsed: false };
  return run.shop;
}

export function buyShopItem(run, kind, index) {
  const events = [];
  const shop = run.shop;
  if (!shop) return events;
  const item = shop[kind][index];
  if (!item || item.sold || run.gold < item.price) return events;
  if (kind === 'oils' && run.oils.length >= oilSlots(run)) return events;
  run.gold -= item.price;
  item.sold = true;
  if (kind === 'cards') run.deck.push({ uid: uid(), id: item.id, up: item.up });
  if (kind === 'relics') gainRelic(run, item.id, events);
  if (kind === 'oils') run.oils.push(item.id);
  events.push({ type: 'bought', kind });
  return events;
}

export function removeCardAtShop(run, deckUid) {
  const shop = run.shop;
  if (!shop || shop.removeUsed || run.gold < shop.removePrice) return false;
  const idx = run.deck.findIndex((c) => c.uid === deckUid);
  if (idx < 0) return false;
  run.gold -= shop.removePrice;
  run.deck.splice(idx, 1);
  shop.removeUsed = true;
  return true;
}

export function restHeal(run) {
  const amount = Math.round(run.maxHp * 0.3);
  run.hp = Math.min(run.maxHp, run.hp + amount);
  return amount;
}

export function restUpgrade(run, deckUid) {
  const inst = run.deck.find((c) => c.uid === deckUid);
  if (!inst || inst.up) return false;
  inst.up = true;
  return true;
}

export function pickEvent(run) {
  run.event = run.rng.pick(EVENTS);
  return run.event;
}

// Applies an event choice; returns {events, startElite} for the UI to route.
export function applyEventChoice(run, choiceIndex) {
  const events = [];
  const choice = run.event.choices[choiceIndex];
  const rng = run.rng;
  let startElite = false;
  const randomUpgradable = () => rng.pick(run.deck.filter((c) => !c.up));
  switch (choice.fx) {
    case 'nothing': break;
    case 'upgradeRandom': { const c = randomUpgradable(); if (c) c.up = true; break; }
    case 'upgradeTwo': for (let i = 0; i < 2; i++) { const c = randomUpgradable(); if (c) c.up = true; } break;
    case 'gainOil': if (run.oils.length < oilSlots(run)) run.oils.push(rng.pick(OILS).id); break;
    case 'gainCurseOil': if (run.oils.length < oilSlots(run)) run.oils.push('curse-oil'); break;
    case 'payHeal': if (run.gold >= choice.cost) { run.gold -= choice.cost; healHero(run, 18, events); } break;
    case 'stealCoins': gainGold(run, 70, events); run.hp = Math.max(1, run.hp - 6); break;
    case 'mendRelic': run.hp = Math.max(1, run.hp - 5); gainRelic(run, randomRelic(run), events); break;
    case 'gainCardPresence': run.deck.push({ uid: uid(), id: 'puppets-grin', up: false }); break;
    case 'gainRareCard': {
      const rare = CARDS.filter((c) => c.rarity === 'rare');
      run.deck.push({ uid: uid(), id: rng.pick(rare).id, up: false });
      break;
    }
    case 'healSmall': healHero(run, 6, events); break;
    case 'heal8': healHero(run, 8, events); break;
    case 'buyRelic': if (run.gold >= choice.cost) { run.gold -= choice.cost; gainRelic(run, randomRelic(run), events); } break;
    case 'sellMemory': {
      const idx = run.deck.findIndex((c) => CARD_BY_ID[c.id].rarity === 'starter');
      if (idx >= 0) run.deck.splice(idx, 1);
      gainGold(run, 50, events);
      break;
    }
    case 'ashBreath': run.maxHp += 8; run.hp = Math.max(1, run.hp - 8); break;
    case 'mirrorTrade': {
      const idx = rng.int(0, run.deck.length - 1);
      const rare = CARDS.filter((c) => c.rarity === 'rare');
      run.deck[idx] = { uid: uid(), id: rng.pick(rare).id, up: false };
      break;
    }
    case 'shatterLake': run.hp = Math.max(1, run.hp - 7); gainGold(run, 80, events); break;
    case 'eliteFight': startElite = true; break;
    case 'comedy': healHero(run, 12, events); gainGold(run, 30, events); break;
    case 'spiderGift': run.hp = Math.max(1, run.hp - 6); gainRelic(run, 'thread-spool', events); break;
    case 'buySilk': if (run.gold >= choice.cost) { run.gold -= choice.cost; run.deck.push({ uid: uid(), id: 'golden-thread', up: false }); } break;
    case 'eclipseDrink': run.eclipseEnergy = true; run.maxHp = Math.max(30, run.maxHp - 10); run.hp = Math.min(run.hp, run.maxHp); break;
    case 'wellCoin': if (run.oils.length < oilSlots(run)) run.oils.push(rng.pick(OILS).id); healHero(run, 6, events); break;
    default: break;
  }
  run.event = null;
  return { events, startElite };
}

export function openTreasure(run) {
  const events = [];
  const relicId = randomRelic(run);
  if (relicId) gainRelic(run, relicId, events);
  gainGold(run, run.rng.int(30, 55), events);
  return { events, relicId };
}

// After a boss: next act or the end of the performance.
export function advanceAfterBoss(run) {
  if (run.act >= 2) {
    run.over = true;
    run.won = true;
    return 'won';
  }
  run.act++;
  run.map = generateMap(run.rng, run.act);
  run.currentNode = null;
  run.visited = [];
  run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.4));
  return 'nextAct';
}

export { ACTS, needsTarget };
