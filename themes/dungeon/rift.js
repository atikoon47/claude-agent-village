/* The Rift Breaker: how they look and move (hero.js), the tears they open (fx.js), and the fight (fight.js).
   Half white, half black, and what shows through the seams is mint. They cut the place, not the monster:
   doors in the air, a picture sawn into strips, and at last the whole room broken like a pane of glass (glass.js). */
import * as T from 'three';
import { V, slab, cyl, sph, pourer, ground, NOISE } from './world.js';
const R=Math.random,rr=k=>(R()-.5)*2*k,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),io=x=>x*x*(3-2*x),out=x=>1-Math.pow(1-x,3);
const cap=(r,h)=>new T.CapsuleGeometry(r,h,5,12),tor=(a,b,n=22,arc=6.2832)=>new T.TorusGeometry(a,b,7,n,arc),cone=(a,h,n=5)=>new T.ConeGeometry(a,h,n),glowM=(r,g,b)=>new T.MeshBasicMaterial({color:new T.Color(r,g,b),side:T.DoubleSide});
const RIFT='#8ff7cf',CUT=[.75,2.5,1.8],INK='#14161c',COAL='#242832',WHITE='#f4f7f5',ASH='#cfd8d6',MINT='#8ff0cb',PI=Math.PI,now0={value:0};
// the two halves of anything round: s<0 is their right hand side
const half=(r,s,n=14)=>new T.SphereGeometry(r,n,n*.8|0,s<0?-PI/2:PI/2,PI),turn=(pts,s,n=12)=>new T.LatheGeometry(pts.map(a=>new T.Vector2(...a)),n,s>0?0:PI,PI);
const plate=(pts,d=.012)=>{const s=new T.Shape;pts.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return new T.ExtrudeGeometry(s,{depth:d,bevelThickness:.006,bevelSize:.006,bevelSegments:1})},rim=(pts,z)=>{const s=new T.Shape,h=new T.Path;pts.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();const cx=pts.reduce((a,p)=>a+p[0],0)/pts.length,cy=pts.reduce((a,p)=>a+p[1],0)/pts.length;pts.map(([x,y])=>{const dx=x-cx,dy=y-cy,l=Math.hypot(dx,dy)||1,k=Math.max(.3,1-.017/l);return[cx+dx*k,cy+dy*k]}).forEach(([x,y],i)=>i?h.lineTo(x,y):h.moveTo(x,y));s.holes.push(h);return new T.ShapeGeometry(s).translate(0,0,z)};
// the sword is in five pieces that do not touch
const BL=[[[-.055,0],[.07,0],[.075,.2],[-.055,.3]],[[-.055,.35],[.076,.25],[.082,.52],[-.055,.57]],[[-.055,.62],[.083,.57],[.09,.78],[-.055,.9]],[[-.055,.95],[.092,.83],[.1,1.08],[-.055,1.14]],[[-.055,1.19],[.1,1.13],[.108,1.24],[-.05,1.5]]];

/* ---------------- the figure ---------------- */
const Z={bx:0,by:0,bz:0,hx:0,hy:0,rx:0,ry:0,rz:-.12,re:0,rw:0,rv:0,lx:0,ly:0,lz:.12,le:0,ll:0,lk:0,rl:0,rk:0,f:0,up:0,sq:1};
// at ease, the sword low beside them, two fingers of the other hand up
const RG={...Z,bx:.02,by:-.28,hy:.24,hx:-.02,rx:.1,ry:-.62,re:-.25,rw:1.05,lx:-.5,ly:.2,le:-1.75,ll:-.3,lk:.25,rl:.32,rk:.28};
const c=(dur,keys,o={})=>({dur,keys,...o});
const clips={
  guard:c(1,[[0,RG]],{breathe:1}),
  stance:c(1.4,[[0,RG],[.3,{bx:.42,by:-.75,hy:.6,rx:-.5,ry:-1.1,re:-.7,rw:1.3,lx:-1.35,ly:.1,le:-.25,ll:-.95,lk:1.05,rl:.4,rk:.95,sq:.96},'io'],[1.4,{bx:.46}]],{tremble:1}),
  s1:c(.4,[[0,{...RG,by:-1.0,rx:-1.5,ry:-1.75,re:-.3,rw:1.2,bx:.2,lx:-.5,le:-.8,ll:-.6,lk:.6,rl:.4,rk:.3}],[.12,{by:.9,rx:-1.25,ry:.9,re:-.03,rw:1.5,bx:.38,ll:-1.0,lk:.85,rl:.7,rk:.25},'in'],[.4,{by:1.1,ry:1.2},'out']],{trail:[.02,.15]}),
  s2:c(.4,[[0,{...RG,by:1.0,rx:-.7,ry:1.2,re:-.3,rw:1.5,bx:.35,lx:.2,le:-.6,ll:.3,lk:.4,rl:-.8,rk:.8}],[.12,{by:-.95,rx:-2.1,ry:-1.15,re:-.03,rw:1.45,bx:.05,ll:.5,rl:-.95},'in'],[.4,{by:-1.15,ry:-1.45},'out']],{trail:[.02,.15]}),
  drop:c(.7,[[0,{...RG,bx:-.35,rx:-3.0,ry:.05,re:-.5,rw:.5,lx:-2.7,ly:-.2,le:-.5,ll:-1.0,lk:1.5,rl:.1,rk:1.3,hx:.2}],[.1,{bx:-.45}],[.2,{bx:.9,rx:-.95,re:0,rw:1.45,lx:-.8,le:-.1,ll:-1.1,lk:1.2,rl:.5,rk:.8,hx:-.45,sq:.93},'in'],[.4,{sq:1}],[.7,{}]],{trail:[.1,.24]}),
  // the sword goes into a door in front of them, up to the hilt
  plunge:c(1.6,[[0,{...RG,by:-.95,rx:-.9,ry:-.6,re:-1.6,rw:.95,lx:-.9,le:-.7}],[.12,{by:.6,bx:.4,rx:-1.5,ry:.1,re:-.02,rw:1.5,lx:.5,le:-.5,ll:-1.1,lk:.9,rl:.8,rk:.2},'in'],[1.6,{by:.68,bx:.44}]],{tremble:1}),
  ward:c(.35,[[0,RG],[.16,{bx:.16,by:.35,hy:-.25,rx:.3,ry:-.8,re:-.3,rw:.8,lx:-1.55,ly:-.05,le:-.03,ll:-.8,lk:.85,rl:.6,rk:.5},'out']],{tremble:1}),
  // the point of the sword touches the air, lightly
  tap:c(1.6,[[0,RG],[.3,{bx:-.05,by:.15,hy:0,hx:-.12,rx:-1.35,ry:.05,re:-.35,rw:1.45,lx:.25,ly:.2,le:-1.4,ll:-.4,lk:.35,rl:.35,rk:.3},'io'],[.36,{rx:-1.42,re:-.12}],[.46,{re:-.3}],[.7,{re:-.3}],[.76,{re:-.1}],[.86,{re:-.3}],[1.6,{}]]),
  brk:c(.6,[[0,{...RG,bx:-.25,by:-.9,rx:-2.7,ry:-.9,re:-.5,rw:.8,lx:-1.2,le:-.4,ll:-.6,lk:.5,rl:.4,rk:.4}],[.08,{by:-1.0}],[.17,{bx:.7,by:.75,rx:-1.0,ry:.6,re:0,rw:1.5,lx:.6,le:-.3,ll:-1.15,lk:1.0,rl:.75,rk:.3,sq:.95},'in'],[.6,{sq:1}]],{trail:[.06,.2]}),
  // back to it, one arm up: a snap of the fingers and the place is whole again
  snap:c(1.4,[[0,{...RG,by:.1,hy:.05}],[.28,{lx:-2.75,ly:.25,le:-.35,bx:-.1,hx:-.12,rx:.25,ry:-.5,re:-.1,rw:1.2},'out'],[.4,{le:-.6}],[.46,{le:-.15,lx:-2.9},'in'],[1.4,{}]]),
  brace:c(.4,[[0,RG],[.25,{bx:.45,by:0,rx:-1.4,ry:.35,re:-1.0,lx:-1.5,ly:-.35,le:-1.1,ll:-.8,lk:.9,rl:.6,rk:.7,hx:.2},'out']],{tremble:1}),
};
// the cloak is a hole: the same dark that is behind every tear, whichever way they turn
const hole=color=>new T.ShaderMaterial({side:T.DoubleSide,uniforms:{c:{value:new T.Color(color)},t:now0},vertexShader:'varying vec2 w;varying vec3 n;varying vec4 s;void main(){w=uv;n=normalize(normalMatrix*normal);s=gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 w;varying vec3 n;varying vec4 s;uniform vec3 c;uniform float t;'+NOISE+`void main(){vec2 q=s.xy/s.w*vec2(1.7,1.);float d=s.w*.09;vec3 o=vec3(.006,.012,.014);o+=vec3(.02,.16,.11)*ns(vec3(q*3.,t*.15));vec2 g=q/d*.42;vec2 f=abs(fract(g+vec2(t*.02,t*.05))-.5);o+=vec3(.05,.55,.38)*smoothstep(.47,.5,max(f.x,f.y))*.5;vec2 k=floor(q*46.),p=fract(q*46.)-.5;o+=vec3(1.6,2.2,2.)*step(.93,h1(vec3(k,2.)))*smoothstep(.22,.05,length(p));
    float e=min(min(w.x,1.-w.x)*1.3,w.y),z=abs(fract(w.x*4.+.2)-.5)*.16+abs(fract(w.y*5.)-.5)*.07;float a=e-z*.75;o=mix(vec3(.93,.97,.95)*(.4+.55*abs(n.z)),o,smoothstep(.015,.03,a));o+=mix(vec3(.4,2.,1.4),c*1.6,.35)*smoothstep(.035,.0,abs(a-.03))*.8;gl_FragColor=vec4(o,1.);}`});
const figure={
  clips,skin:WHITE,tall:.2,light:true,tip:1.6,base:.35,trail:[[.35,1.5,1.0],[.35,1.5,1.0]],
  cape:color=>({color,wide:.56,mat:hole}),
  head(p){// a mask in two halves, and hair the other way round
    for(const s of[-1,1]){const A=s<0?INK:WHITE,B=s<0?WHITE:INK;p(half(.285,s),A,0,.25,.035);p(half(.314,s,16),B,0,.325,-.06);
      for(const[x,y,z,a,r,h]of[[.06,.52,.2,-.35,.075,.24],[.16,.48,.17,-.75,.08,.26],[.25,.4,.1,-1.15,.075,.24]])p(cone(r,h,5),B,s*x,y,z,.9,0,s*a,[1,1,.7]);
      for(const[x,y,z,rx,rz,h]of[[.1,.6,-.12,-.5,-.35,.34],[.22,.5,-.16,-.8,-.9,.34],[.13,.42,-.32,-1.7,-.4,.36],[.26,.28,-.2,-1.9,-1.1,.3]])p(cone(.095,h,5),B,s*x,y,z,rx,0,s*rz);
      p(slab(.1,.022,.02,.006),B,s*.108,.35,.282,0,0,s*.22)}
    p(slab(.07,.012,.018,.004),COAL,-.0,.145,.283)},
  body(p,m,color){const pr=[[.01,.0],[.2,.03],[.225,.2],[.205,.38],[.13,.49],[.01,.5]];for(const s of[-1,1]){const A=s<0?WHITE:INK,B=s<0?INK:WHITE;p(turn(pr,s),A);
      // a high collar, and lapels of the other colour
      p(plate([[.0,.0],[.17,.05],[.22,.34],[.05,.2]]),A,s*.05,.36,.06,-.25,s*.6,0,[s,1,1]);p(slab(.075,.36,.03,.008),B,s*.085,.31,.205,-.05,s*.2,s*.3);
      m(slab(.2,.075,.24,.02),s<0?ASH:COAL,s*.31,.475,0,0,0,s*-.28);m(cone(.06,.26,4),s<0?ASH:COAL,s*.42,.55,-.02,0,0,s*-.75)}
    p(cyl(.235,.24,.06,16),color,0,.08,0);m(slab(.09,.075,.03,.01),'#dfe8e4',0,.08,.235)},
  // coat tails: pieces of both colours, no two the same length
  skirt(p){for(let i=0;i<12;i++){const a=i/12*6.283+.26,w=.42+.07*(i*7%4)/3,k=i%2;p(plate([[-.085,0],[.085,0],[.115,-w],[.02,-w-.075],[-.11,-w+.04]],.014),k?INK:WHITE,Math.sin(a)*.225,.07,Math.cos(a)*.225,-.36,a,0)}p(turn([[.21,.05],[.3,-.3]],-1),COAL);p(turn([[.21,.05],[.3,-.3]],1),COAL)},
  arm(p,_,color,side){const s=side??1;p(cap(.09,.13),s<0?INK:WHITE,0,-.1,0)},
  fore(p,m,color,side){const s=side??1;p(cyl(.084,.115,.2,10),s<0?INK:WHITE,0,-.09,0);p(tor(.11,.018,16),s<0?WHITE:INK,0,-.18,0,1.57)},
  hand(p,_,color,side){p(sph(.076,10),(side??1)<0?WHITE:INK,0,-.03,0)},
  thigh(p,_,color,side){p(cap(.1,.14),(side??1)<0?WHITE:INK,0,-.12,0)},
  shin(p,_,color,side){const s=side??1;p(cyl(.095,.078,.24,10),s<0?INK:WHITE,0,-.12,0);p(tor(.094,.016,14),s<0?WHITE:INK,0,-.02,0,1.57)},
  foot(p,_,color,side){p(slab(.16,.09,.27,.03),(side??1)<0?INK:WHITE,0,-.025,.05)},
  held(p,m){p(cyl(.026,.026,.34,8),INK,0,0,-.09,1.57);for(let i=0;i<4;i++)p(tor(.027,.009,8),WHITE,0,0,-.21+i*.075);m(new T.OctahedronGeometry(.045),'#dfe8e4',0,0,-.28);m(plate([[-.12,-.02],[.0,-.04],[.14,-.01],[.02,.045]],.03),'#dfe8e4',0,.015,.09,1.57)},
  extra({neck,spine,held,dress,o}){
    const hot=glowM(.45,2.6,1.8),seam=glowM(.3,1.9,1.3),q=pourer(),lit=(to,m,f)=>{f((g,...a)=>q.put(g,m,'#fff',...a));q.pour(to,false)};
    // one straight eye, one crossed out; the line where the two halves meet
    lit(neck,hot,p=>{p(slab(.032,.095,.012,.004),.108,.262,.292,0,.25);for(const k of[-1,1])p(slab(.026,.11,.012,.004),-.108,.262,.292,0,-.25,k*.75)});
    lit(neck,seam,p=>{for(const[x,y,r]of[[.006,.44,.25],[-.006,.36,-.3],[.006,.2,.3]])p(slab(.011,.1,.01,.003),x,y,y>.4?.262:y>.3?.305:.308,y>.4?-.6:0,0,r)});lit(spine,seam,p=>{for(let i=0;i<5;i++)p(slab(.014,.095,.012,.003),(i%2?.012:-.012),.44-i*.075,.17+.012*Math.min(i,3)+(i==0?-.02:0),0,0,i%2?.4:-.4)});
    const bits=BL.map((pts,i)=>{const g=new T.Group;held.add(g);dress(g,(p,m)=>p(plate(pts,.012),i%2?INK:WHITE,0,.008,.14,1.5708));lit(g,hot,p=>{p(rim(pts,0),0,.017,.14,1.5708);p(rim(pts,0),0,-.013,.14,1.5708)});return g});
    // a broken ring behind the head
    const ring=new T.Group,sh=[];ring.position.set(0,.36,-.36);ring.rotation.x=-.12;neck.add(ring);for(let i=0;i<8;i++){const g=new T.Group,a=i*.785,l=.2+.09*(i*5%3)/2,pts=[[-.075,-.02],[.05,-.06],[.085,l*.55],[-.01,l]];g.rotation.z=-a;ring.add(g);dress(g,p=>p(plate(pts,.014),i%2?INK:WHITE,0,0,0));lit(g,seam,p=>{p(rim(pts,.021));p(rim(pts,-.008))});sh.push({g,a,i})}
    let k=0,next=1;const P=V();
    return(dt,now,fx,name)=>{now0.value=now;const busy=/stance|plunge|ward|tap|brk|snap/.test(name),b=(busy?1.35:1)+.18*Math.sin(now*2.9);k+=((busy?1:0)-k)*(1-Math.exp(-dt*7));hot.color.setRGB(.45*b,2.6*b,1.8*b);seam.color.setRGB(.3*b,1.9*b,1.3*b);ring.visible=!o.wrap;ring.rotation.z=now*(.22)+k*.6;
      for(const s of sh){const r=.5+.13*k+.03*Math.sin(now*1.7+s.i*1.9);s.g.position.set(Math.sin(s.a)*r,Math.cos(s.a)*r,.05*Math.sin(now*1.3+s.i*2.4));s.g.rotation.y=.35*Math.sin(now*.9+s.i)}
      bits.forEach((g,i)=>g.position.set(Math.sin(now*2.3+i*1.7)*.006*(1+k*2),Math.sin(now*1.9+i*2.1)*.005*(1+k*2),i*.012*(1+k*1.6)));
      if(fx&&fx.shard&&dt>0&&o.hide<.5&&!o.wrap&&(next-=dt)<0){next=.35+R()*.6;neck.getWorldPosition(P);fx.shard(P.add(V(rr(.6),.3+rr(.5),rr(.4))),V(rr(.2),.35+R()*.3,rr(.2)),{life:1.3,g:-.1,s:.07,drag:.4})}}},
};

/* ---------------- tears in the air, and what comes out of them ---------------- */
// splinters of glass: one pool for all the rooms
function makeShards(S,fx){
  const N=420,g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute([-.35,-.5,0,.4,-.3,.04,.05,.6,0],3));const m=new T.InstancedMesh(g,new T.MeshBasicMaterial({color:'#ffffff',side:T.DoubleSide}),N),l=[],O=new T.Object3D,C=new T.Color;m.frustumCulled=false;m.count=0;for(let i=0;i<N;i++)m.setColorAt(i,C);S.add(m);fx.shared.push(m);
  const TINT=[[1.05,1.15,1.1],[.35,1.9,1.3],[.03,.04,.05],[.75,.85,.82]];
  fx.shard=(p,v,{life=1.2,s=.16,g=5,drag=.8}={})=>{const o={p:p.clone(),v:v.clone(),life:life*(.7+R()*.6),t:0,s:s*(.5+R()),g,drag,r:V(R()*6,R()*6,R()*6),w:V(rr(9),rr(9),rr(9)),c:TINT[R()*4|0],ck:fx.clock};if(l.length<N)l.push(o);else l[R()*N|0]=o};
  return()=>{if(!l.length&&!m.count)return;for(let i=l.length;i--;)if(l[i].t>=l[i].life)l[i]=l[l.length-1],l.pop();
    l.forEach((o,i)=>{const dt=o.ck.dt*(1-.97*(o.ck.still||0));o.t+=dt;o.v.multiplyScalar(Math.max(0,1-o.drag*dt));o.v.y-=o.g*dt;o.p.addScaledVector(o.v,dt);const f=ground(o.p.x,o.p.z)+.03;if(o.p.y<f&&o.p.y>f-1){o.p.y=f;o.v.y*=-.35;o.v.x*=.7;o.v.z*=.7}o.r.addScaledVector(o.w,dt);O.position.copy(o.p);O.rotation.set(o.r.x,o.r.y,o.r.z);O.scale.setScalar(o.s*cl((o.life-o.t)*4));O.updateMatrix();m.setMatrixAt(i,O.matrix);m.setColorAt(i,C.setRGB(...o.c))});m.count=l.length;m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true}}
function kit(S,cam,fx){
  if(!fx.shard)fx.extra.push(makeShards(S,fx));
  /* a tear: open edges, white hot, and the dark inside */
  const tears=[],quad=new T.PlaneGeometry(2,2),tearM=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{k:{value:0},t:now0,sd:{value:0},r:{value:.4}},vertexShader:'varying vec2 q;varying vec4 s;void main(){q=(uv*2.-1.)*1.35;s=gl_Position=projectionMatrix*modelViewMatrix*vec4(position*1.35,1.);}',
    fragmentShader:'varying vec2 q;varying vec4 s;uniform float k,t,sd,r;'+NOISE+`float saw(float y,float a){float i=floor(y),f=fract(y);return mix(h1(vec3(i,a,1.)),h1(vec3(i+1.,a,1.)),f);}
    void main(){float y=q.y,b=max(0.,1.-pow(abs(y),1.5)),L=saw(y*5.+sd,2.+sd),W=saw(y*5.5+sd,7.+sd),w=k*b*(q.x<0.?.55+.75*L:.55+.75*W)*.82,d=(abs(q.x)-w)*r,e=step(abs(y),1.)*smoothstep(0.,.06,k);
     vec2 p=s.xy/s.w*vec2(1.7,1.);vec3 c=vec3(.003,.008,.009)+vec3(.015,.13,.09)*ns(vec3(p*4.,t*.4+sd));vec2 g=abs(fract(p*5.+vec2(0.,t*.25))-.5);c+=vec3(.04,.5,.34)*smoothstep(.46,.5,max(g.x,g.y))*.55;vec2 h=floor(p*34.),f=fract(p*34.)-.5;c+=vec3(1.5,2.1,1.9)*step(.94,h1(vec3(h,3.)))*smoothstep(.25,.05,length(f));
     float in0=smoothstep(.006,-.006,d)*e,ed=smoothstep(.028,.006,abs(d))*e,gl=exp(-max(0.,d)*9.)*e*(1.-smoothstep(.75,1.3,length(q)));
     float ck=smoothstep(.02,.004,abs(q.y-(.45+.2*L)*sign(q.x)*(q.x*.9)+saw(q.x*6.,sd)*.12-.06-.3*sign(q.x)))*smoothstep(1.1,.2,abs(q.x))*step(w,abs(q.x))*k*e;
     vec3 o=c*in0+vec3(.12,1.15,.8)*gl*.55*(1.-in0)+vec3(3.2,4.4,4.)*ed+vec3(1.4,3.4,2.6)*ck*.7;gl_FragColor=vec4(o,max(in0,ed*.9));}`,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor});
  // n: which way it faces; without it, towards whoever looks
  const tear=(p,o={})=>{let q=tears.find(q=>!q.on);if(!q){if(tears.length>15)return{off(){}};q={m:new T.Mesh(quad,tearM())};q.m.frustumCulled=false;q.m.renderOrder=4;q.m.visible=false;S.add(q.m);tears.push(q)}const{w=.6,h=1,life=.6,tilt=0,n=null}=o;Object.assign(q,{on:true,t:0,life,w,h,tilt,n:n&&n.clone(),end:0});q.m.position.copy(p);q.m.scale.set(w,h,1);const u=q.m.material.uniforms;u.sd.value=(R()*40)|0;u.r.value=w;u.k.value=0;for(let i=0;i<5+w*5;i++)fx.shard(p.clone().add(V(rr(w*.4),rr(h*.8),rr(.1))),V(rr(2.2),.6+rr(1.8),rr(1.6)+.6),{life:.8,s:.11});fx.lit(p,RIFT,14);const id=q.id=R();return{off(){if(q.id===id)q.life=Math.min(q.life,q.t)},p:q.m.position}};
  function stepTear(q,dt){q.t+=dt;const a=cl(q.t/.13),z=cl((q.t-q.life)/.16),k=(a<1?out(a)*(1+.35*Math.sin(a*PI)):1+.05*Math.sin(q.t*13))*(1-io(z));q.m.material.uniforms.k.value=k;if(q.n)q.m.lookAt(V().copy(q.m.position).add(q.n));else q.m.quaternion.copy(cam.quaternion);q.m.rotateZ(q.tilt);q.m.visible=true;if(z>=1){q.on=false;q.m.visible=false}}
  /* a blade of glass that comes out of a tear and goes back */
  const blades=[],bg=(()=>{const g=new T.OctahedronGeometry(1,0).toNonIndexed(),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);p.setXYZ(i,x*.17,y*.055,z>0?z*1.05:z*.3-.0)}g.computeVertexNormals();return g})(),bm=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:'varying vec3 n,w,l;void main(){l=position;n=normalize(mat3(modelMatrix)*normal);vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:'varying vec3 n,w,l;void main(){float a=dot(normalize(n),normalize(vec3(.3,.8,.5)));vec3 c=a>.0?vec3(1.25,1.4,1.34):vec3(.02,.03,.035);c+=vec3(.3,2.2,1.5)*smoothstep(.05,.0,abs(l.x))*.7+vec3(.5,2.8,2.)*smoothstep(.55,1.05,l.z)*.8;gl_FragColor=vec4(c,1.);}'});
  const blade=(from,to,o={})=>{let q=blades.find(q=>!q.on);if(!q){if(blades.length>11)return;q={m:new T.Mesh(bg,bm)};q.m.frustumCulled=false;q.m.visible=false;S.add(q.m);blades.push(q)}Object.assign(q,{on:true,t:0,a:from.clone(),to,L:o.L||1.6,s:o.s||1,hold:o.hold||.22,done:o.done})};
  function stepBlade(q,dt){q.t+=dt;const d=q.to().clone().sub(q.a),D=d.length();d.divideScalar(D||1);const k=q.t<.07?q.t/.07:q.t<.07+q.hold?1:1-(q.t-.07-q.hold)/.12;if(k<=0&&q.t>.1){q.on=false;q.m.visible=false;return}const e=cl(k),L=Math.min(q.L,D*.62);q.m.visible=true;q.m.position.copy(q.a).addScaledVector(d,L*.25*e);q.m.lookAt(V().copy(q.m.position).add(d));q.m.scale.set(q.s*1.5,q.s*1.5,Math.max(.01,L*.95*e));if(q.t>=.07&&q.done){const f=q.done;q.done=null;f(q.a.clone().addScaledVector(d,Math.max(0,D-.15)))}}
  return{rift:{tear,blade},warm(){while(tears.length<14){tear(V(0,-50,0));const q=tears[tears.length-1];if(tears.every(x=>x.on)&&tears.length>=14)break}for(const q of tears){q.on=false;q.m.visible=false}while(blades.length<10)blade(V(),()=>V(0,0,1));for(const q of blades){q.on=false;q.m.visible=false}},
    update(dt){for(const q of tears)if(q.on)stepTear(q,dt);for(const q of blades)if(q.on)stepBlade(q,dt)},
    clear(){for(const q of[...tears,...blades]){q.on=false;q.m.visible=false}}}}

/* ---------------- the fight ---------------- */
function moves(X){
  const {fx,kit,room,key,FL,pile,after,at,wp,bump,hit,look,slot,around,mood}=X,K=kit.rift,mon=()=>X.mon,sideOf=h=>Math.sign(h.x-room.at.x)||1,G=[.3,1.15,.85];
  const burst=(p,n=16,v=4,o={})=>{for(let i=0;i<n;i++)fx.shard(p.clone().add(V(rr(.25),rr(.4),rr(.25))),V(rr(1),rr(1)+.3,rr(1)).normalize().multiplyScalar(v*(.3+R()*.9)),{life:1.1,...o})};
  const door=(p,o={})=>K.tear(at(p,.95),{w:.62,h:1.12,life:.42,...o});
  // through one door and out of another
  const step=(h,t,to,then)=>{after(t,()=>door(h.g.position));after(t+.1,()=>{h.cut();h.ghost(G,.3);h.hide=1;const q=typeof to==='function'?to():to;door(q);h.go(q,.05,'lin')});after(t+.2,()=>{h.hide=0;then&&then()})};
  const calm=j=>()=>{look(j.h);j.h.play('guard')};
  // out of a door at this angle, one cut, and gone again
  const pass=(h,s,a,r,clip,tilt,power,stay)=>{after(s,()=>door(at(around(a,r))));after(s+.07,()=>{h.cut();h.go(at(around(a,r)),.01,'lin')});after(s+.1,()=>{h.hide=0;look(h);h.play(clip);h.ghost(G,.35)});after(s+.21,()=>{const p=mon().chest().add(V(rr(.3),rr(.3),.3));hit(p,power,RIFT);kit.cut(p,3.6,tilt,CUT);burst(p,10,4)});if(!stay)after(s+.33,()=>{h.ghost(G,.3);h.hide=1})};
  return{
    hue:RIFT,dust:'rift',fail:'s1',
    attack(j,t,v){const h=j.h,home=slot(j);
      if(v%2){// the sword goes in here and comes out there, five times
        after(t,()=>{look(h);h.play('plunge')});after(t+.04,()=>{const d=mon().chest().sub(h.g.position).setY(0).normalize();K.tear(at(h.g.position,.9).addScaledVector(d,.72),{w:.5,h:.85,life:1.3,tilt:.5})});
        for(let i=0;i<6;i++){const big=i===5,s=t+.26+i*.13+(big?.16:0);after(s,()=>{const c=mon().chest(),a=[.5,3.6,1.7,5.2,-.4,0][i],p=big?mon().head().add(V(.2,1.7,.3)):c.clone().add(V(Math.cos(a)*2.1,.5+(i%3)*.55,.4+Math.abs(Math.sin(a))*1.1));K.tear(p,{w:big?.75:.42,h:big?1.15:.7,life:big?.6:.5,tilt:a});K.blade(p,()=>big?mon().head():mon().chest(),{L:big?2.6:2.1,s:big?2.4:1.8,hold:big?.32:.26,done:q=>{hit(q,big?.8:.2,RIFT);burst(q,big?30:9,big?5.5:3.6);if(big){mon().act('reel',.8);fx.ring(at(room.melee,.05),3.2,RIFT);kit.cut(q,4.6,1.5,CUT)}}})})}
        after(t+1.6,calm(j));return 1.9}
      // three doors round the monster, and one over its head
      after(t,()=>{look(h);h.play('stance')});after(t+.16,()=>door(h.g.position));after(t+.28,()=>{h.ghost(G,.3);h.hide=1});
      pass(h,t+.34,.75,2.4,'s1',.5,.28);pass(h,t+.68,-1.9,2.7,'s2',-.6,.28);pass(h,t+1.02,-.7,2.4,'s1',.1,.32);
      const over=()=>{const q=mon().head(),d=home.clone().sub(q).setY(0).normalize();return at(q.addScaledVector(d,1.0))};
      after(t+1.38,()=>{const q=mon().head().add(V(0,1.6,.2));K.tear(q,{w:1.1,h:.5,life:.4});h.cut();h.go(over(),.42,'lin',Math.max(2.4,mon().head().y-FL+.8))});after(t+1.56,()=>{h.hide=0;look(h);h.play('drop')});after(t+1.77,()=>{const p=mon().head();hit(p,.9,RIFT);kit.cut(p,5,1.45,CUT);burst(p,34,5.5);fx.ring(at(room.melee,.05),3.2,RIFT);mon().act('reel',.8)});
      step(h,t+2.15,home,calm(j));return 2.5},
    // a door in front that swallows what comes, and one over the monster that gives it back
    cover(j,t,len,lob){const h=j.h;let D,w;after(t,()=>{h.look(mon().head());h.play('ward');const d=mon().head().sub(h.g.position).setY(0).normalize(),p=h.g.position.clone().addScaledVector(d,.95).add(V(0,1.0,0));D=K.tear(p,{w:1.05,h:1.35,life:99,n:d.clone().multiplyScalar(.75).add(V(0,.12,1)).normalize()});w=j.wall=p.clone();w.r=1.3;w.eat=true});
      for(let q=.4;q<len+.2;q+=.26)after(t+q,()=>{if(!j.wall)return;fx.lit(j.wall,RIFT,16);for(let i=0;i<4;i++){const a=R()*6.28,v=V(Math.cos(a)*1.1,Math.sin(a)*1.3,.1);fx.emit(j.wall.clone().add(v),v.multiplyScalar(-2.6),'rift',.14,.02,.36,{soft:true})}bump(.05)});
      after(t+len+.25,()=>{const ate=w&&w.ate;j.wall=null;D&&D.off();if(lob||!ate){h.play('s1');if(!lob){const p=mon().head();kit.cut(p,3.6,.4,CUT);hit(p,.5,RIFT)}return}h.play('snap');const kind=ate==='paper'?'spook':ate,q=mon().head().add(V(.1,1.65,.5));K.tear(q,{w:.85,h:1.2,life:.8,tilt:1.35});
        for(let i=0;i<16;i++)after(.12+i*.035,()=>{const p=mon().head(),d=p.clone().sub(q).normalize();for(let k=0;k<9;k++)fx.emit(q.clone().add(V(rr(.4),rr(.1),rr(.2))),d.clone().multiplyScalar(6+R()*5).add(V(rr(1.8),0,rr(1.6))),kind,.3,.75+R()*.5,.42+R()*.25,{drag:1,hot:.55});if(i%5===2){hit(p,.2,RIFT);bump(.12)}});after(.72,()=>{const p=mon().head();hit(p,.45,RIFT);mon().act('reel',.8);burst(p,16,4.5)})});after(t+len+1.05,calm(j))},
    dodge(j,t,to){step(j.h,t-.04,to,calm(j))},
    counter(j,t){const h=j.h;step(h,t,()=>{const q=mon().head(),d=slot(j).sub(q).setY(0).normalize();return at(q.addScaledVector(d,1.5))},()=>{look(h);h.play('drop')});after(t+.4,()=>{const p=mon().head();hit(p,.95,RIFT);kit.cut(p,4.8,1.3,CUT);mon().act('reel',.9);burst(p,28,5)});step(h,t+.95,()=>slot(j),calm(j))},
    // the picture itself is cut: strips slide apart, three times, three ways, and jump back
    gate(j){const h=j.h,home=slot(j);look(h);h.play('stance');mood.dim(.55);mood.wide(.5);after(.3,()=>{door(h.g.position)});after(.42,()=>{h.ghost(G,.4);h.hide=1;mon().act('bound',2.6)});
      [[.55,.75,.12,'s1'],[1.2,-.8,1.25,'s2'],[1.85,.3,-.62,'s1']].forEach(([s,a,tilt,clip],i)=>{const c=()=>mon().chest().lerp(mon().head(),.4);after(s-.1,()=>door(at(around(a,2.7))));after(s-.03,()=>{h.cut();h.go(at(around(a,2.7)),.01,'lin')});after(s,()=>{h.hide=0;look(h);h.play(clip);h.ghost(G,.4)});
        after(s+.09,()=>{const p=c();mood.still(1);mood.slice(p,1+.15*i,tilt);bump(.16);for(let k=-1;k<2;k++)kit.cut(p.clone().add(V(-Math.sin(tilt)*k*.95,Math.cos(tilt)*k*.95,.3)),6,tilt,[.3,1.3,.95])});after(s+.26,()=>{h.ghost(G,.3);h.hide=1});
        after(s+.45,()=>{mood.slice(null,0);mood.still(0);const p=c();hit(p,.36+.1*i,RIFT);burst(p,20,5);bump(.24+.06*i,.03)})});
      after(2.42,()=>{h.cut();h.go(home,.01,'lin');door(home)});after(2.55,()=>{h.hide=0;look(h);h.play('snap')});after(2.62,()=>{mood.still(1);const p=mon().chest().lerp(mon().head(),.4);mood.slice(p,1.7,.12);bump(.12)});
      for(let i=0;i<6;i++)after(2.5+i*.03,()=>{const c=mon().chest(),a=i*1.05+.3,p=c.clone().add(V(Math.cos(a)*2.3,.5+Math.sin(a)*1.7,.7));K.tear(p,{w:.42,h:.75,life:.75,tilt:a+1.57});after(.42,()=>K.blade(p,()=>mon().chest(),{L:2.3,s:1.8,hold:.22}))});
      after(3.0,()=>{mood.slice(null,0);mood.still(0);const p=mon().chest();hit(p,1.2,RIFT);bump(.65,.12);mood.flash(.3);mon().act('reel',1);burst(p,80,8,{life:1.7});for(const a of[.12,1.25,-.62])kit.cut(p,6,a,CUT);fx.ring(at(room.at,pile+.06),5.6,RIFT);fx.dust(at(room.melee),12)});
      after(3.3,()=>{mood.dim(0);mood.wide(0)});after(3.7,calm(j));return 3.9},
    // A light tap on the air. It cracks; the room falls out of the picture; what is left is dark, and the two of them. Then it is put back.
    win(j,{blow,home}){const h=j.h,T1=4.0,c=()=>mon().chest().lerp(mon().head(),.35);let p0;h.play('tap');mood.dim(.35);mood.wide(.75);
      [[.36,.3],[.76,.85],[1.16,3.6]].forEach(([s,r],i)=>after(s,()=>{if(!i)p0=c();mood.crack(i?null:p0,r);bump(.16+.12*i,i>1?.05:0);const p=h.tip();fx.impact(p,.12+.08*i,RIFT);fx.ring(at(h.g.position,.05),1.4+i*.7,RIFT);burst(p,6+i*6,2.6)}));
      after(1.2,()=>{mood.still(1);mood.hush(.3)});after(1.55,()=>h.play('brk'));after(1.68,()=>{mood.hush(0);mood.dim(0);mood.shatter();mood.shake(.9);mood.flash(.2);h.ghost(G,.6)});
      // in the dark: everywhere at once
      [[2.0,.8,'s1',.45],[2.2,-1.7,'s2',-.5],[2.4,-.75,'s1',.05],[2.6,1.75,'s2',1.0],[2.8,.1,'s1',-.9]].forEach(([s,a,clip,tilt],i)=>{after(s-.03,()=>{h.ghost(G,.45);h.cut();h.go(at(around(a,2.7)),.01,'lin');door(at(around(a,2.7)),{life:.3})});after(s,()=>{look(h);h.play(clip)});after(s+.06,()=>{const p=c();kit.cut(p,7.6,tilt,[1,2.7,2.1]);kit.cut(p.clone().add(V(rr(.6),rr(.6),0)),7,tilt+.2,[.5,2.2,1.5]);burst(p,10,5);bump(.16);fx.lit(p,RIFT,30)})});
      after(3.02,()=>{h.ghost(G,.6);h.cut();h.go(home,.01,'lin');door(home,{life:.3})});after(3.06,()=>{h.look(at(home).multiplyScalar(2).sub(room.at));h.play('snap')});
      after(3.36,()=>{mood.mend(.56);fx.impact(h.tip(),.1,RIFT);bump(.1)});
      after(T1,()=>{mood.still(0);const p=mon().chest();blow(p,2.1,RIFT,[0,0,0]);mood.shake(1);mood.flash(.16);for(const a of[.45,-.5,.05,1.,-.9])kit.cut(p,6.4,a,[.4,1.7,1.2]);burst(p,170,9.5,{life:2.2});fx.ring(at(room.at,.12),7.5,RIFT);fx.ring(at(room.at,.5),4.6,'#ffffff');fx.dust(at(room.at),16,.9);fx.chips(at(room.at,.6),12)});
      after(T1+.8,()=>{mood.wide(0);mood.dim(0)});after(T1+1.0,calm(j));return T1},
  }}
export const rift={figure,kit,moves};
