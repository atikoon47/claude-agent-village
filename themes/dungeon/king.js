/* The king who made a bargain. He came through the gate long ago wearing the armour he was to be buried in, and it never let him go:
   black plate with something red moving under it, a crown that grew into the helm, white fur, a cape he drags behind him, and a sword as
   long as a man. Gates open where he points: he steps through them, and so do his swords. */
import * as T from 'three';
import { slab, cyl, sph, cone, NOISE } from './world.js';
import { V, cl, L, io, rr, burnKit, spring, model } from './monster.js';
import { sheet, soft, wind, locks } from './sovereign.js';
import { COVER } from './blades.js';
import { hull } from './legion.js';
import { handShape, flames, grove, gripHand, horn, limb, one, limbTo, dresser } from './fiends.js';
const R=Math.random,PI=Math.PI,TAU=PI*2,UP=PI/2,outE=x=>1-Math.pow(1-x,3);
const BLACK='#24222e',BLACK2='#363344',SILVER='#c4c0d4',SILVER2='#7c7890',GOLD='#d9a441',FUR='#d9d2e2',FUR2='#a69cb8',HUE='#ff5a78';

/* ---------------- painted once: the cape ---------------- */
let capeT=null;const capeTex=()=>{if(capeT)return capeT;const W=1024,H=1024,cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d'),g=c.createLinearGradient(0,0,0,H);for(const[k,q]of[[0,'#5a0716'],[.4,'#8c0c22'],[.8,'#a31028'],[1,'#5a0720']])g.addColorStop(k,q);c.fillStyle=g;c.fillRect(0,0,W,H);
  const crown=(x,y,s,f)=>{c.fillStyle=f;c.beginPath();c.moveTo(x-s,y+s*.6);c.lineTo(x-s*1.15,y-s*.35);c.lineTo(x-s*.5,y+s*.05);c.lineTo(x,y-s*.95);c.lineTo(x+s*.5,y+s*.05);c.lineTo(x+s*1.15,y-s*.35);c.lineTo(x+s,y+s*.6);c.closePath();c.fill();c.fillRect(x-s,y+s*.72,s*2,s*.16)};
  // woven into it: crowns, row over row
  for(let j=0;j<9;j++)for(let i=0;i<9;i++)crown((i+(j%2)*.5)*W/8.5,40+j*92,22,'#c0223c');
  c.strokeStyle='#2a020c30';c.lineWidth=7;for(let i=0;i<22;i++){c.beginPath();c.moveTo(i*48,0);c.bezierCurveTo(i*48+18,H*.3,i*48-18,H*.7,i*48+6,H);c.stroke()}
  c.fillStyle='#d9a441';c.fillRect(0,H*.80,W,8);c.fillRect(0,H*.93,W,14);c.fillStyle='#4a0618';c.fillRect(0,H*.808,W,H*.122);for(let i=0;i<9;i++){const x=(i+.5)*W/9;crown(x,H*.866,30,'#e0ae4c');c.fillStyle='#e0ae4c';c.beginPath();c.arc(x+W/18,H*.87,8,0,7);c.fill()}
  capeT=new T.CanvasTexture(cv);capeT.colorSpace=T.SRGBColorSpace;capeT.wrapS=T.RepeatWrapping;capeT.anisotropy=8;return capeT};

/* ---------------- the sword: along y, the grip round 0, the point at 2.95 ---------------- */
function bladeShape(w=.2){const s=new T.Shape;s.moveTo(-w*.75,.42);s.lineTo(-w*1.25,.62);s.lineTo(-w*.82,.86);s.lineTo(-w,1.5);s.lineTo(-w*.78,2.3);s.lineTo(0,2.95);s.lineTo(w*.78,2.3);s.lineTo(w,1.5);s.lineTo(w*.82,.86);s.lineTo(w*1.25,.62);s.lineTo(w*.75,.42);const g=new T.ExtrudeGeometry(s,{depth:.03,bevelThickness:.035,bevelSize:.045,bevelSegments:1});g.translate(0,0,-.015);return g.rotateY(-PI/2)}
// a gate: a disc of dark water with a burning edge. seen: how far it is open
const GATE_F='varying vec2 q;varying float K;uniform float t;'+NOISE+'void main(){float l=length(q),a=atan(q.y,q.x),e=.86+.1*(ns(vec3(cos(a)*2.4,sin(a)*2.4,t*1.6))-.5)*2.;if(l>e+.12)discard;float s=a+2.2/(l+.3)-t*2.2,n=ns(vec3(cos(s)*2.,sin(s)*2.,l*3.-t))*.6+ns(vec3(cos(s)*5.,sin(s)*5.,l*6.-t*2.))*.4;vec3 c=mix(vec3(.012,.0,.02),vec3(.34,.012,.09),smoothstep(.45,.8,n))+vec3(.35,.05,.75)*smoothstep(.62,.85,n);float r=smoothstep(.17,.0,abs(l-e+.03));c+=vec3(3.2,.3,.6)*r*r+vec3(.9,.1,.9)*smoothstep(.4,0.,abs(l-e))*.35;float A=smoothstep(e+.12,e-.02,l);gl_FragColor=vec4(c*A,A*.96);}';

export function makeKing(S,fx,room){
  const g=new T.Group;S.add(g);g.position.copy(room.at);g.rotation.y=room.yaw;g.visible=false;const{U,burn}=burnKit('vec3(4.2,.35,.9)','vec3(1.,.3,.45)*.3'),clock={value:0},fade={value:1},heat={value:.1},FL=room.at.y;let heatTo=.1;
  const dress=dresser('king',burn,clock,heat,'vec3(3.6,.22,.42)'),iron=dress(new T.MeshStandardMaterial({vertexColors:true,roughness:.3,metalness:.72,flatShading:true,emissive:'#12101c',emissiveIntensity:.7}),'iron','vec3(.42,.36,.8)',2.3),trim=dress(new T.MeshStandardMaterial({vertexColors:true,roughness:.28,metalness:.7,flatShading:true,emissive:'#3a3448',emissiveIntensity:.5}),'trim','vec3(.4,.35,.6)'),
    fur=dress(new T.MeshLambertMaterial({vertexColors:true,emissive:'#2c2438',emissiveIntensity:.6}),'fur','vec3(.55,.45,.8)*vColor.r'),blood=burn(new T.MeshBasicMaterial({color:new T.Color(3.6,.26,.5)}));blood.customProgramCacheKey=()=>'kingblood';
  const off={value:V()},offH={value:V()},cloth=(rag,k)=>{const m=burn(soft({map:capeTex(),emissive:'#ffffff',emissiveMap:capeTex(),emissiveIntensity:.34},off,'vec3(.75,.2,.42)',`float rg=ns(vec3(vp.x*5.,vp.y*2.,vp.z*5.))*.6+ns(vp*15.)*.4,ed=${rag}+.3*rg-vs;if(ed<0.)discard;outgoingLight+=vec3(2.6,.16,.4)*smoothstep(.03,.0,ed)*step(.4,vs);if(!gl_FrontFacing)outgoingLight*=.35;`));m.customProgramCacheKey=()=>'kingcloth'+k;return m},cape=cloth(.8,'a'),tab=cloth(.84,'b');
  const hairM=burn(soft({vertexColors:true,emissive:'#5a5470',emissiveIntensity:.5},offH,'vec3(.5,.45,.8)'));hairM.customProgramCacheKey=()=>'kinghair';
  const mesh=(to,geo,mt,shadow=true)=>{const m=new T.Mesh(geo,mt);m.castShadow=shadow;m.frustumCulled=false;to.add(m);return m},grp=(to,x=0,y=0,z=0)=>{const q=new T.Group;q.position.set(x,y,z);q.rotation.order='YXZ';to.add(q);return q};

  /* ---- hips, chest, head ---- */
  const B=grp(g),chest=grp(B,0,.12,0),head=grp(chest,0,1.62,.1);
  model(B,p=>{p(hull([[-.25,0,.24,.2,.22,UP],[-.08,0,.37,.27,.29,UP],[.12,0,.36,.26,.28,UP],[.26,0,.34,.24,.27,UP]],14),iron,BLACK);p(new T.TorusGeometry(.375,.045,6,26),trim,GOLD,0,.1,.005,1.57,0,0,[1,.78,1]);p(new T.OctahedronGeometry(.1),blood,'#fff',0,.1,.32,0,0,0,[1,1.3,.5]);p(new T.TorusGeometry(.12,.025,5,16),trim,GOLD,0,.1,.31);
    // three rows of plates to the knee, each row over the next, open in front
    for(let r=2;r>=0;r--)for(let i=0;i<8;i++){const a=.62+i*(TAU-1.24)/7,q=.36+.1*r,x=Math.sin(a)*q,z=Math.cos(a)*q*.82,y=-.1-.24*r;p(slab(.3+.05*r,.32,.045,.02),iron,(i+r)%2?BLACK:BLACK2,x*1.08,y,z*1.08,-.32*Math.cos(a),0,.32*Math.sin(a));p(slab(.31+.05*r,.035,.06,.01),trim,r===2?GOLD:SILVER2,x*1.21,y-.16,z*1.21,-.32*Math.cos(a),a*0,.32*Math.sin(a))}});
  mesh(B,sheet(12,16,(u,v)=>{const x=(u-.5)*(.46+.16*v);return V(x,.06-1.55*v,.31+.2*Math.sin(v*2.0)-x*x*.4)},(u,v)=>v*.95,.06,.42),tab);
  model(chest,p=>{p(hull([[0,0,.33,.24,.26,UP],[.16,.015,.36,.26,.3,UP],[.4,.04,.5,.3,.42,UP],[.66,.055,.64,.36,.5,UP],[.88,.02,.7,.38,.46,UP],[1.06,-.03,.56,.34,.33,UP],[1.2,-.02,.32,.26,.24,UP],[1.34,.03,.22,.2,.2,UP]],16),iron,BLACK);
    // a keel down the middle, lames over the belly, silver along every edge
    p(slab(.055,.62,.06,.02),trim,SILVER,0,.72,.53,.1);for(let i=0;i<3;i++){p(hull([[.05+.13*i,.02,.365+.035*i,.27,.315+.03*i,UP],[.13+.13*i,.02,.385+.04*i,.28,.335+.035*i,UP]],16),iron,BLACK2);p(new T.TorusGeometry(.375+.036*i,.014,4,26),trim,SILVER2,0,.12+.13*i,.045,1.57,0,0,[1,.84,1])}
    for(const s of[-1,1]){p(new T.TubeGeometry(new T.CatmullRomCurve3([[.04,.42,.5],[.3,.5,.47],[.52,.72,.34],[.56,.95,.24],[.36,1.1,.3],[.1,1.08,.38]].map(a=>V(a[0]*s,a[1],a[2]))),26,.02,5),trim,SILVER);
      // light in the seams
      for(const[x,y,z,l,a]of[[.2,.9,.5,.24,-.75],[.3,.72,.48,.2,-.35],[.24,.56,.47,.2,.35]])p(slab(l,.022,.03,.006),blood,'#fff',s*x,y,z+.012,0,s*.45,s*a)}
    p(new T.OctahedronGeometry(.12),blood,'#fff',0,.84,.525,0,0,0,[.8,1.35,.45]);p(new T.TorusGeometry(.13,.028,5,4),trim,GOLD,0,.84,.52,0,0,0,[.85,1.4,1]);
    // shoulders: four lames, the top one drawn up into a wing
    for(const s of[-1,1]){for(let i=3;i>=0;i--){const k=.4-.035*i,rx=s*(-.3-.27*i);p(new T.SphereGeometry(k,14,6,0,TAU,0,1.3),iron,i%2?BLACK2:BLACK,s*(.78+.12*i),1.08-.12*i,-.01,0,0,rx,[1.1,.8,1.15]);p(new T.TorusGeometry(k*.965,.024,5,22).rotateX(PI/2).translate(0,k*.27,0),trim,i?SILVER2:GOLD,s*(.78+.12*i),1.08-.12*i,-.01,0,0,rx,[1.1,.8,1.15])}
      for(let i=0;i<3;i++){const h=.72-.17*i;p(cone(.1,h,4).translate(0,h*.5,0),iron,i%2?BLACK:BLACK2,s*(.88+.13*i),1.3-.08*i,-.06-.05*i,-.25,0,s*(-.42-.3*i),[1,1,.42]);p(slab(.018,h*.72,.05,.006).translate(0,h*.4,0),trim,SILVER2,s*(.88+.13*i),1.3-.08*i,-.035-.05*i,-.25,0,s*(-.42-.3*i))}}});
  // fur, white as the day he was crowned
  {const l=[];for(let r=0;r<4;r++)for(let i=0;i<40;i++){const a=.5+(i+.5*(r%2))/39.5*(TAU-1.0),q=.34+.09*r+.03*((i*7+r*3)%5)/4,h=.25+.12*((i*5+r)%4)/3,w=new T.ConeGeometry(.052,h,4).translate(0,h*.3,0);const C=[],c=new T.Color((i+r)%3?FUR:FUR2);for(let k=0;k<w.attributes.position.count;k++)C.push(c.r,c.g,c.b);w.setAttribute('color',new T.Float32BufferAttribute(C,3));l.push([w,[Math.sin(a)*q*1.3,1.32-.075*r-.05*Math.cos(a),Math.cos(a)*q*.82-.04,(1.9-.25*r)*Math.cos(a),0,-(1.9-.25*r)*Math.sin(a)]])}mesh(chest,one(l),fur)}
  mesh(chest,sheet(50,26,(u,v)=>{const a=1.45+u*(TAU-2.9),r=L(.5,1.05,Math.pow(v,.75))+.055*v*Math.sin(a*9),y=1.22-3.0*Math.min(1,v*1.18),tr=Math.max(0,v-.83)/.17;return V(Math.sin(a)*r*(1.22+.25*tr),Math.max(y,-1.78),Math.cos(a)*r*.6-.2-.5*v*v-1.0*tr)},(u,v)=>Math.min(1,v*1.0)),cape);
  /* the helm, and the crown that grew out of it */
  model(head,p=>{p(hull([[-.36,.1,.12,.1,.2,UP],[-.24,.06,.22,.2,.31,UP],[-.06,.02,.285,.3,.34,UP],[.12,0,.295,.33,.33,UP],[.27,-.02,.24,.28,.24,UP],[.37,-.04,.12,.14,.1,UP]],14),iron,BLACK);
    // the face: a beak of plates, two slits, and breath through the grille
    p(slab(.05,.52,.1,.02),trim,SILVER2,0,-.05,.345,.06);for(const s of[-1,1]){p(slab(.24,.2,.05,.02),iron,BLACK2,s*.15,-.2,.31,.12,s*.62,s*-.12);p(slab(.225,.05,.05,.012),trim,SILVER,s*.145,.115,.325,0,s*.5,s*.3);p(slab(.175,.042,.04,.01),blood,'#fff',s*.137,.05,.335,0,s*.5,s*.27);for(let i=0;i<3;i++)p(slab(.012,.1,.02,.004),blood,'#fff',s*(.085+.05*i),-.2+.012*i,.355-.032*i,0,s*.6,0);p(sph(.07,8),trim,GOLD,s*.29,.04,.03,0,0,0,[.5,1,1])}
    p(new T.TorusGeometry(.315,.034,6,28),trim,GOLD,0,.2,-.005,1.47,0,0,[1,1.06,1]);for(let i=0;i<11;i++){const a=(i-5)*.5,f=.5+.5*Math.cos(a),h=(i%2?.26:.44)+.3*f*f;p(cone(.062,h,4).translate(0,h*.5,0),trim,i%2?'#a87a30':GOLD,Math.sin(a)*.315,.2,Math.cos(a)*.325,.2*Math.cos(a),0,-.24*Math.sin(a),[1,1,.6])}p(new T.OctahedronGeometry(.06),blood,'#fff',0,.29,.345,0,0,0,[.8,1.3,.6])});
  mesh(head,one([-1,1].map(s=>[horn([[s*.25,.12,-.04],[s*.5,.22,-.2],[s*.64,.5,-.36],[s*.58,.86,-.42],[s*.44,1.08,-.34]],.085,30,'#16141e','#4a4458')])),fur);
  mesh(head,locks([...Array(13)].map((_,i)=>{const a=(i-6)*.2,x=Math.sin(a),k=.9+.28*((i*5)%4)/3;return[[[x*.22,.02,-.24],[x*.34,-.3,-.42],[x*.42,-.75*k,-.56],[x*.5+.06*Math.sin(i*2),-1.25*k,-.62],[x*.52,-1.6*k,-.72]],.085,.4,.05,.95,'#a9a2c0','#f2eefc']}),V(0,.05,-.05)),hairM);

  /* ---- arms, legs ---- */
  const AU=.84,AL=.84,arms=[1,-1].map(s=>{const up=grp(g),lo=grp(g);model(up,p=>{p(limb([[0,-.1],[.13,-.06],[.165,.1],[.16,.3],[.15,.6],[.13,.8],[0,.9]],10),iron,BLACK);for(let i=0;i<3;i++)p(new T.TorusGeometry(.163,.016,4,16),trim,SILVER2,0,-.3-.13*i,0,1.57)});
      model(lo,p=>{p(sph(.15,8),iron,BLACK2,0,0,0);p(cone(.075,.32,4),trim,SILVER,0,.02,-.2,-1.9,0,0,[1,1,.5]);p(cyl(.19,.115,.62,8),iron,BLACK,0,-.46,0);p(new T.TorusGeometry(.19,.024,5,16),trim,GOLD,0,-.16,0,1.57);p(new T.TorusGeometry(.125,.02,5,14),trim,SILVER2,0,-.75,0,1.57);p(slab(.05,.5,.03,.01),blood,'#fff',s*.155,-.46,0,0,1.57,s*-.12,[.4,1,1]);p(cone(.06,.42,4).translate(0,.2,0),iron,BLACK2,s*.17,-.3,-.03,-.2,0,s*-.55,[.5,1,1])});
      const q=gripHand(handShape(s,{r:.047,seg:()=>new T.LatheGeometry([[0,.02],[1.15,-.02],[1.0,-.5],[1.25,-.9],[.8,-1.02],[0,-1.04]].map(a=>new T.Vector2(...a)),6),c1:BLACK2,c2:BLACK,tip:SILVER2,palm:[1.55,.95,1.5]}),vs=>dress(new T.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.7,emissive:'#14121e',emissiveIntensity:.7}),'hand','vec3(.42,.36,.8)',0,vs));g.add(q.h);q.h.scale.setScalar(.8);return{s,up,lo,h:q.h,grip:q.grip,gr:.2,p:V(s*1.2,2,.8),v:V(),to:V(),r:[0,0,0],rt:[0,0,0]}}),[RA,LA]=arms;
  const LU=.92,LLO=.92,legs=[1,-1].map(s=>{const up=grp(g),lo=grp(g),f=grp(g);model(up,p=>{p(limb([[0,-.1],[.17,-.05],[.2,.12],[.18,.45],[.14,.85],[0,.95]],10),iron,BLACK);p(new T.TorusGeometry(.185,.018,4,16),trim,SILVER2,0,-.45,0,1.57)});model(lo,p=>{p(sph(.16,8),iron,BLACK2,0,0,.03);p(cone(.085,.42,4).translate(0,.18,0),trim,SILVER,0,-.05,.15,.18,0,0,[1,1,.45]);p(limb([[0,.05],[.15,.1],[.175,.32],[.13,.72],[.115,.92],[0,.95]],10),iron,BLACK);p(slab(.035,.66,.05,.01),trim,SILVER2,0,-.48,.16,.07);p(new T.TorusGeometry(.13,.02,5,14),trim,GOLD,0,-.83,0,1.57)});model(f,p=>{p(hull([[.0,-.14,.1,.16,.02],[.0,.0,.13,.17,.02],[.0,.16,.125,.12,.02],[.0,.32,.09,.075,.02],[.02,.52,.02,.03,.02]],10),iron,BLACK2);for(let i=0;i<3;i++)p(new T.TorusGeometry(.12-.012*i,.013,4,12,PI),trim,SILVER2,0,.02,.08+.1*i,0,0,0,[1,1.1-.2*i,1])});return{s,up,lo,f}});
  /* ---- the sword ---- */
  const sword=grp(g),core=new T.Group;sword.rotation.order='YXZ';sword.add(core);model(core,p=>{p(bladeShape(),iron,'#4a465c',0,0,0);for(const s of[-1,1]){p(slab(.014,1.75,.055,.004),blood,'#fff',s*.055,1.42,0);p(slab(.012,1.9,.02,.004),trim,SILVER,s*.012,1.42,.2*s,0,0,0)}
    // the guard: two claws holding an eye
    for(const s of[-1,1])for(const x of[-1,1])p(new T.TubeGeometry(new T.CatmullRomCurve3([[0,.3,.05*s],[x*.03,.32,.3*s],[x*.02,.46,.52*s],[0,.74,.6*s]].map(a=>V(...a))),12,.045,6),x>0?trim:iron,x>0?GOLD:BLACK2);for(const s of[-1,1]){p(sph(.125,12),trim,GOLD,s*.03,.36,0,0,0,0,[.6,1,1]);p(sph(.09,12),blood,'#fff',s*.055,.36,0,0,0,0,[.7,1,1]);p(slab(.03,.13,.03,.008),iron,'#050308',s*.12,.36,0)}
    p(cyl(.045,.05,.72,8),iron,'#3a1020',0,-.04,0);for(let i=0;i<6;i++)p(new T.TorusGeometry(.05,.013,4,10),trim,SILVER2,0,-.32+i*.11,0,1.57);p(new T.OctahedronGeometry(.1),trim,GOLD,0,-.48,0);p(new T.OctahedronGeometry(.055),blood,'#fff',0,-.6,0)});
  const FN=10,fires=flames(FN,clock,fade,['vec3(.75,.02,.08)','vec3(.35,.03,.7)','vec3(2.1,.12,.35)','vec3(1.2,.2,2.)','vec3(3.,1.1,1.3)']);g.add(fires.mesh);

  /* ---- gates ---- */
  const GN=10,gates=new T.InstancedMesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({...COVER,uniforms:{t:clock},vertexShader:'varying vec2 q;varying float K;void main(){q=uv*2.-1.;K=1.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:GATE_F}),GN);gates.frustumCulled=false;gates.renderOrder=2;S.add(gates);const O=new T.Object3D,Gt=[...Array(GN)].map(()=>({p:V(),d:V(0,0,1),r:1,k:0,on:0}));
  const open=(i,p,d,r)=>{const q=Gt[i];q.p.copy(p);q.d.copy(d).normalize();q.r=r;q.on=1},shut=i=>{Gt[i].on=0};
  /* ---- swords that come out of them ---- */
  const SW=26,ghost=dress(new T.MeshStandardMaterial({color:'#2c2838',roughness:.3,metalness:.6,flatShading:true,emissive:'#5a0a1c',emissiveIntensity:.9}),'ghost','vec3(3.,.24,.55)'),blades=new T.InstancedMesh((()=>{const l=[bladeShape(.26),slab(.09,.09,.95,.02).translate(0,.36,0),cyl(.05,.05,.6,6).translate(0,.02,0),new T.OctahedronGeometry(.1).translate(0,-.32,0)],P=[],N=[];for(const q0 of l){const q=q0.index?q0.toNonIndexed():q0;P.push(...q.attributes.position.array);N.push(...q.attributes.normal.array)}const q=new T.BufferGeometry;q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setAttribute('normal',new T.Float32BufferAttribute(N,3));return q.translate(0,-1.3,0)})(),ghost,SW);
  blades.frustumCulled=false;blades.castShadow=true;S.add(blades);const F=[...Array(SW)].map(()=>({on:0,t:0,p:V(),d:V(0,-1,0),s:0,to:V(),from:V(),stick:false})),YU=V(0,1,0);let foes=[room.home[0].clone()];
  // a thrown one; the light behind each is one long quad that faces the eye
  const trailG=new T.InstancedMesh(new T.PlaneGeometry(1,1).translate(0,-.5,0),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{},vertexShader:'varying vec2 q;void main(){q=vec2(position.x*2.,-position.y);vec3 a=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz,d=(modelMatrix*instanceMatrix*vec4(0.,1.,0.,0.)).xyz;float w=length((instanceMatrix*vec4(1.,0.,0.,0.)).xyz);vec3 s=normalize(cross(d,cameraPosition-a));gl_Position=projectionMatrix*viewMatrix*vec4(a+d*position.y+s*position.x*w,1.);}',fragmentShader:'varying vec2 q;void main(){float k=pow(1.-q.y,1.6)*pow(1.-abs(q.x),1.5);gl_FragColor=vec4(mix(vec3(1.5,.08,.3),vec3(3.,1.3,1.6),k)*k,1.);}'}),SW);trailG.frustumCulled=false;trailG.renderOrder=4;S.add(trailG);
  /* ---- what the great sword sends out: a moon of dark light, and blades out of the floor ---- */
  const mU={u:{value:0},o:{value:0},t:clock},moon=mesh(S,new T.PlaneGeometry(4.4,3.6),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:mU,vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 q;uniform float o,t;'+NOISE+'void main(){vec2 p=q-vec2(-.9,.0);float l=length(p),a=atan(p.y,p.x),w=.62*cos(a*.95)*step(abs(a),1.6),n=ns(vec3(a*4.,l*5.-t*14.,t*3.)),e=1.75-l;if(e<0.||w<=0.)discard;float k=smoothstep(w,0.,e)*smoothstep(0.,.03,e);vec3 c=mix(vec3(.55,.03,.5),vec3(2.6,.2,.5),k)*k*(.55+.75*n)+vec3(3.2,1.7,2.)*smoothstep(.09,0.,e)*step(.1,w);gl_FragColor=vec4(c*o,1.);}'}),false);moon.renderOrder=4;moon.visible=false;let moonT=9;const mA=V(),mB=V();
  const TN=22,thorn=(()=>{const q=bladeShape(.3).translate(0,-.42,0).scale(.36,.4,.36);const f=q.index?q.toNonIndexed():q;f.computeVertexNormals();return f})(),thorns=grove(S,thorn,TN,'vec3 c=mix(vec3(.03,.015,.045),vec3(.075,.06,.12),h)*(.3+.9*l)+vec3(2.2,.14,.4)*pow(f,2.4)*.7+vec3(2.8,.16,.45)*smoothstep(.4,-.05,h);',.9);
  function plough(to){const d=to.clone().sub(room.at).setY(0),l=d.length();d.divideScalar(l);const x=V(-d.z,0,d.x),st=Math.max(.8,l-1.5);for(let i=0;i<TN;i++){const k=i/(TN-1),q=i%2?1:-1;thorns.put(i,room.at.clone().addScaledVector(d,st+k*3.4).addScaledVector(x,q*(.2+.75*k*R()+.12)).setY(FL),Math.atan2(-x.z*q,x.x*q),(1.2-.6*Math.abs(k-.4))*(.7+.6*R()),k*.2,(-.15-.5*R()))}thorns.go();mA.copy(room.at).addScaledVector(d,1.7).setY(FL+1.25);mB.copy(room.at).addScaledVector(d,l+4).setY(FL+1.25);moon.position.copy(mA);moon.rotation.set(0,Math.atan2(d.x,d.z)-PI/2,0);moonT=-.13}
  // a sigil under his feet, and a slit of light where his point goes in
  const halo=mesh(S,new T.PlaneGeometry(2,2).rotateX(-PI/2),new T.ShaderMaterial({...COVER,uniforms:{t:clock,o:{value:0},k:{value:0}},vertexShader:'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 q;uniform float t,o,k;'+NOISE+'void main(){float l=length(q),a=atan(q.y,q.x);if(l>1.)discard;float n=ns(vec3(q*3.,t*.3)),v=abs(ns(vec3(q*2.6,3.))-.5),w=smoothstep(.05,.0,v)*smoothstep(1.,.25,l),r=smoothstep(.03,0.,abs(l-.93))+.6*smoothstep(.015,0.,abs(l-.83)),b=smoothstep(.05,.0,abs(fract(a*12./6.2832+t*.05)-.5)-.1)*smoothstep(.03,0.,abs(l-.88)-.025);vec3 c=vec3(2.3,.12,.35)*(w*(.6+k)+r*.8+b*.7)+vec3(.10,.005,.05)*smoothstep(1.,0.,l);float A=(.5*smoothstep(1.,.3,l)+.4*max(w,r))*o;gl_FragColor=vec4(c*o,A);}'}),false);halo.renderOrder=1;halo.visible=false;

  const P=V(0,1.75,0),Pv=V(),X=V(0,2.02,.95),Xv=V(),inv=new T.Matrix4,A=V(),C=V(),was=V(),vel=V(),want=V(),wx=V(),q1=new T.Quaternion,e1=new T.Euler,root=V();
  let act='gone',at=0,dur=9,tgt=V(),aim=room.home[0].clone(),rise=9,cutV=0,ln=.06,tw=0,nod=0,tilt=0,ph=PI,yw=0,rz=0,rl=UP,two=1,glow=1,hit2=false,yaw=room.yaw,shot=0,hide=0;
  const loc=p=>p.clone().applyMatrix4(inv),wpt=(o,p)=>o.localToWorld(p);
  // a sword leaves i: from, to; stick: stays in what it hits
  const loose=(from,to,dt=.24,s=.62,stick=false)=>{const f=F.find(q=>!q.on);if(!f)return null;Object.assign(f,{on:1,t:0,dur:dt,s,stick});f.from.copy(from);f.to.copy(to);f.p.copy(from);f.d.copy(to).sub(from).normalize();return f};
  const burst=(p,n=8)=>{fx.impact(p,.24,HUE);for(let i=0;i<n;i++)fx.emit(p,V(rr(3.5),R()*3.2,rr(3.5)),i%2?'petal':'qi',.15,.03,.5,{g:5,soft:true})};
  const o={g,get gone(){return !g.visible},heat(v){heatTo=v},
    act(n,d=1,p=null){act=n;at=0;dur=d+(/^(ready|throwUp|decree|crouch)$/.test(n)?.3:0);hit2=false;if(p)tgt.copy(p);
      if(n==='slam')plough(tgt);
      else if(n==='decree'){shot=0;const f=V(Math.sin(room.yaw),0,Math.cos(room.yaw)),x=V(f.z,0,-f.x),m=foes[0];for(let i=0;i<7;i++){const a=(i-3)*.36,q=room.at.clone().addScaledVector(x,Math.sin(a)*2.9).addScaledVector(f,-.75-.3*Math.cos(a)).setY(FL+2.5+2.6*Math.cos(a*.92));Gt[i].w=.12+Math.abs(i-3)*.12;Gt[i].at=q;Gt[i].dir=m.clone().setY(FL+1).sub(q)}}
      else if(n==='rain')for(let i=0;i<7;i++)Gt[i].at&&open(i,Gt[i].at,Gt[i].dir,.62);
      else if(n==='crouch')open(8,room.at.clone().setY(FL+.06),YU,1.7);
      else if(n==='pounce'){const d=tgt.clone().sub(room.at).setY(0),l=d.length();d.divideScalar(l||1);root.copy(d).multiplyScalar(Math.max(0,l-1.25));open(9,room.at.clone().add(root).setY(FL+5.4),V(0,-1,.001),1.6);shut(8)}
      if(n==='reel'||n==='bound'||n==='die'){for(let i=0;i<GN;i++)shut(i);if(hide){hide=0}root.set(0,0,0)}},
    foes(l){foes=l.map(p=>p.clone())},
    aim(p){aim.copy(p)},head:()=>head.localToWorld(V(0,.02,.4)),chest:()=>chest.localToWorld(V(0,.75,.5)),mouth:()=>LA.h.localToWorld(V(0,.2,.3)),
    hurt(p){U.hit.value=Math.max(U.hit.value,.5+p*.7);Pv.add(V(rr(1.4*p),-.4*p,-1.8-2.8*p));nod-=.3*p;if(p>.4)for(let i=0;i<6;i++)fx.emit(this.chest(),V(rr(3),1+R()*3,rr(3)),'petal',.13,.02,.6,{g:5})},
    rise(){g.visible=true;rise=0;cutV=0;U.cut.value=0;fade.value=1;act='idle';at=0;dur=1e9;hide=0;root.set(0,0,0);P.set(0,1.75,0);Pv.set(0,0,0);X.set(1.05,1.7,.5);Xv.set(0,0,0);ph=2.2;yw=rz=0;rl=0;two=0;moonT=9;for(const q of Gt)q.on=q.k=0;for(const f of F)f.on=0;const p=room.portal;fx.ring(V(p.x,FL+.1,p.z+1),4,HUE);for(let i=0;i<20;i++)fx.emit(p.clone().add(V(rr(1.2),rr(1.2),.2)),V(rr(1.5),rr(1.5),2+R()*4),i%2?'qi':'petal',.22,.04,.8,{soft:true})},
    die(){act='die';at=0;dur=99;for(let i=0;i<GN;i++)shut(i);root.set(0,0,0);hide=0},dissolve(d){cutV=1/d},
    toss(to,d,done){const f=F.find(q=>q.on===2),from=f?f.p.clone():this.mouth();if(f)f.on=0;const b=loose(from,to,d,1.0);let t=0;return dt=>{t+=dt;if(t>=d){if(b)b.on=0;burst(to,14);done();return true}}},
    update(dt,now){
      if(!g.visible){for(const m of[gates,blades,trailG,moon,halo,thorns.mesh])m.visible=false;return}
      clock.value=now;wind.value=Math.max(wind.value,now);at+=dt;if(at>dur&&act!=='die'){act='idle';at=0;dur=1e9;root.set(0,0,0);hide=0;for(let i=0;i<GN;i++)shut(i)}rise+=dt;const u=cl(at/dur),e=n=>1-Math.exp(-dt*n),br=Math.sin(now*1.4),arr=cl((rise-.1)/1.0);
      /* ---- where he is: out of the gate on the wall, through the ones he opens, or at home ---- */
      let gy=0,gs=1,wyaw=room.yaw;
      if(arr<1){const q=io(arr);g.position.lerpVectors(A.set(room.portal.x,FL+.35,room.portal.z-.5),room.at,q);g.position.y+=.35*Math.sin(q*PI);gs=L(.42,1,cl(q*1.6));g.rotation.y=L(-.35,room.yaw,q)}
      else{if(act==='crouch'){const q=cl((at-.16)/.36);gy=-5*q*q;hide=q>=1?1:0}
        else if(act==='pounce'){if(at<.1){hide=1}else if(at<.8){hide=0;gy=L(3.4,0,cl((at-.1)/.18))}else if(at<1.0){gy=-5*Math.pow((at-.8)/.2,2);if(!hit2){hit2=true;shut(9);open(8,room.at.clone().add(root).setY(FL+.06),YU,1.5)}}else{const q=cl((at-1.0)/.4);root.set(0,0,0);Gt[8].p.copy(room.at).setY(FL+.06);gy=-5*(1-outE(q));if(q>.9)shut(8)}
          if(at>.05&&at<.3&&dt>0)for(let i=0;i<4;i++)fx.emit(room.at.clone().add(root).add(V(rr(.6),R()*4,rr(.6))),V(rr(.6),3,rr(.6)),i%2?'petal':'qi',.24,.03,.4,{soft:true})}
        g.position.copy(room.at).add(root);g.position.y+=gy;g.rotation.y=room.yaw}
      g.scale.setScalar(gs*(hide?.001:1));g.updateMatrixWorld(true);if(!hide)inv.copy(g.matrixWorld).invert();const ta=loc(aim);
      /* ---- how he stands. The sword: X the grip, wp 0 up, PI down; wl2 a quarter turn shows its flat side ---- */
      let k=60,c=12,xk=80,xc=13,wl=.05+.015*br,wt=0,wn=.03,wz=0,wp=PI,wy=0,wr=0,wtw=UP,t2=1,gr=.2,wg=1,pr=9,af=0;want.set(0,1.74+.02*br,0);wx.set(0,2.02+.02*br,.98);LA.to.set(-1.1,1.6,.6);LA.rt=[.2,0,-.3];
      if(arr<1){t2=0;wx.set(1.05,1.7,.35);wp=2.3;wtw=0;wl=.16;LA.to.set(-.95,1.35,.15);LA.rt=[1.1,0,-.3]}
      else if(act==='roar'){t2=0;wl=-.14;wn=-.2;wx.set(1.15,3.05+rr(.02),.45);wp=.1;wr=-.18;wtw=.6;LA.to.set(-1.3,2.05,.75);LA.rt=[-.6,.2,1.2];gr=.9;wg=2.2}
      else if(act==='snarl'||act==='swipe'||act==='inhale'){t2=0;wl=.18;want.z=.2;wx.set(1.0,2.1,1.0);wp=1.35;wtw=0;LA.to.set(-1.15,1.9,.8);gr=.7;wg=1.6}
      else if(act==='ready'){wl=-.2;want.set(0,1.72,-.25);wx.set(.4,3.2,-.05);wp=-.85;wr=-.1;wtw=0;xk=120;xc=16;wg=1.9}
      else if(act==='slam'){const a=cl(at/.16),l=loc(tgt);wl=L(-.2,.62,a);want.set(l.x*.25,L(1.72,1.28,a),L(-.25,cl(l.z-2.7,0,1.8),a));wx.set(L(.4,l.x*.4,a),L(3.2,1.2,a*a),want.z+L(.1,1.15,Math.sin(a*UP))+.45*Math.sin(a*PI));wp=L(-.85,1.98,a);wtw=0;k=200;c=22;xk=1500;xc=70;pr=70;wg=2.4}
      else if(act==='throwUp'){t2=0;wl=-.12;wt=-.45;wx.set(1.05,1.75,.5);wp=2.55;wtw=0;LA.to.set(-1.35,3.1,.1);LA.rt=[-1.5,.2,0];gr=.15;wg=1.8;if(!hit2){hit2=true;const f=loose(this.mouth(),aim,9,.01);if(f)f.on=2}}
      else if(act==='throw'){t2=0;wl=.34;wt=.5;want.z=.35;k=150;c=18;af=1;wx.set(1.1,1.75,.2);wp=2.6;wtw=0;LA.to.set(-.35,2.15,1.65);LA.rt=[-.25,0,0];gr=.05}
      else if(act==='decree'){t2=0;const a=io(cl(at/.4));wl=-.12;wn=-.1;wx.set(1.05,L(2.1,3.0,a),.5);wp=.0;wtw=.7;LA.to.set(-1.25,2.2,.8);LA.rt=[-.4,.3,2.7];gr=.15;wg=1.5+a}
      else if(act==='rain'){t2=0;wl=.2;want.z=.15;wx.set(.95,2.35,1.05);wp=1.42;wtw=0;xk=300;xc=26;pr=24;LA.to.set(-1.3,1.9,.5);gr=.9;wg=2.1}
      else if(act==='crouch'){wl=.3;want.y=1.5;wx.set(0,1.9,.95);wg=2}
      else if(act==='pounce'){wg=2.2;if(at<.8){const a=cl((at-.1)/.18);wl=L(-.1,.55,a);want.set(0,L(1.9,1.2,a),0);wx.set(0,L(3.1,1.95,a),.92);wtw=0;xk=1200;xc=60;pr=60;k=300;c=28}}
      else if(act==='reel'){const q=1-u;t2=0;wl=-.36*q+.1*Math.sin(at*9)*q;wn=-.25;want.set(.22*Math.sin(at*7)*q,1.62,-.45*q);wz=.16*Math.sin(at*8)*q;wx.set(1.25,1.9,.2);wp=2.5;wtw=0;LA.to.set(-1.35,2.3+.25*Math.sin(at*8),.5);LA.rt=[-.8,0,0];gr=.3;k=36;c=6}
      else if(act==='bound'){t2=1;wl=.34+.05*Math.sin(at*15);wn=.1*Math.sin(at*11);want.set(.04*Math.sin(at*13),1.4,0);wx.set(0,1.85,.85);k=90}
      else if(act==='clawUp'){wl=.02;wx.set(.95,2.0,.2);wp=1.35;wy=1.9;wtw=UP;xk=120;xc=16;wg=1.8}
      else if(act==='claw'){const a=cl(at/.17);wl=.28;want.z=.4;wx.set(L(.95,-.45,a),L(2.0,1.5,a),L(.2,1.15,Math.sin(a*PI*.6)));wp=1.52;wy=L(1.9,-1.1,a);wtw=UP;xk=1200;xc=60;pr=60;k=160;c=20;wg=2.2}
      // he will not fall: he goes down on one knee, both hands on the sword
      else if(act==='die'){const a=cl(at/.55);if(at<.55){t2=0;wl=-.28*a;wn=-.35;want.set(rr(.03),1.72,-.1);wx.set(1.2,2.3,.4);wp=2.4;LA.to.set(-1.4,2.4,.5);LA.rt=[-1,0,0];gr=.1;wg=2+3*a}else{const f=cl((at-.55)/.4);want.set(0,L(1.7,.98,f*f),-.05);wl=L(-.28,.42,f);wn=L(-.3,.55,f);wx.set(0,L(2.2,1.75,f*f),.85);xk=200;xc=22;k=150;c=20;wg=Math.max(.05,2-2.2*f)}}
      if(dt>0){spring(P,Pv,want,k,c,dt);spring(X,Xv,wx,xk,xc,dt)}
      const s1=pr>20?26:9;ln+=(wl-ln)*e(s1);tw+=(wt-tw)*e(af?22:8);nod+=(wn-nod)*e(9);tilt+=(wz-tilt)*e(14);ph+=(wp-ph)*e(pr);yw+=(wy-yw)*e(pr);rz+=(wr-rz)*e(pr);rl+=(wtw-rl)*e(pr>20?40:10);two+=(t2-two)*e(16);glow+=(wg-glow)*e(9);U.hit.value*=Math.exp(-dt*12);heat.value+=(cl(heatTo+.1*(glow-1),0,1.2)-heat.value)*e(5);
      if(cutV){U.cut.value=cl(U.cut.value+cutV*dt);fade.value=1-U.cut.value;if(U.cut.value<1&&dt>0)for(let i=0;i<4;i++)fx.emit(wpt(g,V(rr(1.1),.1+R()*2.2,rr(.8)+.2)),V(rr(.7),1.2+R()*2,rr(.7)),i%2?'petal':'qi',.15,.02,.9+R()*.6,{soft:true});if(U.cut.value>=1){g.visible=false;cutV=0}}
      /* ---- body ---- */
      B.position.copy(P);const f0=cl(Math.atan2(ta.x-P.x,ta.z-P.z),-.6,.6);B.rotation.y=f0*.25+tw*.25;chest.rotation.set(ln,f0*.3+tw*.75,tilt);head.rotation.set(-ln*.6+nod,cl(f0*.5-tw*.7,-.8,.8),tilt*.6);blood.color.setRGB(3.6,.26,.5).multiplyScalar((.42+.4*glow+.06*Math.sin(now*3.4))*Math.max(.12,fade.value));
      if(dt>0){A.copy(P).add(g.position);if(A.distanceTo(was)>2)was.copy(A);vel.lerp(C.copy(A).sub(was).divideScalar(dt).clampLength(0,8).applyAxisAngle(YU,-g.rotation.y),e(8));was.copy(A)}off.value.set(-vel.x*.07+.05*Math.sin(now*1.1),-vel.y*.05+(gy>.2?.8:0),-vel.z*.09-.1-.06*Math.sin(now*1.7));offH.value.set(-vel.x*.05+.05*Math.sin(now*1.5),-vel.y*.04,-vel.z*.05-.05-.04*Math.sin(now*2.1));B.updateMatrixWorld(true);
      sword.position.copy(X);sword.rotation.set(ph,yw,rz);core.rotation.y=rl;sword.updateMatrix();
      for(const h of arms){A.set(h.s*.72,1.02,-.01);chest.localToWorld(A).applyMatrix4(inv);const from=A.clone(),on=h===RA||two>.5;
        if(on){const y=h===RA?.12:-.2;h.p.lerp(C.set(0,y,0).applyMatrix4(sword.matrix),h===RA?1:e(40));h.v.set(0,0,0);h.gr+=(.92-h.gr)*e(16);q1.copy(sword.quaternion).multiply(new T.Quaternion().setFromEuler(e1.set(0,h.s*(ph>2.6?.5:-.25),h.s*(ph>2.6?-UP:UP))));h.h.quaternion.slerp(q1,h===RA?e(60):e(30));h.r[0]=h.r[1]=h.r[2]=0}
        else{C.copy(h.to);C.y+=P.y-want.y;if(dt>0)spring(h.p,h.v,C,af?420:85,af?32:13,dt);h.gr+=(gr-h.gr)*e(16);for(let i=0;i<3;i++)h.r[i]+=(h.rt[i]-h.r[i])*e(af?24:13);h.h.quaternion.slerp(q1.setFromEuler(e1.set(h.r[0],h.r[1],h.r[2],'YXZ')),e(30));e1.order='XYZ'}
        h.grip.value=h.gr;const d=h.p.clone().sub(from),l=d.length(),m=(AU+AL)*.99;if(l>m)on?from.addScaledVector(d,1-m/l):h.p.copy(from).addScaledVector(d,m/l);limbTo(h.up,h.lo,from,h.p,AU,AL,V(h.s*.95,-.55,-.35));h.h.position.copy(h.p);if(on)h.h.position.add(C.set(0,.02,-.08).applyQuaternion(h.h.quaternion))}
      const kn=cl((1.4-P.y)/.42);for(const l of legs){A.set(l.s*.2,-.1,0).applyEuler(B.rotation).add(P);const walk=arr<1?Math.sin(rise*11)*l.s:0,f=V(l.s*L(.3,.36,kn),.12+Math.max(0,walk)*.18+(l.s<0?.05*kn:0),(l.s>0?.24:-.16)+walk*.3+(l.s>0?.2*kn:-.55*kn)+P.z*.45);l.f.position.set(f.x,f.y-.1,f.z);l.f.rotation.set(l.s<0?.9*kn:0,l.s*.25,0);limbTo(l.up,l.lo,A.clone(),f,LU,LLO,V(l.s*.22,.05,1))}
      /* ---- fires and light ---- */
      const lv=(act==='die'?cl(1.4-at):1)*(hide?0:1),put=fires.put;g.updateMatrixWorld(true);const h0=(x,y,z,m)=>m.localToWorld(A.set(x,y,z)).applyMatrix4(inv);
      if(!hide){[-1,1].forEach((s,i)=>put(i,h0(s*.17,.06,.33,head),(.07+.035*glow)*lv,.4+.3*glow));put(2,h0(.86,1.32,-.25,chest),(.3+.12*glow)*lv,.42,0);put(3,h0(-.86,1.32,-.25,chest),(.3+.12*glow)*lv,.42,1);put(4,h0(0,.84,.6,chest),(.1+.06*glow)*lv,.35);for(let i=0;i<4;i++)put(5+i,h0(0,.75+.62*i,.0,core),(.1+.11*glow)*lv*(1-.12*i),.36+.08*glow,i%2);const hf=F.find(q=>q.on===2);hf?put(9,A.copy(hf.p).applyMatrix4(inv),.8*hf.s,.55,0):put(9,A,0,0);fires.done();fx.lit(chest.localToWorld(V(0,.8,.9)),'#ff3a5e',(5+5*glow)*lv*fade.value)}
      if(dt>0&&R()<.35&&lv>.3&&!hide)fx.emit(wpt(g,V(rr(1.1),.1+R(),rr(.8))),V(rr(.3),.7+R()*1.2,rr(.3)),R()<.5?'qi':'petal',.11,.02,1+R(),{soft:true});
      /* ---- on the ground ---- */
      {const w=halo.material.uniforms,on=arr>=1&&act!=='pounce'&&act!=='crouch'&&!cutV;w.o.value+=((on?act==='die'?.3:.95:0)-w.o.value)*e(on?5:9);w.k.value=Math.max(0,glow-1);halo.visible=w.o.value>.02;halo.position.copy(room.at).setY(FL+.035);halo.scale.setScalar(2.35*(.75+.25*w.o.value))}
      if(arr>=1&&rise-dt<1.1+1e-6&&dt>0){fx.ring(room.at.clone().setY(FL+.08),4.6,HUE);fx.dust(wpt(g,V(0,.1,.9)),14)}
      moonT+=dt;if(moonT>0&&moonT<.5){const q=moonT/.5;moon.visible=true;moon.position.lerpVectors(mA,mB,1-Math.pow(1-q,1.6));mU.o.value=cl(moonT/.05)*(1-q*q);moon.scale.setScalar(.75+.35*q);fx.lit(moon.position,HUE,24*(1-q));if(dt>0)for(let i=0;i<4;i++)fx.emit(moon.position.clone().add(V(rr(.4),rr(1.2),rr(.4))),V(rr(1),rr(1),rr(1)),i%2?'petal':'qi',.2,.03,.45,{soft:true})}else moon.visible=false;
      const st=thorns.update(dt);if(st<.35&&dt>0)for(let i=0;i<2;i++)fx.emit(mA.clone().lerp(mB,.2+st*1.6).setY(FL+.1),V(rr(1.6),2+R()*3,rr(1.6)),i?'petal':'dust',.2,.1,.5,{g:5});
      /* ---- gates ---- */
      if(act==='decree')for(let i=0;i<7;i++){const q=Gt[i];if(!q.on&&at>q.w){open(i,q.at,q.dir,.62);fx.impact(q.at,.3,'#c86aff')}}
      if(act==='rain'){const n=Math.min(21,Math.floor(at/.068));while(shot<n){const q=Gt[(shot*3)%7],f=foes[shot%foes.length],d=room.at.clone().sub(f).setY(0).normalize(),miss=shot%4===3,to=miss?f.clone().addScaledVector(d,.6+R()*1.2).add(V(-d.z,0,d.x).multiplyScalar((shot%8<4?1:-1)*(.9+R()*.7))).setY(FL+.45):f.clone().addScaledVector(d,.85).add(V(-d.z,0,d.x).multiplyScalar(rr(.5))).setY(FL+.8+R()*.7);if(q.at)loose(q.at,to,.2,.62,miss);shot++}if(at>1.55)for(let i=0;i<7;i++)shut(i)}
      gates.visible=false;Gt.forEach((q,i)=>{q.k+=((q.on?1:0)-q.k)*e(q.on?16:12);const s=q.k*q.r;if(s>.02)gates.visible=true;O.position.copy(q.p);O.lookAt(C.copy(q.p).add(q.d));O.scale.setScalar(s>.02?s:0);O.updateMatrix();gates.setMatrixAt(i,O.matrix)});gates.instanceMatrix.needsUpdate=true;
      /* ---- swords in the air ---- */
      let any=false;F.forEach((f,i)=>{let tr=0;if(f.on===2){if(act!=='throwUp'&&act!=='throw'&&act!=='idle'){f.on=0}else{any=true;f.t+=dt;f.s=L(.01,1,io(cl(f.t/.5)));LA.h.localToWorld(f.p.set(0,.12,.95));f.d.copy(aim).setY(FL+1).sub(f.p).normalize();if(act==='idle'&&f.t>2.5)f.on=0}}
        else if(f.on===1){any=true;f.t+=dt;const q=f.t/f.dur;if(q<1){f.p.lerpVectors(f.from,f.to,q);tr=cl(q*4)*2.6}else{f.p.copy(f.to);if(!f.hit){f.hit=1;if(f.stick){fx.dust(f.p.clone().setY(FL+.05),4)}else if(f.dur<.3){burst(f.p,6);f.on=0}}if(f.stick){const z=f.t-f.dur;if(z>1.3)f.s*=Math.exp(-dt*9);if(z>1.8)f.on=0}}}
        if(!f.on)f.hit=0;O.position.copy(f.p);O.quaternion.setFromUnitVectors(YU,f.d);O.scale.setScalar(f.on?f.s*(f.on===2?.8:.72):0);O.updateMatrix();blades.setMatrixAt(i,O.matrix);O.scale.set(f.on&&tr?.3:0,f.on&&tr?tr:0,1);O.updateMatrix();trailG.setMatrixAt(i,O.matrix)});blades.visible=trailG.visible=any;blades.instanceMatrix.needsUpdate=trailG.instanceMatrix.needsUpdate=true}};
  g.traverse(q=>{if(q.isMesh){q.frustumCulled=false;if(q.material===trim||q.material===blood)q.castShadow=false}});return o}
