/* Lightning: jagged ribbons that always face the camera, redrawn a few times while they live. One pool for every room. */
import * as T from 'three';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),R=Math.random;
export const VOLT=[.55,1.75,4.4],AMBER=[4.2,2.7,.5];
export function makeArcs(S,cam,clockOf){
  const MAIN=22,FORK=8,FORKS=4,PTS=MAIN+FORK*FORKS,pool=[],ix=[];
  {let o=0;for(let s=0;s<=FORKS;s++){const n=s?FORK:MAIN;for(let i=0;i<n-1;i++){const a=(o+i)*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}o+=n}}
  const M=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{k:{value:1},c:{value:new T.Vector3}},
    vertexShader:'attribute float e,q;varying float s,w;void main(){s=e;w=q;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
    fragmentShader:'varying float s,w;uniform float k;uniform vec3 c;void main(){float d=abs(s);gl_FragColor=vec4((c*(exp(-d*d*9.)-.0001)*.8+vec3(4.6,4.8,5.4)*smoothstep(.2,.03,d))*k*w,1.);}'});
  const make=()=>{const g=new T.BufferGeometry,p=new Float32Array(PTS*6),e=new Float32Array(PTS*2),q=new Float32Array(PTS*2);for(let i=0;i<PTS;i++){e[i*2]=-1;e[i*2+1]=1}g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('e',new T.BufferAttribute(e,1));g.setAttribute('q',new T.BufferAttribute(q,1));g.setIndex(ix);
    const m=new T.Mesh(g,M.clone());m.frustumCulled=false;m.renderOrder=7;m.visible=false;S.add(m);return{m,p,q,t:9,life:0}};
  pool.push(make());pool[0].ck={dt:0};
  const A=V(),B=V(),D=V(),X=V(),Y=V(),E=V(),side=V(),line=[...Array(MAIN)].map(()=>V()),twig=[...Array(FORK)].map(()=>V());
  // pull the middle of every piece aside, then the middles of the halves, and so on
  const jag=(L,n,a,b,amp)=>{L[0].copy(a);L[n-1].copy(b);D.copy(b).sub(a);const len=D.length()||1;D.divideScalar(len);X.set(D.y,D.z,D.x).cross(D).normalize();Y.crossVectors(D,X);const cut=(i,j,k)=>{if(j-i<2)return;const m=(i+j)>>1;L[m].lerpVectors(L[i],L[j],(m-i)/(j-i)).addScaledVector(X,(R()-.5)*k).addScaledVector(Y,(R()-.5)*k);cut(i,m,k*.56);cut(m,j,k*.56)};cut(0,n-1,len*amp)};
  const skin=(o,L,n,at,w,w1,b,b1)=>{for(let i=0;i<n;i++){const k=i/(n-1),r=w+(w1-w)*k;E.copy(L[Math.min(n-1,i+1)]).sub(L[Math.max(0,i-1)]);side.copy(cam.position).sub(L[i]).cross(E).normalize().multiplyScalar(r);A.copy(L[i]).sub(side).toArray(o.p,(at+i)*6);A.copy(L[i]).add(side).toArray(o.p,(at+i)*6+3);o.q[(at+i)*2]=o.q[(at+i)*2+1]=b+(b1-b)*k}};
  function draw(o){const a=typeof o.a==='function'?o.a():o.a,b=typeof o.b==='function'?o.b():o.b;jag(line,MAIN,a,b,o.wild);skin(o,line,MAIN,0,o.w,o.w*(o.thin?.35:.8),1,1);const len=a.distanceTo(b);
    for(let f=0;f<FORKS;f++){const at=MAIN+f*FORK;if(f>=o.fork){for(let i=0;i<FORK;i++)o.q[(at+i)*2]=o.q[(at+i)*2+1]=0;continue}const s=3+(R()*(MAIN-8)|0),l=len*(.12+R()*.2);B.copy(b).sub(a).normalize().multiplyScalar(l*.7).add(Y.set(R()-.5,R()-.5,R()-.5).multiplyScalar(l*1.5)).add(line[s]);jag(twig,FORK,line[s],B.clone(),.3);skin(o,twig,FORK,at,o.w*.6,o.w*.12,.75,0)}
    for(const n of['position','q'])o.m.geometry.attributes[n].needsUpdate=true}
  return{
    // a and b: points, or functions that give them while the bolt lives
    arc(a,b,{w=.16,life=.22,c=VOLT,fork=3,wild=.22,thin=true}={}){let o=pool.find(o=>o.t>=o.life);if(!o){if(pool.length>39)return;pool.push(o=make())}Object.assign(o,{a:typeof a==='function'?a:a.clone(),b:typeof b==='function'?b:b.clone(),w,life,fork,wild,thin,t:0,next:0,ck:clockOf()});o.m.material.uniforms.c.value.set(...c)},
    update(){for(const o of pool){if(o.t>=o.life){o.m.visible=false;continue}if(o.t>=o.next){draw(o);o.next=o.t+.045;o.dip=.65+R()*.35}const k=1-o.t/o.life;o.m.visible=true;o.m.material.uniforms.k.value=Math.min(1,k*1.8)*o.dip;o.t+=o.ck.dt}}}}
