/* What the 3D themes share: the astronauts, their pictures for the cards, and the pace of drawing. */
import * as T from 'three';

export const cyl=(a,b,h,n=20)=>new T.CylinderGeometry(a,b,h,n),sph=(s,n=18)=>new T.SphereGeometry(s,n,n*.7|0),tor=(a,b,n=40,arc=6.2832)=>new T.TorusGeometry(a,b,8,n,arc);
export function box(w,h,d,b=.05){b=Math.min(b,w/3,h/3,d/3);const s=new T.Shape,x=w/2-b,y=h/2-b;s.moveTo(-x,-y);s.lineTo(x,-y);s.lineTo(x,y);s.lineTo(-x,y);const g=new T.ExtrudeGeometry(s,{depth:d-2*b,bevelThickness:b,bevelSize:b,bevelSegments:2});g.translate(0,0,-d/2+b);return g}
// a soft round spot, for glows and for the shade under someone's feet
export const gt=(()=>{const k=document.createElement('canvas');k.width=k.height=128;const c=k.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.38)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,128,128);return new T.CanvasTexture(k)})();
const YELLOW = new T.MeshStandardMaterial({ color: '#f5c04d', roughness: .55, metalness: .08 }), DARK = new T.MeshStandardMaterial({ color: '#303a5c', roughness: .55, metalness: .3 });

export const vis = new T.MeshStandardMaterial({ color: '#16244c', roughness: .08, metalness: .7 }), cloth = new T.MeshStandardMaterial({ vertexColors: true, roughness: .6 });
const blob = new T.MeshBasicMaterial({ map: gt, color: '#000', transparent: true, opacity: .55, depthWrite: false }), blobG = new T.PlaneGeometry(1.05, 1.05).rotateX(-1.5708);
const visG = sph(.27, 24).scale(1.02, .8, .9).translate(0, 1.1, .115);
// parts, each with its own colour, melted into one mesh
export function paintedGeo(parts) {
  const all = parts.map(([g, c]) => [g.index ? g.toNonIndexed() : g, new T.Color(c)]), n = all.reduce((s, [g]) => s + g.attributes.position.count, 0);
  const p = new Float32Array(n * 3), q = new Float32Array(n * 3), k = new Float32Array(n * 3); let o = 0;
  for (const [g, c] of all) { p.set(g.attributes.position.array, o); q.set(g.attributes.normal.array, o); for (let i = 0; i < g.attributes.position.count; i++) c.toArray(k, o + i * 3); o += g.attributes.position.array.length; }
  const g = new T.BufferGeometry(); for (const [name, a] of [['position', p], ['normal', q], ['color', k]]) g.setAttribute(name, new T.BufferAttribute(a, 3)); return g;
}
const SUIT = '#f6f1e8', wardrobe = new Map();
function outfit(c, lead) {
  const id = c + (lead ? '*' : ''); if (wardrobe.has(id)) return wardrobe.get(id);
  const body = [[new T.CapsuleGeometry(.23, .22, 6, 16).translate(0, .62, 0), SUIT], [tor(.235, .045, 24).rotateX(1.5708).translate(0, .56, 0), c], [sph(.33, 24).translate(0, 1.1, 0), SUIT],
    [box(.38, .46, .2, .06).translate(0, .7, -.28), c], [cyl(.012, .012, .28, 5).translate(.24, 1.48, -.05), '#303a5c'], [sph(.045, 10).translate(.24, 1.64, -.05), c],
    ...[-1, 1].map(s => [cyl(.09, .09, .09, 12).rotateZ(1.5708).translate(s * .33, 1.1, 0), c])];
  if (lead) body.push([cyl(.2, .24, .1, 18).translate(0, 1.46, 0), '#e8b04a'], [cyl(.3, .3, .025, 20).translate(0, 1.41, .06), '#c98a2a']);
  const o = { body: paintedGeo(body), leg: paintedGeo([[new T.CapsuleGeometry(.09, .18, 4, 10).translate(0, -.16, 0), SUIT], [box(.18, .12, .25, .04).translate(0, -.34, .03), c]]),
    arm: paintedGeo([[new T.CapsuleGeometry(.075, .22, 4, 10).translate(0, -.16, 0), SUIT], [sph(.09, 10).translate(0, -.36, 0), c]]) };
  wardrobe.set(id, o); return o;
}
export function astro(c, lead) {
  const o = outfit(c, lead), g = new T.Group(), limb = (geo, x, y) => { const l = new T.Mesh(geo, cloth); l.position.set(x, y, 0); g.add(l); return l; };
  g.add(new T.Mesh(o.body, cloth), new T.Mesh(visG, vis));
  const shade = new T.Mesh(blobG, blob); shade.position.y = .035; g.add(shade);
  const parcel = new T.Group(); parcel.add(new T.Mesh(PARCEL, YELLOW), new T.Mesh(BAND, DARK)); parcel.position.set(0, .72, .46); parcel.visible = false; g.add(parcel);
  return { g, shade, parcel, legL: limb(o.leg, -.115, .42), legR: limb(o.leg, .115, .42), armL: limb(o.arm, -.29, .8), armR: limb(o.arm, .29, .8), step: 0, ry: null, off: new T.Vector2() };
}
export const PARCEL = box(.42, .42, .42, .04), BAND = box(.435, .08, .435, .01);

// arms hang by default; each pose moves only what it needs. The arms swing about x, and lift sideways about z.
export function pose(o, kind, t, sway) {
  const s = Math.sin(o.step), legs = kind === 'walk' ? s * .65 : 0; let L = 0, R = 0, zl = -.12, zr = .12;
  if (kind === 'walk') { L = -s * .55; R = s * .55; }
  else if (kind === 'work') { L = -1.1 + Math.sin(t * 9 + sway) * .22; R = -1.1 - Math.sin(t * 9 + sway + 1) * .22; }
  else if (kind === 'ask') { R = -2.75 + Math.sin(t * 6) * .3; }
  else if (kind === 'error') { L = R = -2.7; zl = -.35 + Math.sin(t * 22) * .2; zr = .35 - Math.sin(t * 22) * .2; }
  else if (kind === 'think') { R = -2.2; zr = -.45; }
  if (o.parcel.visible) { L = R = -1.25; zl = .18; zr = -.18; }
  o.legL.rotation.x = legs; o.legR.rotation.x = -legs; o.armL.rotation.set(L, 0, zl); o.armR.rotation.set(R, 0, zr);
}

// 30 pictures a second is plenty for a page left open all day. A machine that can't keep up gets a coarser picture instead
// of a jerky one, and the sharp one back after 20 smooth seconds (three tries, so it doesn't flicker between the two).
export function pacer(r) {
  let drawn = -99, slow = 0, seen = 0, calm = 0, tries = 3; const sharp = r.getPixelRatio(); let pr = sharp;
  const setPr = v => { pr = v; r.setPixelRatio(v); calm = 0; };
  return {
    get sharpness() { return pr; },
    due(now) {
      const gap = now - drawn; if (gap < 30) return false; drawn = now;
      if (gap > 400) return true;   // the page was in the background
      slow += gap;
      if (++seen === 30) {
        const mean = slow / seen; slow = seen = 0;
        if (mean > 45 && pr > .6) setPr(Math.max(.6, pr * .8));
        else if (mean < 40 && pr < sharp && tries && ++calm >= 20) { tries--; setPr(sharp); }
      }
      return true;
    },
  };
}

// a small picture of one figure on nothing, lit from the front
export function snapshot(r, environment, figure, pc) {
  const w = 96, h = 150, rt = new T.WebGLRenderTarget(w, h, { type: T.UnsignedByteType, samples: 4 }), sc = new T.Scene(), key = new T.DirectionalLight('#fff0d8', 3);
  key.position.set(-2, 3, 4); sc.add(figure, key, new T.HemisphereLight('#a9bcff', '#6a4f7a', 1.2)); sc.environment = environment; sc.environmentIntensity = .5;
  const alpha = r.getClearAlpha(); r.setClearAlpha(0); r.setRenderTarget(rt); r.clear(); r.render(sc, pc); const px = new Uint8Array(w * h * 4); r.readRenderTargetPixels(rt, 0, 0, w, h, px); r.setRenderTarget(null); r.setClearAlpha(alpha); rt.dispose();
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'), im = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, j = ((h - 1 - y) * w + x) * 4, a = px[j + 3] / 255; for (let c = 0; c < 3; c++) im.data[i + c] = a ? 255 * Math.pow(Math.min(1, px[j + c] / 255 / a), 1 / 2.2) : 0; im.data[i + 3] = px[j + 3]; }
  g.putImageData(im, 0, 0); return cv;
}

// a head-and-shoulders picture for the cards
const shots = new Map();
export function portrait(r, environment, color, lead) {
  const id = color + (lead ? '*' : ''); if (shots.has(id)) return shots.get(id);
  const o = astro(color, lead); o.shade.visible = false; o.g.rotation.y = .35; pose(o, 'rest', 0, 0);
  const pc = new T.PerspectiveCamera(22, 96 / 150, .1, 20); pc.position.set(0, 1.05, 5.4); pc.lookAt(0, .86, 0);
  const cv = snapshot(r, environment, o.g, pc); shots.set(id, cv); return cv;
}
