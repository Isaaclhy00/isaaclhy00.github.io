import * as T from './assets/three.min.js';
import { TAU, clamp, ease, mesh, box, cyl, ball, rod, live, bake, glow, panel, text, tree, cloud, person, patrol, portrait } from './kit.js';
import { COAST } from './scenes-a.js';

const round = (g, x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
// Redraw a screen about 12 times a second; canvas uploads are the slow part on phones.
const every = (fn, gap = 0.08) => { let next = -1; return (t) => { if (t >= next || t < next - 1) { next = t + gap; fn(t); } }; };

/* ---------- Micron: semiconductor fab ---------- */
export const fab = () => {
  const group = new T.Group();
  box(group, 30, 0.6, 20, 0xc9d3dc, 0, -0.6, 0);
  for (let x = -14; x <= 14; x += 2) for (let z = -9; z <= 9; z += 2) if ((x + z + 40) % 4 < 1 || (x + z + 41) % 4 < 1) box(group, 1.94, 0.03, 1.94, 0xe9eef2, x, 0, z);
  box(group, 30, 13.4, 0.5, 0xf4f7f9, 0, 0, -10.2);
  box(group, 0.5, 9, 20, 0xe6edf2, -15.2, 0, 0);
  box(group, 29.4, 0.25, 0.1, 0x2b7fb8, 0, 1.2, -9.9);
  // Machine rows, facing the aisles
  const lamps = [], kinds = [0xffffff, 0xf0f4f7, 0xdfe7ee];
  for (const [r, z] of [-7, -1.6, 3.8].entries()) for (let i = 0; i < 7; i++) {
    const x = -12.3 + i * 4, kind = (i + r) % 3, h = [2.7, 3.1, 2.4][kind];
    box(group, 3.2, h, 2.3, kinds[kind], x, 0, z);
    box(group, 3.3, 0.2, 2.4, 0x7d8d9c, x, 0, z);
    if (kind === 0) { // etch tool with a dark window
      box(group, 1.5, 0.9, 0.08, 0x24425e, x - 0.5, 1.35, z + 1.16);
      box(group, 0.7, 0.55, 0.12, 0x39b6d8, x + 0.95, 1.5, z + 1.17);
    } else if (kind === 1) { // lithography bay, amber light
      box(group, 2.7, 1.25, 0.08, 0xffc93c, x, 1.4, z + 1.16);
      [-0.7, 0, 0.7].forEach((d) => box(group, 0.08, 1.25, 0.1, 0xffffff, x + d, 1.4, z + 1.17));
    } else { // furnace with load ports
      [-0.9, 0, 0.9].forEach((d) => { box(group, 0.66, 0.6, 0.4, 0xf08a3c, x + d, 0.85, z + 1.25); cyl(group, 0.36, 0.36, 0.5, 0x9fb0bf, x + d, h, z, 10); });
    }
    cyl(group, 0.05, 0.05, 0.35, 0x7d8d9c, x + 1.3, h, z + 0.8, 6);
    lamps.push(mesh(group, new T.CylinderGeometry(0.12, 0.12, 0.3, 8), glow(0x35c26b), x + 1.3, h + 0.5, z + 0.8));
  }
  // Overhead transport carrying wafer pods
  const rails = [-4.3, 1.1, 6.5];
  for (const z of rails) {
    [-0.25, 0.25].forEach((d) => box(group, 29, 0.14, 0.12, 0x8fa0ae, 0, 5.6, z + d));
    for (let x = -13; x <= 13; x += 6.5) box(group, 0.12, 1.6, 0.12, 0xb9c5cf, x, 5.7, z);
  }
  const pods = rails.flatMap((z, r) => [0, 1, 2].map((i) => {
    const g = live(group, 0, 4.4, z);
    box(g, 0.95, 0.85, 0.85, 0xf08a3c, 0, 0, 0); box(g, 0.75, 0.55, 0.05, 0x7a3a12, 0, 0.14, 0.43);
    box(g, 1.1, 0.3, 0.7, 0x44566a, 0, 1.0, 0); rod(g, [-0.3, 0.8, 0], [-0.3, 1.1, 0], 0.03, 0x222222); rod(g, [0.3, 0.8, 0], [0.3, 1.1, 0], 0.03, 0x222222);
    return { g, r, off: i * 9.6 + r * 3 };
  }));
  // Clean-room suits and lab coats
  const suit = { shirt: 0xffffff, pants: 0xffffff, sleeve: 0xffffff, hand: 0x7fc4e8, shoes: 0xe4ebf0, suit: true };
  const blue = { ...suit, shirt: 0x9ed3f0, pants: 0x9ed3f0, sleeve: 0x9ed3f0 };
  const coat = { shirt: 0xffffff, sleeve: 0xffffff, pants: 0x3a4a63, coat: true };
  const walkers = [[suit, -4.4, -12, 4, 1.3], [blue, 1.0, 11, -6, 1.1], [coat, 6.6, -10, 3, 1.2], [suit, 7.6, 12, 2, 1]].map(([o, z, a, b, v]) => ({ p: person(group, a, z, o), a, b, v }));
  const workers = [[suit, -8.3, -4.9], [suit, 7.7, -4.9], [blue, -0.3, 0.6], [suit, 11.6, 0.6], [suit, -4.3, 6]].map(([o, x, z]) => { const p = person(group, x, z, o); p.rotation.y = Math.PI; return p; });
  const pair = [person(group, 6.2, 7.6, coat), person(group, 7.7, 7.7, { ...coat, long: true, skin: 0xd9a06f })];
  pair[0].rotation.y = 0.9; pair[1].rotation.y = -0.9;
  box(pair[0].arms[1], 0.4, 0.05, 0.5, 0x24425e, -0.1, -0.62, 0.15);
  bake(group);

  // Production schedule that keeps re-packing itself, like the optimizer does
  const rows = 6, colors = ['#2b7fb8', '#f08a3c', '#35a864', '#d62a1e', '#7c5cc4'];
  const jobs = Array.from({ length: rows }, (_, r) => Array.from({ length: 7 }, (_, i) => ({ w: 0.7 + ((r * 7 + i * 5) % 6) * 0.17, gap: ((r * 3 + i * 7) % 5) * 0.12, c: (r * 2 + i * 3) % 5 })));
  const board = panel(group, 15, 5.4, (g, w, h, t) => {
    round(g, 0, 0, w, h, 26, '#14213a');
    text(g, 'Production schedule', 34, 42, 32, '#ffffff');
    const pack = ease((t % 7) / 3.2 - 0.3), left = 112, u = (w - left - 40) / 11;
    text(g, pack > 0.95 ? 'Optimized' : 'Solving…', w - 34, 42, 28, pack > 0.95 ? '#5fe08f' : '#ffc93c', 'right');
    jobs.forEach((row, r) => {
      const y = 78 + r * 43;
      text(g, `Fab ${r + 1}`, 34, y + 17, 23, '#b9c8dc', 'left', 500);
      let x = left;
      row.forEach((j) => { x += j.gap * 2.1 * (1 - pack) * u + 4; round(g, x, y, j.w * u, 34, 7, colors[j.c]); x += j.w * u; });
    });
  }, 0.5, 10.1, -9.85, 64);
  const draw = every(board.redraw);

  return {
    group, sky: '#dcecf5', ground: '#a9c3d3',
    keys: [
      { at: 0, pos: [20, 17, 33], look: [0, 2, 0] },
      { at: 0.35, pos: [11, 11.5, 27], look: [0, 4.6, -1] },
      { at: 0.65, pos: [6.5, 5, 16.5], look: [1, 2.8, -2] },
      { at: 0.88, pos: [0.5, 10.4, 13], look: [0.5, 9.2, -9.8] },
    ],
    update(t) {
      pods.forEach(({ g, r, off }) => {
        const d = (t * 2.2 + off) % 28.8, at = r % 2 ? 14 - d : d - 14;
        g.position.x = at;
      });
      walkers.forEach(({ p, a, b, v }) => patrol(p, a, b, t, v));
      workers.forEach((p, i) => p.arms.forEach((a, j) => { a.rotation.x = -1.25 + Math.sin(t * 3 + i + j * 2) * 0.22; }));
      pair[0].arms[1].rotation.x = -1.1; pair[1].arms[0].rotation.x = -0.9 + Math.sin(t * 3) * 0.3;
      lamps.forEach((l, i) => l.material.color.set((Math.floor(t * 0.7) + i * 3) % 11 === 0 ? 0xffc93c : 0x35c26b));
      draw(t);
    },
  };
};

/* ---------- HTX: transport police on the MRT ---------- */
export const train = () => {
  const group = new T.Group(), Y = 4.6, L = 26;
  box(group, 400, 0.4, 400, 0x7dbb74, 0, -0.4, 0);
  // Viaduct
  box(group, 70, 0.9, 6.4, 0xd5d9dc, 0, Y - 1.5, 0);
  box(group, 70, 0.7, 0.3, 0xbfc5ca, 0, Y - 0.6, -3.1);
  [-1.1, 1.1].forEach((z) => box(group, 70, 0.14, 0.16, 0x6d7780, 0, Y - 0.6, z));
  // Scenery slides past so the train seems to move
  const passing = [];
  const pass = (x, z, make) => { const g = live(group, x, 0, z); make(g); passing.push({ g, x }); };
  for (let i = 0; i < 5; i++) pass(-32 + i * 16, 0, (g) => { cyl(g, 0.9, 1.1, Y - 1.4, 0xc4cacf, 0, 0, 0, 10); box(g, 1.6, 0.6, 5.4, 0xc4cacf, 0, Y - 2, 0); });
  const paint = [0xf2a65a, 0x7cc4d6, 0xe8796b, 0x8ccf8f, 0xf4d35e];
  for (let i = 0; i < 8; i++) pass(-35 + i * 10, -17 - (i % 3) * 4, (g) => {
    const h = 9 + ((i * 5) % 7);
    box(g, 6.4, h, 2.6, 0xfaf7ef, 0, 0, 0); box(g, 1.2, h + 0.8, 2.8, paint[i % 5], -2.7, 0, 0);
    for (let y = 1; y < h - 0.6; y += 1.15) box(g, 4.8, 0.5, 0.1, 0x6b8299, 0.6, y, 1.3);
  });
  for (let i = 0; i < 16; i++) pass(-38 + i * 5, i % 2 ? 7 : -8, (g) => tree(g, 0, 0, 1.2 + (i % 3) * 0.3));

  // Train car with the near side cut away
  const car = live(group, 0, Y, 0);
  box(car, L, 0.35, 3.6, 0x59646e, 0, -0.35, 0);
  box(car, L, 0.5, 0.1, 0xd62a1e, 0, -0.42, 1.82);
  box(car, L, 0.06, 3.4, 0xb7c0c7, 0, 0, 0);
  box(car, L, 0.25, 2.2, 0xe8ecef, 0, 3.45, -0.75);
  box(car, L, 1.05, 0.16, 0xf2f4f5, 0, 0, -1.75);
  box(car, L, 0.7, 0.16, 0xf2f4f5, 0, 2.8, -1.75);
  box(car, L, 0.22, 0.18, 0xd62a1e, 0, 2.85, -1.74);
  [-1, 1].forEach((s) => { box(car, 0.3, 3.5, 3.5, 0xf2f4f5, s * L / 2, 0, 0); box(car, 0.36, 3.7, 0.3, 0xd62a1e, s * L / 2, -0.2, 1.68); });
  for (let x = -L / 2; x <= L / 2; x += L / 10) box(car, 0.3, 3.4, 0.17, 0xf2f4f5, x, 0, -1.75);
  for (const x of [-7.8, 0, 7.8]) { [-0.68, 0.68].forEach((d) => { box(car, 1.3, 2.85, 0.2, 0xdce2e6, x + d, 0, -1.72); box(car, 0.75, 1.1, 0.22, 0x9fd0e8, x + d, 1.4, -1.72); }); }
  const seats = [-10.4, -5, 2.8, 5, 10.4].map((x) => x === 2.8 ? -2.8 : x);
  for (const x of seats) { box(car, 2.9, 0.18, 0.75, 0x2b7fb8, x, 0.55, -1.25); box(car, 2.9, 0.75, 0.14, 0x2b7fb8, x, 0.75, -1.58); }
  rod(car, [-L / 2, 2.75, -0.2], [L / 2, 2.75, -0.2], 0.035, 0xc6a23a);
  for (let x = -12; x <= 12; x += 1.2) { rod(car, [x, 2.75, -0.2], [x, 2.4, -0.2], 0.018, 0x333333); mesh(car, new T.TorusGeometry(0.1, 0.025, 5, 10), 0xf4f4f4, x, 2.3, -0.2); }
  for (const x of [-9, -3.8, 1.6, 7]) rod(car, [x, 0, -0.2], [x, 3.4, -0.2], 0.04, 0xc6a23a);
  for (const x of [-9, 9]) for (const d of [-1, 1]) for (const z of [-1.1, 1.1]) mesh(car, new T.CylinderGeometry(0.42, 0.42, 0.2, 14).rotateX(Math.PI / 2), 0x343b42, x + d, -0.5, z);

  // Passengers
  const sit = (x, o) => { const p = person(car, x, -1.15, { ...o, y: -0.18 }); p.legs.forEach((l) => { l.rotation.x = -1.45; }); p.arms.forEach((a) => { a.rotation.x = -0.75; }); };
  [[-11.2, { shirt: 0xe8796b, long: true }], [-9.8, { shirt: 0x8ccf8f, skin: 0xc98e5f }], [-5.4, { shirt: 0xf4d35e }], [-3.1, { shirt: 0x7c5cc4, skin: 0xa9714a, long: true }], [4.6, { shirt: 0xf7f7f7, long: true }], [5.6, { shirt: 0x3f9e4d, hair: 0xb9b9b9 }], [10.8, { shirt: 0xf2a65a, skin: 0xc98e5f }]].forEach(([x, o]) => sit(x, o));
  const riders = [[-9, { shirt: 0x7cc4d6, pants: 0x6b5a4a }], [7, { shirt: 0xe8796b, long: true }], [1.6, { shirt: 0x44566a, skin: 0xa9714a }]].map(([x, o]) => { const p = person(car, x + 0.3, -0.5, o); p.arms[0].rotation.x = -2.75; return p; });

  // Officers on patrol
  const uniform = { shirt: 0x1d2f57, sleeve: 0x1d2f57, pants: 0x16213d, cap: 0x1d2f57, vest: 0x0f1a33 };
  const officer = (x, z, o = {}) => {
    const p = person(car, x, z, { ...uniform, ...o });
    p.scale.setScalar(1.18);
    box(p, 0.6, 0.1, 0.36, 0x0b0f18, 0, 0.8, 0);
    box(p, 0.12, 0.2, 0.12, 0x0b0f18, 0.32, 0.72, 0);
    p.signs = [[0.19, 0], [-0.19, Math.PI]].map(([zz, ry]) => { const m = panel(p, 0.5, 0.2, (g, w, h) => { g.fillStyle = '#0f1a33'; g.fillRect(0, 0, w, h); text(g, 'POLICE', w / 2, h / 2 + 2, h * 0.68, '#fff', 'center', 800); }, 0, 1.24, zz * 1.02, 400); m.rotation.y = ry; return m; });
    return p;
  };
  const beat = officer(-6, 0.75), lead = officer(2.6, 0.85), partner = officer(4.2, 0.8, { skin: 0xc98e5f });
  lead.rotation.y = 0.35; partner.rotation.y = -0.55;
  const pad = live(lead.arms[1], -0.12, -0.6, 0.1);
  box(pad, 0.42, 0.04, 0.32, 0x14213a, 0, 0, 0);
  const signs = [beat, lead, partner];
  bake(group);

  // Patrol schedule generator, with made-up sample data
  const areas = [['Bugis', '#d62a1e'], ['Orchard', '#2b7fb8'], ['Jurong East', '#35a864'], ['Bishan', '#7c5cc4'], ['Changi', '#c96a12']], hours = ['06', '08', '10', '12', '14', '16', '18', '20'];
  const app = panel(car, 13, 6.4, (g, w, h, t) => {
    const c = t % 10, busy = c < 1.8, run = Math.floor(t / 10), L = 250, cell = (w - L - 92) / 8, top = 146, rh = (h - top - 24) / 6;
    round(g, 0, 0, w, h, 26, '#ffffff'); round(g, 0, 0, w, 64, 26, '#1d2f57'); g.fillRect(0, 40, w, 24);
    text(g, 'Patrol schedule generator', 28, 33, 30, '#fff'); text(g, 'Sample data', w - 28, 33, 20, '#b9c8dc', 'right', 500);
    [['Officers', '12'], ['Teams', '6'], ['Shift', '06:00 – 22:00'], ['Areas', '5 stations']].forEach(([k, v], i) => {
      const y = 82 + i * 68;
      text(g, k, 28, y + 9, 18, '#4a566c', 'left', 500); round(g, 28, y + 22, 188, 36, 8, '#eef3f8'); text(g, v, 40, y + 41, 20, '#14213a');
    });
    round(g, 28, h - 74, 188, 50, 12, busy ? '#b31f15' : '#d62a1e'); text(g, busy ? 'Generating…' : 'Generate', 122, h - 48, 23, '#fff', 'center');
    text(g, busy ? 'Assigning teams…' : 'Schedule ready', L, 92, 24, busy ? '#b56a00' : '#1c7d45');
    if (busy) { round(g, L + 230, 84, w - L - 258, 14, 7, '#eef3f8'); round(g, L + 230, 84, (w - L - 258) * Math.max(0.05, c / 1.8), 14, 7, '#ffb020'); }
    hours.forEach((x, i) => text(g, x, L + 64 + i * cell + cell / 2, 126, 18, '#4a566c', 'center', 500));
    for (let y = 0; y < 6; y++) {
      const Y = top + y * rh;
      text(g, `Team ${y + 1}`, L - 6, Y + rh / 2, 18, '#14213a');
      round(g, L + 64, Y + 3, cell * 8, rh - 6, 8, '#eef3f8');
      for (let i = 0; i < 4; i++) { // two-hour patrol pairs drop in one by one
        const pop = ease((c - 1.9 - (y * 4 + i) * 0.11) / 0.25), rest = (y + run) % 4 === i;
        if (!pop) continue;
        const [name, color] = rest ? ['Break', '#dfe6ee'] : areas[(y * 2 + i * 3 + run) % 5];
        g.globalAlpha = pop; round(g, L + 66 + i * 2 * cell, Y + 5 - (1 - pop) * 14, cell * 2 - 4, rh - 10, 7, color);
        text(g, name, L + 64 + (i * 2 + 1) * cell, Y + rh / 2 + 1 - (1 - pop) * 14, 18, rest ? '#4a566c' : '#fff', 'center'); g.globalAlpha = 1;
      }
    }
  }, 1.5, 8.2, -1.6, 72);
  const draw = every(app.redraw);

  return {
    group, sky: '#bfe3f2', ground: '#7dbb74',
    keys: [
      { at: 0, pos: [16, 13, 38], look: [0, 6, 0] },
      { at: 0.32, pos: [7, 9, 27], look: [0.5, 8, 0] },
      { at: 0.65, pos: [3.6, 7.2, 12.5], look: [2.4, 6.3, 0] },
      { at: 0.88, pos: [1.6, 11, 19], look: [1.6, 11.2, 0] },
    ],
    update(t) {
      passing.forEach(({ g, x }) => { g.position.x = ((((x - t * 7 + 40) % 80) + 80) % 80) - 40; });
      car.position.y = Y + Math.sin(t * 9) * 0.018;
      patrol(beat, -11, -0.6, t, 1);
      lead.arms[1].rotation.x = -1.2; lead.arms[0].rotation.x = -0.9 + Math.sin(t * 2.4) * 0.2;
      partner.arms[0].rotation.x = -0.25; partner.arms[1].rotation.x = Math.sin(t * 2) * 0.08;
      riders.forEach((p, i) => { p.rotation.z = Math.sin(t * 2.2 + i) * 0.025; });
      app.position.y = 8.2 + Math.sin(t * 1.3) * 0.06;
      draw(t);
    },
  };
};

/* ---------- OPRO Energy: oil field ---------- */
export const oil = () => {
  const group = new T.Group();
  cyl(group, 19, 21, 0.8, 0xe2ae68, 0, -0.82, 0, 30);
  [[-15, -30, 9, 0xc98146], [6, -38, 12, 0xb9713c], [24, -30, 8, 0xc98146]].forEach(([x, z, h, c]) => cyl(group, h * 0.55, h, h, c, x, -0.5, z, 7));

  const pumps = [];
  const pumpjack = (x, z, s, c, phase, turn = 0) => {
    const g = live(group, x, 0, z);
    g.scale.setScalar(s); g.rotation.y = turn;
    box(g, 7.4, 0.35, 1.7, 0x8a8f94, -0.3, 0, 0);
    [-0.6, 0.6].forEach((d) => { rod(g, [0.9, 0.3, d], [0, 4.2, d * 0.35], 0.13, c); rod(g, [-0.9, 0.3, d], [0, 4.2, d * 0.35], 0.13, c); });
    rod(g, [-0.5, 2, 0.45], [0.5, 2, 0.45], 0.08, c);
    box(g, 1.5, 1.3, 1.2, 0x44566a, -2.7, 0.35, 0); box(g, 0.9, 0.8, 1, 0x2f3b48, -3.9, 0.35, 0);
    const beam = live(g, 0, 4.3, 0);
    box(beam, 6.4, 0.42, 0.42, c, 0.1, -0.2, 0);
    mesh(beam, new T.CylinderGeometry(1.15, 1.15, 0.55, 14, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(-Math.PI / 2 + 0.0), c, 3.1, -0.15, 0);
    const crank = live(g, -2.7, 1.8, 0);
    [-0.75, 0.75].forEach((d) => { box(crank, 0.42, 1.7, 0.16, 0x2f3b48, 0, -0.15, d); box(crank, 1.15, 0.75, 0.24, 0xd62a1e, 0, -1.1, d); });
    const link = live(g);
    cyl(link, 0.08, 0.08, 1, 0x2f3b48, 0, 0, 0, 6);
    const pole = live(g, 4.15, 0, 0);
    cyl(pole, 0.05, 0.05, 3.1, 0xdfe4e8, 0, 0.6, 0, 6);
    cyl(g, 0.3, 0.42, 0.9, 0x5a646d, 4.15, 0, 0, 10);
    rod(g, [3.6, 0.6, 0], [4.7, 0.6, 0], 0.14, 0xd62a1e);

    pumps.push({ beam, crank, link, pole, phase });
  };
  pumpjack(-1.6, 3.4, 1.15, 0xf2b632, 0);
  pumpjack(8.4, -2.6, 0.95, 0x2b7fb8, 2.1, -0.25);
  pumpjack(-10.4, -1.4, 0.9, 0xd9483b, 4, 0.2);

  // Drilling derrick
  const D = [2.2, -8.4], H = 13;
  const corner = (y, sx, sz) => { const w = 2 - (y / H) * 1.45; return [D[0] + sx * w, y + 1.2, D[1] + sz * w]; };
  box(group, 6, 1.2, 6, 0x5a646d, D[0], 0, D[1]);
  const sq = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  sq.forEach(([a, b], i) => {
    const [c, d] = sq[(i + 1) % 4];
    rod(group, corner(0, a, b), corner(H, a, b), 0.12, 0xd62a1e);
    for (let j = 0; j < 5; j++) { const y = (j * H) / 5; rod(group, corner(y, a, b), corner(y, c, d), 0.06, 0xf4f6f8); rod(group, corner(y, a, b), corner(y + H / 5, c, d), 0.06, 0xf4f6f8); }
  });
  box(group, 1.6, 0.6, 1.6, 0xf2b632, D[0], H + 1.1, D[1]);
  const drill = live(group, D[0], 0, D[1]);
  box(drill, 0.8, 1.1, 0.8, 0xf2b632, 0, 6, 0); cyl(drill, 0.13, 0.13, 6, 0x343b42, 0, 0.6, 0, 6);
  // Tanks and pipes
  for (const [x, z, r, h] of [[-7.4, -8.6, 1.9, 3.2], [-11.6, -8, 1.7, 2.8], [11.6, 5, 1.5, 2.3]]) { cyl(group, r, r, h, 0xf4f1e8, x, 0, z, 20); cyl(group, 0.2, r, 0.5, 0xdcd6c6, x, h, z, 20); cyl(group, r + 0.03, r + 0.03, 0.3, 0xd62a1e, x, h * 0.6, z, 20); }
  rod(group, [-7.4, 0.45, -6.5], [-7.4, 0.45, 5.8], 0.17, 0x6d7780); rod(group, [-7.4, 0.45, 5.8], [11, 0.45, 5.8], 0.17, 0x6d7780); rod(group, [3.4, 0.45, 3.4], [3.4, 0.45, 5.8], 0.14, 0x6d7780);
  const crew = { shirt: 0xf07b2e, pants: 0xf07b2e, sleeve: 0xf07b2e, helmet: 0xffd23f };
  const men = [person(group, 6, 3, crew), person(group, 0, 7.6, { ...crew, helmet: 0xffffff }), person(group, 1.4, 7.7, { ...crew, skin: 0xc98e5f })];
  men[1].rotation.y = 0.7; men[2].rotation.y = -0.8;
  box(men[1].arms[1], 0.42, 0.04, 0.32, 0x14213a, -0.1, -0.62, 0.12);
  [[-15, 5], [14.6, 1.4], [-4.8, -12]].forEach(([x, z]) => { cyl(group, 0.35, 0.4, 2, 0x4f9a55, x, 0, z, 8); ball(group, 0.35, 0x4f9a55, x, 2, z, 1, 1, 1, 1); rod(group, [x, 1, z], [x + 0.8, 1, z], 0.2, 0x4f9a55, 7); rod(group, [x + 0.8, 0.95, z], [x + 0.8, 1.7, z], 0.2, 0x4f9a55, 7); });
  const clouds = [cloud(group, -12, 15, -22, 1.6), cloud(group, 15, 17, -26, 2)];
  bake(group);

  // Live bilingual dashboard
  const flow = (x) => 0.5 + Math.sin(x * 0.9) * 0.2 + Math.sin(x * 2.3 + 1) * 0.12 + Math.sin(x * 0.37) * 0.12;
  const dash = panel(group, 12.8, 7.6, (g, w, h, t) => {
    const zh = t % 8 < 4, O = '#d9700f', B = '#2b7fb8', R = '#d62a1e', G = '#2f9e6a', ink = '#14213a', soft = '#4a566c';
    const L = zh ? ['油田监控系统', '产量', '压力', '温度', '含水率', '产量与压力趋势', '各井产量', '日产油 / 水', '设备负载热图', '报警线'] : ['Oil field monitor', 'Output', 'Pressure', 'Temperature', 'Water cut', 'Output and pressure trend', 'Output by well', 'Daily oil / water', 'Equipment load', 'Alarm'];
    const card = (x, y, cw, ch, title) => { round(g, x, y, cw, ch, 10, '#ffffff'); if (title) text(g, title, x + 14, y + 20, 17, ink); };
    const line = (x, y, cw, ch, f, color, width) => { g.beginPath(); for (let i = 0; i <= 48; i++) g.lineTo(x + (i / 48) * cw, y + ch * (1 - f(i * 0.14 + t))); g.strokeStyle = color; g.lineWidth = width; g.lineJoin = 'round'; g.stroke(); };
    round(g, 0, 0, w, h, 24, '#e9edf2');
    text(g, L[0], 24, 33, 29, ink); text(g, zh ? '示例数据' : 'Sample data', w - 196, 34, 18, soft, 'right', 500);
    round(g, w - 180, 14, 158, 38, 10, '#ffffff'); round(g, zh ? w - 177 : w - 100, 17, 75, 32, 8, R);
    text(g, '中文', w - 139, 34, 19, zh ? '#fff' : ink, 'center'); text(g, 'EN', w - 62, 34, 19, zh ? ink : '#fff', 'center');
    // Readings, each with its own trace
    const kw = (w - 48 - 36) / 4;
    [[(v) => (900 + v * 700).toFixed(0), 'bbl/d', O], [(v) => (8 + v * 9).toFixed(1), 'MPa', B], [(v) => (52 + v * 30).toFixed(1), '°C', R], [(v) => (18 + v * 20).toFixed(1), '%', G]].forEach(([f, unit, color], i) => {
      const x = 24 + i * (kw + 12), wave = (q) => flow(q + i * 4);
      card(x, 62, kw, 88); text(g, L[i + 1], x + 14, 81, 16, soft, 'left', 500);
      text(g, f(wave(Math.floor(t * 2) / 2 + 6.7)), x + 14, 111, 28, ink); text(g, unit, x + kw - 12, 81, 15, soft, 'right', 500);
      line(x + 104, 98, kw - 118, 40, wave, color, 3);
    });
    // Trend with two axes, a grid and an alarm limit
    const tw = (w - 60) * 0.62, cx = 24 + 48, cy = 200, cw = tw - 96, ch = 126;
    card(24, 162, tw, 204, L[5]);
    for (let i = 0; i <= 4; i++) { const y = cy + (ch * i) / 4; g.fillStyle = '#dde3ea'; g.fillRect(cx, y, cw, 1.5); text(g, String(1600 - i * 200), cx - 8, y, 14, O, 'right', 500); text(g, String(18 - i * 3), cx + cw + 8, y, 14, B, 'left', 500); }
    for (let i = 0; i <= 6; i++) text(g, `${String((8 + i * 2) % 24).padStart(2, '0')}:00`, cx + (cw * i) / 6, cy + ch + 18, 14, soft, 'center', 500);
    g.setLineDash([9, 7]); g.beginPath(); g.moveTo(cx, cy + ch * 0.1); g.lineTo(cx + cw, cy + ch * 0.1); g.strokeStyle = R; g.lineWidth = 2; g.stroke(); g.setLineDash([]);
    text(g, L[9], cx + cw - 4, cy + 2, 14, R, 'right');
    line(cx, cy, cw, ch, (q) => flow(q) * 0.85, O, 4); line(cx, cy, cw, ch, (q) => flow(q * 0.8 + 7) * 0.75, B, 3);
    // Wells ranked by bar
    const rx = 36 + tw, rw = w - 24 - rx;
    card(rx, 162, rw, 204, L[6]);
    for (let i = 0; i < 6; i++) { const v = 0.35 + 0.6 * clamp(flow(i * 2.1 + t * 0.35)), y = 197 + i * 27; text(g, `W-0${i + 1}`, rx + 14, y + 9, 15, soft, 'left', 500); round(g, rx + 66, y, rw - 128, 17, 4, '#e9edf2'); round(g, rx + 66, y, (rw - 128) * v, 17, 4, v > 0.8 ? R : O); text(g, String(Math.round(v * 420)), rx + rw - 14, y + 9, 15, ink, 'right'); }
    // Stacked columns, then a load heatmap
    const by = 378, bh = h - by - 18;
    card(24, by, tw, bh, L[7]);
    for (let i = 0; i < 18; i++) { const x = 40 + i * ((tw - 32) / 18), H = bh - 48, o = H * 0.62 * flow(i * 0.8 + 2), a = H * 0.34 * flow(i * 1.3 + 5); round(g, x, by + bh - 12 - o, (tw - 32) / 18 - 6, o, 3, O); round(g, x, by + bh - 14 - o - a, (tw - 32) / 18 - 6, a, 3, B); }
    card(rx, by, rw, bh, L[8]);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 12; x++) { g.fillStyle = `rgba(214,42,30,${(0.08 + 0.85 * clamp(flow(x * 0.5 + y * 2.3 + t * 0.5) * 1.3 - 0.25)).toFixed(2)})`; g.fillRect(rx + 14 + x * ((rw - 28) / 12), by + 36 + y * ((bh - 48) / 4), (rw - 28) / 12 - 3, (bh - 48) / 4 - 3); }
  }, 1, 13, 1.5, 72);
  const draw = every(dash.redraw);

  const from = new T.Vector3(), to = new T.Vector3(), up = new T.Vector3(0, 1, 0);
  return {
    group, sky: '#ffdf9e', ground: '#d99a53',
    keys: [
      { at: 0, pos: [18, 15, 40], look: [0, 5, 0] },
      { at: 0.35, pos: [9, 7, 32], look: [0, 6.6, 0] },
      { at: 0.65, pos: [5, 4, 18], look: [0.4, 4, 2] },
      { at: 0.88, pos: [1, 12, 21], look: [1, 12.2, 1] },
    ],
    update(t) {
      pumps.forEach(({ beam, crank, link, pole, phase }) => {
        const a = t * 1.7 + phase;
        beam.rotation.z = Math.sin(a) * 0.24;
        crank.rotation.z = a;
        // Connecting rod from the crank pin to the back of the beam
        from.set(-2.7 - Math.sin(a) * -1.1, 1.8 - Math.cos(a) * 1.1, 0);
        to.set(-2.9 * Math.cos(beam.rotation.z), 4.3 - 2.9 * Math.sin(beam.rotation.z), 0);
        link.position.copy(from);
        link.scale.y = from.distanceTo(to);
        link.quaternion.setFromUnitVectors(up, to.sub(from).normalize());
        pole.position.y = Math.sin(a) * 0.72;
      });
      drill.position.y = 1.2 + Math.sin(t * 0.8) * 0.9; drill.rotation.y = t * 5;
      patrol(men[0], 5.4, 10.5, t, 1.1);
      men[1].arms[1].rotation.x = -1.1; men[2].arms[0].rotation.x = -1.3 + Math.sin(t * 2.6) * 0.25;
      clouds.forEach((c, i) => { c.position.x += Math.sin(t * 0.2 + i) * 0.005; });
      dash.position.y = 13 + Math.sin(t * 1.3) * 0.08;
      draw(t);
    },
  };
};

/* ---------- Sembcorp: waste collection routes ---------- */
export const trucks = () => {
  const group = new T.Group(), RX = 11.5, RZ = 6.6, R = 3.4; // road loop: rounded rectangle
  const sx = RX - R, sz = RZ - R, arc = (Math.PI / 2) * R, legs = [2 * sx, arc, 2 * sz, arc, 2 * sx, arc, 2 * sz, arc], LEN = legs.reduce((a, b) => a + b);
  const corners = [[sx, sz], [sx, -sz], [-sx, -sz], [-sx, sz]];
  // Point and heading at distance d, driving anticlockwise from the near-left corner
  const at = (d) => {
    d = ((d % LEN) + LEN) % LEN;
    let i = 0;
    while (d > legs[i]) d -= legs[i++];
    const side = i >> 1, h = side * (Math.PI / 2);
    if (i % 2 === 0) {
      const [x, z] = [[-sx, RZ], [RX, sz], [sx, -RZ], [-RX, -sz]][side];
      return { x: x + Math.cos(h) * d, z: z - Math.sin(h) * d, h };
    }
    const [cx, cz] = corners[side], a = h + d / R;
    return { x: cx + Math.sin(a) * R, z: cz + Math.cos(a) * R, h: a };
  };
  box(group, 34, 0.7, 24, 0x86c872, 0, -0.72, 0);
  for (let d = 0; d < LEN; d += 0.5) { const p = at(d), m = box(group, 0.75, 0.06, 3.3, 0x4a525b, p.x, 0, p.z); m.rotation.y = p.h; }
  for (let d = 0; d < LEN; d += 0.5) { const p = at(d); [-1.72, 1.72].forEach((o) => { const m = box(group, 0.75, 0.14, 0.18, 0xdfe3e6, p.x + Math.sin(p.h) * o, 0, p.z + Math.cos(p.h) * o); m.rotation.y = p.h; }); }
  for (let d = 0; d < LEN; d += 1.9) { const p = at(d), m = box(group, 0.85, 0.02, 0.12, 0xffffff, p.x, 0.07, p.z); m.rotation.y = p.h; }
  // Town
  [[-5, -0.8, 5.6, 0xf2a65a], [0, -1.2, 7.4, 0x7cc4d6], [5, -0.8, 6.2, 0xe8796b], [-13, -10.4, 8, 0x8ccf8f], [-4, -10.6, 6.6, 0xf4d35e], [5, -10.6, 8.6, 0xf2a65a], [13.4, -10.4, 7, 0x7cc4d6]].forEach(([x, z, h, c]) => {
    box(group, 3.9, h, 1.9, 0xfaf7ef, x, 0, z); box(group, 0.8, h + 0.6, 2.05, c, x - 1.6, 0, z);
    for (let y = 0.9; y < h - 0.5; y += 0.95) { box(group, 2.8, 0.45, 0.08, 0x6b8299, x + 0.4, y, z + 0.94); box(group, 2.9, 0.1, 0.25, c, x + 0.4, y - 0.12, z + 1); }
  });
  [[-7.6, 1.9], [-2.6, 2.3], [2.6, 2.1], [7.6, 1.8], [-15.6, -5], [15.6, 6], [-15.4, 9], [15.4, -5], [-15, 3], [15.4, 0.6]].forEach(([x, z], i) => tree(group, x, z, 0.95 + (i % 3) * 0.2));

  // Collection points, coloured by cluster
  const hues = [0xd62a1e, 0x2b7fb8, 0xf2a01e], hex = ['#d62a1e', '#2b7fb8', '#f2a01e'];
  const stops = [3.6, 8.4, 13.2, 21, 30, 35, 40, 49.5].filter((d) => d < LEN - 2).map((d, i) => {
    const p = at(d), out = 2.5, x = p.x + Math.sin(p.h) * out, z = p.z + Math.cos(p.h) * out, c = Math.floor(i / 3) % 3;
    const bin = live(group, x, 0, z);
    bin.rotation.y = p.h;
    box(bin, 0.8, 0.95, 0.75, 0x2f8f4e, 0, 0.12, 0); box(bin, 0.9, 0.12, 0.85, 0x1f6b39, 0, 1.05, 0);
    const pin = live(group, x, 2.7, z);
    ball(pin, 0.42, hues[c], 0, 0.45, 0); cyl(pin, 0.36, 0, 0.75, hues[c], 0, -0.52, 0, 12); ball(pin, 0.17, 0xffffff, 0, 0.5, 0.32, 1, 1, 1, 1);
    return { d, bin, pin, home: new T.Vector3(x, 0, z), h: p.h, c };
  });

  const truck = () => {
    const g = live(group);
    box(g, 6, 0.3, 1.7, 0x2f3b48, -0.3, 0.5, 0);
    box(g, 1.5, 1.9, 1.95, 0xffffff, 2.2, 0.65, 0); box(g, 0.1, 0.8, 1.7, 0x24425e, 2.93, 1.55, 0); box(g, 0.75, 0.7, 2, 0x24425e, 2.35, 1.6, 0);
    box(g, 0.12, 0.3, 1.9, 0x2f8f4e, 2.95, 0.7, 0);
    [-0.7, 0.7].forEach((z) => box(g, 0.08, 0.2, 0.3, 0xfff2b0, 3.0, 1.1, z));
    box(g, 3.7, 2.3, 2.05, 0x2f9e58, -0.5, 0.8, 0); box(g, 3.75, 0.25, 2.1, 0xffffff, -0.5, 1.0, 0);
    box(g, 1.1, 1.9, 2, 0x237a43, -2.75, 0.75, 0); box(g, 0.3, 0.9, 1.6, 0x14301f, -3.25, 0.95, 0);
    box(g, 0.3, 0.16, 0.3, 0xffa21a, 2.2, 2.55, 0);
    const wheels = [[2, 1], [2, -1], [-1, 1], [-1, -1], [-2.2, 1], [-2.2, -1]].map(([x, s]) => { const w = live(g, x, 0.5, s * 0.88); mesh(w, new T.CylinderGeometry(0.5, 0.5, 0.32, 12).rotateX(Math.PI / 2), 0x22272d); box(w, 0.4, 0.4, 0.36, 0xcfd6dc, 0, -0.2, 0); return w; });
    [1, -1].forEach((s) => { const m = panel(g, 3.2, 0.9, (c, w, h) => text(c, 'sembcorp', w / 2, h / 2, h * 0.72, '#ffffff', 'center', 800), -0.5, 2.15, s * 1.04, 96); m.rotation.y = s > 0 ? 0 : Math.PI; });
    return { g, wheels };
  };
  const fleet = [truck(), truck()];
  const vest = { shirt: 0x2f8f4e, sleeve: 0xd7f23f, pants: 0x2b3550, vest: 0xd7f23f, helmet: 0xffffff };
  const crew = fleet.map((f, i) => { const p = person(f.g, -3.3, 1.45, { ...vest, y: 0.05, skin: i ? 0xc98e5f : 0xe9b98e }); return p; });
  const birds = [cloud(group, -11, 13, -15, 1.4), cloud(group, 11, 14.5, -17, 1.7)];
  bake(group);

  // Route map: each cluster of stops across Singapore gets its own truck route from the depot
  const DEPOT = [103.655, 1.318];
  const routes = [
    ['#d62a1e', 103.715, 1.345, [103.68, 1.328]], ['#2b7fb8', 103.785, 1.432, [103.7, 1.375], [103.745, 1.405]], ['#c96a12', 103.775, 1.345, [103.7, 1.318], [103.735, 1.322]],
    ['#7c5cc4', 103.838, 1.418, [103.72, 1.372], [103.79, 1.392]], ['#0f8a83', 103.848, 1.352, [103.74, 1.33], [103.8, 1.37]], ['#b0308a', 103.838, 1.297, [103.71, 1.312], [103.78, 1.302]],
    ['#4f7d12', 103.9, 1.388, [103.76, 1.372], [103.85, 1.386]], ['#1d4fa0', 103.948, 1.346, [103.8, 1.322], [103.89, 1.332]],
  ].map(([color, lon, lat, ...via], n) => {
    const homes = Array.from({ length: 6 }, (_, i) => { const a = Math.PI + (i / 6) * TAU, q = 0.75 + ((n * 5 + i * 3) % 4) * 0.12; return [lon + Math.cos(a) * 0.024 * q, lat + Math.sin(a) * 0.019 * q]; });
    return { color, homes, path: [DEPOT, ...via, ...homes, homes[0], ...via.toReversed(), DEPOT] };
  });
  const map = panel(group, 12.8, 7.2, (g, w, h, t) => {
    const S = 1610, px = ([lon, lat]) => [w / 2 + (lon - 103.822) * S, 82 + (h - 100) / 2 - (lat - 1.357) * S];
    const trace = (pts) => { g.beginPath(); pts.forEach((p) => g.lineTo(...px(p))); };
    round(g, 0, 0, w, h, 26, '#ffffff');
    text(g, 'Route planner', 28, 40, 32, '#14213a'); text(g, `${routes.length} routes, DBSCAN clusters, sample data`, w - 28, 40, 22, '#4a566c', 'right', 500);
    round(g, 20, 72, w - 40, h - 92, 14, '#cfe8f3');
    trace(COAST); g.closePath(); g.fillStyle = '#eef6e6'; g.fill(); g.strokeStyle = '#9fc79a'; g.lineWidth = 3; g.lineJoin = 'round'; g.stroke();
    for (const { color, homes, path } of routes) {
      trace(homes); g.closePath(); g.fillStyle = color + '2e'; g.fill();
      trace(path); g.strokeStyle = color + '66'; g.lineWidth = 4; g.stroke();
      g.setLineDash([10, 12]); g.lineDashOffset = -t * 30; g.strokeStyle = color; g.stroke(); g.setLineDash([]);
      homes.forEach((p) => { g.beginPath(); g.arc(...px(p), 5.5, 0, TAU); g.fillStyle = color; g.fill(); });
    }
    routes.forEach(({ color, path }, n) => { // two trucks per route
      const pts = path.map(px), len = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), all = len.reduce((a, x) => a + x, 0);
      for (const off of [0, 0.5]) {
        let d = (t * 42 + (off + n * 0.13) * all) % all, i = 0;
        while (d > len[i]) d -= len[i++];
        const f = d / len[i], x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f;
        round(g, x - 12, y - 8, 24, 16, 5, '#ffffff'); round(g, x - 10, y - 6, 20, 12, 4, color);
      }
    });
    const [dx, dy] = px(DEPOT); round(g, dx - 13, dy - 13, 26, 26, 6, '#14213a'); text(g, 'Depot', dx + 2, dy + 28, 18, '#14213a', 'center');
  }, 0, 12.4, -2, 72);
  const draw = every(map.redraw);

  // Timetable for one lap: drive to each stop, wait while the bin is emptied, go on
  const SPEED = 4.2, WAIT = 3.4, REAR = 3.6; // the truck stops with its rear at the bin
  const lap = [];
  let clock = 0, prev = 0;
  for (const s of stops) { const stopAt = s.d + REAR; clock += (stopAt - prev) / SPEED; lap.push({ s, d: stopAt, t: clock }); clock += WAIT; prev = stopAt; }
  const TOTAL = clock + (LEN - prev) / SPEED;
  const plan = (t) => {
    t = ((t % TOTAL) + TOTAL) % TOTAL;
    let done = 0, d0 = 0;
    for (const e of lap) {
      if (t < e.t) return { d: d0 + (t - done) * SPEED };
      if (t < e.t + WAIT) return { d: e.d, stop: e.s, q: (t - e.t) / WAIT };
      done = e.t + WAIT; d0 = e.d;
    }
    return { d: d0 + (t - done) * SPEED };
  };

  const hopper = new T.Vector3();
  return {
    group, sky: '#c9f0dc', ground: '#6fb562',
    keys: [
      { at: 0, pos: [18, 19, 40], look: [0, 5, 0] },
      { at: 0.35, pos: [10, 13, 33], look: [0, 6.6, 0] },
      { at: 0.65, pos: [5, 6.5, 22], look: [-0.5, 2.6, 4] },
      { at: 0.9, pos: [0, 12, 18.5], look: [0, 11.4, 0] },
    ],
    update(t) {
      stops.forEach((s, i) => { s.bin.position.copy(s.home); s.bin.rotation.set(0, s.h, 0); s.pin.position.y = 2.7 + Math.sin(t * 2.4 + i) * 0.14; s.pin.scale.setScalar(1); });
      fleet.forEach(({ g, wheels }, i) => {
        const now = plan(t + (i * TOTAL) / 2), p = at(now.d);
        g.position.set(p.x, 0.06, p.z);
        g.rotation.y = p.h;
        if (!now.stop) wheels.forEach((w) => { w.rotation.z = -now.d / 0.5; });
        const man = crew[i];
        if (now.stop) { // bin rolls to the back, lifts, tips, returns
          const { bin, home, pin } = now.stop, q = now.q;
          const go = ease(q / 0.22) - ease((q - 0.78) / 0.22), up = ease((q - 0.22) / 0.2) - ease((q - 0.6) / 0.18);
          hopper.set(-4.0, 0, 0); g.updateMatrixWorld(); g.localToWorld(hopper);
          bin.position.lerpVectors(home, hopper, go); bin.position.y = up * 1.7;
          bin.rotation.z = -up * 2;
          pin.scale.setScalar(1 + Math.sin(q * Math.PI) * 0.45);
          man.position.set(-4.3, 0, 1.5); man.rotation.y = Math.PI * 0.75;
          man.arms.forEach((a) => { a.rotation.x = -1.3 - up * 0.9; }); man.legs.forEach((l) => { l.rotation.x = 0; });
        } else { // riding on the rear step
          man.position.set(-3.6, 0.45, 1.0); man.rotation.y = Math.PI / 2;
          man.arms.forEach((a) => { a.rotation.x = -1.7; });
          man.legs.forEach((l) => { l.rotation.x = 0; });
        }
      });
      birds.forEach((c, i) => { c.position.x += Math.sin(t * 0.2 + i) * 0.005; });
      map.position.y = 12.4 + Math.sin(t * 1.3) * 0.07;
      draw(t);
    },
  };
};

/* ---------- Music video: film set ---------- */
export const studio = () => {
  const group = new T.Group(), S = 2.4; // S scales the 1.8-tall crew up to my size
  box(group, 34, 0.6, 24, 0x3b3157, 0, -0.6, 0);
  box(group, 21, 11.4, 0.6, 0x17122b, 0, 0, -7.4);
  cyl(group, 3.4, 3.7, 0.5, 0x6b4fa0, 0, 0, 0, 28);
  cyl(group, 3.1, 3.1, 0.06, 0xf4d9ff, 0, 0.5, 0, 28);
  portrait(group, 6.6, 0, 0.55, 0.4);

  const bars = [0xff4f8b, 0xff8a3d, 0xffd23f, 0x3ddcc0, 0x5b8cff];
  const wall = panel(group, 20, 10, (g, w, h, t) => {
    round(g, 0, 0, w, h, 0, '#0d0a1c');
    for (let i = 0; i < 25; i++) {
      const v = 0.12 + 0.3 * Math.abs(Math.sin(t * 2.6 + i * 0.7) * Math.sin(t * 1.7 + i * 1.9));
      round(g, w * (0.02 + i * 0.0388), h * (0.96 - v), w * 0.028, h * v, 8, `#${bars[i % 5].toString(16)}`);
    }
    text(g, 'PHONE', w / 2, h * 0.12, h * 0.17, '#ffffff', 'center', 800);
    text(g, 'MEDUZA ft. Sam Tompkins, Em Beihold', w / 2, h * 0.245, h * 0.05, '#cfc6ee', 'center', 500);
  }, 0, 5.9, -7.05, 48);
  const redraw = every(wall.redraw);

  // Lighting truss with sweeping beams
  rod(group, [-11, 12.2, -3], [11, 12.2, -3], 0.16, 0x8d86a8);
  [-11, 11].forEach((x) => rod(group, [x, 0, -3], [x, 12.2, -3], 0.2, 0x8d86a8));
  const beams = [-8, -4, 4, 8].map((x, i) => {
    const g = live(group, x, 12, -3);
    cyl(g, 0.35, 0.55, 1, 0x211b38, 0, -1, 0, 10);
    mesh(g, new T.ConeGeometry(2.1, 11, 24, 1, true).translate(0, -6.4, 0), glow(bars[i], 0.16));
    return g;
  });
  // Softboxes either side
  for (const s of [-1, 1]) {
    const g = live(group, s * 8.4, 0, 3);
    rod(g, [0, 0, 0], [0, 6, 0], 0.1, 0x15121f);
    [0, 1, 2].forEach((i) => rod(g, [0, 1.2, 0], [Math.cos(i * 2.1) * 1.1, 0, Math.sin(i * 2.1) * 1.1], 0.07, 0x15121f));
    box(g, 2.6, 2.6, 0.5, 0x15121f, 0, 5.2, 0);
    mesh(g, new T.PlaneGeometry(2.3, 2.3), glow(0xfff4d6), 0, 6.5, 0.27);
    g.rotation.y = -s * 0.7;
  }
  // Film camera on a dolly track, always aimed at me
  [5.6, 6.8].forEach((z) => box(group, 15, 0.12, 0.14, 0xb9b4cc, 0, 0, z));
  const dolly = live(group, 0, 0, 6.2);
  box(dolly, 1.7, 0.3, 1.7, 0x15121f, 0, 0.12, 0);
  cyl(dolly, 0.14, 0.2, 2, 0x8d86a8, 0, 0.4, 0);
  const head = live(dolly, 0, 2.8, 0);
  box(head, 0.8, 0.9, 1.5, 0x2b2740, 0, -0.45, 0);
  [-0.4, 0.45].forEach((z) => { cyl(head, 0.42, 0.42, 0.2, 0x2b2740, -0.1, 0.8, z, 16).rotation.z = Math.PI / 2; });
  const lens = cyl(head, 0.38, 0.28, 0.8, 0x5b8cff, 0, 0, 0.75, 14); lens.rotation.x = Math.PI / 2;
  ball(head, 0.09, 0xff3b30, 0.42, 0.3, -0.5, 1, 1, 1, 1);
  const crew = [[-6.6, 1.6, 0x2f7f79, 0.9], [6.4, 0.6, 0xc4483c, -0.9]].map(([x, z, shirt, turn], i) => {
    const m = person(group, x, z, { shirt, pants: 0x1d1a2b, long: i });
    m.scale.setScalar(S); m.rotation.y = turn;
    return m;
  });
  // Boom microphone held by the first crew member
  crew[0].arms.forEach((a) => { a.rotation.x = -2.7; });
  rod(group, [-6.2, 4.6, 2], [-2.3, 6.9, 0.8], 0.07, 0x15121f);
  ball(group, 0.3, 0x55506b, -2.1, 6.95, 0.75, 1.8, 0.9, 0.9);
  // Clapperboard for the second
  crew[1].arms.forEach((a) => { a.rotation.x = -1.4; });
  const slate = live(crew[1], 0, 1.3, 0.72);
  box(slate, 0.62, 0.42, 0.04, 0x15121f, 0, -0.2, 0);
  for (let i = 0; i < 4; i++) box(slate, 0.14, 0.08, 0.05, i % 2 ? 0x15121f : 0xffffff, -0.23 + i * 0.155, 0.24, 0);
  bake(group);

  return {
    group, sky: '#2a2145', ground: '#1f1836',
    keys: [
      { at: 0, pos: [5, 9, 34], look: [0, 5, 0] },
      { at: 0.5, pos: [2, 6, 31], look: [0, 5, 0] },
      { at: 1, pos: [-1, 4.5, 29], look: [-0.4, 5, 0] },
    ],
    update(t) {
      redraw(t);
      beams.forEach((b, i) => { b.rotation.z = Math.sin(t * 0.9 + i * 1.4) * 0.35; b.rotation.x = -0.25; });
      dolly.position.x = -4.4 + Math.sin(t * 0.45) * 1.6;
      head.lookAt(0, 3.6, 0.4);
    },
  };
};
