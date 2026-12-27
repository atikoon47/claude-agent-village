/* The Warden of the old wood: how she looks and moves (hero.js) and the fight (fight.js); what answers her is in wildwood.js.
   An elf in leaves and moonlight, with small antlers of silver on her brow. Her bow is a branch that is still alive, and it
   needs no arrows: she draws the string and there is one. She never shoots twice where once is enough. */
import * as T from 'three';
import { V, NOISE, slab, cyl, sph } from './world.js';
import { soft, locks, sheet, wind } from './sovereign.js';
import { wildKit } from './wildwood.js';
const R=Math.random,rr=k=>(R()-.5)*2*k,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),PI=Math.PI,mix=(a,b,k)=>a+(b-a)*k;
const cap=(r,h)=>new T.CapsuleGeometry(r,h,5,12),tor=(a,b,n=22,arc=6.2832)=>new T.TorusGeometry(a,b,7,n,arc),lathe=(l,n=20)=>new T.LatheGeometry(l.map(a=>new T.Vector2(...a)),n),con=(a,h,n=5)=>new T.ConeGeometry(a,h,n);
const SK='#f4d6c0',HAIR='#c9dccb',TIP='#62c795',LEAF='#1f6a48',LEAF2='#3d9a63',DEEP='#123c31',SILV='#cfe0dc',GD='#d9b45a',HIDE='#5a3d28',HIDE2='#3a271b',HUE='#a8f07a',MOON='#8ff5dc',GLOW='#7dffa0',hot=[.75,2.3,.8],deep=[.04,.6,.16],SHADE=[.1,.62,.3];

/* ---------------- the face, painted once; glow: only what shines in the eyes ---------------- */
const paint=glow=>{const k=2,cv=document.createElement('canvas');cv.width=512*k;cv.height=406*k;const c=cv.getContext('2d');c.scale(k,k);if(glow){c.fillStyle='#000';c.fillRect(0,0,512,406)}c.translate(256,203);const E=(x,y,a,b,f)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,0,0,7);c.fill()};
  for(const s of[-1,1]){c.save();c.scale(s,1);if(!glow){const q=c.createRadialGradient(150,62,2,150,62,42);q.addColorStop(0,'#ee8f7a70');q.addColorStop(1,'#ee8f7a00');c.fillStyle=q;c.fillRect(100,20,100,90)}
    // long eyes that rise at the end
    const eye=()=>{c.beginPath();c.moveTo(56,18);c.bezierCurveTo(68,-28,126,-44,170,-26);c.bezierCurveTo(162,12,134,31,104,31);c.bezierCurveTo(80,31,64,28,56,18);c.closePath()};
    eye();if(!glow){c.fillStyle='#f8fbf6';c.fill()}c.save();eye();c.clip();if(glow){E(110,1,24,30,'#2fd873');E(110,8,14,14,'#c8ff9a');E(110,-3,9,16,'#000')}else{const g=c.createLinearGradient(0,-34,0,34);g.addColorStop(0,'#06382a');g.addColorStop(.5,'#1c9a5a');g.addColorStop(1,'#c6f58a');E(110,-2,28,35,'#0c1f1a');E(110,-1,25,32,g);E(110,-4,8,17,'#07140f');c.fillStyle='#0c1f1a55';c.fillRect(50,-52,130,27)}c.restore();
    if(!glow){E(100,-14,8,9,'#ffffff');E(119,12,4.5,4.5,'#ffffffcc');c.fillStyle='#1c2a22';c.beginPath();c.moveTo(48,23);c.bezierCurveTo(60,-38,126,-58,182,-44);c.bezierCurveTo(192,-42,200,-46,208,-54);c.bezierCurveTo(200,-30,186,-20,170,-24);c.bezierCurveTo(130,-42,78,-28,48,23);c.fill();c.strokeStyle='#7a5a4a';c.lineWidth=2.4;c.lineCap='round';c.beginPath();c.moveTo(80,33);c.quadraticCurveTo(110,40,142,26);c.stroke();c.strokeStyle='#8fa893';c.lineWidth=6;c.beginPath();c.moveTo(58,-68);c.quadraticCurveTo(116,-100,178,-86);c.stroke()}
    // two leaves on each cheek, in the colour of new moss
    c.fillStyle=glow?'#1f9a56':'#2fae6c';for(const[x,y,a,l]of[[128,62,-.35,46],[122,80,-.12,36]]){c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(l*.5,-9,l,0);c.quadraticCurveTo(l*.5,7,0,0);c.fill();c.restore()}c.restore()}
  c.fillStyle=glow?'#1f9a56':'#2fae6c';c.beginPath();c.moveTo(0,-122);c.quadraticCurveTo(10,-96,0,-72);c.quadraticCurveTo(-10,-96,0,-122);c.fill();
  if(!glow){c.strokeStyle='#d0957c';c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(-4,51);c.quadraticCurveTo(1,55,6,51);c.stroke();c.fillStyle='#c4605a';c.beginPath();c.moveTo(-18,83);c.quadraticCurveTo(-7,77,0,80);c.quadraticCurveTo(7,77,18,83);c.quadraticCurveTo(0,96,-18,83);c.fill();c.strokeStyle='#7a3230';c.lineWidth=2.4;c.beginPath();c.moveTo(-21,82);c.quadraticCurveTo(0,88,22,81);c.stroke()}
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
let faceT,eyesT;const faceTex=()=>faceT??=paint(false),eyesTex=()=>eyesT??=paint(true);

/* ---------------- the poses (draw: from when to when the right hand has the string) ---------------- */
const Z={bx:0,by:0,bz:0,hx:0,hy:0,rx:0,ry:0,rz:-.12,re:0,rw:0,rv:0,lx:0,ly:0,lz:.12,le:0,ll:0,lk:0,rl:0,rk:0,f:0,up:0,sq:1};
const G={...Z,bx:.02,by:-.5,hy:.42,lx:-.75,ly:.35,lz:.2,le:-.35,rx:-.3,ry:-.1,rz:-.2,re:-.95,ll:-.3,lk:.25,rl:.3,rk:.28};
const NOCK={by:-1.2,bx:0,hy:1.0,lx:-1.5,ly:1.15,lz:.12,le:-.05,rx:-1.45,ry:1.0,re:-.35,ll:-.6,lk:.4,rl:.55,rk:.3},FULL={ry:-1.15,re:-2.35,bx:-.05},LOOSE={ry:-1.75,re:-1.6,lx:-1.42,bx:.03};
const KNEEL={ll:-1.45,lk:1.5,rl:.2,rk:1.5};
const c=(dur,keys,o={})=>({dur,keys,...o});
const clips={
  guard:c(1,[[0,G]],{breathe:1}),
  shoot:c(.62,[[0,G],[.12,NOCK,'out'],[.30,FULL,'io'],[.37,{}],[.41,LOOSE,'out'],[.62,G]],{draw:[.08,.37]}),
  // drawn, and held until it is time
  hold:c(4,[[0,G],[.2,NOCK,'out'],[.5,FULL,'io'],[4,{bx:-.1}]],{draw:[.14,9],tremble:1}),
  loose:c(.7,[[0,{...G,...NOCK,...FULL}],[.06,LOOSE,'out'],[.3,{ry:-1.9,re:-1.0}],[.7,G]]),
  // the same on one knee, at the floor
  kneel:c(2,[[0,G],[.2,{...NOCK,...KNEEL,bx:.28,lx:-1.1},'out'],[.42,{...FULL,bx:.25},'io'],[.5,{}],[.55,{...LOOSE,bx:.32,lx:-1.05},'out'],[2,{ry:-1.5,re:-.9}]],{draw:[.14,.5]}),
  // and at the sky
  sky:c(5,[[0,G],[.3,{...NOCK,bx:-.3,hx:-.35,lx:-2.35,ly:1.0,rx:-2.2,ry:1.0,re:-.35},'out'],[.8,{rx:-2.15,ry:-1.0,re:-2.3,bx:-.42},'io'],[5,{bx:-.46}]],{draw:[.2,9],tremble:1}),
  skyLoose:c(1.6,[[0,{...G,...NOCK,bx:-.42,hx:-.35,lx:-2.35,ly:1.0,rx:-2.15,ry:-1.0,re:-2.3}],[.07,{ry:-1.8,re:-1.2,lx:-2.25,bx:-.3},'out'],[1.6,{ry:-1.6,re:-.7}]]),
  // an open hand held out; something comes when it is held out
  call:c(2.4,[[0,G],[.3,{bx:-.14,by:.3,hy:-.2,hx:-.12,rx:-2.0,ry:-.55,rz:-.1,re:-.35,lx:-.35,ly:.6,le:-.3,ll:-.2,lk:.2,rl:.25,rk:.25,up:.03},'out'],[2.4,{rx:-2.2,bx:-.2,up:.08}]],{tremble:1}),
  send:c(1.2,[[0,{...G,bx:-.14,by:.3,rx:-2.0,ry:-.55,re:-.35}],[.12,{bx:.28,by:.5,hy:-.35,hx:-.1,rx:-1.45,ry:.1,re:-.05,lx:.2,ly:.6,ll:-.85,lk:.7,rl:.6,rk:.25},'in'],[1.2,{bx:.24}]],{tremble:1}),
  ward:c(.4,[[0,G],[.2,{bx:.12,by:.35,hy:-.3,rx:-1.5,ry:-.05,re:-.1,lx:-1.3,ly:.35,le:-.4,ll:-.75,lk:.85,rl:.5,rk:.7,sq:.97},'out']],{tremble:1}),
  // over backwards, and the string is already drawn when she lands
  flip:c(.6,[[0,{...G,bx:.35,ll:-.9,lk:1.4,rl:-.7,rk:1.4,sq:.9}],[.1,{bx:-.3,rx:-2.4,lx:-2.4,ll:-1.4,lk:1.9,rl:-1.2,rk:1.9,sq:1,f:-.6},'out'],[.5,{f:-6.283,bx:.3},'lin'],[.6,{...G,bx:.3,ll:-.9,lk:1.1,rl:.3,rk:.9,f:-6.283},'out']]),
  brace:c(.4,[[0,G],[.25,{bx:.32,by:.2,rx:-1.6,ry:.3,re:-1.1,lx:-1.7,ly:-.35,le:-1.0,ll:-.7,lk:.9,rl:.5,rk:.6,hx:.25},'out']],{tremble:1}),
};

/* ---------------- the figure ---------------- */
const leafy=(l,w,curl=.25)=>{const g=new T.PlaneGeometry(2,1,4,7).translate(0,-.5,0),p=g.attributes.position;for(let i=0;i<p.count;i++){const v=-p.getY(i),x=p.getX(i),h=w*Math.pow(Math.sin(PI*cl(v*.86+.12)),.8);p.setXYZ(i,x*h,-v*l,-x*x*h*.35+curl*l*v*v)}g.computeVertexNormals();return g};
const figure={
  clips,skin:SK,tall:.5,light:true,face:true,tip:.12,base:0,
  // a cloak of leaves, row over row; the lowest ones are cut out against the light
  cape:()=>({color:'#fff',wide:.66,mat:()=>new T.ShaderMaterial({side:T.DoubleSide,uniforms:{t:wind},vertexShader:'varying vec2 q;varying vec3 n,v;void main(){q=uv;n=normalMatrix*normal;vec4 w=modelViewMatrix*vec4(position,1.);v=-w.xyz;gl_Position=projectionMatrix*w;}',fragmentShader:'varying vec2 q;varying vec3 n,v;uniform float t;'+NOISE+`void main(){vec3 N=normalize(n),c=vec3(0.);float f=abs(dot(N,normalize(v))),y=q.y*7.,hit=0.;
    for(int i=2;i>=0;i--){float r=floor(y)+float(i)-1.,o=mod(r,2.)*.5;if(r<0.||r>6.5)continue;float X=q.x*4.+o,id=floor(X),x=fract(X)-.5,v0=(r+1.7-y)/1.75;if(v0<0.||v0>1.)continue;float w=.56*pow(sin(3.1416*min(1.,v0*.8+.2)),.75);if(abs(x)<w){float h=h1(vec3(id,r,2.)),k=abs(x)/w;c=mix(vec3(.008,.055,.035),vec3(.03,.2,.09),h);c=mix(c,vec3(.12,.42,.2),v0*v0*.8);c*=.75+.5*smoothstep(1.,.3,k);c+=vec3(.08,.5,.25)*smoothstep(.05,.0,abs(x))*.6+vec3(.12,.4,.26)*smoothstep(.75,1.,k)*.6;c+=vec3(.15,1.1,.5)*smoothstep(.8,1.,v0)*(.25+.25*sin(t*2.+h*20.));c*=.5+.5*smoothstep(0.,.35,v0);hit=1.;}}
    if(hit<.5)discard;c*=.5+.75*f;c+=vec3(.08,.34,.22)*pow(1.-f,2.4)*.5;gl_FragColor=vec4(c,1.);}`})}),
  head(p,m){p(sph(.304,26),HAIR,0,.32,-.056,0,0,0,[1.02,1,1]);
    // the ears
    for(const s of[-1,1]){p(con(.062,.4,8),SK,s*.395,.33,-.07,-.28,0,s*-1.2,[1,1,.42]);p(con(.036,.27,6),'#e2a48e',s*.375,.322,-.045,-.28,0,s*-1.2,[1,1,.42]);m(tor(.03,.008,12),SILV,s*.43,.33,-.07,0,1.2,0)}
    // a band of silver twigs, and two small antlers
    m(tor(.298,.013,34),SILV,0,.43,-.0,1.42);for(const s of[-1,1]){const T3=(l,r)=>m(new T.TubeGeometry(new T.CatmullRomCurve3(l.map(a=>V(a[0]*s,a[1],a[2]))),10,r,5),SILV);T3([[.13,.47,.24],[.2,.6,.2],[.31,.7,.1],[.36,.84,.06]],.016);T3([[.19,.585,.205],[.2,.68,.24],[.18,.76,.25]],.011);T3([[.29,.685,.12],[.4,.72,.12],[.46,.79,.12]],.011);for(let i=0;i<4;i++)p(leafy(.13,.03,.1),i%2?LEAF2:'#7fd08a',s*(.1+.055*i),.46-.006*i,.262-.035*i,-.5,s*.4,s*(1.0+.35*(i%2)))}},
  body(p,m){p(lathe([[.01,0],[.17,.02],[.168,.12],[.215,.3],[.226,.38],[.15,.48],[.01,.5]],22),DEEP,0,0,0,0,0,0,[1.04,1,.88]);p(cyl(.08,.098,.1,14),SK,0,.5,.01);p(sph(.145,14),SK,0,.41,.07,0,0,0,[1,.62,.75]);
    // the breastplate is two big leaves, one over the other
    for(const s of[-1,1])for(const[y,a,k,q]of[[.43,.34,.3,0],[.33,.28,.26,1]])p(leafy(k,.12,-.12),q?LEAF2:LEAF,s*.085,y,.205-.01*q,-.02,s*.4,s*a*-1);for(let i=0;i<5;i++)p(leafy(.17,.06,-.2),i%2?LEAF:LEAF2,Math.sin((i-2)*.5)*.2,.17,Math.cos((i-2)*.5)*.175,-.1,(i-2)*.5,0);
    p(cyl(.187,.196,.06,20),HIDE,0,.075,0,0,0,0,[1.04,1,.92]);m(new T.OctahedronGeometry(.045),GD,0,.075,.195,0,0,0,[1,1.3,.5]);m(tor(.112,.012,22),SILV,0,.49,.012,1.35);p(new T.OctahedronGeometry(.03),'#8dffb8',0,.41,.182,0,0,0,[.8,1.5,.6]);
    p(slab(.05,.52,.025,.008),HIDE,.02,.3,.2,-.05,0,.62);
    // a quiver of bark; what is in it is only for show
    p(cyl(.075,.06,.46,9),HIDE2,-.13,.3,-.29,0,0,-.42);m(tor(.077,.012,14),SILV,-.225,.51,-.29,1.57,-.42,0);for(let i=0;i<5;i++){const x=-.26+i*.03,z=-.33+(i%2)*.05;p(cyl(.008,.008,.22,4),'#d9c9a0',x,.6,z,0,0,-.42);p(leafy(.15,.03,.05),i%2?'#d6f7dc':'#7fe0a0',x-.075,.76,z,0,.5*i,-.42+PI*0)}
    for(const s of[-1,1])for(let i=0;i<3;i++)p(leafy(.27-.03*i,.095,.35),[LEAF,LEAF2,'#69bd7c'][i],s*(.27-.02*i),.53+.018*i,-.03+.03*i,0,s*(1.35-.25*i),0)},
  skirt(p){p(lathe([[.185,.05],[.215,-.06],[.24,-.16]]),DEEP)},
  arm(p,m,_c,s){p(cap(.066,.14),s>0?DEEP:SK,0,-.1,0);if(s<0)m(tor(.071,.01,14),SILV,0,-.08,0,1.57)},
  fore(p,m){p(cap(.05,.13),SK,0,-.1,0);p(cyl(.066,.056,.16,10),HIDE,0,-.12,0);for(let i=0;i<3;i++)p(leafy(.17,.045,.12),i%2?LEAF2:LEAF,Math.sin(i*2.1)*.05,-.03,Math.cos(i*2.1)*.05,0,i*2.1,0);m(tor(.06,.009,14),SILV,0,-.195,0,1.57)},
  hand(p){p(sph(.054,10),SK,0,-.02,0);for(const x of[-.02,.0,.02])p(cap(.012,.05),SK,x,-.075,.018,-.5)},
  thigh(p){p(cap(.082,.15),DEEP,0,-.12,0)},
  shin(p,m){p(cap(.068,.15),HIDE,0,-.1,0);for(let i=0;i<4;i++)p(leafy(.17,.055,.18),i%2?LEAF2:LEAF,Math.sin(i*1.57+.78)*.066,.04,Math.cos(i*1.57+.78)*.066,0,i*1.57+.78,0);m(tor(.077,.01,16),SILV,0,.035,0,1.57);p(slab(.02,.16,.02,.006),GD,0,-.12,.072)},
  foot(p){p(slab(.115,.09,.23,.035),HIDE,0,-.02,.045);p(con(.04,.14,6),HIDE2,0,0,.18,1.1)},
  held(p){},
  extra({g,spin,neck,spine,hip,skirt,hR,hL,held,dress,o,S}){
    const add=(to,geo,mt,shadow=true)=>{const x=new T.Mesh(geo,mt);x.castShadow=shadow;x.receiveShadow=false;to.add(x);return x},offH={value:V()},offR={value:V()};
    const lamps=(to,l)=>{const P=[],C=[];for(const[g0,k,x=0,y=0,z=0,a=0,b=0,d=0]of l){const q=g0.index?g0.toNonIndexed():g0;q.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(a,b,d)).setPosition(x,y,z));const p=q.attributes.position.array;P.push(...p);for(let i=0;i<p.length;i+=3)C.push(...k)}const q=new T.BufferGeometry;q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setAttribute('color',new T.Float32BufferAttribute(C,3));return add(to,q,new T.MeshBasicMaterial({vertexColors:true}),false)};
    add(neck,new T.SphereGeometry(.284,40,30).scale(.96,1,1).translate(0,.25,.033),new T.MeshLambertMaterial({color:SK,emissive:'#d89a80',emissiveIntensity:.14}));
    const FG=new T.SphereGeometry(.29,40,30,PI/2-.85,1.7,.95,1.35).scale(.96,1,1).translate(0,.25,.033),off={transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4};
    add(neck,FG,new T.MeshLambertMaterial({map:faceTex(),...off,emissive:'#ffffff',emissiveMap:faceTex(),emissiveIntensity:.3}),false);const EM=new T.MeshBasicMaterial({map:eyesTex(),...off,polygonOffsetFactor:-3,blending:T.AdditiveBlending});add(neck,FG,EM,false).renderOrder=3;
    // the points of the antlers, and the stone between them
    lamps(neck,[[new T.OctahedronGeometry(.034).scale(.75,1.4,.7),[.8,2.6,1.3],0,.475,.292],...[-1,1].flatMap(s=>[[sph(.017,6),[1,2.4,1.5],s*.36,.85,.06],[sph(.014,6),[1,2.4,1.5],s*.18,.765,.25],[sph(.014,6),[1,2.4,1.5],s*.465,.795,.12]])]);
    // hair: silver, down to the knees, green where it ends; two braids in front of the ears
    {const L=[];for(const s of[-1,1])L.push([[[s*.02,.56,.17],[s*.12,.53,.26],[s*.22,.4,.265],[s*.265,.24,.2]],.055,.4,0,.1,HAIR,'#e8f4e6'],[[[s*.03,.57,.17],[s*.08,.53,.29],[s*.14,.43,.318],[s*.175,.35,.3]],.036,.4,0,.08,'#d8e8d8','#f0faee'],[[[s*.12,.54,.1],[s*.27,.4,.18],[s*.3,.16,.19],[s*.27,-.08,.24],[s*.29,-.2,.25],[s*.27,-.32,.26]],.056,.7,0,.7,HAIR,TIP]);
      for(let i=0;i<15;i++){const a=(i-7)*.2,x=Math.sin(a),z=-Math.cos(a)*(1+.1*(i%2)),q=(i*7%4)*.07,b=(i*5%3)-1;L.push([[[x*.05,.622,-.05+z*.04],[x*.24,.54,-.05+z*.23],[x*.325,.33,-.05+z*.31],[x*.34,.02,-.07+z*.34],[x*.33+.03*b,-.12,-.12+z*.33],[x*.24-.03*b,-.26-q*.6,-.13+z*.33],[x*.22+.05*b,-.42-q,-.2+z*.36]],.058+.018*(i*3%4)/3,.42,0,1.05,i%3?HAIR:'#dcebdc',TIP])}
      add(neck,locks(L),soft({vertexColors:true},offH,'vec3(.2,.42,.34)','float g=.5+.5*sin(vp.x*52.+vp.z*31.+sin(vp.y*7.)*1.4);outgoingLight*=.66+.34*g;outgoingLight+=vec3(.09,.14,.11)*smoothstep(.09,.0,abs(vp.y-.34+.02*sin(vp.x*23.)));outgoingLight+=diffuseColor.rgb*diffuseColor.rgb*smoothstep(.45,.95,vs)*.7;'))}
    // the skirt: long leaves in three layers, short in front
    {const P=[],C=[],S0=[],I=[],q=new T.Color,q2=new T.Color,put=(a,l,w,r0,out,k0,k1,sw)=>{const b=P.length/3;for(let i=0;i<=8;i++)for(let j=0;j<=4;j++){const v=i/8,x=j/2-1,h=w*Math.pow(Math.sin(PI*cl(v*.84+.14)),.75),A=a+x*h/(r0+out*v),r=r0+out*Math.pow(v,.9)-x*x*h*.12;P.push(Math.sin(A)*r*1.03,.045-l*v,Math.cos(A)*r*.95);q.set(k0).lerp(q2.set(k1),v*v).multiplyScalar(j===2?1.35:1-.12*Math.abs(x));C.push(q.r,q.g,q.b);S0.push(v*sw);if(i<8&&j<4){const e=b+i*5+j;I.push(e,e+5,e+1,e+1,e+5,e+6)}}};
      for(let i=0;i<9;i++){const a=(i+.5)/9*2*PI,k=.5-.5*Math.cos(a);put(a,.36+.36*k,.15,.195,.14+.1*k,'#0c2f24','#17603f',.85)}for(let i=0;i<9;i++){const a=i/9*2*PI,k=.5-.5*Math.cos(a);put(a,.28+.26*k,.13,.205,.14+.08*k,'#17553a','#2f8f58',.7)}for(let i=0;i<8;i++){const a=(i+.5)/8*2*PI;put(a,.2,.1,.21,.09,'#236b45','#b9c25a',.45)}
      const G0=new T.BufferGeometry;G0.setAttribute('position',new T.Float32BufferAttribute(P,3));G0.setAttribute('color',new T.Float32BufferAttribute(C,3));G0.setAttribute('s',new T.Float32BufferAttribute(S0,1));G0.setIndex(I);G0.computeVertexNormals();add(skirt,G0,soft({vertexColors:true},offR,'vec3(.12,.4,.24)','outgoingLight+=diffuseColor.rgb*.18;'))}
    /* the bow: a branch with leaves on it, veins of light, and a string of light that follows her hand */
    const bow=new T.Group;hL.add(bow);const BW=[[0,.0,.02],[0,.16,.07],[0,.36,.045],[0,.56,-.09],[0,.71,-.235],[0,.8,-.235],[0,.86,-.17]],TY=.71,TZ=-.235;
    dress(bow,(p,m)=>{for(const s of[-1,1]){const cu=new T.CatmullRomCurve3(BW.map(a=>V(a[0]+.015*Math.sin(a[1]*14)*s,a[1]*s,a[2])));const tg=new T.TubeGeometry(cu,30,.034,7),q=tg.attributes.position;for(let i=0;i<=30;i++){const c0=cu.getPoint(i/30),k=1.15-.85*i/30+.15*Math.sin(i*2.1);for(let j=0;j<=7;j++){const n=i*8+j;q.setXYZ(n,c0.x+(q.getX(n)-c0.x)*k,c0.y+(q.getY(n)-c0.y)*k,c0.z+(q.getZ(n)-c0.z)*k)}}tg.computeVertexNormals();p(tg,'#8a5a34');
        for(let i=0;i<6;i++){const k=.3+i*.12,e=cu.getPoint(k);p(leafy(.15,.045,.2),i%2?LEAF2:'#7fd08a',e.x,e.y,e.z,i%2?-1.9:-2.6,i*1.3,0)}m(tor(.036,.01,12),SILV,0,s*.13,.06,1.57);m(con(.02,.1,5),SILV,0,s*.89,-.13,s>0?.7:PI-.7)}p(cyl(.036,.036,.17,8),HIDE,0,0,.03)});
    const vein=lamps(bow,[-1,1].flatMap(s=>{const cu=new T.CatmullRomCurve3(BW.map((a,i)=>V(.03*Math.sin(i*2.3+s),a[1]*s,a[2]+.022)));return[[new T.TubeGeometry(cu,24,.0085,4),[.3,1.7,.65]]]}));
    const strM=new T.MeshBasicMaterial({color:new T.Color(.6,1.9,1)}),str=[-1,1].map(s=>{const m=add(bow,cyl(.007,.007,1,4).translate(0,-.5,0),strM,false);m.tip=V(0,s*TY,TZ);return m}),nock=V(0,0,TZ);
    const arrow=lamps(bow,[[cyl(.013,.013,.82,5),[.45,1.6,.7],0,0,.41,PI/2],[con(.042,.17,4),[1.5,3.2,1.6],0,0,.88,PI/2],...[0,1,2].map(i=>[leafy(.2,.05,.05),[.25,1.2,.45],Math.sin(i*2.094)*.02,Math.cos(i*2.094)*.02,.22,PI/2,0,i*2.094])]);
    // light that collects on the point while she holds it
    const orbU={k:{value:0},t:wind},orb=add(bow,new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:orbU,vertexShader:'varying vec2 q;uniform float k;void main(){q=position.xy;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);c.xy+=position.xy*(.12+.42*k);gl_Position=projectionMatrix*c;}',fragmentShader:'varying vec2 q;uniform float k,t;void main(){float r=length(q),a=atan(q.y,q.x);if(r>1.)discard;float s=pow(abs(cos(a*2.+t*2.)),22.)*smoothstep(1.,.1,r)+pow(abs(cos(a*3.-t*3.)),40.)*smoothstep(.7,.1,r)*.6;gl_FragColor=vec4((vec3(.2,1.2,.45)*(exp(-r*5.)*1.3+s*.7)+vec3(1.4,1.8,1.4)*exp(-r*14.))*k*smoothstep(1.,.7,r),1.);}'}),false);orb.renderOrder=7;
    // clover of light under her feet, and the fireflies that live in her hair
    const fu={k:{value:0},t:wind},rug=add(g,new T.PlaneGeometry(2.3,2.3).rotateX(-PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:fu,vertexShader:'varying vec2 q;void main(){q=position.xz/1.15;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 q;uniform float k,t;float lf(vec2 p,float L,float w){float v=clamp(p.x/L,0.,1.),d=abs(p.y)-w*sin(3.1416*v);return (smoothstep(.022,.0,abs(d))+.28*smoothstep(.02,-.02,d)+smoothstep(.016,.0,abs(p.y)))*step(0.,p.x)*step(p.x,L);}void main(){float r=length(q);if(r>1.)discard;float a=atan(q.y,q.x),b=mod(a+t*.2,.7854)-.3927,g=lf(vec2(r*cos(b)-.34,r*sin(b)),.5,.12);b=mod(a-t*.3,1.0472)-.5236;g+=lf(vec2(r*cos(b)-.06,r*sin(b)),.3,.075);g+=smoothstep(.016,.0,abs(r-.93))+smoothstep(.012,.0,abs(r-.36));gl_FragColor=vec4(vec3(.09,.8,.32)*g*k,1.);}'}),false);rug.position.y=.035;
    const flies=[...Array(6)].map((_,i)=>add(S,new T.OctahedronGeometry(.022),new T.MeshBasicMaterial({color:i%3?new T.Color(.9,2.4,.8):new T.Color(2.2,1.9,.6)}),false));
    const was=V(),vel=V(),dv=V(),Qi=new T.Quaternion,Qg=new T.Quaternion,Qs=new T.Quaternion,E=new T.Euler,A=V(),B=V();let first=true,sy=.4,tilt=.1,busy=0,turn=0,next=0;
    const lag=(node,k,r)=>{A.copy(vel).multiplyScalar(-k);A.y-=.02;if(A.length()>r)A.setLength(r);node.getWorldQuaternion(Qi).invert();return A.applyQuaternion(Qi)};
    return(dt,now,fx,name,ct,clip)=>{wind.value=now;const jump=first||g.position.distanceTo(was)>2.5;if(jump){first=false;was.copy(g.position);vel.set(0,0,0)}if(dt>0){dv.copy(g.position).sub(was).divideScalar(dt);if(dv.length()>14)dv.setLength(14);vel.lerp(dv,1-Math.exp(-dt*9));was.copy(g.position)}
      const e=1-Math.exp(-dt*7),well=!o.wrap&&!o.dizzy&&name!=='flung'&&name!=='slump',seen=o.hide<.5&&well,n=/^p\d/.test(o.lent||'');busy+=((n&&seen?1:0)-busy)*e;offH.value.lerp(lag(neck,.075,.55),1-Math.exp(-dt*12));offR.value.lerp(lag(skirt,.04,.26),1-Math.exp(-dt*12));
      EM.color.setScalar(.12+busy*1.2);vein.material.color.setScalar(.35+busy*.9);strM.color.setRGB(.6,1.9,1).multiplyScalar(.6+.7*busy);fu.k.value+=((n&&seen&&name!=='flip'?.75:0)-fu.k.value)*e;rug.visible=fu.k.value>.03;
      // the bow points where she looks, whatever the arm does
      const drawn=clip.draw&&ct>clip.draw[0]&&ct<clip.draw[1],shot=/^(shoot|hold|loose|kneel|sky|skyLoose)$/.test(name),ty=shot?0:/^(call|send|ward)$/.test(name)?.5:.55,tt=name==='sky'||name==='skyLoose'?-1.0:name==='kneel'?.38:shot?-.03:.22;sy+=(ty-sy)*(1-Math.exp(-dt*18));tilt+=(tt-tilt)*(1-Math.exp(-dt*18));
      bow.visible=!/^(sit|lift|work)$/.test(name)&&!o.carry;
      const side=!o.clock||!well?0:/^(call|send)$/.test(name)?1.1:/^(sky|skyLoose)$/.test(name)?.5:name==='guard'?.6:name==='ward'?.5:0,yw=((-g.rotation.y+PI)%(2*PI)+2*PI)%(2*PI)-PI;turn+=(Math.max(-side,Math.min(side,yw))-turn)*(1-Math.exp(-dt*(side?7:18)));spin.rotation.y=turn;
      g.updateWorldMatrix(true,true);spin.getWorldQuaternion(Qg);hL.getWorldQuaternion(Qi).invert();bow.quaternion.copy(Qi).multiply(Qg).multiply(Qs.setFromEuler(E.set(tilt,sy,0,'YXZ')));bow.position.set(0,-.03,0);
      if(drawn){bow.updateWorldMatrix(true,false);nock.copy(bow.worldToLocal(hR.localToWorld(A.set(0,-.05,0))));nock.x*=.25;nock.y*=.25;nock.z=Math.max(-.86,Math.min(TZ,nock.z))}else nock.lerp(B.set(0,0,TZ),dt>0?.6:0);
      for(const s of str){s.position.copy(s.tip);A.copy(nock).sub(s.tip);const l=A.length();s.quaternion.setFromUnitVectors(B.set(0,-1,0),A.divideScalar(l));s.scale.y=l}
      arrow.visible=!!drawn;arrow.position.copy(nock);const kk=drawn?cl((ct-clip.draw[0])/.7)*.8+.2+o.charge*.8:0;orbU.k.value+=(kk-orbU.k.value)*(1-Math.exp(-dt*(drawn?8:22)));orb.visible=orbU.k.value>.03;orb.position.set(nock.x,nock.y,nock.z+.92);
      flies.forEach((f,i)=>{f.visible=seen&&!o.carry;const a=now*(.7+.13*i)+i*1.05,r=.42+.16*Math.sin(now*.8+i*2);A.set(Math.sin(a)*r,1.05+.4*Math.sin(now*.9+i*1.7),Math.cos(a)*r).add(g.position);jump?f.position.copy(A):f.position.lerp(A,1-Math.exp(-dt*5));f.scale.setScalar(.45+.75*Math.max(0,Math.sin(now*3+i*2.2)))});
      if(fx&&dt>0&&seen&&(next-=dt)<0){next=n?.05:.3;fx.emit(A.copy(g.position).add(V(rr(.4),.3+R()*1.2,rr(.4))),V(rr(.3),n?.7:-.25,rr(.3)),'leaf',.11,.03,.9,{soft:true})}}},
};

/* ---------------- the fight ---------------- */
function moves(X){
  const {fx,kit,room,key,FL,pile,after,at,bump,hit,look,slot,mood}=X,K=kit.blades,W=kit.wild,mon=()=>X.mon,sideOf=h=>Math.sign(h.x-room.at.x)||1,mid=k=>mon().chest().lerp(mon().head(),k),BIG=key==='bash'?1.18:1,BACK=key==='edit'||key==='web'?-1.2:-1.8;
  const calm=j=>()=>{j.h.lent='';j.h.charge=0;look(j.h);j.h.play('guard')},on=(h,p)=>{h.lent='p'+p},toMon=h=>mon().head().sub(h.g.position).setY(0).normalize(),bowAt=h=>()=>h.shieldAt().addScaledVector(toMon(h),.35);
  const spray=(p,kind,n=14,v=4,s=.2)=>{for(let i=0;i<n;i++)fx.emit(p.clone().add(V(rr(.2),rr(.3),rr(.2))),V(rr(1),rr(1)+.3,rr(1)).normalize().multiplyScalar(v*(.4+R())),kind,s,.02,.35+R()*.45,{soft:true,drag:1.8})};
  const gather=(p,kind,t,n=24,r=1.8,gap=.02)=>{for(let i=0;i<n;i++)after(t+i*gap,()=>{const q=V(rr(1),rr(1),rr(1)).normalize().multiplyScalar(r*(.6+R()*.6)),o=p();fx.emit(o.clone().add(q),q.multiplyScalar(-2.4).add(V(-q.z*.5,0,q.x*.5)),kind,.18,.02,.42,{soft:true})})};
  const burst=(p,s=2)=>{K.boom(p,s,hot,deep,.5);spray(p,'leaf',26,8,.26);spray(p,'gold',8,6,.2)};
  const ring=(r,n,f,o=0)=>{for(let i=0;i<n;i++){const a=(i+o)/n*2*PI;f(V(Math.sin(a),0,Math.cos(a)),r,i,a)}};

  // one arrow, straight up over its head; there it opens like a flower, and nine come in from nine sides
  const nine=(j,t)=>{const h=j.h,top=()=>mon().head().add(V(0,1.5*BIG,.35));
    after(t,()=>{on(h,0);look(h);h.play('hold');mood.dim(.4);fx.ring(at(h.g.position,.06),2.2,GLOW)});gather(bowAt(h),'leaf',t+.1,26,1.7,.02);
    after(t+.72,()=>{h.play('loose');fx.ring(bowAt(h)(),1.8,GLOW);bump(.1);W.arrow(bowAt(h),top,{dur:.24,out:V(0,.5,0),size:1.3,cold:1,done:p=>{W.ward.show(1,p,V(0,-.45,1),1.35*BIG);fx.ring(p,3,GLOW);spray(p,'leaf',22,4);bump(.15)}})});
    after(t+1.04,()=>{ring(1,9,(d,_,i)=>{const p=top();W.arrow(p.clone().addScaledVector(V(d.x,d.z*.8,0),.9*BIG),()=>mid(.1+.09*(i%5)).add(V(d.x*.25,rr(.2),.2)),{delay:.1+((i*4)%9)*.065,dur:.34,out:V(d.x*3.1,d.z*1.3+.4,1.2+R()*.8).multiplyScalar(BIG),size:1.15,tail:.55,done:p=>{hit(p,.2,HUE);spray(p,'leaf',9,5);fx.ring(p,1.1,GLOW)}})},.5)});
    after(t+1.3,()=>{W.ward.hit(1);h.play('hold');mon().act('snarl',.4)});after(t+1.5,()=>W.ward.off(1));gather(bowAt(h),'star',t+1.35,16,1.2,.02);
    after(t+1.98,()=>{h.play('loose');bump(.15);fx.ring(bowAt(h)(),2.4,MOON);W.arrow(bowAt(h),()=>mid(.6),{dur:.11,size:2.1,tail:.9,cold:1,done:p=>{hit(p,.95,HUE);burst(p,2.3*BIG);fx.ring(p,4.2,GLOW);K.shards(p,[.3,1,.45],{size:.15,v:8,floor:FL+pile*.6,r:.6,life:1});mon().act('reel',.9);mood.shake(.5);mood.flash(.12);bump(.45,.05);mood.dim(0)}})});
    after(t+2.55,calm(j));return 2.8};

  // an arrow in the floor; what grows from it has thorns, and what flowers on it is hungry
  const thorns=(j,t)=>{const h=j.h,c0=()=>at(room.at,pile*.35);
    after(t,()=>{on(h,1);look(h);h.play('kneel');mood.dim(.45);fx.ring(at(h.g.position,.06),2.2,GLOW)});gather(bowAt(h),'leaf',t+.05,18,1.4,.02);
    after(t+.5,()=>W.arrow(bowAt(h),()=>at(room.at,pile).add(V(0,0,.9*BIG)),{dur:.14,size:1.5,done:p=>{fx.ring(p,4.6,GLOW);fx.dust(p,14);fx.chips(p,8);K.rift(at(room.at,.07),4.6,[.5,2.2,.8]);bump(.35,.03);mon().act('bound',1.8);ring(1.5*BIG,7,(d,r,i)=>W.vines.add(c0().addScaledVector(d,.25),{r:r*(.85+.2*(i%3)),h:(1.7+.35*(i%4))*BIG,turns:(i%2?1:-1)*(1.15+.2*(i%3)),w:.085*BIG,a:i*.9,delay:i*.045,grow:.6}))}}));
    after(t+1.0,()=>mon().act('snarl',.4));after(t+1.28,()=>{W.vines.pull('bind',1);const p=mid(.2);hit(p,.55,HUE);spray(p,'leaf',24,6);fx.ring(p,2.8,GLOW);bump(.3,.03)});
    after(t+1.36,()=>{h.play('call');W.bloom.show(at(room.at,pile*.3),3.2*BIG);fx.ring(at(room.at,pile+.1),5,MOON)});after(t+2.0,()=>{W.bloom.shut();h.play('send')});after(t+2.14,()=>{const p=mid(.2);hit(p,.5,HUE);bump(.35,.04);fx.ring(p,3,MOON)});
    after(t+2.42,()=>{const p=mid(.2);W.bloom.off();W.vines.off();hit(p,1.1,HUE);K.boom(p,2.8*BIG,[2.3,1.0,1.7],[.45,.05,.4],.55);K.shards(p,[.95,.3,.6],{size:.26,v:9,floor:FL+pile*.6,r:1.2,life:1.6});spray(p,'leaf',50,10,.28);spray(p,'petal',30,8,.24);fx.ring(p,4.8,GLOW);fx.ring(at(room.at,pile+.1),7,MOON);mon().act('reel',1.1);mood.shake(.8);mood.flash(.2);bump(.6,.06);mood.dim(0);ring(2.3*BIG,14,(d,r,i)=>W.sprout(at(room.at,.03).addScaledVector(d,r*(.8+R()*.6)),{size:1+R()*.8,life:.8+R()*.5,delay:i*.02}))});
    after(t+2.9,calm(j));return 3.15};

  // she draws, and behind her something much larger draws too
  const heart=(j,t)=>{const h=j.h;let d,q;
    after(t,()=>{on(h,2);look(h);d=toMon(h);h.play('hold');mood.dim(.6);mood.wide(.6);const g=h.g.position,s=sideOf(slot(j)),x=V(-d.z,0,d.x);if(x.z>0)x.negate();q=at(g,2.15*BIG).addScaledVector(x,.7).addScaledVector(d,-.1);W.bow.show(q,mid(.4).sub(q),1.12*BIG);fx.ring(at(q,.06),3.6,GLOW);fx.dust(at(q),10);bump(.25);ring(.5,4,(e,r,i)=>W.vines.add(at(q).addScaledVector(e,r*.4),{r:.3,h:1.9*BIG,turns:.7,w:.075,a:i*1.57,grow:.45,tag:'root'}))});
    for(let i=0;i<8;i++)after(t+.5+i*.1,()=>{h.charge=i/8;bump(.04+.02*i)});after(t+.55,()=>W.bow.draw(1));gather(()=>q.clone().addScaledVector(d,1.1),'leaf',t+.3,46,2.6,.02);after(t+.7,()=>mon().act('snarl',.6));
    after(t+1.42,()=>{h.play('loose');h.charge=0;mood.slow(.6);mood.shake(.35);bump(.4,.03);fx.ring(q.clone().addScaledVector(d,.8),4,GLOW);W.bow.loose(()=>mid(.35),.34,p=>{mood.slow(1);hit(p,1.0,HUE);burst(p,2.5*BIG);mon().act('reel',1.2);bump(.6,.06);mood.shake(.9);mood.flash(.22);fx.ring(p,4.6,GLOW)})});
    for(let i=0;i<5;i++)after(t+1.92+i*.07,()=>{const p=mid(.1+.15*i).add(V(rr(.5),rr(.4),.3));hit(p,.16,HUE);K.slash(p,1.5,R()*6.28,[.5,2,.7],{dur:.22});spray(p,'leaf',10,8)});
    after(t+2.32,()=>{const p=mid(.3);hit(p,.8,HUE);K.boom(p,2.9*BIG,[1.4,2.4,1.1],deep,.55);K.rift(at(room.at,.07),5.6,[.6,2.6,.9]);K.shards(p,[.35,.2,.09],{size:.2,v:10,floor:FL+pile*.6,r:.8,life:1.4});spray(p,'leaf',50,11,.3);fx.ring(at(room.at,pile+.1),7.5,GLOW);mood.shake(.9);bump(.6,.06)});
    after(t+2.2,()=>{W.bow.off();W.vines.off('root')});after(t+2.45,()=>{mood.dim(0);mood.wide(0)});after(t+2.75,calm(j));return 3.0};

  return{
    hue:HUE,dust:'leaf',fail:'shoot',
    // v: 0 the nine, 1 the thorns, 2 the great bow; in a real fight they take turns
    attack(j,t,v){const h=j.h,n=j.next?v:(h.turn7=(h.turn7??-1)+1);return(t>.6&&!j.next?nine:[nine,thorns,heart][n%3])(j,t)},
    // roots come up in front of her and close like fingers; every blow that lands on them grows an arrow
    cover(j,t,len,lob){const h=j.h;let d,q;after(t-.05,()=>{on(h,3);h.look(mon().head());h.play('ward');mood.dim(.35);d=toMon(h);const x=V(-d.z,0,d.x),g=h.g.position;q=g.clone().addScaledVector(d,1.0).add(V(0,1.05,0));j.wall=q.clone();j.wall.r=1.45;
        for(let i=0;i<9;i++){const u=(i-4)/4;W.vines.add(at(g).addScaledVector(d,.95-.3*u*u).addScaledVector(x,u*1.25),{r:.1,h:2.15-.55*u*u+.2*(i%2),turns:1.1*(i%2?1:-1),w:.115-.02*(i%2),a:i,delay:Math.abs(u)*.09,grow:.3,lean:x.clone().multiplyScalar(-u*.55).addScaledVector(d,-.25),tag:'wall'})}
        W.ward.show(0,q.clone().addScaledVector(d,.22),d,1.25);fx.ring(at(g,.06),3,GLOW);fx.dust(at(q),8);bump(.22)});
      for(let k=.35;k<len+.25;k+=.1)after(t+k,()=>{if(!j.wall)return;const a=k*9;fx.emit(j.wall.clone().add(V(Math.cos(a)*1.0,rr(.8),Math.sin(a)*.3)),V(rr(2),1.5,rr(2)),R()<.7?'leaf':'gold',.2,.03,.5,{soft:true});if(k%.4<.1){fx.ring(j.wall.clone(),1.6,GLOW);W.ward.hit(.8);bump(.06)}});
      after(t+len+.25,()=>{j.wall=null;if(!q)return;h.look(mon().head());h.play('send');W.ward.hit(1.6);bump(.2);if(!lob){let n=0;for(let i=0;i<7;i++){const a=i*.898,o=V(-d.z*Math.cos(a),Math.sin(a),d.x*Math.cos(a));W.arrow(q.clone().addScaledVector(o,.85).addScaledVector(d,.3),()=>mid(.15+.1*(i%4)),{delay:i*.035,dur:.2,out:o.clone().multiplyScalar(.7),size:1.25,done:p=>{const l=++n===7;hit(p,l?.6:.14,HUE);spray(p,'leaf',l?26:7,6);if(l){burst(p,1.9*BIG);fx.ring(p,3.4,GLOW);mon().act('reel',.9);mood.shake(.45);bump(.4,.04)}}})}}});
      after(t+len+(lob?.45:.6),()=>{W.ward.off(0);W.vines.off('wall');mood.dim(0)});after(t+len+1.05,()=>h.lent==='p3'&&calm(j)())},
    // she is not there: a cloud of leaves is, and she comes down out of it somewhere else
    dodge(j,t,to){const h=j.h;after(t,()=>{on(h,0);h.ghost(SHADE);const p=at(h.g.position,.8);spray(p,'leaf',34,4.5,.26);fx.ring(at(p,.06),2,GLOW);h.play('flip');h.go(to,.46,'out',.95)});for(let i=1;i<4;i++)after(t+i*.1,()=>{h.ghost(SHADE,.4);spray(at(h.g.position,1),'leaf',6,2)});after(t+.48,()=>fx.dust(h.g.position,6));after(t+.6,calm(j))},
    // straight up, over, and an arrow into the top of its head from an arm's length away
    counter(j,t){const h=j.h;after(t,()=>{on(h,0);look(h);h.play('shoot');h.ghost(SHADE);h.go(()=>{const q=mon().head(),d=slot(j).sub(q).setY(0).normalize();return at(q.addScaledVector(d,1.7))},.34,'out',Math.max(.9,mon().head().y-FL-.6))});after(t+.2,()=>h.ghost(SHADE));
      after(t+.38,()=>W.arrow(bowAt(h),()=>mon().head(),{dur:.06,size:1.8,cold:1,done:p=>{hit(p,.95,HUE);burst(p,2.0);fx.ring(p,3.2,GLOW);mon().act('reel',.9);mood.shake(.45);bump(.35,.04)}}));after(t+.8,()=>{h.play('flip');h.go(slot(j),.5,'out',.9)});after(t+1.45,calm(j))},
    /* The stag: it steps out of the dark, runs, and flowers come up where it has been. It goes over her head, takes the monster
       on its antlers, comes round, and the second time it comes down with both hooves */
    gate(j){const h=j.h,home=slot(j),s=sideOf(home),c0=at(room.at),d=c0.clone().sub(home).setY(0).normalize(),x=V(-d.z,0,d.x);if(x.z<0)x.negate();const from=home.clone().addScaledVector(d,-1.9).addScaledVector(x,-.5),S1=c0.clone().addScaledVector(d,-1.75*BIG).add(V(0,0,.35)),SZ=1.05*BIG,y=(p,k)=>p.setY(FL+k);
      look(h);on(h,4);h.play('call');mood.dim(.6);mood.wide(1.2);fx.ring(at(h.g.position,.06),3,GLOW);bump(.15);gather(()=>h.g.position.clone().add(V(0,1.6,0)),'leaf',0,26,2.2,.022);
      after(.3,()=>{W.stag.show(at(from),Math.atan2(d.x,d.z),SZ);fx.ring(at(from,.08),4.4,MOON);bump(.2);ring(.9,8,(e,r,i)=>W.sprout(at(from,.02).addScaledVector(e,r*(.7+R()*.5)),{delay:i*.03,life:2,size:1.2}))});after(.75,()=>{W.stag.rear(.62);bump(.15);fx.ring(from.clone().add(V(0,2.6,0)),3.6,GLOW);mon().act('snarl',.5)});after(1.15,()=>W.stag.rear(0));
      after(1.2,()=>{h.play('send');const a=at(from),b=S1;W.stag.run(k=>{const p=a.clone().lerp(b,k);return y(p,Math.sin(cl(k*1.35)*PI)*1.55)},.62,()=>{const p=mid(.25);W.stag.rear(-.35);hit(p,.95,HUE);burst(p,2.3*BIG);for(const q of[-1,1])K.slash(p.clone().add(V(q*.35,0,.3)),2.4*BIG,1.57+q*.35,[.6,2.3,.9],{dur:.36});fx.ring(p,4.2,GLOW);mon().act('reel',1.2);mood.shake(.8);mood.flash(.16);bump(.6,.06)})});for(let i=0;i<4;i++)after(1.25+i*.14,()=>fx.dust(W.stag.at(),4));
      // round behind it and back to the front
      after(2.12,()=>{W.stag.rear(.5)});after(2.3,()=>{W.stag.rear(0);const a=S1.clone(),b=c0.clone().add(V(s*2.5*BIG,0,2.0)),e=c0.clone().add(V(s*.2,0,3.0*BIG)),q=c0.clone().addScaledVector(d,-1.2*BIG).add(V(-s*.6,0,1.3)),cu=new T.CatmullRomCurve3([a,b,e,q]);W.stag.run(k=>{const p=cu.getPoint(k);return y(p,k>.66?Math.sin((k-.66)/.34*PI*.5)*1.25*BIG:.18*Math.abs(Math.sin(k*11)))},.95,()=>{W.stag.face(room.at);W.stag.rear(.95)})});
      for(let i=0;i<6;i++)after(2.35+i*.12,()=>bump(.08));after(3.28,()=>{mood.slow(.5);h.play('hold')});after(3.42,()=>{mood.slow(1);W.stag.rear(-.3);const a=W.stag.at();W.stag.run(k=>y(a.clone(),mix(a.y-FL,0,k*k)),.13,()=>{const p=mid(.2);hit(p,1.2,HUE);K.boom(p,3.1*BIG,[1.3,2.4,1.4],[.05,.5,.24],.6);K.rift(at(room.at,.07),6.4,[.6,2.6,1.1]);fx.ring(at(room.at,.1),8.5,GLOW);fx.ring(p,5,MOON);spray(p,'leaf',56,10,.3);spray(p,'star',30,9,.24);fx.dust(at(room.at),20,.9);mon().act('reel',1.4);mood.shake(1.1);mood.flash(.28);bump(.9,.08);ring(1,30,(e,r,i)=>W.sprout(at(room.at,.02).addScaledVector(e,(1.3+R()*2.4)*BIG),{delay:i*.018,size:1+R(),life:.7+R()*.5}))})});
      after(3.72,()=>{h.play('loose');W.stag.rear(.25);W.arrow(bowAt(h),()=>mid(.5),{dur:.1,size:1.7,cold:1,done:p=>{hit(p,.35,HUE);spray(p,'leaf',16,6)}})});after(3.95,()=>W.stag.rear(0));after(4.15,()=>{W.stag.off();mood.dim(0)});after(4.35,()=>mood.wide(0));after(4.6,calm(j));return 4.85},
    /* The wood as it was before anyone built a dungeon in it. The trees remember where they stood. The moon comes up, the stag is in
       front of it, and she sends a single arrow up through the leaves. The leaves send back all of them; hers comes last */
    win(j,{blow,home,last}){const h=j.h,s=sideOf(home),T1=4.7,B=BIG,TOP=5.6*B,c0=at(room.at),top=()=>at(room.at,TOP).add(V(0,0,.4)),mx=s*(key==='bash'?4.0:3.0)*B,stand=c0.clone().add(V(mx,0,BACK+1.05));on(h,5);h.play('call');mood.dim(.5);mood.wide(1.6);gather(()=>h.g.position.clone().add(V(0,1.5,0)),'leaf',0,30,2.4,.025);
      after(.2,()=>{const l=[];for(let i=0;i<9;i++){const u=(i-3.5)/3.5;l.push([s*u*4.6*B+.25*Math.sin(i*5),BACK+.15+.75*Math.abs(u)*(i%2)+.1*(i%3),(4.7+.5*(i%3))*B,(.8+.28*(i%2))*B])}for(const q of[-1,1]){{const a=q===s?2.6:0;l.push([q*(4.7+a)*B,.1,5.1*B,1.15*B],[q*(5.1+a)*B,1.5,5.4*B,1.25*B])}}
        const keep=l.filter(([x,z])=>(z>0||Math.abs(x-mx)>1.25*B)&&(key!=='bash'||x*s>-4.0)&&c0.clone().add(V(x,0,z)).distanceTo(h.g.position)>1.7);W.wood.show(at(room.at,.05),6.6*Math.sqrt(B),BACK,keep,B,mx,s*1.1*B,8.6);fx.ring(at(h.g.position,.1),9,GLOW);bump(.3,.03);mood.flash(.08)});for(let i=0;i<10;i++)after(.3+i*.11,()=>bump(.12-.008*i));
      after(1.25,()=>{W.stag.show(stand,Math.atan2(-s*.9,1),1.2*B,2);fx.ring(at(stand,.1),4,MOON);h.play('guard')});after(1.7,()=>{W.stag.rear(.55);bump(.15);fx.ring(stand.clone().add(V(0,2.7*B,.3)),4.4,MOON)});after(2.15,()=>{W.stag.rear(0);W.stag.face(at(room.at).add(V(0,0,1.6)))});
      after(1.65,()=>{h.play('sky');h.charge=.2;mon().act('bound',3.2);ring(1.35*B,6,(d,r,i)=>W.vines.add(at(room.at,pile*.3).addScaledVector(d,.3),{r:r*(.9+.2*(i%2)),h:(1.2+.3*(i%3))*B,turns:(i%2?1:-1)*1.2,w:.09*B,a:i,delay:i*.05,grow:.7,tag:'wild'}))});gather(bowAt(h),'star',1.7,34,2.2,.022);for(let i=0;i<8;i++)after(1.9+i*.09,()=>{h.charge=.3+i*.12});
      after(2.7,()=>{h.play('skyLoose');h.charge=0;fx.ring(h.shieldAt(),3.4,GLOW);bump(.3,.03);mood.hush(.5);W.arrow(()=>h.shieldAt().add(V(0,.5,0)),top,{dur:.3,size:2,tail:.7,cold:1,done:p=>{mood.hush(0);W.ward.show(1,p,V(0,-.75,.8),2.5*B);fx.ring(p,6,GLOW);fx.ring(p,4,MOON);spray(p,'leaf',50,7,.28);mood.flash(.12);bump(.35,.03)}})});
      // the rain
      after(3.12,()=>{W.rain.show(at(room.at,.03),3.0*B,TOP,1.2,pile);mood.shake(.4)});for(let i=0;i<14;i++)after(3.4+i*.08,()=>{const p=mid(R()*.9).add(V(rr(.8),rr(.4),rr(.3)+.2));hit(p,.12,i%3?HUE:MOON);spray(p,'leaf',8,5);W.ward.hit(.5);bump(.16);const q=at(room.at,.05).add(V(rr(2.6),0,rr(1.6)));fx.chips(q,2);fx.dust(q,3);if(i%3===0)fx.ring(q,1.4,GLOW)});
      after(T1-.42,()=>{W.ward.hit(1.8);mood.hush(.6)});after(T1-.36,()=>{mood.hush(0);W.bow.shaft(top(),()=>mid(.3),1.15*B,.36,null)});after(T1-.24,()=>mood.slow(.45));after(T1-.03,()=>mood.slow(1));
      after(T1,()=>{const p=mid(.3);W.vines.off();W.ward.off();blow(p,2,HUE,[1.1,3,1.2]);K.boom(p,3.8*B,[1.6,2.7,1.5],[.06,.62,.2],.75);K.boom(at(room.at,.5),3*B,[.7,1.9,1.5],[.03,.4,.3],.6);K.rift(at(room.at,.09),8,[.6,2.8,1.1]);K.shards(p,[.4,1.1,.55],{size:.22,v:12,floor:FL+pile*.5,r:1.1,life:1.8});mood.shake(1.4);mood.flash(.5);fx.ring(at(room.at,.12),9.5,GLOW);fx.ring(at(room.at,.5),7,MOON);fx.ring(p,5.5,'#eef4ff');spray(p,'leaf',80,12,.34);spray(p,'star',36,10,.28);fx.dust(at(room.at),26,1);W.stag.rear(.6);
        for(let i=0;i<70;i++){const a=i*2.4,q=(.9+3.6*Math.sqrt(i/70))*Math.sqrt(B);W.sprout(at(room.at,.05).add(V(Math.cos(a)*q,0,Math.sin(a)*q*.75)),{delay:.08+i*.009,size:1.1+R()*.9,life:.75+R()*.3})}});
      for(let i=0;i<5;i++)after(T1+.12+i*.12,()=>bump(.42-i*.07));for(let i=0;i<30;i++)after(T1+.3+i*.035,()=>fx.emit(at(room.at,2.5+R()*2).add(V(rr(4),0,rr(2))),V(.4+rr(.4),-1.1-R(),rr(.4)),R()<.7?'leaf':'petal',.2,.05,1.5,{soft:true}));
      after(T1+.45,()=>{h.play('guard');W.rain.off();W.stag.rear(0)});after(T1+.95,()=>{W.wood.off();W.stag.off();mood.dim(0)});after(T1+1.2,()=>mood.wide(0));after(T1+1.4,calm(j));return T1},
  }}
export const elf={figure,kit:wildKit,moves};
