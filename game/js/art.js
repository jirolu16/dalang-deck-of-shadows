// Hand-drawn SVG silhouettes in the wayang style: black carved leather with
// gold trim against the lit screen. No image files, everything is code.

const GOLD = '#d9a441';
const INK = '#241407';

function puppet(body, tint, extra = '') {
  return `<svg viewBox="0 0 200 260" xmlns="http://www.w3.org/2000/svg" role="img">
    <circle cx="100" cy="96" r="86" fill="rgba(246,196,83,.38)"/>
    <circle cx="100" cy="96" r="86" fill="none" stroke="rgba(169,124,47,.55)" stroke-width="2" stroke-dasharray="4 7"/>
    <ellipse cx="100" cy="248" rx="62" ry="9" fill="rgba(60,30,0,.35)"/>
    <path d="M64 150 L136 150 L150 224 L50 224 Z" fill="${tint}" opacity=".9" stroke="${GOLD}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M58 176 L142 176 M54 200 L146 200" stroke="${GOLD}" stroke-width="2.5" opacity=".8"/>
    <path d="${body}" fill="${INK}" stroke="${GOLD}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M74 104 L126 150 L116 162 L66 116 Z" fill="${GOLD}" opacity=".92"/>
    ${extra}
    <path d="M100 252 L100 196" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    <circle cx="100" cy="254" r="5" fill="${tint}"/>
  </svg>`;
}
const eye = (x, y) => `<circle cx="${x}" cy="${y}" r="4.5" fill="#f6c453"/>`;
const crown = (x, y, s = 1) =>
  `<path d="M${x - 26 * s} ${y} L${x - 18 * s} ${y - 30 * s} L${x - 6 * s} ${y - 12 * s} L${x} ${y - 40 * s} L${x + 8 * s} ${y - 13 * s} L${x + 19 * s} ${y - 31 * s} L${x + 27 * s} ${y} Z" fill="${GOLD}" stroke="${INK}" stroke-width="2"/>`;
const wing = (x, y, flip = 1) =>
  `<path d="M${x} ${y} q${52 * flip} -34 ${74 * flip} -6 q-${30 * flip} 4 ${-40 * flip} 18 q${26 * flip} 2 ${34 * flip} 16 q-${38 * flip} 10 ${-68 * flip} -4 Z" fill="${INK}" stroke="${GOLD}" stroke-width="2.5"/>`;
const horn = (x, y, flip = 1) =>
  `<path d="M${x} ${y} q${26 * flip} -26 ${44 * flip} -30 q-${16 * flip} 22 ${-30 * flip} 40 Z" fill="${GOLD}" stroke="${INK}" stroke-width="2"/>`;
const tail = (x, y, flip = 1) =>
  `<path d="M${x} ${y} q${58 * flip} 6 ${66 * flip} -44 q4 40 ${-30 * flip} 58 q-${20 * flip} 10 ${-36 * flip} 2 Z" fill="${INK}" stroke="${GOLD}" stroke-width="2.5"/>`;

const BODIES = {
  hero: 'M100 34 q16 2 17 18 q1 13 -8 20 l26 30 q22 8 30 26 l-12 6 q-12 -16 -30 -22 l6 44 q16 30 12 58 l-16 4 q-6 -30 -16 -48 l-8 48 -17 -3 q0 -30 10 -56 l-4 -42 q-18 4 -30 18 l-12 -7 q10 -20 30 -28 l24 -28 q-10 -8 -9 -21 q1 -15 17 -17 Z',
  sprite: 'M100 58 q14 0 15 14 q0 11 -7 16 l20 22 q18 6 24 20 l-10 6 q-10 -12 -24 -17 l8 40 q12 24 8 44 l-14 3 q-5 -24 -13 -38 l-6 38 -15 -2 q0 -24 8 -44 l-6 -38 q-14 4 -24 15 l-10 -6 q8 -16 24 -22 l18 -22 q-8 -6 -7 -16 q1 -13 15 -13 Z',
  thief: 'M96 44 q15 -2 18 12 q2 12 -6 19 l30 18 q20 2 32 16 l-10 9 q-14 -12 -32 -14 l14 40 q20 24 20 50 l-16 2 q-10 -26 -24 -42 l-2 44 -16 0 q-4 -28 4 -52 l-12 -38 q-16 8 -26 22 l-12 -6 q6 -20 24 -30 l20 -24 q-9 -7 -8 -18 q0 -9 6 -8 Z',
  frog: 'M52 150 q-16 -34 14 -52 q10 -22 34 -22 q24 0 34 22 q30 18 14 52 q18 26 6 48 l-20 6 q2 -22 -8 -34 l-52 0 q-10 12 -8 34 l-20 -6 q-12 -22 6 -48 Z',
  hawk: 'M100 52 q13 0 15 12 l26 8 -22 10 q16 26 12 56 l22 44 -18 4 -16 -34 -8 40 -14 -2 -4 -42 -20 30 -16 -8 20 -40 q-8 -32 6 -58 l-20 -12 24 -6 q2 -12 13 -12 Z',
  dog: 'M40 168 q-8 -40 30 -52 l14 -34 16 22 q34 -12 56 8 l26 -14 4 16 -24 18 q8 30 -6 52 l-6 30 -16 0 -4 -32 -44 4 -8 30 -16 -2 2 -34 q-16 -2 -24 -12 Z',
  keeper: 'M100 40 q16 0 17 16 q1 12 -8 19 l24 26 q24 6 34 24 l-12 7 q-12 -15 -30 -20 l8 42 q18 28 14 56 l-16 4 q-7 -28 -17 -46 l-7 46 -17 -3 q1 -28 11 -54 l-6 -40 q-17 5 -28 19 l-12 -7 q9 -19 29 -27 l22 -26 q-9 -8 -8 -20 q1 -16 16 -16 Z',
  eel: 'M30 210 q30 -70 74 -78 q40 -8 62 -52 l18 10 q-16 52 -58 66 q-38 12 -58 54 Z M150 66 q16 -18 34 -14 l-12 18 q10 4 12 14 q-18 8 -34 -4 Z',
  ghost: 'M100 36 q34 0 38 44 q3 40 -6 74 l-10 44 -12 -26 -10 30 -11 -30 -11 26 -10 -44 q-9 -34 -6 -74 q4 -44 38 -44 Z',
  weaver: 'M100 92 q30 0 34 34 q3 30 -14 46 l30 34 -12 12 -34 -30 -4 30 -14 0 -4 -30 -34 30 -12 -12 30 -34 q-17 -16 -14 -46 q4 -34 34 -34 Z M58 108 l-34 -26 8 -12 34 22 Z M142 108 l34 -26 -8 -12 -34 22 Z M62 168 l-38 16 6 14 38 -12 Z M138 168 l38 16 -6 14 -38 -12 Z',
  buffalo: 'M34 158 q-10 -44 34 -58 q8 -24 32 -24 q26 0 34 24 q38 12 34 52 q14 24 2 44 l-20 4 q0 -20 -10 -32 l-72 0 q-10 12 -10 32 l-20 -4 q-10 -18 -4 -38 Z',
  dancer: 'M100 40 q15 0 16 15 q1 12 -8 18 l34 14 q20 0 32 12 l-9 10 q-14 -10 -32 -10 l-4 34 q26 18 34 50 l-15 6 q-12 -26 -30 -40 l-6 44 -16 -2 q0 -26 8 -46 q-20 12 -30 38 l-15 -6 q8 -30 32 -48 l-6 -32 q-16 2 -28 14 l-11 -9 q10 -16 30 -20 l28 -16 q-9 -7 -8 -18 q1 -14 16 -14 Z',
  croc: 'M22 196 q6 -30 44 -38 l6 -30 14 22 q44 -16 76 2 l16 -22 10 26 q14 20 4 40 l-14 8 -8 -24 -96 6 -6 22 -16 -2 2 -24 q-24 2 -32 14 Z',
  jester: 'M100 62 q15 0 16 14 q1 11 -7 17 l26 24 q22 6 30 24 l-12 6 q-11 -15 -28 -20 l8 40 q16 28 12 54 l-16 3 q-6 -26 -15 -44 l-8 44 -16 -2 q0 -26 10 -52 l-6 -38 q-16 5 -27 18 l-11 -7 q8 -18 27 -26 l21 -24 q-8 -7 -7 -17 q1 -14 15 -14 Z',
  guardian: 'M62 78 h76 l10 60 -14 8 6 62 -22 4 -8 -52 h-20 l-8 52 -22 -4 6 -62 -14 -8 Z M100 26 q22 0 24 24 q1 18 -12 26 h-24 q-13 -8 -12 -26 q2 -24 24 -24 Z',
  moth: 'M100 84 q16 0 18 20 q2 34 -8 62 l-10 34 -10 -34 q-10 -28 -8 -62 q2 -20 18 -20 Z',
  bride: 'M100 38 q16 0 17 16 q1 12 -8 19 l22 24 q20 8 26 24 l-12 6 q-10 -14 -26 -19 l14 52 q14 26 10 52 l-30 6 -30 -6 q-4 -26 10 -52 l12 -52 q-15 5 -25 19 l-12 -6 q6 -16 26 -24 l22 -24 q-9 -7 -8 -19 q1 -16 17 -16 Z',
  imp: 'M100 66 q14 0 15 13 q1 10 -6 15 l22 20 q18 5 25 20 l-11 6 q-9 -12 -24 -16 l6 34 q14 22 10 44 l-14 3 q-5 -22 -13 -36 l-7 36 -15 -2 q0 -22 9 -44 l-5 -32 q-14 4 -23 15 l-10 -6 q7 -15 23 -21 l18 -20 q-7 -6 -6 -15 q1 -12 14 -12 Z',
  knight: 'M100 30 q20 0 22 22 l4 26 -16 10 22 22 q20 8 26 26 l-13 6 q-9 -15 -26 -20 l6 40 q14 26 10 50 l-16 3 q-6 -24 -15 -42 l-8 42 -16 -2 q0 -24 10 -50 l-4 -38 q-16 5 -26 18 l-12 -7 q8 -18 27 -26 l20 -22 -14 -10 4 -26 q2 -22 22 -22 Z',
  tiger: 'M28 176 q-6 -46 40 -60 l10 -36 18 24 q40 -14 64 10 l24 -18 6 18 -24 22 q10 32 -4 56 l-8 26 -16 -2 -2 -30 -50 6 -10 28 -16 -4 4 -30 q-24 0 -36 -10 Z',
  witch: 'M100 52 q15 0 16 15 q1 11 -7 17 l28 20 q22 4 32 20 l-11 8 q-12 -13 -30 -17 l10 44 q16 26 12 50 l-16 3 q-6 -24 -15 -42 l-8 42 -16 -2 q0 -24 10 -50 l-8 -42 q-17 4 -28 17 l-11 -8 q10 -16 32 -20 l24 -20 q-8 -6 -7 -17 q1 -15 15 -15 Z',
  dragon: 'M26 214 q24 -64 70 -74 q38 -8 58 -48 l20 8 q-14 50 -54 66 q-36 14 -56 48 Z M148 78 q18 -24 38 -20 l-14 20 q12 4 14 16 q-20 10 -38 -4 Z M84 128 q-30 -30 -64 -26 q22 26 52 40 Z',
  queen: 'M100 34 q17 0 18 17 q1 13 -9 20 l26 28 q22 8 30 26 l-13 6 q-11 -16 -29 -22 l16 56 q12 24 8 48 l-32 6 -32 -6 q-4 -24 8 -48 l14 -56 q-17 6 -28 22 l-13 -6 q8 -18 30 -26 l24 -28 q-9 -7 -8 -20 q1 -17 18 -17 Z',
  general: 'M100 28 q19 0 21 20 q1 14 -9 22 l28 26 q24 8 34 28 l-14 7 q-12 -17 -32 -23 l8 44 q18 30 14 58 l-17 4 q-7 -30 -17 -50 l-8 50 -17 -3 q1 -30 11 -58 l-6 -42 q-19 6 -30 21 l-13 -8 q10 -20 32 -28 l24 -26 q-10 -8 -9 -22 q2 -20 18 -20 Z',
  fox: 'M36 182 q-8 -44 34 -58 l8 -38 20 26 q38 -14 62 8 l22 -20 8 18 -22 24 q10 30 -4 54 l-8 24 -16 -2 -2 -28 -48 6 -10 26 -16 -4 4 -28 q-22 0 -32 -8 Z',
  barong: 'M44 132 q-14 -52 28 -76 q6 -26 28 -26 q22 0 28 26 q42 24 28 76 q16 34 2 62 l-22 6 q2 -26 -8 -42 l-56 0 q-10 16 -8 42 l-22 -6 q-14 -28 2 -62 Z',
  serpentboss: 'M22 220 q28 -76 82 -86 q44 -8 66 -56 l22 10 q-16 58 -62 76 q-42 16 -66 56 Z M164 62 q20 -26 42 -22 l-16 22 q13 5 15 18 q-22 11 -41 -6 Z',
  dalang: 'M100 24 q18 0 19 18 q1 13 -9 21 l30 30 q26 8 36 30 l-14 7 q-13 -18 -34 -24 l9 48 q19 32 15 62 l-18 4 q-7 -32 -18 -54 l-9 54 -18 -3 q1 -32 12 -62 l-7 -46 q-20 6 -32 22 l-14 -8 q10 -22 34 -30 l27 -30 q-10 -8 -9 -21 q1 -18 18 -18 Z',
};

const DECOR = {
  hero: (t) => crown(100, 40, 1.05) + eye(108, 52) + `<path d="M40 128 L14 178 M164 124 L192 170" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`,
  sprite: () => wing(78, 108, -1) + wing(122, 108, 1) + eye(106, 72),
  thief: () => eye(104, 56) + `<path d="M70 44 q26 -20 52 -4 l-6 12 q-22 -10 -40 2 Z" fill="${GOLD}"/>`,
  frog: () => eye(82, 92) + eye(118, 92) + crown(100, 84, .8),
  hawk: () => wing(84, 96, -1) + wing(118, 96, 1) + eye(106, 62) + `<path d="M112 66 l20 6 -18 8 Z" fill="${GOLD}"/>`,
  dog: () => eye(146, 118) + tail(44, 150, -1) + horn(96, 84, -1),
  keeper: () => crown(100, 46, .9) + eye(107, 56) + `<circle cx="168" cy="140" r="17" fill="none" stroke="${GOLD}" stroke-width="5"/>`,
  eel: () => eye(158, 76) + `<path d="M60 168 q-26 4 -40 -14 q26 -4 42 6 Z" fill="${INK}" stroke="${GOLD}" stroke-width="2.5"/>`,
  ghost: () => eye(88, 78) + eye(112, 78) + `<ellipse cx="100" cy="104" rx="9" ry="14" fill="#f6c453"/>`,
  weaver: () => eye(90, 118) + eye(110, 118) + `<path d="M100 60 v34 M60 76 l24 22 M140 76 l-24 22" stroke="${GOLD}" stroke-width="2.5"/>`,
  buffalo: () => horn(66, 92, -1) + horn(134, 92, 1) + eye(86, 118) + eye(114, 118),
  dancer: () => crown(100, 46, .9) + eye(107, 55) + `<path d="M52 210 q48 22 96 0 l-6 16 q-42 16 -84 0 Z" fill="${GOLD}" opacity=".85"/>`,
  croc: () => eye(150, 150) + `<path d="M120 196 l8 14 8 -14 8 14 8 -14" fill="none" stroke="${GOLD}" stroke-width="3"/>`,
  jester: () => `<path d="M78 66 q-16 -30 -34 -34 q4 24 20 40 Z M100 58 q0 -34 -14 -46 q22 8 26 34 Z M122 66 q16 -30 34 -34 q-4 24 -20 40 Z" fill="${GOLD}" stroke="${INK}" stroke-width="2"/>` + eye(107, 76),
  guardian: () => eye(88, 52) + eye(112, 52) + crown(100, 34, 1.1),
  moth: () => wing(88, 110, -1) + wing(112, 110, 1) + eye(94, 100) + eye(106, 100),
  bride: () => crown(100, 44, 1) + eye(107, 54) + `<path d="M76 44 q-14 60 -6 120 l14 0 q-6 -60 2 -112 Z M124 44 q14 60 6 120 l-14 0 q6 -60 -2 -112 Z" fill="rgba(36,20,7,.55)"/>`,
  imp: () => horn(88, 70, -1) + horn(112, 70, 1) + eye(106, 80) + tail(70, 186, -1),
  knight: () => eye(92, 56) + eye(108, 56) + `<path d="M100 26 q4 -22 26 -26 q-6 20 -18 30 Z" fill="#b3372a"/>`,
  tiger: () => eye(146, 122) + tail(34, 160, -1) + `<path d="M70 108 l10 22 M96 100 l8 24 M122 104 l6 22" stroke="${GOLD}" stroke-width="4"/>`,
  witch: () => `<path d="M62 58 L100 6 L138 58 q-38 -12 -76 0 Z" fill="${INK}" stroke="${GOLD}" stroke-width="3"/>` + eye(107, 68),
  dragon: () => eye(162, 86) + horn(150, 66, 1) + `<path d="M96 116 q-34 -44 -78 -44 q26 38 64 56 Z" fill="${INK}" stroke="${GOLD}" stroke-width="2.5"/>`,
  queen: () => crown(100, 40, 1.15) + eye(108, 52),
  general: () => crown(100, 34, 1.2) + eye(108, 48) + horn(76, 52, -1) + horn(124, 52, 1),
  fox: () => eye(142, 126) + tail(40, 168, -1) + tail(48, 186, -1) + tail(58, 200, -1),
  barong: () => crown(100, 38, 1.25) + eye(82, 104) + eye(118, 104) + `<path d="M70 150 q30 20 60 0 l-8 20 q-22 12 -44 0 Z" fill="${GOLD}"/>`,
  serpentboss: () => eye(178, 70) + crown(168, 52, .9) + `<path d="M84 132 q-38 -40 -84 -38 q30 34 70 50 Z" fill="${INK}" stroke="${GOLD}" stroke-width="2.5"/>`,
  dalang: () => crown(100, 30, 1.35) + eye(109, 42) + `<path d="M34 140 L4 196 M168 136 L198 188" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><circle cx="100" cy="120" r="13" fill="none" stroke="#e05240" stroke-width="4"/>`,
};

export function heroArt() {
  return puppet(BODIES.hero, '#b3372a', DECOR.hero());
}

export function foeArt(artKey, tint = '#6e3d10') {
  const body = BODIES[artKey] || BODIES.sprite;
  const decor = DECOR[artKey] ? DECOR[artKey]() : eye(106, 70);
  return puppet(body, tint, decor);
}

// Small carved-leather scene on each card face.
const CARD_GLYPHS = {
  rod: 'M30 78 L96 18 M96 18 l10 -8 M96 18 l12 4',
  shield: 'M60 14 q26 10 26 34 q0 26 -26 40 q-26 -14 -26 -40 q0 -24 26 -34 Z',
  flick: 'M24 66 q36 -44 78 -48 M40 80 q30 -30 62 -34',
  breath: 'M28 44 q30 -22 64 0 M28 64 q30 -22 64 0',
  twin: 'M36 82 L62 16 M84 82 L58 16',
  spear: 'M60 88 L60 26 M60 8 l12 20 h-24 Z',
  slap: 'M34 30 q26 -16 52 0 q-6 30 -26 44 q-20 -14 -26 -44 Z',
  lantern: 'M60 12 v10 M42 30 q18 -10 36 0 q8 24 0 44 q-18 10 -36 0 q-8 -20 0 -44 Z M60 44 q7 9 0 18 q-7 -9 0 -18 Z',
  thread: 'M22 76 q26 -52 52 -20 q22 26 44 -22',
  gong: 'M60 16 a34 34 0 1 0 .1 0 M60 42 a9 9 0 1 0 .1 0',
  screen: 'M26 88 V24 q34 -14 68 0 v64 M26 50 q34 -14 68 0',
  duck: 'M26 78 q10 -34 44 -36 q26 0 30 20 l14 4 -16 10 q-4 14 -24 14 q-34 2 -48 -12 Z',
  hands: 'M34 84 q-8 -40 12 -58 M86 84 q8 -40 -12 -58 M46 40 q14 -10 28 0',
  oil: 'M48 26 h24 l4 14 q10 10 10 24 q0 24 -26 24 q-26 0 -26 -24 q0 -14 10 -24 Z',
  saron: 'M24 70 h72 M32 70 v-22 M48 70 v-30 M64 70 v-38 M80 70 v-30 M96 70 v-22',
  kris: 'M60 90 q-12 -26 0 -44 q12 -18 0 -38 q20 16 10 38 q-8 20 -10 44 Z',
  leaf: 'M28 84 q0 -56 64 -68 q2 58 -52 68 Z M32 80 q24 -34 54 -58',
  dance: 'M60 16 a10 10 0 1 0 .1 0 M60 28 v26 M34 40 q26 -12 52 0 M60 54 l-20 34 M60 54 l22 32',
  pull: 'M20 24 q40 30 80 0 M60 40 v44 M46 70 l14 16 14 -16',
  curtain: 'M24 14 q18 36 0 76 M48 14 q14 36 0 76 M72 14 q14 36 0 76 M96 14 q-18 36 0 76',
  ember: 'M60 88 q-26 -18 -14 -44 q6 10 14 12 q-4 -22 12 -36 q2 16 10 24 q12 14 4 30 q-8 16 -26 14 Z',
  market: 'M28 40 l8 -20 h48 l8 20 M28 40 q8 12 16 0 q8 12 16 0 q8 12 16 0 q8 12 16 0 M36 56 v32 h48 V56',
  sweep: 'M18 78 q42 -18 84 0 M30 62 q30 -12 60 0',
  act: 'M34 88 V28 q26 -16 52 0 v60 M60 28 v60',
  hide: 'M36 20 q24 -10 48 0 q10 34 -6 62 q-18 10 -36 0 q-16 -28 -6 -62 Z',
  needle: 'M28 82 L84 22 M84 22 a9 9 0 1 0 .1 0',
  eclipse: 'M60 50 a30 30 0 1 0 .1 0 M78 34 a26 26 0 1 0 .1 0',
  storm: 'M34 30 q26 -18 52 0 M28 52 q32 -20 64 0 M36 74 q24 -14 48 0',
  crescendo: 'M24 78 q12 -44 36 -58 q24 14 36 58 M40 78 q8 -30 20 -40 q12 10 20 40',
  silk: 'M28 24 q32 20 64 0 v52 q-32 20 -64 0 Z',
  ashes: 'M36 84 q-6 -30 24 -52 q30 22 24 52 q-24 12 -48 0 Z M48 62 h24',
  grin: 'M32 36 q28 -22 56 0 q-4 34 -28 46 q-24 -12 -28 -46 Z M44 56 q16 12 32 0',
  iron: 'M30 88 V20 h60 v68 M30 44 h60 M30 66 h60 M50 20 v68 M70 20 v68',
  reaper: 'M76 12 q-40 8 -48 48 q34 -6 48 -48 Z M52 52 L30 88',
  double: 'M44 24 a22 30 0 1 0 .1 0 M76 24 a22 30 0 1 0 .1 0',
  serpent: 'M24 78 q30 -6 34 -30 q4 -22 34 -26 M84 12 l14 8 -14 8',
  bell: 'M60 14 q26 8 26 38 l8 20 H26 l8 -20 q0 -30 26 -38 Z M48 84 a12 8 0 0 0 24 0',
  fingers: 'M36 88 V40 M50 88 V28 M64 88 V24 M78 88 V34 M90 88 V48',
  bone: 'M44 22 a16 16 0 1 1 32 0 q6 20 -8 28 v14 h-16 V50 q-14 -8 -8 -28 Z',
  moon: 'M78 16 a36 36 0 1 0 22 62 a28 28 0 1 1 -22 -62 Z',
  spikes: 'M28 88 V44 l12 -26 10 20 10 -30 10 30 10 -20 12 26 v44 Z',
  entrance: 'M24 88 q36 -70 72 0 M40 88 q20 -44 40 0',
  interlude: 'M60 18 a26 26 0 1 0 .1 0 M60 34 v16 l12 8',
  net: 'M24 24 h72 M24 46 h72 M24 68 h72 M36 14 v72 M60 14 v72 M84 14 v72',
  drum: 'M30 34 q30 -14 60 0 v34 q-30 14 -60 0 Z M30 34 q30 14 60 0 M42 20 l-12 -12 M78 20 l12 -12',
  mask: 'M34 26 q26 -14 52 0 q6 36 -26 58 q-32 -22 -26 -58 Z M46 48 h10 M64 48 h10',
  final: 'M60 8 l10 30 32 2 -25 20 8 32 -25 -18 -25 18 8 -32 -25 -20 32 -2 Z',
  thousand: 'M16 84 q30 -60 52 -30 q20 26 36 -40 M16 30 q34 44 62 22 q18 -14 26 30',
  mastery: 'M60 12 l8 24 26 2 -20 16 6 26 -20 -14 -20 14 6 -26 -20 -16 26 -2 Z',
  heart: 'M60 84 q-40 -26 -30 -54 q8 -18 30 -8 q22 -10 30 8 q10 28 -30 54 Z',
  volcano: 'M22 88 L48 40 h24 l26 48 Z M52 40 q-6 -22 8 -30 q14 8 8 30',
  phoenix: 'M60 84 q-30 -10 -34 -44 q16 8 24 4 q-8 -24 10 -36 q4 14 14 20 q16 -4 20 -18 q10 22 -2 40 q12 2 22 -6 q-6 32 -54 40 Z',
  nights: 'M78 14 a34 34 0 1 0 20 58 a27 27 0 1 1 -20 -58 Z M30 26 l3 8 8 1 -6 5 2 8 -7 -5 -7 5 2 -8 -6 -5 8 -1 Z',
  decree: 'M36 14 h48 v72 h-48 Z M46 32 h28 M46 48 h28 M46 64 h18',
  mirror: 'M60 12 a30 38 0 1 0 .1 0 M60 88 v-14 M44 92 h32',
  stormgamelan: 'M28 70 h64 M36 70 v-20 M52 70 v-28 M68 70 v-36 M84 70 v-26 M60 12 l-8 16 h14 l-10 16',
  goldenthread: 'M20 70 q26 -48 48 -22 q20 22 32 -30 M92 12 l6 12 -13 2',
  ancestors: 'M40 88 V36 a20 20 0 0 1 40 0 v52 M52 56 h16',
  unbreakable: 'M60 10 q30 12 30 40 q0 30 -30 44 q-30 -14 -30 -44 q0 -28 30 -40 Z M60 26 q16 8 16 24 q0 18 -16 28 q-16 -10 -16 -28 q0 -16 16 -24 Z',
  sunrise: 'M28 78 a32 32 0 0 1 64 0 M16 78 h88 M60 22 v14 M34 34 l8 10 M86 34 l-8 10',
};

export function cardArt(artKey, type) {
  const glyph = CARD_GLYPHS[artKey] || CARD_GLYPHS.rod;
  const color = type === 'attack' ? '#8e2115' : type === 'power' ? '#5b3a8e' : '#1f6f6b';
  return `<svg viewBox="0 0 120 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <circle cx="60" cy="50" r="42" fill="rgba(246,196,83,.35)"/>
    <path d="${glyph}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${glyph}" fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" transform="translate(0,-2)"/>
  </svg>`;
}

export function arenaBackdrop(act) {
  const bamboo = (x, h, lean) => `
    <path d="M${x} 400 q${lean} ${-h / 2} ${lean * 2} ${-h}" stroke="rgba(36,20,7,.5)" stroke-width="9" fill="none" stroke-linecap="round"/>
    ${[0.25, 0.5, 0.75].map((f) => `<path d="M${x + lean * f * 2} ${400 - h * f} q-34 -16 -52 -6 q24 16 52 6 M${x + lean * f * 2} ${400 - h * f} q34 -16 52 -6 q-24 16 -52 6" fill="rgba(36,20,7,.42)"/>`).join('')}`;
  const hills = act === 1
    ? '<path d="M0 400 q220 -70 440 -34 q260 40 480 -18 q200 -50 360 -8 v60 Z" fill="rgba(31,111,107,.30)"/>'
    : act === 2
      ? '<path d="M0 400 l180 -96 140 62 190 -120 170 84 190 -110 170 80 240 -60 v160 Z" fill="rgba(36,20,7,.34)"/>'
      : '<path d="M0 400 q260 -84 520 -40 q300 48 760 -26 v66 Z" fill="rgba(110,61,16,.30)"/>';
  return `<svg viewBox="0 0 1280 400" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <circle cx="1010" cy="86" r="58" fill="rgba(246,196,83,.75)"/>
    <circle cx="1010" cy="86" r="58" fill="none" stroke="rgba(169,124,47,.8)" stroke-width="3"/>
    ${act === 2 ? '<circle cx="1038" cy="70" r="50" fill="rgba(58,36,16,.55)"/>' : ''}
    ${hills}
    ${bamboo(52, 330, 10)}${bamboo(116, 270, -8)}${bamboo(1218, 340, -10)}${bamboo(1156, 260, 8)}
    <path d="M640 0 v44" stroke="rgba(36,20,7,.7)" stroke-width="4"/>
    <path d="M612 44 h56 l10 30 q-38 20 -76 0 Z" fill="#241407" stroke="#d9a441" stroke-width="3"/>
    <circle cx="640" cy="66" r="11" fill="#f6c453"/>
    <circle cx="640" cy="66" r="30" fill="rgba(246,196,83,.35)"/>
    ${[180, 320, 470, 820, 960].map((x, i) => `<circle cx="${x}" cy="${70 + (i % 3) * 34}" r="3.5" fill="rgba(246,196,83,.9)"/>`).join('')}
  </svg>`;
}

export function titleArt() {
  return `<svg viewBox="0 0 880 190" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <circle cx="440" cy="95" r="82" fill="rgba(246,196,83,.5)"/>
    <circle cx="440" cy="95" r="64" fill="rgba(246,196,83,.65)"/>
    <g transform="translate(340,8) scale(0.72)">${''}<path d="${BODIES.hero}" fill="${INK}" stroke="${GOLD}" stroke-width="3"/></g>
    <g transform="translate(560,26) scale(0.6)"><path d="${BODIES.dalang}" fill="${INK}" stroke="${GOLD}" stroke-width="3"/></g>
    <g transform="translate(120,40) scale(0.55)"><path d="${BODIES.barong}" fill="${INK}" stroke="${GOLD}" stroke-width="3"/></g>
    <path d="M60 168 q380 -26 760 0" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M120 178 q320 -20 640 0" stroke="${GOLD}" stroke-width="3" fill="none" stroke-linecap="round"/>
  </svg>`;
}
