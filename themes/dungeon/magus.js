/* The Magus of frost and flame: how she looks and moves (hero.js) and the fight (fight.js); what she calls up is in elements.js.
   One half of her is winter and the other is fire: the robe, the hat, the ends of her hair, even her eyes. A shard of ice and
   a small flame keep her company, and the two halves only ever meet over a monster. */
import * as T from 'three';
import { V, NOISE, slab, cyl, sph } from './world.js';
import { soft, locks, sheet, wind } from './sovereign.js';
import { elementsKit, SKIN } from './elements.js';
const R=Math.random,rr=k=>(R()-.5)*2*k,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),PI=Math.PI,mix=(a,b,k)=>a+(b-a)*k;
const cap=(r,h)=>new T.CapsuleGeometry(r,h,5,12),tor=(a,b,n=22,arc=6.2832)=>new T.TorusGeometry(a,b,7,n,arc);
// half of a turned shape; s: 1 the side of ice (x > 0), -1 the side of fire
const half=(l,s,n=12)=>new T.LatheGeometry(l.map(a=>new T.Vector2(...a)),n,s>0?0:PI,PI);
const SK='#f8d8c0',HAIR='#e9c069',GD='#e0ac48',ICE='#2c5cae',ICE2='#8fd4f4',ICE0='#16244e',FIRE='#a82c1e',FIRE2='#f08a34',FIRE0='#43101a',DARK='#1d1830';
const of=(s,a,b)=>s>0?a:b,COLD='#8fd0ff',HOT='#ffb03c',cI=[.35,1.5,2.7],cF=[3.0,.95,.14];
// which side each move draws on: 1 ice, -1 fire, 0 both
const SIDE=[1,-1,0,1,1,0];

/* ---------------- one cloth for all of it: the left half of the picture is ice, the right half fire ---------------- */
let silkT=null;const silk=()=>{if(silkT)return silkT;const W=2048,H=512,h=W/2,cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');let q=7;const r=()=>(q=(q*16807)%2147483647)/2147483647;
  for(const[x,l]of[[0,[[0,'#152248'],[.35,'#1b3a7c'],[.68,'#2a68b4'],[.88,'#5fb2e2'],[1,'#c4effc']]],[h,[[0,'#3d0f1c'],[.35,'#74171c'],[.68,'#b23318'],[.88,'#ea7a24'],[1,'#ffd070']]]]){const g=c.createLinearGradient(0,0,0,H);for(const[k,a]of l)g.addColorStop(k,a);c.fillStyle=g;c.fillRect(x,0,h,H)}
  // folds, then frost that climbs from the hem on one side and tongues of flame on the other
  for(let i=0;i<46;i++){const x=(i+.5)*W/46;c.fillStyle=i%2?'#ffffff0d':'#0000001c';c.fillRect(x-9,0,18,H)}
  c.lineCap='round';c.strokeStyle='#d8f6ff';const fern=(x,y,a,l,w)=>{if(l<9)return;const X=x+Math.cos(a)*l,Y=y+Math.sin(a)*l;c.lineWidth=w;c.globalAlpha=.75;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();for(const k of[.4,.62,.84])for(const s of[-1,1])if(l>24)fern(x+(X-x)*k,y+(Y-y)*k,a+s*1.05,l*.34*(1.25-k),w*.6)};
  for(let i=0;i<11;i++)fern((i+.5)*h/11,H-16,-PI/2+(r()-.5)*.25,120+90*(i%2)+r()*50,5);c.globalAlpha=1;c.fillStyle='#ffffff';for(let i=0;i<70;i++){const y=r()*H*.8;c.globalAlpha=.25+.5*r();c.beginPath();c.arc(r()*(h-20)+10,y,1.2+r()*2.2,0,7);c.fill()}c.globalAlpha=1;
  for(const[n,l,col]of[[13,250,'#d2481a'],[15,180,'#f08a24'],[17,115,'#ffd468']]){c.fillStyle=col;for(let i=0;i<n;i++){const w=h/n,x=h+(i+.5)*w,y=H,L=l*(.62+.5*r()),b=(r()-.5)*w*1.4;c.beginPath();c.moveTo(Math.max(h,x-w*.62),y);c.bezierCurveTo(x-w*.62,y-L*.45,x+b-w*.1,y-L*.5,x+b,y-L);c.bezierCurveTo(x+b*.4+w*.1,y-L*.55,x+w*.7,y-L*.4,Math.min(W,x+w*.62),y);c.fill()}}
  c.fillStyle='#ffe49a';for(let i=0;i<50;i++){c.globalAlpha=.3+.6*r();c.beginPath();c.arc(h+10+r()*(h-20),r()*H*.75,1+r()*2.4,0,7);c.fill()}c.globalAlpha=1;
  c.fillStyle='#e2b04c';c.fillRect(0,H-13,W,13);c.fillStyle='#8a5c1c';c.fillRect(0,H-15,W,3);for(const x of[0,h-9,h,W-9])c.fillRect(x,0,9,H);c.fillStyle='#f0c868';for(const x of[2,h-4,h+1,W-6])c.fillRect(x,0,4,H);
  silkT=new T.CanvasTexture(cv);silkT.colorSpace=T.SRGBColorSpace;silkT.wrapS=T.RepeatWrapping;silkT.anisotropy=8;return silkT};
// where a sheet lies on that picture: from x0, as wide as w
const lay=(g,x0=0,w=1,low=0,k=1)=>{const a=g.attributes.uv;for(let i=0;i<a.count;i++)a.setXY(i,x0+a.getX(i)*.5*w,1-low-(1-a.getY(i))*k);return g};
const paint=glow=>{const k=2,cv=document.createElement('canvas');cv.width=512*k;cv.height=406*k;const c=cv.getContext('2d');c.scale(k,k);if(glow){c.fillStyle='#000';c.fillRect(0,0,512,406)}c.translate(256,203);const E=(x,y,a,b,f)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,0,0,7);c.fill()};
  for(const s of[-1,1]){const K=s>0?{a:'#082a66',b:'#1670d8',c:'#6fd6ff',g:'#2f9cff'}:{a:'#5e1204',b:'#d8500c',c:'#ffb84a',g:'#ff7a18'};c.save();c.scale(s,1);
    if(!glow){const q=c.createRadialGradient(150,62,2,150,62,42);q.addColorStop(0,'#f28a7a88');q.addColorStop(1,'#f28a7a00');c.fillStyle=q;c.fillRect(100,20,100,90)}
    const eye=()=>{c.beginPath();c.moveTo(58,14);c.bezierCurveTo(70,-34,128,-46,160,-14);c.bezierCurveTo(158,16,134,34,104,33);c.bezierCurveTo(80,32,64,26,58,14);c.closePath()};
    eye();if(!glow){c.fillStyle='#fbf8fd';c.fill()}c.save();eye();c.clip();const g=c.createLinearGradient(0,-34,0,34);g.addColorStop(0,K.a);g.addColorStop(.5,K.b);g.addColorStop(1,K.c);if(glow){E(108,2,25,31,K.g);E(108,-3,12,17,'#000')}else{E(108,-2,29,36,'#1a1020');E(108,-1,26,33,g);E(108,-4,10,16,'#120a18');c.fillStyle='#1a102466';c.fillRect(50,-50,120,26)}c.restore();
    if(!glow){E(98,-15,8,9,'#ffffff');E(117,12,4.5,4.5,'#ffffffcc');
      c.fillStyle='#2a1620';c.beginPath();c.moveTo(50,20);c.bezierCurveTo(62,-42,128,-58,176,-34);c.bezierCurveTo(186,-32,192,-34,200,-40);c.bezierCurveTo(192,-20,178,-12,162,-12);c.bezierCurveTo(130,-42,78,-30,50,20);c.fill();
      c.strokeStyle=s>0?'#5fb8e8':'#e07a3a';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(74,-49);c.quadraticCurveTo(124,-68,172,-46);c.globalAlpha=.6;c.stroke();c.globalAlpha=1;c.strokeStyle='#6a3a3a';c.lineWidth=2.4;c.beginPath();c.moveTo(80,34);c.quadraticCurveTo(110,42,140,28);c.stroke();
      c.strokeStyle='#b98a3e';c.lineWidth=7;c.beginPath();c.moveTo(58,-72);c.quadraticCurveTo(112,-98,168,-78);c.stroke()}c.restore()}
  if(!glow){c.strokeStyle='#d99a80';c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(-4,50);c.quadraticCurveTo(1,54,6,50);c.stroke();c.fillStyle='#c2443e';c.beginPath();c.moveTo(-20,82);c.quadraticCurveTo(-8,75,0,79);c.quadraticCurveTo(8,75,20,82);c.quadraticCurveTo(0,98,-20,82);c.fill();c.strokeStyle='#7a2226';c.lineWidth=2.6;c.beginPath();c.moveTo(-22,82);c.quadraticCurveTo(0,87,24,80);c.stroke()}
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
let faceT,eyesT;const faceTex=()=>faceT??=paint(false),eyesTex=()=>eyesT??=paint(true);

/* ---------------- the poses (the staff stands upright when bx + rx + re + rw is about -1.57) ---------------- */
const Z={bx:0,by:0,bz:0,hx:0,hy:0,rx:0,ry:0,rz:-.12,re:0,rw:0,rv:0,lx:0,ly:0,lz:.12,le:0,ll:0,lk:0,rl:0,rk:0,f:0,up:0,sq:1};
const G={...Z,bx:-.05,by:-.12,hy:.1,hx:.02,rx:-.42,ry:-.55,rz:-.2,re:-.85,rw:-.25,lx:-.6,ly:.5,lz:.2,le:-.95,ll:-.08,lk:.08,rl:.1,rk:.08};
const UP={bx:-.2,by:-.1,hy:.05,hx:-.22,rx:-2.45,ry:-.3,re:-.25,rw:1.3,lx:-1.0,ly:.95,lz:.2,le:-.35,ll:-.15,lk:.2,rl:.2,rk:.35,up:.14};
const c=(dur,keys,o={})=>({dur,keys,...o});
const clips={
  guard:c(1,[[0,G]],{breathe:1}),
  // the open hand draws them out of the air; the staff sends them
  draw:c(1,[[0,G],[.3,{bx:-.16,by:.35,hy:-.25,hx:-.15,lx:-2.35,ly:.35,lz:.15,le:-.3,rx:-.3,ry:-.8,re:-.9,rw:-.2,up:.1},'out'],[1,{lx:-2.55,bx:-.2}]],{tremble:1}),
  send:c(1,[[0,{...G,by:-.6,rx:-1.8,ry:-.8,re:-1.1,rw:.3,lx:-1.2,le:-.7}],[.12,{bx:.26,by:.5,hy:-.3,rx:-1.5,ry:.1,re:-.05,rw:1.2,lx:.45,ly:.5,le:-.4,ll:-.6,lk:.45,rl:.4,rk:.15},'in'],[1,{bx:.22}]],{tremble:1}),
  // two fingers and a small sound
  snap:c(.9,[[0,G],[.2,{bx:-.05,by:.25,hy:-.1,lx:-1.95,ly:.05,le:-1.1,rx:-.35,ry:-.7},'out'],[.42,{}],[.5,{lx:-1.55,le:-.55,bx:.08},'in'],[.9,{}]]),
  call:c(1.6,[[0,G],[.3,UP,'out'],[1.6,{bx:-.26,up:.24}]],{tremble:1}),
  bring:c(1.2,[[0,{...G,...UP,up:.24}],[.14,{bx:-.32}],[.3,{bx:.55,by:.15,hx:-.35,rx:-1.25,ry:.05,re:-.05,rw:.9,lx:.6,ly:.6,le:-.3,ll:-.95,lk:1.0,rl:.65,rk:.4,up:0,sq:.94},'in'],[.5,{sq:1}],[1.2,{bx:.45}]],{tremble:1}),
  // both hands on it: the one that burns and the one that freezes
  pour:c(1.6,[[0,G],[.22,{bx:-.15,by:-.55,hy:.4,rx:-1.0,ry:-.7,re:-1.4,rw:.9,lx:-1.2,ly:-.2,le:-1.2,ll:-.4,lk:.4,rl:.3,rk:.3},'out'],[.36,{bx:.3,by:-.05,hy:.05,rx:-1.35,ry:.15,re:-.25,rw:1.3,lx:-1.45,ly:-.35,le:-.2,ll:-.95,lk:.85,rl:.7,rk:.35},'in'],[1.6,{bx:.36}]],{tremble:1}),
  ward:c(.35,[[0,G],[.2,{bx:.08,by:.2,hy:-.15,hx:.04,rx:-.8,ry:-.6,re:-.7,rw:-.15,lx:-1.55,ly:-.05,le:-.05,ll:-.55,lk:.5,rl:.45,rk:.35},'out']],{tremble:1}),
  // the staff comes down on the stone
  stake:c(2,[[0,G],[.24,{...UP,rx:-2.6,rw:1.5,up:.3},'out'],[.4,{bx:.3,by:0,hx:-.12,hy:0,rx:-1.25,ry:-.05,re:-.3,rw:-.3,lx:.35,ly:.9,lz:.3,le:-.2,ll:-.75,lk:.95,rl:.3,rk:.9,up:-.04,sq:.94},'in'],[.6,{sq:1}],[2,{}]]),
  // one arm for each of them, wide open, high up
  open:c(2.4,[[0,G],[.35,{bx:.25,hx:.2,rx:-.9,ry:.2,re:-.9,rw:0,lx:-.9,ly:-.2,le:-.9,ll:-.4,lk:.6,rl:.1,rk:.6},'out'],[.85,{bx:-.25,by:0,hy:0,hx:-.28,rx:-2.15,ry:-1.05,rz:-.1,re:-.12,rw:.9,lx:-2.15,ly:1.05,lz:.1,le:-.12,ll:-.1,lk:.25,rl:.2,rk:.5,up:.5},'io'],[2.4,{bx:-.3,up:.65}]],{tremble:1}),
  clash:c(1.3,[[0,{...G,bx:-.3,by:0,hy:0,hx:-.28,rx:-2.15,ry:-1.05,re:-.12,rw:.9,lx:-2.15,ly:1.05,le:-.12,up:.65}],[.2,{bx:-.4,ry:-1.35,ly:1.35}],[.42,{bx:.35,hx:-.2,rx:-1.5,ry:.3,re:-.2,rw:.5,lx:-1.5,ly:-.3,le:-.2,ll:-.6,lk:.8,rl:.3,rk:.7,up:.35,sq:.96},'in'],[.6,{sq:1}],[1.3,{up:.2}]],{tremble:1}),
  brace:c(.4,[[0,G],[.25,{bx:.3,by:.1,rx:-1.0,ry:.1,re:-1.0,rw:.1,lx:-1.7,ly:-.5,le:-1.1,ll:-.6,lk:.7,rl:.5,rk:.5,hx:.25},'out']],{tremble:1}),
};

/* ---------------- the figure ---------------- */
const ring=(a,r,y,k=1)=>V(Math.sin(a)*r,y,Math.cos(a)*r*k),smooth=x=>{x=cl(x);return x*x*(3-2*x)};
const BOD=[[.01,0],[.18,.02],[.178,.12],[.225,.3],[.232,.38],[.16,.48],[.01,.5]];
const figure={
  clips,skin:SK,tall:.62,light:true,face:true,tip:1.24,base:.9,
  // the ends of it burn on one side, and hang in icicles on the other
  cape:()=>({color:'#fff',wide:.7,mat:()=>new T.ShaderMaterial({side:T.DoubleSide,uniforms:{t:wind},vertexShader:'varying vec2 q;varying vec3 n,v;void main(){q=uv;n=normalMatrix*normal;vec4 w=modelViewMatrix*vec4(position,1.);v=-w.xyz;gl_Position=projectionMatrix*w;}',fragmentShader:'varying vec2 q;varying vec3 n,v;uniform float t;'+NOISE+`void main(){float x=q.x*2.-1.,y=q.y,I=step(0.,x),z=ns(vec3(x*7.,y*5.-t*1.5,t*.3))*.6+ns(vec3(x*16.,y*11.-t*3.2,2.))*.4,d;vec3 N=normalize(n),c;float f=abs(dot(N,normalize(v)));
    if(I>.5){d=y-.17*abs(fract(x*5.)-.5)*2.-.05*step(.5,fract(x*2.5));if(d<0.)discard;c=mix(vec3(.012,.03,.11),vec3(.03,.13,.36),smoothstep(.9,.2,y));float a=abs(ns(vec3(x*8.,y*7.,1.))-.5),k=smoothstep(.62,.0,d);c+=vec3(.25,.65,.95)*(smoothstep(.045,0.,a)*.5+.45*k)*k+vec3(.5,.9,1.1)*smoothstep(.03,.0,d);}
    else{d=y-.3*z*z*1.7;if(d<0.)discard;c=mix(vec3(.10,.012,.02),vec3(.3,.03,.02),smoothstep(.9,.25,y));float k=smoothstep(.55,.0,d);c+=vec3(1.,.22,.02)*k*k*(.4+.9*z)+vec3(1.6,.8,.18)*smoothstep(.09,.0,d);}
    c*=.45+.7*f;c+=mix(vec3(.5,.12,.03),vec3(.1,.3,.55),I)*pow(1.-f,2.4)*.7;c=mix(vec3(.75,.46,.13)*(.4+.6*f),c,smoothstep(.012,.028,min(abs(x),1.-abs(x))));gl_FragColor=vec4(c,1.);}`})}),
  head(p,m){p(sph(.303,18),HAIR,0,.315,-.05,0,0,0,[1.02,1,1])},
  body(p,m){for(const s of[1,-1]){p(half(BOD,s),of(s,ICE,FIRE),0,0,0,0,0,0,[1.04,1,.88]);p(half([[.2,.0],[.236,.05],[.2,.115]],s),of(s,ICE0,FIRE0),0,0,0,0,0,0,[1.03,1,.9])}
    p(cyl(.082,.1,.1,14),SK,0,.5,.01);p(sph(.15,14),SK,0,.405,.075,0,0,0,[1,.62,.75]);
    // gold where the two halves meet, and a clasp that holds them together
    m(slab(.018,.3,.03,.005),GD,0,.235,.196,-.1);for(let i=0;i<3;i++)for(const s of[-1,1])m(slab(.07,.012,.02,.004),GD,s*.036,.17+i*.055,.192+.008*i,0,0,s*.45);for(const y of[.0,.115])m(tor(.203,.011,26),GD,0,y,0,1.57,0,0,[1.05,.92,1]);m(tor(.055,.014,18),GD,0,.06,.215);
    m(tor(.118,.014,22),GD,0,.49,.012,1.35);p(new T.OctahedronGeometry(.034),'#ffe9b0',0,.40,.185,0,0,0,[.8,1.3,.6]);
    // shoulders: three splinters of ice, three tongues of flame
    for(const s of[-1,1]){m(half([[.01,.09],[.09,.07],[.13,0],[.12,-.03]],s,8),GD,s*.29,.46,0,0,0,s*-.25);for(let i=0;i<3;i++)p(new T.ConeGeometry(.045-.006*i,.27-.05*i,s>0?5:7),of(s,i%2?'#d8f6ff':ICE2,i%2?'#ffc65a':FIRE2),s*(.36+.035*i),.565-.045*i,-.03-.06*i,-.35-.2*i,0,s*(-.55-.28*i))}},
  skirt(p){for(const s of[1,-1])p(half([[.19,.05],[.23,-.08],[.29,-.24],[.3,-.3]],s),of(s,ICE0,FIRE0))},
  arm(p,m,_c,s){p(cap(.07,.14),s>0?ICE:FIRE,0,-.1,0)},
  fore(p,m,_c,s){p(cap(.052,.13),SK,0,-.1,0);m(tor(.062,.012,14),GD,0,-.19,0,1.57)},
  hand(p,m,_c,s){p(sph(.056,10),SK,0,-.02,0);if(s>0){for(const x of[-.022,0,.022])p(cap(.012,.075),SK,x,-.09,.012-.2*x*x);p(cap(.013,.05),SK,-.05,-.05,.02,0,0,-.6)}},
  thigh(p,m,_c,s){p(cap(.082,.15),DARK,0,-.12,0)},
  shin(p,m,_c,s){p(cap(.07,.15),of(s,ICE0,FIRE0),0,-.1,0);m(tor(.08,.013,16),GD,0,.02,0,1.57);p(slab(.03,.2,.03,.01),of(s,ICE2,FIRE2),0,-.08,.068)},
  foot(p,m,_c,s){p(slab(.12,.09,.25,.035),of(s,ICE0,FIRE0),0,-.02,.05);m(new T.ConeGeometry(.03,.1,6),GD,0,-.01,.19,1.2)},
  // black wood, a ring of gold open at the top, horns of ice and of ember
  held(p,m){p(cyl(.024,.03,1.75,8),'#2a1a26',0,0,.02,1.57);for(const z of[-.84,-.3,.3,.78])m(cyl(.038,.038,.05,8),GD,0,0,z,1.57);m(new T.ConeGeometry(.04,.16,6),GD,0,0,-.93,-1.57);m(cyl(.055,.03,.14,8),GD,0,0,.94,1.57);
    m(tor(.2,.022,30,5.2).rotateZ(PI/2+.54).rotateX(PI/2),GD,0,0,1.24);for(const s of[-1,1]){p(new T.ConeGeometry(.034,.26,s>0?4:6),of(s,ICE2,FIRE2),s*.19,0,1.44,1.57,0,s*.25);p(new T.ConeGeometry(.026,.18,s>0?4:6),of(s,'#d8f6ff','#ffc65a'),s*.255,0,1.3,1.57,0,s*-.55)}},
  extra({g,spin,neck,spine,hip,skirt,eR,eL,held,dress,o,S,legs}){
    const add=(to,geo,mt,shadow=true)=>{const x=new T.Mesh(geo,mt);x.castShadow=shadow;x.receiveShadow=false;to.add(x);return x},offH={value:V()},offR={value:V()},offT={value:V()};
    {const x=add(neck,new T.SphereGeometry(.284,40,30).scale(.97,1,1).translate(0,.25,.033),new T.MeshLambertMaterial({color:SK,emissive:'#e0907a',emissiveIntensity:.16}));x.geometry.setAttribute('color',new T.Float32BufferAttribute(new Array(x.geometry.attributes.position.count*3).fill(.8),3))}
    const FG=new T.SphereGeometry(.29,40,30,PI/2-.85,1.7,.95,1.35).scale(.97,1,1).translate(0,.25,.033),off={transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4};
    add(neck,FG,new T.MeshLambertMaterial({map:faceTex(),...off,emissive:'#ffffff',emissiveMap:faceTex(),emissiveIntensity:.3}),false);const EM=new T.MeshBasicMaterial({map:eyesTex(),...off,polygonOffsetFactor:-3,blending:T.AdditiveBlending});add(neck,FG,EM,false).renderOrder=3;
    // hair: gold, down to the hips, and each side ends in what that side is made of
    {const L=[],e=s=>s>0?'#4fc0ff':'#ff4a12';for(const s of[-1,1]){const E=e(s);
        L.push([[[s*.02,.56,.17],[s*.11,.53,.27],[s*.21,.4,.285],[s*.275,.22,.2],[s*.27,.06,.19]],.06,.4,0,.2,HAIR,'#f8dc92'],[[[s*.03,.57,.17],[s*.07,.53,.295],[s*.12,.43,.325],[s*.135,.345,.32]],.04,.4,0,.08,'#f4d484','#ffe9ae'],[[[s*.1,.55,.1],[s*.27,.44,.16],[s*.33,.2,.14],[s*.29,-.05,.2],[s*.34,-.3,.22],[s*.28,-.55,.24]],.068,.45,0,.8,HAIR,E],[[[s*.1,.55,.05],[s*.3,.42,.08],[s*.37,.12,.05],[s*.34,-.18,.1],[s*.4,-.46,.1],[s*.35,-.74,.12]],.07,.45,0,1,HAIR,E])}
      L.push([[[0,.57,.17],[-.03,.54,.3],[.02,.46,.335],[.0,.385,.34]],.034,.4,0,.08,'#f4d484','#ffe9ae']);
      for(let i=0;i<13;i++){const a=(i-6)*.225,x=Math.sin(a),z=-Math.cos(a)*(1+.12*(i%2)),q=(i*7%4)*.07,E=i===6?'#ffe2a0':e(x);L.push([[[x*.12,.54,-.05+z*.16],[x*.32,.33,-.05+z*.31],[x*.35,.02,-.07+z*.35],[x*.42+.05*((i*5%3)-1),-.22,-.13+z*.35],[x*.34-.05*((i*5%3)-1),-.44-q,-.13+z*.33],[x*.47+.05*((i*5%3)-1),-.66-q,-.24+z*.4]],.062+.02*(i*3%4)/3,.42,0,1.05,i%3?HAIR:'#f4d484',E])}
      add(neck,locks(L),soft({vertexColors:true},offH,'vec3(.42,.3,.14)','float g=.5+.5*sin(vp.x*52.+vp.z*31.+sin(vp.y*7.)*1.4);outgoingLight*=.66+.34*g;outgoingLight+=vec3(.16,.12,.05)*smoothstep(.09,.0,abs(vp.y-.34+.02*sin(vp.x*23.)));outgoingLight+=diffuseColor.rgb*diffuseColor.rgb*smoothstep(.4,.95,vs)*.95;'))}
    const robe=soft({map:silk(),emissive:'#ffffff',emissiveMap:silk(),emissiveIntensity:.42},offR,'vec3(.34,.3,.34)'),hatM=soft({map:silk(),emissive:'#ffffff',emissiveMap:silk(),emissiveIntensity:.42},offT,'vec3(.12,.09,.12)');
    // the gown: open in front, long behind
    add(skirt,lay(sheet(72,12,(u,v)=>{const a=.34+u*(2*PI-.68),e=Math.min(u,1-u),b=.5-.5*Math.cos(a),r=.205+(.24+.12*b)*Math.pow(v,1.15)+.03*v*Math.sin(a*8)+.05*v*smooth(e*9);return ring(a,r,.06-(.6+.1*b)*v)},(u,v)=>v*(.9+.3*Math.sin(u*PI)))),robe);
    // a short cape round the shoulders, and sleeves like bells
    add(spine,lay(sheet(48,5,(u,v)=>{const a=.42+u*(2*PI-.84),r=.13+.2*Math.pow(v,.75);return V(Math.sin(a)*r*1.12,.515-.17*v*v-.03*v,Math.cos(a)*r*.86)},(u,v)=>v*.25)),robe);
    for(const[e,s]of[[eR,-1],[eL,1]])add(e,lay(sheet(28,8,(u,v)=>{const a=u*2*PI,k=Math.pow(v,1.5),z=Math.cos(a),d=z>0?.075+.05*k:.075+.25*k;return V(Math.sin(a)*(.075+.085*k),.06-.24*v-(z<0?.14*k*-z:0),z*d)},(u,v)=>v*(.35+.4*(Math.cos(u*2*PI)<0?1:0))),s>0?.04:.54,.42),robe);
    /* the hat: a wide brim, a long crooked point that swings after her */
    const hat=new T.Group;hat.position.set(0,.5,-.02);hat.rotation.set(-.2,0,.05);neck.add(hat);
    add(hat,lay(sheet(60,5,(u,v)=>{const a=u*2*PI,r=.26+(.36+.05*Math.sin(a*2+.6))*v;return V(Math.sin(a)*r,.01+.07*v*v*Math.cos(a*2)-.07*v*v+.018*Math.sin(a*5)*v,Math.cos(a)*r*.98)},()=>0),0,1,.12,.52),hatM);
    add(hat,lay(sheet(36,16,(u,v)=>{const a=u*2*PI,r=(.285*Math.pow(1-v,.85)+.006)*(1+.07*Math.sin(v*19)*(1-v)),k=v*v;return V(Math.sin(a)*r+.13*Math.sin(v*2.6)*v,.78*v-.3*k*v,Math.cos(a)*r-.62*k*v)},(u,v)=>v*v),0,1,.05,.8),hatM);
    // what glows by itself, poured into one shape: [geometry, colour, x, y, z, turn x, y, z]
    const lamps=(to,l)=>{const P=[],C=[];for(const[g0,k,x,y,z,a=0,b=0,d=0]of l){const g=g0.index?g0.toNonIndexed():g0;g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(a,b,d)).setPosition(x,y,z));const p=g.attributes.position.array;P.push(...p);for(let i=0;i<p.length;i+=3)C.push(...k)}const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));return add(to,g,new T.MeshBasicMaterial({vertexColors:true}),false)};
    {const E=[],q=[[new T.OctahedronGeometry(.036),[2.4,2,1.4],0,.06,.31]];for(let i=0;i<60;i++){const a=i/60*2*PI,r=.62+.05*Math.sin(a*2+.6);E.push(V(Math.sin(a)*r,.01+.07*Math.cos(a*2)-.07+.018*Math.sin(a*5),Math.cos(a)*r*.98))}
      dress(hat,(p,m)=>{p(new T.TubeGeometry(new T.CatmullRomCurve3(E,true),80,.014,5,true),GD);p(tor(.288,.026,34).rotateX(PI/2).scale(1,1.6,1),GD,0,.045,0);p(tor(.066,.016,18),GD,0,.06,.3,-.25)});
      for(let i=0;i<3;i++)for(const s of[1,-1])q.push([new T.ConeGeometry(.032,.26-.05*i,s>0?4:6),s>0?[.45,1.15,1.7]:[1.9,.62-.12*i,.08],s*(.25+.035*i),.15-.02*i,.12-.07*i,-.2-.2*i,0,s*(-.45-.28*i)]);lamps(hat,q)}
    // earrings, one of each
    lamps(neck,[-1,1].map(s=>[new T.OctahedronGeometry(.026).scale(.7,1.7,.7),s>0?[.7,1.9,3]:[3,1.1,.2],s*.29,.12,.09]));
    /* what turns inside the ring of the staff, and the two that float beside her */
    const iceM=new T.ShaderMaterial({uniforms:{h:{value:0}},vertexShader:'varying vec3 w,o;void main(){o=position;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:'varying vec3 w,o;uniform float h;'+SKIN+'void main(){gl_FragColor=vec4(ice(o*4.,face3(w),normalize(cameraPosition-w))*(1.35+h)+vec3(.05,.2,.32)*(1.+h),1.);}'}),
      fire=(k)=>new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{t:wind,k:{value:k},h:{value:0}},vertexShader:'varying vec2 q;uniform float k,h;void main(){q=position.xy;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);c.xy+=(position.xy*vec2(.62,1.)+vec2(0.,.28))*k*(1.+.35*h);gl_Position=projectionMatrix*c;}',fragmentShader:'varying vec2 q;uniform float t,h;'+NOISE+`void main(){float y=q.y*.5+.5,n=ns(vec3(q.x*2.4,y*2.6-t*2.8,3.))*.6+ns(vec3(q.x*5.5,y*5.-t*5.5,8.))*.4,r=length(vec2(q.x,(y-.3)*2.2)),d=max(.62-r,(1.-y)*.75*smoothstep(.0,.35,y)-abs(q.x+(n-.5)*y*1.2))-(n-.45)*.5*y;if(d<0.)discard;float g=smoothstep(0.,.42,d);vec3 c=mix(vec3(.7,.07,.01),vec3(1.7,.5,.05),smoothstep(0.,.4,g));c=mix(c,vec3(2.5,1.6,.55),smoothstep(.45,1.,g));float a=smoothstep(0.,.05,d);gl_FragColor=vec4(c*a*(1.+.5*h),a*.8);}`}),
      QD=new T.PlaneGeometry(2,2),oct=(r,h)=>{const a=new T.CylinderGeometry(r,r,h*.5,6,1,true),b=new T.ConeGeometry(r,h*.45,6,1,true).translate(0,h*.475,0),d=new T.ConeGeometry(r,h*.45,6,1,true).rotateX(PI).translate(0,-h*.475,0),P=[];for(const x of[a,b,d])P.push(...x.toNonIndexed().attributes.position.array);const q=new T.BufferGeometry;q.setAttribute('position',new T.Float32BufferAttribute(P,3));return q};
    const hub=new T.Group;hub.position.z=1.24;held.add(hub);const gi=add(hub,oct(.05,.17),iceM,false),fm=fire(.11),gf=add(hub,QD,fm,false);gi.position.x=.075;gf.position.x=-.075;gf.renderOrder=5;
    const pet=new T.Group;S.add(pet);const pi=(()=>{const P=[...oct(.1,.36).attributes.position.array];for(let i=0;i<4;i++){const a=i*1.57;P.push(...oct(.028,.12).rotateX(a).rotateZ(a*.7+.3).translate(Math.cos(a)*.2,.1*Math.sin(a*1.3+i),Math.sin(a)*.2).attributes.position.array)}const q=new T.BufferGeometry;q.setAttribute('position',new T.Float32BufferAttribute(P,3));return add(pet,q,iceM,false)})(),pm=fire(.2),pf=add(pet,QD,pm,false);pf.renderOrder=5;
    /* the sign behind her: half a snowflake, half a sun; it opens when she works */
    const su={k:{value:0},t:wind,a:{value:1},b:{value:1}},sign=add(spine,new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:su,vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 q;uniform float k,t,a,b;'+`float li(float d,float w){return smoothstep(w,w*.3,abs(d));}void main(){float r=length(q);if(r>1.)discard;float s=step(0.,q.x),A=atan(q.y,q.x),g=li(r-.95,.022)+li(r-.88,.009)+li(r-.42,.012);
      if(s>.5){float c=mod(A+.5236,1.0472)-.5236;vec2 p=r*vec2(cos(c),abs(sin(c)));g+=smoothstep(.026,.01,p.y)*step(r,.86);for(int i=0;i<4;i++){float o=.24+.16*float(i),l=.3-.055*float(i);vec2 d=p-vec2(o,0.);float e=dot(d,vec2(.5,.866));g+=smoothstep(.022,.008,abs(dot(d,vec2(.866,-.5))))*step(0.,e)*step(e,l*.72);}}
      else{float c=mod(A+t*.25,.5236)-.2618,y=(r-.46)/.38;g+=smoothstep(.022,.0,abs(abs(c)*r-.1*(1.-y)))*step(0.,y)*step(y,1.);c=mod(A-t*.4,.7854)-.3927;g+=smoothstep(.018,.004,abs(r*cos(c)-.3))*step(r,.38);}
      vec3 c=s>.5?vec3(.3,.95,1.6)*a:vec3(1.8,.55,.07)*b;gl_FragColor=vec4((c*(min(1.2,g)+.1*exp(-r*2.))+vec3(1.3,1.1,.8)*li(q.x,.012))*step(1.-r,k*1.1)*k*.85,1.);}`}),false);sign.position.set(0,.5,-.42);sign.renderOrder=2;
    /* under her feet: frost on one side, embers on the other */
    const fu={k:{value:0},t:wind},rug=add(g,new T.PlaneGeometry(2.3,2.3).rotateX(-PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:fu,vertexShader:'varying vec2 q;void main(){q=position.xz/1.15;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 q;uniform float k,t;'+NOISE+`void main(){float r=length(q);if(r>1.)discard;vec3 p=vec3(q*3.6,1.);float n=ns(p*1.3)*.6+ns(p*3.)*.4,e=smoothstep(1.,.25,r+(n-.5)*.7);vec3 c=q.x>0.?vec3(.16,.42,.62)*(smoothstep(.05,0.,abs(ns(p*1.7)-.5))+.4*smoothstep(.04,0.,abs(ns(p*4.)-.5))+.12):vec3(.95,.24,.03)*(smoothstep(.09,.0,abs(ns(p*1.5+vec3(0.,0.,t*.25))-.5))*(.4+n)+.08);gl_FragColor=vec4(c*e*k,1.);}`}),false);rug.position.y=.035;
    const was=V(),vel=V(),dv=V(),Qi=new T.Quaternion,A=V(),B=V(),HI=V(),HF=V();let first=true,lift=0,fly=0,busy=0,turn=0,ki=1,kf=1,next=0;
    const lag=(node,k,r)=>{A.copy(vel).multiplyScalar(-k);A.y-=.02;if(A.length()>r)A.setLength(r);node.getWorldQuaternion(Qi).invert();return A.applyQuaternion(Qi)};
    return(dt,now,fx,name)=>{wind.value=now;const jump=first||g.position.distanceTo(was)>2.5;if(jump){first=false;was.copy(g.position);vel.set(0,0,0)}if(dt>0){dv.copy(g.position).sub(was).divideScalar(dt);if(dv.length()>14)dv.setLength(14);vel.lerp(dv,1-Math.exp(-dt*9));was.copy(g.position)}
      const E=1-Math.exp(-dt*7),well=!o.wrap&&!o.dizzy,calm=clips[name]&&name!=='brace'&&name!=='stake'&&well||well&&/^(walk|ask|think|cheer)$/.test(name),sp=Math.hypot(vel.x,vel.z),going=sp>1.2&&well&&!o.carry&&/^(guard|walk|ask)$/.test(name);
      lift+=((calm?1:0)-lift)*E;fly+=((going?1:0)-fly)*E;spin.position.y+=lift*(.09+.03*Math.sin(now*1.6))+fly*.12;
      if(fly>.02){// she does not walk; the floor goes by
        const l=legs;for(const[n,v]of[[l.tL,.28],[l.kL,.35],[l.fL,.45],[l.tR,.12],[l.kR,.55],[l.fR,.5]])n.rotation.x=mix(n.rotation.x,v,fly);hip.position.y=mix(hip.position.y,.6,fly);spine.rotation.x=mix(spine.rotation.x,.2,fly);
        if(fx&&dt>0&&fly>.4)for(const s of[-1,1])if(R()<.6)fx.emit(g.localToWorld(A.set(s*(.12+R()*.25),.08,-.15-R()*.3)),V(rr(.3),.2+R()*.5,rr(.3)),s>0?'star':'ember',.12,.02,.6,{soft:true})}
      offH.value.lerp(lag(neck,.075,.55),1-Math.exp(-dt*12));offR.value.lerp(lag(skirt,.04,.28),1-Math.exp(-dt*12));offT.value.lerp(lag(neck,.05,.3),1-Math.exp(-dt*7));
      // the side in use grows bright, the other one waits
      const n=/^p(\d)/.exec(o.lent||''),sd=n?SIDE[+n[1]]:0,seen=o.hide<.5&&well;busy+=((n?1:0)-busy)*E;ki+=((n&&sd<0?.35:n?1.5:1)-ki)*E;kf+=((n&&sd>0?.35:n?1.5:1)-kf)*E;
      su.k.value+=((n&&seen&&name!=='flung'?1:0)-su.k.value)*(1-Math.exp(-dt*6));su.a.value=ki;su.b.value=kf;sign.visible=su.k.value>.03;sign.scale.setScalar(.7+.3*su.k.value);fu.k.value+=((seen&&lift>.5?.75+.6*busy:0)-fu.k.value)*E;rug.visible=fu.k.value>.03;rug.position.y=.035-(g.position.y-was.y);
      EM.color.setScalar(.1+busy*1.3);iceM.uniforms.h.value=Math.max(0,ki-1);fm.uniforms.h.value=pm.uniforms.h.value=Math.max(0,kf-1);
      hub.rotation.z=now*(1.6+5*busy);gi.rotation.y=now*2;gi.scale.setScalar(.7+.5*ki);gf.scale.setScalar(1);
      // her company: ice on her left, fire on her right; they come closer to look when she works
      const r=.74+.12*busy;HI.set(r,1.2+.07*Math.sin(now*1.7),-.12);HF.set(-r,1.2+.07*Math.sin(now*1.7+2),-.12);pet.visible=seen&&!o.carry;
      for(const[x,at]of[[pi,HI],[pf,HF]]){g.localToWorld(at);jump?x.position.copy(at):x.position.lerp(at,1-Math.exp(-dt*7))}pi.rotation.set(.15*Math.sin(now),now*1.3,.12);pi.scale.setScalar(.75+.35*ki);pm.uniforms.k.value=.13+.07*kf;
      if(fx&&dt>0&&seen&&(next-=dt)<0){next=n?.035:.13;if(sd>=0&&(n||R()<.5)){fx.emit(A.copy(n?held.localToWorld(B.set(rr(.15),rr(.15),1.24)):pi.position).add(V(rr(.12),rr(.12),rr(.12))),V(rr(.2),-.25,rr(.2)),'star',.09,.02,.8,{soft:true})}if(sd<=0&&(n||R()<.5))fx.emit(A.copy(n?held.localToWorld(B.set(rr(.15),rr(.15),1.24)):pf.position).add(V(rr(.08),rr(.08),rr(.08))),V(rr(.2),.7,rr(.2)),'ember',.09,.02,.6,{soft:true})}
      // in the big moments she turns a little, so that her face is seen
      const side=!o.clock||!well?0:/^(call|open|clash|draw|snap)$/.test(name)?1.15:name==='guard'?fly>.4?0:.85:/^(ward|stake)$/.test(name)?.7:/^(pour|bring|send)$/.test(name)?.35:0,yw=((-g.rotation.y+PI)%(2*PI)+2*PI)%(2*PI)-PI;turn+=(Math.max(-side,Math.min(side,yw))-turn)*(1-Math.exp(-dt*(side?7:16)));spin.rotation.y=turn}},
};

/* ---------------- the fight ---------------- */
function moves(X){
  const {fx,kit,room,key,FL,pile,after,at,bump,hit,look,slot,mood}=X,K=kit.blades,E=kit.elem,mon=()=>X.mon,sideOf=h=>Math.sign(h.x-room.at.x)||1,mid=k=>mon().chest().lerp(mon().head(),k),BIG=key==='bash'?1.18:1,BACK=key==='edit'||key==='web'?-1.2:-1.8;
  const calm=j=>()=>{j.h.lent='';look(j.h);j.h.play('guard')},on=(h,p)=>{h.lent='p'+p},toMon=h=>mon().head().sub(h.g.position).setY(0).normalize();
  const spray=(p,kind,n=14,v=4,s=.2)=>{for(let i=0;i<n;i++)fx.emit(p.clone().add(V(rr(.2),rr(.3),rr(.2))),V(rr(1),rr(1)+.3,rr(1)).normalize().multiplyScalar(v*(.4+R())),kind,s,.02,.35+R()*.45,{soft:true,drag:1.8})};
  const gather=(p,kind,t,n=24,r=1.8,gap=.02)=>{for(let i=0;i<n;i++)after(t+i*gap,()=>{const q=V(rr(1),rr(1),rr(1)).normalize().multiplyScalar(r*(.6+R()*.6)),o=p();fx.emit(o.clone().add(q),q.multiplyScalar(-2.4).add(V(-q.z*.5,0,q.x*.5)),kind,.18,.02,.42,{soft:true})})};
  const steam=(p,n,r=1,up=2)=>{for(let i=0;i<n;i++){const a=R()*6.28,q=r*Math.sqrt(R());fx.emit(p.clone().add(V(Math.cos(a)*q,rr(.4),Math.sin(a)*q*.7)),V(Math.cos(a)*2.6,up*(.4+R()),Math.sin(a)*1.8),'foam',.4,1.3+R(),.7+R()*.6,{drag:2,hot:.3})}};
  const circle=(r,n,f)=>{for(let i=0;i<n;i++){const a=(i+.5)/n*2*PI+rr(.12);f(V(Math.cos(a),0,Math.sin(a)),r*(.92+R()*.16),i)}};

  // seven spears hang round a snowflake; one after the other they go in; the monster is a block of ice; she snaps her fingers
  const lances=(j,t)=>{const h=j.h,S=[],N=7,mt=()=>h.g.position.clone().add(V(0,1.75,0)).addScaledVector(toMon(h),-.55);
    after(t,()=>{on(h,0);look(h);h.play('draw');mood.dim(.45);const d=toMon(h);E.sign(mt(),1.5,0,1.75,d.clone().add(V(0,.05,.9)));fx.ring(at(h.g.position,.06),2.6,COLD)});gather(()=>mt(),'magic',t,24,2,.02);
    for(let i=0;i<N;i++)after(t+.14+i*.055,()=>{const a=(i/(N-1)-.5)*3.5,d=toMon(h),x=V(-d.z,0,d.x),m=i===3;S.push(E.spear(()=>mt().addScaledVector(d,.35).addScaledVector(x,Math.sin(a)*1.35).add(V(0,Math.cos(a)*1.15+.05*Math.sin(i*2+a),0)),()=>mid(.35+.25*Math.sin(i*2.4)),m?1.5:1.05))});
    after(t+.8,()=>h.play('send'));[0,6,1,5,2,4,3].forEach((q,n)=>after(t+.88+n*.075,()=>{const last=n===6;h.cut();S[q]&&S[q].go(last?.16:.17,p=>{hit(p,last?.5:.16,COLD);spray(p,'magic',last?22:9,5,.18);const c=mid(.2),d=p.clone().sub(c).add(V(rr(1),rr(.6)+.4,.9)).normalize();for(let k=0;k<(last?4:2);k++)E.crystals.add(c.clone().addScaledVector(d,.3).add(V(rr(.35),rr(.3),rr(.2))),d.clone().add(V(rr(.7),rr(.7),rr(.5))),(last?1.2:.85)*BIG,.15,{tag:'ice',life:4})})}));
    after(t+1.56,()=>{const c=mid(.25);E.block.show(c,1.75*BIG,1.95*BIG);mood.still(1);mood.hush(.35);fx.ring(c,4,COLD);fx.ring(at(room.at,pile+.06),5,COLD);bump(.2);circle(1.9*BIG,9,(d,r,i)=>E.crystals.add(at(room.at,pile*.55).addScaledVector(d,r),d.clone().multiplyScalar(.35).add(V(0,1,0)),(.7+R()*.7)*BIG,.2,{delay:i*.012,tag:'ice',life:4}))});
    after(t+1.72,()=>h.play('snap'));after(t+2.16,()=>{E.block.crack(1);bump(.12)});
    after(t+2.32,()=>{mood.hush(0);mood.still(0);const p=mid(.25);E.block.off();E.crystals.smash('ice');K.shards(p,[.45,.95,1.35],{size:.26,v:9,floor:FL+pile*.6,r:1.2,life:1.6});K.shards(p,[.2,.5,.9],{size:.18,v:12,floor:FL+pile*.6,r:.8,life:1.4});K.boom(p,2.6*BIG,[.5,1.3,2],[.06,.28,.7],.5);hit(p,.95,COLD);mon().act('reel',1.1);fx.ring(p,4.6,COLD);spray(p,'star',46,9,.24);mood.shake(.6);mood.flash(.16);bump(.5,.06);mood.dim(0)});
    after(t+2.65,calm(j));return 2.95};

  // a sun drawn in the air above; it opens, and what falls out of it is still burning
  const meteors=(j,t)=>{const h=j.h,s=sideOf(slot(j)),TOP=6.4*BIG,src=()=>at(room.at,TOP).add(V(s*1.6,0,BACK*.5));
    after(t,()=>{on(h,1);look(h);h.play('call');mood.dim(.5);mood.wide(1.15);E.sign(src(),2.6*BIG,1,2.75,V(-s*.2,-.55,1));fx.ring(src(),5,HOT)});gather(()=>h.tip(),'ember',t,26,1.8,.02);after(t+.4,()=>mon().act('snarl',.6));
    const fall=(q,size,dur,x,big)=>after(t+q,()=>{E.meteor(src().add(V(x,.8,0)),()=>at(room.at,pile+.7).add(V(big?0:-s*x*.45,0,big?.1:.6)),size,dur,p=>{const g=at(p,pile*.6+.06);hit(big?mid(.1):p,big?1.05:.38,HOT);K.boom(p,(big?3.1:1.7)*BIG,[2.6,.95,.16],[1.0,.12,.015],big?.7:.5);if(big){K.rift(at(room.at,.07),6.6,[3.2,.95,.12]);K.shards(p,[.5,.16,.05],{size:.26,v:10,floor:FL+pile*.5,r:.9,life:1.5});mon().act('reel',1.2)}fx.ring(at(p,.1),big?7.5:3.6,HOT);fx.chips(g,big?16:7);fx.dust(at(p),big?20:8,.8);spray(p,'fire',big?44:16,big?9:6,.3);mood.shake(big?1.1:.4);bump(big?.9:.35,big?.08:.03);if(big)mood.flash(.24);
        circle(big?2.3*BIG:.9,big?11:4,(d,r)=>{E.flame(at(p,.02).addScaledVector(d,r),big?.95+R()*.5:.6,{life:1.2+R()*.7,delay:R()*.1})});if(big)circle(1.7*BIG,9,(d,r,i)=>E.crystals.add(at(room.at,pile*.4).addScaledVector(d,r),d.clone().multiplyScalar(.75).add(V(0,1,0)),(.7+R()*.8)*BIG,.24,{hot:1,delay:i*.01,life:1.1,tag:'lava'}))})});
    fall(.62,.42,.34,1.5);fall(.92,.42,.34,-1.3);fall(1.2,.5,.34,.8);after(t+1.45,()=>{h.play('bring')});fall(1.55,1.15*BIG,.42,0,true);for(let i=0;i<8;i++)after(t+1.3+i*.07,()=>bump(.05+i*.02));
    after(t+2.5,()=>{mood.dim(0);mood.wide(0)});after(t+2.75,calm(j));return 3.05};

  // both at once, wound round each other: where they meet there is nothing left but steam
  const twine=(j,t)=>{const h=j.h;after(t,()=>{on(h,2);look(h);h.play('pour');mood.dim(.6);mood.wide(.4)});gather(()=>h.tip(),'magic',t,14,1.7,.02);gather(()=>h.tip(),'ember',t+.01,14,1.7,.02);
    after(t+.36,()=>{const a=h.tip(),d=mid(.35).sub(a).normalize();E.sign(a.clone().addScaledVector(d,.2),1.05,0,1.45,d);E.rope(()=>h.tip(),()=>mid(.35),1.25*BIG,1.42,.13,Math.max(7,a.distanceTo(mid(.35))*2.3));circle(2.1*BIG,16,(q,r,i)=>{if(q.z>.25)return;const p=at(room.at,pile*.4).addScaledVector(q,r);if(q.x*-sideOf(slot(j))>0)E.crystals.add(p,q.clone().multiplyScalar(.3).add(V(0,1,0)),(.9+R()*.9)*(q.z>.3?.6:1),.22,{delay:.2+i*.05,tag:'ice',life:4});else E.flame(p,(.6+R()*.4)*(q.z>.3?.7:1.2),{delay:.2+i*.05,life:1.4-i*.05})});bump(.3,.04);mood.shake(.3);mon().act('bound',1.3)});
    for(let i=0;i<10;i++)after(t+.5+i*.115,()=>{const p=mid(.35).add(V(rr(.4),rr(.4),.4));hit(p,.09,i%2?HOT:COLD);bump(.1+.015*i);spray(p,i%2?'fire':'magic',10,6,.24);if(i%3===1)steam(p,2,.4,1.5)});
    for(const[k,q]of[[0,.75],[1,1.1],[2,1.4]])after(t+q,()=>fx.ring(mid(.35),2+k*.9,k%2?COLD:HOT));
    after(t+1.78,()=>{const p=mid(.3);mood.still(0);E.crystals.smash('ice');K.boom(p,3.1*BIG,[1.0,.85,.9],[.36,.2,.3],.6);K.boom(p.clone().add(V(.7,.2,.3)),2.5*BIG,[2.6,.95,.16],[1,.12,.015],.5);K.shards(p,[.45,.95,1.35],{size:.2,v:9,floor:FL+pile*.6,r:1,life:1.3});K.boom(p.clone().add(V(-.7,-.1,.3)),2.5*BIG,[.5,1.3,2],[.06,.28,.7],.5);hit(p,1.0,'#eef4ff');mon().act('reel',1.1);steam(p,22,1.2,2.6);spray(p,'fire',22,9,.28);spray(p,'magic',22,9,.28);fx.ring(p,5,HOT);fx.ring(p,3.6,COLD);fx.ring(at(room.at,pile+.06),6,'#eef4ff');mood.flash(.2);mood.shake(.9);bump(.6,.07);h.play('send')});
    after(t+2.2,()=>{mood.dim(0);mood.wide(0)});after(t+2.45,calm(j));return 2.75};

  return{
    hue:COLD,dust:'magic',fail:'send',
    // v: 0 the spears, 1 the meteors, 2 both; in a real fight they take turns
    attack(j,t,v){const h=j.h,n=j.next?v:(h.turn7=(h.turn7??-1)+1);return(t>.6&&!j.next?twine:[lances,meteors,twine][n%3])(j,t)},
    // a wall of ice grows out of the floor; when it has held, it melts, and fire comes through where it stood
    cover(j,t,len,lob){const h=j.h;let d,q;after(t-.05,()=>{on(h,3);h.look(mon().head());h.play('ward');mood.dim(.35);d=toMon(h);const x=V(-d.z,0,d.x),g=h.g.position;q=g.clone().addScaledVector(d,1.0).add(V(0,.95,0));j.wall=q.clone();j.wall.r=1.5;fx.ring(at(g,.06),3,COLD);bump(.2);
        for(let i=-4;i<=4;i++)for(const b of[0,1]){if(b&&i===4)continue;const a=(i+b*.5)*.27,p=g.clone().addScaledVector(d,Math.cos(a)*(1.22-b*.2)).addScaledVector(x,Math.sin(a)*1.5);E.crystals.add(at(p,-.05),d.clone().multiplyScalar(.12+.08*b).addScaledVector(x,Math.sin(a)*.3).add(V(0,1,0)),(b?.95:1.75)*(1-.05*i*i*(b?.6:1))*(.9+R()*.2),b?.17:.25,{delay:Math.abs(i)*.035,tag:'wall',life:len+1.6})}});
      for(let k=.35;k<len+.25;k+=.1)after(t+k,()=>{if(!j.wall)return;const a=k*9;fx.emit(j.wall.clone().add(V(Math.cos(a)*1.1,rr(.8),Math.sin(a)*.3)),V(rr(2),1.5,rr(2)),R()<.5?'star':'magic',.2,.03,.4,{soft:true});if(k%.4<.1){fx.ring(j.wall.clone(),1.7,COLD);bump(.06)}});
      after(t+len+.25,()=>{j.wall=null;h.lent='p1';h.look(mon().head());h.play(lob?'snap':'send');E.crystals.smash('wall');K.shards(q,[.4,.9,1.3],{size:.16,v:6,floor:h.g.position.y,r:1,life:1.1});steam(q,8,.8,2)});
      if(!lob){after(t+len+.3,()=>{E.sign(q.clone().addScaledVector(d,.1).add(V(0,.35,0)),1.15,1,.8,d);for(let i=0;i<4;i++)E.flame(at(h.g.position,.02).addScaledVector(d,.9).add(V(-d.z*(i-1.5)*.6,0,d.x*(i-1.5)*.6)),.7,{life:.9,delay:i*.03})});
        after(t+len+.42,()=>E.meteor(q.clone().add(V(0,.35,0)),()=>mid(.4),.55,.3,p=>{hit(p,.75,HOT);K.boom(p,1.9,[2.6,.95,.16],[1,.12,.015],.5);spray(p,'fire',26,7,.26);mon().act('reel',.8);bump(.4,.04);fx.ring(p,2.8,HOT)}))}
      after(t+len+(lob?.6:.85),()=>mood.dim(0));after(t+len+1.05,()=>h.lent!=='p2'&&calm(j)())},
    // she comes apart into snow and sparks, and is somewhere else
    dodge(j,t,to){const h=j.h,cloud=p=>{for(let i=0;i<34;i++){const c=i%2;fx.emit(p.clone().add(V(rr(.4),R()*1.6,rr(.35))),V(rr(1.6),c?-.2:1.3,rr(1.6)),c?'star':'ember',.18,.02,.5+R()*.3,{soft:true})}};after(t,()=>{cloud(h.g.position);h.hide=1;h.go(to,.22)});after(t+.27,()=>{h.hide=0;h.play('guard');cloud(h.g.position);fx.ring(at(to,.05),1.6,COLD);fx.ring(at(to,.07),1.1,HOT);circle(.7,5,(d,r,i)=>E.crystals.add(at(to).addScaledVector(d,r),d.clone().multiplyScalar(.6).add(V(0,1,0)),.4,.09,{life:.7,delay:i*.01,tag:'step'}))});after(t+.5,calm(j))},
    counter(j,t){const h=j.h;let S;after(t,()=>{on(h,2);look(h);h.play('call');const p=mon().head().add(V(0,1.9,.2));E.sign(p,1.5,0,.9,V(0,-1,.5));S=E.spear(()=>mon().head().add(V(0,1.9,.3)),()=>mon().head(),2.2)});after(t+.34,()=>{h.play('bring');S&&S.go(.14,p=>{hit(p,.95,COLD);K.shards(p,[.45,.95,1.35],{size:.17,v:8,floor:FL+pile*.6,r:.6,life:1.1});K.boom(p,1.9,[2.6,.95,.16],[1,.12,.015],.5);spray(p,'magic',22,7);spray(p,'fire',16,7,.26);fx.ring(p,3.2,COLD);bump(.4,.05);mon().act('reel',.9)})});after(t+1.0,()=>h.go(slot(j),.45,'io',.25));after(t+1.45,calm(j))},
    // Absolute zero. The frost runs out from under the staff until there is no more floor; then nothing moves at all
    gate(j){const h=j.h,c0=at(room.at,pile*.45);look(h);on(h,4);h.play('stake');mood.dim(.62);mood.wide(.9);gather(()=>h.tip(),'star',0,16,2,.02);
      after(.38,()=>{const a=h.g.position.clone();bump(.45,.05);mood.shake(.4);fx.ring(at(a,.06),4,COLD);E.field.show(at(room.at,.07),6.2,1,1);for(let i=0;i<8;i++)after(.4-.38+i*.035,()=>{const q=at(a.clone().lerp(room.at,(i+1)/9),.02);for(const s of[-1,1])E.crystals.add(q.clone().add(V(rr(.3),0,s*.25+rr(.1))),V(rr(.5),1,s*.5),.4+i*.07,.1+.01*i,{tag:'field',life:5});spray(q,'magic',4,3)})});
      // the big ones: out of the floor all round it, leaning in
      after(.78,()=>{mon().act('bound',1.2);circle(2.55*BIG,12,(d,r,i)=>E.crystals.add(at(room.at).addScaledVector(d,r).add(V(0,-.1,0)),V(-d.x*.42,1,-d.z*.42),(d.z>.3?1.35:2.9+R()*1.1)*BIG,(d.z>.3?.26:.42)*BIG,{delay:i*.028,tag:'field',life:5}));circle(3.6*BIG,16,(d,r,i)=>E.crystals.add(at(room.at).addScaledVector(d,r),d.clone().multiplyScalar(.6).add(V(0,1,0)),(.5+R()*.9)*(d.z>.3?.7:1.2),.17,{delay:.1+i*.018,tag:'field',life:5}))});for(let i=0;i<9;i++)after(.8+i*.045,()=>{bump(.16);fx.chips(at(room.at,.2).add(V(rr(2.4),0,rr(1.6))),2)});
      after(1.32,()=>{const c=mid(.2);E.block.show(c,2.0*BIG,2.25*BIG);mood.still(1);mood.hush(.5);hit(c,.35,COLD);fx.ring(c,5.5,COLD);fx.ring(at(room.at,.1),8,'#eef4ff')});
      for(let i=0;i<26;i++)after(1.4+i*.045,()=>fx.emit(at(room.at,3.4+R()*2).add(V(rr(4),0,rr(2.6))),V(rr(.2),-.9,rr(.2)),'star',.12,.04,1.4,{soft:true}));
      // she has already turned round
      after(1.75,()=>{h.look(h.g.position.clone().sub(toMon(h)).add(V(0,0,1.2)));h.play('snap')});after(2.35,()=>{E.block.crack(1);bump(.15);mood.hush(.85)});
      after(2.62,()=>{const p=mid(.2);mood.hush(0);mood.still(0);E.block.off();E.crystals.smash('field');E.field.off();for(const[q,v,z]of[[[.5,1.05,1.5],11,.3],[[.2,.55,1.0],14,.2],[[.8,1.2,1.5],8,.16]])K.shards(p,q,{size:z,v,floor:FL+pile*.5,r:1.8,life:1.9});K.boom(p,3.4*BIG,[.6,1.5,2.3],[.05,.3,.8],.65);hit(p,1.4,COLD);mon().act('reel',1.6);K.rift(at(room.at,.07),7.5,[.8,2.0,3.2]);fx.ring(at(room.at,.1),9,COLD);fx.ring(p,5,'#eef4ff');spray(p,'star',70,11,.3);spray(p,'magic',40,8,.3);steam(at(room.at,.6),16,2.2,1.6);mood.flash(.45);mood.shake(1.2);bump(1,.09);circle(2.4*BIG,8,(d,r)=>K&&fx.chips(at(room.at,.6).addScaledVector(d,r),2))});
      after(3.1,()=>mood.dim(0));after(3.35,()=>mood.wide(0));after(3.6,calm(j));return 3.9},
    /* The room is cut in two: a frozen half and a burning half. Out of the one comes a dragon, out of the other a phoenix; they go
       round the monster, climb, look at each other, and meet in the middle of it */
    win(j,{blow,home,last}){const h=j.h,s=sideOf(home),D0=.75,T1=D0+E.duel.dur,Q=-s,gx=q=>at(room.at,5.6*BIG).add(V(q*3.6*BIG,0,-1.6*BIG));on(h,5);h.play('open');mood.dim(.72);mood.wide(1.55);gather(()=>h.tip(),'magic',0,20,2.2,.03);gather(()=>h.tip(),'ember',.015,20,2.2,.03);
      after(.3,()=>{E.field.show(at(room.at,.07),6.6,Q,0);bump(.35,.04);mood.shake(.35);fx.ring(at(room.at,.1),8,COLD);fx.ring(at(room.at,.12),6,HOT);circle(3.1*BIG,22,(d,r,i)=>{const p=at(room.at).addScaledVector(d,r),front=d.z>.35;if(p.distanceTo(h.g.position)<1.35)return;if(d.x*Q>.12)E.crystals.add(p,d.clone().multiplyScalar(.5).add(V(0,1,0)),((front?.6:2.1)+R()*(front?.6:1.5))*BIG,front?.22:.42,{delay:i*.02,tag:'field',life:7});else if(d.x*Q<-.12){E.flame(p,(front?.55:1.0)+R()*.5,{delay:i*.02,life:T1+.2-i*.02});if(i%2)E.crystals.add(p.clone().addScaledVector(d,.35),d.clone().multiplyScalar(.7).add(V(0,1,0)),.5+R()*.5,.2,{hot:1,delay:i*.02,tag:'field',life:7})}})});
      after(.4,()=>{E.sign(gx(Q),2.1*BIG,0,1.5,V(-Q*.5,-.35,1));E.sign(gx(-Q),2.1*BIG,1,1.5,V(Q*.5,-.35,1))});after(D0,()=>{E.duel.show(at(room.at),FL,Q,()=>mid(.3),BIG);spray(gx(Q),'magic',40,6,.3);spray(gx(-Q),'fire',40,6,.34);bump(.4,.05);mood.flash(.12)});after(D0+.5,()=>mon().act('bound',2.8));
      for(let i=0;i<14;i++)after(D0+.3+i*.15,()=>bump(.05+.01*i));after(D0+2.3,()=>{mood.still(1);mood.hush(.45);bump(.3);fx.ring(at(room.at,4.8*BIG),6,'#eef4ff')});after(T1-.42,()=>{mood.hush(0);h.play('clash')});after(T1-.33,()=>mood.slow(.42));after(T1-.02,()=>mood.slow(1));
      after(T1,()=>{const p=mid(.3);mood.still(0);E.duel.off();K.boom(p,3.7*BIG,[1.7,1.5,1.6],[.5,.32,.5],.7);K.boom(p.clone().add(V(-Q*.8,.3,.3)),2.9*BIG,[2.8,1.0,.16],[1.1,.13,.015],.75);K.boom(p.clone().add(V(Q*.8,.1,.3)),2.9*BIG,[.55,1.4,2.2],[.05,.28,.8],.75);K.shards(p,[.5,1.05,1.5],{size:.28,v:12,floor:FL+pile*.5,r:1.2,life:1.9});K.shards(p,[.9,.26,.06],{size:.22,v:12,floor:FL+pile*.5,r:1.2,life:1.7});E.crystals.smash('field');blow(p,2,'#eef4ff',[2.6,2.4,2.8]);mood.shake(1.3);mood.flash(.6);K.rift(at(room.at,.08),8,[2.6,1.9,2.2]);
        fx.ring(at(room.at,.12),9,COLD);fx.ring(at(room.at,.5),7,HOT);fx.ring(p,5.5,'#eef4ff');spray(p,'fire',50,12,.36);spray(p,'magic',50,12,.32);spray(p,'star',30,9,.26);steam(p,20,1.6,3);fx.dust(at(room.at),24,1);fx.chips(at(room.at,.7),20)});
      for(let i=0;i<5;i++)after(T1+.12+i*.12,()=>bump(.4-i*.07));
      // the last feathers and the last snow come down together
      for(let i=0;i<34;i++)after(T1+.4+i*.04,()=>fx.emit(at(room.at,3.5+R()*2.5).add(V(rr(3.6),0,rr(2.2))),V(rr(.4),-1-R()*.6,rr(.4)),i%2?'star':'ember',.17,.04,1.5,{soft:true}));
      after(T1+.75,()=>{E.field.off();mood.dim(0)});after(T1+1.15,()=>mood.wide(0));after(T1+1.3,calm(j));return T1},
  }}
export const magus={figure,kit:elementsKit,moves};
