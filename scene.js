// Scroll-driven 3D story. One entry in `scenes` per <section class="scene">, in the same order.
import * as T from './assets/three.min.js';
import { TAU, ease } from './kit.js';
import { island, trex } from './scenes-a.js';
import { fab, train, oil, trucks, studio } from './scenes-b.js';

const canvas = document.getElementById('world'), veil = document.getElementById('veil');
const sections = [...document.querySelectorAll('.scene')], resume = document.getElementById('resume');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// The scene that fills most of the screen
const where = () => Math.max(0, sections.findLastIndex((s) => s.getBoundingClientRect().top <= innerHeight / 2));

// CSS snapping covers touch and keys, but one wheel notch is too small for it, so step here instead.
let stepped = -1e4, prev = { at: -1e4, d: 0 };
addEventListener('wheel', (e) => {
  const top = resume.getBoundingClientRect().top, d = Math.abs(e.deltaY) * (e.deltaMode ? 33 : 1), down = e.deltaY > 0, now = e.timeStamp;
  if (e.ctrlKey || !d || top < -1 || document.querySelector('dialog[open]')) return;
  const wait = now - stepped < 700, fresh = now - prev.at > 160 || (d >= 30 && d >= prev.d); // a trackpad's glide fades, so it is not a new scroll
  prev = { at: now, d };
  if (down && top < 1 && !wait) return; // read on through the resume
  e.preventDefault();
  if (wait || !fresh) return;
  const stops = [...sections, resume], i = top < 1 ? sections.length : where(), to = stops[i + (down ? 1 : -1)];
  if (!to) return;
  stepped = now;
  to.scrollIntoView();
}, { passive: false });

const start = async () => {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true });
  renderer.shadowMap.enabled = true;
  const world = new T.Scene(), camera = new T.PerspectiveCamera(35, 1, 0.3, 400);
  world.background = new T.Color();
  world.fog = new T.Fog(0, 1, 2);
  const sky = new T.HemisphereLight(0xffffff, 0xc3bcb4, 2.1), sun = new T.DirectionalLight(0xfff8ec, 2.3);
  sun.position.set(-14, 26, 18);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, far: 80 });
  sun.shadow.normalBias = 0.06;
  const ground = new T.Mesh(new T.CircleGeometry(300, 40).rotateX(-Math.PI / 2), new T.MeshLambertMaterial());
  ground.position.y = -0.4; // below every scene's own floor
  ground.receiveShadow = true;
  world.add(sky, sun, ground);

  await document.fonts.load('700 20px Rubik').catch(() => {}); // the in-scene screens draw text
  const scenes = [island, trex, fab, train, oil, trucks, studio].map((make) => { const s = make(); s.group.visible = false; world.add(s.group); return s; });

  let W, H, k;
  const resize = () => {
    W = canvas.clientWidth; H = canvas.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    // Keep the subject clear of the text card: left of it on wide screens, above it on tall ones.
    const tall = W <= 760 || W <= H;
    k = Math.max(1, (1.15 * H) / (tall ? W : W * 0.64));
    camera.setViewOffset(W, H, tall ? 0 : W * 0.18, tall ? H * 0.21 : 0, W, H);
  };
  addEventListener('resize', resize);
  resize();

  const a = new T.Vector3(), b = new T.Vector3(), look = new T.Vector3();
  const frame = (s, p, t) => {
    let i = 0;
    while (i < s.keys.length - 2 && p > s.keys[i + 1].at) i++;
    const A = s.keys[i], B = s.keys[i + 1], f = ease((p - A.at) / (B.at - A.at));
    look.fromArray(A.look).lerp(b.fromArray(B.look), f);
    camera.position.fromArray(A.pos).lerp(b.fromArray(B.pos), f).sub(look).multiplyScalar(k).add(look);
    const shake = calm ? 0 : s.shake?.(t) ?? 0;
    camera.position.add(a.set(Math.sin(t * 61), Math.sin(t * 73), 0).multiplyScalar(shake));
    camera.lookAt(look);
  };

  let last = 0, t = 0, fade = 1, shown;
  const render = (now) => {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (resume.getBoundingClientRect().top <= 0) return; // the resume covers the whole view
    const next = scenes[where()];
    // Fade out through the next scene's sky, swap, fade back in.
    fade = shown === next ? Math.max(0, fade - dt / 0.35) : Math.min(1, fade + dt / 0.2);
    if (shown !== next && (fade === 1 || !shown)) {
      if (shown) shown.group.visible = false;
      shown = next;
      t = 0; // each scene plays from its start
      shown.group.visible = true;
      world.background.set(shown.sky); world.fog.color.set(shown.sky); ground.material.color.set(shown.ground);
      world.fog.near = 45 * k; world.fog.far = 130 * k;
    }
    veil.style.opacity = fade;
    veil.style.background = next.sky;
    if (!calm) t += dt;
    shown.update(calm ? 1.2 : t);
    frame(shown, calm ? 0.35 : 0.5 - 0.5 * Math.cos((t * TAU) / 26), t); // there and back every 26 seconds
    renderer.render(world, camera);
  };
  renderer.setAnimationLoop(render);
};

// Without WebGL the cards and the resume still read normally.
start().catch((e) => { console.warn(e); canvas.hidden = true; veil.hidden = true; });
