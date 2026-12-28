/* The Unarmed: how he looks. In the hall he is a young man with a bedroll and a lamp, and nothing about him you would remember. Then he walks
   into a room, and a light gets up off the floor and goes over him from the feet to the head, and what is left standing there has steel on one
   arm, nothing in either hand, red eyes and a grin. He has been looking forward to this all day. Only the scarf stays the same. */
import * as T from 'three';
import { V, NOISE, slab, cyl, sph, pourer } from './world.js';
import { sheet, locks, wind } from './sovereign.js';
import { tint } from './parasol.js';
import { brawlKit } from './brawl.js';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),PI=Math.PI,TAU=PI*2,mix=(a,b,k)=>a+(b-a)*k;
const cap=(r,h)=>new T.CapsuleGeometry(r,h,5,12),tor=(a,b,n=22,arc=TAU)=>new T.TorusGeometry(a,b,7,n,arc),oct=(x,y,z)=>new T.OctahedronGeometry(1).scale(x,y,z);
const con=(r,h,n=4)=>new T.ConeGeometry(r,h,n),tube=(l,r,n=20,m=7)=>new T.TubeGeometry(new T.CatmullRomCurve3(l.map(a=>V(...a))),n,r,m),lathe=(l,n=20,g=0,len=TAU-2*g)=>new T.LatheGeometry(l.map(a=>new T.Vector2(...a)),n,g,len);
const SK='#e0ac86',BLK='#1b1a21',COAL='#292730',ST='#5b5e70',ST2='#33343f',GD='#d9a348',IV='#d8cdb8';

/* ---------------- a face that is having the time of its life: red eyes, wide open, and teeth ---------------- */
const paint=glow=>{const k=2,cv=document.createElement('canvas');cv.width=512*k;cv.height=406*k;const c=cv.getContext('2d');c.scale(k,k);if(glow){c.fillStyle='#000';c.fillRect(0,0,512,406)}c.translate(256,203);const E=(x,y,a,b,f)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,0,0,7);c.fill()};
  if(glow)for(const s of[-1,1]){const q=c.createRadialGradient(s*114,0,2,s*114,0,78);q.addColorStop(0,'#5a0402');q.addColorStop(.4,'#260101');q.addColorStop(1,'#00000000');c.fillStyle=q;c.globalCompositeOperation='lighter';c.fillRect(s*114-80,-80,160,160);c.globalCompositeOperation='source-over'}
  for(const s of[-1,1]){c.save();c.scale(s,1);c.translate(108,2);c.scale(1.14,1.08);c.translate(-108,0);const eye=()=>{c.beginPath();c.moveTo(50,18);c.bezierCurveTo(70,-10,116,-32,174,-34);c.bezierCurveTo(170,0,146,25,108,27);c.bezierCurveTo(82,28,62,26,50,18);c.closePath()};
    eye();if(!glow){const q=c.createRadialGradient(112,-2,14,112,-2,62);q.addColorStop(0,'#eadfd8');q.addColorStop(1,'#a8665c');c.fillStyle=q;c.fill()}c.save();eye();c.clip();
    // small irises: far too awake
    E(112,-4,24,25,glow?'#000':'#240203');E(112,-4,21,22,glow?'#e00c06':'#c80a0a');E(112,-4,12,12.5,glow?'#ff2410':'#ff2a18');E(112,-4,4.6,5.4,glow?'#000':'#120102');if(!glow){c.fillStyle='#1a060a70';c.fillRect(40,-50,150,26)}c.restore();
    if(!glow){c.fillStyle='#160b0c';c.beginPath();c.moveTo(42,24);c.bezierCurveTo(66,-16,118,-42,200,-50);c.bezierCurveTo(186,-38,176,-30,168,-20);c.bezierCurveTo(124,-27,80,-10,42,24);c.fill();c.strokeStyle='#6a2c26';c.lineWidth=3;c.beginPath();c.moveTo(74,30);c.quadraticCurveTo(112,37,152,13);c.stroke();
      // brows that come down to the nose and go up like wings
      c.fillStyle='#2c1a11';c.beginPath();c.moveTo(24,-14);c.bezierCurveTo(60,-46,118,-74,196,-88);c.bezierCurveTo(186,-74,176,-66,164,-61);c.bezierCurveTo(112,-52,72,-32,36,2);c.closePath();c.fill();
      c.strokeStyle='#a0563e';c.lineWidth=3.4;c.lineCap='round';c.beginPath();c.moveTo(15,-24);c.lineTo(11,-4);c.stroke();c.strokeStyle='#a8604870';c.lineWidth=5;c.beginPath();c.moveTo(56,42);c.quadraticCurveTo(84,56,92,84);c.stroke()}c.restore()}
  if(!glow){c.lineCap='round';c.strokeStyle='#a56b52';c.lineWidth=3.2;c.beginPath();c.moveTo(-9,48);c.quadraticCurveTo(0,54,10,47);c.stroke();
    // all his teeth, and one side higher than the other
    const m=()=>{c.beginPath();c.moveTo(-66,70);c.bezierCurveTo(-34,84,34,82,76,54);c.bezierCurveTo(66,98,30,121,-2,120);c.bezierCurveTo(-34,119,-58,98,-66,70);c.closePath()};m();c.fillStyle='#4a0f12';c.fill();c.save();m();c.clip();c.fillStyle='#f4ece2';c.beginPath();c.moveTo(-70,60);c.lineTo(80,40);c.bezierCurveTo(66,84,34,99,0,99);c.bezierCurveTo(-34,99,-56,88,-70,60);c.fill();c.fillStyle='#ddd0c6';c.beginPath();c.moveTo(-46,103);c.quadraticCurveTo(4,112,52,97);c.lineTo(30,130);c.lineTo(-30,130);c.fill();c.strokeStyle='#8a5a52';c.lineWidth=2;for(let i=-4;i<5;i++){c.beginPath();c.moveTo(i*13+3,64);c.lineTo(i*12+3,122);c.stroke()}c.fillStyle='#f4ece2';for(const x of[-37,44]){c.beginPath();c.moveTo(x-8,80);c.lineTo(x+8,80);c.lineTo(x,108);c.fill()}c.restore();m();c.strokeStyle='#3a1210';c.lineWidth=4.4;c.stroke();c.lineWidth=3.4;c.beginPath();c.moveTo(74,56);c.lineTo(86,46);c.moveTo(-66,70);c.lineTo(-74,64);c.stroke()}
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
// the same face, before: open, awake, half a smile
const young=glow=>{const k=2,cv=document.createElement('canvas');cv.width=512*k;cv.height=406*k;const c=cv.getContext('2d');c.scale(k,k);if(glow){c.fillStyle='#000';c.fillRect(0,0,512,406)}c.translate(256,203);const E=(x,y,a,b,f)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,0,0,7);c.fill()};
  if(!glow)for(const s of[-1,1]){const q=c.createRadialGradient(s*138,52,2,s*138,52,46);q.addColorStop(0,'#e0785a2c');q.addColorStop(1,'#e0785a00');c.fillStyle=q;c.fillRect(s*138-50,0,100,104)}
  for(const s of[-1,1]){c.save();c.scale(s,1);c.translate(108,4);c.scale(1.12,1.1);c.translate(-108,0);const eye=()=>{c.beginPath();c.moveTo(56,14);c.bezierCurveTo(66,-18,104,-36,162,-27);c.bezierCurveTo(164,2,144,27,108,28);c.bezierCurveTo(82,28,66,25,56,14);c.closePath()};
    eye();if(!glow){c.fillStyle='#f6f1ea';c.fill()}c.save();eye();c.clip();const g=c.createLinearGradient(0,-28,0,28);g.addColorStop(0,'#23413a');g.addColorStop(.5,'#3f8a6c');g.addColorStop(1,'#b4e08a');E(111,-1,26,31,glow?'#000':'#1c2a26');E(111,0,23,28,glow?'#fff':g);E(111,-1,10,14,glow?'#000':'#0c1514');if(!glow){c.fillStyle='#2a1a1650';c.fillRect(40,-50,140,29)}c.restore();
    if(!glow){E(103,-11,7,7.5,'#fff');E(121,12,3.6,3.6,'#ffffffcc');
      c.fillStyle='#24160f';c.beginPath();c.moveTo(48,18);c.bezierCurveTo(60,-24,106,-46,182,-37);c.bezierCurveTo(172,-30,167,-26,162,-20);c.bezierCurveTo(108,-30,74,-14,48,18);c.fill();c.strokeStyle='#7a4a38';c.lineWidth=2.4;c.beginPath();c.moveTo(80,29);c.quadraticCurveTo(116,36,150,16);c.stroke();
      c.fillStyle='#4a2d1c';c.beginPath();c.moveTo(42,-46);c.bezierCurveTo(74,-66,124,-78,182,-66);c.bezierCurveTo(134,-64,90,-52,46,-34);c.closePath();c.fill()}c.restore()}
  if(!glow){c.strokeStyle='#b9755a';c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(-5,50);c.quadraticCurveTo(1,54,7,49);c.stroke();c.strokeStyle='#7d3f34';c.lineWidth=4.6;c.beginPath();c.moveTo(-25,82);c.quadraticCurveTo(4,94,33,74);c.stroke();c.lineWidth=3;c.beginPath();c.moveTo(30,71);c.lineTo(37,75);c.stroke()}
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const faces=[],face=k=>faces[k]??=k===2?young(0):paint(k);

/* ---------------- how he stands: nothing raised, nothing ready. That is the threat ---------------- */
const Z={bx:0,by:0,bz:0,hx:0,hy:0,rx:0,ry:0,rz:-.12,re:0,rw:0,rv:0,lx:0,ly:0,lz:.12,le:0,ll:0,lk:0,rl:0,rk:0,f:0,up:0,sq:1};
const MAN={...Z,bx:.3,by:-.34,hx:-.2,hy:.32,rx:.3,ry:-.35,rz:-.62,re:-1.05,rw:-.2,lx:-.35,ly:.3,lz:.55,le:-1.0,ll:-.7,lk:.75,rl:.35,rk:.65};
const WALK={...Z,bx:.0,by:-.1,hx:-.03,hy:.14,rx:-.5,ry:.35,rz:-.16,re:-2.05,lx:.06,ly:.1,lz:.2,le:-.3,ll:-.1,lk:.08,rl:.1,rk:.05};
const c=(dur,keys,o={})=>({dur,keys,...o}),FAST={trail:[99,99]},LEFT={lx:-.55,ly:.2,lz:.3,le:-1.9},RIGHT={rx:-.55,ry:-.2,rz:-.3,re:-1.9};
const clips={idle:c(1,[[0,WALK]],{breathe:1}),guard:c(1,[[0,MAN]],{breathe:1}),
  // walking in, rolling his shoulders
  enter:c(1,[[0,{...MAN,bx:.1,by:.2,hx:-.12,hy:-.12,hz:0,rx:.35,ry:-.2,rz:-.5,re:-.55,lx:-.45,lz:.45,le:-.7,ll:-.5,lk:.25,rl:.42,rk:.45}]],{breathe:1}),
  // arms out, head back, laughing
  laugh:c(1,[[0,{...MAN,bx:-.3,by:-.1,hx:-.42,hy:.1,rx:.1,ry:-.5,rz:-1.25,re:-.75,lx:.1,ly:.5,lz:1.25,le:-.75,ll:-.35,lk:.3,rl:.2,rk:.35}]],{breathe:1}),
  // everything he has, into one arm
  fist:c(1,[[0,{...MAN,bx:.28,by:-1.0,hx:-.16,hy:.92,rx:.75,ry:-.35,rz:-.75,re:-1.95,lx:-1.35,ly:.25,lz:.15,le:-.35,ll:-1.0,lk:1.0,rl:.6,rk:.5}]],{breathe:1}),
  // the light has got as far as his hands; he looks at them, and likes it
  change:c(1.5,[[0,{...WALK}],[.3,{...Z,bx:.22,hx:.35,rx:-.75,ry:.2,rz:-.2,re:-1.25,lx:-.75,ly:-.2,lz:.2,le:-1.25,ll:-.12,lk:.15,rl:.12,rk:.1},'out'],[.8,{bx:.26}],[1.0,{...MAN,bx:-.3,by:0,hx:-.45,hy:0,rx:.35,ry:-.3,rz:-1.0,re:-.8,lx:.35,ly:.3,lz:1.0,le:-.8,ll:-.4,lk:.35,rl:.3,rk:.35},'out'],[1.3,{bx:-.33}],[1.5,MAN,'io']],{tremble:1}),
  brace:c(1,[[0,{...MAN,bx:.42,ll:-.95,lk:1.1,rl:.4,rk:.8}]],{tremble:1}),
  // the shoulder
  scrape:c(.5,[[0,{...MAN,bx:.5,by:.55,hy:-.45,rl:.75,rk:.55}],[.18,{rl:.2,rk:1.2,bx:.62},'out'],[.34,{rl:.9,rk:.5,bx:.7},'in'],[.5,{bx:.74}]],FAST),
  ram:c(.4,[[0,{...MAN,bx:.62,by:1.15,bz:0,hx:-.35,hy:-.7,rx:.25,ry:-.2,rz:-.25,re:-2.0,lx:.9,ly:.4,lz:.4,le:-.7,ll:-1.25,lk:.75,rl:1.0,rk:.35}]],FAST),
  // fists
  pR:c(.2,[[0,{...MAN,bx:.3,by:-.3,rx:-.9,ry:-.35,rz:-.2,re:-1.5,...LEFT}],[.045,{by:.85,hy:-.38,rx:-1.5,ry:-.8,rz:0,re:0,bx:.42,...LEFT,ll:-.95,lk:.7,rl:.65,rk:.2},'out'],[.2,{by:.75}]],FAST),
  pL:c(.2,[[0,{...MAN,bx:.3,by:.3,lx:-.9,ly:.35,lz:.2,le:-1.5,...RIGHT}],[.045,{by:-.85,hy:.38,lx:-1.5,ly:.8,lz:0,le:0,bx:.42,...RIGHT,ll:-.95,lk:.7,rl:.65,rk:.2},'out'],[.2,{by:-.75}]],FAST),
  rear:c(.4,[[0,{...MAN,rx:-1.35,ry:.12,rz:0,re:-.35,lx:-1.35,ly:-.12,lz:0,le:-.35,by:0,hy:0}],[.26,{bx:-.62,hx:-.75,ll:-.35,lk:.5,rl:.35,rk:.5},'out'],[.4,{bx:-.66}]],FAST),
  butt:c(.5,[[0,{...MAN,bx:-.6,hx:-.7,by:0,hy:0,rx:-.7,ry:.1,rz:-.1,re:-1.2,lx:-.7,ly:-.1,lz:.1,le:-1.2}],[.06,{bx:.92,hx:.6,rx:.4,lx:.4,ll:-1.0,lk:.8,rl:.8,rk:.3},'in'],[.5,{bx:.85}]],FAST),
  // one hand is enough: his right, out to the right; over his head; and across to the left
  seize:c(.4,[[0,{...MAN,by:-.6,rx:-.4,re:-1.2}],[.1,{by:.5,bx:.45,hx:-.2,hy:-.2,rx:-1.35,ry:-.35,rz:0,re:-.05,lx:.5,lz:.6,le:-.6,ll:-1.0,lk:.9,rl:.6,rk:.4},'out'],[.4,{}]],FAST),
  swR:c(.4,[[0,{...MAN,bx:-.15,by:0,hx:-.2,hy:-.2,rx:-.15,ry:0,rz:-2.95,re:-.05,lx:.2,lz:.9,le:-.8,ll:-.5,lk:.4,rl:.4,rk:.4}],[.13,{bx:.2,bz:.42,by:-.25,rz:-1.05,hy:-.35,ll:-.8,lk:1.0,rl:.5,rk:.9},'in'],[.4,{}]],FAST),
  swL:c(.4,[[0,{...MAN,bx:-.15,by:0,hx:-.2,hy:.2,rx:-.15,ry:0,rz:-2.95,re:-.05,lx:.3,lz:.7,le:-.9,ll:-.4,lk:.4,rl:.4,rk:.4}],[.13,{bx:.4,bz:-.35,by:.75,rx:-1.25,ry:.75,rz:0,hy:.0,ll:-.9,lk:1.05,rl:.45,rk:.9},'in'],[.4,{}]],FAST),
  // come on, then
  open:c(1,[[0,{...MAN,bx:-.22,by:0,hx:-.25,hy:0,rx:-.1,ry:-.45,rz:-1.35,re:-.45,lx:-.1,ly:.45,lz:1.35,le:-.45,ll:-.75,lk:.75,rl:.45,rk:.75}]],{tremble:1}),
  // both fists, from above his head, into the floor
  heave:c(.5,[[0,{...MAN,bx:.6,ll:-1.1,lk:1.7,rl:-.2,rk:1.5}],[.16,{bx:-.45,by:0,hx:.1,hy:0,rx:-2.95,ry:.18,rz:0,re:-.5,lx:-2.95,ly:-.18,lz:0,le:-.5,ll:-.9,lk:1.5,rl:-.1,rk:1.4},'out'],[.5,{bx:-.52}]],FAST),
  pound:c(.7,[[0,{...MAN,bx:-.4,by:0,hy:0,rx:-2.8,ry:.15,rz:0,re:-.4,lx:-2.8,ly:-.15,lz:0,le:-.4}],[.07,{bx:1.05,hx:-.75,rx:-.75,ry:.25,re:-.1,lx:-.75,ly:-.25,le:-.1,ll:-1.5,lk:2.0,rl:-.1,rk:1.75},'in'],[.7,{}]],FAST),
  kick:c(.4,[[0,{...MAN,bx:.1,by:-.4,rl:.6,rk:1.3}],[.07,{bx:-.5,by:.55,hx:.1,hy:-.2,rl:-1.75,rk:.05,ll:.12,lk:.15,rx:.5,rz:-.9,re:-.6,lx:-.7,lz:.8,le:-1.0},'out'],[.4,{rl:-1.6}]],FAST),
  kickL:c(.4,[[0,{...MAN,bx:.1,by:.4,ll:.6,lk:1.3}],[.07,{bx:-.5,by:-.55,hx:.1,hy:.2,ll:-1.75,lk:.05,rl:.12,rk:.15,lx:.5,lz:.9,le:-.6,rx:-.7,rz:-.8,re:-1.0},'out'],[.4,{ll:-1.6}]],FAST),
  // from the floor to the roof
  low:c(.5,[[0,{...MAN,bx:.75,by:-.9,hx:-.5,hy:.4,rx:.55,ry:-.2,rz:-.3,re:-1.5,lx:-.7,lz:.4,le:-1.2,ll:-1.35,lk:2.0,rl:-.1,rk:1.7}]],{tremble:1,...FAST}),
  upper:c(.6,[[0,{...MAN,bx:.5,by:-.8,rx:.3,re:-1.6,ll:-1.2,lk:1.8,rl:0,rk:1.5}],[.08,{bx:-.35,by:.85,hx:-.55,hy:-.3,rx:-2.95,ry:-.3,rz:0,re:-.1,lx:.6,lz:.5,le:-1.2,ll:-.15,lk:.1,rl:.35,rk:.5},'out'],[.6,{}]],FAST),
  soar:c(1,[[0,{...MAN,bx:-.12,by:.4,hx:-.5,hy:-.2,rx:-2.95,ry:-.15,rz:0,re:-.05,lx:.75,ly:0,lz:.35,le:-.5,ll:.15,lk:.35,rl:.5,rk:.75}]],FAST),
  // in the air: arms a little out, one knee up
  hang:c(1,[[0,{...MAN,bx:-.05,by:-.15,hx:-.15,hy:.1,rx:.2,ry:-.4,rz:-.95,re:-.7,lx:.2,ly:.4,lz:.95,le:-.7,ll:-.75,lk:1.15,rl:.25,rk:.55}]],{breathe:1}),
  tear:c(1.2,[[0,{...MAN,bx:.42,by:0,hx:.25,hy:0,rx:-1.0,ry:.75,rz:0,re:-1.75,lx:-1.0,ly:-.75,lz:0,le:-1.75,ll:-1.15,lk:1.7,rl:-.55,rk:1.5}],[.36,{bx:.5,hx:.3}],[.44,{bx:-.4,hx:.02,rx:-.35,ry:-.7,rz:-1.6,re:-.2,lx:-.35,ly:.7,lz:1.6,le:-.2,ll:-.35,lk:.55,rl:.35,rk:.7},'out'],[1.2,{bx:-.42}]],{tremble:1,...FAST}),
  wind:c(1,[[0,{...MAN,bx:-.4,by:-1.05,hx:.35,hy:.75,rx:-2.3,ry:-1.1,rz:0,re:-1.7,lx:-1.2,ly:.1,lz:.2,le:-.2,ll:-1.0,lk:1.6,rl:.1,rk:1.3}]],{tremble:1,...FAST}),
  dive:c(1,[[0,{...MAN,f:2.55,bx:-.05,by:.55,hx:-.45,hy:-.2,rx:-2.95,ry:-.1,rz:0,re:0,lx:.55,lz:.4,le:-.5,ll:.05,lk:.25,rl:.4,rk:.7}]],FAST),
  land:c(.9,[[0,{...MAN,bx:1.0,by:.5,hx:-.35,hy:-.1,rx:-.95,ry:-.1,rz:0,re:0,lx:.9,lz:.5,le:-.3,ll:-1.5,lk:2.0,rl:-.05,rk:1.75}],[.9,{}]],FAST),
  // it is over. He laughs, and it goes out
  spent:c(1.2,[[0,{...Z,bx:.35,hx:.2,rx:-.45,rz:-.12,re:-.25,lx:-.45,lz:.12,le:-.25,ll:-.45,lk:.8,rl:.1,rk:.5}],[.5,{bx:.05,hx:-.2,ll:-.1,lk:.1,rl:.1,rk:.05,rx:0,lx:0}],[1.2,{}]],{breathe:1})};

const none=()=>{};
const figure={
  clips,skin:SK,tall:.45,light:true,face:true,tip:.1,base:0,
  head:none,body:none,skirt:none,arm:none,fore:none,hand:none,thigh:none,shin:none,foot:none,held:none,
  extra({g,spin,neck,spine,hip,skirt,aR,aL,eR,eL,hR,hL,o,color,legs:{tL,kL,fL,tR,kR,fR}}){
    const U={tw:wind,au:{value:0},fy:{value:0},cy:{value:-9},cf:{value:-9},ey:{value:0}},offS={value:V()},offH={value:V()},offF={value:V()},offC={value:V()},offR={value:V()};
    // the light he carries falls on his own edges, from below and behind
    const stuff=(m,{who=0,off=null,rim=.55,more='',pw='2.4',mien=0}={})=>{m.onBeforeCompile=q=>{Object.assign(q.uniforms,U);if(off)q.uniforms.off=off;
        q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW,vO;'+(off?'attribute float s;uniform vec3 off;uniform float tw,au;varying float vs;':'')).replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;'+(off?'vs=s;{float z=s*s;transformed+=off*z+vec3(sin(tw*1.7+position.y*5.+position.x*3.),.3*sin(tw*1.3+position.x*6.)+au*(.35+.25*sin(tw*3.+position.x*7.)),cos(tw*1.5+position.y*4.)-au*.6)*(.045+.06*au)*z;}':'')).replace('#include <project_vertex>','vW=(modelMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>');
        q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW,vO;uniform float tw,au,fy,cy,cf,ey;'+(off?'varying float vs;':'')+NOISE).replace('#include <opaque_fragment>',`{${m.isMeshBasicMaterial?'':`vec3 N0=normalize(normal);float f=1.-abs(dot(N0,normalize(vViewPosition))),lw=.55+.45*smoothstep(1.6,.0,vW.y-fy);outgoingLight+=mix(vec3(.2,.2,.27),vec3(1.7,.95,.28),.25+.75*au)*pow(f,${pw})*${rim.toFixed(2)}*(.45+1.1*au)*lw;outgoingLight+=diffuseColor.rgb*vec3(1.5,.85,.3)*au*max(0.,-N0.y)*.5;`}${who?`float fd=${mien?'cf':'cy'}-vW.y+(ns(vW*vec3(9.,5.,9.)+vec3(0.,-tw*2.,0.))-.5)*.3;${who===1?'if(fd>=0.)discard;':'if(fd<0.)discard;'}outgoingLight+=vec3(3.2,1.7,.45)*(smoothstep(.035,0.,abs(fd))+.4*smoothstep(.2,0.,abs(fd)));`:''}${more}}\n#include <opaque_fragment>`)};m.customProgramCacheKey=()=>'bare'+who+!!off+rim+more+pw+mien;return m};
    const L=(c,x={})=>new T.MeshLambertMaterial({vertexColors:true,color:c||'#fff',...x}),add=(to,geo,mt,sh=true)=>{if(!geo.attributes.color&&mt.vertexColors)tint(geo,'#fff');const x=new T.Mesh(geo,mt);x.castShadow=sh;x.receiveShadow=false;to.add(x);return x};
    const cloth=stuff(L(null,{emissive:'#0c0b10',side:T.DoubleSide}),{who:2,rim:.5}),skin=stuff(L(null,{emissive:'#5a3626',emissiveIntensity:.5}),{who:2,rim:.42}),
      // dark steel: nearly all of it black, and then one hard line of light
      steel=stuff(new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.42,metalness:.5,side:T.DoubleSide}),{who:2,rim:.7,more:'vec3 N=normalize(normal),I=normalize(vViewPosition),Q=reflect(-I,N);outgoingLight+=(diffuseColor.rgb*2.2+.05)*(smoothstep(.34,.42,Q.y)*smoothstep(.78,.6,Q.y)*.55+smoothstep(.86,.93,Q.y)*.5);outgoingLight+=diffuseColor.rgb*vec3(1.7,.9,.3)*smoothstep(-.15,-.6,Q.y)*(.5+1.6*au);float sc=smoothstep(.485,.5,ns(vO*vec3(60.,9.,60.)))*.12;outgoingLight*=1.-sc;'}),
      gold=stuff(new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.3,metalness:.4,emissive:'#4a2c08',emissiveIntensity:.6}),{who:2,rim:.5}),
      lit=stuff(new T.MeshBasicMaterial({vertexColors:true,color:new T.Color(3.0,1.55,.36),side:T.DoubleSide}),{who:2,more:'outgoingLight*=.35+.65*au+.12*sin(tw*2.);'});
    const OLD=[stuff(L(null,{emissive:'#17120e',side:T.DoubleSide}),{who:1,rim:.4}),stuff(new T.MeshStandardMaterial({vertexColors:true,roughness:.4,metalness:.4,emissive:'#33291a',emissiveIntensity:.6}),{who:1,rim:.4}),stuff(new T.MeshBasicMaterial({vertexColors:true,color:new T.Color(2.4,1.5,.6)}),{who:1})],form=[[],[],[]];
    const hard=stuff(new T.MeshStandardMaterial({vertexColors:true,roughness:.36,metalness:.35,side:T.DoubleSide}),{who:2,rim:.25,more:`vec3 N=normalize(normal),I=normalize(vViewPosition),Q=reflect(-I,N);float up=smoothstep(.12,.4,Q.y)*smoothstep(1.05,.6,Q.y),lo=smoothstep(-.05,-.7,Q.y),fr=pow(1.-abs(dot(N,I)),3.);outgoingLight+=(diffuseColor.rgb*1.1+.03)*vec3(.85,.92,1.1)*up+diffuseColor.rgb*vec3(1.6,.85,.3)*lo*(.5+1.3*au)+(diffuseColor.rgb*.6+.08)*vec3(1.,.8,.5)*fr*(.5+.8*au);`});
    const wear=(to,f,ms=[cloth,steel,gold,lit,skin,hard])=>{const q=pourer(),n=to.children.length,p=m=>(geo,c,...a)=>q.put(geo,m,c,...a);f(...ms.map(p));q.pour(to);for(const x of to.children.slice(n)){x.receiveShadow=false;if(x.material===lit||x.material===OLD[2])x.castShadow=false;form[ms===OLD?1:2].push(x)}},own=(k,x)=>{form[k].push(x);return x},look=(k,x)=>{mien[k].push(x);return x},mien=[[],[],[]],pack=[],wore=(to,f)=>wear(to,f,OLD);
    // one shape for all the steel: a pointed plate with a ridge. Points down from its upper edge
    const kite=(w,l,h,m=.5,t=1)=>{const A=[-w*t,0,0],B=[w*t,0,0],C=[w,-l*m,0],D=[0,-l,-h*.25],E=[-w,-l*m,0],R=[0,.0,h*.8],S=[0,-l*m,h],G=new T.BufferGeometry;G.setAttribute('position',new T.Float32BufferAttribute([A,E,S,A,S,R,E,D,S,B,R,S,B,S,C,C,S,D].flat(2),3));G.computeVertexNormals();return G};
    const bar=(a,b,r)=>{const d=V(...b).sub(V(...a)),n=d.length(),q=new T.CylinderGeometry(r,r,n,4);q.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));return q.translate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2)};
    // its lower edge, in gold
    const edge=(w,l,h,m=.5,r=.006)=>[bar([w,-l*m,0],[0,-l,-h*.25],r),bar([-w,-l*m,0],[0,-l,-h*.25],r)];

    const band=(a0,a1,y0,y1,r0,r1,{dip=0,rise=0,keel=0,kw=.6,bulge=0,flare=0,sq=1,cx=0,cz=0}={})=>(u,v)=>{const a=mix(a0,a1,u),e=Math.abs(2*u-1),r=mix(r0,r1,v)+bulge*Math.sin(v*PI)+flare*v*v+keel*Math.max(0,1-e/kw);return V(Math.sin(a)*r+cx,mix(y0,y1,v)-dip*(1-e)*v+rise*(1-e)*(1-v),Math.cos(a)*r*sq+cz)};
    const lame=(s,t0,t1,R,W=1.15,flare=.025,dip=.16)=>(u,v)=>{const w=(u-.5)*2*W,e=Math.abs(2*u-1),t=mix(t0,t1,v)+dip*(1-e)*v,r=R+flare*v*v;return V(s*Math.sin(t)*r*Math.cos(w*.8),Math.cos(t)*r*Math.cos(w*.8),Math.sin(w)*r*.95)};
    const rim=f=>{const l=[],n=9;for(let i=0;i<n;i++)l.push(f(i/n,0));for(let i=0;i<n;i++)l.push(f(1,i/n));for(let i=0;i<n;i++)l.push(f(1-i/n,1));for(let i=0;i<n;i++)l.push(f(0,1-i/n));return new T.CatmullRomCurve3(l,true,'catmullrom',.1)};
    const on1=(f,u0,u1,v0,v1,o=.009)=>(u,v)=>{const a=f(mix(u0,u1,u),mix(v0,v1,v)),k=1+o/Math.max(.02,Math.hypot(a.x,a.z));a.x*=k;a.z*=k;return a};
    const plate=(h,f,c,t,nu=10,nv=5,r=.0085)=>{h(sheet(nu,nv,f,()=>0),c);if(t)h(new T.TubeGeometry(rim(f),44,r,4,true),t)};
    const A1='#4a5068',B1='#20222d',UN='#121118';

    /* ---- head ---- */
    neck.remove(...neck.children.filter(x=>x.isMesh));
    const off={transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4},jaw=g=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),t=cl(-y/.286),z=p.getZ(i);p.setXYZ(i,p.getX(i)*(.95-.31*Math.pow(t,1.4)),y*(1+.06*t),z*(1-.12*t*t))}g.computeVertexNormals();return g.translate(0,.265,.033)},FG=jaw(new T.SphereGeometry(.292,40,30,PI/2-.85,1.7,.95,1.35));
    const both=stuff(L(null,{emissive:'#6a4636',emissiveIntensity:.55}),{rim:.42}),sk=q=>tint(q,SK),fm=(k,who)=>stuff(new T.MeshLambertMaterial({map:face(k),...off,color:'#ddd',emissive:'#fff',emissiveMap:face(k),emissiveIntensity:.34}),{who,rim:0,mien:1});add(neck,sk(jaw(new T.SphereGeometry(.286,40,30))),both);look(1,add(neck,FG,fm(2,1),false));look(2,add(neck,FG,fm(0,2),false));
    {const ey=look(2,add(neck,FG,stuff(new T.MeshBasicMaterial({map:face(1),...off,polygonOffsetFactor:-3,blending:T.AdditiveBlending,color:new T.Color(1.9,.7,.6)}),{who:2,mien:1,more:'outgoingLight*=.55+.8*ey+.15*sin(tw*17.)*ey;'}),false));ey.renderOrder=3;
      // it streams off the outer corners, back past his ears, and trails when he moves
      const fl=stuff(new T.MeshBasicMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}),{who:2,mien:1,off:offH,more:'float hh=vs,e=abs(vUvE*2.-1.),n0=ns(vec3(hh*5.-tw*5.5,vUvE*3.5+vO.x*4.,tw*.7))*.62+ns(vec3(hh*13.-tw*10.,vUvE*9.,2.))*.38,d=(1.-hh)*1.15-e*.6-n0*1.05+.3;outgoingLight=(vec3(.75,.006,.004)*smoothstep(0.,.25,d)+vec3(1.15,.03,.012)*smoothstep(.25,.6,d)+vec3(.5,.22,.08)*smoothstep(.7,1.,d))*(.6+1.15*ey)*smoothstep(0.,.07,hh);'});
      const c0=fl.onBeforeCompile;fl.onBeforeCompile=q=>{c0(q);q.vertexShader=q.vertexShader.replace('varying float vs;','varying float vs;varying float vUvE;').replace('vs=s;','vs=s;vUvE=uv.y;').replace('void main() {','void main() {');q.fragmentShader=q.fragmentShader.replace('varying float vs;','varying float vs;varying float vUvE;')};
      for(const s of[-1,1]){const m=look(2,add(neck,sheet(18,4,(u,v)=>{const a=s*(.5+1.75*u),R=.318+.075*Math.min(1,u*4)+.24*u*u,h=.078*(1-.25*u)*(.5+.5*Math.min(1,u*4));return V(Math.sin(a)*R,.272+.04*u+.2*u*u+(.5-v)*2*h,Math.cos(a)*R+.03)},u=>u),fl,false));m.renderOrder=8;m.frustumCulled=false}}
    for(const s of[-1,1]){const e=add(neck,sk(sph(.05,10)),both);e.position.set(s*.278,.245,.005);e.scale.set(.5,1.1,.8)}{const n=add(neck,sk(con(.02,.055,6)),both,false);n.position.set(0,.215,.319);n.rotation.x=-.25}add(spine,sk(cyl(.088,.105,.14,14).translate(0,.51,.005)),both);
    /* hair: every lock runs from the crown over the skull; a, which way; to, how far down; up, how much air under it; out, how it flicks at the end */
    const D='#33211a',E='#a5794c',lk=(a,to,w,{up=.05,out=.05,tw=0,from=.12}={})=>[[0,.2,.42,.64,.84,1].map(t=>{const th=mix(from,to,t),b=a*(1-.0*t)+tw*t*t,r=.312+up*Math.sin(PI*Math.min(1,t*1.15))+out*t*t*t;return[Math.sin(th)*Math.sin(b)*r*1.01,.3+Math.cos(th)*r,-.035+Math.sin(th)*Math.cos(b)*r]}),w,.5,0,.22,D,E];
    {const front=[],back=[],j=i=>Math.sin(i*12.9898)*.5+.5;
      // the fringe starts at a parting on his left and most of it falls the other way
      const fr=(x0,z0,x1,y1,w,lift,c0=D,c1=E)=>{const z1=Math.sqrt(Math.max(.01,.345*.345-x1*x1*.95-(y1-.29)*(y1-.29)))-.0;return[[[x0,.585,z0],[mix(x0,x1,.3),.64+lift,z0+.1],[mix(x0,x1,.62),.585+lift*.8,.265-.12*Math.abs(x1)],[mix(x0,x1,.88),mix(.56,y1,.6),z1+.015],[x1,y1,z1+.018],[x1*1.1+.03*Math.sign(x1-x0),y1-.06,z1+.012]],w,.5,0,.2,c0,c1]};
      for(const[x0,z0,x1,y1,w,l]of[[.06,.1,-.02,.4,.05,.035],[.05,.09,-.1,.36,.056,.05],[.04,.07,-.165,.375,.05,.055],[.03,.04,-.235,.325,.058,.045],[.02,.0,-.29,.3,.054,.03],[.0,-.04,-.325,.22,.054,.02],[.08,.1,.05,.43,.045,.03],[.09,.09,.125,.385,.052,.04],[.1,.07,.2,.375,.05,.04],[.11,.03,.262,.31,.056,.03],[.12,-.01,.31,.27,.052,.02],[.13,-.05,.335,.19,.05,.01]])front.push(fr(x0,z0,x1,y1,w,l));
      for(const[x0,x1,y1]of[[.06,-.06,.45],[.04,-.2,.42],[.09,.17,.46]])front.push(fr(x0,.12,x1,y1,.036,.075,'#5a3820','#c99254'));
      for(let i=0;i<13;i++){const a=1.15+i/12*(TAU-2.3);back.push(lk(a,1.72+.24*j(i),.066,{up:.06,out:.06+.05*j(i+3),tw:.12*(j(i+7)-.5)}))}
      for(let i=0;i<12;i++){const a=.8+i/11*(TAU-1.6);back.push(lk(a,1.42+.25*j(i+20),.064,{up:.075,out:.1+.06*j(i+9),tw:.4*(j(i+5)-.5)}))}
      for(let i=0;i<11;i++){const a=.9+i/10*(TAU-1.8);back.push(lk(a,.98+.22*j(i+40),.056,{from:.22,up:.08,out:.12+.06*j(i+2),tw:.5*(j(i+15)-.5)}))}
      for(const s of[-1,1])for(const[a,to]of[[1.3,1.72],[1.55,1.9],[1.8,2.02],[2.05,2.0]])back.push(lk(s*a,to,.066,{up:.03,out:.03,tw:-s*.08}));
      // some that will not lie down
      for(const[x,z,dx,dy,dz,w]of[[.1,-.02,.16,.1,.02,.05],[-.02,-.1,-.17,.11,-.06,.052],[.06,-.16,.13,.09,-.14,.05],[-.12,-.02,-.2,.05,.05,.046],[.17,-.1,.18,.03,-.04,.046],[-.1,-.2,-.12,.05,-.17,.05]]){const y=.3+Math.sqrt(.092-x*x-(z+.04)*(z+.04))-.02;back.push([[[x,y,z],[x+dx*.25,y+dy*.6,z+dz*.25],[x+dx*.6,y+dy*.95,z+dz*.6],[x+dx,y+dy*.75,z+dz]],w,.5,0,.25,D,E])}
      // his own hair, but nothing in it lies down any more: parted, blown to both sides, every end flicked out and up
      const fore=[],K0='#24160f',K1='#8a6038',wild=(x0,z0,x1,y1,w,l,f)=>{const q=fr(x0,z0,x1,y1,w,l,K0,K1),s=Math.sign(x1-x0),e=q[0];e[4]=[x1+s*.02*f,y1+.01,e[4][2]+.03*f];e[5]=[x1+s*.095*f,y1+.015*f,e[5][2]+.01];return q};
      for(const[x0,z0,x1,y1,w,l,f]of[[.05,.13,-.12,.44,.05,.1,.75],[.04,.1,-.215,.405,.056,.115,1],[.03,.06,-.285,.345,.058,.1,1.1],[.02,.02,-.33,.25,.056,.075,1.1],[.0,-.03,-.35,.14,.052,.04,1],[.09,.11,.17,.44,.048,.085,.8],[.1,.07,.25,.39,.055,.095,1],[.11,.03,.31,.31,.056,.075,1.1],[.12,-.01,.345,.21,.054,.05,1.1],[.13,-.05,.355,.12,.05,.03,1]])fore.push(wild(x0,z0,x1,y1,w,l,f));
      for(const[x0,x1,y1,w]of[[.065,-.015,.36,.03],[.05,-.085,.315,.034],[.085,.095,.385,.03]])fore.push(fr(x0,.12,x1,y1,w,.075,'#2c1b12','#a5794c'));
      for(let i=0;i<11;i++){const x=(i-5)/5,a=Math.abs(x);fore.push([[[x*.15+.03,.585-.03*a,.05-.05*a],[x*.24+.02,.7-.07*a+.03*j(i),.03],[x*.34,.755-.14*a+.06*j(i+3),-.07],[x*.46+.1*(j(i+6)-.5),.77-.24*a+.13*j(i+1),-.2-.09*j(i)]],.055,.5,0,.2,K0,K1])}
      // the light throws it back off his neck, and there turns out to be a good deal more of it
      const mane=[];for(let i=0;i<13;i++){const x=(i-6)/6,a=Math.abs(x);mane.push([[[x*.17,.6-.05*a,.03-.05*a],[x*.25,.69-.12*a*a+.03*j(i),-.08],[x*.31,.68-.15*a+.04*j(i+3),-.24],[x*.35+.03*(j(i)-.5),.57-.14*a+.05*j(i+5),-.41],[x*.42+.09*(j(i+9)-.5),.44-.2*a+.13*j(i+2),-.56-.1*j(i+7)]],.07,.5,0,.3,'#24160f','#8a6038'])}
      for(let i=0;i<13;i++){const x=(i-6)/6,a=Math.abs(x);mane.push([[[x*.25,.54-.08*a,-.03],[x*.32,.5-.12*a,-.16],[x*.35,.35-.1*a,-.31],[x*.39,.17-.08*j(i),-.4],[x*.45+.1*(j(i+4)-.5),-.02-.15*j(i+1),-.47-.1*j(i+6)]],.075,.45,0,.4,'#24160f','#8a6038'])}
      for(const s of[-1,1])for(let i=0;i<6;i++){const k=i/5;mane.push([[[s*(.2+.01*i),.5-.02*i,.1-.05*i],[s*(.305+.008*i),.42-.04*i,.07-.075*i],[s*(.335+.01*i),.28-.05*k,-.02-.075*i],[s*(.345+.05*j(i+s+2)),.13-.08*k,-.12-.07*i],[s*(.38+.09*j(i+3)),.0-.12*j(i),-.2-.08*i]],.056,.45,0,.35,'#24160f','#8a6038'])}
      const shine='outgoingLight+=vec3(.13,.08,.035)*smoothstep(.075,.0,abs(vO.y-.52+.012*sin(vO.x*31.+vO.z*13.)));',hm=(who,off)=>stuff(L(null,{emissive:'#1c0f08'}),{who,off,rim:.45,more:shine});
      own(1,add(neck,locks(front),hm(1,offF)));own(2,add(neck,locks(fore),hm(2,offF)));add(neck,tint(new T.SphereGeometry(.306,24,18,0,TAU,0,1.95).translate(0,.3,-.045),'#24160f'),hm(0));add(neck,tint(new T.SphereGeometry(.3,20,14).scale(.93,1,.9).translate(0,.27,-.085),'#24160f'),hm(0));own(1,add(neck,locks(back),hm(1)));own(2,add(neck,locks(mane,V(0,.3,-.04)),hm(2,offH)))}

    /* ---- the scarf: the same one, all the way through. It is the only colour he has afterwards ---- */
    {const m=stuff(L(null,{side:T.DoubleSide,emissive:color,emissiveIntensity:.2}),{off:offS,rim:.35,more:'outgoingLight*=.9+.1*sin(vO.y*70.+vO.x*26.);'}),dk=new T.Color(color).multiplyScalar(.72).getStyle(),q=sheet(40,8,(u,v)=>{const a=u*TAU,b=v*TAU,r=.182+.068*Math.cos(b)+.016*Math.sin(a*5+b),y=.522+.066*Math.sin(b)+.022*Math.cos(a)+.012*Math.sin(a*3);return V(Math.sin(a)*r*1.06,y-.03*Math.cos(a),Math.cos(a)*r)},()=>0);add(spine,tint(q,color),m);
      for(const[x,l,t]of[[-.07,.95,0],[.07,.78,.05]])add(spine,tint(sheet(6,20,(u,v)=>V(x+(u-.5)*(.12+.05*v)+x*2.2*v+.05*Math.sin(v*6+t*30)*v,.52-l*v*.86,-.2-.1*v-.15*Math.sin(v*2.2)-t+.03*Math.sin(u*PI*2+v*5)*(.4+v)),(u,v)=>v*1.35),t?dk:color),m)}

    /* ================= before: a young man on a road ================= */
    const LEA='#7a4e2c',LEA2='#523219',LIN='#ece0c4',WOOL='#5d6a4c',WOOL2='#46523a',TRO='#4e4b58',BRS='#c9a052',ROLL='#b08a5a';
    wore(spine,(p,m,g)=>{p(lathe([[.01,-.01],[.185,-.01],[.182,.14],[.212,.35],[.165,.47],[.01,.5]],24),LIN,0,0,0,0,0,0,[1.05,1,.86]);
      p(lathe([[.2,-.05],[.2,.14],[.23,.35],[.188,.485]],24,.3),LEA,0,0,0,0,0,0,[1.06,1,.9]);for(const s of[-1,1]){p(slab(.028,.44,.02,.007),LEA2,s*.068,.215,.186,-.03,s*.3,s*.04);for(const y of[.15,.25,.35])m(sph(.011,6),BRS,s*.082,y,.203)}for(const y of[.14,.22,.3])p(slab(.12,.012,.012,.004),LEA2,0,y+.02,.19,0,0,y>.2&&y<.25?.35:-.35);
      p(cyl(.212,.216,.07,20),LEA2,0,.03,0,0,0,0,[1.05,1,.9]);m(slab(.085,.075,.03,.01),BRS,0,.03,.2);p(slab(.05,.045,.034,.01),LEA2,0,.03,.204);
      // satchel strap, satchel, a bedroll and a lamp for the road
    });
    const n0=form[1].length;wore(spine,(p,m,g)=>{p(tor(.262,.02,40),LEA2,.0,.25,0,PI/2,.72,0,[1.06,.86,1.4]);m(slab(.05,.05,.02,.008),BRS,-.075,.33,.222,-.1,0,-.75);
      p(cyl(.085,.085,.5,16),ROLL,0,.36,-.31,0,0,PI/2);for(const s of[-1,1]){p(tor(.088,.013,18),LEA2,s*.14,.36,-.31,0,PI/2,0);p(cyl(.06,.06,.012,14),'#d9b886',s*.253,.36,-.31,0,0,PI/2);p(tor(.036,.008,14),LEA,s*.257,.36,-.31,0,PI/2,0)}
      p(slab(.3,.3,.12,.04),LEA,0,.17,-.245);p(slab(.31,.12,.13,.03),LEA2,0,.27,-.247);m(slab(.05,.05,.02,.007),BRS,0,.2,-.312);
      m(cyl(.05,.055,.02,10),BRS,-.26,.08,-.25);m(cyl(.02,.05,.035,10),BRS,-.26,.2,-.25);g(cyl(.036,.036,.09,10),'#ffffff',-.26,.137,-.25);for(let i=0;i<4;i++)m(cyl(.005,.005,.1,4),BRS,-.26+.044*Math.cos(i*PI/2+.7),.137,-.25+.044*Math.sin(i*PI/2+.7));m(tor(.026,.005,12),BRS,-.26,.238,-.25);
      // a short cloak thrown back, its hood down
      p(lathe([[.17,.54],[.24,.515],[.32,.45],[.345,.34],[.35,.27]],30,.62),WOOL,0,0,-.01,0,0,0,[1.06,1,.92]);p(lathe([[.352,.285],[.356,.25],[.35,.248]],30,.62),WOOL2,0,0,-.01,0,0,0,[1.06,1,.92]);p(tor(.15,.075,20,PI*1.1),WOOL2,0,.5,-.09,PI/2+.35,0,PI*.95,[1.2,1,.8]);p(sph(.13,12),WOOL,0,.47,-.21,.3,0,0,[1.25,.95,.7])});pack.push(...form[1].slice(n0));
    wore(skirt,(p,m)=>{p(lathe([[.2,-.04],[.225,-.12],[.262,-.235]],26,.2),LIN,0,0,0,0,0,0,[1.04,1,.94]);p(lathe([[.212,-.03],[.24,-.12],[.272,-.2]],26,.5),LEA,0,0,0,0,0,0,[1.04,1,.94]);p(slab(.11,.12,.06,.02),LEA,.235,-.1,.08,0,1.0,.05);p(slab(.115,.05,.066,.018),LEA2,.237,-.06,.083,0,1.0,.05);m(sph(.012,6),BRS,.268,-.085,.1);p(slab(.075,.09,.05,.018),LEA2,-.225,-.09,.1,0,-.95,-.05)});
    for(const[a,e,h,s]of[[aR,eR,hR,-1],[aL,eL,hL,1]]){wore(a,p=>{p(cap(.082,.13),LIN,0,-.09,0);p(sph(.092,12),LIN,0,0,0,0,0,0,[1,.95,1]);p(tor(.078,.018,16),'#d6c8a6',0,-.2,0,PI/2)});
      wore(e,p=>{p(cap(.056,.13),SK,0,-.09,0);p(cyl(.066,.062,.12,14),s<0?LEA:'#d8ccb0',0,-.13,0);for(const y of[-.095,-.13,-.165])p(tor(.065,.007,14),s<0?LEA2:'#b7a884',0,y,0,PI/2+.14*(s<0?0:1))});
      wore(h,p=>{p(sph(.057,12),SK,0,-.025,0);for(let f=-1;f<2;f++)p(cap(.0165,.04),SK,f*.029,-.075,.018,-.7);p(cap(.016,.035),SK,s*-.05,-.045,.032,-.5,0,s*.5);p(cyl(.062,.06,.03,12),s<0?LEA2:'#d8ccb0',0,.008,0)})}
    for(const[t,k,f,s]of[[tL,kL,fL,1],[tR,kR,fR,-1]]){wore(t,p=>{p(cyl(.108,.098,.3,14),TRO,0,-.12,0);if(s<0)p(slab(.09,.09,.02,.01),'#6d6552',-.02,-.16,.096,0,-.1,.1)});wore(k,(p,m)=>{p(sph(.1,12),TRO,0,0,0);p(cyl(.1,.085,.13,14),TRO,0,-.05,0);p(cyl(.1,.082,.2,14),LEA,0,-.17,0);p(cyl(.116,.112,.05,14),LEA2,0,-.085,0);for(const y of[-.14,-.2]){p(tor(.092,.009,14),LEA2,0,y,0,PI/2+.1*s);m(sph(.013,6),BRS,s*.09,y,.02)}});
      wore(f,p=>{p(slab(.145,.09,.2,.035),LEA,0,-.02,.03);p(sph(.076,12),LEA,0,-.022,.135,0,0,0,[1,.72,1.15]);p(slab(.15,.026,.31,.008),'#33200f',0,-.068,.06);p(tor(.066,.01,12,PI),LEA2,0,-.01,.1,.3,0,0)})}

    /* ================= after ================= */
    /* ---- body: a black shirt without sleeves, open at the throat; half a breastplate over the heart side of the steel arm ---- */
    const TS=[1.16,1,.86];
    wear(spine,(p,m,gd,g,s,h)=>{p(lathe([[.202,-.05],[.196,.08],[.216,.2],[.25,.335],[.236,.42],[.165,.48],[.09,.51]],30),BLK,0,0,-.002,0,0,0,TS);
      // open a hand's width at the throat, and laced
      {const v=new T.Shape;v.moveTo(-.075,.02);v.lineTo(.075,.02);v.lineTo(.012,-.19);v.lineTo(-.012,-.19);v.closePath();s(new T.ExtrudeGeometry(v,{depth:.01,bevelEnabled:false}),SK,0,.46,.206,-.13)}for(const q of[-1,1])p(slab(.022,.23,.018,.006),COAL,q*.046,.362,.222,-.13,q*.1,q*-.3);
      // the seams of it
      for(const q of[-1,1])p(tube([[q*.215,.42,.12],[q*.17,.28,.185],[q*.13,.12,.175],[q*.12,-.03,.178]],.006,16,4),COAL);p(tube([[0,.26,.222],[0,.1,.18],[0,-.03,.178]],.005,12,4),COAL);
      gd(tor(.022,.0055,16),GD,.0,.35,.232,-.2);
      // steel on the right side only
      const K=(w,l,h,x,y,z,a,b,cc,col=ST,e=0)=>{m(kite(w,l,h),col,x,y,z,a,b,cc);if(e)for(const q of edge(w,l,h))gd(q,GD,x,y,z,a,b,cc)};
      const chest=band(-1.75,.1,.5,.2,.25,.236,{bulge:.035,dip:.03,sq:.9});plate(h,chest,A1,GD,18,8,.0085);plate(h,on1(chest,.2,.86,.18,.72,.01),B1,GD,10,6,.0055);g(slab(.012,.13,.012,.004),'#ffffff',-.115,.37,.262,-.06,-.42,-.35);
      for(let i=0;i<2;i++)plate(h,band(-1.7,.0-.12*i,.235-.07*i,.14-.07*i,.232-.008*i,.226-.006*i,{dip:.02,sq:.93}),i?A1:B1,GD,14,3,.006);plate(h,band(PI,PI+1.6,.5,.16,.24,.23,{bulge:.03,sq:.92}),A1,GD,14,6,.008);
      // a strap across to hold it
      p(tor(.272,.017,44),'#5a4029',.0,.27,0,PI/2,-.72,0,[1.08,.84,1.5]);gd(slab(.05,.05,.018,.007),GD,.075,.355,.215,-.12,0,.72);
      // the sash, wound three times
      for(let i=0;i<3;i++)p(tor(.2+.004*i,.03,26),i%2?'#8f7a52':'#a68c5c',0,-.035+.04*i,0,PI/2+.05*(i-1),.05*(1-i),0,[1.1,.9,1.1]);p(sph(.045,10),'#a68c5c',.13,.0,.175,0,0,.4,[1.2,1,.8])});
    // the ends of the sash
    for(const[x,l,q]of[[.12,.46,0],[.165,.36,.03]])own(2,add(skirt,tint(sheet(4,12,(u,v)=>V(x+(u-.5)*(.075+.02*v)+.05*v,-.1-l*v,.19-q+.09*v+.012*Math.sin(u*PI)),(u,v)=>v*1.1),q?'#8f7a52':'#a68c5c'),stuff(L(null,{side:T.DoubleSide,emissive:'#1a1408'}),{who:2,off:offR,rim:.4})));
    /* a long coat worn from the waist, open in front, torn along the end; the torn edge holds the light */
    const torn=(k,x='')=>`float n0=ns(vec3(vO.x*11.,vO.y*4.,vO.z*11.))*.65+ns(vec3(vO.x*29.,vO.y*10.,vO.z*29.))*.35,ed=${k}+.34*n0-vs;if(ed<0.)discard;outgoingLight+=vec3(2.2,1.15,.28)*smoothstep(.05,.0,ed)*(.12+1.1*au);${x}if(gl_FrontFacing==(dot(normal,vViewPosition)<0.))outgoingLight*=.55;`;
    own(2,add(skirt,tint(sheet(60,16,(u,v)=>{const a=.62+u*(TAU-1.24),b=.5-.5*Math.cos(a),w=Math.pow(v,1.1);return V(Math.sin(a)*(.218+.24*w+.03*v*Math.sin(a*8)),-.05-(.56+.12*b)*v,Math.cos(a)*(.2+.3*w+.03*v*Math.sin(a*8+1)))},(u,v)=>v*1.06),'#d9d0bd'),stuff(L(null,{side:T.DoubleSide,emissive:'#2a251c'}),{who:2,off:offR,rim:.55,more:torn('.78')})));
    // and a cape down his back, to the calf; it leaves both arms alone
    own(2,add(spine,tint(sheet(40,18,(u,v)=>{const a=PI+(u-.5)*mix(2.3,3.0,v),w=Math.pow(v,.8);return V(Math.sin(a)*(.235+.33*w+.025*v*Math.sin(u*27)),.485+.02*Math.sin(u*PI)-(1.25+.1*u)*v,Math.cos(a)*(.215+.36*w+.035*v*Math.sin(u*27+1)))},(u,v)=>v*1.08),'#e6decb'),stuff(L(null,{side:T.DoubleSide,emissive:'#2a251c'}),{who:2,off:offC,rim:.6,more:torn('.8')})));
    wear(spine,(p,m,gd)=>{for(const q of[-1,1]){gd(tor(.034,.01,14),GD,q*.2,.45,.155,-.25,q*.55,0);gd(oct(.017,.017,.012),GD,q*.2,.45,.16)}});

    /* ---- the arms: one is steel to the shoulder, the other is his own ---- */
    wear(aR,(p,m,gd,g,s,h)=>{p(cap(.078,.14),UN,0,-.1,0);plate(h,band(-PI,PI,-.09,-.2,.098,.088,{bulge:.008}),B1,GD,14,3,.006);
      for(const[t0,t1,R,W1,f,c]of[[1.15,1.95,.142,1.3,.012,A1],[.6,1.45,.165,1.4,.02,B1],[-.95,.9,.19,1.5,.045,A1]])plate((q,c0)=>h(q,c0,-.03,.0,0),lame(-1,t0,t1,R,W1,f),c,GD,14,6,.0085);
      // it stands up on the outside, so that from the front you see which arm it is
      plate(h,(u,v)=>V(-.02-.19*(u-.1)-.03*v,.16+.05*u+v*(.16+.1*u)*(1-.35*Math.abs(2*u-1)),.02+.13*Math.sin(u*PI)*(1-v)-.12*v),A1,GD,8,5,.0075);g(slab(.012,.012,.17,.004),'#ffffff',-.2,.115,0)});
    wear(eR,(p,m,gd,g,s,h)=>{p(cap(.062,.12),UN,0,-.09,0);h(sph(.08,12),B1);plate(h,(u,v)=>V(-(.06+.1*v-.02*Math.abs(2*u-1)),.02+(u-.5)*.19*(1-.4*v)+.07*v,-.02-.09*v),A1,GD,6,3,.0065);
      const q=band(-PI/2-PI*.98,-PI/2+PI*.98,-.03,-.21,.112,.082,{rise:.06,bulge:.006});plate(h,q,A1,GD,18,5,.008);plate(h,on1(q,.34,.66,.1,.86,.008),B1,GD,6,4,.005);g(slab(.012,.11,.014,.003),'#ffffff',-.118,-.11,0)});
    wear(hR,(p,m,gd,g,s,h)=>{h(sph(.064,12),UN,0,-.025,0);plate(h,(u,v)=>{const w=(u-.5)*2.7;return V(Math.sin(w)*.074,.01-.095*v,Math.cos(w)*.07+.014*v)},A1,GD,8,3,.0055);for(let f=-1.5;f<2;f++){h(slab(.031,.05,.046,.012),A1,f*.034,-.09,.034,-.5);g(oct(.009,.009,.006),'#ffffff',f*.034,-.082,.062)}h(slab(.034,.055,.038,.01),A1,.06,-.045,.035,-.4,0,-.5)});
    wear(aL,(p,m,gd,g,s)=>{s(lathe([[.004,.088],[.05,.075],[.079,.035],[.085,-.01],[.079,-.06],[.081,-.105],[.076,-.15],[.063,-.2],[.058,-.235],[.004,-.26]].reverse(),20),SK,-.006,0,0);p(tor(.077,.014,18),'#5a4029',0,-.155,0,PI/2+.1);p(lathe([[.112,.03],[.104,.075],[.06,.11],[.01,.115]],18),BLK,-.02,-.005,0,0,0,.12)});
    wear(eL,(p,m,gd,g,s)=>{s(lathe([[.004,.05],[.05,.035],[.064,-.0],[.07,-.05],[.064,-.1],[.05,-.17],[.046,-.22],[.004,-.23]].reverse(),18),SK,0,0,0);for(let i=0;i<7;i++)p(tor(.059+.003*Math.sin(i*2),.0125,16),i%3?IV:'#bfb294',0,-.1-.0175*i,0,PI/2+.12*(i%2?1:-1),.1*(i%2?-1:1),0)});
    wear(hL,(p,m,gd,g,s)=>{p(sph(.06,12),IV,0,-.022,0);for(let f=0;f<4;f++){const x=(f-1.5)*-.029;s(cap(.0155,.034),SK,x,-.085,.012,-.25);s(cap(.0145,.028),SK,x,-.118,.026,-.75)}s(cap(.0165,.036),SK,-.056,-.05,.032,-.5,0,.5);p(sheet(2,6,(u,v)=>V(.03+(u-.5)*.022+.04*v,.01-.16*v,-.05-.03*v),()=>0),IV)});

    /* ---- legs ---- */
    for(const[t,k,f,q]of[[tL,kL,fL,1],[tR,kR,fR,-1]]){
      wear(t,p=>{p(cyl(.118,.112,.38,14),BLK,0,-.15,0);p(sph(.12,12),BLK,0,.02,0)});
      wear(k,(p,m,gd,g,s,h)=>{p(sph(.112,12),BLK,0,.01,0);p(cyl(.114,.092,.14,14),BLK,0,-.05,0);p(cyl(.086,.076,.28,12),UN,0,-.16,0);const l=band(-2.4,2.4,-.055,-.3,.106,.09,{bulge:.012,keel:.012,kw:.3});plate(h,l,A1,GD,16,5,.0075);plate(h,on1(l,.37,.63,.1,.88,.008),B1,GD,7,4,.005);
        plate(h,band(-1.15,1.15,.1,-.06,.1,.106,{bulge:.032,keel:.022,dip:.05,rise:.04}),B1,GD,10,5,.007)});
      wear(f,(p,m,gd,g,s,h)=>{p(slab(.15,.026,.31,.008),'#0d0c10',0,-.068,.055);p(sph(.08,10),UN,0,-.0,-.01);const toe=(z0,z1,r0,r1,h0,h1)=>(u,v)=>{const w=(u-.5)*PI,o=1-Math.abs(2*u-1);return V(Math.sin(w)*mix(r0,r1,v),-.066+Math.cos(w)*mix(h0,h1,v),mix(z0,z1,v)+.045*o*v)};plate(h,toe(-.08,.05,.086,.084,.12,.09),A1,GD,10,3,.0055);plate(h,toe(.03,.11,.086,.08,.085,.068),B1,GD,10,3,.0055);plate(h,toe(.09,.21,.082,.04,.064,.022),A1,GD,10,3,.0055)})}
    // his legs are longer than other people's here
    const TH=.27,SHN=.25;

    /* ---- the light. The Sovereign stands in a dark that eats the room; this one is a morning. Nothing burns: long rays from low behind him, threads of
       it going round him, and all of it on its way to his hands ---- */
    const AU={t:wind,k:U.au},board=(y,sx,sy,back,fs)=>{const m=add(g,new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:AU,vertexShader:`varying vec2 q;void main(){q=position.xy;vec4 c=viewMatrix*vec4((modelMatrix*vec4(0.,${y.toFixed(2)},0.,1.)).xyz,1.);c.xyz*=1.+${back.toFixed(2)}/length(c.xyz);c.xy+=q*vec2(${sx.toFixed(2)},${sy.toFixed(2)});gl_Position=projectionMatrix*c;}`,fragmentShader:'varying vec2 q;uniform float t,k;'+NOISE+fs}),false);m.frustumCulled=false;return m};
    const glow=board(.95,2.5,2.5,1.1,`void main(){vec2 p=q-vec2(0.,-.12);float r=length(p),a=atan(p.x,p.y),up=smoothstep(2.3,.7,abs(a)),
        ray=pow(ns(vec3(a*3.1,t*.16,1.))*.62+ns(vec3(a*8.3,t*.24,5.))*.38,2.6)*3.,far=smoothstep(1.,.12,r+.25*ns(vec3(a*5.,t*.2,9.))),core=exp(-r*r*9.);
        gl_FragColor=vec4((vec3(1.25,.68,.2)*ray*far*far*up*.62+vec3(1.,.6,.24)*core*.55+vec3(.5,.26,.07)*exp(-r*r*3.)*.45)*k*smoothstep(1.,.75,length(q)),1.);}`);
    // four threads, each round him at its own slant; they pass in front of him too
    const TH4=[],thM=o=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{...AU,o:{value:o}},vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 q;uniform float t,k,o;void main(){float e=abs(q.y-.5)*2.,h=q.x,b=smoothstep(0.,.75,h)*smoothstep(1.,.97,h);gl_FragColor=vec4((vec3(2.6,1.55,.55)*smoothstep(.45,.1,e)+vec3(.9,.45,.1)*(1.-e)*(1.-e))*b*k*(.75+.25*sin(t*3.+o)),1.);}'});
    for(const[y,r,n,w,s]of[[.38,.72,.3,.05,1.1],[.75,.6,-.34,.042,-1.35],[1.1,.66,.26,.05,.95],[1.5,.5,-.2,.034,-1.6]]){const q=sheet(56,1,(u,v)=>{const a=u*4.1*Math.sign(s),R=r*(1+.12*Math.sin(u*7));return V(Math.sin(a)*R,(v-.5)*w*Math.sin(Math.min(1,u*1.3)*PI*.8+.25)+.1*Math.sin(u*5)+.2*u,Math.cos(a)*R)},()=>0),c=[];for(let i=0,p=q.attributes.position.count;i<p;i++)c.push(0,0);
      const N=q.attributes.position.count,cols=57;for(let i=0;i<N;i++){const row=N===cols*2?Math.floor(i/cols):0,col=i%cols;c[2*i]=col/56;c[2*i+1]=row}q.setAttribute('uv',new T.Float32BufferAttribute(c,2));const m=add(g,q,thM(y*9),false);m.position.y=y;m.rotation.order='YXZ';m.renderOrder=6;m.frustumCulled=false;TH4.push({m,n,s})}
    // what he has instead of a sword
    const grip=[hR,hL].map((hand,i)=>{const m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{...AU,o:{value:i*3}},vertexShader:'varying vec2 q;void main(){q=position.xy;vec4 c=viewMatrix*vec4((modelMatrix*vec4(0.,-.05,0.,1.)).xyz,1.);c.xyz*=1.-.12/length(c.xyz);c.xy+=q*.36;gl_Position=projectionMatrix*c;}',fragmentShader:'varying vec2 q;uniform float t,k,o;'+NOISE+'void main(){float r=length(q),a=atan(q.y,q.x),s=pow(ns(vec3(cos(a)*4.5,sin(a)*4.5,o+t*1.3)),4.)*3.5,l=s*smoothstep(.85,.1,r)*smoothstep(.05,.25,r);gl_FragColor=vec4((vec3(1.1,.62,.2)*exp(-r*r*16.)*.6+vec3(1.7,.95,.3)*l*.7+vec3(.6,.28,.06)*exp(-r*r*5.)*.4)*k*smoothstep(1.,.7,r),1.);}'}));m.frustumCulled=false;m.renderOrder=7;hand.add(m);return m});
    const floor=add(g,new T.PlaneGeometry(3.6,3.6).rotateX(-PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:AU,vertexShader:'varying vec2 q;void main(){q=position.xz/1.8;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 q;uniform float t,k;'+NOISE+`void main(){float r=length(q),n=ns(vec3(q*7.,1.))*.6+ns(vec3(q*17.,4.))*.4,cr=smoothstep(.03,.004,abs(n-.5))*smoothstep(.85,.15,r),p=fract(t*.32),w=smoothstep(.05,.0,abs(r-p*.95))*(1.-p);gl_FragColor=vec4((vec3(.9,.42,.08)*exp(-r*r*6.)*.7+vec3(1.6,.85,.25)*cr*(.2+.3*sin(t*2.-r*6.))*step(.12,r)+vec3(1.3,.7,.2)*w*.7)*k*smoothstep(1.,.8,r),1.);}`}),false);floor.position.y=.035;floor.renderOrder=1;
    const MN=34,motes=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:new T.Color(3.2,1.8,.5)}),MN),O=new T.Object3D;motes.frustumCulled=false;g.add(motes);

    /* In the hall he is the young man. Give him a room with something in it (o.clock: a fight has him) and he changes, by himself. Every move
       makes it worse (rage), and so does being hit. raw: the armour is gone and the eyes are still red. turn, aura: set them to hold him still */
    const auto={k:0,to:0,t:0},say=o.play;Object.assign(o,{turn:null,aura:null,rage:0,raw:0,spent:0,fist:()=>hR.getWorldPosition(V()),get ready(){return auto.k>.98},
      play(n){say.call(o,n==='guard'&&!auto.to&&o.turn==null?'idle':n)}});
    const change=(dt,now,fx,name)=>{const want=o.spent?0:o.clock||!fx?1:0;if(!o.clock){o.rage=0;o.raw=0;o.spent=0}if(want!==auto.to){auto.to=want;auto.t=0;if(name==='guard'||name==='idle')o.play(want&&fx?'change':'guard')}
      if(!fx){auto.k=want;return}const was=auto.k;auto.t+=dt;auto.k=want?Math.min(1,was+dt/1.05):Math.max(0,was-dt/.7);if(auto.k===was)return;
      const y=mix(-.1,1.75,auto.k),p=g.position;for(let i=0;i<4;i++){const a=now*9+i*1.57;fx.emit(V(p.x+Math.cos(a)*.42,p.y+y,p.z+Math.sin(a)*.42),V(-Math.sin(a)*1.4,1.2+Math.random()*1.4,Math.cos(a)*1.4),i%2?'gold':'spark',.15,.02,.5,{soft:true})}fx.lit(V(p.x,p.y+y,p.z+.6),'#ffb850',9);
      if(want&&auto.k>=1){fx.ring(V(p.x,p.y+.06,p.z),3,'#ffd070');for(let i=0;i<26;i++){const a=i*2.4;fx.emit(V(p.x,p.y+.9,p.z),V(Math.cos(a)*3.4,1+Math.random()*3,Math.sin(a)*3.4),i%3?'gold':'fire',.18,.02,.55,{soft:true,drag:2})}}};
    // a picture of where he was is a picture of him, not of the light round him
    const shot=o.ghost,airy=[glow,floor,motes,...grip,...TH4.map(q=>q.m)];o.ghost=(...a)=>{const v=airy.map(m=>m.visible);for(const m of airy)m.visible=false;shot(...a);airy.forEach((m,i)=>m.visible=v[i])};
    let first=true,a0=0,on=-1;const was=V(),vel=V(),A=V(),Qi=new T.Quaternion,lag=(node,k,r)=>{A.copy(vel).multiplyScalar(-k);A.y-=.02;if(A.length()>r)A.setLength(r);node.getWorldQuaternion(Qi).invert();return A.applyQuaternion(Qi)};
    return(dt,now,fx,name)=>{wind.value=now;if(o.turn==null)change(dt,now,fx,name);const k=cl(o.raw?0:o.turn??auto.k),glow0=o.aura??(o.raw?.3:auto.k*(.22+.12*Math.min(o.rage,5))),st=k<=0?1:k>=1?2:3,kk=o.raw?1:k*k*(3-2*k);a0+=(glow0-a0)*(1-Math.exp(-dt*4));U.au.value=a0;U.ey.value+=((o.raw?1.9:a0*1.25)-U.ey.value)*(1-Math.exp(-dt*5));U.fy.value=g.position.y;U.cy.value=st===1?-1e3:st===2?1e3:g.position.y+mix(-.25,2.35,k);U.cf.value=o.raw?1e3:U.cy.value;
      const so=st+(o.raw?8:0);if(so!==on){on=so;const sf=o.raw?2:st;for(const w of[1,2]){for(const m of form[w])m.visible=!!(st&w);for(const m of mien[w])m.visible=!!(sf&w)}if(o.raw)for(const m of pack)m.visible=false}
      const LG=mix(1,1.27,kk);kL.position.y=kR.position.y=-TH*LG;fL.position.y=fR.position.y=-SHN*LG*(1+.02*kk);
      if(first||g.position.distanceTo(was)>2.5){first=false;was.copy(g.position);vel.set(0,0,0)}if(dt>0){A.copy(g.position).sub(was).divideScalar(dt).clampLength(0,14);vel.lerp(A,1-Math.exp(-dt*9));was.copy(g.position)}
      const up=(t,k)=>TH*(LG-1)*Math.cos(t.rotation.x)+SHN*(LG*1.02-1)*Math.cos(t.rotation.x+k.rotation.x);spin.position.y+=Math.max(up(tL,kL),up(tR,kR));neck.scale.setScalar(mix(1,.86,kk));spin.scale.multiplyScalar(mix(1,1.06,kk));offS.value.lerp(lag(spine,.1,.8),1-Math.exp(-dt*9));offF.value.copy(offH.value).multiplyScalar(.3);
      offH.value.lerp(lag(neck,.08,.6),1-Math.exp(-dt*10));offC.value.lerp(lag(spine,.08,.7),1-Math.exp(-dt*9));offR.value.lerp(lag(skirt,.06,.5),1-Math.exp(-dt*10));
      glow.visible=floor.visible=motes.visible=a0>.02;for(const{m,n,s}of TH4){m.visible=a0>.02;m.rotation.set(n+.06*Math.sin(now*.7+n*9),now*s,n*.6)}for(const m of grip)m.visible=a0>.02;if(motes.visible){for(let i=0;i<MN;i++){const h=(i*.618+now*(.16+.1*((i*7)%5)/5))%1,a=i*2.4+now*.25,r=.3+.75*((i*.37)%1)*(1-.35*h);O.position.set(Math.sin(a)*r,h*2.5,Math.cos(a)*r);O.scale.setScalar(.013*Math.sin(h*PI)*(.6+.8*((i*.71)%1))*a0);O.updateMatrix();motes.setMatrixAt(i,O.matrix)}motes.instanceMatrix.needsUpdate=true}}
  }};

/* ---------------- what he does in a fight (fight.js runs it) ---------------- */
const HUE='#ffb03c',HOT=[3.4,1.5,.35],DEEP=[1.3,.22,.04],AIR=[1.7,1.15,.6],STONE=[.075,.07,.105],EYE=[3.2,.25,.12],R=Math.random,rr=k=>(R()-.5)*2*k,UPV=V(0,1,0);
function moves(X){
  const {fx,kit,room,key,FL,pile,after,at,bump,hit,look,slot,mood}=X,K=kit.blades,W=kit.brawl,B=W.body,SKY=kit.heaven,mon=()=>X.mon,mid=k=>mon().chest().lerp(mon().head(),k),sideOf=h=>Math.sign(h.x-room.at.x)||1,BIG=key==='bash'?1.18:1,GH=[.6,.3,.08],RD=[.75,.08,.05];
  B.bind(X.body,room.at);
  const on=(h,p)=>{h.lent='b'+p;h.raw=h.spent=0;h.rage=Math.min(5,(h.rage||0)+1)},calm=j=>()=>{const h=j.h;h.lent='';look(h);h.play('guard')},off=(j,p)=>()=>j.h.lent==='b'+p&&calm(j)();
  // from the monster to whoever is in front of it; and the place where an arm is long enough
  const dir=h=>h.g.position.clone().sub(room.at).setY(0).normalize(),front=(j,r=1.75)=>at(room.at.clone().addScaledVector(slot(j).sub(room.at).setY(0).normalize(),r*BIG));
  const spray=(p,kind,n=14,v=4,s=.2)=>{for(let i=0;i<n;i++)fx.emit(p.clone().add(V(rr(.2),rr(.3),rr(.2))),V(rr(1),rr(1)+.3,rr(1)).normalize().multiplyScalar(v*(.4+R())),kind,s,.02,.35+R()*.45,{soft:true,drag:1.8})};
  const dustAt=(p,n=8,k=.8)=>fx.dust(at(p),n,k),rubble=(p,size=.2,v=8,r=1,life=1.5)=>K.shards(p,STONE,{size:size*.8,v,floor:FL,r,life});
  // a blow that means it: the air goes with it
  const smash=(p,d,k,s=2)=>{hit(p,k,HUE);K.boom(p,s,HOT,DEEP,.42);W.puff(p,d,s*1.5,AIR,.45,.6);spray(p,'fire',14,7,.22)};
  const home=(j,T=.42)=>{const h=j.h;look(h);h.play('hop');h.go(slot(j),T,'out',.7)};
  const back=(()=>{const d=Math.max(.5,room.at.z-room.wall.z-1.5*BIG);return V(0,0,-Math.min(1.3,d))})();

  /* The shoulder, and the wall behind it */
  const ram=(j,t)=>{const h=j.h;let d;
    after(t,()=>{on(h,0);look(h);h.play('scrape');mood.dim(.3);mood.wide(.3);d=dir(h)});for(let i=0;i<3;i++)after(t+.12+i*.13,()=>{dustAt(h.g.position,4,.6);bump(.06+i*.03)});
    after(t+.5,()=>{h.play('ram');h.go(front(j,1.25),.17,'in');h.ghost(GH);W.puff(h.g.position.clone().add(V(0,.9,0)),d,1.5,AIR,.35,.5);dustAt(h.g.position,8)});after(t+.58,()=>h.ghost(GH));
    after(t+.67,()=>{const p=mid(0).addScaledVector(d,.7);smash(p,d,.6,1.5*BIG);mood.shake(.5);mon().act('reel',1.1);const f=h.g.position.clone(),b=back.clone().addScaledVector(d,-.25).setY(.18);b.z=back.z;B.go(.2,k=>{B.o.copy(b).multiplyScalar(k);B.turn(-.28*k,0,0)},'in');h.go(()=>f.clone().add(V(b.x,0,b.z)),.2,'in');h.ghost(GH)});
    after(t+.87,()=>{const p=mid(.3),w=p.clone().setZ(room.wall.z+.1);W.dent(w,3.1*BIG);hit(p,1.1,HUE);K.boom(p,2.2*BIG,HOT,DEEP,.45);rubble(w.clone().add(V(0,.5,.3)),.24,9,1.2);fx.chips(w,16);fx.dust(w,18,1);dustAt(room.at,12);W.puff(w.clone().add(V(0,0,.3)),V(0,0,1),4.6*BIG,AIR,.5,.8);
      mood.shake(1);mood.flash(.2);bump(.7,.09);const o=B.o.clone();B.go(.16,k=>{const q=Math.sin(k*Math.PI);B.o.copy(o);B.sc.set(1+.14*q,1-.05*q,1-.26*q)})});
    for(let i=0;i<4;i++)after(t+1.0+i*.13,()=>{const p=mid(.8).add(V(rr(1),1,-.5));rubble(p,.13,2.5,.5);bump(.12)});
    after(t+1.12,()=>{h.play('laugh');h.go(front(j,2.1),.3,'out');W.puff(h.g.position.clone().add(V(0,1.2,0)),UPV,1.2,EYE,.4,.3)});after(t+1.42,()=>{B.free(.4,.25);mood.dim(0);mood.wide(0)});after(t+1.8,()=>{dustAt(room.at,10);bump(.25)});after(t+1.75,()=>home(j));after(t+2.2,off(j,0));return 2.35};

  /* Left, right, left, right, faster and faster; and when he runs out of hands, his head */
  const flurry=(j,t)=>{const h=j.h;let d,T=t+.24;after(t,()=>{on(h,1);look(h);h.play('ram');h.go(front(j,1.5),.18,'in');h.ghost(GH);d=dir(h);mood.dim(.34);mood.wide(.2);dustAt(h.g.position,6)});after(t+.2,()=>mon().act('bound',2.2));
    const N=20;for(let i=0;i<N;i++){const s=i%2?1:-1;after(T,()=>{h.play(s<0?'pR':'pL');const p=mid(-.15+.5*R()).addScaledVector(d,.75).add(V(-d.z*s*-.25+rr(.25),rr(.2),d.x*s*-.25));if(i%2)hit(p,.09+.006*i,HUE);else{fx.impact(p,.12+.012*i,HUE);bump(.06+.008*i)}W.puff(p,d,.9+.05*i,AIR,.24,.2);spray(p,'spark',4,6,.13);B.jolt(d,-.11-.004*i,.07);if(i>8&&i%3===0)h.ghost(GH,.18);if(i>11&&i%4===0){W.puff(p.clone().addScaledVector(d,-1.6*BIG),d,2.6,AIR,.35,-1);mood.shake(.25)}});T+=mix(.13,.045,Math.min(1,i/13))}
    after(T+.02,()=>{h.play('rear');h.go(front(j,1.3),.2,'out');mood.still(1);mood.dim(.5)});after(T+.42,()=>h.play('butt'));
    after(T+.47,()=>{mood.still(0);const p=mid(.75).addScaledVector(d,.45);smash(p,d,1.2,2.2*BIG);W.puff(p,d,5*BIG,AIR,.5,-.6);W.puff(p,UPV,3.4,EYE,.4);spray(p,'gold',22,8,.24);fx.ring(at(room.at,pile+.06),5.5,HUE);dustAt(room.at,16);mood.shake(1);mood.flash(.24);bump(.7,.1);mon().act('reel',1.1);B.jolt(d,-1.1,.5);h.go(front(j,2.0),.25,'out')});
    after(T+.85,()=>{mood.dim(0);mood.wide(0);h.play('laugh');B.free(.3)});after(T+1.15,()=>home(j));after(T+1.6,off(j,1));return T-t+1.7};

  /* One hand. Left, right, left; and then he lets go */
  const fling=(j,t)=>{const h=j.h,s=sideOf(slot(j)),PI=Math.PI,hold=()=>h.fist().sub(room.at),a0=[];let g0=V();const foot=at(room.at).add(V(s*.95*BIG,0,1.35));
    after(t,()=>{on(h,2);look(h);h.play('ram');h.go(foot,.2,'in');h.ghost(GH);mood.dim(.34);mood.wide(.6);dustAt(h.g.position,6)});after(t+.2,()=>{h.play('seize');bump(.2,.04);fx.ring(at(room.at,.7+pile),2,HUE);mon().act('bound',2.6);W.puff(at(room.at,.9),V(0,0,1),1.6,AIR,.3)});
    after(t+.42,()=>h.look(at(h.g.position).add(V(0,0,8))));
    // a: how far it leans over. It hangs from his fist by its feet
    const swing=(T,from,to,dur,clip,len=.2)=>{after(T-.13,()=>h.play(clip));after(T-dur,()=>{const o=B.o.clone(),pv=B.piv;B.go(dur,k=>{const a=mix(from,to,k),f=hold();f.y=Math.max(pile*.6+.35,f.y-.25);B.piv=0;B.turn(0,0,a);B.o.copy(o).lerp(f,Math.min(1,k*3))},'in')});
      after(T,()=>{const q=Math.sign(to),p=at(h.g.position,.25).add(V(-q*1.9*BIG,0,0));hit(p,.42+len,HUE);K.boom(p,1.7*BIG,HOT,DEEP,.4);K.rift(at(p,.07+pile*.4),4.4*BIG,[2.6,.9,.2]);rubble(p,.2,8,1.1);fx.chips(p,12);dustAt(p,18,1);W.puff(p,UPV,3.6*BIG,AIR,.42,.3);mood.shake(.6+len);bump(.45+len,.07);const f=B.o.clone(),z=to;B.go(.12,k=>{const w=Math.sin(k*PI);B.o.copy(f);B.o.y+=.22*w;B.turn(0,0,z);B.sc.set(1+.1*w,1-.12*w,1+.1*w)})})};
    swing(t+.78,0,s>0?-1.5:1.5,.34,s>0?'swL':'swR');swing(t+1.22,s>0?-1.5:1.5,s>0?1.5:-1.5,.36,s>0?'swR':'swL',.05);swing(t+1.6,s>0?1.5:-1.5,s>0?-1.5:1.5,.3,s>0?'swL':'swR',.3);
    // round, and away: it comes down where it was standing
    after(t+1.78,()=>{h.play('upper');const o=B.o.clone(),a=s>0?-1.5:1.5,top=3.1;B.piv=0;B.go(.62,k=>{B.o.copy(o).multiplyScalar(1-k);B.o.y+=Math.sin(k*PI)*top;B.piv=1.2;B.turn(0,0,mix(a,a>0?PI*2:-PI*2,k))},'lin');W.puff(h.g.position.clone().add(V(0,1.6,0)),UPV,2.4,AIR,.4,1)});
    after(t+2.1,()=>h.play('laugh'));after(t+2.4,()=>{B.piv=1.2;const p=at(room.at,.4+pile);smash(p,UPV,1.2,2.4*BIG);K.rift(at(room.at,pile*.5+.08),6.5,[2.8,1.0,.2]);W.puff(p,UPV,6*BIG,AIR,.55,.3);rubble(p,.24,10,1.4);fx.chips(p,18);dustAt(room.at,26,1);mood.shake(1.1);mood.flash(.25);bump(.85,.1);mon().act('reel',1);B.go(.3,k=>{const w=Math.sin(k*PI);B.o.set(0,0,0);B.turn(0,0,0);B.sc.set(1+.2*w,1-.34*w,1+.2*w)},'out',()=>B.free(.1))});
    after(t+2.62,()=>{mood.dim(0);mood.wide(0)});after(t+2.75,()=>home(j));after(t+3.2,off(j,2));return 3.35};

  return{
    hue:HUE,dust:'gold',fail:'pR',
    // v: 0 the shoulder, 1 the fists, 2 one hand; in a real fight they take turns
    attack(j,t,v){const h=j.h,n=j.next?v:(h.turn7=(h.turn7??-1)+1);return(t>.6&&!j.next?ram:[ram,flurry,fling][n%3])(j,t)},
    // He does not guard. He opens his arms and takes all of it, is pushed back over the floor, and laughs. Then it is his turn
    cover(j,t,len,lob){const h=j.h;let d,g0;after(t-.05,()=>{on(h,3);h.look(mon().head());h.play('open');mood.dim(.25);d=mon().head().sub(h.g.position).setY(0).normalize();g0=h.g.position.clone();j.wall=g0.clone().addScaledVector(d,.5).add(V(0,1,0));j.wall.r=.95;W.puff(g0.clone().add(V(0,1,0)),UPV,1.6,EYE,.5,.4)});
      after(t+.3,()=>h.go(g0.clone().addScaledVector(d,-.75),Math.max(.5,len),'out'));
      for(let k=.3;k<len+.1;k+=.09)after(t+k,()=>{if(!j.wall)return;const g=h.g.position;j.wall.copy(g).addScaledVector(d,.5);j.wall.y=g.y+1;for(const x of[-.16,.16])fx.emit(g.clone().add(V(-d.z*x,.05,d.x*x)),V(d.x*2+rr(1),.8+R(),d.z*2+rr(1)),'dust',.2,.5,.5,{soft:true});const p=j.wall.clone().add(V(rr(.4),rr(.5),rr(.4)));fx.emit(p,V(rr(3),1+R()*3,rr(3)).addScaledVector(d,-2),R()<.6?'fire':'gold',.17,.02,.4,{soft:true});if(k%.36<.09){W.puff(p,d,1.3,AIR,.3);bump(.08,.01);h.rage=Math.min(5,h.rage+.35)}});
      after(t+len*.55,()=>h.lent==='b3'&&h.play('laugh'));after(t+len+.12,()=>{j.wall=null;if(lob){h.play('laugh');return}h.look(mon().head());h.play('fist');h.rage=5;const f=()=>h.fist();for(let i=0;i<22;i++)after(i*.012,()=>{const a=R()*6.28,q=V(Math.cos(a),rr(1),Math.sin(a)).multiplyScalar(1.3),o=f();fx.emit(o.clone().add(q),q.multiplyScalar(-4.4),i%3?'fire':'gold',.2,.05,.24,{soft:true})})});
      if(lob){after(t+len+.6,off(j,3));after(t+len+.4,()=>mood.dim(0));return}
      after(t+len+.4,()=>{h.play('ram');h.ghost(GH);h.go(at(room.at).addScaledVector(d,-1.35*BIG),.12,'in');dustAt(h.g.position,10);W.puff(h.g.position.clone().add(V(0,1,0)),d,2,AIR,.3)});after(t+len+.5,()=>h.play('pR'));
      after(t+len+.55,()=>{const p=mid(.2).addScaledVector(d,-.6);smash(p,d,1.0,2*BIG);for(let i=0;i<4;i++)after(i*.035,()=>W.puff(p.clone().addScaledVector(d,.7+i*.8),d,2.2+i*.9,i%2?EYE:AIR,.4,.8));mood.shake(.85);mood.flash(.2);bump(.6,.08);mon().act('reel',1);const b=d.clone().multiplyScalar(.7);B.go(.12,k=>{B.o.copy(b).multiplyScalar(k);B.turn(b.z*.35*k,0,-b.x*.35*k)},'out')});
      after(t+len+.8,()=>{B.free(.35,.15);mood.dim(0)});after(t+len+.88,()=>home(j,.36));after(t+len+1.27,off(j,3))},
    // out of the way, only just, and only so that he can hit it sooner
    dodge(j,t,to){const h=j.h;after(t-.02,()=>{on(h,1);look(h);h.play('ram');h.go(to,.26,'out',.15);h.ghost(GH);dustAt(h.g.position,6)});after(t+.1,()=>h.ghost(GH));after(t+.3,()=>{look(h);h.play('laugh')});after(t+.76,off(j,1))},
    counter(j,t){const h=j.h;let c,d;after(t,()=>{on(h,2);look(h);h.play('low');dustAt(h.g.position,5)});after(t+.14,()=>{c=mon().head();d=c.clone().sub(h.g.position).setY(0).normalize();h.play('soar');h.ghost(GH);h.go(at(c.clone().addScaledVector(d,-1.0)),.2,'out',Math.max(.4,c.y-FL-1.2))});after(t+.24,()=>h.ghost(GH));after(t+.3,()=>h.play('pR'));
      after(t+.36,()=>{const p=mon().head();smash(p,d,.95,1.9*BIG);W.puff(p,d,4,AIR,.45,1);mood.shake(.6);mood.flash(.15);bump(.5,.07);mon().act('reel',.9);B.jolt(d,.7,.45);spray(p,'gold',18,7)});after(t+.72,()=>home(j));after(t+1.2,off(j,2))},
    /* The floor belongs to whoever hits it hardest. Seven pieces of it get up, and he kicks them over, one after the other */
    gate(j){const h=j.h,s=sideOf(slot(j)),d=slot(j).sub(room.at).setY(0).normalize(),e=V(-d.z,0,d.x),c=at(room.at).addScaledVector(d,2.75*BIG),N=6,P=[];look(h);on(h,4);h.play('low');mood.dim(.45);mood.wide(.8);
      for(let i=0;i<3;i++)after(.08+i*.12,()=>{dustAt(h.g.position,4);bump(.08)});after(.4,()=>{h.play('heave');h.go(c,.44,'lin',2.3);h.ghost(GH);W.puff(at(h.g.position,.1),UPV,2.4,AIR,.4)});after(.6,()=>h.ghost(GH));after(.8,()=>h.play('pound'));
      after(.86,()=>{const p=at(c,.12);K.boom(p,2,HOT,DEEP,.45);K.rift(at(c,.08),7.5,[3,1.05,.2]);W.puff(p,UPV,6.5,AIR,.55,.4);fx.ring(at(c,.07),7,HUE);rubble(p,.18,8,1.2);fx.chips(p,20);dustAt(c,24,1);mood.shake(1);mood.flash(.2);bump(.8,.1);mon().act('snarl',.6);B.jolt(UPV,.5,0)});
      // up they come
      for(let i=0;i<N;i++){const a=(i-2.5)/2.5;P[i]=c.clone().addScaledVector(e,a*1.75).addScaledVector(d,-.55+.55*a*a).setY(FL+1.05+.5*(i%2)+.25*(1-a*a));after(.92+i*.03,()=>{W.slabs.raise(i,P[i].clone().setY(FL-.1),P[i],1.2+.4*R());dustAt(P[i],4)})}
      after(1.0,()=>{W.slabs.raise(N,at(room.at,-.2).addScaledVector(d,1.7*BIG),at(room.at,4.9*BIG).addScaledVector(d,.9),2.5);bump(.3)});after(1.12,()=>{h.play('laugh');mon().act('bound',2.4)});
      const seq=[2,3,1,4,0,5];let T=1.5;seq.forEach((q,i)=>{after(T-.1,()=>{h.look(at(room.at));h.go(at(P[q].clone().addScaledVector(d,.75)),.09,'out',.35);h.ghost(GH,.25)});after(T-.03,()=>h.play(i%2?'kickL':'kick'));
        after(T+.03,()=>{const p=W.slabs.at(q);W.puff(p,d,1.7,AIR,.28);bump(.16);W.slabs.shoot(q,()=>mid(.1+.12*i).addScaledVector(d,.5),.13,o=>{hit(o,.26+.03*i,HUE);rubble(o,.2,7,.5);K.boom(o,.9,HOT,DEEP,.3);fx.chips(o,8);B.jolt(d,-.3,.18);mood.shake(.3)})});T+=mix(.27,.17,i/5)});
      // and the large one, from above
      after(T+.06,()=>{h.play('soar');h.ghost(GH);dustAt(h.g.position,8);h.glide((a=>k=>a.clone().lerp(at(room.at,6.3*BIG).addScaledVector(d,1.2),k))(h.g.position.clone()),.26,'out')});after(T+.34,()=>{h.look(at(room.at));h.play('wind');mood.still(1);mood.hush(.35)});
      after(T+.62,()=>{mood.still(0);mood.hush(0);h.play('dive');const a=h.g.position.clone();h.glide(k=>a.clone().lerp(at(room.at,3.1*BIG).addScaledVector(d,1.0),k),.13,'in');h.ghost(RD);W.slabs.shoot(N,()=>at(room.at,1.9*BIG).addScaledVector(d,.3),.13,()=>{const p=mid(.4);smash(p,UPV,1.45,2.6*BIG);for(let i=0;i<3;i++)rubble(p.clone().add(V(rr(.8),.4,rr(.5))),.3,10,1.3);K.rift(at(room.at,pile*.5+.08),7,[3,1.05,.2]);W.puff(at(room.at,pile+.2),UPV,7.5,AIR,.6,.3);fx.ring(at(room.at,pile+.08),7,HUE);fx.chips(p,24);dustAt(room.at,30,1);mon().act('reel',1.4);mood.shake(1.2);mood.flash(.35);bump(1,.12);
        B.go(.34,k=>{const w=Math.sin(k*Math.PI);B.o.set(0,0,0);B.turn(0,0,0);B.sc.set(1+.22*w,1-.4*w,1+.22*w)},'out',()=>B.free(.1))})});
      after(T+.98,()=>{h.play('hang');h.go(front(j,2.2),.3,'in')});after(T+1.3,()=>{h.play('laugh');mood.dim(0);mood.wide(0);dustAt(h.g.position,6)});after(T+1.62,()=>home(j));after(T+2.1,calm(j));return T+2.25},
    /* Up through the roof, and after it. Over the clouds he laughs, pulls the armour off and throws it away: it was slowing him down. What is left is
       a young man with red eyes. He hits it once more, and the two of them come back down as a falling star */
    win(j,{blow,home,last}){const h=j.h,s=sideOf(home),d=home.clone().sub(room.at).setY(0).normalize(),TB=1.42,T1=TB+4.5,PI=Math.PI,b=()=>SKY.base(),rel=(x,y,z=0)=>b().add(V(x,y,z)),hush=k=>mood.hush(k),fly=(f,T,ease='io')=>h.glide(f,T,ease);on(h,5);h.rage=5;h.play('low');mood.dim(.5);mood.wide(.6);
      for(let i=0;i<4;i++)after(.05+i*.1,()=>{dustAt(h.g.position,4);bump(.06+.04*i)});
      // the roof
      after(.46,()=>{h.play('ram');h.ghost(GH);h.go(at(room.at).addScaledVector(d,1.15*BIG),.13,'in')});after(.6,()=>{h.play('upper');h.look(room.at)});
      after(.64,()=>{const p=mid(-.1);smash(p,UPV,1.1,2.2*BIG);W.puff(p,UPV,5.5,AIR,.5,2);W.puff(p.clone().add(V(0,1.2,0)),UPV,3.5,AIR,.45,3);dustAt(room.at,20,1);fx.ring(at(room.at,pile+.06),6,HUE);mood.shake(1);mood.flash(.25);bump(.8,.12);mon().act('bound',4.6);B.go(.44,k=>{B.o.set(0,16*k,0);B.turn(-1.1*k,0,s*.9*k);B.sc.set(1-.12*k,1+.25*k,1-.12*k)},'in')});
      after(.88,()=>{const p=at(room.at,6.2);K.boom(p,2.6,HOT,DEEP,.45);for(let i=0;i<3;i++)rubble(p.clone().add(V(rr(1),0,rr(1))),.3,7,1.4,.75);W.puff(p,UPV,6,AIR,.5,.5);fx.chips(p,22);fx.dust(p,16,1);mood.shake(.8);bump(.6,.03)});
      after(.92,()=>{h.play('low')});after(1.08,()=>{const a=h.g.position.clone();h.play('soar');h.ghost(GH);dustAt(a,16,1);W.puff(at(a,.1),UPV,4,AIR,.3);bump(.45);fly(k=>a.clone().add(V((room.at.x-a.x)*k,17*k,(room.at.z-a.z)*k)),.34,'in')});for(let i=0;i<3;i++)after(1.12+i*.06,()=>h.ghost(GH));after(TB-.05,()=>mood.flash(.7));
      // over the clouds: it comes out of them turning, and he comes out after it
      after(TB,()=>{SKY.begin(at(room.at));mood.dim(0);mood.wide(1.9);mood.shake(.4);B.piv=1.2;B.go(.55,k=>{const o=rel(-s*.4,mix(-6.5,1.3,k)).sub(room.at);B.o.copy(o);B.turn(-2.2*(1-k),s*.4,s*(6.3*(1-k)+.35));B.sc.set(1,1,1)},'out',()=>{let w=0;B.go(2.6,k=>{B.o.copy(rel(-s*.4,1.3+.12*Math.sin(k*9)).sub(room.at));B.turn(-.25+.1*Math.sin(k*7),s*.4,s*(.35-.5*k))})});
        fly(k=>rel(s*3.2,-7,.8),.12)});after(TB+.1,()=>{SKY.hole(b(),4,1,1);spray(rel(-s*.4,-1.4),'smoke',26,8,.7)});after(TB+.16,()=>{h.play('soar');fly(k=>rel(s*mix(3.2,2.7,k),mix(-7,2.6,k),.8),.34,'out');h.ghost(GH)});after(TB+.26,()=>{SKY.hole(rel(s*3,0,.8),2.6,.8,1);spray(rel(s*3,-1.4,.8),'smoke',18,7,.6)});
      // from side to side, and each time through it
      const cross=(T,from,to,clip,k=.4)=>{after(T-.11,()=>{h.play('dive');const a=h.g.position.clone();h.play('ram');fly(q=>q<.5?a.clone().lerp(rel(...from),q*2):rel(...from).lerp(rel(...to),q*2-1),.24,'lin');h.ghost(GH)});after(T-.02,()=>h.play(clip));after(T,()=>{const p=mid(.2),v=V(to[0]-from[0],to[1]-from[1],0).normalize();hit(p,k,HUE);K.boom(p,1.5,HOT,DEEP,.35);W.puff(p,v,4.2,AIR,.4,1.2);SKY.hole(p,3.2,.7,.8);spray(p,'gold',12,8,.22);B.jolt(v,.9,.4);mood.shake(.5);bump(.3,.05);h.ghost(RD)})};
      cross(TB+.72,[s*.9,1.6,.8],[-s*2.9,2.0,.8],'pR');cross(TB+1.02,[-s*1.2,1.5,.8],[s*2.7,.9,.8],'pL');cross(TB+1.28,[s*.7,1.2,.8],[-s*2.6,3.4,.8],'kick',.45);
      // it hits back. He has been waiting for that
      after(TB+1.5,()=>{h.look(b());h.play('open')});after(TB+1.6,()=>{const a=h.g.position.clone(),v=V(s*1,-.1,0);mon().act('snarl',.4);W.puff(a.clone().add(V(0,1,0)),v,3,EYE,.4,.5);fx.impact(a.clone().add(V(0,1,0)),.7,'#ff5a4a');mood.shake(.6);bump(.4,.06);fly(k=>a.clone().lerp(rel(s*2.35,2.2,1.6),k),.42,'out');B.jolt(V(-s,.2,0),.5,.2)});after(TB+1.78,()=>{h.look(b().add(V(0,0,9)));h.play('laugh')});
      after(TB+2.08,()=>{h.look(b().add(V(-s*2,0,12)));h.play('tear');{const a=h.g.position.clone();fly(k=>a.clone().lerp(SKY.near(12).add(V(s*.55,-.95,0)),Math.min(1,k*2.4)),1.1,'io')}h.look(b().add(V(-s*2,0,12)));mood.slow(.72)});for(let i=0;i<4;i++)after(TB+2.12+i*.08,()=>bump(.05+.03*i));
      after(TB+2.48,()=>{const p=h.g.position.clone().add(V(0,1,0));h.raw=1;W.plates.fly(p,4.6);K.shards(p,[.12,.14,.22],{size:.08,v:6,floor:-99,r:.3,life:1.2});K.shards(p,[1.5,1.0,.35],{size:.045,v:7,floor:-99,r:.3,life:1.1});W.puff(p,V(0,.3,1),4.4,AIR,.5);W.puff(p.clone().add(V(0,-.9,0)),UPV,3.2,EYE,.5);SKY.hole(b(),4,.8,1);spray(p,'gold',26,6,.22);mood.shake(.6);mood.flash(.14);bump(.45,.12)});
      // up, in front of the moon; then everything he has
      after(TB+3.02,()=>{mood.slow(1);h.play('soar');const a=h.g.position.clone();h.ghost(RD);fly(k=>a.clone().lerp(rel(-s*.1,5.0,.9),k),.24,'out')});after(TB+3.26,()=>{h.look(b().add(V(-s*3,0,6)));h.play('wind');hush(.35);mood.still(.8);const f=()=>h.fist();for(let i=0;i<26;i++)after(i*.011,()=>{const a=R()*6.28,q=V(Math.cos(a),Math.sin(a),rr(.6)).multiplyScalar(1.7),o=f();fx.emit(o.clone().add(q),q.multiplyScalar(-4),i%3?'fire':'blood',.24,.05,.27,{soft:true})})});
      after(TB+3.58,()=>{h.play('dive');const a=h.g.position.clone();fly(k=>a.clone().lerp(rel(-s*.3,2.9,.5),k),.09,'in');h.ghost(RD)});
      after(TB+3.67,()=>{hush(0);mood.still(0);const p=mid(.5);smash(p,UPV,1.3,2.8);for(let i=0;i<3;i++)W.puff(p.clone().add(V(0,-i*.8,0)),UPV,5+i*1.6,i%2?EYE:AIR,.5,-1.5);SKY.hole(p,8,1.7,2);mood.shake(1.1);mood.flash(.45);bump(.9,.16);const o=B.o.clone(),a=h.g.position.clone();B.go(.26,k=>{B.o.copy(o);B.o.y-=11*k;B.turn(-.4,s*.4,s*(.2-1.4*k))},'in');fly(k=>a.clone().add(V(0,-11*k,0)),.27,'in');W.comet.on(()=>mid(0),()=>UPV,1.35)});
      after(TB+3.95,()=>{mood.flash(.5);SKY.end();mood.wide(.7);mood.dim(.55);const N=()=>mid(0);W.comet.cut();W.comet.on(N,()=>UPV,1.5*BIG);B.go(T1-TB-3.95,k=>{B.o.set(0,12.5*(1-k),0);B.turn(0,0,s*2.4*(1-k));B.sc.set(1,1,1)},'lin');h.play('dive');fly(k=>at(room.at,12.5*(1-k)+2.6*BIG).add(V(s*.2,0,.5)),T1-TB-3.95,'lin')});for(let i=0;i<4;i++)after(TB+4.0+i*.09,()=>{bump(.1+.08*i);fx.lit(at(room.at,1.5),'#ff8a40',30)});
      after(T1,()=>{W.comet.off();const p=mid(.2);blow(p,2,HUE,[3.2,1.5,.45]);K.boom(p,3.2*BIG,[3.6,1.7,.5],DEEP,.65);K.rift(at(room.at,pile*.6+.08),8.5,[3.2,1.1,.2]);W.slabs.crown(at(room.at,0),2.5*BIG,14,.55,1.9);for(let i=0;i<3;i++)rubble(at(room.at,.6).add(V(rr(1.4),0,rr(1))),.3,13,1.6);W.puff(at(room.at,pile+.3),UPV,10,AIR,.7,.5);W.puff(at(room.at,1.4),UPV,6,HOT,.5,1);fx.ring(at(room.at,pile+.1),10,HUE);fx.chips(at(room.at,.8),30);dustAt(room.at,34,1.1);spray(p,'fire',60,13,.34);spray(p,'gold',30,10,.26);mood.dim(0);mood.shake(1.6);mood.flash(.7);
        B.go(.3,k=>{const w=Math.sin(k*PI);B.o.set(0,0,0);B.turn(0,0,0);B.sc.set(1+.2*w,1-.35*w,1+.2*w)},'out',()=>B.free(.1));h.play('land');h.go(front(j,1.9),.05,'out')});for(let i=0;i<5;i++)after(T1+.12+i*.12,()=>bump(.5-i*.08));
      after(T1+.95,()=>{mood.wide(0);look(h);h.play('laugh')});after(T1+1.35,()=>{h.play('spent');h.raw=0;h.spent=1;h.lent=''});return T1},
  }}
export const bare={figure,kit:brawlKit,moves};
