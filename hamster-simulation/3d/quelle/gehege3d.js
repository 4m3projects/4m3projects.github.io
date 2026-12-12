// Hamsterheim 4M3 · echte 3D-Ansicht des eingerichteten Geheges (three.js).
// Wird von habitat.js erst geladen, wenn jemand die 3D-Ansicht öffnet.
// Welt in Zentimetern: x = Gehegelänge, z = Tiefe (+z vorn, zur Kamera), y = Höhe.
// Die Bewegung des Hamsters (Wege, Haus, Laufrad, Sandbad) bestimmt weiterhin habitat.js;
// diese Datei zeigt sie nur in 3D und wählt passende Animationen.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { clone as klonSkelett } from 'three/addons/utils/SkeletonUtils.js';
import { einrichtung, material, textur } from './objekte.js';
import { sandPose, sandGelenke, sandZurueck, sandAnwenden } from './sandbad.js';

const basis = new URL('./', import.meta.url);
// Körperlänge von der Nase bis zum Schwanz in cm
const LAENGE = { gold: 16, dsungare: 9, robo: 6.5 };
const FELL = { gold: 'gold', dsungare: 'dsungare', robo: 'robo' };
const MODELL_LAENGE = 1.2; // Länge des Modells in Modelleinheiten (siehe 3d4m3/hamster/README.md)
const sand = id => id.startsWith('sand');
const eingesenkt = id => id === 'house' || sand(id) || id === 'digbox';
const direkteUnterlage = id => ['wheel','cork','ceramic','slate'].includes(id);

let modell = null;
const felle = new Map();
function ladeModell() {
  modell ??= new GLTFLoader().loadAsync(new URL('hamster.glb', basis).href);
  return modell;
}
function ladeFell(art) {
  if (!felle.has(art)) felle.set(art, new THREE.TextureLoader().loadAsync(new URL(`fell/${FELL[art]}.webp`, basis).href).then(t => {
    t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; return t;
  }));
  return felle.get(art);
}
export function webglMoeglich() {
  try { const c = document.createElement('canvas'); return Boolean(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}

export async function start(container, habitat, { editor = false } = {}) {
  if (!webglMoeglich()) throw new Error('WebGL fehlt');
  const renderer = new THREE.WebGLRenderer({ antialias: devicePixelRatio < 2, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = .92;
  renderer.domElement.tabIndex = 0;
  renderer.domElement.setAttribute('aria-label',editor
    ? '3D-Bauplan: Pfeiltasten verschieben den Blick. Beim Platzieren: Pfeiltasten bewegen das Teil, Enter legt es ab.'
    : '3D-Gehege: Pfeiltasten verschieben die Ansicht.');
  container.append(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const raum = new RoomEnvironment(), umgebung = pmrem.fromScene(raum, .04);
  scene.environment = umgebung.texture;
  raum.dispose();
  scene.environmentIntensity = .45;
  pmrem.dispose();
  scene.add(new THREE.HemisphereLight('#fff4dc', '#3c5a4b', 1.3));
  const sonne = new THREE.DirectionalLight('#fff1d6', 2.2);
  sonne.castShadow = true;
  sonne.shadow.mapSize.set(1024, 1024);
  sonne.shadow.bias = -.0004;
  sonne.shadow.normalBias = .4;
  scene.add(sonne, sonne.target);

  const camera = new THREE.PerspectiveCamera(34, 1, 2, 2000);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enablePan = true;
  controls.zoomToCursor = true;
  controls.touches.TWO = THREE.TOUCH.DOLLY_PAN;
  controls.keyPanSpeed = 12;
  if (!editor) controls.listenToKeyEvents(renderer.domElement);
  function panMode(nurSchieben) {
    controls.mouseButtons.LEFT = nurSchieben ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE;
    controls.touches.ONE = nurSchieben ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE;
    container.dataset.pan=String(nurSchieben);
  }
  controls.enableDamping = true;
  controls.dampingFactor = .12;
  controls.minPolarAngle = .15;
  controls.maxPolarAngle = 1.45;
  controls.rotateSpeed = .7;

  let welt = null, figur = null, frame = 0, letzte = 0, drehung = null;
  const reduzierteBewegung = matchMedia('(prefers-reduced-motion: reduce)');

  function groesse() {
    const w = container.clientWidth || 1, h = container.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  let selbstGedreht = false;
  controls.addEventListener('start', () => { selbstGedreht = true; drehung = null; });
  renderer.domElement.addEventListener('keydown', e => {
    if(editor||e.altKey||e.ctrlKey||e.metaKey)return;
    const keys = { '+':'zoom-in', '=':'zoom-in', '-':'zoom-out', '−':'zoom-out', '[':'turn-left', ']':'turn-right' };
    const cmd=keys[e.key];
    if(cmd){e.preventDefault();step(cmd);}
    else if(e.key.startsWith('Arrow')) selbstGedreht=true;
  });
  const beobachter = new ResizeObserver(() => { groesse(); if (welt) einpassen(!selbstGedreht); });
  beobachter.observe(container);
  groesse();

  function einpassen(neu = true) {
    const { L, W, H } = welt;
    const ziel = new THREE.Vector3(0, H * .32, 0);
    const radius = Math.hypot(L, W, H) / 2;
    const vfov = THREE.MathUtils.degToRad(camera.fov);
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * camera.aspect);
    // So weit weg, dass Länge und Höhe des Geheges ins Bild passen
    const abstand = Math.max(L * .58 / Math.tan(hfov / 2), (H * .55 + W * .4) / Math.tan(vfov / 2)) + W * .9;
    controls.minDistance = Math.max(LAENGE.gold * 1.5, radius * .5);
    controls.maxDistance = abstand * 1.8;
    if (neu) {
      // Auslaufende Dreh- und Schiebebewegungen erst leeren, dann neu zentrieren.
      controls.enableDamping = false;
      controls.update();
      controls.enableDamping = true;
      const blick = new THREE.Vector3(0, Math.cos(.85), Math.sin(.85));
      camera.position.copy(ziel).addScaledVector(blick, abstand);
      controls.target.copy(ziel);
    }
    controls.update();
  }

  // ------------------------------------------------------------ Gehege
  function baue(state, fittings) {
    const L = state.length, W = state.width, H = state.height;
    const fuellung = !editor || state.bedding;
    const T = fuellung ? state.depth : 0;
    const massNeu = !welt || welt.L !== L || welt.W !== W || welt.H !== H;
    if (welt) entsorgeGehege(welt);
    const eigeneMaterialien = [];
    function baumaterial(props, type=THREE.MeshStandardMaterial) {
      const m = new type(props); eigeneMaterialien.push(m); return m;
    }
    const gruppe = new THREE.Group();
    const X = x => x - L / 2, Z = y => y - W / 2;
    // Zusammenhängende Einstreu. Nur beim Laufrad tiefer gehen, wenn der Käfig
    // sonst nicht genug Höhe lässt. Haus und Schalen sind keine erhöhten Podeste.
    const wheel = fittings.find(o => o.id === 'wheel');
    const radstand = Math.max(0, Math.min(T, H - state.diameter - 5.2));
    const loecher = fittings.filter(o => eingesenkt(o.id)).map(o => {
      const rand = sand(o.id) ? 1.5 : .48; // Boden und Objekt überlappen am Rand.
      return { l: o.left + rand, r: o.right - rand, b: o.back + rand, f: o.front - rand };
    });
    function abstand(o, x, y) {
      return Math.hypot(Math.max(o.left - x, 0, x - o.right), Math.max(o.back - y, 0, y - o.front));
    }
    function grundhoehe(x, y) {
      const k = wheel ? THREE.MathUtils.clamp(1 - abstand(wheel, x, y) / 10, 0, 1) : 0;
      return T - (T - radstand) * k * k * (3 - 2 * k);
    }
    const aussen = fittings.filter(o => eingesenkt(o.id)).map(o => ({o,h:grundhoehe(o.x,o.y)}));
    function einstreu(x, y) {
      let h = grundhoehe(x,y), dist = Infinity;
      for (const f of aussen) {
        const d = abstand(f.o,x,y);
        if(d<dist){dist=d;h=THREE.MathUtils.lerp(grundhoehe(x,y),f.h,1-THREE.MathUtils.clamp(d/2.5,0,1));}
      }
      const flach = THREE.MathUtils.clamp(Math.min(...fittings.map(o => abstand(o, x, y))) / 4, 0, 1);
      return h + flach * (Math.sin(x * .41 + y * .23) * .25 + Math.sin(x * .13 - y * .37) * .35);
    }
    // Boden, Glas und Rahmen
    const boden = new THREE.Mesh(new THREE.BoxGeometry(L + 2, 1, W + 2), baumaterial({ color: fuellung ? '#2e3b33' : '#8c998b', roughness: .9 }));
    boden.position.y = -.5; boden.receiveShadow = true; gruppe.add(boden);
    const tisch = new THREE.Mesh(new THREE.PlaneGeometry(L * 3, W * 5), baumaterial({ opacity: .28 }, THREE.ShadowMaterial));
    tisch.rotation.x = -Math.PI / 2; tisch.position.y = -1; tisch.receiveShadow = true; gruppe.add(tisch);
    // Einstreu als Höhenfeld
    // Exakt an den Ausschnitten unterteilen, damit Streu die Sandfläche und
    // die Dachluke nicht verdeckt (auch nicht nach einem Kamerawechsel).
    if (fuellung) {
    const koordinaten = (mass, kanten) => {
      const n = Math.ceil(mass / 1.6);
      return [...new Set([...Array.from({ length:n+1 }, (_,i) => i*mass/n), ...kanten])].sort((a,b) => a-b);
    };
    const xs = koordinaten(L, loecher.flatMap(o=>[o.l,o.r])), zs = koordinaten(W, loecher.flatMap(o=>[o.b,o.f]));
    const pos = [], uvs = [], idx = [];
    for (const z of zs) for (const x of xs) { pos.push(X(x),einstreu(x,z),Z(z)); uvs.push(x/22,z/22); }
    for (let j=0;j<zs.length-1;j++) for (let i=0;i<xs.length-1;i++) {
      const x=(xs[i]+xs[i+1])/2,z=(zs[j]+zs[j+1])/2;
      if (loecher.some(o=>x>o.l&&x<o.r&&z>o.b&&z<o.f)) continue;
      const q=j*xs.length+i, r=q+xs.length;
      idx.push(q,r,q+1,q+1,r,r+1);
    }
    const oben = new THREE.BufferGeometry();
    oben.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    oben.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
    oben.setIndex(idx); oben.computeVertexNormals();
    const streu = new THREE.Mesh(oben, baumaterial({ map: textur.einstreu(), roughness: 1 }));
    streu.receiveShadow = true; gruppe.add(streu);
    // Seiten der Einstreu: hinter dem Glas sieht man die Schichten und Gänge
    const seiten = baumaterial({ map: textur.schichten(), roughness: 1 });
    const kanten = [[[0, W], [L, W]], [[L, W], [L, 0]], [[L, 0], [0, 0]], [[0, 0], [0, W]]];
    for (const [[x0, y0], [x1, y1]] of kanten) {
      const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 1.6), pos = [], uvs = [], idx = [];
      for (let i = 0; i <= n; i++) {
        const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n, h = einstreu(x, y), u = Math.hypot(x - x0, y - y0) / 25;
        pos.push(X(x), 0, Z(y), X(x), h, Z(y)); uvs.push(u, 0, u, h / 25);
        if (i) { const a = (i - 1) * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      g.setIndex(idx); g.computeVertexNormals();
      gruppe.add(new THREE.Mesh(g, seiten));
    }
    }
    const glas = baumaterial({ color: '#dff8ef', roughness: .05, transparent: true, opacity: .12, depthWrite: false, side: THREE.DoubleSide }, THREE.MeshPhysicalMaterial);
    const rahmen = baumaterial({ color: '#33443b', roughness: .5, metalness: .3 });
    for (const [w, x, z, ry] of [[L, 0, -W / 2, 0], [L, 0, W / 2, 0], [W, -L / 2, 0, Math.PI / 2], [W, L / 2, 0, Math.PI / 2]]) {
      const scheibe = new THREE.Mesh(new THREE.PlaneGeometry(w, H), glas);
      scheibe.position.set(x, H / 2, z); scheibe.rotation.y = ry; scheibe.renderOrder = 2; gruppe.add(scheibe);
    }
    const leiste = (w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), rahmen); m.position.set(x, y, z); gruppe.add(m); };
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) leiste(.8, H, .8, sx * L / 2, H / 2, sz * W / 2);
    for (const y of [.3, H]) { leiste(L + .8, .8, .8, 0, y, -W / 2); leiste(L + .8, .8, .8, 0, y, W / 2); leiste(.8, .8, W, -L / 2, y, 0); leiste(.8, .8, W, L / 2, y, 0); }

    // Einrichtung
    const dinge = [], flaechen = [];
    for (const o of fittings) {
      const mass = { w: o.w, d: o.d };
      if (o.id === 'wheel') mass.durchmesser = state.diameter;
      if (sand(o.id)) {
        mass.sandtiefe = habitat.sandDepth(state,o.id);
        mass.zone = o.id==='sand' && state.sandSize==='zone';
        mass.halbdeckel = o.covered;
      }
      const obj = einrichtung(o.id, mass);
      if (!obj) continue;
      const ud = obj.userData, oberkante = einstreu(o.x, o.y);
      let y = oberkante;
      if (o.id === 'wheel') y = radstand;
      else if (o.id === 'house') y = Math.max(0, oberkante - ud.dachFlaeche + .4);
      else if (sand(o.id)) y = Math.max(0, oberkante - ud.rand + .55);
      else if (o.id === 'digbox') y = Math.max(0, oberkante - ud.hoehe + .9);
      else if (o.id === 'cork') y = Math.max(0, oberkante - ud.hoehe * .55);
      else if (o.id === 'ceramic' || o.id === 'slate') y -= ud.oberflaeche * .75;
      else if (o.id === 'hazel') y -= .65;
      if (!fuellung) {
        const stuetze = o.id==='wheel' ? Math.min(9, Math.max(0, H-state.diameter-4)) : ['house','cork'].includes(o.id) ? 20 : 25;
        y = state.supports.includes(o.id) ? stuetze : 0;
      }
      obj.position.set(X(o.x), y, Z(o.y));
      obj.userData.id = o.id; obj.userData.feld = o;
      gruppe.add(obj); dinge.push(obj);
      if (state.supports.includes(o.id) && y > .8 && (!fuellung || eingesenkt(o.id) || direkteUnterlage(o.id))) {
        const s = new THREE.InstancedMesh(new THREE.BoxGeometry(1.3, y, 1.3), material.holzDunkel(), 4);
        let i=0;
        for (const a of [-1,1]) for (const b of [-1,1])
          s.setMatrixAt(i++, new THREE.Matrix4().makeTranslation(X(o.x+a*o.w*.29),y/2,Z(o.y+b*o.d*.29)));
        gruppe.add(s);
      }
      if (ud.oberflaeche !== undefined) flaechen.push({ o, y: y + ud.oberflaeche });
      if (o.id === 'house' && state.waterOnHouse) {
        const napf = einrichtung('water', { w: 8, d: 8 });
        napf.position.set(X(o.right - 4), y + ud.dachFlaeche, Z(o.back + 4));
        napf.userData.id = 'water';
        gruppe.add(napf); dinge.push(napf);
      }
    }
    scene.add(gruppe);
    const s = Math.max(L, W);
    sonne.position.set(-L * .35, H * 2.2, W * 1.4);
    sonne.target.position.set(0, 0, 0);
    Object.assign(sonne.shadow.camera, { left: -s * .7, right: s * .7, top: s * .7, bottom: -s * .7, near: 1, far: H * 5 });
    sonne.shadow.camera.updateProjectionMatrix();
    welt = { gruppe, L, W, H, T, X, Z, einstreu, dinge, flaechen, state, eigeneMaterialien };
    welt.boden = (x, y) => {
      let h = einstreu(x, y);
      for (const f of flaechen) if (x > f.o.left && x < f.o.right && y > f.o.back && y < f.o.front && !sand(f.o.id)) h = Math.max(h, f.y);
      return h;
    };
    welt.ding = id => dinge.find(d => d.userData.id === id);
    if (massNeu) selbstGedreht = false;
    einpassen(massNeu || !selbstGedreht);
  }
  function entsorgeGehege(w) {
    scene.remove(w.gruppe); w.gruppe.traverse(o => { o.geometry?.dispose(); });
    w.eigeneMaterialien.forEach(m => m.dispose());
  }

  // ------------------------------------------------------------ Hamster
  async function hamster(art) {
    const [gltf, fell] = await Promise.all([ladeModell(), ladeFell(art)]);
    const modellKopie = klonSkelett(gltf.scene);
    modellKopie.traverse(o => {
      if (!o.isMesh) return;
      o.castShadow = true; o.frustumCulled = false;
      if (o.material.name === 'Fell') { o.material = o.material.clone(); o.material.map = fell; o.material.needsUpdate = true; }
    });
    const massstab = LAENGE[art] / MODELL_LAENGE;
    modellKopie.scale.setScalar(massstab);
    const rolle = new THREE.Group(); rolle.add(modellKopie);
    const halter = new THREE.Group(); halter.add(rolle);
    const mixer = new THREE.AnimationMixer(modellKopie);
    const clips = Object.fromEntries(gltf.animations.map(c => [c.name, mixer.clipAction(c)]));
    clips.Springen.setLoop(THREE.LoopOnce); clips.Springen.clampWhenFinished = true;
    return { halter, rolle, mixer, clips, massstab, gelenke:sandGelenke(modellKopie), sandAktiv:false, aktuell: null, blick: 0, pos: null, phase: null, warten: 'Idle', zufall: 1 };
  }
  function spiele(h, name, tempo = 1) {
    const neu = h.clips[name];
    if (h.aktuell !== neu) {
      neu.reset().play();
      if (h.aktuell) neu.crossFadeFrom(h.aktuell, name === 'Springen' ? .12 : .25, false);
      h.aktuell = neu;
    }
    neu.timeScale = tempo;
  }

  const lerp = THREE.MathUtils.lerp;
  const glatt = k => k * k * (3 - 2 * k);
  function zeige(dt) {
    const h = figur, z = habitat.snapshot();
    if (!h || !welt || !z || !z.location) return;
    const { X, Z, T } = welt;
    const ort = z.location;
    let x = X(ort.x), y = welt.boden(ort.x, ort.y), zz = Z(ort.y), sichtbar = true, pose = null;
    if (z.phase !== h.phase) {
      h.phase = z.phase;
      if (z.phase === 'wait') { h.zufall = (h.zufall * 9301 + 49297) % 233280; const r = h.zufall / 233280; h.warten = r < .55 ? 'Idle' : r < .8 ? 'MaennchenIdle' : 'Putzen'; }
    }
    const ziel = z.act ? welt.ding(z.act) : null;
    const innen = () => {
      const ud = ziel.userData;
      if (ud.art === 'laufrad') return ziel.localToWorld(ud.innen.clone()).sub(welt.gruppe.position);
      return new THREE.Vector3(ziel.position.x, ziel.position.y + ud.oberflaeche, ziel.position.z);
    };
    const k = glatt(Math.min(1, z.k));
    if (ziel && (z.phase === 'enter' || z.phase === 'leave')) {
      const draussen = z.phase === 'enter' ? z.from : z.to;
      const a = new THREE.Vector3(X(draussen.x), welt.boden(draussen.x, draussen.y), Z(draussen.y)), b = innen();
      const t = z.phase === 'enter' ? k : 1 - k;
      x = lerp(a.x, b.x, t); zz = lerp(a.z, b.z, t);
      y = lerp(a.y, b.y, t) + Math.sin(t * Math.PI) * Math.max(3, h.massstab * .35);
    } else if (ziel && (z.phase === 'wheel' || z.phase === 'sand')) {
      const b = innen(); x = b.x; y = b.y; zz = b.z;
      if (z.phase === 'sand') {
        pose = sandPose(z.k);
        if(reduzierteBewegung.matches){
          pose.rolle *= .35; pose.seitlich *= .40; pose.pfoten *= .60;
        }
        const { w,d }=ziel.userData.feld;
        const maxX=Math.max(0,(w-LAENGE[welt.state.species])*.38),maxZ=Math.max(0,(d-LAENGE[welt.state.species])*.38);
        const breite=pose.seitlich*h.massstab*.25;
        // During the middle of the bath it can scoot under the sheltered half.
        // Match the open centre at both ends so the transition to climbing out stays continuous.
        if(ziel.userData.halbdeckel)zz-=d*.28*glatt(Math.max(0,1-Math.abs(z.k-.57)/.31));
        x+=THREE.MathUtils.clamp(Math.cos(h.blick)*breite,-maxX,maxX);
        zz+=THREE.MathUtils.clamp(-Math.sin(h.blick)*breite,-maxZ,maxZ);
        // Um Körpermitte statt um die Pfoten rollen, knapp über der Sandfläche.
        y-=h.massstab*.09*pose.beugen;

      }
    } else if (['down', 'up', 'hidden'].includes(z.phase)) {
      const haus = welt.ding('house');
      if (haus) {
        const tief = Math.min(1, Math.max(0, (T - ort.z) / 6));
        const luke = haus.userData.luke;
        x = haus.position.x + luke.x; zz = haus.position.z + luke.z;
        y = haus.position.y + luke.y - tief * (luke.y - .4);
      }
      sichtbar = z.phase !== 'hidden';
    }
    // Blickrichtung aus der Bewegung
    const vorher = h.pos ?? new THREE.Vector3(x, y, zz);
    const dx = x - vorher.x, dz = zz - vorher.z, weg = Math.hypot(dx, dz);
    const tempo = dt > 0 ? weg / dt : 0;
    let blickZiel = h.blick;
    if (z.phase === 'wheel') blickZiel = Math.PI / 2;
    else if (!pose && weg > .02) blickZiel = Math.atan2(dx, dz);
    let dw = blickZiel - h.blick; dw = Math.atan2(Math.sin(dw), Math.cos(dw));
    h.blick += dw * Math.min(1, dt * 10);
    h.halter.position.set(x, lerp(vorher.y, y, Math.min(1, dt * 14)), zz);
    h.halter.rotation.y = h.blick;
    h.rolle.rotation.z = pose?.rolle??0;
    const mitte=h.massstab*.275, winkel=h.rolle.rotation.z;
    h.rolle.position.set(Math.sin(winkel)*mitte,(1-Math.cos(winkel))*mitte,0);
    h.halter.visible = sichtbar;
    h.pos = h.halter.position.clone();
    // Animation passend zur Phase
    const lauf = .55 * h.massstab, renn = 1.7 * h.massstab;
    if (z.phase === 'walk' || z.phase === 'down' || z.phase === 'up') {
      if (tempo < lauf * 1.6) spiele(h, 'Laufen', Math.max(.6, tempo / lauf));
      else spiele(h, 'Rennen', Math.min(2.2, Math.max(.7, tempo / renn)));
    } else if (z.phase === 'enter' || z.phase === 'leave') spiele(h, 'Springen', .9 / Math.max(.3, z.duration / 1000));
    else if (z.phase === 'wheel') {
      spiele(h, 'Rennen', 1.5);
      ziel?.userData.drehen?.(renn * 1.5 * dt);
    } else if (z.phase === 'sand') spiele(h, 'Idle', 1.4);
    else spiele(h, z.phase === 'wait' ? h.warten : 'Idle');
    if(h.sandAktiv)sandZurueck(h.gelenke);
    h.mixer.update(dt);
    if(pose)sandAnwenden(h.gelenke,pose);
    h.sandAktiv=Boolean(pose);
  }

  const begrenzt = new THREE.Vector3();
  function begrenzeBlick(){
    if(!welt)return;
    const {L,W,H,T}=welt, z=controls.target, clamp=THREE.MathUtils.clamp;
    begrenzt.set(clamp(z.x,-L*.48,L*.48),clamp(z.y,T*.25,H*.78),clamp(z.z,-W*.48,W*.48)).sub(z);
    if(begrenzt.lengthSq()>1e-10){
      z.add(begrenzt);camera.position.add(begrenzt);camera.lookAt(z);
    }
  }
  function step(cmd) {
    if (!welt) return;
    selbstGedreht = true;
    drehung = null;
    const offset = camera.position.clone().sub(controls.target);
    if (cmd === 'turn-left' || cmd === 'turn-right') {
      offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), (cmd === 'turn-left' ? -1 : 1) * Math.PI / 12);
      camera.position.copy(controls.target).add(offset);
    } else if (cmd.startsWith('zoom-')) {
      const dist = offset.length() * (cmd === 'zoom-in' ? .84 : 1/.84);
      camera.position.copy(controls.target).add(offset.setLength(THREE.MathUtils.clamp(dist, controls.minDistance, controls.maxDistance)));
    } else {
      const horizontal = cmd === 'left' || cmd === 'right';
      const direction = (horizontal ? cmd === 'left' : cmd === 'down') ? -1 : 1;
      camera.updateMatrixWorld();
      const shift = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, horizontal ? 0 : 1)
        .multiplyScalar(offset.length() * .047 * direction);
      camera.position.add(shift);
      controls.target.add(shift);
    }
    begrenzeBlick();
    controls.update();
  }
  function schleife(t) {
    frame = requestAnimationFrame(schleife);
    const dt = letzte ? Math.min(.1, (t - letzte) / 1000) : 0; letzte = t;
    if (drehung) {
      const k = Math.min(1, (t - drehung.start) / 450), winkel = drehung.winkel * (glatt(k) - drehung.bisher);
      drehung.bisher = glatt(k);
      camera.position.sub(controls.target).applyAxisAngle(new THREE.Vector3(0, 1, 0), winkel).add(controls.target);
      if (k === 1) drehung = null;
    }
    controls.update();
    begrenzeBlick();
    if (!editor) zeige(dt);
    renderer.render(scene, camera);
  }

  // Raycasting mit derselben Kamera wie das Bild: Das Objekt unter dem Finger
  // und der Auftreffpunkt auf dem Boden bleiben beim Drehen und Zoomen korrekt.
  const zeiger = new THREE.Vector2(), strahl = new THREE.Raycaster();
  const ebene = new THREE.Plane(new THREE.Vector3(0,1,0),0), treffer = new THREE.Vector3();
  function ray(x,y) {
    const r = renderer.domElement.getBoundingClientRect();
    if (!welt || !r.width || !r.height) return null;
    camera.updateMatrixWorld();
    zeiger.set((x-r.left)/r.width*2-1, -(y-r.top)/r.height*2+1);
    strahl.setFromCamera(zeiger,camera);
    return r;
  }
  function floorAt(x,y,offscreen=false) {
    const r=ray(x,y);
    if(!r||!offscreen&&(x<r.left||x>r.right||y<r.top||y>r.bottom))return null;
    if (!strahl.ray.intersectPlane(ebene, treffer)) return null;
    const p={x:treffer.x+welt.L/2,y:treffer.z+welt.W/2};
    return offscreen||p.x>=0&&p.x<=welt.L&&p.y>=0&&p.y<=welt.W ? p : null;
  }
  function pieceAt(x,y) {
    if(!ray(x,y))return null;
    for (const hit of strahl.intersectObjects(welt.dinge,true)) {
      let node=hit.object;
      while(node&&!node.userData.id)node=node.parent;
      if(node?.userData.id)return node.userData.id;
    }
    return null;
  }
  const mark = editor ? new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints([[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,z])=>new THREE.Vector3(x*.5,0,z*.5))),
    new THREE.LineBasicMaterial({ color:'#a7ffbb', depthTest:false, transparent:true, opacity:.95 })
  ) : null;
  if(mark){mark.visible=false;mark.renderOrder=5;scene.add(mark);}
  function placement(rect, conflict=false) {
    if(!mark)return;
    mark.visible=Boolean(rect&&welt);
    if(!mark.visible)return;
    mark.position.set(welt.X(rect.x),.08,welt.Z(rect.y));
    mark.scale.set(rect.w,1,rect.d);
    mark.material.color.set(conflict?'#ff8b67':'#a7ffbb');
  }
  if(!editor){
    let unten = null;
    const finger = new Set(), canvas=renderer.domElement;
    canvas.addEventListener('pointerdown', e => {
      finger.add(e.pointerId);
      unten=finger.size===1&&e.button===0&&!e.shiftKey&&!e.ctrlKey&&!e.metaKey?[e.clientX,e.clientY,e.pointerId]:null;
    });
    canvas.addEventListener('pointermove', e => {
      if(unten?.[2]===e.pointerId&&Math.hypot(e.clientX-unten[0],e.clientY-unten[1])>6)unten=null;
    });
    canvas.addEventListener('pointercancel', e => {finger.delete(e.pointerId);unten=null;});
    canvas.addEventListener('lostpointercapture', e => {finger.delete(e.pointerId);});
    canvas.addEventListener('pointerup', e => {
      finger.delete(e.pointerId);
      const start=unten;unten=null;
      if(!start||start[2]!==e.pointerId||Math.hypot(e.clientX-start[0],e.clientY-start[1])>6||!ray(e.clientX,e.clientY))return;
      const haus=welt.ding('house');
      if(haus&&strahl.intersectObject(haus,true).length)habitat.houseClicked();
    });
  }

  let laeuft = false;
  function aktiv(an) {
    if (an === laeuft) return;
    laeuft = an; letzte = 0;
    if (an) frame = requestAnimationFrame(schleife); else cancelAnimationFrame(frame);
  }
  aktiv(true);
  return {
    get state() { return welt?.state; },
    active: aktiv,
    async build(state, fittings) {
      if (!editor) selbstGedreht = false;
      baue(state, fittings);
      if (editor) return;
      const art = state.species, h = await hamster(art);
      if (welt?.state !== state) return;
      if (figur) scene.remove(figur.halter);
      figur = h; scene.add(h.halter);
    },
    turn(richtung = 1) { drehung = { start: performance.now(), winkel: richtung * Math.PI / 4, bisher: 0 }; },
    panMode, step, floorAt, pieceAt, placement,
    reset() { selbstGedreht = false; drehung=null; if (welt) einpassen(true); },
    stop() {
      aktiv(false); beobachter.disconnect(); if (!editor) controls.stopListenToKeyEvents(); controls.dispose();
      if (welt) entsorgeGehege(welt);
      if (mark) { mark.geometry.dispose(); mark.material.dispose(); }
      umgebung.dispose(); sonne.shadow.dispose(); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove(); welt = null; figur = null;
    },
  };
}
