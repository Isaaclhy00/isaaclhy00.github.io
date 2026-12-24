// The app logo as a 3D dino. assets/trex.bin holds a JSON header, then quantized meshes with bone weights.
import * as T from './assets/three.min.js';
import { TAU, clamp, ease, live, ball, glow } from './kit.js';

const LOOP = 6, STOMPS = [[20, 1], [42, -1], [64, 1], [86, -1]]; // landing frame at 30 fps, and which foot
const pulse = (f, a, b, c, d) => ease((f - a) / (b - a)) * (1 - ease((f - c) / (d - c)));
const frameAt = (t) => 1 + ((t % LOOP) * 30);
const hitAt = (f) => STOMPS.reduce((s, [l]) => s + (f >= l && f - l < 14 ? Math.exp(-(f - l) / 3.2) * Math.cos((f - l) * 0.9) : 0), 0);
export const roarAt = (t) => pulse(frameAt(t), 107, 115, 146, 158);
export const shakeAt = (t) => 0.13 * Math.max(0, hitAt(frameAt(t))) + 0.06 * roarAt(t);

export const dino = (parent) => {
  const rex = live(parent), B = {}, coins = [];
  const puffs = Array.from({ length: 6 }, () => {
    const g = live(rex);
    ball(g, 0.13, 0xffffff, 0, 0, 0);
    ball(g, 0.16, new T.MeshBasicMaterial({ color: 0x050506, side: T.BackSide }), 0, 0, 0);
    return g;
  });

  const build = (buf) => {
    const size = new DataView(buf).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, size)));
    const geometry = ({ count: n, index, at }, coin) => {
      const g = new T.BufferGeometry(), pad = (x) => (x + 3) & ~3;
      let o = 4 + size + at;
      const q = new Int16Array(buf, o, n * 3); o += pad(n * 6);
      g.setAttribute('position', new T.Float32BufferAttribute(Float32Array.from(q, (v) => v * head.scale), 3));
      g.setIndex(new T.BufferAttribute(new Uint16Array(buf, o, index), 1)); o += pad(index * 2);
      if (coin) return g;
      const bytes = (name, Kind, items, norm) => { g.setAttribute(name, new T.BufferAttribute(new Kind(buf.slice(o, o + n * items)), items, norm)); o += n * items; };
      bytes('normal', Int8Array, 3, true); bytes('color', Uint8Array, 3, true); bytes('skinIndex', Uint8Array, 4, false); bytes('skinWeight', Uint8Array, 4, true);
      return g;
    };
    // Bones start unrotated, so turning one turns it about the scene's own axes.
    const bones = head.bones.map(({ name, parent: p, at }) => {
      const b = (B[name] = new T.Bone()), from = p < 0 ? [0, 0, 0] : head.bones[p].at;
      b.position.fromArray(at.map((v, i) => v - from[i]));
      b.userData.home = b.position.clone();
      (p < 0 ? rex : B[head.bones[p].name]).add(b);
      return b;
    });
    rex.updateMatrixWorld(true);
    const skeleton = new T.Skeleton(bones);
    for (const [part, material] of [['lit', new T.MeshLambertMaterial({ vertexColors: true })], ['flat', new T.MeshBasicMaterial({ vertexColors: true })]]) {
      const m = new T.SkinnedMesh(geometry(head.parts[part]), material);
      m.frustumCulled = false;
      m.castShadow = part === 'lit';
      rex.add(m);
      m.bind(skeleton);
    }
    for (let i = 0; i < 4; i++) {
      const m = new T.Mesh(geometry(head.parts[`coin${i}`], true), glow(0x000000));
      // Letters were exported lying flat; stand them up.
      m.material.transparent = true;
      const g = new T.Group(); m.rotation.x = Math.PI / 2; g.add(m); rex.add(g);
      coins.push([g, m.material]);
    }
  };
  fetch('assets/trex.bin').then((r) => { if (!r.ok) throw new Error(`trex.bin ${r.status}`); return r.arrayBuffer(); }).then(build).catch(console.warn);

  const turn = (n, deg) => { B[n].rotation.z = (-deg * Math.PI) / 180; };
  rex.pose = (t) => {
    if (!coins.length) return;
    const f = frameAt(t), lift = { 1: 0, [-1]: 0 }, hit = hitAt(f), cr = pulse(f, 92, 104, 106, 113), ro = roarAt(t);
    const sh = ro * Math.sin(f * 2.4), a = (f / 180) * TAU, br = Math.sin(a * 3);
    let lean = 0;
    for (const [l, s] of STOMPS) {
      const u = (f - l + 15) / 15;
      if (u > 0 && u <= 1) { lift[s] = Math.sin(Math.PI * u ** 0.75) * 0.3; lean += s * 8 * Math.sin(Math.PI * Math.min(1, u * 1.02)); }
    }
    const sq = 1 - 0.05 * hit - 0.1 * cr + 0.05 * ro + 0.008 * br, w = 1 / Math.sqrt(sq);
    B.hips.scale.set(w, sq, w);
    turn('hips', lean + ro * 5); turn('chest', -cr * 7 + ro * 5);
    turn('head', -lean * 0.4 - cr * 12 + ro * 20 + sh * 1.3 - hit * 3);
    turn('jaw', -ro * 44 - sh * 2 - Math.max(0, hit) * 2.5);
    turn('mouth', -ro * 22); B.mouth.scale.setScalar(Math.max(ro, 0.001) ** 0.7);
    turn('tail', 5 * Math.sin(a * 4) - ro * 10 + hit * 5); turn('tip', 9 * Math.sin(a * 4 - 0.9) + ro * 16 + hit * 7);
    turn('armL', 5 * br + ro * 48 + sh * 4); turn('armR', -5 * br - ro * 48 + sh * 4);
    for (const [n, s] of [['legL', 1], ['legR', -1]]) { B[n].position.copy(B[n].userData.home).add({ x: 0, y: lift[s], z: lift[s] * 1.7 }); turn(n, s * lift[s] * 22); }
    coins.forEach(([g, m], i) => {
      const c = (t / LOOP) * TAU + (i * Math.PI) / 2 + 0.6, back = 0.5 - 0.5 * Math.sin(c);
      g.position.set(0.02 + 1.95 * Math.cos(c), 1.62 - 0.22 * Math.sin(c) + 0.04 * Math.sin(c * 3), 1.75 * Math.sin(c));
      g.rotation.y = 0.5 * Math.cos(c);
      m.opacity = 1 - 0.65 * back ** 1.5;
    });
    const [l, s] = STOMPS.findLast(([x]) => x <= f) ?? STOMPS[3], u = clamp((f - l) / 13), e = 1 - (1 - u) ** 2, k = u > 0 && u < 1 ? Math.sin(Math.PI * u ** 0.6) : 0;
    puffs.forEach((g, i) => {
      const q = (i / 5) * Math.PI;
      g.visible = k > 0.05;
      g.position.set((s > 0 ? -0.41 : 0.51) - Math.cos(q) * (0.25 + 0.5 * e), 0.08 + 0.16 * e, 0.3 + Math.sin(q) * 0.35 * e);
      g.scale.setScalar(Math.max(k, 0.001));
    });
  };
  return rex;
};
