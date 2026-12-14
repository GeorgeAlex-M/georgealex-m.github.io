// Hand-drawn illustrations for the 16 Old Town stops, in the site's doodle style (rough.js).
// No portraits: people are anonymous figures, named only by labels or objects.
// Shapes are drawn once per stop with fixed seeds, so the wobble never changes.
(function () {
  const W = 640, H = 360;
  const NS = 'http://www.w3.org/2000/svg';

  // ---------- primitives: [kind, args, options] ----------
  const r = (x, y, w, h, o = {}) => ['r', [x, y, w, h], o];
  const e = (x, y, w, h, o = {}) => ['e', [x, y, w, h], o];
  const c = (x, y, d, o = {}) => ['c', [x, y, d], o];
  const l = (x1, y1, x2, y2, o = {}) => ['l', [x1, y1, x2, y2], o];
  const pg = (pts, o = {}) => ['pg', [pts], o];
  const pl = (pts, o = {}) => ['pl', [pts], o];
  const pa = (d, o = {}) => ['pa', [d], o];
  const t = (x, y, s, o = {}) => ['t', [x, y, s], o];
  const lbl = (x, y, s, size = 22, col = 'ink', a = 'middle', rot = 0) => t(x, y, s, { size, c: col, a, rot });
  const H_ = (col, hg = 6, ha) => ({ c: 'ink', f: col, fs: 'hachure', hg, ...(ha !== undefined ? { ha } : {}) });
  const SOL = (col, c = 'ink') => ({ c, f: col, fs: 'solid' });
  const PAPER = SOL('paper');

  // ---------- architecture ----------
  const arch = (x, y, w, h, o = {}) => pa(`M${x} ${y + h} L${x} ${y + w / 2} A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2} L${x + w} ${y + h}`, o);
  const pointed = (x, y, w, h, o = {}) => pa(`M${x} ${y + h} L${x} ${y + w * .6} Q${x} ${y} ${x + w / 2} ${y} Q${x + w} ${y} ${x + w} ${y + w * .6} L${x + w} ${y + h}`, o);
  const arches = (x, y, n, w, h, gap, o = {}) => Array.from({ length: n }, (_, i) => arch(x + i * (w + gap), y, w, h, o));
  const grid = (x, y, cols, rows, w, h, gx, gy, f) => { const out = []; for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) out.push(...f(x + i * (w + gx), y + j * (h + gy), w, h, i, j)); return out; };
  const win = (x, y, w, h, col = 'cyan') => [r(x, y, w, h, H_(col, 8)), l(x + w / 2, y, x + w / 2, y + h, { c: 'ink', sw: 1.2 }), l(x - 3, y + h + 2, x + w + 3, y + h + 2, { c: 'ink', sw: 2.2 })];
  const shutters = (x, y, w, h, col = 'green') => [r(x - w * .45, y, w * .42, h, H_(col, 4, 0)), r(x + w * 1.03, y, w * .42, h, H_(col, 4, 0)), ...win(x, y, w, h)];
  const archWin = (x, y, w, h, col = 'cyan') => [pa(`M${x} ${y + h} L${x} ${y + w / 2} A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2} L${x + w} ${y + h} Z`, H_(col, 8))];
  const roof = (x1, x2, y, peak, col = 'orange') => pg([[x1 - 12, y + 2], [(x1 + x2) / 2, y - peak], [x2 + 12, y + 2]], H_(col, 6));
  const chimney = (x, y, smoke = true) => [r(x, y - 28, 18, 30, H_('red', 5)), ...(smoke ? [pa(`M${x + 9} ${y - 32} C${x - 10} ${y - 52} ${x + 30} ${y - 62} ${x + 8} ${y - 84} C${x - 4} ${y - 96} ${x + 24} ${y - 104} ${x + 14} ${y - 118}`, { c: 'muted', sw: 2.4 })] : [])];
  const column = (x, y, h, w = 18) => [r(x, y, w, h, PAPER), r(x - 4, y - 6, w + 8, 7, { c: 'ink' }), r(x - 4, y + h - 1, w + 8, 7, { c: 'ink' })];
  const cobbles = (y = 324, x0 = 10, x1 = 630, maxY = 358) => { const out = []; let k = 0; for (let yy = y; yy < maxY; yy += 13) { for (let x = x0 + (k % 2) * 14; x < x1; x += 30) out.push(e(x, yy, 22, 8, { c: 'muted', sw: 1, r: .8 })); k++; } return out; };
  const ground = (y = 318, col = 'muted') => l(10, y, W - 10, y + 2, { c: col, sw: 1.8, r: 1.6 });
  function lamp(x, y, h = 120) {
    return [l(x, y, x, y - h, { c: 'ink', sw: 3 }), l(x, y - h, x + 18, y - h, { c: 'ink', sw: 2 }),
      pg([[x + 10, y - h + 4], [x + 26, y - h + 4], [x + 30, y - h + 26], [x + 6, y - h + 26]], H_('yellow', 4)), l(x - 8, y, x + 8, y, { c: 'ink', sw: 3 })];
  }
  const cloud = (x, y, s = 1) => pa(`M${x} ${y} q${-6 * s} ${-18 * s} ${14 * s} ${-18 * s} q${8 * s} ${-16 * s} ${28 * s} ${-6 * s} q${18 * s} ${-8 * s} ${26 * s} ${8 * s} q${16 * s} ${2 * s} ${10 * s} ${16 * s} Z`, { c: 'muted', sw: 1.6 });
  const birds = pts => pts.map(([x, y, s = 1]) => pa(`M${x - 9 * s} ${y - 3 * s} Q${x - 4 * s} ${y - 8 * s} ${x} ${y} Q${x + 4 * s} ${y - 8 * s} ${x + 9 * s} ${y - 3 * s}`, { c: 'ink', sw: 1.6 }));
  const stars = pts => pts.map(([x, y]) => pa(`M${x - 6} ${y} L${x + 6} ${y} M${x} ${y - 6} L${x} ${y + 6}`, { c: 'yellow', sw: 1.6 }));
  const nightSky = (h = 322) => r(-4, -4, W + 8, h, { c: 'none', f: 'night', fs: 'hachure', hg: 15, fw: .9, ha: -30, r: .6 });
  const tree = (x, y, s = 1, col = 'green') => [r(x - 7 * s, y - 70 * s, 14 * s, 70 * s, H_('orange', 5)),
    c(x - 30 * s, y - 100 * s, 66 * s, H_(col, 6)), c(x + 28 * s, y - 104 * s, 70 * s, H_(col, 6, 40)), c(x, y - 140 * s, 76 * s, H_(col, 6, 10))];
  const cypress = (x, y, s = 1) => [e(x, y - 70 * s, 34 * s, 140 * s, H_('green', 5, 80)), l(x, y, x, y - 10 * s, { c: 'ink', sw: 3 })];

  // ---------- objects ----------
  const flame = (x, y, s = 1, col = 'orange', f = 'yellow') => pa(`M${x} ${y} C${x - 18 * s} ${y - 12 * s} ${x - 10 * s} ${y - 34 * s} ${x} ${y - 52 * s} C${x + 6 * s} ${y - 36 * s} ${x + 20 * s} ${y - 22 * s} ${x} ${y} Z`, { c: col, f, fs: 'hachure', hg: 4 });
  const candle = (x, y, h = 30) => [r(x - 5, y - h, 10, h, PAPER), flame(x, y - h - 2, .45)];
  const cross = (x, y, h, o = SOL('ink')) => [r(x - 4, y - h, 8, h, o), r(x - h * .28, y - h * .78, h * .56, 8, o)];
  const barrel = (x, y, w, h, col = 'orange') => [
    pa(`M${x} ${y} Q${x - 8} ${y + h / 2} ${x} ${y + h} L${x + w} ${y + h} Q${x + w + 8} ${y + h / 2} ${x + w} ${y} Z`, H_(col, 6)),
    l(x - 4, y + h * .3, x + w + 4, y + h * .3, { c: 'ink' }), l(x - 4, y + h * .7, x + w + 4, y + h * .7, { c: 'ink' })];
  function wheel(x, y, d, col = 'ink') {
    const out = [c(x, y, d, { c: col, sw: 2.4 }), c(x, y, d * .18, SOL(col, col))];
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; out.push(l(x - Math.cos(a) * d / 2, y - Math.sin(a) * d / 2, x + Math.cos(a) * d / 2, y + Math.sin(a) * d / 2, { c: col, sw: 1.4 })); }
    return out;
  }
  const cart = (x, y, w, d = 40, col = 'orange') => [r(x, y - d / 2 - 22, w, 20, H_(col, 6)), ...wheel(x + d * .7, y - d / 2, d), ...wheel(x + w - d * .7, y - d / 2, d)];
  const mug = (x, y, s = 1, col = 'yellow') => [
    r(x, y, 46 * s, 62 * s, H_(col, 5)),
    pa(`M${x + 46 * s} ${y + 12 * s} C${x + 72 * s} ${y + 12 * s} ${x + 72 * s} ${y + 48 * s} ${x + 46 * s} ${y + 48 * s}`, { c: 'ink', sw: 3 * Math.max(s, .5) }),
    c(x + 8 * s, y - 2 * s, 22 * s, PAPER), c(x + 24 * s, y - 6 * s, 26 * s, PAPER), c(x + 40 * s, y - 1 * s, 20 * s, PAPER)];
  const coin = (x, y, d = 30) => [c(x, y, d, SOL('yellow')), c(x, y, d * .6, { c: 'ink', sw: 1.2 })];
  const envelope = (x, y, w, h, rot = 0) => [pa(`M${x} ${y} l${w} ${rot} l0 ${h} l${-w} ${-rot} Z`, PAPER), pl([[x, y], [x + w / 2, y + h / 2 + rot / 2], [x + w, y + rot]], { c: 'ink' })];
  const table = (x, y, w, h = 44, col = 'orange') => [r(x, y - h, w, 10, H_(col, 5)), l(x + 8, y - h + 10, x + 4, y), l(x + w - 8, y - h + 10, x + w - 4, y)];
  const chair = (x, y, dir = 1) => [l(x, y, x, y - 24), l(x + dir * 22, y, x + dir * 22, y - 24), l(x - 2 * dir, y - 24, x + dir * 24, y - 24, { c: 'ink', sw: 2.6 }), l(x, y - 24, x - dir * 2, y - 58)];
  const books = (x, y, cols = ['red', 'blue', 'green', 'orange']) => cols.map((cl, i) => r(x + (i % 2) * 6, y - (i + 1) * 17, 84 - (i % 2) * 10, 16, H_(cl, 5)));
  const cat = (x, y) => [e(x, y - 12, 34, 22, SOL('ink')), c(x + 16, y - 26, 16, SOL('ink')), pg([[x + 10, y - 30], [x + 12, y - 40], [x + 17, y - 32]], SOL('ink')), pg([[x + 19, y - 32], [x + 23, y - 40], [x + 25, y - 30]], SOL('ink')), pa(`M${x - 16} ${y - 8} Q${x - 32} ${y - 4} ${x - 28} ${y - 26}`, { c: 'ink', sw: 2.4 })];
  function flagHole(x, y, w = 60, h = 40) {
    return [l(x, y, x, y - h - 70, { c: 'ink', sw: 2.6 }),
      r(x + 2, y - h - 70, w / 3, h, SOL('blue')), r(x + 2 + w / 3, y - h - 70, w / 3, h, SOL('yellow')), r(x + 2 + 2 * w / 3, y - h - 70, w / 3, h, SOL('red')),
      c(x + 2 + w / 2, y - 70 - h / 2, h * .45, PAPER)];
  }

  // ---------- people (always anonymous) ----------
  const POSE = {
    down: [[-20, -28], [20, -28]], up: [[-26, -96], [26, -96]], one: [[-20, -28], [28, -98]],
    push: [[26, -44], [34, -40]], pull: [[-34, -46], [-30, -40]], cross: [[12, -38], [-12, -38]],
    carry: [[2, -40], [14, -40]], hold: [[-20, -28], [28, -42]], hammer: [[14, -38], [30, -92]],
    write: [[18, -36], [28, -34]], wave: [[-20, -28], [30, -86]], reach: [[-30, -64], [30, -64]]
  };
  function person(x, y, s = 1, opt = {}) {
    const col = opt.col || 'ink', fill = opt.fill || col, pose = opt.pose || 'down', d = opt.dir || 1;
    const X = v => x + d * v * s, Y = v => y - v * s, hy = y - 72 * s, sw = 2.2 * Math.min(1, s + .2);
    const out = [];
    if (opt.hat === 'veil') out.push(pg([[x - 16 * s, hy + 26 * s], [x - 15 * s, hy - 6 * s], [x, hy - 17 * s], [x + 15 * s, hy - 6 * s], [x + 16 * s, hy + 26 * s]], SOL('ink')));
    if (opt.skirt) {
      out.push(pg([[x - 10 * s, Y(58)], [x + 10 * s, Y(58)], [x + 23 * s, Y(5)], [x - 23 * s, Y(5)]], H_(fill, 5)));
      out.push(l(x - 7 * s, Y(5), x - 9 * s, y, { c: col, sw }), l(x + 7 * s, Y(5), x + 9 * s, y, { c: col, sw }));
    } else {
      out.push(pg([[x - 11 * s, Y(58)], [x + 11 * s, Y(58)], [x + 15 * s, Y(22)], [x - 15 * s, Y(22)]], H_(fill, 5)));
      const k = opt.walk ? 6 : 0;
      out.push(l(x - 7 * s, Y(22), x - (10 + k) * s, y, { c: col, sw }), l(x + 7 * s, Y(22), x + (10 + k) * s, y, { c: col, sw }));
    }
    out.push(c(x, hy, 24 * s, SOL('paper', col)));
    const [L, R] = POSE[pose];
    out.push(l(X(-11), Y(55), X(L[0]), Y(-L[1]), { c: col, sw }), l(X(11), Y(55), X(R[0]), Y(-R[1]), { c: col, sw }));
    const hx = X(R[0]), hyy = Y(-R[1]);
    if (opt.hat === 'top') out.push(r(x - 8 * s, hy - 32 * s, 16 * s, 22 * s, SOL(col, col)), l(x - 14 * s, hy - 10 * s, x + 14 * s, hy - 10 * s, { c: col, sw: 2.6 }));
    if (opt.hat === 'cap') out.push(pa(`M${x - 13 * s} ${hy - 3 * s} Q${x} ${hy - 22 * s} ${x + 13 * s} ${hy - 3 * s} Z`, SOL(opt.hc || col, col)), l(x + d * 4 * s, hy - 4 * s, x + d * 20 * s, hy - 2 * s, { c: col, sw: 2.4 }));
    if (opt.hat === 'kalpak') out.push(pg([[x - 11 * s, hy - 8 * s], [x + 11 * s, hy - 8 * s], [x + 9 * s, hy - 36 * s], [x - 9 * s, hy - 36 * s]], H_(opt.hc || 'ink', 3)));
    if (opt.hat === 'scarf') out.push(pa(`M${x - 14 * s} ${hy + 8 * s} Q${x - 15 * s} ${hy - 17 * s} ${x} ${hy - 16 * s} Q${x + 15 * s} ${hy - 17 * s} ${x + 14 * s} ${hy + 8 * s}`, H_(opt.hc || 'red', 3)));
    const it = opt.item;
    if (it === 'candle') out.push(r(hx - 3, hyy - 18, 6, 18, PAPER), flame(hx, hyy - 19, .3));
    if (it === 'lantern') out.push(l(hx, hyy, hx, hyy + 8, { c: 'ink' }), r(hx - 8, hyy + 8, 16, 20, H_('yellow', 3)));
    if (it === 'bag') out.push(r(hx - 6, hyy - 2, 18, 22, H_('orange', 4)));
    if (it === 'basket') out.push(pa(`M${hx - 14} ${hyy + 4} Q${hx} ${hyy + 26} ${hx + 14} ${hyy + 4} Z`, H_('orange', 4)), pa(`M${hx - 12} ${hyy + 4} Q${hx} ${hyy - 14} ${hx + 12} ${hyy + 4}`, { c: 'ink', sw: 1.6 }));
    if (it === 'book') out.push(r(hx - 4, hyy - 16, 16, 20, H_('green', 3)));
    if (it === 'letter') out.push(r(hx - 2, hyy - 18, 20, 14, PAPER));
    if (it === 'bucket') out.push(pg([[hx - 10, hyy + 2], [hx + 10, hyy + 2], [hx + 7, hyy + 22], [hx - 7, hyy + 22]], H_('muted', 4)));
    if (it === 'tray') out.push(l(hx - 22, hyy, hx + 22, hyy, { c: 'ink', sw: 2.6 }), ...[-14, 0, 14].map(o => r(hx + o - 5, hyy - 16, 10, 15, H_('yellow', 3))));
    if (it === 'mug') out.push(r(hx - 6, hyy - 16, 13, 17, H_('yellow', 3)));
    if (it === 'hammer') out.push(l(hx, hyy, hx + 2, hyy - 24, { c: 'ink', sw: 2.4 }), r(hx - 8, hyy - 32, 20, 9, SOL('ink')));
    if (it === 'stick') out.push(l(hx, hyy, hx + d * 6, y, { c: 'ink', sw: 2.2 }));
    if (it === 'umbrella') out.push(l(hx, hyy, hx, hyy - 50, { c: 'ink', sw: 2 }), pa(`M${hx - 28} ${hyy - 44} Q${hx} ${hyy - 76} ${hx + 28} ${hyy - 44} Z`, H_('red', 5)));
    if (it === 'flag') out.push(...flagHole(hx, hyy + 70, 48, 30).slice(1), l(hx, hyy + 6, hx, hyy - 40, { c: 'ink', sw: 2.4 }));
    return out;
  }
  function horse(x, y, s = 1, dir = 1, fill = 'orange') {
    const X = v => x + dir * v * s, Y = v => y - v * s, o = { c: 'ink', sw: 3 };
    return [
      l(X(-34), Y(46), X(-38), y, o), l(X(-22), Y(46), X(-18), y, o), l(X(26), Y(46), X(22), y, o), l(X(38), Y(46), X(42), y, o),
      pa(`M${X(-54)} ${Y(70)} Q${X(-72)} ${Y(50)} ${X(-62)} ${Y(22)}`, { c: 'ink', sw: 3.4 }),
      e(x, Y(64), 112 * s, 46 * s, H_(fill, 5)),
      pg([[X(30), Y(78)], [X(56), Y(118)], [X(72), Y(112)], [X(52), Y(56)]], H_(fill, 5)),
      pg([[X(54), Y(122)], [X(92), Y(100)], [X(86), Y(88)], [X(60), Y(102)]], H_(fill, 5)),
      l(X(58), Y(120), X(56), Y(132), { c: 'ink', sw: 2 }), c(X(70), Y(108), 4 * s, SOL('ink')),
      pa(`M${X(34)} ${Y(86)} Q${X(46)} ${Y(106)} ${X(56)} ${Y(120)}`, { c: 'ink', sw: 4 })
    ];
  }

  // ---------- the 16 scenes ----------
  const SCENES = [
    { // 1 University Square, 21 December 1989
      alt: 'Night at University Square. Riot police vehicles on one side, a barricade of restaurant tables and chairs in the middle, and on the other side young people with raised arms, candles and a flag with a hole cut in it. The tall hotel and the university behind.',
      cap: 'Illustration: 21 December 1989. Unarmed young people behind a barricade of restaurant tables.',
      d: () => [
        nightSky(), ...stars([[300, 30], [360, 64], [430, 26], [560, 44], [250, 82], [610, 96]]),
        r(214, 34, 96, 206, H_('muted', 12)), ...grid(226, 46, 4, 8, 12, 14, 9, 9, (x, y, w, h, i, j) => [r(x, y, w, h, { c: 'ink', sw: 1.1, ...((i * 3 + j) % 4 === 0 ? { f: 'yellow', fs: 'solid' } : {}) })]),
        lbl(262, 26, 'INTER', 18, 'yellow'),
        r(470, 170, 170, 80, H_('muted', 14)), ...Array.from({ length: 6 }, (_, i) => r(484 + i * 26, 186, 10, 64, { c: 'ink', sw: 1.2 })), pg([[466, 172], [555, 140], [644, 172]], { c: 'ink', sw: 1.4 }),
        pg([[10, 300], [20, 262], [150, 262], [172, 300]], H_('muted', 5)), r(60, 244, 44, 20, H_('muted', 5)), l(104, 252, 142, 248, { c: 'ink', sw: 3 }),
        ...[34, 72, 110, 148].flatMap(x => wheel(x, 304, 24)), c(166, 280, 10, SOL('yellow')),
        r(196, 268, 168, 12, H_('orange', 5)), l(206, 280, 200, 316), l(352, 280, 358, 316),
        pg([[222, 220], [360, 244], [356, 256], [218, 232]], H_('orange', 5)), l(232, 234, 224, 268), l(346, 254, 352, 268),
        r(266, 190, 12, 42, H_('orange', 5)), ...chair(372, 316, -1), pa('M300 268 l30 -48 l20 8', { c: 'ink', sw: 2.4 }),
        ...lamp(186, 318, 150),
        ...person(408, 318, 1, { pose: 'up', walk: true }), ...person(444, 318, .92, { pose: 'one', item: 'candle', hat: 'scarf', skirt: true, hc: 'red' }),
        ...person(480, 318, 1, { pose: 'hold', item: 'flag' }), ...person(528, 318, .95, { pose: 'up' }), ...person(564, 318, .9, { pose: 'down', hat: 'cap', hc: 'blue' }),
        ...person(600, 318, 1, { pose: 'one', item: 'candle' }),
        ground(318),
        ...candle(70, 350, 26), ...candle(92, 352, 20), ...candle(114, 348, 30), ...candle(136, 352, 22), ...cross(170, 352, 34),
        lbl(390, 350, '21 · 12 · 1989', 26, 'red')
      ]
    },
    { // 2 New St George, 1720
      alt: 'A moonlit night. A servant with a lantern leads a hooded woman carrying a small chest towards a domed church between cypress trees. In front of the door lies a stone with no name.',
      cap: 'Illustration: 1720. Maria brings her husband’s remains home in secret, with one servant and a lantern.',
      d: () => [
        nightSky(), c(560, 56, 52, SOL('yellow')), ...stars([[120, 40], [200, 80], [420, 30], [610, 120]]),
        ...cypress(300, 318, 1), ...cypress(620, 318, .9),
        r(340, 170, 250, 148, PAPER), ...Array.from({ length: 4 }, (_, i) => r(340, 186 + i * 34, 250, 8, H_('red', 4, 0))),
        pg([[330, 172], [465, 126], [600, 172]], H_('red', 6)),
        r(436, 66, 58, 64, PAPER), pa('M430 68 Q465 14 500 68 Z', H_('muted', 5)), ...cross(465, 26, 26),
        ...archWin(450, 82, 30, 40, 'yellow'), r(352, 140, 40, 34, PAPER), pa('M348 142 Q372 112 396 142 Z', H_('muted', 5)), r(536, 140, 40, 34, PAPER), pa('M532 142 Q556 112 580 142 Z', H_('muted', 5)),
        arch(444, 236, 42, 82, { c: 'ink', sw: 3 }), ...arches(362, 214, 2, 30, 56, 18), ...arches(510, 214, 2, 30, 56, 18),
        r(430, 322, 80, 14, H_('muted', 6)),
        ...person(150, 318, 1, { pose: 'hold', item: 'lantern', hat: 'kalpak', walk: true }),
        pa('M168 244 C200 260 240 280 210 318', { c: 'yellow', sw: 1, dash: true }),
        pg([[232, 214], [248, 238], [262, 318], [202, 318], [216, 238]], H_('ink', 4, 60)), pa('M219 234 Q232 206 245 234', { c: 'ink', sw: 2.4 }),
        r(188, 254, 40, 26, H_('orange', 4)),
        pa('M70 330 Q180 336 300 328 Q380 322 430 330', { c: 'muted', sw: 1.4, dash: true }),
        ground(318),
        lbl(110, 352, 'Maria · 1720', 24, 'red'), lbl(470, 356, 'a stone with no name', 17, 'muted')
      ]
    },
    { // 3 Gabroveni Inn, the 1847 fire
      alt: 'The great fire of 1847. Flames and smoke on the roof of an arcaded inn, a chain of people passing water buckets, a merchant pulling his cart of cloth to safety, and later a beer hall sign marked 1893.',
      cap: 'Illustration: the 1847 fire. Neighbours pass buckets while a merchant saves his cloth.',
      d: () => [
        r(30, 130, 450, 188, PAPER), roof(30, 480, 130, 46), ...chimney(110, 100, false), ...chimney(380, 104, false),
        ...arches(46, 236, 7, 46, 82, 16), ...arches(46, 150, 7, 46, 60, 16, { c: 'ink', sw: 1.4 }), l(30, 222, 480, 222, { c: 'ink', sw: 2.6 }),
        ...Array.from({ length: 15 }, (_, i) => l(38 + i * 30, 222, 38 + i * 30, 204, { c: 'ink', sw: 1.2 })), l(30, 204, 480, 204, { c: 'ink' }),
        flame(330, 98, 1.3), flame(372, 96, 1.9, 'red', 'orange'), flame(414, 100, 1.5), flame(450, 108, 1.1), flame(400, 160, .9), flame(440, 166, 1.1, 'red', 'orange'),
        pa('M370 40 C330 20 360 -6 400 6 C430 -10 470 6 456 30 C490 36 480 64 450 60', { c: 'muted', sw: 2.4 }),
        lbl(560, 60, '1847', 32, 'red'),
        ...barrel(540, 270, 40, 48, 'cyan'),
        ...person(518, 318, .85, { pose: 'carry', item: 'bucket', dir: -1 }), ...person(484, 318, .85, { pose: 'reach', hat: 'scarf', skirt: true, hc: 'green' }),
        ...person(452, 318, .85, { pose: 'one', item: 'bucket', hat: 'cap', hc: 'red' }),
        ...cart(130, 318, 150, 36), r(142, 238, 38, 34, H_('pink', 6)), r(186, 232, 40, 40, H_('cyan', 5)), r(232, 244, 34, 28, { c: 'ink', f: 'paper', fs: 'zigzag', hg: 5 }),
        l(130, 284, 76, 268, { c: 'ink', sw: 3 }), ...person(70, 318, 1, { pose: 'pull', hat: 'kalpak', walk: true }),
        ground(318),
        l(606, 318, 606, 196, { c: 'ink', sw: 2.4 }), r(578, 200, 56, 56, PAPER), ...mug(592, 214, .5), lbl(606, 246, '1893', 14),
        lbl(250, 350, 'lace · embroidery · jewellery', 19, 'muted')
      ]
    },
    { // 4 Hanul cu Tei
      alt: 'A sunny day at the Linden Tree Inn. A linden tree, shops with striped awnings, a merchant in a tall hat at his door, a woman with a basket, a child pointing, a cat on a sill, and an iron gate leading through to Blănari Street.',
      cap: 'Illustration: the Linden Tree Inn, 1833, a passage of shops from Lipscani to Blănari.',
      d: () => [
        cloud(420, 50, 1.4), cloud(560, 34, 1), ...birds([[300, 40], [320, 30, .8], [340, 44, .7]]),
        ...tree(92, 318, 1.05),
        ...[[60, 180], [118, 168], [96, 130], [40, 142], [136, 210]].map(([x, y]) => pa(`M${x} ${y} c-6 -8 -16 -2 -10 8 l10 10 l10 -10 c6 -10 -4 -16 -10 -8 Z`, SOL('green', 'green'))),
        r(190, 100, 430, 218, PAPER), l(184, 100, 626, 100, { c: 'ink', sw: 3.4 }), roof(190, 620, 100, 34, 'red'), ...chimney(560, 74),
        ...grid(214, 118, 6, 1, 34, 44, 34, 0, (x, y) => shutters(x, y, 34, 44, 'green')),
        r(200, 196, 120, 18, H_('red', 5, 0)), r(470, 196, 140, 18, H_('red', 5, 0)),
        ...win(208, 218, 48, 64, 'yellow'), ...win(264, 218, 48, 64, 'yellow'), ...win(478, 218, 58, 64, 'yellow'), ...win(544, 218, 58, 64, 'yellow'),
        arch(346, 200, 100, 118, { c: 'ink', sw: 3.4 }), ...Array.from({ length: 7 }, (_, i) => l(356 + i * 13.5, 246, 356 + i * 13.5, 318, { c: 'ink', sw: 1.6 })),
        pa('M346 260 Q396 236 446 260', { c: 'ink', sw: 1.6 }),
        ...cat(500, 214), lbl(250, 74, '1833', 28, 'red'),
        ...person(450, 318, 1, { pose: 'cross', hat: 'kalpak', fill: 'blue' }),
        ...person(250, 318, .96, { pose: 'hold', item: 'basket', hat: 'scarf', skirt: true, hc: 'pink' }),
        ...person(212, 318, .6, { pose: 'one', hat: 'cap', hc: 'orange' }),
        ...lamp(600, 318, 112), ground(318), ...cobbles(326, 160, 630, 340),
        pa('M190 352 L560 352 M545 342 L560 352 L545 362', { c: 'red', sw: 2.4 }), lbl(180, 356, 'Lipscani', 18, 'ink', 'end'), lbl(568, 356, 'Blănari', 18, 'ink', 'start')
      ]
    },
    { // 5 Guild streets
      alt: 'Street signs for the saddle makers, furriers, blacksmiths, money changers and cap makers. Below them a blacksmith strikes sparks from an anvil, a saddle maker works on a saddle, a money changer weighs coins for a customer, and a wagon sets off for Leipzig.',
      cap: 'Illustration: the craftspeople who gave the streets their names, and a wagon leaving for Leipzig.',
      d: () => {
        const sg = [['Șelari', 'saddle'], ['Blănari', 'fur'], ['Covaci', 'anvil'], ['Zarafi', 'scales'], ['Șepcari', 'cap']];
        const out = [l(20, 26, 620, 26, { c: 'ink', sw: 2.6 })];
        sg.forEach(([name, ic], i) => {
          const x = 34 + i * 118, y = 44;
          out.push(l(x + 16, 26, x + 16, y), l(x + 76, 26, x + 76, y), r(x, y, 92, 92, PAPER), lbl(x + 46, y + 84, name, 19));
          if (ic === 'saddle') out.push(pa(`M${x + 16} ${y + 46} Q${x + 46} ${y + 14} ${x + 76} ${y + 46} L${x + 68} ${y + 60} Q${x + 46} ${y + 48} ${x + 24} ${y + 60} Z`, H_('orange', 4)));
          if (ic === 'fur') out.push(pa(`M${x + 26} ${y + 14} Q${x + 46} ${y + 6} ${x + 66} ${y + 14} L${x + 74} ${y + 30} L${x + 62} ${y + 36} L${x + 66} ${y + 62} Q${x + 46} ${y + 70} ${x + 26} ${y + 62} L${x + 30} ${y + 36} L${x + 18} ${y + 30} Z`, { c: 'ink', f: 'orange', fs: 'zigzag', hg: 5 }));
          if (ic === 'anvil') out.push(pa(`M${x + 14} ${y + 24} L${x + 78} ${y + 24} L${x + 64} ${y + 38} L${x + 56} ${y + 38} L${x + 60} ${y + 64} L${x + 32} ${y + 64} L${x + 36} ${y + 38} L${x + 26} ${y + 38} Z`, H_('muted', 4)));
          if (ic === 'scales') out.push(l(x + 46, y + 12, x + 46, y + 64), l(x + 20, y + 22, x + 72, y + 22), pa(`M${x + 10} ${y + 48} Q${x + 20} ${y + 60} ${x + 30} ${y + 48} Z`, SOL('yellow')), pa(`M${x + 62} ${y + 42} Q${x + 72} ${y + 54} ${x + 82} ${y + 42} Z`, SOL('yellow')), l(x + 20, y + 22, x + 20, y + 48, { c: 'ink', sw: 1 }), l(x + 72, y + 22, x + 72, y + 42, { c: 'ink', sw: 1 }));
          if (ic === 'cap') out.push(pa(`M${x + 20} ${y + 60} Q${x + 22} ${y + 14} ${x + 52} ${y + 18} Q${x + 74} ${y + 22} ${x + 72} ${y + 60} Z`, H_('red', 5)), l(x + 14, y + 60, x + 80, y + 60, { c: 'ink', sw: 3 }));
        });
        out.push(
          pa('M40 318 L50 290 L96 290 L84 270 L118 270 L122 290 L130 318 Z', H_('muted', 5)),
          ...person(150, 318, .95, { pose: 'hammer', item: 'hammer', fill: 'orange', dir: -1 }),
          ...[[96, 256], [110, 246], [80, 250], [124, 258]].map(([x, y]) => l(x, y, x + (x - 104) * .3, y - 10, { c: 'orange', sw: 2 })),
          l(206, 318, 216, 270, { c: 'ink', sw: 3 }), l(266, 318, 256, 270, { c: 'ink', sw: 3 }), r(200, 262, 72, 10, H_('orange', 5)),
          pa('M206 262 Q236 226 266 262', H_('red', 4)), ...person(300, 318, .95, { pose: 'reach', dir: -1, hat: 'cap', hc: 'green' }),
          ...table(350, 318, 110), l(405, 274, 405, 236, { c: 'ink' }), l(384, 240, 426, 240, { c: 'ink' }),
          pa('M376 262 Q384 270 392 262 Z', SOL('yellow')), pa('M418 256 Q426 264 434 256 Z', SOL('yellow')), ...coin(372, 266, 12), ...coin(386, 266, 12),
          ...person(372, 318, .8, { pose: 'hold', hat: 'kalpak', dir: -1, fill: 'blue' }), ...person(476, 318, .9, { pose: 'hold', item: 'bag', dir: -1, hat: 'scarf', skirt: true, hc: 'yellow' }),
          ...cart(510, 318, 110, 34), pa('M514 276 Q565 220 616 276 Z', { c: 'ink', f: 'paper', fs: 'hachure', hg: 9 }),
          ground(318), ...cobbles(328), lbl(565, 214, '→ Lipsca', 18, 'red')
        );
        return out;
      }
    },
    { // 6 Old Princely Court, 1459
      alt: 'Inside the princely fortress in 1459, a scribe writes a document by candlelight; the finished parchment with its red seal and the date 20 September 1459 is shown large. Below, today: an archaeologist kneels in the brick ruins with a bucket.',
      cap: 'Illustration: 1459, a scribe writes the first document that names Bucharest. Below: the dig that found the court, 1953.',
      d: () => [
        ...Array.from({ length: 14 }, (_, i) => pg([[12 + i * 18, 236], [12 + i * 18, 128], [21 + i * 18, 116], [30 + i * 18, 128], [30 + i * 18, 236]], H_('orange', 5, 80))),
        r(176, 60, 70, 176, H_('muted', 9)), pg([[168, 62], [211, 14], [254, 62]], H_('red', 6)), ...archWin(200, 90, 22, 30, 'yellow'),
        l(211, 14, 211, -2, { c: 'ink' }), pg([[211, -2], [234, 4], [211, 10]], SOL('red')),
        ...table(40, 248, 120, 40), ...candle(60, 210, 22), c(150, 204, 12, SOL('ink')), l(150, 200, 168, 172, { c: 'ink', sw: 1.6 }),
        r(80, 200, 60, 8, PAPER), ...person(118, 248, .9, { pose: 'write', hat: 'kalpak', dir: -1, fill: 'red' }),
        r(290, 20, 320, 206, PAPER), pa('M290 20 Q276 28 290 36', { c: 'ink' }), pa('M610 226 Q624 218 610 210', { c: 'ink' }),
        lbl(450, 54, 'Vlad III, voivode of Wallachia', 20, 'muted'),
        l(316, 78, 584, 78, { c: 'muted', sw: 1.4 }), l(316, 100, 584, 100, { c: 'muted', sw: 1.4 }), l(316, 122, 500, 122, { c: 'muted', sw: 1.4 }),
        lbl(430, 168, '20 IX 1459', 36, 'red'), lbl(436, 206, '“the fortress of Bucharest”', 21), c(566, 140, 44, SOL('red')),
        l(10, 252, 630, 252, { c: 'muted', sw: 1.4, dash: true }), lbl(20, 276, 'today', 16, 'muted', 'start'),
        pg([[80, 318], [80, 286], [140, 286], [140, 270], [220, 270], [220, 296], [300, 296], [300, 318]], { c: 'ink', f: 'orange', fs: 'cross-hatch', hg: 9 }),
        pg([[420, 318], [420, 290], [470, 290], [470, 272], [620, 272], [620, 318]], { c: 'ink', f: 'orange', fs: 'cross-hatch', hg: 9 }),
        ...person(360, 318, .78, { pose: 'reach', hat: 'cap', hc: 'green' }), pg([[386, 318], [404, 318], [400, 300], [390, 300]], H_('muted', 4)),
        ground(318), lbl(340, 350, 'the dig, from 1953', 19, 'muted')
      ]
    },
    { // 7 Old Court Church
      alt: 'The small court church with banded brick walls and a bell tower; women in headscarves and an old man with a stick walk in, past a stand of candles. Beside it, two painted donor panels of a crowned prince and princess, drawn as simple shapes.',
      cap: 'Illustration: the court church, c. 1559, with its donor panels of Mircea and Chiajna (symbols, not likenesses).',
      d: () => [
        ...birds([[60, 40], [84, 30, .8], [300, 26, .9]]),
        r(40, 170, 250, 148, PAPER), ...Array.from({ length: 5 }, (_, i) => r(40, 178 + i * 28, 250, 9, H_('red', 4, 0))),
        pa('M290 170 A56 74 0 0 1 290 318', PAPER), pa('M290 178 A50 66 0 0 1 336 214', { c: 'red', sw: 6, r: .6 }),
        pg([[30, 172], [165, 126], [300, 172]], H_('muted', 6)),
        r(130, 62, 70, 84, PAPER), pg([[122, 64], [165, 14], [208, 64]], H_('red', 5)), arch(150, 82, 30, 42), pa('M156 112 Q165 96 174 112 Z', SOL('yellow')),
        ...cross(165, 14, 22), arch(140, 236, 50, 82, { c: 'ink', sw: 3 }), ...archWin(64, 206, 26, 40, 'yellow'), ...archWin(234, 206, 26, 40, 'yellow'),
        ...[0, 1].map(i => arch(392 + i * 118, 50, 98, 232, { c: 'ink', f: i ? 'pink' : 'cyan', fs: 'hachure', hg: 9, sw: 2.6 })),
        ...[0, 1].flatMap(i => {
          const x = 441 + i * 118;
          return [c(x, 124, 34, PAPER), pg([[x - 18, 104], [x - 10, 88], [x, 100], [x + 10, 88], [x + 18, 104]], SOL('yellow')),
            pg([[x - 22, 144], [x + 22, 144], [x + 36, 266], [x - 36, 266]], { c: 'ink', f: i ? 'red' : 'blue', fs: 'zigzag', hg: 7 }),
            l(x - 30, 230, x + 30, 230, { c: 'yellow', sw: 3 })];
        }),
        pa('M470 196 L530 196 L530 170 L516 160 L500 172 L484 160 L470 170 Z', { c: 'ink', f: 'orange', fs: 'hachure', hg: 4 }),
        lbl(441, 304, 'Mircea', 21), lbl(559, 304, 'Chiajna', 21),
        r(330, 278, 40, 8, H_('muted', 4)), l(350, 286, 350, 318, { c: 'ink', sw: 2.4 }), ...candle(336, 278, 16), ...candle(350, 278, 22), ...candle(364, 278, 14),
        ...person(112, 318, .86, { hat: 'scarf', skirt: true, hc: 'blue', dir: 1, walk: true }), ...person(220, 318, .86, { hat: 'scarf', skirt: true, hc: 'pink', pose: 'hold', item: 'candle', dir: -1 }),
        ...person(256, 318, .9, { pose: 'hold', item: 'stick', hat: 'kalpak', dir: -1 }),
        ground(318), lbl(165, 350, 'c. 1559', 26, 'red')
      ]
    },
    { // 8 Manuc's Inn, 1812
      alt: 'The courtyard of Manuc’s Inn in 1812, with two levels of wooden galleries and smoking chimneys. Two delegates stand at a table with the treaty and two seals; a servant brings a tray, a cook carries a steaming pot, and barrels sit in an open cellar. A small map shows the new border on the river Prut.',
      cap: 'Illustration: May 1812, the peace is concluded at Manuc’s Inn while the servants keep the place running.',
      d: () => [
        r(16, 66, 430, 252, PAPER), roof(16, 446, 66, 40), ...chimney(90, 40), ...chimney(360, 38),
        ...arches(30, 214, 7, 42, 104, 18), l(16, 196, 446, 196, { c: 'ink', sw: 3 }),
        ...Array.from({ length: 15 }, (_, i) => l(24 + i * 29, 196, 24 + i * 29, 172, { c: 'ink', sw: 1.4 })), l(16, 172, 446, 172, { c: 'ink' }),
        ...grid(36, 88, 7, 1, 34, 52, 26, 0, (x, y) => win(x, y, 34, 52, 'cyan')),
        pa('M30 318 L30 235 A21 21 0 0 1 72 235 L72 318 Z', SOL('ink')), ...barrel(36, 280, 30, 34, 'orange'),
        ...table(160, 318, 140, 46), r(184, 262, 90, 12, PAPER), c(176, 266, 16, SOL('red')), c(286, 266, 16, SOL('blue')),
        ...person(150, 318, .92, { pose: 'hold', hat: 'top', fill: 'muted' }), ...person(312, 318, .92, { pose: 'hold', hat: 'kalpak', dir: -1, fill: 'red' }),
        ...person(390, 318, .84, { pose: 'hold', item: 'tray', dir: -1 }),
        ...person(104, 318, .84, { pose: 'carry', hat: 'scarf', skirt: true, hc: 'green' }), e(110, 268, 26, 16, H_('muted', 3)),
        pa('M104 256 C96 240 116 236 108 222 M116 256 C110 242 128 236 120 222', { c: 'muted', sw: 1.6 }),
        r(466, 50, 160, 190, PAPER), pa('M512 64 C480 110 530 140 500 180 C482 210 512 226 500 236', { c: 'cyan', sw: 3 }), lbl(494, 150, 'Prut', 17, 'cyan', 'end'),
        pa('M506 64 L616 70 L612 236 L500 236', { c: 'red', sw: 1.4, dash: true }), lbl(566, 156, 'Moldavia', 16, 'muted'),
        lbl(546, 268, 'new border', 18, 'red'), ground(318), lbl(230, 350, '16 / 28 May 1812', 26, 'red')
      ]
    },
    { // 9 Water carriers
      alt: 'A water carrier walks beside his horse, which pulls a cart with a large barrel along the Dâmbovița. A woman waits at her gate with a bucket while water runs from the barrel’s tap; ducks swim among the reeds and low houses stand behind.',
      cap: 'Illustration: a sacagiu sells river water at a gate. The city depended on them for two centuries.',
      d: () => [
        cloud(30, 100, 1), cloud(560, 104, 1.1), ...birds([[300, 84], [322, 92, .8]]),
        r(400, 150, 120, 110, PAPER), roof(400, 520, 150, 40, 'red'), ...win(444, 186, 34, 40, 'cyan'),
        r(530, 170, 110, 90, PAPER), roof(530, 640, 170, 34, 'orange'), ...win(568, 200, 30, 34, 'cyan'),
        l(388, 260, 388, 210, { c: 'ink', sw: 2.4 }), l(400, 260, 400, 210, { c: 'ink' }), ...Array.from({ length: 9 }, (_, i) => l(520 + i * 13, 260, 520 + i * 13, 230, { c: 'ink', sw: 1.2 })),
        ...person(362, 262, .9, { pose: 'hold', item: 'bucket', hat: 'scarf', skirt: true, hc: 'red', dir: -1 }),
        l(10, 262, 630, 262, { c: 'muted', sw: 1.6 }),
        ...barrel(196, 148, 120, 92, 'orange'), r(176, 238, 160, 12, H_('muted', 5)), ...wheel(266, 262, 52),
        l(336, 210, 356, 210, { c: 'ink', sw: 4 }), ...[[350, 222], [352, 236], [350, 250]].map(([x, y]) => pa(`M${x} ${y} q-4 8 0 10 q4 -2 0 -10 Z`, SOL('cyan', 'cyan'))),
        l(176, 244, 140, 226, { c: 'ink', sw: 3 }), ...horse(92, 262, .9, -1, 'orange'),
        ...person(160, 262, .9, { pose: 'hold', item: 'stick', hat: 'kalpak', dir: -1 }),
        pa('M0 290 Q80 276 160 290 T320 290 T480 290 T640 290 L640 360 L0 360 Z', { c: 'cyan', f: 'cyan', fs: 'hachure', hg: 8, ha: 20 }),
        ...[[30, 288], [44, 284], [600, 286], [614, 282]].map(([x, y]) => l(x, y, x + 4, y - 30, { c: 'green', sw: 2 })),
        ...[[420, 318], [470, 326]].flatMap(([x, y]) => [e(x, y, 30, 14, SOL('yellow')), c(x + 14, y - 10, 12, SOL('yellow'))]),
        lbl(320, 36, '1844: 60 water carriers kept on call for fires', 22, 'red'), lbl(560, 352, 'Dâmbovița', 20, 'cyan')
      ]
    },
    { // 10 National Bank, Bene Bibenti
      alt: 'The neoclassical bank palace with columns and a balustrade. A horse waits in front, a clerk with a briefcase climbs the steps, a lady walks by with an umbrella. To the right, the Bene Bibenti beer hall: a sign, a small table and a guest raising his mug.',
      cap: 'Illustration: the National Bank palace, 1890, and Caragiale’s Bene Bibenti beer hall around the corner, 1894.',
      d: () => [
        cloud(560, 40, 1.1),
        r(70, 110, 330, 170, PAPER), pg([[56, 112], [235, 60], [414, 112]], H_('muted', 7)),
        ...Array.from({ length: 12 }, (_, i) => l(70 + i * 30, 110, 70 + i * 30, 100, { c: 'ink', sw: 1.4 })), l(64, 100, 406, 100, { c: 'ink' }),
        ...Array.from({ length: 6 }, (_, i) => column(84 + i * 58, 130, 146, 20)).flat(),
        ...Array.from({ length: 5 }, (_, i) => archWin(112 + i * 58, 170, 24, 56, 'cyan')).flat(),
        r(60, 280, 350, 12, H_('muted', 5)), r(50, 292, 370, 12, H_('muted', 5)), r(40, 304, 390, 14, H_('muted', 5)),
        lbl(235, 84, 'BNR · 1890', 18),
        ...person(270, 292, .8, { pose: 'hold', item: 'bag', hat: 'top', walk: true }),
        ...person(380, 318, .9, { pose: 'hold', item: 'umbrella', hat: 'scarf', skirt: true, hc: 'pink', dir: -1 }),
        ...lamp(24, 318, 130),
        l(452, 318, 452, 120, { c: 'ink', sw: 2.6 }), l(452, 128, 520, 128, { c: 'ink' }), r(458, 136, 110, 100, PAPER), ...mug(490, 154, .66), lbl(513, 228, 'Bene Bibenti', 16),
        ...table(520, 318, 90, 40), r(536, 270, 12, 8, H_('yellow', 3)), ...chair(500, 318, 1),
        ...person(598, 318, .86, { pose: 'wave', item: 'mug', hat: 'top', dir: -1 }),
        ground(318), lbl(540, 350, '1894', 24, 'red')
      ]
    },
    { // 11 Macca-Villacrosse
      alt: 'Inside the glass-roofed passage: an arched glass roof on iron ribs, shop windows on both sides, people strolling, a sign for the first stock exchange, and at the far end the passage forking in two. Two linked rings stand for the two sisters’ dowries.',
      cap: 'Illustration: the glass passage of 1891, its first stock exchange, and the two dowries behind its name.',
      d: () => [
        pa('M10 96 Q320 -60 630 96', { c: 'ink', sw: 2.6 }), pa('M10 96 Q320 -60 630 96 L390 150 Q320 110 250 150 Z', H_('yellow', 9)),
        ...[0.2, 0.45, 0.7].map(tt => { const lx = 10 + 240 * tt, ly = 96 + 54 * tt, rx = 630 - 240 * tt, cy = -60 + 170 * tt; return pa(`M${lx} ${ly} Q320 ${cy} ${rx} ${ly}`, { c: 'ink', sw: 1.6 }); }),
        ...[-180, -90, 0, 90, 180].map(dx => l(320 + dx * 1.6, 18 - Math.abs(dx) * .18, 320 + dx * .4, 124, { c: 'ink', sw: 1.2 })),
        l(10, 96, 10, 340), l(630, 96, 630, 340), l(10, 96, 250, 150), l(630, 96, 390, 150), l(250, 150, 250, 236), l(390, 150, 390, 236),
        l(10, 340, 250, 236), l(630, 340, 390, 236),
        pg([[30, 130], [110, 150], [110, 270], [30, 300]], H_('cyan', 8)), pg([[130, 154], [200, 168], [200, 248], [130, 262]], H_('cyan', 8)),
        pg([[610, 130], [530, 150], [530, 270], [610, 300]], H_('cyan', 8)), pg([[510, 154], [440, 168], [440, 248], [510, 262]], H_('cyan', 8)),
        arch(258, 168, 54, 68, { c: 'ink', sw: 2 }), arch(328, 168, 54, 68, { c: 'ink', sw: 2 }), r(312, 168, 16, 68, H_('muted', 4)),
        ...[[160, 250], [480, 250], [320, 236]].map(([x, y]) => l(x - 40, y + 30, 320, 236, { c: 'muted', sw: 1, r: .5 })),
        r(40, 96, 96, 34, PAPER), lbl(88, 120, 'BURSA', 20, 'red'), l(60, 96, 56, 84, { c: 'ink' }), l(116, 96, 120, 84, { c: 'ink' }),
        ...person(170, 330, .95, { pose: 'hold', item: 'umbrella', hat: 'scarf', skirt: true, hc: 'blue', walk: true }),
        ...person(470, 318, .85, { pose: 'hold', item: 'bag', hat: 'top', dir: -1, walk: true }), ...person(300, 240, .45, { hat: 'top', walk: true }), ...person(350, 240, .42, { hat: 'scarf', skirt: true, hc: 'red' }),
        c(298, 314, 34, { c: 'yellow', sw: 4 }), c(322, 314, 34, { c: 'yellow', sw: 4 }),
        lbl(250, 354, 'Polixenia', 18, 'ink', 'end'), lbl(370, 354, 'Anastasia', 18, 'ink', 'start'),
        r(504, 96, 96, 34, PAPER), lbl(552, 121, '1891', 22, 'red'), l(524, 96, 520, 84, { c: 'ink' }), l(580, 96, 584, 84, { c: 'ink' })
      ]
    },
    { // 12 The Timpul newsroom
      alt: 'The Timpul newsroom: a desk with stacks of the newspaper, an inkwell with two quills labelled Eminescu and Caragiale, a curling Havas telegram tape, an oil lamp, a wall clock, a coat rack with two hats, a window onto a street with a horse tram, and an anonymous typesetter waiting in the doorway.',
      cap: 'Illustration: the Timpul newsroom. Two quills, two names, and the typesetter waiting for copy.',
      d: () => [
        r(20, 30, 120, 110, PAPER), l(80, 30, 80, 140, { c: 'ink', sw: 1.6 }), l(20, 84, 140, 84, { c: 'ink', sw: 1.6 }),
        r(30, 98, 52, 26, H_('red', 5)), ...wheel(40, 128, 12), ...wheel(72, 128, 12), ...horse(118, 136, .28, -1, 'muted'), lbl(80, 22, 'Calea Victoriei', 13, 'muted'),
        c(250, 66, 50, PAPER), l(250, 66, 250, 48, { c: 'ink' }), l(250, 66, 264, 72, { c: 'ink' }),
        l(360, 0, 360, 40, { c: 'ink' }), pg([[344, 40], [376, 40], [370, 70], [350, 70]], H_('yellow', 4)),
        r(470, 40, 140, 278, { c: 'ink', f: 'paper', fs: 'solid', sw: 2.4 }), ...person(540, 316, 1.12, { pose: 'hold', item: 'book', fill: 'muted', dir: -1 }), lbl(540, 352, 'the typesetter', 20, 'muted'),
        ...table(30, 318, 370, 112),
        r(52, 168, 120, 38, PAPER), r(58, 150, 120, 38, PAPER), r(64, 132, 120, 38, PAPER), lbl(124, 158, 'TIMPUL', 24),
        e(236, 196, 46, 34, SOL('ink')), l(226, 182, 196, 98, { c: 'ink', sw: 2 }), l(246, 182, 280, 100, { c: 'ink', sw: 2 }),
        pa('M196 98 Q182 116 200 122', { c: 'ink' }), pa('M280 100 Q298 118 278 124', { c: 'ink' }),
        lbl(176, 88, 'Eminescu', 20, 'red', 'middle', -8), lbl(306, 92, 'Caragiale', 20, 'blue', 'middle', 8),
        pa('M300 206 C330 160 370 220 350 150 C340 110 390 130 380 96', { c: 'ink', sw: 8, r: .6 }), pa('M300 206 C330 160 370 220 350 150 C340 110 390 130 380 96', { c: 'paper', sw: 5, r: .6 }),
        lbl(392, 100, 'HAVAS', 15, 'muted', 'start'),
        ...envelope(90, 240, 36, 22, 6), r(180, 236, 46, 30, PAPER), pa('M190 246 l26 0 M190 254 l18 0', { c: 'muted', sw: 1.2 }),
        r(250, 240, 120, 54, { c: 'ink', f: 'muted', fs: 'cross-hatch', hg: 10 }), lbl(310, 336, 'case of metal type', 16, 'muted'),
        ground(318)
      ]
    },
    { // 13 Post Palace
      alt: 'The Palace of the Post with paired columns, a great arched entrance and a clock. Two postmen with caps and bags walk out, a mail coach waits with its horse, a woman reads a letter, and envelopes fly above.',
      cap: 'Illustration: the Palace of the Post, 1900. Postmen carried a whole city’s news from these steps.',
      d: () => [
        ...envelope(20, 40, 52, 34, -8), ...envelope(570, 24, 50, 32, 6), ...envelope(30, 140, 44, 28, 5), ...envelope(596, 120, 40, 26, -6),
        r(100, 96, 440, 210, PAPER), r(90, 80, 460, 18, H_('muted', 5)), ...Array.from({ length: 15 }, (_, i) => l(96 + i * 30, 80, 96 + i * 30, 70, { c: 'ink', sw: 1.3 })), l(90, 70, 550, 70, { c: 'ink' }),
        arch(266, 150, 108, 156, { c: 'ink', sw: 3.4 }), c(320, 120, 42, PAPER), l(320, 120, 320, 106), l(320, 120, 332, 126),
        ...[150, 186, 418, 454].map(x => column(x, 120, 180, 16)).flat(),
        ...grid(208, 130, 1, 2, 34, 56, 0, 30, (x, y) => archWin(x, y, 34, 56, 'cyan')), ...grid(398, 130, 1, 2, 34, 56, 0, 30, (x, y) => archWin(x, y, 34, 56, 'cyan')),
        r(90, 306, 460, 12, H_('muted', 5)), lbl(320, 92, 'POSTA', 16),
        ...person(292, 306, .78, { pose: 'hold', item: 'bag', hat: 'cap', hc: 'blue', fill: 'blue', walk: true }),
        ...person(344, 306, .78, { pose: 'hold', item: 'letter', hat: 'cap', hc: 'blue', fill: 'blue', dir: -1, walk: true }),
        ...person(60, 318, .9, { pose: 'hold', item: 'letter', hat: 'scarf', skirt: true, hc: 'green' }),
        r(500, 250, 96, 46, H_('yellow', 6)), ...wheel(522, 302, 30), ...wheel(578, 302, 30), lbl(548, 280, 'MAIL', 14), ...horse(620, 318, .5, 1, 'muted'),
        ground(318), lbl(320, 350, 'Post Palace · 1900', 24, 'red')
      ]
    },
    { // 14 CEC Palace
      alt: 'The savings bank palace with its glass dome and lantern. Ordinary depositors queue at the door with their savings books: a worker in a cap, a woman in a headscarf, an old man with a stick and a child. A jar of coins stands in front.',
      cap: 'Illustration: the savings bank palace, 1900, and the small savers who queued at its door.',
      d: () => [
        cloud(80, 50, 1.2), ...birds([[560, 40], [580, 30, .8]]),
        r(120, 160, 400, 158, PAPER), pa('M200 162 A120 110 0 0 1 440 162 Z', H_('yellow', 7)),
        ...[0, 1, 2, 3, 4].map(i => pa(`M320 54 Q${236 + i * 42} 90 ${210 + i * 55} 162`, { c: 'ink', sw: 1.3 })),
        r(306, 26, 28, 30, PAPER), pa('M302 28 Q320 6 338 28 Z', SOL('ink')),
        ...[134, 176, 444, 486].map(x => column(x, 186, 124, 14)).flat(),
        arch(276, 206, 88, 112, { c: 'ink', sw: 3.2 }), ...grid(210, 196, 2, 2, 22, 38, 20, 22, (x, y) => win(x, y, 22, 38, 'cyan')), ...grid(388, 196, 2, 2, 22, 38, 20, 22, (x, y) => win(x, y, 22, 38, 'cyan')),
        lbl(320, 150, 'CEC', 18),
        ...person(250, 318, .86, { pose: 'hold', item: 'book', hat: 'cap', hc: 'red', fill: 'blue', dir: 1 }),
        ...person(206, 318, .86, { pose: 'hold', item: 'book', hat: 'scarf', skirt: true, hc: 'green' }),
        ...person(162, 318, .9, { pose: 'hold', item: 'stick', hat: 'kalpak' }), ...person(126, 318, .56, { pose: 'hold', item: 'book', hat: 'cap', hc: 'orange' }),
        pa('M556 262 L556 344 Q556 354 590 354 Q624 354 624 344 L624 262', { c: 'ink' }), ...coin(574, 336, 24), ...coin(602, 332, 24), ...coin(588, 310, 24), ...coin(576, 288, 24),
        ground(318), lbl(110, 350, 'CEC · 1900', 26, 'red', 'start'), lbl(590, 254, 'savings', 16, 'muted')
      ]
    },
    { // 15 Stavropoleos
      alt: 'The monastery courtyard: a church porch with five arches on carved columns and floral ornaments, old stone crosses rescued from demolished churches, three nuns singing with music notes floating up, a stack of old books, a tree and a cat.',
      cap: 'Illustration: Stavropoleos, 1724: its carved porch, the stone crosses saved from demolished churches, and the nuns’ choir.',
      d: () => [
        ...tree(600, 318, .7),
        r(150, 120, 360, 198, PAPER), pg([[140, 122], [330, 66], [520, 122]], H_('muted', 6)), ...cross(330, 66, 24),
        ...arches(168, 172, 5, 54, 146, 14, { c: 'ink', sw: 2.4 }),
        ...Array.from({ length: 6 }, (_, i) => pa(`M${161 + i * 68} 318 L${161 + i * 68} 200 M${157 + i * 68} 232 Q${169 + i * 68} 240 ${157 + i * 68} 248 M${157 + i * 68} 268 Q${169 + i * 68} 276 ${157 + i * 68} 284`, { c: 'red', sw: 1.6 })),
        ...[0, 1, 2, 3, 4].map(i => pa(`M${176 + i * 68} 150 q10 -14 20 0 q10 14 20 0`, { c: 'orange', sw: 1.6 })),
        r(150, 130, 360, 6, H_('orange', 3, 0)),
        ...[[30, 318, 60], [66, 318, 74], [104, 318, 56]].flatMap(([x, y, h]) => [r(x - 10, y - h, 20, h, H_('muted', 5)), r(x - 20, y - h * .78, 40, 12, H_('muted', 5))]),
        lbl(68, 350, 'saved stones', 16, 'muted'),
        ...person(250, 318, .84, { hat: 'veil', skirt: true, fill: 'ink', pose: 'hold', item: 'book' }),
        ...person(300, 318, .84, { hat: 'veil', skirt: true, fill: 'ink', pose: 'hold', item: 'book' }),
        ...person(350, 318, .84, { hat: 'veil', skirt: true, fill: 'ink', pose: 'hold', item: 'book' }),
        ...[[250, 190], [282, 170], [316, 186], [350, 164], [386, 178]].flatMap(([x, y]) => [e(x, y, 16, 12, SOL('ink')), l(x + 7, y, x + 7, y - 28, { c: 'ink' })]),
        ...books(420, 318), ...cat(540, 318),
        ground(318), lbl(330, 350, '1724', 28, 'red')
      ]
    },
    { // 16 Caru' cu Bere
      alt: 'The neo-gothic beer hall with stained-glass windows. A driver brings a horse-drawn wagon of beer barrels, a waiter carries a tray of mugs, and two guests in hats raise their mugs at a table. A red note says Eminescu never drank here: he died in 1889.',
      cap: 'Illustration: the beer wagon, 1899. And the myth: Eminescu never drank here.',
      d: () => [
        r(30, 110, 290, 208, PAPER), pg([[20, 112], [175, 26], [330, 112]], H_('red', 6)), c(175, 76, 40, { c: 'ink', f: 'cyan', fs: 'cross-hatch', hg: 8 }),
        ...[0, 1, 2].map(i => pointed(56 + i * 86, 128, 54, 90, { c: 'ink', f: ['yellow', 'red', 'cyan'][i], fs: 'cross-hatch', hg: 9 })),
        pointed(142, 236, 66, 82, { c: 'ink', sw: 3 }), r(30, 224, 290, 6, H_('orange', 3, 0)),
        ...person(80, 318, .86, { pose: 'hold', item: 'tray', fill: 'paper' }),
        ...table(196, 318, 100, 40), r(214, 270, 11, 8, H_('yellow', 3)),
        ...person(270, 318, .82, { pose: 'wave', item: 'mug', hat: 'top', dir: -1 }), ...person(310, 318, .82, { pose: 'wave', item: 'mug', hat: 'kalpak', dir: -1, fill: 'blue' }),
        ...cart(356, 318, 160, 40), ...barrel(368, 216, 50, 52, 'orange'), ...barrel(436, 216, 50, 52, 'orange'), ...barrel(402, 164, 50, 50, 'orange'),
        ...person(496, 268, .72, { pose: 'push', hat: 'top', fill: 'green' }), ...horse(568, 318, .78, 1, 'orange'),
        l(516, 254, 560, 270, { c: 'ink', sw: 1.4 }),
        r(380, 30, 160, 64, { c: 'red', f: 'paper', fs: 'solid', sw: 2.4 }), lbl(460, 56, 'Eminescu here?', 18), lbl(460, 84, 'No: died 1889', 18, 'red'), l(388, 38, 532, 86, { c: 'red', sw: 1.4 }),
        ground(318), lbl(175, 350, '1899', 28, 'red')
      ]
    }
  ];

  // ---------- renderer ----------
  const S_COL = '#010101', F_COL = '#020202';
  const KEYS = ['ink', 'muted', 'paper', 'night', 'red', 'orange', 'yellow', 'green', 'cyan', 'blue', 'pink'];
  const v = k => (k === 'none' ? 'none' : `var(--il-${KEYS.includes(k) ? k : 'ink'})`);

  function render(host, i) {
    const sc = SCENES[i]; if (!sc || !window.rough) return;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', sc.alt);
    const gen = rough.generator();
    let seed = 1000 + i * 997;
    const add = (d, st) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('style', st); svg.appendChild(p); };
    for (const [k, a, o] of sc.d()) {
      seed += 1;
      if (k === 't') {
        const [x, y, s] = a, tx = document.createElementNS(NS, 'text');
        tx.setAttribute('x', x); tx.setAttribute('y', y); tx.setAttribute('text-anchor', o.a || 'middle');
        if (o.rot) tx.setAttribute('transform', `rotate(${o.rot} ${x} ${y})`);
        tx.setAttribute('style', `fill:${v(o.c || 'ink')};font-size:${o.size || 22}px`);
        tx.setAttribute('class', 'hand'); tx.textContent = s; svg.appendChild(tx); continue;
      }
      const opt = { seed, roughness: o.r ?? 1.1, bowing: 1.4, strokeWidth: o.sw ?? 2, stroke: o.c === 'none' ? 'none' : S_COL,
        hachureGap: o.hg ?? 7, fillWeight: o.fw ?? 1.3, hachureAngle: o.ha ?? -41, disableMultiStroke: !!o.f && o.fs === 'solid' ? false : false };
      if (o.f) { opt.fill = F_COL; opt.fillStyle = o.fs || 'hachure'; }
      if (o.dash) opt.strokeLineDash = [7, 7];
      let dr;
      if (k === 'r') dr = gen.rectangle(...a, opt);
      else if (k === 'e') dr = gen.ellipse(...a, opt);
      else if (k === 'c') dr = gen.circle(...a, opt);
      else if (k === 'l') dr = gen.line(...a, opt);
      else if (k === 'pg') dr = gen.polygon(a[0], opt);
      else if (k === 'pl') dr = gen.linearPath(a[0], opt);
      else if (k === 'pa') dr = gen.path(a[0], opt);
      if (!dr) continue;
      for (const p of gen.toPaths(dr)) {
        const st = p.stroke === S_COL ? v(o.c || 'ink') : p.stroke === F_COL ? v(o.f) : 'none';
        const fl = p.fill === F_COL ? v(o.f) : p.fill === S_COL ? v(o.c || 'ink') : 'none';
        add(p.d, `stroke:${st};stroke-width:${p.strokeWidth};fill:${fl};stroke-linecap:round;stroke-linejoin:round${o.dash && p.stroke === S_COL ? ';stroke-dasharray:7 7' : ''}`);
      }
    }
    host.replaceChildren(svg);
  }

  window.CVIll = { count: SCENES.length, render, alt: i => SCENES[i]?.alt || '', caption: i => SCENES[i]?.cap || '' };
})();
