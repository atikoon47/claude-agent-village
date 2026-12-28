/* The Storm God: how they look and move (hero.js), the pieces of the storm (fx.js), and what they do with it (fight.js).
   A thunder god of the old pictures: a ring of drums behind the back, a golden spear, tiger fur, hair standing on end.
   They do not run anywhere: they turn into lightning and are there. */
import * as T from 'three';
import { V, slab, cyl, sph, pourer, NOISE } from './world.js';
import { loft } from './monster.js';
import { VOLT, AMBER } from './bolt.js';
const R=Math.random,rr=k=>(R()-.5)*2*k,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),io=x=>x*x*(3-2*x),mixV=(a,b,k)=>a+(b-a)*k;
const cap=(r,h)=>new T.CapsuleGeometry(r,h,5,12),tor=(a,b,n=22,arc=6.2832)=>new T.TorusGeometry(a,b,7,n,arc),cone=(a,h,n=5)=>new T.ConeGeometry(a,h,n),glowM=(r,g,b)=>new T.MeshBasicMaterial({color:new T.Color(r,g,b)});
const BLUE='#9fe8ff',GOLD='#ffe24a',GD='#f0ae35',SK='#dd9468',NAVY='#20306e';
const UP=V(0,1,0),EU=new T.Euler,QU=new T.Quaternion;
// a cone that grows out of a ball around `from`, along d
const spike=(p,col,from,d,out,r,h,n=5)=>{d=d.clone().normalize();EU.setFromQuaternion(QU.setFromUnitVectors(UP,d));p(cone(r,h,n),col,from.x+d.x*(out+h/2),from.y+d.y*(out+h/2),from.z+d.z*(out+h/2),EU.x,EU.y,EU.z)};
// eight drums on a hoop, facing forward
const drums=(p,m,glow,r=.64,s=1)=>{m(tor(r,.026*s,40),GD);for(let i=0;i<8;i++){const a=i*Math.PI/4,x=Math.sin(a)*r,y=Math.cos(a)*r;p(cyl(.15*s,.15*s,.13*s,14),'#2a55e0',x,y,0,1.57);p(cyl(.128*s,.128*s,.15*s,14),'#cdb183',x,y,0,1.57);m(tor(.145*s,.018*s,16),GD,x,y,.066*s);glow(tor(.06*s,.016*s,10,4.2),'#fff',x,y,.08*s,0,0,i)}};
const spear=(p,m,glow)=>{p(cyl(.027,.03,1.8,8),'#1c2a66',0,0,.02,1.57);for(const z of[-.82,-.45,.12,.5])m(cyl(.042,.042,.05,8),GD,0,0,z,1.57);m(new T.OctahedronGeometry(.075),GD,0,0,-.93);m(cyl(.05,.075,.12,8),GD,0,0,.94,1.57);
  const s=new T.Shape;for(const[x,y]of[[-.06,0],[.08,.27],[.015,.26],[.1,.66],[-.08,.2],[-.01,.21],[-.1,0]])s.lineTo(x,y);m(new T.ExtrudeGeometry(s,{depth:.02,bevelThickness:.014,bevelSize:.014,bevelSegments:1}),'#ffe9a8',0,.01,1,1.5708);
  for(const k of[-1,1]){m(cone(.032,.34,5),GD,k*.17,0,1.18,1.57,0,k*.1);m(cyl(.026,.026,.18,6),GD,k*.09,0,1.0,0,0,1.57)}
  const e=new T.Shape;for(const[x,y]of[[-.035,.02],[.05,.24],[-.01,.235],[.085,.6],[-.05,.22],[.01,.225],[-.07,.02]])e.lineTo(x,y);for(const y of[.03,-.036])glow(new T.ShapeGeometry(e),'#fff',0,y,1,1.5708)};

/* ---------------- the figure ---------------- */
const Z={bx:0,by:0,bz:0,hx:0,hy:0,rx:0,ry:0,rz:-.12,re:0,rw:0,rv:0,lx:0,ly:0,lz:.12,le:0,ll:0,lk:0,rl:0,rk:0,f:0,up:0,sq:1};
const RG={...Z,bx:.08,by:-.32,hy:.27,hx:-.03,rx:-.55,ry:-.5,re:-.95,rw:-.02,lx:-.55,ly:.45,le:-1.15,ll:-.5,lk:.55,rl:.42,rk:.45};
const c=(dur,keys,o={})=>({dur,keys,...o});
const clips={
  guard:c(1,[[0,RG]],{breathe:1}),
  gather:c(.4,[[0,RG],[.2,{bx:.55,by:-.8,rx:.2,ry:-.7,re:-1.2,rw:.7,lx:-1.1,ly:.1,le:-.7,ll:-1.1,lk:1.4,rl:.15,rk:1.2,hx:-.3,sq:.93},'out']],{tremble:1}),
  stab:c(.3,[[0,{...RG,by:-.95,rx:-.9,ry:-.6,re:-1.7,rw:.9}],[.06,{by:.7,bx:.45,rx:-1.5,ry:.15,re:0,rw:1.45,lx:.7,le:-.4,ll:-1.15,lk:.9,rl:.85,rk:.2},'in'],[.3,{by:.8}]],{trail:[0,.16]}),
  drop:c(.7,[[0,{...RG,bx:-.4,rx:-3.0,ry:.05,re:-.5,rw:.5,lx:-2.9,ly:-.15,le:-.5,ll:-1.0,lk:1.6,rl:.1,rk:1.4,hx:.2,sq:1.08}],[.2,{bx:-.5}],[.3,{bx:.95,rx:-.95,re:0,rw:1.4,lx:-.8,le:-.1,ll:-1.1,lk:1.3,rl:.5,rk:.9,hx:-.5,sq:.92},'in'],[.45,{sq:1}],[.7,{}]],{trail:[.24,.36]}),
  throw:c(.8,[[0,RG],[.24,{bx:-.3,by:-1.15,hy:.7,rx:-2.3,ry:-1.1,re:-.95,rw:1.5,lx:-1.55,ly:.5,le:-.1,ll:-.8,lk:.4,rl:.35,rk:.6,up:.04},'out'],[.32,{}],[.41,{bx:.5,by:.85,hy:-.4,rx:-1.25,ry:.35,re:0,rw:1.5,lx:.6,le:-.5,ll:-1.15,lk:.95,rl:.85,rk:.25,up:0},'in'],[.8,{bx:.42}]]),
  // arms up: calls the sky down
  call:c(1.6,[[0,RG],[.25,{bx:-.28,by:0,hy:0,rx:-2.85,ry:-.35,re:-.12,rw:1.35,lx:-2.75,ly:.5,le:-.15,ll:-.35,lk:.25,rl:.3,rk:.25,hx:-.35,up:.1},'out'],[1.6,{bx:-.34,up:.16}]],{tremble:1}),
  point:c(.9,[[0,{...RG,bx:-.34,rx:-2.85,ry:-.35,re:-.12,rw:1.35,lx:-2.75,ly:.5,le:-.15,hx:-.35,up:.16}],[.16,{bx:.6,by:.35,rx:-1.35,ry:.1,re:0,rw:1.4,lx:.5,ly:.4,le:-.4,ll:-1.15,lk:1.1,rl:.7,rk:.4,hx:-.3,up:0,sq:.94},'in'],[.35,{sq:1}],[.9,{bx:.5}]]),
  ward:c(.35,[[0,RG],[.18,{bx:.25,by:.3,hy:-.2,rx:.25,ry:-.6,re:-.9,rw:.6,lx:-1.5,ly:-.1,le:-.1,ll:-.9,lk:.95,rl:.65,rk:.6},'out']],{tremble:1}),
  // both hands on the spear, head back: the whole storm runs through them
  judge:c(3,[[0,RG],[.4,{bx:-.25,by:0,hy:0,rx:-2.9,ry:.12,re:-.05,rw:1.55,lx:-2.9,ly:-.12,le:-.05,ll:-.15,lk:.3,rl:.25,rk:.5,hx:-.45,up:.55},'out'],[2.4,{bx:-.38,up:.95}],[3,{up:1}]],{tremble:1}),
  brace:c(.4,[[0,RG],[.25,{bx:.5,by:0,rx:-1.5,ry:.35,re:-1.1,lx:-1.5,ly:-.35,le:-1.1,ll:-.8,lk:.9,rl:.6,rk:.7,hx:.2},'out']],{tremble:1}),
};
const figure={
  clips,skin:SK,tall:.3,light:true,tip:1.62,base:.7,trail:[[.6,1.9,4.2],[.9,2.2,4.2]],
  cape:(color)=>({color,emissive:'#3a2a00',wide:.42,len:1.05}),
  head(p,m){const H=['#ffe14d','#fff6c0','#ffc91f'],O=V(0,.3,-.05);p(sph(.31,16),H[0],0,.32,-.06);p(sph(.283,14),SK,0,.25,.035);
    [[.12,3,.4,.1],[.55,8,.4,.1],[1.05,9,.34,.095],[1.9,8,.26,.085],[4.5,9,.22,.08]].forEach(([k,n,h,r],w)=>{for(let i=0;i<n;i++){const a=i/n*6.283+w*.4,z=Math.sin(a);if(w>1&&z>.35)continue;spike(p,H[(i+w)%3],O,V(Math.cos(a)*k,1,z*k-.22),.24,r,h*(.85+.3*((i*5+w)%3)/2))}});
    for(const s of[-1,1]){m(cone(.045,.24,6),GD,s*.15,.555,.185,.5,0,s*-.35);p(slab(.125,.038,.03,.01),'#c98414',s*.11,.362,.262,0,0,s*.3);p(slab(.035,.045,.02,.006),'#ffffff',s*.05,.142,.275)}
    p(slab(.15,.035,.02,.008),'#6b2a20',0,.15,.27);p(slab(.12,.014,.02,.004),'#ffffff',0,.16,.274);m(tor(.297,.022,26,3.5),GD,0,.4,0,1.5,0,-.18)},
  body(p,m,color){p(cap(.2,.2),SK,0,.25,0,0,0,0,[1.15,1,.88]);for(const s of[-1,1]){p(sph(.115,10),SK,s*.095,.385,.115,0,0,s*.2,[1.05,.75,.6]);m(sph(.13,9),GD,s*.32,.47,-.01,0,0,s*-.4,[1,.62,1.05]);p(sph(.1,9),'#2a55e0',s*.335,.5,0,0,0,s*-.4,[1,.6,1])}
    m(tor(.175,.034,20),GD,0,.5,.005,1.45);for(let i=0;i<5;i++){const a=(i-2)*.42;p(sph(i==2?.042:.03,8),i%2?'#39c9a8':'#7fe9d0',Math.sin(a)*.2,.435-Math.cos(a)*.035,Math.cos(a)*.2)}
    p(slab(.11,.56,.03,.012),color,.02,.29,.185,-.05,0,.62);for(let i=0;i<14;i++){const a=i/14*6.283;p(sph(.052,7),i%2?'#f6ead0':'#dcc79a',Math.sin(a)*.23,.085+Math.sin(a*3)*.008,Math.cos(a)*.205,0,a,.7,[1.25,.85,.9])}p(sph(.065,8),'#f6ead0',0,.085,.235);
    for(const s of[-1,1]){p(slab(.05,.09,.012,.003),'#ffffff',s*.06,.0,.262,0,0,s*.35);p(slab(.05,.09,.012,.003),'#ffffff',s*.055,-.075,.27,0,0,s*-.3)}},
  skirt(p){p(new T.LatheGeometry([[.2,.04],[.255,-.08],[.315,-.27]].map(a=>new T.Vector2(...a)),16),'#f2a92e');for(let i=0;i<11;i++){const a=i/11*6.283+.2;p(slab(.04,.13-.03*(i%2),.016,.006),'#2c1a12',Math.sin(a)*(.272+.02*(i%2)),-.1-.075*(i%2),Math.cos(a)*(.272+.02*(i%2)),-.33*Math.cos(a),a,.33*Math.sin(a))}p(slab(.17,.36,.03,.012),NAVY,0,-.15,.262,-.28);p(slab(.17,.05,.034,.01),GD,0,-.29,.303,-.28)},
  arm(p,m){p(cap(.088,.13),SK,0,-.1,0);m(tor(.092,.02,14),GD,0,-.12,0,1.57)},
  fore(p,m){p(cap(.074,.12),SK,0,-.09,0);m(cyl(.108,.086,.14,9),'#3a63ee',0,-.13,0);for(const y of[-.065,-.2])m(tor(.1-(y<-.1?.012:0),.016,14),GD,0,y,0,1.57)},
  hand(p){p(sph(.08,10),SK,0,-.03,0)},
  thigh(p){p(cap(.122,.12),NAVY,0,-.12,0)},
  shin(p,m){p(cyl(.115,.14,.14,12),NAVY,0,-.03,0);p(tor(.125,.022,14),'#ffd23a',0,-.1,0,1.57);m(cyl(.1,.088,.15,9),GD,0,-.18,.005)},
  foot(p,m){p(slab(.17,.1,.28,.04),'#1b2658',0,-.025,.05);m(slab(.13,.05,.1,.02),GD,0,.01,.13)},
  held(p,m){spear(p,m,()=>0)},
  extra({neck,spine,aR,aL,held,dress,o}){
    const hot=glowM(.7,2.7,4.8),mark=glowM(.35,1.7,3.4),q=pourer(),lit=(to,f)=>{f((g,_,...a)=>q.put(g,hot,'#fff',...a),(g,_,...a)=>q.put(g,mark,'#fff',...a));q.pour(to,false)};
    lit(neck,p=>{for(const s of[-1,1])p(sph(.036,8),0,s*.105,.27,.283,0,0,0,[1,1.15,.5]);p(new T.OctahedronGeometry(.045),0,0,.45,.3,0,0,0,[.8,1.4,.5])});
    // marks like small lightning on the chest and the arms
    const zig=(p,x,y,z,s,r=0)=>{for(const[i,k]of[[0,-1],[1,1],[2,-1]])p(slab(.018,.085*s,.012,.003),0,x+k*.006,y-i*.055*s,z,0,r,k*.75)};
    lit(spine,(_,p)=>{for(const s of[-1,1])zig(p,s*.13,.34,.2,.8,s*.3)});for(const a of[aR,aL])lit(a,(_,p)=>zig(p,0,-.03,.088,.7));lit(held,p=>spear(()=>0,()=>0,(g,_,...a)=>p(g,_,...a)));
    const ring=new T.Group;ring.position.set(0,.5,-.36);ring.rotation.x=-.08;spine.add(ring);dress(ring,(p,m)=>drums(p,m,()=>0));lit(ring,p=>drums(()=>0,()=>0,p));
    let next=1;const A=V(),B=V();
    return(dt,now,fx,name)=>{const busy=/call|judge|gather|ward|point/.test(name);ring.rotation.z-=dt*(busy?5:.45);ring.visible=o.lent!=='drums'&&!o.wrap;if(o.lent==='spear')held.visible=false;
      const k=(busy?1.25:1)+.22*Math.sin(now*3.1)+(busy?.25*Math.sin(now*41):0);hot.color.setRGB(.7*k,2.7*k,4.8*k);mark.color.setRGB(.35*k,1.7*k,3.4*k);
      if(fx&&dt>0&&o.hide<.5&&!o.wrap&&(next-=dt)<0){next=busy?.05:.35+R()*.6;const a=R()*6.28,b=a+1+R()*2;ring.updateWorldMatrix(true,false);ring.localToWorld(A.set(Math.sin(a)*.64,Math.cos(a)*.64,.08));if(busy&&R()<.6)held.localToWorld(B.set(0,0,1.2+R()*.4));else ring.localToWorld(B.set(Math.sin(b)*.64,Math.cos(b)*.64,.08));fx.arc(A,B,{w:busy?.07:.045,life:.13,fork:1,wild:.4})}}},
};

/* ---------------- the pieces of the storm ---------------- */
function kit(S,cam,fx){
  const {emit,lit}=fx,add=(g,m,order=0)=>{const o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=order;o.visible=false;S.add(o);return o};
  /* the cloud: dark lumps, lit from inside, and the rain under it */
  let sky=null;const N=54,buildSky=()=>{const ig=new T.IcosahedronGeometry(1,3),g=new T.InstancedBufferGeometry;g.index=ig.index;g.setAttribute('position',ig.attributes.position);g.setAttribute('normal',ig.attributes.normal);const o=new Float32Array(N*4);for(let i=0;i<N;i++){const r=Math.sqrt((i+.5)/N),a=i*2.4;o.set([Math.cos(a)*r,rr(.32)*(1.1-r),Math.sin(a)*r*.72,(.42-.2*r)*(.8+R()*.5)],i*4)}g.setAttribute('o',new T.InstancedBufferAttribute(o,4));
    const f=[0,1,2].map(()=>new T.Vector4(0,0,0,0)),u={k:{value:0},t:{value:0},at:{value:V()},R:{value:4},f:{value:f}},m=new T.ShaderMaterial({uniforms:u,vertexShader:NOISE+`attribute vec4 o;uniform float k,t,R;uniform vec3 at;varying vec3 n,w,v;void main(){float l=length(o.xz),g=smoothstep(l*.55,l*.55+.45,k),c=cos(t*.16),s=sin(t*.16);vec3 q=vec3(o.x*c-o.z*s,o.y,o.x*s+o.z*c)*R*(.45+.55*g);
      vec3 p=position*o.w*R*g*(1.+.05*sin(t*1.3+l*20.));p.y*=.72;p*=.82+.42*ns(position*2.1+o.xyz*9.+t*.12);w=at+q+p;n=normal;v=cameraPosition-w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
      fragmentShader:`varying vec3 n,w,v;uniform vec4 f[3];uniform vec3 at;uniform float k;${NOISE}void main(){vec3 N=normalize(n);float e=1.-max(0.,dot(N,normalize(v))),b=ns(w*1.7)*.6+ns(w*4.1)*.4;vec3 c=mix(vec3(.025,.035,.085),vec3(.16,.2,.34),smoothstep(-.5,1.,N.y+b*.7-.3))*(.55+.6*b);c+=vec3(.1,.28,.62)*pow(e,2.5)*.8;
      for(int i=0;i<3;i++){vec3 d=w-f[i].xyz;float q=f[i].w*exp(-dot(d,d)*.42);c+=vec3(.55,1.7,4.)*q*(.35+b*b*1.5)+vec3(2.,1.9,1.6)*q*q*.25;}gl_FragColor=vec4(c,1.);}`}),mesh=add(g,m);
    const n=260,rg=new T.InstancedBufferGeometry,pl=new T.PlaneGeometry(1,1);rg.index=pl.index;rg.setAttribute('position',pl.attributes.position);const a=new Float32Array(n*3);for(let i=0;i<n;i++){const q=Math.sqrt(R()),b=R()*6.283;a.set([Math.cos(b)*q,R(),Math.sin(b)*q*.8],i*3)}rg.setAttribute('o',new T.InstancedBufferAttribute(a,3));
    const ru={k:{value:0},t:u.t,at:u.at,R:u.R,H:{value:6}},rain=add(rg,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:ru,vertexShader:'attribute vec3 o;uniform float t,R,H,k;uniform vec3 at;varying float a;void main(){float y=fract(o.y-t*2.1-o.x*7.);vec3 p=at+vec3(o.x*R*1.05,-H*(1.-y),o.z*R*1.05);p.x+=(1.-y)*-.5;vec3 r=normalize(vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]));p+=r*position.x*.022+vec3(.05,1.,0.)*position.y*.75;a=k*smoothstep(0.,.12,y)*(.5+position.y);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',fragmentShader:'varying float a;void main(){gl_FragColor=vec4(vec3(.5,.95,1.9)*a*.75,1.);}'}),4);
    return{mesh,rain,u,ru,f,on:0,wet:0,k:0,w:0,i:0,next:0}};
  const cloud={show(p,r=4,H=6,wet=true){sky??=buildSky();sky.u.at.value.copy(p);sky.u.R.value=r;sky.ru.H.value=H;sky.on=1;sky.wet=wet?1:0;if(sky.k<.02)sky.k=.001},off(){if(sky)sky.on=sky.wet=0},
    // a flash inside it, at p
    flash(p,k=1){if(!sky)return;const f=sky.f[sky.i++%3];f.set(p.x,sky.u.at.value.y+rr(.4),p.z,k)},get at(){return sky.u.at.value},get y(){return sky&&sky.on?sky.u.at.value.y:1e3}};
  function stepSky(dt,t){const q=sky;q.k+=cl(q.on-q.k,-dt*1.5,dt*1.5);q.w+=(q.wet*cl(q.k*2-1)-q.w)*(1-Math.exp(-dt*5));q.u.k.value=io(cl(q.k));q.u.t.value=t;q.ru.k.value=q.w;q.mesh.visible=q.k>.004;q.rain.visible=q.w>.02;for(const f of q.f)f.w*=Math.exp(-dt*8);if(q.on&&q.k>.4&&(q.next-=dt)<0){q.next=.09+R()*.22;const a=R()*6.28,r=R()*.75*q.u.R.value;cloud.flash(V(q.u.at.value.x+Math.cos(a)*r,0,q.u.at.value.z+Math.sin(a)*r*.7),.5+R()*.6)}}

  /* the drums as a shield, and the spear when it is out of the hand */
  let ring=null,pike=null;const solid=()=>[new T.MeshLambertMaterial({vertexColors:true}),new T.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.8,flatShading:true}),glowM(.8,3,5.2)],made=(f,...x)=>{const g=new T.Group,q=pourer(),[a,b,h]=solid();f((o,c,...r)=>q.put(o,a,c,...r),(o,c,...r)=>q.put(o,b,c,...r),(o,c,...r)=>q.put(o,h,c,...r),...x);q.pour(g);g.visible=false;S.add(g);return{g,h}};
  const wall={show(from,to,dir){ring??=made(drums,1.02,1.45);Object.assign(ring,{from:from.clone(),to:to.clone(),dir:dir.clone(),on:1,u:0,beat:0,next:.3});ring.g.visible=true},beat(){ring&&(ring.beat=1)},off(back){if(ring){ring.on=0;ring.u=0;ring.back=back}},drumAt(i){const a=i*Math.PI/4;return ring.g.localToWorld(V(Math.sin(a)*1.02,Math.cos(a)*1.02,.15))}};
  function stepWall(dt,t){const w=ring;if(!w.g.visible)return;w.u+=dt;const k=w.on?1-Math.pow(1-cl(w.u/.2),3):1-io(cl(w.u/.22));w.beat*=Math.exp(-dt*9);w.g.position.lerpVectors(w.on?w.from:typeof w.back==='function'?w.back():w.from,w.to,k);w.g.lookAt(V().copy(w.g.position).add(w.dir));w.g.rotateZ(-t*2.2);w.g.scale.setScalar(Math.max(.01,(.55+.45*k)*(1+.13*w.beat)));const b=1+w.beat*2.2;w.h.color.setRGB(.8*b,3*b,5.2*b);if(!w.on&&w.u>.22)w.g.visible=false;
    if(w.on&&dt>0&&(w.next-=dt)<0){w.next=.045;const i=R()*8|0;fx.arc(wall.drumAt(i),wall.drumAt(i+2+(R()*3|0)),{w:.09,life:.15,fork:1,wild:.3})}}
  const lance={fly(from,to,dur,done){pike??=made(spear);Object.assign(pike,{a:from.clone(),to,dur,t:0,done,stuck:false});pike.g.visible=true},off(){if(pike)pike.g.visible=false},get at(){return pike.g.position}};
  function stepLance(dt,t){const p=pike;if(!p.g.visible)return;p.t+=dt/p.dur;const to=p.to(),d=V().copy(to).sub(p.a).normalize(),end=V().copy(to).addScaledVector(d,-.95);if(p.t<1){const was=p.g.position.clone();p.g.position.lerpVectors(p.a,end,cl(p.t));if(p.t*p.dur>dt)for(let i=0;i<8;i++)emit(was.clone().lerp(p.g.position,i/8).add(V(rr(.08),rr(.08),rr(.08))),V(rr(.6),rr(.6),rr(.6)),i%3?'volt':'gold',.24,.02,.35,{soft:true})}else{p.g.position.copy(end);if(!p.stuck){p.stuck=true;p.done&&p.done(to)}}p.g.lookAt(V().copy(p.g.position).add(d));if(p.stuck)p.g.rotateX(Math.sin(p.t*30)*.09*Math.exp(-p.t*.4));lit(p.g.position,BLUE,16)}

  /* the dragon: a body of rings that follows its head along a path */
  let dra=null;const RN=92,SG=12,LEN=14.5,AT=2.95;
  // painted by hand: its own colours, a cold rim, and light that runs down its sides
  const hide=(body)=>new T.ShaderMaterial({vertexColors:!body,side:T.DoubleSide,uniforms:{t:{value:0},k:{value:1}},vertexShader:(body?'attribute vec2 a;varying vec2 q;':'')+'varying vec3 n,v,w,c;void main(){'+(body?'q=a;c=vec3(0.);':'c=color;')+'vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;n=mat3(modelMatrix)*normal;v=cameraPosition-w;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader:'varying vec3 n,v,w,c;uniform float t,k;'+(body?'varying vec2 q;':'')+NOISE+`void main(){vec3 N=normalize(n);float e=1.-abs(dot(N,normalize(v))),l=.45+.75*max(0.,dot(N,normalize(vec3(-.3,.8,.55))));vec3 o;`+(body?`
      float up=cos(q.y*6.2832),row=q.x*92.,s=abs(fract(q.y*9.+step(1.,mod(row,2.))*.5)-.5)+abs(fract(row)-.5);
      o=mix(vec3(.02,.09,.5),vec3(.05,.34,1.25),smoothstep(.75,.25,s));o=mix(o,vec3(.75,.85,1.),smoothstep(-.55,-.8,up));o=mix(o,vec3(1.9,1.1,.14),smoothstep(.8,.97,up));o*=l;
      float z=abs(ns(vec3(q.x*30.-t*5.,q.y*7.,t*1.5))-.5);o+=vec3(.6,2.4,5.)*smoothstep(.045,.0,z)*(1.-smoothstep(.75,.95,up))*.9;`:'o=c*l;')+`o+=vec3(.12,.9,3.2)*pow(e,3.)*.8;gl_FragColor=vec4(o*k,1.);}`});
  const buildDragon=()=>{const g=new T.BufferGeometry,p=new Float32Array(RN*SG*3),nn=new Float32Array(RN*SG*3),a=new Float32Array(RN*SG*2),ix=[];for(let i=0;i<RN;i++)for(let j=0;j<SG;j++){a.set([i/(RN-1),j/SG],(i*SG+j)*2);if(i<RN-1){const k=(j+1)%SG,b=i*SG;ix.push(b+j,b+k,b+SG+j,b+k,b+SG+k,b+SG+j)}}g.setIndex(ix);for(const[n,v,s]of[['position',p,3],['normal',nn,3],['a',a,2]])g.setAttribute(n,new T.BufferAttribute(v,s));
    const bm=hide(true),hm=hide(false),mesh=add(g,bm),head=new T.Group,jaw=new T.Group,q=pourer(),gold=new T.Color(1.7,.95,.12),pale=new T.Color(1.5,1.25,.55),ivory='#efe6cf',HB='#2c62e8',eye=glowM(5,4.2,1.2);
    loft([[-.5,.3,.3,.26],[-.2,.44,.42,.26],[.15,.46,.44,.2],[.45,.36,.36,.14],[.85,.27,.2,.1],[1.2,.25,.2,.09],[1.42,.17,.15,.05]],head,(u,i)=>u>.5?(i>3?'#3f86ff':HB):u<-.4?'#e9f3ff':'#1d49bd',hm);
    loft([[-.05,.3,.02,.18],[.45,.27,.04,.17],[.95,.2,.04,.12],[1.25,.1,.03,.06]],jaw,u=>u>0?'#c8343c':'#dcecff',hm);jaw.position.set(0,-.16,.02);head.add(jaw);
    const P=(o,co,...r)=>q.put(o,hm,co,...r),out=(co,from,d,r,h,n)=>spike(P,co,from,d,0,r,h,n);
    for(const s of[-1,1]){// horns that branch, brows, ears, nostrils, fangs
      out(gold,V(s*.2,.32,.0),V(s*.42,.75,-1),.085,1.05,6);out(gold,V(s*.33,.62,-.38),V(s*.55,1,-.15),.055,.5,5);out(gold,V(s*.4,.8,-.62),V(s*.7,.7,-.5),.045,.4,5);
      out(HB,V(s*.4,.12,-.1),V(s*1,.25,-.7),.13,.55,4);P(slab(.3,.1,.34,.03),pale,s*.24,.4,.4,.25,s*.25,s*-.35);P(sph(.075,7),'#7fb4ff',s*.13,.14,1.36);q.put(sph(.085,9),eye,'#fff',s*.3,.24,.46,0,0,0,[.7,.8,1.15]);
      for(let i=0;i<4;i++)P(cone(.035+.02*(i==0),.13+.12*(i==0),5),ivory,s*(.2-.012*i),-.12-.05*(i==0),1.28-i*.2,Math.PI);
      // the mane, and the beard at the jaw's corner
      for(let i=0;i<9;i++){const b=.25+i*.32;out(i%3?pale:gold,V(s*Math.sin(b)*.34,Math.cos(b)*.32-.02,-.28),V(s*Math.sin(b)*.75,Math.cos(b)*.7,-1.15),.11,.75+.35*((i*3)%4)/3,4)}
    }q.pour(head,false);for(const s of[-1,1])for(let i=0;i<3;i++)spike((o,co,...r)=>q.put(o,hm,co,...r),i==1?pale:gold,V(s*.2,-.12,.1+i*.3),V(s*.45,-.8,-.7),0,.06,.45,4);for(let i=0;i<3;i++)for(const s of[-1,1])q.put(cone(.03,.12,5),hm,ivory,s*.17,.08,1.12-i*.2);q.pour(jaw,false);
    const wm=glowM(2.6,1.6,.3),barb=[-1,1].map(s=>{const b=new T.Group,cu=new T.CatmullRomCurve3([V(0,0,0),V(s*.45,.12,.25),V(s*.85,.3,-.35),V(s*.95,.15,-1.2),V(s*1.25,.35,-1.9)]);b.add(new T.Mesh(new T.TubeGeometry(cu,18,.026,5),wm));b.position.set(s*.2,.06,1.25);head.add(b);return b});
    const orb=new T.Mesh(new T.IcosahedronGeometry(.13,2),glowM(2.4,4.4,7));orb.position.set(0,-.08,1.15);head.add(orb);
    const legs=[[14,1],[14,-1],[44,1],[44,-1]].map(([i,s])=>{const l=new T.Group,w=pourer(),b=(o,co,...r)=>w.put(o,hm,co,...r);b(cap(.13,.38),HB,s*.22,-.2,-.05,0,0,s*.8);b(cap(.095,.34),'#3f86ff',s*.42,-.5,.12,-.7,0,s*.15);for(let k=0;k<4;k++)spike(b,gold,V(s*.44,-.68,.26),V((k-1.5)*.55,-.65,k==3?-1:1),0,.045,.34,5);spike(b,pale,V(s*.4,-.36,-.1),V(s*.4,.2,-1),0,.07,.5,4);w.pour(l,false);S.add(l);l.visible=false;return{l,i}});
    head.visible=false;S.add(head);head.traverse(o=>{o.frustumCulled=false});return{mesh,g,p,nn,bm,hm,head,jaw,barb,orb,legs,on:false}};
  // the way it goes: out of the cloud, around the monster, up again, and down through its chest
  const dragon={at:AT,show(sky,mid,target,side,floor){dra??=buildDragon();const f=(x,y,z)=>V(mid.x+side*x,floor+y,mid.z+z),top=sky.y-floor,A=[f(-1.6,top+.6,-1.4),f(-3.5,top-1.2,-.6),f(-3.9,2.9,1.2),f(-1.2,1.9,3.0),f(2.0,2.7,2.5),f(3.5,4.1,.1),f(1.5,5.2,-2.0),f(-1.2,top-1.6,-1.0),f(-2.3,top-1.9,1.6),f(-.9,top-2.1,3.6)],apex=A.length-1,d=target.clone().sub(A[apex]).normalize(),B=[target.clone().addScaledVector(d,-1.6),target.clone(),target.clone().addScaledVector(d,2.5).setY(floor-2)];
    const cu=new T.CatmullRomCurve3([...A,...B],false,'centripetal'),n=360,P=[],s=[0];for(let i=0;i<=n;i++){P.push(cu.getPoint(i/n));if(i)s.push(s[i-1]+P[i].distanceTo(P[i-1]))}
    // frames that do not twist, starting with the back up
    const U=[],W=[],F=[];let u=V(0,1,0);for(let i=0;i<=n;i++){const t=P[Math.min(n,i+1)].clone().sub(P[Math.max(0,i-1)]).normalize();u=u.clone().addScaledVector(t,-u.dot(t)).lerp(V(0,1,0).addScaledVector(t,-t.y),.03).normalize();F.push(t);U.push(u);W.push(V().crossVectors(u,t))}
    const of=k=>s[Math.round(k/(A.length+B.length-1)*n)];Object.assign(dra,{on:true,t:0,P,s,U,W,F,n,L1:of(apex),L2:of(apex+2),floor,fz:0,next:0});dra.L3=dra.L2+LEN+1},get live(){return !!dra&&dra.on},get head(){return dra.head.position},off(){if(dra)hideDragon()}};
  const hideDragon=()=>{dra.on=false;dra.mesh.visible=dra.head.visible=false;for(const l of dra.legs)l.l.visible=false};
  const spot={p:V(),u:V(),w:V(),f:V()};
  function along(d,x,o=spot){const s=d.s;let a=0,b=d.n;while(b-a>1){const m=a+b>>1;s[m]<=x?a=m:b=m}const k=cl((x-s[a])/(s[b]-s[a]||1));for(const[n,l]of[['p',d.P],['u',d.U],['w',d.W],['f',d.F]])o[n].lerpVectors(l[a],l[b],k);return o}
  function stepDragon(dt,t){const d=dra,u=d.t+=dt;let S0;if(u<2.15){const k=u/2.15;S0=d.L1*(1-Math.pow(1-k,1.55))}else if(u<2.62)S0=d.L1+.3*io((u-2.15)/.47);else if(u<AT){const k=(u-2.62)/(AT-2.62);S0=mixV(d.L1+.3,d.L2,k*k*(.4+.6*k))}else S0=d.L2+(u-AT)*26;if(S0-LEN>d.s[d.n]+1){hideDragon();return}
    const roar=cl((u-1.95)*5)*cl((2.95-u)*8),wave=(x,i)=>Math.sin(x*1.15-t*3.2)*.2*Math.min(1,i/14);
    let p=0;for(let i=0;i<RN;i++){const x=S0-i*LEN/(RN-1),q=along(d,cl(x,0,d.s[d.n])),v=i/(RN-1),in0=cl(x*1.5),under=cl((q.p.y-(d.floor-.5))*2),r=(.38+.14*Math.sin(Math.min(1,v*1.9)*Math.PI))*Math.pow(1-v,.55)*in0*under*(x>d.s[d.n]?0:1)+.002,off=wave(x,i);
      for(let j=0;j<SG;j++){const b=j/SG*6.2832,co=Math.cos(b),si=Math.sin(b),fin=j?1:i%2?2.1:1.25;for(const[c,n]of[['x',0],['y',1],['z',2]]){const m=q.u[c]*co+q.w[c]*si;d.nn[p+n]=m;d.p[p+n]=q.p[c]+q.w[c]*off+m*r*fin}p+=3}
      for(const l of d.legs)if(l.i===i){l.l.visible=in0>.9&&under>.9;l.l.position.copy(q.p).addScaledVector(q.w,off);l.l.up.copy(q.u);l.l.lookAt(V().copy(l.l.position).add(q.f));l.l.rotateX(Math.sin(t*6+i)*.35);l.l.scale.setScalar(1.15*(1-v*.3))}}
    d.g.attributes.position.needsUpdate=d.g.attributes.normal.needsUpdate=true;d.mesh.visible=true;d.bm.uniforms.t.value=d.hm.uniforms.t.value=t;d.bm.uniforms.k.value=d.hm.uniforms.k.value=1+.15*roar;
    const h=along(d,cl(S0+.35,0,d.s[d.n]));d.head.visible=S0<d.s[d.n]-.4&&h.p.y>d.floor-.3;d.head.position.copy(h.p);d.head.up.copy(h.u);const look=V().copy(h.p).add(h.f);if(roar>0){const q=d.P[d.n].clone().sub(h.p).normalize();look.lerp(V().copy(h.p).add(q),cl(roar))}d.head.lookAt(look);d.head.rotateY(Math.sin(t*2.6)*.12*(1-roar));d.head.scale.setScalar(1.5*cl(S0*.9));d.jaw.rotation.x=.12+.1*Math.sin(t*4)+.62*roar;d.barb.forEach((b,i)=>b.rotation.set(Math.sin(t*4+i)*.18,Math.sin(t*3+i*2)*.2,0));d.orb.scale.setScalar(Math.max(.01,roar*(1.5+.35*Math.sin(t*60))));
    lit(d.head.position,BLUE,30);if(dt>0){for(let i=0;i<6;i++){const q=along(d,cl(S0-R()*LEN,0,d.s[d.n]));emit(q.p.clone().add(V(rr(.45),rr(.45),rr(.45))),V(rr(.8),rr(.8),rr(.8)),i%3?'volt':'gold',.2,.02,.45,{soft:true})}
      if((d.next-=dt)<0){d.next=.05;const a=cl(S0-R()*LEN*.8,0,d.s[d.n]),q=along(d,a).p.clone(),w=along(d,cl(a-1.2-R()*1.5,0,d.s[d.n])).p.clone();q.y>d.floor&&w.y>d.floor&&fx.arc(q.add(V(rr(.5),.5,rr(.5))),w.add(V(rr(.6),rr(.6),.4)),{w:.1,life:.16,fork:2,wild:.35})}}}

  /* one bolt as wide as a tower */
  let pil=null;const buildPillar=()=>{const m=add(new T.PlaneGeometry(9,15,1,1).translate(0,7.5,0),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{k:{value:0},t:{value:0},w:{value:1}},vertexShader:'varying vec2 q;void main(){q=vec2(uv.x*2.-1.,uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 q;uniform float k,t,w;'+NOISE+`
    float way(float y,float s,float a){return ((ns(vec3(y*5.,s,1.))-.5)*1.5+(ns(vec3(y*17.,s,5.))-.5)*.6+(ns(vec3(y*47.,s,9.))-.5)*.22)*a*smoothstep(0.,.3,y);}
    void main(){float f=floor(t*24.),x=q.x,c=abs(x-way(q.y,f,.12)),W=w*(.075+.03*ns(vec3(q.y*12.,f,2.)));vec3 o=vec3(5.5,5.8,6.6)*smoothstep(W,W*.45,c)+vec3(.5,1.9,5.2)*exp(-max(0.,c-W*.6)*(15./(w+.15)));
     for(int i=0;i<6;i++){float s=float(i)*7.3+f*1.7,a=.3+.1*float(i),d=abs(x-way(q.y*.6,s,a)),b=.55+.45*h1(vec3(s,1.,2.));o+=(i%3==2?vec3(5.,3.2,.7):vec3(.9,2.9,5.6))*(smoothstep(.014,.002,d)*1.3+exp(-d*70.)*.35)*b;}
     o+=vec3(.4,1.5,4.)*exp(-length(vec2(x*2.2,q.y*7.))*2.)*1.5;gl_FragColor=vec4(o*k*(1.-smoothstep(.85,1.,abs(x))),1.);}`}),8);return{m,u:9}};
  const pillar={show(p,H=15){pil??=buildPillar();pil.m.scale.y=H/15;pil.m.position.copy(p);pil.u=0},get on(){return !!pil&&pil.u<1}};
  function stepPillar(dt,t){const p=pil;p.u+=dt;const u=p.u;p.m.visible=u<1;if(u>=1)return;const m=p.m.material.uniforms;m.t.value=t+3;m.w.value=u<.05?.3:1.25*Math.pow(1-u,1.6)+.05;m.k.value=(u<.05?.8:1.25)*(1-io(cl((u-.45)/.55)))*(.8+.2*Math.sin(u*90));const d=V().copy(cam.position).sub(p.m.position);p.m.rotation.y=Math.atan2(d.x,d.z);lit(V().copy(p.m.position).add(V(0,1.5,0)),BLUE,90*(1-u))}

  return{storm:{cloud,wall,lance,dragon,pillar},warm(){sky??=buildSky();ring??=made(drums,1.02,1.45);pike??=made(spear);dra??=buildDragon();pil??=buildPillar()},
    update(dt,t){if(sky&&(sky.on||sky.mesh.visible||sky.rain.visible))stepSky(dt,t);if(ring)stepWall(dt,t);if(pike)stepLance(dt,t);if(dra&&dra.on)stepDragon(dt,t);if(pil&&pil.u<1)stepPillar(dt,t)},
    clear(){cloud.off();if(ring)ring.g.visible=false;if(pike)pike.g.visible=false;if(dra)hideDragon()}}}

/* ---------------- the fight ---------------- */
function moves(X){
  const {fx,kit,room,key,FL,pile,after,at,wp,bump,hit,look,slot,around,mood}=X,K=kit.storm,mon=()=>X.mon,sideOf=h=>Math.sign(h.x-room.at.x)||1;
  const sparks=(p,n=14,k=3)=>{for(let i=0;i<n;i++)fx.emit(p.clone().add(V(rr(.25),rr(.5),rr(.25))),V(rr(k),rr(k)+1,rr(k)),i%4?'volt':'gold',.2,.02,.3+R()*.25,{soft:true,drag:2})};
  // lightning along the floor, away from p
  const floorArcs=(p,n=6,r=3.4)=>{const a0=R()*6;for(let i=0;i<n;i++){const a=a0+i/n*6.283,q=r*(.6+R()*.6);fx.arc(at(p,pile+.1),at(p,.12).add(V(Math.cos(a)*q,0,Math.sin(a)*q)),{w:.11,life:.32,fork:2,wild:.3,c:i%3==2?AMBER:VOLT})}};
  // one bolt out of the sky
  const strike=(to,w=.3,top=7.5)=>{const a=to.clone().add(V(rr(1.6),top,-1+rr(.8)));a.y=Math.min(a.y,K.cloud.y);K.cloud.flash(a,1.6);fx.arc(a,to,{w,life:.3,fork:4,wild:.2});fx.arc(a.clone().add(V(rr(.6),0,0)),to,{w:w*.35,life:.36,fork:3,wild:.34,c:AMBER});fx.lit(to,BLUE,34)};
  // turn into lightning, and be somewhere else
  const leap=(h,t,to,then)=>{after(t,()=>{const a=h.g.position.clone().add(V(0,.75,0)),b=typeof to==='function'?to():to,q=b.clone().add(V(0,.75,0));sparks(a);h.cut();h.hide=1;h.go(b,.07,'lin');fx.arc(a,q,{w:.26,life:.3,fork:4});fx.arc(a,q,{w:.09,life:.36,fork:3,wild:.4,c:AMBER});fx.lit(q,BLUE,20)});after(t+.09,()=>{h.hide=0;sparks(h.g.position.clone().add(V(0,.7,0)),9,2);then&&then()})};
  const calm=(j)=>()=>{look(j.h);j.h.play('guard')};
  return{
    hue:BLUE,dust:'volt',fail:'stab',
    attack(j,t,v){const h=j.h,home=slot(j);
      if(v%2){// the spear flies, sticks, and the sky follows it
        after(t,()=>{look(h);h.play('throw')});after(t+.4,()=>{h.lent='spear';K.lance.fly(h.tip().lerp(wp(h.chest),.6),()=>mon().chest(),.17,p=>{hit(p,.35,BLUE);mon().act('bound',1.2)})});after(t+.72,()=>h.play('call'));
        [.85,1.06,1.34].forEach((q,i)=>after(t+q,()=>{const p=mon().chest();strike(K.lance.at.clone(),i==2?.46:.26);if(i==2)strike(p,.3);hit(p,i==2?.85:.28,BLUE);floorArcs(room.at,i==2?7:3);if(i==2)fx.ring(at(room.melee,.05),3.2,BLUE)}));
        after(t+1.75,()=>{const a=K.lance.at.clone();K.lance.off();h.lent='';h.play('guard');fx.arc(a,()=>h.tip(),{w:.2,life:.25,fork:3});sparks(a,10)});return 2.1}
      // through the monster four times, then down on its head
      after(t,()=>{look(h);h.play('gather')});for(let i=0;i<8;i++)after(t+.04+i*.03,()=>{const p=wp(h.chest),q=V(rr(1),rr(1),rr(1)).normalize().multiplyScalar(1.2);fx.emit(p.clone().add(q),q.multiplyScalar(-4),'volt',.2,.02,.25,{soft:true})});
      [.75,-2.2,-.7,2.3].forEach((a,i)=>{const s=t+.34+i*.19;after(s,()=>{const p=mon().chest(),q=around(a,2.5);fx.arc(h.g.position.clone().add(V(0,.8,0)),p,{w:.2,life:.24});fx.arc(p,at(q,.8),{w:.2,life:.24})});leap(h,s,()=>at(around(a,2.5)),()=>{look(h);h.play('stab')});after(s+.06,()=>hit(mon().chest().add(V(rr(.4),rr(.4),.3)),.2,BLUE))});
      const over=()=>{const q=mon().head(),d=home.clone().sub(q).setY(0).normalize();return at(q.addScaledVector(d,1.05))};
      after(t+1.12,()=>{sparks(wp(h.chest));fx.arc(wp(h.chest),mon().head().add(V(0,4,0)),{w:.26,life:.28});h.hide=1;h.go(over,.62,'lin',Math.max(2.6,mon().head().y-FL+.9))});after(t+1.42,()=>{h.hide=0;look(h);h.play('drop')});after(t+1.72,()=>{const p=mon().head();strike(p,.42);strike(p.clone().add(V(.3,0,0)),.2);hit(p.add(V(0,.2,.2)),.95,BLUE);floorArcs(room.melee,7);fx.ring(at(room.melee,.05),3.2,BLUE);bump(.3)});
      leap(h,t+2.05,home,calm(j));return 2.4},
    // the drums swing round to the front; what they took goes back as lightning
    cover(j,t,len,lob){const h=j.h;after(t,()=>{h.look(mon().head());h.play('ward');h.lent='drums';const d=mon().head().sub(h.g.position).setY(0).normalize(),p=h.g.position.clone().addScaledVector(d,.95).add(V(0,.98,0));K.wall.show(wp(h.chest).addScaledVector(d,-.35),p,d.clone().add(V(0,.12,0)));j.wall=p.clone();j.wall.r=1.55});
      for(let q=.35;q<len+.2;q+=.32)after(t+q,()=>{K.wall.beat();j.wall&&fx.ring(at(j.wall,.06),1.7,BLUE);bump(.07)});
      after(t+len+.3,()=>{const a=j.wall||wp(h.chest);j.wall=null;K.wall.beat();h.play('point');if(!lob){for(let i=0;i<5;i++)fx.arc(K.wall.drumAt(i*2),()=>mon().head().lerp(mon().chest(),i/5),{w:.16,life:.3,fork:3,wild:.3,c:i%3==1?AMBER:VOLT});hit(mon().head(),.6,BLUE);mon().act('reel',.8)}fx.ring(a,1.8,BLUE)});after(t+len+.5,()=>{K.wall.off(()=>wp(h.chest))});after(t+len+.7,()=>{h.lent=''})},
    dodge(j,t,to){const h=j.h;leap(h,t+.06,to,calm(j))},
    counter(j,t){const h=j.h;leap(h,t,()=>{const q=mon().head(),d=slot(j).sub(q).setY(0).normalize();return at(q.addScaledVector(d,1.5))},()=>{look(h);h.play('drop')});after(t+.38,()=>{const p=mon().head();strike(p,.4);hit(p,.95,BLUE);mon().act('reel',.9);floorArcs(p,5)});leap(h,t+.95,()=>slot(j),calm(j))},
    // a thunderstorm of their own, over one monster
    gate(j){const h=j.h,c=at(room.at,6.1).add(V(0,0,-.6));look(h);h.play('call');mood.dim(.8);mood.wide(.75);after(.1,()=>{K.cloud.show(c,4.3,6);fx.arc(h.tip(),c,{w:.22,life:.3});bump(.15)});after(.75,()=>mon().act('bound',2.3));
      [.95,1.22,1.46,1.68,1.88,2.06].forEach((q,i)=>{after(q,()=>{const p=mon().chest().add(V(rr(.7),rr(.5),.2));strike(p,.24+i*.02,5.6);hit(p,.24,BLUE);floorArcs(room.at,3);bump(.14+i*.02)});after(q+.09,()=>{const a=i*2.1+.5,p=at(room.at,.1).add(V(Math.cos(a)*3,0,Math.sin(a)*2.4));strike(p,.13,5.8);fx.ring(p,1.3,BLUE);fx.chips(p,3);sparks(p,8)})});
      after(2.42,()=>{h.play('point');mood.hush(.8)});after(2.68,()=>{mood.hush(0);const p=mon().chest();for(let i=0;i<4;i++)strike(p.clone().add(V((i-1.5)*.22,0,0)),.5-i*.07,5.6);clearStop();hit(p,1.2,BLUE);mood.flash(.3);mood.shake(.8);mon().act('reel',1.1);floorArcs(room.at,9,4.4);fx.ring(at(room.at,pile+.06),6.2,BLUE);fx.ring(at(room.at,pile+.1),3.6,GOLD);fx.dust(at(room.melee),16);fx.chips(at(room.at,.6),14)});after(3.05,()=>{K.cloud.off();mood.dim(0);mood.wide(0)});after(3.3,calm(j));return 3.7;
      function clearStop(){bump(.6,.12)}},
    win(j,{blow,home}){const h=j.h,side=sideOf(home),big=j.big||(h.n=(h.n||0)+1)%2?j.big||'dragon':'bolt';
      if(big==='dragon'){const c=at(room.at,7.2).add(V(0,0,-.6)),T1=.35+K.dragon.at;h.play('call');mood.dim(.85);mood.wide(1.35);kit.circle.show(at(h.g.position,.06),1.6,[.9,2.6,4.4]);
        after(.1,()=>{K.cloud.show(c,5,7);fx.arc(h.tip(),c,{w:.26,life:.35});bump(.2)});after(.35,()=>K.dragon.show(c,room.at,mon().chest(),side,FL));after(.8,()=>mon().act('bound',2.9));for(let i=0;i<9;i++)after(.7+i*.2,()=>{const a=i*2.4;strike(at(room.at,.1).add(V(Math.cos(a)*3.6,0,Math.sin(a)*2.6)),.12,6.6);bump(.08)});
        after(2.45,()=>{const p=K.dragon.head;fx.ring(p,5,BLUE);fx.ring(p,3,GOLD);bump(.45,.05);for(let i=0;i<5;i++)fx.arc(p.clone(),p.clone().add(V(rr(3),rr(2),rr(1))),{w:.15,life:.3})});after(2.86,()=>{h.play('point');kit.circle.show(null,0)});after(T1-.2,()=>mood.slow(.4));after(T1-.02,()=>mood.slow(1));
        after(T1,()=>{const p=mon().chest();blow(p,2,BLUE,[0,0,0]);mood.shake(1);mood.flash(.6);for(let i=0;i<3;i++)strike(p,.4,6.8);floorArcs(room.at,10,5);fx.ring(at(room.at,.12),8,BLUE);fx.ring(at(room.at,.5),5,GOLD);fx.dust(at(room.at),26,1);fx.chips(at(room.at,.7),24);if(key==='bash')fx.coins(at(room.at,1.2),40)});for(let i=0;i<6;i++)after(T1+.1+i*.1,()=>{bump(.42-i*.05);floorArcs(room.at,5,4.2);sparks(at(room.at,1),10,6)});
        after(T1+.55,()=>K.cloud.off());after(T1+.9,()=>{mood.dim(0);mood.wide(0);h.play('guard')});return T1}
      // Judgement: everything that sparks runs into the spear, the room goes black, and then there is one bolt
      const T1=3.0,c=at(room.at,7.4).add(V(0,0,-.6)),tip=()=>h.tip();h.play('judge');mood.dim(.95);mood.wide(1.1);kit.circle.show(at(h.g.position,.06),1.7,[3.6,2.6,.6]);after(.1,()=>{K.cloud.show(c,4.8,7,false);bump(.2)});after(.8,()=>mon().act('bound',2.5));
      for(let i=0;i<22;i++)after(.4+i*.075,()=>{const a=i*2.4,q=2.2+R()*2;fx.arc(at(h.g.position,.08).add(V(Math.cos(a)*q,0,Math.sin(a)*q)),tip,{w:.07+i*.004,life:.16,fork:2,wild:.35,c:i%3==1?AMBER:VOLT});if(i%4==3)fx.arc(c.clone().add(V(rr(2),0,rr(1))),tip,{w:.14,life:.2,fork:3});sparks(tip(),4,2);bump(.03+i*.006)});
      after(2.12,()=>{h.play('point');fx.arc(tip,c,{w:.34,life:.3,fork:4});K.cloud.flash(c,3);kit.circle.show(null,0);bump(.35,.04)});after(2.35,()=>mood.hush(1));after(2.45,()=>{const p=mon().chest();fx.arc(c,p,{w:.035,life:.5,fork:0,wild:.12})});
      after(T1,()=>{mood.hush(0);const p=mon().chest();K.pillar.show(at(p),7.6);blow(p,2.1,BLUE,[0,0,0]);mood.shake(1.15);mood.flash(.85);floorArcs(room.at,12,5.5);fx.ring(at(room.at,.12),9,BLUE);fx.ring(at(room.at,.5),6,GOLD);fx.dust(at(room.at),30,1);fx.chips(at(room.at,.7),26);if(key==='bash')fx.coins(at(room.at,1.2),50)});
      for(let i=0;i<7;i++)after(T1+.08+i*.09,()=>{bump(.5-i*.05);floorArcs(room.at,6,4.8);sparks(at(room.at,.8),12,7)});after(T1+.6,()=>K.cloud.off());after(T1+.95,()=>{mood.dim(0);mood.wide(0);look(h);h.play('guard')});return T1},
  }}
export const storm={figure,kit,moves};
