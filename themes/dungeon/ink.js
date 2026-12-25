/* The Ink Painter: how they look and move (hero.js) and the fight (fight.js); what they paint with is in brush.js.
   Black ink, white paper, one red seal. What they paint gets up and fights; and at the end the room itself
   is a painting (paper.js), and one stroke of the brush takes the monster out of it. */
import * as T from 'three';
import { V, slab, cyl, sph, pourer, NOISE } from './world.js';
import { MARK, makeInk, brushKit, clockU } from './brush.js';
const R=Math.random,rr=k=>(R()-.5)*2*k,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),PI=Math.PI;
const cap=(r,h)=>new T.CapsuleGeometry(r,h,5,12),tor=(a,b,n=22,arc=6.2832)=>new T.TorusGeometry(a,b,7,n,arc),lathe=(l,n=18)=>new T.LatheGeometry(l.map(a=>new T.Vector2(...a)),n);
const HUE='#f4ecd8',IVORY='#f6efe0',WASH='#a9a5a3',GREY='#5d5b61',INK='#1b1a20',RED='#c8281e',SK='#f5d3b8',GH=[.85,.82,.75];

/* ---------------- the figure ---------------- */
const Z={bx:0,by:0,bz:0,hx:0,hy:0,rx:0,ry:0,rz:-.12,re:0,rw:0,rv:0,lx:0,ly:0,lz:.12,le:0,ll:0,lk:0,rl:0,rk:0,f:0,up:0,sq:1};
// at ease: the great brush stands beside them like a staff, the other hand behind the back
const RG={...Z,bx:-.02,by:.12,hy:-.06,rx:-.55,ry:-.35,re:-.75,rw:-.12,lx:.5,ly:-.45,le:-.95,ll:-.14,lk:.12,rl:.2,rk:.1};
const c=(dur,keys,o={})=>({dur,keys,...o});
const clips={
  guard:c(1,[[0,RG]],{breathe:1}),
  // sleeve swept back, the wet end low behind them
  stance:c(1.6,[[0,RG],[.3,{bx:.34,by:-.85,hy:.7,hx:-.12,rx:.55,ry:-.75,re:-.35,rw:.55,lx:-1.3,ly:.05,le:-.2,ll:-.9,lk:1.0,rl:.45,rk:.85,sq:.96},'io'],[1.6,{bx:.38}]],{tremble:1}),
  // across, down to one side, down to the other
  w1:c(.4,[[0,{...RG,by:1.05,bx:.05,rx:-1.5,ry:1.2,re:-.35,rw:1.0,ll:-.4,lk:.4}],[.06,{by:1.15}],[.2,{by:-.85,rx:-1.5,ry:-1.25,re:-.05,rw:1.35,bx:.15,lx:.7,le:-.5,ll:-.9,lk:.7,rl:.65,rk:.25},'in'],[.4,{by:-1.0,ry:-1.4},'out']],{trail:[.05,.2]}),
  w2:c(.4,[[0,{...RG,bx:-.25,by:-.3,rx:-2.9,ry:-.2,re:-.35,rw:.6,lx:-.8,ly:.6}],[.07,{bx:-.3}],[.22,{bx:.6,by:.75,rx:-.75,ry:.75,re:-.05,rw:1.35,lx:.6,le:-.5,ll:-1.0,lk:.95,rl:.6,rk:.5},'in'],[.4,{by:.9}]],{trail:[.06,.22]}),
  w3:c(.5,[[0,{...RG,bx:-.25,by:.55,rx:-2.9,ry:.5,re:-.35,rw:.6,lx:-.9,ly:.6}],[.07,{bx:-.32}],[.24,{bx:.65,by:-.75,rx:-.8,ry:-.85,re:-.02,rw:1.3,lx:.8,le:-.4,ll:-1.1,lk:1.0,rl:.65,rk:.5,sq:.95},'in'],[.5,{by:-.9,sq:1}]],{trail:[.06,.25]}),
  // the seal, from the left hand, straight ahead
  stamp:c(.7,[[0,RG],[.16,{bx:-.2,by:.55,rx:.3,ry:-.4,re:-.4,rw:.4,lx:-2.2,ly:.2,le:-1.6,ll:-.4,lk:.4},'out'],[.27,{bx:.4,by:-.6,lx:-1.5,ly:-.1,le:0,ll:-1.0,lk:.85,rl:.65,rk:.25},'in'],[.7,{}]]),
  // painting fast, big sweeps in the air
  paint:c(1.2,[[0,RG],[.12,{bx:-.1,by:.7,hx:-.2,rx:-2.5,ry:.6,re:-.3,rw:.7,lx:.6,ly:-.4,le:-.7,ll:-.5,lk:.5,rl:.45,rk:.35},'out'],[.28,{by:-.6,rx:-1.6,ry:-.9,rw:1.2},'io'],[.44,{by:.5,rx:-1.0,ry:.5,rw:1.4,bx:.2},'io'],[.6,{by:-.5,rx:-2.6,ry:-.6,rw:.6,bx:-.15},'io'],[.78,{by:.6,rx:-1.5,ry:.8,rw:1.2,bx:.1},'io'],[.95,{by:-.7,rx:-1.3,ry:-1.0,rw:1.3,bx:.2},'io'],[1.2,{}]],{trail:[.05,.98]}),
  flick:c(.34,[[0,{...RG,by:.5,rx:-1.6,ry:.6,re:-1.1,rw:.4}],[.13,{by:-.45,rx:-2.0,ry:-.6,re:-.1,rw:.9,bx:-.1,ll:-.5,lk:.4},'in'],[.34,{}]],{trail:[.03,.15]}),
  ward:c(.4,[[0,{...RG,bx:.3,rx:-.4,ry:.5,re:-.2,rw:1.4,by:.5}],[.18,{bx:-.12,by:-.35,hx:-.1,rx:-2.5,ry:-.7,re:-.1,rw:.5,lx:-1.45,ly:.1,le:-.1,ll:-.7,lk:.75,rl:.55,rk:.4},'out']],{trail:[.02,.18],tremble:1}),
  // the brush goes down on the floor, and the floor takes the ink
  dip:c(1.7,[[0,RG],[.3,{bx:-.3,by:0,hx:-.2,rx:-2.8,ry:.15,re:-.35,rw:1.2,lx:-2.5,ly:-.35,le:-.5,ll:-.15,lk:.1,up:.1,sq:1.04},'out'],[.46,{bx:.75,hx:.1,rx:-1.0,ry:.1,re:-.1,rw:1.95,lx:-1.0,ly:-.35,le:-.2,ll:-1.1,lk:1.5,rl:.5,rk:1.3,up:0,sq:.92},'in'],[.7,{sq:1}],[1.7,{bx:.7}]],{trail:[.3,.47]}),
  // nothing moves
  still:c(1.4,[[0,RG],[.5,{bx:.3,by:1.15,hy:-1.0,hx:-.15,rx:-.9,ry:1.3,re:-.5,rw:1.2,lx:.4,ly:-.3,le:-.8,ll:-1.0,lk:1.1,rl:.5,rk:.95,sq:.96},'io'],[1.4,{by:1.22}]]),
  one:c(1.1,[[0,{...RG,bx:.3,by:1.25,rx:-1.2,ry:1.4,re:-.4,rw:1.3,ll:-1.0,lk:1.1,rl:.5,rk:.95}],[.13,{bx:.12,by:-1.0,hy:.6,rx:-1.5,ry:-1.5,re:0,rw:1.45,lx:.9,ly:.5,le:-.2,ll:-1.15,lk:.8,rl:.9,rk:.2},'in'],[1.1,{by:-1.15,ry:-1.65},'out']],{trail:[.01,.18]}),
  brace:c(.4,[[0,RG],[.25,{bx:.45,by:0,rx:-1.4,ry:.35,re:-1.0,lx:-1.5,ly:-.35,le:-1.1,ll:-.8,lk:.9,rl:.6,rk:.7,hx:.2},'out']],{tremble:1}),
};
const lit='(.5+.5*clamp(dot(n,normalize(vec3(.25,.8,.55))),0.,1.)+.12*abs(n.z))';
// a mantle with hills in the mist on it, black where it has been standing in the ink
const mantle=color=>new T.ShaderMaterial({side:T.DoubleSide,uniforms:{c:{value:new T.Color(color)}},vertexShader:'varying vec2 w;varying vec3 n;void main(){w=uv;n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 w;varying vec3 n;uniform vec3 c;'+NOISE+`void main(){vec3 o=vec3(.93,.88,.78);for(int j=0;j<3;j++){float f=float(j),h=.72-f*.2+.3*(ns(vec3(w.x*3.4+f*5.,f,1.))-.5)+.1*ns(vec3(w.x*13.,f,3.)),y=h-w.y;o=mix(o,vec3(.05,.05,.06),smoothstep(0.,.02,y)*(.25+.2*f+.35*smoothstep(.06,0.,y))*smoothstep(.3,.02,y));}
    float b=.2+.17*ns(vec3(w.x*5.,2.,5.))+.06*ns(vec3(w.x*17.,1.,5.));o=mix(o,vec3(.02,.02,.026),smoothstep(b+.05,b-.05,w.y));o=mix(o,vec3(.8,.05,.03),smoothstep(.09,.082,length((w-vec2(.68,.84))*vec2(.62,1.))));gl_FragColor=vec4(o*(.3+.62*abs(n.z)+.12*max(0.,n.y)),1.);}`});
const hatM=()=>new T.ShaderMaterial({...MARK,side:T.DoubleSide,vertexShader:'varying vec3 p,n;void main(){p=position;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec3 p,n;'+NOISE+`void main(){float r=length(p.xz),a=atan(p.z,p.x),s=a/6.2832+.5;vec3 o=vec3(.95,.9,.79);o*=.93+.1*ns(vec3(cos(a)*30.,sin(a)*30.,r*9.));o*=1.-.16*smoothstep(.42,.5,abs(fract(s*16.)-.5));
    float w=.055*(1.1-s*.75)+.02*ns(vec3(s*9.,1.,1.)),d=abs(r-.31-.012*sin(a*3.)),br=ns(vec3(r*70.,s*5.,2.));float e=smoothstep(w,w-.012,d)*step(.045,s)*(1.-smoothstep(1.02-s*.42,1.1-s*.42,br));o=mix(o,vec3(.015,.014,.018),e);
    vec2 q=p.xz-vec2(.13,.41);o=mix(o,vec3(.85,.05,.03),smoothstep(.05,.044,max(abs(q.x),abs(q.y))));o=mix(o,vec3(.03,.025,.03),smoothstep(.5,.508,r));if(p.y<-.004)o*=.35;gl_FragColor=vec4(o*${lit},1.);}`});
const scrollM=()=>new T.ShaderMaterial({...MARK,side:T.DoubleSide,uniforms:{t:clockU,k:{value:0}},vertexShader:`uniform float t,k;varying vec2 w;varying vec3 n;vec3 P(float s){float a=s*5.4-t*(.45)-k*1.6,r=.66+.1*k+.05*sin(s*7.+t);return vec3(sin(a)*r,.62+(s-.5)*.75+.05*sin(s*9.-t*2.1)+.12*k*sin(s*6.),cos(a)*r);}
    void main(){w=uv;float s=uv.x;vec3 p=P(s),g=normalize(P(s+.01)-p),u=normalize(vec3(p.x,0.,p.z));vec3 up=normalize(cross(g,u));if(up.y<0.)up=-up;n=normalize(normalMatrix*u);float e=.105*smoothstep(0.,.02,s)*smoothstep(1.,.98,s);p+=up*(uv.y-.5)*2.*e+u*.02*sin(s*20.+t*3.);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
  fragmentShader:'varying vec2 w;varying vec3 n;'+NOISE+`void main(){vec3 o=vec3(.95,.9,.79);float x=w.x*13.,y=w.y;for(int j=0;j<2;j++){float f=float(j),h=.72-f*.28+.55*(ns(vec3(x*.9+f*4.,f,1.))-.5)+.12*ns(vec3(x*4.,f,3.)),d=h-y;o=mix(o,vec3(.04,.04,.05),smoothstep(0.,.03,d)*(.3+.3*f+.3*smoothstep(.1,0.,d))*smoothstep(.5,.0,d));}
    float e=min(y,1.-y);o=mix(o,vec3(.03,.025,.03),smoothstep(.09,.07,e));o=mix(o,vec3(.8,.05,.03),step(abs(w.x-.93),.012)*step(abs(y-.32),.13));o=mix(o,vec3(.75,.06,.04),step(.988,w.x)+step(w.x,.012));gl_FragColor=vec4(o*(.62+.4*abs(n.z)),1.);}`});
const figure={
  clips,skin:SK,tall:.16,light:true,tip:1.42,base:1.12,trail:[[.62,.6,.54],[.62,.6,.54]],
  // the wet end leaves ink in the air, not light
  wake:()=>new T.ShaderMaterial({...MARK,depthWrite:false,side:T.DoubleSide,uniforms:{h:{value:0}},vertexShader:'attribute float a;varying float q,e;varying vec3 p;void main(){q=a;e=mod(float(gl_VertexID),2.);p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float q,e;varying vec3 p;'+NOISE+'void main(){float b=ns(vec3(e*13.,q*2.,1.))*.6+ns(vec3(e*31.,q*3.,4.))*.4,k=smoothstep(1.02-q,1.12-q,1.-b*.0+.0)*step(1.-q,b+.12),r=min(min(e,1.-e)*2.6,q*3.);if(k*r<.02)discard;gl_FragColor=vec4(mix(vec3(.93,.88,.77),vec3(.0065,.006,.008),smoothstep(.1,.24,r)),k*smoothstep(.0,.08,r));}'}),
  cape:color=>({color,wide:.6,mat:mantle}),
  head(p,m,color){p(sph(.312,16),INK,0,.31,-.06,0,0,0,[1.02,1,1]);p(sph(.284,16),SK,0,.25,.035);
    // hair parted over the brow, two long locks, a calm mouth
    for(const s of[-1,1]){p(sph(.13,9),INK,s*.12,.44,.14,0,0,s*.55,[1.25,.55,.7]);p(sph(.08,8),INK,s*.245,.36,.12,0,0,s*-.2,[.7,1.4,.8]);p(cap(.036,.34),INK,s*.275,.08,.1,.06,0,s*.05);p(new T.ConeGeometry(.034,.16,6),GREY,s*.29,-.2,.115,PI);p(slab(.1,.018,.02,.006),INK,s*.108,.362,.273,0,0,s*-.06);p(slab(.075,.02,.012,.004),'#c8281e',s*.15,.232,.288,0,s*.5,s*.35)}
    p(slab(.058,.013,.018,.005),'#a34a3e',0,.148,.274);p(new T.OctahedronGeometry(.026),RED,0,.415,.281,0,0,0,[.7,1.5,.4]);
    // the cord of the hat
    for(const s of[-1,1])p(cyl(.011,.011,.44,5),RED,s*.24,.2,.13,-.25,0,s*.42)},
  body(p,m,color){p(lathe([[.01,0],[.2,.03],[.215,.2],[.215,.38],[.14,.49],[.01,.5]]),IVORY,0,0,0,0,0,0,[1,1,.9]);
    for(const s of[1,-1]){p(slab(.085,.46,.035,.012),INK,s*.07,.33,.185,-.1,s*.18,s*.42);p(slab(.03,.45,.03,.008),s>0?RED:IVORY,s*.022,.315,.2,-.1,s*.18,s*.42)}
    for(const s of[-1,1])p(sph(.12,10),IVORY,s*.27,.43,0,0,0,0,[1,.85,1]);
    // the sash is the wearer's own colour; a seal hangs from it
    p(cyl(.226,.24,.13,18),color,0,.11,0,0,0,0,[1,1,.92]);p(tor(.236,.014,22),INK,0,.11,0,1.57,0,0,[1,.92,1]);p(slab(.075,.075,.075,.012),RED,.16,.0,.2,0,.5);p(cyl(.008,.008,.12,4),RED,.15,.08,.21)},
  // the robe goes from paper to ink on its way down
  skirt(p){const L=[[.205,.06],[.245,-.08],[.29,-.2],[.335,-.31],[.38,-.41],[.42,-.49]],C=[IVORY,IVORY,'#cfcac2','#77747a',INK];for(let i=0;i<5;i++)p(lathe([L[i],L[i+1]],22),C[i]);for(let i=0;i<13;i++){const a=i/13*6.283+.2,h=.1+.09*((i*5%7)/6);p(new T.ConeGeometry(.05,h*2,5),i%3?'#77747a':INK,Math.sin(a)*(.352+.0),-.31+h*.3,Math.cos(a)*.352,-.33*Math.cos(a),0,.33*Math.sin(a),[1,1,.35])}p(lathe([[.415,-.485],[.2,-.25]],18),'#0e0d11')},
  arm(p){p(cap(.092,.13),IVORY,0,-.1,0)},
  // sleeves that hang wide, wet at the edge
  fore(p){p(cyl(.088,.19,.22,14),IVORY,0,-.09,0);p(cyl(.19,.215,.05,14),GREY,0,-.222,0);p(cyl(.215,.222,.026,14),INK,0,-.258,0);p(cyl(.2,.2,.012,14),'#8e1c14',0,-.258,0)},
  hand(p){p(sph(.076,10),SK,0,-.03,0)},
  thigh(p){p(cap(.1,.14),GREY,0,-.12,0)},
  shin(p){p(cap(.08,.14),INK,0,-.1,0)},
  foot(p){p(slab(.15,.08,.26,.035),INK,0,-.02,.045);p(slab(.17,.03,.29,.012),IVORY,0,-.072,.045)},
  // a brush as tall as they are
  held(p,m){p(cyl(.03,.034,1.62,10),'#2a1712',0,0,.12,1.57);for(const z of[-.66,-.2,.3])p(tor(.036,.01,10),RED,0,0,z);m(sph(.045,8),'#d9a441',0,0,-.72);m(cyl(.05,.075,.13,12),'#d9a441',0,0,.94,1.57);p(tor(.055,.016,12),RED,0,0,.86);
    p(lathe([[.07,0],[.105,.1],[.112,.2],[.085,.31]],14).rotateX(PI/2),'#efe6d3',0,0,1.0);p(lathe([[.112,.18],[.098,.3],[.06,.42],[.004,.56]],14).rotateX(PI/2),'#0d0c10',0,0,1.0)},
  extra({neck,held,spin,dress,o}){
    const hat=new T.Mesh(new T.ConeGeometry(.52,.25,40,6,true),hatM());hat.position.set(0,.625,-.05);hat.rotation.x=-.2;hat.castShadow=true;neck.add(hat);dress(neck,p=>p(sph(.026,7),RED,0,.75,-.077));
    const scroll=new T.Mesh(new T.PlaneGeometry(1,1,90,1),scrollM());scroll.frustumCulled=false;spin.add(scroll);
    // a red tassel on the end of the brush
    const tail=[];let at=held;for(let i=0;i<3;i++){const n=new T.Group;n.position.set(0,i?-.1:-.03,i?0:-.7);at.add(n);dress(n,p=>p(i<2?cyl(.012,.012,.1,5):new T.ConeGeometry(.045,.2,7),RED,0,i<2?-.05:-.08,0));tail.push(n);at=n}
    let k=0,next=1;const P=V(),u=scroll.material.uniforms;
    return(dt,now,fx,name)=>{const busy=/stance|w[123]|paint|dip|still|one|ward|stamp/.test(name);k+=((busy?1:0)-k)*(1-Math.exp(-dt*5));u.k.value=k;scroll.visible=!o.wrap&&!/sit|slump|flung/.test(name);scroll.material.uniforms.t=clockU;hat.visible=!o.wrap;tail.forEach((n,i)=>{n.rotation.z=Math.sin(now*2.2-i)*.16;n.rotation.x=Math.sin(now*1.7-i*.8)*.14});
      if(fx&&fx.ink&&dt>0&&o.hide<.5&&!o.wrap&&held.visible&&(next-=dt)<0){next=busy?.07:.5+R()*.6;held.localToWorld(P.set(0,0,1.5));fx.ink(P,V(rr(.15),-.1,rr(.15)),{s:.045,g:6,mark:.6})}}},
};

/* ---------------- fx.js asks for the set of one room ---------------- */
function kit(S,cam,fx){if(!fx.ink)fx.extra.push(makeInk(S,fx));return brushKit(S,cam,fx)}

/* ---------------- the fight ---------------- */
function moves(X){
  const {fx,kit,room,key,FL,pile,after,at,wp,bump,hit,look,slot,around,mood}=X,K=kit.brush,mon=()=>X.mon,sideOf=h=>Math.sign(h.x-room.at.x)||1,mid=k=>mon().chest().lerp(mon().head(),k);
  const splash=(p,n=16,v=4,o={})=>{for(let i=0;i<n;i++)fx.ink(p.clone().add(V(rr(.3),rr(.4),rr(.3))),V(rr(1),rr(1)+.4,rr(1)).normalize().multiplyScalar(v*(.35+R()*.9)),{s:.06+R()*.08,...o})};
  const blots=(p,n=6,r=1.4,s=.3)=>{for(let i=0;i<n;i++){const a=R()*6.283,q=Math.sqrt(R())*r;fx.blot(at(p,.02+R()*.02).add(V(Math.cos(a)*q,0,Math.sin(a)*q)),s*(.4+R()),{life:1.6+R()*1.4})}};
  // gone into a blot, and out of another one
  const step=(h,t,to,then)=>{after(t,()=>{const p=h.g.position.clone();splash(p.clone().add(V(0,.8,0)),16,2.6);fx.blot(at(p,.03),.75,{life:1.3});h.cut();h.ghost(GH,.3);h.hide=1;h.go(to,.13,'io')});after(t+.16,()=>{h.hide=0;const p=h.g.position.clone();splash(p.clone().add(V(0,.8,0)),12,2.2);fx.blot(at(p,.03),.65,{life:1.1});then&&then()})};
  const calm=j=>()=>{look(j.h);j.h.play('guard')};
  const flock=(from,n,t0,gap,o={},each)=>{for(let i=0;i<n;i++)after(t0+i*gap,()=>{const q=from(i);splash(q,5,1.6);K.crane(q,()=>mid((i%3)*.35).add(V(((i%3)-1)*.35,0,.2)),{dur:.72,size:.95,side:i%2?1:-1,up:1.2+(i%3)*.7,...o,done:p=>each(p,i,i===n-1)})})};
  return{
    hue:HUE,dust:'ink',fail:'w3',
    attack(j,t,v){const h=j.h,home=slot(j),s=sideOf(home);
      if(v%2){// a few flicks of the brush, and every one of them flies
        after(t,()=>{look(h);h.play('stance')});for(let i=0;i<3;i++)after(t+.22+i*.24,()=>{h.play('flick');const p=h.g.position.clone().add(V(-s*(.3-.5*i)*1,2.0+.35*(i%2),.35));for(const e of[-1,1])K.stroke(p,[[0,0],[e*.35,.42],[e*.85,.12]],{w:.1,dur:.1,life:.24,fade:.2,drops:1})});
        flock(i=>h.g.position.clone().add(V(-s*(.3-.5*((i/2|0)%3)),2.0+.3*(i%3),.35)),7,t+.38,.13,{},(p,i,last)=>{hit(p,last?.75:.2,HUE);splash(p,last?26:9,last?5:3.4);if(last){mon().act('reel',.8);fx.ring(at(room.melee,.05),3,HUE)}});
        after(t+1.35,calm(j));return 2.1}
      // 大, "great": three strokes across the monster, and the seal under it
      const p=()=>mid(.4).add(V(0,.15,.4)),B=2.05,L=[];after(t,()=>{look(h);h.play('stance');mood.paper(p(),4.6,.42)});
      [['w1',.3,[[-B*1.05,.42],[0,.62],[B*1.08,.5]],.4,-.05],['w2',.6,[[.02,B*1.05],[.05,-.2],[-B*.98,-B*.92]],.42,.9],['w3',.92,[[.05,.4],[.35,-.65],[B*1.05,-B*.95]],.52,-.75]].forEach(([n,q,l,w,a],i)=>{after(t+q-.14,()=>{look(h);h.play(n)});after(t+q,()=>{const c=p();L.push(K.stroke(c,l,{w,dur:.13,life:9,fade:.3,dry:.8}))});after(t+q+.1,()=>{hit(mid(.2+i*.2),.28+.06*i,HUE);bump(.12)})});
      after(t+1.24,()=>h.play('stamp'));after(t+1.44,()=>K.seal(p().add(V(B*.95,-B*.62,.1)),.8,{life:.55,done:()=>{bump(.3,.06)}}));
      after(t+1.7,()=>{const q=mid(.3);for(const l of L){l.burst(16,5);l.off()}hit(q,.95,HUE);mon().act('reel',.9);splash(q,34,6);blots(room.melee,7,1.6);fx.ring(at(room.melee,.05),3.4,HUE);mood.paint(q,.42)});after(t+2.0,calm(j));return 2.3},
    // one upward sweep, and there is a screen with mountains on it; what hits it only wets the paper
    cover(j,t,len,lob){const h=j.h;let q;after(t-.05,()=>{h.look(mon().head());h.play('ward');const d=mon().head().sub(h.g.position).setY(0).normalize();q=at(h.g.position.clone().addScaledVector(d,1.15),.03);K.screen.open(q,d.clone().multiplyScalar(.55).add(V(0,0,1)).normalize());j.wall=q.clone().add(V(0,1.0,0));j.wall.r=1.5;fx.ring(at(q,.05),2.2,HUE);bump(.12);splash(q.clone().add(V(0,.4,0)),14,3)});
      for(let k=.4;k<len+.2;k+=.13)after(t+k,()=>{if(!j.wall)return;K.screen.heat(.2);if(R()<.6)splash(j.wall.clone().add(V(rr(.8),rr(.7),.2)),2,2.4)});
      after(t+len+.25,()=>{j.wall=null;h.look(mon().head());h.play('flick')});if(!lob)flock(()=>q.clone().add(V(rr(.6),1.2+rr(.3),.2)),3,t+len+.3,.1,{dur:.55,up:.9},(p,i,last)=>{hit(p,last?.5:.18,HUE);splash(p,last?18:8,4);last&&mon().act('reel',.7)});
      after(t+len+.6,()=>K.screen.off());after(t+len+1.05,calm(j))},
    dodge(j,t,to){step(j.h,t+.01,to,calm(j))},
    counter(j,t){const h=j.h;step(h,t,()=>{const q=mon().head(),d=slot(j).sub(q).setY(0).normalize();return at(q.addScaledVector(d,1.6))},()=>{look(h);h.play('w3')});after(t+.36,()=>{const p=mon().head();K.stroke(p.clone().add(V(0,0,.4)),[[-.9,1.5],[.3,.5],[.7,-1.5]],{w:.36,dur:.1,life:.35,fade:.3});hit(p,.95,HUE);mon().act('reel',.9);splash(p,26,5)});step(h,t+.98,()=>slot(j),calm(j))},
    // a tiger, painted in five strokes: it opens its eyes, and gets off the paper
    gate(j){const h=j.h,home=slot(j),s=sideOf(home),p=at(home).add(V(s*.25,0,-2.15)),sc=key==='bash'?1.65:1.5,c=()=>p.clone().add(V(0,1.35*sc,0)),L=[];look(h);h.play('stance');mood.wide(.55);after(.08,()=>mood.paper(at(room.at,1.5).lerp(p,.35),8.5,.8));
      after(.4,()=>h.play('paint'));const f=-s;[[[-1.5,.1],[0,.95],[1.35,.55],.3],[[-1.3,-.1],[-1.5,-.8],[-1.05,-1.55],.26],[[1.0,.1],[1.3,-.7],[1.0,-1.6],.26],[[-1.4,.2],[-2.3,.5],[-2.0,1.5],.15],[[1.2,1.05],[2.1,1.15],[2.05,.2],.24]].forEach(([a,b,d,w],i)=>after(.52+i*.135,()=>{L.push(K.stroke(c(),[a,b,d].map(([x,y])=>[x*f*sc*.72,y*sc*.72]),{w:w*sc*.8,dur:.11,life:9,fade:.35}));bump(.04)}));
      after(1.3,()=>{K.tiger.wake(p,room.at,sc);for(const l of L){l.off();l.burst(10,3)}fx.ring(at(p,.05),3.6,HUE);splash(c(),26,4);bump(.2)});
      after(1.62,()=>{K.tiger.pose('roar',14);mon().act('bound',2.2);bump(.45,.05);for(let i=0;i<3;i++)after(i*.09,()=>{fx.ring(K.tiger.head,2+i*1.3,HUE);bump(.25)});h.play('stamp')});
      const by=()=>{const d=p.clone().sub(room.at).setY(0).normalize();return at(room.at.clone().addScaledVector(d,key==='bash'?2.5:2.2),pile*.35)};
      after(2.12,()=>K.tiger.pose('crouch',18));after(2.34,()=>{K.tiger.pose('leap',26);K.tiger.go(by(),.34,2.1);splash(p.clone().add(V(0,.3,0)),18,4);blots(p,4,.9,.4)});
      after(2.6,()=>K.tiger.pose('rear',20));after(2.68,()=>{hit(mon().head(),.6,HUE);bump(.4,.05);mon().act('reel',.6);splash(mid(.6),20,5)});
      [['left',2.86,1],['right',3.1,-1],['left',3.32,1]].forEach(([n,q,e],i)=>{after(q-.02,()=>K.tiger.pose(n,34));after(q+.06,()=>{const c=mid(.45).add(V(0,0,.5));for(let k=-1;k<2;k++)K.stroke(c.clone().add(V(k*.42,k*-.1,0)),[[e*.75,1.25],[e*.35,.1],[-e*.8,-1.1]],{w:.13,dur:.07,life:.2,fade:.3,drops:.5});hit(c,.32+.05*i,HUE);splash(c,10,4.5);bump(.2)})});
      after(3.56,()=>K.tiger.pose('rear',24));after(3.72,()=>{K.tiger.pose('bite',40);const q=mon().head();hit(q,1.25,HUE);bump(.7,.12);mood.flash(.2);mon().act('reel',1.1);splash(q,44,7);fx.ring(at(room.at,pile+.06),5.4,HUE);fx.dust(at(room.melee),12)});
      after(3.98,()=>{const q=K.tiger.at.add(V(0,1.2,0));K.tiger.melt();splash(q,40,5);blots(q,8,1.6,.4);mood.paint(q,.6);mood.wide(0)});after(4.1,calm(j));return 4.35},
    // The brush touches the floor, and the room is a painting. Nothing moves. One stroke from edge to edge: there is no monster in the painting any more. Then the seal.
    win(j,{blow,home,last}){const h=j.h,s=sideOf(home),T1=5.0,f=-s;let c,l;h.play('dip');mood.wide(.7);
      after(.42,()=>{const p=at(home,.04),d=mid(0).sub(home).setY(0).normalize();p.addScaledVector(d,1.1);bump(.3,.05);fx.ring(p,2.6,HUE);splash(p.clone().add(V(0,.1,0)),30,4.6);blots(p,7,.9,.5);mood.paper(p,30,1.25)});for(let i=0;i<5;i++)after(.6+i*.12,()=>bump(.05+i*.012));
      after(1.75,()=>mon().act('snarl',1.2));after(1.9,()=>{look(h);h.play('still')});after(2.55,()=>{mood.still(1);c=mid(.4)});
      // the stroke
      after(3.0,()=>{h.play('one');h.ghost(GH,.5)});after(3.06,()=>{l=K.stroke(c,[[-f*6.4,-.55],[0,.42],[f*5.6,.12]],{w:key==='bash'?2.75:2.3,dur:.2,life:9,fade:.75,dry:.85,drops:4});bump(.25)});
      after(3.24,()=>{mood.erase(1);bump(.5,.06)});after(3.62,()=>{h.look(at(home).multiplyScalar(2).sub(room.at));h.play('guard')});
      after(3.78,()=>l.off());after(4.42,()=>h.play('stamp'));
      after(4.6,()=>K.seal(c.clone().add(V(f*1.1,-.35,.3)),1.0,{life:.75,tilt:-.07,done:()=>{bump(.55,.05);splash(c.clone().add(V(f*1.1,-.35,.4)),14,4,{red:true})}}));
      after(T1,()=>{mood.still(0);const p=c.clone();mood.paint(p.clone().add(V(f*1.1,-.35,0)),.75);blow(p,1.7,HUE,[0,0,0]);mood.flash(.12);mood.shake(.7);splash(p,120,8.5,{life:1.9});splash(p,16,6,{red:true});blots(room.at,16,2.6,.55);fx.ring(at(room.at,.12),7.5,HUE);fx.ring(at(room.at,.5),4.4,'#ff5a4a')});
      // if somebody still has to fight it, the ink runs back together
      if(!last)after(T1+.95,()=>{mood.erase(0);const p=mid(.2);splash(p,40,5);blots(room.at,8,2,.5);fx.ring(at(room.at,pile),4.5,HUE);mon().act('reel',1)});
      after(T1+.7,()=>mood.wide(0));after(T1+.8,calm(j));return T1},
  }}
export const ink={figure,kit,moves};
