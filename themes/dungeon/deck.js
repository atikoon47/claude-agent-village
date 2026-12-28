/* A pack of cards. All fifty-two faces are drawn once on a canvas, the four that get big once more in a larger size, and one
   shader shows any of them, front and back. And the jack, the queen and the king, who can lean out of their cards. */
import * as T from 'three';
import { slab, cyl, sph, pourer } from './world.js';
const PI=Math.PI;
export const W=.713,cellOf=(suit,rank)=>suit*13+rank,BACK=52,HI={J:0,Q:1,K:2,A:3,back:4,none:5};   // suits: 0 spade, 1 heart, 2 club, 3 diamond; ranks: 0 ace ... 12 king
const RANK=['A','2','3','4','5','6','7','8','9','10','J','Q','K'],RED='#c41f2d',DARK='#1d1720',GOLD='#d59a2c',CREAM='#fff8ea';
/* ---------------- drawing ---------------- */
function pip(c,s,x,y,r,up=1){c.save();c.translate(x,y);c.scale(r*up,r*up);c.beginPath();
  if(s===3){c.moveTo(0,-1);c.quadraticCurveTo(.3,-.35,.74,0);c.quadraticCurveTo(.3,.35,0,1);c.quadraticCurveTo(-.3,.35,-.74,0);c.quadraticCurveTo(-.3,-.35,0,-1)}
  else if(s===1){c.moveTo(0,.95);c.bezierCurveTo(-.35,.5,-.95,.15,-.95,-.35);c.bezierCurveTo(-.95,-.95,-.2,-1.05,0,-.45);c.bezierCurveTo(.2,-1.05,.95,-.95,.95,-.35);c.bezierCurveTo(.95,.15,.35,.5,0,.95)}
  else if(s===0){c.moveTo(0,-1);c.bezierCurveTo(.3,-.5,.92,-.2,.92,.28);c.bezierCurveTo(.92,.8,.25,.8,.1,.4);c.quadraticCurveTo(.14,.8,.34,.98);c.lineTo(-.34,.98);c.quadraticCurveTo(-.14,.8,-.1,.4);c.bezierCurveTo(-.25,.8,-.92,.8,-.92,.28);c.bezierCurveTo(-.92,-.2,-.3,-.5,0,-1)}
  else{for(const[a,b]of[[0,-.5],[-.5,.2],[.5,.2]]){c.moveTo(a+.44,b);c.arc(a,b,.44,0,7)}c.moveTo(.08,0);c.quadraticCurveTo(.12,.8,.34,.98);c.lineTo(-.34,.98);c.quadraticCurveTo(-.12,.8,-.08,0);c.rect(-.2,-.3,.4,.5)}
  c.fill();c.restore()}
const L=.27,C=.5,Q=.73,SPOTS={2:[[C,.2],[C,.8]],3:[[C,.2],[C,.5],[C,.8]],4:[[L,.2],[Q,.2],[L,.8],[Q,.8]],5:[[L,.2],[Q,.2],[C,.5],[L,.8],[Q,.8]],6:[[L,.2],[Q,.2],[L,.5],[Q,.5],[L,.8],[Q,.8]],7:[[L,.2],[Q,.2],[C,.35],[L,.5],[Q,.5],[L,.8],[Q,.8]],8:[[L,.2],[Q,.2],[C,.35],[L,.5],[Q,.5],[C,.65],[L,.8],[Q,.8]],9:[[L,.2],[Q,.2],[L,.4],[Q,.4],[C,.5],[L,.6],[Q,.6],[L,.8],[Q,.8]],10:[[L,.2],[Q,.2],[C,.3],[L,.4],[Q,.4],[L,.6],[Q,.6],[C,.7],[L,.8],[Q,.8]]};
// half of a court card, for a box 1 wide and .72 high whose foot is the middle of the card
function court(c,r){const f=(col,...p)=>{c.fillStyle=col;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.fill()},o=(col,x,y,a,b=a)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,0,0,7);c.fill()},K=r===12,Qn=r===11;
  // sword, sabre or sceptre behind the shoulder
  c.save();c.translate(.8,.1);c.rotate(.16);if(Qn){f(GOLD,[-.012,-.6],[.012,-.6],[.012,.2],[-.012,.2]);c.fillStyle=RED;pip(c,1,0,-.62,.085)}else{f('#cfd6e2',[-.035,0],[-.035,-.62],[0,-.7],[.035,-.62],[.035,0]);f('#8d97ad',[0,0],[0,-.7],[.035,-.62],[.035,0]);f(GOLD,[-.1,-.02],[.1,-.02],[.1,.03],[-.1,.03])}c.restore();
  f(RED,[.02,.02],[.1,-.2],[.34,-.31],[.66,-.31],[.9,-.2],[.98,.02]);f('#8d1220',[.02,.02],[.1,-.2],[.26,-.27],[.22,.02]);f('#8d1220',[.98,.02],[.9,-.2],[.74,-.27],[.78,.02]);
  f(DARK,[.38,.02],[.42,-.31],[.58,-.31],[.62,.02]);for(let i=0;i<4;i++){c.fillStyle=GOLD;pip(c,3,.5,-.02-i*.075,.034)}for(const s of[-1,1])for(let i=0;i<3;i++){c.fillStyle=GOLD;pip(c,3,.5+s*(.2+i*.09),-.1+i*.03,.036)}
  if(K){f('#fff',[.24,-.24],[.36,-.36],[.64,-.36],[.76,-.24],[.62,-.2],[.5,-.16],[.38,-.2]);for(const[x,y]of[[.32,-.27],[.42,-.24],[.58,-.24],[.68,-.27]])o(DARK,x,y,.012,.02)}else if(Qn){for(let i=0;i<7;i++)o(i%2?'#fff':'#ffe7bd',.29+i*.07,-.3-.03*Math.sin(i/6*PI),.05,.045)}else f('#fff',[.38,-.33],[.62,-.33],[.5,-.2]);
  const hair=K?'#efe9df':Qn?'#4a2418':'#d9902f';if(!K||1)o(hair,.5,-.45,.17,.165);if(Qn){o(hair,.34,-.4,.06,.12);o(hair,.66,-.4,.06,.12)}if(r===10){o(hair,.35,-.4,.05,.07);o(hair,.65,-.4,.05,.07)}
  o('#f6d0ac',.5,-.44,.125,.14);if(K){f(hair,[.375,-.44],[.42,-.38],[.5,-.4],[.58,-.38],[.625,-.44],[.6,-.27],[.5,-.2],[.4,-.27]);o('#b4574a',.5,-.355,.03,.012)}else o(Qn?'#c41f2d':'#b4574a',.5,-.36,.026,.012);
  for(const s of[-1,1]){o(DARK,.5+s*.052,-.46,.014,.021);c.strokeStyle=K?'#cfc6b6':hair;c.lineWidth=.014;c.beginPath();c.moveTo(.5+s*.028,-.492);c.lineTo(.5+s*.08,-.5-(K?.012:0));c.stroke()}
  if(r===10){f(RED,[.32,-.53],[.36,-.63],[.6,-.65],[.7,-.55]);f(GOLD,[.32,-.525],[.69,-.545],[.69,-.52],[.32,-.5]);c.strokeStyle=CREAM;c.lineWidth=.03;c.beginPath();c.moveTo(.6,-.6);c.quadraticCurveTo(.82,-.72,.86,-.55);c.stroke()}
  else{const b=-.55,h=K?.15:.11,n=K?.19:.15;f(GOLD,[.5-n,b],[.5-n-.02,b-h],[.5-n*.45,b-h*.45],[.5,b-h*1.25],[.5+n*.45,b-h*.45],[.5+n+.02,b-h],[.5+n,b]);for(const x of[-1,0,1])o(RED,.5+x*n*.6,b-.028,.018);for(const x of[-1,1])o(CREAM,.5+x*(n+.02),b-h,.016);o(CREAM,.5,b-h*1.25,.018)}}
function face(c,x,y,w,h,suit,rank){c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#fffdf6');g.addColorStop(1,'#f6e8cf');c.fillStyle=g;c.fillRect(0,0,w,h);const col=suit%2?RED:DARK;
  c.strokeStyle=GOLD;c.lineWidth=w*.012;c.strokeRect(w*.045,w*.045,w*.91,h-w*.09);
  for(const k of[0,1]){c.save();if(k){c.translate(w,h);c.rotate(PI)}c.fillStyle=col;c.font=`bold ${w*.18}px Georgia,serif`;c.textAlign='center';c.textBaseline='alphabetic';if(rank===9){c.save();c.translate(w*.155,w*.25);c.scale(.8,1);c.fillText('10',0,0);c.restore()}else c.fillText(RANK[rank],w*.155,w*.25);pip(c,suit,w*.155,w*.35,w*.062);c.restore()}
  if(rank===0){c.strokeStyle=GOLD;for(let i=0;i<16;i++){const a=i*PI/8,r0=w*.34,r1=w*(i%2?.38:.42);c.lineWidth=w*.012;c.beginPath();c.moveTo(w/2+Math.cos(a)*r0,h/2+Math.sin(a)*r0);c.lineTo(w/2+Math.cos(a)*r1,h/2+Math.sin(a)*r1);c.stroke()}c.beginPath();c.arc(w/2,h/2,w*.32,0,7);c.stroke();c.fillStyle=col;pip(c,suit,w/2,h/2,w*.235);c.fillStyle=GOLD;pip(c,suit,w/2,h/2,w*.075)}
  else if(rank<10){c.fillStyle=col;for(const[a,b]of SPOTS[rank+1])pip(c,suit,w*(.5+(a-.5)*.68),h*(.5+(b-.5)*1.1),w*.084,b>.5?-1:1)}
  else{const a=w*.255,b=h*.1,W1=w-a*2,H1=h-b*2;c.fillStyle='#fdeecb';c.fillRect(a,b,W1,H1);for(const k of[0,1]){c.save();if(k){c.translate(w,h);c.rotate(PI)}c.beginPath();c.rect(a,b,W1,H1/2);c.clip();c.translate(a,h/2);c.scale(W1,W1);court(c,rank);c.fillStyle=col;pip(c,suit,.12,-H1/2/W1+.12,.075);c.restore()}c.strokeStyle=GOLD;c.lineWidth=w*.014;c.strokeRect(a,b,W1,H1);c.lineWidth=w*.02;c.beginPath();c.moveTo(a,h/2);c.lineTo(a+W1,h/2);c.stroke()}
  c.restore()}
function back(c,x,y,w,h){c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();c.fillStyle='#a3121f';c.fillRect(0,0,w,h);const m=w*.07;c.fillStyle='#7d0b18';c.fillRect(m,m,w-2*m,h-2*m);c.save();c.beginPath();c.rect(m,m,w-2*m,h-2*m);c.clip();c.strokeStyle=GOLD;c.lineWidth=w*.009;const q=w*.145;for(let i=-12;i<14;i++){for(const s of[1,-1]){c.beginPath();c.moveTo(w/2+i*q-h*s*.5*.72,0);c.lineTo(w/2+i*q+h*s*.5*.72,h);c.stroke()}}c.restore();
  c.strokeStyle='#f0bd52';c.lineWidth=w*.018;c.strokeRect(m,m,w-2*m,h-2*m);c.fillStyle='#a3121f';c.beginPath();c.arc(w/2,h/2,w*.27,0,7);c.fill();c.stroke();c.fillStyle='#f0bd52';for(let i=0;i<4;i++){c.save();c.translate(w/2,h/2);c.rotate(i*PI/2);pip(c,i,0,-w*.135,w*.085);c.restore()}pip(c,3,w/2,h/2,w*.05);c.restore()}
// what is left on a card when the one who lives there has stepped out
function none(c,x,y,w,h){c.save();c.translate(x,y);const g=c.createRadialGradient(w/2,h*.55,0,w/2,h*.55,h*.6);g.addColorStop(0,'#5a0d14');g.addColorStop(.6,'#22060d');g.addColorStop(1,'#100308');c.fillStyle=g;c.fillRect(0,0,w,h);c.strokeStyle='#f0bd52';c.lineWidth=w*.02;c.strokeRect(w*.06,w*.06,w*.88,h-w*.12);c.lineWidth=w*.006;for(let i=0;i<28;i++){const a=i/28*2*PI;c.globalAlpha=.35;c.beginPath();c.moveTo(w/2+Math.cos(a)*w*.2,h*.55+Math.sin(a)*w*.2);c.lineTo(w/2+Math.cos(a)*w*.46,h*.55+Math.sin(a)*w*.46);c.stroke()}c.restore()}
const sheet=(cw,ch,nx,ny,draw)=>{const e=document.createElement('canvas');e.width=cw*nx;e.height=ch*ny;draw(e.getContext('2d'),(i)=>[(i%nx)*cw,(i/nx|0)*ch,cw,ch]);const t=new T.CanvasTexture(e);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return{t,nx,ny}};
let deck=null;const sheets=()=>deck??={
  all:sheet(224,314,9,6,(c,at)=>{for(let i=0;i<52;i++)face(c,...at(i),i/13|0,i%13);back(c,...at(52));back(c,...at(53))}),
  hi:sheet(384,538,6,1,(c,at)=>{[10,11,12,0].forEach((r,i)=>face(c,...at(i),0,r));back(c,...at(4));none(c,...at(5))})};
/* ---------------- showing ---------------- */
// a: which face, how much it shines, how much of it is gold, how far it is bent
export function cardMat(hi=false){const s=sheets()[hi?'hi':'all'];return new T.ShaderMaterial({side:T.DoubleSide,uniforms:{map:{value:s.t},grid:{value:new T.Vector2(s.nx,s.ny)},rear:{value:hi?HI.back:BACK},a:{value:new T.Vector4}},
  vertexShader:`
#ifdef USE_INSTANCING
attribute vec4 ia;
#else
uniform vec4 a;
#endif
varying vec2 u;varying vec3 n,w;varying vec4 A;void main(){u=uv;vec3 p=position,N;mat4 M=modelMatrix;
#ifdef USE_INSTANCING
A=ia;M=M*instanceMatrix;
#else
A=a;
#endif
p.z+=A.w*(p.y*p.y-.12);N=vec3(0.,-2.*A.w*p.y,1.);n=normalize(mat3(M)*N);vec4 q=M*vec4(p,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,
  fragmentShader:`varying vec2 u;varying vec3 n,w;varying vec4 A;uniform sampler2D map;uniform vec2 grid;uniform float rear;void main(){vec2 q=abs(u-.5)*vec2(${W},1.);float d=length(max(q-(vec2(${W/2},.5)-.05),0.))-.05,e=max(d,max(q.x-${W/2},q.y-.5));if(d>0.)discard;bool f=gl_FrontFacing;float c=floor((f?A.x:rear)+.5);vec2 v=vec2(f?u.x:1.-u.x,u.y);vec3 k=texture2D(map,(vec2(mod(c,grid.x),grid.y-1.-floor(c/grid.x))+v)/grid).rgb;
    vec3 N=normalize(n)*(f?1.:-1.),V=normalize(cameraPosition-w),H=normalize(V+normalize(vec3(.35,.8,.45)));float s=pow(max(0.,dot(N,H)),24.),g=dot(k,vec3(.35,.5,.15));k=mix(k,mix(vec3(.34,.09,.01),vec3(1.12,.62,.13),g),A.z);k*=.5+.42*max(0.,dot(N,normalize(vec3(.3,.7,.65))))+.12*abs(dot(N,V));k+=vec3(1.,.8,.5)*s*(.22+A.z*.8);
    float r=min(q.x-${W/2},0.);r=max(r,q.y-.5);k=mix(k,vec3(1.1,.72,.24),smoothstep(-.02,-.011,r));k*=1.+.12*min(A.y,2.);k+=vec3(1.7,.8,.2)*A.y*(smoothstep(-.05,0.,r)*1.3+smoothstep(-.16,0.,r)*.18);gl_FragColor=vec4(k,1.);}`})}
export const cardGeo=()=>new T.PlaneGeometry(W,1,1,6);
export function fewCards(cells,place){const g=cardGeo(),n=cells.length,m=new T.InstancedMesh(g,cardMat(),n),O=new T.Object3D,a=new Float32Array(n*4);cells.forEach((c,i)=>{a[i*4]=c;O.rotation.order='YXZ';place(O,i);O.updateMatrix();m.setMatrixAt(i,O.matrix)});g.setAttribute('ia',new T.InstancedBufferAttribute(a,4));m.frustumCulled=false;return m}

/* ---------------- the three who live there ---------------- */
const cloth=new T.MeshLambertMaterial({vertexColors:true,emissive:'#3a1410',emissiveIntensity:.35}),brass=new T.MeshStandardMaterial({vertexColors:true,roughness:.36,metalness:.35,flatShading:true,emissive:'#5a3a10',emissiveIntensity:.7});
const cone=(r,h,n=6)=>new T.ConeGeometry(r,h,n),tor=(a,b,n=20,arc=6.2832)=>new T.TorusGeometry(a,b,7,n,arc),lathe=(l,n=16)=>new T.LatheGeometry(l.map(a=>new T.Vector2(...a)),n);
const flat=(pts,d)=>{const s=new T.Shape;pts.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return new T.ExtrudeGeometry(s,{depth:d,bevelThickness:.012,bevelSize:.012,bevelSegments:1}).translate(0,0,-d/2)};
export function heartShape(){const s=new T.Shape;s.moveTo(0,-.95);s.bezierCurveTo(-.35,-.5,-.95,-.15,-.95,.35);s.bezierCurveTo(-.95,.95,-.2,1.05,0,.45);s.bezierCurveTo(.2,1.05,.95,.95,.95,.35);s.bezierCurveTo(.95,-.15,.35,-.5,0,-.95);return s}
const heart=d=>new T.ExtrudeGeometry(heartShape(),{depth:d,bevelThickness:.1,bevelSize:.1,bevelSegments:2,curveSegments:8}).translate(0,0,-d/2);
const made={};function build(kind){const g=new T.Group,K=kind==='K',Q=kind==='Q',J=kind==='J',R1='#c9202f',R2='#8d1220',G='#f0b545',SK='#f6cda8',HA=K?'#f2ece2':Q?'#4a2418':'#dd9433',wide=K?1.28:1;
  const part=(name,p,x,y,z)=>{const n=new T.Group;n.name=name;n.position.set(x,y,z);n.rotation.order='YXZ';p.add(n);return n},dress=(to,f)=>{const q=pourer();f((geo,c,...a)=>q.put(geo,cloth,c,...a),(geo,c,...a)=>q.put(geo,brass,c,...a));q.pour(to)};
  const body=part('body',g,0,0,0),head=part('head',body,0,.98,.03);
  dress(body,(p,m)=>{p(lathe([[.01,-.5],[.5,-.5],[.4,-.1],[.31,.25],[.36,.6],[.28,.82],[.01,.86]]),R1,0,0,0,0,0,0,[wide,1,.8]);p(slab(.26,1.05,.08,.03),'#221a22',0,.2,.26*(K?1.02:1),-.03);for(let i=0;i<4;i++)m(new T.OctahedronGeometry(.05),G,0,.56-i*.2,.33);for(const s of[-1,1]){m(slab(.045,1.05,.06,.015),G,s*.16,.2,.285,-.03,s*.1);for(let i=0;i<3;i++)m(new T.OctahedronGeometry(.055),G,s*(.29+i*.02)*wide,.42-i*.26,.225,0,s*.5,0,[1,1.4,.5]);p(sph(.17,10),R2,s*.4*wide,.68,0,0,0,0,[1,.95,1]);m(tor(.165,.026,14),G,s*.44*wide,.62,0,1.57,s*.5)}
    if(K){p(lathe([[.3,.6],[.52,.52],[.59,.6],[.42,.82],[.2,.92]],16),'#fbf7ee',0,0,.02,0,0,0,[1.05,1,.88]);for(let i=0;i<12;i++){const a=i*.524+.2;p(cone(.022,.07,4),'#241c22',Math.sin(a)*.5,.67,.02+Math.cos(a)*.42,2.5,a,0)}m(slab(.2,.2,.08,.03),G,0,.62,.47,-.4,0,.785);p(new T.OctahedronGeometry(.07),'#d3202f',0,.63,.53)}
    if(Q){for(let i=0;i<15;i++){const a=i/15*6.283;p(slab(.12,.2,.03,.01),i%2?'#fffaf0':'#ffe3b0',Math.sin(a)*.26,.84,Math.cos(a)*.21-.02,.75*Math.cos(a),a*.0,-.75*Math.sin(a))}m(tor(.17,.03,18),G,0,.8,.03,1.45);p(new T.OctahedronGeometry(.06),'#e0263a',0,.75,.24)}
    if(J){p(slab(.3,.12,.16,.04),'#fffaf0',0,.8,.17,-.4);p(flat([[-.12,0],[.12,0],[.05,-.3],[-.07,-.27]],.03),'#fffaf0',0,.8,.29,-.1);m(slab(.12,.86,.05,.015),G,.0,.3,.3,-.03,0,.62)}});
  dress(head,(p,m)=>{p(sph(.285,16),SK,0,.2,.03);p(sph(.31,16),HA,0,.27,-.055);for(const s of[-1,1]){p(sph(.04,8),'#241820',s*.105,.215,.292,0,0,0,[.8,1.25,.5]);p(slab(.1,.026,.03,.008),K?'#d8cfc0':HA,s*.108,.305,.292,0,0,s*(K?.3:J?.12:-.1));p(sph(.045,8),'#ee9c84',s*.175,.13,.24,0,0,0,[1,.6,.4])}
    if(K){p(cone(.25,.52,9),HA,0,-.13,.17,2.85,0,0,[1,1,.75]);for(const s of[-1,1])p(cone(.075,.26,6),'#fffaf2',s*.11,.1,.3,0,0,s*-1.95);p(sph(.05,8),'#eeb594',0,.16,.32)}else p(slab(.075,.022,.02,.006),Q?'#c41f35':'#a3483c',0,.085,.305);
    if(Q){p(sph(.17,10),HA,0,.5,-.2);for(const s of[-1,1]){p(sph(.11,10),HA,s*.27,.13,-.0,0,0,0,[.8,1.4,1]);m(new T.OctahedronGeometry(.045),G,s*.3,.0,.09)}}
    if(J){for(const s of[-1,1])p(sph(.1,8),HA,s*.25,.12,-.02,0,0,0,[.8,1.3,1]);p(cone(.07,.2,5),HA,.06,.4,.25,.5,0,-2.4);p(cyl(.36,.3,.16,12),R1,.03,.52,-.02,.05,0,-.2,[1,.8,1]);m(cyl(.31,.31,.05,14),G,.01,.44,-.01,.05,0,-.2);m(new T.OctahedronGeometry(.06),'#e0263a',-.05,.47,.29);for(let i=0;i<5;i++)p(cone(.07,.3,5),i%2?'#fff':'#ffe9c4',.26+i*.09,.62-i*i*.02,-.12-i*.05,-.3,0,-1.0-i*.28,[1,1,.35])}
    else{const n=K?9:7,r=K?.29:.21,y=K?.47:.55,h=K?.26:.2;m(cyl(r,r*.93,.12,18),G,0,y,-.02);for(let i=0;i<n;i++){const a=i/n*6.283;m(cone(.075,h,4),G,Math.sin(a)*r*.98,y+.06+h/2,Math.cos(a)*r*.98-.02,.12*Math.cos(a),0,-.12*Math.sin(a));p(sph(.034,7),i%2?'#fffaf0':'#e0263a',Math.sin(a)*r*1.04,y+.08+h,Math.cos(a)*r*1.04-.02);p(new T.OctahedronGeometry(.036),i%2?'#e0263a':'#fff',Math.sin(a)*(r+.015),y,Math.cos(a)*(r+.015)-.02)}if(K)p(sph(.255,12),R2,0,.52,-.02,0,0,0,[1,.75,1])}});
  for(const s of[-1,1]){const S1=s<0?'R':'L',a=part('a'+S1,body,s*.42*wide,.66,.02),e=part('e'+S1,a,0,-.34,0),h=part('h'+S1,e,0,-.34,0),k=K?1.25:1;dress(a,p=>p(cyl(.15*k,.12*k,.36,10),R1,0,-.16,0));dress(e,(p,m)=>{p(cyl(.115*k,.17*k,.3,10),R1,0,-.14,0);m(tor(.165*k,.03,16),G,0,-.28,0,1.57);p(cyl(.12*k,.1*k,.08,10),K?'#fbf7ee':'#fffaf0',0,-.32,0)});dress(h,p=>p(sph(.105*k,10),J?'#fffaf0':SK,0,-.05,0))}
  const held=part('held',g.getObjectByName('hR'),0,-.06,0);
  dress(held,(p,m)=>{if(Q){m(cyl(.028,.034,1.5,8),G,0,0,.3,1.57);for(const z of[-.42,.1,.82])m(cyl(.05,.05,.05,8),G,0,0,z,1.57);p(heart(.35).scale(.19,.19,.19).rotateX(PI/2),'#e0263a',0,0,1.2);m(tor(.27,.024,24),G,0,0,1.2,1.57)}
    else{const l=K?2.5:1.45,w=K?.2:.075,b=J?.22:0;p(cyl(.036,.036,K?.62:.26,8),'#5a1620',0,0,K?-.2:-.05,1.57);m(sph(K?.09:.055,8),G,0,0,K?-.55:-.2);m(slab(K?.78:.3,.1,.11,.03),G,0,0,.13);if(K)for(const s of[-1,1])m(sph(.075,8),G,s*.4,0,.13);
      p(flat(J?[[-w,.15],[w,.15],[w+b*.3,.7],[w+b,l],[-w*.2+b*.25,l*.72]]:[[-w,.15],[w,.15],[w*1.15,l*.82],[0,l],[-w*1.15,l*.82]],.035).rotateX(PI/2),'#8d96aa');if(K){m(flat([[-.035,.2],[.035,.2],[.02,l*.8],[-.02,l*.8]],.06).rotateX(PI/2),G);p(new T.OctahedronGeometry(.09),'#e0263a',0,0,.13,0,0,0,[1,1.3,1])}else p(tor(.13,.022,12,3.3),G,0,.0,.02,0,1.57,.0)}});
  g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=false}});return g}
export const COURT_REST={out:0,lean:0,turn:0,tilt:0,hx:0,hy:0,rx:-.35,ry:-.2,re:-.9,rw:.3,lx:-.2,ly:.15,le:-.7};
export function courtier(kind){const g=(made[kind]??=build(kind)).clone(true),n=k=>g.getObjectByName(k),B=n('body'),H=n('head'),a=n('aR'),e=n('eR'),h=n('held'),l=n('aL'),f=n('eL');return{g,kind,held:h,pose(c){B.rotation.set(c.lean,c.turn,c.tilt);H.rotation.set(c.hx-c.lean*.5,c.hy-c.turn*.5,0);a.rotation.set(c.rx,c.ry,-.15);e.rotation.x=c.re;h.rotation.x=c.rw;l.rotation.set(c.lx,c.ly,.15);f.rotation.x=c.le}}}
