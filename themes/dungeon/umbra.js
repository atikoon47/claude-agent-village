/* The Umbral Gentleman: how he looks and moves. A quiet man in a black suit with a chained umbrella. What he keeps in the umbrella
   is a god of death, and his shadow is the part of it that has got out: it does not do what he does. When he lets it, it stands up
   behind him, bends over and covers him from the head down, and the ribs of the umbrella are blades. The third of the three sits in court.js. */
import * as T from 'three';
import { V, NOISE, slab, cyl, sph } from './world.js';
import { sheet, locks, wind } from './sovereign.js';
import { blade, canopy, tint, link, shadeTex, shadeSkin, parasolKit } from './parasol.js';
const R=Math.random,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),PI=Math.PI,TAU=PI*2,mix=(a,b,k)=>a+(b-a)*k,io=x=>x*x*(3-2*x);
const cap=(r,h)=>new T.CapsuleGeometry(r,h,5,12),tor=(a,b,n=22,arc=TAU)=>new T.TorusGeometry(a,b,7,n,arc),lathe=(l,n=18)=>new T.LatheGeometry(l.map(a=>new T.Vector2(...a)),n);
const SK='#ead9d6',SUIT='#211f29',SUIT2='#2f2d3a',SATIN='#474456',VEST='#3b3947',SHIRT='#f1f0f6',TIE='#15141b',SV='#c9cede';

/* ---------------- faces ---------------- */
// 0: the man. Long cold eyes, red in the middle; he almost smiles. 1: what of him is lit. 2: two red cuts in the dark of a hood
const paint=kind=>{const k=2,cv=document.createElement('canvas');cv.width=512*k;cv.height=406*k;const c=cv.getContext('2d');c.scale(k,k);if(kind){c.fillStyle='#000';c.fillRect(0,0,512,406)}c.translate(256,203);const E=(x,y,a,b,f)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,0,0,7);c.fill()};
  for(const s of[-1,1]){c.save();c.scale(s,1);
    if(kind===2){c.translate(104,6);c.rotate(-.2);const q=c.createRadialGradient(0,0,4,0,0,92);q.addColorStop(0,'#8a0c18');q.addColorStop(.4,'#33030a');q.addColorStop(1,'#000');c.save();c.scale(1,.55);c.fillStyle=q;c.fillRect(-100,-100,200,200);c.restore();const cut=(w,h,f)=>{c.fillStyle=f;c.beginPath();c.moveTo(-w,h*.5);c.quadraticCurveTo(-w*.1,-h*.9,w,-h*1.1);c.quadraticCurveTo(w*.35,h*1.15,-w,h*.5);c.fill()};cut(66,19,'#d01a2a');cut(54,11,'#ff6a62');cut(36,5,'#fff0e6');c.restore();continue}
    c.translate(106,2);c.scale(1.3,1.12);c.translate(-108,0);const eye=()=>{c.beginPath();c.moveTo(54,15);c.bezierCurveTo(76,-9,124,-19,172,-20);c.bezierCurveTo(158,6,134,19,104,20);c.bezierCurveTo(82,21,66,21,54,15);c.closePath()};
    eye();if(!kind){c.fillStyle='#ded9e2';c.fill()}c.save();eye();c.clip();const g=c.createLinearGradient(0,-18,0,22);g.addColorStop(0,'#3a0610');g.addColorStop(.55,'#b8182c');g.addColorStop(1,'#ff7a6a');E(114,-1,19,21,kind?'#000':'#1c0508');E(114,0,16.5,18.5,kind?'#a01424':g);E(114,-1,4,12,kind?'#000':'#0a0204');if(kind)E(114,8,8,7,'#ff5a50');else{c.fillStyle='#0c080f90';c.fillRect(40,-40,150,30)}c.restore();
    if(!kind){E(107,-6,3.6,3.6,'#fff');c.fillStyle='#0b0a10';c.beginPath();c.moveTo(46,19);c.bezierCurveTo(70,-14,122,-29,202,-31);c.bezierCurveTo(184,-23,172,-17,165,-9);c.bezierCurveTo(126,-15,86,-6,46,19);c.fill();c.strokeStyle='#54404c';c.lineWidth=2.2;c.beginPath();c.moveTo(82,22);c.quadraticCurveTo(116,27,150,7);c.stroke();
      c.fillStyle='#17151d';c.beginPath();c.moveTo(38,-30);c.bezierCurveTo(74,-47,124,-62,190,-62);c.bezierCurveTo(138,-53,90,-40,44,-22);c.closePath();c.fill()}c.restore()}
  if(!kind){c.strokeStyle='#b89a9a';c.lineWidth=2.6;c.beginPath();c.moveTo(-6,50);c.quadraticCurveTo(0,54,7,49);c.stroke();c.strokeStyle='#643a42';c.lineWidth=3.8;c.lineCap='round';c.beginPath();c.moveTo(-26,86);c.quadraticCurveTo(0,88,32,79);c.stroke()}
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const faces=[],face=k=>faces[k]??=paint(k);
/* ---------------- the poses ---------------- */
const Z={bx:0,by:0,bz:0,hx:0,hy:0,rx:0,ry:0,rz:-.12,re:0,rw:0,rv:0,lx:0,ly:0,lz:.12,le:0,ll:0,lk:0,rl:0,rk:0,f:0,up:0,sq:1};
// one hand on the umbrella, the other behind his back
const MAN={...Z,bx:-.04,by:-.06,hx:.05,hy:.06,rx:-.52,ry:-.1,rz:-.2,re:-.72,rw:2.78,lx:.55,ly:.55,lz:.1,le:-1.05,ll:-.05,lk:.03,rl:.06,rk:.04};
// the staff upright at arm's length, the other hand open and low, like something about to be picked up
const GOD={...Z,bx:.1,by:-.16,hx:.02,hy:.14,rx:-.55,ry:.1,rz:-.62,re:-.55,rw:-.46,rv:0,lx:-.42,ly:.5,lz:.6,le:-.55,ll:.12,lk:.35,rl:.3,rk:.5};
const c=(dur,keys,o={})=>({dur,keys,...o});
const clips={
  guard:c(1,[[0,MAN]],{breathe:1}),
  loom:c(1,[[0,GOD]],{breathe:1}),
  under:c(1,[[0,{...MAN,rx:-.75,ry:.1,rz:-.1,re:-1.25,rw:.3}]],{breathe:1}),
  // before anything else, manners
  bow:c(2,[[0,MAN],[.55,{bx:.92,by:.1,hx:.28,hy:0,rx:-.95,re:-.35,rw:2.3,lx:-1.0,ly:-.75,lz:.05,le:-1.55,ll:-.12,lk:.02,rl:.14,rk:.1},'io'],[2,{}]]),
  // the umbrella shut and held out, the head down; the shadow does the rest
  yield:c(2,[[0,MAN],[.4,{bx:.08,by:0,hy:0,hx:.36,rx:-1.1,ry:-.2,re:-.4,rw:1.5,lx:-.1,ly:.3,lz:.5,le:-.2},'io'],[1.2,{hx:.42}],[1.5,{...GOD,hx:-.3,bx:-.16},'out'],[2,GOD]]),
  // the umbrella goes up, open, and out of his hand
  toss:c(2,[[0,MAN],[.22,{bx:.18,by:-.4,hx:-.1,rx:-.2,re:-1.3,rw:-.1,lx:-.3,le:-.8,ll:-.45,lk:.8,rl:-.2,rk:.7},'out'],[.48,{bx:-.14,by:.12,hx:-.45,rx:-2.95,ry:0,re:-.08,rw:1.6,lx:.35,ly:.4,le:-.7,ll:-.1,lk:.05,rl:.16,rk:.05,up:.05},'out'],[.95,{...MAN,hx:-.5,rx:.5,ry:-.5,re:-1.0},'io'],[2,{}]]),
  // one finger, down
  tap:c(1,[[0,{...MAN,hx:-.2,lx:-1.9,ly:.2,le:-.7}],[.12,{lx:-2.3,le:-.9},'out'],[.22,{lx:-.9,le:-.15,bx:.08,hx:0},'in'],[.7,{}],[1,MAN,'io']]),
  catch:c(1,[[0,{...MAN,rx:-2.0,re:-.3,rw:.8}],[.16,{rx:-1.1,re:-.9,rw:.6,bx:.06},'out'],[.45,MAN,'io'],[1,{}]]),
  ward:c(1,[[0,MAN],[.13,{bx:.12,by:.1,hx:.02,hy:0,rx:-1.5,ry:-.15,rz:.05,re:-.3,rw:1.4,lx:-1.2,ly:.45,lz:-.1,le:-.8,ll:-.55,lk:.6,rl:.5,rk:.25},'out'],[1,{}]],{breathe:1}),
  thrust:c(1,[[0,{...MAN,rx:-.9,re:-.9,rw:1.6}],[.11,{bx:-.1,by:-.8,rx:.5,ry:-.3,re:-1.9,rw:1.5,lx:-1.2,le:-.2,ll:-.3,lk:.6,rl:.3,rk:.5},'out'],[.19,{bx:.32,by:.55,hx:-.15,hy:-.3,rx:-1.6,ry:-.25,rz:0,re:-.05,rw:1.33,lx:.7,ly:.3,le:-.5,ll:-.85,lk:.75,rl:.65,rk:.12},'in'],[.75,{}],[1,MAN,'io']],{trail:[.1,.3]}),
  // hanging from it like something the wind has picked up
  float:c(1,[[0,MAN],[.12,{bx:-.05,by:.1,hx:.1,rx:-2.95,ry:-.1,rz:-.05,re:-.12,rw:1.52,lx:.35,ly:.2,lz:.35,le:-.5,ll:-.35,lk:.5,rl:.25,rk:.45},'out'],[1,{ll:-.2,rl:.12}]]),
  // the other one
  stir:c(1,[[0,MAN],[.3,{...GOD,hx:-.2},'out'],[1,{}]]),
  hurl:c(1,[[0,GOD],[.2,{bx:-.1,by:-1.0,hy:.7,rx:-1.5,ry:-.9,re:-.4,rw:.6,lx:-1.3,ly:.2,le:-.2,ll:-.4,lk:.6,rl:.3,rk:.4},'out'],[.33,{bx:.3,by:.75,hy:-.5,rx:-1.6,ry:.2,re:-.05,rw:1.2,lx:.5,le:-.5,ll:-.7,lk:.7,rl:.6,rk:.2},'in'],[1,{by:.3,bx:.1}]]),
  yank:c(1,[[0,{...GOD,bx:.25,by:.5,rx:-1.6,re:-.05,rw:1.2,lx:-1.5,le:-.1}],[.12,{bx:.35,by:.6},'out'],[.32,{bx:-.28,by:-.8,hy:.5,rx:.3,ry:-.4,re:-1.7,rw:1.3,lx:.1,le:-1.7,ll:-.6,lk:1.0,rl:.35,rk:.7},'in'],[.6,{}],[1,GOD,'io']]),
  hook:c(1.2,[[0,GOD],[.18,{bx:-.12,by:-.2,rx:-2.7,re:-.3,rw:1.2,lx:-2.2,le:-.5},'out'],[.32,{bx:.5,by:.1,hx:.1,rx:-1.3,re:-.1,rw:1.4,lx:-1.1,le:-.2,ll:-.6,lk:.8,rl:.45,rk:.4},'in'],[.48,{}],[.74,{bx:-.3,by:-.35,hx:-.2,rx:-1.5,re:-1.5,rw:1.9,lx:-1.0,le:-1.6,ll:-.55,lk:.95,rl:.3,rk:.6},'io'],[1.2,{}]]),
  reapA:c(.6,[[0,{...GOD,by:-1.0,rx:-2.6,ry:-.6,re:-.5,rw:1.3}],[.05,{by:-1.15}],[.17,{bx:.35,by:.95,rx:-.9,ry:.5,re:-.1,rw:1.0,lx:.6,le:-.5,ll:-.7,lk:.7,rl:.5,rk:.2},'in'],[.6,{by:.7}]],{trail:[.05,.24]}),
  reapB:c(.6,[[0,{...GOD,by:1.0,rx:-2.5,ry:.7,re:-.5,rw:1.3}],[.05,{by:1.15}],[.17,{bx:.3,by:-.95,rx:-1.0,ry:-.7,re:-.1,rw:1.0,lx:-1.2,le:-.4,ll:.4,lk:.4,rl:-.6,rk:.7},'in'],[.6,{by:-.7}]],{trail:[.05,.24]}),
  reapC:c(.6,[[0,{...GOD,bx:-.25,rx:-3.0,re:-.5,rw:1.1,by:-.5}],[.05,{bx:-.3}],[.17,{bx:.6,by:.5,rx:-1.0,ry:.2,re:-.05,rw:1.1,lx:.4,le:-.4,ll:-.9,lk:1.0,rl:.5,rk:.5},'in'],[.6,{}]],{trail:[.05,.24]}),
  rest:c(1,[[0,GOD],[.4,{hx:.3,bx:.05},'io'],[1,{}]],{breathe:1}),
};
clips.cheer=clips.bow;

/* ---------------- the figure ---------------- */
const ring=(a,r,y,k=1)=>V(Math.sin(a)*r,y,Math.cos(a)*r*k);
export const figure={
  clips,skin:SK,tall:.34,light:true,face:true,tip:1.7,base:.5,trail:[[1.3,.04,.07],[1.8,.16,.18]],
  head(){},
  body(p,m){p(lathe([[.01,0],[.19,.0],[.186,.14],[.226,.36],[.17,.475],[.01,.5]],24),SUIT,0,0,0,0,0,0,[1.08,1,.86]);p(cyl(.092,.11,.1,14),SK,0,.5,.01);
    // shirt, tie, waistcoat; lapels over them
    const v=new T.Shape;v.moveTo(-.088,0);v.lineTo(.088,0);v.lineTo(0,-.27);v.closePath();const V3=new T.ExtrudeGeometry(v,{depth:.02,bevelEnabled:false});p(V3,SHIRT,0,.475,.157,-.13);p(slab(.042,.2,.02,.008),TIE,0,.355,.196,-.13);p(slab(.058,.045,.034,.012),TIE,0,.455,.176,-.1);m(slab(.05,.009,.012,.003),SV,0,.345,.21,-.12);
    p(slab(.15,.12,.03,.012),VEST,0,.17,.176);for(const y of[.205,.145])m(sph(.0095,6),SV,0,y,.195);
    for(const s of[1,-1]){p(slab(.062,.3,.022,.008),SATIN,s*.083,.335,.186,-.13,s*.24,s*-.3);p(slab(.075,.05,.024,.01),SATIN,s*.125,.445,.158,-.1,s*.4,s*.5);p(slab(.055,.05,.02,.008),SHIRT,s*.046,.487,.142,-.45,s*.3,s*-.5);p(sph(.095,12),SUIT,s*.262,.44,0,0,0,s*-.3,[1.15,.72,1])}
    p(slab(.05,.03,.012,.004),SHIRT,.135,.335,.178,-.1,.5,.06);m(sph(.013,6),SV,.03,.085,.2);m(sph(.013,6),SV,-.03,.085,.2)},
  skirt(p){p(lathe([[.2,.03],[.21,-.05],[.19,-.12]],20),SUIT)},
  arm(p){p(cap(.079,.14),SUIT,0,-.1,0)},
  fore(p,m,_c,s){p(cap(.064,.11),SUIT,0,-.085,0);p(cyl(.07,.074,.055,14),SUIT2,0,-.165,0);p(cyl(.061,.063,.035,14),SHIRT,0,-.2,0);m(sph(.012,6),SV,s*.064,-.2,.0)},
  hand(){},
  thigh(p){p(cyl(.098,.088,.3,14),SUIT2,0,-.12,0)},
  shin(p){p(sph(.087,12),SUIT2,0,0,0);p(cyl(.087,.092,.235,14),SUIT2,0,-.117,.004)},
  foot(p){p(slab(.13,.075,.27,.035),'#121117',0,-.025,.06);p(sph(.066,10),'#1b1a22',0,-.018,.14,0,0,0,[1,.62,1.3]);p(slab(.125,.02,.25,.006),'#08070a',0,-.066,.055)},
  held(){},
  extra({g,spin,neck,spine,hip,skirt,aR,aL,eR,eL,hR,hL,held,o,S}){
    /* one plane cuts the two of them apart: on this side the man, on that side the other */
    const U={pl:{value:new T.Vector4(0,0,0,1e3)},tw:wind,ck:{value:1},op:{value:0}},off0={value:V()},offH={value:V()},offR={value:V()};
    const stuff=(m,{who=0,off=null,rim='vec3(.34,.38,.52)',more='',vs=null,pw='2.6'}={})=>{m.onBeforeCompile=q=>{Object.assign(q.uniforms,U);if(off)q.uniforms.off=off;vs&&vs(q);
        q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW,vO;'+(off?'attribute float s;uniform vec3 off;uniform float tw;varying float vs;':'')).replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;'+(off?'vs=s;{float z=s*s;transformed+=off*z+vec3(sin(tw*1.7+position.y*5.+position.x*3.),.3*sin(tw*1.3+position.x*6.),cos(tw*1.5+position.y*4.))*.04*z;}':'')).replace('#include <project_vertex>','{vec4 iw=vec4(transformed,1.);\n#ifdef USE_INSTANCING\niw=instanceMatrix*iw;\n#endif\nvW=(modelMatrix*iw).xyz;}\n#include <project_vertex>');
        q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW,vO;uniform vec4 pl;uniform float tw,ck,op;'+(off?'varying float vs;':'')+NOISE).replace('#include <opaque_fragment>',`{${m.isMeshBasicMaterial?'':`float f=1.-abs(dot(normalize(normal),normalize(vViewPosition)));outgoingLight+=${rim}*pow(f,${pw});`}${who?`float fd=dot(vW,pl.xyz)-pl.w+(ns(vW*7.)-.5)*.2;if(${who===1?'fd>=0.':'fd<0.'})discard;outgoingLight+=vec3(3.2,.28,.36)*smoothstep(.026,0.,abs(fd));`:''}${more}}\n#include <opaque_fragment>`)};m.customProgramCacheKey=()=>'umbra'+who+!!off+rim+more+pw+(vs?vs.toString().length:0);return m};
    const L=(c,x={})=>new T.MeshLambertMaterial({vertexColors:true,color:c||'#fff',...x}),lit=(r,g,b)=>new T.MeshBasicMaterial({color:new T.Color(r,g,b)}),add=(to,geo,mt,sh=true)=>{if(!geo.attributes.color&&mt.vertexColors)tint(geo,'#fff');const x=new T.Mesh(geo,mt);x.castShadow=sh;x.receiveShadow=false;to.add(x);return x},one=[],two=[];
    const CR='float cr=abs(ns(vO*5.5+2.)-.5);outgoingLight+=vec3(1.7,2.,2.9)*smoothstep(.016,.004,cr)*ck*';
    // the suit is black, so its edges have to catch some light
    const suit=stuff(L(null,{emissive:'#15141d'}),{rim:'vec3(.27,.31,.45)',pw:'2.6'}),metal=stuff(new T.MeshStandardMaterial({vertexColors:true,roughness:.25,metalness:.7,emissive:'#3a3e4c',emissiveIntensity:.6}),{});spin.traverse(x=>{if(x.isMesh&&!x.isInstancedMesh)x.material=x.material.isMeshStandardMaterial?metal:suit});
    const HB=V(0,.27,0),off={transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4},jaw=g=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),t=cl(-y/.286),z=p.getZ(i);p.setXYZ(i,p.getX(i)*(.95-.3*Math.pow(t,1.35)),y*(1+.07*t),z*(1-.13*t*t))}g.computeVertexNormals();return g.translate(0,.265,.033)},FG=jaw(new T.SphereGeometry(.292,40,30,PI/2-.85,1.7,.95,1.35)),SKIN=(k=1)=>jaw(new T.SphereGeometry(.286*k,40,30));neck.remove(...neck.children.filter(x=>x.isMesh));
    /* ---- the man ---- */
    const pale=stuff(L('#8d8288',{emissive:'#d3bfc0',emissiveIntensity:.5}),{who:1,rim:'vec3(.12,.12,.18)'});one.push(add(neck,SKIN(),pale),add(neck,FG,stuff(new T.MeshLambertMaterial({map:face(0),...off,color:'#999',emissive:'#fff',emissiveMap:face(0),emissiveIntensity:.5}),{who:1,rim:'vec3(0.)'}),false));for(const s of[-1,1]){const e=add(neck,sph(.044,10),pale);e.position.set(s*.272,.24,.01);e.scale.set(.5,1.1,.8);one.push(e)}{const n=add(neck,new T.ConeGeometry(.021,.06,6),pale,false);n.position.set(0,.215,.318);n.rotation.x=-.25;one.push(n)}
    const E1=stuff(new T.MeshBasicMaterial({map:face(1),...off,polygonOffsetFactor:-3,blending:T.AdditiveBlending,color:new T.Color(1.6,1.3,1.3)}),{who:1}),glare=add(neck,FG,E1,false);glare.renderOrder=3;one.push(glare);
    // black hair, long for a servant: it falls over one eye, and to the collar behind
    {const D='#0c0b11',E='#25232f',l=[],cap0=tint(new T.SphereGeometry(.306,24,18).scale(.99,1,1).translate(0,.315,-.055),D);for(let i=0;i<8;i++){const k=i/7;l.push([[[-.08+.02*k,.61-.01*k,.16-.14*k],[-.17,.6-.03*k,.23-.12*k],[-.27-.02*k,.48-.05*k,.215-.13*k],[-.315,.3-.05*k,.15-.13*k],[-.3,.1-.05*k,.13-.13*k],[-.262,-.03-.03*k,.12-.12*k]],.055,.45,0,.22,D,E])}
      for(let i=0;i<9;i++){const k=i/8;l.push([[[-.07+.02*k,.61,.17-.15*k],[.06+.05*k,.645-.01*k,.24-.12*k],[.2+.05*k,.53,.275-.15*k],[.262+.05*k,.34-.02*k,.262-.17*k],[.25+.06*k,.13-.03*k,.255-.19*k],[.215+.07*k,-.02-.04*k,.24-.2*k]],.056,.45,0,.25,D,E])}
      // the part that hides the eye, and a few that would not lie down
      for(const[x0,x,y,w]of[[-.05,.13,.17,.05],[-.04,.075,.27,.036],[-.05,.185,.1,.046],[-.07,-.05,.36,.024],[-.08,-.125,.33,.03],[-.08,-.2,.27,.028]])l.push([[[x0,.61,.17],[mix(x0,x,.45),.632,.275],[mix(x0,x,.85),.5,.34],[x*1.02,mix(.5,y,.6),.35-Math.abs(x)*.27],[x*.92,y,.342-Math.abs(x)*.3]],w,.45,0,.16,D,E]);
      for(let i=0;i<11;i++){const a=(i-5)*.27,x=Math.sin(a),z=-Math.cos(a);l.push([[[x*.08,.625,-.05+z*.08],[x*.27,.49,-.05+z*.28],[x*.325,.24,-.05+z*.33],[x*.3,-.02,-.05+z*.31],[x*.27,-.12-.03*(i%3),-.06+z*.35]],.075,.4,0,.35,D,E])}
      const m=stuff(L(),{who:1,off:off0,rim:'vec3(.12,.13,.2)',more:'outgoingLight+=vec3(.075,.08,.125)*smoothstep(.045,.0,abs(vO.y-.5+.03*sin(vO.x*21.)));'});one.push(add(neck,cap0,stuff(L(),{who:1,rim:'vec3(.1,.11,.17)'})),add(neck,locks(l),m))}
    // white gloves
    const glove=stuff(L('#e4e4ee',{emissive:'#6b6e80',emissiveIntensity:.35}),{who:1,rim:'vec3(.3)'}),fingers=(m,x,k,c)=>{for(const f of[-1,0,1])m.push([cap(.0155,.062*k),f*.028*x,-.09,.02]);m.push([cap(.016,.045*k),x*-.055,-.05,.035])};
    for(const h of[hR,hL])for(const[geo,x,y,z]of[[sph(.058,12),0,-.025,0],...(()=>{const l=[];fingers(l,h===hR?1:-1,1);return l})()]){const q=add(h,geo,glove);q.position.set(x,y,z);one.push(q)}
    // the tails of the coat
    const tail=sheet(40,8,(u,v)=>{const a=1.25+u*(TAU-2.5),b=.5-.5*Math.cos(a),cut=Math.abs(u-.5)<.02?.03*v:0;return ring(a,.215+.06*v+.02*v*Math.sin(a*7)+cut,.05-(.24+.3*b)*v,.92)},(u,v)=>v*.8);one.push(add(skirt,tail,stuff(L('#2b2935',{side:T.DoubleSide,emissive:'#15141d'}),{who:1,off:offR,rim:'vec3(.42,.47,.64)'})));
    /* ---- the umbrella ---- */
    const um=new T.Group;held.add(um);const black=stuff(L('#232130',{side:T.DoubleSide,emissive:'#14131c'}),{who:1,rim:'vec3(.5,.56,.78)',more:'if(op>.3)outgoingLight+=vec3(.25,.28,.4)*smoothstep(.02,.0,abs(fract(atan(vO.y,vO.x)*1.2732+.5)-.5))*.0;',vs:q=>{q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 p2,n2;uniform float op;').replace('#include <beginnormal_vertex>','vec3 objectNormal=mix(normal,n2,op);').replace('#include <begin_vertex>','vec3 transformed=mix(position,p2,op);').replace('vO=position;','vO=transformed;')}}),silver=stuff(new T.MeshStandardMaterial({color:'#b9bfd2',vertexColors:true,roughness:.22,metalness:.75,emissive:'#4a4e60',emissiveIntensity:.6}),{who:1});
    one.push(add(um,canopy(),black));{const l=[[cyl(.012,.012,.92,8).rotateX(PI/2),0,0,.22],[new T.ConeGeometry(.013,.13,8).rotateX(PI/2),0,0,.73],[cyl(.026,.03,.03,10).rotateX(PI/2),0,0,.655],[cyl(.021,.017,.05,10).rotateX(PI/2),0,0,-.02]];for(const[a,x,y,z]of l){const q=add(um,a,silver);q.position.set(x,y,z);one.push(q)}
      // a crook of dark wood with silver round it
      one.push(add(um,new T.TubeGeometry(new T.CatmullRomCurve3([[0,0,.0],[0,0,-.13],[0,.02,-.2],[0,.075,-.235],[0,.135,-.2],[0,.145,-.14]].map(p=>V(...p))),20,.0225,8),stuff(L('#4a3340',{emissive:'#1c1218'}),{who:1})))}
    const ribs=[];for(let i=0;i<8;i++){const a=i/8*TAU,q=add(um,new T.TubeGeometry(new T.QuadraticBezierCurve3(V(0,0,.655),V(Math.cos(a)*.44,Math.sin(a)*.44,.6),V(Math.cos(a)*.665,Math.sin(a)*.665,.255)),10,.0055,4),silver,false),b=add(um,cyl(.004,.004,.44,4).rotateX(PI/2).translate(0,0,.22),silver,false);b.position.set(0,0,.24);b.lookAt(0,0,0);b.lookAt(um.localToWorld(V(Math.cos(a)*.36,Math.sin(a)*.36,.53)));ribs.push(q,b);one.push(q,b)}
    // five turns of chain. Each is a seal
    const CN=60,chainM=stuff(new T.MeshStandardMaterial({color:'#9aa1b8',roughness:.35,metalness:.5,flatShading:true,emissive:'#3c4256',emissiveIntensity:.6}),{who:1}),bind=new T.InstancedMesh(link(.021,.0066),chainM,CN),O=new T.Object3D;bind.frustumCulled=false;um.add(bind);one.push(bind);const layBind=n=>{for(let i=0;i<CN;i++){const t=(i%12)/12,s=i/12|0,a=t*TAU,r=.084-.012*s+.012;O.position.set(Math.cos(a)*r,Math.sin(a)*r,.2+s*.082+.05*t);O.rotation.set(i%2?PI/2:0,0,a+PI/2);O.scale.setScalar(s<n?1:0);O.updateMatrix();bind.setMatrixAt(i,O.matrix)}bind.instanceMatrix.needsUpdate=true};
    const lock=add(um,slab(.05,.05,.03,.01),silver);lock.position.set(0,.1,.3);one.push(lock);

    /* ---- the other ---- */
    // under the hood there is no face
    two.push(add(neck,SKIN(.95),stuff(new T.MeshBasicMaterial({color:'#030204'}),{who:2}),false));const EM=new T.MeshBasicMaterial({map:face(2),...off,polygonOffsetFactor:-3,blending:T.AdditiveBlending,color:new T.Color(4.2,2.6,2.6)}),eyes=add(neck,FG.clone().translate(0,-.265,-.033).scale(.955,.955,.965).translate(0,.255,.033),stuff(EM,{who:2,more:'outgoingLight*=step(.03,abs(fd));'}),false);eyes.renderOrder=3;two.push(eyes);
    const hoodF=(u,v)=>{const a=(u-.5)*5.1,k=Math.cos(a),top=Math.exp(-a*a/.16),e=v<.36?mix(.75,1,io(v/.36)):Math.sqrt(Math.max(0,1-Math.pow((v-.36)/.64,2.3)));return V(Math.sin(a)*(.372+.01*Math.sin(a*9)*v)*e,.275+k*(k>0?.41:.35)*e+.07*top*e-.12*v*v,mix(.27+.15*cl(k)-.05*cl(-k)+.03*top,-.43,v))};
    const hoodM=stuff(L('#191620',{side:T.DoubleSide,emissive:'#0b0910'}),{who:2,rim:'vec3(.5,.085,.12)',pw:'2.2',more:'if(gl_FrontFacing==(dot(normal,vViewPosition)<0.))outgoingLight*=.3;'});
    two.push(add(neck,sheet(44,14,hoodF,()=>0),hoodM),add(neck,tint(new T.TubeGeometry(new T.CatmullRomCurve3([...Array(27)].map((_,i)=>hoodF(i/26,0))),60,.013,5),'#fff'),stuff(L('#2b2530',{emissive:'#3a0810',emissiveIntensity:.8}),{who:2,rim:'vec3(.8,.1,.14)'})));
    // white hair comes out of it on both sides, and floats as if he hung in water
    {const D='#0d0b10',E='#d9d4dc',l=[];for(const s of[-1,1])for(let i=0;i<9;i++){const k=i/8,q=(i*7%5)*.05,b=.03*Math.sin(i*2.3);l.push([[[s*(.21+.04*k),.4-.03*k,.12],[s*(.215+.035*k),.13,.25-.03*k],[s*(.17+.07*k)+b,-.08,.31-.05*k],[s*(.16+.12*k),-.27,.32-.06*k],[s*(.2+.17*k)+b,-.46-q,.31-.02*k],[s*(.27+.24*k),-.6-q,.28+.05*k]],.02+.011*(i%3),.4,0,1.2,D,E])}
      two.push(add(neck,locks(l,V(0,.1,.05)),stuff(L(null,{emissive:'#2c2830',emissiveIntensity:.5}),{who:2,off:offH,rim:'vec3(.42,.16,.2)'})))}
    // what he wears is the shadow: it has a shape down to the knee, and after that it is smoke
    const rag=k=>`float n0=ns(vec3(vO.x*7.,vO.y*3.+tw*.9,vO.z*7.))*.6+ns(vec3(vO.x*17.,vO.y*8.+tw*1.8,vO.z*17.))*.4,ed=${k}+.42*n0-vs;if(ed<0.)discard;outgoingLight+=vec3(1.9,.1,.16)*smoothstep(.075,.0,ed);outgoingLight*=gl_FrontFacing?1.:.5;`,shade=(more,rim='vec3(.42,.075,.11)')=>stuff(L('#17151f',{side:T.DoubleSide,emissive:'#0b0a11'}),{who:2,off:offR,rim,more,pw:'2.'});
    two.push(add(hip,sheet(56,14,(u,v)=>{const a=u*TAU,w=Math.pow(v,1.25);return ring(a,.205+.32*w+.035*v*Math.sin(a*8)+.02*v*Math.sin(a*13+1),.16-.86*v,.94)},(u,v)=>v),shade(rag('.72'))),
      add(spine,sheet(60,16,(u,v)=>{const a=.78+u*(TAU-1.56),b=.5-.5*Math.cos(a),w=Math.pow(v,.8);return V(Math.sin(a)*(.2+.17*Math.min(1,v*5)+.42*w+.05*v*Math.sin(a*9)),.52-.05*Math.min(1,v*6)-(1.0+.25*b)*v,Math.cos(a)*(.16+.1*Math.min(1,v*5)+.5*w)-.06-.1*v)},(u,v)=>v*1.05),shade(rag('.7'))));
    // it lies over the shoulders too, and closes at the throat
    {const pr=[[.15,.62],[.25,.575],[.36,.53],[.43,.45],[.455,.33],[.47,.2]],at=v=>{const x=v*5,i=Math.min(4,x|0),f=x-i;return[mix(pr[i][0],pr[i+1][0],f),mix(pr[i][1],pr[i+1][1],f)]};two.push(add(spine,sheet(48,12,(u,v)=>{const a=u*TAU,b=.5-.5*Math.cos(a),[r,y]=at(v*(.8+.2*b));return V(Math.sin(a)*(r+.014*v*Math.sin(a*11)),y,Math.cos(a)*(r*.66+.012*v*Math.sin(a*9))+.01)},(u,v)=>v*1.04),stuff(L('#1d1a26',{side:T.DoubleSide,emissive:'#0d0b13'}),{who:2,off:off0,rim:'vec3(.42,.075,.11)',more:rag('.76'),pw:'2.'})))}
    // ribs of light over the heart
    two.push(add(spine,lathe([[.01,-.02],[.2,-.02],[.2,.14],[.238,.36],[.18,.485],[.01,.51]],26).scale(1.13,1.01,1.1),stuff(L('#100e16',{emissive:'#08070c'}),{who:2,rim:'vec3(.2,.03,.05)',more:'float y=vO.y*13.-abs(vO.x)*abs(vO.x)*34.+.2,rb=abs(fract(y)-.5),in0=step(.045,vO.z)*step(.07,vO.y)*step(vO.y,.44)*smoothstep(.215,.17,abs(vO.x))*smoothstep(.012,.035,abs(vO.x));outgoingLight+=vec3(1.45,.1,.14)*(smoothstep(.2,.08,rb)*in0+smoothstep(.02,.008,abs(vO.x))*step(.045,vO.z)*step(vO.y,.45))*(.45+.55*ck);'})));
    for(const e of[eR,eL])two.push(add(e,sheet(28,9,(u,v)=>{const a=u*TAU,k=Math.pow(v,1.3),z=Math.cos(a);return V(Math.sin(a)*(.095+.05*k),.06-.25*v-(z<0?.3*k*-z:0),z*(z>0?.095+.03*k:.095+.2*k))},(u,v)=>v*(.35+.6*(Math.cos(u*TAU)<0?1:0))),shade(rag('.74'))));
    // long black fingers that end in points
    const claw=stuff(L('#1a1822',{emissive:'#0d0c13'}),{who:2,rim:'vec3(.6,.16,.2)',pw:'1.8'});for(const e of[eR,eL])two.push(add(e,cyl(.081,.076,.12,14).translate(0,-.185,0),claw));for(const h of[hR,hL]){const x=h===hR?1:-1,q=add(h,sph(.056,12),claw);q.position.y=-.025;two.push(q);for(let f=0;f<4;f++){const b=add(h,new T.ConeGeometry(.0165,h===hR?.11:.2,6).rotateX(PI).translate(0,h===hR?-.05:-.1,0),claw);b.position.set((f<3?(f-1)*.032:-.055)*x,f<3?-.06:-.03,.012+.02*(f===3));b.rotation.set(h===hR?-.5:-.32,0,(f<3?(f-1)*.16:-.6)*x);two.push(b)}}
    /* ---- what the umbrella was all along: eight blades on a spear. Shut it is a lance, open a wheel ---- */
    const sc=new T.Group;held.add(sc);U.fan={value:.4};const BN=8,HUB=1.2,steel=stuff(new T.MeshStandardMaterial({color:'#2f2d37',vertexColors:true,roughness:.55,metalness:.3,flatShading:true,emissive:'#17151c',emissiveIntensity:.8,side:T.DoubleSide}),{who:2,rim:'vec3(.12,.05,.07)'}),wood=stuff(L('#241f2b',{emissive:'#0f0d14'}),{who:2,rim:'vec3(.4,.2,.26)'}),hot=stuff(lit(2.3,.12,.17),{who:2,rim:'vec3(0.)'});hot.side=T.DoubleSide;
    const wheel=new T.Group;wheel.position.z=HUB;sc.add(wheel);const sets=[[blade(0),steel],[blade(1),hot]].map(([a,m])=>{const q=new T.InstancedMesh(tint(a,'#fff'),m,BN);q.frustumCulled=false;q.castShadow=m===steel;wheel.add(q);two.push(q);return q}),fanOut=f=>{for(let i=0;i<BN;i++){O.position.set(0,0,0);O.rotation.set(f+.05*Math.sin(i*2.4)*(1-U.op.value),0,i/BN*TAU,'ZXY');O.scale.setScalar(1);O.updateMatrix();for(const q of sets)q.setMatrixAt(i,O.matrix)}O.rotation.order='XYZ';for(const q of sets)q.instanceMatrix.needsUpdate=true};
    // of the cloth only rags are left between them
    {const N=64,M=8,P=[],I=[];for(let i=0;i<=M;i++)for(let j=0;j<=N;j++){const a=j/N*TAU;P.push(Math.sin(a),Math.cos(a),i/M);if(i<M&&j<N){const k=i*(N+1)+j;I.push(k,k+N+1,k+1,k+1,k+N+1,k+N+2)}}const q=new T.BufferGeometry;q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setIndex(I);q.computeVertexNormals();
      const m=add(wheel,q,stuff(new T.MeshBasicMaterial({color:'#0b0910',side:T.DoubleSide}),{who:2,vs:z=>{z.vertexShader=z.vertexShader.replace('#include <common>','#include <common>\nuniform float fan;').replace('#include <begin_vertex>','vO=position;float ro=abs(cos(atan(position.x,position.y)*4.)),ln=position.z*.8,th=fan*(.8+.2*ro);vec3 transformed=vec3(position.xy*(.03+sin(th)*ln+.05*sin(position.z*3.)*ro),-cos(th)*ln-.01);')},more:'float an=atan(vO.x,vO.y)*4.,ro=abs(cos(an)),n0=ns(vec3(vO.xy*6.,vO.z*7.))*.65+ns(vec3(vO.xy*15.,vO.z*17.+tw*.8))*.35,ed=.42+.5*n0+.22*ro-vO.z*1.02;if(ed<0.)discard;outgoingLight+=vec3(1.7,.08,.13)*smoothstep(.05,0.,ed)+vec3(.05,.01,.018)*ro;'}),false);m.frustumCulled=false;two.push(m)}
    // the point of the spear, the shaft, and the same crook it had before
    for(const[a,m]of[[new T.ConeGeometry(.052,.52,4).rotateX(PI/2).translate(0,0,HUB+.27),steel],[new T.ConeGeometry(.02,.4,4).rotateX(PI/2).translate(0,0,HUB+.36),hot],[new T.LatheGeometry([[0,-.09],[.05,-.07],[.062,0],[.045,.05],[0,.06]].map(q=>new T.Vector2(...q)),8).rotateX(PI/2).translate(0,0,HUB),steel],[new T.TorusGeometry(.052,.012,6,16).translate(0,0,HUB-.02),hot],[new T.TubeGeometry(new T.CatmullRomCurve3([[0,0,HUB],[0,0,.4],[0,0,-.5],[0,0,-.8],[0,.03,-.93],[0,.13,-1.0],[0,.23,-.94],[0,.25,-.84]].map(q=>V(...q))),44,.021,7),wood],[new T.TorusGeometry(.027,.009,6,14).translate(0,0,-.6),steel],[new T.TorusGeometry(.027,.009,6,14).translate(0,0,.32),steel]])two.push(add(sc,a,m));
    /* ---- a halo of broken chain ---- */
    const HN=54,halo=new T.InstancedMesh(link(.05,.0155),stuff(new T.MeshStandardMaterial({color:'#4a4650',roughness:.35,metalness:.5,flatShading:true,emissive:'#a01024',emissiveIntensity:.75}),{who:2}),HN);halo.frustumCulled=false;const hal=new T.Group;hal.position.set(0,.36,-.36);hal.add(halo);neck.add(hal);two.push(halo);
    const layHalo=(n,now)=>{for(let i=0;i<HN;i++){const k=i/HN,arc=k*5|0,in5=k*5%1,a=(arc+.06+in5*.8)/5*TAU,end=Math.min(in5,1-in5),loose=arc>=n?0:1,r=.66+.05*Math.sin(arc*2.2+now)+(end<.1?.07*Math.sin(now*1.3+i):0);O.position.set(Math.sin(a)*r,Math.cos(a)*r,.04*Math.sin(now+arc));O.rotation.set(i%2?PI/2:0,0,-a,'ZXY');O.scale.setScalar(loose);O.updateMatrix();halo.setMatrixAt(i,O.matrix)}O.rotation.order='XYZ';halo.instanceMatrix.needsUpdate=true};
    /* ---- the shadow that has a will: flat on the floor, or standing up, or bending over him ---- */
    const sU={map:{value:shadeTex()},t:wind,a:{value:0},b:{value:0},s:{value:1},o:{value:1},e:{value:.4}},sh=add(g,new T.PlaneGeometry(1,1,12,28),shadeSkin(sU),false);sh.frustumCulled=false;sh.renderOrder=1;
    /* ---- smoke that falls off the other ---- */
    const aU={t:wind,k:{value:0}},smoke=add(g,new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:aU,vertexShader:'varying vec2 q;void main(){q=position.xy;vec4 c=viewMatrix*vec4((modelMatrix*vec4(0.,1.15,0.,1.)).xyz,1.);c.xyz*=1.+.9/length(c.xyz);c.xy+=q*vec2(2.05,1.95);gl_Position=projectionMatrix*c;}',fragmentShader:'varying vec2 q;uniform float t,k;'+NOISE+`void main(){float y=q.y*.5+.5,n=ns(vec3(q.x*2.6+t*.15,y*3.+t*.35,t*.2))*.6+ns(vec3(q.x*6.,y*7.+t*.8,2.))*.3+ns(vec3(q.x*14.,y*14.+t*1.4,5.))*.1,w=mix(.95,.4,smoothstep(0.,.75,y)),d=w-abs(q.x)-(n-.32)*1.5-smoothstep(.55,1.,y)*.8-smoothstep(.06,.0,y)*.5;float a=smoothstep(0.,.4,d)*k,r=smoothstep(.0,.04,d)*smoothstep(.14,.04,d);gl_FragColor=vec4((vec3(.01,.009,.016)*a+vec3(.62,.03,.06)*r*k),a*.8);}`}),false);smoke.frustumCulled=false;smoke.renderOrder=0;

    // form: 0 the man, 1 the other; haste: how fast; broke: chains that have come off so far; thrown: it is not in his hand
    Object.assign(o,{turn:0,split:0,seals:0,open:0,form:0,haste:2.5,broke:0,thrown:0,fist:()=>hR.getWorldPosition(V())});let wd=0;
    const was=V(),vel=V(),A=V(),Qi=new T.Quaternion;let first=true,lay=-1,big=0;const lag=(node,k,r)=>{A.copy(vel).multiplyScalar(-k);A.y-=.02;if(A.length()>r)A.setLength(r);node.getWorldQuaternion(Qi).invert();return A.applyQuaternion(Qi)};
    /* turn 0..1: the shadow gets up, bends over, and comes down on him. split: half of each */
    return(dt,now,fx,name,ct)=>{wind.value=now;
      // away from a move he is the man. Only when he has been knocked down does the other one look at him, and think about it
      {const my=o.lent[0]==='u';if(!my){o.form=o.open=o.thrown=0;o.haste=2.5}const to=my?o.form:name==='slump'?cl((ct-.45)*.6,0,.5):0,v=(my?o.haste:name==='rise'?1.2:2.5)*dt;o.turn+=cl(to-o.turn,-v,v);o.seals=o.broke;if(o.thrown)held.visible=false;wd+=((name==='ward'?1:0)-wd)*(1-Math.exp(-dt*13));um.scale.setScalar(1+.85*wd)}
     if(first||g.position.distanceTo(was)>2.5){first=false;was.copy(g.position);vel.set(0,0,0)}if(dt>0){A.copy(g.position).sub(was).divideScalar(dt).clampLength(0,14);vel.lerp(A,1-Math.exp(-dt*9));was.copy(g.position)}
      const k=cl(o.turn),up=io(cl(k/.38)),bend=io(cl((k-.36)/.3)),down=cl((k-.56)/.42),god=down>=1&&!o.split,man=down<=0&&!o.split;big=io(down);const s=1+.34*big*(o.split?.0:1);spin.scale.multiplyScalar(s);spin.position.y+=big*(.16+.04*Math.sin(now*1.5));
      if(o.split){A.set(1,0,0).applyQuaternion(g.quaternion);U.pl.value.set(A.x,A.y,A.z,A.dot(g.position)+o.split-1)}else if(man)U.pl.value.set(0,0,0,1e3);else if(god)U.pl.value.set(0,0,0,-1e3);else U.pl.value.set(0,1,0,g.position.y+mix(2.5,-.4,down));
      for(const m of one)m.visible=!god;for(const m of two)m.visible=!man;sc.visible=!o.split;for(const m of ribs)m.visible=!god&&o.open>.4;for(const m of two)if(m.castShadow!==undefined&&m.material!==hot&&m!==eyes)m.castShadow=big>.5;
      U.op.value+=(o.open-U.op.value)*(1-Math.exp(-dt*12));U.fan.value=mix(.1,1.38,U.op.value);if(!man){fanOut(U.fan.value);wheel.rotation.z+=dt*9*U.op.value}bind.visible=lock.visible=!god&&o.open<.1&&o.seals<5;if(lay!==o.seals){lay=o.seals;layBind(5-o.seals)}if(!man)layHalo(Math.max(1,o.seals),now);hal.rotation.z=now*.12;U.ck.value=.55+.09*o.seals+.2*Math.sin(now*2.1);
      offH.value.lerp(lag(neck,.08,.6),1-Math.exp(-dt*10));offH.value.y+=.0;offR.value.lerp(lag(skirt,.05,.4),1-Math.exp(-dt*10));
      const S1=mix(.52,1,up);sU.a.value=mix(.0,1.62,up);sU.b.value=mix(0,-.12,up)+bend*3.05;sU.s.value=S1;sU.e.value=up*(1-1.9*down);sU.o.value=o.split?0:1-cl((down-.35)/.5);sh.visible=sU.o.value>.02;sh.position.set(0,0,mix(-.05,-.62,up));sh.rotation.y=mix(.55,0,up);
      aU.k.value=o.split?0:big;smoke.visible=aU.k.value>.02&&!o.hide;if(o.hide)sh.visible=false}},
};

/* ---------------- what he does in a fight (fight.js runs it) ---------------- */
const HOT=[3.4,.3,.34],DEEP=[.9,.03,.07],ICE=[1.6,2.0,3.0],HUE='#ff5a4a',RED='#ff3a48',rr=k=>(R()-.5)*2*k;
function moves(X){
  const {fx,kit,room,key,FL,pile,after,at,bump,hit,look,slot,mel,mood}=X,K=kit.blades,A=kit.umbra,H=kit.hall,mon=()=>X.mon,mid=k=>mon().chest().lerp(mon().head(),k),sideOf=h=>Math.sign(h.x-room.at.x)||1,BIG=key==='bash'?1.18:1,BACK=key==='edit'||key==='web'?-1.2:-1.8;
  const GH=[.5,.04,.07],on=(h,p)=>{h.lent='u'+p},toMon=h=>mon().head().sub(h.g.position).setY(0).normalize(),top=(up=0)=>Math.max(mon().head().y-FL,2.4)+up;
  const calm=j=>()=>{const h=j.h;h.lent='';look(h);h.play('guard')},pop=h=>{h.broke=Math.min(4,(h.broke|0)+1);const p=h.fist();if(p)K.shards(p,[.6,.62,.75],{size:.045,v:3.5,floor:h.g.position.y,r:.12,life:.8})};
  const spray=(p,kind,n=14,v=4,s=.2)=>{for(let i=0;i<n;i++)fx.emit(p.clone().add(V(rr(.2),rr(.3),rr(.2))),V(rr(1),rr(1)+.3,rr(1)).normalize().multiplyScalar(v*(.4+R())),kind,s,.02,.35+R()*.45,{soft:true,drag:1.8})};
  // smoke that runs together at his feet
  const pull=(p,t,n=22,r=2)=>{for(let i=0;i<n;i++)after(t+i*.02,()=>{const a=R()*TAU,q=V(Math.cos(a)*r,rr(.2),Math.sin(a)*r),o=p();fx.emit(o.clone().add(q),q.multiplyScalar(-2.2).add(V(0,.4,0)),i%3?'smoke':'blood',i%3?.3:.17,.05,.46,{soft:true})})};
  const hurt=(p,k,s=2)=>{hit(p,k,HUE);K.boom(p,s,HOT,DEEP,.45)};

  /* He bows. Something behind the monster stands up, bends down to it, and it has to bow as well */
  const manners=(j,t)=>{const h=j.h,face=()=>slot(j).lerp(room.at,.35),tall=6.6*BIG;
    after(t,()=>{on(h,0);look(h);h.play('bow');pop(h);mood.dim(.42);mood.wide(.35);fx.ring(at(h.g.position,.06),2,RED)});pull(()=>at(room.at,pile).add(V(0,0,BACK)),t+.2,26,2.6);
    after(t+.42,()=>{A.shade.show(0,at(room.at,.05).add(V(0,0,BACK)),tall,0,8);fx.ring(at(room.at,pile+.04),5,RED);bump(.22,.02);mon().act('snarl',.6)});after(t+.78,()=>A.shade.eye(0,1.6));
    after(t+1.05,()=>{A.shade.bend(0,1.0,7);bump(.12)});after(t+1.2,()=>{mood.lean(.95,face(),6);mon().act('bound',1.5);bump(.3,.03);fx.ring(at(room.at,pile+.05),4,RED);fx.dust(at(room.at),12)});for(let i=0;i<4;i++)after(t+1.36+i*.13,()=>{hit(mid(.6).add(V(rr(.4),rr(.3),.4)),.15,HUE);bump(.08+.02*i)});
    after(t+1.92,()=>{h.play('tap');A.shade.eye(0,3);A.shade.bend(0,1.75,20);mood.lean(1.75,face(),24)});after(t+2.06,()=>{const p=mid(.8);hurt(p,1.15,1.7*BIG);K.rift(at(p,pile*.6+.07),4.6*BIG,[2.6,.14,.2]);fx.ring(at(p,.1),6,RED);fx.dust(at(p),24,.9);fx.chips(at(p,.4),16);spray(p,'blood',26,7,.24);mood.shake(.8);mood.flash(.12);bump(.6,.07)});
    after(t+2.4,()=>{A.shade.off(0);mood.lean(0,null,7);mon().act('reel',.8);mood.dim(0);mood.wide(0)});after(t+2.7,calm(j));return 2.9};

  /* It rains, but only under his umbrella */
  const downpour=(j,t)=>{const h=j.h,y=()=>top(1.25),S1=3.0*BIG;let H0;
    after(t,()=>{on(h,1);look(h);h.play('toss');pop(h);mood.dim(.5);mood.wide(.7)});after(t+.2,()=>h.open=1);
    after(t+.5,()=>{const a=h.tip();h.thrown=1;H0=y();A.brolly.show(a,.85,V(0,1,0),1);A.brolly.spin(9);A.brolly.move(k=>a.clone().lerp(at(room.at,H0),k).add(V(0,Math.sin(k*PI)*1.2,0)),.42,'out');fx.ring(a,1.6,RED);bump(.12)});
    after(t+.8,()=>{A.brolly.size(S1,9);A.brolly.fan(1.4);A.brolly.spin(1.6);fx.ring(at(room.at,H0),5.5,RED);bump(.3,.03);mon().act('snarl',.4)});after(t+.98,()=>{A.rain.on(at(room.at,pile),2.35*BIG,H0-.3);mood.dim(.62);mon().act('bound',1.3)});
    for(let i=0;i<8;i++)after(t+1.12+i*.115,()=>{const a=i*2.4;hit(mid(.2+.1*(i%4)).add(V(Math.cos(a)*.6,.2,.45)),.13+.012*i,HUE);bump(.08+.014*i)});
    // enough; it shuts
    after(t+2.02,()=>{h.play('tap');A.rain.off();A.brolly.fan(1.0);A.brolly.spin(0)});after(t+2.12,()=>{const a=A.brolly.at;A.brolly.move(k=>a.clone().lerp(at(room.at,top(.35)),k),.16,'in')});after(t+2.24,()=>A.brolly.fan(.3,26));
    after(t+2.31,()=>{const p=mid(.4);hurt(p,1.1,1.7*BIG);for(const i of[-1,1])K.slash(p.clone().add(V(i*.5*BIG,0,.35)),2.3*BIG,1.57-i*.35,HOT,{dur:.3});fx.ring(p,4.6,RED);fx.ring(at(room.at,pile+.06),5.5,RED);spray(p,'blood',34,8,.25);mon().act('reel',1.0);mood.shake(.75);mood.flash(.16);bump(.6,.07)});
    after(t+2.58,()=>{const a=A.brolly.at;A.brolly.fan(.1);A.brolly.size(.8,9);A.brolly.move(k=>a.clone().lerp(h.tip(),k).add(V(0,Math.sin(k*PI)*.8,0)),.4,'io',()=>{A.brolly.off();h.thrown=0;h.open=0;h.play('catch');fx.ring(h.tip(),1.1,RED)});mood.dim(0);mood.wide(0)});after(t+3.12,calm(j));return 3.25};

  /* For a moment he is the other one, and the umbrella is a saw on a chain */
  const saw=(j,t)=>{const h=j.h,home=slot(j),s=sideOf(home),face=V(.2*s,.45,1).normalize();
    after(t,()=>{on(h,2);look(h);h.haste=3.4;h.form=1;h.play('stir');pop(h);mood.dim(.5);mood.wide(.35);fx.ring(at(h.g.position,.06),2.4,RED)});pull(()=>at(h.g.position,.4),t,20,1.6);
    after(t+.34,()=>{h.open=1;h.play('hurl');bump(.16)});after(t+.66,()=>{const a=h.tip();h.thrown=1;A.brolly.show(a,1.5*BIG,face,1.4);A.brolly.spin(30);A.chain.on(()=>h.fist(),()=>A.brolly.at,.35,.10);fx.ring(a,2.2,RED);bump(.2);const g=t=>mid(.35).add(V(0,0,.5)).add(t);
      A.brolly.move(k=>a.clone().lerp(g(V(s*.25,0,0)),k),.2,'lin',()=>{const T=.96;A.brolly.move(k=>{const w=k*TAU*1.5;return g(V(s*(.25-1.5*BIG*Math.sin(w)),.75*Math.sin(w*2)*(1-.4*k),.3*Math.cos(w)))},T,'lin')})});
    for(const[d,k]of[[.86,.42],[1.18,.42],[1.5,.5]])after(t+d,()=>{const p=mid(.35).add(V(0,0,.4));hit(p,k,HUE);K.slash(p,2.9*BIG,.5-d*1.9,HOT,{dur:.3});spray(p,'blood',18,7);mood.shake(.35);bump(.26,.03)});for(let i=0;i<9;i++)after(t+.86+i*.1,()=>{const p=A.brolly.at;for(let q=0;q<5;q++)fx.emit(p.clone(),V(rr(5),2+rr(4),rr(3)),'fire',.13,.02,.35,{g:9,soft:true})});
    after(t+1.84,()=>{h.play('yank');A.chain.on(()=>h.fist(),()=>A.brolly.at,.02,.03);const a=A.brolly.at,b=at(room.at,top(-.4)).add(V(-s*2.2*BIG,0,0));A.brolly.size(2.1*BIG);A.brolly.move(k=>a.clone().lerp(b,k),.2,'out')});after(t+2.08,()=>{const a=A.brolly.at;A.brolly.move(k=>{const c=mid(.4).add(V(0,0,.4)),e=h.fist()||home;return k<.45?a.clone().lerp(c,k/.45):c.lerp(e,(k-.45)/.55)},.3,'lin',()=>{A.brolly.off();A.chain.off();h.thrown=0;h.open=0;bump(.15);fx.ring(h.tip(),1.4,RED)})});
    after(t+2.2,()=>{const p=mid(.4);hurt(p,1.1,2.7*BIG);K.slash(p,4.4*BIG,s>0?.18:PI-.18,HOT,{dur:.45});fx.ring(p,4.6,RED);spray(p,'blood',32,9,.25);mon().act('reel',1.0);mood.shake(.8);mood.flash(.16);bump(.6,.07)});
    after(t+2.5,()=>{h.haste=2.6;h.form=0;h.play('catch');mood.dim(0);mood.wide(0);spray(at(h.g.position,.8),'smoke',10,2,.3)});after(t+2.95,calm(j));return 3.05};

  return{
    hue:HUE,dust:'blood',fail:'thrust',
    // v: 0 manners, 1 the rain, 2 the saw; in a real fight they take turns
    attack(j,t,v){const h=j.h,n=j.next?v:(h.turn7=(h.turn7??-1)+1);return(t>.6&&!j.next?manners:[manners,downpour,saw][n%3])(j,t)},
    // an open umbrella, and whoever lives in it standing behind him with both hands on it
    cover(j,t,len,lob){const h=j.h;let d;after(t-.05,()=>{on(h,3);h.look(mon().head());h.play('ward');h.open=1;mood.dim(.35);d=toMon(h);const g=h.g.position;j.wall=g.clone().addScaledVector(d,.95).add(V(0,1.0,0));j.wall.r=1.45;A.shade.show(1,g.clone().add(V(Math.sign(-d.x)*.35,0,-.85)),4.3,Math.atan2(d.x,d.z)*.25,9);fx.ring(at(g,.06),2.6,RED);bump(.15)});after(t+.2,()=>A.shade.eye(1,1.3));
      for(let k=.35;k<len+.25;k+=.1)after(t+k,()=>{if(!j.wall)return;const a=k*9;fx.emit(j.wall.clone().add(V(Math.cos(a)*.8,Math.sin(a)*.7,0)),V(Math.cos(a)*3+rr(1),Math.sin(a)*3+1,rr(2)),R()<.6?'blood':'smoke',.19,.03,.4,{soft:true});if(k%.4<.1){fx.ring(j.wall.clone(),1.7,RED);bump(.06)}});
      after(t+len+.25,()=>{j.wall=null;h.open=0;h.look(mon().head());h.play('thrust');A.shade.eye(1,3)});after(t+len+.42,()=>{if(lob)return;const a=h.tip(),p=mid(.35);K.beam(a,()=>mid(.35),HOT,.55,.42);hurt(p,.85,2.0);fx.ring(a,1.6,RED);fx.ring(p,3.4,RED);spray(p,'blood',22,7);mon().act('reel',.9);mood.shake(.5);bump(.45,.05)});
      after(t+len+.7,()=>{A.shade.off(1);mood.dim(0)});after(t+len+1.05,()=>h.lent==='u3'&&calm(j)())},
    // he lets the wind take him
    dodge(j,t,to){const h=j.h;after(t-.04,()=>{on(h,1);look(h);h.open=1;h.play('float');h.go(to,.62,'out',1.25);spray(at(h.g.position,.4),'smoke',10,2.4,.3);fx.ring(at(h.g.position,.06),1.6,RED)});after(t+.2,()=>h.ghost(GH,.5));after(t+.68,()=>{h.open=0});after(t+.76,()=>h.lent==='u1'&&calm(j)())},
    // past it, and the umbrella is already shut again. Then it notices
    counter(j,t){const h=j.h;let c;after(t,()=>{on(h,2);h.open=0;look(h);h.play('thrust');h.ghost(GH)});after(t+.1,()=>{c=mon().head();const d=c.clone().sub(h.g.position).setY(0).normalize();h.go(at(c.clone().addScaledVector(d,-1.35)),.16,'out',Math.max(.5,c.y-FL-1.5))});after(t+.18,()=>h.ghost(GH,.45));after(t+.28,()=>{const p=mon().head();hit(p,.2,HUE);K.slash(p,3.4*BIG,.1,ICE,{dur:.2});mood.still(1);mood.dim(.45)});
      after(t+.62,()=>{mood.still(0);mood.dim(0);const p=mon().head();hurt(p,.9,1.4);for(const a of[.5,1.57,2.6])K.slash(p,2.1*BIG,a,HOT,{dur:.36});fx.ring(p,3.2,RED);spray(p,'blood',24,7);mon().act('reel',.9);mood.shake(.5);bump(.4,.05)});after(t+.95,()=>{look(h);h.play('float');h.open=1;h.go(slot(j),.42,'out',.7)});after(t+1.32,()=>h.open=0);after(t+1.45,calm(j))},
    /* A shadow belongs to whoever is strong enough to pick it up. He hooks the monster's, pulls it off the floor, and cuts that. The
       monster has not been touched, until it has */
    gate(j){const h=j.h,home=slot(j),s=sideOf(home),c=at(room.at,pile),hinge=at(room.at,.1).add(V(s*2.3*BIG,0,BACK*.6)),SZ=1.3,AN=[.55,-.6,.05],spots=[[-.9,2.7],[.75,2.7],[0,2.5]];let W0=[];
      look(h);on(h,4);pop(h);h.haste=1.5;h.form=1;h.play('yield');mood.dim(.55);mood.wide(.75);pull(()=>at(h.g.position,.3),0,34,2.2);for(let i=0;i<5;i++)after(.15+i*.12,()=>bump(.05+i*.03));
      after(.62,()=>{const p=at(h.g.position,1);K.boom(p,2.0,HOT,DEEP,.45);fx.ring(at(h.g.position,.06),4.6,RED);fx.dust(h.g.position,12);mood.flash(.12);bump(.4,.05);mon().act('snarl',.5)});
      // the shadow
      after(.5,()=>{A.double.take(X.body,c,hinge,SZ)});after(.95,()=>h.play('hook'));after(1.15,()=>{A.chain.on(()=>h.fist(),()=>A.double.at(mid(.6)),.3,.05);fx.ring(A.double.at(mid(.5)),2.6,RED);bump(.3,.04)});after(1.42,()=>{A.chain.sag(.02);A.double.rise(1,5.5);mon().act('bound',2.6);bump(.35,.03);fx.dust(hinge,14)});for(let i=0;i<14;i++)after(1.45+i*.025,()=>fx.emit(hinge.clone().add(V(rr(1.7),.1,rr(.3))),V(rr(1),2.5+R()*2.5,rr(.6)),i%2?'blood':'smoke',.24,.03,.5,{soft:true}));
      after(1.86,()=>A.chain.off());
      // cut, cut, cut
      [1.92,2.24,2.58].forEach((T,i)=>{after(T-.12,()=>{h.ghost(GH,.45);const q=hinge.clone().add(V([1.5,-1.5,.35][i]*BIG,0,1.55));h.go(at(q),.13,'out',i===2?1.5:0)});after(T-.05,()=>{h.look(hinge);h.play(['reapA','reapB','reapC'][i])});after(T+.08,()=>{const m=mid(.15+.2*i),p=A.double.at(m).add(V(0,0,.3));W0[i]=m;A.double.cut(i,AN[i],m);K.slash(p,2.7*BIG,AN[i],HOT,{dur:.3});K.shards(p,[.05,.01,.02],{size:.2,v:7,floor:FL+pile*.4,r:.7,life:1});spray(p,'smoke',10,5,.3);spray(p,'blood',14,6);fx.ring(p,3,RED);mood.shake(.35);bump(.28,.04)})});
      // nothing happens
      after(2.88,()=>{mood.still(1);mood.dim(.75);h.look(at(room.at).add(V(0,0,8)));h.play('rest')});after(3.12,()=>mood.hush(.6));
      after(3.42,()=>{mood.hush(0);mood.still(0);A.double.off();for(let i=0;i<3;i++){const p=mid(.15+.2*i).add(V(0,0,.45));K.slash(p,3.1*BIG,AN[i],HOT,{dur:.5});spray(p,'blood',22,9,.25)}const p=mid(.35);hit(p,1.35,HUE);K.boom(p,1.8*BIG,HOT,DEEP,.5);K.shards(hinge.clone().add(V(0,1.8,0)),[.04,.008,.014],{size:.26,v:8,floor:FL,r:1.2,life:1.3});K.rift(at(room.at,pile*.4+.08),6.2,[2.8,.15,.22]);fx.ring(p,5.4,RED);fx.ring(at(room.at,pile+.08),7.5,RED);fx.dust(at(room.at),22,.9);mon().act('reel',1.4);mood.shake(1.05);mood.flash(.28);bump(.9,.09)});
      after(3.85,()=>{mood.dim(0);mood.wide(0);h.haste=2.6;h.form=0;h.play('float');h.open=1;h.go(home,.5,'io',.8)});after(4.3,()=>{h.open=0;look(h)});after(4.45,calm(j));return 4.7},
    /* The verdict. The last chain opens, the dark covers everything, and there is only a hall, a thousand candles and one who judges.
       He looks at it. He snaps his fingers, once, and the candles go out from the far end of the hall to the last one, in front of it */
    win(j,{blow,home,last}){const h=j.h,T1=5.05,TB=1.42,SN=3.98;on(h,5);h.play('yield');h.broke=4;mood.dim(.5);mood.wide(.7);pull(()=>at(h.g.position,.3),0,30,2.4);
      after(.4,()=>{h.broke=5;const p=at(h.g.position,1.1);K.shards(p,[.75,.78,.95],{size:.11,v:7,floor:h.g.position.y,r:.3,life:1.1});K.boom(p,1.9,HOT,DEEP,.45);fx.ring(p,3.4,RED);mood.flash(.14);bump(.4,.05);h.haste=1.6;h.form=1});
      after(.62,()=>{A.pool.show(at(h.g.position,.07),12,.95);mood.dim(.95);fx.ring(at(h.g.position,.07),7,RED);mon().act('snarl',.6)});for(let i=0;i<7;i++)after(.65+i*.11,()=>bump(.05+i*.02));after(1.2,()=>{mood.hush(1)});
      // the hall. First two eyes, then the light
      after(TB,()=>{h.hide=1;A.pool.off();H.begin(at(room.at),pile,BIG);mood.dim(0);mood.hush(0);mood.still(.92);mood.wide(1.9)});after(TB+.22,()=>{H.eyes(1.94);bump(.2)});after(TB+.62,()=>{H.light(44,17);fx.ring(at(room.at,pile+.06),5,'#ffb060');bump(.12)});after(TB+.85,()=>H.god(1,2.6));
      after(TB+1.35,()=>{mood.lean(.75,at(room.at).add(V(sideOf(home)*.5,0,3)),4);bump(.3,.03);fx.dust(at(room.at,pile),16);fx.ring(at(room.at,pile+.06),4,'#ffb060')});after(TB+1.6,()=>H.raise(1));after(SN-.3,()=>H.eyes(3.4,12));
      after(SN,()=>{H.snap();const p=H.hand();fx.ring(p,H.full?5:2.6,'#ffe0a0');fx.ring(p,H.full?2.4:1.2,'#eef4ff');spray(p,'gold',26,6,.24);mood.shake(.5);mood.flash(.1);bump(.35,.1)});after(SN+.1,()=>{H.out(.82);H.god(0,3.2)});for(let i=0;i<6;i++)after(SN+.18+i*.12,()=>bump(.06+i*.02));after(SN+.72,()=>H.eyes(0,14));
      after(T1,()=>{mood.still(0);const p=mid(.3);blow(p,2,HUE,[3.4,.5,.4]);K.boom(p,2.3*BIG,[2.8,.5,.4],DEEP,.6);K.shards(p,[.5,.05,.07],{size:.24,v:12,floor:FL+pile*.5,r:1.1,life:1.7});K.slash(p,3.4*BIG,1.57,HOT,{dur:.4});K.rift(at(room.at,pile+.06),7,[2.8,.15,.22]);mood.shake(1.4);mood.flash(.55);fx.ring(p,5.5,RED);fx.ring(at(room.at,pile+.12),9,RED);spray(p,'blood',70,12,.32);spray(p,'smoke',26,6,.5);fx.dust(at(room.at),26,1);fx.chips(at(room.at,.7),22)});
      for(let i=0;i<5;i++)after(T1+.12+i*.12,()=>bump(.42-i*.07));
      after(T1+.62,()=>mood.hush(1));after(T1+.8,()=>{H.end();mood.hush(0);mood.lean(0,null,20);h.put(home.clone());look(h);h.form=0;h.haste=9;h.hide=0;h.play('bow');fx.ring(at(h.g.position,.06),2.4,RED);spray(at(h.g.position,.7),'smoke',20,3,.4)});
      after(T1+.95,()=>mood.wide(0));after(T1+1.5,()=>{h.broke=0;h.lent=''});return T1},
  }}
export const umbra={figure,kit:parasolKit,moves};
