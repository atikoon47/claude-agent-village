/* What the monsters share: skins that can flash and burn away, springs, and small geometry helpers. */
import * as T from 'three';
import { pourer, NOISE, V } from './world.js';
export { V };
export const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),L=(a,b,t)=>a+(b-a)*t,io=x=>x*x*(3-2*x),UPV=V(0,1,0),rr=k=>(Math.random()-.5)*2*k;
export function burnKit(edge='vec3(5.,1.6,.3)',flash='vec3(1.,.42,.2)*.2'){const U={cut:{value:0},hit:{value:0}};
  const burn=m=>{const more=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{more&&more.call(m,s,r);Object.assign(s.uniforms,U);if(!s.vertexShader.includes('vW;'))s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>','#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;uniform float cut,hit;'+NOISE).replace('#include <opaque_fragment>',`float bn=ns(vW*2.6)*.7+ns(vW*7.)*.3;float bk=cut*1.15-.05;if(cut>0.&&bn<bk)discard;outgoingLight+=${flash}*hit;if(cut>0.)outgoingLight+=${edge}*smoothstep(.13,0.,bn-bk);\n#include <opaque_fragment>`)};m.customProgramCacheKey=()=>edge+flash+(more?more.toString().length:0)+m.type;return m};
  return{U,burn}}
export const spring=(p,v,to,k,c,dt)=>{const n=Math.max(1,Math.ceil(dt/.008)),h=dt/n;for(let i=0;i<n;i++){v.x+=((to.x-p.x)*k-v.x*c)*h;v.y+=((to.y-p.y)*k-v.y*c)*h;v.z+=((to.z-p.z)*k-v.z*c)*h;p.addScaledVector(v,h)}};
export const model=(to,f)=>{const q=pourer(),g=new T.Group;f(q.put);q.pour(g);to.add(g);g.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});return g};
// stretch a part made along -y between two points
const A=V(),D=V(0,-1,0);export const link=(m,a,b,len)=>{m.position.copy(a);A.copy(b).sub(a);const d=A.length()||.01;m.quaternion.setFromUnitVectors(D,A.divideScalar(d));m.scale.set(1,d/len,1)};
// lumpy rock: a ball pushed in and out, then flat shaded
export const lump=(s,seed,k=.22,d=1)=>{const g=new T.IcosahedronGeometry(s,d),p=g.attributes.position,h=(x,y,z)=>{const q=Math.sin(x*12.9+y*78.2+z*37.7+seed*9.1)*43758.5;return q-Math.floor(q)};for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=1-k*h(Math.round(x*9)/9,Math.round(y*9)/9,Math.round(z*9)/9);p.setXYZ(i,x*r,y*r,z*r)}g.computeVertexNormals();return g};
// a closed shape through a row of cross-sections [z, half width, height up, height down]: skulls and jaws
export const loft=(rs,to,cols,mat)=>{const C=new T.Color;const n=10,p=[],c=[];const pt=(r,j)=>{const a=j/n*6.283+.314,s=Math.sin(a),k=Math.cos(a),e=.72;return[r[0+1]*Math.sign(s)*Math.pow(Math.abs(s),e),k>0?r[2]*Math.pow(k,e):-r[3]*Math.pow(-k,e),r[0]]};const tri=(a,b,d,co)=>{p.push(...a,...b,...d);for(let i=0;i<3;i++)c.push(...co)};
    for(let i=0;i<rs.length-1;i++)for(let j=0;j<n;j++){const up=Math.cos((j+.5)/n*6.283+.314),co=C.set(cols(up,i)).toArray(),a=pt(rs[i],j),b=pt(rs[i],j+1),d=pt(rs[i+1],j),e=pt(rs[i+1],j+1);tri(a,d,b,co);tri(b,d,e,co)}
    for(const[r,f]of[[rs[0],1],[rs[rs.length-1],0]])for(let j=1;j<n-1;j++){const co=C.set(cols(0,0)).toArray();f?tri(pt(r,0),pt(r,j),pt(r,j+1),co):tri(pt(r,0),pt(r,j+1),pt(r,j),co)}
    const q=new T.BufferGeometry;q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('color',new T.Float32BufferAttribute(c,3));q.computeVertexNormals();const m=new T.Mesh(q,mat);to.add(m);return m};
