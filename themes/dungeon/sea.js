/* The Lord of the Seas: how they look and move (hero.js), the water and what lives in it (fx.js), and the fight (fight.js).
   Water comes when they call: a wave to ride, arms of water out of the floor, and at last the whole sea, with a whale in it. */
import * as T from 'three';
import { V, slab, cyl, sph, pourer, ground, heap, NOISE } from './world.js';
const R=Math.random,rr=k=>(R()-.5)*2*k,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),io=x=>x*x*(3-2*x),out=x=>1-Math.pow(1-x,3),mixV=(a,b,k)=>a+(b-a)*k;
const cap=(r,h)=>new T.CapsuleGeometry(r,h,5,12),tor=(a,b,n=22,arc=6.2832)=>new T.TorusGeometry(a,b,7,n,arc),cone=(a,h,n=5)=>new T.ConeGeometry(a,h,n),glowM=(r,g,b)=>new T.MeshBasicMaterial({color:new T.Color(r,g,b)});
const SEA='#6fe0ff',GD='#e8b45a',SK='#a8dbe4',NAVY='#123a86',DEEP='#0b2358',AQUA='#2fb4d8',FOAM='#eafcff',CORAL='#ff6f61',PEARL='#f4eef6';
const now0={value:0};   // the time, for the cloak
const trident=(p,m,glow)=>{p(cyl(.026,.03,1.7,8),'#17499a',0,0,-.02,1.57);for(const z of[-.8,-.42,.14,.5])m(cyl(.042,.042,.05,8),GD,0,0,z,1.57);p(sph(.075,10),PEARL,0,0,-.93);m(slab(.46,.06,.075,.02),GD,0,0,.86);m(sph(.07,8),GD,0,0,.86);
  for(const s of[-1,0,1]){m(cyl(.022,.036,s?.42:.6,7),GD,s*.215,0,s?1.06:1.14,1.57);m(cone(.058,.2,4),GD,s*.215,0,s?1.34:1.53,1.57);glow(cyl(.012,.012,s?.4:.58,5),'#fff',s*.215,.034,s?1.06:1.14,1.57)}for(const s of[-1,1])m(cone(.034,.16,4),GD,s*.27,0,1.2,.6,0,s*-1.1);p(sph(.05,8),CORAL,0,.06,.86)};
// a scallop shell, opening towards +y
const shell=(p,x,y,z,s,ry=0,rx=0)=>{for(let i=0;i<5;i++){const a=(i-2)*.42;p(cone(.062*s,.27*s,6),i%2?'#ffffff':'#bfe6f2',x+Math.sin(a)*.1*s*Math.cos(ry),y+Math.cos(a)*.1*s,z-Math.sin(a)*.1*s*Math.sin(ry),Math.PI+rx,ry,a,[1,1,.55])}p(sph(.05*s,7),GD,x,y-.03*s,z)};

/* ---------------- the figure ---------------- */
const Z={bx:0,by:0,bz:0,hx:0,hy:0,rx:0,ry:0,rz:-.12,re:0,rw:0,rv:0,lx:0,ly:0,lz:.12,le:0,ll:0,lk:0,rl:0,rk:0,f:0,up:0,sq:1};
// upright, the trident on the floor, the sea in the other hand
const RG={...Z,bx:-.02,by:-.2,hy:.18,hx:-.05,rx:-.6,ry:-.6,re:-.92,rw:0,lx:-.55,ly:.35,le:-1.05,ll:-.28,lk:.28,rl:.28,rk:.25};
const c=(dur,keys,o={})=>({dur,keys,...o});
const clips={
  guard:c(1,[[0,RG]],{breathe:1}),
  // on the crest: low, side on, trident back
  surf:c(.6,[[0,RG],[.16,{bx:.35,by:-.95,hy:.75,rx:-.9,ry:-1.0,re:-.9,rw:.9,lx:-1.2,ly:.6,le:-.2,ll:-.95,lk:1.1,rl:.6,rk:1.05,up:1.2,sq:.95},'out'],[.6,{bx:.42,up:1.35}]],{tremble:1}),
  stab:c(.45,[[0,{...RG,by:-.95,rx:-.9,ry:-.6,re:-1.7,rw:.9,up:1.2}],[.08,{by:.7,bx:.55,rx:-1.35,ry:.15,re:0,rw:1.5,lx:.7,le:-.4,ll:-1.15,lk:.9,rl:.85,rk:.2,up:.85},'in'],[.3,{up:0}],[.45,{by:.8}]],{trail:[0,.09]}),
  // the foot of the trident on the floor: the water answers
  plant:c(.9,[[0,RG],[.18,{bx:-.2,rx:-2.0,ry:-.35,re:-.55,rw:1.05,lx:-1.9,ly:.5,le:-.3,hx:-.25,up:.12,ll:-.5,lk:.7},'out'],[.27,{bx:.3,rx:-.62,re:-.86,rw:0,lx:-.35,ly:.7,le:-.4,hx:.05,up:0,ll:-.6,lk:.75,rl:.45,rk:.6,sq:.95},'in'],[.45,{sq:1}],[.9,{}]]),
  // the free hand leads the water
  lead:c(1.2,[[0,{...RG,lx:-2.7,ly:.5,le:-.2,bx:-.18,hx:-.2}],[.14,{lx:-.9,ly:-.5,le:-.05,by:.4,bx:.32,hx:-.05,ll:-.75,lk:.7,rl:.6,rk:.3},'in'],[.45,{lx:-2.3,ly:.7,le:-.3,by:-.35,bx:-.1},'io'],[.6,{lx:-.8,ly:-.4,le:0,by:.45,bx:.35},'in'],[.9,{lx:-2.6,ly:.3,le:-.2,by:-.2,bx:-.2},'io'],[1.06,{lx:-.65,ly:-.2,le:0,by:.4,bx:.5},'in'],[1.2,{}]]),
  ward:c(.35,[[0,RG],[.18,{bx:.2,by:.25,hy:-.2,rx:-.9,ry:-.3,re:-.62,lx:-1.55,ly:-.1,le:-.1,ll:-.8,lk:.85,rl:.6,rk:.55},'out']],{tremble:1}),
  call:c(2,[[0,RG],[.28,{bx:-.25,by:0,hy:0,rx:-2.85,ry:-.35,re:-.12,rw:1.35,lx:-2.75,ly:.5,le:-.15,ll:-.35,lk:.25,rl:.3,rk:.25,hx:-.35,up:.08},'out'],[2,{bx:-.32,up:.16}]],{tremble:1}),
  clench:c(1.1,[[0,{...RG,lx:-1.5,ly:.2,le:-.1}],[.14,{lx:-1.45,le:-1.25,bx:.25,by:.2,ll:-.6,lk:.65,rl:.5,rk:.45},'out'],[1.1,{bx:.3}]],{tremble:1}),
  // up with the water, standing on it
  tide:c(5,[[0,RG],[.3,{bx:-.1,rx:-.9,re:-.65,lx:-.7,ly:.9,le:-.3,ll:-.35,lk:.4}],[1.35,{bx:-.22,hx:-.3,rx:-2.6,ry:-.4,re:-.2,rw:1.25,lx:-2.4,ly:.75,le:-.2,up:1.25},'io'],[2.3,{bx:-.3,up:1.3}],[5,{up:1.3}]],{tremble:1}),
  crush:c(2.9,[[0,{...RG,bx:-.34,rx:-2.85,ry:-.35,re:-.12,rw:1.35,lx:-2.75,ly:.5,le:-.15,hx:-.35,up:1.35}],[.18,{bx:.6,by:.35,rx:-1.3,ry:.1,re:0,rw:1.4,lx:-.5,ly:.4,le:-.3,ll:-1.0,lk:1.0,rl:.65,rk:.4,hx:-.3,up:1.3,sq:.94},'in'],[.35,{sq:1}],[1.95,{up:1.25}],[2.9,{...RG,up:0},'io']]),
  brace:c(.4,[[0,RG],[.25,{bx:.45,by:0,rx:-1.4,ry:.35,re:-1.0,lx:-1.5,ly:-.35,le:-1.1,ll:-.8,lk:.9,rl:.6,rk:.7,hx:.2},'out']],{tremble:1}),
};
// a cloak that is running water: it falls, and breaks into foam at the hem
const running=color=>new T.ShaderMaterial({side:T.DoubleSide,uniforms:{c:{value:new T.Color(color)},t:now0},vertexShader:'varying vec2 w;varying vec3 n;void main(){w=uv;n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 w;varying vec3 n;uniform vec3 c;uniform float t;'+NOISE+`void main(){float y=w.y,f=ns(vec3(w.x*9.,y*4.+t*1.6,3.))*.6+ns(vec3(w.x*22.,y*7.+t*2.6,8.))*.4;vec3 q=mix(vec3(.03,.32,.62),vec3(.012,.055,.24),smoothstep(.05,.8,y));q=mix(q,c*.75,.45*smoothstep(.5,.2,y)*smoothstep(.0,.16,y));q+=vec3(.12,.75,1.05)*smoothstep(.035,.0,abs(f-.5))*.65;q+=vec3(.1,.4,.6)*smoothstep(.6,.85,f)*.6;
    float h=smoothstep(.2,.02,y+(f-.5)*.3);q=mix(q,vec3(.92,1.05,1.12),h);gl_FragColor=vec4(q*(.42+.5*abs(n.z)+.2*max(0.,n.y)),1.);}`});
const figure={
  clips,skin:SK,tall:.32,light:true,tip:1.6,base:.8,trail:[[.08,.42,.8],[.08,.42,.8]],
  cape:color=>({color,wide:.62,mat:running}),
  head(p,m){p(sph(.312,16),DEEP,0,.32,-.055,0,0,0,[1.03,1,1]);p(sph(.283,14),SK,0,.25,.035);
    for(const[x,y,z,a,r]of[[-.17,.43,.15,.6,.11],[-.05,.47,.17,.2,.105],[.08,.46,.17,-.3,.11],[.19,.41,.12,-.75,.09]])p(sph(r,9),x<-.1||x>.1?NAVY:DEEP,x,y,z,0,0,a,[1.15,.62,.6]);
    // fins where the ears are, and a crown of gold and coral with a pearl
    for(const s of[-1,1]){for(let i=0;i<3;i++)p(cone(.062,.3-.05*i,4),i%2?AQUA:'#7fe3ee',s*(.33+.045*i),.3-.085*i,-.03,0,0,s*(-1.05-.38*i),[1,1,.35]);p(slab(.1,.025,.025,.008),DEEP,s*.108,.362,.268,0,0,s*.12)}
    m(tor(.292,.03,28),GD,0,.425,-.01,1.45);for(let i=0;i<7;i++){const a=(i-3)*.5,h=i==3?.3:i%2?.17:.24,x=Math.sin(a)*.285,z=Math.cos(a)*.285-.01;if(i%2)m(cone(.045,h+.04,4),GD,x,.5+h/2-.05,z,Math.cos(a)*.18,0,-Math.sin(a)*.18);else{p(cap(.022,h),CORAL,x*1.03,.47+h/2,z*1.03,Math.cos(a)*.2,0,-Math.sin(a)*.3);for(const s of[-1,1]){p(cap(.016,.07),'#ff8d7c',x+s*.045*Math.cos(a),.49+h*.72,z-s*.045*Math.sin(a),0,a,s*-.8)}p(sph(.026,7),'#ffb3a4',x*1.12,.49+h+.03,z*1.12)}}
    p(sph(.056,10),PEARL,0,.44,.3);p(slab(.065,.014,.02,.005),'#3f7f96',0,.15,.272)},
  body(p,m,color){p(cap(.195,.22),NAVY,0,.26,0,0,0,0,[1.13,1,.88]);
    // scales, row on row
    for(let r=0;r<4;r++)for(let i=0;i<7;i++){const a=(i-3+(r%2)*.5)*.33;p(sph(.05,7),(i+r)%3?'#1f62b4':'#36a6cf',Math.sin(a)*.232,.42-r*.085,Math.cos(a)*.185,0,a,0,[1,1.15,.4])}
    m(tor(.18,.036,20),GD,0,.5,.005,1.45);for(let i=0;i<5;i++){const a=(i-2)*.4;p(sph(i==2?.045:.03,8),PEARL,Math.sin(a)*.205,.44-Math.cos(a)*.03,Math.cos(a)*.2)}
    for(const s of[-1,1]){shell(p,s*.34,.44,.02,1.35,s*.5,0);m(tor(.1,.02,12),GD,s*.32,.4,0,1.57,0,0)}
    p(cyl(.232,.245,.12,16),color,0,.1,0,0,0,0,[1,1,.9]);m(tor(.238,.018,22),GD,0,.155,0,1.57,0,0,[1,.9,1]);shell(p,0,.06,.235,.85,0,0)},
  // two tiers of water, foam along each edge
  skirt(p){p(new T.LatheGeometry([[.2,.05],[.3,-.14],[.42,-.43]].map(a=>new T.Vector2(...a)),24),NAVY);p(new T.LatheGeometry([[.205,.06],[.29,-.08],[.36,-.21]].map(a=>new T.Vector2(...a)),24),'#1c74bd');for(let i=0;i<18;i++){const a=i/18*6.283,k=.012*Math.sin(i*2.4);p(sph(.046+.012*(i%2),7),i%3?FOAM:'#b9ecf8',Math.sin(a)*.425,-.43+k,Math.cos(a)*.425,0,a,0,[1.3,.8,.8]);if(i%2)p(sph(.038,7),FOAM,Math.sin(a)*.362,-.21-k,Math.cos(a)*.362,0,a,0,[1.6,.7,.7])}p(new T.LatheGeometry([[.41,-.42],[.2,-.24]].map(a=>new T.Vector2(...a)),18),'#071839')},
  arm(p,m){p(cap(.088,.13),SK,0,-.1,0);m(tor(.092,.02,14),GD,0,-.13,0,1.57)},
  fore(p,m){p(cap(.074,.12),SK,0,-.09,0);p(cyl(.1,.084,.15,10),NAVY,0,-.13,0);for(const y of[-.06,-.205])m(tor(.098-(y<-.1?.012:0),.016,14),GD,0,y,0,1.57);p(cone(.05,.2,4),AQUA,0,-.1,-.12,-2.5,0,0,[.35,1,1])},
  hand(p){p(sph(.08,10),SK,0,-.03,0)},
  thigh(p){p(cap(.108,.13),DEEP,0,-.12,0)},
  shin(p,m){p(cyl(.095,.078,.2,10),'#1c5fae',0,-.12,0);m(tor(.098,.018,14),GD,0,-.03,0,1.57);p(cone(.045,.16,4),AQUA,0,-.1,-.1,-2.6,0,0,[.35,1,1])},
  foot(p,m){p(slab(.16,.09,.26,.04),NAVY,0,-.025,.05);m(slab(.12,.045,.09,.02),GD,0,.0,.14)},
  held(p,m){trident(p,m,()=>0)},
  extra({g,neck,hL,held,dress,o,S}){
    const hot=glowM(.4,2.5,3.6),q=pourer(),lit=(to,f)=>{f((geo,_,...a)=>q.put(geo,hot,'#fff',...a));q.pour(to,false)};lit(neck,p=>{for(const s of[-1,1])p(sph(.036,8),0,s*.105,.27,.283,0,0,0,[1,1.2,.5])});lit(held,p=>trident(()=>0,()=>0,p));
    // hair that hangs in the air as if it were under water
    const locks=[[-.2,.36,-.2,-.75],[-.1,.27,-.27,-.32],[0,.4,-.27,0],[.1,.27,-.27,.32],[.2,.36,-.2,.75]].map(([x,y,z,s],k)=>{const l=[];let at=neck;for(let i=0;i<5;i++){const n=new T.Group;n.position.set(i?0:x,i?-.135:y,i?0:z);at.add(n);dress(n,p=>p(cap(.078-.013*i,.1),i<2?DEEP:i<3?NAVY:i<4?'#1f86c2':'#7fe3ee',0,-.065,0,0,0,0,[1.1,1,.85]));l.push(n);at=n}return{l,s,k}});
    // a drop of the sea in the open hand
    const ball=new T.Mesh(new T.IcosahedronGeometry(.13,3),new T.ShaderMaterial({uniforms:{t:now0},vertexShader:NOISE+'uniform float t;varying vec3 n,v,q;void main(){q=position*8.;n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position*(1.+.25*(ns(q*.8+t*1.7)-.5)),1.);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',fragmentShader:NOISE+'varying vec3 n,v,q;uniform float t;void main(){float e=1.-max(0.,dot(normalize(n),normalize(v))),f=abs(ns(q+vec3(0.,-t*1.5,t))-.5);gl_FragColor=vec4(vec3(.01,.14,.42)+vec3(.1,.9,1.5)*pow(e,2.)*1.4+vec3(.5,1.6,2.)*smoothstep(.06,.0,f)*.6+vec3(2.)*smoothstep(.93,1.,dot(normalize(n),normalize(vec3(-.4,.7,.6)))),1.);}'}));ball.position.set(0,-.02,.2);hL.add(ball);
    // three small fish of light that go where they go
    const fm=glowM(.12,.95,1.6),fg=(()=>{const a=new T.SphereGeometry(.06,8,6).scale(.55,.85,1.7),b=new T.ConeGeometry(.06,.12,4).scale(.3,1,1).rotateX(1.5708).translate(0,0,-.15),w=pourer(),t=new T.Group;w.put(a,fm,'#fff');w.put(b,fm,'#fff');w.pour(t,false);return t.children[0].geometry})(),fish=[0,1,2].map(i=>{const m=new T.Mesh(fg,fm);m.visible=false;m.frustumCulled=false;S.add(m);return{m,a:i*2.1,i}}),P=V();
    let next=1;
    return(dt,now,fx,name)=>{now0.value=now;const busy=/call|tide|plant|ward|clench|crush/.test(name),k=1+.2*Math.sin(now*2.6)+(busy?.5:0);hot.color.setRGB(.4*k,2.5*k,3.6*k);const show=!o.wrap&&o.hide<.5;ball.visible=show&&!/sit|lift|work/.test(name);ball.scale.setScalar(busy?1.35:1);
      for(const{l,s,k:j}of locks)l.forEach((n,i)=>{n.rotation.x=(i?.16:.95)+Math.sin(now*1.5-i*.8+j)*(i?.2:.13);n.rotation.z=(i?s*.1:s)+Math.sin(now*1.15-i*.7+j*2)*.13});
      for(const f of fish){f.m.visible=show;f.a+=dt*(busy?3.4:1.25);const r=.72+.1*Math.sin(now*.9+f.i*2);P.set(g.position.x+Math.cos(f.a)*r,g.position.y+.75+.32*Math.sin(now*1.1+f.i*2.3),g.position.z+Math.sin(f.a)*r);f.m.position.copy(P);f.m.rotation.set(0,Math.atan2(-Math.sin(f.a),Math.cos(f.a))+Math.sin(now*11+f.i)*.3,0)}
      if(fx&&dt>0&&show&&(next-=dt)<0){next=busy?.08:.4+R()*.5;hL.getWorldPosition(P);fx.emit(P.add(V(rr(.1),.1,rr(.1))),V(rr(.4),.4+R()*.5,rr(.4)),'sea',.07,.02,.7,{soft:true,g:1.4})}}},
};

/* ---------------- the water, and what lives in it ---------------- */
// where the water stands in each room: from, to, and its floor
const TANK={read:[-15.3,-4.15,-5.8,5.15,0],bash:[4.95,19.1,-5.9,5.15,0],edit:[-12.1,.1,-15.8,-6.15,3.2],web:[2.45,15.1,-15.8,-6.15,3.2]};
const WL=9,WK=[[0,.13,.17,.14],[.1,.2,.3,.24],[.25,.56,.68,.62],[.45,1.16,1.12,1.26],[.63,1.5,1.32,1.62],[.8,1.4,1.12,1.5],[.92,1.0,.74,1.02],[.98,.5,.4,.52],[1,.06,.08,.06]];
function kit(S,cam,fx){
  const {emit,lit}=fx,add=(g,m,order=0)=>{const o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=order;o.visible=false;S.add(o);return o};
  const grid=(nu,nv,f,extra=2)=>{const p=[],a=[],ix=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const u=i/nu,v=j/nv;p.push(...f(u,v));a.push(u,v);if(i<nu&&j<nv){const b=i*(nv+1)+j;ix.push(b,b+1,b+nv+1,b+1,b+nv+2,b+nv+1)}}const g=new T.BufferGeometry;g.setIndex(ix);g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('a',new T.Float32BufferAttribute(a,2));return g};
  const spray=(p,n,v,o={})=>{for(let i=0;i<n;i++){const a=R()*6.283,q=v*(.25+R()*.75);emit(p.clone().add(V(Math.cos(a)*(o.r||.2)*R(),rr(.15),Math.sin(a)*(o.r||.2)*R())),V(Math.cos(a)*q*(o.flat||.7),q*(.6+R()*.7),Math.sin(a)*q*(o.flat||.7)),i%4==3?'foam':'sea',i%4==3?.16:.1+R()*.12,i%4==3?.5:.03,.55+R()*.55,{g:9.5,drag:.7,soft:true})}};

  /* the room under water: the surface, and the sides where it is cut off */
  let sea=null;const buildSea=()=>{const N=54,M=44,p=[],s=[],ix=[],strip=(n,f,side)=>{const b=p.length/3;for(let i=0;i<=n;i++)for(let j=0;j<=6;j++){const[x,z]=f(i/n);p.push(x,1-j/6,z);s.push(side)}for(let i=0;i<n;i++)for(let j=0;j<6;j++){const k=b+i*7+j;ix.push(k,k+1,k+7,k+1,k+8,k+7)}};
    for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){p.push(i/N,1,j/M);s.push(0);if(i<N&&j<M){const b=i*(M+1)+j;ix.push(b,b+1,b+M+1,b+1,b+M+2,b+M+1)}}strip(N,q=>[q,1],1);strip(M,q=>[0,q],2);strip(M,q=>[1,q],3);
    const g=new T.BufferGeometry;g.setIndex(ix);g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('s',new T.Float32BufferAttribute(s,1));
    const u={t:{value:0},lv:{value:0},lo:{value:V()},sz:{value:V()},rp:{value:new T.Vector4(0,0,99,0)},mo:{value:new T.Vector4(0,0,1,0)},sh:{value:new T.Vector4(0,0,0,0)},ch:{value:0}};
    const m=add(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:u,vertexShader:NOISE+`attribute float s;uniform float t,lv,ch;uniform vec3 lo,sz;uniform vec4 rp,mo;varying vec3 w;varying float S,D,F;
      float H(vec2 p){float h=(sin(p.x*1.1+t*1.7)+sin(p.y*1.4-t*1.3+p.x*.5)+sin((p.x+p.y)*2.3+t*2.4)*.5)*(.05+.09*ch)+(ns(vec3(p*1.6,t*1.1))-.5)*(.16+.35*ch);float r=length(p-rp.xy);h+=rp.w*sin(clamp((r-rp.z*5.5)*1.7,-3.14,3.14))*exp(-pow(r-rp.z*5.5,2.)*.35)*exp(-rp.z*1.3);h-=rp.w*.7*exp(-r*r*.35)*exp(-rp.z*5.);r=length(p-mo.xy)/mo.z;h+=mo.w*exp(-r*r);return h;}
      void main(){vec3 q=lo+position*sz;S=s;float k=smoothstep(0.,.5,lv),h=H(q.xz)*k;F=h;q.y=lo.y+position.y*max(.0,lv+h);D=lo.y+lv+h-q.y;w=q;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,
      fragmentShader:NOISE+`varying vec3 w;varying float S,D,F;uniform float t,lv,ch;uniform vec3 lo,sz;uniform vec4 sh;
      void main(){if(lv<.02)discard;vec3 v=normalize(cameraPosition-w);vec2 p=w.xz;vec3 c;float a;
       if(S<.5){vec3 g=vec3(ns(vec3(p*2.1+vec2(t*.5,-t*.35),t*.5)),ns(vec3(p*4.3-vec2(t*.6,t*.4),t*.7+4.)),ns(vec3(p*9.+vec2(-t,t*.7),t)));vec3 dx=dFdx(w),dy=dFdy(w),n=normalize(cross(dx,dy));if(n.y<0.)n=-n;n=normalize(mix(n,vec3(0.,1.,0.),.45)+vec3(g.x-.5+(g.y-.5)*.6+(g.z-.5)*.25,0.,g.y-.5+(g.z-.5)*.35)*.55);
        float f=pow(1.-max(0.,dot(n,v)),3.);c=mix(vec3(.002,.018,.085),vec3(.008,.11,.3),smoothstep(-.1,.38,F)*.8+g.x*.2);c+=vec3(.06,.27,.56)*f*.8;
        float ca=abs(g.x*.6+g.y*.4-.5);c+=vec3(.02,.3,.55)*smoothstep(.03,.0,ca)*.5;
        float gl=pow(max(0.,dot(reflect(-v,n),normalize(vec3(-.35,.75,-.55)))),90.)*1.4;
        vec2 q=p-sh.xy;float cs=cos(sh.z),sn=sin(sh.z);q=vec2(q.x*cs+q.y*sn,-q.x*sn+q.y*cs);float b=length(vec2(q.x/3.7,q.y/(1.05-.17*q.x*step(q.x,0.)*-1.))),tl=length(vec2((q.x+3.7)/.55,q.y/1.5)),fl=length(vec2((q.x-.8+abs(q.y)*.55)/.5,q.y/2.5)),bd=min(b,min(tl,fl))+(g.y-.5)*.25;float in0=smoothstep(1.12,.8,bd)*sh.w;c+=vec3(1.3,1.8,2.2)*gl*(1.-in0);c=mix(c,vec3(.0,.004,.02),in0*.94);c+=vec3(.1,1.1,1.7)*exp(-pow((bd-1.12)*7.,2.))*sh.w*.7;
        float e=min(min(p.x-lo.x,lo.x+sz.x-p.x),min(p.y-lo.z,lo.z+sz.z-p.y)),fo=smoothstep(.24+.3*ch,.5+.3*ch,F+(g.z-.5)*.45)+smoothstep(.3,.0,e+(g.y-.5)*.5)*.7;fo+=smoothstep(.68,.86,g.x*.5+g.z*.5+ch*.14)*.3;fo*=1.-in0;c=mix(c,vec3(.72,.95,1.08),clamp(fo,0.,1.)*.85);a=mix(.8,.96,max(f,clamp(fo,0.,1.)))+.2*sh.w*smoothstep(1.12,.75,bd);}
       else{vec2 q=S<1.5?w.xy:w.zy;float g=ns(vec3(q.x*1.6+t*.3,q.y*2.4,t*.5)),k=ns(vec3(q.x*4.,q.y*3.-t*.4,t*.6));c=mix(vec3(.02,.2,.42),vec3(.002,.022,.1),smoothstep(0.,1.2,D))*(.65+.7*g);c+=vec3(.08,.6,.85)*smoothstep(.04,.0,abs(k-.5))*.2*smoothstep(1.6,.0,D);c=mix(c,vec3(.8,1.05,1.18),smoothstep(.09,.0,D+(k-.5)*.08));a=.66+.3*smoothstep(.12,.0,D);}
       gl_FragColor=vec4(c,min(1.,a)*smoothstep(.0,.25,lv));}`}),2);return{m,u,on:0,k:0,sh:0,shTo:0,path:null,mo:0,moTo:0}};
  const flood={on(key,level=1.25){sea??=buildSea();const b=TANK[key],u=sea.u;u.lo.value.set(b[0],b[4],b[2]);u.sz.value.set(b[1]-b[0],1,b[3]-b[2]);sea.on=level;sea.floor=b[4]},off(){if(sea){sea.on=0;sea.shTo=0;sea.moTo=0}},
    chop(k){if(sea)sea.ch=k},ripple(p,k){if(sea){const q=sea.u.rp.value;q.set(p.x,p.z,0,k)}},
    // something large goes round under the surface: path(k) gives [x,z] for k from 0 to 1
    prowl(path,dur){if(sea){sea.path=path;sea.pt=0;sea.pd=dur;sea.shTo=1}},gone(){if(sea)sea.shTo=0},
    swell(p,r,h){if(sea){sea.u.mo.value.x=p.x;sea.u.mo.value.y=p.z;sea.u.mo.value.z=r;sea.moTo=h}},get y(){return sea?sea.floor+sea.k:0},get level(){return sea?sea.k:0}};
  function stepSea(dt,t){const q=sea,u=q.u;q.k+=(q.on-q.k)*(1-Math.exp(-dt*(q.on?2.6:2.9)));if(!q.on&&q.k<.03)q.k=0;u.lv.value=q.k;u.t.value=t;q.m.visible=q.k>.02;u.ch.value+=((q.ch||0)-u.ch.value)*(1-Math.exp(-dt*3));u.rp.value.z+=dt;q.sh+=(q.shTo-q.sh)*(1-Math.exp(-dt*5));u.sh.value.w=q.sh;q.mo+=(q.moTo-q.mo)*(1-Math.exp(-dt*(q.moTo?5:9)));u.mo.value.w=q.mo;
    if(q.path){q.pt=Math.min(1,q.pt+dt/q.pd);const a=q.path(q.pt),b=q.path(Math.min(1,q.pt+.01)),s=u.sh.value;s.x=a[0];s.y=a[1];if(q.pt<.99)s.z=Math.atan2(b[1]-a[1],b[0]-a[0]);if(dt>0&&q.sh>.4&&q.pt<1&&R()<.7)emit(V(a[0]+rr(1.2),q.floor+q.k+.05,a[1]+rr(.7)),V(rr(.5),.8+R(),rr(.5)),R()<.4?'foam':'sea',.12,.3,.6,{g:4,soft:true})}}

  /* a sheet of water thrown up in a ring */
  const crowns=[];const crownM=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{q:{value:0},r:{value:1},h:{value:1},sd:{value:0}},vertexShader:NOISE+`attribute vec2 a;uniform float q,r,h,sd;varying vec2 u;varying float J;void main(){u=a;float an=a.x*6.2832,j=.45+.75*ns(vec3(cos(an)*2.6,sin(an)*2.6,sd))+.22*ns(vec3(cos(an)*6.,sin(an)*6.,sd+4.));J=j;float up=sin(min(1.,q*1.12)*3.1416)*h*j,k=r*(.35+.75*(1.-pow(1.-q,2.2)))*(1.+a.y*a.y*.42);vec3 p=vec3(cos(an)*k,up*a.y*(1.-.18*a.y),sin(an)*k);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader:NOISE+`varying vec2 u;varying float J;uniform float q,sd;void main(){float an=u.x*6.2832;vec3 o=vec3(cos(an)*7.,sin(an)*7.,0.);float s=ns(vec3(o.xy*1.4,u.y*1.2-q*2.+sd)),d=ns(vec3(o.xy*2.,u.y*5.-q*5.+sd));float a=(1.-smoothstep(.55,1.,u.y+(s-.5)*.7))*(1.-smoothstep(.62,1.,q+(d-.5)*.3));vec3 c=mix(vec3(.006,.08,.28),vec3(.05,.4,.72),u.y*.8+s*.3);c+=vec3(.05,.5,.75)*smoothstep(.07,.0,abs(s-.5))*.5;c=mix(c,vec3(.85,1.05,1.18),smoothstep(.72,.95,s*.55+u.y*.6)*.9+smoothstep(.06,.0,u.y)*.12);if(a<.02)discard;gl_FragColor=vec4(c,a*.88);}`});
  const crown=(p,r=1.4,h=1.5,dur=.8)=>{let w=crowns.find(w=>w.t>=1);if(!w){if(crowns.length>7)return;w={m:add(grid(64,7,()=>[0,0,0]),crownM(),4)};crowns.push(w)}Object.assign(w,{t:0,dur});const u=w.m.material.uniforms;u.r.value=r;u.h.value=h;u.sd.value=R()*40;u.q.value=0;w.m.position.copy(p);w.m.visible=true};
  const splash=(p,k=1)=>{crown(p,1.05*k,1.5*k,.6+.2*k);spray(p,18*k+8|0,5.5*Math.sqrt(k),{r:.7*k});fx.ring(p.clone().add(V(0,.06,0)),2.4*k,SEA)};

  /* a wave that breaks: one curled sheet, carried from a to b */
  const waves=[];const curl=(()=>{const B=(a,b,c,d,t)=>{const s=1-t;return a*s*s*s+3*b*s*s*t+3*c*s*t*t+d*t*t*t};return v=>v<.55?(q=>[B(-1.35,-.5,-.6,.62,q),B(0,.05,1.32,.78,q)])(v/.55):(q=>[B(.62,.25,-.5,.42,q),B(.78,1.02,.2,0,q)])((v-.55)/.45)})();
  const waveM=()=>new T.ShaderMaterial({transparent:true,side:T.DoubleSide,uniforms:{t:{value:0},k:{value:0},b:{value:0},W:{value:3},H:{value:1}},vertexShader:NOISE+`attribute vec2 a;uniform float t,k,b,W,H;varying vec2 u;varying vec3 w,n;void main(){u=a;float x=a.x*2.-1.,e=1.-x*x*.75-.25*pow(abs(x),6.),j=ns(vec3(x*2.6,t*1.6,2.));vec3 p=vec3(x*W,position.y*H*k*e*(.82+.4*j),(position.z*(.55+.45*e)-abs(x)*abs(x)*.9)*H);p.y*=1.-b*.85;p.z+=b*(.5+position.y)*H;p.x+=(ns(vec3(a.y*5.,x*4.,t*2.))-.5)*.16;vec4 q=modelMatrix*vec4(p,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,
    fragmentShader:NOISE+`varying vec2 u;varying vec3 w,n;uniform float t,b,k;void main(){vec3 N=normalize(cross(dFdx(w),dFdy(w))),v=normalize(cameraPosition-w);if(dot(N,v)<0.)N=-N;float x=u.x*2.-1.,s=ns(vec3(u.x*17.+u.y*2.,u.y*7.-t*3.,1.)),d=ns(vec3(u.x*60.,u.y*9.-t*4.,6.)),up=1.-abs(u.y-.55)/.55;vec3 c=mix(vec3(.004,.03,.14),vec3(.012,.17,.42),up);c+=vec3(.05,.55,.7)*pow(up,3.)*step(.55,u.y);c+=vec3(.04,.45,.75)*smoothstep(.05,.0,abs(s-.5))*.5;c+=vec3(1.2,1.6,1.9)*pow(max(0.,dot(reflect(-v,N),normalize(vec3(-.3,.8,.4)))),40.)*.4;c+=vec3(.08,.4,.6)*pow(1.-max(0.,dot(N,v)),3.);
     float f=smoothstep(.13,.01,abs(u.y-.53)+(s-.5)*.2)+smoothstep(.16,.0,1.-u.y+(d-.5)*.2)*.9+smoothstep(.07,.0,u.y+(d-.5)*.12)*.5+smoothstep(.82,1.,abs(x)+(d-.5)*.35)*.45;f+=smoothstep(.66,.84,s*.6+d*.4)*up*.35+b*.6*d;c=mix(c,vec3(.86,1.08,1.2),clamp(f,0.,1.)*.9);float a=(1.-smoothstep(.86,1.,abs(x)+(d-.5)*.2))*(1.-smoothstep(.35,1.,b+(s-.5)*.6))*smoothstep(.02,.2,k);if(a<.03)discard;gl_FragColor=vec4(c,a*.95);}`});
  const wave=(from,to,dur,o={})=>{let w=waves.find(w=>!w.on);if(!w){w={m:add(grid(44,20,(u,v)=>{const[z,y]=curl(v);return[0,y,z]}),waveM(),3)};waves.push(w)}Object.assign(w,{on:true,a:from.clone(),b:to.clone(),dur,t:0,done:o.done,rise:o.rise??.3,H:o.H||1.5});const u=w.m.material.uniforms;u.W.value=o.W||2.2;u.H.value=w.H;u.k.value=u.b.value=0;w.m.lookAt(0,0,0);w.m.position.copy(from);w.m.rotation.set(0,Math.atan2(to.x-from.x,to.z-from.z),0);return w};
  function stepWave(w,dt,t){w.t+=dt;const u=w.m.material.uniforms,go=cl((w.t-w.rise)/w.dur),end=w.t-w.rise-w.dur;u.t.value=t;u.k.value=out(cl(w.t/(w.rise+.12)));w.m.position.lerpVectors(w.a,w.b,go*go*(1.6-.6*go));u.b.value=cl(end/.4);w.m.visible=true;
    if(dt>0&&end<.1)for(let i=0;i<4;i++){const x=rr(u.W.value*.75),p=w.m.localToWorld(V(x,w.H*u.k.value*.85,w.H*.5));emit(p,V(rr(1),1+R()*2,rr(1)).addScaledVector(w.b.clone().sub(w.a).normalize(),2.5),i%2?'foam':'sea',.12,i%2?.42:.03,.55,{g:8,soft:true})}
    if(end>=0&&w.done){const f=w.done;w.done=null;f()}if(end>.4){w.on=false;w.m.visible=false}}

  /* arms of water: up to nine tubes in one mesh, each following a curve of its own */
  const AN=9,AR=30,AS=9;let arms=null;const buildArms=()=>{const n=AN*AR*AS,g=new T.BufferGeometry,p=new Float32Array(n*3),nn=new Float32Array(n*3),a=new Float32Array(n*3),ix=[];for(let k=0;k<AN;k++)for(let i=0;i<AR;i++)for(let j=0;j<AS;j++){const b=(k*AR+i)*AS+j;a.set([i/(AR-1),j/AS,k],b*3);if(i<AR-1){const m=(j+1)%AS-j;ix.push(b,b+m,b+AS,b+m,b+AS+m,b+AS)}}g.setIndex(ix);for(const[q,v]of[['position',p],['normal',nn],['a',a]])g.setAttribute(q,new T.BufferAttribute(v,3));
    const m=add(g,new T.ShaderMaterial({side:T.DoubleSide,uniforms:{t:{value:0}},vertexShader:'attribute vec3 a;varying vec3 u,n,w;void main(){u=a;n=normal;w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',fragmentShader:NOISE+`varying vec3 u,n,w;uniform float t;void main(){vec3 N=normalize(n),v=normalize(cameraPosition-w);float e=1.-abs(dot(N,v)),s=ns(vec3(cos(u.y*6.283)*2.2+u.z*5.,u.x*13.-t*4.,sin(u.y*6.283)*2.2)),d=ns(w*7.+vec3(0.,-t*3.,0.)),in0=cos(u.y*6.2832);
      vec3 c=mix(vec3(.004,.028,.15),vec3(.01,.14,.4),smoothstep(.25,.8,s)+u.x*.35);c*=.6+.6*max(0.,N.y*.6+.4);c+=vec3(.04,.55,.95)*smoothstep(.04,.0,abs(s-.5))*.6;c+=vec3(.1,.7,1.1)*pow(e,2.5)*1.1;c+=vec3(1.4,1.9,2.2)*pow(max(0.,dot(reflect(-v,N),normalize(vec3(-.35,.75,.5)))),40.)*.5;
      vec2 q=vec2(fract(u.x*17.)-.5,(abs(fract(u.y+.5)-.5)-.075)*7.);float k=length(q);c=mix(c,vec3(.3,.72,.95),smoothstep(.34,.26,k)*smoothstep(.02,.1,u.x)*.8);c=mix(c,vec3(.03,.25,.45),smoothstep(.17,.1,k));
      c=mix(c,vec3(.85,1.08,1.2),smoothstep(.07,.01,u.x+(d-.5)*.08)*.7+smoothstep(.76,.9,d)*.25);gl_FragColor=vec4(c,1.);}`}));return{m,g,p,nn,l:Array(AN).fill(null)}};
  const P1=V(),P2=V(),TN=V(),UU=V(),WW=V(),pts=[...Array(AR)].map(()=>V()),bez=(o,a,b,c,d,t)=>{const s=1-t;return o.set(0,0,0).addScaledVector(a,s*s*s).addScaledVector(b,3*s*s*t).addScaledVector(c,3*s*t*t).addScaledVector(d,t*t*t)};
  // f(T) says where the arm is: {k: how much of it is out, b, c: the bend, d: the tip, w: how far it is wound round h}
  const arm=(base,r,f)=>{arms??=buildArms();const i=arms.l.findIndex(x=>!x);if(i<0)return null;return arms.l[i]={base:base.clone(),r,f,T:0,sd:R()*9,i}};
  const armF={
    // rises, leans back, comes down on to()
    slam(base,to,o={}){const{at:A=.42,h=3.4,r=.3,done}=o;let hit=false;crown(base,.8,.9,.6);spray(base,12,4,{r:.4});return arm(base,r,T=>{const g=to(),d=g.clone().sub(base).setY(0),L=Math.max(.01,d.length());d.divideScalar(L);const up=out(cl(T/(A*.8))),down=Math.pow(cl((T-A)/.13),2),back=1-cl((T-A-.42)/.38);if(down>=1&&!hit){hit=true;done&&done(g)}if(back<=0)return null;const tip=base.clone().addScaledVector(d,-.9*up*(1-down)).add(V(0,h*up,0)).lerp(g,down);return{k:up*io(back),b:base.clone().add(V(0,h*.55,0)),c:base.clone().addScaledVector(d,mixV(-.5,L*.45,down)).add(V(0,h*(1.05+.12*down),0)),d:tip,w:0}})},
    // comes up beside the monster, winds round it, holds, lets go
    wrap(base,mid,o={}){const{r=.27,rad=1.5,hold=1.6,a0=0,dir=1,y=.5,h=3}=o;crown(base,.8,1,.6);spray(base,12,4,{r:.4});const st={sq:0};const q=arm(base,r,T=>{const up=out(cl(T/.4)),w=io(cl((T-.35)/.35)),back=1-cl((T-.7-hold)/.4);if(back<=0)return null;const m=mid();st.sq*=.9;return{k:up*io(back),b:base.clone().add(V(0,h*.7,0)),c:base.clone().lerp(m,.4).setY(base.y+h),d:m.clone().add(V(0,1.3,0)),w,h:{m,rad:rad*(1-st.sq*.22),a0,dir,y}}});return{q,squeeze(){st.sq=1}}},
    // stands in front, coiled, for as long as it is asked to
    stand(base,lean,o={}){const{h=2.2,r=.24}=o;const st={off:1e9,jolt:0,T:0};crown(base,.6,.7,.5);arm(base,r,T=>{st.T=T;st.jolt*=.88;const up=out(cl(T/.24))*io(1-cl((T-st.off)/.28));if(T>st.off+.28)return null;const j=1-st.jolt*.35,L=lean;return{k:up,b:base.clone().add(V(-L.x*.45,h*.55,-L.z*.3)),c:base.clone().add(V(-L.x*.35,h*1.15*j,-L.z*.3)),d:base.clone().add(V(L.x*1.05,h*.92*j,L.z*1.05)),w:0}});return{off(){st.off=st.T},jolt(){st.jolt=1}}}};
  function stepArms(dt,t){const A=arms;let any=false;for(let k=0;k<AN;k++){const q=A.l[k],o=k*AR*AS*3;if(!q){if(A.was?.[k])A.p.fill(0,o,o+AR*AS*3);continue}q.T+=dt;const f=q.f(q.T);if(!f){spray(q.base,14,3.4,{r:.4});A.l[k]=null;A.p.fill(0,o,o+AR*AS*3);continue}any=true;
      for(let i=0;i<AR;i++){const v=i/(AR-1)*f.k,p=bez(pts[i],q.base,f.b,f.c,f.d,v);if(f.w>0){const h=f.h,z=cl((v-.22)/.78),a=h.a0+h.dir*z*8.6,ra=h.rad*(1.12-.32*z);P1.set(h.m.x+Math.cos(a)*ra,q.base.y+h.y+z*2.1,h.m.z+Math.sin(a)*ra);if(v<.22)P1.lerp(P2.copy(q.base),Math.pow(1-v/.22,1.3)).setY(q.base.y+(h.y+.1)*Math.sin(v/.22*1.57));p.lerp(P1,f.w)}const s=Math.sin(v*8-t*5.5+q.sd)*.13*v*(1-f.w*.7);p.x+=s;p.z+=Math.cos(v*7-t*4.7+q.sd)*.1*v*(1-f.w*.7)}
      UU.set(.13,.2,1);let c=o;for(let i=0;i<AR;i++){TN.copy(pts[Math.min(AR-1,i+1)]).sub(pts[Math.max(0,i-1)]);if(TN.lengthSq()<1e-8)TN.set(0,1,0);TN.normalize();UU.addScaledVector(TN,-UU.dot(TN));if(UU.lengthSq()<1e-5)UU.set(1,0,0).addScaledVector(TN,-TN.x);UU.normalize();WW.crossVectors(TN,UU);const v=i/(AR-1),ra=q.r*1.22*(Math.pow(1-v,.72)*(1+.1*Math.sin(v*22-t*9))+.02)*cl(f.k*3)*(1+.5*Math.pow(1-v,8));for(let j=0;j<AS;j++){const b=j/AS*6.2832,x=Math.cos(b),y=Math.sin(b);for(const e of['x','y','z']){const m=UU[e]*x+WW[e]*y;A.nn[c]=m;A.p[c++]=pts[i][e]+m*ra}}}
      if(dt>0&&R()<.5)emit(pts[R()*AR|0].clone(),V(rr(.8),rr(.6),rr(.8)),'sea',.12,.02,.6,{g:7,soft:true})}
    A.was=A.l.map(x=>!!x);A.m.visible=any;A.m.material.uniforms.t.value=t;if(any)A.g.attributes.position.needsUpdate=A.g.attributes.normal.needsUpdate=true}

  /* water that turns on the floor, lying over whatever is there */
  let whirl=null;const buildWhirl=()=>({m:add(grid(72,14,()=>[0,0,0]),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{t:{value:0},k:{value:0}},vertexShader:'attribute vec2 a;varying vec2 u;void main(){u=a;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',fragmentShader:NOISE+`varying vec2 u;uniform float t,k;void main(){float r=u.y,an=u.x*6.2832+t*(1.6+1.6/(r+.35))+2.6/(r+.25);vec2 o=vec2(cos(an),sin(an));float s=ns(vec3(o*3.2,r*5.+t*.7)),d=ns(vec3(o*8.,r*11.+t)),arm=pow(.5+.5*sin(an*3.+r*7.),4.);vec3 c=mix(vec3(.003,.03,.12),vec3(.02,.24,.5),s*.7+r*.4);c+=vec3(.08,.7,1.)*smoothstep(.06,.0,abs(s-.5))*.6;c=mix(c,vec3(.82,1.05,1.18),clamp(arm*smoothstep(.3,.7,d)+smoothstep(.12,.0,abs(r-.93)+(d-.5)*.1)*.9,0.,1.)*.85);c=mix(c,vec3(.0,.01,.05),smoothstep(.3,.05,r)*.8);float R=min(1.,k*1.15);gl_FragColor=vec4(c,.93*(1.-smoothstep(R*.94,R,r+(d-.5)*.07))*smoothstep(0.,.15,k));}`}),2),on:0,k:0});
  const pool={open(at,rad,gold){whirl??=buildWhirl();const g=whirl.m.geometry,p=g.attributes.position,a=g.attributes.a;for(let i=0;i<p.count;i++){const b=a.getX(i)*6.2832,r=a.getY(i)*rad,x=at.x+Math.cos(b)*r,z=at.z+Math.sin(b)*r;p.setXYZ(i,x,at.y+.07+(gold?Math.max(0,heap(x,z))*1.04+.05:0),z)}p.needsUpdate=true;whirl.on=1},off(){if(whirl)whirl.on=0}};
  function stepWhirl(dt,t){const q=whirl;q.k+=cl(q.on-q.k,-dt*2.2,dt*2);q.m.visible=q.k>.01;q.m.material.uniforms.k.value=io(q.k);q.m.material.uniforms.t.value=t}

  /* the whale: one skin, bent in the shader along its back */
  let wh=null;const prof=v=>{let i=0;while(i<WK.length-2&&WK[i+1][0]<v)i++;const a=WK[i],b=WK[i+1],q=cl((v-a[0])/(b[0]-a[0])),k=b[0]===1?Math.sqrt(1-Math.pow(1-(1-q),2)):0;return[1,2,3].map(n=>b[0]===1?b[n]+(a[n]-b[n])*k:mixV(a[n],b[n],io(q)))};
  const buildWhale=()=>{const p=[],a=[],ix=[],put=(nu,nv,part,f)=>{const b=p.length/3;for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const q=f(i/nu,j/nv);p.push(q[0],q[1],q[2]);a.push(i/nu,j/nv,part,q[3]||0);if(i<nu&&j<nv){const k=b+i*(nv+1)+j;ix.push(k,k+1,k+nv+1,k+1,k+nv+2,k+nv+1)}}};
    put(56,28,0,(v,j)=>{const[w,u,d]=prof(v),b=j*6.2832,y=Math.cos(b);return[Math.sin(b)*w*(1-.06*Math.max(0,-y)),y>0?y*u:y*d,(v-.5)*WL]});
    for(const s of[-1,1]){// long flippers, and half of the tail each
      put(14,6,1,(q,c)=>{const e=c*2-1,ch=(.52*Math.pow(1-q,.55)+.06)*(1+.12*Math.sin(q*24)*(e>0?1:0));return[s*(1.2+q*2.5),-.62-q*.95+.1*(1-e*e)*(1-q),(.665-.5)*WL-q*q*1.5-q*.25+e*ch,q]});
      put(14,6,2,(q,c)=>{const e=c*2-1,ch=.62*Math.pow(1-q,.6)*(1-.35*Math.pow(1-q,6))+.03;return[s*q*2.15,.04+.12*(1-e*e)*(1-q),-.5*WL-.1-q*q*.95+.25*(1-q)+e*ch,q]})}
    put(6,4,3,(q,c)=>{const e=c*2-1;return[0,prof(.3)[1]-.08+q*.42,(.3-.5)*WL-q*.38+e*.34*(1-q)]});
    const g=new T.BufferGeometry;g.setIndex(ix);g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('a',new T.Float32BufferAttribute(a,4));g.computeVertexNormals();
    const u={t:{value:0},K:{value:.01},f:{value:0},m:{value:0},F:{value:0}},m=add(g,new T.ShaderMaterial({side:T.DoubleSide,uniforms:u,vertexShader:`attribute vec4 a;uniform float K,f;varying vec4 q;varying vec3 n,w,l;void main(){q=a;vec3 p=position,N=normal;l=p;if(a.z>.5&&a.z<1.5){p.y+=f*a.w*a.w*2.;p.z-=abs(f)*a.w*.3;}float k=abs(K)<.002?.002:K,z=p.z,y=p.y;if(z<-1.5){float e=z+1.5;y-=e*e*f*.05;}float th=k*z,c=cos(th),s=sin(th);p=vec3(p.x,(c-1.)/k+y*c,s/k+y*s);N=vec3(N.x,N.y*c-N.z*s,N.y*s+N.z*c);vec4 o=modelMatrix*vec4(p,1.);w=o.xyz;n=mat3(modelMatrix)*N;gl_Position=projectionMatrix*viewMatrix*o;}`,
      fragmentShader:NOISE+`varying vec4 q;varying vec3 n,w,l;uniform float t,m,F;void main(){if(w.y<F)discard;float d=ns(l*2.2)*.6+ns(l*6.)*.4;if(d<m*1.15-.08)discard;vec3 N=normalize(n),v=normalize(cameraPosition-w);if(dot(N,v)<0.)N=-N;float up=q.z<.5?cos(q.y*6.2832):q.z<1.5?.35:.6,L=.3+.62*max(0.,dot(N,normalize(vec3(-.25,.85,.5))))+.2*max(0.,N.z),e=1.-max(0.,dot(N,v));
       vec3 back=mix(vec3(.01,.045,.17),vec3(.022,.12,.32),d),bel=vec3(.6,.78,.88)*(.72+.35*d);float z=q.x,line=-.12+.2*smoothstep(.72,.95,z)-.55*smoothstep(.45,.1,z),B=q.z<.5?smoothstep(line+.07,line-.07,up+(d-.5)*.12):q.z<1.5?.25*step(.55,d):.0;
       float g=abs(fract(q.y*46.)-.5);bel*=1.-.6*smoothstep(.2,.04,g)*smoothstep(.42,.52,z)*step(q.z,.5);vec3 c=mix(back,bel,B);if(q.z<.5)c*=1.-.8*smoothstep(.035,.0,abs(up-line-.03))*smoothstep(.7,.76,z);c*=L;
       // light in the skin: a line of spots down the side and slow patterns on the back
       float r=abs(ns(l*1.25+vec3(0.,0.,t*.25))-.5),gl=smoothstep(.028,.0,r)*smoothstep(.15,.6,up)*.8;if(q.z<.5){vec2 o=vec2(fract(z*30.)-.5,(up-.12)*4.2);gl+=smoothstep(.36,.2,length(o))*smoothstep(.1,.2,z)*(1.-smoothstep(.7,.76,z))*1.2;}else gl+=smoothstep(.12,.0,abs(q.y-.5))*.35*(1.-q.x);c+=vec3(.12,1.25,2.)*gl*(.75+.25*sin(t*3.+z*12.));
       if(q.z<.5){vec2 o=vec2((z-.845)*WL_,(up-.26)*1.25);float y=length(o);c=mix(c,vec3(.01),smoothstep(.2,.17,y));c+=vec3(1.4,3.2,3.6)*smoothstep(.105,.07,y);}
       c+=vec3(1.5,1.9,2.2)*pow(max(0.,dot(reflect(-v,N),normalize(vec3(-.35,.8,.45)))),26.)*.45*(.4+d);c+=vec3(.06,.42,.72)*pow(e,2.6);c=mix(c,vec3(.75,1.1,1.25),smoothstep(.16,.0,d-m*1.15+.08)*step(.01,m)+smoothstep(.5,.0,w.y-F+(d-.5))*0.);gl_FragColor=vec4(c,1.);}`.replace('WL_',WL.toFixed(1))}));return{m,u,on:false}};
  const Xa=V(),Ya=V(),Za=V(),MX=new T.Matrix4,DUR=1.55;
  const whale={dur:DUR,leap(mid,sd,floor,ph){wh??=buildWhale();Object.assign(wh,{on:true,T:0,mid:mid.clone(),sd,floor,ph,next:0})},get pos(){return wh.m.position},off(){if(wh){wh.on=false;wh.m.visible=false}},get live(){return !!wh&&wh.on}};
  function stepWhale(dt,t){const q=wh,u=(q.T+=dt)/DUR,s=q.sd,m=q.m;if(u>1.42){whale.off();return}const a=cl(u),k=a<.5?1-Math.pow(1-a*2,1.9):1-Math.pow(a*2-1,2.1),top=q.ph;
    const y=a<.5?mixV(-5.8,top,k):mixV(2.0,top,k),x=mixV(s*5.1,s*.45,Math.pow(a,1.15)),pit=a<.55?mixV(1.4,.12,io(cl((a-.12)/.43))):mixV(.12,-.42,io(cl((a-.55)/.3)))+.3*io(cl((a-.86)/.14)),sink=Math.max(0,u-1),ro=Math.sin(cl(a*1.12)*3.1416)*.62;
    m.position.set(q.mid.x+x,q.floor+y-sink*2.6,q.mid.z+mixV(.15,1.15,io(cl((a-.45)/.5))));m.scale.setScalar(1.22);Za.set(-s*Math.cos(pit),Math.sin(pit),0);Ya.set(s*Math.sin(pit),Math.cos(pit),0).multiplyScalar(Math.cos(ro)).add(V(0,0,-Math.sin(ro)));Xa.crossVectors(Ya,Za);m.quaternion.setFromRotationMatrix(MX.makeBasis(Xa,Ya,Za));m.visible=true;
    const U=q.u;U.t.value=t;U.F.value=q.floor+.02;U.K.value=mixV(-.07,.13,io(cl((a-.25)/.6)))-.16*cl(sink*6);U.f.value=.3-.75*io(cl((a-.1)/.45))+1.1*io(cl((a-.55)/.35));U.m.value=cl(sink/.36);lit(m.position,SEA,34);
    if(dt>0)for(let i=0;i<7;i++){const z=rr(4.2),p=m.localToWorld(V(rr(1.2),rr(1)-.4,z));if(p.y>q.floor+.6)emit(p,V(rr(.8)-s*1.2,rr(.8),rr(.8)),i%3?'sea':'foam',.13+R()*.1,i%3?.03:.4,.75,{g:8,soft:true})}}

  return{sea:{flood,crown,splash,spray,wave,arm:armF,pool,whale},warm(){sea??=buildSea();arms??=buildArms();whirl??=buildWhirl();wh??=buildWhale();if(!waves.length){wave(V(),V(1,0,0),1).on=false;waves[0].m.visible=false}if(!crowns.length){crown(V());crowns[0].t=1;crowns[0].m.visible=false}},
    update(dt,t){if(sea&&(sea.on||sea.k>0||sea.m.visible))stepSea(dt,t);for(const w of waves)if(w.on)stepWave(w,dt,t);for(const w of crowns)if(w.t<1){w.t+=dt/w.dur;w.m.visible=w.t<1;w.m.material.uniforms.q.value=cl(w.t)}if(arms&&(arms.m.visible||arms.l.some(Boolean)))stepArms(dt,t);if(whirl&&(whirl.on||whirl.k>0||whirl.m.visible))stepWhirl(dt,t);if(wh&&wh.on)stepWhale(dt,t)},
    clear(){if(sea){sea.on=sea.k=sea.sh=sea.shTo=sea.mo=sea.moTo=0;sea.path=null;sea.m.visible=false}for(const w of waves)w.on=w.m.visible=false;for(const w of crowns){w.t=1;w.m.visible=false}if(arms){arms.l.fill(null);arms.p.fill(0);arms.m.visible=false}if(whirl){whirl.on=whirl.k=0;whirl.m.visible=false}whale.off()}}}

/* ---------------- the fight ---------------- */
function moves(X){
  const {fx,kit,room,key,FL,pile,after,at,wp,bump,hit,look,slot,around,mood}=X,K=kit.sea,mon=()=>X.mon,sideOf=h=>Math.sign(h.x-room.at.x)||1;
  // into the water here, out of it there
  const flow=(h,t,to,then)=>{after(t,()=>{K.splash(at(h.g.position,.03),.6);h.cut();h.hide=1;h.go(to,.16,'io')});after(t+.18,()=>{h.hide=0;K.splash(at(h.g.position,.03),.6);then&&then()})};
  const calm=j=>()=>{look(j.h);j.h.play('guard')},mid=()=>room.at.clone().setY(FL);
  return{
    hue:SEA,dust:'sea',fail:'stab',
    attack(j,t,v){const h=j.h,home=slot(j);
      if(v%2){// three arms of water, one after the other
        after(t,()=>{look(h);h.play('plant')});after(t+.25,()=>{K.splash(at(h.tip().lerp(h.g.position,.9),.03),.55);bump(.12);fx.ring(at(h.g.position,.05),2.4,SEA)});after(t+.55,()=>h.play('lead'));
        [[.75,2.9,.32],[-1.05,2.8,.34],[2.35,2.9,.75]].forEach(([a,r,k],i)=>after(t+.3+i*.42,()=>{const b=at(around(a,r));K.arm.slam(b,()=>i==2?mon().head():mon().chest(),{at:.36,h:i==2?4.4:3.5,r:i==2?.38:.3,done:p=>{hit(p,k,SEA);K.spray(p,i==2?34:18,6,{r:.4});K.crown(at(room.melee,.04),i==2?1.9:1.2,i==2?1.7:1,.7);if(i==2){fx.ring(at(room.melee,.05),3.4,SEA);mon().act('reel',.8)}}})}));
        after(t+2.05,calm(j));return 2.3}
      // on the crest of a wave, trident first
      const m=X.mel(j),d=m.clone().sub(home).setY(0).normalize();
      after(t,()=>{look(h);h.play('plant');K.wave(at(home).addScaledVector(d,-1.0),at(m).addScaledVector(d,.2),.5,{rise:.34,H:1.85,W:2.1})});after(t+.2,()=>{h.play('surf');K.crown(at(home,.03),1.3,1,.6)});after(t+.4,()=>h.go(m.clone().addScaledVector(d,-.35),.46,'in'));
      after(t+.8,()=>h.play('stab'));after(t+.88,()=>{const p=mon().chest();hit(p,.85,SEA);mon().act('reel',.8);K.splash(at(m,.04),1.35);K.spray(p,30,7,{r:.4});fx.ring(at(m,.05),3,SEA)});after(t+1.05,()=>{h.play('stab');hit(mon().chest(),.4,SEA);K.spray(mon().chest(),16,5)});
      flow(h,t+1.5,home,calm(j));return 1.95},
    // arms of water stand in front and take it; one of them hits back
    cover(j,t,len,lob){const h=j.h;let G=[];after(t,()=>{h.look(mon().head());h.play('ward');const d=mon().head().sub(h.g.position).setY(0).normalize(),s=V(-d.z,0,d.x);G=[-1.05,-.35,.35,1.05].map((x,i)=>K.arm.stand(at(h.g.position.clone().addScaledVector(d,.95-.3*Math.abs(x)).addScaledVector(s,x)),d.clone().multiplyScalar(.55).addScaledVector(s,-x*.5),{h:i%3?2.35:2.0,r:.25}));j.wall=h.g.position.clone().addScaledVector(d,.85).add(V(0,.95,0));j.wall.r=1.6});
      for(let q=.35,i=0;q<len+.2;q+=.3,i++)after(t+q,()=>{if(!j.wall)return;G[i%4]?.jolt();K.spray(j.wall.clone().add(V(rr(.7),rr(.5),rr(.3))),12,3.6);bump(.06)});
      after(t+len+.2,()=>{j.wall=null;for(const g of G)g.off();if(!lob){h.play('lead');const b=at(around(sideOf(slot(j))*-.9,2.6));K.arm.slam(b,()=>mon().head(),{at:.26,h:3.8,r:.34,done:p=>{hit(p,.6,SEA);mon().act('reel',.8);K.spray(p,24,6)}})}});after(t+len+.75,calm(j))},
    dodge(j,t,to){flow(j.h,t+.02,to,calm(j))},
    counter(j,t){const h=j.h;flow(h,t,()=>{const q=mon().head(),d=slot(j).sub(q).setY(0).normalize();return at(q.addScaledVector(d,1.6))},()=>{look(h);h.play('stab');K.arm.slam(at(around(1.5,2.4)),()=>mon().head(),{at:.2,h:4,r:.34,done:p=>{hit(p,.95,SEA);mon().act('reel',.9);K.spray(p,30,6.5);K.crown(at(room.melee,.04),1.6,1.4,.7)}})});flow(h,t+1.05,()=>slot(j),calm(j))},
    // the floor turns to a whirlpool, and what lives in it takes hold
    gate(j){const h=j.h,r=key==='bash'?2.15:1.65,W=[];look(h);h.play('plant');mood.dim(.62);mood.wide(.6);after(.24,()=>{K.splash(at(h.g.position,.03),.8);bump(.2);K.pool.open(mid(),key==='bash'?4.1:3.6,key==='bash')});after(.7,()=>h.play('call'));after(.8,()=>mon().act('bound',2.2));
      for(let i=0;i<6;i++)after(.62+i*.09,()=>{const a=i*1.047+.3,b=mid().add(V(Math.cos(a)*(r+.95),pile*.35,Math.sin(a)*(r+.95)*.9));W.push(K.arm.wrap(b,()=>mid(),{rad:r,a0:a,dir:i%2?1:-1,y:pile*.5+.15+(i%3)*.28,r:key==='bash'?.33:.28,h:4.2,hold:1.1}));bump(.12)});
      [1.62,1.98,2.34].forEach((q,i)=>after(q,()=>{h.play('clench');for(const w of W)w.squeeze();const p=mon().chest();hit(p,.3+.12*i,SEA);K.spray(p,22,5.5,{r:1});bump(.18+.05*i,.03)}));
      after(2.62,()=>h.play('lead'));after(2.72,()=>{const p=mon().chest();hit(p,1.2,SEA);bump(.65,.12);mood.flash(.25);mon().act('reel',1.1);K.crown(at(room.at,pile*.6),3.2,3.6,1);K.crown(at(room.at,pile*.6),1.9,4.6,.9);K.spray(p,90,9.5,{r:1.4});fx.ring(at(room.at,pile+.06),6,SEA);fx.chips(at(room.at,.6),12)});
      after(2.95,()=>{K.pool.off();mood.dim(0);mood.wide(0)});after(3.5,calm(j));return 3.7},
    // The sea comes into the room. Something very large goes round once under it. Then it jumps.
    win(j,{blow,home}){const h=j.h,s=sideOf(home),T0=2.55,T1=T0+K.whale.dur,c=mid(),b=c.clone().add(V(s*4.1,0,.15)),top=key==='bash'?6.3:5.9;h.play('plant');mood.dim(.62);mood.wide(1.35);
      after(.25,()=>{K.splash(at(h.g.position,.03),1);bump(.25);K.flood.on(key);K.flood.chop(.35);h.play('tide')});for(let i=0;i<9;i++)after(.3+i*.09,()=>{const a=i*2.4,p=c.clone().add(V(Math.cos(a)*3.6,.1+K.flood.level,Math.sin(a)*2.7));K.crown(p,.9,1.1,.6);K.spray(p,8,4,{r:.5})});after(.85,()=>mon().act('bound',3.1));
      after(1.2,()=>K.flood.prowl(k=>{const a=(s>0?0:3.1416)+(1-k)*s*4.3,r=2.6+1.5*k;return[c.x+Math.cos(a)*r,c.z+.15+Math.sin(a)*r*.62]},1.28));after(1.7,()=>{mon().act('snarl',.8);bump(.1)});after(2.2,()=>{K.flood.swell(b,1.7,.95);bump(.2)});
      after(T0,()=>{K.whale.leap(c,s,FL,top);K.flood.gone();h.play('crush')});after(T0+.12,()=>{const p=b.clone().setY(K.flood.y);K.flood.swell(b,1.7,0);K.flood.ripple(b,.55);K.crown(p,2.1,3.4,1);K.crown(p,1.4,4.6,.9);K.spray(p,80,10,{r:1.4,flat:.4});bump(.45,.05);mood.flash(.12)});
      after(T0+.62,()=>mood.slow(.42));after(T0+.92,()=>mood.slow(1));
      after(T1,()=>{const p=mon().chest(),q=c.clone().setY(K.flood.y);blow(p,2.2,SEA,[0,0,0]);mood.shake(1.2);mood.flash(.45);K.flood.ripple(c,1.15);K.flood.chop(1);K.crown(q,4.4,5.2,1.25);K.crown(q,2.9,6.4,1.1);K.crown(q,5.8,2.6,1);K.spray(q.clone().add(V(0,.4,0)),190,13,{r:3,flat:.75});fx.ring(q,9,SEA);fx.chips(at(room.at,.8),24);if(key==='bash')fx.coins(at(room.at,1.4),46)});
      for(let i=0;i<6;i++)after(T1+.1+i*.1,()=>{bump(.45-i*.06);const a=i*1.9,p=c.clone().add(V(Math.cos(a)*3.4,K.flood.level,Math.sin(a)*2.6));K.crown(p,1.3,1.5,.7);K.spray(p,16,6,{r:.8})});
      after(T1+.5,()=>{K.flood.off();K.flood.chop(.2)});after(T1+1.0,()=>{mood.dim(0);mood.wide(0)});after(T1+1.15,calm(j));return T1},
  }}
export const sea={figure,kit,moves};
