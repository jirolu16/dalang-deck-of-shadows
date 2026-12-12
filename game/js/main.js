// Boot and game flow: title, map, combat, rewards, shops, rests, events.
// Mouse, touch and keyboard all drive the same actions.

import * as E from './engine.js';
import { needsTarget, CARD_BY_ID } from './cards.js';
import { dailySeedWord, randomSeedWord } from './rng.js';
import { sfx, setMuted, isMuted } from './audio.js';
import * as UI from './ui.js';

const SAVE_KEY = 'dalang-save-v1';
let run = null;
let screen = 'title';
let selectedCard = null;
let selectedOil = null;
let logLine = '';
let treasureResult = null;
let busy = false;

const actions = {
  get muted() { return isMuted(); },
  get available() { return run ? E.availableNodes(run) : []; },
  startRun, continueRun, toTitle, toMap, enterNode, clickCard, clickEnemy,
  endTurn, useOil, claimReward, afterReward, buy, shopRemove, leaveNode,
  restHeal, restUpgradePick, eventChoice, showDeck, showMapPeek, showHelp,
  showPile, toggleMute,
};

function render() {
  UI.renderTopbar(run, actions);
  if (screen === 'title') {
    UI.renderTitle(actions, { hasSave: Boolean(localStorage.getItem(SAVE_KEY)), dailySeed: dailySeedWord() });
  } else if (screen === 'map') UI.renderMap(run, actions);
  else if (screen === 'combat') UI.renderCombat(run, actions, { selectedCard, log: logLine });
  else if (screen === 'reward') UI.renderReward(run, actions);
  else if (screen === 'treasure') UI.renderReward(run, actions, { treasure: treasureResult });
  else if (screen === 'shop') UI.renderShop(run, actions);
  else if (screen === 'rest') UI.renderRest(run, actions);
  else if (screen === 'event') UI.renderEvent(run, actions);
  else if (screen === 'actIntro') UI.renderActIntro(run, actions);
  else if (screen === 'end') UI.renderEnd(run, actions);
}

function save() {
  if (!run || run.over || screen === 'combat') return;
  const data = { ...run, rngState: run.rng.state, rng: undefined, combat: null, shop: null, event: null, pendingReward: null };
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(data)); } catch { /* private mode */ }
}

function startRun(seedWord) {
  run = E.newRun(seedWord || randomSeedWord());
  selectedCard = null;
  logLine = '';
  screen = 'map';
  sfx.gong();
  save();
  render();
  UI.toast(`${E.ACTS[0].name}. Choose your first scene, Aruna.`);
}

function continueRun() {
  try {
    const data = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (!data) return;
    run = E.newRun(data.seedWord);
    Object.assign(run, data);
    run.rng.state = data.rngState;
    run.combat = null;
    screen = 'map';
    render();
  } catch { UI.toast('That saved performance is torn. Start a new one.'); }
}

function toTitle() { run = null; screen = 'title'; render(); }
function toMap() { screen = 'map'; save(); render(); }
function leaveNode() { toMap(); }

function enterNode(node) {
  run.currentNode = node.id;
  run.visited.push(node.id);
  sfx.click();
  if (['battle', 'elite', 'boss'].includes(node.type)) {
    const events = E.startCombat(run, node.type);
    screen = 'combat';
    selectedCard = null;
    logLine = node.type === 'boss'
      ? `🌑 ${run.combat.enemies[0].name} rises behind the screen...`
      : node.type === 'elite' ? '👹 An elite shadow blocks the road!' : '⚔️ Rogue shadows attack!';
    render();
    applyEvents(events, { skipRender: true });
  } else if (node.type === 'shop') { E.generateShop(run); screen = 'shop'; render(); }
  else if (node.type === 'rest') { screen = 'rest'; render(); }
  else if (node.type === 'event') { E.pickEvent(run); screen = 'event'; render(); }
  else if (node.type === 'treasure') {
    treasureResult = E.openTreasure(run);
    screen = 'treasure';
    sfx.gold();
    render();
  }
  save();
}

// Translate engine events into floaters, sounds and log lines.
function applyEvents(events, { skipRender = false } = {}) {
  if (!skipRender) render();
  let delay = 0;
  for (const ev of events) {
    const at = delay;
    delay += 130;
    setTimeout(() => {
      const heroEl = document.getElementById('hero-fighter');
      const enemyEl = ev.uid ? document.querySelector(`[data-uid="${ev.uid}"]`) : null;
      if (ev.type === 'enemyHit') {
        UI.floater(ev.amount > 0 ? `-${ev.amount}` : '🛡️', enemyEl, ev.amount >= 18 ? 'big' : '');
        if (enemyEl) { enemyEl.classList.remove('hit'); void enemyEl.offsetWidth; enemyEl.classList.add('hit'); }
        sfx.hit(ev.amount >= 18);
      } else if (ev.type === 'heroHit') {
        UI.floater(ev.amount > 0 ? `-${ev.amount}` : '🛡️ blocked', heroEl, ev.amount >= 14 ? 'big' : '');
        if (heroEl && ev.amount > 0) { heroEl.classList.remove('hit'); void heroEl.offsetWidth; heroEl.classList.add('hit'); }
        if (ev.amount > 0) sfx.hurt(); else sfx.block();
        if (ev.amount >= 14) { document.getElementById('stage').classList.remove('shake'); void document.body.offsetWidth; document.getElementById('stage').classList.add('shake'); }
      } else if (ev.type === 'heal') { UI.floater(`+${ev.amount} ❤️`, heroEl, 'heal'); sfx.heal(); }
      else if (ev.type === 'block') { UI.floater(`🛡️ +${ev.amount}`, heroEl, 'block'); sfx.block(); }
      else if (ev.type === 'gold') { UI.floater(`🪙 +${ev.amount}`, heroEl, 'gold'); sfx.gold(); }
      else if (ev.type === 'enemyDown') { UI.floater('💨', enemyEl, 'big'); }
      else if (ev.type === 'enemyAct' && enemyEl) { enemyEl.classList.remove('lunge'); void enemyEl.offsetWidth; enemyEl.classList.add('lunge'); }
      else if (ev.type === 'log') { logLine = ev.text; const log = document.getElementById('combat-log'); if (log) log.textContent = ev.text; }
      else if (ev.type === 'relic') UI.toast(`✨ Relic gained: ${ev.name}`);
      else if (ev.type === 'revive') UI.toast('📿 The Ancestor Bead saves you!');
    }, at);
  }
  return delay;
}

function afterCombatCheck() {
  if (run.over) {
    localStorage.removeItem(SAVE_KEY);
    setTimeout(() => { screen = 'end'; run.won ? sfx.win() : sfx.lose(); render(); }, 900);
    return true;
  }
  if (!run.combat && run.pendingReward) {
    setTimeout(() => { screen = 'reward'; sfx.win(); render(); }, 750);
    return true;
  }
  return false;
}

function clickCard(index) {
  if (busy || !run.combat) return;
  const inst = run.combat.hand[index];
  if (!inst) return;
  if (!E.canPlay(run, index)) { UI.toast('Not enough Energy for that card.'); return; }
  if (needsTarget(inst) && E.livingEnemies(run).length > 1) {
    selectedCard = selectedCard === index ? null : index;
    selectedOil = null;
    logLine = selectedCard === null ? '' : `Choose a target for ${CARD_BY_ID[inst.id].name}...`;
    sfx.click();
    render();
    return;
  }
  const target = E.livingEnemies(run)[0];
  playSelected(index, target ? target.uid : null);
}

function clickEnemy(uid) {
  if (busy || !run.combat) return;
  if (selectedOil !== null) {
    const events = E.useOil(run, selectedOil, uid);
    selectedOil = null;
    applyEvents(events);
    afterCombatCheck();
    return;
  }
  if (selectedCard === null) return;
  playSelected(selectedCard, uid);
}

function playSelected(index, targetUid) {
  selectedCard = null;
  sfx.card();
  const events = E.playCard(run, index, targetUid);
  applyEvents(events);
  afterCombatCheck();
}

function endTurn() {
  if (busy || !run.combat) return;
  busy = true;
  selectedCard = null;
  selectedOil = null;
  sfx.gong();
  const events = E.endTurn(run);
  const wait = applyEvents(events);
  setTimeout(() => {
    busy = false;
    if (!afterCombatCheck()) render();
  }, Math.min(wait + 250, 2600));
}

function useOil(index) {
  if (!run || !run.combat) { UI.toast('Oils are used during combat.'); return; }
  const oil = run.oils[index];
  if (!oil) return;
  const needsAim = ['fire-oil', 'curse-oil'].includes(oil);
  if (needsAim && E.livingEnemies(run).length > 1) {
    selectedOil = index;
    selectedCard = null;
    logLine = 'Choose a target for the oil...';
    render();
    return;
  }
  const target = E.livingEnemies(run)[0];
  const events = E.useOil(run, index, target ? target.uid : null);
  applyEvents(events);
  afterCombatCheck();
}

function claimReward(cardUid) {
  const kind = run.pendingReward ? run.pendingReward.kind : 'battle';
  const events = E.claimReward(run, cardUid);
  applyEvents(events, { skipRender: true });
  if (kind === 'boss') {
    const result = E.advanceAfterBoss(run);
    if (result === 'won') {
      localStorage.removeItem(SAVE_KEY);
      screen = 'end';
      sfx.win();
      render();
      return;
    }
    screen = 'actIntro';
    sfx.gong();
    save();
    render();
    return;
  }
  toMap();
}

function afterReward() { toMap(); }

function buy(kind, index) {
  const before = run.gold;
  const events = E.buyShopItem(run, kind, index);
  if (run.gold === before) { UI.toast('Cannot buy that (gold, or oil slots full).'); return; }
  sfx.gold();
  applyEvents(events, { skipRender: true });
  render();
  save();
}

function shopRemove() {
  UI.renderCardPicker('✂️ Remove a Card', run.deck, (inst) => {
    if (E.removeCardAtShop(run, inst.uid)) { UI.toast('The merchant eats the memory. Deck is leaner.'); render(); save(); }
  }, { subtitle: `Costs 🪙 ${run.shop.removePrice}. A lean deck draws its best cards more often.` });
}

function restHeal() {
  const amount = E.restHeal(run);
  sfx.heal();
  UI.toast(`🍵 Rested. Healed ${amount} HP.`);
  toMap();
}

function restUpgradePick() {
  const upgradable = run.deck.filter((c) => !c.up);
  if (!upgradable.length) { UI.toast('Every card is already upgraded.'); return; }
  UI.renderCardPicker('🔨 Re-carve a Card', upgradable, (inst) => {
    E.restUpgrade(run, inst.uid);
    sfx.gold();
    UI.toast(`✨ ${CARD_BY_ID[inst.id].name}+ is ready.`);
    toMap();
  }, { subtitle: 'Upgraded cards hit harder, guard more, and shine teal.' });
}

function eventChoice(index) {
  const { events, startElite } = E.applyEventChoice(run, index);
  applyEvents(events, { skipRender: true });
  if (startElite) {
    const combatEvents = E.startCombat(run, 'elite');
    screen = 'combat';
    logLine = '👹 The fireflies demand a war dance!';
    render();
    applyEvents(combatEvents, { skipRender: true });
    return;
  }
  toMap();
}

function showDeck() {
  if (!run) return;
  const sorted = [...run.deck].sort((a, b) => CARD_BY_ID[a.id].name.localeCompare(CARD_BY_ID[b.id].name));
  UI.renderCardPicker(`🃏 Your Deck (${run.deck.length} cards)`, sorted, () => {},
    { subtitle: 'Every card Aruna can draw. Draft wisely, remove bravely.' });
}

function showPile(title, pile) {
  if (!pile.length) { UI.toast(`${title} is empty.`); return; }
  UI.renderCardPicker(`${title} (${pile.length})`, pile, () => {}, { subtitle: 'In no particular order. The screen keeps its secrets.' });
}

function showMapPeek() {
  if (!run) return;
  if (screen === 'map') return;
  const previous = screen;
  UI.renderMap(run, actions, { peek: true });
  const close = () => { screen = previous; render(); document.removeEventListener('keydown', onKey); };
  const onKey = (e) => { if (e.key === 'Escape' || e.key.toLowerCase() === 'm') close(); };
  document.addEventListener('keydown', onKey);
  setTimeout(() => document.getElementById('view').addEventListener('click', close, { once: true }), 50);
}

function showHelp() { UI.renderHelp(); }
function toggleMute() { setMuted(!isMuted()); render(); }

// ---------- keyboard ----------
document.addEventListener('keydown', (e) => {
  if (UI.overlayOpen()) {
    if (e.key === 'Escape') UI.hideOverlay();
    return;
  }
  const key = e.key.toLowerCase();
  if (key === '?' || key === 'h') { showHelp(); return; }
  if (!run) {
    if (e.key === 'Enter' && screen === 'title') startRun();
    return;
  }
  if (key === 'd') showDeck();
  else if (key === 'm') showMapPeek();
  else if (screen === 'combat' && !busy) {
    if (key === 'e' || e.key === 'Enter') endTurn();
    else if (/^[1-9]$/.test(key)) clickCard(Number(key) - 1);
    else if (e.key === 'Escape') { selectedCard = null; selectedOil = null; render(); }
  }
});

// ---------- screenshot setups (real states, rendered by the real code) ----------
function shotSetup(name) {
  run = E.newRun('dalang-showcase');
  const growDeck = (ids) => ids.forEach((id, i) => run.deck.push({ uid: 9000 + i, id, up: i % 3 === 0 }));
  if (name === 'combat') {
    run.act = 0; run.hp = 64; run.gold = 137;
    growDeck(['twin-rods', 'lantern-flare', 'thread-snare', 'carved-screen', 'puppets-grin', 'gong-tap', 'steady-hands']);
    ['brass-lamp', 'spare-strings', 'gong-of-dawn', 'lucky-coin'].forEach((id) => E.gainRelic(run, id));
    run.oils = ['fire-oil', 'healing-oil'];
    run.currentNode = run.map.byRow[2][0].id;
    run.visited = [run.map.byRow[0][1].id, run.map.byRow[1][0].id, run.currentNode];
    E.startCombat(run, 'battle');
    const c = run.combat;
    c.enemies = c.enemies.slice(0, 2);
    if (c.enemies.length === 1) {
      c.enemies.push({ ...c.enemies[0], uid: 9999, foeId: 'kite-hawk', name: 'Kite Hawk', art: 'hawk',
        tint: '#7a4a8e', hp: 17, maxHp: 21, block: 0, presence: 0, exposed: 0, dimmed: 0, curse: 0, threads: 0 });
    }
    c.enemies[0].threads = 3; c.enemies[0].exposed = 2; c.enemies[0].hp = Math.round(c.enemies[0].maxHp * 0.62);
    if (c.enemies[1]) { c.enemies[1].curse = 5; c.enemies[1].dimmed = 1; }
    c.hero.block = 11; c.hero.presence = 2; c.turn = 3; c.cardsThisTurn = 2;
    c.hand = ['eclipse-cut', 'thread-reaper', 'carved-screen', 'saron-ripple', 'puppet-dance']
      .map((id, i) => ({ uid: 9500 + i, id, up: i === 0 }));
    c.energy = 3;
    logLine = 'Tempo is lit: the next card lands with the gong. Threads are tied and waiting.';
    screen = 'combat';
  } else if (name === 'map') {
    run.act = 1; run.map = E.generateMap(run.rng, 1);
    run.hp = 58; run.gold = 214;
    growDeck(['twin-rods', 'eclipse-cut', 'silk-armor', 'curse-of-ashes', 'marionette-storm', 'iron-screen', 'drumbeat', 'gilded-mask', 'woven-net', 'river-serpent']);
    ['brass-lamp', 'teak-rods', 'silk-curtain', 'spare-strings', 'moon-charm', 'poet-scroll'].forEach((id) => E.gainRelic(run, id));
    run.oils = ['swift-oil', 'star-oil'];
    const path = [0, 1, 2, 3].map((r) => run.map.byRow[r][0]);
    run.visited = path.map((n) => n.id);
    run.currentNode = path[3].id;
    screen = 'map';
  } else if (name === 'reward') {
    run.act = 1; run.hp = 49; run.gold = 186;
    growDeck(['twin-rods', 'eclipse-cut', 'silk-armor', 'curse-of-ashes', 'drumbeat', 'woven-net', 'steady-hands', 'gong-tap']);
    ['brass-lamp', 'teak-rods', 'spare-strings', 'moon-charm', 'poet-scroll'].forEach((id) => E.gainRelic(run, id));
    run.oils = ['fire-oil'];
    run.pendingReward = {
      kind: 'elite', gold: 54, taken: false, relic: 'eclipse-lens', oil: 'star-oil',
      cards: ['thousand-threads', 'gamelan-crescendo', 'golden-thread', 'mirror-puppet']
        .map((id, i) => ({ uid: 9600 + i, id, up: i === 1 })),
    };
    screen = 'reward';
  } else if (name === 'boss') {
    run.act = 2; run.map = E.generateMap(run.rng, 2);
    run.hp = 71; run.maxHp = 92; run.gold = 342;
    growDeck(['eclipse-cut', 'marionette-storm', 'dalang-mastery', 'thousand-threads', 'silk-armor', 'curse-of-nine-nights', 'golden-thread', 'mirror-puppet', 'storm-gamelan', 'unbreakable-screen', 'river-serpent', 'grand-entrance']);
    ['brass-lamp', 'teak-rods', 'silk-curtain', 'spare-strings', 'moon-charm', 'eclipse-lens', 'thread-spool', 'ancestor-bead'].forEach((id) => E.gainRelic(run, id));
    run.oils = ['fire-oil', 'might-oil', 'healing-oil'];
    E.startCombat(run, 'boss');
    const c = run.combat;
    const boss = c.enemies[0];
    boss.hp = Math.round(boss.maxHp * 0.58); boss.threads = 5; boss.exposed = 2; boss.curse = 6; boss.presence = 3;
    c.hero.block = 16; c.hero.presence = 4; c.hero.barrier = 4; c.turn = 6; c.cardsThisTurn = 1;
    c.hand = ['final-shadow', 'thousand-threads', 'golden-thread', 'unbreakable-screen', 'royal-decree']
      .map((id, i) => ({ uid: 9700 + i, id, up: i < 2 }));
    c.energy = 4; c.maxEnergy = 4;
    logLine = 'The Other Dalang pulls a string. Your own arm rises against you...';
    screen = 'combat';
  } else {
    screen = 'title';
    run = null;
  }
  render();
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) shotSetup(shot);
else render();
