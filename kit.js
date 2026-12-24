// Shared building blocks for the low-poly scenes.
import * as T from './assets/three.min.js';

export const TAU = Math.PI * 2;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };

const mats = {};
const lit = (c) => (mats[c] ??= new T.MeshLambertMaterial({ color: c, flatShading: true }));
const baked = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true });
export const glow = (c, opacity = 1) => new T.MeshBasicMaterial({ color: c, transparent: opacity < 1, opacity, depthWrite: opacity === 1 });

export const mesh = (parent, geo, c, x = 0, y = 0, z = 0) => {
  const m = new T.Mesh(geo, typeof c === 'object' ? c : lit(c));
  m.position.set(x, y, z);
  parent.add(m);
  return m;
};
// Boxes and cylinders stand on their y position.
export const box = (p, w, h, d, c, x, y, z) => mesh(p, new T.BoxGeometry(w, h, d).translate(0, h / 2, 0), c, x, y, z);
export const cyl = (p, r1, r2, h, c, x, y, z, n = 10) => mesh(p, new T.CylinderGeometry(r1, r2, h, n).translate(0, h / 2, 0), c, x, y, z);
export const ball = (p, r, c, x, y, z, sx = 1, sy = 1, sz = 1, detail = 2) => {
  const m = mesh(p, new T.IcosahedronGeometry(r, detail), c, x, y, z);
  m.scale.set(sx, sy, sz);
  return m;
};
export const rod = (p, a, b, r, c, n = 6) => {
  const A = new T.Vector3(...a), B = new T.Vector3(...b), len = A.distanceTo(B);
  const m = mesh(p, new T.CylinderGeometry(r, r, len, n), c, ...A.clone().lerp(B, 0.5));
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.sub(A).normalize());
  return m;
};
// A group that moves on its own, so bake() keeps it separate.
export const live = (p, x = 0, y = 0, z = 0) => {
  const g = new T.Group();
  g.position.set(x, y, z);
  g.userData.live = true;
  p.add(g);
  return g;
};

// Merge everything that never moves into one mesh per moving group, so phones draw few objects.
export const bake = (root) => {
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert(), pos = [], col = [], done = [];
  const walk = (o) => {
    for (const k of [...o.children]) {
      if (k.userData.live) { bake(k); continue; }
      if (k.isMesh && k.material.isMeshLambertMaterial) {
        const g = (k.geometry.index ? k.geometry.toNonIndexed() : k.geometry.clone()).applyMatrix4(inv.clone().multiply(k.matrixWorld));
        const { r, g: gr, b } = k.material.color;
        for (const v of g.attributes.position.array) pos.push(v);
        for (let i = 0; i < g.attributes.position.count; i++) col.push(r, gr, b);
        done.push(k);
      }
      walk(k);
    }
  };
  walk(root);
  done.forEach((m) => m.removeFromParent());
  if (!pos.length) return;
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  const m = new T.Mesh(g, baked);
  m.castShadow = m.receiveShadow = true;
  root.add(m);
};

// A flat panel drawn with canvas 2D. Call panel.redraw(t) to update it.
export const panel = (p, w, h, draw, x, y, z, px = 64) => {
  const c = document.createElement('canvas');
  c.width = w * px; c.height = h * px;
  const g = c.getContext('2d'), map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  const m = mesh(p, new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map, transparent: true }), x, y, z);
  m.redraw = (t) => { g.clearRect(0, 0, c.width, c.height); draw(g, c.width, c.height, t); map.needsUpdate = true; };
  m.redraw(0);
  return m;
};
export const text = (g, s, x, y, size, color, align = 'left', weight = 700) => {
  g.font = `${weight} ${size}px Rubik, "Noto Sans SC", system-ui, sans-serif`;
  g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle';
  g.fillText(s, x, y);
};

export const tree = (p, x, z, s = 1, c = 0x3f9e4d) => {
  cyl(p, 0.12 * s, 0.18 * s, 1 * s, 0x7a4e2d, x, 0, z, 6);
  ball(p, 0.8 * s, c, x, 1.6 * s, z, 1, 1, 1, 1);
  ball(p, 0.55 * s, c, x + 0.45 * s, 1.25 * s, z + 0.2 * s, 1, 1, 1, 1);
};
export const cloud = (p, x, y, z, s = 1) => {
  const g = live(p, x, y, z);
  [[0, 0, 1], [1, -0.15, 0.75], [-1, -0.2, 0.7], [0.4, 0.45, 0.7]].forEach(([a, b, r]) => ball(g, r * s, 0xffffff, a * s, b * s, 0, 1.15, 0.8, 0.9, 1));
  return g;
};

// My picture as a flat cut-out that still casts a shadow
export const portrait = (p, h, x, y, z) => new T.TextureLoader().load('assets/isaac.webp', (map) => {
  map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8;
  mesh(p, new T.PlaneGeometry(h * 0.3375, h).translate(0, h * 0.494, 0), new T.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.35, fog: false, side: T.DoubleSide }), x, y, z).castShadow = true;
});

// People are 1.8 tall and face +z. Limbs swing with walk().
export const person = (parent, x, z, o = {}) => {
  const g = live(parent, x, o.y ?? 0, z);
  const { shirt = 0x3274b5, pants = 0x2b3550, skin = 0xe9b98e, hair = 0x1d1a1a, shoes = 0x222222, sleeve = shirt, hand = skin } = o;
  const leg = (s) => {
    const l = live(g, s * 0.14, 0.82, 0);
    box(l, 0.23, 0.78, 0.26, pants, 0, -0.78, 0);
    box(l, 0.24, 0.12, 0.38, shoes, 0, -0.82, 0.05);
    return l;
  };
  const arm = (s) => {
    const a = live(g, s * 0.36, 1.32, 0);
    box(a, 0.17, 0.5, 0.2, sleeve, 0, -0.5, 0);
    ball(a, 0.1, hand, 0, -0.56, 0, 1, 1, 1, 1);
    return a;
  };
  g.legs = [leg(-1), leg(1)];
  g.arms = [arm(-1), arm(1)];
  box(g, 0.56, 0.6, 0.32, shirt, 0, 0.8, 0);
  if (o.coat) { box(g, 0.62, 0.62, 0.36, shirt, 0, 0.42, 0); box(g, 0.14, 0.5, 0.02, 0x9cc4e4, 0, 0.88, 0.165); }
  if (o.vest) { box(g, 0.6, 0.46, 0.37, o.vest, 0, 0.9, 0); box(g, 0.61, 0.07, 0.38, 0xe9eef2, 0, 1.02, 0); }
  ball(g, 0.27, o.suit ? shirt : skin, 0, 1.62, 0, 0.95, 1.08, 0.95);
  if (o.suit) { // clean-room hood with goggles and mask
    box(g, 0.34, 0.14, 0.1, 0x3fa7d6, 0, 1.62, 0.2);
    box(g, 0.3, 0.13, 0.1, 0xdbeaf3, 0, 1.47, 0.2);
  } else {
    [-1, 1].forEach((s) => ball(g, 0.035, 0x1b1b1b, s * 0.1, 1.64, 0.245, 1, 1, 0.6, 1));
    if (o.cap) { cyl(g, 0.3, 0.26, 0.16, o.cap, 0, 1.75, 0); box(g, 0.34, 0.04, 0.2, 0x111827, 0, 1.75, 0.27); }
    else if (o.helmet) { ball(g, 0.31, o.helmet, 0, 1.72, 0, 1, 0.8, 1); cyl(g, 0.37, 0.37, 0.04, o.helmet, 0, 1.68, 0.03, 12); }
    else {
      ball(g, 0.285, hair, 0, 1.73, -0.05, 1, 0.85, 1);
      if (o.long) box(g, 0.46, 0.42, 0.14, hair, 0, 1.32, -0.2);
    }
  }
  return g;
};
export const walk = (p, t, amount = 0.6) => {
  const s = Math.sin(t) * amount;
  p.legs[0].rotation.x = s; p.legs[1].rotation.x = -s;
  p.arms[0].rotation.x = -s; p.arms[1].rotation.x = s;
};
// Walk back and forth between two x positions, turning at each end.
export const patrol = (p, a, b, t, speed = 1.2) => {
  const len = Math.abs(b - a), d = (t * speed) % (2 * len), out = d < len;
  p.position.x = a + Math.sign(b - a) * (out ? d : 2 * len - d);
  p.rotation.y = (Math.sign(b - a) * (out ? 1 : -1) * Math.PI) / 2;
  walk(p, t * speed * 4.5);
};
