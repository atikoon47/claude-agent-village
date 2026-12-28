/* The Sakura Samurai: how they look and move (hero.js), the blossoms, the tree and the moon (fx.js), and one sword (fight.js).
   They stand still. The sword stays in its sheath until it is needed, and the wound opens when it is back in. */
import * as T from 'three';
import { V, slab, cyl, sph, pourer, ground, NOISE } from './world.js';
const R=Math.random,rr=k=>(R()-.5)*2*k,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),io=x=>x*x*(3-2*x),out=x=>1-Math.pow(1-x,3);
const cap=(r,h)=>new T.CapsuleGeometry(r,h,5,12),tor=(a,b,n=22,arc=6.2832)=>new T.TorusGeometry(a,b,7,n,arc),cone=(a,h,n=5)=>new T.ConeGeometry(a,h,n);
const PINK='#ffb3d1',CUT=[3.4,.5,1.6],GD='#eab14a',WHITE='#fff1f3',ROSE='#e2568a',DEEP='#b83a6c',SK='#f7cfae',HAIR='#33203a';
// five petals and a heart
const flower=(p,x,y,z,s=1,col='#ff9cc2',ry=0)=>{const c=Math.cos(ry),q=Math.sin(ry);for(let i=0;i<5;i++){const a=i*1.2566,u=Math.sin(a)*.05*s;p(sph(.036*s,7),i%2?col:'#ffc4db',x+u*c,y+Math.cos(a)*.05*s,z-u*q,0,ry,-a,[.85,1.2,.5])}p(sph(.022*s,6),'#ffd75e',x+q*.02*s,y,z+c*.02*s)};
const blade=()=>{const s=new T.Shape;s.moveTo(-.03,0);s.quadraticCurveTo(-.045,.75,.07,1.36);s.lineTo(.085,1.24);s.quadraticCurveTo(.012,.7,.028,0);return new T.ExtrudeGeometry(s,{depth:.008,bevelThickness:.008,bevelSize:.008,bevelSegments:1,curveSegments:9})};
const hilt=(p,m)=>{p(cyl(.026,.026,.34,8),'#fff3f5',0,0,-.09,1.57);for(let i=0;i<4;i++)p(tor(.027,.009,8),ROSE,0,0,-.21+i*.075);m(sph(.034,7),GD,0,0,-.27);for(let i=0;i<5;i++){const a=i*1.2566;m(cyl(.035,.035,.02,8),GD,Math.sin(a)*.04,Math.cos(a)*.04,.09,1.57)}};

/* ---------------- the figure ---------------- */
const Z={bx:0,by:0,bz:0,hx:0,hy:0,rx:0,ry:0,rz:-.12,re:0,rw:0,rv:0,lx:0,ly:0,lz:.12,le:0,ll:0,lk:0,rl:0,rk:0,f:0,up:0,sq:1};
// weight low, left hand on the sheath, right hand just over the hilt
const IG={...Z,bx:.2,by:.3,hy:-.27,hx:-.12,rx:-.72,ry:.62,re:-.75,lx:.12,ly:.05,le:-1.0,ll:-.55,lk:.6,rl:.45,rk:.5};
const LOW={...IG,bx:.6,by:.62,hy:-.5,hx:-.42,rx:-.7,ry:.95,re:-.8,lx:.35,ly:.05,le:-1.15,ll:-1.2,lk:1.5,rl:.35,rk:1.25,sq:.95};
const OUT={bx:.42,by:-.85,hy:.7,hx:-.25,rx:-1.4,ry:-1.3,re:-.02,rw:1.5,lx:.75,ly:.25,le:-.5,ll:-1.25,lk:1.05,rl:.85,rk:.2,sq:1};
const c=(dur,keys,o={})=>({dur,keys,...o});
// bare: from when to when the sword is out of the sheath
const clips={
  guard:c(1,[[0,IG]],{breathe:1}),
  stance:c(2.2,[[0,IG],[.45,LOW,'io'],[2.2,{bx:.64}]]),
  draw:c(.6,[[0,LOW],[.05,{by:.72}],[.13,OUT,'in'],[.6,{by:-.95,ry:-1.45}]],{trail:[.05,.2],bare:[.04,9]}),
  // past the monster, back to it, blade low: nothing has happened yet
  zan:c(1,[[0,OUT],[.3,{...Z,bx:.1,by:-.25,hx:.12,hy:.1,rx:.15,ry:-.75,re:-.05,rw:1.1,lx:.15,le:-.5,ll:-.4,lk:.3,rl:.35,rk:.2},'out'],[1,{hx:.18}]],{bare:[0,9]}),
  // the point finds the sheath, and it slides home: the click is at .7
  sheathe:c(1.1,[[0,{...Z,bx:.1,by:-.25,hx:.15,hy:.1,rx:.15,ry:-.75,re:-.05,rw:1.1,lx:.15,le:-.6,ll:-.4,lk:.3,rl:.35,rk:.2}],[.3,{by:.25,rx:-1.25,ry:.55,re:-.7,rw:2.5,rv:.3,lx:.1,le:-1.0,hx:.25,hy:-.1},'io'],[.6,{rx:-.95,ry:.6,re:-.8,rw:2.7}],[.7,{...IG,bx:.12,hx:.28,ll:-.35,lk:.3,rl:.3,rk:.25},'in'],[1.1,{hx:.2}]],{bare:[0,.68]}),
  s1:c(.36,[[0,{...IG,by:-1.0,rx:-1.5,ry:-1.7,re:-.3,rw:1.2,bx:.2,ll:-.6,lk:.6,rl:.4,rk:.3}],[.13,{by:.85,rx:-1.25,ry:.85,re:-.03,rw:1.5,bx:.38,ll:-1.0,lk:.85,rl:.7,rk:.25},'in'],[.36,{by:1.05,ry:1.15},'out']],{trail:[.02,.18],bare:[0,9]}),
  s2:c(.36,[[0,{...IG,by:1.0,rx:-.7,ry:1.2,re:-.3,rw:1.5,bx:.35,ll:.3,lk:.4,rl:-.8,rk:.8}],[.13,{by:-.9,rx:-2.1,ry:-1.1,re:-.03,rw:1.45,bx:.05,ll:.5,rl:-.95},'in'],[.36,{by:-1.1,ry:-1.4},'out']],{trail:[.02,.18],bare:[0,9]}),
  s3:c(.75,[[0,{...IG,bx:-.3,by:-.2,rx:-2.95,ry:-.05,re:-.55,rw:.4,lx:-2.6,ly:-.35,le:-.6,ll:-.8,lk:.6,rl:.2,rk:.4,up:.1}],[.16,{bx:-.36,up:.16}],[.26,{bx:.85,by:.1,rx:-1.0,re:0,rw:1.4,lx:-.85,ly:-.1,le:-.2,ll:-1.15,lk:1.15,rl:.75,rk:.55,hx:-.45,up:0,sq:.93},'in'],[.75,{sq:1}]],{trail:[.15,.34],bare:[0,9]}),
  ward:c(.35,[[0,IG],[.16,{bx:.12,by:-.2,hy:.15,rx:-1.35,ry:.25,re:-.55,rw:.45,lx:-1.3,ly:-.2,le:-.6,ll:-.6,lk:.6,rl:.5,rk:.5},'out']],{bare:[.05,9]}),
  brace:c(.4,[[0,IG],[.25,{bx:.5,by:0,rx:-1.4,ry:.4,re:-1.2,lx:-1.4,ly:-.4,le:-1.2,ll:-.8,lk:.9,rl:.6,rk:.7,hx:.2},'out']],{tremble:1}),
};
// white silk that turns to the wearer's own colour at the hem, with blossoms on it
const silk=color=>new T.ShaderMaterial({side:T.DoubleSide,uniforms:{c:{value:new T.Color(color)}},vertexShader:'varying vec2 w;varying vec3 n;void main(){w=uv;n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 w;varying vec3 n;uniform vec3 c;'+NOISE+`void main(){vec3 q=mix(c*.85,vec3(.95,.84,.86),smoothstep(.02,.62,w.y));vec2 g=vec2(w.x*2.6,w.y*3.4),o=floor(g);float h=h1(vec3(o,3.));vec2 p=fract(g)-.5-(vec2(h,h1(vec3(o,7.)))-.5)*.4;float a=atan(p.y,p.x)+h*6.,r=length(p),f=smoothstep(.02,-.02,r-.27*(.62+.38*abs(cos(a*2.5))));q=mix(q,vec3(1.,.42,.62),f*step(.3,h));q=mix(q,vec3(1.,.8,.4),smoothstep(.07,.04,r)*step(.3,h));gl_FragColor=vec4(q*(.3+.42*abs(n.z)+.16*max(0.,n.y)),1.);}`});
const figure={
  clips,skin:SK,tall:0,light:false,tip:1.5,base:.35,trail:[[1.5,.42,.9],[1.5,.42,.9]],
  cape:color=>({color,wide:.5,mat:silk}),
  head(p,m,color){p(sph(.312,16),HAIR,0,.32,-.055,0,0,0,[1.02,1,1]);p(sph(.283,14),SK,0,.25,.035);
    for(const[x,y,z,a,r]of[[-.16,.41,.16,.55,.11],[-.03,.45,.18,.15,.105],[.1,.44,.17,-.35,.11],[.2,.39,.12,-.75,.09]])p(sph(r,9),HAIR,x,y,z,0,0,a,[1.15,.62,.6]);
    for(const s of[-1,1]){p(cone(.055,.36,6),HAIR,s*.27,.14,.1,Math.PI,0,s*-.06);p(slab(.1,.02,.025,.008),HAIR,s*.108,.358,.267,0,0,s*.03)}
    p(tor(.3,.026,26),WHITE,0,.385,-.01,1.45);p(slab(.09,.05,.02,.008),color,0,.375,.3,-.1);p(sph(.12,10),HAIR,0,.56,-.2,0,0,0,[1,.85,1]);p(tor(.075,.026,14),ROSE,0,.6,-.235,.75);
    flower(p,.27,.47,.1,1.55,'#ff86b4',1.1);flower(p,.31,.35,.05,.9,'#ffb1cd',1.3);p(slab(.06,.014,.02,.005),'#b65a5a',0,.15,.272)},
  body(p,m,color){p(cap(.19,.24),WHITE,0,.26,0,0,0,0,[1.1,1,.88]);for(const s of[-1,1]){p(slab(.075,.42,.035,.012),s>0?ROSE:'#ff9dc0',s*.075,.36,.172,-.1,s*.18,s*.42)}
    p(cyl(.222,.24,.17,16),color,0,.12,0,0,0,0,[1,1,.9]);p(tor(.232,.018,22),WHITE,0,.12,0,1.57,0,0,[1,.9,1]);p(sph(.05,8),ROSE,-.07,.12,.21,0,0,0,[1.2,.9,.6]);for(const s of[-1,1])p(slab(.16,.13,.05,.02),color,s*.1,.13,-.235,0,0,s*.25);
    // one shoulder in white lacquer, laced in rose
    for(let i=0;i<3;i++){m(slab(.25,.1,.045,.015),'#fff4f6',.355+.022*i,.45-.095*i,0,0,1.57,0);p(slab(.2,.018,.05,.006),ROSE,.362+.022*i,.405-.095*i,0,0,1.57,0)}},
  skirt(p){p(new T.LatheGeometry([[.21,.05],[.27,-.12],[.345,-.32],[.4,-.45]].map(a=>new T.Vector2(...a)),22),ROSE);for(let i=0;i<14;i++){const a=i/14*6.283;p(slab(.028,.44,.02,.006),i%2?DEEP:'#ef7aa6',Math.sin(a)*.318,-.2,Math.cos(a)*.318,-.36*Math.cos(a),a,.36*Math.sin(a))}p(new T.LatheGeometry([[.39,-.44],[.2,-.26]].map(a=>new T.Vector2(...a)),18),'#6d2446');for(let i=0;i<6;i++){const a=i*1.05+.4;flower(p,Math.sin(a)*.392,-.36,Math.cos(a)*.392,.8,'#fff0f4',a)}},
  arm(p){p(cap(.09,.13),WHITE,0,-.1,0)},
  fore(p){p(cyl(.082,.165,.25,14),WHITE,0,-.1,0);p(tor(.156,.022,18),ROSE,0,-.215,0,1.57);p(cyl(.15,.15,.012,14),'#ffb9d0',0,-.212,0)},
  hand(p){p(sph(.076,10),SK,0,-.03,0)},
  thigh(p){p(cap(.1,.14),DEEP,0,-.12,0)},
  shin(p){p(cap(.078,.14),WHITE,0,-.1,0)},
  foot(p){p(slab(.15,.08,.25,.035),WHITE,0,-.02,.045);p(slab(.18,.035,.3,.012),'#7a4a2c',0,-.072,.045);p(slab(.03,.03,.12,.01),ROSE,0,.03,.09)},
  held(p,m){hilt(p,m);m(blade(),'#fbf3ff',0,.004,.1,1.5708)},
  extra({g,spin,neck,hip,held,dress,o}){
    // the light along the edge
    const e=new T.Shape;e.moveTo(-.036,.02);e.quadraticCurveTo(-.05,.75,.068,1.36);e.quadraticCurveTo(-.028,.72,-.02,.02);const em=new T.MeshBasicMaterial({color:new T.Color(3,1.7,2.4),side:T.DoubleSide});for(const y of[.018,-.02]){const b=new T.Mesh(new T.ShapeGeometry(e,9).rotateX(1.5708).translate(0,y,.1),em);held.add(b)}
    const saya=new T.Group,inn=new T.Group;saya.position.set(.235,.17,.17);saya.rotation.set(.42,-.2,0,'YXZ');saya.rotation.y+=Math.PI;hip.add(saya);dress(saya,(p,m)=>{const cu=new T.CatmullRomCurve3([V(0,0,.1),V(0,.02,.55),V(0,.09,1.0),V(0,.19,1.38)]);p(new T.TubeGeometry(cu,12,.036,8),'#fff3f5');m(sph(.044,8),GD,0,.19,1.38);m(tor(.038,.014,10),GD,0,0,.12);for(const z of[.3,.36])p(tor(.04,.015,10),ROSE,0,.006,z);flower(p,-.04,.07,.85,.7,'#ff86b4',-1.57);flower(p,-.04,.03,.62,.5,'#ff86b4',-1.57)});saya.add(inn);dress(inn,hilt);
    // the long tied hair: five short pieces, each hanging from the one before
    const tail=[];let at=neck;for(let i=0;i<5;i++){const n=new T.Group;n.position.set(0,i?-.165:.6,i?0:-.27);at.add(n);dress(n,p=>{p(cap(.082-.012*i,.12),i==4?'#c05a8c':HAIR,0,-.08,0,0,0,0,[1.15,1,.85]);if(i==4)p(cone(.035,.2,6),'#ff9dc4',0,-.2,0,Math.PI)});tail.push(n);at=n}
    // the ends of the headband
    const band=[-1,1].map(s=>{const b=new T.Group;b.position.set(s*.05,.4,-.31);b.rotation.set(.35,0,s*.3);neck.add(b);dress(b,p=>p(slab(.05,.42,.012,.004),WHITE,0,-.2,0));return b});
    const was=V();let lag=0,next=1,fresh=true;
    return(dt,now,fx,name,ct,clip)=>{const b=clip.bare,bare=!!b&&ct>=b[0]&&ct<b[1];held.visible=held.visible&&bare;inn.visible=!bare;saya.visible=!o.wrap;const v=fresh||!dt?0:Math.min(9,was.distanceTo(g.position)/dt);fresh=false;was.copy(g.position);lag+=(Math.min(1.1,v*.16)-lag)*(1-Math.exp(-dt*9));
      tail.forEach((n,i)=>{n.rotation.x=(i?.03:.5)+lag*(i?.16:.75)+Math.sin(now*2.1-i*.8)*.05;n.rotation.z=Math.sin(now*1.5-i*.7)*.06});band.forEach((n,i)=>{n.rotation.x=.4+lag*.8+Math.sin(now*2.7+i*1.3)*.12});
      if(fx&&dt>0&&fx.petal&&o.hide<.5&&!o.wrap&&(next-=dt)<0){next=.45+R()*.7;fx.petal(neck.getWorldPosition(V()).add(V(rr(.5),.5+R()*.5,rr(.4))),V(rr(.5),-.1,rr(.4)),{life:2.6})}}},
};

/* ---------------- blossoms in the air: one pool for all the rooms ---------------- */
function makePetals(S,fx){
  const N=520,s=new T.Shape;s.moveTo(0,-.5);s.bezierCurveTo(.5,-.2,.42,.35,.14,.5);s.lineTo(0,.36);s.lineTo(-.14,.5);s.bezierCurveTo(-.42,.35,-.5,-.2,0,-.5);const g=new T.ShapeGeometry(s,3);{const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,p.getX(i)**2*.7+p.getY(i)**2*.25)}
  const m=new T.InstancedMesh(g,new T.MeshBasicMaterial({color:'#ffffff',side:T.DoubleSide}),N),l=[],O=new T.Object3D,C=new T.Color;m.frustumCulled=false;m.count=0;for(let i=0;i<N;i++)m.setColorAt(i,C);S.add(m);
  fx.petal=(p,v,{life=1.6,s=.21,g=.55,drag=1.5,hot=1,orb=null}={})=>{const o={p:p.clone(),v:v.clone(),life:life*(.75+R()*.5),t:0,s:s*(.7+R()*.6),g,drag,orb,r:V(R()*6,R()*6,R()*6),w:V(rr(6),rr(6),rr(6)),a:R()*6,c:[(1.15+R()*.4)*hot,(.22+R()*.34)*hot,(.5+R()*.28)*hot],ck:fx.clock};if(l.length<N)l.push(o);else l[R()*N|0]=o};
  return()=>{if(!l.length&&!m.count)return;for(let i=l.length;i--;)if(l[i].t>=l[i].life)l[i]=l[l.length-1],l.pop();
    l.forEach((o,i)=>{const dt=o.ck.dt*(1-.97*(o.ck.still||0));o.t+=dt;o.v.multiplyScalar(Math.max(0,1-o.drag*dt));o.v.y-=o.g*dt;const q=o.t*2.6+o.a;o.p.addScaledVector(o.v,dt);if(o.orb){const[c,w]=o.orb,a=w*dt,x=o.p.x-c.x,z=o.p.z-c.z,e=Math.cos(a),f=Math.sin(a);o.p.x=c.x+x*e-z*f;o.p.z=c.z+x*f+z*e}o.p.x+=Math.sin(q)*.5*dt;o.p.z+=Math.cos(q*.8)*.35*dt;const f=ground(o.p.x,o.p.z)+.03;if(o.p.y<f&&o.p.y>f-1){o.p.y=f;o.v.set(0,0,0);o.w.multiplyScalar(.6)}o.r.addScaledVector(o.w,dt);O.position.copy(o.p);O.rotation.set(o.r.x,o.r.y,o.r.z);O.scale.setScalar(o.s*Math.min(1,o.t*9+.2)*cl((o.life-o.t)*3));O.updateMatrix();m.setMatrixAt(i,O.matrix);m.setColorAt(i,C.setRGB(...o.c))});m.count=l.length;m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true}}

/* ---------------- the tree, the moon and the flying cut ---------------- */
function kit(S,cam,fx){
  if(!fx.petal)fx.extra.push(makePetals(S,fx));
  // crowns of blossom: soft lumps that open one after another
  const puffs=(list)=>{const ig=new T.IcosahedronGeometry(1,2),g=new T.InstancedBufferGeometry;g.index=ig.index;g.setAttribute('position',ig.attributes.position);g.setAttribute('normal',ig.attributes.normal);g.setAttribute('o',new T.InstancedBufferAttribute(new Float32Array(list.flat()),4));
    const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:{k:{value:0},t:{value:0}},vertexShader:NOISE+`attribute vec4 o;uniform float k,t;varying vec3 n,w,v;void main(){float h=h1(o.xyz*3.1),q=clamp(k*1.7-h*.7,0.,1.);q=q*q*(3.-2.*q)*(1.+.25*sin(q*3.14));vec3 p=position*o.w*q*(.78+.5*ns(position*3.+o.xyz*7.));p.y*=.8;p+=o.xyz+vec3(sin(t*.9+o.y),0.,cos(t*.7+o.x))*.035;vec4 a=modelMatrix*vec4(p,1.);w=a.xyz;n=normalize(mat3(modelMatrix)*normal);v=cameraPosition-w;gl_Position=projectionMatrix*viewMatrix*a;}`,
      fragmentShader:'varying vec3 n,w,v;'+NOISE+`void main(){vec3 N=normalize(n);float b=ns(w*5.)*.6+ns(w*12.)*.4,l=.5+.5*N.y;vec3 c=mix(vec3(.42,.045,.17),vec3(1.12,.36,.6),smoothstep(.1,.95,l*.7+b*.5));c+=vec3(.5,.32,.38)*smoothstep(.62,.78,b)*l;c+=vec3(.7,.12,.32)*pow(1.-max(0.,dot(N,normalize(v))),3.)*.5;gl_FragColor=vec4(c,1.);}`}));m.frustumCulled=false;return m};
  const bark=new T.MeshLambertMaterial({color:'#5a3440',emissive:'#1d0c14'}),limb=(pts,r0,r1)=>{const cu=new T.CatmullRomCurve3(pts),g=new T.TubeGeometry(cu,14,1,7),p=g.attributes.position,q=V();for(let i=0;i<p.count;i++){const k=Math.floor(i/8)/14;cu.getPointAt(k,q);const r=r0+(r1-r0)*k;p.setXYZ(i,q.x+(p.getX(i)-q.x)*r,q.y+(p.getY(i)-q.y)*r,q.z+(p.getZ(i)-q.z)*r)}g.computeVertexNormals();const m=new T.Mesh(g,bark);m.castShadow=true;m.frustumCulled=false;return m};
  let tree=null;const buildTree=()=>{const g=new T.Group,wood=new T.Group,L=[[[0,-.2,0],[.12,.8,.05],[-.1,1.6,0],[.1,2.5,-.05]],[[-.05,1.4,0],[-.6,2.1,.15],[-1.25,2.55,.1],[-1.85,2.6,.25]],[[.05,1.7,0],[.6,2.3,-.1],[1.2,2.9,.1],[1.75,3.0,.1]],[[.1,2.3,0],[.0,2.9,.1],[-.4,3.5,0],[-.6,3.9,0]],[[0,1.9,0],[.2,2.4,.5],[.35,2.7,1.0]]];
    L.forEach((l,i)=>wood.add(limb(l.map(a=>V(...a)),i?.13:.27,i?.03:.13)));const list=[];for(const[x,y,z,r,n]of[[-1.7,2.8,.2,.75,9],[1.55,3.2,.1,.8,10],[-.5,3.9,0,.85,11],[.35,3.2,.6,.8,10],[.5,3.9,-.4,.7,8],[-.9,3.2,-.4,.7,8]])for(let i=0;i<n;i++){const a=i*2.4,q=Math.sqrt((i+.4)/n)*r;list.push([x+Math.cos(a)*q,y+rr(.28),z+Math.sin(a)*q*.8,.3+R()*.2])}const crown=puffs(list);g.add(wood,crown);g.visible=false;S.add(g);return{g,wood,crown,k:0,to:0,next:0}};
  const grove={grow(p){tree??=buildTree();tree.g.position.copy(p);tree.g.rotation.y=rr(.4);tree.to=1;tree.k=Math.max(tree.k,.001)},off(){if(tree)tree.to=0},crown(){return tree.g.position.clone().add(V(rr(1.7),3.1+rr(.7),rr(.7)))}};
  function stepTree(dt,t){const q=tree;q.k+=cl(q.to-q.k,-dt*2.2,dt*1.35);q.g.visible=q.k>.004;const w=out(cl(q.k*1.6));q.wood.scale.set(.35+.65*w,Math.max(.001,w),.35+.65*w);q.crown.material.uniforms.k.value=cl(q.k*1.7-.7);q.crown.material.uniforms.t.value=t;if(dt>0&&q.k>.6&&(q.next-=dt)<0){q.next=q.to?.05:.012;fx.petal(grove.crown(),V(rr(.8),-.2,rr(.8)),{life:2.2})}}

  let moon=null;const buildMoon=()=>{const g=new T.Group,disc=new T.Mesh(new T.PlaneGeometry(2.9,2.9),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{k:{value:0},b:{value:0}},vertexShader:'varying vec2 u;void main(){u=(uv*2.-1.)*1.45;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec2 u;uniform float k,b;'+NOISE+`void main(){float r=length(u),a=smoothstep(1.,.985,r);vec3 q=vec3(u,sqrt(max(0.,1.-r*r)));mat3 M=mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6);vec3 q1=M*q,q2=M*q1,q3=M*q2;float n=ns(q1*1.9+3.)*.42+ns(q2*3.3+q1*.8)*.3+ns(q3*6.7)*.18+ns(M*q3*15.)*.1,sea=smoothstep(.36,.66,n);vec3 c=mix(vec3(1.22,.86,.96),vec3(.62,.27,.43),sea*.92)*(.72+.28*q.z);c+=vec3(.4,.28,.3)*smoothstep(.6,.8,ns(q2*8.+5.))*.4;vec3 h=vec3(1.2,.3,.62)*exp(-max(0.,r-1.)*7.5)*.55*(1.-smoothstep(1.2,1.45,r))*(1.-a);gl_FragColor=vec4((c*a+h)*k*(1.+b*.5),a*k*(1.-b));}`}));disc.renderOrder=2;disc.frustumCulled=false;
    const br=new T.Group;br.add(limb([V(1.5,-.35,.12),V(.9,-.2,.14),V(.35,-.32,.12),V(-.25,-.22,.12)],.05,.012),limb([V(.9,-.2,.14),V(.6,.08,.15),V(.3,.2,.13)],.03,.01),limb([V(.35,-.32,.12),V(.15,-.55,.14),V(-.1,-.62,.12)],.022,.008));const list=[];for(const[x,y,n]of[[-.22,-.2,4],[.3,.2,5],[-.08,-.6,4],[.62,.05,3],[.4,-.3,4],[1.0,-.16,4],[1.3,-.28,3]])for(let i=0;i<n;i++)list.push([x+rr(.12),y+rr(.09),.16+rr(.05),.055+R()*.045]);const bl=puffs(list);br.add(bl);g.add(disc,br);g.visible=false;S.add(g);return{g,disc,br,bl,k:0,b:0,on:0}};
  const night={show(p,r,side=1){moon??=buildMoon();Object.assign(moon,{on:1,k:0,b:0,r,p:p.clone()});moon.g.scale.setScalar(r);moon.br.scale.x=side},burst(){if(moon&&moon.on)moon.on=2},off(){if(moon&&moon.on)moon.on=2}};
  function stepMoon(dt,t){const q=moon;if(q.on===1)q.k=Math.min(1,q.k+dt/1.15);else{q.b+=dt*1.7;if(q.b>=1){q.on=0;q.g.visible=false;return}}const e=out(q.k);q.g.visible=true;q.g.position.copy(q.p).add(V(0,-3.2*(1-e),0));q.g.quaternion.copy(cam.quaternion);q.g.scale.setScalar(q.r*(1+q.b*.35));const u=q.disc.material.uniforms;u.k.value=Math.min(1,q.k*2)*(1-q.b);u.b.value=q.b;q.bl.material.uniforms.k.value=cl(q.k*1.6-.4)*(1-cl(q.b*3));q.bl.material.uniforms.t.value=t;q.br.visible=q.b<.33}

  // a cut that leaves the blade and flies
  const waves=[];const waveM=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{k:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float k;void main(){float r=length(u-vec2(-.55,0.)),b=smoothstep(1.4,1.36,r)*smoothstep(.98+.42*pow(abs(u.y),1.5),1.4,r)*(1.-smoothstep(.8,1.,abs(u.y)));gl_FragColor=vec4((vec3(3.2,.5,1.5)*b+vec3(3.6,3.,3.4)*pow(b,5.))*k,1.);}'});
  const wave=(from,to,dur,size,tilt,done)=>{let w=waves.find(w=>!w.on);if(!w){w={m:new T.Mesh(new T.PlaneGeometry(2,2),waveM())};w.m.frustumCulled=false;w.m.renderOrder=7;S.add(w.m);waves.push(w)}Object.assign(w,{on:true,a:from.clone(),to,dur,t:0,size,tilt,done})};
  function stepWave(w,dt){w.t+=dt/w.dur;const k=cl(w.t),b=w.to(),p=w.m.position.lerpVectors(w.a,b,k),q=b.clone().project(cam).sub(w.a.clone().project(cam));w.m.quaternion.copy(cam.quaternion);w.m.rotateZ(Math.atan2(q.y,q.x*cam.aspect)+w.tilt);w.m.scale.set(w.size*.6,w.size,1);w.m.visible=true;fx.lit(p,PINK,16);if(dt>0)for(let i=0;i<2;i++)fx.petal(p.clone().add(V(rr(.4),rr(w.size*.7),rr(.3))),V(rr(1),rr(1),rr(1)),{life:.9});if(k>=1){w.on=false;w.m.visible=false;w.done(b)}}

  return{sakura:{grove,night,wave},warm(){tree??=buildTree();moon??=buildMoon();if(!waves.length){wave(V(),()=>V(),1,1,0,()=>0);waves[0].on=false;waves[0].m.visible=false}},
    update(dt,t){if(tree&&(tree.to||tree.g.visible))stepTree(dt,t);if(moon&&moon.on)stepMoon(dt,t);for(const w of waves)if(w.on)stepWave(w,dt)},
    clear(){if(tree){tree.to=tree.k=0;tree.g.visible=false}if(moon){moon.on=0;moon.g.visible=false}for(const w of waves)w.on=w.m.visible=false}}}

/* ---------------- the fight ---------------- */
function moves(X){
  const {fx,kit,room,key,FL,pile,after,at,wp,bump,hit,look,slot,around,mood}=X,K=kit.sakura,mon=()=>X.mon,sideOf=h=>Math.sign(h.x-room.at.x)||1;
  const burst=(p,n=18,v=2.6,o={})=>{for(let i=0;i<n;i++)fx.petal(p.clone().add(V(rr(.3),rr(.5),rr(.3))),V(rr(1),rr(1)+.35,rr(1)).normalize().multiplyScalar(v*(.4+R()*.8)),{life:1.3,...o})};
  // where they were there are only petals
  const step=(h,t,to,then)=>{after(t,()=>{burst(h.g.position.clone().add(V(0,.8,0)),20);h.cut();h.ghost([1.5,.55,.95],.4);h.hide=1;h.go(to,.13,'io')});after(t+.15,()=>{h.hide=0;burst(h.g.position.clone().add(V(0,.8,0)),10,1.6);then&&then()})};
  const calm=j=>()=>{look(j.h);j.h.play('guard')},away=h=>h.look(h.g.position.clone().multiplyScalar(2).sub(room.at));
  // to the far side of the monster, still in front of the camera
  const past=j=>at(around(sideOf(slot(j))*1.85,2.75));
  // a line of petals along the way they went
  const wake=(a,b,n=22)=>{for(let i=0;i<n;i++)fx.petal(a.clone().lerp(b,i/n).add(V(rr(.15),.5+R()*.8,rr(.15))),V(rr(.8),rr(.6)+.3,rr(.8)),{life:1.7})};
  return{
    hue:PINK,dust:'petal',fail:'draw',
    attack(j,t,v){const h=j.h,home=slot(j);
      if(v%2){// four cuts that run into each other
        const m=X.mel(j);after(t,()=>{look(h);h.play('stance')});after(t+.24,()=>{h.ghost([1.5,.55,.95],.4);wake(h.g.position.clone(),m,12);h.go(m,.14,'out')});
        [['s1',.42,.3],['s2',-.55,.32],['s1',.15,.32]].forEach(([n,a,k],i)=>{const s=t+.36+i*.27;after(s,()=>{look(h);h.play(n)});after(s+.12,()=>{const p=mon().chest().add(V(rr(.3),rr(.3),.3));hit(p,k,PINK);kit.cut(p,3.3,a,CUT);burst(p,12,3)})});
        after(t+1.18,()=>{h.play('s3')});after(t+1.42,()=>{const p=mon().chest();hit(p,.8,PINK);kit.cut(p,4.6,1.4,CUT);burst(p,30,4.4);fx.ring(at(X.mel(j),.05),2.6,PINK)});step(h,t+1.85,home,calm(j));return 2.25}
      // through the monster in one breath; the wound opens when the sword clicks home
      after(t,()=>{look(h);h.play('stance')});after(t+.42,()=>fx.impact(wp(h.chest).add(V(0,-.1,.3)),.12,PINK));
      after(t+.5,()=>{const a=h.g.position.clone(),b=past(j);h.play('draw');h.ghost([1.7,.6,1.1],.5);h.go(b,.1,'lin');wake(a,b,26);kit.cut(mon().chest(),5,sideOf(home)*-.12,CUT);bump(.12)});after(t+.55,()=>h.ghost([1.7,.6,1.1],.5));
      after(t+.68,()=>{away(h);h.play('zan')});after(t+.95,()=>h.play('sheathe'));
      after(t+1.65,()=>{const p=mon().chest();for(const a of[.35,-.7,1.25])kit.cut(p,4.4,a,CUT);hit(p,.95,PINK);mon().act('reel',.8);burst(p,34,4.6);fx.ring(at(room.melee,.05),3,PINK)});
      step(h,t+2.1,home,calm(j));return 2.5},
    // stands in a ring of petals; each thing that comes is turned aside, and one cut goes back
    cover(j,t,len,lob){const h=j.h;after(t,()=>{h.look(mon().head());h.play('ward');const d=mon().head().sub(h.g.position).setY(0).normalize();j.wall=h.g.position.clone().addScaledVector(d,.7).add(V(0,.9,0));j.wall.r=1.6});
      for(let q=.05,i=0;q<len+.25;q+=.045,i++)after(t+q,()=>{if(!j.wall)return;for(let e=0;e<4;e++){const a=i*.62+e*1.57,y=.1+((i*7+e*5)%11)/11*1.7,r=1.2+R()*.25;fx.petal(at(h.g.position,y).add(V(Math.cos(a)*r,0,Math.sin(a)*r)),V(0,.25,0),{life:1.1,g:0,s:.29,orb:[h.g.position.clone(),4.6]})}});
      for(let q=.45,i=0;q<len+.1;q+=.36,i++)after(t+q,()=>{if(!j.wall)return;h.play(i%2?'s2':'s1');kit.cut(j.wall.clone(),2.3,i%2?-.6:.6,CUT);bump(.06)});
      after(t+len+.3,()=>{j.wall=null;h.look(mon().head());h.play('draw');bump(.1);if(!lob)K.wave(wp(h.chest),()=>mon().chest(),.24,2.1,.12,p=>{hit(p,.6,PINK);kit.cut(p,3.6,.4,CUT);burst(p,22,3.6);mon().act('reel',.7)})});after(t+len+.62,()=>h.play('sheathe'))},
    dodge(j,t,to){step(j.h,t+.02,to,calm(j))},
    counter(j,t){const h=j.h;step(h,t,()=>{const q=mon().head(),d=slot(j).sub(q).setY(0).normalize();return at(q.addScaledVector(d,1.5))},()=>{look(h);h.play('draw')});after(t+.29,()=>{const p=mon().head();hit(p,.95,PINK);kit.cut(p,4.6,.5,CUT);mon().act('reel',.9);burst(p,26,4)});after(t+.6,()=>h.play('sheathe'));step(h,t+1.1,()=>slot(j),calm(j))},
    // a cherry tree in full flower; its petals go round the monster like knives
    gate(j){const h=j.h,home=slot(j),s=sideOf(home),p=at(home).add(V(s*1.2,0,-1.9));look(h);h.play('stance');mood.dim(.6);mood.wide(.45);after(.1,()=>{K.grove.grow(p);bump(.25);fx.ring(at(p,.06),3.4,PINK);fx.chips(at(p,.2),8);fx.dust(p,12)});
      const R0=key==='bash'?2.5:2.1;for(let i=0;i<78;i++)after(.8+i*.022,()=>{const a=K.grove.crown(),b=mon().chest(),d=b.clone().sub(a).multiplyScalar(1.35);fx.petal(a,d.add(V(rr(1.2),1.2+rr(.8),rr(1.2))),{life:.95,drag:.15,g:.9,s:.27,hot:1.1})});
      for(let i=0;i<74;i++)after(1.15+i*.021,()=>{for(let e=0;e<3;e++){const a=i*.41+e*2.09,y=.2+((i*3+e*4)%10)/10*2.5,r=R0*(.85+R()*.35);fx.petal(at(room.at,y).add(V(Math.cos(a)*r,0,Math.sin(a)*r)),V(0,.5,0),{life:1.15,g:0,s:.36,hot:1.15,orb:[room.at,5.2]})}});
      after(1.2,()=>mon().act('bound',1.7));for(let i=0;i<9;i++)after(1.35+i*.145,()=>{const q=mon().chest().add(V(rr(.8),rr(.8),.4));hit(q,.13,PINK);kit.cut(q,2.4+R(),i*2.1%3.1-1.5,CUT);bump(.08)});
      after(2.72,()=>{h.play('draw');h.ghost([1.7,.6,1.1],.5);K.wave(wp(h.chest),()=>mon().chest(),.2,3.2,.1,p=>{hit(p,1.2,PINK);bump(.7,.12);mood.flash(.25);for(const a of[.1,.9,-.8])kit.cut(p,5.6,a,CUT);burst(p,80,6,{life:2});mon().act('reel',1);fx.ring(at(room.at,pile+.06),5.4,PINK);fx.dust(at(room.melee),12)})});
      after(3.1,()=>{K.grove.off();mood.dim(0);mood.wide(0);h.play('sheathe')});after(3.75,calm(j));return 3.95},
    // The moon comes up. Nothing moves. One cut, and the whole picture slides in two; the sword clicks home, and it is over.
    win(j,{blow,home}){const h=j.h,s=sideOf(home),T1=3.42,tilt=-s*.8,c=at(room.at,5.0).add(V(0,0,-2.9));h.play('stance');mood.dim(.85);mood.wide(.9);after(.1,()=>K.night.show(c,3.5,-s));
      for(let i=0;i<46;i++)after(.1+i*.026,()=>fx.petal(at(room.at,4.2+R()*2.4).add(V(rr(4.8),0,rr(2.6)+1)),V(rr(.7),-1.1,rr(.5)),{life:5,drag:.5,s:.26}));
      after(.75,()=>mon().act('snarl',1.6));after(1.35,()=>{mood.still(1);mood.hush(.35);fx.ring(at(h.g.position,.06),2.2,PINK)});after(1.92,()=>{fx.impact(wp(h.chest).add(V(0,-.12,.3)),.22,PINK);fx.lit(wp(h.chest),PINK,18)});
      after(2.1,()=>{const a=h.g.position.clone(),b=past(j),p=mon().chest().lerp(c,.42);h.play('draw');h.ghost([2,.7,1.3],.7);h.go(b,.07,'lin');wake(a,b,30);mood.line(p,tilt);mood.hush(1);clearStop(.09)});after(2.14,()=>h.ghost([2,.7,1.3],.6));
      after(2.26,()=>{away(h);h.play('zan');mood.hush(.15)});after(2.42,()=>{mood.split(1);bump(.12)});after(2.72,()=>h.play('sheathe'));
      after(T1,()=>{mood.still(0);mood.hush(0);mood.split(0);const p=mon().chest();blow(p,2,PINK,[0,0,0]);mood.shake(.95);mood.flash(.5);K.night.burst();kit.cut(p,8.5,-tilt,CUT);for(const a of[.2,1,-.7])kit.cut(p,6,a,CUT);burst(p,170,8.5,{life:3,drag:1.9});fx.ring(at(room.at,.12),7.5,PINK);fx.ring(at(room.at,.5),4.6,'#ffffff');fx.dust(at(room.at),18,.9);fx.chips(at(room.at,.6),12)});
      for(let i=0;i<30;i++)after(T1+.25+i*.03,()=>fx.petal(at(room.at,4+R()*2).add(V(rr(4),0,rr(2.4)+.8)),V(rr(1),-.6,rr(.7)),{life:3.2}));
      after(T1+.85,()=>{mood.dim(0);mood.wide(0)});step(h,T1+1.05,home,calm(j));return T1;
      function clearStop(k){bump(.2,k)}},
  }}
export const sakura={figure,kit,moves};
