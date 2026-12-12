// Rendering: every screen of the shadow play. Pure DOM built from engine
// state, with floating damage numbers and carved-leather cards.

import { CARD_BY_ID, cardCost, cardName, describeCard } from './cards.js';
import { ACTS, OILS } from './foes.js';
import { NODE_META, intentText, livingEnemies, relicById, oilSlots } from './engine.js';
import { heroArt, foeArt, cardArt, titleArt, arenaBackdrop } from './art.js';

const $ = (sel, root = document) => root.querySelector(sel);
export const view = () => $('#view');
export const topbar = () => $('#topbar');

export function el(tag, cls, html) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (html !== undefined) node.innerHTML = html;
  return node;
}

export function toast(text, ms = 2600) {
  const box = $('#toast');
  box.textContent = text;
  box.hidden = false;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => { box.hidden = true; }, ms);
}

export function floater(text, anchorEl, cls = '') {
  if (!anchorEl) return;
  const rect = anchorEl.getBoundingClientRect();
  const node = el('div', `floater ${cls}`, text);
  node.style.left = `${rect.left + rect.width / 2 + (Math.random() * 36 - 18)}px`;
  node.style.top = `${rect.top + rect.height * 0.32}px`;
  $('#floaters').appendChild(node);
  setTimeout(() => node.remove(), 1100);
}

// ---------- top bar ----------
export function renderTopbar(run, actions) {
  const bar = topbar();
  bar.innerHTML = '';
  bar.appendChild(el('span', 'brand', 'DALANG'));
  if (!run) {
    bar.appendChild(el('span', 'pill', 'Deck of Shadows'));
    return;
  }
  bar.appendChild(el('span', 'pill', `❤️ <b>${run.hp}/${run.maxHp}</b>`));
  bar.appendChild(el('span', 'pill', `🪙 <b>${run.gold}</b> gold`));
  bar.appendChild(el('span', 'pill', `🃏 Deck <b>${run.deck.length}</b>`));
  bar.appendChild(el('span', 'pill', `${ACTS[run.act].short}`));
  const relics = el('span', 'relic-row');
  for (const id of run.relics) {
    const r = relicById(id);
    const chip = el('span', 'relic-chip', r.icon);
    chip.title = `${r.name}: ${r.text}`;
    relics.appendChild(chip);
  }
  bar.appendChild(relics);
  const oils = el('span', 'relic-row');
  for (let i = 0; i < oilSlots(run); i++) {
    const oilId = run.oils[i];
    if (oilId) {
      const oil = OILS.find((o) => o.id === oilId);
      const chip = el('span', 'oil-chip', oil.icon);
      chip.title = `${oil.name}: ${oil.text} (click to use in combat)`;
      chip.onclick = () => actions.useOil(i);
      oils.appendChild(chip);
    } else {
      oils.appendChild(el('span', 'oil-chip empty', '·'));
    }
  }
  bar.appendChild(oils);
  bar.appendChild(el('span', 'spacer'));
  const seed = el('span', 'pill', `seed <b>${run.seedWord}</b>`);
  bar.appendChild(seed);
  const deckBtn = el('button', '', 'Deck (D)');
  deckBtn.onclick = actions.showDeck;
  const mapBtn = el('button', '', 'Map (M)');
  mapBtn.onclick = actions.showMapPeek;
  const helpBtn = el('button', '', 'Help (?)');
  helpBtn.onclick = actions.showHelp;
  const soundBtn = el('button', '', actions.muted ? '🔇' : '🔊');
  soundBtn.onclick = actions.toggleMute;
  bar.append(deckBtn, mapBtn, helpBtn, soundBtn);
}

// ---------- cards ----------
export function cardElement(inst, { playable = true, keyHint = null, price = null, sold = false } = {}) {
  const def = CARD_BY_ID[inst.id];
  const node = el('div', `card rarity-${def.rarity} type-${def.type}${playable ? '' : ' unplayable'}${sold ? ' sold' : ''}`);
  node.innerHTML = `
    <div class="cost">${cardCost(inst)}</div>
    <div class="card-name">${def.name}${inst.up ? ' <span class="upgraded-mark">+</span>' : ''}</div>
    <div class="card-art">${cardArt(def.art, def.type)}</div>
    <div class="card-type">${def.type.toUpperCase()}</div>
    <div class="card-text"><div>${describeCard(inst)}</div></div>
    ${keyHint ? `<div class="card-key">${keyHint}</div>` : ''}
    ${price !== null ? `<div class="price-tag">🪙 ${price}</div>` : ''}`;
  node.title = `${cardName(inst)} (${def.rarity} ${def.type})`;
  return node;
}

// ---------- title ----------
export function renderTitle(actions, { hasSave, dailySeed }) {
  const v = view();
  v.innerHTML = '';
  const screen = el('div', 'screen parchment');
  screen.innerHTML = `
    <div class="title-art">${titleArt()}</div>
    <h1 class="game-title">DALANG</h1>
    <div class="game-subtitle">DECK OF SHADOWS</div>
    <p class="title-blurb">You are Aruna, a young shadow puppeteer. The puppets have slipped
    their rods and the story is rewriting itself. Build your deck behind the lit screen,
    tie Threads to rogue shadows, ride the gamelan Tempo, and face the Other Dalang
    who is holding <i>your</i> strings.</p>
    <div class="title-stats">
      <span><b>60</b> cards</span><span><b>24</b> relics</span><span><b>27</b> shadow foes</span>
      <span><b>3</b> acts</span><span><b>10</b> events</span><span><b>8</b> oils</span>
    </div>`;
  const menu = el('div', 'menu');
  const startBtn = el('button', 'btn primary', '▶ Begin the Performance');
  startBtn.onclick = () => actions.startRun();
  const dailyBtn = el('button', 'btn', `🌅 Daily Seed (${dailySeed})`);
  dailyBtn.onclick = () => actions.startRun(dailySeed);
  menu.append(startBtn, dailyBtn);
  if (hasSave) {
    const contBtn = el('button', 'btn', '↩ Continue Saved Run');
    contBtn.onclick = actions.continueRun;
    menu.appendChild(contBtn);
  }
  const helpBtn = el('button', 'btn ghost', 'How to Play');
  helpBtn.onclick = actions.showHelp;
  menu.appendChild(helpBtn);
  screen.appendChild(menu);
  const seedLine = el('div', 'seed-line');
  seedLine.innerHTML = '<label for="seed-input">Custom seed:</label>';
  const input = el('input');
  input.id = 'seed-input';
  input.placeholder = 'type a seed word';
  input.maxLength = 40;
  const seedBtn = el('button', 'btn ghost', 'Play Seed');
  seedBtn.onclick = () => { if (input.value.trim()) actions.startRun(input.value.trim()); };
  input.onkeydown = (e) => { if (e.key === 'Enter') seedBtn.onclick(); };
  seedLine.append(input, seedBtn);
  screen.appendChild(seedLine);
  screen.appendChild(el('div', 'keys-hint',
    'Mouse or touch to play cards · Keys 1-9 select a card · E ends turn · D deck · M map'));
  v.appendChild(screen);
}

// ---------- map ----------
export function renderMap(run, actions, { peek = false } = {}) {
  const v = view();
  v.innerHTML = '';
  const banner = el('div', 'act-banner parchment');
  banner.innerHTML = `<h2>${ACTS[run.act].name}</h2><p>${ACTS[run.act].line}</p>
    <p style="font-style:normal;font-weight:bold;color:#8e2115">${peek ? 'Viewing the road ahead (Esc to close)' : 'Choose your next scene'}</p>`;
  v.appendChild(banner);
  const wrap = el('div', 'parchment');
  wrap.id = 'map-wrap';
  const scroll = el('div');
  scroll.id = 'map-scroll';
  const board = el('div');
  board.id = 'map-board';
  const rowGap = 60;
  const height = run.map.rows * rowGap + 46;
  board.style.height = `${height}px`;
  const pos = (node) => ({ x: node.x * 100, y: height - 44 - node.row * rowGap });
  const svgPaths = run.map.nodes.flatMap((node) => node.links.map((linkId) => {
    const target = run.map.nodes.find((n) => n.id === linkId);
    const a = pos(node);
    const b = pos(target);
    const walked = run.visited.includes(node.id) && (run.visited.includes(target.id) || run.currentNode === target.id);
    return `<path d="M ${a.x} ${a.y} Q ${(a.x + b.x) / 2} ${(a.y + b.y) / 2} ${b.x} ${b.y}"
      fill="none" stroke="${walked ? '#b3372a' : 'rgba(110,61,16,.55)'}"
      stroke-width="${walked ? 4.5 : 3}" vector-effect="non-scaling-stroke" stroke-dasharray="${walked ? '' : '7 7'}" stroke-linecap="round"/>`;
  })).join('');
  board.innerHTML = `<svg class="paths" viewBox="0 0 100 ${height}" preserveAspectRatio="none">${svgPaths}</svg>`;
  const available = new Set(actions.available.map((n) => n.id));
  for (const node of run.map.nodes) {
    const meta = NODE_META[node.type];
    const p = pos(node);
    const cls = ['map-node', node.type,
      run.visited.includes(node.id) ? 'visited' : '',
      run.currentNode === node.id ? 'current' : '',
      !peek && available.has(node.id) ? 'available' : ''].join(' ');
    const nodeEl = el('div', cls, `${meta.icon}<span class="node-label">${node.type === 'boss' ? 'BOSS' : meta.label}</span>`);
    nodeEl.style.left = `${p.x}%`;
    nodeEl.style.top = `${p.y}px`;
    nodeEl.title = meta.label;
    if (!peek && available.has(node.id)) nodeEl.onclick = () => actions.enterNode(node);
    board.appendChild(nodeEl);
  }
  scroll.appendChild(board);
  const legend = el('div');
  legend.id = 'map-legend';
  legend.innerHTML = `<h3>THE ROAD</h3>` + Object.entries(NODE_META)
    .map(([, m]) => `${m.icon} ${m.label}`).join('<br>')
    + `<br><br>❤️ ${run.hp}/${run.maxHp} HP<br>🪙 ${run.gold} gold<br>🃏 ${run.deck.length} cards<br>✨ ${run.relics.length} relics`;
  wrap.append(scroll, legend);
  v.appendChild(wrap);
  scroll.scrollTop = height;
}

// ---------- combat ----------
function statusChips(fighter, isHero) {
  const chips = [];
  const add = (text, cls, title) => chips.push(`<span class="status-chip ${cls}" title="${title}">${text}</span>`);
  if (fighter.presence) add(`⬆️ Presence ${fighter.presence}`, 'good', 'Deals +damage on every hit');
  if (fighter.exposed) add(`🎯 Exposed ${fighter.exposed}`, 'bad', 'Takes +50% attack damage');
  if (fighter.dimmed) add(`🌫️ Dimmed ${fighter.dimmed}`, 'bad', 'Deals 25% less damage');
  if (fighter.curse) add(`☠️ Curse ${fighter.curse}`, 'bad', 'Takes this much damage each turn, then it fades');
  if (!isHero && fighter.threads) add(`🧵 Threads ${fighter.threads}`, 'bad', 'Threads tied to this foe: spend them with Thread cards');
  if (isHero && fighter.barrier) add(`🛡️ Barrier ${fighter.barrier}`, 'good', 'Gains Guard at each turn start');
  if (isHero && fighter.thorns) add(`🌵 Thorns ${fighter.thorns}`, 'good', 'Attackers take damage');
  if (isHero && fighter.regen) add(`💚 Regen ${fighter.regen}`, 'good', 'Heals each turn');
  if (isHero && fighter.storm) add(`🥁 Storm ${fighter.storm}`, 'good', 'Damages ALL enemies at turn end');
  return chips.join('');
}

function fighterElement({ name, art, hp, maxHp, block, statuses, intent, uid, cls, targetable }) {
  const node = el('div', `fighter ${cls}${targetable ? ' targetable' : ''}`);
  if (uid) node.dataset.uid = uid;
  const pct = Math.max(0, Math.round((hp / maxHp) * 100));
  node.innerHTML = `
    ${intent ? `<div class="intent ${intent.cls}" title="${intent.label}"><span class="intent-icon">${intent.icon}</span>${intent.text}</div>` : ''}
    <div class="art">${art}</div>
    ${block > 0 ? `<div class="block-badge" title="Guard: blocks damage">🛡️ ${block}</div>` : ''}
    <div class="name">${name}</div>
    <div class="hpbar ${cls === 'hero' ? 'hero' : ''}"><div class="fill" style="width:${pct}%"></div>
      <div class="hptext">${hp} / ${maxHp}</div></div>
    <div class="status-row">${statuses}</div>`;
  return node;
}

export function renderCombat(run, actions, ui) {
  const v = view();
  v.innerHTML = '';
  const c = run.combat;
  const wrap = el('div', 'parchment');
  wrap.id = 'combat';
  const arena = el('div');
  arena.id = 'arena';
  arena.innerHTML = `<div class="arena-backdrop">${arenaBackdrop(run.act)}</div><div class="floor-line"></div>`;
  const hero = fighterElement({
    name: 'Aruna, the Dalang', art: heroArt(), hp: run.hp, maxHp: run.maxHp,
    block: c.hero.block, statuses: statusChips(c.hero, true), cls: 'hero',
  });
  hero.id = 'hero-fighter';
  arena.appendChild(hero);
  const enemiesBox = el('div');
  enemiesBox.id = 'enemies';
  for (const enemy of c.enemies) {
    if (enemy.dead) continue;
    const node = fighterElement({
      name: enemy.name, art: foeArt(enemy.art, enemy.tint), hp: enemy.hp, maxHp: enemy.maxHp,
      block: enemy.block, statuses: statusChips(enemy, false),
      intent: intentText(enemy), uid: enemy.uid, cls: 'enemy',
      targetable: ui.selectedCard !== null,
    });
    node.onclick = () => actions.clickEnemy(enemy.uid);
    enemiesBox.appendChild(node);
  }
  arena.appendChild(enemiesBox);
  wrap.appendChild(arena);
  wrap.appendChild(el('div', '', ui.log || '')).id = 'combat-log';

  const handZone = el('div');
  handZone.id = 'hand-zone';
  const drawPile = el('div', 'pile-btn', `<div class="pile-art">${c.drawPile.length}</div>DRAW PILE`);
  drawPile.onclick = () => actions.showPile('Draw pile', c.drawPile);
  const energy = el('div', '', `<div class="energy-num">${c.energy}/${c.maxEnergy + c.hero.energyPerTurn}</div><div class="energy-label">ENERGY</div>`);
  energy.id = 'energy-orb';
  energy.title = 'Energy: spend it to play cards. Refills each turn.';
  const center = el('div');
  const tempo = el('div', '', `TEMPO ${[1, 2, 0].map((n) =>
    `<span class="dot${c.cardsThisTurn % 3 > n || (c.cardsThisTurn > 0 && c.cardsThisTurn % 3 === 0 && n < 3) ? ' on' : ''}"></span>`).join('')} every 3rd card +4 dmg`);
  tempo.id = 'tempo-meter';
  const hand = el('div');
  hand.id = 'hand';
  c.hand.forEach((inst, i) => {
    const playable = cardCost(inst) <= c.energy;
    const cardEl = cardElement(inst, { playable, keyHint: i < 9 ? `${i + 1}` : null });
    const fan = c.hand.length > 1 ? (i - (c.hand.length - 1) / 2) * 3.2 : 0;
    cardEl.style.transform = `rotate(${fan}deg) translateY(${Math.abs(fan) * 2.2}px)`;
    if (ui.selectedCard === i) cardEl.classList.add('selected');
    cardEl.onclick = () => actions.clickCard(i);
    hand.appendChild(cardEl);
  });
  center.append(tempo, hand);
  const discardPile = el('div', 'pile-btn', `<div class="pile-art">${c.discard.length}</div>DISCARD`);
  discardPile.onclick = () => actions.showPile('Discard pile', c.discard);
  const endBtn = el('button', 'btn primary', 'End Turn ⏎');
  endBtn.id = 'end-turn';
  endBtn.onclick = actions.endTurn;
  handZone.append(drawPile, energy, center, discardPile, endBtn);
  wrap.appendChild(handZone);
  v.appendChild(wrap);
}

// ---------- reward / treasure ----------
export function renderReward(run, actions, { treasure = null } = {}) {
  const v = view();
  v.innerHTML = '';
  const screen = el('div', 'screen parchment');
  const panel = el('div', 'panel');
  if (treasure) {
    const relic = treasure.relicId ? relicById(treasure.relicId) : null;
    panel.innerHTML = `<h2>🧰 Treasure</h2><p class="sub">Behind the screen, someone left their best props.</p>
      ${relic ? `<div class="reward-line">${relic.icon} <b>${relic.name}</b>: ${relic.text}</div>` : ''}
      <div class="reward-line">🪙 Gold found in the prop chest.</div>`;
    const btn = el('button', 'btn primary', 'Take It All');
    btn.onclick = actions.afterReward;
    panel.appendChild(btn);
  } else {
    const r = run.pendingReward;
    const title = r.kind === 'boss' ? '🌑 Boss Defeated!' : r.kind === 'elite' ? '👹 Elite Defeated!' : '⚔️ Victory!';
    panel.innerHTML = `<h2>${title}</h2><p class="sub">The audience of fireflies applauds. Choose one card for your deck.</p>
      <div class="reward-line">🪙 <b>${r.gold}</b> gold</div>
      ${r.relic ? `<div class="reward-line">${relicById(r.relic).icon} Relic: <b>${relicById(r.relic).name}</b> - ${relicById(r.relic).text}</div>` : ''}
      ${r.oil ? `<div class="reward-line">${OILS.find((o) => o.id === r.oil).icon} Oil: <b>${OILS.find((o) => o.id === r.oil).name}</b></div>` : ''}`;
    const row = el('div', 'choice-row');
    for (const inst of r.cards) {
      const cardEl = cardElement(inst);
      cardEl.classList.add('static', 'choosable');
      cardEl.onclick = () => actions.claimReward(inst.uid);
      row.appendChild(cardEl);
    }
    panel.appendChild(row);
    const skip = el('button', 'btn ghost', 'Skip card (keep the deck lean)');
    skip.onclick = () => actions.claimReward(null);
    panel.appendChild(skip);
  }
  screen.appendChild(panel);
  v.appendChild(screen);
}

// ---------- shop ----------
export function renderShop(run, actions) {
  const v = view();
  v.innerHTML = '';
  const screen = el('div', 'screen parchment');
  const panel = el('div', 'panel');
  panel.innerHTML = `<h2>🏮 Night Market</h2>
    <p class="sub">"Everything here exists only while you look at it. You have 🪙 <b>${run.gold}</b> gold."</p>`;
  const grid = el('div', 'shop-grid');
  run.shop.cards.forEach((item, i) => {
    const cardEl = cardElement(item, { price: item.price, sold: item.sold, playable: run.gold >= item.price });
    cardEl.classList.add('static', 'choosable');
    cardEl.onclick = () => actions.buy('cards', i);
    grid.appendChild(cardEl);
  });
  panel.appendChild(grid);
  const grid2 = el('div', 'shop-grid');
  run.shop.relics.forEach((item, i) => {
    const r = relicById(item.id);
    const node = el('div', `relic-offer${item.sold ? ' sold' : ''}`,
      `<div class="relic-icon">${r.icon}</div><div class="relic-name">${r.name}</div>
       <div class="relic-text">${r.text}</div><div class="price-tag">🪙 ${item.price}</div>`);
    if (item.sold) node.style.filter = 'grayscale(.9) brightness(.7)';
    node.onclick = () => actions.buy('relics', i);
    grid2.appendChild(node);
  });
  run.shop.oils.forEach((item, i) => {
    const oil = OILS.find((o) => o.id === item.id);
    const node = el('div', 'relic-offer',
      `<div class="relic-icon">${oil.icon}</div><div class="relic-name">${oil.name}</div>
       <div class="relic-text">${oil.text}</div><div class="price-tag">🪙 ${item.price}</div>`);
    if (item.sold) node.style.filter = 'grayscale(.9) brightness(.7)';
    node.onclick = () => actions.buy('oils', i);
    grid2.appendChild(node);
  });
  panel.appendChild(grid2);
  const removeBtn = el('button', 'btn ghost',
    run.shop.removeUsed ? 'Card removal used' : `✂️ Remove a card from your deck (🪙 ${run.shop.removePrice})`);
  removeBtn.disabled = run.shop.removeUsed || run.gold < run.shop.removePrice;
  removeBtn.onclick = actions.shopRemove;
  const leaveBtn = el('button', 'btn primary', 'Leave the Market');
  leaveBtn.onclick = actions.leaveNode;
  const btnRow = el('div', 'choice-row');
  btnRow.append(removeBtn, leaveBtn);
  panel.appendChild(btnRow);
  screen.appendChild(panel);
  v.appendChild(screen);
}

// ---------- rest ----------
export function renderRest(run, actions) {
  const v = view();
  v.innerHTML = '';
  const screen = el('div', 'screen parchment');
  const panel = el('div', 'panel');
  panel.innerHTML = `<h2>🔥 Rest by the Lamp</h2>
    <p class="sub">The screen dims. Somewhere, a kettle sings. HP ${run.hp}/${run.maxHp}.</p>`;
  const options = el('div', 'rest-options');
  const heal = el('div', 'rest-card',
    `<div class="rest-icon">🍵</div><h3>Rest</h3><p>Heal <b>${Math.round(run.maxHp * 0.3)} HP</b> (30% of max). Tomorrow the shadows dance again.</p>`);
  heal.onclick = actions.restHeal;
  const smith = el('div', 'rest-card',
    `<div class="rest-icon">🔨</div><h3>Re-carve</h3><p>Upgrade one card in your deck. Sharper leather, deeper shadow.</p>`);
  smith.onclick = actions.restUpgradePick;
  options.append(heal, smith);
  panel.appendChild(options);
  screen.appendChild(panel);
  v.appendChild(screen);
}

// ---------- event ----------
export function renderEvent(run, actions) {
  const v = view();
  v.innerHTML = '';
  const ev = run.event;
  const screen = el('div', 'screen parchment');
  const panel = el('div', 'panel');
  panel.innerHTML = `<h2>❓ ${ev.title}</h2>
    <div class="event-art">${foeArt(ev.art)}</div>
    <p class="event-text">${ev.text}</p>`;
  const choices = el('div', 'event-choices');
  ev.choices.forEach((choice, i) => {
    const btn = el('button', 'btn', choice.label);
    if (choice.cost && run.gold < choice.cost) btn.disabled = true;
    btn.onclick = () => actions.eventChoice(i);
    choices.appendChild(btn);
  });
  panel.appendChild(choices);
  screen.appendChild(panel);
  v.appendChild(screen);
}

// ---------- act intro / end ----------
export function renderActIntro(run, actions) {
  const v = view();
  v.innerHTML = '';
  const screen = el('div', 'screen parchment');
  screen.innerHTML = `<div class="title-art">${titleArt()}</div>
    <h1 class="game-title" style="font-size:52px">${ACTS[run.act].name}</h1>
    <p class="title-blurb">${ACTS[run.act].line}</p>
    <p class="title-blurb">You rest between acts and recover. HP ${run.hp}/${run.maxHp} · Deck ${run.deck.length} cards · ${run.relics.length} relics.</p>`;
  const btn = el('button', 'btn primary', 'Raise the Screen');
  btn.onclick = actions.toMap;
  const menu = el('div', 'menu');
  menu.appendChild(btn);
  screen.appendChild(menu);
  v.appendChild(screen);
}

export function renderEnd(run, actions) {
  const v = view();
  v.innerHTML = '';
  const screen = el('div', 'screen parchment');
  const s = run.stats;
  screen.innerHTML = `<div class="title-art">${titleArt()}</div>
    <h1 class="game-title" style="font-size:56px">${run.won ? '🌅 DAWN BREAKS' : '🌑 THE SCREEN FALLS'}</h1>
    <p class="title-blurb">${run.won
      ? 'The Other Dalang bows, sets down your strings, and applauds. The story is yours again, Aruna. Every puppet in the village dances at sunrise.'
      : 'The lamp gutters out. But a good dalang knows: every fallen screen is just an intermission. The story waits for your hands.'}</p>
    <div class="end-stats">
      <div>ACT REACHED<b>${run.act + 1} / 3</b></div>
      <div>BATTLES WON<b>${s.battles + s.elites + s.bosses}</b></div>
      <div>ELITES<b>${s.elites}</b></div>
      <div>BOSSES<b>${s.bosses}</b></div>
      <div>CARDS PLAYED<b>${s.cardsPlayed}</b></div>
      <div>DECK SIZE<b>${run.deck.length}</b></div>
      <div>RELICS<b>${run.relics.length}</b></div>
      <div>GOLD EARNED<b>${s.goldEarned}</b></div>
    </div>
    <p class="keys-hint">Seed: ${run.seedWord}</p>`;
  const menu = el('div', 'menu');
  const again = el('button', 'btn primary', '▶ Perform Again');
  again.onclick = () => actions.startRun();
  const title = el('button', 'btn ghost', 'Title Screen');
  title.onclick = actions.toTitle;
  menu.append(again, title);
  screen.appendChild(menu);
  v.appendChild(screen);
}

// ---------- overlays ----------
export function showOverlay(html) {
  const overlay = $('#overlay');
  overlay.innerHTML = '';
  const panel = el('div', 'panel', html);
  overlay.appendChild(panel);
  overlay.hidden = false;
  overlay.onclick = (e) => { if (e.target === overlay) hideOverlay(); };
  return panel;
}
export function hideOverlay() { $('#overlay').hidden = true; }
export function overlayOpen() { return !$('#overlay').hidden; }

export function renderCardPicker(title, cards, onPick, { subtitle = '' } = {}) {
  const panel = showOverlay(`<h2>${title}</h2><p class="sub">${subtitle}</p>`);
  const grid = el('div', 'deck-grid');
  for (const inst of cards) {
    const cardEl = cardElement(inst);
    cardEl.classList.add('static', 'choosable');
    cardEl.onclick = () => { hideOverlay(); onPick(inst); };
    grid.appendChild(cardEl);
  }
  panel.appendChild(grid);
  const close = el('button', 'btn ghost', 'Close (Esc)');
  close.onclick = hideOverlay;
  panel.appendChild(close);
}

export function renderHelp() {
  showOverlay(`<h2>🎭 How to Play</h2>
  <p class="sub">A roguelike deckbuilder behind a shadow-puppet screen. Survive 3 acts and defeat the Other Dalang.</p>
  <table class="help-table">
    <tr><td>Goal</td><td>Cross each act's branching map, beat its boss, and finish Act III. Death ends the run; every seed is a new story.</td></tr>
    <tr><td>Combat</td><td>Each turn: 3 Energy, draw 5 cards. Click a card, then click an enemy if it needs a target. Keys 1-9 select, E ends the turn.</td></tr>
    <tr><td>Intents</td><td>The bubble above each foe shows exactly what it will do next: ⚔️ attack damage, 🛡️ guard, ⬆️ buff, ☠️ curse. Plan around it.</td></tr>
    <tr><td>Guard</td><td>Blocks damage, then expires at your next turn. Exposed foes take +50% damage; Dimmed foes deal 25% less; Curse ticks every turn.</td></tr>
    <tr><td>Tempo</td><td>Every 3rd card you play in one turn deals +4 damage. Sequence your hand like a gamelan song.</td></tr>
    <tr><td>Threads</td><td>Some cards tie Threads to foes. Thread Reaper and Thousand Threads spend them for heavy damage.</td></tr>
    <tr><td>Deck</td><td>Draft a card after every battle (or skip). Elites and bosses drop relics. Shops sell cards, relics and oils, and can remove a card. Rests heal or upgrade.</td></tr>
    <tr><td>Oils</td><td>One-use potions in the top bar. Click one during combat.</td></tr>
  </table>`);
}

export { livingEnemies };
