// Hamsterheim 4M3 · Gehege-Einrichtung als 3D-Objekte.
// Alle Maße in Zentimetern. Jedes Objekt steht mit der Unterseite auf y = 0 und ist
// um seine Grundfläche zentriert: x = Länge (links/rechts), z = Tiefe (+z zeigt nach vorn).
// Die Objekte entstehen im Browser aus wenigen Grundformen, daher gibt es keine
// Modelldateien zu laden, und jede Größe (z. B. Laufrad-Durchmesser) ist frei einstellbar.
import * as THREE from 'three';

const texturen = new Map();
function leinwand(name, groesse, malen) {
  if (texturen.has(name)) return texturen.get(name);
  const c = document.createElement('canvas');
  c.width = c.height = groesse;
  const g = c.getContext('2d');
  malen(g, groesse, zufall(name.length * 7919 + 17));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  texturen.set(name, t);
  return t;
}
export function zufall(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
function koerner(g, n, r, farben, rnd, gross = 256) {
  for (let i = 0; i < n; i++) {
    g.fillStyle = farben[i % farben.length];
    g.globalAlpha = .35 + rnd() * .5;
    g.beginPath();
    g.ellipse(rnd() * gross, rnd() * gross, r * (.4 + rnd()), r * (.3 + rnd() * .6), rnd() * 3.14, 0, 6.29);
    g.fill();
  }
  g.globalAlpha = 1;
}

export const textur = {
  holz: () => leinwand('holz', 256, (g, n, rnd) => {
    g.fillStyle = '#d7a86c'; g.fillRect(0, 0, n, n);
    for (let y = 0; y < n; y += 2) {
      g.strokeStyle = `rgba(${120 + rnd() * 40},${70 + rnd() * 30},${35 + rnd() * 20},${.12 + rnd() * .22})`;
      g.lineWidth = 1 + rnd() * 2;
      g.beginPath(); g.moveTo(0, y);
      for (let x = 0; x <= n; x += 32) g.lineTo(x, y + Math.sin(x * .03 + y * .2) * 2.5);
      g.stroke();
    }
  }),
  kork: () => leinwand('kork', 256, (g, n, rnd) => {
    g.fillStyle = '#9a6a42'; g.fillRect(0, 0, n, n);
    koerner(g, 1400, 3, ['#6e4527', '#b98657', '#5a3820', '#c99a69'], rnd, n);
  }),
  sand: () => leinwand('sand', 256, (g, n, rnd) => {
    g.fillStyle = '#ecd29c'; g.fillRect(0, 0, n, n);
    koerner(g, 5000, 1.1, ['#f9e8bf', '#cfae72', '#fff4d6', '#b99459'], rnd, n);
  }),
  einstreu: () => leinwand('einstreu', 256, (g, n, rnd) => {
    g.fillStyle = '#e2c792'; g.fillRect(0, 0, n, n);
    for (let i = 0; i < 900; i++) {
      g.strokeStyle = ['#f6e6c4', '#cfae76', '#bb945e', '#efd7a8', '#a77d4d'][i % 5];
      g.globalAlpha = .45 + rnd() * .5; g.lineWidth = 1.5 + rnd() * 3;
      const x = rnd() * n, y = rnd() * n, a = rnd() * 6.3, l = 4 + rnd() * 14;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
    }
    g.globalAlpha = 1;
  }),
  schichten: () => leinwand('schichten', 256, (g, n, rnd) => {
    g.fillStyle = '#d9bb87'; g.fillRect(0, 0, n, n);
    for (let i = 0; i < 1800; i++) {
      g.fillStyle = ['#f3dfb6', '#b48a5a', '#c9a26e', '#8f6a45'][i % 4];
      g.globalAlpha = .3 + rnd() * .5;
      g.fillRect(rnd() * n, rnd() * n, 3 + rnd() * 9, 1 + rnd() * 1.6);
    }
    g.globalAlpha = .55; g.strokeStyle = '#7b5639'; g.lineWidth = 2;
    for (let i = 0; i < 5; i++) { // Gänge, die der Hamster gegraben hat
      g.beginPath(); let x = rnd() * n, y = n * (.35 + rnd() * .55); g.moveTo(x, y);
      for (let k = 0; k < 6; k++) { x += 12 + rnd() * 20; y += (rnd() - .5) * 18; g.lineTo(x, y); }
      g.stroke();
    }
    g.globalAlpha = 1;
  }),
  granulat: () => leinwand('granulat', 128, (g, n, rnd) => {
    g.fillStyle = '#d9a95b'; g.fillRect(0, 0, n, n);
    koerner(g, 1300, 2, ['#f1cb83', '#b9853f', '#e8bb6a', '#9c6c32'], rnd, n);
  }),
};

const mats = new Map();
function mat(name, make) { if (!mats.has(name)) mats.set(name, make()); return mats.get(name); }
export const material = {
  holz: () => mat('holz', () => new THREE.MeshStandardMaterial({ map: textur.holz(), roughness: .75 })),
  holzDunkel: () => mat('holzDunkel', () => new THREE.MeshStandardMaterial({ map: textur.holz(), color: '#9b6a48', roughness: .8 })),
  innen: () => mat('innen', () => new THREE.MeshStandardMaterial({ color: '#3a281d', roughness: 1 })),
  kork: () => mat('kork', () => new THREE.MeshStandardMaterial({ map: textur.kork(), roughness: 1 })),
  keramikGruen: () => mat('keramikGruen', () => new THREE.MeshStandardMaterial({ color: '#62a890', roughness: .35 })),
  keramikHell: () => mat('keramikHell', () => new THREE.MeshStandardMaterial({ color: '#e8f2ec', roughness: .3 })),
  keramikSand: () => mat('keramikSand', () => new THREE.MeshStandardMaterial({ color: '#f3ecdd', roughness: .4 })),
  schiefer: () => mat('schiefer', () => new THREE.MeshStandardMaterial({ color: '#5d686e', roughness: .85, flatShading: true })),
  sand: () => mat('sand', () => new THREE.MeshStandardMaterial({ map: textur.sand(), roughness: 1 })),
  granulat: () => mat('granulat', () => new THREE.MeshStandardMaterial({ map: textur.granulat(), roughness: 1 })),
  acryl: () => mat('acryl', () => new THREE.MeshStandardMaterial({ color: '#dff7f2', roughness: .05, transparent: true, opacity: .25, depthWrite: false })),
  wasser: () => mat('wasser', () => new THREE.MeshStandardMaterial({ color: '#7cc7d4', roughness: .05, transparent: true, opacity: .75 })),
  ast: () => mat('ast', () => new THREE.MeshStandardMaterial({ color: '#8a6640', roughness: .9 })),
  metall: () => mat('metall', () => new THREE.MeshStandardMaterial({ color: '#b9c2c4', roughness: .35, metalness: .8 })),
};

function teil(geo, m, schatten = true) {
  const mesh = new THREE.Mesh(geo, m);
  mesh.castShadow = schatten; mesh.receiveShadow = true;
  return mesh;
}
function kiste(w, h, d, m, x = 0, y = 0, z = 0) {
  const k = teil(new THREE.BoxGeometry(w, h, d), m);
  k.position.set(x, y + h / 2, z);
  return k;
}
function abgerundet(w, d, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -d / 2;
  r = Math.min(r, w / 2, d / 2);
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
  s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
// Liegende Form (Grundriss in x/z) mit Höhe h, Unterseite auf y = 0.
function platte(form, h, m, fase = 0) {
  const geo = new THREE.ExtrudeGeometry(form, { depth: h - fase * 2, bevelEnabled: fase > 0, bevelThickness: fase, bevelSize: fase, bevelSegments: 2, curveSegments: 10 });
  geo.rotateX(-Math.PI / 2); geo.translate(0, fase, 0);
  return teil(geo, m);
}
// Halbrunder Bogen (Tunnel) entlang x: Länge l, Außenradius ra, Wandstärke s.
function bogen(l, ra, s, m, segmente = 24) {
  const f = new THREE.Shape();
  f.absarc(0, 0, ra, 0, Math.PI, false);
  f.lineTo(-ra + s, 0);
  f.absarc(0, 0, ra - s, Math.PI, 0, true);
  f.lineTo(ra, 0);
  const geo = new THREE.ExtrudeGeometry(f, { depth: l, bevelEnabled: false, curveSegments: segmente });
  geo.translate(0, 0, -l / 2); geo.rotateY(Math.PI / 2);
  return teil(geo, m);
}

// ---------------------------------------------------------------- Laufrad
// durchmesser: Innendurchmesser der Lauffläche in cm (artgerecht: Goldhamster ab 30,
// Zwerghamster ab 20 bis 25, Roborowski ab 20). breite: Laufflächenbreite.
export function laufrad({ durchmesser = 30, breite } = {}) {
  const r = durchmesser / 2;
  const b = breite ?? Math.round(Math.min(12, Math.max(7, durchmesser * .34)));
  const g = new THREE.Group(); g.name = 'Laufrad';
  const fuss = 1.2, luft = 1.5, rand = .7, scheibe = .9;
  const mitte = fuss + luft + r + rand;
  const tiefe = b + scheibe + 3;
  const z0 = tiefe / 2 - b / 2 - .2; // Mitte der Lauffläche, Öffnung zeigt nach vorn (+z)
  const rotor = new THREE.Group(); rotor.position.set(0, mitte, z0);
  const flaeche = teil(new THREE.CylinderGeometry(r, r, b, 64, 1, true), material.kork());
  flaeche.material = mat('korkInnen', () => { const m = material.kork().clone(); m.side = THREE.DoubleSide; return m; });
  flaeche.rotation.x = Math.PI / 2;
  const aussen = teil(new THREE.CylinderGeometry(r + rand, r + rand, b, 64, 1, true), material.holz());
  aussen.rotation.x = Math.PI / 2;
  const rueck = teil(new THREE.CylinderGeometry(r + rand, r + rand, scheibe, 64), mat('rueckwand', () => {
    const t = textur.holz().clone(); t.repeat.set(2, 2); t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, roughness: .75 });
  }));
  rueck.rotation.x = Math.PI / 2; rueck.position.z = -b / 2 - scheibe / 2;
  const ring = teil(new THREE.RingGeometry(r, r + rand, 64), mat('holzDoppel', () => { const m = material.holz().clone(); m.side = THREE.DoubleSide; return m; }));
  ring.position.z = b / 2;
  // Markierungen machen das Drehen sichtbar
  for (let i = 0; i < 6; i++) {
    const strich = teil(new THREE.BoxGeometry(.5, r * .8, .2), material.holzDunkel(), false);
    strich.position.set(0, r * .5, -b / 2 + .05); strich.rotation.z = 0;
    const halter = new THREE.Group(); halter.rotation.z = i * Math.PI / 3; halter.add(strich); rotor.add(halter);
  }
  rotor.add(flaeche, aussen, rueck, ring);
  g.add(rotor);
  const achse = teil(new THREE.CylinderGeometry(.6, .6, 2.6, 16), material.metall());
  achse.rotation.x = Math.PI / 2; achse.position.set(0, mitte, z0 - b / 2 - scheibe - 1.1);
  g.add(achse);
  const pfostenZ = z0 - b / 2 - scheibe - 1.6;
  g.add(kiste(3.2, mitte + 1.5, 1.4, material.holzDunkel(), 0, 0, pfostenZ));
  g.add(kiste(Math.max(14, durchmesser * .72), fuss, tiefe, material.holzDunkel(), 0, 0, 0));
  g.userData = {
    art: 'laufrad', rotor, radius: r, breite: b,
    innen: new THREE.Vector3(0, mitte - r, z0), // tiefster Punkt der Lauffläche
    drehen(strecke) { rotor.rotation.z -= strecke / r; },
  };
  return g;
}

// ---------------------------------------------------------------- Sandbad
// w × d: Innenmaß, sandtiefe in cm. zone: Sandzone mit Holzrand statt Schale.
export function sandbad({ w = 30, d = 25, sandtiefe = 5, zone = false, halbdeckel = false } = {}) {
  const g = new THREE.Group(); g.name = zone ? 'Sandzone' : 'Sandbad';
  const wand = zone ? 1.2 : .9, hoehe = sandtiefe + (zone ? 1.5 : 3), boden = .6;
  const aussen = abgerundet(w + wand * 2, d + wand * 2, zone ? .4 : 2.5);
  aussen.holes.push(abgerundet(w, d, zone ? .1 : 1.8));
  g.add(platte(aussen, hoehe, zone ? material.holz() : material.keramikSand(), zone ? 0 : .3));
  g.add(platte(abgerundet(w + wand, d + wand, 2), boden, zone ? material.holzDunkel() : material.keramikSand()));
  // Sandoberfläche mit leichten Wellen und Kuhlen vom Wälzen
  const geo = new THREE.PlaneGeometry(w, d, Math.max(4, Math.round(w / 2)), Math.max(4, Math.round(d / 2)));
  geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position, uv = geo.attributes.uv, rnd = zufall(Math.round(w * 13 + d));
  const kuhle = { x: (rnd() - .5) * w * .3, z: (rnd() - .5) * d * .3 };
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    const kante = Math.min(w / 2 - Math.abs(x), d / 2 - Math.abs(z));
    const welle = Math.sin(x * .7 + z * .3) * .12 + (rnd() - .5) * .12;
    const mulde = -.9 * Math.exp(-((x - kuhle.x) ** 2 + (z - kuhle.z) ** 2) / 30);
    p.setY(i, boden + sandtiefe + (kante < 1 ? kante * .4 - .4 : welle + mulde));
    uv.setXY(i, x / 12, z / 12);
  }
  geo.computeVertexNormals();
  const s = teil(geo, material.sand(), false);
  g.add(s);
  if (halbdeckel) {
    // The front remains open and the rear has enough clearance for the hamster.
    const frei = 10;
    for (const x of [-w/2+.75,w/2-.75]) for (const z of [-d/2+.85,-.75])
      g.add(kiste(1.5, frei, 1.5, material.holzDunkel(), x, hoehe, z));
    g.add(kiste(w+wand, 1.1, d/2, material.holz(), 0, hoehe+frei, -d/4));
  }
  g.userData = { halbdeckel, art: 'sand', oberflaeche: boden + sandtiefe, rand: hoehe };
  return g;
}

// ---------------------------------------------------------------- Mehrkammernhaus
export function haus({ w = 32, d = 22, hoehe } = {}) {
  const g = new THREE.Group(); g.name = 'Mehrkammernhaus';
  const h = hoehe ?? (w >= 30 ? 14 : 11), s = 1, dach = 1.2;
  const tuerB = w >= 30 ? 6.5 : 5.5, tuerH = w >= 30 ? 7.5 : 6.2;
  g.add(kiste(w, h, s, material.holz(), 0, 0, -d / 2 + s / 2));
  g.add(kiste(s, h, d - 2 * s, material.holz(), -w / 2 + s / 2, 0, 0));
  g.add(kiste(s, h, d - 2 * s, material.holz(), w / 2 - s / 2, 0, 0));
  // Vorderwand mit Bogentür
  const front = new THREE.Shape();
  front.moveTo(-w / 2, 0); front.lineTo(w / 2, 0); front.lineTo(w / 2, h); front.lineTo(-w / 2, h); front.lineTo(-w / 2, 0);
  const tuer = new THREE.Path();
  tuer.moveTo(-tuerB / 2, 0); tuer.lineTo(-tuerB / 2, tuerH - tuerB / 2);
  tuer.absarc(0, tuerH - tuerB / 2, tuerB / 2, Math.PI, 0, true);
  tuer.lineTo(tuerB / 2, 0); tuer.lineTo(-tuerB / 2, 0);
  front.holes.push(tuer);
  const fgeo = new THREE.ExtrudeGeometry(front, { depth: s, bevelEnabled: false, curveSegments: 16 });
  fgeo.translate(0, 0, d / 2 - s);
  const vorne = teil(fgeo, material.holz()); vorne.name = 'Tür';
  g.add(vorne);
  // Kammern innen, dunkel
  g.add(kiste(w - 2 * s, .3, d - 2 * s, material.innen(), 0, 0, 0));
  g.add(kiste(s * .8, h - .2, d * .55, material.innen(), -w * .17, 0, -d * .2));
  g.add(kiste(w * .3, h - .2, s * .8, material.innen(), w * .22, 0, -d * .05));
  // Abnehmbares Dach mit echter Öffnung in der vorderen Kammer.
  const lukeZ = d * .23, lukeR = w >= 30 ? 3.9 : 3.25;
  const dachform = abgerundet(w + 1.6, d + 1.6, .35);
  const luke = new THREE.Path();
  luke.absarc(0, -lukeZ, lukeR, 0, Math.PI * 2, true);
  dachform.holes.push(luke);
  const deckel = platte(dachform, dach, material.holz());
  deckel.position.y = h; g.add(deckel);
  for (let x = -w / 2 + w / 6; x < w / 2; x += w / 6) {
    const frei = Math.sqrt(Math.max(0, (lukeR + .35) ** 2 - x ** 2));
    const abschnitte = frei ? [[-d / 2, lukeZ - frei], [lukeZ + frei, d / 2]] : [[-d / 2, d / 2]];
    for (const [von, bis] of abschnitte) if (bis > von)
      g.add(kiste(.12, .035, bis - von, material.holzDunkel(), x, h + dach, (von + bis) / 2));
  }
  g.userData = { art: 'haus', tuer: new THREE.Vector3(0, 0, d / 2), hoehe: h + dach,
    dachFlaeche: h + dach, oberflaeche: h + dach, luke: new THREE.Vector3(0, h + dach, lukeZ) };
  return g;
}

// ---------------------------------------------------------------- Verstecke
export function versteck({ w = 17, d = 12 } = {}) {
  const g = new THREE.Group(); g.name = 'Keramikversteck';
  const r = d / 2;
  g.add(bogen(w, r, 1.1, material.keramikGruen()));
  // Rückseite halb geschlossen: kleine Höhle
  const deckel = teil(new THREE.CircleGeometry(r, 24, 0, Math.PI), material.keramikGruen());
  deckel.rotation.y = -Math.PI / 2; deckel.position.x = w / 2 - .1; deckel.scale.set(1, .98, 1);
  g.add(deckel);
  g.userData = { art: 'versteck', hoehe: r };
  return g;
}

export function korkgang({ w = 32, d = 14 } = {}) {
  const g = new THREE.Group(); g.name = 'Korkgang mit Höhle';
  const rinde = bogen(w * .95, d * .42, 1.6, material.kork(), 14);
  const p = rinde.geometry.attributes.position, rnd = zufall(7);
  for (let i = 0; i < p.count; i++) {
    const n = Math.sin(p.getX(i) * .6) * .35 + Math.sin(p.getY(i) * 1.3 + p.getZ(i)) * .3 + rnd() * .2;
    p.setXYZ(i, p.getX(i), p.getY(i) * (1 + n * .08), p.getZ(i) * (1 + n * .06));
  }
  rinde.geometry.computeVertexNormals();
  rinde.position.z = d * .05;
  g.add(rinde);
  // Ebene darüber auf vier Pfosten
  const h = d * .42 + 2.5;
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.add(kiste(1.5, h, 1.5, material.holzDunkel(), x * (w / 2 - 1.2), 0, z * (d / 2 - 1.2)));
  g.add(kiste(w, 1.2, d, material.holz(), 0, h, 0));
  g.userData = { art: 'kork', hoehe: h + 1.2 };
  return g;
}

export function keramikplatte({ w = 18, d = 15 } = {}) {
  const g = new THREE.Group(); g.name = 'Keramikplatte';
  g.add(platte(abgerundet(w, d, 1.2), 1.2, material.keramikHell(), .25));
  g.userData = { art: 'platte', oberflaeche: 1.2 };
  return g;
}

export function schieferplatte({ w = 21, d = 13 } = {}) {
  const g = new THREE.Group(); g.name = 'Schieferplatte';
  const rnd = zufall(21), s = new THREE.Shape(), n = 9;
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, k = .86 + rnd() * .14;
    const x = Math.cos(a) * w / 2 * k, y = Math.sin(a) * d / 2 * k;
    i ? s.lineTo(x, y) : s.moveTo(x, y);
  }
  g.add(platte(s, 1.5, material.schiefer(), .2));
  g.userData = { art: 'platte', oberflaeche: 1.5 };
  return g;
}

export function buddelbox({ w = 28, d = 14, hoehe = 12, fuellung = 8 } = {}) {
  const g = new THREE.Group(); g.name = 'Buddelbox';
  const s = .9;
  g.add(kiste(w, hoehe, s, material.holz(), 0, 0, -d / 2 + s / 2));
  g.add(kiste(s, hoehe, d, material.holz(), -w / 2 + s / 2, 0, 0));
  g.add(kiste(s, hoehe, d, material.holz(), w / 2 - s / 2, 0, 0));
  g.add(kiste(w, .6, d, material.holzDunkel()));
  const scheibe = kiste(w - 2 * s, hoehe, .4, material.acryl(), 0, 0, d / 2 - .2);
  scheibe.castShadow = false; g.add(scheibe);
  g.add(kiste(w - 2 * s, fuellung, d - s - .4, material.granulat(), 0, .6, -.25));
  g.userData = { art: 'buddelbox', hoehe };
  return g;
}

export function haselzweig({ w = 24, d = 12 } = {}) {
  const g = new THREE.Group(); g.name = 'Haselnusszweig';
  const ast = (punkte, dicke) => {
    const kurve = new THREE.CatmullRomCurve3(punkte.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    return teil(new THREE.TubeGeometry(kurve, 20, dicke, 7, false), material.ast());
  };
  const l = w / 2;
  g.add(ast([[-l, .9, d * .15], [-l * .3, 1.1, -d * .05], [l * .4, .9, d * .05], [l, .7, -d * .2]], .85));
  g.add(ast([[-l * .2, 1, -d * .02], [l * .05, 1.6, -d * .3], [l * .35, 1.2, -d * .45]], .45));
  g.add(ast([[l * .3, .9, .02 * d], [l * .55, 1.4, d * .3], [l * .75, 1, d * .42]], .4));
  g.userData = { art: 'zweig' };
  return g;
}

export function wassernapf({ durchmesser = 8 } = {}) {
  const g = new THREE.Group(); g.name = 'Wassernapf';
  const r = durchmesser / 2, h = 3;
  const profil = [[0, 0], [r * .95, 0], [r, .3], [r, h], [r - .7, h], [r - .8, .9], [0, .9]].map(([x, y]) => new THREE.Vector2(x, y));
  g.add(teil(new THREE.LatheGeometry(profil, 32), material.keramikHell()));
  const wasser = teil(new THREE.CircleGeometry(r - .8, 32), material.wasser(), false);
  wasser.rotation.x = -Math.PI / 2; wasser.position.y = h - .7;
  g.add(wasser);
  g.userData = { art: 'napf', hoehe: h };
  return g;
}

// Einheitlicher Einstieg für das Spiel: Kennung aus HamsterHome.furniture plus Maße.
export function einrichtung(id, mass = {}) {
  const { w, d } = mass;
  if (id === 'wheel') return laufrad({ durchmesser: mass.durchmesser });
  if (id === 'sand' || id === 'sand2' || id === 'sand3') return sandbad({ w, d, sandtiefe: mass.sandtiefe, zone: mass.zone, halbdeckel: mass.halbdeckel });
  if (id === 'house') return haus({ w, d });
  if (id.startsWith('hide')) return versteck({ w, d });
  if (id === 'cork') return korkgang({ w, d });
  if (id === 'ceramic') return keramikplatte({ w, d });
  if (id === 'slate') return schieferplatte({ w, d });
  if (id === 'digbox') return buddelbox({ w, d });
  if (id === 'hazel') return haselzweig({ w, d });
  if (id === 'water') return wassernapf({ durchmesser: Math.min(w, d) });
  return null;
}
