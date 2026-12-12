// Kleine, deterministische Choreografie, ohne neues Modell und ohne neue Texturen.
import { Quaternion, Vector3 } from 'three';

const kurve = [
  // Anteil, Körperrolle, Beugung, Pfotenaktivität, seitliche Bewegung
  [0,    0,    0,    0,    0],
  [.11,  -.16, .58,  .42, -.14], // Sand mit den Vorderpfoten heranziehen
  [.23,  1.94, .94,  .69,  .78], // auf die erste Seite und halb auf den Rücken
  [.36,  2.43, .73, 1,    1],
  [.47,  1.81, .91,  .77,  .76],
  [.62, -2.05, .96,  .88, -.88], // Pfoten anziehen, auf die andere Seite rollen
  [.74, -2.41, .70, 1,   -1],
  [.83, -1.60, .85,  .68, -.75],
  [.93,   .13, .57,  .23,  .08], // abstützen, hochdrücken
  [1,     0,   0,    0,    0],
];
export function sandPose(t) {
  t=Math.min(1,Math.max(0,t));
  let i=1;
  while(i<kurve.length-1&&t>kurve[i][0])i++;
  const a=kurve[i-1],b=kurve[i],k=(t-a[0])/(b[0]-a[0]), f=k*k*(3-2*k);
  const wert=j=>a[j]+(b[j]-a[j])*f;
  return { rolle:wert(1), beugen:wert(2), pfoten:wert(3), seitlich:wert(4), takt:Math.PI*2*4.6*t };
}

export function sandGelenke(modell) {
  // X: Pfoten vor/zurück, Z: links/rechts spreizen. Aus Modell- in Knochenachsen umrechnen.
  const namen=['upperarm','forearm','hand','thigh','foot'].flatMap(n=>[n+'.L',n+'.R']).concat(['chest','head']);
  modell.updateMatrixWorld(true);
  return namen.flatMap(name=>{
    const bone=modell.getObjectByName(name);
    if(!bone?.isBone)return [];
    const richtung=bone.getWorldQuaternion(new Quaternion()).invert();
    return [{bone,name,basis:new Quaternion(),x:new Vector3(1,0,0).applyQuaternion(richtung),z:new Vector3(0,0,1).applyQuaternion(richtung)}];
  });
}
export function sandZurueck(gelenke) {
  for(const g of gelenke)g.bone.quaternion.copy(g.basis);
}
const qx=new Quaternion(),qz=new Quaternion();
export function sandAnwenden(gelenke,p) {
  for(const g of gelenke){
    const rechts=g.name.endsWith('.R'), seite=rechts?1:-1;
    const wellen=Math.sin(p.takt+(rechts?Math.PI:0));
    const hinter=Math.sin(p.takt+(rechts?0:Math.PI)+.6);
    let beugen=0,spreizen=0;
    if(g.name.startsWith('upperarm')){beugen=.43*p.beugen+.45*p.pfoten*wellen;spreizen=seite*(.18*p.beugen+.14*p.pfoten);}
    else if(g.name.startsWith('forearm'))beugen=-.56*p.beugen-.31*p.pfoten*wellen;
    else if(g.name.startsWith('hand'))beugen=.22*p.beugen+.24*p.pfoten*wellen;
    else if(g.name.startsWith('thigh')){beugen=-.40*p.beugen+.56*p.pfoten*hinter;spreizen=seite*(.24*p.beugen+.14*p.pfoten*hinter);}
    else if(g.name.startsWith('foot'))beugen=.63*p.beugen-.37*p.pfoten*hinter;
    else if(g.name==='head'){beugen=.19*p.beugen;spreizen=-.16*p.seitlich;}
    else spreizen=.17*p.seitlich;
    g.basis.copy(g.bone.quaternion);
    g.bone.quaternion.multiply(qx.setFromAxisAngle(g.x,beugen)).multiply(qz.setFromAxisAngle(g.z,spreizen));
  }
}
