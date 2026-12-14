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

  // ---------- composites ----------
  const arch = (x, y, w, h, o = {}) => pa(`M${x} ${y + h} L${x} ${y + w / 2} A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2} L${x + w} ${y + h}`, o);
  const pointed = (x, y, w, h, o = {}) => pa(`M${x} ${y + h} L${x} ${y + w * .6} Q${x} ${y} ${x + w / 2} ${y} Q${x + w} ${y} ${x + w} ${y + w * .6} L${x + w} ${y + h}`, o);
  const arches = (x, y, n, w, h, gap, o = {}) => Array.from({ length: n }, (_, i) => arch(x + i * (w + gap), y, w, h, o));
  const windows = (x, y, cols, rows, w, h, gx, gy, o = {}) => {
    const out = [];
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) out.push(r(x + i * (w + gx), y + j * (h + gy), w, h, typeof o === 'function' ? o(i, j) : o));
    return out;
  };
  function person(x, y, s = 1, col = 'ink', pose = 'down', fill) {
    const o = { c: col, sw: 2.2 };
    const out = [
      c(x, y - 72 * s, 24 * s, { c: col, f: fill, fs: 'solid' }),
      pg([[x - 11 * s, y - 58 * s], [x + 11 * s, y - 58 * s], [x + 16 * s, y - 22 * s], [x - 16 * s, y - 22 * s]], { c: col, f: fill || col, fs: 'hachure', hg: 5 }),
      l(x - 7 * s, y - 22 * s, x - 10 * s, y, o), l(x + 7 * s, y - 22 * s, x + 10 * s, y, o)
    ];
    const A = {
      down: [[-11, -55, -20, -28], [11, -55, 20, -28]],
      up: [[-11, -55, -26, -96], [11, -55, 26, -96]],
      one: [[-11, -55, -20, -28], [11, -55, 28, -98]],
      push: [[-10, -52, 26, -44], [10, -52, 34, -40]],
      pull: [[-10, -52, -34, -46], [10, -52, -30, -40]],
      cross: [[-12, -50, 12, -38], [12, -50, -12, -38]],
      carry: [[-11, -54, 2, -40], [11, -54, 14, -40]]
    }[pose];
    A.forEach(([a, b, cc, d]) => out.push(l(x + a * s, y + b * s, x + cc * s, y + d * s, o)));
    return out;
  }
  function cloak(x, y, s = 1, col = 'ink') {   // seen from behind, hood up
    return [
      pg([[x, y - 104 * s], [x + 16 * s, y - 80 * s], [x + 30 * s, y], [x - 30 * s, y], [x - 16 * s, y - 80 * s]], { c: col, f: col, fs: 'hachure', hg: 4, ha: 60 }),
      pa(`M${x - 13 * s} ${y - 84 * s} Q${x} ${y - 112 * s} ${x + 13 * s} ${y - 84 * s}`, { c: col, sw: 2.4 })
    ];
  }
  const flame = (x, y, s = 1, col = 'orange', f = 'yellow') => pa(`M${x} ${y} C${x - 18 * s} ${y - 12 * s} ${x - 10 * s} ${y - 34 * s} ${x} ${y - 52 * s} C${x + 6 * s} ${y - 36 * s} ${x + 20 * s} ${y - 22 * s} ${x} ${y} Z`, { c: col, f, fs: 'hachure', hg: 4 });
  const candle = (x, y, h = 30, col = 'yellow') => [r(x - 5, y - h, 10, h, { c: 'ink', f: 'paper', fs: 'solid' }), flame(x, y - h - 2, .45, 'orange', col)];
  const cross = (x, y, h, o = {}) => [r(x - 4, y - h, 8, h, o), r(x - h * .28, y - h * .78, h * .56, 8, o)];
  function barrel(x, y, w, h, col = 'orange') {
    return [
      pa(`M${x} ${y} Q${x - 8} ${y + h / 2} ${x} ${y + h} L${x + w} ${y + h} Q${x + w + 8} ${y + h / 2} ${x + w} ${y} Z`, { c: 'ink', f: col, fs: 'hachure', hg: 6 }),
      l(x - 4, y + h * .3, x + w + 4, y + h * .3, { c: 'ink' }), l(x - 4, y + h * .7, x + w + 4, y + h * .7, { c: 'ink' })
    ];
  }
  function wheel(x, y, d, col = 'ink') {
    const out = [c(x, y, d, { c: col, sw: 2.4 }), c(x, y, d * .18, { c: col, f: col, fs: 'solid' })];
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; out.push(l(x - Math.cos(a) * d / 2, y - Math.sin(a) * d / 2, x + Math.cos(a) * d / 2, y + Math.sin(a) * d / 2, { c: col, sw: 1.4 })); }
    return out;
  }
  function mug(x, y, s = 1, col = 'yellow') {
    return [
      r(x, y, 46 * s, 62 * s, { c: 'ink', f: col, fs: 'hachure', hg: 5 }),
      pa(`M${x + 46 * s} ${y + 12 * s} C${x + 72 * s} ${y + 12 * s} ${x + 72 * s} ${y + 48 * s} ${x + 46 * s} ${y + 48 * s}`, { c: 'ink', sw: 3 }),
      c(x + 8 * s, y - 2 * s, 22 * s, { c: 'ink', f: 'paper', fs: 'solid' }), c(x + 24 * s, y - 6 * s, 26 * s, { c: 'ink', f: 'paper', fs: 'solid' }), c(x + 40 * s, y - 1 * s, 20 * s, { c: 'ink', f: 'paper', fs: 'solid' })
    ];
  }
  function doc(x, y, w, h, n = 5, seal = 'red') {
    const out = [r(x, y, w, h, { c: 'ink', f: 'paper', fs: 'solid' }),
      pa(`M${x} ${y} Q${x - 14} ${y + 8} ${x} ${y + 16}`, { c: 'ink' }), pa(`M${x + w} ${y + h} Q${x + w + 14} ${y + h - 8} ${x + w} ${y + h - 16}`, { c: 'ink' })];
    for (let i = 0; i < n; i++) out.push(l(x + 16, y + 26 + i * ((h - 60) / Math.max(1, n - 1)), x + w - (i === n - 1 ? w * .45 : 16), y + 26 + i * ((h - 60) / Math.max(1, n - 1)), { c: 'muted', sw: 1.4, r: 2 }));
    if (seal) out.push(c(x + w - 34, y + h - 26, 34, { c: seal, f: seal, fs: 'solid' }));
    return out;
  }
  const coin = (x, y, d = 30) => [c(x, y, d, { c: 'ink', f: 'yellow', fs: 'solid' }), c(x, y, d * .6, { c: 'ink', sw: 1.2 })];
  function tree(x, y, s = 1) {
    return [r(x - 8 * s, y - 70 * s, 16 * s, 70 * s, { c: 'ink', f: 'orange', fs: 'hachure', hg: 5 }),
      c(x - 34 * s, y - 104 * s, 74 * s, { c: 'green', f: 'green', fs: 'hachure', hg: 6 }), c(x + 30 * s, y - 108 * s, 80 * s, { c: 'green', f: 'green', fs: 'hachure', hg: 6, ha: 40 }),
      c(x, y - 146 * s, 84 * s, { c: 'green', f: 'green', fs: 'hachure', hg: 6, ha: 10 })];
  }
  function envelope(x, y, w, h, rot = 0) {
    return [pa(`M${x} ${y} l${w} ${rot} l0 ${h} l${-w} ${-rot} Z`, { c: 'ink', f: 'paper', fs: 'solid' }), pl([[x, y], [x + w / 2, y + h / 2 + rot / 2], [x + w, y + rot]], { c: 'ink' })];
  }
  const ground = (y = 318, col = 'muted') => l(14, y, W - 14, y + 2, { c: col, sw: 1.6, r: 2 });
  const stars = (pts) => pts.map(([x, y]) => pa(`M${x - 6} ${y} L${x + 6} ${y} M${x} ${y - 6} L${x} ${y + 6}`, { c: 'yellow', sw: 1.6 }));
  const nightSky = () => r(-4, -4, W + 8, 322, { c: 'none', f: 'night', fs: 'hachure', hg: 15, fw: .9, ha: -30, r: .6 });
  const lbl = (x, y, s, size = 22, col = 'ink', a = 'middle', rot = 0) => t(x, y, s, { size, c: col, a, rot });

  // ---------- the 16 scenes ----------
  const SCENES = [
    { // 1 University Square, 21 December 1989
      alt: 'Night. A tall hotel, a barricade of restaurant tables, a crowd with raised arms, a Romanian flag with a hole cut in the middle, and candles.',
      cap: 'Illustration: the barricade of 21 December 1989, built from restaurant tables.',
      d: () => [
        nightSky(), ...stars([[300, 40], [360, 70], [430, 34], [560, 60], [250, 90]]),
        r(48, 46, 118, 272, { c: 'ink', f: 'muted', fs: 'hachure', hg: 10 }),
        ...windows(62, 62, 4, 9, 16, 16, 10, 10, (i, j) => ({ c: 'ink', sw: 1.2, f: (i + j) % 3 === 0 ? 'yellow' : undefined, fs: 'solid' })),
        lbl(107, 38, 'INTER', 20),
        // barricade of tables
        r(218, 262, 150, 12, { c: 'ink', f: 'orange', fs: 'hachure', hg: 5 }), l(228, 274, 222, 316), l(356, 274, 362, 316),
        pg([[250, 214], [376, 236], [372, 248], [246, 226]], { c: 'ink', f: 'orange', fs: 'hachure', hg: 5 }), l(260, 228, 252, 262), l(362, 246, 368, 262),
        r(286, 186, 12, 40, { c: 'ink', f: 'orange', fs: 'hachure', hg: 5 }),
        // crowd
        ...person(412, 316, 1, 'ink', 'up'), ...person(452, 316, .92, 'ink', 'one'), ...person(490, 316, 1, 'ink', 'down'),
        ...person(526, 316, .9, 'ink', 'up'), ...person(560, 316, 1, 'ink', 'one'),
        // flag with a hole
        l(596, 316, 596, 120, { c: 'ink', sw: 2.6 }),
        r(520, 124, 25, 58, { c: 'ink', f: 'blue', fs: 'solid' }), r(545, 124, 25, 58, { c: 'ink', f: 'yellow', fs: 'solid' }), r(570, 124, 25, 58, { c: 'ink', f: 'red', fs: 'solid' }),
        c(557, 153, 26, { c: 'ink', f: 'paper', fs: 'solid' }),
        ground(318),
        ...candle(120, 346), ...candle(146, 350, 24), ...candle(172, 346, 34), ...candle(198, 350, 22),
        lbl(300, 346, '21 · 12 · 1989', 26, 'red')
      ]
    },
    { // 2 New St George, Kilometre Zero
      alt: 'A church with a dome at dusk, the Kilometre Zero marker, and a hooded woman seen from behind carrying a small chest towards the church.',
      cap: 'Illustration: Maria brings her husband home in secret, 1720. Kilometre Zero in front.',
      d: () => [
        nightSky(), c(560, 60, 50, { c: 'yellow', f: 'yellow', fs: 'solid' }),
        // church
        r(330, 170, 230, 148, { c: 'ink', f: 'paper', fs: 'solid' }), ...arches(352, 210, 4, 34, 70, 18, { c: 'ink' }),
        pg([[320, 172], [445, 120], [570, 172]], { c: 'ink', f: 'red', fs: 'hachure', hg: 6 }),
        r(420, 70, 50, 56, { c: 'ink', f: 'paper', fs: 'solid' }), pa('M414 72 Q445 22 476 72 Z', { c: 'ink', f: 'muted', fs: 'hachure', hg: 5 }),
        ...cross(445, 32, 28, { c: 'ink', f: 'ink', fs: 'solid' }),
        // km 0 marker
        pg([[70, 318], [118, 318], [108, 170], [80, 170]], { c: 'ink', f: 'paper', fs: 'solid' }), c(94, 160, 30, { c: 'ink', f: 'yellow', fs: 'solid' }),
        lbl(94, 232, 'Km', 22), lbl(94, 262, '0', 34, 'red'),
        // the widow
        ...cloak(232, 318, 1, 'ink'), r(196, 230, 40, 26, { c: 'ink', f: 'orange', fs: 'hachure', hg: 4 }),
        pa('M262 322 Q300 330 330 322', { c: 'muted', sw: 1.5, dash: true }),
        ground(318),
        lbl(232, 350, 'Maria · 1720', 24, 'red'), lbl(470, 350, 'unmarked stone', 18, 'muted')
      ]
    },
    { // 3 Gabroveni Inn
      alt: 'A long inn with arcades on two floors, flames on its roof marked 1847, a cart with bolts of lace and cloth, and a beer-mug sign marked 1893.',
      cap: 'Illustration: the 1847 fire and the merchants’ inn rebuilt; Caragiale’s beer hall sign, 1893.',
      d: () => [
        r(40, 120, 470, 198, { c: 'ink', f: 'paper', fs: 'solid' }), pg([[30, 122], [275, 78], [520, 122]], { c: 'ink', f: 'orange', fs: 'hachure', hg: 6 }),
        ...arches(58, 230, 7, 46, 88, 18, { c: 'ink' }), ...arches(58, 140, 7, 46, 66, 18, { c: 'ink', sw: 1.4 }),
        l(40, 218, 510, 218, { c: 'ink' }),
        flame(400, 100, 1.4), flame(440, 96, 1.9, 'red', 'orange'), flame(480, 104, 1.2), lbl(536, 92, '1847', 28, 'red'),
        // cart
        r(140, 272, 140, 28, { c: 'ink', f: 'orange', fs: 'hachure', hg: 6 }), ...wheel(164, 304, 34), ...wheel(256, 304, 34),
        r(150, 242, 40, 30, { c: 'ink', f: 'pink', fs: 'cross-hatch', hg: 6 }), r(196, 236, 40, 36, { c: 'ink', f: 'cyan', fs: 'hachure', hg: 5 }), r(240, 246, 34, 26, { c: 'ink', f: 'paper', fs: 'zigzag', hg: 5 }),
        // beer hall sign
        l(560, 318, 560, 150, { c: 'ink', sw: 2.6 }), l(560, 160, 610, 160, { c: 'ink' }), r(572, 168, 58, 82, { c: 'ink', f: 'paper', fs: 'solid' }), ...mug(580, 186, .7),
        lbl(601, 274, '1893', 20), ground(318),
        lbl(210, 346, 'lace · embroidery · jewellery', 20, 'muted')
      ]
    },
    { // 4 Hanul cu Tei
      alt: 'A linden tree beside an inn passage with an iron gate and glass shop fronts, with an arrow from Lipscani to Blănari Street.',
      cap: 'Illustration: the Linden Tree Inn, 1833, a passage from Lipscani to Blănari.',
      d: () => [
        ...tree(110, 318, 1),
        r(200, 110, 400, 208, { c: 'ink', f: 'paper', fs: 'solid' }), l(196, 110, 604, 110, { c: 'ink', sw: 3 }),
        ...windows(220, 130, 6, 1, 46, 52, 18, 0, { c: 'ink', f: 'cyan', fs: 'hachure', hg: 8 }),
        arch(352, 196, 96, 122, { c: 'ink', sw: 3 }),
        ...Array.from({ length: 7 }, (_, i) => l(362 + i * 13, 246 - (i === 3 ? 4 : 0), 362 + i * 13, 318, { c: 'ink', sw: 1.6 })),
        ...windows(220, 222, 2, 1, 52, 62, 22, 0, { c: 'ink', f: 'yellow', fs: 'hachure', hg: 7 }),
        ...windows(476, 222, 2, 1, 52, 62, 20, 0, { c: 'ink', f: 'yellow', fs: 'hachure', hg: 7 }),
        lbl(400, 98, '1833', 28, 'red'), ground(318),
        pa('M250 342 L550 342 M535 332 L550 342 L535 352', { c: 'red', sw: 2.4 }), lbl(220, 348, 'Lipscani', 20, 'ink', 'end'), lbl(560, 348, 'Blănari', 20, 'ink', 'start')
      ]
    },
    { // 5 Guild streets
      alt: 'Five hanging street signs with a saddle, a fur pelt, an anvil, money scales and a cap, and a wagon loaded with bales heading to Leipzig.',
      cap: 'Illustration: the streets named after trades, and the wagons that went to Leipzig.',
      d: () => {
        const sg = [['Șelari', 'saddle'], ['Blănari', 'fur'], ['Covaci', 'anvil'], ['Zarafi', 'scales'], ['Șepcari', 'cap']];
        const out = [l(20, 40, 620, 40, { c: 'ink', sw: 2.6 })];
        sg.forEach(([name, ic], i) => {
          const x = 30 + i * 120;
          out.push(l(x + 20, 40, x + 20, 62), l(x + 80, 40, x + 80, 62), r(x, 62, 100, 118, { c: 'ink', f: 'paper', fs: 'solid' }), lbl(x + 50, 166, name, 21));
          if (ic === 'saddle') out.push(pa(`M${x + 18} ${x ? 116 : 116} Q${x + 50} ${84} ${x + 82} 116 L${x + 74} 132 Q${x + 50} 118 ${x + 26} 132 Z`, { c: 'ink', f: 'orange', fs: 'hachure', hg: 4 }), l(x + 50, 124, x + 50, 146, { c: 'ink' }));
          if (ic === 'fur') out.push(pa(`M${x + 26} 84 Q${x + 50} 74 ${x + 74} 84 L${x + 82} 104 L${x + 70} 112 L${x + 76} 140 Q${x + 50} 150 ${x + 24} 140 L${x + 30} 112 L${x + 18} 104 Z`, { c: 'ink', f: 'orange', fs: 'zigzag', hg: 5 }));
          if (ic === 'anvil') out.push(pa(`M${x + 14} 92 L${x + 86} 92 L${x + 70} 108 L${x + 62} 108 L${x + 66} 140 L${x + 34} 140 L${x + 38} 108 L${x + 26} 108 Z`, { c: 'ink', f: 'muted', fs: 'hachure', hg: 4 }));
          if (ic === 'scales') out.push(l(x + 50, 80, x + 50, 140), l(x + 22, 92, x + 78, 92), pa(`M${x + 12} 120 Q${x + 22} 132 ${x + 32} 120 Z`, { c: 'ink', f: 'yellow', fs: 'solid' }), pa(`M${x + 68} 112 Q${x + 78} 124 ${x + 88} 112 Z`, { c: 'ink', f: 'yellow', fs: 'solid' }), l(x + 22, 92, x + 22, 120, { c: 'ink', sw: 1 }), l(x + 78, 92, x + 78, 112, { c: 'ink', sw: 1 }));
          if (ic === 'cap') out.push(pa(`M${x + 20} 130 Q${x + 22} 84 ${x + 56} 88 Q${x + 80} 92 ${x + 78} 130 Z`, { c: 'ink', f: 'red', fs: 'hachure', hg: 5 }), pa(`M${x + 14} 130 L${x + 92} 130`, { c: 'ink', sw: 3 }));
        });
        out.push(ground(318),
          r(120, 246, 170, 40, { c: 'ink', f: 'orange', fs: 'hachure', hg: 6 }), ...wheel(150, 296, 40), ...wheel(262, 296, 40),
          pa('M126 248 Q205 176 284 248 Z', { c: 'ink', f: 'paper', fs: 'hachure', hg: 9 }),
          l(290, 268, 340, 262, { c: 'ink' }),
          r(470, 238, 70, 80, { c: 'ink', f: 'paper', fs: 'solid' }), lbl(505, 270, 'Lipsca', 20), lbl(505, 298, 'Leipzig', 16, 'muted'),
          pa('M440 340 L380 340 M392 330 L380 340 L392 350', { c: 'red', sw: 2.4 }), lbl(450, 346, 'goods from Leipzig', 18, 'muted', 'start'));
        return out;
      }
    },
    { // 6 Old Princely Court, 1459
      alt: 'A parchment with a red wax seal and the year 1459, over the brick ruins of the old court, with a faint tower behind.',
      cap: 'Illustration: the 1459 document, the first written mention of Bucharest.',
      d: () => [
        r(470, 70, 70, 200, { c: 'muted', f: 'muted', fs: 'hachure', hg: 12, sw: 1.4 }), pg([[460, 72], [505, 30], [550, 72]], { c: 'muted', sw: 1.4 }),
        pg([[30, 318], [30, 270], [90, 270], [90, 256], [150, 256], [150, 280], [240, 280], [240, 318]], { c: 'ink', f: 'orange', fs: 'cross-hatch', hg: 9 }),
        pg([[410, 318], [410, 284], [470, 284], [470, 262], [610, 262], [610, 318]], { c: 'ink', f: 'orange', fs: 'cross-hatch', hg: 9 }),
        r(170, 30, 290, 214, { c: 'ink', f: 'paper', fs: 'solid' }), pa('M170 30 Q156 38 170 46', { c: 'ink' }), pa('M460 244 Q474 236 460 228', { c: 'ink' }),
        lbl(315, 64, 'Vlad III, voivode of Wallachia', 20, 'muted'),
        l(196, 88, 434, 88, { c: 'muted', sw: 1.4 }), l(196, 112, 434, 112, { c: 'muted', sw: 1.4 }), l(196, 136, 360, 136, { c: 'muted', sw: 1.4 }),
        lbl(300, 184, '20 IX 1459', 34, 'red'), lbl(300, 224, '“the fortress of Bucharest”', 21, 'ink'), c(426, 126, 40, { c: 'red', f: 'red', fs: 'solid' }),
        ground(318), lbl(320, 350, 'ruins dug up since 1953', 18, 'muted')
      ]
    },
    { // 7 Old Court Church
      alt: 'A small Wallachian church with a bell tower, beside two painted donor panels of a crowned prince and princess shown as simple shapes.',
      cap: 'Illustration: the court church, c. 1559, and its donor portraits of Mircea and Chiajna (drawn as symbols, not likenesses).',
      d: () => [
        r(60, 170, 250, 148, { c: 'ink', f: 'paper', fs: 'solid' }), pa('M310 170 A60 74 0 0 1 310 318', { c: 'ink', f: 'paper', fs: 'solid' }),
        pg([[50, 172], [185, 126], [320, 172]], { c: 'ink', f: 'muted', fs: 'hachure', hg: 6 }),
        r(150, 70, 70, 80, { c: 'ink', f: 'paper', fs: 'solid' }), pg([[142, 72], [185, 20], [228, 72]], { c: 'ink', f: 'red', fs: 'hachure', hg: 5 }),
        arch(170, 92, 30, 40, { c: 'ink' }), ...arches(84, 220, 3, 40, 70, 30, { c: 'ink' }),
        ...[0, 1].map(i => arch(400 + i * 110, 70, 90, 220, { c: 'ink', f: i ? 'pink' : 'cyan', fs: 'hachure', hg: 9, sw: 2.4 })),
        ...[0, 1].flatMap(i => {
          const x = 445 + i * 110;
          return [c(x, 140, 34, { c: 'ink', f: 'paper', fs: 'solid' }), pg([[x - 18, 120], [x - 10, 104], [x, 116], [x + 10, 104], [x + 18, 120]], { c: 'ink', f: 'yellow', fs: 'solid' }),
            pg([[x - 22, 160], [x + 22, 160], [x + 34, 270], [x - 34, 270]], { c: 'ink', f: i ? 'red' : 'blue', fs: 'hachure', hg: 5 })];
        }),
        lbl(445, 310, 'Mircea', 22), lbl(555, 310, 'Chiajna', 22), ground(318), lbl(185, 350, 'c. 1559', 26, 'red')
      ]
    },
    { // 8 Manuc's Inn, 1812
      alt: 'An inn courtyard with two levels of wooden galleries, a table with a treaty, two seals and quills, and a small map with the river Prut marked 1812.',
      cap: 'Illustration: the 1812 peace concluded at Manuc’s Inn, and the new border on the Prut.',
      d: () => [
        r(20, 60, 400, 258, { c: 'ink', f: 'paper', fs: 'solid' }), pg([[10, 62], [220, 22], [430, 62]], { c: 'ink', f: 'orange', fs: 'hachure', hg: 6 }),
        ...arches(36, 210, 6, 44, 108, 20, { c: 'ink' }), l(20, 192, 420, 192, { c: 'ink', sw: 3 }),
        ...Array.from({ length: 13 }, (_, i) => l(30 + i * 30, 192, 30 + i * 30, 168, { c: 'ink', sw: 1.4 })), l(20, 168, 420, 168, { c: 'ink' }),
        ...windows(44, 82, 6, 1, 40, 54, 24, 0, { c: 'ink', sw: 1.4 }),
        r(130, 262, 190, 14, { c: 'ink', f: 'orange', fs: 'hachure', hg: 5 }), l(146, 276, 140, 318), l(304, 276, 310, 318),
        ...doc(170, 222, 110, 40, 2, null), c(160, 250, 22, { c: 'red', f: 'red', fs: 'solid' }), c(292, 250, 22, { c: 'blue', f: 'blue', fs: 'solid' }),
        l(206, 224, 236, 186, { c: 'ink', sw: 1.6 }), l(244, 226, 270, 190, { c: 'ink', sw: 1.6 }),
        // map inset
        r(450, 60, 170, 200, { c: 'ink', f: 'paper', fs: 'solid' }),
        pa('M500 74 C470 120 520 150 490 190 C470 220 500 240 488 250', { c: 'cyan', sw: 3 }), lbl(478, 160, 'Prut', 18, 'cyan', 'end'),
        pa('M496 74 L606 80 L600 250 L490 250', { c: 'red', sw: 1.4, dash: true }), lbl(560, 170, 'Moldavia', 17, 'muted'),
        ground(318), lbl(220, 350, '16 / 28 May 1812', 26, 'red'), lbl(535, 286, 'new border', 18, 'red')
      ]
    },
    { // 9 Water carriers
      alt: 'A water carrier pulls a two-wheeled cart with a big barrel along the river Dâmbovița, with a bucket and water drops.',
      cap: 'Illustration: a sacagiu, one of the water carriers who supplied the city.',
      d: () => [
        pa('M0 300 Q80 284 160 300 T320 300 T480 300 T640 300 L640 360 L0 360 Z', { c: 'cyan', f: 'cyan', fs: 'hachure', hg: 7, ha: 20 }),
        pa('M20 330 Q60 322 100 330 M380 338 Q430 328 480 338', { c: 'paper', sw: 2 }),
        ...barrel(260, 150, 150, 110, 'orange'), r(240, 258, 200, 14, { c: 'ink', f: 'muted', fs: 'hachure', hg: 5 }),
        ...wheel(340, 284, 70), l(240, 264, 150, 238, { c: 'ink', sw: 3 }), l(240, 270, 150, 246, { c: 'ink', sw: 3 }),
        ...person(130, 292, 1.05, 'ink', 'pull'),
        r(470, 240, 36, 36, { c: 'ink', f: 'paper', fs: 'solid' }), pa('M466 240 Q488 214 510 240', { c: 'ink' }),
        ...[[300, 140], [330, 128], [360, 142]].map(([x, y]) => pa(`M${x} ${y} Q${x - 6} ${y + 10} ${x} ${y + 14} Q${x + 6} ${y + 10} ${x} ${y} Z`, { c: 'cyan', f: 'cyan', fs: 'solid' })),
        lbl(320, 60, '1844: 60 water carriers on fire duty', 24, 'red'), lbl(560, 290, 'Dâmbovița', 20, 'cyan')
      ]
    },
    { // 10 National Bank
      alt: 'A neoclassical bank facade with steps, six columns and a pediment, a stack of coins, and a beer-mug sign reading Bene Bibenti 1894.',
      cap: 'Illustration: the National Bank palace, 1890, and Caragiale’s Bene Bibenti beer hall around the corner, 1894.',
      d: () => [
        r(70, 116, 380, 170, { c: 'ink', f: 'paper', fs: 'solid' }), pg([[56, 118], [260, 54], [464, 118]], { c: 'ink', f: 'muted', fs: 'hachure', hg: 7 }),
        ...Array.from({ length: 6 }, (_, i) => [r(96 + i * 62, 132, 22, 150, { c: 'ink', f: 'paper', fs: 'solid' }), r(90 + i * 62, 128, 34, 8, { c: 'ink' })]).flat(),
        r(60, 286, 400, 14, { c: 'ink', f: 'muted', fs: 'hachure', hg: 5 }), r(50, 300, 420, 18, { c: 'ink', f: 'muted', fs: 'hachure', hg: 5 }),
        lbl(260, 106, 'BNR · 1890', 22),
        ...coin(590, 302, 30), ...coin(616, 302, 30), ...coin(603, 280, 30),
        l(560, 318, 560, 120, { c: 'ink', sw: 2.6 }), l(560, 130, 616, 130, { c: 'ink' }), r(500, 138, 116, 120, { c: 'ink', f: 'paper', fs: 'solid' }),
        ...mug(526, 162, .8), lbl(558, 246, 'Bene Bibenti', 17),
        ground(318), lbl(560, 346, '1894', 24, 'red')
      ]
    },
    { // 11 Macca-Villacrosse
      alt: 'A forked passage seen from inside, with two curved glass roofs splitting left and right, two linked rings, and the year 1891.',
      cap: 'Illustration: the forked glass passage, 1891, born from two sisters’ dowries.',
      d: () => [
        pa('M320 330 L120 70 M320 330 L520 70', { c: 'ink', sw: 2.4 }),
        pa('M320 330 Q120 210 120 70', { c: 'ink' }), pa('M320 330 Q520 210 520 70', { c: 'ink' }),
        pa('M120 70 Q170 10 220 60 L320 240 Z', { c: 'ink', f: 'yellow', fs: 'hachure', hg: 8 }),
        pa('M520 70 Q470 10 420 60 L320 240 Z', { c: 'ink', f: 'yellow', fs: 'hachure', hg: 8, ha: 40 }),
        ...[0, 1, 2, 3].map(i => l(150 + i * 28, 70 + i * 40, 190 + i * 22, 50 + i * 42, { c: 'ink', sw: 1.2 })),
        ...[0, 1, 2, 3].map(i => l(490 - i * 28, 70 + i * 40, 450 - i * 22, 50 + i * 42, { c: 'ink', sw: 1.2 })),
        ...windows(40, 150, 1, 3, 46, 40, 0, 14, { c: 'ink', f: 'cyan', fs: 'hachure', hg: 8 }),
        ...windows(554, 150, 1, 3, 46, 40, 0, 14, { c: 'ink', f: 'cyan', fs: 'hachure', hg: 8 }),
        c(290, 300, 44, { c: 'yellow', sw: 4 }), c(322, 300, 44, { c: 'yellow', sw: 4 }),
        lbl(150, 346, 'Polixenia', 20), lbl(490, 346, 'Anastasia', 20), lbl(320, 40, '1891', 28, 'red')
      ]
    },
    { // 12 The Timpul newsroom
      alt: 'A newsroom desk with a stack of the newspaper Timpul, an inkwell with two quills labelled Eminescu and Caragiale, a curling Havas telegram tape, a case of metal type, and an anonymous typesetter waiting in the doorway.',
      cap: 'Illustration: the Timpul newsroom: two quills, two names, and the typesetter waiting for copy.',
      d: () => [
        r(470, 40, 140, 278, { c: 'ink', f: 'paper', fs: 'solid', sw: 2.4 }), ...person(540, 316, 1.15, 'ink', 'cross'), lbl(540, 350, 'the typesetter', 20, 'muted'),
        r(30, 206, 400, 16, { c: 'ink', f: 'orange', fs: 'hachure', hg: 5 }), l(50, 222, 44, 318), l(410, 222, 416, 318),
        r(60, 150, 130, 56, { c: 'ink', f: 'paper', fs: 'solid' }), r(66, 140, 130, 56, { c: 'ink', f: 'paper', fs: 'solid' }), lbl(131, 176, 'TIMPUL', 26),
        e(260, 184, 50, 40, { c: 'ink', f: 'ink', fs: 'solid' }), l(248, 170, 210, 70, { c: 'ink', sw: 2 }), l(272, 170, 312, 74, { c: 'ink', sw: 2 }),
        pa('M210 70 Q196 92 214 98', { c: 'ink' }), pa('M312 74 Q330 94 310 100', { c: 'ink' }),
        lbl(176, 60, 'Eminescu', 20, 'red', 'middle', -8), lbl(348, 62, 'Caragiale', 20, 'blue', 'middle', 8),
        pa('M330 206 C360 160 400 220 380 140 C370 100 420 120 410 80', { c: 'ink', sw: 8, r: .6 }), pa('M330 206 C360 160 400 220 380 140 C370 100 420 120 410 80', { c: 'paper', sw: 5, r: .6 }),
        lbl(424, 104, 'HAVAS', 16, 'muted', 'start'),
        r(80, 250, 180, 60, { c: 'ink', f: 'muted', fs: 'cross-hatch', hg: 10 }), lbl(170, 340, 'case of metal type', 18, 'muted'),
        ground(318)
      ]
    },
    { // 13 Post Palace / National History Museum
      alt: 'A grand post office facade with a big arched entrance and a clock, letters flying out of it, and a postal horn.',
      cap: 'Illustration: the Palace of the Post, 1900, where a city’s news arrived.',
      d: () => [
        r(110, 100, 420, 218, { c: 'ink', f: 'paper', fs: 'solid' }), r(100, 86, 440, 18, { c: 'ink', f: 'muted', fs: 'hachure', hg: 5 }),
        arch(270, 150, 100, 168, { c: 'ink', sw: 3 }), c(320, 124, 40, { c: 'ink', f: 'paper', fs: 'solid' }), l(320, 124, 320, 110), l(320, 124, 332, 128),
        ...windows(140, 160, 2, 2, 40, 50, 46, 30, { c: 'ink', f: 'cyan', fs: 'hachure', hg: 8 }), ...windows(414, 160, 2, 2, 40, 50, 46, 30, { c: 'ink', f: 'cyan', fs: 'hachure', hg: 8 }),
        ...envelope(30, 60, 56, 36, -8), ...envelope(560, 40, 54, 34, 6), ...envelope(574, 150, 48, 30, -6), ...envelope(20, 190, 50, 32, 5),
        pa('M520 290 C560 260 600 300 620 270 L626 300 C600 320 560 300 530 320 Z', { c: 'ink', f: 'yellow', fs: 'hachure', hg: 5 }),
        ground(318), lbl(320, 350, 'Post Palace · 1900', 24, 'red')
      ]
    },
    { // 14 CEC Palace
      alt: 'A palace with a large glass dome and an arched entrance, with a savings book and a jar of coins in front.',
      cap: 'Illustration: the savings bank palace, 1900, built on many small sums.',
      d: () => [
        r(120, 160, 360, 158, { c: 'ink', f: 'paper', fs: 'solid' }), pa('M190 162 A110 110 0 0 1 410 162 Z', { c: 'ink', f: 'yellow', fs: 'hachure', hg: 7 }),
        ...[0, 1, 2, 3, 4].map(i => pa(`M300 54 Q${220 + i * 40} 90 ${200 + i * 50} 162`, { c: 'ink', sw: 1.3 })),
        r(292, 30, 16, 26, { c: 'ink', f: 'ink', fs: 'solid' }),
        arch(260, 210, 80, 108, { c: 'ink', sw: 3 }), ...windows(144, 200, 2, 2, 34, 40, 30, 20, { c: 'ink', f: 'cyan', fs: 'hachure', hg: 8 }),
        ...windows(392, 200, 2, 2, 34, 40, 30, 20, { c: 'ink', f: 'cyan', fs: 'hachure', hg: 8 }),
        r(490, 238, 56, 76, { c: 'ink', f: 'green', fs: 'hachure', hg: 6 }), lbl(546, 352, 'savings book', 16, 'muted', 'end'),
        pa('M556 268 L556 342 Q556 352 590 352 Q624 352 624 342 L624 268', { c: 'ink' }), ...coin(574, 330, 24), ...coin(602, 326, 24), ...coin(588, 304, 24),
        ground(318), lbl(110, 346, 'CEC · 1900', 26, 'red', 'start')
      ]
    },
    { // 15 Stavropoleos
      alt: 'A small church porch with five arches on carved columns, floating music notes, and a stack of old books.',
      cap: 'Illustration: Stavropoleos, 1724, its carved porch, its Byzantine choir and its library.',
      d: () => [
        r(90, 120, 400, 198, { c: 'ink', f: 'paper', fs: 'solid' }), pg([[80, 122], [290, 70], [500, 122]], { c: 'ink', f: 'muted', fs: 'hachure', hg: 6 }),
        ...arches(110, 170, 5, 60, 148, 14, { c: 'ink', sw: 2.4 }),
        ...Array.from({ length: 6 }, (_, i) => pa(`M${102 + i * 74} 318 L${102 + i * 74} 200 M${98 + i * 74} 236 Q${110 + i * 74} 244 ${98 + i * 74} 252 M${98 + i * 74} 270 Q${110 + i * 74} 278 ${98 + i * 74} 286`, { c: 'red', sw: 1.6 })),
        ...[0, 1, 2, 3, 4].map(i => pa(`M${120 + i * 74} 146 q14 -16 28 0 q14 16 28 0`, { c: 'orange', sw: 1.6 })),
        ...[[540, 70], [580, 110], [530, 150], [600, 40]].flatMap(([x, y]) => [e(x, y, 18, 13, { c: 'ink', f: 'ink', fs: 'solid' }), l(x + 8, y, x + 8, y - 34, { c: 'ink' })]),
        r(520, 280, 100, 20, { c: 'ink', f: 'red', fs: 'hachure', hg: 5 }), r(528, 262, 86, 18, { c: 'ink', f: 'blue', fs: 'hachure', hg: 5 }), r(522, 244, 94, 18, { c: 'ink', f: 'green', fs: 'hachure', hg: 5 }),
        r(516, 300, 108, 18, { c: 'ink', f: 'orange', fs: 'hachure', hg: 5 }),
        ground(318), lbl(290, 350, '1724', 28, 'red')
      ]
    },
    { // 16 Caru' cu Bere
      alt: 'A neo-gothic beer hall with pointed windows and a tall gable, a wagon loaded with beer barrels, a big mug, and a note that Eminescu died in 1889, ten years before the building opened.',
      cap: 'Illustration: the beer wagon, 1899. And the myth: Eminescu never drank here.',
      d: () => [
        r(70, 110, 300, 208, { c: 'ink', f: 'paper', fs: 'solid' }), pg([[60, 112], [220, 30], [380, 112]], { c: 'ink', f: 'red', fs: 'hachure', hg: 6 }),
        ...[0, 1, 2].map(i => pointed(100 + i * 86, 130, 54, 90, { c: 'ink', f: 'yellow', fs: 'hachure', hg: 7 })),
        pointed(186, 236, 68, 82, { c: 'ink', sw: 3 }), c(220, 78, 40, { c: 'ink', f: 'cyan', fs: 'hachure', hg: 6 }),
        r(390, 262, 170, 26, { c: 'ink', f: 'orange', fs: 'hachure', hg: 6 }), ...wheel(420, 300, 40), ...wheel(530, 300, 40),
        ...barrel(400, 206, 56, 56, 'orange'), ...barrel(470, 206, 56, 56, 'orange'), ...barrel(436, 152, 56, 54, 'orange'),
        ...mug(560, 140, 1),
        ground(318), lbl(220, 350, '1899', 28, 'red'),
        r(388, 46, 150, 62, { c: 'red', f: 'paper', fs: 'solid', sw: 2.4 }), lbl(463, 72, 'Eminescu here?', 18), lbl(463, 98, 'No: died 1889', 18, 'red'),
        l(396, 54, 530, 100, { c: 'red', sw: 1.4 })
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
