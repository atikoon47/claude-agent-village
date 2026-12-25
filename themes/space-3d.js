/* The Space Station theme in 3D (Three.js, js/lib/). Built once by createStation(); the engine then calls frame() with the
   agents, and project() to know where on screen a name tag or a speech bubble goes. Everything here is made in code:
   what never moves is poured into one mesh per material and its shadows are worked out once, to stay light. */
import * as T from 'three';
import { OrbitControls } from '../js/lib/OrbitControls.js';

export function createStation({ K, HUB, ROOM, DIST, places, faces }) {
let seed=5;const R=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const r=new T.WebGLRenderer({antialias:true});r.setPixelRatio(Math.min(devicePixelRatio,1.5));r.shadowMap.enabled=true;r.shadowMap.autoUpdate=false;r.shadowMap.type=T.PCFShadowMap;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.1;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const S=new T.Scene,cam=new T.PerspectiveCamera(34,1,.1,900),ctl=new OrbitControls(cam,r.domElement);cam.position.set(-12,16,28);ctl.target.set(0,-.4,.4);ctl.enableDamping=true;ctl.autoRotate=!still;ctl.autoRotateSpeed=.25;ctl.minDistance=10;ctl.maxDistance=70;ctl.maxPolarAngle=1.75;
const NOISE=`float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=p*2.03+1.7;a*=.5;}return s;}`;
// The nebula is worked out once into a cube picture, not on every frame.
{const q=new T.Scene,m=new T.Mesh(new T.SphereGeometry(50,48,32),new T.ShaderMaterial({side:T.BackSide,toneMapped:false,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 p;${NOISE}
void main(){vec3 d=normalize(p);float w=fb(d*2.2+4.),a=fb(d*2.6+w*2.2),b=fb(d*4.+a*1.5+9.);float band=exp(-pow(dot(d,normalize(vec3(.35,.8,-.3)))*2.1,2.));
vec3 c=mix(vec3(.012,.018,.06),vec3(.03,.05,.14),a);c+=vec3(.10,.16,.42)*pow(a,2.)*band*1.6;c+=vec3(.42,.13,.34)*smoothstep(.45,.8,b)*band*.85;c+=vec3(.55,.28,.16)*smoothstep(.56,.85,a*b*2.1)*band*.5;gl_FragColor=vec4(c,1.);}`}));q.add(m);
 const rt=new T.WebGLCubeRenderTarget(1024,{type:T.HalfFloatType}),cc=new T.CubeCamera(1,100,rt);cc.update(r,q);S.background=rt.texture;S.backgroundIntensity=.3;
 // softboxes for the reflections on metal and visors
 const e=new T.Scene;e.background=new T.Color('#26315c');const bx=(c,x,y,z,w,h)=>{const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:c,side:T.DoubleSide}));o.material.color.multiplyScalar(5);o.position.set(x,y,z);o.lookAt(0,0,0);e.add(o)};bx('#ffe3bd',-8,9,6,9,6);bx('#7ea2ff',9,3,-6,7,9);bx('#ff9ec4',2,-8,-7,10,4);S.environment=new T.PMREMGenerator(r).fromScene(e,.04).texture;S.environmentIntensity=.5}
{const n=3200,p=new Float32Array(n*3),c=new Float32Array(n*3),v=new T.Vector3,C=new T.Color;for(let i=0;i<n;i++){v.set(R()*2-1,R()*2-1,R()*2-1).normalize().multiplyScalar(450).toArray(p,i*3);C.set(['#ffffff','#bcd0ff','#ffe2b8'][i%3]).multiplyScalar(.25+Math.pow(R(),5)*2.2).toArray(c,i*3)}const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(c,3));S.add(new T.Points(g,new T.PointsMaterial({size:1.9,sizeAttenuation:false,vertexColors:true,transparent:true,depthWrite:false})))}
const SUN=new T.Vector3(-20,26,18),sun=new T.DirectionalLight('#fff0d8',3.1);sun.position.copy(SUN);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);Object.assign(sun.shadow.camera,{left:-20,right:20,top:20,bottom:-20,near:1,far:90});sun.shadow.normalBias=.04;S.add(sun,new T.HemisphereLight('#8ea6ff','#5a3f6b',.75));
// The solar system: every surface is painted once into a picture, then only lit. Sizes and distances are for looks, not to scale.
const earthMap=(()=>{const k=document.createElement('canvas');k.width=1024;k.height=512;const c=k.getContext('2d');c.fillStyle='#000';c.fillRect(0,0,1024,512);c.fillStyle='#fff';c.filter='blur(2px)';
 for(const s of ['-168,66 -156,71 -125,70 -95,72 -82,68 -94,59 -80,52 -78,62 -65,59 -56,52 -66,45 -75,39 -81,31 -80,25 -83,30 -97,28 -97,20 -88,21 -83,15 -83,9 -78,8 -90,14 -105,20 -114,31 -124,40 -124,49 -135,58 -152,59 -164,55',
 '-78,8 -62,11 -50,1 -35,-6 -39,-15 -48,-26 -58,-35 -65,-42 -68,-54 -74,-50 -71,-30 -70,-18 -81,-5','-17,15 -10,30 -5,36 10,37 20,32 32,31 43,12 51,12 40,-4 40,-16 34,-25 28,-34 18,-34 12,-18 13,-4 8,4 -8,5',
 '-9,37 -9,43 0,46 -2,49 8,54 10,58 5,60 14,68 28,71 42,67 60,69 75,73 105,77 140,73 170,70 180,67 163,60 156,52 155,60 138,54 130,43 126,35 120,39 122,30 110,21 106,11 103,2 99,9 97,17 90,22 80,14 77,8 73,18 67,25 57,27 60,22 52,16 44,13 35,29 36,36 27,37 23,37 19,42 13,45 18,40 12,41 3,43 -2,37',
 '114,-22 122,-17 130,-12 137,-12 141,-16 143,-11 150,-23 153,-30 148,-38 138,-35 130,-32 117,-35','-55,60 -45,60 -22,70 -20,80 -40,83 -62,80 -68,76 -54,69','44,-16 50,-15 47,-25 44,-24','95,5 105,-5 118,-9 119,-1 117,7 109,2 104,-1','131,-1 141,-3 150,-10 138,-8','130,32 137,35 142,43 141,36 134,33','-6,50 1,52 -2,58 -6,57','173,-41 178,-38 170,-46 167,-46','-180,-78 -60,-73 0,-71 90,-67 160,-70 180,-78 180,-90 -180,-90']){c.beginPath();for(const q of s.split(' ')){const[a,b]=q.split(',').map(Number);c.lineTo((a+180)/360*1024,(90-b)/180*512)}c.fill()}
 return new T.CanvasTexture(k)})();
const SKIN=[
 // sun
 'float a=fb(q*5.+fb(q*9.)*1.4),b=ns(q*34.);c=mix(vec3(1.,.36,.05),vec3(1.,.80,.30),smoothstep(.28,.66,a));c=mix(c,vec3(1.,.95,.70),smoothstep(.6,.8,a+b*.12));',
 // mercury
 'float a=fb(q*4.);c=mix(vec3(.24,.21,.20),vec3(.52,.47,.43),a);c*=crat(q*5.)*crat(q*11.+3.);',
 // venus
 'float w=fb(q*vec3(2.,4.5,2.)+fb(q*3.)*1.8);c=mix(vec3(.62,.38,.16),vec3(.97,.83,.55),smoothstep(.25,.72,w));c=mix(c,vec3(1.,.94,.78),smoothstep(.6,.8,fb(q*vec3(3.,9.,3.)+w*2.))*.6);',
 // earth
 'float e=(fb(q*13.)-.48)*.055;float L=smoothstep(.42,.58,texture2D(map,vec2(U.x+e,U.y+e*1.4)).r+(fb(q*22.)-.48)*.5);float lat=abs(q.y);vec3 land=mix(vec3(.10,.30,.09),vec3(.24,.36,.12),fb(q*8.));land=mix(land,vec3(.66,.50,.27),smoothstep(.12,.05,abs(lat-.38))*smoothstep(.35,.55,fb(q*3.+2.)+.08));land=mix(land,vec3(.36,.34,.24),smoothstep(.72,.86,lat));land=mix(land,vec3(.92,.95,.98),smoothstep(.88,.95,lat+fb(q*9.)*.06));vec3 sea=mix(vec3(.015,.08,.27),vec3(.03,.22,.43),fb(q*3.));c=mix(sea,land,L);c=mix(c,vec3(.93,.96,1.),smoothstep(.93,.96,lat+fb(q*7.)*.04));float cl=smoothstep(.50,.72,fb(q*vec3(3.4,6.,3.4)+fb(q*5.)*1.7));c=mix(c,vec3(1.),cl*.85);',
 // mars
 'float a=fb(q*3.+fb(q*5.)*.9);c=mix(vec3(.42,.16,.08),vec3(.82,.42,.22),smoothstep(.28,.62,a));c=mix(c,vec3(.23,.11,.08),smoothstep(.54,.70,fb(q*2.4+7.))*.7);c*=mix(1.,crat(q*7.),.5);c=mix(c,vec3(.95,.93,.90),smoothstep(.93,.955,abs(q.y)+fb(q*8.)*.05));',
 // jupiter
 'float u=fb(vec3(q.x*3.,q.y*7.,q.z*3.));u+=fb(vec3(q.x*7.,q.y*22.,q.z*7.)+u*2.)*.35;float y=q.y+u*.075-.045;float b=.5+.5*sin(y*21.);b=mix(b,.5+.5*sin(y*47.+1.),.3);c=mix(vec3(.55,.29,.16),vec3(.95,.86,.72),smoothstep(.22,.72,b));c=mix(c,vec3(.80,.52,.31),smoothstep(.45,.75,fb(vec3(q.x*4.,q.y*30.,q.z*4.)))*.4);c=mix(c,vec3(.46,.38,.36),smoothstep(.72,.98,abs(q.y)));vec2 o=vec2((U.x-.31)*6.283*.93,q.y+.37)/vec2(.27,.125);float d=length(o);c=mix(c,vec3(.97,.90,.80),smoothstep(1.5,1.05,d)*.8);c=mix(c,mix(vec3(.80,.27,.14),vec3(.66,.17,.10),fb(vec3(d*6.,atan(o.y,o.x)*1.2,1.))),smoothstep(1.08,.88,d));',
 // saturn
 'float u=fb(vec3(q.x*1.5,q.y*4.,q.z*1.5))*.05;float y=q.y+u;float b=.5+.5*sin(y*17.),d=.5+.5*sin(y*43.+2.);c=mix(vec3(.74,.55,.33),vec3(.97,.87,.66),b*.7+d*.3);c=mix(c,vec3(.58,.50,.42),smoothstep(.78,1.,abs(q.y)));',
 // uranus
 'float b=.5+.5*sin(q.y*9.+fb(q*2.));c=mix(vec3(.46,.77,.82),vec3(.62,.88,.90),b*.6);c=mix(c,vec3(.80,.95,.95),smoothstep(.55,1.,q.y)*.7);',
 // neptune
 'float u=fb(vec3(q.x*2.,q.y*6.,q.z*2.));float b=.5+.5*sin((q.y+u*.12)*13.);c=mix(vec3(.05,.15,.55),vec3(.16,.38,.86),b);vec2 o=vec2((U.x-.30)*6.283,q.y+.28)/vec2(.24,.11);c=mix(c,vec3(.03,.08,.32),smoothstep(1.2,.7,length(o))*.85);c=mix(c,vec3(.88,.95,1.),smoothstep(.62,.76,fb(vec3(q.x*4.,q.y*26.,q.z*4.)))*.8);',
 // moon
 'float a=fb(q*3.);c=mix(vec3(.62,.61,.60),vec3(.30,.30,.33),smoothstep(.46,.62,a));c*=crat(q*6.)*crat(q*13.+5.);'];
const paint=(()=>{const sc=new T.Scene,cm2=new T.OrthographicCamera(-1,1,1,-1,0,1),q=new T.Mesh(new T.PlaneGeometry(2,2));sc.add(q);return(i,w)=>{const rt=new T.WebGLRenderTarget(w,w/2,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,wrapS:T.RepeatWrapping,depthBuffer:false,anisotropy:4});
 q.material=new T.ShaderMaterial({toneMapped:false,uniforms:{map:{value:earthMap}},vertexShader:'varying vec2 U;void main(){U=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 U;uniform sampler2D map;${NOISE}
 float crat(vec3 p){vec3 i=floor(p),f=fract(p);float m=1.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 g=vec3(x,y,z);vec3 o=vec3(h(i+g),h(i+g+31.),h(i+g+57.));float R=.16+.34*h(i+g+91.);float d=length(g+o-f)/R;m*=1.-.38*smoothstep(1.,.65,d)+.30*smoothstep(.22,.0,abs(d-1.05));}return clamp(m,.35,1.45);}
 void main(){float lo=U.x*6.2831853,la=U.y*3.14159265;vec3 q=vec3(-cos(lo)*sin(la),-cos(la),sin(lo)*sin(la)),c;${SKIN[i]}gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(.4545)),1.);}`});r.setRenderTarget(rt);r.render(sc,cm2);r.setRenderTarget(null);q.material.dispose();return rt.texture}})();
const sunDir=SUN.clone().normalize(),FLAT=new T.Vector3(SUN.x,0,SUN.z).normalize();
const body=(i,rad,w,rim)=>new T.Mesh(new T.SphereGeometry(rad,72,48),new T.ShaderMaterial({uniforms:{m:{value:paint(i,w)},s:{value:new T.Vector3},a:{value:new T.Color(rim)},own:{value:i?0:1}},vertexShader:'varying vec3 n,w;varying vec2 U;void main(){U=uv;n=normalize(mat3(modelMatrix)*normal);vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',fragmentShader:`varying vec3 n,w;varying vec2 U;uniform sampler2D m;uniform vec3 s,a;uniform float own;void main(){vec3 N=normalize(n),v=normalize(cameraPosition-w),c=pow(texture2D(m,U).rgb,vec3(2.2));float f=max(dot(N,v),0.),l=dot(N,s);c=mix(c,pow(c,vec3(1.45)),1.-own);vec3 lit=c*(smoothstep(-.12,.95,l)*.98+.012)+a*pow(1.-f,3.)*smoothstep(-.25,.5,l);vec3 hot=c*(.5+.5*f)+vec3(1.,.42,.08)*pow(1.-f,2.)*.8;gl_FragColor=vec4(mix(lit,hot,own),1.);
#include <colorspace_fragment>
}`}));
const ringOf=(p,a,b,col,op,bands)=>{const o=new T.Mesh(new T.RingGeometry(a,b,160,1),new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{s:p.material.uniforms.s,c:{value:p.position},k:{value:new T.Color(col)}},vertexShader:'varying vec3 w;varying float d;void main(){d=length(position.xy);vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',fragmentShader:`varying vec3 w;varying float d;uniform vec3 s,c,k;void main(){float t=(d-${a.toFixed(1)})/${(b-a).toFixed(1)},o=1.;${bands?'o=.62+.2*sin(t*41.)+.14*sin(t*97.+2.)+.12*sin(t*19.);o*=mix(.45,1.,smoothstep(.16,.24,t))*(1.-.95*smoothstep(.03,.012,abs(t-.68)));':'o=smoothstep(.08,.0,abs(t-.9))+.35*smoothstep(.04,.0,abs(t-.45));'}o*=smoothstep(0.,.03,t)*smoothstep(1.,.97,t);vec3 e=w-c;float m=dot(e,s);float h=length(e-s*m);float sh=m<0.?smoothstep(${(p.geometry.parameters.radius*.95).toFixed(1)},${(p.geometry.parameters.radius*1.04).toFixed(1)},h):1.;gl_FragColor=vec4(k*(.62+.45*sin(t*31.)*.3+.3*t)*(.08+.92*sh),o*${op});
#include <colorspace_fragment>
}`}));o.rotation.x=1.5708;p.add(o);return o};
// name, skin, radius, bearing, distance, height, picture width, rim light, tilt
const SOL=[['ดวงอาทิตย์',0,40,-48,215,-50,1024,'#000'],['ดาวพุธ',1,9,-14,140,-21,512,'#2a2420',.02],['ดาวศุกร์',2,16,14,150,-26,1024,'#ffd9a0',.05],['โลก',3,20,48,150,-27,2048,'#5aa8ff',.41],['ดาวอังคาร',4,14,84,145,-24,1024,'#ff9a6a',.44],['ดาวพฤหัสบดี',5,44,130,205,-46,2048,'#ffc79a',.054],['ดาวเสาร์',6,27,180,190,-42,1024,'#ffe3b0',.46],['ดาวยูเรนัส',7,20,228,165,-30,512,'#c9ffff',1.45],['ดาวเนปจูน',8,20,270,160,-29,1024,'#6f9dff',.49]]
 .map(([name,i,rad,deg,dist,y,w,rim,tilt=0])=>{const a=deg*Math.PI/180,o=body(i,rad,w,rim);o.position.set(Math.sin(a)*dist,y,Math.cos(a)*dist);o.rotation.set(tilt*.55,i==3?.35:i==5?-1.25:0,-tilt);
  // lit from the sun's side, but always turned enough to the station to be seen
  const p=o.position.clone().normalize();o.material.uniforms.s.value.copy(FLAT).multiplyScalar(.85).addScaledVector(p,-.8).add(new T.Vector3(0,.35,0)).normalize();S.add(o);return{name,o,rad,a,spin:[.006,.004,-.003,.02,.02,.03,.028,.012,.015][i]}});
ringOf(SOL[6].o,34,62,'#f3ddb4','.92',true);ringOf(SOL[7].o,30,38,'#bfe6ee','.5',false);
const luna=body(9,4.6,512,'#222');luna.material.uniforms.s=SOL[3].o.material.uniforms.s;S.add(luna);
// Everything that never moves is poured into one mesh per material.
const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.55,metalness:.08,...o}),E=(c,k=1.6)=>new T.MeshStandardMaterial({color:'#10131f',emissive:c,emissiveIntensity:k,roughness:.4});
const m={hull:M('#ece7df'),hull2:M('#bcc2d2',{metalness:.35,roughness:.4}),dark:M('#303a5c',{metalness:.3}),floor:M('#56638c',{roughness:.7}),tile:M('#6d7ba6',{roughness:.65}),orange:M('#f08a3c'),yellow:M('#f5c04d'),teal:M('#3fb3ae'),red:M('#e0564f'),gold:M('#e8b04a',{metalness:.85,roughness:.28}),solar:M('#1d3f96',{metalness:.6,roughness:.22}),green:M('#58a65c',{roughness:.9,flatShading:true}),green2:M('#8cc46a',{roughness:.9,flatShading:true}),soil:M('#6b4a3a'),glow:E('#ffd9a0',2.2),screen:E('#58d3ff',1.5),screen2:E('#7cf0b4',1.4),
 trims:['#ff8a1c','#ff3b30','#8a45ff','#1f9bff','#22e08a','#ffc21c'].map(c=>E(c,1.5)),trim:E('#2fa8ff',1.5)};
const bins=new Map,O=new T.Object3D;
function put(g,mt,x=0,y=0,z=0,rx=0,ry=0,rz=0,base,sc=1){O.position.set(x,y,z);O.rotation.set(rx,ry,rz);typeof sc=='number'?O.scale.setScalar(sc):O.scale.set(...sc);O.updateMatrix();const k=O.matrix.clone();if(base)k.premultiply(base);const q=(g.index?g.toNonIndexed():g.clone()).applyMatrix4(k);if(!bins.has(mt))bins.set(mt,[]);bins.get(mt).push(q)}
function pour(){for(const[mt,l]of bins){let n=0;for(const g of l)n+=g.attributes.position.count;const p=new Float32Array(n*3),q=new Float32Array(n*3);let o=0;for(const g of l){p.set(g.attributes.position.array,o);q.set(g.attributes.normal.array,o);o+=g.attributes.position.array.length;g.dispose()}const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(q,3));const o3=new T.Mesh(g,mt);o3.castShadow=!mt.emissiveIntensity||mt.emissive.getHex()===0;o3.receiveShadow=true;S.add(o3)}bins.clear()}
const cyl=(a,b,h,n=20)=>new T.CylinderGeometry(a,b,h,n),sph=(s,n=18)=>new T.SphereGeometry(s,n,n*.7|0),tor=(a,b,n=40,arc=6.2832)=>new T.TorusGeometry(a,b,8,n,arc);
function box(w,h,d,b=.05){b=Math.min(b,w/3,h/3,d/3);const s=new T.Shape,x=w/2-b,y=h/2-b;s.moveTo(-x,-y);s.lineTo(x,-y);s.lineTo(x,y);s.lineTo(-x,y);const g=new T.ExtrudeGeometry(s,{depth:d-2*b,bevelThickness:b,bevelSize:b,bevelSegments:2});g.translate(0,0,-d/2+b);return g}
const lathe=(pts,n=48,a=0,l=6.2832)=>new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),n,a,l);
const wall=(rad,h,a,l)=>lathe([[rad-.16,.0],[rad-.16,h-.07],[rad-.11,h],[rad+.09,h],[rad+.15,h-.07],[rad+.15,0]],Math.max(6,l*12|0),a,l);
const base=new T.Matrix4,room=a=>new T.Matrix4().makeRotationY(a).multiply(new T.Matrix4().makeTranslation(0,0,DIST));
function deck(rad,b,fl){put(lathe([[.001,-1.15],[rad*.45,-1.1],[rad*.62,-.8],[rad+.05,-.5],[rad+.24,-.3],[rad+.24,-.06],[rad+.15,0],[rad-.2,0]],56),m.hull,0,0,0,0,0,0,b);put(cyl(rad-.1,rad-.1,.06,56),fl,0,-.01,0,0,0,0,b);
 put(new T.RingGeometry(rad*.58,rad*.62,56),m.tile,0,.026,0,-1.5708,0,0,b);for(let i=0;i<12;i++)put(new T.BoxGeometry(.04,.01,rad*.34),m.dark,Math.sin(i*.5236)*rad*.79,.024,Math.cos(i*.5236)*rad*.79,0,i*.5236,0,b);
 put(tor(rad+.25,.055,72),m.hull2,0,-.18,0,1.5708,0,0,b);for(let i=0;i<10;i++){const a=i*.628;put(box(.5,.12,.06),i%2?m.glow:m.dark,Math.sin(a)*(rad*.86),-.67,Math.cos(a)*(rad*.86),-.72,a,0,b,1)}}
// hub
deck(HUB,base,m.floor);for(let i=0;i<6;i++){const a=i*Math.PI/3,g=.24;put(wall(HUB,.85,a+g,Math.PI/3-2*g),m.hull);const t=tor(HUB,.05,24,Math.PI/3-2*g);t.rotateX(-1.5708);t.rotateY(a+g-1.5708+Math.PI/3-2*g+0);put(t,m.trim,0,.9,0,0,0,0);
 for(const s of[-1,1])put(cyl(.17,.2,1.1,14),m.orange,Math.sin(a+s*g)*HUB,.55,Math.cos(a+s*g)*HUB);
 const cb=new T.Matrix4().makeRotationY(a);const len=DIST-HUB-ROOM+.5,mid=(DIST+HUB-ROOM)/2;put(box(1.7,.4,len,.08),m.hull,0,-.22,mid,0,0,0,cb);put(box(1.25,.05,len),m.tile,0,.0,mid,0,0,0,cb);for(const s of[-1,1]){put(box(.14,.42,len-.35,.05),m.hull2,s*.8,.2,mid,0,0,0,cb);put(new T.BoxGeometry(.05,.03,len-.5),m.trims[i],s*.8,.425,mid,0,0,0,cb);}for(let k=0;k<3;k++)put(new T.ConeGeometry(.16,.24,3),m.trims[i],0,.028,mid-.55+k*.5,-1.5708,3.14159,0,cb,[1,1,.05])}
// hub furniture: hologram table, consoles, plants, sofa
put(cyl(1.05,1.25,.55,32),m.hull);put(cyl(1.12,1.12,.1,32),m.dark,0,.58,0);put(tor(1.06,.045,40),m.trim,0,.64,0,1.5708);
for(const a of[.524,2.618,4.712]){const b=new T.Matrix4().makeRotationY(a);put(box(1.5,.62,.5,.08),m.hull2,0,.33,3.55,0,0,0,b);put(box(1.35,.5,.07,.03),m.dark,0,.86,3.62,-.35,0,0,b);put(box(1.22,.38,.03,.01),m.screen,0,.87,3.575,-.35,0,0,b)}
function plant(x,z,s,b){put(cyl(.3,.22,.42,14),m.orange,x,.21*s,z,0,0,0,b,s);put(cyl(.26,.26,.05,14),m.soil,x,.42*s,z,0,0,0,b,s);for(const[a,c,d,e]of[[0,.72,0,.3],[.18,.58,.1,.2],[-.17,.6,-.08,.22],[.03,.98,.02,.2]])put(new T.IcosahedronGeometry(e,1),e>.21?m.green:m.green2,x+a*s,c*s,z+d*s,R(),R(),0,b,s)}
for(const a of[1.571,3.665,5.76]){const b=new T.Matrix4().makeRotationY(a);plant(-.45,3.5,1.1,b);plant(.42,3.6,.85,b)}
// rooms
// 0 workshop, 1 rocket pad, 2 dish, 3 data room, 4 reactor, 5 shuttle dock
const B=[0,1,2,3,4,5].map(i=>room(i*Math.PI/3));
const crate=(b,x,y,z,s,mt)=>{put(box(s,s,s,.05),mt,x,y+s/2,z,0,x*3,0,b);put(box(s*1.03,s*.16,s*1.03,.02),m.dark,x,y+s/2,z,0,x*3,0,b)};
B.forEach((b,i)=>{deck(ROOM,b,m.floor);const g=.36;if(i!=1){put(wall(ROOM,i==3?1.05:.85,Math.PI+g,6.2832-2*g),m.hull,0,0,0,0,0,0,b);const t=tor(ROOM,.05,64,6.2832-2*g);t.rotateX(-1.5708);t.rotateY(Math.PI/2-g+0);put(t,m.trims[i],0,i==3?1.1:.9,0,0,0,0,b);
 for(const s of[-1,1])put(cyl(.16,.19,1.15,14),m.orange,Math.sin(Math.PI+s*g)*ROOM,.57,Math.cos(Math.PI+s*g)*ROOM,0,0,0,b)}});
{const b=B[0];put(box(2.6,.14,.85,.05),m.orange,0,.78,1.75,0,0,0,b);for(const s of[-1.1,1.1])put(box(.2,.72,.7),m.hull2,s,.38,1.75,0,0,0,b);put(box(.8,.5,.06,.02),m.dark,-.75,1.15,1.95,-.15,0,0,b);put(box(.7,.4,.03,.01),m.screen2,-.75,1.16,1.905,-.15,0,0,b);
 crate(b,-2,.02,.5,.62,m.yellow);crate(b,-1.95,.64,.5,.45,m.teal);crate(b,-1.75,.02,-.5,.46,m.red);put(cyl(.42,.5,.3,20),m.hull2,1.75,.15,.35,0,0,0,b);
 for(let i=0;i<5;i++)put(cyl(.07,.07,.24,8),[m.red,m.teal,m.yellow][i%3],.95+i*.0,.97,1.5+i*.12,0,0,0,b)}
{const b=B[1];put(cyl(1.75,1.9,.16,40),m.dark,0,.08,.2,0,0,0,b);put(tor(1.6,.05,48),m.trims[1],0,.17,.2,1.5708,0,0,b);for(let i=0;i<8;i++)put(box(.42,.02,.18,.005),i%2?m.yellow:m.hull,Math.sin(i*.785)*1.28,.175,.2+Math.cos(i*.785)*1.28,0,i*.785,0,b);
 for(const p of[-.2,.2])for(const q of[-.2,.2])put(new T.BoxGeometry(.07,4.4,.07),m.red,1.75+p,2.2,1.75+q,0,0,0,b);for(let i=0;i<8;i++){for(const p of[-.2,.2]){put(new T.BoxGeometry(.4,.05,.05),m.red,1.75,.4+i*.55,1.75+p,0,0,0,b);put(new T.BoxGeometry(.05,.05,.4),m.red,1.75+p,.4+i*.55,1.75,0,0,0,b);if(i<7)put(new T.BoxGeometry(.035,.66,.035),m.hull,1.75,.67+i*.55,1.75+p,0,0,i%2?.62:-.62,b)}}put(new T.BoxGeometry(1.25,.09,.12),m.red,1.25,3.1,1.3,0,-.75,0,b);put(sph(.1),m.trims[1],1.75,4.5,1.75,0,0,0,b);
 }
{const b=B[2];put(cyl(.5,.75,.9,20),m.hull2,0,.45,.75,0,0,0,b);for(const s of[-1,1]){put(box(1.15,.6,.5,.08),m.hull2,s*1.6,.32,1.2,0,s*.85,0,b);put(box(1.05,.45,.05,.02),m.screen,s*1.62,.86,1.22,-.3,s*.85,0,b)}plant(-1.8,-.7,.9,b)}
{const b=B[3];for(let i=0;i<7;i++){const a=(i-3)*.44,x=Math.sin(a)*2.35,z=Math.cos(a)*2.35;put(box(.85,1.75,.5,.06),m.dark,x,.9,z,0,a,0,b);put(box(.93,.1,.58,.03),m.hull,x,1.8,z,0,a,0,b);for(let k=0;k<6;k++)for(let j=0;j<4;j++){const c=(j-1.5)*.17,e=2.35-.262;put(new T.BoxGeometry(j%3?.12:.14,.07,.02),R()<.28?m.trims[3]:R()<.3?m.screen2:R()<.2?m.glow:m.hull2,Math.sin(a)*e+Math.cos(a)*c,.3+k*.25,Math.cos(a)*e-Math.sin(a)*c,0,a,0,b)}}
 put(cyl(.5,.62,.6,24),m.hull,0,.3,.2,0,0,0,b);put(tor(.46,.04,30),m.trims[3],0,.62,.2,1.5708,0,0,b)}
{const b=B[4];put(cyl(1.05,1.25,.4,36),m.hull2,0,.2,.35,0,0,0,b);put(cyl(.95,.95,.3,36),m.hull2,0,3.05,.35,0,0,0,b);put(sph(.6),m.hull,0,3.15,.35,0,0,0,b,[1,.6,1]);for(let i=0;i<3;i++){const a=i*2.094+.5;put(cyl(.09,.09,2.7,10),m.gold,Math.sin(a)*.95,1.65,.35+Math.cos(a)*.95,0,0,0,b);put(cyl(.16,.16,.9,12),m.orange,Math.sin(a)*1.9,.45,.35+Math.cos(a)*1.75,0,0,0,b);const p=new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(Math.sin(a)*1.9,.85,.35+Math.cos(a)*1.75),new T.Vector3(Math.sin(a)*1.6,1.3,.35+Math.cos(a)*1.5),new T.Vector3(Math.sin(a)*1.05,.35,.35+Math.cos(a)*1.05)),12,.07,8);put(p,m.teal,0,0,0,0,0,0,b)}
 put(box(1,.6,.45,.07),m.hull2,-1.9,.32,-.75,0,-1.1,0,b);put(box(.9,.4,.05,.02),m.screen2,-1.94,.84,-.76,-.3,-1.1,0,b)}
{const b=B[5];put(box(1.5,.35,2.2,.08),m.dark,.95,.18,.5,0,0,0,b);for(let i=0;i<8;i++)put(cyl(.09,.09,1.25,10),m.hull2,.95,.38,-.4+i*.26,0,0,1.5708,b);crate(b,.95,.46,.0,.55,m.yellow);crate(b,.95,.46,1,.6,m.orange);crate(b,-1.6,.02,1.1,.7,m.teal);crate(b,-1.6,.72,1.05,.48,m.red);crate(b,-1.9,.02,.2,.5,m.yellow);
 // docked shuttle
 const s=b.clone().multiply(new T.Matrix4().makeTranslation(0,.55,4.9));put(cyl(.75,.75,1.1,24),m.hull2,0,-.1,-1.5,1.5708,0,0,s);put(tor(.78,.09,32),m.orange,0,-.1,-1.2,0,0,0,s);put(lathe([[.001,-1.5],[.55,-1.45],[.95,-1.1],[1.08,-.3],[1,.8],[.72,1.6],[.35,2.05],[.001,2.15]],32),m.hull,0,0,0,1.5708,0,0,s,[1,1,.86]);put(sph(.62),m.dark,0,.42,1.05,.35,0,0,s,[1,.62,1.1]);put(tor(1.06,.06,40),m.orange,0,0,-.2,0,0,0,s,[1,.86,1]);
 for(const q of[-1,1]){const w=new T.Shape;w.moveTo(0,-1.1);w.lineTo(1.9,-1.25);w.lineTo(1.9,-.7);w.lineTo(0,1);const g=new T.ExtrudeGeometry(w,{depth:.1,bevelThickness:.03,bevelSize:.03,bevelSegments:2});g.rotateX(1.5708);if(q<0)g.rotateZ(Math.PI);put(g,m.hull,q*.8,-.1*1+(q<0?-.0:.1),0,0,0,0,s);put(box(.3,.14,.75),m.orange,q*2.72,-.02,-.95,0,0,0,s);put(cyl(.24,.32,.6,18),m.dark,q*.62,.1,-1.65,1.5708,0,0,s);put(cyl(.2,.2,.05,18),m.trims[3],q*.62,.1,-1.95,1.5708,0,0,s)}}
// ring girder, keel and solar wings
put(tor(DIST,.17,140),m.hull2,0,-.75,0,1.5708);put(tor(DIST+.55,.07,140),m.hull2,0,-.95,0,1.5708);for(let i=0;i<60;i++){const a=i*.10472;put(cyl(.035,.035,.62,5),m.hull2,Math.sin(a)*(DIST+.27),-.85,Math.cos(a)*(DIST+.27),1.5708*(i%2?1:-1)*.8,a,0)}
put(lathe([[.001,-5.6],[.35,-5.5],[.5,-4.7],[1,-4.4],[1.15,-3.4],[1.5,-3.1],[1.6,-1.7],[2.4,-1]],36),m.hull2);for(let i=0;i<3;i++)put(tor([1.17,1.57,1.62][i],.06,36),[m.orange,m.trim,m.orange][i],0,[-3.7,-2.7,-1.95][i],0,1.5708);put(cyl(.04,.04,2.2,6),m.hull2,0,-6.5,0);put(sph(.12),m.trims[1],0,-7.6,0);
for(const s of[-1,1]){put(cyl(.17,.17,15.5,12),m.hull2,s*10.2,-2.4,0,0,0,1.5708);for(let k=0;k<3;k++)for(const q of[-1,1]){const x=s*(12.9+k*2.05),z=q*2.45;put(box(1.9,.08,4.3,.02),m.hull2,x,-2.4,z,q*0,0,0);for(let i=0;i<3;i++)for(let j=0;j<7;j++)put(new T.BoxGeometry(.56,.02,.55),m.solar,x+(i-1)*.6,-2.345,z+(j-3)*.6)}}
pour();
// moving parts
const add=(p,g,mt,x=0,y=0,z=0)=>{const o=new T.Mesh(g,mt);o.position.set(x,y,z);p.add(o);return o},grp=(b,x,y,z)=>{const h=new T.Group;b.decompose(h.position,h.quaternion,h.scale);S.add(h);const g=new T.Group;g.position.set(x,y,z);h.add(g);return g};
const gt=(()=>{const k=document.createElement('canvas');k.width=k.height=128;const c=k.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.38)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,128,128);return new T.CanvasTexture(k)})();
const glow=(p,c,s,x,y,z,o=.6)=>{const g=new T.Sprite(new T.SpriteMaterial({map:gt,color:c,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:o}));g.scale.setScalar(s);g.position.set(x,y,z);p.add(g);return g};
{const p=SOL[0].o.position.clone().multiplyScalar(1.22);glow(S,'#ff9a35',330,p.x,p.y,p.z,.8);glow(S,'#ffd98a',190,p.x,p.y,p.z,.55)}
const holo=new T.Group;holo.position.y=1.75;S.add(holo);const hm=new T.MeshBasicMaterial({color:'#6fdcff',wireframe:true,transparent:true,opacity:.45,blending:T.AdditiveBlending,depthWrite:false});add(holo,new T.IcosahedronGeometry(.68,3),hm);add(holo,new T.TorusGeometry(1.02,.02,6,60),new T.MeshBasicMaterial({color:'#ffc37a'})).rotation.x=1.35;glow(holo,'#4fb8ff',3,0,0,0,.45);const cone=add(S,new T.CylinderGeometry(.95,.55,1.1,32,1,true),new T.MeshBasicMaterial({color:'#4fb8ff',transparent:true,opacity:.1,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false}),0,1.2,0);
const globe=grp(B[3],0,1.25,.2);add(globe,new T.OctahedronGeometry(.34,1),new T.MeshBasicMaterial({color:'#7fd0ff',wireframe:true,transparent:true,opacity:.8}));glow(globe,'#5fc8ff',1.7,0,0,0,.55);
const arm=grp(B[0],1.75,.3,.35);add(arm,sph(.28),m.orange,0,.12,0);const a1=new T.Group;a1.position.y=.15;arm.add(a1);add(a1,box(.2,1.15,.2),m.hull,0,.6,0);add(a1,sph(.19),m.orange,0,1.2,0);const a2=new T.Group;a2.position.y=1.2;a1.add(a2);add(a2,box(.16,1,.16),m.hull,0,.5,0);add(a2,cyl(.05,.09,.25,10),m.dark,0,1.08,0);const spark=glow(a2,'#ffd070',.9,0,1.25,0,1);
const dish=grp(B[2],0,.95,.75);add(dish,cyl(.13,.18,.9,12),m.orange,0,.35,0);const dt=new T.Group;dt.position.y=.85;dt.rotation.x=.85;dish.add(dt);const dm=add(dt,lathe([[.05,0],[.6,.1],[1.1,.34],[1.5,.72],[1.56,.72],[1.56,.67],[1.15,.27],[.62,.02],[.05,-.08]],44),m.hull);for(let i=0;i<3;i++){const l=add(dt,cyl(.025,.025,1.5,6),m.hull2,Math.sin(i*2.094)*.58,.85,Math.cos(i*2.094)*.58);l.rotation.set(-Math.cos(i*2.094)*.85,0,Math.sin(i*2.094)*.85)}add(dt,sph(.13),m.trims[2],0,1.36,0);glow(dt,'#c08bff',1,0,1.36,0,.7);const waves=[0,1,2].map(()=>{const w=add(dt,tor(.5,.02,40),new T.MeshBasicMaterial({color:'#d9b8ff',transparent:true,blending:T.AdditiveBlending,depthWrite:false}));w.rotation.x=1.5708;return w});
const core=grp(B[4],0,1.65,.35),cmat=new T.MeshBasicMaterial({color:'#b6ffe0'});add(core,cyl(.36,.36,2.5,24),cmat);const cg=glow(core,'#5effb9',4.4,0,0,0,.65),rings=[0,1,2].map(i=>{const o=add(core,tor(.68,.055,44),i%2?m.gold:m.orange,0,(i-1)*.7,0);o.rotation.x=1.5708;return o});
const rocket=grp(B[1],0,.2,.2);add(rocket,lathe([[.3,.35],[.5,.5],[.62,1.2],[.6,2.1],[.42,2.85],[.16,3.35],[.001,3.45]],32),m.hull);add(rocket,lathe([[.435,2.82],[.17,3.36],[.001,3.47]],32),m.red);add(rocket,tor(.62,.045,36),m.red,0,1.15,0).rotation.x=1.5708;for(const z of[-1,1]){add(rocket,sph(.23),m.dark,0,2.05,z*.45);add(rocket,tor(.23,.05,24),m.gold,0,2.05,z*.57)}for(let i=0;i<4;i++){const h=new T.Shape;h.moveTo(0,1.1);h.quadraticCurveTo(.6,.7,.62,0);h.lineTo(.4,.12);h.lineTo(0,.4);const f=add(rocket,new T.ExtrudeGeometry(h,{depth:.07,bevelSize:.02,bevelThickness:.02,bevelSegments:1}),m.red);const q=new T.Group;rocket.add(q);q.rotation.y=i*1.5708+.785;q.add(f);f.position.set(.42,0,-.035)}add(rocket,cyl(.2,.34,.35,20),m.dark,0,.25,0);
const flame=new T.Group;rocket.add(flame);add(flame,new T.ConeGeometry(.26,1.5,16),new T.MeshBasicMaterial({color:'#fff0c0'}),0,-.65,0).rotation.x=Math.PI;glow(flame,'#ff9a3c',3.6,0,-.5,0,.9);
const puffs=[];for(let i=0;i<14;i++){const p=glow(rocket.parent,'#c9d4ff',1,0,.3,.2,0);p.material.blending=T.NormalBlending;puffs.push(p)}
// ---- astronauts: suit and coloured parts share one mesh, so each one costs only a few draws ----
const vis = M('#16244c', { roughness: .08, metalness: .7 }), cloth = new T.MeshStandardMaterial({ vertexColors: true, roughness: .6 });
const blob = new T.MeshBasicMaterial({ map: gt, color: '#000', transparent: true, opacity: .55, depthWrite: false }), blobG = new T.PlaneGeometry(1.05, 1.05).rotateX(-1.5708);
const visG = sph(.27, 24).scale(1.02, .8, .9).translate(0, 1.1, .115);
function paintedGeo(parts) {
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
function astro(c, lead) {
  const o = outfit(c, lead), g = new T.Group(), limb = (geo, x, y) => { const l = new T.Mesh(geo, cloth); l.position.set(x, y, 0); g.add(l); return l; };
  g.add(new T.Mesh(o.body, cloth), new T.Mesh(visG, vis));
  const shade = new T.Mesh(blobG, blob); shade.position.y = .035; g.add(shade);
  const parcel = new T.Group(); parcel.add(new T.Mesh(PARCEL, m.yellow), new T.Mesh(BAND, m.dark)); parcel.position.set(0, .72, .46); parcel.visible = false; g.add(parcel);
  return { g, shade, parcel, legL: limb(o.leg, -.115, .42), legR: limb(o.leg, .115, .42), armL: limb(o.arm, -.29, .8), armR: limb(o.arm, .29, .8), step: 0, ry: null, off: new T.Vector2() };
}
const PARCEL = box(.42, .42, .42, .04), BAND = box(.435, .08, .435, .01);
const X = x => (x - 200) / K, Z = y => (y - 120) / K;

const crew = new Map(), boss = astro('#f2a33a', true); boss.g.scale.setScalar(1.22); S.add(boss.g);
const turn = (g, to, k) => { let e = to - g.rotation.y; e = Math.atan2(Math.sin(e), Math.cos(e)); g.rotation.y += e * Math.min(1, k); };
// arms hang by default; each pose moves only what it needs. The arms swing about x, and lift sideways about z.
function pose(o, kind, t, sway) {
  const s = Math.sin(o.step), legs = kind === 'walk' ? s * .65 : 0; let L = 0, R = 0, zl = -.12, zr = .12;
  if (kind === 'walk') { L = -s * .55; R = s * .55; }
  else if (kind === 'work') { L = -1.1 + Math.sin(t * 9 + sway) * .22; R = -1.1 - Math.sin(t * 9 + sway + 1) * .22; }
  else if (kind === 'ask') { R = -2.75 + Math.sin(t * 6) * .3; }
  else if (kind === 'error') { L = R = -2.7; zl = -.35 + Math.sin(t * 22) * .2; zr = .35 - Math.sin(t * 22) * .2; }
  else if (kind === 'think') { R = -2.2; zr = -.45; }
  if (o.parcel.visible) { L = R = -1.25; zl = .18; zr = -.18; }
  o.legL.rotation.x = legs; o.legR.rotation.x = -legs; o.armL.rotation.set(L, 0, zl); o.armR.rotation.set(R, 0, zr);
}
function moveTo(o, x, z, dt) {
  const px = o.g.position.x, pz = o.g.position.z, d = Math.hypot(x - px, z - pz);
  o.g.position.set(x, 0, z); if (d > .004 && d < 2) { o.step += d * 5.2; o.dir = Math.atan2(x - px, z - pz); } return d;
}
function people(list, L, t, dt) {
  const here = new Set(), shown = [];
  for (const a of list) {
    here.add(a.id); let o = crew.get(a.id);
    if (!o) { o = astro(a.color); o.g.position.set(X(a.x), 0, Z(a.y)); S.add(o.g); crew.set(a.id, o); }
    o.g.visible = !a.hidden; o.a = a; if (!a.hidden) shown.push(o);
  }
  for (const [id, o] of crew) if (!here.has(id)) { S.remove(o.g); crew.delete(id); }
  // people standing on the same spot step apart (only on screen; the engine's positions stay as they are)
  for (const o of shown) { o.want = o.want || new T.Vector2(); o.want.set(0, 0); }
  for (let i = 0; i < shown.length; i++) for (let j = i + 1; j < shown.length; j++) {
    const p = shown[i], q = shown[j]; if (p.a.walking || q.a.walking) continue;
    let dx = X(q.a.x) - X(p.a.x), dz = Z(q.a.y) - Z(p.a.y), d = Math.hypot(dx, dz); if (d >= .8) continue;
    if (d < .02) { dx = Math.cos(q.a.id); dz = Math.sin(q.a.id); d = 1; }
    const k = (.8 - Math.min(d, .8)) / 2 / d; p.want.x -= dx * k; p.want.y -= dz * k; q.want.x += dx * k; q.want.y += dz * k;
  }
  for (const o of shown) {
    const a = o.a; o.off.lerp(o.want, Math.min(1, dt * 5));
    const err = a.mode === 'error', asking = a.mode === 'perm' && !a.approved, cur = a.cur || {};
    moveTo(o, X(a.x) + o.off.x + (err ? Math.sin(t * 40) * .03 : 0), Z(a.y) + o.off.y, dt);
    o.parcel.visible = !!a.carry;
    const busy = a.mode === 'work' || a.mode === 'live' || a.mode === 'compact';
    if (a.walking) { if (o.dir != null) o.ry = o.dir; }
    else {
      const f = asking || a.mode === 'inspect' ? places.permission : cur.type === 'follow' || !a.target ? null : faces[a.target.role];
      if (f) o.ry = Math.atan2(X(f.x) - o.g.position.x, Z(f.y) - o.g.position.z);
    }
    turn(o.g, o.ry ?? 0, dt * 9);
    pose(o, a.walking ? 'walk' : err ? 'error' : asking ? 'ask' : busy ? 'work' : a.thinking ? 'think' : 'rest', t, a.id);
    const k = a.isSub ? .72 : 1, hop = a.walking ? Math.abs(Math.sin(o.step)) * .05 : asking ? Math.max(0, Math.sin(t * 7)) * .1 : 0;
    o.g.scale.set(k, k * (1 + (a.walking ? 0 : Math.sin(t * 2.3 + a.id) * .012)), k); o.g.position.y = hop * k; o.shade.position.y = .035 - hop;
  }
  const seat = places.permission; moveTo(boss, X(L.atDesk ? seat.x : L.x), Z(L.atDesk ? seat.y : L.y), dt);
  const first = shown.find(o => o.a.mode === 'perm' && !o.a.approved && !o.a.walking) || shown.find(o => o.a.mode === 'inspect' && !o.a.walking);
  if (L.walking) boss.ry = boss.dir; else {
    const w = !L.atDesk && L.target && crew.get(L.target.id) || first;
    boss.ry = w ? Math.atan2(w.g.position.x - boss.g.position.x, w.g.position.z - boss.g.position.z) : 0;
  }
  turn(boss.g, boss.ry ?? 0, dt * 7); pose(boss, L.walking ? 'walk' : L.wave > 0 ? 'ask' : L.stamp > 0 ? 'work' : 'rest', t, 0);
  boss.g.position.y = L.walking ? Math.abs(Math.sin(boss.step)) * .05 : 0;
}

// ---- finished work waits by the rocket, five to a flight ----
const cargo = [[-2.1, .02, .5], [-2.05, .02, 1.05], [-1.75, .02, 1.6], [-2.08, .45, .77], [-1.9, .45, 1.32]].map(([x, y, z], i) => {
  const g = grp(B[1], x, y + .21, z); g.add(new T.Mesh(PARCEL, [m.yellow, m.teal, m.orange, m.red, m.yellow][i]), new T.Mesh(BAND, m.dark)); g.rotation.y = i * .5; return g; });
function rocketAt(car, t) {
  let y = 0, f = 0;
  if (car.phase === 'leaving') { f = 1; y = Math.pow(Math.max(0, car.t - .7), 3) * 9; }
  else if (car.phase === 'returning') { const k = Math.max(0, 1 - car.t / 2); y = k * k * 34; f = k > .02 ? .75 : 0; }
  rocket.position.y = .2 + y; rocket.visible = car.phase !== 'gone'; flame.visible = f > 0; flame.scale.set(1, (.8 + .3 * Math.sin(t * 50)) * Math.max(f, .01), 1);
  cargo.forEach((g, i) => g.visible = i < car.count && car.phase !== 'leaving');
  puffs.forEach((p, i) => { const a = i * 2.4, q = (t * .6 + i / 14) % 1, on = f && y < 5; p.material.opacity += ((on ? .5 * (1 - q) : 0) - p.material.opacity) * .15; p.position.set(Math.sin(a) * (.4 + q * 2.3), .3 + q * .5, .2 + Math.cos(a) * (.4 + q * 2.3)); p.scale.setScalar(.9 + q * 2); });
}

// ---- each room's light says how it is going: dim when empty, bright at work, red on an error; the hub turns amber while you are waited for ----
const RED = new T.Color('#ff1f1f'), AMBER = new T.Color('#ffb300'), ROLES = ['edit', 'deliver', 'web', 'read', 'bash', 'intake'];
const lights = [...m.trims, m.trim].map(x => ({ x, c: x.emissive.clone(), k: 1 }));
function roomLights(list, asking, t, dt) {
  const at = {}; for (const a of list) if (a.target && !a.walking) { const s = at[a.target.role] = at[a.target.role] || {}; if (a.mode === 'error') s.bad = true; if (a.mode === 'work' || a.mode === 'live') s.on = true; }
  lights.forEach((l, i) => {
    const s = i < 6 ? at[ROLES[i]] || {} : { ask: asking }, hot = s.bad || s.ask;
    l.k += ((s.on ? 2.1 : 1.05) - l.k) * Math.min(1, dt * 4);
    l.x.emissive.lerp(s.bad ? RED : s.ask ? AMBER : l.c, Math.min(1, dt * 6)); l.x.emissiveIntensity = hot ? 1.7 + .9 * Math.sin(t * 7) : l.k;
  });
}

// ---- camera: drag to look round, or pick a planet to put it behind the station ----
const el = document.createElement('div'); el.id = 'station'; el.append(r.domElement); r.domElement.setAttribute('aria-label', 'สถานีอวกาศ 3 มิติ ลากเพื่อหมุน');
const names = SOL.map(q => { const e = document.createElement('div'); e.className = 'planet'; e.textContent = q.name; el.append(e); return { e, q, p: q.o.position.clone().setY(q.o.position.y + q.rad * 1.06) }; });
const nav = document.createElement('div'); nav.className = 'planets'; el.append(nav);
let fly = null, rest = 0;
const DOT = ['#ffb52e', '#8d8279', '#e8c078', '#3f8fe0', '#d0663a', '#d9a878', '#e6cd98', '#9fe0e4', '#3f62d8'];
SOL.forEach((q, i) => {
  const e = document.createElement('button'); e.title = q.name; e.setAttribute('aria-label', 'หันไปทาง' + q.name); e.style.setProperty('--d', DOT[i]);
  e.onclick = () => { const c = new T.Spherical().setFromVector3(cam.position.clone().sub(ctl.target)); let d = q.a + Math.PI + .17 - c.theta; d = Math.atan2(Math.sin(d), Math.cos(d)); fly = { c, d, k: 0 }; ctl.autoRotate = false; rest = 14; };
  nav.append(e);
});
r.domElement.addEventListener('pointerdown', () => { fly = null; });
ctl.addEventListener('start', () => { ctl.autoRotate = false; rest = 14; });

// 30 pictures a second is plenty for a page left open all day. A machine that can't keep up gets a coarser picture instead
// of a jerky one, and the sharp one back after 20 smooth seconds (three tries, so it doesn't flicker between the two).
let drawn = -99, slow = 0, seen = 0, calm = 0, tries = 3, W = 1, H = 1, last = 0;
const sharp = r.getPixelRatio(); let pr = sharp;
const setPr = v => { pr = v; r.setPixelRatio(v); calm = 0; };
function pace(now) {
  const gap = now - drawn; if (gap < 30) return false; drawn = now;
  if (gap > 400) return true;   // the page was in the background
  slow += gap;
  if (++seen === 30) {
    const mean = slow / seen; slow = seen = 0;
    if (mean > 45 && pr > .6) setPr(Math.max(.6, pr * .8));
    else if (mean < 40 && pr < sharp && tries && ++calm >= 20) { tries--; setPr(sharp); }
  }
  return true;
}
const v3 = new T.Vector3();
r.shadowMap.needsUpdate = true;

return {
  el, canvas: r.domElement,
  resize(w, h) {
    if (w === W && h === H || !w || !h) return; W = w; H = h; r.setSize(w, h); cam.aspect = w / h;
    cam.fov = 2 * Math.atan(Math.tan(17 * Math.PI / 180) * Math.max(1, 1.62 / cam.aspect)) * 180 / Math.PI; cam.updateProjectionMatrix();   // a narrow stage still shows the whole station
  },
  frame({ agents, boss: L, car, asking }, now) {
    if (!pace(now)) return;
    const t = now / 1000, dt = Math.max(0, Math.min(.1, t - last)); last = t;
    for (const q of SOL) q.o.rotateY(q.spin * dt);
    { const e = SOL[3].o.position, k = t * .06 + 2.2; luna.position.set(e.x + Math.cos(k) * 36, e.y + 9 + Math.sin(k) * 5, e.z + Math.sin(k) * 36); }
    holo.rotation.y = t * .4; holo.position.y = 1.75 + Math.sin(t * 1.4) * .05; globe.rotation.y = -t * .7;
    arm.rotation.y = 3.9 + Math.sin(t * .7) * .5; a1.rotation.x = .35 + Math.sin(t * 1.1) * .18; a2.rotation.x = 1.25 + Math.sin(t * 1.5) * .3; spark.material.opacity = Math.sin(t * 1.5) > .2 ? .5 + .5 * Math.abs(Math.sin(t * 47) * Math.sin(t * 31)) : 0;
    dish.rotation.y = Math.sin(t * .25) * 1.2 + 3; waves.forEach((w, i) => { const k = (t * .45 + i / 3) % 1; w.position.y = 1.4 + k * 2.4; w.scale.setScalar(.4 + k * 1.7); w.material.opacity = .7 * (1 - k) * Math.min(1, k * 6); });
    rings.forEach((o, i) => { o.position.y = Math.sin(t * 1.3 + i * 2.1) * .85; }); cg.material.opacity = .55 + .15 * Math.sin(t * 3.2);
    rocketAt(car, t); people(agents, L, t, dt); roomLights(agents, asking, t, dt);
    if (fly) { fly.k = Math.min(1, fly.k + dt / 2.2); const e = fly.k * fly.k * (3 - 2 * fly.k), c = fly.c; cam.position.setFromSphericalCoords(c.radius + (34 - c.radius) * e, c.phi + (1.15 - c.phi) * e, c.theta + fly.d * e).add(ctl.target); if (fly.k === 1) fly = null; }
    else if (rest > 0 && (rest -= dt) <= 0) ctl.autoRotate = !still;
    ctl.update(); r.render(S, cam);
    for (const n of names) { v3.copy(n.p).project(cam); const on = v3.z < 1 && Math.abs(v3.x) < 1.02 && v3.y > -1; n.e.style.display = on ? '' : 'none'; if (on) n.e.style.transform = `translate(${(v3.x * .5 + .5) * W}px,${(.5 - Math.min(v3.y, .84) * .5) * H}px) translate(-50%,-100%)`; }
  },
  // map position (and height above the floor) -> pixels on the stage; who: follow that astronaut's drawn position
  project(x, y, h = 0, who) {
    const o = who && (who.id != null ? crew.get(who.id) : boss);
    if (o && o.g.visible) v3.set(o.g.position.x, h * .085, o.g.position.z); else v3.set(X(x), h * .085, Z(y));
    const far = v3.distanceTo(cam.position); v3.project(cam);
    return { x: (v3.x * .5 + .5) * W, y: (.5 - v3.y * .5) * H, z: Math.max(100, Math.round(560 - far * 8)), off: v3.z > 1 };
  },
  // a head-and-shoulders picture for the cards
  portrait(color, lead) {
    const id = color + (lead ? '*' : ''); if (shots.has(id)) return shots.get(id);
    const w = 96, h = 150, rt = new T.WebGLRenderTarget(w, h, { type: T.UnsignedByteType, samples: 4 }), sc = new T.Scene(), o = astro(color, lead); o.shade.visible = false; o.g.rotation.y = .35; pose(o, 'rest', 0, 0);
    const key = new T.DirectionalLight('#fff0d8', 3); key.position.set(-2, 3, 4); sc.add(o.g, key, new T.HemisphereLight('#a9bcff', '#6a4f7a', 1.2)); sc.environment = S.environment; sc.environmentIntensity = .5;
    const pc = new T.PerspectiveCamera(22, w / h, .1, 20); pc.position.set(0, 1.05, 5.4); pc.lookAt(0, .86, 0);
    const alpha = r.getClearAlpha(); r.setClearAlpha(0); r.setRenderTarget(rt); r.clear(); r.render(sc, pc); const px = new Uint8Array(w * h * 4); r.readRenderTargetPixels(rt, 0, 0, w, h, px); r.setRenderTarget(null); r.setClearAlpha(alpha); rt.dispose();
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'), im = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, j = ((h - 1 - y) * w + x) * 4, a = px[j + 3] / 255; for (let c = 0; c < 3; c++) im.data[i + c] = a ? 255 * Math.pow(Math.min(1, px[j + c] / 255 / a), 1 / 2.2) : 0; im.data[i + 3] = px[j + 3]; }
    g.putImageData(im, 0, 0); shots.set(id, cv); return cv;
  },
  get sharpness() { return pr; }, info: r.info,
};
}
const shots = new Map();
