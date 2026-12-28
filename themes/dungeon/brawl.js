/* What it takes to fight with your hands: something that throws the monster about (body), rings of air where a fist lands, slabs that jump
   out of the floor, a wall with the shape of a monster in it, armour that comes off in pieces, a falling star, and the place above the
   clouds where the last fight is (heaven). dungeon-3d.js says every frame whether we are up there with them (stage). */
import * as T from 'three';
import { V, NOISE } from './world.js';
const R=Math.random,rr=k=>(R()-.5)*2*k,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),PI=Math.PI,TAU=PI*2,mix=(a,b,k)=>a+(b-a)*k,io=x=>x*x*(3-2*x);
const EASE={lin:x=>x,in:x=>x*x*x,out:x=>1-Math.pow(1-x,3),io},ADD={transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending},OVER={transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor};
const UP=V(0,1,0),FWD=V(0,0,1);

// the sea of clouds: round heads with a crease between them, and holes where somebody went through
const SEA=NOISE+`uniform float t,amp;uniform vec4 o0,o1,o2,o3;
  float bil(vec2 p,int n){float a=0.,w=.56;vec2 q=p*.155+vec2(t*.05,0.);for(int i=0;i<4;i++){if(i>=n)break;a+=w*abs(2.*ns(vec3(q,t*.04+float(i)*7.))-1.);q=q*2.13+vec2(3.7,1.9);w*=.5;}return a;}
  float dig(vec2 p,vec4 h){float d=length(p-h.xy)/max(h.z,.01);return h.w*(-1.5*smoothstep(1.,.0,d)+.55*exp(-pow((d-1.15)*3.2,2.)));}
  float tall(vec2 p,int n){return amp*(bil(p,n)*3.1+dig(p,o0)+dig(p,o1)+dig(p,o2)+dig(p,o3));}`;

export function brawlKit(S,cam,fx){
  const {emit,lit}=fx,clock={value:0},O=new T.Object3D,Q=new T.Quaternion,E=new T.Euler,tmp=V(),put=(g,m,to=S,order=0)=>{const o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=order;o.visible=false;to.add(o);return o};
  const made=[],lazy=f=>{let x=null;const g=()=>x||(x=f());g.now=()=>x;made.push(g);return g};

  /* ---- the monster, in somebody's hands. o: how far from its place, q: turned about a point piv above its feet, sc: squeezed ---- */
  let rig=null,AT=V();const B={on:0,fn:null,t:0,dur:1,ease:'lin',done:null,o:V(),q:new T.Quaternion,piv:1.2,sc:V(1,1,1),j:V(),jr:V()},J=new T.Quaternion;
  const body={o:B.o,sc:B.sc,get piv(){return B.piv},set piv(y){B.piv=y},bind(r,p){rig=r;AT=p.clone()},get on(){return !!B.on},
    // f(k,B) sets o, q, sc; what it leaves there at k=1 stays until the next one
    go(dur,f,ease='lin',done=null){Object.assign(B,{on:1,fn:f,t:0,dur,ease,done})},turn(x,y,z){return B.q.setFromEuler(E.set(x,y,z))},
    jolt(d,k=.3,r=.2){B.on=1;B.j.addScaledVector(d,k);B.jr.set(d.z*r,rr(r*.5),-d.x*r)},
    // back on its feet, in its own place
    free(dur=.35,hop=0){const o=B.o.clone(),q=B.q.clone(),s=B.sc.clone();body.go(dur,k=>{B.o.copy(o).multiplyScalar(1-k);B.o.y+=Math.sin(k*PI)*hop;B.q.copy(q).slerp(J.identity(),k);B.sc.copy(s).lerp(tmp.set(1,1,1),k)},'io',()=>{B.stop=1})},
    drop(){if(!B.on)return;Object.assign(B,{on:0,fn:null,done:null,stop:0});B.o.set(0,0,0);B.q.identity();B.sc.set(1,1,1);B.j.set(0,0,0);B.jr.set(0,0,0);rig.position.copy(AT);rig.rotation.set(0,0,0);rig.scale.set(1,1,1)}};
  const stepBody=dt=>{if(!B.on)return;if(B.fn){B.t+=dt;const k=cl(B.t/B.dur),f=B.fn;f(EASE[B.ease](k),B);if(k>=1&&B.fn===f){const d=B.done;B.fn=B.done=null;d&&d()}}const e=Math.exp(-dt*10);B.j.multiplyScalar(e);B.jr.multiplyScalar(e);if(B.stop&&!B.fn&&B.j.length()<.01)return body.drop();if(B.fn)B.stop=0;
    rig.quaternion.setFromEuler(E.set(B.jr.x,B.jr.y,B.jr.z)).multiply(B.q);rig.scale.copy(B.sc);rig.position.copy(AT).add(B.o).add(B.j);rig.position.y+=B.piv;rig.position.sub(tmp.set(0,B.piv*B.sc.y,0).applyQuaternion(rig.quaternion))};

  /* ---- air, pushed out of the way: a ring across the direction of the blow ---- */
  const puffs=lazy(()=>{const g=new T.PlaneGeometry(2,2);return[...Array(9)].map(()=>({t:9,dur:1,m:put(g,new T.ShaderMaterial({...ADD,uniforms:{k:{value:0},s:{value:0},c:{value:new T.Vector3}},vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 q;uniform float k,s;uniform vec3 c;'+NOISE+'void main(){float r=length(q),a=atan(q.y,q.x),n=ns(vec3(cos(a)*3.,sin(a)*3.,s))*.6+ns(vec3(cos(a)*9.,sin(a)*9.,s+k*2.))*.4,R0=.93-.16*n*(1.-k),w=mix(.34,.07,k),x=smoothstep(R0-w,R0-w*.12,r)*smoothstep(R0+.03,R0,r);gl_FragColor=vec4((c*x*(.35+.9*n)+vec3(1.)*smoothstep(.05,.0,abs(r-R0+.02))*.5)*pow(1.-k,1.5),1.);}'}),S,7)}))});
  const puff=(p,dir,size,c=[1.7,1.15,.6],dur=.42,go=0)=>{const o=puffs().reduce((x,y)=>y.t/y.dur>x.t/x.dur?y:x),u=o.m.material.uniforms;Object.assign(o,{t:0,dur,size,go,d:dir.clone().normalize(),p:p.clone()});o.m.quaternion.setFromUnitVectors(FWD,o.d);u.c.value.set(...c);u.s.value=R()*40;u.k.value=0;o.m.visible=true};
  const stepPuffs=dt=>{for(const o of puffs.now()){if(!o.m.visible)continue;o.t+=dt;const k=cl(o.t/o.dur);if(k>=1){o.m.visible=false;continue}const e=EASE.out(k);o.m.scale.setScalar(o.size*(.12+.88*e));o.m.position.copy(o.p).addScaledVector(o.d,o.go*e);o.m.material.uniforms.k.value=k}};

  /* ---- the floor, in pieces ---- */
  const SN=18,slabM=lazy(()=>{const g=new T.CylinderGeometry(.56,.44,.26,6,1).toNonIndexed(),p=g.attributes.position,C=[],a=new T.Color('#8b8ea6'),b=new T.Color('#4a4860'),f=(x,z)=>1+.16*Math.sin(x*9+z*13);for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=f(x,z);p.setXYZ(i,x*k,y*(y<0?1+.7*Math.abs(Math.sin(x*11+z*7)):1),z*k);const q=y>0?a:b;C.push(q.r,q.g,q.b)}g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.computeVertexNormals();
    const u={hot:{value:0}},mt=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.85,metalness:0,emissive:'#15131f'});mt.onBeforeCompile=q=>{q.uniforms.t=clock;q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;');q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vP;'+NOISE).replace('#include <opaque_fragment>','{float n=ns(vP*5.)*.65+ns(vP*13.)*.35,lo=smoothstep(.02,-.2,vP.y);outgoingLight*=.8+.4*n;outgoingLight+=vec3(2.4,.95,.2)*smoothstep(.035,0.,abs(n-.5))*(.12+.9*lo)+vec3(.8,.25,.04)*lo*.25;}\n#include <opaque_fragment>')};mt.customProgramCacheKey=()=>'slab';
    const m=new T.InstancedMesh(g,mt,SN);m.frustumCulled=false;m.castShadow=true;m.visible=false;S.add(m);return{m,l:[...Array(SN)].map(()=>({on:0,p:V(),a:V(),b:V(),r:V(),w:V(),s:1,t:0}))}});
  const slabs={
    // out of the floor at a, up to b, where it hangs and waits
    raise(i,a,b,s=1){const l=slabM().l[i];Object.assign(l,{on:1,t:0,s});l.a.copy(a);l.b.copy(b);l.p.copy(a);l.r.set(rr(.3),R()*6,rr(.3));l.w.set(rr(1.1),rr(1.4),rr(1.1));slabM().m.visible=true},
    at(i){return slabM().l[i].p.clone()},shoot(i,to,dur,done){const l=slabM().l[i];if(l.on!==1)return;Object.assign(l,{on:2,t:0,dur,to,done});l.a.copy(l.p);l.w.set(rr(14),rr(9),rr(14))},
    // round a hole, tilted outwards; they sink again
    crown(p,r,n=12,h=.5,hold=1.6,from=0){const L=slabM();L.m.visible=true;for(let i=0;i<n&&from+i<SN;i++){const a=i/n*TAU+rr(.12),l=L.l[from+i],q=r*(.9+R()*.3);Object.assign(l,{on:3,t:-R()*.05,s:.75+R()*.6,hold});l.b.set(p.x+Math.sin(a)*q,p.y+h*(.35+R()*.5),p.z+Math.cos(a)*q);l.r.set(Math.cos(a)*(.75+R()*.4),R()*.6,-Math.sin(a)*(.75+R()*.4))}},
    gone(i){slabM().l[i].on=0},off(){const L=slabM.now();if(L){for(const l of L.l)l.on=0;L.m.visible=false}}};
  const stepSlabs=(dt,t)=>{const L=slabM.now();if(!L.m.visible)return;let any=0;L.l.forEach((l,i)=>{let s=0;if(l.on){any=1;l.t+=dt;s=l.s;if(l.on===1){const k=cl(l.t/.4),e=1+2.2*Math.pow(k-1,3)+1.2*Math.pow(k-1,2);l.p.lerpVectors(l.a,l.b,e);l.p.y+=.07*Math.sin(t*2.6+i*2)*k;l.r.addScaledVector(l.w,dt);s*=Math.min(1,.4+k*1.5)}else if(l.on===2){const k=cl(l.t/l.dur);l.p.lerpVectors(l.a,l.to(),k);l.r.addScaledVector(l.w,dt);if(k>=1){l.on=0;s=0;l.done&&l.done(l.p.clone())}}else{const u=Math.max(0,l.t),k=EASE.out(cl(u/.12)),d=io(cl((u-l.hold)/.6));l.p.copy(l.b);l.p.y-=.9*(1-k)+1.1*d;if(d>=1)l.on=0}}O.position.copy(l.p);O.rotation.set(l.r.x,l.r.y,l.r.z);O.scale.setScalar(s);O.updateMatrix();L.m.setMatrixAt(i,O.matrix)});L.m.instanceMatrix.needsUpdate=true;if(!any)L.m.visible=false};

  /* ---- the wall, after something large has been put into it ---- */
  const dentM=lazy(()=>{const u={k:{value:0},o:{value:0},s:{value:0}};return{t:9,u,m:put(new T.PlaneGeometry(2,2),new T.ShaderMaterial({...OVER,uniforms:u,vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 q;uniform float k,o,s;'+NOISE+`void main(){float r=length(q),a=atan(q.y,q.x);vec2 d=q/max(r,.001);float n=ns(vec3(q*3.,s)),R0=.42*k*(.8+.5*n),b=smoothstep(R0,R0-.05,r),depth=smoothstep(R0,.0,r),f=ns(vec3(d*4.,floor(r*9.+n*2.)+s));
        vec3 c=mix(vec3(.17,.16,.23),vec3(.02,.018,.03),depth)*(.6+.8*f);c*=1.+1.5*max(0.,-d.y)*(1.-depth);c=c*.6+vec3(.22,.2,.28)*smoothstep(.03,.0,abs(r-R0+.02))*max(0.,-d.y+.2)*.5;
        float w=0.;for(int i=0;i<13;i++){float g=float(i),h=g*.4833+.35*(h1(vec3(g,s,2.))-.5),e=a-h-(ns(vec3(r*6.,g*3.,s))-.5)*.5;e=mod(e+3.1416,6.2832)-3.1416;w=max(w,smoothstep(.036*(1.-r*.8),.004,abs(e)*r)*step(r,min(.97,k*(.55+.45*h1(vec3(g,s,5.))))));}
        w*=1.-b;float A=max(b*.96,w*.9)*o;gl_FragColor=vec4((c*b+vec3(1.9,.7,.14)*(b*pow(depth,2.)*.5+w*.05)*max(0.,o*1.6-.6))*o,A);}`}),S,1)}});
  const dent=(p,size)=>{const d=dentM();d.t=0;d.m.position.copy(p);d.m.scale.setScalar(size);d.u.s.value=R()*50|0;d.m.visible=true};
  const stepDent=dt=>{const d=dentM.now();if(!d.m.visible)return;d.t+=dt;d.u.k.value=EASE.out(cl(d.t/.16));d.u.o.value=cl(1-(d.t-1.7)/.7);if(d.t>2.4)d.m.visible=false};

  /* ---- his armour, when he has had enough of it ---- */
  const PN=16,plateM=lazy(()=>{const g=new T.CylinderGeometry(.16,.13,.26,7,2,true,-1.05,2.1).translate(0,0,-.13),m=new T.InstancedMesh(g,new T.MeshStandardMaterial({color:'#5a6180',roughness:.34,metalness:.55,flatShading:true,side:T.DoubleSide,emissive:'#4a2408',emissiveIntensity:.8}),PN);m.frustumCulled=false;m.visible=false;S.add(m);const gold=new T.Color('#d9a348'),st=new T.Color('#8a94bb');for(let i=0;i<PN;i++)m.setColorAt(i,i%4?st:gold);return{m,t:9,l:[...Array(PN)].map(()=>({p:V(),v:V(),r:V(),w:V(),s:1}))}});
  const plates={fly(p,v=4.5){const L=plateM();L.t=0;L.m.visible=true;L.l.forEach((l,i)=>{const a=i*2.4,y=1-2*(i+.5)/PN,q=Math.sqrt(1-y*y);l.v.set(Math.cos(a)*q,y*.8+.35,Math.sin(a)*q);l.p.copy(p).addScaledVector(l.v,.22);l.v.multiplyScalar(v*(.5+R()*.8));l.r.set(R()*6,R()*6,R()*6);l.w.set(rr(7),rr(7),rr(7));l.s=.6+R()*.9})},off(){const L=plateM.now();if(L)L.m.visible=false}};
  const stepPlates=dt=>{const L=plateM.now();if(!L.m.visible)return;L.t+=dt;if(L.t>2.2)return plates.off();L.l.forEach((l,i)=>{l.v.multiplyScalar(Math.exp(-dt*1.5));l.v.y-=dt*4.2;l.p.addScaledVector(l.v,dt);l.r.addScaledVector(l.w,dt);O.position.copy(l.p);O.rotation.set(l.r.x,l.r.y,l.r.z);O.scale.setScalar(l.s*cl((2.2-L.t)*3));O.updateMatrix();L.m.setMatrixAt(i,O.matrix)});L.m.instanceMatrix.needsUpdate=true};

  /* ---- a falling star: what the two of them look like on the way down ---- */
  const cometM=lazy(()=>{const u={t:clock,k:{value:0}},pts=[[0,-1],[.32,-.93],[.6,-.72],[.8,-.4],[.88,0],[.84,.6],[.7,1.5],[.5,2.7],[.28,4.1],[.05,5.6]].map(a=>new T.Vector2(...a)),g=new T.LatheGeometry(new T.SplineCurve(pts).getPoints(26),22);
    return{on:0,u,m:put(g,new T.ShaderMaterial({...ADD,uniforms:u,vertexShader:'varying vec3 p,n,v;void main(){p=position;n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);v=-m.xyz;gl_Position=projectionMatrix*m;}',fragmentShader:'varying vec3 p,n,v;uniform float t,k;'+NOISE+`void main(){float y=(p.y+1.)/6.6,f=1.-abs(dot(normalize(n),normalize(v))),a=atan(p.x,p.z),q=ns(vec3(cos(a)*2.2,sin(a)*2.2,p.y*1.1-t*13.))*.6+ns(vec3(cos(a)*6.,sin(a)*6.,p.y*2.6-t*21.))*.4;
        float d=q*1.25-y*1.15+.05,e=smoothstep(0.,.35,d);vec3 c=mix(vec3(1.5,.1,.03),vec3(2.3,.95,.22),smoothstep(.1,.5,d));c=mix(c,vec3(2.9,2.2,1.4),smoothstep(.55,.95,d));gl_FragColor=vec4(c*e*(.22+.9*pow(f,1.6)+.8*smoothstep(.16,.0,y))*k,1.);}`}),S,6)}});
  // at(): where its heart is, up(): which way it trails
  const comet={on(at,up,size){const c=cometM();Object.assign(c,{on:1,at,up,size});c.m.visible=true},off(){const c=cometM.now();if(c)c.on=0},cut(){const c=cometM.now();if(c){c.on=0;c.m.visible=false;c.u.k.value=0}}};
  const stepComet=dt=>{const c=cometM.now();if(!c.m.visible)return;c.u.k.value+=((c.on?1:0)-c.u.k.value)*(1-Math.exp(-dt*(c.on?16:12)));if(!c.on&&c.u.k.value<.03){c.m.visible=false;return}c.m.position.copy(c.at());c.m.quaternion.setFromUnitVectors(UP,tmp.copy(c.up()).normalize());c.m.scale.setScalar(c.size);lit(c.m.position,'#ff7a30',30*c.u.k.value);if(dt>0)for(let i=0;i<4;i++)emit(c.m.position.clone().add(V(rr(.8),rr(.6),rr(.8)).multiplyScalar(c.size)),tmp.clone().multiplyScalar(3+R()*5).add(V(rr(1.5),rr(1),rr(1.5))),i%2?'fire':'ember',.26*c.size,.03,.5,{soft:true})};

  /* ---- above the clouds ---- */
  const H={on:0,full:false,p:V(),yaw:0,t:0,n:0,holes:[...Array(4)].map(()=>({x:0,z:0,r:1,w:0,t:9})),gl:V()};
  const heavenM=lazy(()=>{const g=new T.Group;g.visible=false;S.add(g);const U={t:clock,amp:{value:1},R0:{value:1},gl:{value:new T.Vector4},o0:{value:new T.Vector4},o1:{value:new T.Vector4},o2:{value:new T.Vector4},o3:{value:new T.Vector4}},sky=put(new T.SphereGeometry(90,24,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:false,uniforms:{t:clock,asp:{value:1.7},mn:{value:new T.Vector2}},vertexShader:'varying vec4 c;void main(){c=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=c;}',
      fragmentShader:'varying vec4 c;uniform float t,asp;uniform vec2 mn;'+NOISE+`void main(){vec2 s=c.xy/c.w,q=vec2(s.x*asp,s.y);float y=s.y*.5+.5,m=length(q-vec2(mn.x*asp,mn.y));vec3 o=mix(vec3(.075,.13,.30),vec3(.012,.018,.062),smoothstep(.3,1.,y));o+=vec3(.42,.36,.30)*exp(-m*1.7)*.55;
        vec2 e=q*34.,i=floor(e);float h=h1(vec3(i,3.)),d=length(fract(e)-.5-.32*vec2(h1(vec3(i,5.))-.5,h1(vec3(i,8.))-.5));o+=vec3(.9,.95,1.2)*step(.86,h)*smoothstep(.1,.0,d)*(.4+.6*sin(t*2.+h*90.))*smoothstep(.35,.8,y)*1.1;
        float w=ns(vec3(q.x*1.3+t*.03,q.y*7.,1.))*.6+ns(vec3(q.x*3.4+t*.05,q.y*17.,4.))*.4;o+=vec3(.20,.22,.32)*smoothstep(.55,.85,w)*(.35+1.2*exp(-m*1.6));gl_FragColor=vec4(o,1.);}`}),g,-9);
    // the moon stands behind them, whatever the camera does
    const moon=put(new T.PlaneGeometry(2,2),new T.ShaderMaterial({...OVER,transparent:false,depthTest:false,uniforms:{k:{value:.5}},vertexShader:'varying vec2 q;void main(){q=position.xy*2.2;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 q;uniform float k;'+NOISE+`void main(){float r=length(q),d=smoothstep(1.,.985,r),z=sqrt(max(0.,1.-r*r));vec3 p=vec3(q,z);float a=ns(p*1.7+3.)*.55+ns(p*4.1)*.3+ns(p*9.)*.15,m=smoothstep(.42,.62,a),cr=ns(p*22.)*.5+ns(p*43.)*.5;
        vec3 c=mix(vec3(1.5,1.3,.98),vec3(.86,.76,.68),m)*(.86+.25*cr)*mix(.72,1.05,pow(z,.4));float h=exp(-(r-1.)*2.3)*smoothstep(2.2,1.2,r)*(1.-d);gl_FragColor=vec4((c*d+vec3(.62,.50,.36)*h*.62)*k,d);}`}),g,-8);
    const sea=put(new T.PlaneGeometry(2,2,110,76).rotateX(-PI/2),new T.ShaderMaterial({side:T.DoubleSide,uniforms:U,vertexShader:SEA+'uniform float R0;varying vec2 p;varying float hh,e;void main(){p=position.xz*vec2(R0,R0*.78);e=max(abs(position.x),abs(position.z));hh=tall(p,3);gl_Position=projectionMatrix*modelViewMatrix*vec4(p.x,hh,p.y,1.);}',
      fragmentShader:'varying vec2 p;varying float hh,e;uniform float R0;uniform vec4 gl;'+SEA+`void main(){float r=length(p)/R0,ed=r+(ns(vec3(p*.9/max(amp,.3),2.))-.5)*.3;if(amp<.9&&ed>.86)discard;float s=.16*max(amp,.35),h=tall(p,4),x=tall(p+vec2(s,0.),4)-h,z=tall(p+vec2(0.,s),4)-h;vec3 n=normalize(vec3(-x,s*1.15,-z));
        float l=dot(n,normalize(vec3(.1,.5,-1.))),w=clamp(l*.55+.45,0.,1.),q=h/(3.*amp),path=exp(-pow(p.x/(R0*.3),2.));vec3 c=mix(vec3(.018,.028,.085),vec3(.15,.21,.42),pow(w,1.5));c=mix(c,vec3(.78,.74,.76),pow(max(0.,l),2.2)*(.45+.55*path));c*=.4+1.0*smoothstep(-.1,.75,q);
        c+=vec3(1.0,.86,.62)*pow(max(0.,l),7.)*path*.7;float hole=smoothstep(-.12,-.55,q);c=mix(c,vec3(.012,.016,.05),hole);float f=length(p-gl.xy)/gl.z;c=mix(c,c*vec3(1.6,.8,.42)+vec3(.5,.17,.03),exp(-f*f)*gl.w);
        c=mix(c,vec3(.10,.15,.31),smoothstep(.55,1.,-p.y/(R0*.78))*.85*step(.9,amp));gl_FragColor=vec4(c,1.);}`}),g,-7);
    // loose cloud: along the edge, and close to us
    const n=34,o=[];for(let i=0;i<n;i++){const far=i<20;o.push(far?rr(1):rr(1.1),far?-.72-R()*.22:.42+R()*.3,R(),far?.8+R()*.9:1.1+R())}const base=new T.PlaneGeometry(2,2),ig=new T.InstancedBufferGeometry;ig.index=base.index;ig.setAttribute('position',base.attributes.position);ig.setAttribute('o',new T.InstancedBufferAttribute(new Float32Array(o),4));ig.instanceCount=n;
    const wisps=put(ig,new T.ShaderMaterial({...OVER,uniforms:U,vertexShader:'attribute vec4 o;uniform float R0,t,amp;varying vec2 q;varying float s,f;void main(){q=position.xy;s=o.z*40.;f=step(0.,o.y);vec4 w=modelViewMatrix*vec4((o.x+.03*sin(t*.12+s))*R0,amp*(f>.5?.9:1.6),o.y*R0*.78,1.);w.xy+=position.xy*vec2(5.2,2.0)*o.w*amp;gl_Position=projectionMatrix*w;}',fragmentShader:'varying vec2 q;varying float s,f;uniform float t;'+NOISE+'void main(){float n=ns(vec3(q*1.8,s+t*.05))*.6+ns(vec3(q*4.6,s-t*.07))*.4,a=smoothstep(.2,.85,(1.-length(q))*1.25+(n-.5)*1.1)*.75,u=smoothstep(-.4,.7,q.y+(n-.5));vec3 c=mix(vec3(.05,.08,.19),vec3(.42,.46,.62),u*n*1.5);a*=mix(1.,.5,f);gl_FragColor=vec4(c*a,a);}'}),g,-6);
    return{g,U,sky,moon,sea,wisps}});
  const heaven={get on(){return !!H.on},get full(){return H.full},
    // how high they fight: over the sea, or, if we only look down on the whole dungeon, over a small cloud above the room
    base(){return H.p.clone().add(V(0,H.full?1.5:4.4,0))},level(){return H.p.y+(H.full?-3.4:2.3)},
    stage(full){const m=heavenM.now();if(!m||!H.on)return;H.full=full;const c=heaven.base().add(V(0,full?2.6:1.1,0)),d=c.clone().sub(cam.position);if(H.t<.25)H.yaw=Math.atan2(-d.x,-d.z);const L=d.length();d.divideScalar(L);m.g.position.set(H.p.x,heaven.level(),H.p.z);m.g.rotation.y=H.yaw;m.U.amp.value=full?1:.34;m.U.R0.value=full?34:5.2;m.sky.visible=m.wisps.visible=full;
      m.g.updateMatrixWorld(true);const P=c.addScaledVector(d,full?16:4);m.moon.scale.setScalar((full?7.6:2.1)*2.2);m.moon.position.copy(m.g.worldToLocal(P.clone()));m.moon.quaternion.copy(m.g.quaternion).invert().multiply(cam.quaternion);m.sky.position.copy(m.g.worldToLocal(tmp.copy(cam.position)));const e=P.project(cam);m.sky.material.uniforms.mn.value.set(e.x,e.y);m.sky.material.uniforms.asp.value=cam.aspect;m.moon.material.depthTest=m.moon.material.transparent=!full;m.g.updateMatrixWorld(true)},
    // from there to the camera, k units
    near(k){return heaven.base().add(tmp.copy(cam.position).sub(heaven.base()).setLength(k))},
    begin(p){const m=heavenM();m.g.visible=true;for(const k of['sky','moon','sea','wisps'])m[k].visible=true;H.p.copy(p);Object.assign(H,{on:1,t:0});for(const h of H.holes)h.t=9;m.U.gl.value.set(0,0,1,0);heaven.stage(H.full)},
    // a blow so hard that the clouds under it move aside; k: how deep
    hole(p,r,k=1,life=1.2){const m=heavenM(),q=m.g.worldToLocal(p.clone()),h=H.holes[H.n++%4];Object.assign(h,{x:q.x,z:q.z,r,k,t:0,life});m.U.gl.value.set(q.x,q.z,Math.min(r*1.15,5),.75)},end(){const m=heavenM.now();if(m)m.g.visible=false;H.on=0}};
  const stepHeaven=dt=>{if(!H.on)return;H.t+=dt;const U=heavenM().U;H.holes.forEach((h,i)=>{h.t+=dt;const e=EASE.out(cl(h.t/.3));U['o'+i].value.set(h.x,h.z,h.r*(.35+.65*e),h.t>5?0:(h.k||0)*2.2*e*cl(1-(h.t-.3)/(h.life||1)))});U.gl.value.w*=Math.exp(-dt*5);lit(heaven.base().add(V(0,3.5,3)),'#cfd8ff',10)};

  return{brawl:{body,puff,slabs,dent,plates,comet},heaven,warm(){for(const g of made)g()},
    update(dt,t){clock.value=t;stepBody(dt);if(puffs.now())stepPuffs(dt);if(slabM.now())stepSlabs(dt,t);if(dentM.now())stepDent(dt);if(plateM.now())stepPlates(dt);if(cometM.now())stepComet(dt);stepHeaven(dt)},
    clear(){body.drop();slabs.off();plates.off();comet.cut();heaven.end();if(dentM.now())dentM.now().m.visible=false}}}
