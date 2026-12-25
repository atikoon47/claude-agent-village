/* The Planet Explorers theme in 3D (Three.js, js/lib/). Built once by createExplorer(); the engine then calls frame() with
   the agents, and project() to know where on screen a name tag or a speech bubble goes. themes/explore.js says who is
   where on the map, and this file only draws it: each clearing on the map is wrapped onto its planet, and a line between two
   planets becomes a flight. Everything here is made in code; what never moves is poured into one mesh per material. */
import * as T from 'three';
import { OrbitControls } from '../js/lib/OrbitControls.js';
import { cyl, sph, tor, box, gt, cloth, paintedGeo, astro, pose, pacer, portrait, PARCEL, BAND } from './crew-3d.js';

export function createExplorer({ K, DECK: DECK_MAP, ZONES, places, berth, trip, forget }) {
let seed=11;const R=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const r=new T.WebGLRenderer({antialias:true});r.setPixelRatio(Math.min(devicePixelRatio,1.5));r.shadowMap.enabled=true;r.shadowMap.autoUpdate=false;r.shadowMap.type=T.PCFShadowMap;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.12;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const S=new T.Scene,cam=new T.PerspectiveCamera(34,1,.1,900),ctl=new OrbitControls(cam,r.domElement);cam.position.set(2.4,17,35.8);ctl.target.set(0,1,0);ctl.enableDamping=true;ctl.autoRotate=!still;ctl.autoRotateSpeed=.3;ctl.minDistance=8;ctl.maxDistance=70;ctl.maxPolarAngle=1.9;
const V=(x,y,z)=>new T.Vector3(x,y,z),UP=V(0,1,0);
const NOISE=`float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=p*2.03+1.7;a*=.5;}return s;}`;
// sky, painted once
{const q=new T.Scene;q.add(new T.Mesh(new T.SphereGeometry(50,48,32),new T.ShaderMaterial({side:T.BackSide,toneMapped:false,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 p;${NOISE}
void main(){vec3 d=normalize(p);float w=fb(d*2.+9.),a=fb(d*2.4+w*2.4+3.),b=fb(d*3.6+a*1.6+14.);float band=exp(-pow(dot(d,normalize(vec3(-.4,.75,.35)))*1.9,2.));
vec3 c=mix(vec3(.010,.022,.055),vec3(.022,.07,.13),a);c+=vec3(.05,.27,.33)*pow(a,2.)*band*1.5;c+=vec3(.36,.13,.42)*smoothstep(.46,.82,b)*band*.8;c+=vec3(.60,.34,.20)*smoothstep(.5,.8,a*b*2.1)*band*.45;gl_FragColor=vec4(c,1.);}`})));
const rt=new T.WebGLCubeRenderTarget(1024,{type:T.HalfFloatType});new T.CubeCamera(1,100,rt).update(r,q);S.background=rt.texture;S.backgroundIntensity=.42;
const e=new T.Scene;e.background=new T.Color('#24406a');const bx=(c,x,y,z,w,h)=>{const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:c,side:T.DoubleSide}));o.material.color.multiplyScalar(5);o.position.set(x,y,z);o.lookAt(0,0,0);e.add(o)};bx('#ffe3bd',-8,9,6,9,6);bx('#7ed0ff',9,3,-6,7,9);bx('#c79bff',2,-8,-7,10,4);S.environment=new T.PMREMGenerator(r).fromScene(e,.04).texture;S.environmentIntensity=.5}
{const n=2800,p=new Float32Array(n*3),c=new Float32Array(n*3),v=V(0,0,0),C=new T.Color;for(let i=0;i<n;i++){v.set(R()*2-1,R()*2-1,R()*2-1).normalize().multiplyScalar(450).toArray(p,i*3);C.set(['#ffffff','#bfe6ff','#ffe2b8'][i%3]).multiplyScalar(.25+Math.pow(R(),5)*2.2).toArray(c,i*3)}const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(c,3));S.add(new T.Points(g,new T.PointsMaterial({size:1.9,sizeAttenuation:false,vertexColors:true,transparent:true,depthWrite:false})))}
const SUN=V(-18,26,20),sun=new T.DirectionalLight('#fff0d4',3.2);sun.position.copy(SUN);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);Object.assign(sun.shadow.camera,{left:-22,right:22,top:20,bottom:-20,near:1,far:90});sun.shadow.normalBias=.05;S.add(sun,new T.HemisphereLight('#b4d8ff','#5a4a78',1.15));
const F={flatShading:true},M=(c,o={})=>o===F?new T.MeshLambertMaterial({color:c,flatShading:true}):new T.MeshStandardMaterial({color:c,roughness:.6,metalness:.05,...o}),E=(c,k=1.6)=>new T.MeshStandardMaterial({color:'#10131f',emissive:c,emissiveIntensity:k,roughness:.4});
const m={hull:M('#efe9df'),hull2:M('#b9c0d2',{metalness:.4,roughness:.38}),dark:M('#303a5c',{metalness:.3}),floor:M('#5b6891',{roughness:.7}),tile:M('#7583b0'),orange:M('#f0873a'),yellow:M('#f5c04d'),teal:M('#3fb3ae'),red:M('#e0564f'),gold:M('#e8b04a',{metalness:.85,roughness:.28}),glow:E('#ffc070',1.5),blue:E('#2fa4ff',1.15),screen:E('#58d3ff',1.4),
 trunk:M('#8a5d3c',F),leafA:M('#4f9a47',F),leafB:M('#7cc053',F),leafC:M('#a8d860',F),canvas:M('#f3b765',F),basalt:M('#4a3f4d',F),shroom:E('#16c9b0',.95),stem:M('#efe6d2',F)};
const lathe=(pts,n=48,a=0,l=6.2832)=>new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),n,a,l);
// what never moves is poured into one mesh per material
const bins=new Map,O=new T.Object3D;
function put(g,mt,x=0,y=0,z=0,rx=0,ry=0,rz=0,base,sc=1){O.position.set(x,y,z);O.rotation.set(rx,ry,rz);typeof sc=='number'?O.scale.setScalar(sc):O.scale.set(...sc);O.updateMatrix();const k=O.matrix.clone();if(base)k.premultiply(base);const q=(g.index?g.toNonIndexed():g.clone()).applyMatrix4(k);if(!bins.has(mt))bins.set(mt,[]);bins.get(mt).push(q)}
function pour(){for(const[mt,l]of bins){let n=0;for(const g of l)n+=g.attributes.position.count;const p=new Float32Array(n*3),q=new Float32Array(n*3);let o=0;for(const g of l){p.set(g.attributes.position.array,o);q.set(g.attributes.normal.array,o);o+=g.attributes.position.array.length}const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(q,3));const o3=new T.Mesh(g,mt);o3.castShadow=mt.emissive.getHex()===0;o3.receiveShadow=true;S.add(o3)}bins.clear()}
const glow=(p,c,s,x,y,z,o=.6)=>{const g=new T.Sprite(new T.SpriteMaterial({map:gt,color:c,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:o}));g.scale.setScalar(s);g.position.set(x,y,z);p.add(g);return g};
const add=(p,g,mt,x=0,y=0,z=0)=>{const o=new T.Mesh(g,mt);o.position.set(x,y,z);p.add(o);return o};

/* ---------------- planets ---------------- */
const hash=(x,y,z)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(z,1274126177)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const sm=t=>t*t*(3-2*t),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>sm(cl((x-a)/(b-a))),L=(a,b,t)=>a+(b-a)*t;
function vn(x,y,z){const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),u=sm(x-i),v=sm(y-j),w=sm(z-k),q=(a,b)=>L(L(hash(i,j+a,k+b),hash(i+1,j+a,k+b),u),0,0);return L(L(q(0,0),q(1,0),v),L(q(0,1),q(1,1),v),w)}
const fbm=(d,s,o)=>vn(d.x*s+o,d.y*s+o,d.z*s+o)*.55+vn(d.x*s*2.1+o,d.y*s*2.1,d.z*s*2.1+o)*.3+vn(d.x*s*4.3,d.y*s*4.3+o,d.z*s*4.3)*.15;
const dir=(tilt,az)=>V(Math.sin(tilt)*Math.sin(az),Math.cos(tilt),Math.sin(tilt)*Math.cos(az));
function planet(o){
  const P={...o,c:V(...o.at)};P.k=o.R/3.7;P.w=Math.max(1,3.4/o.R);P.site=dir(.62,P.az);P.peak=dir(o.tilt??.5,P.az+Math.PI);
  P.h=d=>{const k=ss(.95*P.w,.55*P.w,Math.acos(cl(d.dot(P.site),-1,1)));return L(o.height(d,P),P.flat,k)*P.k};
  P.on=(d,lift=0)=>d.clone().multiplyScalar(P.R+P.h(d)+lift).add(P.c);
  // a frame standing on the ground at d, turned to face the direction 'to'
  P.mat=(d,yaw=0,lift=0,s=1)=>{const q=new T.Quaternion().setFromUnitVectors(UP,d).multiply(new T.Quaternion().setFromAxisAngle(UP,yaw));return new T.Matrix4().compose(P.on(d,lift),q,V(s,s,s))};
  P.toward=(d,t)=>{const q=new T.Quaternion().setFromUnitVectors(UP,d).invert(),v=t.clone().sub(d).applyQuaternion(q);return Math.atan2(v.x,v.z)};
  const g=new T.IcosahedronGeometry(1,32),p=g.attributes.position,col=new Float32Array(p.count*3),v=V(0,0,0),C=new T.Color,a=V(0,0,0);
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();const h=P.h(v);v.multiplyScalar(P.R+h);p.setXYZ(i,v.x,v.y,v.z)}
  for(let i=0;i<p.count;i+=3){a.set(0,0,0);for(let k=0;k<3;k++)a.add(v.fromBufferAttribute(p,i+k));const rr=a.length()/3;a.normalize();o.paint(C,(rr-P.R)/P.k,a,P,R());for(let k=0;k<3;k++)C.toArray(col,(i+k)*3)}
  g.setAttribute('color',new T.BufferAttribute(col,3));g.computeVertexNormals();
  const ground=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,flatShading:true}));ground.position.copy(P.c);ground.castShadow=ground.receiveShadow=true;S.add(ground);
  const sea=new T.Mesh(new T.IcosahedronGeometry(P.R,16),o.sea);sea.position.copy(P.c);sea.receiveShadow=true;S.add(sea);
  // a thin shell of air, bright at the edge
  const air=new T.Mesh(new T.SphereGeometry(P.R*1.2,48,32),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.BackSide,blending:T.AdditiveBlending,uniforms:{c:{value:new T.Color(o.air)},s:{value:SUN.clone().normalize()}},vertexShader:'varying vec3 n,w;void main(){n=normalize(mat3(modelMatrix)*normal);vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',fragmentShader:'varying vec3 n,w;uniform vec3 c,s;void main(){float f=max(-dot(normalize(n),normalize(cameraPosition-w)),0.);gl_FragColor=vec4(c*pow(smoothstep(0.,.62,f),2.4)*(.35+.65*smoothstep(-.5,.7,dot(n,s))),1.);}'}));air.position.copy(P.c);S.add(air);
  P.level=.22;P.shown=0;P.busy=0;P.crops=[];
  // spread n things over the ground; the ones with a turn appear one after another as the planet grows
  P.scatter=(geo,mt,n,ok,{size=[.7,1.2],cols,grow=false,sink=.03,lean=.12,shadow=true,float=false}={})=>{const im=new T.InstancedMesh(geo,mt,n),q=new T.Quaternion,e=new T.Euler,list=[],K=new T.Color;let k=0,guard=0;while(k<n&&guard++<n*60){const d=V(R()*2-1,R()*2-1,R()*2-1).normalize(),h=P.h(d)/P.k;if(!ok(d,h,P))continue;q.setFromUnitVectors(UP,d).multiply(new T.Quaternion().setFromEuler(e.set((R()-.5)*lean*2,R()*6.28,(R()-.5)*lean*2)));const s=L(size[0],size[1],R())*P.k;list.push({p:float?d.clone().multiplyScalar(P.R+.02).add(P.c):P.on(d,-sink),q:q.clone(),s,turn:grow?R():-1,now:0});if(cols)im.setColorAt(k,K.set(cols[R()*cols.length|0]));k++}
    im.count=k;im.castShadow=shadow;im.receiveShadow=true;im.frustumCulled=false;S.add(im);const c={im,list,grow};const M4=new T.Matrix4,sv=V(0,0,0);c.set=()=>{list.forEach((t,i)=>im.setMatrixAt(i,M4.compose(t.p,t.q,sv.setScalar(Math.max(.0001,t.s*t.now)))));im.instanceMatrix.needsUpdate=true};if(!grow)list.forEach(t=>t.now=1);c.set();P.crops.push(c);return c};
  P.tick=(dt)=>{P.shown+=(P.level-P.shown)*Math.min(1,dt*1.2);let moved=false;for(const c of P.crops)if(c.grow){let any=false;for(const t of c.list){const to=t.turn<P.shown?1:0,d=to-t.now;if(Math.abs(d)>.004){t.now+=d*Math.min(1,dt*3.5);any=true}}if(any){c.set();moved=true}}return moved};
  P.lamps=(mt,n=16)=>{for(let i=0;i<n;i++){const b=P.mat(dir2(P.site,.64*P.w,i/n*6.2832));if(P.h(dir2(P.site,.64*P.w,i/n*6.2832))<.02)continue;put(cyl(.018,.022,.16,5),m.dark,0,.07,0,0,0,0,b);put(sph(.04,8),mt,0,.17,0,0,0,0,b)}};
  return P}
// a direction 'far' radians from d, at bearing b measured from the way to the top
function dir2(d,far,b){const n=V(0,1,0).addScaledVector(d,-d.y).normalize(),e=V(0,0,0).crossVectors(d,n);return d.clone().multiplyScalar(Math.cos(far)).addScaledVector(n,Math.sin(far)*Math.cos(b)).addScaledVector(e,Math.sin(far)*Math.sin(b)).normalize()}
const off=(d,P,a)=>d.angleTo(P.site)>a*P.w;

// ---- the forest planet ----
const puffG=(()=>{const g=new T.IcosahedronGeometry(1,3),p=g.attributes.position,v=V(0,0,0);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);v.multiplyScalar(.86+.32*vn(v.x*2+5,v.y*2+5,v.z*2+5));p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g})();
const join=l=>{const q=l.map(g=>g.index?g.toNonIndexed():g),n=q.reduce((s,g)=>s+g.attributes.position.count,0),p=new Float32Array(n*3),k=new Float32Array(n*3);let o=0;for(const g of q){p.set(g.attributes.position.array,o);k.set(g.attributes.normal.array,o);o+=g.attributes.position.array.length}const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(k,3));return g};
const forest=planet({top:4.3,at:[-13.9,.1,-.5],R:3.1,az:.55,flat:.16,air:'#5fe0c0',sea:M('#2f9fc4',{roughness:.12,metalness:.1,emissive:'#0c4f74',emissiveIntensity:.5}),
 height:d=>{const h=(fbm(d,1.55,21)-.47)*2.1+.1*d.y;return h>0?.06+h*.75:Math.max(-.4,h)},
 paint:(C,h,d,P,q)=>{if(h<-.04)C.set('#2c7f8f');else if(h<.075)C.set('#ecd9a0').lerp(new T.Color('#d9bf82'),q);else if(h<.42)C.set('#6fb548').lerp(new T.Color('#93cc55'),q*.75);else if(h<.62)C.set('#4d9142').lerp(new T.Color('#6aa94a'),q);else C.set('#a9a08e').lerp(new T.Color('#8b8478'),q)}});
{const P=forest,land=(d,h)=>h>.1,free=(a)=>(d,h,P)=>land(d,h)&&off(d,P,a)&&d.angleTo(P.peak)>.3;
 const round=join([puffG.clone().scale(.3,.32,.3).translate(0,.72,0),puffG.clone().scale(.2,.2,.2).translate(.2,.58,.06),puffG.clone().scale(.19,.19,.19).translate(-.17,.62,-.08)]),pine=join([0,1,2].map(i=>new T.ConeGeometry(.31-i*.075,.42,7).translate(0,.45+i*.24,0))),stick=cyl(.045,.07,.5,6).translate(0,.22,0),W=new T.MeshLambertMaterial({color:'#fff',...F});
 // the trunk and the leaves of a tree share their places, so they are scattered with the same dice
 for(const[g,n,cols]of[[round,72,['#5aa648','#7cbf52','#a5d45c','#e79ab0']],[pine,58,['#2f7d55','#3f9460','#58a868']]]){const s=seed;P.scatter(g,W,n,free(.62),{grow:true,cols,size:[.85,1.5]});seed=s;P.scatter(stick,m.trunk,n,free(.62),{grow:true,cols:['#fff'],size:[.85,1.5]})}
 {const cap=new T.SphereGeometry(.13,10,5,0,6.29,0,1.5).scale(1,.75,1).translate(0,.2,0),stem=cyl(.03,.045,.22,6).translate(0,.1,0),s=seed;P.scatter(cap,m.shroom,46,free(.45),{grow:true,cols:['#fff'],size:[.8,2.1],shadow:false});seed=s;P.scatter(stem,m.stem,46,free(.45),{grow:true,cols:['#fff'],size:[.8,2.1],shadow:false})}
 P.scatter(new T.ConeGeometry(.03,.2,3).translate(0,.09,0),W,1500,(d,h)=>land(d,h)&&off(d,P,.3),{cols:['#5b9a3c','#8fc24e','#b2dc66'],shadow:false,lean:.3});
 P.scatter(new T.IcosahedronGeometry(.05,0).translate(0,.16,0),W,230,(d,h)=>land(d,h)&&off(d,P,.25),{cols:['#fff4d0','#ff8f8f','#ffd25e','#d0a6ff'],shadow:false});
 // the giant tree on the peak
 const b=P.mat(P.peak,0,-.15,P.k);const curve=new T.CatmullRomCurve3([V(0,0,0),V(.12,.8,.05),V(-.08,1.6,0),V(.1,2.5,-.05)]);const tg=new T.TubeGeometry(curve,14,.3,9),tp=tg.attributes.position;for(let i=0;i<tp.count;i++){const y=tp.getY(i),c=curve.getPoint(cl(y/2.5)),k=1.5-.75*cl(y/2.5)+.9*Math.pow(1-cl(y/.7),2);tp.setX(i,c.x+(tp.getX(i)-c.x)*k);tp.setZ(i,c.z+(tp.getZ(i)-c.z)*k)}tg.computeVertexNormals();put(tg,m.trunk,0,0,0,0,0,0,b);
 for(let i=0;i<6;i++){const a=i*1.05+.3,q=new T.TubeGeometry(new T.QuadraticBezierCurve3(V(0,.45,0),V(Math.sin(a)*.6,.35,Math.cos(a)*.6),V(Math.sin(a)*1.15,-.12,Math.cos(a)*1.15)),8,.1,6);put(q,m.trunk,0,0,0,0,0,0,b)}
 for(const[x,y,z,s,k]of[[0,3.1,0,1.15,0],[1.05,2.75,.25,.75,1],[-1,2.8,.2,.8,0],[.15,2.65,1.02,.78,1],[-.1,2.7,-1,.78,0],[.55,3.75,.2,.66,2],[-.5,3.7,-.2,.62,1],[0,4.15,0,.5,2]])put(puffG,[m.leafA,m.leafB,m.leafC][k],x,y,z,0,x*3,0,b,[s,s*.8,s]);
 for(let i=0;i<7;i++){const a=i*.9;put(cyl(.012,.012,.5,4),m.trunk,Math.sin(a)*1.1,2.05,Math.cos(a)*1.1,0,0,0,b);put(sph(.075,10),m.glow,Math.sin(a)*1.1,1.78,Math.cos(a)*1.1,0,0,0,b)}
 // the camp: tent, table with samples
 const at=(far,br,yaw=0)=>{const d=dir2(P.site,far*P.w,br);return P.mat(d,yaw)};{const b=at(.54,1.12,.9);put(new T.ConeGeometry(.62,.8,4),m.canvas,0,.4,0,0,.785,0,b);put(new T.ConeGeometry(.2,.5,4),m.dark,0,.22,.33,-.35,.785,0,b);put(cyl(.015,.015,.55,5),m.dark,0,1,0,0,0,0,b);put(box(.26,.15,.02,.005),m.red,.13,1.18,0,0,0,0,b)}
 {const b=at(.0,0,.4);put(box(1,.07,.5,.02),m.hull,0,.42,0,0,0,0,b);for(const x of[-.42,.42])for(const z of[-.18,.18])put(cyl(.025,.025,.42,6),m.dark,x,.2,z,0,0,0,b);for(let i=0;i<3;i++){put(cyl(.07,.07,.2,12),[m.screen,m.shroom,m.glow][i],-.32+i*.2,.55,.05,0,0,0,b);put(cyl(.08,.08,.03,12),m.dark,-.32+i*.2,.67,.05,0,0,0,b)}put(cyl(.035,.035,.24,8),m.dark,.32,.58,0,.5,0,0,b);put(box(.16,.04,.16,.01),m.dark,.32,.47,0,0,0,0,b)}}
const cloudM=new T.MeshStandardMaterial({color:'#fff',roughness:1,emissive:'#dff3ff',emissiveIntensity:.35}),clouds=new T.Group;clouds.position.copy(forest.c);S.add(clouds);{const l=[];for(let i=0;i<8;i++){const d=V(R()*2-1,-.55+R()*.65,R()*2-1).normalize().multiplyScalar(1).normalize(),q=new T.Quaternion().setFromUnitVectors(UP,d);for(let k=0;k<6;k++){const s=.14+R()*.16;l.push(new T.SphereGeometry(s,10,7).scale(1.2,.72,1).translate((k-2.5)*.19,R()*.1,(R()-.5)*.25).applyQuaternion(q).translate(...d.clone().multiplyScalar(4.25).toArray()))}}clouds.add(new T.Mesh(join(l),cloudM))}
const birds=[0,1,2,3,4].map(i=>{const g=new T.Group,w=new T.BufferGeometry;w.setAttribute('position',new T.BufferAttribute(new Float32Array([0,0,.09,0,0,-.09,.34,0,-.05]),3));w.computeVertexNormals();const mt=new T.MeshBasicMaterial({color:'#fff6e0',side:T.DoubleSide}),a=new T.Mesh(w,mt),b=new T.Mesh(w,mt);b.scale.x=-1;g.add(a,b);S.add(g);return{g,a,b,o:i*.23}});

// ---- the volcano planet ----
const lavaU={t:{value:0},hot:{value:0}},lavaMat=(flow)=>new T.ShaderMaterial({uniforms:lavaU,vertexShader:'varying vec3 p;varying vec2 U;void main(){p=position;U=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 p;varying vec2 U;uniform float t,hot;${NOISE}
void main(){${flow?'vec3 q=vec3(U.x*2.5,U.y*7.-t*.55,3.);float a=fb(q+fb(q*1.7)*.8);':'vec3 q=p*1.7;float a=fb(q+fb(q*1.3+t*.07)*1.3+t*.03);'}
float k=smoothstep(.30,.62,a${flow?'+.12':''}+hot*.12);vec3 c=mix(vec3(.20,.020,.012),vec3(.95,.17,.02),k);c=mix(c,vec3(1.,.62,.10),smoothstep(.55,.95,k));c=mix(c,vec3(1.,.93,.55),smoothstep(.62,.80,a+hot*.1));gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`});
const rivers=[.1,1.75,3.3,4.7],turnAt=(i,a)=>rivers[i]+Math.sin(a*7+i*2)*.2*cl(a*1.6);
const volcano=planet({top:3,at:[14.2,1.1,-2],R:3,az:-.5,flat:.2,air:'#ff7a3a',sea:lavaMat(),
 height:(d,P)=>{let h=(fbm(d,1.9,53)-.45)*1.5;h=h>0?.05+h*.55:Math.max(-.25,h);const a=d.angleTo(P.peak);
  if(a<.86){const c=a<.17?1.95-.55*(1-Math.pow(a/.17,2)):1.95*Math.pow((.86-a)/.69,1.75);h=Math.max(h,0)*ss(.1,.8,a)+c+(vn(d.x*7,d.y*7,d.z*7)-.5)*.16*ss(.18,.3,a)}
  if(a>.15&&a<1.25){const b=bearing(P.peak,d);for(let i=0;i<4;i++){const w=Math.atan2(Math.sin(b-turnAt(i,a)),Math.cos(b-turnAt(i,a)))*Math.sin(a);h-=.2*Math.exp(-Math.pow(w/.075,2))*ss(1.25,1,a)}}return h},
 paint:(C,h,d,P,q)=>{if(h<.03)C.set('#7a2c1c').lerp(new T.Color('#4a2323'),q);else if(h<.35){const n=fbm(d,3.1,7);C.set(n<.44?'#2e2733':n<.56?'#4d404a':'#85727a').lerp(new T.Color('#4a3c47'),q*.5);if(h<.09)C.lerp(new T.Color('#a03a1c'),.55)}else if(h<1.2)C.set('#4b3e49').lerp(new T.Color('#64515a'),q);else C.set('#8a4a3a').lerp(new T.Color('#5b3a3c'),q);const a=d.angleTo(P.peak);if(a>.15&&a<1.2){let g=0;const b=bearing(P.peak,d);for(let i=0;i<4;i++){const e=b-turnAt(i,a),w=Math.atan2(Math.sin(e),Math.cos(e))*Math.sin(a);g=Math.max(g,Math.exp(-Math.pow(w/.17,2)))}C.lerp(new T.Color('#d8481c'),g*.6*ss(1.2,.9,a))}}});
function bearing(d,p){const n=V(0,1,0).addScaledVector(d,-d.y).normalize(),e=V(0,0,0).crossVectors(d,n);return Math.atan2(p.dot(e),p.dot(n))}
{const P=volcano,rk=(d,h)=>h>.06,free=a=>(d,h,P)=>rk(d,h)&&off(d,P,a)&&d.angleTo(P.peak)>.45,W=new T.MeshLambertMaterial({color:'#fff',...F}),flow=lavaMat(true);
 for(let i=0;i<4;i++){const n=46,p=[],uv=[],ix=[];for(let k=0;k<=n;k++){const a=L(.12,1.22,k/n);for(const s of[-1,1]){const d=dir2(P.peak,a,turnAt(i,a)+s*.062*ss(1.22,.98,a)/Math.sin(a)),e=dir2(P.peak,a,turnAt(i,a)),q=d.multiplyScalar(P.R+P.h(e)+.055);p.push(q.x,q.y,q.z);uv.push((s+1)/2,k/n*2)}if(k<n)ix.push(k*2,k*2+1,k*2+2,k*2+1,k*2+3,k*2+2)}const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);flow.side=T.DoubleSide;const o=new T.Mesh(g,flow);o.position.copy(P.c);S.add(o)}
 {const o=new T.Mesh(new T.CircleGeometry(.66*P.k,28).rotateX(-1.5708),lavaMat());o.applyMatrix4(new T.Matrix4().compose(P.peak.clone().multiplyScalar(P.R+1.62*P.k).add(P.c),new T.Quaternion().setFromUnitVectors(UP,P.peak),V(1,1,1)));S.add(o)}
 P.scatter(new T.DodecahedronGeometry(.16,0),W,190,(d,h)=>rk(d,h)&&off(d,P,.5),{cols:['#5a4c58','#3f3541','#77606a'],size:[.4,1.7],lean:3,sink:0});
 P.scatter(join([new T.ConeGeometry(.12,.85,5).translate(0,.4,0),new T.ConeGeometry(.08,.5,5).rotateZ(-.4).translate(.13,.22,0),new T.ConeGeometry(.07,.42,5).rotateX(.45).translate(0,.19,.12)]),M('#3a2f42',{flatShading:true,roughness:.25,metalness:.35}),54,free(.6),{size:[.7,1.6]});
 P.scatter(join([0,1,2,3].map(i=>new T.OctahedronGeometry(.1,0).scale(1,i?2:3.2,1).rotateX(i?.5:0).rotateY(i*2.1).translate(i?Math.sin(i*2.1)*.12:0,i?.14:.24,i?Math.cos(i*2.1)*.12:0))),new T.MeshStandardMaterial({color:'#e8662c',emissive:'#ff3a10',emissiveIntensity:.55,roughness:.2,flatShading:true}),80,free(.55),{grow:true,size:[.8,1.9],shadow:false});
 // the rig: a ring reactor drawing heat from the ground
 const b=P.mat(P.site,.3,0,.85);put(cyl(.42,.55,.16,24),m.hull2,0,.08,0,0,0,0,b);for(let i=0;i<3;i++){const a=i*2.094;put(cyl(.035,.045,1.25,8),m.gold,Math.sin(a)*.36,.7,Math.cos(a)*.36,0,0,0,b)}put(cyl(.4,.36,.14,24),m.hull,0,1.36,0,0,0,0,b);put(sph(.2),m.orange,0,1.45,0,0,0,0,b);
 for(const[f,q]of[[.5,1.25],[.5,-1.25]]){const b=P.mat(dir2(P.site,f*P.w,q),q>0?-1:1,0,.9);put(box(.62,.4,.34,.05),m.hull2,0,.2,0,0,0,0,b);put(box(.54,.3,.03,.01),m.screen,0,.56,0,-.3,0,0,b)}}
const rig=(()=>{const g=new T.Group;g.applyMatrix4(volcano.mat(volcano.site,.3,0,.85));S.add(g);add(g,cyl(.13,.13,1.1,16),new T.MeshBasicMaterial({color:'#ffd9a0'}),0,.75,0);const rs=[0,1,2].map(i=>{const o=add(g,tor(.27,.03,28),m.orange,0,.4+i*.35,0);o.rotation.x=1.5708;return o});return{rs,gl:glow(g,'#ff8a3a',2.4,0,.75,0,.6)}})();
const crater=volcano.peak.clone().multiplyScalar(volcano.R+1.75*volcano.k).add(volcano.c),cg=glow(S,'#ff5a20',5,...crater.toArray(),.6);
const smoke=Array.from({length:14},(_,i)=>{const s=glow(S,i%2?'#6a5560':'#4a3f4c',1,0,0,0,0);s.material.blending=T.NormalBlending;return s});

/* ---- the crystal planet ---- */
const facet=(c,e,k)=>new T.MeshStandardMaterial({color:c,emissive:e,emissiveIntensity:k,roughness:.1,metalness:.12,flatShading:true}),gA=facet('#5fdcff','#0a6fc0',.55),gB=facet('#ff7fd6','#b01a86',.5),gC=facet('#a48cff','#4a2ad0',.5);
const gem=(a,h)=>join([cyl(a*.86,a,h,6).translate(0,h/2,0),new T.ConeGeometry(a*.86,a*1.7,6).translate(0,h+a*.85,0)]);
const crystal=planet({top:3.4,at:[-7.9,-4.6,4.4],R:2.85,az:.35,flat:.24,air:'#b48cff',sea:M('#e0489f',{roughness:.1,emissive:'#a01c74',emissiveIntensity:.55}),
 height:d=>{const h=(fbm(d,1.75,83)-.43)*2.3;if(h<=0)return Math.max(-.3,h);const s=h*4.2,f=Math.floor(s);return .07+(f+ss(.6,.95,s-f))/4.2*.85},
 paint:(C,h,d,P,q)=>{if(h<.05)C.set('#ff9fd4').lerp(new T.Color('#d86fc0'),q);else if(h<.42){const n=fbm(d,3.6,19),v=Math.abs(n-.5);C.set(v<.012?'#9c8ff2':n<.5?'#5446ad':'#7a66d8').lerp(new T.Color('#6a5bc8'),v<.012?0:q*.5)}else C.set('#b3a2ff').lerp(new T.Color('#9484ee'),q)}});
{const P=crystal,k=P.k,ok=a=>(d,h,P)=>h>.06&&off(d,P,a)&&d.angleTo(P.peak)>.34;
 P.scatter(join([gem(.1,.42),gem(.07,.24).rotateZ(-.55).translate(.09,0,0),gem(.06,.2).rotateX(.6).rotateY(.5).translate(-.05,0,.08)]),new T.MeshStandardMaterial({color:'#fff',emissive:'#3a1fa0',emissiveIntensity:.35,roughness:.12,metalness:.1,flatShading:true}),105,ok(.62),{grow:true,cols:['#62e0ff','#ff86d8','#a88fff','#d9f4ff'],size:[.8,2.1]});
 P.scatter(new T.OctahedronGeometry(.045,0).scale(1,1.7,1).translate(0,.06,0),E('#8fe8ff',.9),190,(d,h)=>h>.06&&off(d,P,.3),{size:[.6,1.3],shadow:false});
 P.scatter(new T.DodecahedronGeometry(.13,0),M('#4a3d96',F),60,ok(.55),{size:[.5,1.4],lean:3,sink:0});
 const b=P.mat(P.peak,0,-.1,k);for(const[x,z,a,h,rx,rz,mt]of[[0,0,.4,2.3,.05,-.04,gA],[.55,.12,.29,1.5,.08,-.34,gB],[-.52,.18,.3,1.6,.1,.32,gC],[.1,.58,.25,1.05,.42,-.06,gB],[-.12,-.55,.28,1.45,-.36,.05,gC],[.62,-.42,.2,.95,-.32,-.42,gA],[-.6,-.4,.2,.9,-.3,.46,gA],[-.45,.62,.15,.6,.6,.42,gB]])put(gem(a,h),mt,x,0,z,rx,0,rz,b);
 // the cutter: a gantry with a beam that shapes a gem
 const c=P.mat(P.site,.25);put(cyl(.5,.56,.1,6),m.hull2,0,.05,0,0,0,0,c);for(const s of[-1,1])put(box(.09,1.05,.16,.02),m.hull,s*.44,.55,0,0,0,0,c);put(box(1.02,.14,.22,.03),m.orange,0,1.12,0,0,0,0,c);put(cyl(.09,.05,.2,12),m.dark,0,.98,0,0,0,0,c);put(new T.IcosahedronGeometry(.19,0),gA,0,.26,0,.3,.2,0,c)}
const shards=(()=>{const g=new T.Group;g.applyMatrix4(crystal.mat(crystal.peak,0,1.5,crystal.k));S.add(g);const l=[0,1,2,3,4,5,6].map(i=>add(g,new T.OctahedronGeometry(.1+.03*(i%3),0).scale(1,1.8,1),[gA,gB,gC][i%3]));glow(g,'#a78cff',4.4,0,.2,0,.32);return{g,l}})();
const cutter=(()=>{const g=new T.Group;g.applyMatrix4(crystal.mat(crystal.site,.25));S.add(g);const o=add(g,cyl(.022,.022,.5,8),new T.MeshBasicMaterial({color:'#aef4ff'}),0,.66,0);return{o,gl:glow(g,'#7fe4ff',1.1,0,.42,0,.8)}})();

/* ---- the desert planet: ruins and a gate to the wide web ---- */
const desert=planet({top:3.1,at:[7.6,-4.2,4.6],R:2.85,az:-.25,flat:.18,air:'#ffc070',sea:M('#25b3ad',{roughness:.1,emissive:'#0b5f66',emissiveIntensity:.5}),
 height:(d,P)=>{P.oasis??=dir2(P.site,1.12,2.5);const w=Math.pow(1-Math.abs(Math.sin(d.x*5.5+d.y*3+fbm(d,1.6,9)*7)),1.6),h=.12+Math.max(0,fbm(d,1.3,131)-.42)*1.5+w*.17;return L(-.3,h,ss(.2,.4,d.angleTo(P.oasis)))},
 paint:(C,h,d,P,q)=>{const a=d.angleTo(P.oasis);if(h<.0)C.set('#6fae8e');else if(a<.44)C.set('#8fbb55').lerp(new T.Color('#b7c765'),q);else if(h<.2){const w=Math.sin(d.x*34+d.z*12+fbm(d,2.2,5)*16);C.set(w>.25?'#f0c57c':'#dfa75c').lerp(new T.Color('#e6b268'),q*.6)}else if(h<.42)C.set('#f3cb86').lerp(new T.Color('#ecbd74'),q);else C.set('#cf8050').lerp(new T.Color('#b96a42'),q)}});
const stone=M('#d8b98c',F),stone2=M('#b8946a',F),rune=E('#3fe0ff',1.1);
{const P=desert,k=P.k,W=new T.MeshLambertMaterial({color:'#fff',...F}),dry=a=>(d,h,P)=>h>.08&&off(d,P,a)&&d.angleTo(P.peak)>.42&&d.angleTo(P.oasis)>.45,wet=(d,h,P)=>h>.03&&d.angleTo(P.oasis)<.58&&off(d,P,.62);
 const frond=[0,1,2,3,4,5,6].map(i=>new T.ConeGeometry(.075,.55,3).scale(1,1,.3).translate(0,.27,0).rotateX(1.9).translate(0,.98,0).rotateY(i*.9)),s=seed;
 P.scatter(join(frond),W,22,wet,{grow:true,cols:['#4f9f4a','#6fb850','#3f8f56'],size:[.9,1.6]});seed=s;P.scatter(join([0,1,2,3].map(i=>cyl(.045,.06,.28,6).translate(Math.sin(i*.5)*.02,.12+i*.25,0))),M('#a5794c',F),22,wet,{grow:true,cols:['#fff'],size:[.9,1.6]});
 P.scatter(join([new T.CapsuleGeometry(.075,.42,3,7).translate(0,.26,0),new T.CapsuleGeometry(.045,.16,3,6).rotateZ(1.57).translate(.13,.25,0),new T.CapsuleGeometry(.045,.16,3,6).translate(.21,.35,0),new T.CapsuleGeometry(.04,.12,3,6).rotateZ(1.57).translate(-.12,.35,0),new T.CapsuleGeometry(.04,.12,3,6).translate(-.18,.43,0)]),M('#4f9a62',F),46,dry(.6),{grow:true,size:[.8,1.5]});
 P.scatter(join([cyl(.12,.13,.62,8).translate(0,.3,0),box(.32,.08,.32,.01).translate(0,.02,0),cyl(.1,.13,.1,5).rotateZ(.3).translate(0,.64,0)]),stone,13,dry(.7),{size:[.8,1.7],lean:.16});
 P.scatter(new T.DodecahedronGeometry(.13,0),W,70,dry(.55),{cols:['#c98a56','#b87246','#dba56c'],size:[.4,1.5],lean:3,sink:0});
 // the gate on the peak, facing the camp
 const b=P.mat(P.peak,P.toward(P.peak,P.site),-.05,k);for(let i=0;i<3;i++)put(box(2.3-i*.4,.2,1.5-i*.35,.03),i%2?stone2:stone,0,.05+i*.18,0,0,0,0,b);
 for(let i=0;i<14;i++){const a=i/14*6.2832;put(box(.42,.34,.42,.05),i%2?stone:stone2,Math.sin(a)*.95,1.62+Math.cos(a)*.95,0,0,0,-a,b);if(i%2)put(box(.12,.12,.03,.005),rune,Math.sin(a)*.95,1.62+Math.cos(a)*.95,.22,0,0,-a,b)}
 for(const s of[-1,1]){put(box(.34,1.3,.34,.03),stone,s*1.5,.6,.1,0,0,s*-.05,b);put(new T.ConeGeometry(.26,.34,4),stone2,s*1.53,1.42,.1,0,.785,0,b)}
 {const c=P.mat(dir2(P.site,1.02,-1.95),.5,-.08,k);for(let i=0;i<5;i++)put(box(1.3-i*.25,.22,1.3-i*.25,.02),i%2?stone2:stone,0,.1+i*.2,0,0,0,0,c);put(new T.OctahedronGeometry(.12,0),rune,0,1.24,0,0,0,0,c)}
 // the dig: a slab with a screen above it, and a small dish
 const c=P.mat(P.site,.3);put(box(.95,.3,.6,.05),stone2,0,.15,0,0,0,0,c);put(box(.8,.05,.46,.02),stone,0,.32,0,0,0,0,c);for(const s of[-1,1])put(cyl(.02,.02,.5,6),m.dark,s*.36,.56,0,0,0,0,c);put(box(.86,.5,.04,.015),m.dark,0,.95,0,0,0,0,c);for(const s of[-1,1])put(box(.78,.42,.01,.002),m.screen,0,.95,s*.025,0,0,0,c);
 const e=P.mat(dir2(P.site,.56,1.2),.4);put(cyl(.03,.05,.5,6),m.dark,0,.25,0,0,0,0,e);put(lathe([[.001,0],[.16,.03],[.3,.12],[.29,.14],[.15,.05],[.001,.02]],20),m.hull,0,.5,0,.8,0,0,e)}
const gate=(()=>{const P=desert,g=new T.Group;g.applyMatrix4(P.mat(P.peak,P.toward(P.peak,P.site),-.05,P.k));S.add(g);const mt=new T.ShaderMaterial({uniforms:lavaU,transparent:true,side:T.DoubleSide,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float t;void main(){float r=length(u),a=atan(u.y,u.x);float w=.5+.5*sin(a*3.+r*9.-t*2.4),v=.5+.5*sin(a*5.-r*14.+t*1.7);vec3 c=mix(vec3(.02,.22,.5),vec3(.15,.75,1.),w);c=mix(c,vec3(.8,1.,1.),smoothstep(.75,1.,v*w)+smoothstep(.35,0.,r)*.8);gl_FragColor=vec4(c,.93);}'});add(g,new T.CircleGeometry(.8,40),mt,0,1.62,0);return glow(g,'#3fc8ff',3.4,0,1.62,.2,.5)})();

/* ---- the moon: where new work comes in ---- */
const pits=Array.from({length:22},()=>({d:V(R()*2-1,R()*2-1,R()*2-1).normalize(),r:.13+R()*R()*.34}));
const moon=planet({top:3.3,at:[-6.8,4.8,-8.5],R:2.35,az:.35,tilt:.62,flat:.14,air:'#8fa4d8',sea:M('#6d7389',{roughness:.9}),
 height:d=>{let h=.13+(fbm(d,2,37)-.5)*.34;for(const c of pits){const a=d.angleTo(c.d)/c.r;if(a<1.5)h+=a<1?-.5*c.r*(1-a*a)*1.9+.16*c.r*Math.pow(a,4)*2:.32*c.r*Math.pow((1.5-a)/.5,2)}return Math.max(-.2,h)},
 paint:(C,h,d,P,q)=>{if(h<.06)C.set('#7b8198').lerp(new T.Color('#8b91a8'),q);else if(h<.22){const n=fbm(d,3.4,61);C.set(n<.43?'#868ca4':n<.55?'#a9aec2':'#c6cada').lerp(new T.Color('#a3a8bc'),q*.5)}else C.set('#dfe2ee').lerp(new T.Color('#c8ccdc'),q)}});
{const P=moon,W=new T.MeshLambertMaterial({color:'#fff',...F}),ok=a=>(d,h,P)=>h>.05&&off(d,P,a)&&d.angleTo(P.peak)>.45;P.scatter(new T.DodecahedronGeometry(.12,0),W,70,(d,h)=>off(d,P,.5),{cols:['#9ca1b6','#c9cddb','#858aa0'],size:[.4,1.6],lean:3,sink:0});
 {const s=seed;P.scatter(join([new T.SphereGeometry(.24,14,7,0,6.29,0,1.57),cyl(.27,.28,.06,16).translate(0,.02,0)]),M('#eef0f6'),20,ok(.68),{grow:true,size:[.8,1.5],lean:0});seed=s;P.scatter(join([0,1,2,3].map(i=>sph(.05,8).translate(Math.sin(i*1.57)*.21,.12,Math.cos(i*1.57)*.21))),m.glow,20,ok(.68),{grow:true,size:[.8,1.5],lean:0,shadow:false})}
 const b=P.mat(P.peak,0,-.05);for(let i=0;i<3;i++){const a=i*2.094;put(cyl(.03,.045,1.6,6),m.orange,Math.sin(a)*.22,.78,Math.cos(a)*.22,-Math.cos(a)*.16,0,Math.sin(a)*.16,b)}for(let i=0;i<4;i++)put(tor(.33-i*.055,.014,18),m.hull,0,.25+i*.38,0,1.5708,0,0,b);put(cyl(.14,.17,.16,16),m.hull2,0,1.62,0,0,0,0,b);put(cyl(.5,.56,.1,24),m.dark,0,.05,0,0,0,0,b);
 const c=P.mat(P.site,.3);put(cyl(.4,.48,.12,6),m.hull2,0,.06,0,0,0,0,c);put(cyl(.24,.32,.34,6),m.hull,0,.28,0,0,0,0,c);put(tor(.25,.03,24),m.blue,0,.46,0,1.5708,0,0,c);
 // a rover and a flag
 {const e=P.mat(dir2(P.site,.86,1.25),2.2);put(box(.34,.14,.56,.04),m.hull,0,.2,0,0,0,0,e);put(box(.4,.02,.4,.005),m.blue,0,.33,-.08,.1,0,0,e);for(const s of[-1,1])for(const z of[-.2,0,.2])put(cyl(.075,.075,.06,12),m.dark,s*.2,.08,z,0,0,1.5708,e);put(cyl(.012,.012,.3,5),m.dark,0,.4,.22,0,0,0,e);put(box(.1,.07,.07,.01),m.orange,0,.56,.22,0,0,0,e)}
 {const e=P.mat(dir2(P.site,.8,-1.1),.2);put(cyl(.014,.014,.9,5),m.hull2,0,.45,0,0,0,0,e);put(box(.42,.26,.015,.004),m.orange,.22,.76,0,0,0,0,e)}}
const radio=(()=>{const g=new T.Group;g.applyMatrix4(moon.mat(moon.peak,0,1.66));S.add(g);const h=new T.Group;g.add(h);const d=new T.Group;d.rotation.x=.75;d.position.y=.18;h.add(d);add(d,lathe([[.001,0],[.3,.05],[.58,.2],[.72,.36],[.69,.37],[.55,.23],[.28,.08],[.001,.03]],36),m.hull);add(d,cyl(.012,.012,.55,5),m.dark,0,.3,0);add(d,sph(.06,10),m.orange,0,.58,0);const rs=[0,1,2].map(()=>{const o=add(d,tor(.3,.012,40),new T.MeshBasicMaterial({color:'#8fe0ff',transparent:true,blending:T.AdditiveBlending,depthWrite:false}));o.rotation.x=1.5708;return o});const red=glow(g,'#ff4a3a',.8,0,.05,0,.9);return{h,rs,red}})();
const mail=(()=>{const g=new T.Group;g.applyMatrix4(moon.mat(moon.site,.3));S.add(g);const e=new T.Group;e.position.y=.95;g.add(e);add(e,box(.44,.3,.04,.01),new T.MeshBasicMaterial({color:'#d8f3ff'}));for(const s of[-1,1])for(const z of[-1,1]){const l=add(e,box(.26,.02,.012,.002),m.dark,s*.1,.05,z*.026);l.rotation.z=s*.62}glow(g,'#5fd0ff',1.3,0,.8,0,.2);return e})();

/* ---- the ice planet: finished work leaves from here ---- */
const ice=planet({top:3.5,at:[6.6,4.3,-9],R:2.85,az:-.25,flat:.2,air:'#8fd8ff',sea:M('#7fcdec',{roughness:.06,emissive:'#1d78ac',emissiveIntensity:.35}),
 height:d=>{const h=(fbm(d,1.5,171)-.44)*2.1;if(h<=0)return Math.max(-.3,h);const w=1-Math.abs(vn(d.x*4.2+3,d.y*4.2,d.z*4.2)*2-1);return .1+h*.5+ss(.25,.6,h)*w*w*.6},
 paint:(C,h,d,P,q)=>{if(h<.06)C.set('#7fbfe2').lerp(new T.Color('#5fa6d2'),q);else if(h<.4){const n=fbm(d,3.2,23);C.set(n<.42?'#c3ddf2':n<.54?'#dcebf8':'#f2f9ff').lerp(new T.Color('#e2effa'),q*.5)}else if(h<.6)C.set('#a9cfe8').lerp(new T.Color('#c2dff1'),q);else C.set('#ffffff').lerp(new T.Color('#e6f3fc'),q)}});
{const P=ice,k=P.k,W=new T.MeshLambertMaterial({color:'#fff',...F}),ok=a=>(d,h,P)=>h>.08&&off(d,P,a)&&d.angleTo(P.peak)>.4;
 {const s=seed,o={grow:true,size:[.85,1.6]};P.scatter(join([0,1,2].map(i=>new T.ConeGeometry(.31-i*.075,.4,7).translate(0,.4+i*.24,0))),W,64,ok(.62),{...o,cols:['#2f7f78','#3a8f80','#2a6f74']});seed=s;P.scatter(join([0,1,2].map(i=>new T.ConeGeometry(.24-i*.062,.25,7).translate(.015,.5+i*.24,0))),W,64,ok(.62),{...o,cols:['#ffffff'],shadow:false});seed=s;P.scatter(cyl(.045,.06,.3,6).translate(0,.12,0),m.trunk,64,ok(.62),{...o,cols:['#fff']})}
 P.scatter(join([new T.ConeGeometry(.11,.7,5).translate(0,.33,0),new T.ConeGeometry(.08,.42,5).rotateZ(-.45).translate(.12,.18,0),new T.ConeGeometry(.07,.36,5).rotateX(.5).translate(-.03,.15,.1)]),facet('#a8e6ff','#1f86c8',.35),36,ok(.6),{size:[.7,1.5]});
 P.scatter(cyl(.2,.22,.07,6),W,34,(d,h)=>h<-.1,{cols:['#fff','#e4f5ff'],size:[.6,1.7],lean:0,float:true});
 // launch tower on the peak
 const b=P.mat(P.peak,P.toward(P.peak,P.site)+.5,-.04,k);put(cyl(.8,.95,.2,28),m.hull2,0,.08,0,0,0,0,b);put(tor(.7,.035,36),m.orange,0,.2,0,1.5708,0,0,b);for(const x of[-.13,.13])for(const z of[-.13,.13])put(box(.05,2.1,.05,.01),m.red,-.78+x,1.2,z,0,0,0,b);for(let i=0;i<5;i++)put(box(.34,.05,.34,.01),m.hull,-.78,.4+i*.42,0,0,0,0,b);put(box(.5,.07,.12,.02),m.hull2,-.45,1.75,0,0,0,0,b);put(sph(.06,8),m.glow,-.78,2.32,0,0,0,0,b);
 // the packing belt, crates and an igloo
 const c=P.mat(P.site,.25);put(box(1.15,.12,.42,.03),m.dark,0,.38,0,0,0,0,c);put(box(1.05,.02,.34,.004),m.hull2,0,.45,0,0,0,0,c);for(const s of[-1,1])put(box(.08,.34,.36,.02),m.orange,s*.45,.17,0,0,0,0,c);
 {const e=P.mat(dir2(P.site,.62,-1.3),.4);for(const[x,y,z,w,mt]of[[0,.15,0,.3,m.yellow],[.33,.14,.05,.28,m.teal],[.14,.41,.02,.24,m.red]]){put(box(w,w,w,.02),mt,x,y,z,0,x,0,e);put(box(w*1.02,w*.2,w*1.02,.005),m.hull,x,y,z,0,x,0,e)}}
 {const e=P.mat(dir2(P.site,.7,1.3),-.9);put(new T.SphereGeometry(.42,12,6,0,6.29,0,1.57),M('#f4fbff',F),0,0,0,0,0,0,e);put(cyl(.19,.19,.34,12,1),M('#dff0fb',F),0,.06,.4,1.5708,0,0,e);put(cyl(.13,.13,.36,12),m.dark,0,.06,.41,1.5708,0,0,e)}}
const rocket=(()=>{const P=ice,g=new T.Group;g.applyMatrix4(P.mat(P.peak,P.toward(P.peak,P.site)+.5,-.04,P.k));S.add(g);const o=new T.Group;g.add(o);add(o,lathe([[.001,0],[.2,.02],[.27,.35],[.28,.8],[.2,1.25],[.001,1.6]].map(p=>p),26),m.hull);add(o,lathe([[.212,1.2],[.12,1.42],[.001,1.63]],26),m.red);add(o,tor(.283,.025,28),m.orange,0,.7,0).rotation.x=1.5708;add(o,sph(.09,14),m.blue,0,.95,.2).scale.z=.5;for(let i=0;i<3;i++){const f=new T.Group;f.rotation.y=i*2.094+.5;o.add(f);add(f,box(.05,.42,.26,.02),m.red,0,.16,.32)}const fl=add(o,new T.ConeGeometry(.17,.9,14).rotateX(3.1416),new T.MeshBasicMaterial({color:'#ffc060',transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false}),0,-.42,0),gl=glow(o,'#ff9a3a',2,0,-.2,0,.8);return{o,fl,gl}})();
const parcels=(()=>{const g=new T.Group;g.applyMatrix4(ice.mat(ice.site,.25));S.add(g);return[0,1,2].map(i=>{const o=add(g,box(.22,.2,.22,.02),[m.yellow,m.teal,m.red][i],0,.57,0);add(o,box(.23,.05,.23,.004),m.hull);return o})})();
const aurora=(()=>{const g=new T.Group;S.add(g);g.position.copy(ice.c);for(const[a,h,y]of[[3.7,2.1,3.1],[4.2,1.6,2.5]]){const o=new T.Mesh(new T.CylinderGeometry(a,a*.94,h,72,1,true,2,2.5),new T.ShaderMaterial({uniforms:lavaU,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:'varying vec2 u;uniform float t;void main(){u=uv;vec3 p=position;p*=1.+.05*sin(uv.x*16.+t*.6);p.y+=.18*sin(uv.x*9.+t*.4);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',fragmentShader:'varying vec2 u;uniform float t;void main(){float k=.55+.45*sin(u.x*46.+sin(u.x*13.+t*.5)*3.+t*.8);vec3 c=mix(vec3(.1,1.,.55),vec3(.45,.35,1.),u.y);gl_FragColor=vec4(c*k*pow(1.-u.y,1.3)*smoothstep(0.,.12,u.y)*smoothstep(0.,.2,u.x)*smoothstep(1.,.8,u.x)*.62,1.);}'}));o.position.y=y;g.add(o)}return g})();

/* ---------------- the mothership ---------------- */
const SHIP_YAW=.3,DECK_K=DECK_MAP;
const shipM=new T.Matrix4().compose(V(0,.7,0),new T.Quaternion().setFromAxisAngle(UP,SHIP_YAW),V(1.2,1.2,1.2)),DECK=.84,onShip=(x,z,y=DECK)=>V(x,y,z).applyMatrix4(shipM);
{const b=shipM,rad=x=>x>1?2.35*Math.sqrt(Math.max(0,1-Math.pow((x-1)/4.3,2))):L(1.55,2.35,ss(-4.4,1,x)),pts=[];for(let i=0;i<=40;i++){const x=L(-4.4,5.3,i/40);pts.push([Math.max(.001,rad(x)),x])}pts.unshift([.001,-4.4]);
 const flat=g=>{g.rotateZ(-1.5708);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)*(p.getY(i)>0?.33:.5));g.computeVertexNormals();return g};put(flat(lathe(pts,56)),m.hull,0,0,0,0,0,0,b);
 const shape=(k,x0,x1)=>{const s=new T.Shape;for(let i=0;i<=30;i++){const x=L(x0,x1,i/30);s[i?'lineTo':'moveTo'](x,rad(x)*k)}for(let i=30;i>=0;i--){const x=L(x0,x1,i/30);s.lineTo(x,-rad(x)*k)}return s};
 put(new T.ExtrudeGeometry(shape(.93,-3.9,3.9),{depth:.3,bevelThickness:.05,bevelSize:.05,bevelSegments:2}).rotateX(-1.5708),m.hull2,0,.46,0,0,0,0,b);put(new T.ExtrudeGeometry(shape(.86,-3.7,3.6),{depth:.03,bevelEnabled:false}).rotateX(-1.5708),m.floor,0,.81,0,0,0,0,b);
 const rim=new T.CatmullRomCurve3([...Array(25)].map((_,i)=>{const x=L(-3.75,3.7,i/24);return V(x,1.06,rad(x)*.9)}));for(const s of[1,-1]){put(new T.TubeGeometry(rim,60,.055,8),m.orange,0,0,0,0,0,0,b,[1,1,s]);for(let i=0;i<11;i++){const x=L(-3.6,3.5,i/10);put(cyl(.03,.03,.24,6),m.hull2,x,.94,s*rad(x)*.9,0,0,0,b)}}
 for(const[x,w,mt]of[[-3.4,.22,m.orange],[-3.05,.08,m.orange],[3.6,.14,m.orange]])put(flat(lathe([[rad(x-w/2)+.03,x-w/2],[rad(x+w/2)+.03,x+w/2]],56)),mt,0,0,0,0,0,0,b);
 for(let i=0;i<9;i++){const x=L(-2.5,3,i/8);for(const s of[-1,1])put(sph(.13,12),m.glow,x,-.02,s*(rad(x)+.0),0,0,0,b,[1.3,1,.35])}
 // bridge dome frame, holo table, six landing pads
 put(tor(1.02,.07,40),m.hull,2.55,.88,0,1.5708,0,0,b);put(box(.5,.45,1.2,.08),m.hull2,3,1.02,0,0,0,0,b);put(box(.05,.32,1,.02),m.screen,2.78,1.35,0,0,0,.35,b);
 put(cyl(.34,.42,.34,24),m.hull,1.02,1.0,0,0,0,0,b);put(tor(.33,.03,28),m.blue,1.02,1.18,0,1.5708,0,0,b);
 for(const[x,z]of PADS()){put(cyl(.54,.57,.05,32),m.dark,x,.86,z,0,0,0,b);put(tor(.48,.03,36),m.blue,x,.89,z,1.5708,0,0,b)}
 for(const[x,z,w,h,mt]of[[-3.5,.42,.3,.32,m.yellow],[-3.48,.04,.28,.28,m.teal],[-3.5,.4,.2,.2,m.hull],[-3.5,-.38,.32,.28,m.red]]){const y=mt===m.hull?1.19:.86;put(box(w,h,w,.03),mt,x,y+h/2,z,0,.2,0,b);put(box(w+.01,h*.18,w+.01,.005),m.dark,x,y+h/2,z,0,.2,0,b)}
 for(const[x,z]of[[-1.02,1.72],[-1.02,-1.72],[-2.18,1.55],[-2.18,-1.55]]){put(cyl(.15,.11,.2,14),m.orange,x,.95,z,0,0,0,b);for(let i=0;i<5;i++)put(new T.ConeGeometry(.055,.36,5),[m.leafA,m.leafB][i%2],x+Math.sin(i*1.26)*.07,1.18,z+Math.cos(i*1.26)*.07,Math.cos(i*1.26)*.5,0,-Math.sin(i*1.26)*.5,b)}
 for(let i=0;i<6;i++)put(box(.2,.012,.09,.004),m.yellow,-3+i*.62,.848,0,0,0,0,b);
 // engines on their wings, tail fin, belly
 for(const s of[-1,1]){const w=new T.Shape;w.moveTo(-1.5,0);w.lineTo(1.3,0);w.lineTo(.2,1.55);w.lineTo(-1.6,1.55);put(new T.ExtrudeGeometry(w,{depth:.14,bevelThickness:.05,bevelSize:.05,bevelSegments:2}).rotateX(s*1.5708),m.hull,-2.4,s>0?.05:-.08,s*1.65,0,0,0,b);
  put(lathe(new T.SplineCurve([[.001,-1.75],[.42,-1.72],[.6,-1.45],[.66,-.4],[.6,.8],[.36,1.4],[.001,1.62]].map(p=>new T.Vector2(...p))).getPoints(40).map(p=>[Math.max(.001,p.x),p.y]),36),m.hull,-3,0,s*3.25,0,0,-1.5708,b);put(tor(.665,.05,36),m.orange,-2.6,0,s*3.25,0,1.5708,0,b);put(lathe([[.36,-.32],[.5,0],[.44,0],[.3,-.3]],28),m.dark,-4.72,0,s*3.25,0,0,-1.5708,b);put(cyl(.4,.4,.05,24),m.blue,-4.74,0,s*3.25,0,0,1.5708,b)}
 {const w=new T.Shape;w.moveTo(0,0);w.lineTo(1.3,0);w.lineTo(.1,1.35);w.lineTo(-.45,1.35);put(new T.ExtrudeGeometry(w,{depth:.12,bevelThickness:.04,bevelSize:.04,bevelSegments:2}),m.orange,-4.35,.6,-.06,0,0,0,b)}
 put(cyl(1,1,.06,28),m.blue,-4.42,-.1,0,0,0,1.5708,b,[.42,1,1]);put(lathe([[.001,-.5],[.7,-.42],[1,0]],28),m.hull2,.6,-1.05,0,0,0,0,b);put(sph(.2),m.blue,.6,-1.56,0,0,0,0,b)}
function PADS(){return[[-.45,.92],[-.45,-.92],[-1.6,.9],[-1.6,-.9],[-2.75,.82],[-2.75,-.82]]}
for(const[P,q]of[[moon,m.blue],[desert,m.glow],[crystal,rune],[ice,m.blue],[volcano,m.glow],[forest,m.glow]])P.lamps(q);
pour();
const ship=new T.Group;ship.applyMatrix4(shipM);S.add(ship);
{const d=add(ship,new T.SphereGeometry(1,28,14,0,6.29,0,1.5708),new T.MeshPhysicalMaterial({color:'#a9dcff',roughness:.05,metalness:.1,transparent:true,opacity:.22,depthWrite:false,side:T.DoubleSide}),2.55,.88,0);d.renderOrder=3}
const jets=[-1,1].map(s=>{const g=new T.Group;g.position.set(-4.8,0,s*3.25);ship.add(g);const c=add(g,new T.ConeGeometry(.34,2,20,1,true),new T.MeshBasicMaterial({color:'#6fd0ff',transparent:true,opacity:.35,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}),-1,0,0);c.rotation.z=1.5708;glow(g,'#4fb8ff',2.6,-.2,0,0,.8);return c});glow(ship,'#4fb8ff',3.4,-4.6,0,0,.6);
const holo=new T.Group;holo.position.set(1.02,1.5,0);ship.add(holo);add(holo,new T.IcosahedronGeometry(.22,2),new T.MeshBasicMaterial({color:'#7fffe0',wireframe:true,transparent:true,opacity:.55,blending:T.AdditiveBlending,depthWrite:false}));glow(holo,'#4fe0ff',.8,0,0,0,.18);
const beam=add(ship,new T.CylinderGeometry(.42,.28,.4,24,1,true),new T.MeshBasicMaterial({color:'#4fb8ff',transparent:true,opacity:.12,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false}),1.02,1.36,0);
// far away: a ringed giant, a small moon, drifting rocks
{const U={s:{value:SUN.clone().normalize()}},far=(rad,x,y,z,a,b)=>{const o=new T.Mesh(new T.SphereGeometry(rad,64,40),new T.ShaderMaterial({uniforms:{...U,a:{value:new T.Color(a)},b:{value:new T.Color(b)}},vertexShader:'varying vec3 n,p;void main(){p=normalize(position);n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 n,p;uniform vec3 s,a,b;void main(){float y=p.y*9.+sin(p.x*3.+p.y*5.)*.35;vec3 c=mix(a,b,.5+.5*sin(y));gl_FragColor=vec4(c*(smoothstep(-.1,.95,dot(n,s))*.85+.02),1.);
#include <colorspace_fragment>
}`}));o.position.set(x,y,z);S.add(o);return o};
 const g=far(30,70,-28,-170,'#6d5bb0','#c79ad8');g.rotation.z=.4;const ring=new T.Mesh(new T.RingGeometry(38,62,128,1),new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,vertexShader:'varying float d;void main(){d=length(position.xy);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float d;void main(){float k=(d-38.)/24.;gl_FragColor=vec4(.86,.72,.92,(.38+.2*sin(k*40.)+.12*sin(k*93.))*smoothstep(0.,.05,k)*smoothstep(1.,.9,k)*.7);}'}));ring.rotation.x=1.35;g.add(ring);far(9,-95,14,-130,'#4f8f9a','#8fc7c0');far(16,60,-10,170,'#c98a6a','#e8c0a0')}
const belt=new T.InstancedMesh(new T.DodecahedronGeometry(.3,0),new T.MeshLambertMaterial({color:'#8d86a0',...F}),150);{const e=new T.Euler,q=new T.Quaternion,k=new T.Matrix4;for(let i=0;i<150;i++){const a=R()*6.283,d=24+R()*20;k.compose(V(Math.cos(a)*d,-5+(R()-.5)*7,Math.sin(a)*d),q.setFromEuler(e.set(R()*6,R()*6,R()*6)),V(1,.7+R()*.5,1).multiplyScalar(.4+Math.pow(R(),3)*3));belt.setMatrixAt(i,k)}}S.add(belt);

/* ---------------- sparks: engine trails, embers, eruptions: one draw for all ---------------- */
const NP=520,sp=new T.InstancedMesh(new T.IcosahedronGeometry(.07,0),new T.MeshBasicMaterial({color:'#fff'}),NP),parts=Array.from({length:NP},()=>({life:0,p:V(0,-99,0),v:V(0,0,0),c:new T.Color,g:null}));sp.frustumCulled=false;for(let i=0;i<NP;i++)sp.setColorAt(i,new T.Color('#000'));S.add(sp);let pi=0;
const emit=(p,v,c,life,size,g)=>{const q=parts[pi=(pi+1)%NP];q.p.copy(p);q.v.copy(v);q.c.set(c);q.life=q.max=life;q.size=size;q.g=g};
function tickSparks(dt){const k=new T.Matrix4,C=new T.Color;parts.forEach((q,i)=>{if(q.life>0){q.life-=dt;if(q.g)q.v.addScaledVector(q.g,-dt*3.2);q.p.addScaledVector(q.v,dt)}const f=Math.max(0,q.life/(q.max||1));k.makeScale(1,1,1).multiplyScalar(f>0?q.size*(.3+.7*f):0);k.elements[15]=1;k.setPosition(q.p);sp.setMatrixAt(i,k);sp.setColorAt(i,C.copy(q.c).multiplyScalar(.45+.75*f))});sp.instanceMatrix.needsUpdate=true;sp.instanceColor.needsUpdate=true}

/* ---------------- people, pods and helpers ---------------- */
const place=(o,p,up,yaw)=>{o.position.copy(p);o.quaternion.setFromUnitVectors(UP,up).multiply(q1.setFromAxisAngle(UP,yaw))},q1=new T.Quaternion,q2=new T.Quaternion,v1=V(0,0,0),v3=V(0,0,0);
// the turn about 'up' that makes someone at p look at t
const yawTo=(p,up,t)=>{v1.copy(t).sub(p).applyQuaternion(q2.setFromUnitVectors(UP,up).invert());return Math.atan2(v1.x,v1.z)};
const turnTo=(from,to,k)=>{let e=to-from;e=Math.atan2(Math.sin(e),Math.cos(e));return from+e*Math.min(1,k)};
const glass=new T.MeshPhysicalMaterial({color:'#bfe6ff',roughness:.05,transparent:true,opacity:.26,depthWrite:false});
function pod(c){const g=new T.Group,l=[[lathe([[.001,-.3],[.3,-.26],[.52,-.05],[.5,.12],[.44,.16]],24),'#efe9df'],[tor(.51,.06,28).rotateX(1.5708),c],[box(.12,.2,.34,.03).translate(0,.22,-.52),c]];S.add(g);for(let i=0;i<3;i++){const a=i*2.094;l.push([cyl(.03,.03,.32,6).rotateX(Math.cos(a)*-.35).rotateZ(Math.sin(a)*.35).translate(Math.sin(a)*.4,-.3,Math.cos(a)*.4),'#303a5c'],[cyl(.09,.09,.03,10).translate(Math.sin(a)*.46,-.45,Math.cos(a)*.46),'#303a5c'])}add(g,paintedGeo(l),cloth);add(g,new T.SphereGeometry(.45,18,10,0,6.29,0,1.65),glass,0,.16,0).renderOrder=4;g.scale.setScalar(1.18);return{g,j:glow(g,'#6fd0ff',1.1,0,-.42,0,0),yaw:0,set:false}}
function robot(c){const g=new T.Group;add(g,paintedGeo([[sph(.2),'#efe9df'],[sph(.145).scale(1,.75,.8).translate(0,.02,.09),'#16244c'],[tor(.215,.03,24).rotateX(1.5708),c],[box(.06,.14,.1,.02).translate(-.25,-.02,0),c],[box(.06,.14,.1,.02).translate(.25,-.02,0),c],[cyl(.01,.01,.14,4).translate(0,.26,0),'#303a5c'],[sph(.035,8).translate(0,.34,0),c]]),cloth);glow(g,'#6fd0ff',.6,0,-.24,0,.6);return{g,off:new T.Vector2,step:0}}

const PLANET={intake:moon,read:forest,web:desert,edit:crystal,bash:volcano,deliver:ice};
for(const k in PLANET)Object.assign(PLANET[k],{key:k,level:.22,done:0});
// a point on the map -> where that is in the scene, and which way is up there
function world(z,x,y){
  if(z.k==='ship')return{p:onShip((x-z.x)/DECK_K,(y-z.y)/DECK_K),up:UP};
  const P=PLANET[z.k],lx=(x-z.x)/K,ly=(y-z.y)/K,far=Math.hypot(lx,ly)/P.R,d=far<1e-4?P.site.clone():dir2(P.site,far,Math.atan2(-lx,-ly));return{p:P.on(d),up:d}}
function stand(z,slot){const b=berth(z,slot);if(slot==='lead')return{p:onShip(1.95,2.72,DECK-.02),up:UP};const w=world(z,b.x,b.y);w.p.addScaledVector(w.up,.56+b.tier*1.4);return w}
// the thing in the middle of each place: nobody stands in it
const TABLE=z=>z.k==='ship'?[z.x+1.02*DECK_K,z.y,7.6]:[z.x,z.y,8.4],HOLO=onShip(1.02,0),desk=()=>world(ZONES.ship,places.permission.x,places.permission.y).p;

const BIG=1.18;   // people are drawn a little large for their planets, to be seen on a small stage
const crew=new Map,captain=astro('#f2a33a',true);captain.g.scale.setScalar(1.3);S.add(captain.g);captain.pod=pod('#f2a33a');
function fly(s,o,from){const w=o.pod?stand(s.zone,s.slot):world(s.zone,s.fly.b.x,s.fly.b.y);if(!o.pod)w.p.addScaledVector(w.up,.9);
  const D=from.p.distanceTo(w.p),lift=2.6+D*.12;return{cv:new T.CubicBezierCurve3(from.p.clone(),from.p.clone().addScaledVector(from.up,lift),w.p.clone().addScaledVector(w.up,lift),w.p),u0:from.up.clone(),u1:w.up}}
// puts one person (a: the engine's agent, or the captain) where the map says; o: what is drawn for them
function put1(a,o,t,dt){
  const s=trip(a),g=o.g;if(s.fly&&!a.walking&&Math.hypot(a.x-s.fly.b.x,a.y-s.fly.b.y)<34)s.fly=null;
  o.z=s.zone;o.riding=!!s.fly;
  if(s.fly){const f=s.fly;if(o.f!==f){o.f=f;o.path=fly(s,o,o.pod&&o.pod.set?{p:o.pod.g.position,up:v1.copy(UP).applyQuaternion(o.pod.g.quaternion).clone()}:o.pos?{p:o.pos,up:o.up}:world(f.from,f.a.x,f.a.y));o.fk=0}
    const D=Math.hypot(f.b.x-f.a.x,f.b.y-f.a.y)||1,want=Math.min(1,Math.hypot(a.x-f.a.x,a.y-f.a.y)/D);o.fk=want;const e=sm(want),c=o.path,p=c.cv.getPoint(e),v=c.cv.getTangent(e),up=c.u0.clone().lerp(UP,ss(0,.3,e)).lerp(c.u1,ss(.65,1,e)).normalize(),flat=v.clone().addScaledVector(up,-v.dot(up)),b=o.pod||o;
    if(flat.length()>.1)b.yaw=turnTo(b.yaw||0,yawTo(p,up,flat.add(p)),dt*5);
    const body=b.g;place(body,p,up,b.yaw||0);body.rotateX(Math.sin(e*Math.PI)*.28);if(o.pod){o.pod.set=true;o.pod.j.material.opacity=.9;g.position.copy(p);g.quaternion.copy(body.quaternion);g.translateY(-.32);g.scale.setScalar(.74);o.shade.visible=false}
    o.pos=(o.pos||V(0,0,0)).copy(p);o.up=up;o.ry=b.yaw;if(R()<.7)emit(p.clone().addScaledVector(up,-.35),v.clone().multiplyScalar(-.8).add(V((R()-.5)*.4,(R()-.5)*.4,(R()-.5)*.4)),'#5fc8ff',.6,o.pod?1:.6);return s}
  // on the ground: step aside for others, and keep out of the table
  let x=a.x+o.off.x,y=a.y+o.off.y;const[tx,ty,tr]=TABLE(s.zone),dx=x-tx,dy=y-ty,d=Math.hypot(dx,dy);if(d<tr){const k=d<.01?0:tr/d;x=k?tx+dx*k:tx+tr;y=k?ty+dy*k:ty}
  const w=world(s.zone,x,y);if(!o.pod)w.p.addScaledVector(w.up,.9+Math.sin(t*2.5+a.id)*.07);
  if(!o.pos)o.pos=w.p.clone();o.last=(o.last||V(0,0,0)).copy(o.pos);const far=o.pos.distanceTo(w.p);if(far>1.6)o.pos.copy(w.p);else o.pos.lerp(w.p,Math.min(1,dt*14));o.up=w.up;
  const went=o.last.distanceTo(o.pos);if(went<1.5)o.step+=went*5.4;
  if(went>.012&&went<1.5&&a.walking){const dirp=v3.copy(o.pos).multiplyScalar(2).sub(o.last);o.ry=yawTo(o.pos,o.up,dirp)}
  if(o.pod){const q=stand(s.zone,s.slot);if(!o.pod.set){o.pod.g.position.copy(q.p);o.pod.set=true}o.pod.g.position.lerp(q.p,Math.min(1,dt*7));const b=o.pod.g.position;o.pod.yaw=o.pod.yaw||0;place(o.pod.g,v3.copy(b),q.up,o.pod.yaw);const hover=s.slot==='lead'||s.slot>=(s.zone.k==='ship'?6:5);o.pod.j.material.opacity+=((hover?.7:0)-o.pod.j.material.opacity)*Math.min(1,dt*5);if(hover)o.pod.g.translateY(Math.sin(t*1.7)*.05);o.shade.visible=true}
  return s}
function people(list,L,t,dt){
  const here=new Set,shown=[];
  for(const a of list){here.add(a.id);let o=crew.get(a.id);if(!o){o=a.isSub?robot(a.color):astro(a.color);if(!a.isSub)o.pod=pod(a.color);S.add(o.g);crew.set(a.id,o)}o.a=a;o.g.visible=!a.hidden;if(o.pod)o.pod.g.visible=!a.hidden;if(a.hidden)o.pos=null;else shown.push(o)}
  for(const[id,o]of crew)if(!here.has(id)){S.remove(o.g);if(o.pod)S.remove(o.pod.g);crew.delete(id)}
  forget(a=>a===L||here.has(a.id)&&list.includes(a));
  // people standing on the same spot step apart (only on screen; the engine's positions stay as they are)
  for(const o of shown)(o.want=o.want||new T.Vector2).set(0,0);
  for(let i=0;i<shown.length;i++)for(let j=i+1;j<shown.length;j++){const p=shown[i],q=shown[j];if(p.a.walking||q.a.walking)continue;let dx=q.a.x-p.a.x,dy=q.a.y-p.a.y,d=Math.hypot(dx,dy);if(d>=9.6)continue;if(d<.2){dx=Math.cos(q.a.id);dy=Math.sin(q.a.id);d=1}const k=(9.6-Math.min(d,9.6))/2/d;p.want.x-=dx*k;p.want.y-=dy*k;q.want.x+=dx*k;q.want.y+=dy*k}
  for(const o of shown){const a=o.a;o.off.lerp(o.want,Math.min(1,dt*5));const s=put1(a,o,t,dt),P=PLANET[s.zone.k],err=a.mode==='error',asking=a.mode==='perm'&&!a.approved,busy=a.mode==='work'||a.mode==='live'||a.mode==='compact',cur=a.cur||{};
    if(a.cur&&a.cur!==o.cur&&!a.walking&&!s.fly){o.cur=a.cur;if(P&&(cur.type==='work'||cur.type==='live')){P.done++;P.level=.22+.78*(1-Math.exp(-P.done/28))}if(err&&P)trouble(P)}
    if(busy&&P&&!a.walking&&!s.fly)P.busy=t+.3;
    if(s.fly){if(o.pod)pose(o,'rest',t,a.id);continue}
    if(!a.walking)o.ry=asking||a.mode==='inspect'?yawTo(o.pos,o.up,desk()):P?yawTo(o.pos,o.up,P.c.clone().addScaledVector(P.site,P.R+.3)):busy?yawTo(o.pos,o.up,HOLO):0;
    o.yaw=turnTo(o.yaw??o.ry??0,o.ry??0,dt*9);if(err)v3.copy(o.pos).x+=Math.sin(t*40)*.03;place(o.g,err?v3:o.pos,o.up,o.yaw);
    const hop=!o.pod?0:a.walking?Math.abs(Math.sin(o.step))*.05:asking?Math.max(0,Math.sin(t*7))*.1:0;
    if(o.pod){o.parcel.visible=!!a.carry;pose(o,a.walking?'walk':err?'error':asking?'ask':busy?'work':a.thinking?'think':'rest',t,a.id);o.g.scale.setScalar(BIG);o.g.translateY(hop);o.shade.position.y=.035-hop}
    else{o.g.scale.setScalar(1.35);if(busy)o.g.rotateX(.25+Math.sin(t*8+a.id)*.12)}}
  // the captain
  if(L.atDesk){L.x=places.permission.x;L.y=places.permission.y;const s=trip(L);s.fly=null}
  const s=put1(L,captain,t,dt);if(s.fly){pose(captain,'rest',t,0);return}
  const first=shown.find(o=>o.a.mode==='perm'&&!o.a.approved&&!o.a.walking)||shown.find(o=>o.a.mode==='inspect'&&!o.a.walking),who=!L.atDesk&&L.target&&crew.get(L.target.id)||first;
  if(!L.walking)captain.ry=who&&who.pos?yawTo(captain.pos,captain.up,who.pos):SHIP_YAW-1.2;
  captain.yaw=turnTo(captain.yaw??0,captain.ry??0,dt*7);place(captain.g,captain.pos,captain.up,captain.yaw);captain.g.scale.setScalar(1.3);pose(captain,L.walking?'walk':L.wave>0?'ask':L.stamp>0?'work':'rest',t,0)}

/* ---------------- what happens on the planets ---------------- */
let boom=0;
const star=(()=>{const g=new T.Group;S.add(g);add(g,new T.DodecahedronGeometry(.3,0),M('#6a4a44',F));glow(g,'#ff8a3a',2.6,0,0,0,.95);g.visible=false;return{g,t:-1,a:V(0,0,0),b:V(0,0,0),n:UP}})();
// an error: the volcano erupts, any other planet is hit by a falling star
function trouble(P){if(P===volcano){boom=2.4;return}if(star.t>=0)return;star.n=dir2(P.site,.85*P.w,2.2);star.b.copy(P.on(star.n));star.a.copy(star.b).addScaledVector(star.n,8).add(V(-6,6,2));star.t=0;star.g.visible=true}
const pengG=paintedGeo([[new T.CapsuleGeometry(.1,.12,4,10).translate(0,.17,0),'#2c3350'],[sph(.088,10).scale(.86,1.3,.72).translate(0,.17,.052),'#ffffff'],[new T.ConeGeometry(.025,.07,6).rotateX(1.57).translate(0,.27,.12),'#f0933a'],[box(.06,.02,.09,.005).translate(-.05,.012,.03),'#f0933a'],[box(.06,.02,.09,.005).translate(.05,.012,.03),'#f0933a']]),peng=[[.72,2.3],[.8,2.55],[.74,2.8],[.76,-2.35],[.83,-2.6]].map(([f,b],i)=>{const g=new T.Mesh(pengG,cloth);g.applyMatrix4(ice.mat(dir2(ice.site,f*ice.w,b),i*1.7-.9,0,1.25));g.castShadow=true;S.add(g);return{g,q:g.quaternion.clone()}});
// finished work waits in a row in front of the rocket, five to a flight
const cargo=[0,1,2,3,4].map(i=>{const g=new T.Group;g.applyMatrix4(ice.mat(dir2(ice.site,.6*ice.w,(i-2)*-.24),i*.4));S.add(g);add(g,PARCEL,[m.yellow,m.teal,m.orange,m.red,m.yellow][i],0,.18,0).castShadow=true;add(g,BAND,m.dark,0,.18,0);g.scale.setScalar(.85);return g});
function rocketAt(car,t){
  const q=rocket,go=car.phase==='leaving',back=car.phase==='returning';let y=0,k=1;
  if(go){y=Math.pow(Math.max(0,car.t-.6),2)*2.7;k=cl((2.5-car.t)/.5,.001,1)}else if(back){const u=Math.max(0,1-car.t/2);y=u*u*8;k=cl(car.t/.5,.001,1)}
  q.o.visible=car.phase!=='gone';q.o.position.set(go&&car.t<.6?Math.sin(t*60)*.012:0,y,0);q.o.scale.setScalar(k);q.fl.visible=q.gl.visible=go||back&&y>.05;q.fl.scale.y=.85+.25*Math.sin(t*47);
  if(q.fl.visible){const p=V(0,-.5,0).applyMatrix4(q.o.matrixWorld);for(let i=0;i<2;i++)emit(p,ice.peak.clone().multiplyScalar(-1.2).add(V((R()-.5)*1.6,(R()-.5)*.6,(R()-.5)*1.6)),R()<.5?'#ffb04a':'#ffe0a8',.8,1.2)}
  cargo.forEach((g,i)=>g.visible=i<car.count&&!go)}
const BLUE=new T.Color('#7fffe0'),AMBER=new T.Color('#ffb84a'),holoM=holo.children[0].material,holoG=holo.children[1].material;
function lively(t,dt,asking){
  shards.l.forEach((o,i)=>{const a=t*.4+i*.9;o.position.set(Math.sin(a)*(1.15+.2*(i%2)),.3+Math.sin(t*.9+i*2)*.35+(i%3)*.4,Math.cos(a)*(1.15+.2*(i%2)));o.rotation.y=t+i});
  const cut=crystal.busy>t;cutter.o.visible=cut&&Math.sin(t*23)>-.6;cutter.gl.material.opacity=cut?.65+.3*Math.sin(t*31):.12;if(cut&&R()<.3)emit(crystal.on(crystal.site,.42),crystal.site.clone().multiplyScalar(1.3).add(V((R()-.5)*1.8,(R()-.5)*.6,(R()-.5)*1.8)),'#8feaff',.5,.45,crystal.site);
  gate.material.opacity=(desert.busy>t?.62:.36)+.14*Math.sin(t*1.8);radio.h.rotation.y=t*.35;radio.rs.forEach((o,i)=>{const k=(t*.35+i/3)%1;o.position.y=.55+k*1.9;o.scale.setScalar(.35+k*2);o.material.opacity=(1-k)*Math.min(1,k*6)*.75});radio.red.material.opacity=Math.sin(t*3)>.2?.95:.12;mail.rotation.y=t*.8;mail.position.y=.95+Math.sin(t*1.7)*.05;
  if(ice.busy>t)ice.belt=(ice.belt||0)+dt;parcels.forEach((o,i)=>{const k=((ice.belt||0)*.3+i/3+.1)%1;o.position.x=-.47+k*.94;o.scale.setScalar(Math.max(.001,Math.min(1,k*9,(1-k)*9)))});
  peng.forEach((o,i)=>{o.g.quaternion.copy(o.q);o.g.rotateZ(Math.sin(t*5+i*1.9)*.13*(Math.sin(t*.6+i*2)>0?1:.2))});
  if(star.t>=0){star.t+=dt/.8;const k=Math.min(1,star.t);star.g.position.lerpVectors(star.a,star.b,k*k);star.g.rotation.x=t*6;emit(star.g.position,V((R()-.5)*.8,(R()-.5)*.8,(R()-.5)*.8),R()<.5?'#ff8a2a':'#ffd060',.7,1.5);if(k>=1){star.t=-1;star.g.visible=false;for(let i=0;i<70;i++)emit(star.b,star.n.clone().multiplyScalar(1.4+R()*2.4).add(V((R()-.5)*3.4,(R()-.5)*3.4,(R()-.5)*3.4)),['#ff7a2a','#ffd060','#cfc4bc'][i%3],.8+R()*.8,1.3,star.n)}}
  // the volcano: embers now and then, a fountain on an error
  boom=Math.max(0,boom-dt);lavaU.t.value=t;lavaU.hot.value+=((boom>0?1:0)-lavaU.hot.value)*Math.min(1,dt*3);const hot=lavaU.hot.value;cg.scale.setScalar(4.6+Math.sin(t*2.3)*.3+hot*5);cg.material.opacity=.55+hot*.4;
  for(let i=0;i<(boom>0?7:R()<.35?1:0);i++){const s=boom>0?3.2:1.1;emit(crater,volcano.peak.clone().multiplyScalar(s*(1+R()*.9)).add(V((R()-.5)*s*.8,(R()-.5)*s*.3,(R()-.5)*s*.8)),R()<.5?'#ff7a2a':'#ffc04a',1.3+R()*.9,boom>0?1.7:.8,volcano.peak)}
  smoke.forEach((s,i)=>{const k=(t*.11+i/14)%1;s.position.copy(crater).addScaledVector(volcano.peak,k*3.4).add(v1.set(Math.sin(i*2.1+t*.2)*k*.9,k*.8,Math.cos(i*1.7)*k*.9));s.scale.setScalar(.9+k*(2.6+hot*1.6));s.material.opacity=(.42+hot*.35)*Math.sin(Math.PI*Math.pow(k,.6))});
  rig.rs.forEach((o,i)=>o.position.y=.75+Math.sin(t*(volcano.busy>t?4:1.6)+i*2.1)*.42);rig.gl.material.opacity=.5+.15*Math.sin(t*4);
  clouds.rotation.y=t*.035;birds.forEach(b=>{const a=t*.35+b.o,c=forest.c;b.g.position.set(c.x+Math.cos(a)*(2.7+b.o),c.y+5.3+Math.sin(t*.7+b.o*9)*.35+b.o,c.z+Math.sin(a)*(2.7+b.o)-1);b.g.rotation.y=-a;const w=Math.sin(t*9+b.o*20)*.6;b.a.rotation.z=w;b.b.rotation.z=-w});
  // the ship: the hologram turns amber while someone is waiting for you
  holo.rotation.y=t*.7;holoM.color.lerp(asking?AMBER:BLUE,Math.min(1,dt*6));holoG.color.copy(holoM.color);holoG.opacity=asking?.45+.25*Math.sin(t*7):.18;belt.rotation.y=t*.004;jets.forEach(j=>j.scale.set(1,.9+.12*Math.sin(t*31),1))}

/* ---------------- camera, and the buttons under the picture ---------------- */
const el=document.createElement('div');el.id='explorer';el.append(r.domElement);r.domElement.setAttribute('aria-label','ยานแม่กับดาวหกดวง 3 มิติ ลากเพื่อหมุน');
const nav=document.createElement('div');nav.className='planets orbs';el.append(nav);
const HOME={p:cam.position.clone(),t:ctl.target.clone()},SITES=[['ยานแม่','#f0873a',null],['ดวงจันทร์','#c4c9da',moon],['ดาวป่า','#6fb548',forest],['ดาวทะเลทราย','#efc27a',desert],['ดาวคริสตัล','#a48cff',crystal],['ดาวภูเขาไฟ','#ff6a2a',volcano],['ดาวน้ำแข็ง','#a8e2ff',ice]];
let glide=null,rest=0,near=null;
const orbs=SITES.map(([name,c,P])=>{const e=document.createElement('button');e.style.setProperty('--d',c);e.title=P?'ไปดู'+name:'เห็นทุกดาว';e.setAttribute('aria-label',e.title);
  e.onclick=()=>{near=near===P?null:P;const q=near;glide={k:0,p0:cam.position.clone(),t0:ctl.target.clone(),p1:q?q.c.clone().add(V(-q.c.x*.12,q.R*2.1,q.R*4.4)):HOME.p,t1:q?q.c.clone().addScaledVector(UP,.9):HOME.t};ctl.autoRotate=false;rest=q?1e9:3};nav.append(e);return{e,P,name}});
r.domElement.addEventListener('pointerdown',()=>{glide=null});ctl.addEventListener('start',()=>{ctl.autoRotate=false;if(rest<1e8)rest=14});

const beat=pacer(r);let W=1,H=1,last=0,sh=0,told=0;
return{
  el,canvas:r.domElement,
  resize(w,h){if(w===W&&h===H||!w||!h)return;W=w;H=h;r.setSize(w,h);cam.aspect=w/h;cam.fov=2*Math.atan(Math.tan(17*Math.PI/180)*Math.max(1,1.67/cam.aspect))*180/Math.PI;cam.updateProjectionMatrix()},
  frame({agents,boss,car,asking},now){
    if(!beat.due(now))return;const t=now/1000,dt=Math.max(0,Math.min(.1,t-last));last=t;
    let moved=false;for(const k in PLANET)moved=PLANET[k].tick(dt)||moved;if(moved&&(sh-=dt)<0){sh=.35;r.shadowMap.needsUpdate=true}
    people(agents,boss,t,dt);rocketAt(car,t);lively(t,dt,asking);tickSparks(dt);
    if((told-=dt)<0){told=1;for(const o of orbs)if(o.P){const n=Math.round(o.P.level*100);o.e.style.setProperty('--g',n+'%');o.e.title=`ไปดู${o.name} (โต ${n}%)`}}
    if(glide){glide.k=Math.min(1,glide.k+dt/1.5);const e=sm(glide.k);cam.position.lerpVectors(glide.p0,glide.p1,e);ctl.target.lerpVectors(glide.t0,glide.t1,e);if(glide.k===1)glide=null}
    else if(rest>0&&(rest-=dt)<=0)ctl.autoRotate=!still;
    // it only sways a little: seen from behind, the planets would hide one another
    const az=ctl.getAzimuthalAngle();if(az<-.22)ctl.autoRotateSpeed=-.25;else if(az>.3)ctl.autoRotateSpeed=.25;
    ctl.update();r.render(S,cam)},
  // map position (and height above the ground) -> pixels on the stage; who: follow that person's drawn position
  project(x,y,h=0,who){
    const o=who&&(who.id!=null?crew.get(who.id):captain);
    if(o&&o.pos)v3.copy(o.pos).addScaledVector(o.up,(o.pod?0:-.75)+(h>0?h*.1:h*.085)-(o.riding&&o.pod?.4:0));
    else{const z=Object.values(ZONES).reduce((a,b)=>Math.hypot(b.x-x,b.y-y)<Math.hypot(a.x-x,a.y-y)?b:a),P=PLANET[z.k];
      if(h===999)P?v3.copy(P.c).addScaledVector(UP,P.R+P.top-.6):v3.set(.6,-2.6,2);else{const w=world(z,x,y);v3.copy(w.p).addScaledVector(w.up,h*.085)}}
    const far=v3.distanceTo(cam.position);v3.project(cam);return{x:(v3.x*.5+.5)*W,y:(.5-v3.y*.5)*H,z:Math.max(100,Math.round(700-far*8)),off:v3.z>1}},
  portrait:(color,lead)=>portrait(r,S.environment,color,lead),
  get sharpness(){return beat.sharpness},info:r.info,debug:{cam,ctl,crew,captain,PLANET,world,trip},
};
}
