/* The Lionheart Knight: how he looks and moves (hero.js) and the fight (fight.js); the army he calls is in legion.js.
   White steel and gold, a mane of fire round a closed helm, a lion on the shield and on the cloak. He was the first to
   come to the guild, and the ones who rode with him long ago still come when he lifts the sword. */
import * as T from 'three';
import { V, NOISE, slab, cyl, sph } from './world.js';
import { soft, locks, sheet, wind } from './sovereign.js';
import { legionKit, hull, cloth, crest, lionFace, shieldShape, steed } from './legion.js';
const R=Math.random,rr=k=>(R()-.5)*2*k,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),PI=Math.PI,mix=(a,b,k)=>a+(b-a)*k;
const cap=(r,h)=>new T.CapsuleGeometry(r,h,5,12),tor=(a,b,n=22,arc=6.2832)=>new T.TorusGeometry(a,b,7,n,arc),lathe=(l,n=20)=>new T.LatheGeometry(l.map(a=>new T.Vector2(...a)),n),con=(a,h,n=5)=>new T.ConeGeometry(a,h,n);
const ST='#c3cce2',ST2='#8b97b6',ST0='#4a5270',GD='#e6a93a',GD2='#a86a1c',RED='#a81826',UND='#2a1c2c',HUE='#ffe08a',SKY='#cfd8ff',GLOW='#ffb52a',hot=[2.4,1.02,.1],deep=[.95,.24,.02];

/* ---------------- the cloak and the tabard, painted once ---------------- */
let cloakT=null;const cloak=()=>{if(cloakT)return cloakT;const W=512,H=768,cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d'),g=c.createLinearGradient(0,0,0,H);for(const[k,q]of[[0,'#7a0f1c'],[.45,'#b01a28'],[1,'#5c0a18']])g.addColorStop(k,q);c.fillStyle=g;c.fillRect(0,0,W,H);for(let i=0;i<22;i++){c.fillStyle=i%2?'#ffffff0e':'#00000020';c.fillRect(i*W/22,0,W/22,H)}
  c.strokeStyle='#e8b040';c.lineWidth=16;c.strokeRect(12,-30,W-24,H+16);c.lineWidth=4;c.strokeRect(34,-30,W-68,H-8);c.fillStyle='#e8b040';for(let i=0;i<13;i++){c.save();c.translate(30+i*(W-60)/12,H-44);c.beginPath();c.moveTo(0,-20);c.lineTo(9,0);c.lineTo(0,20);c.lineTo(-9,0);c.fill();c.restore()}
  lionFace(c,W/2,350,1.9);cloakT=new T.CanvasTexture(cv);cloakT.colorSpace=T.SRGBColorSpace;cloakT.anisotropy=8;return cloakT};
let badgeT=null;const badge=()=>{if(badgeT)return badgeT;const cv=document.createElement('canvas');cv.width=cv.height=256;lionFace(cv.getContext('2d'),128,142,1.18,{a:'#ffd768',b:'#b8741e',d:'#3a160c',crown:false});badgeT=new T.CanvasTexture(cv);badgeT.colorSpace=T.SRGBColorSpace;return badgeT};

/* ---------------- the poses (the sword stands upright when bx + rx + re + rw is about -1.57) ---------------- */
const Z={bx:0,by:0,bz:0,hx:0,hy:0,rx:0,ry:0,rz:-.12,re:0,rw:0,rv:0,lx:0,ly:0,lz:.12,le:0,ll:0,lk:0,rl:0,rk:0,f:0,up:0,sq:1};
const G={...Z,bx:.02,by:-.22,hy:.18,rx:-.35,ry:-.55,rz:-.25,re:-.85,rw:-.3,lx:-.75,ly:-.1,lz:.25,le:-.75,ll:-.3,lk:.28,rl:.25,rk:.22};
const UP={bx:-.22,by:-.1,hy:.05,hx:-.2,rx:-2.95,ry:-.15,re:-.08,rw:1.5,lx:-.5,ly:.75,lz:.35,le:-.5,ll:-.3,lk:.25,rl:.3,rk:.25,up:.04};
const SIT={bx:.12,by:0,ll:-1.0,rl:-1.0,lk:1.0,rk:1.0,lx:-1.0,ly:-.2,le:-.6};
const c=(dur,keys,o={})=>({dur,keys,...o});
const clips={
  guard:c(1,[[0,G]],{breathe:1}),
  // the sword goes up, and the sky looks back
  call:c(1.8,[[0,G],[.14,{bx:.12,rx:-.6,re:-1.2,ll:-.5,lk:.6},'out'],[.36,UP,'out'],[1.8,{bx:-.27,up:.08}]],{tremble:1}),
  // the point of it says where
  point:c(1.2,[[0,{...G,...UP}],[.13,{bx:.32,by:.35,hy:-.25,hx:-.1,rx:-1.5,ry:.0,re:-.05,rw:1.2,lx:.5,ly:.7,le:-.6,ll:-.95,lk:.85,rl:.65,rk:.3,up:0},'in'],[1.2,{bx:.28}]],{tremble:1}),
  hoist:c(1.6,[[0,G],[.3,{bx:-.3,by:-.55,hy:.4,hx:-.1,rx:-2.7,ry:-.7,re:-.3,rw:1.2,lx:-2.2,ly:-.35,le:-.7,ll:-.55,lk:.45,rl:.45,rk:.4},'out'],[1.6,{bx:-.38,up:.05}]],{tremble:1}),
  // from one side of the room to the other
  sweep:c(.75,[[0,{...G,bx:-.05,by:-1.35,hy:.9,rx:-1.4,ry:-1.95,re:-.3,rw:1.35,lx:-1.0,ly:-.6,le:-.9,ll:-.4,lk:.4,rl:.5,rk:.3}],[.12,{by:-1.6}],[.42,{bx:.2,by:1.15,hy:-.7,rx:-1.35,ry:1.05,re:-.05,rw:1.4,lx:.3,ly:.7,ll:-.9,lk:.75,rl:.6,rk:.3},'io'],[.75,{by:1.35,ry:1.25}]],{trail:[.12,.46]}),
  cleave:c(1.1,[[0,{...G,bx:-.4,by:0,rx:-3.05,ry:-.05,re:-.5,rw:.8,lx:-2.7,ly:-.45,le:-.7,ll:-.7,lk:.5,rl:.3,rk:.3,hx:.1,up:.14,sq:1.05}],[.14,{bx:-.48,up:.2}],[.27,{bx:.88,by:.1,rx:-.95,re:0,rw:1.3,lx:-.8,ly:-.2,le:-.5,ll:-1.1,lk:1.05,rl:.75,rk:.45,hx:-.5,up:0,sq:.93},'in'],[.5,{sq:1}],[1.1,{bx:.75}]],{trail:[.13,.34]}),
  ward:c(.4,[[0,G],[.2,{bx:.36,by:.35,hy:-.3,hx:-.05,lx:-1.45,ly:-.3,lz:.05,le:-.3,rx:-.5,ry:-.75,re:-1.2,rw:.2,ll:-1.0,lk:1.2,rl:.55,rk:.85,sq:.96},'out']],{tremble:1}),
  // everything behind the shield goes forward with it
  bash:c(.8,[[0,{...G,bx:.2,by:-.5,lx:-1.0,ly:.1,le:-1.5,ll:-.3,rl:.5}],[.1,{bx:.45,by:.75,hy:-.5,lx:-1.55,ly:-.2,le:0,rx:.4,ry:-.6,re:-.6,ll:-1.1,lk:.9,rl:.75,rk:.3},'in'],[.45,{}],[.8,G]]),
  // in the saddle
  ride:c(1,[[0,{...G,...SIT,rx:-1.2,ry:-.2,re:-.4,rw:-.1,bx:.05}]],{breathe:1}),
  rideUp:c(1,[[0,{...G,...SIT}],[.25,{...UP,...SIT,bx:-.15,rx:-2.95,re:-.05,rw:1.4,lx:-1.1,ly:-.2},'out'],[1,{}]],{tremble:1}),
  rideOn:c(1,[[0,{...G,...UP,...SIT}],[.16,{bx:.5,by:.15,hx:-.45,rx:-1.75,ry:0,re:0,rw:1.2,lx:-1.2},'in'],[1,{}]],{tremble:1}),
  // both hands on the pommel of something much bigger than he is
  drive:c(1.2,[[0,{...G,bx:-.3,rx:-2.9,ry:.2,re:-.3,lx:-2.9,ly:-.2,le:-.3,ll:-.5,lk:.9,rl:-.1,rk:.8}],[.22,{bx:-.4}],[.4,{bx:.85,by:0,hy:0,hx:-.5,rx:-.75,ry:.3,re:-.2,rw:2.0,lx:-.75,ly:-.3,le:-.2,ll:-1.25,lk:1.7,rl:-.5,rk:1.6,sq:.95},'in'],[1.2,{sq:1}]],{tremble:1}),
  soar:c(.8,[[0,{...G,bx:.3,ll:-.9,lk:1.3,rl:-.2,rk:1.0}],[.12,{bx:-.25,rx:-2.9,ry:-.1,re:-.3,rw:1.3,lx:-2.2,ly:.3,le:-.5,ll:-1.0,lk:1.5,rl:.35,rk:1.2,hx:-.25},'out'],[.8,{bx:-.1,rl:-.2,rk:1.5}]],{trail:[.02,.2]}),
  brace:c(.4,[[0,G],[.25,{bx:.5,by:.3,lx:-1.7,ly:-.5,le:-.8,rx:-.6,ry:-.4,re:-1.2,ll:-.9,lk:1.0,rl:.7,rk:.7,hx:.2},'out']],{tremble:1}),
};

/* ---------------- the figure ---------------- */
const HELM=[[.01,.655],[.1,.645],[.2,.585],[.275,.48],[.312,.36],[.318,.24],[.306,.1],[.27,-.0],[.25,-.03]],shell=y=>{for(let i=1;i<HELM.length;i++)if(y>=HELM[i][1]){const[a,b]=HELM[i-1],[d,e]=HELM[i];return mix(d,a,(y-e)/(b-e))}return .25};
// a small lion's head of gold, for a shoulder
const lionet=(m,x,y,z,s,k)=>{const P=(g,c,a,b,d,...o)=>m(g,c,x+a*s*k,y+b*k,z+d*k,...o);P(sph(.13,12),GD,0,0,0,0,0,0,[1,.95,1].map(q=>q*k));P(sph(.075,10),'#ffd46a',0,-.035,.1,0,0,0,[1.05,.8,1].map(q=>q*k));P(sph(.026,6),'#5a2a10',0,-.005,.17,0,0,0,k);for(const q of[-1,1]){P(sph(.035,7),GD,q*.09,.1,.03,0,0,0,k);P(slab(.06,.02,.03,.008),GD2,q*.05,.04,.105,0,0,q*.35,k)}for(let i=0;i<11;i++){const a=(i/11)*2*PI;P(con(.045,.19,4),i%2?GD2:'#f2bc4e',Math.sin(a)*.13,Math.cos(a)*.125,-.03,-.5,0,-a,k)}};
const figure={
  clips,skin:'#e8b890',tall:.4,light:true,face:true,tip:1.42,base:.35,trail:[[2.4,1.5,.5],[2.8,1.1,.2]],
  cape:()=>({color:'#fff',wide:.8,mat:()=>new T.MeshLambertMaterial({map:cloak(),emissive:'#ffffff',emissiveMap:cloak(),emissiveIntensity:.3,side:T.DoubleSide})}),
  head(p,m){m(lathe(HELM,26),ST);
    // the visor: two plates that meet in a ridge, a slit to see through, holes to breathe
    const vis=(y0,y1,out,a1=1.12)=>cloth(16,5,(u,v)=>{const a=(u-.5)*2*a1,y=mix(y0,y1,v),r=shell(y)+.014+out*Math.pow(1-Math.abs(a)/a1,1.3)*Math.sin(cl(.25+v*.75)*PI*.75);return[Math.sin(a)*r,y,Math.cos(a)*r]});
    m(vis(.27,-.02,.15),ST);m(vis(.47,.335,.035,1.25),ST);p(cloth(16,1,(u,v)=>{const a=(u-.5)*2.1,y=mix(.345,.262,v),r=shell(y)+.012;return[Math.sin(a)*r,y,Math.cos(a)*r]}),'#08070e');
    m(slab(.022,.26,.05,.008),GD,0,.125,.44,-.12);m(slab(.03,.2,.04,.01),GD,0,.42,.335,-.38);for(const s of[-1,1]){for(let i=0;i<3;i++)p(slab(.012,.075,.02,.003),'#0c0a14',s*(.07+.045*i),.11-.006*i,.425-.036*i,0,s*(.5+.1*i),s*.12);m(cyl(.075,.085,.05,14),GD,s*.322,.27,0,0,0,1.57);m(sph(.035,8),RED,s*.35,.27,0);
      // small round ears
      m(sph(.075,10),GD,s*.2,.6,-.02,0,0,s*-.4,[1,1.15,.5]);m(sph(.045,8),GD2,s*.205,.603,.018,0,0,s*-.4,[1,1.15,.4])}
    m(tor(.292,.02,30),GD,0,.455,0,1.57);for(let i=-3;i<=3;i++){const a=i*.36,h=.2-.025*Math.abs(i);m(con(.036,h,4),i%2?'#f2bc4e':GD,Math.sin(a)*.285,.47+h*.42,Math.cos(a)*.285,.16*Math.cos(a),0,-.16*Math.sin(a))}m(tor(.262,.018,26),GD,0,-.01,0,1.57)},
  body(p,m){p(cap(.19,.2),UND,0,.24,0,0,0,0,[1.1,1,.88]);m(lathe([[.2,.13],[.235,.2],[.285,.34],[.27,.44],[.17,.5],[.13,.52]],22),ST,0,0,0,0,0,0,[1.03,1,.86]);m(lathe([[.21,.09],[.232,.15],[.2,.17]],22),GD,0,0,0,0,0,0,[1.03,1,.9]);
    for(const s of[-1,1])for(let i=0;i<3;i++)m(slab(.13,.018,.03,.006),GD2,s*.085,.16+i*.035,.2+.012*i,0,s*.45,s*.35);m(tor(.15,.026,20),GD,0,.5,.0,1.57);
    for(const s of[-1,1]){m(lathe([[.01,.13],[.1,.11],[.165,.04],[.18,-.05],[.165,-.06]],16),ST,s*.33,.45,0,0,0,s*-.35);m(tor(.176,.016,18),GD,s*.348,.4,0,1.57,s*.35);m(lathe([[.15,.02],[.185,-.05],[.17,-.06]],14),ST2,s*.352,.37,0,0,0,s*-.45);lionet(m,s*.34,.545,.03,1,.95)}},
  skirt(p,m){for(let i=0;i<8;i++){const a=i/8*2*PI+.393;m(slab(.175,.2,.03,.012),i%2?ST2:ST,Math.sin(a)*.24,-.09,Math.cos(a)*.215,-.3*Math.cos(a),a);m(slab(.17,.03,.035,.01),GD,Math.sin(a)*.27,-.185,Math.cos(a)*.245,-.3*Math.cos(a),a)}p(cyl(.232,.235,.06,18),'#3a1a1c',0,.02,0,0,0,0,[1,1,.9]);m(slab(.12,.1,.05,.02),GD,0,.02,.22)},
  arm(p,m){p(cap(.078,.14),UND,0,-.1,0);m(cyl(.098,.085,.14,12),ST,0,-.12,0)},
  fore(p,m,_c,s){p(cap(.066,.12),UND,0,-.1,0);m(cyl(.108,.074,.18,12),ST,0,-.13,0);m(tor(.1,.014,16),GD,0,-.05,0,1.57);m(sph(.092,10),GD,0,0,-.01);m(con(.04,.12,5),GD,s*.06,0,-.07,-1.9,0,0)},
  hand(p,m){m(sph(.085,10),ST2,0,-.03,0);m(slab(.12,.05,.1,.02),GD,0,.0,.02)},
  thigh(p,m){p(cap(.095,.14),UND,0,-.12,0);m(cyl(.118,.1,.16,12),ST,0,-.12,.005)},
  shin(p,m){p(cap(.074,.12),UND,0,-.1,0);m(cyl(.105,.082,.21,12),ST,0,-.12,.008);m(slab(.03,.2,.03,.01),GD,0,-.12,.1);m(sph(.096,10),GD,0,.005,.03);m(con(.035,.12,4),GD,0,.05,.09,.4)},
  foot(p,m){m(slab(.165,.1,.24,.04),ST2,0,-.02,.03);m(con(.075,.17,4).rotateY(PI/4),ST,0,-.035,.18,1.5,0,0,[1,1,.6]);m(slab(.17,.03,.08,.01),GD,0,.03,.06)},
  // a sword for two hands that he holds in one
  held(p,m){const s=new T.Shape;s.moveTo(-.06,.16);s.lineTo(.06,.16);s.lineTo(.082,.3);s.lineTo(.07,1.2);s.lineTo(0,1.42);s.lineTo(-.07,1.2);s.lineTo(-.082,.3);m(new T.ExtrudeGeometry(s,{depth:.012,bevelThickness:.02,bevelSize:.022,bevelSegments:1}),'#eef3ff',0,.006,0,1.5708);
    p(cyl(.03,.034,.34,8),'#4a1418',0,0,-.05,1.57);for(const z of[-.16,-.08,0])m(tor(.034,.008,10),GD,0,0,z);m(sph(.058,10),GD,0,0,-.24);
    for(const q of[-1,1])for(let i=0;i<3;i++)m(con(.036-.005*i,.32-.075*i,5),i%2?GD2:GD,q*(.13-.02*i),0,.15+.045*i,0,q*(.12+.32*i),q*-1.5708);m(sph(.062,10),GD,0,0,.15,0,0,0,[1.1,.8,1])},
  extra({g,spin,neck,spine,hip,skirt,hL,held,dress,o,S,legs}){
    const add=(to,geo,mt,shadow=true)=>{const x=new T.Mesh(geo,mt);x.castShadow=shadow;x.receiveShadow=false;to.add(x);return x},offH={value:V()},offR={value:V()};
    const lamps=(to,l)=>{const P=[],C=[];for(const[g0,k,x=0,y=0,z=0,a=0,b=0,d=0]of l){const q=g0.index?g0.toNonIndexed():g0;q.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(a,b,d)).setPosition(x,y,z));const p=q.attributes.position.array;P.push(...p);for(let i=0;i<p.length;i+=3)C.push(...k)}const q=new T.BufferGeometry;q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setAttribute('color',new T.Float32BufferAttribute(C,3));return add(to,q,new T.MeshBasicMaterial({vertexColors:true}),false)};
    // eyes in the dark of the helm, a stone on the brow
    const eyes=lamps(neck,[...[-1,1].map(s=>[slab(.085,.026,.02,.006),[3.4,1.9,.5],s*.1,.303,.322,0,s*.32,s*.2]),[new T.OctahedronGeometry(.03).scale(.8,1.4,.7),[3.2,.4,.25],0,.47,.33]]);
    // the mane: two rings of long locks round the helm, combed back and down
    {const L=[],r=(()=>{let s=9;return()=>(s=(s*16807)%2147483647)/2147483647})();for(let q=0;q<3;q++){const n=[19,22,17][q];for(let i=0;i<n;i++){const a=(i+q*.5)/n*2*PI,x=Math.sin(a),y=Math.cos(a),k=.85+.4*r(),ln=[.16,.24,.29][q]*k,z0=[.05,-.06,-.15][q],dn=y<0?.1:.0,r0=.275-.02*q;if(q===0&&y>.72||q===2&&y<.1)continue;
        L.push([[[x*r0,.29+y*r0,z0+.02],[x*(r0+ln*.5),.3+y*(r0+ln*.5),z0-.01],[x*(r0+ln*.95)*(1+.05*rr(1)),.27+y*(r0+ln*.8)-dn,z0-.1-.1*q],[x*(r0+ln*1.1),.18+y*(r0+ln*.75)-.16*ln-dn*1.6,z0-.22-.16*q]],.062+.016*q,.45,.03,.75,q===0?'#e88a28':q===1?'#c4541c':'#8e2a12',q===0?'#ffcf6a':'#f0962e'])}}
      for(let i=0;i<9;i++){const x=(i-4)/4;L.push([[[x*.2,.42,-.24],[x*.3,.24,-.33],[x*.33,.1,-.36],[x*.3,-.02-.05*(i%3),-.35]],.075,.42,.05,.9,'#8e2a12','#e07a24'])}
      add(neck,locks(L,V(0,.29,-.02)),soft({vertexColors:true},offH,'vec3(.5,.26,.08)','float g=.5+.5*sin(vp.x*47.+vp.y*39.+vp.z*28.);outgoingLight*=.68+.34*g;outgoingLight+=diffuseColor.rgb*diffuseColor.rgb*smoothstep(.35,.95,vs)*.7;'))}
    // the tabard, before and behind; a lion on the breast
    const tab=soft({map:cloak(),emissive:'#ffffff',emissiveMap:cloak(),emissiveIntensity:.3},offR,'vec3(.3,.12,.08)'),lay=(q,x0,x1,y0,y1)=>{const a=q.attributes.uv;for(let i=0;i<a.count;i++)a.setXY(i,mix(x0,x1,a.getX(i)*.5),mix(y1,y0,1-a.getY(i)));return q};
    for(const s of[1,-1])add(skirt,lay(sheet(8,8,(u,v)=>V((u-.5)*(.2+.07*v)*s,.03-.44*v,s*(.232+.06*v+.05*v*v)),(u,v)=>v),0,1,0,.24),tab);
    add(spine,new T.PlaneGeometry(.23,.23,8,8),new T.MeshLambertMaterial({map:badge(),transparent:true,alphaTest:.35,emissive:'#ffffff',emissiveMap:badge(),emissiveIntensity:.4,polygonOffset:true,polygonOffsetFactor:-2}),false).position.set(0,.345,.252);spine.children[spine.children.length-1].rotation.x=-.18;
    // the shield turns to where the danger is, whatever the arm does
    const shield=new T.Group;hL.add(shield);const sm=new T.MeshLambertMaterial({map:crest(),alphaTest:.5,emissive:'#ffffff',emissiveMap:crest(),emissiveIntensity:.34});const sh=add(shield,shieldShape(.34).scale(.38,.38,.38).translate(0,-.02,.1),sm),bk=add(shield,shieldShape(.34).scale(.38,.38,.38).translate(0,-.02,.085),new T.MeshLambertMaterial({map:crest(),color:'#5a4038',alphaTest:.5,side:T.BackSide}),false);
    // runes down the blade, and the blade of light that grows out of it
    const RU={t:wind,k:{value:0}};const run=add(held,new T.PlaneGeometry(.05,.95).rotateX(-PI/2).translate(0,.034,.72),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:RU,vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 q;uniform float t,k;'+NOISE+`void main(){float i=floor(q.y*11.),a=h1(vec3(i,2.,1.)),b=h1(vec3(i,3.,7.));vec2 p=vec2(q.x,fract(q.y*11.));float d=min(abs(p.x-.25-.5*step(.5,a)),abs(p.y-.3-.4*b)+step(p.x,.15)+step(.85,p.x));d=min(d,abs(p.x+(p.y-.5)*(a>.5?1.:-1.)-.5));float g=smoothstep(.16,.04,d)*step(.12,p.y)*step(p.y,.88);gl_FragColor=vec4(vec3(2.6,1.35,.3)*g*(.35+.25*sin(t*2.5-q.y*7.)+k),1.);}`}),false);const run2=run.clone();run2.position.y=-.062;held.add(run2);
    const LB={t:wind,k:{value:0}},beamG=new T.BufferGeometry;{const a=new T.PlaneGeometry(1,1).translate(0,.5,0).rotateX(PI/2),b=a.clone().rotateZ(PI/2),P=[],U=[];for(const q of[a,b]){const n=q.toNonIndexed();P.push(...n.attributes.position.array);U.push(...n.attributes.uv.array)}beamG.setAttribute('position',new T.Float32BufferAttribute(P,3));beamG.setAttribute('uv',new T.Float32BufferAttribute(U,2))}
    const beam=add(held,beamG,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:LB,vertexShader:'varying vec2 q;void main(){q=vec2(uv.x*2.-1.,uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 q;uniform float t,k;'+NOISE+`void main(){float y=q.y,w=(1.-pow(y,3.))*smoothstep(0.,.03,y),n=ns(vec3(q.x*5.,y*9.-t*7.,t))*.6+ns(vec3(q.x*11.,y*22.-t*13.,3.))*.4,x=abs(q.x)/max(.02,w),a=smoothstep(1.,.3,x+(n-.5)*.7),h=smoothstep(.42,.12,x);vec3 c=mix(vec3(1.1,.42,.05),vec3(1.7,.98,.32),smoothstep(.9,.3,x))+vec3(1.5,1.35,1.0)*h;gl_FragColor=vec4(c*a*k,a*.75*k);}`}),false);beam.position.z=.2;beam.renderOrder=6;beam.visible=false;
    const horse=steed();S.add(horse);
    const was=V(),vel=V(),dv=V(),Qi=new T.Quaternion,Qg=new T.Quaternion,Qs=new T.Quaternion,E=new T.Euler,A=V();let first=true,ride=0,ph=0,sy=.6,tilt=0,chg=0,busy=0,turn=0,pace=0;
    const lag=(node,k,r)=>{A.copy(vel).multiplyScalar(-k);if(A.length()>r)A.setLength(r);node.getWorldQuaternion(Qi).invert();return A.applyQuaternion(Qi)};
    return(dt,now,fx,name)=>{wind.value=now;const jump=first||g.position.distanceTo(was)>2.5;if(jump){first=false;was.copy(g.position);vel.set(0,0,0)}if(dt>0){dv.copy(g.position).sub(was).divideScalar(dt);if(dv.length()>14)dv.setLength(14);vel.lerp(dv,1-Math.exp(-dt*9));was.copy(g.position)}
      const e=1-Math.exp(-dt*7),well=!o.wrap&&!o.dizzy&&name!=='flung'&&name!=='slump',m=/^p(\d)(r?)/.exec(o.lent||''),sp=Math.hypot(vel.x,vel.z),seen=o.hide<.5&&well,going=!o.clock&&sp>1.2&&!o.carry&&/^(guard|walk|ask)$/.test(name),on=seen&&((m&&m[2])||going);
      ride+=((on?1:0)-ride)*(1-Math.exp(-dt*(on?8:11)));if(ride<.01&&!on)ride=0;pace+=((sp>.5?1:0)-pace)*e;ph+=dt*(5+Math.min(sp,9)*1.15);
      if(ride>.01){const k=ride,l=legs,b=.07*Math.sin(ph+3)*pace;spin.position.y+=k*(.76+b);for(const[n,s]of[[l.tL,1],[l.tR,-1]]){n.rotation.x=mix(n.rotation.x,-.75,k);n.rotation.z=mix(n.rotation.z,s*.55,k)}for(const n of[l.kL,l.kR])n.rotation.x=mix(n.rotation.x,.95,k);for(const n of[l.fL,l.fR])n.rotation.x=mix(n.rotation.x,-.25,k)}else for(const n of[legs.tL,legs.tR])n.rotation.z=0;
      horse.position.copy(g.position);horse.rotation.y=g.rotation.y;horse.set(ph,ride,pace);if(!seen)horse.visible=false;
      if(fx&&dt>0&&ride>.4&&pace>.4&&R()<.8){A.set(rr(.25),.08,-.3+rr(.6)).applyAxisAngle(V(0,1,0),g.rotation.y).add(g.position);fx.emit(A,V(rr(.4),.4+R()*.6,rr(.4)),R()<.5?'gold':'dust',.16,.04,.55,{soft:true})}
      offH.value.lerp(lag(neck,.07,.4).add(V(0,-.01,0)),1-Math.exp(-dt*12));offR.value.lerp(lag(skirt,.04,.24),1-Math.exp(-dt*12));
      busy+=((m?1:0)-busy)*e;RU.k.value=busy*1.1;eyes.material.color.setScalar(.8+.5*busy);
      // the light on the blade: long as the charge says
      chg+=((seen?+o.charge||0:0)-chg)*(1-Math.exp(-dt*(o.charge?9:16)));beam.visible=chg>.02;LB.k.value=Math.min(1,chg*1.6);beam.scale.set(.2+.75*chg,.2+.75*chg,1.35+4.3*chg);if(chg>.2&&fx&&dt>0)for(let i=0;i<3;i++)fx.emit(held.localToWorld(A.set(rr(.12),rr(.12),.4+R()*4.6*chg)),V(rr(.8),.4+R(),rr(.8)),i%2?'gold':'star',.16,.02,.4,{soft:true});
      // the shield
      shield.visible=!/^(sit|lift|work)$/.test(name)&&!o.carry;const f=/^(ward|brace|bash|block)$/.test(name),ty=f?0:/^(sweep|slash|heavy|cleave|point)/.test(name)?1.0:/^(call|hoist)/.test(name)?.7:.8;sy+=(ty-sy)*(1-Math.exp(-dt*16));tilt+=((f?-.12:.04)-tilt)*(1-Math.exp(-dt*16));spin.getWorldQuaternion(Qg);hL.getWorldQuaternion(Qi).invert();shield.quaternion.copy(Qi).multiply(Qg).multiply(Qs.setFromEuler(E.set(tilt,sy,0,'YXZ')));
      // in the big moments he turns a little, so that he is seen
      const side=!o.clock||!well||ride>.1?0:/^(call|hoist)$/.test(name)?.9:name==='guard'?.55:0,yw=((-g.rotation.y+PI)%(2*PI)+2*PI)%(2*PI)-PI;turn+=(Math.max(-side,Math.min(side,yw))-turn)*(1-Math.exp(-dt*(side?7:18)));spin.rotation.y=turn}},
};

/* ---------------- the fight ---------------- */
function moves(X){
  const {fx,kit,room,key,FL,pile,after,at,bump,hit,look,slot,mel,near,mood}=X,K=kit.blades,A=kit.legion,mon=()=>X.mon,sideOf=h=>Math.sign(h.x-room.at.x)||1,mid=k=>mon().chest().lerp(mon().head(),k),BIG=key==='bash'?1.18:1,BACK=key==='edit'||key==='web'?-1.2:-1.8;
  const calm=j=>()=>{j.h.lent='';j.h.charge=0;look(j.h);j.h.play('guard')},on=(h,p)=>{h.lent='p'+p},toMon=h=>mon().head().sub(h.g.position).setY(0).normalize(),yawTo=(p,q)=>Math.atan2(q.x-p.x,q.z-p.z);
  const spray=(p,kind,n=14,v=4,s=.2)=>{for(let i=0;i<n;i++)fx.emit(p.clone().add(V(rr(.2),rr(.3),rr(.2))),V(rr(1),rr(1)+.3,rr(1)).normalize().multiplyScalar(v*(.4+R())),kind,s,.02,.35+R()*.45,{soft:true,drag:1.8})};
  const gather=(p,kind,t,n=24,r=1.8,gap=.02)=>{for(let i=0;i<n;i++)after(t+i*gap,()=>{const q=V(rr(1),rr(1),rr(1)).normalize().multiplyScalar(r*(.6+R()*.6)),o=p();fx.emit(o.clone().add(q),q.multiplyScalar(-2.4).add(V(-q.z*.5,0,q.x*.5)),kind,.18,.02,.42,{soft:true})})};
  const gold=(p,s=2)=>{K.boom(p,s,hot,deep,.5);spray(p,'gold',22,7,.24)};

  // in, two cuts, and with the third the lion comes out of the sword
  const fang=(j,t)=>{const h=j.h,home=slot(j),m=mel(j),G=[.7,.32,.06];let seen=false;
    after(t,()=>{on(h,0);look(h);h.play('crouch');mood.dim(.3)});after(t+.16,()=>{h.ghost(G);h.play('dash');h.go(m,.22,'out');fx.dust(h.g.position,8);fx.ring(at(h.g.position,.06),1.8,GLOW)});after(t+.26,()=>h.ghost(G));
    after(t+.38,()=>h.play('slashA'));after(t+.55,()=>{const p=near(h);hit(p,.35,HUE);K.slash(p,2.0,.35,hot,{dur:.3});spray(p,'gold',10,5)});after(t+.74,()=>h.play('slashB'));after(t+.91,()=>{const p=near(h);hit(p,.45,HUE);K.slash(p,2.3,2.75,hot,{dur:.3});spray(p,'gold',12,6)});
    // it stands up behind him
    after(t+1.14,()=>{h.play('call');h.go(m.clone().lerp(home,.38),.24,'out',.35);mood.dim(.55);const s=sideOf(home);A.lion.show(at(m.clone().lerp(home,.62),1.75).add(V(s*.5,.55,-.1)),()=>mon().head().add(V(0,-.2,seen?0:4.2)),1.25*BIG);fx.ring(at(m.clone().lerp(home,.6),.06),3.2,GLOW);bump(.25,.03);mon().act('snarl',.5)});gather(()=>h.tip(),'gold',t+1.1,16,1.6,.02);
    after(t+1.5,()=>{bump(.3,.03);A.lion.jaw(1);fx.ring(h.tip(),3.4,GLOW)});after(t+1.62,()=>A.lion.jaw(.3));after(t+1.66,()=>h.play('cleave'));after(t+1.86,()=>{seen=true});after(t+1.88,()=>A.lion.lunge(()=>mid(.55).add(V(0,-.05,.35)),.24,()=>{const p=mid(.6);hit(p,1.05,HUE);gold(p,2.5*BIG);for(const[a,x]of[[1.2,-.3],[1.94,.3]])K.slash(p.clone().add(V(x,0,.3)),2.7*BIG,a,hot,{dur:.42});fx.ring(p,4.4,GLOW);fx.ring(at(room.melee,.06),3.6,GLOW);mon().act('reel',1.1);mood.shake(.7);mood.flash(.16);bump(.5,.06)}));
    after(t+2.24,()=>A.lion.off());after(t+2.4,()=>{mood.dim(0);h.play('hop');h.go(home,.38,'out',.7)});after(t+2.8,calm(j));return 3.05};

  // the swords of those who fell come down in a ring; those who fell stand up behind them
  const fallen=(j,t)=>{const h=j.h,N=key==='bash'?9:8,r=2.75*BIG,c0=()=>at(room.at),sp=[];
    after(t,()=>{on(h,1);look(h);h.play('call');mood.dim(.5);mood.wide(.55);fx.ring(at(h.g.position,.06),2.6,GLOW)});gather(()=>h.tip(),'gold',t,20,1.7,.02);
    after(t+.3,()=>{for(let i=0;i<N;i++){const a=(i+.5)/N*2*PI,p=c0().add(V(Math.sin(a)*r*1.12,0,Math.cos(a)*r*.92));if(p.distanceTo(h.g.position)<.9)continue;sp.push([p,i]);A.swords.add(p.clone().lerp(c0(),.16),{delay:i*.045,size:1.15,snd:()=>bump(.12)})}for(let i=0;i<9;i++){const a=R()*6.28,q=1.45+R()*2.2;const p=c0().add(V(Math.sin(a)*q*BIG*1.1,0,Math.cos(a)*q*BIG*.85));if(p.distanceTo(h.g.position)>1&&p.z<c0().z+1.8)A.swords.add(p,{delay:.1+R()*.45,size:.8+R()*.25,lean:.3})}});
    after(t+.86,()=>{for(const[p,i]of sp)A.foot.add(p,yawTo(p,room.at),{delay:(i%3)*.05,size:1.12*BIG});fx.ring(at(room.at,.08),7,SKY);bump(.25);mon().act('bound',1.7)});
    after(t+1.28,()=>{h.play('point');A.foot.arm(1,18)});after(t+1.52,()=>{A.foot.arm(1.35,40);A.foot.step(.62)});after(t+1.6,()=>{const p=mid(.15);hit(p,.55,HUE);fx.ring(p,3.6,GLOW);spray(p,'gold',26,7,.24);for(let i=0;i<5;i++)K.slash(p,1.9,i*1.26,hot,{dur:.24});bump(.35,.03);mood.shake(.4)});
    after(t+1.82,()=>{A.foot.arm(1,20);A.foot.step(.1)});after(t+2.08,()=>{A.foot.arm(1.55,44);A.foot.step(.95)});after(t+2.16,()=>{const p=mid(.25);hit(p,1.0,HUE);gold(p,2.7*BIG);K.rift(at(room.at,.07),5.4,[2.6,1.4,.35]);fx.ring(at(room.at,.1),7,GLOW);spray(p,'star',26,8);mon().act('reel',1.1);mood.shake(.8);mood.flash(.18);bump(.6,.06)});
    after(t+2.55,()=>{A.foot.off();A.swords.off();mood.dim(0);mood.wide(0)});after(t+2.75,calm(j));return 3.05};

  // the light on the sword is as long as the room; once across, once down
  const daybreak=(j,t)=>{const h=j.h,home=slot(j),m=mel(j).lerp(home,.45);let d;
    after(t,()=>{on(h,2);look(h);d=toMon(h);h.play('hoist');h.charge=.3;mood.dim(.65);mood.wide(.7);kit.circle.show(at(h.g.position,.06),1.5,[3.2,1.8,.5]);fx.ring(at(h.g.position,.06),3,GLOW)});gather(()=>h.tip(),'gold',t,34,2.4,.018);for(let i=0;i<6;i++)after(t+.1+i*.1,()=>{h.charge=.3+i*.14;bump(.05+.03*i)});
    after(t+.42,()=>mon().act('snarl',.5));after(t+.78,()=>{kit.circle.show(null,0);h.go(m,.2,'out');h.play('sweep')});after(t+1.02,()=>{const p=mid(.1),s=sideOf(home);K.slash(p,4.4*BIG,s>0?.12:PI-.12,hot,{dur:.42,flat:.42});hit(p,.6,HUE);K.boom(p,1.8,hot,deep,.4);spray(p,'gold',34,9,.26);mood.shake(.6);bump(.4,.04);mon().act('reel',.6);for(let i=0;i<14;i++)fx.emit(at(room.at,1+R()).add(V(rr(3),0,rr(1.4))),V(-s*6,rr(1),0),'gold',.2,.02,.35,{soft:true})});
    after(t+1.32,()=>{h.play('cleave');h.charge=1.25});after(t+1.5,()=>mood.slow(.45));after(t+1.57,()=>mood.slow(1));
    after(t+1.6,()=>{const p=mid(.45),g=h.g.position.clone();hit(p,1.2,HUE);K.slash(p,4.2*BIG,1.57,hot,{dur:.5});gold(p,2.9*BIG);K.rift(at(room.at,.07),6.2,[3,1.6,.4]);for(let i=0;i<10;i++){const q=at(g.clone().addScaledVector(d,.8+i*.62),.05);after(i*.018,()=>{fx.chips(at(q,.1),3);for(let n=0;n<5;n++)fx.emit(q.clone().add(V(rr(.15),0,rr(.15))),V(rr(.8),3+R()*4,rr(.8)),n%2?'gold':'star',.24,.02,.5,{soft:true})})}fx.ring(p,5,GLOW);fx.ring(at(room.at,.1),7.5,GLOW);mon().act('reel',1.2);mood.shake(1.1);mood.flash(.3);bump(.9,.08)});
    after(t+1.95,()=>{h.charge=0;mood.dim(0)});after(t+2.2,()=>{mood.wide(0);h.play('hop');h.go(home,.36,'out',.5)});after(t+2.6,calm(j));return 2.85};

  return{
    hue:HUE,dust:'gold',fail:'heavy',
    // v: 0 the lion, 1 the fallen, 2 the light; in a real fight they take turns
    attack(j,t,v){const h=j.h,n=j.next?v:(h.turn7=(h.turn7??-1)+1);return(t>.6&&!j.next?daybreak:[fang,fallen,daybreak][n%3])(j,t)},
    // a shield as tall as a door, one more on each side of it, and spears between them; then the whole wall goes out to meet it
    cover(j,t,len,lob){const h=j.h;let d,q;after(t-.05,()=>{on(h,3);h.look(mon().head());h.play('ward');mood.dim(.35);d=toMon(h);const x=V(-d.z,0,d.x),g=h.g.position;q=g.clone().addScaledVector(d,1.05).add(V(0,1.02,0));j.wall=q.clone();j.wall.r=1.5;A.aegis.show(0,q,d,1.0);for(const s of[-1,1]){A.aegis.show(s>0?1:2,q.clone().addScaledVector(x,s*1.12).addScaledVector(d,-.3).add(V(0,-.16,0)),d.clone().addScaledVector(x,s*.5),.78,.06);const p=at(g.clone().addScaledVector(x,s*1.05).addScaledVector(d,-.15));A.foot.add(p,Math.atan2(d.x,d.z),{size:.98,delay:.05})}A.foot.arm(1,9);fx.ring(at(g,.06),3.2,GLOW);bump(.2)});
      for(let k=.35;k<len+.25;k+=.1)after(t+k,()=>{if(!j.wall)return;const a=k*9;fx.emit(j.wall.clone().add(V(Math.cos(a)*1.1,rr(.8),Math.sin(a)*.3)),V(rr(2),1.5,rr(2)),R()<.5?'star':'gold',.2,.03,.4,{soft:true});if(k%.4<.1){fx.ring(j.wall.clone(),1.8,GLOW);A.aegis.hit(1);bump(.06)}});
      after(t+len+.25,()=>{j.wall=null;h.look(mon().head());h.play('bash');bump(.2);A.foot.arm(1.5,40);A.foot.step(.5);if(lob){A.aegis.off()}else{A.aegis.fly(0,()=>mid(.3),.26,p=>{hit(p,.8,HUE);gold(p,2.2);K.shards(p,[1.3,.75,.2],{size:.17,v:8,floor:FL+pile*.6,r:.8,life:1.1});fx.ring(p,3.4,GLOW);mon().act('reel',.9);mood.shake(.5);bump(.45,.05)});A.aegis.off()}});
      after(t+len+(lob?.55:.7),()=>{A.foot.off();mood.dim(0)});after(t+len+1.05,()=>h.lent==='p3'&&calm(j)())},
    dodge(j,t,to){const h=j.h,G=[.7,.32,.06];after(t,()=>{on(h,0);h.ghost(G);h.play('roll');h.go(to,.42,'out',.3);fx.ring(at(h.g.position,.06),1.8,GLOW)});for(let i=1;i<4;i++)after(t+i*.09,()=>{h.ghost(G,.4);fx.dust(h.g.position,3)});after(t+.55,calm(j))},
    counter(j,t){const h=j.h;after(t,()=>{on(h,2);look(h);h.charge=.35;h.play('heavy');h.ghost([.7,.32,.06])});after(t+.1,()=>h.go(()=>{const q=mon().head(),d=h.g.position.clone().sub(q).setY(0).normalize();return at(q.addScaledVector(d,1.25))},.28,'out',Math.max(.6,mon().head().y-FL-1.3)));after(t+.42,()=>{const p=mon().head().add(V(0,.1,.3));hit(p,.95,HUE);K.slash(p,2.9*BIG,1.5,hot,{dur:.42});gold(p,2.0);fx.ring(p,3.2,GLOW);mon().act('reel',.9);mood.shake(.5);bump(.35,.04)});after(t+.8,()=>h.charge=0);after(t+1.05,()=>{look(h);h.play('hop');h.go(slot(j),.4,'out',.6)});after(t+1.48,calm(j))},
    // The old army: they ride out of nothing behind him, through the monster, and into nothing again. He rides in front
    gate(j){const h=j.h,home=slot(j),s=sideOf(home),d=V(-s,0,-.22).normalize(),x=V(-d.z,0,d.x),v=8.4,L0=5.8*BIG,len=L0+5.4*BIG,from=at(room.at).addScaledVector(d,-L0),T0=.95,tm=L0/v;
      look(h);on(h,'4r');h.play('rideUp');mood.dim(.55);mood.wide(1.35);fx.ring(at(h.g.position,.06),3,GLOW);spray(at(h.g.position,.6),'gold',30,5);bump(.2);gather(()=>h.tip(),'gold',0,30,2.2,.022);
      after(.25,()=>{h.go(from.clone().addScaledVector(d,1.4),.45,'io')});after(.5,()=>{fx.ring(at(from,1.2),4.6,GLOW);fx.ring(at(from,.08),5,SKY);bump(.25);mon().act('snarl',.5)});for(let i=0;i<12;i++)after(.55+i*.13,()=>bump(.06+i*.012));
      after(T0-.2,()=>{h.look(at(room.at));h.play('rideOn')});
      after(T0,()=>{A.riders.charge(from,d,len,v,[[-.95,1.0],[.95,1.25],[0,2.5],[-1.75,2.7],[1.75,2.9],[-.85,4.1],[.9,4.3],[0,5.5],[-1.8,5.6],[1.75,5.8],[-.9,7.0],[.9,7.2],[0,8.3]],1.06);h.go(at(room.at).addScaledVector(d,len-L0-.7),(len-2.1)/v,'lin');for(let i=0;i<3;i++)after(i*.12,()=>h.ghost([.6,.28,.05],.4));mon().act('bound',2.2)});
      const H0=T0+(L0-1.4)/v;after(H0-.03,()=>{const p=mid(.2);hit(p,.6,HUE);K.slash(p,3.2*BIG,s>0?.25:PI-.25,hot,{dur:.36});gold(p,2.0*BIG);mood.shake(.6);mood.flash(.14);bump(.45,.05)});
      for(const[i,b]of[[0,1.1],[1,2.7],[2,4.2],[3,5.6],[4,7.1]])after(T0+tm+b/v,()=>{const p=mid(.1+.1*(i%3)).add(V(rr(.4),rr(.3),.3));hit(p,.26,i%2?SKY:HUE);spray(p,i%2?'star':'gold',14,8,.22);K.slash(p,1.9,(i%2?.5:-.4)+(s>0?0:PI),hot,{dur:.22});fx.dust(at(room.at).add(V(rr(1.5),0,1)),5);bump(.22,.02)});
      const TE=T0+(len-2.1)/v;after(TE-.03,()=>{spray(at(h.g.position,1),'gold',26,5);h.hide=1});after(TE+.3,()=>{h.put(home.clone());look(h);on(h,4)});
      after(T0+tm+8.4/v,()=>{const p=mid(.25);hit(p,1.2,HUE);gold(p,3.1*BIG);K.rift(at(room.at,.07),6.6,[2.8,1.5,.35]);fx.ring(at(room.at,.1),8.5,GLOW);fx.ring(p,5,SKY);fx.dust(at(room.at),22,.9);spray(p,'star',34,9,.26);mon().act('reel',1.4);mood.shake(1.1);mood.flash(.3);bump(.9,.08)});
      const TB=T0+tm+8.4/v+.18;after(TB,()=>{h.hide=0;h.play('point');spray(at(h.g.position,.9),'gold',26,4);fx.ring(at(h.g.position,.06),2.4,GLOW);mood.dim(0)});after(TB+.25,()=>mood.wide(0));after(TB+.75,calm(j));return TB+1.0},
    /* First light. The floor is a field of gold with the swords of his friends in it, and they stand up to watch. The clouds open,
       and what comes down out of them is the sword of the king they all served. He rides it into the monster */
    win(j,{blow,home,last}){const h=j.h,s=sideOf(home),T1=4.55,TOP=6.7*BIG,c0=at(room.at),inside=p=>(p.x-c0.x)*s>-2.7*BIG&&p.distanceTo(h.g.position)>1.2;on(h,5);h.play('call');mood.dim(.4);mood.wide(1.6);gather(()=>h.tip(),'gold',0,26,2.2,.03);
      after(.22,()=>{A.dawn.show(at(room.at,.06),6.5*Math.sqrt(BIG),BACK,BIG);fx.ring(at(h.g.position,.1),9,GLOW);bump(.3,.03)});
      after(.7,()=>{let n=0;for(let i=0;i<26;i++){const a=i*2.4,q=(2.3+3.1*Math.sqrt((i+.5)/26))*Math.sqrt(BIG),p=c0.clone().add(V(Math.cos(a)*q,0,Math.sin(a)*q*.8));if(p.distanceTo(h.g.position)<1.1)continue;const m=n++;A.swords.add(p,{delay:m*.03,size:.85+R()*.4,lean:.22,snd:m%4?null:()=>bump(.1)})}});
      // they stand in a half circle behind it
      after(1.45,()=>{for(let i=0;i<9;i++){const a=PI+(i-4)*.36,p=c0.clone().add(V(Math.sin(a)*3.7*BIG,0,Math.cos(a)*(BACK<-1.5?2.5:2.1)*BIG+.35));if(inside(p))A.foot.add(p,yawTo(p,room.at),{delay:Math.abs(i-4)*.06,size:1.12*BIG})}for(const q of[-1,1])for(let i=0;i<2;i++){const p=c0.clone().add(V(q*(3.6+.8*i)*BIG,0,.7+i*.9));if(inside(p))A.foot.add(p,yawTo(p,room.at),{delay:.3+i*.08,size:1.12*BIG})}fx.ring(at(room.at,.1),8,SKY);bump(.2)});
      after(1.75,()=>{A.dawn.sky(at(room.at),TOP,1.7*BIG);mood.flash(.12);bump(.3,.03)});after(1.95,()=>{A.giant.show(at(room.at),FL+2.9*BIG,.8*BIG,FL+TOP);mon().act('bound',3.2)});for(let i=0;i<12;i++)after(2.1+i*.13,()=>bump(.05+i*.012));for(let i=0;i<30;i++)after(2.0+i*.05,()=>{const a=R()*6.28,q=1.6*BIG;fx.emit(at(room.at,.3+R()).add(V(Math.cos(a)*q,0,Math.sin(a)*q)),V(-Math.sin(a)*1.5,2.4+R()*2,Math.cos(a)*1.5),i%3?'gold':'star',.18,.02,.8,{soft:true})});
      after(3.0,()=>{A.foot.arm(1,10);h.play('crouch')});after(3.2,()=>{h.play('soar');h.ghost([.7,.32,.06]);fx.dust(h.g.position,14);fx.ring(at(h.g.position,.06),3,GLOW);const a=h.g.position.clone();h.glide(k=>{const b=A.giant.at();return V(mix(a.x,b.x,k),mix(a.y,b.y,k)+Math.sin(k*PI)*1.1,mix(a.z,b.z,k))},.72,'out')});
      after(3.92,()=>{h.play('drive');A.giant.hot(1);mood.hush(.5);fx.ring(A.giant.at(),4,GLOW);h.glide(()=>A.giant.at(),3,'lin')});after(T1-.36,()=>{mood.hush(0);A.giant.drop(FL+pile*.4+.1,.36)});after(T1-.26,()=>mood.slow(.42));after(T1-.03,()=>mood.slow(1));
      after(T1,()=>{const p=mid(.3);A.foot.arm(1.5,40);A.foot.step(.7);blow(p,2,HUE,[3,2,.75]);K.boom(p,3.9*BIG,[2.6,1.7,.6],[1.1,.4,.06],.75);K.boom(at(room.at,.5),3.1*BIG,hot,deep,.6);K.rift(at(room.at,.09),8.5,[3.2,1.9,.5]);K.shards(p,[1.4,.85,.25],{size:.24,v:12,floor:FL+pile*.5,r:1.1,life:1.8});mood.shake(1.4);mood.flash(.6);fx.ring(at(room.at,.12),9.5,GLOW);fx.ring(at(room.at,.5),7,SKY);fx.ring(p,5.5,'#eef4ff');spray(p,'gold',70,12,.34);spray(p,'star',40,10,.28);fx.dust(at(room.at),28,1);fx.chips(at(room.at,.7),24)});
      for(let i=0;i<5;i++)after(T1+.12+i*.12,()=>bump(.42-i*.07));
      after(T1+.5,()=>{A.foot.arm(0,9);h.play('hop');const a=h.g.position.clone();h.glide(k=>V(mix(a.x,home.x,k),mix(a.y,home.y,k)+Math.sin(k*PI)*.9,mix(a.z,home.z,k)),.6,'io')});
      for(let i=0;i<34;i++)after(T1+.4+i*.035,()=>fx.emit(at(room.at,.3+R()*1.4).add(V(rr(4.4),0,rr(2.6))),V(.6+rr(.3),.6+R()*.8,rr(.3)),i%3?'gold':'star',.16,.03,1.4,{soft:true}));
      after(T1+.95,()=>{A.giant.off();A.dawn.off();A.foot.off();A.swords.off();mood.dim(0)});after(T1+1.12,()=>{h.go(home.clone(),.05);h.play('land');fx.dust(h.g.position,8)});after(T1+1.2,()=>mood.wide(0));after(T1+1.4,calm(j));return T1},
  }}
export const lion={figure,kit:legionKit,moves};
