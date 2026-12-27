/* The Chrono Lord: how he looks and moves (hero.js) and the fight (fight.js); what answers him is in timeworks.js.
   A gentleman of the last hour, in a midnight coat with the minutes sewn along its hem. One of his eyes is a clock, and what he
   fights with is the long hand of another. He is never outnumbered: he has always been here before, and he remembers where he stood. */
import * as T from 'three';
import { V, NOISE, slab, cyl, sph } from './world.js';
import { soft, locks, sheet, wind } from './sovereign.js';
import { timeKit, handShape, gearShape, faceTex as dialTex, sew, SELF } from './timeworks.js';
const R=Math.random,rr=k=>(R()-.5)*2*k,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),PI=Math.PI,mix=(a,b,k)=>a+(b-a)*k;
const cap=(r,h)=>new T.CapsuleGeometry(r,h,5,12),tor=(a,b,n=22,arc=6.2832)=>new T.TorusGeometry(a,b,7,n,arc),lathe=(l,n=20)=>new T.LatheGeometry(l.map(a=>new T.Vector2(...a)),n),con=(a,h,n=5)=>new T.ConeGeometry(a,h,n);
const SK='#f0cdb4',HAIR='#1d2338',TIP='#3f6f8e',NAVY='#1c2548',NAVY2='#121830',IVORY='#efe6d2',GD='#e0a542',GD2='#a8702a',BOOT='#231a22',HUE='#ffe08a',AETH='#7ff0dc',hot=[2.4,1.5,.5],deep=[.62,.24,.03],aeth=[.6,2.4,2.1],aeth2=[.03,.42,.4],SHADE=[.26,.15,.035];

/* ---------------- the face, painted once; glow: only what shines ---------------- */
const paint=glow=>{const k=2,cv=document.createElement('canvas');cv.width=512*k;cv.height=406*k;const c=cv.getContext('2d');c.scale(k,k);if(glow){c.fillStyle='#000';c.fillRect(0,0,512,406)}c.translate(256,203);const E=(x,y,a,b,f)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,0,0,7);c.fill()};
  for(const s of[-1,1]){c.save();c.scale(s,1);const eye=()=>{c.beginPath();c.moveTo(58,14);c.bezierCurveTo(74,-20,124,-32,166,-22);c.bezierCurveTo(158,8,134,24,106,25);c.bezierCurveTo(82,25,68,22,58,14);c.closePath()};
    eye();if(!glow){c.fillStyle='#f4f5f2';c.fill()}c.save();eye();c.clip();if(glow){E(110,1,20,25,'#17a394');E(110,8,12,11,'#a6fff0');E(110,-3,7,14,'#000')}else{const g=c.createLinearGradient(0,-30,0,30);g.addColorStop(0,'#063a44');g.addColorStop(.5,'#16a096');g.addColorStop(1,'#b8fff0');E(110,-2,25,30,'#0a1620');E(110,-1,22,27,g);E(110,-3,7,15,'#050d14');c.fillStyle='#0a162066';c.fillRect(46,-46,130,26)}c.restore();
    if(!glow){E(101,-11,6.5,6.5,'#ffffff');E(118,9,3.5,3.5,'#ffffffcc');c.fillStyle='#141724';c.beginPath();c.moveTo(50,19);c.bezierCurveTo(68,-28,124,-43,190,-34);c.bezierCurveTo(180,-24,172,-18,166,-14);c.bezierCurveTo(128,-29,84,-18,50,19);c.fill();c.strokeStyle='#6d4c4a';c.lineWidth=2.4;c.lineCap='round';c.beginPath();c.moveTo(80,27);c.quadraticCurveTo(110,34,142,17);c.stroke();
      c.fillStyle='#2b3348';c.beginPath();c.moveTo(42,-46);c.bezierCurveTo(78,-66,126,-80,186,-72);c.bezierCurveTo(140,-68,90,-54,48,-36);c.closePath();c.fill()}c.restore()}
  if(!glow){c.strokeStyle='#c78f78';c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(-6,49);c.quadraticCurveTo(0,54,7,48);c.stroke();c.strokeStyle='#8a4844';c.lineWidth=4;c.beginPath();c.moveTo(-22,82);c.quadraticCurveTo(2,86,28,75);c.stroke();c.strokeStyle='#c78f7888';c.lineWidth=2.6;c.beginPath();c.moveTo(-8,94);c.quadraticCurveTo(0,97,9,94);c.stroke()}
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
let faceT,eyesT;const faceTex=()=>faceT??=paint(false),eyesTex=()=>eyesT??=paint(true);
// the coat: midnight, with the track of the minutes round the hem and the hours above it
let coatT=null;const coat=()=>{if(coatT)return coatT;const W=1024,H=512,cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d'),g=c.createLinearGradient(0,0,0,H);for(const[k,q]of[[0,'#1f2a55'],[.45,'#19224a'],[.8,'#12315a'],[1,'#0f4a62']])g.addColorStop(k,q);c.fillStyle=g;c.fillRect(0,0,W,H);
  c.strokeStyle='#5d7fb022';c.lineWidth=2;for(let i=0;i<32;i++){c.beginPath();c.moveTo(i*32,0);c.lineTo(i*32,H);c.stroke()}
  c.strokeStyle=c.fillStyle='#e2ab48';for(const[y,w]of[[H*.955,16],[H*.9,4],[H*.68,4]]){c.fillRect(0,y,W,w)}for(let i=0;i<60;i++){const x=(i+.5)/60*W;c.fillRect(x-(i%5?1.5:4),H*.9,i%5?3:8,i%5?14:24)}
  c.textAlign='center';c.textBaseline='middle';c.font='bold 74px Georgia, serif';['XII','I','II','III','IIII','V'].forEach((s,i)=>c.fillText(s,(i+.5)*W/6,H*.795));
  // small wheels higher up, like stars
  c.strokeStyle='#d29a3c88';for(const[x,y,r]of[[90,220,34],[260,120,20],[420,250,42],[600,150,24],[760,240,32],[930,130,26]]){c.lineWidth=3;c.beginPath();c.arc(x,y,r,0,7);c.stroke();c.beginPath();c.arc(x,y,r*.35,0,7);c.stroke();for(let i=0;i<12;i++){const a=i/12*2*PI;c.lineWidth=r*.16;c.beginPath();c.moveTo(x+Math.cos(a)*r,y+Math.sin(a)*r);c.lineTo(x+Math.cos(a)*r*1.2,y+Math.sin(a)*r*1.2);c.stroke()}}
  coatT=new T.CanvasTexture(cv);coatT.colorSpace=T.SRGBColorSpace;coatT.wrapS=T.RepeatWrapping;coatT.anisotropy=8;return coatT};

/* ---------------- the poses ---------------- */
const Z={bx:0,by:0,bz:0,hx:0,hy:0,rx:0,ry:0,rz:-.12,re:0,rw:0,rv:0,lx:0,ly:0,lz:.12,le:0,ll:0,lk:0,rl:0,rk:0,f:0,up:0,sq:1};
// at ease: the long hand upright like a cane, a watch open in the other
const G={...Z,bx:-.05,by:-.12,hx:.1,hy:.1,rx:-.45,ry:-.3,rz:-.34,re:-.6,rw:-.52,lx:-.75,ly:-.45,lz:.2,le:-1.35,ll:-.14,lk:.1,rl:.14,rk:.08};
const READY={bx:.12,by:-.55,hy:.45,hx:0,rx:-.5,ry:-1.0,rz:-.2,re:-.9,rw:.6,lx:-1.1,ly:.1,lz:.2,le:-.5,ll:-.75,lk:.75,rl:.5,rk:.45};
const LUNGE={bx:.42,by:.65,hy:-.5,hx:-.25,rx:-1.5,ry:.1,rz:0,re:-.03,rw:1.5,lx:.9,ly:.5,lz:.35,le:-.3,ll:-1.15,lk:.95,rl:.95,rk:.2};
const c=(dur,keys,o={})=>({dur,keys,...o});
const clips={
  guard:c(1,[[0,G]],{breathe:1}),
  slashA:c(.42,[[0,{...G,...READY,by:.6,ry:.6,rx:-1.9}],[.1,{by:.85,hy:-.6,rx:-2.2,ry:.8,rw:.5},'out'],[.22,{by:-.75,hy:.55,bx:.3,rx:-1.0,ry:-1.05,re:-.15,rw:1.35,ll:-.95,lk:.8},'in'],[.42,{by:-.9}]],{trail:[.1,.27]}),
  slashB:c(.42,[[0,{...G,...READY,by:-.9,ry:-1.1,rx:-1.0,rw:1.3,re:-.15}],[.1,{by:-1.0,rx:-.9,rw:1.0},'out'],[.22,{by:.8,hy:-.6,bx:.2,rx:-1.75,ry:.75,re:-.2,rw:1.3,ll:-.6,lk:.6,rl:.75},'in'],[.42,{by:.92}]],{trail:[.1,.27]}),
  // off the floor, and down with all of the weight
  heavy:c(.75,[[0,{...G,...READY}],[.2,{bx:-.38,by:0,hy:0,hx:-.25,rx:-3.0,ry:-.1,re:-.35,rw:.1,lx:-2.7,ly:-.2,le:-.3,ll:-.9,lk:1.4,rl:.2,rk:1.2,up:.62},'out'],[.32,{up:.68}],[.42,{bx:.7,hx:-.45,rx:-.85,rw:1.55,re:-.05,lx:-.7,le:-.2,ll:-1.35,lk:1.25,rl:.7,rk:.75,up:0},'in'],[.75,{bx:.62}]],{trail:[.28,.47]}),
  thrust:c(.6,[[0,{...G,...READY}],[.1,{bx:.02,by:-.95,ry:-1.2,re:-1.5},'out'],[.18,LUNGE,'in'],[.6,{bx:.38}]],{trail:[.09,.24]}),
  hold:c(4,[[0,G],[.2,{...READY,rx:-1.6,ry:-.9,re:-1.5,rw:1.7,bx:.05},'out'],[4,{}]],{tremble:1}),
  // the finger that everything waits for
  snap:c(1.3,[[0,G],[.18,{bx:-.1,by:.35,hy:-.25,hx:-.05,lx:-2.15,ly:-.1,lz:.15,le:-.5,rx:.2,ry:-.4,rw:1.0,re:-.2,ll:-.2,lk:.15,rl:.2,rk:.12},'out'],[.26,{lx:-2.0,le:-.95,bx:-.02,up:.02},'in'],[1.3,{}]]),
  // turning back the hands of something very large
  windup:c(5,[[0,G],[.3,{bx:-.22,by:0,hy:0,hx:-.2,rx:-2.65,ry:-.5,rz:-.3,re:-.2,rw:.95,lx:-2.35,ly:.55,lz:.4,le:-.3,ll:-.22,lk:.2,rl:.22,rk:.2,up:.06},'out'],[2.5,{rx:-2.85,lx:-2.55,bx:-.28,up:.16}],[5,{up:.2}]],{tremble:1}),
  point:c(1.6,[[0,G],[.14,{bx:.2,by:.5,hy:-.4,hx:-.08,rx:-1.5,ry:.05,re:-.05,rw:1.5,lx:.4,ly:.6,le:-.9,ll:-.7,lk:.6,rl:.5,rk:.25},'in'],[1.6,{bx:.16}]]),
  ward:c(.4,[[0,G],[.18,{bx:.1,by:.3,hy:-.25,lx:-1.55,ly:-.05,lz:.05,le:-.1,rx:.3,ry:-.6,re:-.6,rw:.9,ll:-.7,lk:.75,rl:.5,rk:.6},'out']],{tremble:1}),
  brace:c(.4,[[0,G],[.25,{bx:.3,by:-.1,rx:-1.5,ry:.5,re:-1.1,rw:.2,lx:-1.6,ly:-.35,le:-1.0,ll:-.7,lk:.9,rl:.5,rk:.6,hx:.22},'out']],{tremble:1}),
  crouch:c(.5,[[0,G],[.25,{...READY,bx:.4,ll:-1.1,lk:1.3,rl:.35,rk:1.1,sq:.96},'out']],{tremble:1}),
  // pulled backwards along his own steps
  back:c(.5,[[0,{...G,...LUNGE}],[.2,{bx:-.3,hx:.2,by:-.3,rx:-1.1,ry:-.4,re:-.6,rw:.9,lx:-1.2,le:-.5,ll:-.7,lk:.5,rl:.3,rk:.6,up:.05},'out'],[.5,G]]),
  // it is done; he has already turned away and looks at the time
  done:c(3,[[0,{...G,...LUNGE}],[.3,{...G,bx:.06,rx:.15,ry:-.45,rz:-.45,re:-.15,rw:1.05,lx:-.95,ly:-.5,le:-1.55,hx:.28,ll:-.3,lk:.2,rl:.3,rk:.15},'io'],[3,{}]]),
};
SELF.clips=clips;

/* ---------------- the figure ---------------- */
const ring=(a,r,y)=>V(Math.sin(a)*r*1.03,y,Math.cos(a)*r*.95),smooth=x=>{x=cl(x);return x*x*(3-2*x)};
const figure={
  clips,skin:SK,tall:.35,light:true,face:true,tip:1.62,base:.45,trail:[[1.1,.6,.12],[.2,1.0,.85]],
  head(p,m){p(sph(.303,26),HAIR,0,.32,-.058,0,0,0,[1.02,1,1]);
    // the monocle, and the chain that keeps it
    m(tor(.074,.0125,26),GD,.112,.243,.318,0,.37,0);m(sph(.016,7),GD,.182,.243,.292);m(new T.TubeGeometry(new T.CatmullRomCurve3([[.183,.24,.292],[.235,.13,.27],[.25,.03,.2],[.215,-.02,.12]].map(a=>V(...a))),14,.0055,4),GD);
    for(const s of[-1,1])m(new T.OctahedronGeometry(.026),GD,s*.292,.17,.02,0,0,0,[.7,1.5,.7])},
  body(p,m){p(lathe([[.01,0],[.19,.02],[.185,.12],[.226,.3],[.232,.39],[.17,.48],[.01,.51]],22),NAVY,0,0,0,0,0,0,[1.05,1,.88]);
    // waistcoat, cravat with a stone, a collar that stands
    p(slab(.2,.33,.05,.02),IVORY,0,.27,.178,-.1);for(let i=0;i<3;i++)for(const s of[-1,1])m(sph(.0155,7),GD,s*.055,.17+i*.085,.207+.003*i);for(const s of[-1,1]){p(slab(.085,.36,.035,.012),NAVY2,s*.115,.3,.19,-.09,s*.35,s*-.16);m(slab(.012,.35,.02,.004),GD,s*.074,.3,.213,-.09,s*.35,s*-.16)}
    p(sph(.07,10),IVORY,0,.44,.17,0,0,0,[.95,1.15,.6]);p(slab(.09,.13,.03,.01),IVORY,0,.36,.215,-.1);m(new T.OctahedronGeometry(.034),GD,0,.44,.222,0,0,0,[1,1.2,.5]);
    p(cyl(.085,.1,.12,14),SK,0,.5,.01);p(cyl(.206,.202,.075,20),BOOT,0,.075,0,0,0,0,[1.04,1,.9]);m(new T.ExtrudeGeometry(gearShape(10,.5),{depth:.022,bevelEnabled:false,curveSegments:4}).scale(.062,.062,1),GD,0,.075,.186);
    // half a wheel on either shoulder, one over the other
    for(const s of[-1,1]){p(sph(.1,12),NAVY,s*.29,.45,0,0,0,0,[1.1,.8,1]);for(const[r,y,q,cc]of[[.165,.51,.0,GD2],[.125,.545,.3,GD]])m(new T.ExtrudeGeometry(gearShape(14,.55),{depth:.02,bevelEnabled:false,curveSegments:4}).scale(r,r,1).rotateX(-PI/2),cc,s*.315,y,-.005,0,q,s*-.32)}
    m(tor(.016,.006,8),GD,.1,.14,.2);m(new T.TubeGeometry(new T.CatmullRomCurve3([[.09,.2,.205],[.14,.11,.215],[.2,.13,.16]].map(a=>V(...a))),12,.006,4),GD)},
  skirt(p){p(lathe([[.195,.05],[.21,-.06],[.225,-.15]]),NAVY2)},
  arm(p,m,_c,s){p(cap(.074,.14),NAVY,0,-.1,0);m(tor(.078,.008,16),GD2,0,-.17,0,1.57)},
  fore(p,m){p(cap(.062,.13),NAVY,0,-.1,0);p(cyl(.075,.092,.1,16),IVORY,0,-.165,0);m(tor(.09,.009,18),GD,0,-.212,0,1.57);m(tor(.078,.007,18),GD,0,-.115,0,1.57)},
  hand(p){p(sph(.06,10),IVORY,0,-.02,0);for(const x of[-.024,.0,.024])p(cap(.014,.045),IVORY,x,-.07,.02,-.6)},
  thigh(p){p(cap(.09,.15),'#2c2b3e',0,-.12,0)},
  shin(p,m){p(cap(.075,.15),BOOT,0,-.1,0);p(cyl(.092,.082,.15,14),BOOT,0,-.06,0);m(tor(.093,.009,18),GD,0,.012,0,1.57);m(sph(.018,7),GD,0,-.04,.085);m(sph(.018,7),GD,0,-.1,.082)},
  foot(p,m){p(slab(.13,.09,.25,.035),BOOT,0,-.02,.045);m(slab(.09,.03,.05,.01),GD,0,-.015,.162)},
  // the long hand of a clock nobody has seen the rest of
  held(p,m){p(cyl(.021,.021,.62,8),'#2a1f33',0,0,.0,PI/2);for(const z of[-.3,-.1,.14,.3])m(cyl(.031,.031,.03,10),GD,0,0,z,PI/2);m(new T.OctahedronGeometry(.045),GD,0,0,-.36,0,0,0,[.8,.8,1.6]);
    m(new T.ExtrudeGeometry(gearShape(12,.55),{depth:.035,bevelEnabled:false,curveSegments:4}).scale(.125,.125,1),GD2,0,0,.33);m(new T.ExtrudeGeometry(gearShape(9,.5),{depth:.03,bevelEnabled:false,curveSegments:4}).scale(.08,.08,1),GD,0,0,.375);
    m(new T.ExtrudeGeometry(handShape(1.35),{depth:.022,bevelThickness:.012,bevelSize:.01,bevelSegments:1,curveSegments:9}).scale(.92,1.24,1),GD,0,.011,.38,PI/2)},
  extra({g,spin,neck,spine,hip,skirt,aR,eR,hR,aL,eL,hL,held,o,legs}){
    const add=(to,geo,mt,shadow=true)=>{const x=new T.Mesh(geo,mt);x.castShadow=shadow;x.receiveShadow=false;to.add(x);return x},offH={value:V()},offR={value:V()};
    const lamps=(to,l)=>{const P=[],C=[];for(const[g0,k,x=0,y=0,z=0,a=0,b=0,d=0]of l){const q=g0.index?g0.toNonIndexed():g0;q.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(a,b,d)).setPosition(x,y,z));const p=q.attributes.position.array;P.push(...p);for(let i=0;i<p.length;i+=3)C.push(...k)}const q=new T.BufferGeometry;q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setAttribute('color',new T.Float32BufferAttribute(C,3));q.computeVertexNormals();return add(to,q,new T.MeshBasicMaterial({vertexColors:true}),false)};
    add(neck,new T.SphereGeometry(.284,40,30).scale(.96,1,1).translate(0,.25,.033),new T.MeshLambertMaterial({color:SK,emissive:'#d09078',emissiveIntensity:.14}));
    const FG=new T.SphereGeometry(.29,40,30,PI/2-.85,1.7,.95,1.35).scale(.96,1,1).translate(0,.25,.033),off={transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4};
    add(neck,FG,new T.MeshLambertMaterial({map:faceTex(),...off,emissive:'#ffffff',emissiveMap:faceTex(),emissiveIntensity:.3}),false).userData.now=1;const EM=new T.MeshBasicMaterial({map:eyesTex(),...off,polygonOffsetFactor:-3,blending:T.AdditiveBlending});add(neck,FG,EM,false).renderOrder=3;
    // a past self has no painted face, only the light of the eyes
    {const x=add(neck,new T.SphereGeometry(1,8,6).scale(.036,.02,.012).translate(-.103,.243,.312),new T.MeshBasicMaterial,false);x.visible=false;x.userData.dye=[.6,3,2.6];const y=add(neck,new T.CircleGeometry(.062,18).rotateY(.37).translate(.114,.243,.324),new T.MeshBasicMaterial,false);y.visible=false;y.userData.dye=[.7,3.4,3]}
    // the clock in the monocle
    const mu={t:{value:0},k:{value:.5}},eye=add(neck,new T.CircleGeometry(.066,26).rotateY(.37).translate(.114,.243,.322),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:mu,vertexShader:'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 q;uniform float t,k;float h(vec2 p,float a,float L,float w){float c=cos(a),s=sin(a);p=vec2(c*p.x-s*p.y,s*p.x+c*p.y);return step(0.,p.y)*step(p.y,L)*smoothstep(w,w*.4,abs(p.x));}void main(){float r=length(q),a=atan(q.x,q.y),b=mod(a+.2618,.5236)-.2618,m=step(.72,r)*step(r,.92)*smoothstep(.07,.03,abs(b)*r);float d=max(max(h(q,t*.35,.5,.12),h(q,t*4.2,.78,.085)),smoothstep(.16,.1,r));vec3 c=mix(vec3(.02,.2,.22),vec3(.12,.75,.68),smoothstep(1.,.2,r))*(.5+k);c+=vec3(1.5,2.6,2.2)*d*(.5+.6*k)+vec3(1.6,1.,.3)*m;gl_FragColor=vec4(c,.92*smoothstep(1.,.95,r));}'}),false);eye.renderOrder=4;
    // hair: midnight, swept over one side, one lock that has lived longer than the rest, and a thin tail tied behind
    {const L=[],W1='#fbf4e2',W2='#cfe8e4';for(const s of[-1,1])L.push([[[s*.08,.57,.12],[s*.22,.5,.2],[s*.3,.34,.17],[s*.29,.17,.17]],.062,.45,0,.15,HAIR,TIP],[[[s*.12,.56,.03],[s*.29,.45,.07],[s*.345,.27,.02],[s*.325,.1,.05]],.066,.45,0,.18,HAIR,TIP],[[[s*.1,.57,-.05],[s*.3,.44,-.06],[s*.35,.24,-.12],[s*.33,.06,-.08]],.068,.45,0,.2,HAIR,'#39577a']);
      // the fringe falls to his right, the monocle stays free
      L.push([[[.1,.585,.1],[.03,.6,.25],[-.1,.5,.325],[-.19,.36,.29]],.056,.42,0,.12,HAIR,TIP],[[[.12,.58,.08],[-.02,.62,.2],[-.17,.53,.28],[-.27,.36,.21]],.06,.45,0,.14,'#303b5a',TIP],[[[.13,.575,.1],[.09,.59,.25],[.0,.5,.34],[-.075,.4,.337]],.045,.4,0,.1,HAIR,TIP],[[[.14,.57,.1],[.17,.57,.24],[.235,.47,.26],[.29,.35,.2]],.05,.42,0,.12,HAIR,TIP]);
      L.push([[[.115,.59,.1],[.06,.625,.25],[-.05,.545,.345],[-.135,.4,.335],[-.16,.29,.32]],.034,.5,0,.14,W1,W2]);
      for(let i=0;i<11;i++){const a=(i-5)*.27,x=Math.sin(a),z=-Math.cos(a),q=(i*7%4)*.05;L.push([[[x*.06,.622,-.05+z*.05],[x*.25,.55,-.05+z*.24],[x*.335,.35,-.05+z*.325],[x*.33,.12-q*.4,-.07+z*.35],[x*.36,-.03-q,-.09+z*.4]],.066,.42,0,.3,i%3?HAIR:'#262e48',i%4?'#2c4560':TIP])}
      for(const s of[-1,0,1])L.push([[[s*.03,.12,-.38],[s*.05,-.05,-.45],[s*.09,-.28,-.46],[s*.04,-.5,-.5],[s*.1,-.68-.06*s,-.54]],.042,.6,.1,1,HAIR,s?TIP:W2]);
      add(neck,locks(L),soft({vertexColors:true},offH,'vec3(.07,.14,.22)','float g=.5+.5*sin(vp.x*50.+vp.z*33.+sin(vp.y*7.)*1.4);outgoingLight*=.7+.4*g;outgoingLight+=vec3(.03,.07,.11)*smoothstep(.08,.0,abs(vp.y-.42+.03*sin(vp.x*23.)));'))}
    // the coat: open in front, cut behind for a rider; and a short cape over one shoulder
    {const cm=(e,rim)=>soft({map:coat(),emissive:'#ffffff',emissiveMap:coat(),emissiveIntensity:e},offR,rim),robe=cm(.4,'vec3(.3,.34,.42)'),dye=(x,k)=>{x.userData.dye=k;return x},lin=soft({color:'#8c2f3a',side:T.BackSide,emissive:'#3a0d16'},offR,'vec3(.1,.04,.05)');
      for(const s of[-1,1]){const f=(k=0)=>(u,v)=>{const a=s*(.42+u*(PI-.46)),b=.5-.5*Math.cos(a),e=Math.min(u,1-u),r=.2-k+(.2+.12*b)*Math.pow(v,1.1)+.02*v*Math.sin(u*17)+.045*v*smooth(e*7);const p=ring(a,r,.07-(.5+.2*b)*v);p.z+=.05*v*v*smooth((u-.75)*4);return p},lo=(u,v)=>v*(.55+.45*u);dye(add(skirt,sheet(26,10,f(),lo,s>0?0:.5,s>0?.5:1),robe),[.075,.09,.17])}
      dye(add(spine,sheet(30,8,(u,v)=>{const a=-.35+u*2.9,r=.15+.24*Math.pow(v,.7);return V(Math.sin(a)*r*1.1+.035*v,.535-.5*v*(.55+.45*Math.sin(u*PI))-.02*v,Math.cos(a)*r*.86-.02)},(u,v)=>v*.55,.0,.5),robe),[.085,.1,.18]);
      // the collar
      const cg=sheet(34,4,(u,v)=>{const a=.62+u*(2*PI-1.24),r=.135+.075*v;return V(Math.sin(a)*r*1.05,.47+.17*v*(1-.35*Math.abs(Math.cos(a*.5))),Math.cos(a)*r-.015)},()=>0);dye(add(spine,cg,new T.MeshLambertMaterial({color:'#2a3666',emissive:'#101a3a',side:T.DoubleSide})),[.06,.08,.16]);
      const P=[];for(let i=0;i<=34;i++){const u=i/34,a=.62+u*(2*PI-1.24);P.push(V(Math.sin(a)*.21*1.05,.47+.17*(1-.35*Math.abs(Math.cos(a*.5))),Math.cos(a)*.21-.015))}lamps(spine,[[new T.TubeGeometry(new T.CatmullRomCurve3(P),50,.0075,5),[.75,.42,.1]]])}
    // what stands behind him: the wheel of the year, with its own two hands
    const halo=new T.Group;halo.position.set(0,.5,-.4);spine.add(halo);const wheel=new T.Group,h1=new T.Group,h2=new T.Group;halo.add(wheel,h1,h2);h1.position.z=.02;h2.position.z=.035;
    const br=new T.MeshStandardMaterial({color:'#c58a30',metalness:.6,roughness:.36,emissive:'#4a2a08',emissiveIntensity:.5}),EX={depth:.03,bevelEnabled:false,curveSegments:5};
    add(halo,new T.TorusGeometry(.66,.014,6,64),br);add(halo,new T.TorusGeometry(.56,.007,5,56),br);add(wheel,new T.ExtrudeGeometry(gearShape(24,.62,6),EX).scale(.42,.42,1),br);
    const marks=lamps(halo,[...Array(12)].map((_,i)=>{const a=i/12*2*PI,l=i%3?.05:.1;return[new T.OctahedronGeometry(1).scale(.013,l*.5,.012),i%3?[1.5,.85,.25]:[.6,2.4,2.1],Math.sin(a)*.61,Math.cos(a)*.61,0,0,0,-a]}));
    const HG=l=>new T.ExtrudeGeometry(handShape(1.5),{depth:.014,bevelEnabled:false,curveSegments:6}).scale(l*.8,l,1);lamps(h1,[[HG(.42),[.9,.55,.16]]]);lamps(h2,[[HG(.6),[.32,1.35,1.18]]]);
    // the edge of the weapon is lit, and the watch in his left hand
    const edge=lamps(held,[...[-1,1].map(s=>[new T.BoxGeometry(.006,.008,.55),[.45,2.1,1.8],s*.03,0,.66]),[new T.OctahedronGeometry(1).scale(.03,.03,.09),[.7,2.8,2.4],0,0,1.16],[new T.OctahedronGeometry(1).scale(.018,.018,.13),[.9,2.6,2.2],0,0,1.54]]);
    const watch=new T.Group;hL.add(watch);watch.position.set(0,-.1,.045);watch.rotation.x=-1.2;add(watch,cyl(.075,.075,.025,22).rotateX(PI/2),br);const wf=add(watch,new T.CircleGeometry(.062,24).translate(0,0,.015),new T.MeshBasicMaterial({map:dialTex(),color:new T.Color(1.5,1.35,.95)}),false);wf.userData.now=1;const wb=add(watch,new T.CircleGeometry(.055,24).rotateY(PI).translate(0,0,-.015),wf.material,false);wb.userData.now=1;
    // the dial under his feet
    const fu={k:{value:0},t:wind,s:{value:1},f:{value:dialTex()}},rug=add(g,new T.PlaneGeometry(2.4,2.4).rotateX(-PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:fu,vertexShader:'varying vec2 q;void main(){q=vec2(position.x,-position.z)/1.2;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 q;uniform float k,t;uniform sampler2D f;void main(){float r=length(q);if(r>1.)discard;float a=t*.4,c=cos(a),s=sin(a);vec2 p=vec2(c*q.x-s*q.y,s*q.x+c*q.y);float g=texture2D(f,p*.5+.5).r,w=mod(atan(q.x,q.y)-t*3.,6.2832);gl_FragColor=vec4((mix(vec3(.75,.4,.09),vec3(.08,.7,.6),step(r,.66))*g+vec3(.05,.35,.3)*exp(-(6.2832-w)*1.3))*k,1.);}'}),false);rug.position.y=.035;
    sew(g,{hip,spine,neck,aR,eR,hR,aL,eL,hL,...legs,skirt,held});
    const was=V(),vel=V(),dv=V(),Qi=new T.Quaternion,A=V();let first=true,busy=0,turn=0,sp=1,next=0;
    const lag=(node,k,r)=>{A.copy(vel).multiplyScalar(-k);A.y-=.02;if(A.length()>r)A.setLength(r);node.getWorldQuaternion(Qi).invert();return A.applyQuaternion(Qi)};
    return(dt,now,fx,name,ct,clip)=>{wind.value=now;const jump=first||g.position.distanceTo(was)>2.5;if(jump){first=false;was.copy(g.position);vel.set(0,0,0)}if(dt>0){dv.copy(g.position).sub(was).divideScalar(dt);if(dv.length()>14)dv.setLength(14);vel.lerp(dv,1-Math.exp(-dt*9));was.copy(g.position)}
      const e=1-Math.exp(-dt*7),well=!o.wrap&&!o.dizzy&&name!=='flung'&&name!=='slump',seen=o.hide<.5&&well,n=/^p\d/.test(o.lent||'');busy+=((n&&seen?1:0)-busy)*e;offH.value.lerp(lag(neck,.07,.4),1-Math.exp(-dt*12));offR.value.lerp(lag(skirt,.045,.3),1-Math.exp(-dt*12));
      EM.color.setScalar(.2+busy*1.3);mu.k.value=.35+busy*.9;const rate=name==='windup'?14:name==='snap'||name==='back'?-22:n?5:1;sp+=(rate-sp)*(1-Math.exp(-dt*6));mu.t.value+=dt*sp;h2.rotation.z-=dt*sp*.9;h1.rotation.z-=dt*sp*.075;wheel.rotation.z+=dt*sp*.25;marks.material.color.setScalar(.45+busy*.8);edge.material.color.setScalar(.5+busy*.7);halo.visible=well&&!/^(sit|work)$/.test(name);
      fu.k.value+=((n&&seen?.6:0)-fu.k.value)*e;rug.visible=fu.k.value>.03;watch.visible=!o.carry&&!/^(sit|lift|work)$/.test(name);
      const side=!o.clock||!well?0:name==='guard'?.65:/^(windup|snap|ward)$/.test(name)?.6:0,yw=((-g.rotation.y+PI)%(2*PI)+2*PI)%(2*PI)-PI;turn+=(Math.max(-side,Math.min(side,yw))-turn)*(1-Math.exp(-dt*(side?7:18)));spin.rotation.y=turn;
      if(fx&&dt>0&&seen&&(next-=dt)<0){next=n?.045:.3;fx.emit(A.copy(g.position).add(V(rr(.5),.2+R()*1.4,rr(.5))),V(rr(.2),n?.8:.25,rr(.2)),R()<.7?'gold':'spook',.09,.02,.8,{soft:true})}}},
};

/* ---------------- the fight ---------------- */
function moves(X){
  const {fx,kit,room,key,FL,pile,after,at,bump,hit,look,slot,mel,around,mood}=X,K=kit.blades,H=kit.hour,mon=()=>X.mon,sideOf=h=>Math.sign(h.x-room.at.x)||1,mid=k=>mon().chest().lerp(mon().head(),k),BIG=key==='bash'?1.18:1,BACK=key==='edit'||key==='web'?-1.2:-1.8;
  const on=(h,p)=>{h.lent='p'+p},calm=j=>()=>{j.h.lent='';j.h.charge=0;look(j.h);j.h.play('guard')},toMon=h=>mon().head().sub(h.g.position).setY(0).normalize(),yaw=p=>Math.atan2(room.at.x-p.x,room.at.z-p.z);
  const spray=(p,kind,n=14,v=4,s=.2)=>{for(let i=0;i<n;i++)fx.emit(p.clone().add(V(rr(.2),rr(.3),rr(.2))),V(rr(1),rr(1)+.2,rr(1)).normalize().multiplyScalar(v*(.4+R())),kind,s,.02,.35+R()*.45,{soft:true,drag:1.8})};
  const gather=(p,kind,t,n=24,r=1.8,gap=.02)=>{for(let i=0;i<n;i++)after(t+i*gap,()=>{const q=V(rr(1),rr(1),rr(1)).normalize().multiplyScalar(r*(.6+R()*.6)),o=p();fx.emit(o.clone().add(q),q.multiplyScalar(-2.4).add(V(-q.z*.5,0,q.x*.5)),kind,.17,.02,.42,{soft:true})})};
  const burst=(p,s=2)=>{K.boom(p,s,hot,deep,.5);spray(p,'gold',22,7,.22);spray(p,'spook',12,6,.22)},cut=(p,s,r,o={})=>K.slash(p,s,r,o.a?[.3,1.7,1.4]:[1.9,1.1,.25],{dur:.26,...o});
  // one of the times he has already done this. p: where he stood then
  const self=(p,clip,o={})=>{const e=H.selves.add(p,yaw(p),{clip,size:1.15,...o});fx.ring(p.clone().add(V(0,.06,0)),1.5,HUE);spray(p.clone().add(V(0,.8,0)),'gold',8,2.4,.16);return e},tick=(k=.1)=>{bump(k)};
  // straight through the monster, and out on the other side
  const through=p=>{const d=room.at.clone().sub(p).setY(0).normalize(),q=at(room.at).addScaledVector(d,2.1*BIG);q.z=Math.max(q.z,room.at.z+BACK*.5);return q};

  // three cuts. He snaps his fingers, and three of him who have done it before do it again
  const again=(j,t)=>{const h=j.h,m=mel(j),home=slot(j),l=[];
    after(t,()=>{on(h,0);look(h);h.ghost(SHADE);h.play('slashA');h.go(m,.13,'out')});after(t+.2,()=>{const p=mid(.1);hit(p,.3,HUE);cut(p,2.3,.5)});after(t+.36,()=>{look(h);h.play('slashB')});after(t+.57,()=>{const p=mid(.3);hit(p,.32,HUE);cut(p,2.3,2.7)});after(t+.76,()=>h.play('heavy'));
    after(t+1.17,()=>{const p=mid(.2);hit(p,.5,HUE);cut(p,2.9,-1.57);fx.ring(at(m,.06),2.4,HUE);bump(.3,.03)});
    after(t+1.42,()=>{h.play('back');h.ghost(SHADE);h.go(home,.22,'out',.25);mood.dim(.45)});after(t+1.55,()=>h.ghost(SHADE));
    after(t+1.68,()=>{look(h);h.play('snap')});after(t+1.92,()=>{mood.still(1);H.ward.show(0,at(room.at,pile+.07),V(0,1,.001),2.9*BIG,-2.4);fx.ring(h.shieldAt(),1.6,AETH);tick(.2);[-.95,0,.95].forEach((a,i)=>l.push(self(at(around(a,3.0*BIG)),'hold',{delay:i*.05})))});
    after(t+2.25,()=>{mood.still(0);H.ward.turn(0,2);h.play('point');[-.95,0,.95].forEach((a,i)=>l[i]?.go(at(around(a,2.0*BIG)),.14,'out').play(i%2?'slashB':'slashA'))});after(t+2.46,()=>{for(let i=0;i<3;i++){const p=mid(.1+.25*i).add(V((i-1)*.5,0,.3));hit(p,.2,HUE);cut(p,2.6,.5+i*1.1,{a:i%2})}mon().act('reel',.6)});
    after(t+2.58,()=>l.forEach((e,i)=>e?.play(i%2?'slashA':'slashB')));after(t+2.79,()=>{for(let i=0;i<3;i++){const p=mid(.15+.25*i).add(V((1-i)*.5,0,.3));hit(p,.2,HUE);cut(p,2.6,2.7+i*1.1,{a:!(i%2)})}H.ward.hit(1)});
    after(t+2.92,()=>l.forEach(e=>e?.play('heavy')));after(t+3.33,()=>{const p=mid(.2);hit(p,1.0,HUE);burst(p,2.6*BIG);for(let i=0;i<3;i++)cut(p.clone().add(V((i-1)*.8,.1,.3)),3.3,-1.57+(i-1)*.35,{a:i!==1,dur:.34});K.rift(at(room.at,.07),4.8,[2.6,1.5,.4]);fx.ring(at(room.at,pile+.08),6,HUE);mon().act('reel',1);mood.shake(.7);mood.flash(.16);bump(.5,.05);H.ward.off(0);l.forEach(e=>e&&(e.hot=2));mood.dim(0)});
    after(t+3.6,()=>l.forEach(e=>e?.off()));after(t+3.75,calm(j));return 3.95};

  // an hourglass comes down over it; when the sand has run out, so has its time
  const glass=(j,t)=>{const h=j.h,S=2.05*BIG,p0=()=>at(room.at,.12);
    after(t,()=>{on(h,1);look(h);h.play('windup');mood.dim(.5);mood.wide(.9);fx.ring(at(h.g.position,.06),2.6,HUE)});gather(()=>at(room.at,2.2),'gold',t+.05,26,3,.015);
    after(t+.3,()=>{H.sand.show(p0(),S,1.18);bump(.2)});after(t+.72,()=>{fx.ring(at(room.at,.12),6.4,HUE);fx.dust(at(room.at),18);bump(.45,.04);mood.shake(.4);mon().act('bound',2.6)});after(t+.85,()=>{h.play('point');H.sand.run(1.25)});
    for(let i=0;i<6;i++)after(t+.95+i*.2,()=>{tick(.1+.02*i);hit(mid(.1+.12*i).add(V(rr(.6),0,.3)),.07,HUE)});for(let i=0;i<30;i++)after(t+.9+i*.04,()=>fx.emit(at(room.at,S*1.45).add(V(rr(.1),0,rr(.1))),V(rr(.5),-3.5,rr(.5)),'gold',.13,.04,.6,{soft:true}));
    after(t+1.65,()=>mood.still(1));after(t+2.0,()=>{look(h);h.play('snap')});after(t+2.24,()=>{H.sand.crack(1);mood.hush(.4);fx.ring(h.shieldAt(),1.6,AETH);bump(.25,.05)});
    after(t+2.5,()=>{const p=at(room.at,S*.8);mood.hush(0);mood.still(0);H.sand.gone();hit(mid(.2),1.25,HUE);K.boom(p,3.3*BIG,hot,deep,.6);K.shards(p,[.35,1.5,1.35],{size:.2,v:10,floor:FL+pile*.5,r:1.7,life:1.6});K.shards(p,[1,.55,.14],{size:.13,v:8,floor:FL+pile*.5,r:1.4,life:1.6});H.bits(p,9,7,FL+pile*.6,.26);spray(p,'gold',70,10,.24);spray(p,'spook',20,8,.24);fx.ring(at(room.at,pile+.1),7.5,HUE);fx.ring(p,4.6,AETH);mon().act('reel',1.1);mood.shake(.9);mood.flash(.22);bump(.6,.06);mood.dim(0);mood.wide(0)});
    after(t+3.0,calm(j));return 3.2};

  // tick, tock, tick: a pendulum somebody has sharpened
  const swing=(j,t)=>{const h=j.h,D=.46,W0=t+.42,s=sideOf(slot(j));
    after(t,()=>{on(h,2);look(h);h.play('windup');mood.dim(.5);mood.wide(.7);fx.ring(at(h.g.position,.06),2.6,HUE);bump(.12)});gather(()=>at(room.at,5),'gold',t,24,2.4,.014);
    after(t+.18,()=>{H.pend.show(mid(.12).add(V(0,-.25,.55*BIG)),5.6*BIG,1.5*BIG,{half:D,amp:1.18,side:s,run:0});bump(.2)});after(W0,()=>{H.pend.run(true);h.play('point')});
    for(let i=0;i<4;i++){const T0=W0+D*(i+.5),l=i===3,q=i%2?s:-s;after(T0,()=>{const p=mid(.12).add(V(0,0,.3));hit(p,l?1.0:.42,HUE);cut(p,l?4.2:3.2,q>0?.12:3.02,{a:l,dur:.34});fx.ring(p,l?4.6:2.6,l?AETH:HUE);spray(p,'gold',18,8,.22);H.bits(p.clone().add(V(0,.3,.4)),l?7:2,6,FL+pile*.6,.18);mon().act(l?'reel':'snarl',l?1.1:.4);bump(l?.6:.35,l?.06:.03);if(l){burst(p,2.8*BIG);mood.shake(.85);mood.flash(.18);fx.ring(at(room.at,pile+.08),6.5,HUE)}});if(!l)after(T0+D*.42,()=>{tick(.1);h.play(i%2?'slashA':'slashB')})}
    after(W0+D*3.95,()=>{H.pend.off();mood.dim(0);mood.wide(0)});after(W0+D*4+.35,calm(j));return .42+D*4+.55};

  return{
    hue:HUE,dust:'gold',fail:'thrust',
    // v: 0 the three of him, 1 the hourglass, 2 the pendulum; in a real fight they take turns
    attack(j,t,v){const h=j.h,n=j.next?v:(h.turn7=(h.turn7??-1)+1);return(t>.6&&!j.next?swing:[again,glass,swing][n%3])(j,t)},
    // a dial between him and it: whatever hits the glass has not happened yet. When it does, it happens to somebody else
    cover(j,t,len,lob){const h=j.h;let d,q;after(t-.05,()=>{on(h,3);h.look(mon().head());h.play('ward');mood.dim(.35);d=toMon(h);q=h.g.position.clone().addScaledVector(d,1.0).add(V(0,1.1,0));j.wall=q.clone();j.wall.r=1.5;H.ward.show(0,q,d,1.6);H.ward.show(1,q.clone().addScaledVector(d,.28),d,.95,-2);fx.ring(q,2.6,HUE);bump(.2)});
      for(let k=.35,i=0;k<len+.25;k+=.1,i++)after(t+k,()=>{if(!j.wall)return;const a=k*9;fx.emit(j.wall.clone().add(V(Math.cos(a)*1.1,Math.sin(a)*1.1,.1)),V(rr(1.5),1,rr(1.5)),R()<.6?'gold':'spook',.18,.03,.5,{soft:true});if(i%4===0){H.ward.hit(.8);fx.ring(j.wall.clone(),1.7,AETH);bump(.06);const o=V(-d.z*Math.cos(i),Math.sin(i*1.3)*.8,d.x*Math.cos(i)).multiplyScalar(1.5);if(!lob)H.lances.add(q.clone().add(o),()=>mid(.3),{size:.55})}});
      after(t+len+.25,()=>{j.wall=null;if(!q)return;h.look(mon().head());h.play('snap');H.ward.turn(0,-4);H.ward.turn(1,5);H.ward.hit(1.4);bump(.2);if(!lob)for(let i=0;i<8;i++){const a=i*.785+.3;H.lances.add(q.clone().add(V(-d.z*Math.cos(a),Math.sin(a),d.x*Math.cos(a)).multiplyScalar(1.45)).addScaledVector(d,.25),()=>mid(.1+.1*(i%5)).add(V(rr(.3),0,.1)),{size:.62,delay:i*.012})}});
      after(t+len+.52,()=>{if(lob||!q)return;h.play('point');H.lances.go(.15,.025,(p,i,l)=>{hit(p,l?.65:.1,HUE);spray(p,'gold',l?24:6,6);if(l){burst(p,2*BIG);fx.ring(p,3.4,HUE);mon().act('reel',.9);mood.shake(.45);bump(.4,.04)}})});
      after(t+len+(lob?.45:.7),()=>{H.ward.off();mood.dim(0)});after(t+len+1.2,()=>h.lent==='p3'&&calm(j)())},
    // what it hits is a moment ago; he has gone back along his own steps
    dodge(j,t,to){const h=j.h;after(t,()=>{on(h,0);const p=h.g.position.clone();self(p,'brace',{life:.42});H.ward.show(1,at(p,.08),V(0,1,.001),1.3,-4);h.ghost(SHADE);h.play('back');h.go(to,.22,'out')});for(let i=1;i<4;i++)after(t+i*.055,()=>h.ghost(SHADE,.4));after(t+.4,()=>H.ward.off(1));after(t+.6,calm(j))},
    // the world stops; he walks round it, and leaves himself everywhere he has been
    counter(j,t){const h=j.h,home=slot(j),l=[];after(t,()=>{on(h,0);look(h);h.play('snap')});after(t+.14,()=>{mood.still(1);mood.stop(1);fx.ring(at(room.at,pile+.05),5.4,HUE);bump(.12)});
      [-.9,.75,-.2].forEach((a,i)=>{const s=t+.24+i*.17,p=at(around(a,2.5*BIG));after(s,()=>{h.ghost(SHADE);h.play('thrust');h.go(p,.08,'out')});after(s+.09,()=>{look(h);h.ghost(SHADE)});after(s+.13,()=>{const e=self(p,'hold');e&&l.push(e)})});
      after(t+.8,()=>{h.ghost(SHADE);h.play('back');h.go(home,.14,'out')});after(t+.95,()=>{look(h);h.play('point');mood.stop(0);mood.still(0);l.forEach(e=>{e.play('thrust');e.go(through(e.p),.17,'in')})});after(t+1.1,()=>{const p=mid(.3);l.forEach((e,i)=>{e.hot=2;kit.cut(p.clone().add(V(rr(.3),(i-1)*.35,.3)),3.4,i*2.1+.3,i%2?[.16,.85,.75]:[1.1,.6,.13])});hit(p,1.0,HUE);burst(p,2.2*BIG);fx.ring(p,3.6,HUE);mon().act('reel',.9);mood.shake(.5);bump(.4,.04)});after(t+1.25,()=>l.forEach(e=>e.off()));after(t+1.5,calm(j))},
    /* The loop: he runs it through. That was not enough, so it has not happened yet; he does it again, and this time there are
       three of him; and again, and there are seven */
    gate(j){const h=j.h,home=slot(j),s=sideOf(home);let l=[];look(h);on(h,4);h.play('hold');mood.dim(.6);mood.wide(1);H.ward.show(0,at(room.at,pile+.07),V(0,1,.001),3.5*BIG,1);fx.ring(at(room.at,.1),7,HUE);bump(.18);
      const strike=(t,n,k)=>{after(t,()=>{h.ghost(SHADE);h.play('thrust');h.go(through(home),.17,'in');l.forEach(e=>{e.play('thrust');e.go(through(e.p),.17,'in')})});after(t+.06,()=>h.ghost(SHADE));after(t+.12,()=>h.ghost(SHADE));
          for(let i=0;i<n;i++)after(t+.12+i*.018,()=>{const p=mid(.1+.12*(i%6)).add(V(rr(.4),rr(.3),.3));hit(p,i?.14:.4,HUE);kit.cut(p,3+R()*1.5,i*2.4+.4,i%2?[.16,.85,.75]:[1.1,.6,.13]);l[i-1]&&(l[i-1].hot=2)});after(t+.17+n*.018,()=>{const p=mid(.25);mon().act('reel',.8);burst(p,k*BIG);fx.ring(p,k*1.6,HUE);H.ward.hit(1);mood.shake(.25*k);mood.flash(.06*k);bump(.16*k,.02*k)})},
        // and all of it runs backwards
        back=(t,an)=>{after(t,()=>{look(h);h.play('back');mood.still(1);H.ward.turn(0,-6);fx.ring(at(room.at,pile+.1),5.4,AETH);h.ghost([.05,.26,.23]);h.go(home,.3,'io');l.forEach(e=>e.off());l=[];bump(.12)});for(let i=1;i<5;i++)after(t+i*.06,()=>h.ghost([.05,.26,.23],.4));for(let i=0;i<20;i++)after(t+i*.013,()=>{const a=R()*6.28,q=2+R()*2;fx.emit(at(room.at,.4+R()*3).add(V(Math.cos(a)*q,0,Math.sin(a)*q)),V(-Math.cos(a)*5,0,-Math.sin(a)*5),i%2?'spook':'gold',.2,.03,.4,{soft:true})});
          after(t+.34,()=>{look(h);h.play('hold');H.ward.turn(0,1.6);an.forEach((a,i)=>l.push(self(at(around(a,(3.0+.25*(i%2))*BIG)),'hold',{delay:i*.03})))});after(t+.55,()=>mood.still(0))};
      strike(.45,1,1.5);back(.95,[-.75,.75]);strike(1.72,3,2.1);back(2.25,[-1.5,-1,-.5,.5,1,1.5]);after(2.75,()=>{mood.slow(.6);H.ward.turn(0,5);gather(()=>mid(.3),'gold',0,18,2.6,.01)});after(3.0,()=>mood.slow(1));strike(3.05,7,3.1);
      after(3.36,()=>{const p=mid(.2);hit(p,1.1,HUE);K.boom(p,2.9*BIG,aeth,aeth2,.6);K.rift(at(room.at,.07),6.2,[2.6,1.5,.4]);H.bits(p,10,8,FL+pile*.6,.26);K.shards(p,[1,.55,.14],{size:.18,v:10,floor:FL+pile*.6,r:1,life:1.4});fx.ring(at(room.at,.1),8.5,HUE);fx.ring(at(room.at,.4),6,AETH);fx.dust(at(room.at),20,.9);mood.shake(1.1);mood.flash(.28);bump(.9,.08);mon().act('reel',1.3)});
      after(3.75,()=>{h.play('done');H.ward.off(0);l.forEach(e=>e.off());mood.dim(0)});after(4.2,()=>{h.play('back');h.ghost(SHADE);h.go(home,.3,'out');mood.wide(0)});after(4.6,calm(j));return 4.85},
    /* The room was always inside a clock; he only opens it. At every stroke one of him steps out of the hour he left. At midnight
       nothing moves but the thirteen of them. Then he looks at his watch, and everything that he did in between happens */
    win(j,{blow,home,last}){const h=j.h,s=sideOf(home),T1=4.75,B=BIG,c0=at(room.at),l=[],N0=.95,HOUR=i=>N0+1.75*Math.pow(i/12,.82);on(h,5);look(h);h.play('windup');mood.dim(.35);mood.wide(1.6);gather(()=>h.g.position.clone().add(V(0,1.5,0)),'gold',0,30,2.4,.02);
      // where each hour stands: twelve is high up at the back, six on the floor in front
      const spot=i=>{const a=i/12*2*PI,y=(1+Math.cos(a))*.5;return c0.clone().add(V(Math.sin(a)*(3.55-.75*y)*B,.05+3.9*B*Math.pow(y,1.15),.6-Math.cos(a)*(Math.cos(a)>0?.8:1.9)))};
      after(.15,()=>{const w=[];for(const q of[-1,1])w.push([q*4.5*B,1.5*B,BACK+.45,1.5*B,-q*.25,0,-q*.5,1],[q*3.35*B,3.25*B,BACK+.35,.85*B,-q*.2,0,q*.8,0],[q*4.9*B,3.7*B,BACK+.4,1.05*B,-q*.3,0,q*.62,1],[q*4.75*B,.55*B,.9,.8*B,-q*.95,0,q*.7,0],[q*5.0*B,2.0*B,.7,.62*B,-q*.9,0,-q*.95,0],[q*3.15*B,5.35*B,BACK+.3,.8*B,0,0,-q*.7,1]);
        const keep=w.filter(([x,y,z,r])=>z<.3||c0.clone().add(V(x,0,z)).distanceTo(h.g.position)>1.6);H.tower.show(at(room.at,.045),4.6*Math.sqrt(B),BACK-.1,keep,B,0,0,8.6);fx.ring(at(room.at,.12),9,HUE);bump(.35,.04);mood.flash(.1)});
      after(.75,()=>mon().act('bound',4));for(let i=0;i<6;i++)after(.3+i*.1,()=>bump(.14-.01*i));
      for(let i=1;i<=12;i++)after(HOUR(i),()=>{H.tower.hours(i,16);H.tower.lit(i);const p=spot(i),e=H.selves.add(p,yaw(p),{clip:'hold',size:1.3*B});l.push(e);fx.ring(p.clone().add(V(0,.7,.2)),1.7,i===12?AETH:HUE);spray(p.clone().add(V(0,.8,0)),'gold',9,2.6,.18);bump(.14+.012*i)});
      // midnight
      after(2.86,()=>{h.play('hold');mood.hush(.35);fx.ring(at(room.at,.12),9.5,AETH);fx.ring(c0.clone().add(V(0,3.2*B,BACK+.3)),7,HUE);bump(.5,.06)});
      after(3.08,()=>{mood.hush(0);mood.still(1);mood.stop(1);H.tower.rate(0);l.forEach((e,i)=>{if(!e)return;const q=through(e.p);e.k0=e.p.clone();e.play('thrust').go(q,.2+.012*(i%4),'in')});h.ghost(SHADE);h.play('thrust');h.go(c0.clone().add(V(-s*2.35*B,0,1.75)),.22,'in')});for(let i=1;i<4;i++)after(3.08+i*.05,()=>h.ghost(SHADE));
      for(let i=0;i<13;i++)after(3.22+i*.014,()=>{const p=mid(.05+.08*i).add(V(rr(.4),rr(.3),.4));kit.cut(p,3.4+R()*1.8,i*2.4,i%2?[.16,.85,.75]:[1.1,.6,.13]);l[i]&&(l[i].hot=2.4)});
      // each of them leaves the hand of his clock behind, and is gone
      after(3.5,()=>{h.look(h.g.position.clone().add(V(-s*.8,0,2)));h.play('done');l.forEach((e,i)=>{if(!e)return;const d=e.k0.clone().sub(c0);d.y-=1.0;d.normalize();H.lances.add(mid(.2).addScaledVector(d,2.15*B),()=>mid(.2),{size:1.05,delay:.02*i});e.off()})});
      after(4.2,()=>{h.play('snap')});after(4.44,()=>{mood.stop(0);H.tower.rate(1);fx.ring(h.shieldAt(),2,AETH);bump(.15)});after(T1-.2,()=>{mood.still(0);mood.slow(.6);H.lances.go(.12,0,()=>0)});after(T1-.02,()=>mood.slow(1));
      after(T1,()=>{const p=mid(.25);blow(p,2,HUE,[3.2,2,.7]);H.tower.crack(1);K.boom(p,3.7*B,[2.8,1.7,.55],[.75,.28,.03],.75);K.boom(at(room.at,.6),2.9*B,aeth,aeth2,.6);K.rift(at(room.at,.1),8,[2.8,1.6,.4]);K.shards(p,[1,.55,.14],{size:.22,v:12,floor:FL+pile*.5,r:1.1,life:1.8});K.shards(p,[.3,1.4,1.2],{size:.16,v:10,floor:FL+pile*.5,r:1.4,life:1.6});H.bits(p,16,9,FL+pile*.6,.3);mood.shake(1.4);mood.flash(.45);fx.ring(at(room.at,.14),9.5,HUE);fx.ring(at(room.at,.5),7,AETH);spray(p,'gold',80,12,.3);spray(p,'spook',36,10,.28);fx.dust(at(room.at),26,1);for(let i=0;i<4;i++)kit.cut(p.clone().add(V(rr(.6),rr(.5),.3)),5+R()*2,i*.78+.2,i%2?[.16,.85,.75]:[1.1,.6,.13])});
      for(let i=0;i<5;i++)after(T1+.12+i*.12,()=>bump(.42-i*.07));
      // and the clock runs back to where it was
      after(T1+.42,()=>{H.tower.rate(-3);H.tower.hours(0,5);H.tower.lit(0);h.play('guard')});after(T1+.9,()=>{H.tower.off();mood.dim(0);h.play('back');h.ghost(SHADE);h.go(home,.32,'io')});after(T1+1.0,()=>h.ghost(SHADE));after(T1+1.15,()=>{mood.wide(0);H.selves.off()});after(T1+1.4,calm(j));return T1},
  }}
export const chrono={figure,kit:timeKit,moves};
