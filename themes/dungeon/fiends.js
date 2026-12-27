/* What more than one of the lords below is made of: skulls, bones, hands that open and shut, small fires drawn all at once,
   and things that grow out of the floor along a line. */
import * as T from 'three';
import { sph, NOISE } from './world.js';
import { V, cl, L, io, link } from './monster.js';
import { inst } from './blades.js';
const PI=Math.PI,TAU=PI*2,buf=(P,k)=>new T.Float32BufferAttribute(P,k);
export const BONE='#a88e62',BONE2='#7a6340';

// a skull: a ball that has been pressed in where the eyes, the nose and the cheeks were. It looks along +z, about one across
export function skull(nu=56,nv=42){const g=new T.SphereGeometry(1,nu,nv),p=g.attributes.position,C=[],d=V(),q=V(),c0=new T.Color('#b79c6c'),c1=new T.Color('#553f26'),c2=new T.Color('#030206'),c=new T.Color,
    at=(x,y,z,w)=>{const l=Math.hypot(x,y,z);return Math.exp(-(d.distanceToSquared(q.set(x/l,y/l,z/l)))/(w*w))},two=(x,y,z,w)=>Math.max(at(x,y,z,w),at(-x,y,z,w));
  for(let i=0;i<p.count;i++){d.fromBufferAttribute(p,i);const eye=Math.max(two(.38,-.1,.9,.27),two(.5,.0,.84,.2)),nose=Math.max(at(0,-.34,.94,.1),at(0,-.26,.96,.07)),k=1-.5*eye-.26*nose-.09*two(.92,-.02,.42,.24)+.15*Math.max(two(.2,.16,.95,.13),two(.42,.27,.86,.14))+.12*two(.66,-.3,.68,.17)+.12*at(0,-.6,.8,.26)-.2*two(.62,-.68,.4,.28)-.12*at(0,-1,.0,.5);
    const low=cl(-d.y*1.3);p.setXYZ(i,d.x*k*L(.5,.36,low),d.y*k*(d.y>0?.52:.5),d.z*k*(d.z>0?.5:.58));
    c.copy(c0).lerp(c1,cl(.25+.6*low+.35*two(.62,-.68,.4,.3)-.3*d.y));c.lerp(c2,.96*io(cl(Math.max(eye*3.4-1.0,nose*3-.8))));C.push(c.r,c.g,c.b)}
  g.setAttribute('color',buf(C,3));g.computeVertexNormals();return g}
// a bone along -y, one end thicker than its middle
export const bone=(l,r=.06,n=8)=>new T.LatheGeometry([[0,.02],[r*1.35,-.01],[r*1.5,-.05],[r*.85,-.13],[r*.72,-l*.5],[r*.8,-l+.12],[r*1.35,-l+.05],[r*1.2,-l+.01],[0,-l-.015]].map(a=>new T.Vector2(...a)),n);
const MX=new T.Matrix4,Qt=new T.Quaternion,DN=V(0,-1,0);
export const pour=(list)=>{const P=[],N=[],C=[],c=new T.Color;for(const[g0,col,m]of list){const g=(g0.index?g0.toNonIndexed():g0.clone());if(m)g.applyMatrix4(m);P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);c.set(col);for(let i=0;i<g.attributes.position.count;i++)C.push(c.r,c.g,c.b)}const g=new T.BufferGeometry;g.setAttribute('position',buf(P,3));g.setAttribute('normal',buf(N,3));g.setAttribute('color',buf(C,3));return g};
export const between=(a,b,l)=>{const d=b.clone().sub(a),k=d.length();return MX.clone().compose(a,Qt.setFromUnitVectors(DN,d.divideScalar(k)),V(1,k/l,1))};
// a hand of bones, wrist at the origin, fingers along +z, the palm down; it is made open and shut, and the shader goes from one to the other
// flesh: {r: how thick, seg: the shape of one joint, 1 long, c1, c2, tip, palm, end: the last joint, if it is not a claw}
export function handShape(s=1,{r=.03,seg=null,c1=BONE,c2=BONE2,tip:tp='#8f7c54',palm=[1.3,.7,1],end=null}={}){const make=k=>{const l=[];for(let f=0;f<5;f++){const th=f===4,x0=th?.1:(-.135+.09*f),a0=th?1.0:(f-1.5)*(.17-.13*k),ln=th?[.24,.2,.17]:[[.36,.23,.17,.15],[.39,.26,.2,.16],[.37,.25,.19,.16],[.33,.2,.15,.14]][f];let p=V(x0*.45,0,.02),bend=th?.15:-.12;const dir=()=>V(Math.sin(a0-(th?k*.9:0))*Math.cos(bend),-Math.sin(bend),Math.cos(a0-(th?k*.9:0))*Math.cos(bend));
      ln.forEach((q,i)=>{const e=p.clone().addScaledVector(dir(),q),tip=i===ln.length-1,g=tip&&end?end().scale(r,1,r):tip?new T.ConeGeometry(r*1.13,1,7).rotateX(PI).translate(0,-.5,0):(seg?seg():bone(1,1)).scale(r+(i?0:r*.13),1,r+(i?0:r*.13));l.push([g,tip?tp:i%2?c1:c2,between(p,e,1)]);p=e;bend+=i?(th?.25+k*.5:.22+k*1.12):(th?.2+k*.4:.2+k*1.0)})}
      l.push([sph(.095,9),c2,MX.clone().makeScale(...palm)]);return pour(l)},a=make(0),b=make(1);a.setAttribute('p2',b.attributes.position);a.setAttribute('n2',b.attributes.normal);a.scale(s,1,1);if(s<0){const p=b.attributes.position,n=b.attributes.normal;for(let i=0;i<p.count;i++){p.setX(i,-p.getX(i));n.setX(i,-n.getX(i))}}return a}

/* ---- small fires, all in one go. rgb: the colour outside and inside, for a fire of kind 0 and of kind 1, and its heart ---- */
export function flames(n,clock,fade,[a0,a1,b0,b1,hot]){
  const g=inst(new T.PlaneGeometry(2,2),{e:[new Array(n*4).fill(0),4],f:[new Array(n*3).fill(0),3]}),E=g.attributes.e,F=g.attributes.f,m=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:clock,o:fade},vertexShader:'attribute vec4 e;attribute vec3 f;varying vec2 q;varying vec3 F;void main(){q=position.xy;F=f;vec4 c=modelViewMatrix*vec4(e.xyz,1.);c.xy+=(position.xy*vec2(.6,1.)+vec2(0.,.42))*e.w;c.z+=.12*step(.2,e.w);gl_Position=projectionMatrix*c;}',
    fragmentShader:'varying vec2 q;varying vec3 F;uniform float t,o;'+NOISE+`void main(){float y=q.y*.5+.5,n=ns(vec3(q.x*2.3+F.y,y*2.6-t*2.6,F.y))*.6+ns(vec3(q.x*5.,y*5.5-t*5.,F.y+8.))*.4,r=length(vec2(q.x,(y-.28)*2.2)),d=max(.6-r,(1.-y)*.72*smoothstep(.0,.35,y)-abs(q.x+(n-.5)*y*1.3))-(n-.45)*.5*y;if(d<0.)discard;float g=smoothstep(0.,.42,d);vec3 a=mix(${a0},${a1},F.z),b=mix(${b0},${b1},F.z);gl_FragColor=vec4(mix(mix(a,b,g),${hot},smoothstep(.65,1.,g))*smoothstep(0.,.1,d)*F.x*o,1.);}`}));m.frustumCulled=false;m.renderOrder=5;
  return{mesh:m,put(i,p,s,h,v=0){E.setXYZW(i,p.x,p.y,p.z,s);F.setXYZ(i,h,i*7.7,v)},done(){E.needsUpdate=F.needsUpdate=true}}}

/* ---- a row of things that shoot up out of the floor and sink again. shade: what makes c, out of h (0 foot, 1 tip), l (light) and f (edge) ---- */
export function grove(to,geo,n,shade,stay=.75){const g=inst(geo,{a0:[new Array(n*4).fill(0),4],a1:[new Array(n*3).fill(0),3]}),U={u:{value:9},end:{value:stay}},A=g.attributes.a0,B=g.attributes.a1,
    m=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,uniforms:U,vertexShader:'attribute vec4 a0;attribute vec3 a1;uniform float u,end;varying vec3 n,v;varying float h;void main(){float s=clamp((u-a1.y)/.13,0.,1.),k=1.-pow(1.-s,3.);k*=1.+.18*sin(min(1.,s)*3.1416);float d=clamp((u-end-a1.y*.5)/.3,0.,1.);k*=1.-d*d;float c=cos(a0.w),z=sin(a0.w);vec3 p=position*a1.x,N=normal;p.y=p.y*k-(1.-k)*.3;float w=a1.z;float cw=cos(w),sw=sin(w);p.xy=mat2(cw,sw,-sw,cw)*p.xy;N.xy=mat2(cw,sw,-sw,cw)*N.xy;p=vec3(p.x*c+p.z*z,p.y,-p.x*z+p.z*c);N=vec3(N.x*c+N.z*z,N.y,-N.x*z+N.z*c);h=position.y;n=N;vec3 P=a0.xyz+p;v=cameraPosition-P;gl_Position=k<=.01?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(P,1.);}',fragmentShader:'varying vec3 n,v;varying float h;void main(){vec3 N=normalize(n);if(!gl_FrontFacing)N=-N;float f=1.-abs(dot(N,normalize(v))),l=.25+.75*max(0.,dot(N,normalize(vec3(-.3,.75,.6))));'+shade+'gl_FragColor=vec4(c,1.);}'}));m.frustumCulled=false;m.visible=false;to.add(m);
  return{mesh:m,U,put(i,p,yaw,size,delay,tip){A.setXYZW(i,p.x,p.y,p.z,yaw);B.setXYZ(i,size,delay,tip)},go(){A.needsUpdate=B.needsUpdate=true;U.u.value=0;m.visible=true},update(dt){if(!m.visible)return 9;U.u.value+=dt;if(U.u.value>stay+.95)m.visible=false;return U.u.value}}}
/* ---- a hand with a grip (0 open, 1 shut). dress(changes) gives the material that wears them ---- */
export function gripHand(shape,dress){const grip={value:0},m=dress(q=>{q.uniforms.grip=grip;q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 p2,n2;uniform float grip;').replace('#include <beginnormal_vertex>','vec3 objectNormal=mix(normal,n2,grip);').replace('#include <begin_vertex>','vec3 transformed=mix(position,p2,grip);')});const h=new T.Mesh(shape,m);h.castShadow=true;h.frustumCulled=false;h.rotation.order='YXZ';return{h,m,grip}}

/* ---------------- horns, limbs, and what holds them together ---------------- */
// a horn along a curve: thick at the root, a point at the end, ridges on the way, dark to pale
export function horn(pts,r,n=34,a='#2a1a1a',b='#d8c08c'){const c=new T.CatmullRomCurve3(pts.map(p=>V(...p))),g=new T.TubeGeometry(c,n,r,9),p=g.attributes.position,C=[],A=new T.Color(a),B=new T.Color(b),K=new T.Color;for(let i=0;i<=n;i++){const u=i/n,o=c.getPointAt(u),k=(1-.96*Math.pow(u,1.5))*(1+.1*Math.max(0,Math.sin(u*62))*(1-u));for(let j=0;j<=9;j++){const q=i*10+j;p.setXYZ(q,o.x+(p.getX(q)-o.x)*k,o.y+(p.getY(q)-o.y)*k,o.z+(p.getZ(q)-o.z)*k);K.copy(A).lerp(B,cl(u*1.5+.12*Math.sin(u*62)));C.push(K.r,K.g,K.b)}}g.setAttribute('color',buf(C,3));g.computeVertexNormals();return g}
// a limb that hangs down: [radius, how far down]
export const limb=(l,n=14)=>new T.LatheGeometry(l.map(([r,y])=>new T.Vector2(r,-y)),n);
export const joint=()=>new T.LatheGeometry([[0,.06],[.9,.03],[1.15,-.18],[.95,-.5],[1.2,-.86],[.9,-1.03],[0,-1.06]].map(a=>new T.Vector2(...a)),9);
// painted shapes that move together, in one: [shape, [x, y, z, turn x, y, z], size]
export function one(list){const P=[],N=[],C=[],M=new T.Matrix4,Q=new T.Quaternion,E=new T.Euler;for(const[g0,[x=0,y=0,z=0,a=0,b=0,c=0]=[],s=1]of list){const g=g0.toNonIndexed().applyMatrix4(M.compose(V(x,y,z),Q.setFromEuler(E.set(a,b,c,'YXZ')),V(s,s,s)));P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);C.push(...g.attributes.color.array)}const g=new T.BufferGeometry;g.setAttribute('position',buf(P,3));g.setAttribute('normal',buf(N,3));g.setAttribute('color',buf(C,3));return g}
// an arm or a leg: two bones from a to b, bent towards pole
const C=V(),H=V();export function limbTo(up,lo,a,b,l1,l2,pole){const d=C.copy(b).sub(a),l=Math.min(d.length(),(l1+l2)*.995),k=(l1*l1-l2*l2+l*l)/(2*l),w=Math.sqrt(Math.max(0,l1*l1-k*k));d.normalize();const e=H.copy(pole).addScaledVector(d,-pole.dot(d)).normalize().multiplyScalar(w).addScaledVector(d,k).add(a);link(up,a,e,l1);link(lo,e,b,l2)}
// how a lord's skin and armour are lit: a bright edge, and cracks with fire in them that open the more he is hit
export const dresser=(name,burn,clock,heat,glow='vec3(3.8,.8,.07)')=>(m,k,rim,crack=0,vs=null)=>{m.onBeforeCompile=q=>{vs&&vs(q);q.uniforms.heat=heat;q.uniforms.tc=clock;q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vO;').replace('#include <project_vertex>','vO=transformed;\n#include <project_vertex>');
      q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vO;uniform float heat,tc;').replace('#include <opaque_fragment>',`{float f=1.-abs(dot(normalize(normal),normalize(vViewPosition)));outgoingLight+=${rim}*pow(f,2.5);${crack?`float cr=abs(ns(vO*${crack}+3.)-.5),cw=.007+heat*.03;outgoingLight+=${glow}*smoothstep(cw,cw*.2,cr)*(.35+heat)*(.8+.2*sin(tc*4.+vO.y*5.));`:''}}\n#include <opaque_fragment>`)};burn(m);m.customProgramCacheKey=()=>name+k;return m};
