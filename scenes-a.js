import * as T from './assets/three.min.js';
import { TAU, mesh, box, cyl, ball, rod, live, bake, glow, tree, cloud, portrait } from './kit.js';
import { dino, roarAt, shakeAt } from './trex.js';

/* ---------- Opening: Singapore island ---------- */
export const COAST = [[103.62, 1.26], [103.61, 1.31], [103.65, 1.36], [103.69, 1.41], [103.72, 1.45], [103.77, 1.45], [103.81, 1.475], [103.86, 1.46], [103.9, 1.42], [103.94, 1.395], [103.99, 1.39], [104.03, 1.36], [104.03, 1.325], [103.97, 1.31], [103.9, 1.3], [103.865, 1.28], [103.83, 1.262], [103.79, 1.27], [103.75, 1.3], [103.7, 1.3], [103.665, 1.285], [103.65, 1.24]];

export const island = () => {
  const group = new T.Group();
  const layer = (grow, h, c, y) => {
    const s = new T.Shape(COAST.map(([lon, lat]) => new T.Vector2((lon - 103.82) * 60 * grow, (lat - 1.36) * 62 * grow)));
    mesh(group, new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }).rotateX(-Math.PI / 2), c, 0, y, 0);
  };
  layer(1.12, 0.25, 0x7fe0e6, -0.1);
  layer(1.05, 0.6, 0xf6dfa4, 0);
  layer(1, 0.45, 0x74c365, 0.6);
  const land = new T.Group();
  land.position.y = 1.05;
  group.add(land);

  // Marina Bay Sands
  for (const x of [5.2, 7, 8.8]) {
    const m = box(land, 1.05, 4.6, 1.3, 0xdfe7ee, x, 0, 1.6);
    m.rotation.z = 0.04;
    for (let y = 0.5; y < 4.4; y += 0.55) box(land, 1.0, 0.2, 0.06, 0x5b8fb5, x - y * 0.04, y, 2.26);
  }
  box(land, 5.8, 0.35, 1.5, 0xf3f5f7, 6.8, 4.6, 1.6);
  cyl(land, 0.75, 0.75, 0.35, 0xf3f5f7, 9.7, 4.6, 1.6, 12);
  for (let x = 4.6; x < 9; x += 0.9) ball(land, 0.28, 0x3f9e4d, x, 5.15, 1.6, 1, 1, 1, 1);
  // Supertrees
  for (const [x, z, h] of [[-5, 1.6, 3.4], [-6.6, 0.4, 2.7], [-3.9, 0, 2.4]]) {
    cyl(land, 0.16, 0.34, h, 0x8b4a78, x, 0, z, 8);
    cyl(land, 1.15, 0.2, 0.75, 0xb0568f, x, h - 0.3, z, 12);
    cyl(land, 1.0, 1.15, 0.12, 0x57b35c, x, h + 0.45, z, 12);
  }
  // Flats and trees
  [[-9, -1.4, 1.7, 0xf2a65a], [-8, -2.6, 2.3, 0xf7f3e8], [2.6, -4, 2.1, 0xf2a65a], [4.3, -3.4, 2.7, 0xf7f3e8], [10.6, -0.6, 1.6, 0x7cc4d6]].forEach(([x, z, h, c]) => {
    box(land, 1.7, h, 0.8, c, x, 0, z);
    for (let y = 0.3; y < h - 0.2; y += 0.42) box(land, 1.5, 0.16, 0.05, 0x55708a, x, y, z + 0.4);
  });
  [[-2.6, -3.6], [-0.4, -4.4], [-5.6, -2.8], [0.8, -2.4], [6.4, -1.2], [8.4, -1.8], [-9.8, 1], [3.6, 3.2], [-2.4, 3], [11.6, 0.8], [-11, 1.6]].forEach(([x, z], i) => tree(land, x, z, 0.7 + (i % 3) * 0.15));

  portrait(land, 6.4, 0, 0, 1.4);

  const boats = [[-3, 13, 0.25], [15, 10, -0.2]].map(([x, z, v]) => {
    const g = live(group, x, 0, z);
    box(g, 2.6, 0.5, 1, 0xd9483b, 0, 0, 0); box(g, 0.8, 0.6, 0.7, 0xffffff, -0.7, 0.5, 0);
    [0x2f7fc1, 0xf2a65a, 0x57b35c].forEach((c, i) => box(g, 0.5, 0.42, 0.8, c, 0.05 + i * 0.52, 0.5, 0));
    return { g, x, v };
  });
  const clouds = [[-13, 12, -9, 1.5], [12, 14, -12, 1.8], [3, 16, -18, 1.4]].map((c) => cloud(group, ...c));
  bake(group);

  return {
    group, sky: '#8fdcf0', ground: '#2fa9cf',
    keys: [
      { at: 0, pos: [2, 11, 34], look: [0.6, 4.4, 0] },
      { at: 1, pos: [-3, 9.5, 34], look: [0.8, 4.4, 0] },
    ],
    update(t) {
      boats.forEach(({ g, x, v }) => { g.position.x = x + Math.sin(t * v) * 3; g.position.y = Math.sin(t * 1.5 + x) * 0.08; });
      clouds.forEach((c, i) => { c.position.x += Math.sin(t * 0.2 + i) * 0.004; });
    },
  };
};

/* ---------- T-REX ---------- */
export const trex = () => {
  const group = new T.Group();
  cyl(group, 13, 14.5, 1.2, 0xc98146, 0, -1.2, 0, 28);
  cyl(group, 11.6, 12.4, 0.3, 0xe0a05c, 0, -0.08, 0, 24);
  // Volcano, rocks and palms
  cyl(group, 1.7, 7, 9, 0x8d4f3d, -13, -1, -17, 9);
  cyl(group, 1.5, 1.5, 0.3, 0xff6b2c, -13, 7.9, -17, 9);
  cyl(group, 1.4, 5.5, 6.5, 0x9d5c45, 14, -1, -19, 9);
  [[-9, 3, 1], [9.4, -3, 1.3], [-7.6, -6, 0.9], [7, 7, 0.6], [-10, -1.6, 0.6]].forEach(([x, z, s]) => ball(group, s, 0x9a6a4b, x, s * 0.5, z, 1.2, 0.9, 1, 0));
  for (const [x, z, h] of [[-9.6, -4, 5], [9.6, 1, 4.4], [7, -7.6, 5.6]]) {
    const top = [x + 0.8, h, z];
    rod(group, [x, 0, z], top, 0.24, 0x8a5a35);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU, l = ball(group, 1, 0x3f9e4d, top[0] + Math.cos(a) * 1.05, h - 0.12, z + Math.sin(a) * 1.05, 1.25, 0.1, 0.34, 1);
      l.rotation.set(0, -a, -0.35, 'YXZ');
    }
  }

  const rex = dino(group);
  rex.scale.setScalar(3.5);
  rex.position.y = 0.42;

  const ring = (c) => { const m = mesh(group, new T.TorusGeometry(1, 0.05, 6, 40), glow(c, 0.8)); return m; };
  const sound = [0, 1, 2].map(() => ring(0xffffff));
  bake(group);

  return {
    group, sky: '#ffb25e', ground: '#e88f4a',
    keys: [
      { at: 0, pos: [2, 4, 29], look: [0, 5.6, 0] },
      { at: 1, pos: [-2, 7, 27], look: [0, 5.6, 0] },
    ],
    // Thud as each foot lands, rumble during the roar
    shake: shakeAt,
    update(t) {
      const r = roarAt(t);
      rex.pose(t);
      sound.forEach((m, i) => { // the roar, going out to the left where the dino faces
        const q = (t * 1.5 + i / 3) % 1;
        m.visible = r > 0.3;
        m.position.set(-3.6 - q * 4, 8 + q * 1.4, 0);
        m.rotation.y = Math.PI / 2 - 0.5;
        m.scale.setScalar(0.6 + q * 2.4); m.material.opacity = 0.7 * (1 - q) * r;
      });
    },
  };
};
