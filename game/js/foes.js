// 27 shadow foes, 24 relics, 8 oils and 10 events. Every foe telegraphs its
// intent: attack (with the number), defend, buff, curse or summon, so a turn
// is always a plan, never a guess.

function foe(id, name, hp, art, moves, tint) {
  return { id, name, hp, art, moves, tint };
}
// move kinds: hit (dmg x hits), guard, buff (presence), curse (apply to hero),
// dim (hero deals less), expose (hero takes more), heal, summon
const hit = (dmg, hits = 1) => ({ kind: 'hit', dmg, hits });
const guard = (amount) => ({ kind: 'guard', amount });
const buff = (amount) => ({ kind: 'buff', amount });
const curse = (amount) => ({ kind: 'curse', amount });
const dim = (amount) => ({ kind: 'dim', amount });
const expose = (amount) => ({ kind: 'expose', amount });
const heal = (amount) => ({ kind: 'heal', amount });
const summon = (foeId) => ({ kind: 'summon', foeId });

export const ACTS = [
  { name: 'Act I - Village of Bamboo', short: 'Village of Bamboo',
    line: 'The screen is lit. The village shadows have slipped their rods.' },
  { name: 'Act II - River of Glass', short: 'River of Glass',
    line: 'Upstream, the river remembers every drowned performance.' },
  { name: 'Act III - Court of the Eclipse', short: 'Court of the Eclipse',
    line: 'Behind the last curtain, something is holding your strings.' },
];

export const FOES_BY_ACT = [
  [ // Act I
    foe('bamboo-sprite', 'Bamboo Sprite', 22, 'sprite', [hit(6), hit(5), guard(6)], '#3f7a3a'),
    foe('rice-thief', 'Rice Thief', 26, 'thief', [hit(7), hit(4, 2), dim(1)], '#8a6a2f'),
    foe('pond-frog', 'Pond Frog King', 30, 'frog', [hit(8), guard(8), hit(6)], '#2f6f4f'),
    foe('kite-hawk', 'Kite Hawk', 21, 'hawk', [hit(5, 2), hit(9), expose(1)], '#7a4a8e'),
    foe('ash-dog', 'Ash Dog', 24, 'dog', [hit(7), hit(7), buff(1)], '#6e3a2a'),
    foe('gong-keeper', 'Gong Keeper', 33, 'keeper', [guard(10), hit(9), curse(2)], '#5e4a1f'),
  ],
  [ // Act II
    foe('glass-eel', 'Glass Eel', 36, 'eel', [hit(8, 2), hit(12), dim(2)], '#1f6f6b'),
    foe('ferry-ghost', 'Ferry Ghost', 39, 'ghost', [hit(11), curse(3), hit(8)], '#4a5a8e'),
    foe('net-weaver', 'Net Weaver', 38, 'weaver', [guard(12), hit(10), expose(2)], '#6b3a6e'),
    foe('mud-buffalo', 'Mud Buffalo', 50, 'buffalo', [hit(14), hit(9), buff(2)], '#4f3a26'),
    foe('rain-dancer', 'Rain Dancer', 34, 'dancer', [hit(6, 3), heal(8), hit(11)], '#2a6e8e'),
    foe('crocodile-priest', 'Crocodile Priest', 45, 'croc', [hit(13), guard(12), curse(3)], '#2f5e3a'),
  ],
  [ // Act III
    foe('court-jester', 'Court Jester', 47, 'jester', [hit(9, 2), dim(2), hit(15)], '#8e2a4a'),
    foe('iron-guardian', 'Iron Guardian', 60, 'guardian', [guard(16), hit(16), hit(12)], '#4a4a55'),
    foe('eclipse-moth', 'Eclipse Moth', 42, 'moth', [curse(4), hit(12), expose(2)], '#3a2a6e'),
    foe('shadow-bride', 'Shadow Bride', 52, 'bride', [hit(14), heal(10), hit(9, 2)], '#6e2a3a'),
    foe('volcano-imp', 'Volcano Imp', 40, 'imp', [hit(7, 3), buff(2), hit(13)], '#a03a1f'),
    foe('mirror-knight', 'Mirror Knight', 57, 'knight', [hit(15), guard(14), hit(10, 2)], '#5a6e7a'),
  ],
];

export const ELITES_BY_ACT = [
  [
    foe('tiger-of-teak', 'Tiger of Teak', 64, 'tiger', [hit(11), hit(7, 2), buff(2), hit(14)], '#a05a1f'),
    foe('banyan-witch', 'Banyan Witch', 58, 'witch', [curse(4), hit(12), summon('bamboo-sprite'), hit(9, 2)], '#3a5e2a'),
  ],
  [
    foe('river-dragon', 'River Dragon', 88, 'dragon', [hit(15), hit(9, 2), guard(14), buff(2)], '#1f5e6b'),
    foe('drowned-queen', 'Drowned Queen', 82, 'queen', [hit(13), curse(5), heal(12), hit(10, 2)], '#2a4a7a'),
  ],
  [
    foe('eclipse-general', 'Eclipse General', 116, 'general', [hit(18), hit(11, 2), buff(3), guard(18)], '#4a2a5e'),
    foe('nine-tailed-fox', 'Nine-Tailed Fox', 106, 'fox', [hit(8, 3), dim(2), hit(17), expose(2)], '#a03a5e'),
  ],
];

export const BOSSES = [
  foe('barong-of-ashes', 'Barong of Ashes', 104, 'barong',
    [hit(13), guard(14), hit(8, 2), buff(2), hit(17)], '#8e3a1f'),
  foe('serpent-of-glass', 'Serpent of the Glass River', 150, 'serpentboss',
    [hit(16), curse(4), hit(10, 2), guard(16), buff(2), hit(20)], '#1f6f6b'),
  foe('the-other-dalang', 'The Other Dalang', 182, 'dalang',
    [hit(18), summon('court-jester'), hit(12, 2), expose(2), buff(3), hit(24)], '#241407'),
];

export const ALL_FOES = [...FOES_BY_ACT.flat(), ...ELITES_BY_ACT.flat(), ...BOSSES];
export const FOE_BY_ID = Object.fromEntries(ALL_FOES.map((f) => [f.id, f]));

// ---- 24 relics ----
function relic(id, name, icon, text, hook) { return { id, name, icon, text, hook }; }
export const RELICS = [
  relic('brass-lamp', 'Brass Lamp', '🪔', 'Start each fight with 6 Guard.', 'startBlock6'),
  relic('teak-rods', 'Teak Rods', '🥢', 'Start each fight with 1 Presence.', 'startPresence1'),
  relic('silk-curtain', 'Silk Curtain', '🎭', 'Draw 1 extra card on turn 1.', 'firstDraw'),
  relic('gong-of-dawn', 'Gong of Dawn', '🔔', 'Heal 6 HP after every fight.', 'healAfterFight'),
  relic('lucky-coin', 'Lucky Coin', '🪙', 'Gain 25% more gold.', 'goldBonus'),
  relic('spare-strings', 'Spare Strings', '🧵', 'Tie 1 Thread to a random enemy each turn.', 'threadEachTurn'),
  relic('iron-fan', 'Iron Fan', '🪭', 'Gain 3 Guard at each turn end.', 'endBlock3'),
  relic('moon-charm', 'Moon Charm', '🌙', 'Start each fight with 1 extra Energy.', 'startEnergy'),
  relic('tiger-claw', 'Tiger Claw', '🐯', 'Your first attack each fight deals +8 damage.', 'firstHitBonus'),
  relic('river-pearl', 'River Pearl', '🦪', 'Oils are 40% stronger.', 'oilBoost'),
  relic('bamboo-flute', 'Bamboo Flute', '🎋', 'Every 3rd card each turn also draws 1.', 'tempoDraw'),
  relic('ashen-mask', 'Ashen Mask', '👺', 'Enemies start each fight Dimmed 1.', 'startDimmed'),
  relic('golden-kris', 'Golden Kris', '🗡️', 'Elites and bosses take +3 damage from every hit.', 'eliteBane'),
  relic('woven-basket', 'Woven Basket', '🧺', 'Carry 1 extra oil.', 'extraOilSlot'),
  relic('ancestor-bead', 'Ancestor Bead', '📿', 'Revive once at 30% HP instead of dying.', 'revive'),
  relic('storm-drum', 'Storm Drum', '🥁', 'Deal 3 damage to ALL enemies at each turn start.', 'stormStart'),
  relic('jade-screen', 'Jade Screen', '🟩', 'Guard no longer expires at turn start (keeps half).', 'keepHalfBlock'),
  relic('poet-scroll', "Poet's Scroll", '📜', 'Card rewards offer 4 cards instead of 3.', 'extraDraft'),
  relic('merchant-scale', 'Merchant Scale', '⚖️', 'Shop prices are 20% lower.', 'shopDiscount'),
  relic('volcano-stone', 'Volcano Stone', '🌋', 'Curse you apply is +2 stronger.', 'curseBonus'),
  relic('eclipse-lens', 'Eclipse Lens', '🔭', 'Exposed enemies take +75% damage instead of +50%.', 'exposedBoost'),
  relic('puppet-heart', 'Puppet Heart', '🫀', '+12 Max HP. Heal 12 now.', 'maxHp12'),
  relic('thread-spool', 'Thread Spool', '🧶', 'Threads deal +2 damage when spent.', 'threadBonus'),
  relic('final-curtain', 'Final Curtain', '🌅', 'Bosses start the fight with 10% less HP.', 'bossWeak'),
];

// ---- 8 oils (potions) ----
function oil(id, name, icon, text, fx) { return { id, name, icon, text, fx }; }
export const OILS = [
  oil('fire-oil', 'Fire Oil', '🔥', 'Deal 14 damage to an enemy.', { dmg: 14, target: true }),
  oil('stone-oil', 'Stone Oil', '🪨', 'Gain 14 Guard.', { block: 14 }),
  oil('swift-oil', 'Swift Oil', '💨', 'Gain 2 Energy.', { energy: 2 }),
  oil('healing-oil', 'Healing Oil', '🌿', 'Heal 12 HP.', { heal: 12 }),
  oil('curse-oil', 'Curse Oil', '☠️', 'Apply 9 Curse to an enemy.', { curse: 9, target: true }),
  oil('might-oil', 'Might Oil', '💪', 'Gain 2 Presence this fight.', { presence: 2 }),
  oil('thread-oil', 'Thread Oil', '🧵', 'Tie 4 Threads to ALL enemies.', { threadAll: 4 }),
  oil('star-oil', 'Star Oil', '⭐', 'Draw 3 cards.', { draw: 3 }),
];

// ---- 10 events ----
export const EVENTS = [
  { id: 'old-dalang', art: 'keeper', title: 'The Old Dalang',
    text: 'An old puppeteer watches your hands, not your face. "Your strings sing, child. Let me tune one puppet, or take my spare lamp oil."',
    choices: [
      { label: 'Upgrade a random card', fx: 'upgradeRandom' },
      { label: 'Take a random oil', fx: 'gainOil' },
      { label: 'Bow and walk on', fx: 'nothing' },
    ] },
  { id: 'river-shrine', art: 'ghost', title: 'River Shrine',
    text: 'Coins glint under clear water. The shrine keeper is asleep, or pretending. The river is patient either way.',
    choices: [
      { label: 'Offer 40 gold: heal 18 HP', fx: 'payHeal', cost: 40 },
      { label: 'Take the coins (+70 gold, Curse of guilt: lose 6 HP)', fx: 'stealCoins' },
      { label: 'Leave an offering of silence', fx: 'nothing' },
    ] },
  { id: 'torn-puppet', art: 'sprite', title: 'The Torn Puppet',
    text: 'A hero puppet lies torn at the roadside, its painted smile intact. Mending it will take time and thread from your own kit.',
    choices: [
      { label: 'Mend it (lose 5 HP, gain a relic)', fx: 'mendRelic' },
      { label: 'Take its golden rods (+1 Presence card)', fx: 'gainCardPresence' },
      { label: 'It is not your story', fx: 'nothing' },
    ] },
  { id: 'gamelan-practice', art: 'dancer', title: 'Gamelan Practice',
    text: 'Village children hammer a borrowed gamelan, gloriously off-beat. They beg you to conduct one song with your puppet rods.',
    choices: [
      { label: 'Conduct (gain a rare card)', fx: 'gainRareCard' },
      { label: 'Teach rhythm (upgrade 2 random cards)', fx: 'upgradeTwo' },
      { label: 'Applaud and go', fx: 'healSmall' },
    ] },
  { id: 'shadow-market', art: 'thief', title: 'Shadow Market',
    text: 'Behind the screen, a merchant sells things that only exist while nobody looks directly at them.',
    choices: [
      { label: 'Buy a mystery relic (90 gold)', fx: 'buyRelic', cost: 90 },
      { label: 'Sell a memory (remove a card, +50 gold)', fx: 'sellMemory' },
      { label: 'Look away', fx: 'nothing' },
    ] },
  { id: 'volcano-ash', art: 'imp', title: 'Ashfall',
    text: 'Warm ash drifts down like grey snow. The puppets in your pack stir; ash makes leather remember fire.',
    choices: [
      { label: 'Breathe it in (+8 Max HP, lose 8 HP)', fx: 'ashBreath' },
      { label: 'Collect ash (gain Curse Oil)', fx: 'gainCurseOil' },
      { label: 'Shelter under the screen (heal 8)', fx: 'heal8' },
    ] },
  { id: 'mirror-lake', art: 'bride', title: 'Mirror Lake',
    text: 'Your reflection is holding strings. You are the puppet. It smiles first, which is rude.',
    choices: [
      { label: 'Trade places (swap a random card for a rare)', fx: 'mirrorTrade' },
      { label: 'Shatter the surface (lose 7 HP, +80 gold)', fx: 'shatterLake' },
      { label: 'Walk backwards away', fx: 'nothing' },
    ] },
  { id: 'hungry-stage', art: 'frog', title: 'The Hungry Stage',
    text: 'An empty stage, a single lamp, an audience of fireflies. They have paid in light. Perform something.',
    choices: [
      { label: 'Perform the war dance (fight an elite for a relic)', fx: 'eliteFight' },
      { label: 'Perform a comedy (heal 12, +30 gold)', fx: 'comedy' },
      { label: 'Stage fright', fx: 'nothing' },
    ] },
  { id: 'thread-spider', art: 'weaver', title: 'The Thread Spider',
    text: 'A spider the size of a gamelan gong offers you silk stronger than iron, if you let it measure your wrist.',
    choices: [
      { label: 'Accept (gain Thread Spool relic, lose 6 HP)', fx: 'spiderGift' },
      { label: 'Buy silk (60 gold, gain Golden Thread card)', fx: 'buySilk', cost: 60 },
      { label: 'Politely decline', fx: 'nothing' },
    ] },
  { id: 'eclipse-well', art: 'moth', title: 'Eclipse Well',
    text: 'The well water shows the moon eating the sun, though the sky is clear. Something below is rehearsing the ending.',
    choices: [
      { label: 'Drink (gain 1 Energy every fight, lose 10 Max HP)', fx: 'eclipseDrink' },
      { label: 'Drop a coin (+1 oil, heal 6)', fx: 'wellCoin' },
      { label: 'Cover the well', fx: 'nothing' },
    ] },
];
