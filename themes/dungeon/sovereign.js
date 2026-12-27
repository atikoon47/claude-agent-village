/* The Sword Sovereign: how he looks and moves (hero.js) and the fight (fight.js); what he fights with is in blades.js.
   Silver hair, a black coat with gold dragons on it, eyes that burn. He says nothing and is never in a hurry; the air around
   him does the rest. The sword in his hand takes the light of the power it is using, and between places it carries him. */
import * as T from 'three';
import { V, NOISE, slab, cyl, sph } from './world.js';
import { jian, bladeMat, bladesKit, holo, POWER, HUES } from './blades.js';
const R=Math.random,rr=k=>(R()-.5)*2*k,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),PI=Math.PI,mix=(a,b,k)=>a+(b-a)*k;
const cap=(r,h)=>new T.CapsuleGeometry(r,h,5,12),tor=(a,b,n=22,arc=6.2832)=>new T.TorusGeometry(a,b,7,n,arc),lathe=(l,n=18)=>new T.LatheGeometry(l.map(a=>new T.Vector2(...a)),n);
const SK='#f0cdb4',HAIR='#565b72',BLACK='#1d1b26',BLACK2='#2a2736',RED='#8e1c22',GD='#d6a044';
const [MOON,HAND,IRON,EYE,LOTUS,FOUR4,EMP]=[0,1,2,3,4,5,6];

/* ---------------- silk, hair, a face ---------------- */
const DUST=['blood','gold','ember','qi','soul','star','gold'];
export const wind={value:0};const C0=new T.Color,C1=new T.Color;
// painted once for every robe: black silk that ends in blood red, dragons of gold cloud along the hem
let silkT=null;const silk=()=>{if(silkT)return silkT;const W=1024,H=512,cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d'),g=c.createLinearGradient(0,0,0,H);for(const[k,q]of[[0,'#1b1a24'],[.5,'#17141d'],[.75,'#2e0f18'],[.93,'#5c121a'],[1,'#5c121a']])g.addColorStop(k,q);c.fillStyle=g;c.fillRect(0,0,W,H);
  c.lineCap='round';for(let j=0;j<4;j++){const x0=j*W/4;c.strokeStyle='#c08a34';const P=k=>[x0+18+k*220,H*(.8-.42*k)+34*Math.sin(k*9+j)];for(let i=0;i<60;i++){const k=i/60,[x,y]=P(k),[u,v]=P(k+1/60);c.lineWidth=2+9*Math.sin(PI*Math.min(1,k*1.15));c.strokeStyle=i%2?'#d29c40':'#8a5c20';c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();if(i%5===2){c.lineWidth=2.5;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-8,y-18,x-22,y-22);c.stroke()}}}
  c.strokeStyle='#b07c2c';c.lineWidth=3.5;for(let i=0;i<14;i++){const x=(i+.5)*W/14,y=H*.87;for(const[dx,dy,r]of[[-15,0,10],[0,-6,13],[17,1,9]]){c.beginPath();for(let k=0;k<=22;k++){const a=k/22*7.2,q=r*(1-k/30);c.lineTo(x+dx+Math.cos(a)*q,y+dy-Math.sin(a)*q)}c.stroke()}}
  c.fillStyle='#d8a040';c.fillRect(0,H*.95,W,H*.05);c.fillRect(0,H*.925,W,4);c.fillStyle='#7a4c16';c.fillRect(0,H*.972,W,4);
  silkT=new T.CanvasTexture(cv);silkT.colorSpace=T.SRGBColorSpace;silkT.wrapS=T.RepeatWrapping;silkT.anisotropy=8;return silkT};
// cloth and hair that lag behind: s is how loose a point is, off how far the loose end is left behind
export const soft=(o,off,rim='vec3(.12,.2,.42)',extra='')=>{const m=new T.MeshLambertMaterial({side:T.DoubleSide,...o});m.onBeforeCompile=q=>{q.uniforms.off=off;q.uniforms.wt=wind;q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute float s;uniform vec3 off;uniform float wt;varying float vs;varying vec3 vp;').replace('#include <begin_vertex>','#include <begin_vertex>\nvs=s;vp=position;{float z=s*s;transformed+=off*z+vec3(sin(wt*1.7+position.y*5.+position.x*3.),.3*sin(wt*1.3+position.x*6.),cos(wt*1.5+position.y*4.))*.035*z;}');
  q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying float vs;varying vec3 vp;').replace('#include <opaque_fragment>','{float f=1.-abs(dot(normalize(normal),normalize(vViewPosition)));outgoingLight+='+rim+'*pow(f,2.4);'+extra+'}\n#include <opaque_fragment>')};m.customProgramCacheKey=()=>'soft'+rim+extra;return m};
// many tapering locks poured into one shape; each: points, half width, thickness, how loose at the root and at the tip
export function locks(list,mid=V(0,.28,-.04),N=12){const P=[],C=[],S=[],I=[],M=6;for(const[pts,w,th,s0,s1,c0=HAIR,c1='#e6ebfa']of list){const cu=new T.CatmullRomCurve3(pts.map(p=>V(...p))),base=P.length/3;for(let i=0;i<=N;i++){const k=i/N,p=cu.getPoint(k),t=cu.getTangent(k),o=p.clone().sub(mid).setY((p.y-mid.y)*.5);o.addScaledVector(t,-o.dot(t)).normalize();const b=V().crossVectors(t,o).normalize(),r=w*Math.pow(Math.sin(PI*Math.min(1,.16+k*.86)),.65)+.001,c=C0.set(c0).lerp(C1.set(c1),k*k*.9);for(let j=0;j<M;j++){const a=j/M*2*PI,q=p.clone().addScaledVector(b,Math.cos(a)*r).addScaledVector(o,Math.sin(a)*r*th);P.push(q.x,q.y,q.z);C.push(c.r,c.g,c.b);S.push(mix(s0,s1,k))}if(i<N)for(let j=0;j<M;j++){const a=base+i*M+j,d=base+i*M+(j+1)%M;I.push(a,a+M,d,d,a+M,d+M)}}}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('s',new T.Float32BufferAttribute(S,1));g.setIndex(I);g.computeVertexNormals();return g}
// a sheet: f(u, v) gives a point; loose(u, v); it keeps u, v for the painted silk
export function sheet(nu,nv,f,loose,u0=0,u1=1){const P=[],Q=[],S=[],I=[],C=[];for(let i=0;i<=nv;i++)for(let j=0;j<=nu;j++){const u=mix(u0,u1,j/nu),v=i/nv,p=f(u,v);P.push(p.x,p.y,p.z);Q.push(u*2,1-v);S.push(loose(u,v));const l=1-.45*v;C.push(l,l,l);if(i<nv&&j<nu){const a=i*(nu+1)+j;I.push(a,a+nu+1,a+1,a+1,a+nu+1,a+nu+2)}}const g=new T.BufferGeometry;for(const[n,a,k]of[['position',P,3],['uv',Q,2],['s',S,1],['color',C,3]])g.setAttribute(n,new T.Float32BufferAttribute(a,k));g.setIndex(I);g.computeVertexNormals();return g}
// straight heavy brows, long cold eyes, a thin mouth, one golden line on the forehead. glow: only what burns in the eyes
const paint=glow=>{const k=2,cv=document.createElement('canvas');cv.width=512*k;cv.height=406*k;const c=cv.getContext('2d');c.scale(k,k);if(glow){c.fillStyle='#000';c.fillRect(0,0,512,406)}c.translate(256,203);const E=(x,y,a,b,f)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,0,0,7);c.fill()};
  if(glow)for(const s of[-1,1]){const x=s*112,q=c.createRadialGradient(x,2,2,x,2,74);q.addColorStop(0,'#7a3a08');q.addColorStop(.4,'#321403');q.addColorStop(1,'#00000000');c.save();c.translate(0,1);c.scale(1,.62);c.globalCompositeOperation='lighter';c.fillStyle=q;c.fillRect(x-80,-80,160,160);c.restore()}
  for(const s of[-1,1]){c.save();c.scale(s,1);c.translate(108,2);c.scale(1.22,1.12);c.translate(-108,0);const eye=()=>{c.beginPath();c.moveTo(56,12);c.bezierCurveTo(76,-15,124,-24,168,-22);c.bezierCurveTo(156,6,132,19,104,20);c.bezierCurveTo(82,21,68,19,56,12);c.closePath()};
    eye();if(!glow){c.fillStyle='#e9e6ee';c.fill()}c.save();eye();c.clip();const g=c.createLinearGradient(0,-24,0,24);g.addColorStop(0,'#7a3608');g.addColorStop(.5,'#e8921c');g.addColorStop(1,'#ffe48a');E(110,-2,23,26,glow?'#000':'#2a1206');E(110,-1,20,23,glow?'#ff9a20':g);if(glow){E(110,4,12,13,'#ffd880')}E(110,-2,5,15,glow?'#000':'#160802');if(!glow){c.fillStyle='#120c1a88';c.fillRect(40,-44,140,28)}c.restore();
    if(!glow){E(102,-9,4.5,4.5,'#ffffff');
      c.fillStyle='#0e0c14';c.beginPath();c.moveTo(49,17);c.bezierCurveTo(72,-20,122,-33,194,-33);c.bezierCurveTo(178,-24,168,-18,161,-10);c.bezierCurveTo(124,-19,84,-10,49,17);c.fill();c.strokeStyle='#3b2a34';c.lineWidth=2.6;c.beginPath();c.moveTo(76,21);c.quadraticCurveTo(112,29,146,8);c.stroke();
      c.fillStyle='#5a5c6c';c.beginPath();c.moveTo(34,-32);c.bezierCurveTo(70,-54,120,-72,190,-74);c.bezierCurveTo(136,-60,88,-45,42,-22);c.closePath();c.fill();c.strokeStyle='#b98a7555';c.lineWidth=5;c.beginPath();c.moveTo(20,-8);c.quadraticCurveTo(15,20,22,40);c.stroke()}c.restore()}
  const mark=w=>{c.beginPath();c.moveTo(0,-128);c.quadraticCurveTo(w,-96,0,-62);c.quadraticCurveTo(-w,-96,0,-128);c.fill();for(const s of[-1,1]){c.beginPath();c.moveTo(s*w*.9,-112);c.quadraticCurveTo(s*w*2.2,-94,s*w*.9,-76);c.quadraticCurveTo(s*w*1.3,-94,s*w*.9,-112);c.fill()}};c.fillStyle=glow?'#c06a14':'#d89a34';mark(8);
  if(!glow){c.strokeStyle='#c98f78';c.lineWidth=3;c.beginPath();c.moveTo(-7,47);c.quadraticCurveTo(0,52,8,46);c.stroke();c.strokeStyle='#7c3c3c';c.lineWidth=4.5;c.lineCap='round';c.beginPath();c.moveTo(-25,83);c.quadraticCurveTo(-4,79,8,81);c.quadraticCurveTo(20,82,29,77);c.stroke();c.strokeStyle='#c98f7888';c.lineWidth=3;c.beginPath();c.moveTo(-10,95);c.quadraticCurveTo(0,98,10,95);c.stroke()}
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
let faceT,eyesT;const faceTex=()=>faceT??=paint(false),eyesTex=()=>eyesT??=paint(true);

/* ---------------- the poses ---------------- */
const Z={bx:0,by:0,bz:0,hx:0,hy:0,rx:0,ry:0,rz:-.12,re:0,rw:0,rv:0,lx:0,ly:0,lz:.12,le:0,ll:0,lk:0,rl:0,rk:0,f:0,up:0,sq:1};
// at ease: chin up, the sword held low to the side, the other hand behind the back
const RG={...Z,bx:-.07,by:-.1,hx:.06,hy:.12,rx:.1,ry:-.35,rz:-.42,re:-.14,rw:1.0,lx:.5,ly:.5,lz:.1,le:-1.0,ll:-.1,lk:.08,rl:.12,rk:.08};
const S0={...Z,bx:.1,by:-.5,hy:.4,rx:-1.0,ry:-.5,re:-.5,rw:.5,lx:-1.2,ly:.1,le:-.4,ll:-.7,lk:.7,rl:.5,rk:.4};
const c=(dur,keys,o={})=>({dur,keys,...o});
const UP={bx:-.24,by:0,hy:0,hx:-.3,rx:-3.0,ry:-.08,rz:-.05,re:-.05,rw:-.05,lx:.5,ly:.5,le:-1.0,ll:-.2,lk:.2,rl:.25,rk:.4,up:.16};
const clips={
  guard:c(1,[[0,RG]],{breathe:1}),
  // the sword comes round, low, the other hand along the blade
  draw:c(1,[[0,RG],[.3,{...S0,bx:.22,by:-1.0,hy:.8,hx:.12,rx:-1.35,ry:-1.2,re:-.9,rw:.9,lx:-1.35,ly:.55,le:-.7,ll:-1.0,lk:1.0,rl:.8,rk:.4,sq:.95},'out'],[1,{by:-1.1}]],{tremble:1}),
  cutA:c(.8,[[0,{...S0,by:-1.1,rx:-1.45,ry:-1.7,re:-.5,rw:1.2,lx:.4,le:-.6}],[.12,{by:.95,rx:-1.35,ry:.95,re:-.03,rw:1.5,bx:.35,lx:.9,ly:.6,le:-.2,ll:-1.15,lk:.9,rl:.95,rk:.15},'in'],[.8,{by:1.15,ry:1.25,hx:.2},'out']],{trail:[.01,.2]}),
  // it is over; nobody has noticed yet
  sheath:c(1,[[0,{...RG,bx:.3,by:.9,rx:-1.3,ry:1.1,rw:1.4}],[.4,{...RG,bx:-.02,hx:.22,rx:-.1,ry:-.2,rw:.9},'io'],[1,{hx:.26}]]),
  cutC:c(.55,[[0,{...S0,bx:-.4,by:0,rx:-3.0,ry:0,re:-.6,rw:.2,lx:-2.7,ly:-.1,le:-.5,ll:-.9,lk:1.4,rl:.2,rk:1.2,up:.05}],[.09,{bx:-.45}],[.21,{bx:.8,rx:-.9,re:0,rw:1.45,lx:.5,ly:.6,le:-.2,ll:-1.15,lk:1.1,rl:.8,rk:.4,sq:.94,up:0},'in'],[.55,{sq:1}]],{trail:[.08,.27]}),
  // the open hand lifts something very heavy, and then lets it down
  lift:c(1.6,[[0,RG],[.5,{bx:-.18,by:.2,hy:-.1,hx:-.3,lx:-2.75,ly:.25,lz:.2,le:-.2,ll:-.2,lk:.25,rl:.25,rk:.4,up:.1},'io'],[1.6,{lx:-2.9,bx:-.22}]],{tremble:1}),
  press:c(1.4,[[0,{...RG,bx:-.22,lx:-2.9,ly:.25,lz:.2,le:-.2,up:.1}],[.16,{bx:.35,by:.35,hx:-.1,lx:-1.05,ly:.1,le:-.05,ll:-.9,lk:.9,rl:.6,rk:.3,up:0,sq:.95},'in'],[.4,{sq:1}],[1.4,{bx:.3}]],{tremble:1}),
  // the sword goes into the floor, and the hand stays on it
  stab:c(2,[[0,{...RG,...UP}],[.2,{...UP,rx:-2.6,re:-.7,rw:2.4,up:.3}],[.36,{bx:.55,by:.1,hx:-.35,hy:0,rx:-.95,ry:.1,rz:0,re:-.35,rw:2.45,lx:.5,ly:.6,le:-.5,ll:-1.35,lk:1.6,rl:.35,rk:1.5,up:-.18,sq:.94},'in'],[.6,{sq:1}],[2,{}]]),
  clench:c(.9,[[0,RG],[.16,{by:.3,lx:-1.7,ly:-.1,le:-.35,ll:-.3,lk:.25,rl:.25,rk:.2,hx:-.05},'out'],[.34,{lx:-1.35,le:-1.2,bx:.06},'in'],[.9,{}]],{tremble:1}),
  // something small and very bright over an open palm
  offer:c(2,[[0,RG],[.35,{bx:.02,by:.25,hx:.16,hy:-.2,lx:-1.25,ly:.1,lz:.1,le:-.45,ll:-.1,lk:.1},'out'],[2,{hx:.2}]]),
  raise:c(1.6,[[0,RG],[.28,UP,'out'],[1.6,{bx:-.28,up:.22}]],{tremble:1}),
  rise7:c(1.8,[[0,RG],[.3,{bx:.2,rx:-.4,ry:-.5,re:-.5,rw:.6,lx:-.4,ly:.5,le:-.5,ll:-.3,lk:.6,rl:.1,rk:.6,hx:.2},'out'],[.85,{bx:-.25,by:0,hy:0,rx:-1.75,ry:-1.25,rz:-.1,re:-.12,rw:.2,lx:-1.75,ly:1.25,le:-.12,ll:-.1,lk:.25,rl:.2,rk:.55,hx:-.3,up:.55},'io'],[1.8,{bx:-.3,up:.7}]],{tremble:1}),
  // they do not even lift the sword
  gaze:c(.4,[[0,RG],[.18,{bx:-.02,by:0,hx:.14,hy:0,ll:-.2,rl:.2},'out']],{tremble:1}),
  cleave:c(1.2,[[0,{...RG,bx:-.35,rx:-3.0,ry:.2,re:-.3,rw:-.1,lx:-3.0,ly:-.2,le:-.3,ll:-.4,lk:.6,rl:.2,rk:.8,hx:-.3,up:1.0}],[.12,{bx:-.45}],[.27,{bx:.9,rx:-.85,re:0,rw:1.35,lx:-.85,le:0,ll:-1.2,lk:1.3,rl:.7,rk:.7,hx:-.5,up:0,sq:.92},'in'],[.5,{sq:1}],[1.2,{bx:.8}]],{trail:[.1,.3]}),
  // two fingers before the lips, eyes shut
  call:c(1.5,[[0,RG],[.3,{bx:-.05,by:0,hy:0,hx:.25,rx:.1,ry:-.5,rw:1.0,lx:-1.35,ly:-.5,lz:.1,le:-1.6,ll:-.15,lk:.2,rl:.1,rk:.3,up:.25},'out'],[1.5,{up:.45}]]),
  hold:c(1.4,[[0,{...RG,bx:-.05,lx:-1.35,ly:-.5,le:-1.6,up:.45}],[.5,{bx:-.35,by:-.75,hy:.55,hx:.05,rx:-2.8,ry:-.35,rz:-.1,re:-.45,rw:-.2,lx:-.75,ly:1.15,le:-.5,ll:-.7,lk:.6,rl:.5,rk:.5,up:.4},'io'],[1.4,{bx:-.45,by:-.95,rx:-2.95,up:.45}]],{tremble:1}),
  smite:c(1.3,[[0,{...RG,bx:-.45,by:-.95,hy:.55,rx:-2.95,ry:-.35,re:-.45,rw:-.2,lx:-.75,ly:1.15,le:-.5,ll:-.7,lk:.6,rl:.5,rk:.5,up:.45}],[.26,{bx:.75,by:.65,hy:-.3,rx:-1.0,ry:.45,re:0,rw:1.35,lx:.7,ly:.8,le:-.2,ll:-1.15,lk:1.1,rl:.8,rk:.4,up:.1,sq:.95},'in'],[.5,{sq:1}],[1.3,{up:0}]],{trail:[.06,.3]}),
  // on the flying sword: low, side on, the blade held back; then right across
  surf:c(1,[[0,RG],[.28,{bx:.28,by:-.75,hy:.6,hx:-.12,rx:.75,ry:-1.0,rz:-.2,re:-.25,rw:1.5,lx:-1.35,ly:.45,le:-.35},'io'],[1,{bx:.34,by:-.85}]],{tremble:1}),
  surfCut:c(1,[[0,{...RG,bx:.34,by:-1.0,hy:.8,rx:-1.5,ry:-1.9,re:-.5,rw:1.3,lx:-1.2,ly:.5,le:-.5}],[.16,{by:-1.2}],[.32,{bx:.45,by:1.0,hy:-.6,rx:-1.4,ry:1.1,re:0,rw:1.5,lx:.8,ly:.9,le:-.2},'in'],[1,{by:1.15,ry:1.3,bx:.2},'out']],{trail:[.14,.42]}),
  brace:c(.4,[[0,RG],[.25,{bx:.4,by:.1,rx:-1.4,ry:.35,re:-1.0,rw:-1.2,lx:-1.5,ly:-.35,le:-1.0,ll:-.8,lk:.9,rl:.6,rk:.7,hx:.2},'out']],{tremble:1}),
};

/* ---------------- the figure ---------------- */
const ring=(a,r,y,k=1)=>V(Math.sin(a)*r,y,Math.cos(a)*r*k);
const figure={
  clips,skin:SK,tall:.42,light:true,face:true,tip:1.42,base:.95,trail:[[1.7,.6,.14],[1.7,.6,.14]],
  // black outside, blood red inside, torn along the end
  cape:()=>({color:'#fff',wide:.66,mat:()=>new T.ShaderMaterial({side:T.DoubleSide,uniforms:{map:{value:silk()},t:wind},vertexShader:'varying vec2 q;varying vec3 n,v;void main(){q=uv;n=normalMatrix*normal;vec4 w=modelViewMatrix*vec4(position,1.);v=-w.xyz;gl_Position=projectionMatrix*w;}',fragmentShader:'varying vec2 q;varying vec3 n,v;uniform sampler2D map;uniform float t;'+NOISE+`void main(){float torn=ns(vec3(q.x*9.,1.,2.))*.6+ns(vec3(q.x*26.,4.,2.))*.4;if(q.y<.02+.17*torn*torn*1.6)discard;vec3 N=normalize(n);float f=abs(dot(N,normalize(v))),e=min(q.x,1.-q.x);vec3 c=texture2D(map,vec2(q.x*.9+.05,q.y)).rgb;
    vec3 o=gl_FrontFacing==(N.z>0.)?c:c;o=o*(.35+.75*f)+vec3(.42,.2,.07)*pow(1.-f,2.2);o=mix(vec3(.85,.5,.13)*(.4+.6*f),o,smoothstep(.012,.026,e));gl_FragColor=vec4(o,1.);}`})}),
  head(p,m){p(sph(.308,18),HAIR,0,.315,-.055,0,0,0,[1.02,1,1]);
    // half of the hair is tied up high, in a small dark crown with a blade through it
    p(sph(.1,12),HAIR,0,.655,-.1,0,0,0,[1,1.1,1]);m(cyl(.095,.118,.1,8),GD,0,.61,-.095);m(cyl(.1,.1,.02,8),'#5a3f1c',0,.6,-.095);for(const s of[-1,0,1])m(new T.ConeGeometry(.03,s?.13:.19,4),GD,s*.062,.7+(s?0:.03),-.015,-.18,0,s*-.3);
    m(cyl(.009,.012,.44,6),'#e9d9b0',0,.65,-.1,0,0,1.5);m(new T.ConeGeometry(.02,.1,4),GD,.26,.665,-.1,0,0,-1.6);p(new T.OctahedronGeometry(.026),RED,0,.635,.02,0,0,0,[.8,1.3,.6])},
  body(p,m,color){p(lathe([[.01,0],[.19,.02],[.2,.16],[.235,.36],[.17,.48],[.01,.5]],22),BLACK,0,0,0,0,0,0,[1.06,1,.86]);p(cyl(.1,.12,.1,14),SK,0,.5,.01);
    // crossed lapels, red under black, a line of gold
    for(const s of[1,-1]){p(slab(.09,.36,.03,.01),BLACK2,s*.082,.34,.176+.006*s,-.12,s*.2,s*-.42);p(slab(.045,.36,.034,.01),RED,s*.05,.345,.178+.006*s,-.12,s*.2,s*-.42);m(slab(.014,.36,.04,.004),GD,s*.118,.335,.175+.006*s,-.12,s*.2,s*-.42)}
    p(cyl(.216,.224,.13,22),'#2b1216',0,.1,0,0,0,0,[1.04,1,.9]);for(const y of[.038,.162])m(tor(.221,.012,26),GD,0,y,0,1.57,0,0,[1.03,.9,1]);
    // the clasp: the head of some old beast
    m(slab(.13,.11,.05,.02),GD,0,.1,.205);for(const s of[-1,1]){m(new T.ConeGeometry(.018,.08,5),GD,s*.06,.165,.2,0,0,s*-.5);p(sph(.012,6),RED,s*.03,.115,.232)}
    // shoulders: three plates, one over the other, that end in a point
    for(const s of[-1,1])for(let i=0;i<3;i++){m(slab(.2-.03*i,.045,.24-.03*i,.018),i%2?GD:'#3a3645',s*(.3+.045*i),.5-.062*i,-.005,0,0,s*(-.3-.16*i));if(!i)m(new T.ConeGeometry(.035,.2,4),GD,s*.42,.52,-.01,0,0,s*-1.15)}},
  skirt(p){p(lathe([[.2,.05],[.215,-.05],[.2,-.14]],20),BLACK)},
  arm(p){p(cap(.088,.13),BLACK,0,-.1,0)},
  fore(p,m){p(cap(.062,.12),'#2a2733',0,-.1,0);m(cyl(.078,.066,.13,10),'#3a3645',0,-.13,0);for(const y of[-.07,-.19])m(tor(.077,.009,14),GD,0,y,0,1.57)},
  hand(p,m,_c,s){p(sph(.066,10),SK,0,-.02,0);if(s>0){for(const x of[-.02,.02])p(cap(.016,.075),SK,x,-.105,.012);p(sph(.03,7),SK,.0,-.05,.05)}},
  thigh(p){p(cap(.095,.14),'#1c1b24',0,-.12,0)},
  shin(p,m){p(cap(.078,.14),'#15141b',0,-.1,0);m(slab(.1,.2,.05,.02),'#3a3645',0,-.07,.065);m(slab(.02,.2,.06,.008),GD,0,-.07,.068)},
  foot(p,m){p(slab(.14,.085,.27,.035),'#15141b',0,-.02,.05);m(slab(.148,.026,.28,.012),GD,0,-.066,.05)},
  held(){},
  extra({g,spin,neck,spine,hip,skirt,aR,aL,eR,eL,held,o,S,legs}){
    const add=(to,geo,mt,shadow=true)=>{const x=new T.Mesh(geo,mt);x.castShadow=shadow;x.receiveShadow=false;to.add(x);return x},offH={value:V()},offR={value:V()},offS={value:V()};
    // face, laid over the skin; the eyes are a light of their own
    {const x=add(neck,new T.SphereGeometry(.286,40,30).scale(.97,1,1).translate(0,.25,.033),new T.MeshLambertMaterial({color:SK,emissive:'#d98a6a',emissiveIntensity:.16}));x.geometry.setAttribute('color',new T.Float32BufferAttribute(new Array(x.geometry.attributes.position.count*3).fill(.8),3))}
    const FG=new T.SphereGeometry(.292,40,30,PI/2-.85,1.7,.95,1.35).scale(.97,1,1).translate(0,.25,.033),off={transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4};
    const face=add(neck,FG,new T.MeshLambertMaterial({map:faceTex(),...off,emissive:'#ffffff',emissiveMap:faceTex(),emissiveIntensity:.25}),false),EM=new T.MeshBasicMaterial({map:eyesTex(),...off,polygonOffsetFactor:-3,blending:T.AdditiveBlending}),eyes=add(neck,FG,EM,false);eyes.renderOrder=3;
    // hair: silver, wild over the brow, a tail from the crown, the rest loose down to the hips
    {const L=[];for(const s of[-1,1]){L.push([[[s*.02,.61,.1],[s*.12,.6,.235],[s*.235,.47,.255],[s*.3,.27,.19],[s*.285,.07,.2],[s*.315,-.1,.16]],.062,.42,0,.4],[[[s*.03,.62,.04],[s*.2,.57,.16],[s*.32,.38,.12],[s*.35,.1,.06],[s*.36,-.2,.05],[s*.33,-.5,.08]],.07,.42,0,.75],[[[s*.03,.6,.14],[s*.1,.6,.29],[s*.15,.47,.325],[s*.12,.345,.33]],.032,.4,0,.1],[[[s*.05,.6,.13],[s*.17,.57,.26],[s*.235,.42,.27],[s*.245,.26,.265]],.036,.4,0,.12],[[[s*.0,.61,.13],[s*.02,.62,.28],[s*.055,.5,.34],[s*.03,.39,.345]],.026,.4,0,.1],[[[s*.1,.58,0],[s*.29,.55,.03],[s*.37,.4,.02],[s*.42,.27,-.02]],.045,.5,0,.2])}
      for(let i=0;i<15;i++){const a=(i-7)*.195,x=Math.sin(a),z=-Math.cos(a)*(1+.1*(i%2)),q=(i*7%4)*.085;L.push([[[x*.12,.575,-.05+z*.14],[x*.31,.36,-.05+z*.3],[x*.36,.05,-.06+z*.34],[x*.37,-.25,-.12+z*.33],[x*.34,-.52-q,-.17+z*.34],[x*.4+.03*((i*5%3)-1),-.76-q,-.24+z*.36]],.058+.022*(i*3%4)/3,.42,0,1.05])}
      for(let i=0;i<5;i++){const x=(i-2)*.05;L.push([[[x*.5,.72,-.1],[x*.9,.88,-.23],[x*1.6,.76,-.47],[x*2.6,.36,-.58],[x*3.6,-.1,-.6],[x*4,-.5-.09*(i%2),-.66]],.052,.6,0,1.2])}
      add(neck,locks(L),soft({vertexColors:true},offH,'vec3(.34,.37,.48)','outgoingLight*=.95;outgoingLight+=vec3(.1,.11,.16)*smoothstep(.09,.0,abs(vp.y-.5+.025*sin(vp.x*23.)));'))}
    const robe=soft({map:silk(),emissive:'#ffffff',emissiveMap:silk(),emissiveIntensity:.3},offR,'vec3(.5,.27,.1)');
    // a long coat, open in front so the boots show, wider and wilder at the back
    add(skirt,sheet(64,10,(u,v)=>{const a=.5+u*(2*PI-1),e=Math.min(u,1-u),b=.5-.5*Math.cos(a),r=.222+(.13+.15*b)*Math.pow(v,.9)+.022*v*Math.sin(a*9)+.05*v*smooth(e*9);return ring(a,r,.055-(.5+.09*b)*v)},(u,v)=>v*(1+.4*Math.sin(u*PI))),robe);
    add(hip,sheet(8,8,(u,v)=>V((u-.5)*(.19+.03*v),.09-.5*v,.235+.1*v+.012*Math.cos(u*PI)),(u,v)=>v*.7,.1,.3),robe);
    // a high collar, sleeves cut wide at the wrist
    add(spine,sheet(36,3,(u,v)=>{const a=.55+u*(2*PI-1.1),b=.5-.5*Math.cos(a);return V(Math.sin(a)*(.135+.07*v),.47+(.07+.13*b)*v,Math.cos(a)*(.125+.075*v)-.02*v)},()=>0),robe);
    for(const e of[eR,eL])add(e,sheet(28,8,(u,v)=>{const a=u*2*PI,k=Math.pow(v,1.4),x=Math.sin(a)*(.092+.045*k),z=Math.cos(a),d=z>0?.092+.02*k:.092+.24*k;return V(x,.05-.24*v-(z<0?.1*k*-z:0),z*d)},(u,v)=>v*(.3+.4*(Math.cos(u*2*PI)<0?1:0))),robe);
    // the scabbard at the hip
    {const m=new T.MeshStandardMaterial({color:'#17151d',roughness:.35,metalness:.5,vertexColors:true}),q=new T.CylinderGeometry(.026,.018,.95,6),n=q.attributes.position.count;q.setAttribute('color',new T.Float32BufferAttribute(new Array(n*3).fill(.9),3));const s=add(hip,q,m);s.position.set(.27,-.02,-.14);s.rotation.set(1.15,0,-.2)}
    // the sword in the hand, with a red tassel; and the one under the feet
    const bm=bladeMat(),blade=add(held,jian(true).scale(1.3,1.25,1.34).translate(0,0,.06),bm);add(held,locks([[[[0,0,-.29],[0,-.06,-.33],[0,-.2,-.35],[0,-.4,-.33]],.026,.9,0,.8,'#8e1a1a','#e0402a']],V(0,0,1)),soft({vertexColors:true},offS,'vec3(.4,.1,.05)'));
    const mm=bladeMat(POWER[EMP],.9),ride=add(g,jian(true).scale(2.3,1.6,1.75).translate(0,0,-.75),mm);ride.visible=false;
    /* the air around them: a black flame with an edge of light, and stones that no longer dare to lie on the floor */
    const au={k:{value:.3},c:{value:V(...POWER[EMP])},t:wind},aura=add(g,new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:au,vertexShader:'varying vec2 q;uniform float k;void main(){q=position.xy;vec4 c=viewMatrix*vec4((modelMatrix*vec4(0.,1.22+.25*k,0.,1.)).xyz,1.);c.xyz*=1.+.8/length(c.xyz);c.xy+=position.xy*vec2(1.35+.45*k,1.5+.5*k);gl_Position=projectionMatrix*c;}',
      fragmentShader:'varying vec2 q;uniform float k,t;uniform vec3 c;'+NOISE+`void main(){vec2 p=q;p.y=p.y*.5+.5;float n=ns(vec3(p.x*3.4,p.y*3.-t*1.7,t*.3))*.55+ns(vec3(p.x*8.,p.y*7.-t*3.6,t*.4))*.3+ns(vec3(p.x*17.,p.y*13.-t*6.,2.))*.15;float w=(.56+.14*k)*pow(max(0.,1.-p.y),.85)*smoothstep(-.08,.2,p.y);float to=ns(vec3(p.x*4.5+(n-.5)*1.4,p.y*.9-t*1.1,4.));float d=w-abs(p.x+(n-.5)*p.y*.9)-(to-.42)*(.12+.85*p.y)-(n-.5)*.3-smoothstep(.62,1.,abs(p.x))*.7-smoothstep(.72,1.,p.y)*.5-smoothstep(.1,0.,p.y)*.25;float in0=smoothstep(0.,.05,d),e=smoothstep(-.012,.012,d)*smoothstep(.055,.012,d);
       float z=smoothstep(.035,.0,abs(ns(vec3(p.x*6.,p.y*4.-t*2.6,7.))-.5))*in0*smoothstep(.0,.25,d),b=smoothstep(0.,.3,p.y);gl_FragColor=vec4((c*(e*.12+smoothstep(.3,.0,abs(d-.04))*(.02+.2*n*n)+z*.1*k+.07*n*n*in0)+vec3(.008,.005,.014)*in0)*b*min(1.,k*1.5),smoothstep(0.,.2,d)*.84*b*min(1.,k*1.6));}`}),false);aura.frustumCulled=false;aura.renderOrder=1;
    const RK=(()=>{const a=new T.DodecahedronGeometry(.075),b=new T.InstancedBufferGeometry;for(const n in a.attributes)b.setAttribute(n,a.attributes[n]);const l=[];for(let i=0;i<14;i++)l.push(i*2.4,.6+R()*.75,R(),.45+R()*.9);b.setAttribute('o',new T.InstancedBufferAttribute(new Float32Array(l),4));return b})(),rocks=add(g,RK,new T.ShaderMaterial({uniforms:au,vertexShader:'attribute vec4 o;uniform float k,t;varying vec3 w,v;void main(){float g=smoothstep(.45,1.,k),u=fract(t*.13*(.6+o.z)+o.z),a=o.x+t*.35,c=cos(t*(1.+o.z)+o.x),s=sin(t*(1.+o.z)+o.x);vec3 p=position;p=vec3(p.x*c-p.y*s,p.x*s+p.y*c,p.z)*o.w*g*sin(u*3.1416);vec4 q=modelMatrix*vec4(p+vec3(cos(a)*o.y,.05+u*1.7,sin(a)*o.y),1.);w=q.xyz;v=cameraPosition-w;gl_Position=projectionMatrix*viewMatrix*q;}',fragmentShader:'varying vec3 w,v;uniform vec3 c;void main(){vec3 n=normalize(cross(dFdx(w),dFdy(w)));gl_FragColor=vec4(vec3(.11,.1,.14)*(.4+max(0.,dot(n,normalize(vec3(-.3,.8,.5)))))+c*.16*pow(1.-abs(dot(n,normalize(v))),2.),1.);}'}),false);rocks.frustumCulled=false;
    /* the emperor: this very figure, many times as big, doing what they do */
    let av=null;const makeAv=()=>{const m=holo(.9),m2=holo(.1),b=spin.clone(true),r=new T.Group,to=[];r.add(b);const F=new T.MeshBasicMaterial({map:eyesTex(),...off,polygonOffsetFactor:-3,blending:T.AdditiveBlending,color:'#000'});b.traverse(x=>{to.push(x);if(x.isMesh){const e=x.material===EM;x.material=e?F:x.material===robe||x.geometry===FG?m2:m;x.userData.no=x.geometry===FG&&!e;x.renderOrder=e?4:3;x.castShadow=x.receiveShadow=x.frustumCulled=false}});r.visible=false;S.add(r);av={r,m,m2,F,to,k:0,e:0,from:[]}};
    const was=V(),vel=V(),h1=V(),dv=V(),Qi=new T.Quaternion,A=V();let k7=0,turn=0,big=0,bank=0,fly=0,lift=0,first=true,next=1,pw=EMP;const col=new T.Vector3(...POWER[EMP]);
    const lag=(q,node,k,r)=>{A.copy(vel).multiplyScalar(-k);A.y-=.02;if(A.length()>r)A.setLength(r);node.getWorldQuaternion(Qi).invert();A.applyQuaternion(Qi);return A};
    return(dt,now,fx,name)=>{wind.value=now;
      if(first||g.position.distanceTo(was)>2.5){first=false;was.copy(g.position);vel.set(0,0,0)}if(dt>0){dv.copy(g.position).sub(was).divideScalar(dt);if(dv.length()>14)dv.setLength(14);vel.lerp(dv,1-Math.exp(-dt*9));was.copy(g.position)}
      const calm=/^(guard|sheath|offer|lift|press|clench|raise|rise7|gaze|call|hold|smite|cleave|draw|cheer|ask|think|walk)$/.test(name)&&!o.wrap&&!o.dizzy,sp=Math.hypot(vel.x,vel.z),surf=!!o.surf&&o.lent==='p5',riding=surf||sp>1.6&&/^(guard|walk|ask)$/.test(name)&&!o.wrap&&!o.carry;big+=((surf?1:0)-big)*(1-Math.exp(-dt*8));
      fly+=((riding?1:0)-fly)*(1-Math.exp(-dt*11));lift+=((calm?1:0)-lift)*(1-Math.exp(-dt*6));spin.position.y+=lift*(.1+.025*Math.sin(now*1.5))+fly*.16;
      if(fly>.02){// knees soft, side on, one hand behind
        const l=legs;l.tL.rotation.x=mix(l.tL.rotation.x,-.42,fly);l.kL.rotation.x=mix(l.kL.rotation.x,.55,fly);l.fL.rotation.x=mix(l.fL.rotation.x,-.13,fly);l.tR.rotation.x=mix(l.tR.rotation.x,.3,fly);l.kR.rotation.x=mix(l.kR.rotation.x,.35,fly);l.fR.rotation.x=mix(l.fR.rotation.x,-.6,fly);hip.position.y=mix(hip.position.y,.57,fly);if(!surf){spine.rotation.x=mix(spine.rotation.x,.1,fly);aR.rotation.set(mix(aR.rotation.x,.5,fly),mix(aR.rotation.y,-.4,fly),aR.rotation.z);eR.rotation.x=mix(eR.rotation.x,-.3,fly)}
        if(fx&&dt>0&&fly>.5)for(let i=0;i<2;i++)fx.emit(g.localToWorld(A.set(rr(.1),.1,-.9-R()*.4)),V(rr(.4),rr(.2)+.1,rr(.4)),i?'smoke':'gold',i?.3:.14,.02,.5,{soft:true})}
      ride.visible=fly>.05&&o.hide<.5;ride.scale.setScalar(Math.max(.01,fly*(1+.55*big)));{const p=big*Math.max(-.6,Math.min(.6,-Math.atan2(vel.y,Math.max(2,sp))*.8));bank+=(p-bank)*(1-Math.exp(-dt*9));ride.rotation.x=bank;if(big>.02)spin.rotation.x+=bank*.6}ride.position.y=.13+.02*Math.sin(now*3);
      offH.value.lerp(lag(0,neck,.075,.55),1-Math.exp(-dt*12));offR.value.lerp(lag(0,skirt,.035,.24),1-Math.exp(-dt*12));offS.value.lerp(lag(0,spin,.09,.7),1-Math.exp(-dt*8));
      // the power in use
      const n=/^p(\d)/.exec(o.lent||''),busy=!!n;pw=n?+n[1]:EMP;k7+=((busy?1:0)-k7)*(1-Math.exp(-dt*(busy?7:3)));h1.set(...POWER[pw]);col.lerp(h1,1-Math.exp(-dt*10));bm.uniforms.c.value.copy(col);bm.uniforms.hot.value=.3+k7*1.5;
      const seen=o.hide<.5&&!o.wrap&&!o.dizzy;au.c.value.copy(col);au.k.value+=((seen?busy?1:/^(guard|walk|ask|think)$/.test(name)?.42:.6:0)-au.k.value)*(1-Math.exp(-dt*5));aura.visible=rocks.visible=au.k.value>.03;EM.color.setScalar(.75+k7*2.2+.12*Math.sin(now*2.3));
      if(fx&&dt>0&&seen&&(next-=dt)<0){next=busy?.03:.2+R()*.3;if(R()<.5||!busy){held.localToWorld(A.set(rr(.05),rr(.05),.2+R()*1.1));fx.emit(A,V(rr(.3),.25+rr(.3),rr(.3)),DUST[pw],busy?.13:.08,.02,busy?.5:.8,{soft:true})}else{const a=R()*6.28;fx.emit(A.copy(g.position).add(V(Math.cos(a)*.8,.1,Math.sin(a)*.8)),V(0,1.6+R()*2,0),R()<.6?DUST[pw]:'smoke',.14,.03,.7,{soft:true})}}
      const side=!o.clock||o.wrap||o.dizzy?0:/^(call|rise7|raise|hold|lift|offer|sheath)$/.test(name)?1.1:name==='guard'?fly>.4?0:.85:/^(gaze|draw|press|clench|stab)$/.test(name)?.75:0,yw=((-g.rotation.y+PI)%(2*PI)+2*PI)%(2*PI)-PI;turn+=(Math.max(-side,Math.min(side,yw))-turn)*(1-Math.exp(-dt*(side?7:16)));spin.rotation.y=turn;
      const want=o.lent==='p6!'&&o.clock?1:0;if(want&&!av)makeAv();if(av&&(want||av.k>.01)){av.k+=(want-av.k)*(1-Math.exp(-dt*(want?2.4:5)));av.from.length=0;spin.traverse(x=>av.from.push(x));const q=o.avatar;av.r.visible=!!q&&av.k>.02&&av.from.length===av.to.length;if(av.r.visible){av.to.forEach((x,i)=>{const s=av.from[i];x.position.copy(s.position);x.quaternion.copy(s.quaternion);x.scale.copy(s.scale);x.visible=s.visible});av.r.position.copy(q.p);av.r.position.y+=-2.6*(1-av.k)*(1-av.k)+.08*Math.sin(now*1.2);av.r.rotation.y=q.yaw-turn;av.r.scale.setScalar(q.s*(.8+.2*av.k));for(const u of[av.m.uniforms,av.m2.uniforms]){u.k.value=av.k;u.t.value=now;u.y0.value=q.y0;u.hot.value+=((q.hot||0)-u.hot.value)*(1-Math.exp(-dt*10))}av.e+=((q.eyes||0)-av.e)*(1-Math.exp(-dt*14));av.F.color.setScalar(av.e*av.k*(9+1.5*Math.sin(now*9)))}}else if(av){av.r.visible=false;av.e=0}
    }},
};
function smooth(x){x=cl(x);return x*x*(3-2*x)}

/* ---------------- fx.js asks for the set of one room ---------------- */
const kit=(S,cam,fx)=>bladesKit(S,cam,fx);

/* ---------------- the fight ---------------- */
function moves(X){
  const {fx,kit,room,key,FL,pile,after,at,wp,bump,hit,look,slot,around,mood}=X,K=kit.blades,mon=()=>X.mon,sideOf=h=>Math.sign(h.x-room.at.x)||1,mid=k=>mon().chest().lerp(mon().head(),k),BIG=key==='bash'?1.18:1,BACK=key==='edit'||key==='web'?-1.4:-1.95;
  const FT=[[1.9,.25,.15],[.3,1.3,2.1],[1.3,.4,2.3],[2.1,1.4,.4]],calm=j=>()=>{j.h.lent='';j.h.surf=0;look(j.h);j.h.play('guard')},on=(h,p)=>{h.lent='p'+p},toMon=h=>mon().head().sub(h.g.position).setY(0).normalize();
  const spray=(p,kind,n=14,v=4,s=.2)=>{for(let i=0;i<n;i++)fx.emit(p.clone().add(V(rr(.2),rr(.3),rr(.2))),V(rr(1),rr(1)+.3,rr(1)).normalize().multiplyScalar(v*(.4+R())),kind,s,.02,.35+R()*.45,{soft:true,drag:1.8})};
  // power runs together at p before a big move
  const gather=(p,kind,t,n=24,r=1.8,gap=.02)=>{for(let i=0;i<n;i++)after(t+i*gap,()=>{const q=V(rr(1),rr(1),rr(1)).normalize().multiplyScalar(r*(.6+R()*.6)),o=p();fx.emit(o.clone().add(q),q.multiplyScalar(-2.4).add(V(-q.z*.5,0,q.x*.5)),kind,.18,.02,.42,{soft:true})})};
  const flash=(h,to,dur=.12,c=[1.1,.12,.06])=>{h.ghost(c,.45);h.cut();h.go(to,dur,'out')},smoke=(p,n,r=1,v=1)=>{for(let i=0;i<n;i++){const a=R()*6.28,q=r*Math.sqrt(R());fx.emit(p.clone().add(V(Math.cos(a)*q,R()*.4,Math.sin(a)*q*.7)),V(Math.cos(a)*v,.5+R()*1.2,Math.sin(a)*v*.7),'smoke',.5,1.2+R(),.8+R()*.6,{drag:1.6})}};
  // the floor shakes under them for as long as they hold it
  const tremor=(t,len,a=.03,b=.09)=>{for(let i=0;i*.09<len;i++)after(t+i*.09,()=>{bump(a+(b-a)*i*.09/len);if(i%3===0)fx.chips(at(room.at).add(V(rr(2.6),0,rr(1.6))),1)})};

  // a red moon, one stroke, and a silence in which nobody knows yet who was cut
  const moonCut=(j,t)=>{const h=j.h,home=slot(j),s=sideOf(home),C=POWER[MOON],H=HUES[MOON];after(t,()=>{on(h,MOON);look(h);h.play('draw');mood.dim(.85);mood.wide(1.2);K.moon.show(at(room.at,4.5*BIG).add(V(-s*.6,0,BACK-.2)),3.0*BIG,s>0?.55:-.55);K.sea.show(at(room.at,.1),4.6,[.34,.03,.035],.35);fx.ring(at(h.g.position,.06),2.8,H)});gather(()=>h.tip(),'blood',t+.1,34,1.8,.024);tremor(t+.2,.8);
    after(t+.95,()=>mood.hush(.9));after(t+1.12,()=>{flash(h,at(around(-1.05,2.5)),.1);h.play('cutA')});after(t+1.17,()=>{mood.hush(0);const p=mid(.3).add(V(0,.1,.5));K.slash(p,4.3*BIG,s>0?.55+PI/2:-.55+PI/2,[1.9,.14,.08],{dur:.55});mood.still(1);bump(.12)});after(t+1.38,()=>h.play('sheath'));
    after(t+1.74,()=>{K.moon.cut();bump(.2);mood.flash(.12)});after(t+1.86,()=>{mood.still(0);const p=mid(.2);hit(p,1,H);K.boom(p,3.0*BIG,[1.5,.1,.05],[.6,.012,.015],.6);K.rift(at(room.at,.07),5,[2.8,.2,.1]);mon().act('reel',1.1);fx.ring(at(room.at,pile+.06),6,H);spray(p,'blood',60,10,.3);mood.shake(.8);bump(.6,.06);for(let i=0;i<4;i++)after(t+1.86+i*.07,()=>K.slash(mid(R()).add(V(rr(.5),rr(.4),.5)),1.6+R(),R()*6.28,[1.5,.12,.07],{dur:.25}))});
    after(t+2.3,()=>{flash(h,home,.16);K.moon.off();K.sea.off();mood.dim(0);mood.wide(0)});after(t+2.6,calm(j));return 2.85};

  // the hand that comes down out of the clouds: twice
  const hand=(j,t)=>{const h=j.h,H=HUES[HAND],S=1.5*BIG,TOP=5.4*BIG,low=FL+pile*.35+.75*S;after(t,()=>{on(h,HAND);look(h);h.play('lift');mood.wide(1.25);mood.dim(.6);K.sea.show(at(room.at,TOP+.5),3.7*BIG,[.34,.25,.2],.6);fx.ring(at(room.at,TOP),4.8,H);fx.ring(at(h.g.position,.06),2.4,H)});after(t+.3,()=>K.palm.show(at(room.at),TOP,S));tremor(t+.3,.8);after(t+.6,()=>mon().act('bound',.8));
    after(t+1.1,()=>{h.play('press');K.palm.hot(.8)});const slam=big=>()=>{hit(mid(.5),big?.9:.45,H);mood.erase(1);mood.shake(big?1.1:.8);bump(.8,.08);mood.flash(big?.2:.12);fx.ring(at(room.at,.12),big?8:6,H);fx.ring(at(room.at,.4),4.6,'#ffb03c');for(let i=0;i<8;i++){const a=i*.8;fx.dust(at(room.at).add(V(Math.cos(a)*2.5,0,Math.sin(a)*1.9)),6,.9)}K.rift(at(room.at,.07),big?7:5,[2.8,1.3,.25]);fx.chips(at(room.at,.6),14)};
    after(t+1.22,()=>K.palm.drop(low,.17,slam(false)));after(t+1.75,()=>{h.play('press');K.palm.drop(low+.9*S,.16)});after(t+1.96,()=>K.palm.drop(low,.1,slam(true)));
    after(t+2.42,()=>{mood.erase(0);K.palm.off();K.palm.print(at(room.at,pile+.09).add(V(0,0,.3)),2.5*S);K.sea.off();const p=mid(.2);hit(p,.6,H);mon().act('reel',1.2);spray(p,'gold',44,8,.26);smoke(at(room.at),12,2,1.5);mood.dim(0);mood.wide(0)});after(t+2.8,calm(j));return 3.05};

  // a graveyard of swords, and somebody is standing in it
  const graves=(j,t)=>{const h=j.h,H=HUES[IRON],p=()=>at(room.at,pile*.45);after(t,()=>{on(h,IRON);look(h);h.play('stab');mood.dim(.55);mood.wide(.6)});gather(()=>h.tip(),'ember',t,14,1.4,.012);
    after(t+.34,()=>{bump(.4,.04);fx.ring(at(h.g.position,.06),3.4,H);const a=h.g.position.clone();for(let i=0;i<9;i++)after(t+.36+i*.022,()=>{const q=at(a.clone().lerp(room.at,i/9),.1);fx.chips(q,3);fx.emit(q,V(0,2.5,0),'fire',.4,.05,.4,{soft:true})});K.rift(at(room.at,.07),6.4,[3.2,.9,.12])});
    after(t+.5,()=>{K.graves.show(p(),1.45*BIG);mon().act('bound',1.7)});for(let i=0;i<9;i++)after(t+.55+i*.06,()=>{const a=i*2.4,q=mid(R()*.7).add(V(rr(.6),-.3,.4));bump(.16);fx.chips(at(room.at,.2).add(V(Math.cos(a)*1.8,0,Math.sin(a)*1.2)),3);smoke(at(room.at),2,2,.6);hit(q,.1,H)});
    after(t+1.35,()=>{h.play('clench');K.graves.lean(1);mood.still(1);bump(.15)});tremor(t+1.4,.5,.06,.16);
    after(t+1.98,()=>{mood.still(0);K.graves.off();const q=mid(.15);for(const y of[.1,.6])K.shards(q.clone().add(V(0,y,0)),y>.3?[.34,.32,.38]:[1.5,.42,.06],{size:.24,v:11,floor:FL+pile*.6,r:1.6,life:1.8});K.boom(q,3.1*BIG,[3.2,1.2,.2],[1.5,.16,.02],.6);hit(q,1,H);mon().act('reel',1.1);fx.ring(at(room.at,pile+.05),6.6,H);fx.dust(at(room.at),20,1);spray(q,'fire',40,9,.3);mood.flash(.2);mood.shake(.9);bump(.6,.05);mood.dim(0);mood.wide(0)});after(t+2.4,calm(j));return 2.7};

  return{
    hue:HUES[EMP],dust:'gold',fail:'cutC',
    // v: 0 the moon, 1 the hand, 2 the swords; in a real fight they take turns
    attack(j,t,v){const h=j.h,n=j.next?v:(h.turn7=(h.turn7??-1)+1);return(t>.6&&!j.next?graves:[moonCut,hand,graves][n%3])(j,t)},
    // the eye opens: whatever was thrown stops in front of it, and it looks back
    cover(j,t,len,lob){const h=j.h,H=HUES[EYE];let q,d,up;after(t-.05,()=>{on(h,EYE);h.look(mon().head());h.play('gaze');d=toMon(h);q=h.g.position.clone().addScaledVector(d,1.05).add(V(0,1.05,0));up=h.g.position.clone().addScaledVector(d,-.35).add(V(0,2.75,-.5));K.eye.show(up,2.15,d.clone().multiplyScalar(.45).add(V(0,.12,1)));K.eye.look(d.x*1.5,-.5);j.wall=q.clone();j.wall.r=1.5;fx.ring(at(h.g.position,.06),2.6,H);bump(.15);mood.dim(.55);mood.wide(.35)});
      for(let k=.35;k<len+.25;k+=.09)after(t+k,()=>{if(!j.wall)return;K.eye.heat(.3);const a=k*9;if(k%.36<.09)fx.ring(j.wall.clone(),1.5,H);fx.emit(j.wall.clone().add(V(Math.cos(a)*1.2,Math.sin(a)*1.2,.1)),V(-Math.sin(a)*3,Math.cos(a)*3,0),R()<.6?'qi':'smoke',.22,.03,.4,{soft:true})});
      after(t+len+.25,()=>{j.wall=null;h.look(mon().head());K.eye.heat(1.4);gather(()=>up.clone().add(V(0,0,.1)),'qi',0,16,1.5,.012)});
      if(!lob)after(t+len+.55,()=>{const a=up.clone().add(V(d.x*.3,-.12,.2)),p=mid(.5);K.eye.heat(1.6);K.beam(a,()=>mid(.5),POWER[EYE],.6,.55);hit(p,.75,H);K.boom(p,1.9,[2,.9,4],[.5,.08,1.5],.5);spray(p,'qi',26,7,.24);mon().act('reel',.8);bump(.4,.04);fx.ring(p,2.8,H)});
      after(t+len+.95,()=>{K.eye.off();mood.dim(0);mood.wide(0)});after(t+len+1.2,calm(j))},
    dodge(j,t,to){const h=j.h;after(t,()=>{h.play('guard');h.ghost([.5,.22,.05],.45);smoke(at(h.g.position,.1),4,.4,.5);h.go(to,.42,'io',.5)});after(t+.46,()=>{fx.ring(at(to,.05),1.5,HUES[EMP]);calm(j)()})},
    counter(j,t){const h=j.h;after(t,()=>{on(h,MOON);h.play('guard');h.ghost([1.1,.12,.06],.4);h.go(()=>{const q=mon().head(),d=slot(j).sub(q).setY(0).normalize();return at(q.addScaledVector(d,1.45))},.22,'io',1.0)});after(t+.18,()=>{look(h);h.play('cutC')});after(t+.38,()=>{const p=mon().head().add(V(0,0,.4));K.slash(p,2.4,-1.2,[1.8,.16,.08]);K.slash(p,1.8,1.9,[1.8,.16,.08]);hit(p,.95,HUES[MOON]);mon().act('reel',.9);spray(p,'blood',26,7)});after(t+.95,()=>{h.play('guard');h.go(slot(j),.42,'io',.6)});after(t+1.4,calm(j))},
    // A small lotus of fire. It is slow, it is pretty, and they have already turned their back on it
    gate(j){const h=j.h,H=HUES[LOTUS],C=POWER[LOTUS],palm=()=>h.g.position.clone().addScaledVector(toMon(h),.62).add(V(0,1.12,0));let a;look(h);on(h,LOTUS);h.play('offer');mood.wide(.35);mood.dim(.72);
      gather(palm,'soul',0,40,2.2,.022);[[1,.4],[2,.55],[0,.7]].forEach(([k,t])=>after(t,()=>{fx.ring(palm(),1.6-.4*k,H);bump(.08)}));after(.35,()=>{K.lotus.show(palm(),.4,0);K.lotus.open(.55,3)});after(1.0,()=>mon().act('snarl',.7));
      after(1.35,()=>{a=palm();mood.still(1);fx.ring(a,1.8,H)});const N=30;for(let i=0;i<=N;i++)after(1.38+i*.036,()=>{const k=i/N;K.lotus.at.copy(a).lerp(mid(.1).add(V(0,0,.9)),k*k*(3-2*k)).y+=Math.sin(k*PI)*.25});
      after(1.75,()=>{h.look(h.g.position.clone().sub(toMon(h)).add(V(0,0,.9)));h.play('sheath')});after(2.1,()=>mood.hush(.6));after(2.46,()=>{K.lotus.open(0,16);mood.hush(1)});
      after(2.66,()=>{const p=mid(.1),g=at(room.at,pile*.4);mood.hush(0);mood.still(0);mood.wide(1.2);mood.dim(.35);K.lotus.show(g,2.7*BIG,0);K.lotus.open(1,9);K.lotus.hot(1.3);K.boom(p,3.3*BIG,[.25,1.7,1.5],[.02,.42,.8],.6);hit(p,1.4,H);mon().act('reel',1.6);K.rift(at(room.at,.07),7,C);fx.ring(at(room.at,.1),9,H);fx.ring(p,4.2,H);mood.flash(.55);mood.shake(1.2);bump(1,.09);spray(p,'soul',70,11,.34)});
      // the cloud goes up, and spreads
      for(let i=0;i<5;i++)after(2.74+i*.09,()=>{const y=1.6+i*.75;K.boom(at(room.at,y),(i<3?1.5:2.0+.35*(i-3))*BIG,[.2,1.5,1.4],i<3?[.02,.4,.75]:[.14,.08,.62],.75);bump(.4-i*.05);for(let k=0;k<7;k++){const b=R()*6.28;fx.emit(at(room.at,y),V(Math.cos(b)*(i<3?1.5:4),2.4,Math.sin(b)*(i<3?1:2.6)),k%2?'soul':'smoke',.5,1.2,.7+R()*.5,{soft:k%2,drag:1.6})}});
      after(3.45,()=>{K.lotus.off();mood.dim(0)});after(3.7,()=>mood.wide(0));after(3.95,calm(j));return 4.2},
    win(j,{blow,home,last}){const h=j.h,s=sideOf(home),four=j.big?j.big==='four':(h.last7=(h.last7||0)+1)%2;
      // Four swords shut the monster in. He steps on his own, goes up, and comes down through it with a tide of swords behind him;
      // the body stays where it is, the soul does not. Then he closes his hand, and the four find what is left
      if(four){const T1=4.75,H=HUES[FOUR4],p0=at(room.at,pile*.2),HC=['#ff5a4a','#9fe8ff','#d9b8ff','#ffe08a'],K4=['blood','volt','qi','gold'];on(h,FOUR4);h.play('rise7');mood.dim(.82);mood.wide(1.7);kit.circle.show(at(room.at,pile*.5+.12),3.7*BIG,[2.6,1.7,.7]);K.sea.show(at(room.at,6.6*BIG),4.6*BIG,[.3,.3,.42],.6);gather(()=>h.tip(),'gold',.1,26,2.2,.03);
        after(.3,()=>K.four.show(p0,4.9*BIG,2.9*BIG,1.3,.2,(i,tip)=>{bump(.5,.05);mood.shake(.5);fx.ring(tip,3.2,HC[i]);fx.ring(at(tip,.08),4,HC[i]);fx.chips(at(tip,.1),6);fx.dust(at(tip),8,.7);spray(tip,K4[i],16,6)}));after(.9,()=>mon().act('bound',2.6));
        for(let i=0;i<20;i++)after(1.4+i*.075,()=>{const a=i%4,b=(a+1)%4;fx.arc(()=>K.four.at(a),()=>K.four.at(b),{w:.13,life:.3,c:[[4,.5,.3],[.5,2.4,4],[2.6,.8,4.2],[3.6,2.5,.9]][a],fork:2,wild:.12});if(i%4===0)bump(.1)});
        const line=pts=>{const c=new T.CatmullRomCurve3(pts);return k=>c.getPoint(cl(k))},top=at(room.at,3.3*BIG).add(V(s*4.3,0,2.3)),far=at(room.at,2.3*BIG).add(V(-s*3.7,0,2.3));let sweep,wrap;
        after(1.3,()=>{h.surf=1;h.play('surf');const a=h.g.position.clone();h.glide(line([a,a.clone().add(V(s*.9,.7,.7)),a.clone().lerp(top,.6).add(V(s*1.0,.3,.7)),top]),1.0);fx.ring(at(a,.06),2.6,H);fx.dust(at(a),12,.8);spray(at(a,.2),'gold',18,5)});
        after(1.6,()=>K.tide.gather(i=>K.four.at(i%4),()=>h.g.position.clone().add(V(0,.75,0)),()=>V(-s,0,0),BIG));after(2.35,()=>{h.look(mon().head());K.four.hot(1.8);bump(.15)});after(2.5,()=>mood.hush(.7));after(2.66,()=>h.play('surfCut'));
        // down, across, and out on the other side
        after(2.72,()=>{mood.hush(0);const c=mid(.25);c.z+=2.1*BIG;c.y=Math.max(c.y-.75,FL+pile+.35);sweep=line([top,top.clone().lerp(c,.55).add(V(0,-.35,.35)),c,c.clone().lerp(far,.55).add(V(0,-.25,.2)),far]);h.glide(sweep,.62,'io');K.tide.surge(sweep,.62);h.cut();
          for(let i=0;i<3;i++)after(.05+i*.09,()=>K.slash(mid(.25).add(V(s*2.6,.5,.7+i*.1)),(3.3-i*.35)*BIG,s>0?PI:0,[[.3,.55,1.1],[.42,.12,.85],[.75,.36,.06]][i],{dur:.62,deep:true,to:()=>mid(.25).add(V(-s*3.4,.7,.7+i*.1))}));for(let i=0;i<5;i++)after(.08+i*.09,()=>h.ghost([.35,.5,.95],.4))});
        after(3.03,()=>{const c=mid(.3),r=Math.max(1.4,mon().head().distanceTo(mon().chest())*1.5);mood.still(0);hit(c,.5,H);wrap=V(-s*1.0*BIG,Math.max(0,FL+(key==='bash'?5.0:4.3)*BIG-c.y),.8).add(c);K.soul.take(mon().g,c,wrap,r,key==='bash'?.62:.78);mon().act('reel',1.6);K.rift(at(room.at,.07),6.5,[1.6,1.9,3]);fx.ring(c,5.4,H);fx.ring(at(room.at,.1),7,'#9fe8ff');mood.flash(.2);mood.shake(1);bump(.8,.07);mood.slow(.35);spray(c,'star',26,9,.24);spray(c,'volt',18,7,.22);K4.forEach(q=>spray(c,q,9,8,.24))});
        after(3.16,()=>mood.slow(1));after(3.3,()=>mood.still(1));for(let i=0;i<6;i++)after(3.1+i*.07,()=>{bump(.3-i*.03);K.slash(mid(R()*.6).add(V(rr(.7),rr(.5),.7)),1.7+R(),(s>0?PI:0)+rr(.5),FT[i%4].map(x=>x*.6),{dur:.24});fx.dust(at(room.at).add(V(-s*(i-2)*.7,0,.8)),4,.8)});
        // he does not look back
        after(3.75,()=>{h.play('gaze');h.look(h.g.position.clone().add(V(-s*.5,0,1)))});after(4.05,()=>{mood.hush(.5);K.soul.hold();fx.ring(K.soul.at,2.8,'#9fe8ff');h.play('clench')});after(T1-.4,()=>{mood.hush(0);K.four.strike(()=>K.soul.at,.4)});
        after(T1,()=>{const p=K.soul.at;mood.still(0);kit.circle.show(null,0);K.sea.off();K.boom(p,2.5*BIG,[1.1,1.7,2.4],[.12,.4,1.1],.6);K.shards(p,[.4,.75,1.1],{size:.18,v:11,floor:FL+pile*.6,r:.9,life:1.7});last?K.soul.burst():K.soul.back();blow(p,1.8,H,[1.4,2.1,3.4]);mood.shake(1.2);mood.flash(.6);HC.forEach((q,i)=>fx.ring(p,6.6-1.1*i,q));fx.dust(at(room.at),26,1);fx.chips(at(room.at,.7),16);K4.concat('star','volt').forEach(q=>spray(p,q,20,10,.3))});
        for(let i=0;i<5;i++)after(T1+.12+i*.12,()=>bump(.4-i*.07));after(T1+.55,()=>{h.play('guard');h.go(home,.75,'io',.5)});after(T1+.7,()=>{K.four.off(.55);mood.dim(0)});after(T1+1.1,()=>mood.wide(0));after(T1+1.32,()=>{h.surf=0;K.tide.off();fx.ring(at(home,.05),1.8,H);calm(j)()});return T1}
      // The emperor. Black smoke, a wheel of gold, and then two eyes, higher than the walls
      const T1=4.2,H=HUES[EMP],A={p:at(room.at,-2.1).add(V(-s*.3,0,BACK)),yaw:s*.1,s:4.5*BIG,y0:FL+.35,hot:0,eyes:0};h.avatar=A;h.lent='p6';h.play('call');mood.dim(.86);mood.wide(1.65);const head=()=>A.p.clone().add(V(0,1.28*A.s,.2));
      after(.15,()=>{K.sea.show(at(room.at,.25),6.4,[.13,.1,.12],.9);fx.ring(at(room.at,.1),7,H);bump(.2);smoke(at(room.at),16,3,1)});gather(head,'ember',.3,60,4,.02);after(.5,()=>{h.lent='p6!'});tremor(.5,1.2,.05,.18);after(.95,()=>K.halo.show(head().add(V(0,.95,-.8)),3.6*BIG));
      after(1.6,()=>{mood.hush(.55)});after(1.85,()=>{mood.hush(0);A.eyes=1;mood.shake(.7);mood.flash(.16);bump(.5,.05);fx.ring(head(),5.5,H);fx.ring(at(room.at,.1),8,H);mon().act('bound',2.6)});after(2.15,()=>{h.play('hold');bump(.15)});after(2.7,()=>{A.hot=1;mood.still(1)});after(3.45,()=>mood.hush(.8));
      after(T1-.27,()=>{mood.hush(0);h.play('smite')});after(T1-.13,()=>{mood.still(0);const p=mid(.3).add(V(0,.4,.9));K.slash(p,4.8*BIG,s>0?-2.2:-.95,[1.8,.75,.12],{dur:.6});K.slash(p.clone().add(V(0,0,.1)),3.7*BIG,s>0?-2.05:-1.1,[1.6,.16,.05],{dur:.5})});
      after(T1,()=>{const p=mid(.2);K.boom(p,3.5*BIG,[2.1,.75,.1],[.9,.1,.012],.7);K.rift(at(room.at,.08),7.5,POWER[EMP]);K.shards(p,[.12,.1,.12],{size:.26,v:11,floor:FL+pile*.6,r:1,life:1.6});blow(p,2,H,[3.4,1.6,.4]);mood.shake(1.2);mood.flash(.6);fx.ring(at(room.at,.12),8.5,H);fx.ring(at(room.at,.5),5.4,'#ff5a4a');fx.dust(at(room.at),26,1);fx.chips(at(room.at,.7),20);spray(p,'gold',46,10,.3);spray(p,'fire',30,8,.34);A.hot=.4});
      after(T1+.85,()=>{h.lent='p6';K.sea.off();K.halo.off();mood.dim(0)});after(T1+1.2,()=>mood.wide(0));after(T1+1.35,calm(j));return T1},
  }}
export const sword={figure,kit,moves};
