// The 60 cards of the shadow screen. Aruna fights with puppet rods, carved
// leather and gamelan rhythm: build Tempo by playing cards in sequence, tie
// Threads to enemies and spend them for heavy finishes.
//
// Keywords: Exposed (takes +50% attack damage), Dimmed (deals 25% less),
// Presence (+damage on every hit), Curse (poison that ticks each turn),
// Guard (block), Exhaust (gone for the fight), Tempo (every 3rd card you
// play in a turn strikes harder), Thread (a string tied to an enemy).

function card(id, name, cost, type, rarity, fx, art, note = '') {
  return { id, name, cost, type, rarity, fx, art, note };
}

export const CARDS = [
  // ---- the starting deck (4) ----
  card('rod-strike', 'Rod Strike', 1, 'attack', 'starter', { dmg: 6 }, 'rod'),
  card('leather-guard', 'Leather Guard', 1, 'skill', 'starter', { block: 5 }, 'shield'),
  card('quick-flick', 'Quick Flick', 0, 'attack', 'starter', { dmg: 4 }, 'flick'),
  card('deep-breath', 'Deep Breath', 1, 'skill', 'starter', { block: 4, draw: 1 }, 'breath'),

  // ---- common (22) ----
  card('twin-rods', 'Twin Rods', 1, 'attack', 'common', { dmg: 4, hits: 2 }, 'twin'),
  card('bamboo-spear', 'Bamboo Spear', 1, 'attack', 'common', { dmg: 8 }, 'spear'),
  card('shadow-slap', 'Shadow Slap', 1, 'attack', 'common', { dmg: 5, dimmed: 1 }, 'slap'),
  card('lantern-flare', 'Lantern Flare', 1, 'attack', 'common', { dmg: 5, exposed: 1 }, 'lantern'),
  card('thread-snare', 'Thread Snare', 1, 'attack', 'common', { dmg: 3, thread: 2 }, 'thread'),
  card('gong-tap', 'Gong Tap', 1, 'attack', 'common', { dmg: 7, aoe: true }, 'gong'),
  card('carved-screen', 'Carved Screen', 1, 'skill', 'common', { block: 8 }, 'screen'),
  card('duck-behind', 'Duck Behind', 0, 'skill', 'common', { block: 4 }, 'duck'),
  card('steady-hands', 'Steady Hands', 1, 'skill', 'common', { block: 6, draw: 1 }, 'hands'),
  card('oil-the-joints', 'Oil the Joints', 0, 'skill', 'common', { draw: 2, exhaust: true }, 'oil'),
  card('saron-ripple', 'Saron Ripple', 1, 'attack', 'common', { dmg: 3, hits: 3 }, 'saron'),
  card('kris-dart', 'Kris Dart', 1, 'attack', 'common', { dmg: 5, curse: 3 }, 'kris'),
  card('banana-leaf', 'Banana Leaf', 1, 'skill', 'common', { heal: 4, exhaust: true }, 'leaf'),
  card('puppet-dance', 'Puppet Dance', 1, 'skill', 'common', { draw: 2 }, 'dance'),
  card('string-pull', 'String Pull', 1, 'attack', 'common', { dmg: 6, thread: 1 }, 'pull'),
  card('heavy-curtain', 'Heavy Curtain', 2, 'skill', 'common', { block: 13 }, 'curtain'),
  card('ember-powder', 'Ember Powder', 1, 'attack', 'common', { dmg: 4, aoe: true, exposed: 1 }, 'ember'),
  card('night-market', 'Night Market Trick', 1, 'skill', 'common', { gold: 12, exhaust: true }, 'market'),
  card('low-sweep', 'Low Sweep', 1, 'attack', 'common', { dmg: 6, dimmed: 1, aoe: true }, 'sweep'),
  card('second-act', 'Second Act', 1, 'skill', 'common', { energy: 1, draw: 1, exhaust: true }, 'act'),
  card('tough-hide', 'Tough Hide', 1, 'skill', 'common', { block: 7, thread: 1 }, 'hide'),
  card('needle-throw', 'Needle Throw', 0, 'attack', 'common', { dmg: 3, curse: 2 }, 'needle'),

  // ---- uncommon (20) ----
  card('eclipse-cut', 'Eclipse Cut', 2, 'attack', 'uncommon', { dmg: 14, exposed: 2 }, 'eclipse'),
  card('marionette-storm', 'Marionette Storm', 2, 'attack', 'uncommon', { dmg: 3, hits: 5 }, 'storm'),
  card('gamelan-crescendo', 'Gamelan Crescendo', 2, 'attack', 'uncommon', { dmg: 9, aoe: true, draw: 1 }, 'crescendo'),
  card('silk-armor', 'Silk Armor', 2, 'skill', 'uncommon', { block: 12, draw: 1 }, 'silk'),
  card('curse-of-ashes', 'Curse of Ashes', 1, 'skill', 'uncommon', { curse: 7 }, 'ashes'),
  card('puppets-grin', "Puppet's Grin", 1, 'power', 'uncommon', { presence: 2 }, 'grin'),
  card('iron-screen', 'Iron Screen', 2, 'power', 'uncommon', { barrier: 4 }, 'iron'),
  card('thread-reaper', 'Thread Reaper', 1, 'attack', 'uncommon', { dmg: 5, spendThread: 6 }, 'reaper'),
  card('shadow-double', 'Shadow Double', 1, 'skill', 'uncommon', { block: 6, energy: 1 }, 'double'),
  card('river-serpent', 'River Serpent', 2, 'attack', 'uncommon', { dmg: 11, curse: 4 }, 'serpent'),
  card('temple-bell', 'Temple Bell', 1, 'skill', 'uncommon', { block: 5, aoeDimmed: 2 }, 'bell'),
  card('fast-fingers', 'Fast Fingers', 0, 'skill', 'uncommon', { draw: 2, energy: 1, exhaust: true }, 'fingers'),
  card('bone-puppet', 'Bone Puppet', 2, 'attack', 'uncommon', { dmg: 16, selfDmg: 3 }, 'bone'),
  card('moonlit-stage', 'Moonlit Stage', 1, 'power', 'uncommon', { regen: 2 }, 'moon'),
  card('spiked-frame', 'Spiked Frame', 1, 'power', 'uncommon', { thorns: 3 }, 'spikes'),
  card('grand-entrance', 'Grand Entrance', 2, 'attack', 'uncommon', { dmg: 10, aoe: true, exposed: 1 }, 'entrance'),
  card('quiet-interlude', 'Quiet Interlude', 1, 'skill', 'uncommon', { heal: 7, block: 5, exhaust: true }, 'interlude'),
  card('woven-net', 'Woven Net', 1, 'skill', 'uncommon', { threadAll: 2, dimmed: 1 }, 'net'),
  card('drumbeat', 'Drumbeat', 1, 'attack', 'uncommon', { dmg: 5, hits: 2, thread: 1 }, 'drum'),
  card('gilded-mask', 'Gilded Mask', 1, 'skill', 'uncommon', { block: 9, gold: 8 }, 'mask'),

  // ---- rare (14) ----
  card('final-shadow', 'The Final Shadow', 3, 'attack', 'rare', { dmg: 24, aoe: true }, 'final'),
  card('thousand-threads', 'Thousand Threads', 2, 'attack', 'rare', { dmg: 8, spendThread: 10, aoe: true }, 'thousand'),
  card('dalang-mastery', 'Dalang Mastery', 2, 'power', 'rare', { presence: 3, drawPerTurn: 1 }, 'mastery'),
  card('eclipse-heart', 'Eclipse Heart', 2, 'power', 'rare', { energyPerTurn: 1 }, 'heart'),
  card('volcano-dance', 'Volcano Dance', 3, 'attack', 'rare', { dmg: 6, hits: 4, aoe: true }, 'volcano'),
  card('phoenix-leather', 'Phoenix Leather', 2, 'skill', 'rare', { block: 16, heal: 8, exhaust: true }, 'phoenix'),
  card('curse-of-nine-nights', 'Curse of Nine Nights', 2, 'skill', 'rare', { curse: 14, exposed: 2 }, 'nights'),
  card('royal-decree', 'Royal Decree', 1, 'skill', 'rare', { draw: 3, energy: 1, exhaust: true }, 'decree'),
  card('mirror-puppet', 'Mirror Puppet', 2, 'attack', 'rare', { dmg: 12, block: 12 }, 'mirror'),
  card('storm-gamelan', 'Storm Gamelan', 2, 'power', 'rare', { storm: 4 }, 'stormgamelan'),
  card('golden-thread', 'Golden Thread', 1, 'skill', 'rare', { threadAll: 3, draw: 2 }, 'goldenthread'),
  card('ancestors-wrath', "Ancestors' Wrath", 3, 'attack', 'rare', { dmg: 34 }, 'ancestors'),
  card('unbreakable-screen', 'Unbreakable Screen', 2, 'skill', 'rare', { block: 22 }, 'unbreakable'),
  card('second-sunrise', 'Second Sunrise', 2, 'skill', 'rare', { heal: 14, draw: 2, exhaust: true }, 'sunrise'),
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));
export const STARTER_DECK = [
  'rod-strike', 'rod-strike', 'rod-strike', 'rod-strike', 'rod-strike',
  'leather-guard', 'leather-guard', 'leather-guard', 'leather-guard',
  'quick-flick', 'deep-breath',
];

// An upgraded card (+) hits harder, guards more, or costs less.
export function upgradedFx(cardDef) {
  const fx = { ...cardDef.fx };
  if (fx.dmg) fx.dmg += fx.hits && fx.hits > 2 ? 1 : 3;
  if (fx.block) fx.block += 4;
  if (fx.curse) fx.curse += 3;
  if (fx.heal) fx.heal += 4;
  if (fx.presence) fx.presence += 1;
  if (fx.barrier) fx.barrier += 2;
  if (fx.thorns) fx.thorns += 2;
  if (fx.regen) fx.regen += 1;
  if (fx.storm) fx.storm += 2;
  if (fx.spendThread) fx.spendThread += 4;
  if (fx.thread) fx.thread += 1;
  if (fx.threadAll) fx.threadAll += 1;
  if (!fx.dmg && !fx.block && !fx.curse && !fx.heal) fx.draw = (fx.draw || 0) + 1;
  return fx;
}

export function cardFx(instance) {
  const def = CARD_BY_ID[instance.id];
  return instance.up ? upgradedFx(def) : def.fx;
}

export function cardCost(instance) {
  return CARD_BY_ID[instance.id].cost;
}

export function cardName(instance) {
  return CARD_BY_ID[instance.id].name + (instance.up ? '+' : '');
}

// Human-readable card text, built from the effect so it can never lie.
export function describeCard(instance) {
  const def = CARD_BY_ID[instance.id];
  const fx = cardFx(instance);
  const parts = [];
  if (fx.dmg) {
    const hits = fx.hits && fx.hits > 1 ? ` <b>${fx.hits}</b> times` : '';
    const scope = fx.aoe ? ' to <b>ALL</b> enemies' : '';
    parts.push(`Deal <b>${fx.dmg}</b> damage${hits}${scope}.`);
  }
  if (fx.spendThread) parts.push(`Spend all <b>Threads</b>: +<b>${fx.spendThread}</b> damage each.`);
  if (fx.thread) parts.push(`Tie <b>${fx.thread}</b> Thread${fx.thread > 1 ? 's' : ''}.`);
  if (fx.threadAll) parts.push(`Tie <b>${fx.threadAll}</b> Threads to ALL enemies.`);
  if (fx.block) parts.push(`Gain <b>${fx.block}</b> Guard.`);
  if (fx.exposed) parts.push(`Apply <b>${fx.exposed}</b> Exposed.`);
  if (fx.dimmed) parts.push(`Apply <b>${fx.dimmed}</b> Dimmed.`);
  if (fx.aoeDimmed) parts.push(`Apply <b>${fx.aoeDimmed}</b> Dimmed to ALL enemies.`);
  if (fx.curse) parts.push(`Apply <b>${fx.curse}</b> Curse.`);
  if (fx.presence) parts.push(`Gain <b>${fx.presence}</b> Presence.`);
  if (fx.barrier) parts.push(`Gain <b>${fx.barrier}</b> Guard at each turn start.`);
  if (fx.thorns) parts.push(`Attackers take <b>${fx.thorns}</b> damage.`);
  if (fx.regen) parts.push(`Heal <b>${fx.regen}</b> HP each turn.`);
  if (fx.storm) parts.push(`At turn end, deal <b>${fx.storm}</b> damage to ALL enemies.`);
  if (fx.drawPerTurn) parts.push(`Draw <b>${fx.drawPerTurn}</b> extra card each turn.`);
  if (fx.energyPerTurn) parts.push(`Gain <b>${fx.energyPerTurn}</b> extra Energy each turn.`);
  if (fx.draw) parts.push(`Draw <b>${fx.draw}</b> card${fx.draw > 1 ? 's' : ''}.`);
  if (fx.energy) parts.push(`Gain <b>${fx.energy}</b> Energy.`);
  if (fx.heal) parts.push(`Heal <b>${fx.heal}</b> HP.`);
  if (fx.gold) parts.push(`Gain <b>${fx.gold}</b> gold.`);
  if (fx.selfDmg) parts.push(`Lose <b>${fx.selfDmg}</b> HP.`);
  if (fx.exhaust) parts.push('<i>Exhaust.</i>');
  return parts.join(' ');
}

export function needsTarget(instance) {
  const fx = cardFx(instance);
  return Boolean((fx.dmg && !fx.aoe) || fx.exposed || fx.dimmed || fx.curse || fx.thread || fx.spendThread);
}

export function draftPool(rng, act) {
  // Rarity odds grow kinder in later acts.
  const rareChance = 0.06 + act * 0.03;
  const uncommonChance = 0.34 + act * 0.04;
  const roll = rng.next();
  const rarity = roll < rareChance ? 'rare' : roll < rareChance + uncommonChance ? 'uncommon' : 'common';
  return CARDS.filter((c) => c.rarity === rarity);
}
