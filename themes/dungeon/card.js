/* The Royal Gambler: how they look and move (hero.js), the cards they throw (fx.js), and the fight (fight.js).
   Red and gold. Numbers are for throwing; the jack, the queen and the king step out of their cards and fight;
   and at the end five are drawn, and what they make together decides how it finishes. The pack itself is in deck.js. */
import * as T from 'three';
import { V, slab, cyl, sph, pourer, ground, heap } from './world.js';
import { W, HI, BACK, cellOf, cardMat, cardGeo, fewCards, heartShape, courtier, COURT_REST } from './deck.js';
const R=Math.random,rr=k=>(R()-.5)*2*k,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),PI=Math.PI;
const EASE={lin:x=>x,in:x=>x*x*x,out:x=>1-Math.pow(1-x,3),io:x=>x*x*(3-2*x),back:x=>1+2.2*Math.pow(x-1,3)+1.2*Math.pow(x-1,2)};
const cap=(r,h)=>new T.CapsuleGeometry(r,h,5,12),tor=(a,b,n=22,arc=6.2832)=>new T.TorusGeometry(a,b,7,n,arc),lathe=(l,n=16)=>new T.LatheGeometry(l.map(a=>new T.Vector2(...a)),n),glowM=(r,g,b)=>new T.MeshBasicMaterial({color:new T.Color(r,g,b)});
const GOLD='#ffe08a',CUT=[1.7,.72,.2],GH=[1.5,.7,.2],GD='#f0b545',RD='#c81f30',INK='#211a22',WHITE='#fffaf0',SK='#f3c8a2',HAIR='#2a1c22',now0={value:0};

/* ---------------- the figure ---------------- */
const Z={bx:0,by:0,bz:0,hx:0,hy:0,rx:0,ry:0,rz:-.12,re:0,rw:0,rv:0,lx:0,ly:0,lz:.12,le:0,ll:0,lk:0,rl:0,rk:0,f:0,up:0,sq:1};
// at ease: the hand held up where only they can see it, the other behind the back
const RG={...Z,bx:-.04,by:.22,hy:-.12,hx:.04,rx:-.55,ry:.1,re:-1.15,rw:.15,lx:.55,ly:-.5,le:-.95,ll:-.12,lk:.12,rl:.18,rk:.1};
const c=(dur,keys,o={})=>({dur,keys,...o});
const clips={
  guard:c(1,[[0,RG]],{breathe:1}),
  stance:c(1.4,[[0,RG],[.3,{bx:.2,by:-.5,hy:.4,hx:-.05,rx:-.7,ry:-.7,re:-1.6,rw:.3,lx:-1.2,ly:.2,le:-.35,ll:-.7,lk:.8,rl:.4,rk:.6,sq:.97},'io'],[1.4,{}]],{tremble:1}),
  fling:c(.5,[[0,{...RG,by:.95,bx:.1,rx:-1.35,ry:1.3,re:-1.4,rw:.5,ll:-.4,lk:.4}],[.1,{by:1.05}],[.22,{by:-.75,bx:.25,rx:-1.45,ry:-1.1,re:-.08,rw:1.4,lx:.7,le:-.4,ll:-.95,lk:.8,rl:.65,rk:.25},'in'],[.5,{by:-.9}]],{trail:[.1,.26]}),
  storm:c(1.5,[[0,RG],[.2,{bx:-.18,by:-.3,hx:-.3,rx:-2.75,ry:-.2,re:-.3,rw:.4,lx:-.9,ly:.7,le:-.4,ll:-.5,lk:.5,rl:.4,rk:.3},'out'],[1.0,{by:.35,rx:-2.9}],[1.14,{bx:.4,by:.1,hx:0,rx:-1.1,re:-.1,rw:1.4,lx:.4,ll:-.9,lk:.7,rl:.6},'in'],[1.5,{}]],{tremble:1}),
  // one card between two fingers, and up it goes
  toss:c(.7,[[0,RG],[.14,{bx:.25,by:.4,rx:.35,re:-.9,rw:.6,ll:-.6,lk:.9,rl:.2,rk:.9,sq:.94},'io'],[.3,{bx:-.25,by:-.2,hx:-.35,rx:-2.95,re:-.05,rw:.7,lx:.2,ly:.5,le:-.3,ll:-.1,lk:.1,rl:.1,rk:.1,sq:1.04},'in'],[.7,{sq:1}]],{trail:[.14,.32]}),
  ward:c(.4,[[0,RG],[.18,{bx:.12,by:-.35,hy:.2,rx:.2,ry:-.5,re:-.8,rw:.4,lx:-1.5,ly:-.1,le:-.05,ll:-.7,lk:.7,rl:.5,rk:.4},'out']],{tremble:1}),
  call:c(2,[[0,RG],[.4,{bx:-.22,by:0,hx:-.35,rx:-2.5,ry:-.75,re:-.2,rw:.5,lx:-2.5,ly:.75,le:-.2,ll:-.3,lk:.25,rl:.3,rk:.2},'out'],[2,{bx:-.27}]],{tremble:1}),
  down:c(.5,[[0,{...RG,bx:-.2,rx:-2.6,re:-.2,lx:-2.6,le:-.2}],[.12,{bx:.55,rx:-.6,ry:-.2,re:-.05,rw:1.2,lx:-.6,ly:.2,le:-.05,ll:-.7,lk:.8,rl:.4,rk:.6,sq:.94},'in'],[.5,{sq:1}]]),
  // the pack goes along the air from one side to the other
  deal:c(1.1,[[0,{...RG,by:.8,lx:-1.45,ly:-.7,le:-.6}],[.12,{by:.85}],[.85,{by:-.65,lx:-1.55,ly:.75,le:-.05,hy:-.1,rl:.4,ll:-.35},'io'],[1.1,{}]]),
  // turn them over, one tap each
  flip:c(.24,[[0,{...RG,by:-.2,lx:-1.6,ly:.2,le:-.3}],[.07,{lx:-1.85,le:-.7},'out'],[.15,{lx:-1.45,le:0},'in'],[.24,{}]]),
  // hat off to the loser
  bow:c(1.4,[[0,RG],[.35,{bx:.75,by:.1,hx:.2,rx:-.6,ry:-1.1,re:-.1,rw:.6,lx:-.8,ly:-.7,le:-1.7,ll:-.15,rl:.45,rk:.05},'io'],[1.1,{}],[1.4,{...RG},'io']]),
  brace:c(.4,[[0,RG],[.25,{bx:.45,by:0,rx:-1.4,ry:.35,re:-1.0,lx:-1.5,ly:-.35,le:-1.1,ll:-.8,lk:.9,rl:.6,rk:.7,hx:.2},'out']],{tremble:1}),
};
// a cloak cut from the back of a card
const lattice=()=>new T.ShaderMaterial({side:T.DoubleSide,uniforms:{c:{value:new T.Color(RD)}},vertexShader:'varying vec2 w;varying vec3 n;void main(){w=uv;n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 w;varying vec3 n;uniform vec3 c;void main(){vec2 q=w*vec2(4.,5.);float a=abs(fract(q.x+q.y)-.5),b=abs(fract(q.x-q.y)-.5),l=smoothstep(.44,.48,max(a,b)),e=min(min(w.x,1.-w.x)*1.2,w.y),m=smoothstep(.1,.085,e);vec3 o=mix(c*.55,vec3(.85,.5,.13),l*(1.-m)*.8);o=mix(o,c*.9,m);o=mix(o,vec3(1.05,.66,.2),smoothstep(.02,.012,abs(e-.09))+smoothstep(.02,.012,e));gl_FragColor=vec4(o*(.42+.65*abs(n.z)),1.);}'});
const heart=(s,d=.3)=>new T.ExtrudeGeometry(heartShape(),{depth:d,bevelEnabled:false,curveSegments:6}).scale(s,s,s);
const figure={
  clips,skin:SK,tall:.3,light:true,tip:.46,base:.12,trail:[[2.2,.5,.15],[2.4,1.4,.4]],
  cape:color=>({color,wide:.5,mat:lattice}),
  head(p,m,color){p(sph(.312,16),HAIR,0,.315,-.055);p(sph(.284,16),SK,0,.25,.035);
    for(const s of[-1,1]){p(sph(.06,8),SK,s*.285,.235,.02);p(slab(.045,.2,.09,.02),HAIR,s*.27,.3,.1,0,0,s*-.1)}for(const[x,a]of[[-.17,.7],[-.07,.3],[.05,-.25]])p(new T.ConeGeometry(.07,.2,5),HAIR,x,.44,.24,.7,0,2.7+a,[1,1,.6]);
    // a smile with one corner up, and a little beard
    p(slab(.09,.016,.015,.005),'#9a4638',.015,.135,.306,0,0,.22);p(new T.ConeGeometry(.032,.085,5),HAIR,0,.03,.285,2.9);
    for(const s of[-1,1])p(slab(.085,.022,.02,.006),HAIR,s*.112,s>0?.375:.35,.293,0,s*.25,s*-.12);
    p(heart(.03),'#d3202f',-.165,.165,.262,0,-.45);
    // the hat, over one eye
    const h=(g,f,x,y,z,...a)=>f(g[0],g[1],x,y,z,-.1,0,.14,...a);h([cyl(.4,.4,.028,24),RD],p,-.01,.5,.0);h([tor(.4,.018,30).rotateX(PI/2),GD],m,-.01,.5,.0);h([cyl(.27,.225,.36,20),RD],p,-.035,.69,-.018);h([cyl(.24,.236,.085,20),color],p,-.014,.55,-.004);h([tor(.236,.012,24).rotateX(PI/2),GD],m,-.02,.592,-.008);h([tor(.268,.014,24).rotateX(PI/2),GD],m,-.06,.868,-.036)},
  body(p,m,color){p(lathe([[.01,0],[.2,.03],[.215,.2],[.225,.38],[.14,.49],[.01,.5]]),RD,0,0,0,0,0,0,[1,1,.92]);p(slab(.2,.4,.05,.02),INK,0,.25,.2,-.04);for(let i=0;i<3;i++)for(const s of[-1,1])p(new T.OctahedronGeometry(.036),i%2^(s>0)?'#c9202f':GD,s*.052,.14+i*.1,.222,0,0,0,[.8,1.2,.4]);
    for(const s of[-1,1]){p(slab(.09,.4,.035,.01),RD,s*.115,.27,.212,-.05,s*.3,s*.14);m(slab(.016,.4,.02,.005),GD,s*.07,.26,.236,-.05,s*.3,s*.14);p(sph(.105,10),RD,s*.29,.44,0,0,0,0,[1,.85,1]);m(tor(.1,.018,14),GD,s*.315,.41,0,0,1.57,s*.45)}
    p(new T.ConeGeometry(.085,.17,4),WHITE,0,.4,.225,.1,.78,0,[1,1,.5]);p(slab(.14,.07,.06,.02),WHITE,0,.475,.2);m(new T.OctahedronGeometry(.036),'#e0263a',0,.45,.262);p(cyl(.226,.235,.075,16),color,0,.08,0);m(new T.OctahedronGeometry(.055),GD,0,.08,.225,0,0,0,[1,1,.4])},
  // short in front, two long tails behind
  skirt(p,m,color){p(lathe([[.27,-.14],[.212,.05]]),RD);for(const s of[-1,1]){p(slab(.2,.56,.035,.012),RD,s*.115,-.2,-.2,.3,s*-.12,s*.06);m(slab(.02,.55,.02,.006),GD,s*.21,-.2,-.19,.3,s*-.12,s*.06);m(slab(.2,.02,.03,.006),GD,s*.13,-.465,-.285,.3,s*-.12,s*.06);m(sph(.03,8),GD,s*.09,.02,-.232)}m(tor(.27,.012,24).rotateX(PI/2),GD,0,-.14,0)},
  arm(p,_,color){p(cap(.085,.13),RD,0,-.1,0)},
  fore(p,m,color){p(cyl(.078,.1,.2,10),RD,0,-.09,0);m(tor(.1,.016,16),GD,0,-.175,0,1.57);p(cyl(.082,.088,.05,10),WHITE,0,-.2,0)},
  hand(p){p(sph(.077,10),WHITE,0,-.03,0)},
  thigh(p){p(cap(.098,.14),INK,0,-.12,0)},
  shin(p,m){p(cyl(.085,.075,.24,10),INK,0,-.12,0);m(slab(.014,.24,.014,.004),GD,0,-.12,.082)},
  foot(p,m){p(slab(.15,.09,.27,.035),'#3a1018',0,-.025,.05);m(slab(.12,.05,.05,.015),GD,0,-.035,.175)},
  held(){},
  extra({neck,spin,held,o}){
    const q=pourer(),eye=glowM(.07,.03,.04),glint=glowM(1.6,1.4,1.2),gold=glowM(1.5,.85,.25);for(const s of[-1,1]){q.put(slab(.046,.088,.014,.006),eye,'#fff',s*.108,.262,.3,0,s*.25);q.put(slab(.014,.022,.012,.004),glint,'#fff',s*.108+.012,.285,.309,0,s*.25)}q.put(tor(.078,.011,22),gold,'#fff',.112,.262,.312,0,.25);for(let i=0;i<6;i++)q.put(sph(.009,6),gold,'#fff',.19+.022*Math.sin(i/5*PI),.235-i*.034,.27-i*.008);q.pour(neck,false);
    // a card in the hat band
    neck.add(fewCards([cellOf(0,0)],O=>{O.position.set(.17,.68,.17);O.rotation.set(-.16,.7,-.28);O.scale.setScalar(.27)}));
    // the hand: ten to ace of hearts
    const fan=fewCards([9,10,11,12,0].map(r=>cellOf(1,r)),(O,i)=>{const a=(i-2)*.3;O.position.set(Math.sin(a)*.2,.012*(2-i),.1+Math.cos(a)*.2);O.rotation.set(0,0,0);O.quaternion.setFromEuler(new T.Euler(PI/2,0,-a));O.scale.setScalar(.33)});held.add(fan);
    // and a few that never come down
    const ring=new T.Group;ring.position.y=.62;ring.rotation.set(.16,0,.13);spin.add(ring);const N=7,air=fewCards([cellOf(1,6),cellOf(0,10),cellOf(3,1),cellOf(2,8),cellOf(1,11),cellOf(0,4),cellOf(3,12)],()=>0);ring.add(air);const O=new T.Object3D;O.rotation.order='YXZ';let k=0,next=1;
    return(dt,now,fx,name)=>{now0.value=now;const busy=/stance|storm|call|deal|flip|ward/.test(name);k+=((busy?1:0)-k)*(1-Math.exp(-dt*6));ring.visible=!o.wrap&&o.hide<.5;fan.visible=!o.wrap;
      for(let i=0;i<N;i++){const a=i/N*6.2832-now*(.55)-k*1.2,r=.66+.16*k;O.position.set(Math.sin(a)*r,.05*Math.sin(now*1.7+i*2.1)+.25*k*Math.sin(a*2+now),Math.cos(a)*r);O.rotation.set(.15*Math.sin(now*1.3+i),a+.35*Math.sin(now*.8+i*1.7),.2*Math.sin(now+i*2.6));O.scale.setScalar(.2+.05*k);O.updateMatrix();air.setMatrixAt(i,O.matrix)}air.instanceMatrix.needsUpdate=true;
      if(fx&&dt>0&&o.hide<.5&&!o.wrap&&(next-=dt)<0){next=.3+R()*.5;fx.emit(neck.getWorldPosition(V()).add(V(rr(.5),.2+rr(.5),rr(.4))),V(rr(.2),.25,rr(.2)),'gold',.07,.01,.7,{soft:true})}}},
};

/* ---------------- cards in the air ---------------- */
// one pool for all the rooms. orb: round something ([where, speed, radius, climb]); stick: stands in the floor where it lands
function makeCards(S,fx){const N=460,g=cardGeo(),m=new T.InstancedMesh(g,cardMat(),N),ia=new T.InstancedBufferAttribute(new Float32Array(N*4),4),l=[],O=new T.Object3D;ia.setUsage(T.DynamicDrawUsage);g.setAttribute('ia',ia);m.frustumCulled=false;m.count=0;S.add(m);fx.shared.push(m);O.rotation.order='YXZ';
  fx.card=(p,v,{life=1.3,s=.42,g=3,drag=.8,cell=R()*52|0,glow=0,gold=0,orb=null,stick=false,r=null,w=null}={})=>{const o={p:p.clone(),v:v.clone(),life:life*(.85+R()*.3),t:0,s:s*(.85+R()*.3),g,drag,cell,glow,gold,orb,stick,on:false,a:orb?Math.atan2(p.z-orb[0].z,p.x-orb[0].x):0,b:rr(.25),r:r?r.clone():V(R()*6,R()*6,R()*6),w:w?w.clone():V(rr(9),rr(9),rr(9)),ck:fx.clock};if(l.length<N)l.push(o);else l[R()*N|0]=o;return o};
  fx.lift=(ck,f)=>{for(const o of l)if(o.ck===ck&&o.stick)f(o)};   // everything that stands in this room's floor
  return()=>{if(!l.length&&!m.count)return;for(let i=l.length;i--;)if(l[i].t>=l[i].life)l[i]=l[l.length-1],l.pop();
    l.forEach((o,i)=>{const dt=o.ck.dt;o.t+=dt;if(o.orb){o.a+=o.orb[1]*dt;o.orb[2]+=(o.orb[4]||0)*dt;o.p.set(o.orb[0].x+Math.cos(o.a)*o.orb[2],o.p.y+o.orb[3]*dt,o.orb[0].z+Math.sin(o.a)*o.orb[2]);o.r.set(.25+o.b,-o.a+PI/2+o.b,o.b*2+Math.sin(o.t*9+o.b*20)*.25)}else if(!o.on){o.v.multiplyScalar(Math.max(0,1-o.drag*dt));o.v.y-=o.g*dt;o.p.addScaledVector(o.v,dt);o.r.addScaledVector(o.w,dt);const y=ground(o.p.x,o.p.z);if(o.stick){const f=y+Math.max(0,y?0:heap(o.p.x,o.p.z))+o.s*.36;if(o.p.y<f){o.p.y=f;o.on=true;o.land&&o.land(o.p)}}else if(o.p.y<y+.04&&o.p.y>y-1){o.p.y=y+.04;o.v.set(o.v.x*.6,0,o.v.z*.6);o.w.set(0,0,0);o.r.x=-PI/2;o.r.y=0}}
      O.position.copy(o.p);O.rotation.set(o.r.x,o.r.y,o.r.z);O.scale.setScalar(Math.max(.001,o.s*cl((o.life-o.t)*5)*cl(o.t*14+.2)));O.updateMatrix();m.setMatrixAt(i,O.matrix);ia.setXYZW(i,o.cell,o.glow,o.gold,o.b)});m.count=l.length;m.instanceMatrix.needsUpdate=ia.needsUpdate=true}}
const TITLE=['FOUR OF A KIND','FLUSH','ROYAL FLUSH'];let titleT=null;const titles=()=>{if(titleT)return titleT;const e=document.createElement('canvas');e.width=1024;e.height=3*192;const x=e.getContext('2d');x.textAlign='center';x.textBaseline='middle';TITLE.forEach((s,i)=>{const y=i*192+96;x.font=`bold ${i===1?132:104}px Georgia,serif`;x.lineJoin='round';x.lineWidth=26;x.strokeStyle='#5c0a14';x.strokeText(s,512,y);const g=x.createLinearGradient(0,y-50,0,y+50);g.addColorStop(0,'#fff6cf');g.addColorStop(.5,'#ffc94d');g.addColorStop(.52,'#d98a1d');g.addColorStop(1,'#ffe08a');x.fillStyle=g;x.fillText(s,512,y)});titleT=new T.CanvasTexture(e);titleT.colorSpace=T.SRGBColorSpace;titleT.anisotropy=8;return titleT};
function kit(S,cam,fx){
  if(!fx.card)fx.extra.push(makeCards(S,fx));
  // anything that glides from one value to another
  const tween=(o,props,dur=.3,ease='out')=>{for(const k in props){o.T=o.T.filter(t=>t.k!==k);if(dur<=0)o.c[k]=props[k];else o.T.push({k,a:o.c[k],b:props[k],t:0,dur,e:EASE[ease]})}},run=(o,dt)=>{for(let i=o.T.length;i--;){const t=o.T[i];t.t+=dt;const q=cl(t.t/t.dur);o.c[t.k]=t.a+(t.b-t.a)*t.e(q);if(q>=1){o.c[t.k]=t.b;o.T.splice(i,1)}}};
  /* single cards that do as they are told */
  const pool=[],mk=()=>{const m=new T.Mesh(cardGeo(),cardMat());m.frustumCulled=false;m.visible=false;m.castShadow=false;S.add(m);const q={m,on:false,id:0,c:{},T:[],sm:null};pool.push(q);return q},small=cardMat().uniforms,big=cardMat(true).uniforms;
  // n: which way it faces (without it, to whoever looks). yaw PI shows the back
  const show=(cell,p,o={})=>{const q=pool.find(q=>!q.on)||mk(),u=q.m.material.uniforms,src=o.hi?big:small;Object.assign(q,{on:true,id:q.id+1,T:[],cell,hi:!!o.hi,n:o.n?o.n.clone():null,end:0,who:null});q.c={x:p.x,y:p.y,z:p.z,h:o.h??1,yaw:o.yaw??0,roll:o.roll??0,pitch:o.pitch??0,glow:o.glow??.12,gold:o.gold??0,bend:0,hop:0,sh:0};u.map.value=src.map.value;u.grid.value=src.grid.value;u.rear.value=src.rear.value;const id=q.id,live=f=>(...a)=>{if(q.on&&q.id===id)f(...a);return api};
    const api={q,to:live((props,dur,ease)=>tween(q,props,dur,ease)),go:live((p,dur,ease,hop=0)=>{tween(q,{x:p.x,y:p.y,z:p.z},dur,ease);if(hop){q.hop={k:hop,t:0,dur}}}),face:live(n=>{q.n=n?n.clone():null}),off:live((dur=.2)=>{tween(q,{h:0},dur,'in');q.end=dur}),get p(){return V(q.c.x,q.c.y,q.c.z)},get on(){return q.on&&q.id===id},court:k=>court(q,k)};return api};
  /* the one in it leans out */
  const folk={},E=new T.Euler,Q=new T.Quaternion;const cast=k=>{const f=folk[k]??=(()=>{const b=courtier(k);b.g.visible=false;S.add(b.g);return{b,on:false,T:[],c:{...COURT_REST},id:0}})();return f};
  const court=(q,k)=>{const f=cast(k);Object.assign(f,{on:true,T:[],c:{...COURT_REST},q,qid:q.id,id:f.id+1});q.who=f;const id=f.id;return{to(props,dur,ease){if(f.on&&f.id===id)tween(f,props,dur,ease);return this},held:()=>f.b.held.getWorldPosition(V()),tip:(l=1.2)=>f.b.held.localToWorld(V(0,0,l)),f}};
  const stepCard=(q,dt)=>{run(q,dt);if(q.end&&(q.end-=dt)<=0){q.on=false;q.m.visible=false;if(q.who&&q.who.q===q){q.who.on=false;q.who.b.g.visible=false}return}const c=q.c,m=q.m;let y=c.y;if(q.hop){q.hop.t+=dt;const k=cl(q.hop.t/q.hop.dur);y+=Math.sin(k*PI)*q.hop.k;if(k>=1)q.hop=null}m.position.set(c.x+rr(c.sh),y+rr(c.sh),c.z);if(q.n)m.lookAt(V().copy(m.position).add(q.n));else m.quaternion.copy(cam.quaternion);m.quaternion.multiply(Q.setFromEuler(E.set(c.pitch,c.yaw,c.roll,'YXZ')));m.scale.setScalar(Math.max(.001,c.h));m.visible=c.h>.01;
    const f=q.who&&q.who.on&&q.who.q===q&&q.who.qid===q.id?q.who:null;m.material.uniforms.a.value.set(f&&f.c.out>.03?HI.none:q.cell,c.glow,c.gold,c.bend);
    if(f){run(f,dt);const o=f.c.out,g=f.b.g;g.visible=o>.02&&c.h>.05;if(g.visible){const s=c.h*.34*(.35+.65*cl(o*1.4));g.quaternion.copy(m.quaternion);g.position.copy(m.position).add(V(0,-c.h*.13,c.h*(-.22+.36*o)).applyQuaternion(m.quaternion));g.scale.setScalar(s);f.b.pose(f.c)}}};
  /* what they add up to, written in the air */
  let ti=null;const mkTi=()=>{const m=new T.Mesh(new T.PlaneGeometry(1,.1875),new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{map:{value:titles()},i:{value:0},k:{value:0},s:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D map;uniform float i,k,s;void main(){vec4 c=texture2D(map,vec2(u.x,(2.-i+u.y)/3.));float g=smoothstep(.09,.0,abs(u.x+u.y*.12-s));if(c.a<.01)discard;gl_FragColor=vec4(c.rgb/max(c.a,.01)*(1.12+g*2.2),c.a*k);}'}));m.frustumCulled=false;m.renderOrder=20;m.visible=false;S.add(m);return{m,on:false,t:0}};
  const title=(i,p,size=6.4,life=1.4)=>{ti??=mkTi();Object.assign(ti,{on:true,t:0,life,size});ti.m.position.copy(p);ti.m.material.uniforms.i.value=i};
  /* the queen's shield: a heart of light */
  let hs=null;const mkHs=()=>{const g=new T.ShapeGeometry(heartShape(),20),m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{k:{value:0},t:now0,b:{value:0}},vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 q;uniform float k,t,b;float f(vec2 p){p.x=abs(p.x);p.y+=.12;return length(p*vec2(1.05,1.))-.72-.28*p.x+.12*p.y;}void main(){float d=f(q),r=length(q),e=smoothstep(-.34,.1,d);vec2 g=abs(fract(vec2(q.x+q.y,q.x-q.y)*3.2+vec2(0.,t*.12))-.5);float l=smoothstep(.44,.5,max(g.x,g.y));vec3 c=vec3(1.3,.1,.1)*(.03+.42*e*e)+vec3(1.5,.7,.18)*(l*.22+smoothstep(.12,.0,abs(d-.0))*.7);c+=vec3(1.8,1.,.4)*smoothstep(.1,.0,abs(r-b*1.5))*step(.01,b)*(1.-b);gl_FragColor=vec4(c*k,1.);}`}));m.frustumCulled=false;m.renderOrder=6;m.visible=false;S.add(m);return{m,k:0,to:0,b:0}};
  const shield={on(p,n,s){hs??=mkHs();hs.m.position.copy(p);hs.m.lookAt(p.clone().add(n));hs.s=s;hs.k=0;hs.to=1},beat(){if(hs)hs.b=.01},off(){if(hs)hs.to=0}};
  return{card:{show,title,shield},warm(){while(pool.length<9)mk();for(const k of'JQK')cast(k);ti??=mkTi();hs??=mkHs()},
    update(dt){for(const q of pool)if(q.on)stepCard(q,dt);if(ti&&ti.on){ti.t+=dt;const a=cl(ti.t/.16),z=cl((ti.t-ti.life)/.25),u=ti.m.material.uniforms;ti.m.quaternion.copy(cam.quaternion);ti.m.scale.setScalar(ti.size*(1+(1-EASE.out(a))*1.3+z*.12+ti.t*.03));u.k.value=a*(1-z);u.s.value=ti.t*2.1-.4;ti.m.visible=true;if(z>=1){ti.on=false;ti.m.visible=false}}
      if(hs&&(hs.to||hs.k>.01)){hs.k+=(hs.to-hs.k)*(1-Math.exp(-dt*12));if(hs.b){hs.b+=dt*2.6;if(hs.b>1)hs.b=0}const u=hs.m.material.uniforms;u.k.value=hs.k;u.b.value=hs.b;hs.m.scale.setScalar(hs.s*(.6+.4*hs.k)*(1+hs.b*(1-hs.b)*.15));hs.m.visible=true}else if(hs)hs.m.visible=false},
    clear(){for(const q of pool){q.on=q.m.visible=false;q.who=null}for(const k in folk){folk[k].on=false;folk[k].b.g.visible=false}if(ti)ti.on=ti.m.visible=false;if(hs){hs.k=hs.to=0;hs.m.visible=false}}}}

/* ---------------- the fight ---------------- */
function moves(X){
  const {fx,kit,room,key,FL,pile,after,at,wp,bump,hit,look,slot,mood}=X,K=kit.card,mon=()=>X.mon,sideOf=h=>Math.sign(h.x-room.at.x)||1,off=(x,y,z)=>at(room.at,y).add(V(x,0,z)),mid=()=>mon().chest().lerp(mon().head(),.4);
  const calm=j=>()=>{look(j.h);j.h.play('guard')},spray=(p,n=16,v=5,o={})=>{for(let i=0;i<n;i++)fx.card(p.clone().add(V(rr(.3),rr(.4),rr(.3))),V(rr(1),rr(1)+.4,rr(1)).normalize().multiplyScalar(v*(.35+R()*.8)),{life:1.1,s:.36,g:5,...o})},glit=(p,n=14,v=4)=>{for(let i=0;i<n;i++)fx.emit(p.clone().add(V(rr(.2),rr(.2),rr(.2))),V(rr(1),rr(1)+.3,rr(1)).multiplyScalar(v),'gold',.13,.02,.4+R()*.4,{soft:true,g:3,drag:1.5})};
  // facing the monster, but never so far that the picture cannot be seen
  const half=(p,k=.9)=>mon().chest().sub(p).setY(0).normalize().multiplyScalar(k).add(V(0,.1,1)).normalize();
  const flick=(h,to,n=3)=>{const a=h.tip();for(let i=0;i<n;i++){const b=to().add(V(rr(.6),rr(.6),rr(.4)));fx.card(a,b.clone().sub(a).multiplyScalar(1/.24),{life:.25,g:0,drag:0,s:.4,r:V(-1.25,R()*6,0),w:V(0,26,0)})}};
  // gone behind a spin of cards, and out of another one somewhere else
  const step=(h,t,to,then)=>{const puff=()=>{const p=h.g.position.clone();for(let i=0;i<18;i++){const a=i*.9;fx.card(at(p,.1+i*.075).add(V(Math.cos(a)*.5,0,Math.sin(a)*.5)),V(),{life:.5,s:.34,orb:[p.clone(),11,.5,.7,.5]})}glit(at(p,.8),10,2.5)};after(t,puff);after(t+.1,()=>{h.cut();h.ghost(GH,.3);h.hide=1;h.go(typeof to==='function'?to():to,.08,'lin')});after(t+.2,()=>{puff();h.hide=0;then&&then()})};
  /* the finish: what has been drawn */
  // play: how it goes from there; T1 is how long it has until the blow
  const HANDS=[
    // four aces and a stranger. The aces go to four sides and come back all at once, corner first
    {at:4.15,draw(){const l=[0,1,2,3].sort(()=>R()-.5).map(s=>cellOf(s,0)),odd=cellOf(R()*4|0,1+R()*12|0);l.splice(1+(R()*3|0),0,odd);return l},hit:c=>c%13===0,
      play(j,C,s,T1){const four=C.filter(q=>q.win),odd=C.find(q=>!q.win),A=[[-2.7,2.7,1.2],[2.7,2.7,1.2],[-2.1,5.0,-.2],[2.1,5.0,-.2]];odd.card.go(odd.card.p.add(V(rr(1),-2.5,1)),.6,'in').to({roll:4,h:.2},.6,'in');after(.6,()=>odd.card.off(.05));
        four.forEach((q,i)=>{const[x,y,z]=A[i],k=key==='bash'?1.15:1;after(.1+i*.07,()=>{q.card.go(off(x*k,y,z),.42,'io',.6).to({h:2.3,glow:.5,yaw:6.2832,roll:0},.42,'io')});after(.62,()=>{const p=q.card.p,d=mon().chest().sub(p),a=Math.atan2(d.x,-d.y);q.card.to({roll:a+6.2832*(x<0?1:-1),glow:.9},.4,'io');fx.ring(p,1.5,GOLD);bump(.12)})});
        after(1.1,()=>mood.still(1));after(1.2,()=>mood.hush(.5));after(T1-.13,()=>{mood.hush(0);four.forEach(q=>{q.card.go(mon().chest().add(V(rr(.25),rr(.25),.35)),.13,'in').to({h:1.5},.13,'in')})});after(T1,()=>four.forEach(q=>q.card.off(.12)))},
      end(p){for(const a of[.65,-.65,2.2,-2.2])kit.cut(p,7,a+1.57,CUT);for(let s=0;s<4;s++)spray(p,26,9,{cell:cellOf(s,0),life:2,s:.5,glow:.3})}},
    // all of one suit: gold comes down like rain and stands in the floor, and then goes off
    {at:4.8,draw(){const s=R()*4|0;let l;do l=[...Array(13).keys()].sort(()=>R()-.5).slice(0,5);while(l.sort((a,b)=>a-b)[4]-l[0]<5||(l[0]===0&&l[1]===9));return l.map(r=>cellOf(s,r))},hit:()=>true,
      play(j,C,s,T1){const suit=C[0].cell/13|0,top=off(0,7.6,.2);C.forEach((q,i)=>{after(.1+i*.04,()=>q.card.go(top,.4,'in').to({roll:6,h:.5,gold:1,glow:1},.4,'in'));after(.56,()=>q.card.off(.08))});after(.6,()=>{fx.impact(top,.9,GOLD);fx.ring(top,5,GOLD);bump(.35);mood.flash(.2)});
        const n=150,D=T1-1.25;for(let i=0;i<n;i++)after(.7+i/n*D,()=>{const a=i*2.4,r=Math.sqrt(R())*3.7,on=i%5===0,g=on?mon().chest().add(V(rr(.7),rr(.7),rr(.5))):off(Math.cos(a)*r,0,Math.sin(a)*r*.9+.3),o=fx.card(V(g.x+rr(.5),FL+8+R()*1.5,g.z-.6),V(0,-19-R()*4,0).add(V(0,0,1.3)),{life:on?.38:4,s:.62,g:0,drag:0,gold:1,glow:.35,cell:cellOf(suit,R()*13|0),stick:!on,r:V(rr(.25),rr(.7),rr(.35)+(R()<.5?PI:0)),w:V()});o.land=q=>{if(i%3===0)glit(q,3,2);if(i%9===0)fx.chips(q,2)};if(on)after(.36,()=>{hit(g,.1,GOLD);bump(.1)})});
        after(.8,()=>mon().act('bound',T1));after(T1-.5,()=>{mood.still(1);mood.hush(.55);fx.lift(fx.clock,o=>{o.glow=1.1})});after(T1,()=>{mood.hush(0);fx.lift(fx.clock,o=>{const d=o.p.clone().sub(room.at).setY(0);o.on=false;o.stick=false;o.orb=null;o.t=0;o.life=1.1+R();o.g=9;o.v.copy(d.multiplyScalar(1.6)).add(V(rr(2),7+R()*6,rr(2)));o.w.set(rr(12),rr(12),rr(12))})})},
      end(p){for(const a of[.2,1.25,-.85])kit.cut(p,6.4,a,CUT);fx.coins(p,40);spray(p,50,9,{gold:1,glow:.4,life:2,s:.5})}},
    // ten, jack, queen, king, ace. Everybody comes
    {at:5.95,draw:()=>[9,10,11,12,0].map(r=>cellOf(0,r)),hit:()=>true,
      play(j,C,s,T1){const[ten,J,Q,Kg,A]=C.map(q=>q.card),P=[off(-3.0,2.0,1.5),off(3.0,2.0,1.5),off(0,4.5,-2.1)];ten.to({h:.05,yaw:9},.35,'in');after(.35,()=>{ten.off(.01);for(let i=0;i<44;i++)after(i*.045,()=>{const y=.3+(i%9)*.42;fx.card(off(2.9,y,0),V(),{life:1.1,s:.5,glow:.2,orb:[room.at.clone(),5.4,2.9,.5,-.3],cell:cellOf(i%4,i%10)})})});
        const swap=(card,k,p,h,n)=>{const a=card.p;card.off(.08);const q=K.show(HI[k],a,{hi:true,h:1.6,glow:.3,n});q.go(p,.45,'io',.8).to({h,yaw:6.2832,glow:.2},.45,'io');return q};
        let a,b,d,x,y,z;after(.12,()=>{a=swap(J,'J',P[0],3.3,V(.55,0,1))});after(.2,()=>{b=swap(Q,'Q',P[1],3.3,V(-.55,0,1))});after(.28,()=>{d=swap(Kg,'K',P[2],6.6,V(0,.05,1))});after(.2,()=>A.go(off(0,8.8,.6),.6,'io').to({h:.6,glow:.8},.6,'io'));
        after(.62,()=>{x=a.court('J');x.to({out:1},.22,'back');fx.ring(a.p,2.2,GOLD);bump(.15)});after(.72,()=>{y=b.court('Q');y.to({out:1},.22,'back');fx.ring(b.p,2.2,GOLD);bump(.15)});after(.84,()=>{z=d.court('K');z.to({out:1,rx:-2.7,re:-.25,rw:.3,lx:-2.5,ly:-.5,le:-.5,lean:-.18},.34,'back');fx.ring(d.p,4.5,GOLD);bump(.4);mon().act('bound',2.2)});
        after(1.1,()=>jack(x,-1));after(1.22,()=>{const p=mid();hit(p,.45,GOLD);kit.cut(p,4.6,.35,CUT);spray(p,12,5)});after(1.42,()=>queen(y));after(1.54,()=>{const p=mon().chest();hit(p,.45,GOLD);spray(p,16,5,{cell:cellOf(1,11)})});after(1.62,()=>jack(x,1));after(1.74,()=>{const p=mid();hit(p,.4,GOLD);kit.cut(p,4.6,-.5,CUT)});after(1.86,()=>king(z));after(2.07,()=>slam(.9));
        after(2.45,()=>{for(const q of[x,y,z])q.to({out:0},.16,'in')});after(2.62,()=>{for(const q of[a,b])q.to({yaw:12.566},.25,'in').off(.25);d.to({yaw:12.566},.25,'in').off(.25);mood.still(1);mood.hush(.6)});
        // the ace of spades, as big as a door for giants
        let G;after(2.7,()=>{const p=A.p;A.off(.05);G=K.show(HI.A,p,{hi:true,h:.8,glow:1});G.to({h:5.4,yaw:6.2832,glow:.45},.42,'back');G.go(off(0,7.6,1.0),.42,'out');fx.ring(p,5,GOLD);bump(.2)});after(T1-.14,()=>{G.go(off(0,2.6,1.0),.14,'in');mood.hush(0)});after(T1+.02,()=>G.to({sh:.05,glow:.9},.05));after(T1+.3,()=>G.to({sh:0,h:7,glow:1.6},.22,'in').off(.24))},
      end(p){for(const a of[1.57,.05,.8,-.8])kit.cut(p,8,a,CUT);fx.coins(p,60);for(let i=0;i<110;i++)spray(p,1,11,{cell:cellOf(i%4,i%13),life:2.4,s:.55,glow:.2});fx.ring(at(room.at,.5),5.4,'#ff5a4a')}},
  ];
  // how the three strike; s: which way
  const jack=(b,s=1)=>b.to({turn:-1.1*s,rx:-1.45,ry:-1.3*s,re:-.7,rw:1.2,lean:.05},.09,'out')&&after(.1,()=>b.to({turn:1.0*s,ry:1.0*s,re:-.05,rw:1.5,lean:.35},.1,'in')),
    queen=b=>b.to({rx:-1.1,re:-1.6,rw:1,turn:-.6,lean:-.1},.1,'out')&&after(.11,()=>b.to({rx:-1.45,ry:.15,re:0,rw:1.5,turn:.45,lean:.35},.1,'in')),
    king=b=>b.to({rx:-3.0,lx:-3.0,lean:-.3},.1,'out')&&after(.11,()=>b.to({rx:-1.05,ry:.15,re:0,rw:1.35,lx:-1.1,le:0,lean:.62,hx:.1},.09,'in')),
    slam=k=>{const p=mon().chest();hit(p,k,GOLD);bump(.3+.4*k,.1);mood.flash(.16);kit.cut(p,5.8,1.52,CUT);fx.ring(at(room.at,pile+.06),5.4,GOLD);fx.dust(at(room.melee),12);fx.chips(at(room.at,pile+.2),12);spray(p,40,7,{life:1.6});if(key==='bash')fx.coins(at(room.at,pile),24);mon().act('reel',1)};
  return{
    hue:GOLD,dust:'gold',fail:'fling',
    attack(j,t,v){const h=j.h,home=slot(j),s=sideOf(home);
      if(v%2){// the jack: out on the left, out on the right, and once from above
        let q,b;after(t,()=>{look(h);h.play('fling')});after(t+.17,()=>{const p=off(s*2.5,1.75,1.3);q=K.show(HI.J,h.tip(),{hi:true,h:.4,yaw:PI,n:half(p)});q.go(p,.3,'out',.7).to({h:2.7,yaw:PI*6},.3,'out');bump(.08)});
        const pop=(d,o)=>after(t+d,()=>{b=q.court('J');b.to({out:1,...o},.12,'back');fx.ring(q.p,1.5,GOLD);glit(q.p,14,3);bump(.1)});
        pop(.48,{});after(t+.62,()=>jack(b,s));after(t+.78,()=>{const p=mid();hit(p,.35,GOLD);kit.cut(p,3.8,.45,CUT);spray(p,8,4)});
        const hop=(d,p,o={})=>{after(t+d,()=>{b.to({out:0},.08,'in')});after(t+d+.09,()=>{const a=p();q.to({yaw:q.q.c.yaw+PI*4,...o},.2,'io');q.go(a,.2,'io',.8);q.face(half(a))})};
        hop(.92,()=>off(-s*2.5,1.95,1.4));pop(1.24,{});after(t+1.36,()=>jack(b,-s));after(t+1.52,()=>{const p=mid();hit(p,.38,GOLD);kit.cut(p,3.8,-.5,CUT);spray(p,8,4)});
        hop(1.66,()=>mon().head().add(V(s*.5,1.5,.5)),{pitch:.5});pop(1.98,{rx:-2.8,re:-.3,rw:.5});after(t+2.12,()=>b.to({rx:-.9,re:0,rw:1.5,lean:.6},.1,'in'));after(t+2.22,()=>{const p=mon().head();hit(p,.85,GOLD);kit.cut(p,4.8,1.45,CUT);spray(p,20,5);fx.ring(at(room.melee,.05),3,GOLD);mon().act('reel',.8)});
        after(t+2.45,()=>{b.to({out:0},.1,'in');q.to({pitch:0},.1)});after(t+2.56,()=>{q.go(h.tip(),.24,'in',.5).to({h:.35,yaw:q.q.c.yaw+PI*4},.24,'in')});after(t+2.8,()=>{q.off(.03);h.play('guard');glit(h.tip(),8,2)});return 3.0}
      // the whole pack: a storm that closes in
      after(t,()=>{look(h);h.play('storm')});const c0=room.at.clone(),k=key==='bash'?1.15:1;
      for(let i=0;i<26;i++)after(t+.14+i*.03,()=>{const a=h.tip();for(let e=0;e<2;e++)fx.card(a,V(rr(3),4+R()*3,rr(3)).add(room.at.clone().sub(a).setY(0).multiplyScalar(1.6)),{life:.5,g:4,s:.36})});
      for(let i=0;i<44;i++)after(t+.3+i*.018,()=>{for(let e=0;e<4;e++){const y=.1+((i*3+e*5)%16)/16*3.6,r=(1.35+y*.42)*k,a=i*.37+e*1.571;fx.card(at(c0,y).add(V(Math.cos(a)*r,0,Math.sin(a)*r)),V(),{life:t+1.14-(t+.3+i*.018)+.02,s:.58,glow:.12,orb:[c0,7.5,r,.25,-.15]})}});
      for(let i=0;i<6;i++)after(t+.45+i*.12,()=>{const p=mon().chest().add(V(rr(.8),rr(.8),.4));hit(p,.12,GOLD);kit.cut(p,1.3+R()*.6,i*2.1%3.1-1.5,CUT);bump(.06)});
      after(t+.4,()=>mon().act('bound',.8));after(t+1.16,()=>{const p=mon().chest();hit(p,.9,GOLD);kit.cut(p,3.6,.4,CUT);spray(p,90,10,{life:1.7,s:.56,glow:.15});fx.ring(at(room.at,pile+.05),4.4,GOLD);mood.flash(.12);mon().act('reel',.8)});after(t+1.6,calm(j));return 1.9},
    // the queen of the pack stands in front of them, one hand up; and then she has had enough
    cover(j,t,len,lob){const h=j.h;let q,b,d,p;after(t-.02,()=>{h.look(mon().head());h.play('ward');d=mon().head().sub(h.g.position).setY(0).normalize();p=h.g.position.clone().addScaledVector(d,1.15).add(V(0,1.35,0));const n=d.clone().multiplyScalar(.5).add(V(0,.05,1)).normalize();q=K.show(HI.Q,p.clone().add(V(0,3.4,0)),{hi:true,h:2.5,yaw:PI*3,n,glow:.15});q.go(p,.16,'in').to({yaw:0},.2,'out');j.wall=p.clone();j.wall.r=1.45});
      after(t+.16,()=>{bump(.16);fx.dust(at(p),8);fx.ring(at(p,.05),2,GOLD)});after(t+.26,()=>{b=q.court('Q');b.to({out:.9,lx:-1.55,ly:.1,le:0,rx:-.5,re:-1.2,rw:.2},.2,'back');K.shield.on(p.clone().addScaledVector(d,.8).add(V(0,.12,.45)),d.clone().multiplyScalar(.62).add(V(0,.1,1)).normalize(),1.25)});
      for(let i=.42;i<len+.15;i+=.24)after(t+i,()=>{if(!j.wall)return;K.shield.beat();fx.lit(p,'#ff5a4a',16);bump(.06);if(R()<.7)spray(p.clone().addScaledVector(d,.9),2,3,{cell:cellOf(1,R()*13|0)})});
      after(t+len+.2,()=>{j.wall=null;K.shield.off();queen(b)});after(t+len+.4,()=>{h.play('fling');bump(.14);const a=b.tip(1.2);if(lob)return;for(let i=0;i<22;i++)after(i*.012,()=>{const e=mon().chest().add(V(rr(.6),rr(.7),rr(.4)));fx.card(a.clone().add(V(rr(.3),rr(.5),0)),e.sub(a).multiplyScalar(1/.22),{life:.24,g:0,drag:0,s:.42,glow:.3,cell:cellOf(1,i%13),r:V(-1.2,R()*6,0),w:V(0,24,0)});if(i%7===6){hit(mon().chest().add(V(rr(.4),rr(.4),.3)),.22,GOLD)}});after(.4,()=>{hit(mon().head(),.4,GOLD);mon().act('reel',.7);spray(mon().head(),18,5,{cell:cellOf(1,11)})})});
      after(t+len+.82,()=>{b.to({out:0},.12,'in')});after(t+len+.95,()=>q.to({yaw:PI*3},.22,'in').off(.22));after(t+len+1.15,calm(j))},
    dodge(j,t,to){step(j.h,t,to,calm(j))},
    counter(j,t){const h=j.h;let q,b;step(h,t,()=>slot(j),()=>{look(h);h.play('fling')});after(t+.36,()=>{const p=mon().head().add(V(sideOf(slot(j))*1.6,.7,.8));q=K.show(HI.J,h.tip(),{hi:true,h:.4,n:half(p)});q.go(p,.2,'out').to({h:2.6,yaw:PI*4},.2,'out')});after(t+.55,()=>{b=q.court('J');b.to({out:1,rx:-2.7,re:-.3},.1,'back')});after(t+.68,()=>b.to({rx:-.9,re:0,rw:1.5,lean:.6},.1,'in'));after(t+.78,()=>{const p=mon().head();hit(p,.95,GOLD);kit.cut(p,4.8,1.3,CUT);spray(p,26,5);mon().act('reel',.9)});after(t+1.05,()=>{b.to({out:0},.1);q.off(.25)});after(t+1.3,calm(j))},
    // a card as big as the room comes up behind the monster; the king gets out as far as his belt, and brings it down
    gate(j){const h=j.h,home=slot(j),s=sideOf(home),H=7.4,p=off(0,H*(key==='bash'?.58:.66),-2.25);let q,b;look(h);h.play('stance');mood.dim(.6);mood.wide(.75);after(.25,()=>h.play('toss'));after(.52,()=>{const a=h.tip();q=K.show(HI.K,a,{hi:true,h:.4,yaw:PI,n:V(0,.04,1),glow:.4});q.go(off(0,9.5,-1),.38,'out').to({yaw:PI*7,h:.7},.38,'lin');glit(a,14,3);bump(.1)});
      after(.95,()=>{q.go(off(0,-H*.5,-2.25),0).to({h:H,yaw:PI,roll:0,glow:.15},0);h.play('call')});after(.98,()=>{q.go(p,.42,'out');bump(.45);fx.dust(off(0,0,-1.6),20,.8);fx.chips(off(0,.2,-1.6),14);fx.ring(off(0,.08,-1.4),5.6,GOLD);if(key==='bash')fx.coins(off(0,.8,-1),26)});
      after(1.5,()=>{q.to({yaw:0},.34,'io');bump(.1)});after(1.86,()=>{b=q.court('K');b.to({out:1,rx:-.9,ry:-.5,re:-.8,rw:.2,lean:.12},.36,'back');bump(.5,.05);mood.flash(.14);fx.ring(q.p,6,GOLD);glit(q.p,40,7);spray(q.p.add(V(0,0,.4)),34,7,{life:1.6});mon().act('bound',1.6)});
      after(2.3,()=>{b.to({rx:-2.95,ry:.05,re:-.2,rw:.35,lx:-2.9,ly:-.55,le:-.4,lean:-.25,hx:.15},.38,'io')});for(let i=0;i<14;i++)after(2.3+i*.035,()=>{const e=b.tip(2.2);fx.emit(e.clone().add(V(rr(1.6),rr(1.6),rr(1))),V(),'gold',.05,.2,.3,{soft:true})});after(2.7,()=>{mood.still(1);fx.impact(b.tip(2.2),.5,GOLD);h.play('down')});after(2.78,()=>king(b));after(3.0,()=>{mood.still(0);slam(1.35);mood.shake(1)});
      after(3.3,()=>{mood.dim(0);mood.wide(0)});after(3.45,()=>b.to({out:0,lean:0,rx:-.5},.24,'in'));after(3.7,()=>{q.to({yaw:PI*3},.34,'in').off(.34);spray(q.p,30,5);calm(j)()});return 4.1},
    // Five cards, face down. Turned over one after another; the last one takes its time
    win(j,{blow,home}){const h=j.h,s=sideOf(home),n=j.big?['four','flush','royal'].indexOf(j.big):R()<.16?2:h.drawn=((h.drawn??(R()*2|0))+1)%2,H=HANDS[n],G=2.2,T1=H.at,hand=H.draw(),y0=key==='bash'?4.1:3.7,C=hand.map((cell,i)=>({cell,win:H.hit(cell),i}));mood.dim(.8);mood.wide(.85);h.play('deal');
      C.forEach((q,i)=>{const e=(i-2)*(s<0?1:-1),k=s<0?i:4-i;after(.14+i*.1,()=>{q.card=K.show(q.cell,wp(h.chest).add(V(0,.2,.3)),{h:.35,yaw:PI,roll:0});q.card.go(off((i-2)*1.42,y0-.09*(i-2)*(i-2),2.7),.42,'out',.7).to({h:1.75,yaw:PI*5,roll:(2-i)*.07},.42,'out');bump(.05)})});
      C.forEach((q,i)=>{const d=[.92,1.1,1.28,1.46,2.02][i];if(i===4){after(1.6,()=>{mood.hush(.4);mood.still(1);q.card.to({sh:.03,h:2.0},.35,'io')})}after(d-.06,()=>h.play('flip'));after(d,()=>{q.card.to({yaw:PI*4,h:i===4?2.25:1.95,sh:0,glow:.4},.16,'out');glit(q.card.p,i===4?26:8,i===4?5:2.4);fx.ring(q.card.p,i===4?3:1.3,GOLD);bump(.06+.03*i+(i===4?.2:0));if(i===4){mood.hush(0);mood.still(0);mood.flash(.14)}});after(d+.17,()=>q.card.to({h:1.75,glow:.2},.2))});
      after(G,()=>{K.title(n,off(0,y0+(key==='bash'?4.7:4.1),2.9),n===1?6.4:8.4,n===2?.95:1.3);mood.note(['สี่ใบเหมือน','ฟลัช','รอยัลฟลัช'][n]);bump(.3,.04);for(const q of C)if(q.win)q.card.to({glow:.75,gold:n===2?.25:0},.15);h.play(n===2?'call':'storm')});
      after(G+.4,()=>H.play(j,C,s,T1-G-.4));
      after(T1-.3,()=>h.play('down'));after(T1,()=>{mood.still(0);mood.hush(0);const p=mon().chest();blow(p,2.1,GOLD,[0,0,0]);mood.shake(1);mood.flash(.2);H.end(p);glit(p,50,9);fx.ring(at(room.at,.12),7.5,GOLD);fx.dust(at(room.at),16,.9);fx.chips(at(room.at,.6),12)});
      after(T1+.75,()=>{mood.wide(0);mood.dim(0);mood.note('สำเร็จ');h.play('bow')});return T1},
  };}
export const card={figure,kit,moves};
