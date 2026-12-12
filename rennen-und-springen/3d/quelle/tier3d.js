// Tierrennen 4M3 · 3D-Ansicht mit three.js.
// Gleiche Schnittstelle wie TierScene.create(): draw(g, frame, steer, id, rivals) und draw.preview(id).
// Regeln, Strecken und Zustände kommen unverändert aus tier-rules.js (window.TierRace).
// Spielkoordinaten (x, z) werden als three.js (x, y, -z) gezeichnet, damit links und rechts wie in 2D bleiben.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';

const R = window.TierRace, TAU = Math.PI * 2;
const here = new URL('./', import.meta.url).href;
const FILES = { fox: 'fuchs', hare: 'hase', dog: 'hund', cat: 'katze', wildcat: 'wildkatze', deer: 'reh', boar: 'wildschwein', springhare: 'springhare', warthog: 'warthog', jackal: 'jackal', zebra: 'zebra', leopard: 'leopard', lion: 'lion', lioness: 'lioness', squirrel: 'eichhoernchen', eagle: 'adler' };
// Größe im Spiel: Die Tiere sind gleich schnell, sollen aber gut zu sehen sein.
const SIZE = { fox: 1.32, hare: 1.5, dog: 1.25, cat: 1.5, wildcat: 1.38, deer: 1.12, boar: 1.25, springhare: 1.45, warthog: 1.23, jackal: 1.32, zebra: 1.04, leopard: 1.18, lion: 1.14, lioness: 1.14, squirrel: .98, eagle: 2.3 };
const EAGLE_LIFT = 1.55;
// Schrittlänge der Laufanimation in Spieleinheiten von g.stride.
const GAIT = { fox: 2.85, hare: 3.34, dog: 3.65, cat: 2.98, wildcat: 3.22, deer: 4.45, boar: 3.48, springhare: 3.46, warthog: 3.68, jackal: 3.35, zebra: 4.65, leopard: 4.18, lion: 4.28, lioness: 4.28 };
const clamp = R.clamp, smooth = x => { const t = clamp(x, 0, 1); return t * t * (3 - 2 * t); };

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const cache = new Map();
function loadModel(name) {
  if (!cache.has(name)) cache.set(name, loader.loadAsync(here + name).catch(e => { cache.delete(name); throw e; }));
  return cache.get(name);
}

// Kleine, wiederholbare Zufallsfolge, damit jede Strecke immer gleich aussieht.
function rng(seed) { return () => ((seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296); }

function canvasTexture(w, h, paint, repeat = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4; return t;
}
function speckle(ctx, w, h, base, dots, n, seed) {
  ctx.fillStyle = base; ctx.fillRect(0, 0, w, h); const r = rng(seed);
  for (let i = 0; i < n; i++) { ctx.fillStyle = dots[i % dots.length]; const x = r() * w, y = r() * h, s = 1 + r() * 3; ctx.beginPath(); ctx.ellipse(x, y, s * 1.6, s, r() * 3, 0, TAU); ctx.fill(); }
}

// Quantisierte Ganzzahl-Attribute in Float wandeln, sonst schneidet applyMatrix4 bei ±1 ab.
function floatGeometry(src) {
  const g = src.clone();
  for (const name of Object.keys(g.attributes)) {
    const a = g.attributes[name]; if (a.array instanceof Float32Array) continue;
    const out = new Float32Array(a.count * a.itemSize);
    for (let i = 0; i < a.count; i++) for (let k = 0; k < a.itemSize; k++) out[i * a.itemSize + k] = a.getComponent(i, k);
    g.setAttribute(name, new THREE.BufferAttribute(out, a.itemSize));
  }
  return g;
}

export async function create(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, .3, 160);
  camera.rotation.order = 'YXZ';

  const hemi = new THREE.HemisphereLight('#fff4d6', '#55663a', 1.55); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#fff0c8', 2.3); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 60 });
  sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; scene.add(sun, sun.target);
  const sunDir = new THREE.Vector3(-.55, 1, .35).normalize();

  const skies = {
    wood: canvasTexture(4, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#b9d3e0'); g.addColorStop(.55, '#f3e2b0'); g.addColorStop(1, '#f7dfa1'); c.fillStyle = g; c.fillRect(0, 0, w, h); }, false),
    autumn: canvasTexture(4, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#d9d2c0'); g.addColorStop(.55, '#f6dcaa'); g.addColorStop(1, '#f8d99a'); c.fillStyle = g; c.fillRect(0, 0, w, h); }, false)
  };
  const fogColor = { wood: new THREE.Color('#e9dfb0'), autumn: new THREE.Color('#ecd6a4') };
  scene.fog = new THREE.Fog(fogColor.wood, 48, 118);

  // Boden: Gras folgt der Kamera, die Textur bleibt an der Welt fest.
  const grassTex = canvasTexture(256, 256, (c, w, h) => speckle(c, w, h, '#6f8a3e', ['#5f7a35', '#809a48', '#8ea552', '#5a7033', '#a0a85a'], 1400, 7));
  grassTex.repeat.set(100, 100);
  const autumnGrass = canvasTexture(256, 256, (c, w, h) => speckle(c, w, h, '#8a7a3c', ['#9a6a2c', '#a3843f', '#7c6d35', '#b87a35', '#6f6a33'], 1400, 9));
  autumnGrass.repeat.set(100, 100);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshLambertMaterial({ map: grassTex }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

  // Fein verdichteter Waldboden: schwache Farbvariation statt großer, harter Flecken.
  // Das periodische Profil hält die Kachelränder nahtlos; Mipmaps glätten die Ferne.
  function soilTexture(base, seed) {
    return canvasTexture(256, 256, (c, w, h) => {
      const r = rng(seed), pixels = c.createImageData(w, h);
      for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
        const u = x / w * TAU, v = y / h * TAU;
        const shade = Math.sin(2 * u + v) * 1.8 + Math.cos(3 * v - u) * 1.3 + (r() - .5) * 20;
        pixels.data[i] = base[0] + shade;
        pixels.data[i + 1] = base[1] + shade;
        pixels.data[i + 2] = base[2] + shade * .85;
        pixels.data[i + 3] = 255;
      }
      c.putImageData(pixels, 0, 0);
    });
  }
  const dirtTex = soilTexture([168, 151, 123], 3);
  const vergeTex = soilTexture([122, 113, 81], 5);
  const waterTex = canvasTexture(128, 128, (c, w, h) => {
    c.fillStyle = '#2e7d93'; c.fillRect(0, 0, w, h); const r = rng(11);
    for (let i = 0; i < 70; i++) { c.strokeStyle = i % 3 ? '#5aa7b866' : '#c6ece899'; c.lineWidth = 1.5; const x = r() * w, y = r() * h, l = 8 + r() * 18; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y - 3, x + l, y); c.stroke(); }
  });
  const mats = {
    road: new THREE.MeshLambertMaterial({ map: dirtTex }),
    verge: new THREE.MeshLambertMaterial({ map: vergeTex }),
    water: new THREE.MeshPhongMaterial({ map: waterTex, shininess: 38, specular: '#a4cbd0' }),
    bank: new THREE.MeshLambertMaterial({ color: '#777357' }),
    wood: new THREE.MeshLambertMaterial({ vertexColors: true }),
    checker: new THREE.MeshLambertMaterial({ map: canvasTexture(16, 2, (c) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? '#f7eed2' : '#4c4433'; c.fillRect(i, j, 1, 1); } }, false) }),
    post: new THREE.MeshLambertMaterial({ color: '#6d472a' })
  };
  mats.checker.map.magFilter = THREE.NearestFilter;

  const env = await loadModel('umgebung.glb');
  const props = {};
  env.scene.updateMatrixWorld(true);
  // Knoten-Matrix (Entpacken der quantisierten Form) in die Geometrie übernehmen.
  env.scene.traverse(o => { if (o.isMesh) { const g = floatGeometry(o.geometry), m = o.matrixWorld; g.applyMatrix4(m); props[o.name] = { geometry: g, material: o.material }; g.computeBoundingBox(); } });
  for (const p of Object.values(props)) { p.material.vertexColors = true; }

  // ---- Strecke ---------------------------------------------------------
  const courseGroup = new THREE.Group(); scene.add(courseGroup);
  let built = '', courseId = 'oval', woodland = false, decks = [], stars = [], gates = [], wildlife = [], propChunks = [], spotMarks = [];
  const P = (s, lane = 0, y = 0) => { const p = R.track(s, lane, courseId); return new THREE.Vector3(p.x, y, -p.z); };
  const headingAt = s => R.track(s, 0, courseId).a;
  const place = (o, s, lane, y, yaw = 0) => { const p = R.track(s, lane, courseId); o.position.set(p.x, y, -p.z); o.rotation.set(0, p.a + Math.PI + yaw, 0, 'YXZ'); return o; };

  // Band entlang der Strecke: f(s) liefert [links, rechts, höhe]; v läuft mit s für die Textur.
  function ribbon(from, to, step, f, material, vScale = .25, uSpan = null) {
    const pos = [], uv = [], idx = []; let n = 0;
    for (let s = from; ; s += step) {
      const t = Math.min(s, to), [l, r, y] = f(t), a = P(t, l, y), b = P(t, r, y);
      pos.push(a.x, a.y, a.z, b.x, b.y, b.z);
      const u0 = uSpan ? l / uSpan : 0, u1 = uSpan ? r / uSpan : 1;
      uv.push(u0, t * vScale, u1, t * vScale);
      if (n) idx.push(2 * n - 2, 2 * n - 1, 2 * n, 2 * n - 1, 2 * n + 1, 2 * n);
      n++; if (t >= to) break;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals();
    // Die Strecke dreht links herum; je nach Richtung zeigt die Fläche nach unten.
    if (g.attributes.normal.getY(0) < 0) { for (let i = 0; i < idx.length; i += 3) { const k = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = k; } g.setIndex(idx); g.computeVertexNormals(); }
    const m = new THREE.Mesh(g, material); m.receiveShadow = true; return m;
  }
  function box(w, h, d, color) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color })); m.castShadow = m.receiveShadow = true; return m; }
  function prop(name, sx = 1, sy = sx, sz = sx) { const p = props[name], m = new THREE.Mesh(p.geometry, p.material); m.scale.set(sx, sy, sz); m.castShadow = m.receiveShadow = true; return m; }
  function textTexture(text) {
    return canvasTexture(512, 64, (c, w, h) => { c.fillStyle = '#234b32'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffeab4'; c.font = '800 40px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, w / 2, h / 2 + 2); }, false);
  }
  function gateLabel(at, open, laps) {
    const en = document.documentElement.lang === 'en', end = Math.round(at / R.total);
    if (!open) return en ? 'START / FINISH' : 'START / ZIEL';
    if (end === 0) return 'START';
    if (end >= laps) return en ? 'FINISH' : 'ZIEL';
    return (en ? 'PASS ' : 'LAUF ') + (end + 1);
  }
  function addGate(at, label) {
    const g = new THREE.Group(), w = R.width + .18;
    for (const side of [-1, 1]) { const post = new THREE.Mesh(new THREE.CylinderGeometry(.13, .16, 3.3, 8), mats.post); post.position.set(side * w, 1.65, 0); post.castShadow = true; g.add(post); }
    const tex = textTexture(label), banner = new THREE.Mesh(new THREE.BoxGeometry(2 * w + .3, .62, .1), [mats.post, mats.post, mats.post, mats.post, new THREE.MeshLambertMaterial({ map: tex }), new THREE.MeshLambertMaterial({ map: tex })]);
    banner.position.y = 3.0; banner.castShadow = true; g.add(banner);
    place(g, at, 0, 0); courseGroup.add(g);
    for (let q = 0; q < 2; q++) { const line = ribbon(at - .3 + q * .38, at + .1 + q * .38, .4, () => [-R.width, R.width, .022], mats.checker, 0); line.geometry.attributes.uv.array.set([0, q * .5, 1, q * .5, 0, q * .5 + .5, 1, q * .5 + .5]); courseGroup.add(line); }
    gates.push({ at, g, label });
  }
  // Separate die Oberfläche vom Rennboden. Früher lagen beide Uferbänder
  // exakt auf der Rennbahn (.012): Beim Vorbeilaufen flimmerten die Pixel.
  const bankY = .019, waterY = .03;
  function water(h) {
    poolsOfWater.push(h);
    const step = .5;
    courseGroup.add(ribbon(h.at - .1, h.end + .1, step, s => { const [l, r] = R.edges(h, s); return [l - .3, r + .3, bankY]; }, mats.bank, .25));
    courseGroup.add(ribbon(h.at, h.end, step, s => { const [l, r] = R.edges(h, s); return [l, r, waterY]; }, mats.water, .22, 4));
  }
  function river(h, from, to) {
    courseGroup.add(ribbon(from - .25, to + .25, .5, () => [-38, 38, bankY], mats.bank, .25));
    const w = ribbon(from, to, .5, () => [-38, 38, waterY], mats.water, .22, 4); courseGroup.add(w);
    for (let i = 0; i < 26; i++) { const side = i % 2 ? 1 : -1, s = i % 4 < 2 ? from - .4 : to + .4; const reed = prop('Schilf', 1.3); place(reed, s + (i * .37 % 1.2) * (s < from ? -1 : 1), side * (R.width + 1.2 + (i * 1.7) % 9), 0, i); courseGroup.add(reed); }
  }
  // Rundungen an den Seiten lassen die Auflagefläche in der Mitte eben.
  function riverAnimal() {
    const body = new THREE.Group(), sphere = new THREE.SphereGeometry(1, 16, 10);
    const colors = new Map();
    function part(parent, tint, x, y, z, w, h, d, geometry = sphere) {
      if (!colors.has(tint)) colors.set(tint, new THREE.MeshStandardMaterial({ color: tint, roughness: .65 }));
      const m = new THREE.Mesh(geometry, colors.get(tint));
      m.position.set(x, y, z); m.scale.set(w, h, d); m.castShadow = m.receiveShadow = true;
      parent.add(m); return m;
    }
    const wake = new THREE.Mesh(new THREE.RingGeometry(.977, 1, 52),
      new THREE.MeshBasicMaterial({ color: '#c6f4f4', transparent: true, depthWrite: false }));
    wake.rotation.x = -Math.PI / 2; body.add(wake);
    return { body, part, wake };
  }

  function hippo(deck) {
    const { body, part, wake } = riverAnimal();
    const skin = '#796675', back = '#94818c', pink = '#bd8884', dark = '#372638';
    const w = deck.halfWidth, d = deck.halfDepth;
    const barrel = new THREE.SphereGeometry(1, 32, 24), p = barrel.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      // Abgeflachter Rücken, rund auslaufende Flanken und eine schmalere Hüfte.
      const contour = n => Math.sign(n)*Math.abs(n)**.75;
      p.setXYZ(i, w*contour(x)*(1 - .09*z*z + .055*z), -.96 + .96*(y > 0 ? Math.min(1, 1.21*y**.54) : y), d*contour(z));
    }
    barrel.computeVertexNormals();
    part(body, back, 0, 0, 0, 1, 1, 1, barrel);
    for (const k of [-1, 1]) {
      part(body, skin, k*.82, -.55, 1.02, .59, .54, .74);
      part(body, skin, k*.66, -.585, -.92, .57, .54, .83);
    }
    // Kopf seitlich über der Wasserlinie. Die Mitte bleibt zum Landen frei.
    const head = new THREE.Group(), side = deck.index ? -1 : 1;
    head.position.set(side * 1.14, -.26, 1.02); head.rotation.y = side * 2.12; body.add(head);
    part(head, skin, 0, 0, .45, .76, .52, .69);
    part(head, '#9d7c83', 0, -.05, 1.04, .75, .41, .59);
    for (const k of [-1, 1]) {
      part(head, skin, k*.52, .4, .19, .155, .18, .115).rotation.z = -k*.56;
      part(head, pink, k*.52, .41, .24, .117, .123, .083);
      part(head, skin, k*.43, .345, .76, .157, .166, .16);
      part(head, '#231923', k*.465, .405, .855, .084, .083, .087);
      part(head, '#fff3d4', k*.482, .45, .908, .025, .025, .025);
      part(head, '#b48c91', k*.31, .257, 1.29, .164, .105, .159);
      part(head, dark, k*.31, .331, 1.33, .082, .041, .089);
    }
    courseGroup.add(body);
    return (h, clock) => {
      const t = R.raftPose(h, clock, deck.index);
      place(body, t.s, t.lane, t.y);
      head.position.y = -.17 - .13*t.lift;
      head.rotation.x = .06 * Math.sin(TAU*t.step);
      wake.position.y = waterY + .017 - t.y;
      wake.scale.set(w + .3 + t.step*.88, d + .27 + t.step*.81, 1);
      wake.material.opacity = .68 * t.lift;
    };
  }

  function crocodile() {
    const { body, part, wake } = riverAnimal();
    const olive = '#53622f', ridge = '#354622', eye = '#ffcb52';
    part(body, olive, 0, .018, -.08, .51, .32, 1.28);
    part(body, '#63793d', 0, .04, 1.01, .46, .28, .63);
    part(body, '#7b8b45', 0, .02, 1.66, .35, .175, .71);
    for (const k of [-1, 1]) {
      part(body, olive, k*.26, .247, 1.29, .139, .144, .17);
      part(body, eye, k*.325, .281, 1.36, .088, .078, .087);
      part(body, '#191b0e', k*.39, .295, 1.389, .026, .057, .038);
      part(body, ridge, k*.135, .166, 2.09, .071, .05, .079);
      for (let j = 0; j < 8; j++) {
        const z = j*.223 - .92;
        part(body, ridge, k*.158, .275 - .13*z*z, z, .102, .124, .143);
      }
    }
    const tail = [];
    let joint = body;
    for (let i = 0; i < 6; i++) {
      const link = new THREE.Group(); link.position.z = i ? -.235 : -.93;
      joint.add(link); joint = link; tail.push(link);
      part(link, olive, 0, 0, -.1, .34 - i*.054, .235 - i*.034, .33);
      part(link, ridge, 0, .22 - i*.032, -.1, .095 - i*.012, .12 - i*.016, .15);
    }
    courseGroup.add(body);
    return (h, clock) => {
      const t = R.crocPose(h, clock);
      place(body, t.s, t.lane, .021, -t.direction * Math.PI / 2);
      tail.forEach((m, i) => { m.rotation.y = .16*Math.sin(clock*8 - i*.52) * t.wake; });
      wake.position.y = .031;
      wake.scale.set(.73 + .096*t.stroke, 2.63, 1);
      wake.material.opacity = .66*t.wake;
    };
  }

  function wildBanks(h) {
    for (const [s, dir] of [[h.at, -1], [h.end, 1]]) {
      const strip = box(2*R.width, .026, .32, '#f4d293');
      courseGroup.add(place(strip, s + .18*dir, 0, .023));
      for (const side of [-1, 1]) {
        const lane = side * (R.width - .29);
        courseGroup.add(place(box(.12, .65, .12, '#7f4b2d'), s + .39*dir, lane, .33));
        courseGroup.add(place(box(.15, .16, .15, '#ffdc6b'), s + .39*dir, lane, .62));
      }
    }
    for (const lane of [-2.7, 0, 2.7]) for (const side of [-1, 1]) {
      const mark = box(.14, .016, .65, '#fff2bb');
      courseGroup.add(place(mark, h.gate - .66, lane + .18*side, .028, side*.64));
    }
  }

  function bank(h) {
    for (const [a, b] of [[h.gate - 2, h.at], [h.end, h.end + 2.35]]) {
      for (let x = a, i = 0; x < b; x += .42, i++) { const plank = box(2 * R.width, .06, .39, i % 2 ? '#b08455' : '#c69a62'); place(plank, Math.min(b, x + .39) - .2, 0, .03); courseGroup.add(plank); }
    }
    for (const edge of [h.at, h.end]) for (const side of [-1, 1]) { const post = box(.14, .76, .14, '#6b4a32'); place(post, edge, side * (R.width - .22), .38); courseGroup.add(post); }
  }
  function log(h) {
    const len = h.right - h.left, m = prop('Baumstamm', len / 2.41, .85, 1.75);
    place(m, (h.at + h.end) / 2, (h.left + h.right) / 2, 0); courseGroup.add(m);
  }
  function ramp(h) {
    const top = R.featureRise(h, h.gate), w = R.width, pos = [], col = [], idx = [];
    const c1 = new THREE.Color('#ad713f'), c2 = new THREE.Color('#c99456'), side = new THREE.Color('#6a4432');
    const quad = (a, b, c, d, color) => { const n = pos.length / 3; for (const v of [a, b, c, d]) { pos.push(v.x, v.y, v.z); col.push(color.r, color.g, color.b); } idx.push(n, n + 1, n + 2, n, n + 2, n + 3); };
    for (let b = h.gate, i = 0; b > h.at; b -= .54, i++) {
      const a = Math.max(h.at, b - .55), ya = R.featureRise(h, a), yb = R.featureRise(h, b);
      quad(P(a, -w, ya), P(a, w, ya), P(b, w, yb), P(b, -w, yb), i % 2 ? c1 : c2);
      quad(P(a, -w, 0), P(a, -w, ya), P(b, -w, yb), P(b, -w, 0), side);
      quad(P(a, w, 0), P(b, w, 0), P(b, w, yb), P(a, w, ya), side);
    }
    quad(P(h.gate, -w, 0), P(h.gate, -w, top), P(h.gate, w, top), P(h.gate, w, 0), side);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; courseGroup.add(m);
    for (const s of [-1, 1]) for (let a = h.at + .7; a < h.gate - .3; a += 1.02) { const y = R.featureRise(h, a), post = box(.1, .34, .1, '#6b4c37'); place(post, a, s * (w - .1), y + .17); courseGroup.add(post); }
    for (const s of [-1, 1]) { const flagPole = box(.08, 1.15, .08, '#543a28'), x = h.gate - .42, y = R.featureRise(h, x); place(flagPole, x, s * (w - .1), y + .57); courseGroup.add(flagPole); const flag = box(.04, .36, .7, s > 0 ? '#ffe19b' : '#f3c35b'); place(flag, x, s * (w - .1) - s * .36, y + .95, Math.PI / 2); courseGroup.add(flag); }
  }

  // Die Savanne teilt sich pro Pflanzenart ein Mesh für alle Streckenabschnitte.
  let dryGrass, redEarth, sandyEdge;
  function prepareSavanna() {
    if (dryGrass) return;
    dryGrass = canvasTexture(256, 256, (c, w, h) => speckle(c, w, h, '#bd9946', ['#b98835', '#d2ab5c', '#9c903c', '#dab764'], 1800, 27));
    dryGrass.repeat.set(100, 100);
    redEarth = soilTexture([181, 113, 72], 37);
    sandyEdge = soilTexture([208, 155, 87], 41);
    skies.savanna = canvasTexture(4, 256, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#60b7df'); g.addColorStop(.32, '#ffdda6'); g.addColorStop(1, '#f4c783');
      c.fillStyle = g; c.fillRect(0, 0, w, h);
    }, false);
    fogColor.savanna = new THREE.Color('#f5cca0');

    const r = rng(358), V = (x, y, z) => new THREE.Vector3(x, y, z);
    const material = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    const pos = [], col = [], up = V(0, 1, 0);
    function face(a, b, c, tint) {
      const color = new THREE.Color(tint).multiplyScalar(.88 + .24 * r());
      for (const p of [a, b, c]) { pos.push(p.x, p.y, p.z); col.push(color.r, color.g, color.b); }
    }
    function finish(name) {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geometry.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      geometry.computeVertexNormals();
      props[name] = { geometry, material };
      pos.length = col.length = 0;
    }
    function add(g, center, tint) {
      const attr = g.attributes.position, v = i => new THREE.Vector3().fromBufferAttribute(attr, i).add(center);
      for (let i = 0; i < attr.count; i += 3) face(v(i), v(i + 1), v(i + 2), tint);
      g.dispose();
    }
    function limb(a, b, base, tip, tint) {
      const axis = b.clone().sub(a);
      const g = new THREE.CylinderGeometry(tip, base, axis.length(), 6, 1, true);
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, axis.normalize()));
      add(g.toNonIndexed(), a.clone().lerp(b, .5), tint); g.dispose();
    }
    function lump(x, y, z, w, h, d, tint) {
      add(new THREE.DodecahedronGeometry(1).scale(w, h, d).rotateY(r() * TAU), V(x, y, z), tint);
    }

    // Verzweigte Schirmakazien mit flachen, überlappenden Blattpolstern.
    for (const [name, leaves, height] of [['Akazie', '#68812e', 2.5], ['AkazieHell', '#89912f', 1.8]]) {
      const fork = V(.37, height, 0);
      limb(V(0, -.2, 0), fork, .32, .21, '#613d2a');
      for (let i = 0; i < 6; i++) {
        const a = i * 2.4, d = i ? 1.5 + r() * 1.3 : 0;
        const x = Math.cos(a) * d, z = Math.sin(a) * d, y = height + 2.9 - .35 * d + r() * .45;
        const elbow = V(x * .74, height + .74, z * .68);
        limb(fork, elbow, .17, .11, '#573321');
        limb(elbow, V(x, y, z), .13, .06, '#694129');
        lump(x, y, z, 2.1, .73, 1.85, leaves);
        lump(x + .22, y + .33, z, 1.65, .56, 1.55, i % 2 ? leaves : '#99a03e');
      }
      finish(name);
    }

    // Gebogener Stamm und gefaltete, nach außen hängende Palmwedel.
    let top = V(0, -.1, 0);
    for (let j = 1; j <= 10; j++) {
      const end = V(.01 * j * j, .54 * j, 0);
      limb(top, end, .24 - j * .007, .2 - j * .007, j % 2 ? '#915331' : '#a5673e');
      top = end;
    }
    for (let i = 0; i < 14; i++) {
      const a = i * 2.4, high = i % 2;
      const along = V(Math.cos(a), 0, Math.sin(a)), across = V(-along.z, 0, along.x);
      const blade = (t, side) => top.clone().addScaledVector(along, t * (3.3 - high))
        .addScaledVector(up, t * (3.9 + high * 1.9 - 5 * t) - Math.abs(side) * .17 * Math.sin(t * Math.PI))
        .addScaledVector(across, side * .47 * Math.sin(t * Math.PI));
      for (let j = 0; j < 5; j++) for (const side of [-1, 1]) {
        const t = j / 5, u = (j + 1) / 5, tint = high ? '#8aaa36' : '#42712e';
        const a = blade(t, 0), b = blade(t, side), c = blade(u, 0), d = blade(u, side);
        if (j) face(a, b, c, tint);
        if (j < 4) face(b, d, c, tint);
      }
    }
    finish('Palme');
    for (let i = 0; i < 52; i++) {
      const x = r() * 1.9 - .95, z = r() - .5, a = r() * TAU;
      face(V(x - .08, 0, z), V(x + .08, 0, z + .08), V(x + .32 * Math.cos(a), .15 + r() * .56, z + .32 * Math.sin(a)),
        ['#e9b348', '#ffdb78', '#aa8827', '#b5a638'][i % 4]);
    }
    finish('Steppengras');
    for (let i = 0; i < 8; i++) lump(r() * 12 - 6, .35, r() * 5, 3 + r() * 4, 4 + r() * 7, 5, i % 2 ? '#98583a' : '#ab6747');
    finish('Felsgruppe');
  }

  // Landschaft neben dem Weg: nie auf einer Stelle der Strecke, auch wo sich der Weg später wieder nähert.
  function scenery(id, from, to, laps) {
    const open = R.course(id).open, r = rng(482913 + id.length * 977), grid = new Map(), cell = 6, key = (x, z) => Math.floor(x / cell) + ',' + Math.floor(z / cell);
    for (let s = from - 10; s <= to + 10; s += 1) { const p = R.track(s, 0, id), k = key(p.x, p.z); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(p); }
    const free = (x, z, need) => { const cx = Math.floor(x / cell), cz = Math.floor(z / cell); for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) for (const p of grid.get((cx + i) + ',' + (cz + j)) || []) if ((p.x - x) ** 2 + (p.z - z) ** 2 < need * need) return false; return true; };
    const { hazards, biome } = R.course(id), savanna = biome === 'savanna';
    const wet = (s, lane) => { for (let n = 0; n < laps; n++) for (const h of hazards) { const at = h.at + n * R.total; if (h.kind !== 'log' && s > at - 2 && s < at + h.span + 2.5 && (h.kind === 'ferry' || R.crossingVisual(h.kind) || h.kind === 'eagle' || (lane > h.left - 1.5 && lane < h.right + 1.5))) return true; } return false; };
    const trees = id === 'squirrels' ? ['Herbstbaum_1', 'Herbstbaum_2', 'Herbstbaum_1', 'Laubbaum_3', 'Tanne_2'] : id === 'ridge' || id === 'eagle' ? ['Tanne_1', 'Tanne_2', 'Laubbaum_1', 'Tanne_1', 'Laubbaum_2'] : ['Laubbaum_1', 'Laubbaum_2', 'Laubbaum_3', 'Tanne_1', 'Tanne_2', 'Laubbaum_2'];
    const small = ['Gras', 'Gras', 'Gras', 'Blumen_gelb', 'Blumen_weiss', 'Blumen_rosa', 'Blumen_lila', 'Pilz', 'Gras'];
    const mid = ['Busch_1', 'Busch_2', 'Stein_1', 'Busch_1', 'Baumstumpf', 'Stein_2', 'Busch_2'];
    const list = [];
    for (let s = from; s < to; s += 1.25) for (const side of [-1, 1]) {
      const roll = r(); let name, off, scale, need;
      if (savanna) {
        if (roll < .68) { name = 'Steppengras'; off = R.width + 1.2 + r() ** 2 * 11; scale = .65 + r() * 1.2; need = R.width + 1.1; }
        else if (roll < .75) { name = 'Stein_1'; off = R.width + 2.2 + r() * 12; scale = 1 + r() * 1.6; need = R.width + 2; }
        else if (roll < .90) { name = r() > .5 ? 'Akazie' : 'AkazieHell'; off = R.width + 5.2 + r() ** 2 * 39; scale = .76 + r() * .85; need = R.width + 4; }
        else if (roll < .93) { name = 'Felsgruppe'; off = 44 + r() * 28; scale = .8 + r() * .68; need = 15; }
        else continue;
      } else if (roll < .5) { name = small[Math.floor(r() * small.length)]; off = R.width + 1 + r() * 5; scale = .8 + r() * .5; need = R.width + .7; }
      else if (roll < .7) { name = mid[Math.floor(r() * mid.length)]; off = R.width + 2.2 + r() * 9; scale = 1.1 + r() * .8; need = R.width + 1.8; }
      else if (roll < .97) { name = trees[Math.floor(r() * trees.length)]; off = R.width + 4.2 + r() * r() * 36; scale = 1.35 + r() * .75; need = R.width + 3.6; }
      else continue;
      const lane = side * off, p = R.track(s + r(), lane, id);
      if (wet(s, lane) || !free(p.x, p.z, need)) continue;
      list.push({ name, s, x: p.x, z: p.z, scale, yaw: r() * TAU });
    }
    if (savanna) for (let n = 0; n < laps; n++) for (const h of hazards) if (R.crossingVisual(h.kind)) {
      for (const side of [-1, 1]) for (const ds of [-3, h.span + 2.8]) {
        const s = h.at + n*R.total + ds, p = R.track(s, side*(9 + 3*r()), id);
        list.push({ name: 'Palme', s, x: p.x, z: p.z, scale: .92 + r()*.45, yaw: r()*TAU });
      }
    }
    // Schilf an Teichen und Gräben.
    for (let n = 0; n < laps; n++) for (const h of hazards) if (h.kind === 'pond' || h.kind === 'ditch') {
      const at = h.at + n * R.total;
      if (savanna) {
        const side = h.left < -R.width ? -1 : 1;
        for (const [ds, offset, scale] of [[1, 10, .88], [4, 12, 1.42], [10, 9.5, 1.16]]) {
          const s = at + ds, p = R.track(s, side * offset, id);
          list.push({ name: 'Palme', s, x: p.x, z: p.z, scale, yaw: r() * TAU });
        }
      }
      for (let k = 0; k < 14; k++) { const s = at + r() * h.span, [l, rr] = R.edges({ ...h, at, end: at + h.span }, s), lane = r() < .5 ? l - .3 - r() * .5 : rr + .3 + r() * .5; if (Math.abs(lane) < R.width + .2) continue; const p = R.track(s, lane, id); list.push({ name: 'Schilf', s, x: p.x, z: p.z, scale: 1.2 + r() * .5, yaw: r() * TAU }); }
    }
    // In Abschnitte von 40 Einheiten teilen: so zeichnet three.js nur, was vor der Kamera steht.
    const chunks = new Map(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
    for (const it of list) { const c = Math.floor(it.s / 40), k = c + ':' + it.name; if (!chunks.has(k)) chunks.set(k, { c, name: it.name, items: [] }); chunks.get(k).items.push(it); }
    for (const { c, name, items } of chunks.values()) {
      const p = props[name], m = new THREE.InstancedMesh(p.geometry, p.material, items.length);
      items.forEach((it, i) => { q.setFromAxisAngle(up, it.yaw); m.setMatrixAt(i, m4.compose(new THREE.Vector3(it.x, 0, -it.z), q, new THREE.Vector3(it.scale, it.scale, it.scale))); });
      m.castShadow = /baum|Tanne|Busch|Stein|stumpf|Akazie|Palme/.test(name); m.receiveShadow = true; m.computeBoundingSphere();
      m.userData.chunk = c; courseGroup.add(m); propChunks.push(m);
    }
  }

  // Holz unter einer ebenen, begehbaren Bohlenfläche. Form und Tier
  // beziehen sich auf dieselbe Deckhöhe und dieselben Außenkanten.
  function makeDeck(d, ferry) {
    const group = new THREE.Group(), w = 2*d.halfWidth, depth = 2*d.halfDepth;
    const wood = prop(ferry ? 'Faehre' : 'Floss');
    const bounds = wood.geometry.boundingBox, size = bounds.getSize(new THREE.Vector3());
    // Geländer der Fähre längs an den Seiten statt quer über dem Absprung.
    if (ferry) {
      wood.rotation.y = Math.PI / 2;
      wood.scale.set(depth / size.x, 1, w / size.z);
      wood.position.y = -.29;
    } else {
      wood.scale.set(w / size.x, .93, depth / size.z);
      wood.position.y = -.045 - bounds.max.y * wood.scale.y;
      for (let i = 0; i < 8; i++) {
        const board = box(w, .068, depth / 8 - .012, ['#ab7444','#b47e4c','#b98350'][i%3]);
        board.position.set(0, -.034, (i - 3.5) * depth / 8);
        group.add(board);
      }
    }
    group.add(wood); courseGroup.add(group); decks.push(group);
  }

  function build(g) {
    const key = g.course + ':' + g.laps + ':' + document.documentElement.lang;
    if (key === built) return; built = key; courseId = g.course || 'oval';
    const c = R.course(courseId), open = !!c.open; woodland = courseId === 'squirrels';
    for (const o of [...courseGroup.children]) { courseGroup.remove(o); o.traverse(x => { if (x.geometry && !Object.values(props).some(p => p.geometry === x.geometry)) x.geometry.dispose(); }); }
    poolsOfWater.length = 0;
    wildlife = []; decks = []; stars = []; gates = []; propChunks = []; spotMarks = [];
    const savanna = c.biome === 'savanna', sky = savanna ? 'savanna' : woodland ? 'autumn' : 'wood';
    if (savanna) prepareSavanna();
    scene.background = skies[sky]; scene.fog.color.copy(fogColor[sky]);
    ground.material.map = savanna ? dryGrass : woodland ? autumnGrass : grassTex;
    mats.road.map = savanna ? redEarth : dirtTex;
    mats.verge.map = savanna ? sandyEdge : vergeTex;
    mats.bank.color.set(savanna ? '#926338' : '#777357');
    const laps = open ? g.laps : 1, from = open ? -24 : 0, to = open ? laps * R.total + 30 : R.total;
    courseGroup.add(ribbon(from, to, 1, () => [-R.width - .74, R.width + .74, .006], mats.verge, .25));
    courseGroup.add(ribbon(from, to, 1, () => [-R.width, R.width, .012], mats.road, .125));
    for (let n = 0; n < laps; n++) for (const h0 of c.hazards) {
      const h = { ...h0, at: h0.at + n * R.total, end: h0.at + h0.span + n * R.total };
      if (h.kind === 'log') log(h);
      else if (h.kind === 'pond' || h.kind === 'ditch') water(h);
      else {
        const f = R.featureAt(courseId, h.at + .1);
        if (h.kind === 'eagle') { ramp(f); river(f, f.gate, f.end); }
        else { river(f, f.at, f.end); if (savanna) wildBanks(f); else bank(f); }
      }
    }
    if (open) for (let n = 0; n <= laps; n++) addGate(n * R.total, gateLabel(n * R.total, true, laps));
    else addGate(0, gateLabel(0, false, laps));
    for (let n = 0; n < laps; n++) R.stars.forEach((st, i) => { const m = prop('Stern', 1.45); m.castShadow = false; m.material = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#7a5a00' }); m.userData = { key: n + ':' + i, s: n * R.total + st.at, lane: st.lane }; place(m, m.userData.s, st.lane, .3); courseGroup.add(m); stars.push(m); });
    if (woodland) for (let n = 0; n < laps; n++) R.squirrelSpotsNear({ course: courseId, s: n * R.total + 1 }).forEach(sp => {
      const nut = prop('Nuss', 2.6); nut.castShadow = false; place(nut, sp.s, sp.lane, 1.5); courseGroup.add(nut);
      const mark = new THREE.Mesh(new THREE.RingGeometry(.55, .68, 4, 1), new THREE.MeshBasicMaterial({ color: '#f8ce77' })); mark.rotation.x = -Math.PI / 2; const p = P(sp.s, sp.lane, .03); mark.position.copy(p); mark.rotation.z = Math.PI / 4 - headingAt(sp.s); courseGroup.add(mark);
      spotMarks.push({ sp, nut });
    });
    scenery(courseId, from, to, laps);
    // Floß und Fähre: eigene Teile, die draw() jedes Bild verschiebt.
    const feature = R.featureAt(courseId, 0);
    if (c.feature === 'crocford') wildlife.push(crocodile());
    if (c.feature === 'hippoislands') for (let i = 0; i < R.deckCount(feature); i++) wildlife.push(hippo(R.raftPose(feature, 0, i)));
    if (c.feature === 'ferry') makeDeck(R.ferryPose(feature, 0), true);
    if (c.feature === 'rafts') for (let i = 0; i < 3; i++) makeDeck(R.raftPose(feature, 0, i), false);
  }

  // ---- Tiere -----------------------------------------------------------
  const models = {}, pools = {}, wanted = new Set();
  function want(id) {
    if (models[id] || wanted.has(id)) return; wanted.add(id);
    const version = id !== 'eagle' ? '?v=3' : '';
    loadModel('tiere/' + FILES[id] + '.glb' + version).then(m => { models[id] = m; onLoad(); }).catch(() => wanted.delete(id));
  }
  let onLoad = () => { };
  function makeActor(id, ghost) {
    const gltf = models[id], root = cloneSkinned(gltf.scene), holder = new THREE.Group();
    root.scale.setScalar(SIZE[id]); holder.add(root);
    root.traverse(o => {
      if (!o.isMesh) return; o.castShadow = !ghost; o.frustumCulled = false;
      if (ghost) { o.material = new THREE.MeshLambertMaterial({ color: '#b9bec3', transparent: true, opacity: .38, depthWrite: false }); }
    });
    const mixer = new THREE.AnimationMixer(root), actions = {};
    for (const clip of gltf.animations) { const a = mixer.clipAction(clip); a.play(); a.weight = 0; actions[clip.name] = a; }
    const actor = { id, ghost, holder, root, mixer, actions, weights: {}, used: false };
    if (id in GAIT) cacheContacts(actor);
    return actor;
  }
  function actor(id, ghost) {
    const key = id + (ghost ? ':g' : ''), list = pools[key] || (pools[key] = []);
    let a = list.find(x => !x.used);
    if (!a) { a = makeActor(id, ghost); list.push(a); scene.add(a.holder); }
    a.used = true; a.holder.visible = true; return a;
  }
  // Animation: Zeit und Gewichte jedes Bild selbst setzen, damit die Beine zum Weg passen.
  function pose(a, want, dt) {
    if (a.lookHead && a.headBase) a.lookHead.quaternion.copy(a.headBase);
    for (const name in a.actions) {
      const target = want[name]?.w ?? 0, old = a.weights[name] ?? target;
      const w = old + (target - old) * Math.min(1, dt * 10); a.weights[name] = w;
      const act = a.actions[name]; act.weight = w;
      if (want[name]) act.time = want[name].t * act.getClip().duration;
    }
    a.mixer.update(0);
  }
  const fract = x => x - Math.floor(x);
  function animalPose(a, r, frame, dt, support) {
    const v = clamp(r.speed / R.maxSpeed, 0, 1);
    const turns = r.stride / GAIT[a.id], want = {};
    if (support.deck) {
      const t = support.reverse ? support.climb : .36 + .64 * support.climb;
      want.Klettern = { w: support.grab, t: Math.min(.999, t) };
      if (support.grab < 1) {
        if (support.reverse) want.Schwimmen = { w: 1 - support.grab, t: fract(r.recoveryTime * 1.32) };
        else want.Springen = { w: 1 - support.grab, t: .999 };
      }
      pose(a, want, 1);
      plantFeet(a, support);
      return;
    }
    if (r.jumpTime > 0) want.Springen = { w: 1, t: clamp(1 - r.jumpTime / R.jumpDuration, 0, .999) };
    else if (support.swimming) want.Schwimmen = { w: 1, t: fract(r.recoveryTime * 1.32) };
    else if (r.speed > .1 || support.climbing) {
      // Bei langsamem Tempo kleinere, häufigere Schritte pro Meter. Beide
      // Gangarten folgen dem zurückgelegten Weg, auch bei einer Wiederholung.
      const run = smooth((v - .24) / .32);
      want.Rennen = { w: run, t: fract(turns) };
      want.Laufen = { w: 1 - run, t: fract(turns * 1.65) };
    } else want.Idle = { w: 1, t: fract(frame / 2) };
    if (r.hit === 'nut' && r.impact > 0) { delete want.Rennen; delete want.Laufen; delete want.Idle; want.Schuetteln = { w: 1, t: clamp(1 - r.impact / R.nutImpact, 0, .999) }; }
    pose(a, want, dt);
  }
  // Die Spielposition bleibt unverändert. Die Pfoten greifen während
  // des Hochziehens relativ zur bewegten Kante, nicht relativ zum Ufer.
  function deckSupport(h, r, clock, rescue, board) {
    const shore = rescue?.shore;
    const decks = Array.from({ length: R.deckCount(h) }, (_, i) => R.raftPose(h, clock, i));
    const deck = shore ? { s: h.at, halfDepth: 0, lane: r.lane, y: .06 }
      : decks.reduce((a,b) => Math.abs(r.s-a.s) < Math.abs(r.s-b.s) ? a : b);
    const climb = rescue ? rescue.climb : board;
    const grab = rescue ? smooth((rescue.p - 1.48) / .30) : smooth(board / .26);
    return { deck, climb, grab, reverse: !!rescue, turn: rescue?.turn || 0,
      lift: rescue ? rescue.lift : deck.y, climbing: true, swimming: rescue?.swimming };
  }

  function cacheContacts(a) {
    const mesh = a.root.getObjectByName(FILES[a.id] + '_Fell');
    const indices = [], point = new THREE.Vector3();
    let best = -Infinity, index = 0;
    a.holder.updateMatrixWorld(true);
    for (let i = 0; i < mesh.geometry.attributes.position.count; i++) {
      mesh.getVertexPosition(i, point).applyMatrix4(mesh.matrixWorld);
      const score = point.y - 7 * (point.x ** 2 + (point.z + .16) ** 2);
      if (score > best) { best = score; index = i; }
      // Der Springhase hält die Vorderpfoten schon in der Ruhepose hoch.
      const palm = a.id === 'springhare' && point.z > .216 * SIZE[a.id] && point.y < .239 * SIZE[a.id];
      if (palm || point.y < .12 * SIZE[a.id]) indices.push({ i, front: point.z > 0 });
    }
    a.feet = { mesh, indices, point };
    a.seat = { mesh, index, point: new THREE.Vector3() };
  }

  function plantFeet(a, support) {
    const { mesh, indices, point } = a.feet;
    const { deck, climb, grab, reverse } = support;
    const center = R.track(deck.s, deck.lane, courseId);
    const sign = reverse ? -1 : 1, dx = -sign * Math.sin(center.a), dz = -sign * Math.cos(center.a);
    let front = Infinity, hind = Infinity, ahead = -Infinity, rear = -Infinity;
    a.holder.updateMatrixWorld(true);
    for (const foot of indices) {
      mesh.getVertexPosition(foot.i, point).applyMatrix4(mesh.matrixWorld);
      const depth = (point.x-center.x)*dx + (point.z+center.z)*dz + deck.halfDepth;
      if (foot.front) { front = Math.min(front, point.y); ahead = Math.max(ahead, depth); }
      else { hind = Math.min(hind, point.y); rear = Math.max(rear, depth); }
    }
    // Erst greifen, dann den Rumpf nachholen und die Hinterfüße aufsetzen.
    const pin = reverse ? smooth((grab - .7) / .3) * (1 - smooth((climb - .26) / .56))
      : grab * (1 - smooth((climb - .11) / .36));
    const shift = (.16 - ahead) * pin;
    a.holder.position.x += dx * shift;
    a.holder.position.z += dz * shift;
    const pull = smooth((rear + shift + .52) / .5);
    const height = deck.y + .006 - Math.min(front, front + (hind-front)*pull);
    a.holder.position.y += smooth(grab / .76) * height + (reverse ? .075 : .035) * Math.sin(Math.PI * grab);
  }

  // Beim Wenden kann ein bewegtes Floß seitlich an den Schwimmer
  // heranfahren. Nur die Darstellung im freien Wasser halten. Der Abstand
  // folgt der tatsächlichen Pose (einschließlich Nase und Schwanz).
  function clearWater(a, r, h, clock) {
    if (!R.crossingVisual(h?.kind) || !Number.isFinite(r.recoveryTime) || r.recoveryTime > 2.33) return;
    const { mesh, point } = a.feet;
    a.holder.updateMatrixWorld(true);
    for (let i = 0; i < R.deckCount(h); i++) {
      const d = R.raftPose(h, clock, i), gap = r.s - d.s;
      if (Math.abs(gap) > d.halfDepth + 2.4 || Math.abs(d.lane-r.lane) > d.halfWidth + 3) continue;
      const c = R.track(d.s, d.lane, courseId), ux = Math.cos(c.a), uz = -Math.sin(c.a);
      const sign = gap > 0 ? 1 : -1;
      let push = 0;
      for (let j = 0; j < mesh.geometry.attributes.position.count; j++) {
        mesh.getVertexPosition(j, point).applyMatrix4(mesh.matrixWorld);
        if (point.y >= d.y) continue;
        const x = point.x - c.x, z = point.z + c.z;
        const side = Math.abs(x * ux + z * uz) - d.halfWidth;
        const depth = d.halfDepth - sign * (x * uz - z * ux);
        const margin = 1 - smooth(side / 1.26);
        push = Math.max(push, (depth + .035) * margin);
      }
      a.holder.position.x += sign * uz * push;
      a.holder.position.z -= sign * ux * push;
      if (push) a.holder.updateMatrixWorld(true);
    }
  }

  function landing(h, g, clock) {
    const rescue = R.raftRescuePose(h, g), rise = R.crossingSurface(h, g.s);
    const board = R.crossingVisual(h?.kind) && Number.isFinite(g.boardTime) ? clamp(g.boardTime / R.raftBoardTime, 0, 1) : null;
    const float = rescue ? null : R.platformAt(h, g.s, g.lane, clock);
    const slope = h?.kind === 'eagle' && g.s >= h.at && g.s <= h.gate && !g.jumpTime;
    if (board != null || (rescue && (rescue.climbing || rescue.swimming && rescue.p >= 1.48)))
      return deckSupport(h, g, clock, rescue, board);
    if (rescue) return { lift: rescue.lift + (rescue.p >= 2.33 ? (rescue.shore ? .064 : .004) : 0), turn: rescue.turn, swimming: rescue.swimming };
    if (float && !g.jumpTime) return { lift: float.y + .004, turn: 0 };
    if (float && h?.kind === 'ferry' && g.jumpTime > 0) return { lift: g.height + float.y, turn: 0, pitch: 0 };
    if (h?.kind === 'hippoislands' && g.jumpTime > 0) {
      // Die Rücken steigen und sinken auch während des Sprungs.
      let base = 0;
      for (let i = 0; i < R.deckCount(h); i++) {
        const d = R.raftPose(h, clock, i);
        base = Math.max(base, d.y * smooth((d.halfDepth + 1.65 - Math.abs(g.s - d.s))/1.28));
      }
      return { lift: g.height + base, turn: 0 };
    }
    let pitch = 0;
    if (slope) pitch = Math.atan2(R.featureRise(h, Math.min(h.gate, g.s + .7)) - R.featureRise(h, Math.max(h.at, g.s - .7)), 1.4);
    return { lift: g.height + rise, turn: 0, pitch };
  }
  function nutTurn(g) {
    if (g.hit !== 'nut' || !(g.impact > 0) || g.ghost) return 0;
    const e = clamp(R.nutImpact - g.impact, 0, R.nutImpact); return 2.58 * smooth(e / .24) * smooth(g.impact / .28);
  }
  function placeRunner(a, r, steer, support, dt) {
    const p = R.track(r.s, r.lane, courseId), aa = p.a - steer * .17 + (support.turn || 0) + nutTurn(r);
    // Der Schwimmclip senkt das Skelett bereits bis zur Wasserlinie ab.
    const blend = Number.isFinite(r.recoveryTime) ? smooth((r.recoveryTime - .38) / .17) *
      (1 - smooth((r.recoveryTime - 1.78) / .2)) : 0;
    const y = support.lift * (1 - blend) - .07 * blend;
    a.holder.position.set(p.x, y, -p.z);
    const lean = clamp(steer * .14 - p.curve * .09, -.2, .2) * clamp(r.speed / R.maxSpeed, 0, 1);
    a.lean = support.deck || support.swimming ? 0 : THREE.MathUtils.damp(a.lean || 0, lean, 9, dt);
    a.holder.rotation.set(-(support.pitch || 0), aa + Math.PI, a.lean, 'YXZ');
  }

  // Adler, Eichhörnchen und Nüsse.
  const extras = { eagles: [], squirrels: [], nuts: [] };
  function nutMesh(i) { if (!extras.nuts[i]) { const m = prop('Nuss', 2.2); scene.add(m); extras.nuts[i] = m; } extras.nuts[i].visible = true; return extras.nuts[i]; }
  const bubbles = new Map();
  function bubble(text) {
    if (!bubbles.has(text)) {
      const tex = canvasTexture(256, 96, (c, w, h) => { c.fillStyle = '#ffedcd'; c.beginPath(); c.roundRect(8, 8, w - 16, h - 30, 18); c.fill(); c.beginPath(); c.moveTo(w / 2 - 14, h - 23); c.lineTo(w / 2, h - 4); c.lineTo(w / 2 + 8, h - 23); c.fill(); c.fillStyle = '#3f2820'; c.font = '800 38px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, w / 2, (h - 22) / 2 + 5); }, false);
      bubbles.set(text, new THREE.SpriteMaterial({ map: tex, depthTest: false }));
    }
    return bubbles.get(text);
  }
  const sprites = [];
  function speech(i, r, support) {
    if (r.hit !== 'nut' || !(r.impact > 0) || r.ghost) return;
    const en = document.documentElement.lang === 'en', early = r.impact > R.nutImpact - .65;
    if (!sprites[i]) { sprites[i] = new THREE.Sprite(); sprites[i].scale.set(1.7, .64, 1); sprites[i].renderOrder = 9; scene.add(sprites[i]); }
    const sp = sprites[i]; sp.material = bubble(early ? (en ? 'Ouch!' : 'Aua!') : (en ? 'Cut it out!' : 'Lass das!')); sp.visible = true;
    sp.position.copy(P(r.s, r.lane, support.lift + 2.1));
  }

  // ---- Kamera und Bild -------------------------------------------------
  let W = 0, H = 0, dpr = 1, lastFrame = -1, renderBend = 0;
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return false;
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    if (w !== W || h !== H || ratio !== dpr) { W = w; H = h; dpr = ratio; renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); }
    return true;
  }
  function frameCamera(g, space = 0) {
    // Etwas mehr Abstand und Höhe zeigen Kopf und Pfoten auch beim Absprung.
    const ride = !woodland || reduced.matches ? 0 : g.squirrelRide > 0
      ? smooth((R.squirrelRide - g.squirrelRide) / .64) : smooth((g.squirrelOff || 0) / R.squirrelOff);
    const side = .48 + .63 * ride;
    const crossing = R.featureAt(courseId, g.s);
    const riverView = crossing && (crossing.kind === 'hippoislands' || crossing.kind === 'crocford')
      ? smooth((g.s - crossing.at + 15)/11) * smooth((crossing.end + 7 - g.s)/7) : 0;
    const back = 5.3 + riverView * 1.35 + space * clamp(5.4 * H / W, 2.8, 8);
    const special = crossing, cam = R.track(g.s - back, g.lane * .9 + side, courseId);
    const ahead = R.track(g.s + 3, g.lane * .64 - side * .56, courseId);
    // Bei niedrigen Querformaten Platz für die Touchsteuerung lassen.
    let Y = 2.55 + ride * .27, pitch = .15 + ride * .032 + .05 * smooth((360 - H) / 140) * smooth(W / H - 1);
    Y += riverView * 1.48; pitch += riverView * .125;
    if (special?.kind === 'eagle') { Y += R.featureRise(special, g.s) * .88; if (g.s >= special.at - 6 && g.s <= special.end + 5) { const t = clamp((g.s - (special.at - 6)) / 6, 0, 1) * clamp((special.end + 5 - g.s) / 5, 0, 1); pitch += t * .047; Y += t * .38; } }
    const heading = Math.atan2(-(ahead.x - cam.x), ahead.z - cam.z);
    camera.position.set(cam.x, Y, -cam.z);
    camera.rotation.set(-pitch, heading, 0, 'YXZ');
    // Bildmitte bei 37 % der Höhe, Brennweite aus der Fenstergröße.
    const F = Math.max(H * .95, Math.min(W * .67, H * 1.52)), fullH = H * 1.26;
    camera.fov = 2 * Math.atan(fullH / 2 / F) * 180 / Math.PI; camera.aspect = W / fullH;
    camera.setViewOffset(W, fullH, 0, fullH / 2 - H * .37, W, H); camera.updateProjectionMatrix();
    const focus = P(g.s + 4, g.lane, 0);
    sun.target.position.copy(focus); sun.position.copy(focus).addScaledVector(sunDir, 30);
    ground.position.set(Math.round(camera.position.x / 4) * 4, 0, Math.round(camera.position.z / 4) * 4);
    const tex = ground.material.map; tex.offset.set(ground.position.x / 4, -ground.position.z / 4);
  }

  // Rückenpunkt in der Ruhepose einmal suchen. Danach nur diesen einen
  // Fellpunkt mit den animierten Knochen in Weltkoordinaten umrechnen.
  function backPoint(a) {
    a.holder.updateMatrixWorld(true);
    const { mesh, index, point } = a.seat;
    return mesh.getVertexPosition(index, point).applyMatrix4(mesh.matrixWorld);
  }
  const squirrelLook = R.createSquirrelLook(), headWorld = new THREE.Quaternion(), headAxis = new THREE.Vector3();
  function rider(e, o, frame, dt, group) {
    const r = o.r, a = o.actor;
    const departing = r.squirrelOff > 0;
    const entry = departing ? 1 : clamp((R.squirrelRide - r.squirrelRide) / .44, 0, 1);
    const exit = departing ? clamp(1 - r.squirrelOff / R.squirrelOff, 0, 1) : 0;
    const shot = r.nutTime > 0 ? clamp((R.nutAir - r.nutTime) / .29, 0, 1) : 0;
    const seated = smooth(entry) * (1 - smooth(exit));
    const jump = entry < 1 ? entry : exit;
    const sit = { Sitzen: { w: 1, t: fract(frame / 2) } };
    if (shot > 0 && shot < 1) pose(e, { Werfen: { w: 1, t: shot } }, dt);
    else if (jump > 0 && jump < 1) {
      const weight = Math.sin(Math.PI * jump);
      pose(e, { Sitzen: { ...sit.Sitzen, w: 1 - weight }, Springen: { w: weight, t: jump } }, dt);
    } else pose(e, sit, dt);
    const look = squirrelLook(r, group, frame, reduced.matches);
    // Auf dem Rücken in die nächste Wurfrichtung drehen. Kopf und Ohren
    // schauen voraus, bevor der Körper nachzieht; Sprung und Pfoten bleiben erhalten.
    const facing = look.yaw * seated + (1 - seated) * (departing ? -1.02 : 1.15);
    e.holder.rotation.set(0, a.holder.rotation.y + facing, 0);
    const head = e.lookHead || (e.lookHead = e.root.getObjectByName('head'));
    if (head) {
      (e.headBase ||= new THREE.Quaternion()).copy(head.quaternion);
      headAxis.set(0, 1, 0).applyQuaternion(head.getWorldQuaternion(headWorld).invert());
      head.rotateOnAxis(headAxis, look.head * seated);
    }
    const seat = backPoint(a);
    e.holder.position.set(0, 0, 0);
    e.holder.updateMatrixWorld(true);
    const feet = e.feet || (e.feet = [e.root.getObjectByName('footL'), e.root.getObjectByName('footR')]);
    const pivot = new THREE.Vector3().setFromMatrixPosition(feet[0].matrixWorld)
      .lerp(new THREE.Vector3().setFromMatrixPosition(feet[1].matrixWorld), .5);
    e.holder.position.copy(seat);
    if (entry < 1) {
      const spot = spotMarks.findLast(m => m.sp.s <= r.s + .05)?.sp;
      if (spot) e.holder.position.lerp(P(spot.s, spot.lane), 1 - smooth(entry));
    } else if (departing) {
      e.holder.position.lerp(P(r.s - 1.6 - r.speed * .28, r.lane + 1.28), smooth(exit));
    }
    e.holder.position.y += .68 * Math.sin(Math.PI * jump) - .025 * seated;
    e.holder.position.x -= pivot.x; e.holder.position.z -= pivot.z;
    o.rider = e;
  }

  // Ein einziges Instanzfeld für Tropfen, Schaum und flache Wellenbögen.
  // Nur die Rennuhr steuert die Flugbahn. Pause und Neuzeichnen erzeugen
  // keine weiteren Spritzer, Geister hinterlassen keine Spur.
  const poolsOfWater = [];
  const spray = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: .88, depthWrite: false }), 512);
  spray.frustumCulled = false; spray.renderOrder = 3; spray.count = 0; scene.add(spray);
  const bead = new THREE.Object3D(), foam = new THREE.Color('#f5ffff'), blue = new THREE.Color('#81deff');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function drop(x, y, z, width, height, depth, angle, color, tilt = 0) {
    if (spray.count >= spray.instanceMatrix.count) return;
    bead.position.set(x, y, z); bead.scale.set(width, height, depth);
    bead.rotation.set(0, angle, tilt, 'YXZ'); bead.updateMatrix();
    spray.setMatrixAt(spray.count, bead.matrix);
    spray.setColorAt(spray.count++, color);
  }
  function wetAt(h, s, lane) {
    return s >= h.at && s <= h.end && (R.crossingVisual(h.kind) || R.blocks(h, s, lane));
  }
  function waterTrail(a, r, h, clock) {
    const river = R.crossingVisual(h?.kind) && Number.isFinite(r.recoveryTime);
    const wet = river ? (r.recoveryTime >= .08 && r.recoveryTime < 1.94 ? h : null)
      : r.height < .04 && (!r.jumpTime || r.jumpTime < .16) && poolsOfWater.find(b => wetAt(b, r.s, r.lane));
    if (a.lastCourse !== built || clock < a.lastTime || clock - a.lastTime > .6 || Math.abs(r.s - a.lastS) > 10) {
      a.contact = null; a.waves = [];
    }
    a.lastCourse = built; a.lastTime = clock; a.lastS = r.s;
    if (wet && (!a.contact || clock >= a.nextWave && (r.speed > .2 || river))) {
      const big = !a.contact;
      const side = Math.floor(clock * 5.55) % 2 ? 1 : -1;
      const lane = r.lane + (big ? 0 : .18 * side);
      const at = R.track(r.s, lane, courseId);
      a.waves.push({ at, lane, s: r.s, h: wet, start: clock, big });
      a.nextWave = clock + (big ? .24 : .18);
    }
    a.contact = wet;
    while (a.waves.length && clock - a.waves[0].start > .88) a.waves.shift();
    for (const w of a.waves) {
      const t = clock - w.start, u = t / (w.big ? .88 : .49);
      if (u >= 1) continue;
      const power = w.big ? 1 : .44, radius = .14 + power * (1.55*u - .47*u*u);
      const count = w.big ? 26 : 12;
      for (let i = 0; i < count; i++) {
        const angle = TAU * i / count, dx = Math.cos(angle), dz = Math.sin(angle);
        const ds = -Math.sin(w.at.a) * dx - Math.cos(w.at.a) * dz;
        const dl = Math.cos(w.at.a) * dx - Math.sin(w.at.a) * dz;
        if (wetAt(w.h, w.s + ds*radius, w.lane + dl*radius)) {
          drop(w.at.x + dx*radius, .052, -w.at.z + dz*radius, .015 + .038*(1-u), .012,
            radius * 4.2 / count * (1-u*u), -angle, i % 4 ? foam : blue);
        }
        if (reduced.matches || !w.big && i % 2) continue;
        // Unterschiedliche Abwurfwinkel, Schwerkraft und Wiedereintritt.
        const seed = (i * .618034 + .12) % 1;
        // Kurze Fontänen am Rand des Einschlags fallen in sich zusammen.
        if (w.big && t < .32) {
          const crest = Math.sin(t * Math.PI / .32);
          const height = crest * (.06 + .18 * seed), rim = radius + .15;
          drop(w.at.x + dx*rim, .045 + height, -w.at.z + dz*rim, .055*crest,
            height * 1.22, .09*crest, -angle, i % 3 ? blue : foam, -.38 - .41*seed);
        }
        const flight = (.41 + .38 * seed) * power;
        const f = t / flight;
        if (f >= 1) continue;
        const distance = .13 + t * (1.35 + (i*7 % 11)*.19);
        const y = .065 + 7.6 * t * (flight - t);
        const size = (.021 + .029 * seed) * (1 - .52 * f) * Math.sqrt(power);
        drop(w.at.x + dx*distance, y, -w.at.z + dz*distance, size, size*(1+1.6*Math.abs(1-2*f)),
          size, -angle, i % 3 ? blue : foam, (f - .5) * 1.45);
      }
    }
  }

  const eagleFlight = R.createEagleFlight();
  let eagleCourse = '', eagleDistance = 0;
  let loadedOnce = false;
  function draw(g, frame, steer = 0, id = 'fox', rivals = []) {
    if (!resize()) return;
    build(g);
    const dt = lastFrame < 0 ? 0 : clamp(frame - lastFrame, 0, .1); lastFrame = frame;
    const clock = g.time, special = R.featureAt(courseId, g.s);
    for (const list of Object.values(pools)) for (const a of list) { a.used = false; a.holder.visible = false; }
    for (const a of [...extras.eagles, ...extras.squirrels]) if (a) a.holder.visible = false;
    for (const e of [...extras.nuts, ...sprites]) if (e) e.visible = false;
    if (courseId !== eagleCourse || g.s < eagleDistance - R.total / 2) eagleFlight(null, frame, []);
    eagleCourse = courseId; eagleDistance = g.s;
    const runners = [{ r: g, id, steer, me: true }, ...rivals.filter(r => r && !r.left && !r.done && Math.abs(R.relative(g.s, r.s, courseId)) < 90).map(r => ({ r, id: r.animal || 'fox', steer: 0 }))];
    const formation = R.eagleFormation(special, runners.map(o => o.r));
    want(id);
    spray.count = 0;
    runners.forEach((o, i) => {
      if (!models[o.id]) { want(o.id); return; }
      const a = actor(o.id, !!o.r.ghost), h = R.featureAt(courseId, o.r.s), support = landing(h, o.r, clock);
      const lane = formation.get(o.r);
      const visibleRacer = lane == null ? o.r : { ...o.r, lane };
      placeRunner(a, visibleRacer, (support.turn || support.climbing) ? 0 : o.steer, support, dt);
      animalPose(a, o.r, frame, dt, support);
      clearWater(a, o.r, h, clock);
      if (!a.ghost) waterTrail(a, o.r, h, clock);
      speech(i, o.r, support);
      o.support = support; o.actor = a;
    });
    spray.visible = spray.count > 0;
    if (spray.visible) { spray.instanceMatrix.needsUpdate = true; spray.instanceColor.needsUpdate = true; }
    // Adler bleiben nach der Landung sichtbar und fliegen zurück in ihre Warteschleife.
    if (special?.kind === 'eagle') {
      const carrying = runners.filter(o => !o.r.ghost && o.r.s > special.gate + .025 && o.r.s < special.end + .85)
        .map(o => ({ key: o.r.id ?? (o.me ? 'local' : o.r), s: o.r.s, lane: formation.get(o.r) ?? o.r.lane,
          y: R.featureRise(special, o.r.s) + EAGLE_LIFT * ((SIZE[o.id] || 1.3) / 1.3) }));
      const birds = eagleFlight(special, frame, carrying);
      if (special.end >= g.s - 58 && special.at <= g.s + 94) {
        if (!models.eagle) want('eagle');
        else birds.forEach((b, i) => {
          const e = extras.eagles[i] || (extras.eagles[i] = (() => { const a = makeActor('eagle', false); scene.add(a.holder); return a; })());
          e.holder.visible = true; place(e.holder, b.s, b.lane, b.y, b.yaw);
          e.holder.rotateZ(b.bank);
          pose(e, b.carry ? { Tragen: { w: 1, t: fract(frame * 1.4) } } : { Fliegen: { w: 1, t: fract(frame * 1.1 + b.offset) } }, dt);
        });
      }
    } else eagleFlight(null, frame, []);
    // Eichhörnchen: warten am Weg, reiten mit und werfen Nüsse.
    if (woodland) {
      if (!models.squirrel) want('squirrel');
      else {
        let k = 0;
        const sq = () => extras.squirrels[k] || (extras.squirrels[k] = (() => { const a = makeActor('squirrel', false); scene.add(a.holder); return a; })());
        for (const { sp, nut } of spotMarks) {
          nut.visible = sp.s >= g.s;
          nut.position.y = 1.55 + .1 * Math.sin(frame * 4 + sp.s); nut.rotation.y = frame * 2;
          if (sp.s <= g.s || sp.s > g.s + 58) continue;
          const e = sq(); k++; e.holder.visible = true; place(e.holder, sp.s, sp.lane, 0, 2.2 + .2 * Math.sin(frame * 2 + sp.s));
          pose(e, { Sitzen: { w: 1, t: fract((frame + sp.s) / 2) } }, dt);
        }
        const group = runners.map(o => o.r);
        for (const o of runners) {
          const r = o.r; if (!(r.squirrelRide > 0 || r.squirrelOff > 0) || r.ghost || !o.actor) continue;
          const e = sq(); k++; e.holder.visible = true;
          rider(e, o, frame, dt, group);
        }
        let n = 0;
        for (const o of runners) {
          const r = o.r; if (!(r.nutTime > 0)) continue;
          const target = runners.find(x => x.r !== r && x.r.id === r.nutTarget); if (!target) continue;
          const t = clamp(1 - r.nutTime / R.nutAir, 0, 1), m = nutMesh(n++);
          // Erst nach dem Ausholen fliegt die Nuss von der Pfote zum Ziel.
          const hand = o.rider?.root.getObjectByName('handR');
          const origin = hand ? hand.getWorldPosition(new THREE.Vector3()) : P(r.s, r.lane, 1.28);
          const flight = clamp((t - .22) / .78, 0, 1);
          m.position.copy(origin).lerp(P(target.r.s, r.nutLane ?? target.r.lane, .86), flight);
          m.position.y += 6.4 * flight * (1 - flight); m.rotation.x = frame * 9;
        }
      }
    }
    // Floß und Fähre fahren mit der Rennuhr.
    for (const move of wildlife) move(special, clock);
    if (decks.length && special) {
      const ferry = special.kind === 'ferry';
      decks.forEach((m, i) => { const d = ferry ? R.ferryPose(special, clock) : R.raftPose(special, clock, i); place(m, d.s, d.lane, d.y); });
    }
    for (const st of stars) { const seen = g.seen?.has(st.userData.key) || (special && st.userData.s >= special.at && st.userData.s <= special.end) || Math.abs(st.userData.s - g.s) > 95; st.visible = !seen; if (!seen) { st.position.y = .3 + Math.sin(frame * 3 + st.userData.s) * .12; st.rotation.y = headingAt(st.userData.s) + .5 * Math.sin(frame * 2.2 + st.userData.s); } }
    const near = Math.floor(g.s / 40);
    for (const m of propChunks) m.visible = m.userData.chunk >= near - 1 && m.userData.chunk <= near + 3 || !R.course(courseId).open && (m.userData.chunk - near + 10) % 10 <= 4;
    mats.water.map.offset.y = -frame * .05; mats.water.map.offset.x = Math.sin(frame * .4) * .03;
    const view = R.eagleCameraView(formation, g);
    frameCamera(view.lane === g.lane ? g : { ...g, lane: view.lane }, view.space);
    if (previewWanted) renderPreview();
    renderer.render(scene, camera);
    if (!loadedOnce && models[id]) { loadedOnce = true; draw.onReady?.(); }
  }

  // ---- Vorschau im Startfenster -----------------------------------------
  // Kein zweiter WebGL-Kontext: Die Vorschau wird kurz in dasselbe Bild gezeichnet und herauskopiert.
  let previewWanted = null, previewTarget = null;
  const previewScene = new THREE.Scene(), previewCam = new THREE.PerspectiveCamera(26, 1, .1, 30);
  previewScene.add(new THREE.HemisphereLight('#fff4d6', '#3a5a40', 2.2)); const pl = new THREE.DirectionalLight('#fff0c8', 1.8); pl.position.set(2, 3, 2); previewScene.add(pl);
  previewScene.background = new THREE.Color('#21392a');
  const previewActors = {};
  function renderPreview() {
    const id = previewWanted, target = previewTarget; if (!models[id] || !target) return;
    previewWanted = null;
    const w = target.clientWidth, h = target.clientHeight; if (!w || !h) return;
    for (const a of Object.values(previewActors)) a.holder.visible = false;
    const a = previewActors[id] || (previewActors[id] = (() => { const x = makeActor(id, false); previewScene.add(x.holder); return x; })());
    a.holder.visible = true; a.holder.rotation.y = R.savannaAnimals.includes(id) ? .92 : 1.15 + Math.PI / 2; pose(a, { Idle: { w: 1, t: .2 } }, 1);
    const box3 = new THREE.Box3().setFromObject(a.root), c = box3.getCenter(new THREE.Vector3()), size = box3.getSize(new THREE.Vector3());
    previewCam.aspect = w / h; const tan = Math.tan(previewCam.fov * Math.PI / 360), dist = 1.05 * Math.max(size.y / (2 * tan), Math.max(size.x, size.z) / (2 * tan * previewCam.aspect)) + size.z * .5;
    previewCam.position.set(c.x, c.y + dist * .12, c.z + dist); previewCam.lookAt(c); previewCam.updateProjectionMatrix();
    const pw = Math.min(W, w), ph = Math.min(H, h);
    renderer.setScissorTest(true); renderer.setScissor(0, 0, pw, ph); renderer.setViewport(0, 0, pw, ph);
    renderer.render(previewScene, previewCam);
    const ctx = target.getContext('2d'), ratio = renderer.getPixelRatio();
    target.width = Math.round(w * ratio); target.height = Math.round(h * ratio);
    ctx.drawImage(canvas, 0, canvas.height - Math.round(ph * ratio), Math.round(pw * ratio), Math.round(ph * ratio), 0, 0, target.width, target.height);
    renderer.setScissorTest(false); renderer.setViewport(0, 0, W, H);
  }
  let lastPreview = null;
  draw.preview = (id, target) => { previewWanted = lastPreview = id; previewTarget = target; want(id); };
  onLoad = () => { if (previewTarget && !previewWanted) previewWanted = lastPreview; };
  draw.dispose = () => { renderer.dispose(); };
  return draw;
}
