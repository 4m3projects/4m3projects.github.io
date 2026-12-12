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
const FILES = { fox: 'fuchs', hare: 'hase', dog: 'hund', cat: 'katze', wildcat: 'wildkatze', deer: 'reh', boar: 'wildschwein', squirrel: 'eichhoernchen', eagle: 'adler' };
// Größe im Spiel: Die Tiere sind gleich schnell, sollen aber gut zu sehen sein.
const SIZE = { fox: 1.32, hare: 1.5, dog: 1.25, cat: 1.5, wildcat: 1.38, deer: 1.12, boar: 1.25, squirrel: 1.15, eagle: 2.3 };
const EAGLE_LIFT = 1.55;
// Schrittlänge der Laufanimation in Spieleinheiten von g.stride.
const GAIT = { fox: 1.25, hare: 1.6, dog: 1.35, cat: 1.4, wildcat: 1.35, deer: 1.55, boar: 1.15 };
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

  const dirtTex = canvasTexture(128, 256, (c, w, h) => {
    speckle(c, w, h, '#b88d55', ['#a97f4b', '#c69c62', '#9c7444', '#d0a86e', '#8f6a3e'], 900, 3);
    c.fillStyle = '#9c754555'; c.fillRect(w * .12, 0, w * .05, h); c.fillRect(w * .83, 0, w * .05, h);
  });
  const vergeTex = canvasTexture(64, 128, (c, w, h) => speckle(c, w, h, '#7b6c45', ['#6c5f3c', '#8a7a4f', '#5e6a35', '#71803f'], 400, 5));
  const waterTex = canvasTexture(128, 128, (c, w, h) => {
    c.fillStyle = '#2e7d93'; c.fillRect(0, 0, w, h); const r = rng(11);
    for (let i = 0; i < 70; i++) { c.strokeStyle = i % 3 ? '#5aa7b866' : '#c6ece899'; c.lineWidth = 1.5; const x = r() * w, y = r() * h, l = 8 + r() * 18; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y - 3, x + l, y); c.stroke(); }
  });
  const mats = {
    road: new THREE.MeshLambertMaterial({ map: dirtTex }),
    verge: new THREE.MeshLambertMaterial({ map: vergeTex }),
    water: new THREE.MeshPhongMaterial({ map: waterTex, shininess: 70, specular: '#d8f4ff', transparent: true, opacity: .93 }),
    bank: new THREE.MeshLambertMaterial({ color: '#4d5a3c' }),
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
  let built = '', courseId = 'oval', woodland = false, decks = [], stars = [], gates = [], featureMeshes = null, propChunks = [], spotMarks = [];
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
  function water(h) {
    const step = .5;
    courseGroup.add(ribbon(h.at - .1, h.end + .1, step, s => { const [l, r] = R.edges(h, s); return [l - .35, r + .35, .012]; }, mats.bank, .25));
    courseGroup.add(ribbon(h.at, h.end, step, s => { const [l, r] = R.edges(h, s); return [l, r, .03]; }, mats.water, .22, 4));
  }
  function river(h, from, to) {
    courseGroup.add(ribbon(from - .25, to + .25, .5, () => [-38, 38, .012], mats.bank, .25));
    const w = ribbon(from, to, .5, () => [-38, 38, .03], mats.water, .22, 4); courseGroup.add(w);
    for (let i = 0; i < 26; i++) { const side = i % 2 ? 1 : -1, s = i % 4 < 2 ? from - .4 : to + .4; const reed = prop('Schilf', 1.3); place(reed, s + (i * .37 % 1.2) * (s < from ? -1 : 1), side * (R.width + 1.2 + (i * 1.7) % 9), 0, i); courseGroup.add(reed); }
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

  // Waldteile neben dem Weg: nie auf einer Stelle der Strecke, auch wo sich der Weg später wieder nähert.
  function scenery(id, from, to) {
    const open = R.course(id).open, r = rng(482913 + id.length * 977), grid = new Map(), cell = 6, key = (x, z) => Math.floor(x / cell) + ',' + Math.floor(z / cell);
    for (let s = from - 10; s <= to + 10; s += 1) { const p = R.track(s, 0, id), k = key(p.x, p.z); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(p); }
    const free = (x, z, need) => { const cx = Math.floor(x / cell), cz = Math.floor(z / cell); for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) for (const p of grid.get((cx + i) + ',' + (cz + j)) || []) if ((p.x - x) ** 2 + (p.z - z) ** 2 < need * need) return false; return true; };
    const hazards = R.course(id).hazards, laps = open ? 5 : 1;
    const wet = (s, lane) => { for (let n = 0; n < laps; n++) for (const h of hazards) { const at = h.at + n * R.total; if (h.kind !== 'log' && s > at - 2 && s < at + h.span + 2.5 && (h.kind === 'ferry' || h.kind === 'rafts' || h.kind === 'eagle' || (lane > h.left - 1.5 && lane < h.right + 1.5))) return true; } return false; };
    const trees = id === 'squirrels' ? ['Herbstbaum_1', 'Herbstbaum_2', 'Herbstbaum_1', 'Laubbaum_3', 'Tanne_2'] : id === 'ridge' || id === 'eagle' ? ['Tanne_1', 'Tanne_2', 'Laubbaum_1', 'Tanne_1', 'Laubbaum_2'] : ['Laubbaum_1', 'Laubbaum_2', 'Laubbaum_3', 'Tanne_1', 'Tanne_2', 'Laubbaum_2'];
    const small = ['Gras', 'Gras', 'Gras', 'Blumen_gelb', 'Blumen_weiss', 'Blumen_rosa', 'Blumen_lila', 'Pilz', 'Gras'];
    const mid = ['Busch_1', 'Busch_2', 'Stein_1', 'Busch_1', 'Baumstumpf', 'Stein_2', 'Busch_2'];
    const list = [];
    for (let s = from; s < to; s += 1.25) for (const side of [-1, 1]) {
      const roll = r(); let name, off, scale, need;
      if (roll < .5) { name = small[Math.floor(r() * small.length)]; off = R.width + 1 + r() * 5; scale = .8 + r() * .5; need = R.width + .7; }
      else if (roll < .7) { name = mid[Math.floor(r() * mid.length)]; off = R.width + 2.2 + r() * 9; scale = 1.1 + r() * .8; need = R.width + 1.8; }
      else if (roll < .97) { name = trees[Math.floor(r() * trees.length)]; off = R.width + 4.2 + r() * r() * 36; scale = 1.35 + r() * .75; need = R.width + 3.6; }
      else continue;
      const lane = side * off, p = R.track(s + r(), lane, id);
      if (wet(s, lane) || !free(p.x, p.z, need)) continue;
      list.push({ name, s, x: p.x, z: p.z, scale, yaw: r() * TAU });
    }
    // Schilf an Teichen und Gräben.
    for (let n = 0; n < laps; n++) for (const h of hazards) if (h.kind === 'pond' || h.kind === 'ditch') {
      const at = h.at + n * R.total;
      for (let k = 0; k < 14; k++) { const s = at + r() * h.span, [l, rr] = R.edges({ ...h, at, end: at + h.span }, s), lane = r() < .5 ? l - .3 - r() * .5 : rr + .3 + r() * .5; if (Math.abs(lane) < R.width + .2) continue; const p = R.track(s, lane, id); list.push({ name: 'Schilf', s, x: p.x, z: p.z, scale: 1.2 + r() * .5, yaw: r() * TAU }); }
    }
    // In Abschnitte von 40 Einheiten teilen: so zeichnet three.js nur, was vor der Kamera steht.
    const chunks = new Map(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
    for (const it of list) { const c = Math.floor(it.s / 40), k = c + ':' + it.name; if (!chunks.has(k)) chunks.set(k, { c, name: it.name, items: [] }); chunks.get(k).items.push(it); }
    for (const { c, name, items } of chunks.values()) {
      const p = props[name], m = new THREE.InstancedMesh(p.geometry, p.material, items.length);
      items.forEach((it, i) => { q.setFromAxisAngle(up, it.yaw); m.setMatrixAt(i, m4.compose(new THREE.Vector3(it.x, 0, -it.z), q, new THREE.Vector3(it.scale, it.scale, it.scale))); });
      m.castShadow = /baum|Tanne|Busch|Stein|stumpf/.test(name); m.receiveShadow = true; m.computeBoundingSphere();
      m.userData.chunk = c; courseGroup.add(m); propChunks.push(m);
    }
  }

  function build(g) {
    const key = g.course + ':' + g.laps + ':' + document.documentElement.lang;
    if (key === built) return; built = key; courseId = g.course || 'oval';
    const c = R.course(courseId), open = !!c.open; woodland = courseId === 'squirrels';
    for (const o of [...courseGroup.children]) { courseGroup.remove(o); o.traverse(x => { if (x.geometry && !Object.values(props).some(p => p.geometry === x.geometry)) x.geometry.dispose(); }); }
    decks = []; stars = []; gates = []; propChunks = []; spotMarks = [];
    scene.background = woodland ? skies.autumn : skies.wood; scene.fog.color.copy(woodland ? fogColor.autumn : fogColor.wood);
    ground.material.map = woodland ? autumnGrass : grassTex; ground.material.needsUpdate = true;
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
        else { river(f, f.at, f.end); bank(f); }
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
    scenery(courseId, from, to);
    // Floß und Fähre: eigene Teile, die draw() jedes Bild verschiebt.
    if (c.feature === 'ferry') { const m = prop('Faehre', 3.0, .55, 2.05); courseGroup.add(m); decks.push(m); }
    if (c.feature === 'rafts') for (let i = 0; i < 3; i++) { const m = prop('Floss', 1.4, 1.1, 2.69); courseGroup.add(m); decks.push(m); }
  }

  // ---- Tiere -----------------------------------------------------------
  const models = {}, pools = {}, wanted = new Set();
  function want(id) {
    if (models[id] || wanted.has(id)) return; wanted.add(id);
    const version = id in GAIT ? '?v=2' : '';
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
    return { id, ghost, holder, root, mixer, actions, weights: {}, used: false, shadow: null };
  }
  function actor(id, ghost) {
    const key = id + (ghost ? ':g' : ''), list = pools[key] || (pools[key] = []);
    let a = list.find(x => !x.used);
    if (!a) { a = makeActor(id, ghost); list.push(a); scene.add(a.holder); }
    a.used = true; a.holder.visible = true; return a;
  }
  // Animation: Zeit und Gewichte jedes Bild selbst setzen, damit die Beine zum Weg passen.
  function pose(a, want, dt) {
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
    const v = clamp(r.speed / R.maxSpeed, 0, 1), cycle = fract(r.stride / (GAIT[a.id] || 1.3)), want = {};
    if (r.jumpTime > 0) want.Springen = { w: 1, t: clamp(1 - r.jumpTime / R.jumpDuration, 0, .999) };
    else if (support.swimming) want.Schwimmen = { w: 1, t: fract(frame * .9) };
    else if (r.speed > .1 || support.climbing) { const run = smooth((v - .25) / .3); want.Rennen = { w: run, t: cycle }; want.Laufen = { w: 1 - run, t: fract(r.stride / (GAIT[a.id] || 1.3) * .5) }; }
    else want.Idle = { w: 1, t: fract(frame / 2) };
    if (r.hit === 'nut' && r.impact > 0) { delete want.Rennen; delete want.Laufen; delete want.Idle; want.Schuetteln = { w: 1, t: clamp(1 - r.impact / R.nutImpact, 0, .999) }; }
    pose(a, want, dt);
  }
  function landing(h, g, clock) {
    const rescue = R.raftRescuePose(h, g), rise = R.crossingSurface(h, g.s);
    const board = h?.kind === 'rafts' && Number.isFinite(g.boardTime) ? clamp(g.boardTime / R.raftBoardTime, 0, 1) : null;
    const float = rescue?.p < 2.33 ? null : R.platformAt(h, g.s, g.lane, clock);
    const slope = h?.kind === 'eagle' && g.s >= h.at && g.s <= h.gate && !g.jumpTime;
    if (rescue) return { lift: rescue.lift, turn: rescue.turn || 0, swimming: rescue.swimming, climbing: rescue.climbing, pitch: rescue.climbing ? .42 * Math.sin(rescue.climb * Math.PI) : 0 };
    if (board != null) { const ds = [0, 1, 2].map(i => R.raftPose(h, clock, i)), deck = ds.reduce((b, d) => Math.abs(g.s - d.s) < Math.abs(g.s - b.s) ? d : b); return { lift: deck.y + .12 * Math.sin(Math.PI * board), climbing: true, pitch: .13 * Math.sin(Math.PI * board), turn: 0 }; }
    if (float && h?.kind === 'ferry' && g.jumpTime > 0) return { lift: g.height + float.y, turn: 0, pitch: 0 };
    let pitch = 0;
    if (slope) pitch = Math.atan2(R.featureRise(h, Math.min(h.gate, g.s + .7)) - R.featureRise(h, Math.max(h.at, g.s - .7)), 1.4);
    return { lift: g.height + rise, turn: 0, pitch };
  }
  function nutTurn(g) {
    if (g.hit !== 'nut' || !(g.impact > 0) || g.ghost) return 0;
    const e = clamp(R.nutImpact - g.impact, 0, R.nutImpact); return 2.58 * smooth(e / .24) * smooth(g.impact / .28);
  }
  function placeRunner(a, r, steer, support) {
    const p = R.track(r.s, r.lane, courseId), aa = p.a - steer * .17 + (support.turn || 0) + nutTurn(r);
    a.holder.position.set(p.x, support.lift, -p.z);
    a.holder.rotation.set(-(support.pitch || 0), aa + Math.PI, 0, 'YXZ');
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
  function frameCamera(g) {
    // Etwas mehr Abstand und Höhe zeigen Kopf und Pfoten auch beim Absprung.
    const special = R.featureAt(courseId, g.s), cam = R.track(g.s - 5.3, g.lane * .9, courseId), ahead = R.track(g.s + 3, g.lane * .64, courseId);
    // Bei niedrigen Querformaten Platz für die Touchsteuerung lassen.
    let Y = 2.55, pitch = .15 + .05 * smooth((360 - H) / 140) * smooth(W / H - 1);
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

  let loadedOnce = false;
  function draw(g, frame, steer = 0, id = 'fox', rivals = []) {
    if (!resize()) return;
    build(g);
    const dt = lastFrame < 0 ? 0 : clamp(frame - lastFrame, 0, .1); lastFrame = frame;
    const clock = g.time, special = R.featureAt(courseId, g.s);
    for (const list of Object.values(pools)) for (const a of list) { a.used = false; a.holder.visible = false; }
    for (const e of [...extras.eagles, ...extras.squirrels, ...extras.nuts, ...sprites]) if (e) e.visible = false;
    const runners = [{ r: g, id, steer, me: true }, ...rivals.filter(r => r && !r.left && !r.done && Math.abs(R.relative(g.s, r.s, courseId)) < 90).map(r => ({ r, id: r.animal || 'fox', steer: 0 }))];
    want(id);
    runners.forEach((o, i) => {
      if (!models[o.id]) { want(o.id); return; }
      const a = actor(o.id, !!o.r.ghost), h = R.featureAt(courseId, o.r.s), support = landing(h, o.r, clock);
      placeRunner(a, o.r, (support.turn || support.climbing) ? 0 : o.steer, support);
      animalPose(a, o.r, frame, dt, support);
      speech(i, o.r, support);
      o.support = support; o.actor = a;
    });
    // Adler: trägt jedes Tier über den Fluss, sonst kreist einer über der Rampe.
    if (special?.kind === 'eagle' && special.end >= g.s - 10 && special.at <= g.s + 94) {
      if (!models.eagle) want('eagle');
      else {
        const riders = runners.filter(o => !o.r.ghost && o.r.s > special.gate + .08 && o.r.s < special.end);
        const birds = riders.length ? riders.map((o, i) => ({ s: o.r.s + .1, lane: o.r.lane, y: R.featureRise(special, o.r.s) + EAGLE_LIFT * (SIZE[o.id] / 1.3), carry: true })) : [{ s: special.gate + 4 + Math.sin(frame * .85) * 3.3, lane: Math.sin(frame * 1.17) * 3.15, y: 4.7 + Math.sin(frame * 1.85) * .35 }];
        birds.forEach((b, i) => {
          const e = extras.eagles[i] || (extras.eagles[i] = (() => { const a = makeActor('eagle', false); scene.add(a.holder); return a; })());
          e.holder.visible = true; place(e.holder, b.s, b.lane, b.y);
          pose(e, b.carry ? { Tragen: { w: 1, t: fract(frame * 1.4) } } : { Fliegen: { w: 1, t: fract(frame * 1.1) } }, dt);
        });
      }
    }
    // Eichhörnchen: warten am Weg, reiten mit und werfen Nüsse.
    if (woodland) {
      if (!models.squirrel) want('squirrel');
      else {
        let k = 0;
        const sq = () => extras.squirrels[k] || (extras.squirrels[k] = (() => { const a = makeActor('squirrel', false); scene.add(a.holder); return a; })());
        for (const { sp, nut } of spotMarks) {
          nut.position.y = 1.55 + .1 * Math.sin(frame * 4 + sp.s); nut.rotation.y = frame * 2;
          if (sp.s < g.s - .3 || sp.s > g.s + 58) continue;
          const e = sq(); k++; e.holder.visible = true; place(e.holder, sp.s, sp.lane, 0, 2.2 + .2 * Math.sin(frame * 2 + sp.s));
          pose(e, { Sitzen: { w: 1, t: fract((frame + sp.s) / 2) } }, dt);
        }
        for (const o of runners) {
          const r = o.r; if (!(r.squirrelRide > 0 || r.squirrelOff > 0) || r.ghost || !o.actor) continue;
          const e = sq(); k++; e.holder.visible = true;
          const exit = r.squirrelOff > 0 ? clamp(1 - r.squirrelOff / R.squirrelOff, 0, 1) : null;
          const entry = r.squirrelRide > 0 ? clamp((R.squirrelRide - r.squirrelRide) / .44, 0, 1) : 1;
          const back = o.support.lift + .78 * SIZE[o.id] / 1.3;
          let s = r.s - .15, lane = r.lane, y = back;
          if (exit !== null) { s -= exit * (1.2 + r.speed * .2); lane += exit * .9; y = back * (1 - exit) + Math.sin(Math.PI * exit) * .6; }
          else if (entry < 1) { s += (1 - entry) * .8; y = back * entry + Math.sin(Math.PI * entry) * .5; }
          place(e.holder, s, lane, y, .1);
          const throwing = r.nutTime > 0 ? clamp((R.nutAir - r.nutTime) / .28, 0, 1) : 0;
          pose(e, throwing > 0 && throwing < 1 ? { Werfen: { w: 1, t: throwing * .999 } } : { Sitzen: { w: 1, t: fract(frame / 2) } }, dt);
        }
        let n = 0;
        for (const o of runners) {
          const r = o.r; if (!(r.nutTime > 0)) continue;
          const target = runners.find(x => x.r !== r && x.r.id === r.nutTarget); if (!target) continue;
          const t = clamp(1 - r.nutTime / R.nutAir, 0, 1), m = nutMesh(n++);
          m.position.copy(P(r.s + (target.r.s - r.s) * t, r.lane + ((r.nutLane ?? target.r.lane) - r.lane) * t, 1.28 + Math.sin(Math.PI * t) * 2)); m.rotation.x = frame * 9;
        }
      }
    }
    // Floß und Fähre fahren mit der Rennuhr.
    if (decks.length && special) {
      const ferry = special.kind === 'ferry';
      decks.forEach((m, i) => { const d = ferry ? R.ferryPose(special, clock) : R.raftPose(special, clock, i); place(m, d.s, d.lane, d.y - (ferry ? .43 : .35) + .02 * Math.sin(clock * 2 + i)); });
    }
    for (const st of stars) { const seen = g.seen?.has(st.userData.key) || (special && st.userData.s >= special.at && st.userData.s <= special.end) || Math.abs(st.userData.s - g.s) > 95; st.visible = !seen; if (!seen) { st.position.y = .3 + Math.sin(frame * 3 + st.userData.s) * .12; st.rotation.y = headingAt(st.userData.s) + .5 * Math.sin(frame * 2.2 + st.userData.s); } }
    const near = Math.floor(g.s / 40);
    for (const m of propChunks) m.visible = m.userData.chunk >= near - 1 && m.userData.chunk <= near + 3 || !R.course(courseId).open && (m.userData.chunk - near + 10) % 10 <= 4;
    mats.water.map.offset.y = -frame * .05; mats.water.map.offset.x = Math.sin(frame * .4) * .03;
    frameCamera(g);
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
    a.holder.visible = true; a.holder.rotation.y = 1.15 + Math.PI / 2; pose(a, { Idle: { w: 1, t: .2 } }, 1);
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
