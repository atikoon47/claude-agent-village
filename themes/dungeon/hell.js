/* The lord of hell: the floor opens under him and stays open. Red skin over a fire that shows through where he has been hit, horns wider
   than a door, black iron, an axe made for two hands. And he is never alone: round the edge of the pit his dead are waiting, up to the
   chest in the stone, until he strikes the ground and calls. Then they climb out, and run. */
import * as T from 'three';
import { slab, cyl, sph, cone, NOISE } from './world.js';
import { V, cl, L, io, rr, burnKit, spring, model } from './monster.js';
import { sheet, soft, wind } from './sovereign.js';
import { inst, COVER } from './blades.js';
import { cast, hull } from './legion.js';
import { skull, handShape, flames, grove, gripHand, horn, limb, joint, one, limbTo, dresser } from './fiends.js';
const R=Math.random,PI=Math.PI,TAU=PI*2,outE=x=>1-Math.pow(1-x,3),buf=(P,k)=>new T.Float32BufferAttribute(P,k);
const RED='#7c1b1b',RED2='#4c0e13',RED3='#9c2a22',IRON='#2a2738',IRON2='#3f3a54',GOLD='#c98a34',GOLD2='#7d5220';

/* ---------------- shapes ---------------- */
// his face: a ball with a brow, a snout and hollow cheeks pressed into it. It looks along +z
function face(nu=60,nv=46){const g=new T.SphereGeometry(1,nu,nv),p=g.attributes.position,C=[],d=V(),q=V(),c0=new T.Color(RED),c1=new T.Color('#24060b'),c2=new T.Color('#030102'),c3=new T.Color('#97301f'),c=new T.Color,
    at=(x,y,z,w)=>{const l=Math.hypot(x,y,z);return Math.exp(-(d.distanceToSquared(q.set(x/l,y/l,z/l)))/(w*w))},two=(x,y,z,w)=>Math.max(at(x,y,z,w),at(-x,y,z,w));
  for(let i=0;i<p.count;i++){d.fromBufferAttribute(p,i);const eye=Math.max(two(.34,.02,.92,.17),two(.48,.1,.85,.14)),brow=Math.max(two(.16,.14,.96,.13),two(.36,.27,.88,.15),two(.56,.4,.72,.14)),nose=Math.max(at(0,-.1,1,.12),at(0,-.2,.98,.13)),wing=two(.13,-.26,.95,.075),mouth=at(0,-.5,.87,.24),bone=two(.66,-.12,.72,.18),hollow=two(.56,-.48,.68,.18),low=cl(-d.y*1.2),
      k=1-.3*eye+.24*brow+.3*nose+.12*wing+.14*mouth+.2*bone-.2*hollow+.05*Math.max(at(0,.42,.9,.1),two(.2,.5,.85,.08))-.1*at(0,.2,.98,.06);
    p.setXYZ(i,d.x*k*L(.42,.33,low),d.y*k*.47,d.z*k*(d.z>0?.42:.46));c.copy(c0).lerp(c1,cl(.2+.7*hollow+.35*low+.5*cl(-d.z)));c.lerp(c3,cl(.7*brow+.6*nose+.6*bone-.8*eye));c.lerp(c2,.95*io(cl(eye*2.6-.75)));C.push(c.r,c.g,c.b)}
  g.setAttribute('color',buf(C,3));g.computeVertexNormals();return g}
// one of his blades: a half moon in the y-z plane, thin; edge: only the part that glows
function moon(edge){const s=new T.Shape;if(edge){s.moveTo(.7,.98);s.quadraticCurveTo(1.32,0,.7,-.98);s.quadraticCurveTo(1.12,0,.7,.98)}else{s.moveTo(.06,.2);s.quadraticCurveTo(.4,.3,.68,.94);s.quadraticCurveTo(1.17,0,.68,-.94);s.quadraticCurveTo(.4,-.3,.06,-.2);s.lineTo(.06,.2)}const g=new T.ExtrudeGeometry(s,{depth:edge?.03:.05,bevelThickness:edge?.012:.03,bevelSize:edge?.0:.03,bevelSegments:1,curveSegments:14});g.translate(0,0,edge?-.015:-.025);g.rotateY(-PI/2);return g}

/* ---------------- painted once: the cloth ---------------- */
let capeT=null;const capeTex=()=>{if(capeT)return capeT;const W=1024,H=512,cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d'),g=c.createLinearGradient(0,0,0,H);for(const[k,q]of[[0,'#1a0d14'],[.45,'#3c0b14'],[.8,'#5c0f16'],[1,'#7a1c10']])g.addColorStop(k,q);c.fillStyle=g;c.fillRect(0,0,W,H);
  c.strokeStyle='#ff6a3018';c.lineWidth=3;for(let i=0;i<24;i++){c.beginPath();c.moveTo(i*44,0);c.bezierCurveTo(i*44+14,H*.3,i*44-14,H*.7,i*44+5,H);c.stroke()}
  c.fillStyle='#c98a34';c.fillRect(0,H*.68,W,5);c.fillRect(0,H*.71,W,2);
  // a row of tongues of fire, and an eye between each two
  for(let i=0;i<10;i++){const x=(i+.5)*W/10,y=H*.68;c.fillStyle='#c98a34';c.beginPath();c.moveTo(x-30,y);c.bezierCurveTo(x-34,y-40,x-4,y-50,x-10,y-96);c.bezierCurveTo(x+18,y-70,x+10,y-48,x+20,y-34);c.bezierCurveTo(x+26,y-44,x+24,y-54,x+22,y-62);c.bezierCurveTo(x+42,y-34,x+36,y-10,x+30,y);c.fill();c.fillStyle='#5c0f16';c.beginPath();c.moveTo(x-12,y);c.bezierCurveTo(x-14,y-20,x+2,y-26,x,y-44);c.bezierCurveTo(x+16,y-24,x+16,y-8,x+12,y);c.fill()}
  capeT=new T.CanvasTexture(cv);capeT.colorSpace=T.SRGBColorSpace;capeT.wrapS=T.RepeatWrapping;capeT.anisotropy=8;return capeT};

/* ---------------- one of the dead, a head and a half shorter than a hero ---------------- */
// parts: 1, 2 legs (weight 1: below the knee), 3 the arm with the shield, 4 the other arm, 5 a helmet, 7 a spear, 8 a sword
const B1=[.33,.235,.12],B2=[.19,.125,.065],RU=[.15,.05,.03],IR=[.1,.085,.12],EY=[3.4,.75,.08],CL=[.12,.012,.018];
function dead(){const sk=skull(20,14),l=[[sk,B1,[0,1.42,.04],[.37]],[slab(.15,.06,.12,.02),B1,[0,1.24,.1]],[cyl(.032,.036,.52,6),B2,[0,.99,-.03]],[slab(.25,.1,.14,.03),B2,[0,.78,0]],[slab(.2,.34,.02,.006),CL,[0,.6,.085,-.08]],[slab(.22,.3,.02,.006),CL,[0,.6,-.085,.08]],[slab(.05,.24,.03,.01),B1,[0,1.06,.13]]];
  for(const s of[-1,1]){l.push([sph(.03,6),EY,[s*.057,1.41,.155]],[sph(.052,7),[.012,.006,.006],[s*.06,1.41,.128]],[cyl(.03,.03,.2,5),B1,[s*.11,1.22,.02,0,0,1.5]],[sph(.1,8),s>0?RU:IR,[s*.22,1.23,0],[1.1,.8,1]]);
    const a=s>0?3:4;l.push([cyl(.028,.024,.32,6),B1,[s*.23,1.04,0],[],[a]],[cyl(.026,.022,.3,6),B1,[s*.23,.89,.14,1.57],[],[a]],[sph(.045,6),B2,[s*.23,.89,0],[],[a]],[slab(.08,.06,.1,.02),B1,[s*.23,.89,.31],[],[a]]);
    const g=s>0?1:2;l.push([cyl(.04,.03,.36,6),B1,[s*.09,.58,0],[],[g]],[sph(.045,6),B2,[s*.09,.4,.01],[],[g,1]],[cyl(.03,.024,.36,6),B1,[s*.09,.21,0],[],[g,1]],[slab(.085,.05,.2,.02),B2,[s*.09,.03,.05],[],[g,1]],[cyl(.045,.04,.16,7),RU,[s*.09,.22,0],[],[g,1]])}
  for(let i=0;i<4;i++)l.push([new T.TorusGeometry(.145-.012*Math.abs(i-1),.018,4,12),B1,[0,1.18-.085*i,.035,1.5],[1,.78,1]]);
  l.push([cyl(.25,.25,.035,9),RU,[.24,.93,.37,1.57],[],[3],1],[new T.TorusGeometry(.245,.022,4,12),IR,[.24,.93,.375],[],[3]],[cone(.07,.13,6),IR,[.24,.93,.44,1.57],[],[3]]);
  l.push([slab(.06,.72,.018,.008),IR,[-.23,1.32,.33],[],[8]],[slab(.02,.66,.026,.006),[.5,.1,.02],[-.205,1.3,.33],[],[8]],[slab(.2,.035,.05,.012),RU,[-.23,.96,.33],[],[8]],[cyl(.016,.016,1.7,5),B2,[-.23,1.0,.33],[],[7]],[cone(.05,.3,4),IR,[-.23,1.95,.33],[],[7]]);
  l.push([new T.SphereGeometry(.205,10,6,0,TAU,0,1.6),IR,[0,1.45,.02],[1,1.05,1.12],[5]],[new T.TorusGeometry(.205,.02,4,14),RU,[0,1.45,.02,1.57],[1,1.12,1],[5]],[cone(.045,.24,5),RU,[.2,1.6,.02,0,0,-.7],[],[5]],[cone(.045,.24,5),RU,[-.2,1.6,.02,0,0,.7],[],[5]],[slab(.035,.17,.03,.008),IR,[0,1.38,.23],[],[5]]);
  // every triangle knows which lump of him it belongs to, so that he breaks in lumps
  const g=cast(l),p=g.attributes.position,b=[],f=x=>Math.floor(x*4.5);for(let i=0;i<p.count;i+=3){const m=k=>(p.getComponent(i,k)+p.getComponent(i+1,k)+p.getComponent(i+2,k))/3,q=[f(m(0)),f(m(1)),f(m(2))];b.push(...q,...q,...q)}g.setAttribute('b',buf(b,3));return g}
const DEAD_V=`attribute vec3 color;attribute vec2 a;attribute vec3 b;attribute vec4 i0,i1,i2;uniform float t,fl;varying vec3 n,v,c;varying float H,D;
mat2 rt(float x){float c=cos(x),s=sin(x);return mat2(c,s,-s,c);}vec3 h3(vec3 p){p=fract(p*vec3(.3183,.3678,.2718)+.13);p+=dot(p,p.yzx+19.2);return fract((p.xxy+p.yzz)*p.zyx);}
void main(){vec3 p=position,N=normal;float P=a.x,g=i1.z,ph=i1.y,ty=i2.y;c=color;D=i2.x;bool off=(P==5.&&ty<.4)||(P==7.&&ty<.62)||(P==8.&&ty>=.62);
 if(P>.5&&P<2.5){float q=ph+(P>1.5?3.1416:0.),s=sin(q)*.85*g,k=max(0.,cos(q))*1.3*g;if(a.y>.5){p.yz=rt(k)*(p.yz-vec2(.4,0.))+vec2(.4,0.);N.yz=rt(k)*N.yz;}p.yz=rt(s)*(p.yz-vec2(.77,0.))+vec2(.77,0.);N.yz=rt(s)*N.yz;}
 else if(P>2.5&&P<3.5){float x=-.55*i2.w-.12*sin(ph)*g;p.yz=rt(x)*(p.yz-vec2(1.2,0.))+vec2(1.2,0.);N.yz=rt(x)*N.yz;}
 else if(P==4.||P==7.||P==8.){float x=-1.55*i2.w+.12*sin(ph+1.)*g;p.yz=rt(x)*(p.yz-vec2(1.2,0.))+vec2(1.2,0.);N.yz=rt(x)*N.yz;}
 {float r=.3*g+.06*sin(t*2.+i2.z);p.yz=rt(r)*(p.yz-vec2(.5,0.))+vec2(.5,0.);N.yz=rt(r)*N.yz;p.y+=abs(sin(ph))*.07*g;}
 if(D>0.){vec3 k=h3(b+i2.z)-.5,m=(b+.5)/4.5;float w=D*(k.x+k.z)*9.;p-=m;p.yz=rt(w)*p.yz;p.xy=rt(w*.7)*p.xy;p+=m;p+=(k*vec3(3.4,2.2,3.4)+vec3(0.,1.1,-.9))*D*(1.6-.6*D);p.y=max(p.y-2.6*D*D,.03);}
 float C=cos(i1.x),S=sin(i1.x);p.xz=vec2(C*p.x+S*p.z,C*p.z-S*p.x);N.xz=vec2(C*N.x+S*N.z,C*N.z-S*N.x);vec4 W=modelMatrix*vec4(p*i0.w+i0.xyz,1.);H=W.y-fl;n=mat3(modelMatrix)*N;v=cameraPosition-W.xyz;gl_Position=off||i0.w<=0.?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*W;}`,
 DEAD_F=`varying vec3 n,v,c;varying float H,D;uniform float t;void main(){if(D>.55&&fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.99,78.23)))*43758.5)<(D-.55)*2.3)discard;vec3 N=normalize(n);if(!gl_FrontFacing)N=-N;float f=1.-abs(dot(N,normalize(v))),l=max(0.,dot(N,normalize(vec3(-.35,.75,.55))));vec3 o=c*(.3+1.15*l)+c*vec3(2.4,.7,.15)*max(0.,.25-N.y*.6)*smoothstep(1.3,0.,H);o+=vec3(1.3,.32,.05)*pow(f,2.4)*.55;o+=vec3(2.2,.5,.04)*smoothstep(.16,0.,H)*.7;gl_FragColor=vec4(o,1.);}`;

/* ---------------- the ground, open ---------------- */
const MOLTEN=NOISE+'uniform float t,K,o;float web(vec2 w){return max(smoothstep(.055,.0,abs(ns(vec3(w*1.5+9.,1.))-.5)),.8*smoothstep(.04,.0,abs(ns(vec3(w*3.4,4.))-.5)));}vec3 mol(vec2 w){float m=ns(vec3(w*2.2,t*.35))*.6+ns(vec3(w*5.5,t*.6+7.))*.4;return mix(vec3(.75,.05,.004),mix(vec3(1.9,.32,.025),vec3(3.0,1.15,.16),smoothstep(.62,.85,m)),smoothstep(.34,.7,m));}';
const earth=(fs,un)=>new T.ShaderMaterial({...COVER,uniforms:un,vertexShader:'varying vec2 q;void main(){q=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 q;'+MOLTEN+fs});
// a round pit. K: how far it reaches, o: how much of it is open
const pit=(clock,r)=>{const u={t:clock,K:{value:0},o:{value:0}},m=new T.Mesh(new T.PlaneGeometry(r*2,r*2).rotateX(-PI/2),earth('void main(){float l=length(q),n=ns(vec3(q*1.6,3.)),e=K-l-(n-.5)*.9;if(e<0.)discard;float w=web(q),a=smoothstep(0.,.25,e),op=smoothstep(.0,.28,e-(1.-o)*K-(n-.5)*.5);vec3 c=mix(vec3(.018,.007,.012),mol(q),max(op,w*smoothstep(0.,.6,e)*.75));c+=vec3(.55,.09,.01)*smoothstep(.5,0.,abs(e-(1.-o)*K))*.6*step(.05,o);gl_FragColor=vec4(c*a,a*.95);}',u));m.renderOrder=1;m.frustumCulled=false;return{m,u,k:0,o:0}};

export function makeHell(S,fx,room){
  const g=new T.Group;S.add(g);g.position.copy(room.at);g.rotation.y=room.yaw;g.visible=false;const{U,burn}=burnKit('vec3(5.,1.6,.3)','vec3(1.,.5,.2)*.3'),clock={value:0},fade={value:1},FL=room.at.y,heat={value:.1};let heatTo=.1;
  const dress=dresser('hell',burn,clock,heat),flesh=(k,vs,cr=2.6)=>dress(new T.MeshLambertMaterial({vertexColors:true,emissive:'#1a0403',emissiveIntensity:.5}),k,'vec3(1.9,.42,.1)*(.12+vColor.r)',cr,vs),skin=flesh('skin'),bony=dress(new T.MeshLambertMaterial({vertexColors:true,emissive:'#2a1c10',emissiveIntensity:.5}),'bony','vec3(1.1,.75,.7)*(.1+vColor.r)'),
    iron=dress(new T.MeshStandardMaterial({vertexColors:true,roughness:.36,metalness:.7,flatShading:true,emissive:'#140a10',emissiveIntensity:.6}),'iron','vec3(.45,.3,.95)'),gold=dress(new T.MeshStandardMaterial({vertexColors:true,roughness:.33,metalness:.75,flatShading:true,emissive:'#4a2408',emissiveIntensity:.5}),'gold','vec3(.4,.2,.06)'),lava=burn(new T.MeshBasicMaterial({color:new T.Color(3.4,.95,.1)}));lava.customProgramCacheKey=()=>'helllava';
  const off={value:V()},cloth=(rag,k)=>{const m=burn(soft({map:capeTex(),emissive:'#ffffff',emissiveMap:capeTex(),emissiveIntensity:.28},off,'vec3(.5,.22,.75)',`float rg=ns(vec3(vp.x*6.,vp.y*2.6,vp.z*6.))*.6+ns(vp*17.)*.4,ed=${rag}+.45*rg-vs;if(ed<0.)discard;outgoingLight*=smoothstep(-.02,.2,ed);outgoingLight+=vec3(3.2,.75,.06)*smoothstep(.055,.0,ed)*step(.3,vs);if(!gl_FrontFacing)outgoingLight*=.4;`));m.customProgramCacheKey=()=>'hellcloth'+k;return m},cape=cloth(.66,'a'),apron=cloth(.72,'b');
  const mesh=(to,geo,mt,shadow=true)=>{const m=new T.Mesh(geo,mt);m.castShadow=shadow;m.frustumCulled=false;to.add(m);return m},grp=(to,x=0,y=0,z=0)=>{const q=new T.Group;q.position.set(x,y,z);q.rotation.order='YXZ';to.add(q);return q};

  /* ---- the body: hips, chest, head, jaw ---- */
  const B=grp(g),chest=grp(B,0,.1,0),head=grp(chest,0,1.72,.2),jaw=grp(head,0,-.16,.04),UP=PI/2;
  model(B,p=>{p(hull([[-.32,0,.3,.26,.28,UP],[-.12,0,.5,.36,.36,UP],[.12,0,.53,.36,.38,UP],[.3,0,.49,.34,.38,UP]],18),iron,IRON);p(new T.TorusGeometry(.52,.065,6,28),gold,GOLD,0,.14,.01,1.57,0,0,[1,.74,1]);
    // plates that hang round the hips
    for(let i=0;i<8;i++){const a=(i<4?.62+i*.42:TAU-.62-(i-4)*.42),x=Math.sin(a)*.55,z=Math.cos(a)*.42;p(slab(.34,.62,.06,.03),iron,i%2?IRON:IRON2,x*1.07,-.22,z*1.07,.2*Math.cos(a),a,0);p(slab(.36,.07,.09,.02),gold,GOLD,x*1.17,-.49,z*1.17,.2*Math.cos(a),a,0);p(cone(.04,.14,4),gold,GOLD2,x*1.14,-.25,z*1.17,1.57,0,-a)}});
  mesh(B,sheet(12,14,(u,v)=>{const x=(u-.5)*(.52+.12*v);return V(x,.12-1.5*v,.42+.16*Math.sin(v*2.2)-x*x*.5)},(u,v)=>v*.95,.1,.42),apron);
  const belt=mesh(B,skull(30,22),bony);belt.scale.setScalar(.42);belt.position.set(0,.16,.46);belt.rotation.x=.1;
  model(chest,p=>{p(hull([[.0,0,.47,.33,.36,UP],[.2,.01,.46,.32,.39,UP],[.42,.02,.54,.35,.44,UP],[.68,.02,.74,.42,.5,UP],[.92,0,.92,.47,.54,UP],[1.12,-.04,.95,.45,.49,UP],[1.3,-.07,.74,.38,.38,UP],[1.44,-.05,.44,.32,.3,UP],[1.6,.03,.29,.28,.28,UP],[1.78,.1,.25,.24,.24,UP]],26),skin,RED);
    for(const s of[-1,1]){p(sph(1,18),skin,RED3,s*.39,.96,.31,0,s*.25,s*.12,[.42,.3,.24]);p(sph(1,14),skin,RED,s*.42,1.36,-.1,0,0,s*-.35,[.42,.2,.28]);p(sph(1,12),skin,RED2,s*.6,.72,-.02,0,0,s*.2,[.26,.42,.34]);for(let i=0;i<3;i++)p(sph(1,10),skin,i?RED:RED3,s*.15,.62-.19*i,.4-.015*i,0,0,0,[.15,.105,.09]);for(let i=0;i<3;i++)p(sph(1,8),skin,RED2,s*(.44+.05*i),.36+.15*i,.26-.03*i,0,s*.6,s*-.6,[.16,.06,.1]);
      // straps, and the plates on the shoulders, one row over the other
      p(slab(.12,.62,.05,.02),iron,IRON,s*.38,1.03,.55,-.2,s*.3,s*-.95);p(slab(.1,.5,.05,.02),iron,IRON,s*.27,.5,.46,.1,s*.35,s*.75);
      for(let i=0;i<3;i++){const k=1-.17*i;p(new T.SphereGeometry(.5*k,14,6,0,TAU,0,1.25),iron,i%2?IRON2:IRON,s*(1.03+.17*i),1.33-.13*i,-.02,0,0,s*(-.42-.34*i),[1.12,.78,1.08]);p(new T.TorusGeometry(.475*k,.034,5,22).rotateX(PI/2).translate(0,.158*k,0),gold,i?GOLD2:GOLD,s*(1.03+.17*i),1.33-.13*i,-.02,0,0,s*(-.42-.34*i),[1.12,.78,1.08])}}
    p(new T.TorusGeometry(.2,.045,6,20),gold,GOLD,0,.8,.57,-.1);
    // a mane, black at the root
    for(let i=0;i<34;i++){const a=.75+(i%17)/16*(TAU-1.5),r=i<17?.4:.56,h=.46+.16*((i*7)%5)/4+(i<17?.14:0);p(cone(.075,h,4).translate(0,h*.45,0),bony,i%3?'#1c0f14':'#381018',Math.sin(a)*r*1.35,1.5-(i<17?0:.14),Math.cos(a)*r*.75-.06,Math.cos(a)*.75,0,-Math.sin(a)*(i<17?.75:1.05))}
    // a collar of iron, and what is chained to it
    p(new T.TorusGeometry(.36,.06,6,22),iron,IRON2,0,1.52,.04,1.45,0,0,[1,.92,1]);for(let i=0;i<7;i++){const a=(i-3)*.36;p(cone(.045,.18,5),gold,GOLD,Math.sin(a)*.4,1.5,.05+Math.cos(a)*.37,1.57,0,-a)}});
  // horns and a skull on the shoulders
  mesh(chest,one([-1,1].flatMap(s=>[[horn([[s*1.12,1.6,-.02],[s*1.35,1.85,-.06],[s*1.42,2.15,-.02],[s*1.3,2.42,.08]],.12,18,'#1c1216','#a88a5a')],[horn([[s*1.42,1.36,-.04],[s*1.7,1.5,-.08],[s*1.86,1.74,-.04]],.09,14,'#1c1216','#a88a5a')],[skull(26,18),[s*1.06,1.44,.42,.1,s*.35,0],.5]])),bony);
  const core=mesh(chest,new T.OctahedronGeometry(.13,1),lava,false);core.position.set(0,.8,.58);
  mesh(chest,sheet(46,18,(u,v)=>{const a=1.5+u*(TAU-3.0),e=Math.min(u,1-u),r=L(.62,1.12,Math.pow(v,.8))+.05*v*Math.sin(a*10);return V(Math.sin(a)*r*1.3,1.42-2.95*Math.pow(v,1.08)-.1*(1-cl(e*8)),Math.cos(a)*r*.62-.2-.42*v*v)},(u,v)=>v*.99),cape);
  /* ---- the head ---- */
  mesh(head,face(),skin);mesh(head,one([-1,1].flatMap(s=>[[horn([[s*.26,.26,.02],[s*.62,.46,-.12],[s*1.0,.62,-.1],[s*1.2,1.0,.04],[s*1.08,1.42,.2],[s*.84,1.66,.36]],.17,44)],[horn([[s*.15,.4,.2],[s*.2,.58,.22],[s*.2,.76,.3]],.06,12)]])),bony);
  model(head,p=>{for(const s of[-1,1]){p(cone(.1,.52,5),skin,RED2,s*.52,.08,-.08,0,s*.5,s*-1.15,[1,1,.4]);p(new T.TorusGeometry(.055,.012,5,12),gold,GOLD,s*.6,-.04,-.05,0,.6,0)}
    for(let i=0;i<6;i++){const a=(i-2.5)*.2,b=i===1||i===4;p(cone(b?.034:.026,b?.15:.09,5),bony,'#e8d6a8',Math.sin(a)*.25,-.3-(b?.02:0),.19+Math.cos(a)*.24,PI,0,0)}
    p(new T.TorusGeometry(.36,.035,6,26),gold,GOLD,0,.29,.0,1.32,0,0,[1,1.02,1]);for(let i=0;i<5;i++){const a=(i-2)*.45;p(cone(.045,.2+.12*Math.cos(a*1.6),4),gold,i%2?GOLD2:GOLD,Math.sin(a)*.37,.42,Math.cos(a)*.37,.15,0,-.2*a)}p(new T.OctahedronGeometry(.05),lava,'#ffffff',0,.31,.385)});
  model(jaw,p=>{p(hull([[-.02,-.02,.27,.1,.2,UP],[-.12,.03,.28,.14,.28,UP],[-.24,.12,.2,.12,.24,UP],[-.31,.2,.1,.08,.12,UP]],14),skin,RED2);for(let i=0;i<5;i++){const a=(i-2)*.24;p(cone(.024,.08,5),bony,'#e8d6a8',Math.sin(a)*.21,-.0,.1+Math.cos(a)*.21,0,0,0)}
    // a beard like iron spikes
    for(let i=0;i<7;i++){const a=(i-3)*.33,h=.36-.055*Math.abs(i-3);p(cone(.05,h,4),bony,i%2?'#1c0f14':'#3a1016',Math.sin(a)*.2,-.3-h*.35,.13+Math.cos(a)*.18,2.75,0,a*.35)}});
  mesh(jaw,one([-1,1].map(s=>[horn([[s*.2,-.06,.2],[s*.27,.02,.3],[s*.27,.2,.33],[s*.22,.32,.29]],.05,12,'#a88a5a','#f0e0b4')])),bony);
  const eyes=[-1,1].map(s=>{const e=mesh(head,sph(.052,8),new T.MeshBasicMaterial({color:new T.Color(4,1.6,.2)}),false);e.position.set(s*.16,.035,.3);e.scale.set(1.25,.62,.8);e.rotation.z=s*.35;return e});

  /* ---- arms, legs ---- */
  const AU=.98,AL=.98,arms=[1,-1].map(s=>{const up=grp(g),lo=grp(g);model(up,p=>{p(limb([[0,-.14],[.2,-.1],[.27,.08],[.25,.3],[.28,.48],[.22,.7],[.17,.88],[.18,.98],[0,1.05]]),skin,RED);p(sph(1,12),skin,RED3,0,-.46,.1,0,0,0,[.19,.26,.17]);p(new T.TorusGeometry(.245,.035,5,18),gold,GOLD2,0,-.7,0,1.57)});
      model(lo,p=>{p(limb([[0,-.1],[.17,-.06],[.235,.12],[.25,.26],[.19,.6],[.13,.86],[.12,1.0],[0,1.02]]),skin,RED);p(cyl(.27,.19,.56,9),iron,IRON,0,-.56,0);p(new T.TorusGeometry(.275,.035,5,18),gold,GOLD,0,-.29,0,1.57);p(new T.TorusGeometry(.2,.03,5,16),gold,GOLD,0,-.83,0,1.57);for(let i=0;i<3;i++)p(cone(.06,.26,5),gold,i%2?GOLD2:GOLD,s*.27,-.4-.15*i,0,0,0,s*-1.75)});
      const q=gripHand(handShape(s,{r:.066,seg:joint,c1:RED,c2:RED2,tip:'#120a0e',palm:[2.1,1.25,2.0]}),vs=>flesh('hand',vs));g.add(q.h);q.h.scale.setScalar(.92);return{s,up,lo,h:q.h,grip:q.grip,gr:.2,p:V(s*1.4,2,.8),v:V(),to:V(),e:V(),r:[0,0,0],rt:[0,0,0]}}),[RA,LA]=arms;
  const LU=.86,LLO=.86,legs=[1,-1].map(s=>{const up=grp(g),lo=grp(g),f=grp(g);model(up,p=>{p(limb([[0,-.1],[.26,-.04],[.3,.16],[.27,.45],[.19,.76],[.17,.9],[0,.94]]),skin,RED2);p(cyl(.31,.24,.5,9),iron,IRON,0,-.42,.02)});model(lo,p=>{p(cyl(.2,.24,.36,9),iron,IRON2,0,-.2,0);p(cyl(.24,.15,.44,9),iron,IRON,0,-.56,0);p(sph(.21,10),iron,IRON2,0,-.02,.05);p(cone(.07,.26,5),gold,GOLD,0,.0,.3,1.57);p(new T.TorusGeometry(.2,.03,5,16),gold,GOLD,0,-.77,0,1.57)});model(f,p=>{p(limb([[0,-.32],[.15,-.3],[.2,-.12],[.27,.1],[.28,.14],[0,.14]],10),bony,'#1a1014',0,0,.06,-.12,0,0,[1,1,1.25]);p(slab(.05,.3,.5,.02),bony,'#070406',0,-.02,.2)});return{s,up,lo,f}});
  /* ---- the axe. It stands along y, the blades look along z ---- */
  const axe=grp(g);axe.rotation.order='YXZ';model(axe,p=>{p(cyl(.05,.055,3.7,8),iron,IRON2,0,-.05,0);for(let i=0;i<7;i++)p(cyl(.066,.066,.07,8),i%2?gold:iron,i%2?GOLD2:'#4a1a1a',0,-1.0+i*.17,0);for(const s of[-1,1]){p(moon(false).rotateY(s>0?0:PI),iron,IRON2,0,1.42,0);p(moon(true).rotateY(s>0?0:PI),lava,'#ffffff',0,1.42,0);p(new T.TorusGeometry(.17,.035,5,16),gold,GOLD,0,1.42+s*.24,0,1.57)}p(cyl(.13,.13,.5,8),iron,IRON,0,1.42,0);p(cone(.085,.62,5),iron,IRON2,0,2.05,0);p(cone(.07,.34,6),gold,GOLD,0,-2.05,0,PI)});
  mesh(axe,one([-1,1].flatMap(s=>[[skull(26,18),[s*.1,1.44,0,0,s*PI/2,0],.44],[horn([[s*.12,1.58,.0],[s*.2,1.82,.14*s],[s*.16,2.0,.3*s]],.05,12)]])),bony);
  /* ---- fires: 0 1 eyes, 2 crown, 3-5 beard and shoulders, 6 palm, 7 8 axe, 9 what he throws, 10-13 the pit ---- */
  const FN=14,fires=flames(FN,clock,fade,['vec3(1.1,.12,.01)','vec3(.9,.05,.02)','vec3(2.4,.8,.08)','vec3(2.2,.4,.06)','vec3(3.2,2.2,.8)']);g.add(fires.mesh);

  /* ---- the ground ---- */
  const well=pit(clock,3.7),mark=pit(clock,1.9);S.add(well.m,mark.m);well.m.position.copy(room.at).setY(FL+.035);well.m.visible=mark.m.visible=false;
  // the crack that runs from the axe to whoever it was meant for
  const rift={t:clock,K:{value:0},o:{value:0}},RL=5.4,crack=mesh(S,new T.PlaneGeometry(2.6,RL).rotateX(-PI/2).translate(0,0,RL/2),earth(`void main(){float x=q.y/${RL.toFixed(1)},j=(ns(vec3(q.y*1.3,2.,5.))-.5)*1.1+(ns(vec3(q.y*4.,7.,5.))-.5)*.35,w=(.34*(1.-x)*smoothstep(0.,.08,x)+.05)*o,b=ns(vec3(q*2.4,1.)),e=w-abs(q.x-j)*(.8+.5*b);float br=(.10+.8*w)-abs(q.x-j)-.35*(b-.35);if(x>K||br<0.)discard;float a=smoothstep(0.,.12,br)*smoothstep(1.,.85,x);vec3 c=mix(vec3(.02,.008,.012)+vec3(1.4,.2,.02)*web(q)*o,mol(q)*1.15,smoothstep(0.,.07,e));gl_FragColor=vec4(c*a,a);}`,rift),false);crack.renderOrder=1;crack.visible=false;let riftT=9;
  const SHN=26,shard=(()=>{const q=new T.ConeGeometry(.17,1,5,3).translate(0,.5,0),p=q.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setX(i,p.getX(i)*(1+.25*Math.sin(y*9))+.16*y*y);p.setZ(i,p.getZ(i)*.7)}const f=q.toNonIndexed();f.computeVertexNormals();return f})(),shards=grove(S,shard,SHN,'vec3 c=mix(vec3(.05,.022,.026),vec3(.13,.075,.09),h)*(.5+1.3*l)+vec3(1.3,.32,.05)*pow(f,2.6)*.6+vec3(3.2,.7,.06)*smoothstep(.34,-.05,h);',1.0);
  function split(to){const d=to.clone().sub(room.at).setY(0),l=d.length();d.divideScalar(l);const x=V(-d.z,0,d.x),st=Math.max(.6,l-2.2);crack.position.copy(room.at).addScaledVector(d,st).setY(FL+.045);crack.rotation.y=Math.atan2(d.x,d.z);riftT=0;rift.K.value=0;crack.visible=true;for(let i=0;i<SHN;i++){const k=i/(SHN-1),q=i%2?1:-1,at=st+.35+k*4.1;shards.put(i,room.at.clone().addScaledVector(d,at).addScaledVector(x,q*(.36+.22*R())).setY(FL),Math.atan2(-x.z*q,x.x*q),(1.25-.7*Math.abs(k-.45))*(.7+.6*R()),.02+k*.2,-.25-.4*R())}shards.go()}
  // a pillar of fire
  const pil={t:clock,o:{value:0},k:{value:0}},pillar=mesh(S,new T.CylinderGeometry(1,1,1,26,18,true).translate(0,.5,0),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:pil,vertexShader:'uniform float t,k;varying vec2 q;varying float F;void main(){float y=position.y,a=atan(position.z,position.x),r=(.95-.35*smoothstep(0.,.25,y)+.75*y*y)*(1.+.1*sin(a*3.+y*9.-t*18.));q=vec2(a,y);vec3 p=vec3(cos(a)*r,y*6.2*k,sin(a)*r);vec4 w=modelMatrix*vec4(p,1.);F=abs(dot(normalize(cameraPosition-w.xyz),vec3(cos(a),0.,sin(a))));gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'varying vec2 q;varying float F;uniform float t,o;'+NOISE+'void main(){float n=ns(vec3(cos(q.x)*1.5,q.y*3.2-t*6.,sin(q.x)*1.5))*.62+ns(vec3(cos(q.x)*4.,q.y*7.-t*11.,sin(q.x)*4.))*.38,d=n*1.25-q.y*.62-(1.-o)*.8;float s=smoothstep(.12,.5,d);vec3 c=mix(vec3(.55,.05,.005),mix(vec3(1.35,.28,.02),vec3(2.0,.95,.18),smoothstep(.5,.85,d)),s);gl_FragColor=vec4(c*smoothstep(.02,.2,d)*(.3+.7*F)*.8,1.);}'}),false);pillar.renderOrder=4;pillar.visible=false;let pilT=9;

  /* ---- the dead ---- */
  const DN=14,AT=8,deadG=inst(dead(),{i0:[new Array(DN*4).fill(0),4],i1:[new Array(DN*4).fill(0),4],i2:[new Array(DN*4).fill(0),4]}),troop=mesh(S,deadG,new T.ShaderMaterial({side:T.DoubleSide,uniforms:{t:clock,fl:{value:FL}},vertexShader:DEAD_V,fragmentShader:DEAD_F}),false),
    D=[...Array(DN)].map((_,i)=>{const a=room.yaw+.8+(i*5%DN)/(DN-1)*(TAU-1.6),r=2.15+.3*((i*3)%4)/3;return{home:room.at.clone().add(V(Math.sin(a)*r,0,Math.cos(a)*r)),yaw0:a,yaw:a,p:V(),y:-2,yt:-2,g:0,ph:R()*9,arm:0,die:0,run:-1,from:V(),to:V(),s:.92+.16*R(),ty:(i*.37)%1,sd:i*3.1,wait:.5+i*.08}});D.forEach(d=>d.p.copy(d.home));let foes=[room.home[0].clone()],army='wait';
  // what he throws
  const ball=grp(S),bs=mesh(ball,skull(30,22),dress(new T.MeshLambertMaterial({vertexColors:true,color:'#6a4034',emissive:'#3a0c02',emissiveIntensity:.8}),'ball','vec3(2.2,.42,.03)',2.4));bs.scale.setScalar(1.05);ball.visible=false;let ballK=0,ballOn=0;

  const P=V(0,1.6,0),Pv=V(),X=V(1.5,1.85,.75),Xv=V(),inv=new T.Matrix4,A=V(),C=V(),H=V(),was=V(),vel=V(),want=V(),wx=V(),q1=new T.Quaternion,e1=new T.Euler;
  let act='gone',at=0,dur=9,tgt=V(),aim=room.home[0].clone(),rise=9,cutV=0,ln=.1,tw=0,nod=0,tilt=0,jw=.1,ph=0,pv=0,yw=0,rz=0,sink=0,two=0,glow=1,hit2=false,palmK=0;
  const loc=p=>p.clone().applyMatrix4(inv),wpt=(o,p)=>o.localToWorld(p);
  const o={g,get gone(){return !g.visible},heat(v){heatTo=v},
    act(n,d=1,p=null){act=n;at=0;dur=d;hit2=false;if(p)tgt.copy(p);if(n==='slam')split(tgt);else if(n==='raiseUp'){mark.m.position.copy(aim).setY(FL+.04);mark.k=1.15;mark.o=.15}else if(n==='erupt'){mark.m.position.copy(tgt).setY(FL+.04);mark.k=1.55;mark.o=.9;pilT=0;pillar.position.copy(tgt).setY(FL)}else if(n==='call'){army='climb';D.forEach((d,i)=>{d.wait=.1+((i*5)%DN)*.045;if(d.run>=0||d.die){d.die=0;d.run=-1;d.p.copy(d.home);d.y=-1.9}})}else if(n==='charge'){army='run';D.forEach((d,i)=>{const f=foes[i%foes.length],k=f.clone().sub(d.home).setY(0),l=k.length();k.divideScalar(l);d.from.copy(d.p).setY(0);d.to.copy(f).addScaledVector(k,-.95).add(V(-k.z,0,k.x).multiplyScalar(rr(.75))).setY(0);d.run=-(i*.075);d.len=.5+.05*l})}
      if(n==='reel'||n==='bound'||n==='die')ballOn=0},
    // who the dead run at
    foes(l){foes=l.map(p=>p.clone())},
    aim(p){aim.copy(p)},head:()=>head.localToWorld(V(0,.0,.42)),chest:()=>chest.localToWorld(V(0,.8,.6)),mouth:()=>head.localToWorld(V(0,-.25,.5)),hand:()=>LA.h.localToWorld(V(0,.3,.3)),
    hurt(p){U.hit.value=Math.max(U.hit.value,.5+p*.7);Pv.add(V(rr(1.4*p),-.5*p,-1.8-2.8*p));nod-=.3*p;if(p>.4)for(let i=0;i<6;i++)fx.emit(this.chest(),V(rr(3),1+R()*3,rr(3)),'ember',.13,.02,.6,{g:5})},
    rise(){g.visible=true;rise=0;cutV=0;U.cut.value=0;fade.value=1;act='idle';at=0;dur=1e9;sink=0;P.set(0,-4.2,0);Pv.set(0,0,0);X.set(1.5,-3.6,.75);Xv.set(0,0,0);ln=.2;ph=pv=yw=rz=0;army='wait';ballOn=ballK=0;well.k=3.0;well.o=1;well.u.K.value=0;well.m.visible=true;riftT=pilT=9;D.forEach((d,i)=>{Object.assign(d,{y:-2,die:0,run:-1,g:0,arm:0,wait:1.2+i*.09});d.p.copy(d.home)});fx.ring(room.at.clone().setY(FL+.08),4.4,'#ff7a30')},
    die(){act='die';at=0;dur=99;army='die'},dissolve(d){cutV=1/d;if(act!=='die')army='die'},
    toss(to,d,done){ballOn=2;const a=ball.position.clone(),b=to.clone();let t=0;return dt=>{t+=dt/d;const k=Math.min(1,t);ball.position.lerpVectors(a,b,k);ball.position.y+=Math.sin(k*PI)*.7;ball.rotation.set(.2,Math.atan2(b.x-a.x,b.z-a.z),0);if(dt>0)for(let i=0;i<4;i++)fx.emit(ball.position.clone().add(V(rr(.2),rr(.2),rr(.2))),V(rr(.8),.6+R(),rr(.8)),i?'fire':'smoke',.2,.5,.4,{hot:.35,soft:true});if(k>=1){ballOn=0;ballK=0;ball.visible=false;done();return true}}},
    update(dt,now){
      if(!g.visible){for(const m of[well.m,mark.m,crack,pillar,troop,ball,shards.mesh])m.visible=false;return}
      clock.value=now;wind.value=Math.max(wind.value,now);at+=dt;if(at>dur&&act!=='die'){act='idle';at=0;dur=1e9}rise+=dt;const up=outE(cl((rise-.3)/.95)),u=cl(at/dur),e=n=>1-Math.exp(-dt*n);g.updateMatrixWorld(true);inv.copy(g.matrixWorld).invert();const ta=loc(aim),br=Math.sin(now*1.5);
      /* ---- where everything wants to be ---- */
      let k=60,c=11,xk=70,xc=12,wl=.1+.025*br,wt=.1,wn=.04,wj=.12+.05*br,wz=0,wp=.07,wy=0,wr=-.07,t2=0,gr=.22,wg=1,pr=9,af=0;want.set(.05*Math.sin(now*.7),1.6+.03*br,0);wx.set(1.62,1.9+.03*br,.72);LA.to.set(-1.45,2.2+.05*br,1.05);LA.rt=[-.25,.25,2.85];
      if(act==='roar'){wl=-.24;wn=-.3;wj=1.2;want.set(rr(.03),1.68,.05);wx.set(2.0,2.75+rr(.03),.45);wr=-.45;wp=-.15;LA.to.set(-2.05,2.75,.6);LA.rt=[-1.1,0,0];gr=.35+.1*Math.sin(at*22);wg=2}
      else if(act==='snarl'||act==='swipe'||act==='inhale'){wl=.34;wj=.9;want.z=.25;wx.set(1.45,2.0,1.1);wp=.5;LA.to.set(-1.2,2.3,1.5);LA.rt=[-.3,0,0];gr=.5+.2*Math.sin(at*15);wg=1.5}
      else if(act==='ready'){t2=1;wl=-.3;wn=.1;wj=.6;want.set(0,1.66,-.25);wx.set(.3,3.75,-.15);wp=-1.05;wr=0;xk=110;xc=15;wg=1.8}
      else if(act==='slam'){t2=1;const a=cl(at/.17),l=loc(tgt);wl=L(-.3,.72,a);wj=1.1;want.set(l.x*.25,L(1.66,1.22,a),L(-.2,cl(l.z-3,0,1.7),a));wx.set(L(.3,l.x*.55,a),L(3.75,1.05,a*a),want.z+L(.05,1.42,Math.sin(a*PI/2))+.5*Math.sin(a*PI));wp=L(-1.05,1.92,a);wr=0;k=200;c=22;xk=1500;xc=70;pr=70;wg=2.2;if(a>=1&&!hit2){hit2=true;for(let i=0;i<16;i++)fx.emit(tgt.clone().add(V(rr(.5),.1,rr(.5))),V(rr(3),3+R()*4,rr(3)),i%3?'ember':'fire',.18,.03,.7,{g:7})}}
      else if(act==='throwUp'){wl=-.22;wt=-.55;wj=.5;LA.to.set(-1.85,3.5,-.15);LA.rt=[-.15,.2,2.85];gr=.3;if(!ballOn){ballOn=1;ballK=0}wg=1.8}
      else if(act==='throw'){wl=.42;wt=.6;wj=1;want.z=.4;k=150;c=18;af=1;LA.to.set(-.4,2.0,2.2);LA.rt=[.1,0,0];gr=.05}
      else if(act==='raiseUp'){wl=.42;wt=-.2;want.set(-.1,1.42,.15);LA.to.set(-1.05,1.0,1.45);LA.rt=[-.1,.1,2.9];gr=.3;wg=1.6;wj=.5}
      else if(act==='erupt'){wl=-.24;wn=-.15;wj=1.1;want.y=1.7;af=1;LA.to.set(-1.2,3.75,1.0);LA.rt=[-1.25,0,0];gr=at<.25?.2:.95;wg=2.2}
      else if(act==='call'){const a=at<.6?0:cl((at-.6)/.12);wl=L(-.18,.16,a);wj=L(.5,1.2,a);wx.set(1.25,L(3.0,1.72,a),.95);wp=0;wr=0;if(a>0){xk=900;xc=50}LA.to.set(-1.75,L(2.0,2.9,cl(at/.9)),.85);LA.rt=[-.35,.2,2.7];gr=.15;wg=1.4+a;if(a>=1&&!hit2){hit2=true;const p=wpt(g,V(1.25,.05,.95));fx.ring(p,5.5,'#ff7a30');fx.dust(p,12);well.u.o.value=.95;for(let i=0;i<12;i++)fx.emit(p,V(rr(3),2+R()*3,rr(3)),'ember',.16,.03,.7,{g:6})}}
      else if(act==='charge'){wl=.32;wj=1.15;want.z=.3;wx.set(1.25,2.45,1.15);wp=1.28;wr=0;wy=.12;LA.to.set(-1.55,1.75,.5);LA.rt=[0,0,-.4];gr=.95;xk=200;xc=22;wg=1.8}
      else if(act==='reel'){const q=1-u;wl=-.42*q+.12*Math.sin(at*9)*q;wn=-.25;wj=.95;want.set(.25*Math.sin(at*7)*q,1.5,-.45*q);wz=.18*Math.sin(at*8)*q;wx.set(1.95,2.2,.2);wp=-.4;wr=-.3;LA.to.set(-1.7,2.5+.3*Math.sin(at*8),.5);LA.rt=[-.8,0,0];gr=.4;k=36;c=6}
      else if(act==='bound'){wl=.26+.07*Math.sin(at*15);wn=.12*Math.sin(at*11);wj=.9;want.set(.05*Math.sin(at*13),1.42,0);wx.set(1.5,1.7,.8);wp=.25;LA.to.set(-1.15,1.9+.15*Math.sin(at*14),.95);LA.rt=[0,0,0];gr=.85;k=90}
      else if(act==='clawUp'){t2=1;wl=.05;wt=-.0;wj=.8;wx.set(1.35,2.1,.25);wp=1.35;wy=1.75;wr=0;xk=110;xc=16;wg=1.6}
      else if(act==='claw'){t2=1;const a=cl(at/.17);wl=.35;wj=1.2;want.z=.45;wx.set(L(1.35,-.35,a),L(2.1,1.6,a),L(.25,1.25,Math.sin(a*PI*.6)));wp=1.5;wy=L(1.75,-.95,a);xk=1200;xc=60;pr=60;k=160;c=20}
      else if(act==='die'){const a=cl(at/.7);if(at<.7){wl=-.34*a;wn=-.35;wj=1.3;want.set(rr(.04),1.66,-.1);wx.set(1.95,2.6,.3);wp=-.3;wr=-.5;LA.to.set(-1.95,2.8,.4);LA.rt=[-1.1,0,0];gr=.1;wg=2+4*a}else{const f=cl((at-.7)/.45);want.set(0,L(1.6,.72,f*f),.1);k=160;c=20;wl=L(-.3,.62,f);wn=.4;wj=.7;wx.set(1.75,L(2.4,.14,f*f),.9);wp=L(-.3,1.5,f);wr=0;wy=.5*f;xk=200;xc=24;LA.to.set(-1.0,L(2.6,.35,f),1.2);LA.rt=[0,0,0];gr=.2;wg=Math.max(.15,2-3*f);sink=-1.5*io(cl((at-1.25)/2.2))}}
      if(rise<1.35){want.y=L(-4.2,want.y,up);k=90;c=17;if(act==='idle'){wl=.55*(1-up)+.1;wj=.9}wx.y+=want.y-1.6;xk=90;xc=17}want.y+=sink;wx.y+=sink*.5;
      if(dt>0){spring(P,Pv,want,k,c,dt);spring(X,Xv,wx,xk,xc,dt)}
      const s1=pr>20?26:9;ln+=(wl-ln)*e(s1);tw+=(wt-tw)*e(af?22:8);nod+=(wn-nod)*e(9);jw+=(wj-jw)*e(16);tilt+=(wz-tilt)*e(14);ph+=(wp-ph)*e(pr);yw+=(wy-yw)*e(pr);rz+=(wr-rz)*e(pr);two+=(t2-two)*e(16);glow+=(wg-glow)*e(9);U.hit.value*=Math.exp(-dt*12);heat.value+=(cl(heatTo+.12*(glow-1),0,1.2)-heat.value)*e(5);
      if(cutV){U.cut.value=cl(U.cut.value+cutV*dt);fade.value=1-U.cut.value;if(U.cut.value<1&&dt>0)for(let i=0;i<4;i++)fx.emit(wpt(g,V(rr(1.4),.1+R()*1.4,rr(1)+.3)),V(rr(.7),1.4+R()*2,rr(.7)),i?'ember':'fire',.15,.02,.9+R()*.6,{soft:true});if(U.cut.value>=1){g.visible=false;cutV=0}}
      /* ---- body ---- */
      B.position.copy(P);const face0=cl(Math.atan2(ta.x-P.x,ta.z-P.z),-.6,.6);B.rotation.y=face0*.25+tw*.25;chest.rotation.set(ln,face0*.3+tw*.75,tilt);head.rotation.set(-ln*.55+nod,cl(face0*.5-tw*.7,-.8,.8),tilt*.6);jaw.rotation.x=jw*.5;jaw.position.y=-.16-jw*.03;core.rotation.y=now*2;core.scale.setScalar(.8+.2*glow+.08*Math.sin(now*5));eyes.forEach(q=>q.material.color.setRGB(4,1.5,.18).multiplyScalar((.55+.35*glow)*fade.value));
      if(dt>0){vel.lerp(A.copy(P).sub(was).divideScalar(dt).clampLength(0,7),e(8));was.copy(P)}off.value.set(-vel.x*.07+.06*Math.sin(now*1.3),-vel.y*.04,-vel.z*.09-.14-.05*Math.sin(now*1.9));B.updateMatrixWorld(true);
      axe.position.copy(X);axe.rotation.set(ph,yw,rz);axe.updateMatrix();
      for(const h of arms){A.set(h.s*.98,1.2,-.02);chest.localToWorld(A).applyMatrix4(inv);const from=A.clone();
        if(h===RA||two>.5){const y=h===RA?.0:-.78;h.p.lerp(C.set(0,y,0).applyMatrix4(axe.matrix),h===RA?1:e(40));h.v.set(0,0,0);h.gr+=(.95-h.gr)*e(16);q1.copy(axe.quaternion).multiply(new T.Quaternion().setFromEuler(e1.set(0,h.s*-.25,h.s*PI/2)));h.h.quaternion.slerp(q1,h===RA?1:e(30));h.r[0]=h.r[1]=0;h.r[2]=0}
        else{C.copy(h.to);C.y+=P.y-want.y;if(act==='die'&&at>1.2)C.y=Math.max(C.y,.1);if(dt>0)spring(h.p,h.v,C,af?420:85,af?32:13,dt);h.gr+=(gr-h.gr)*e(16);for(let i=0;i<3;i++)h.r[i]+=(h.rt[i]-h.r[i])*e(af?24:13);h.h.quaternion.slerp(q1.setFromEuler(e1.set(h.r[0],h.r[1],h.r[2],'YXZ')),e(30));e1.order='XYZ'}
        h.grip.value=h.gr;const d=h.p.clone().sub(from),l=d.length(),m=(AU+AL)*.99;if(l>m)h===RA||two>.5?from.addScaledVector(d,1-m/l):h.p.copy(from).addScaledVector(d,m/l);limbTo(h.up,h.lo,from,h.p,AU,AL,A.set(h.s*.9,-.7,-.45));h.h.position.copy(h.p);if(h===RA||two>.5)h.h.position.add(C.set(0,.02,-.1).applyQuaternion(h.h.quaternion))}
      for(const l of legs){A.set(l.s*.3,-.12,0).applyEuler(B.rotation).add(P);const fz=l.s>0?.3:-.18,kn=cl((1.3-P.y+sink)/.7),dy=rise<1.35?P.y-1.6:sink;const f=C.set(l.s*.56,.3+dy,fz-(l.s<0?.35*kn:0)).clone();l.f.position.set(f.x,f.y-.16,f.z);l.f.rotation.y=l.s*.28;limbTo(l.up,l.lo,A.clone(),f,LU,LLO,V(l.s*.3,.1,1))}
      /* ---- fires and light ---- */
      const lv=cl(up*1.2)*(act==='die'?cl(1.6-at):1),put=fires.put;g.updateMatrixWorld(true);const h0=(x,y,z,m)=>m.localToWorld(A.set(x,y,z)).applyMatrix4(inv);[-1,1].forEach((s,i)=>put(i,h0(s*.17,.05,.34,head),(.07+.03*glow)*lv,.4+.3*glow));put(2,h0(0,.42,-.05,head),(.5+.13*glow)*lv,.42+.16*glow);put(3,h0(.55,1.62,-.32,chest),(.3+.1*glow)*lv,.5,1);put(4,h0(-.55,1.62,-.32,chest),(.3+.1*glow)*lv,.5,1);put(5,h0(0,-.3,.36,jaw),.0,0);
      const palm=act==='idle'||act==='call'||act==='raiseUp';palmK+=((palm&&!ballOn?1:0)-palmK)*e(8);put(6,LA.h.localToWorld(A.set(0,-.28,.42)).applyMatrix4(inv),(.42+.12*glow)*palmK*lv,.75);put(7,h0(0,1.42,.95,axe),(.26+.1*glow)*lv,.5,1);put(8,h0(0,1.42,-.95,axe),(.26+.1*glow)*lv,.5,1);
      if(ballOn){ballK=Math.min(1,ballK+dt/.55);ball.visible=true;const s=io(ballK);ball.scale.setScalar(Math.max(.01,s));if(ballOn===1){LA.h.localToWorld(ball.position.set(0,-.75*s-.1,.42));ball.rotation.set(-.1,Math.atan2(aim.x-ball.position.x,aim.z-ball.position.z),0)}put(9,A.copy(ball.position).applyMatrix4(inv),.95*s,.8);fx.lit(ball.position,'#ff8a30',12*s)}else{ball.visible=false;put(9,A,0,0)}
      for(let i=0;i<4;i++){const a=i*1.7+Math.floor(now*.45+i*.25)*2.4,q=(now*.45+i*.25)%1;put(10+i,A.set(Math.sin(a)*1.9,-.02,Math.cos(a)*1.7),.42*Math.sin(q*PI)*lv*well.o,.5,i%2)}fires.done();
      fx.lit(chest.localToWorld(V(0,.8,1.0)),'#ff6a24',(7+5*glow)*lv*fade.value);if(dt>0&&R()<.4&&lv>.3){const a=R()*TAU,q=.8+R()*1.6;fx.emit(wpt(g,V(Math.sin(a)*q,.05,Math.cos(a)*q)),V(rr(.3),.9+R()*1.5,rr(.3)),R()<.8?'ember':'smoke',.1,R()<.8?.02:.4,1+R(),{soft:true})}
      if(rise<1.2&&dt>0)for(let i=0;i<5;i++){const a=R()*TAU,q=R()*1.7;fx.emit(wpt(g,V(Math.cos(a)*q,.1,Math.sin(a)*q)),V(rr(.6),3+R()*4.5,rr(.6)),i%4?'fire':'ember',.22,.5,.55,{hot:.3})}
      /* ---- the ground ---- */
      if(rise>1.3&&act!=='die')well.o=act==='call'?.8:.34;well.k=act==='call'||act==='charge'?3.35:act==='die'?2.9:2.45;if(act==='die')well.o=cl((at-.5)*2)*.9;for(const[w,on]of[[well,!cutV],[mark,act==='raiseUp'||act==='erupt'&&at<.62]]){w.u.K.value+=((on?w.k:0)-w.u.K.value)*e(on?6:w===well?2.2:5);w.u.o.value+=((on?w.o:0)-w.u.o.value)*e(on?6:4);w.m.visible=w.u.K.value>.05}
      riftT+=dt;if(riftT<2.2){crack.visible=true;rift.K.value=cl((riftT-.1)/.22);rift.o.value=cl(riftT/.14)*(1-io(cl((riftT-1.1)/.9)))}else crack.visible=false;const st=shards.update(dt);if(st<.4&&dt>0){const q=crack.localToWorld(V(rr(.3),.05,cl(st/.3)*4.6));for(let i=0;i<4;i++)fx.emit(q.clone(),V(rr(1.6),2.5+R()*4,rr(1.6)),i?'ember':'fire',.17,.05,.6,{g:6})}
      pilT+=dt;if(pilT<1.15){pillar.visible=true;pil.k.value=outE(cl((pilT-.06)/.17));pil.o.value=cl(pilT/.12)*(1-io(cl((pilT-.55)/.55)));pillar.scale.set(1,1,1);fx.lit(pillar.position.clone().add(V(0,1.2,0)),'#ff8a30',26*pil.o.value);if(dt>0&&pilT<.7)for(let i=0;i<4;i++)fx.emit(pillar.position.clone().add(V(rr(.8),.2,rr(.8))),V(rr(1.6),5+R()*6,rr(1.6)),i%2?'ember':'fire',.2,.05,.7)}else pillar.visible=false;
      /* ---- the dead ---- */
      {troop.visible=true;const a0=deadG.attributes.i0,a1=deadG.attributes.i1,a2=deadG.attributes.i2;D.forEach((d,i)=>{let yt=-2,g0=0,arm=0,ya=d.yaw0;d.wait-=dt;
          if(army==='wait'){if(i<AT&&d.wait<0){yt=-.72-.1*(i%3)+.05*Math.sin(now*1.3+i);arm=.75+.45*Math.sin(now*1.7+i*2.1)}}
          else if(army==='climb'){if(d.wait<0){yt=0;arm=.5+.5*Math.sin(now*9+i)*.3}ya=Math.atan2(aim.x-d.p.x,aim.z-d.p.z)}
          else if(army==='die'){yt=act==='die'&&at<1.5?-.62:-2;arm=1.15+.2*Math.sin(now*6+i);ya=Math.atan2(room.at.x-d.p.x,room.at.z-d.p.z)}
          else if(army==='run'){yt=0;g0=1;arm=.55;ya=Math.atan2(d.to.x-d.from.x,d.to.z-d.from.z);d.run+=dt;const q=d.run/d.len;if(d.die){d.die=Math.min(1,d.die+dt/.75);g0=0;if(d.die>=1){d.die=0;d.p.copy(d.home);d.y=-2;d.run=-9;d.wait=1.1+i*.07}}
            else if(d.run<-5){yt=i<AT&&d.wait<0?-.78:-2;g0=0;arm=1;ya=d.yaw0}
            else if(q>0){d.p.lerpVectors(d.from,d.to,Math.min(1,q*q*.45+q*.55));arm=q>.6?1.35:.6;if(q>=1){d.die=.001;const p=d.p.clone().setY(FL+.9);fx.impact(p,.3,'#ff9a40');for(let n=0;n<8;n++)fx.emit(p,V(rr(3.5),R()*3.5,rr(3.5)),n%2?'ember':'dust',.15,.05,.6,{g:6})}}else g0=.25}
          d.y+=(yt-d.y)*e(yt>d.y?7:5);d.g+=(g0-d.g)*e(12);d.arm+=(arm-d.arm)*e(10);d.yaw+=(((ya-d.yaw+PI*3)%TAU+TAU)%TAU-PI)*e(12);d.ph+=dt*(2+15*d.g);
          if(army==='climb'&&d.y<-.1&&dt>0&&R()<.3)fx.emit(d.p.clone().setY(FL+.08),V(rr(1.2),1.5+R()*2,rr(1.2)),R()<.6?'ember':'dust',.13,.1,.5,{g:4});
          a0.setXYZW(i,d.p.x,FL+d.y*d.s,d.p.z,d.y<-1.75?0:d.s);a1.setXYZW(i,d.yaw,d.ph,d.g,0);a2.setXYZW(i,d.die,d.ty,d.sd,d.arm)});if(army==='run'&&act!=='charge'&&D.every(d=>d.run<-5)){army='wait'}a0.needsUpdate=a1.needsUpdate=a2.needsUpdate=true}
    }};
  // trims and small things need no shadow of their own
  g.traverse(q=>{if(q.isMesh){q.frustumCulled=false;if(q.material===gold||q.material===lava)q.castShadow=false}});return o}
