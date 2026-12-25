/* The dragon. Its body is one skin stretched over a curve from tail tip to skull, rebuilt every frame, so the neck can
   strike, rear back or go limp freely. Head, legs and wings hang on that curve. */
import * as T from 'three';
import { pourer, slab, cyl, sph } from './world.js';
import { burnKit, loft as shell } from './monster.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),L=(a,b,t)=>a+(b-a)*t,UP=V(0,1,0),io=x=>x*x*(3-2*x);
export function makeDragon(S,fx,room){const D_AT=room.at;
  const g=new T.Group;S.add(g);g.position.copy(D_AT);const yaw0=room.yaw;g.rotation.y=yaw0;
  // every material can burn away: a noise edge eats the body and glows while it does
  const{U,burn}=burnKit();
  const skin=burn(new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.5,metalness:.12})),horn=burn(new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.42})),web=burn(new T.MeshStandardMaterial({color:'#d2502c',emissive:'#7a1c10',emissiveIntensity:.55,flatShading:true,side:T.DoubleSide,roughness:.7})),eyeM=burn(new T.MeshBasicMaterial({color:new T.Color(3.4,2.1,.35)}));
  const RED='#b52a30',DK='#6d1626',DK2='#8d1e2a',BEL='#eda54d',BEL2='#d98a3a',BONE='#f0dcb4',BONE2='#b89a74';
  /* skin over the curve */
  const N=46,M=12,pos=new Float32Array(N*M*3),col=new Float32Array(N*M*3),ix=[],C=new T.Color;for(let i=0;i<N-1;i++)for(let j=0;j<M;j++){const a=i*M+j,b=i*M+(j+1)%M;ix.push(a,b,a+M,b,b+M,a+M)}
  const PTS=[V(3.1,.22,2.3),V(3.7,.26,.8),V(3.2,.34,-1.1),V(1.7,.6,-2.3),V(0,1.25,-1.5),V(0,1.85,.15),V(),V(),V()],RAD=[.05,.2,.36,.62,1.12,1.16,.56,.4,.4],curve=new T.CatmullRomCurve3(PTS,false,'catmullrom',.5);
  const rad=t=>{const x=t*(RAD.length-1),i=Math.min(RAD.length-2,x|0);return L(RAD[i],RAD[i+1],io(x-i))};
  // flat shading wants a corner of its own per face, so the skin is drawn without sharing them
  const big=new Float32Array(ix.length*3),bigC=new Float32Array(ix.length*3);for(let k=0;k<ix.length;k+=6){const i=ix[k]/M|0,j=ix[k]%M,a=((j+.5)/M)*6.283,up=Math.cos(a),t=i/N;C.set(up>.62?(i%2?DK:DK2):up<-.45?(i%2?BEL:BEL2):up>.1?DK2:RED);if(up<.62&&up>-.45)C.offsetHSL(0,0,(Math.sin(i*12.9+j*7.1)*.5)*.05);for(let q=0;q<6;q++)C.toArray(bigC,(k+q)*3)}
  const geo=new T.BufferGeometry;geo.setAttribute('position',new T.BufferAttribute(big,3));geo.setAttribute('color',new T.BufferAttribute(bigC,3));geo.setAttribute('normal',new T.BufferAttribute(new Float32Array(big.length).fill(.577),3));const body=new T.Mesh(geo,skin);g.add(body);
  const spikeG=(()=>{const q=pourer(),h=new T.Group;q.put(new T.ConeGeometry(.5,1.25,4),horn,BONE2,0,.42,0,-.5,0,0,[.28,1,1]);q.pour(h);return h.children[0].geometry})(),spikes=new T.InstancedMesh(spikeG,horn,N-8);g.add(spikes);
  /* head */
  const loft=(rs,to,cols)=>shell(rs,to,cols,skin);
  const head=new T.Group,jaw=new T.Group;g.add(head);head.scale.setScalar(1.22);
  loft([[-.42,.3,.3,.3],[-.1,.45,.42,.3],[.22,.5,.44,.26],[.5,.42,.3,.2],[.85,.3,.17,.15],[1.2,.29,.17,.14],[1.4,.24,.13,.12],[1.48,.13,.05,.07]],head,(u,i)=>u>.55?'#8a1e2c':u<-.5?'#5a1020':i>4?'#a02631':'#c4323a');
  jaw.position.set(0,-.17,.02);head.add(jaw);loft([[-.1,.34,.02,.2],[.35,.36,.02,.2],[.8,.25,.02,.15],[1.2,.23,.03,.13],[1.36,.1,.03,.06]],jaw,u=>u>.3?'#7a2030':u<-.3?BEL:RED);
  {const q=pourer(),put=(a,...b)=>q.put(a,horn,...b);for(const s of[-1,1]){let x=s*.3,y=.36,z=-.12,a=-.75;for(let i=0;i<6;i++){const w=.15-.021*i;put(cyl(Math.max(.01,w-.021),w,.27,7),i<4?(i%2?BONE2:'#a5865f'):BONE,x,y,z,a-.35,0,-s*.28);y+=Math.cos(a-.35)*.21;z+=Math.sin(a-.35)*.21;x+=s*.055;a+=.16}
      put(new T.ConeGeometry(.09,.5,5),BONE,s*.47,.02,-.3,-1.75,0,-s*.5);put(new T.ConeGeometry(.075,.36,5),BONE,s*.44,-.16,-.2,-1.8,0,-s*.7);put(new T.ConeGeometry(.055,.2,5),BONE,s*.2,.24,1.22,-.3,0,-s*.2);
      put(slab(.34,.1,.46,.04),DK,s*.33,.37,.34,.32,s*-.25,s*-.42);put(sph(.04,6),'#22070f',s*.12,.13,1.42);
      for(let i=0;i<5;i++)put(new T.ConeGeometry(i==4?.05:.036,i==4?.24:.13+.03*(i%2),4),BONE,s*(.345-.03*i),-.17-(i==4?.05:0),.55+i*.2,Math.PI,0,0)}
    q.pour(head);const k=pourer();for(const s of[-1,1])for(let i=0;i<4;i++)k.put(new T.ConeGeometry(i==3?.05:.036,i==3?.22:.13,4),horn,BONE,s*(.29-.03*i),.07,.5+i*.23);k.put(slab(.26,.05,.8,.02),skin,'#d8566a',0,.0,.55,.05);k.put(new T.ConeGeometry(.07,.3,5),horn,BONE,0,-.22,1.1,2.6);k.pour(jaw)}
  const eyes=[-1,1].map(s=>{const e=new T.Group;e.position.set(s*.415,.215,.4);e.rotation.set(-.1,s*1.05,0,'YXZ');const b=new T.Mesh(sph(.13,12),eyeM);b.scale.set(1.15,.85,.4);const p=new T.Mesh(sph(.06,8),burn(new T.MeshBasicMaterial({color:'#180408'})));p.scale.set(.42,1.5,.5);p.position.z=.045;e.add(b,p);head.add(e);return e});
  const mouth=new T.Object3D;mouth.position.set(0,-.1,1.3);head.add(mouth);const throat=new T.Mesh(sph(.2,10),new T.MeshBasicMaterial({color:new T.Color(4,1.5,.3)}));throat.position.set(0,-.1,.35);head.add(throat);
  /* legs: two bones from a fixed joint to wherever the foot is */
  const bone=(a,b,h,c)=>{const q=pourer(),h2=new T.Group;q.put(cyl(a,b,h,8).translate(0,-h/2,0),skin,c);q.pour(h2);const m=h2.children[0];g.add(m);m.len=h;return m},foot=big=>{const q=pourer(),f=new T.Group;q.put(slab(.62*big,.3,.72*big,.1),skin,DK2,0,.16,.1);for(const s of[-1,0,1]){q.put(slab(.18,.2,.36,.06),skin,RED,s*.2*big,.12,.5*big,0,s*.22);q.put(new T.ConeGeometry(.075,.34,5),horn,BONE,s*.25*big,.09,.8*big,1.75,0,-s*.22)}q.pour(f);g.add(f);return f};
  const legs=[1,-1].map(s=>({s,sh:V(s*.82,1.75,.65),home:V(s*1.05,0,1.75),at:V(s*1.05,0,1.75),up:bone(.38,.26,1.15,RED),lo:bone(.25,.17,1.05,DK2),f:foot(1),el:V()}));
  const hips=[1,-1].map(s=>{const m=new T.Mesh(sph(.8,12),skin);const c=new Float32Array(m.geometry.attributes.position.count*3);for(let i=0;i<c.length;i+=3)C.set(m.geometry.attributes.position.getY(i/3)>.35?DK2:RED).toArray(c,i);m.geometry.setAttribute('color',new T.BufferAttribute(c,3));m.scale.set(.5,1.08,.86);m.rotation.set(-.45,0,s*-.12);m.position.set(s*.9,1.05,-1.35);const sh=pourer(),q=new T.Group;sh.put(cyl(.3,.2,.95,8),skin,DK2,s*1.16,.55,-1.0,.5,0,s*.12);sh.pour(q);g.add(q);g.add(m);const f=foot(1.05);f.position.set(s*1.3,0,-.75);f.rotation.y=s*.25;return m});
  /* wings */
  const FOLD={E:[1.1,3.25,-1.0],W:[1.35,3.75,.25],F1:[1.5,2.3,-2.3],F2:[1.4,1.75,-2.0],F3:[1.25,1.6,-1.5],B:[.55,1.9,-1.5]},OPEN={E:[1.7,3.9,-.7],W:[2.7,5.2,-.2],F1:[4.7,5.0,-1.2],F2:[4.4,3.2,-1.5],F3:[3.0,2.2,-1.6],B:[.55,1.9,-1.6]};
  const GN=5,wings=[1,-1].map(s=>{const p=new Float32Array(4*(GN-1)*(GN-1)*18),q=new T.BufferGeometry;q.setAttribute('position',new T.BufferAttribute(p,3));q.setAttribute('normal',new T.BufferAttribute(new Float32Array(p.length).fill(.577),3));const m=new T.Mesh(q,web);g.add(m);const w={s,p,m,b:{}};for(const[k,a,b]of[['a',.2,.14],['b',.15,.1],['c',.09,.03],['d',.075,.025],['e',.07,.025]]){const r=pourer(),h=new T.Group;r.put(cyl(b,a,1,7).translate(0,.5,0),skin,DK2);r.pour(h);w.b[k]=h.children[0];g.add(w.b[k])}const cw=new T.Mesh(new T.ConeGeometry(.08,.4,5),horn);cw.geometry.setAttribute('color',new T.BufferAttribute(new Float32Array(cw.geometry.attributes.position.count*3).fill(.8),3));g.add(cw);w.cw=cw;return w});
  g.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.frustumCulled=false}});throat.castShadow=false;

  /* state */
  const H=V(0,4.2,2),Hv=V(),want={h:V(0,4.2,2),jaw:.08,wing:.12,k:55,c:11,look:null},st={jaw:0,wing:.1,recoil:0,rv:0,glow:0,drop:0,lid:1};let act='idle',at=0,dur=9,tgt=V(),aim=room.home[0].clone(),lookP=room.home[0].clone(),cut=0,cutV=0,rise=9,dead=true,t0=0;g.visible=false;
  const inv=new T.Matrix4,q1=new T.Quaternion,m4=new T.Matrix4,A=V(),B=V(),D=V(),f=V(0,0,1),mk=()=>({p:V(),x:V(),y:V()}),fr=[...Array(N)].map(mk),O=new T.Object3D;
  const loc=p=>p.clone().applyMatrix4(inv),link=(m,a,b,len)=>{m.position.copy(a);A.copy(b).sub(a);const d=A.length()||.01;m.quaternion.setFromUnitVectors(V(0,len<0?1:-1,0),A.divideScalar(d));m.scale.set(1,d/Math.abs(len),1)};
  const dr={g,act(n,d=1,p=null){act=n;at=0;dur=d;if(p)tgt.copy(p)},aim(p){aim.copy(p);aim.y+=1},
    head:()=>head.localToWorld(V(0,.1,.35)),chest:()=>g.localToWorld(V(.1,1.65,1.75)),
    hurt(p){U.hit.value=Math.max(U.hit.value,.35+p*.6);st.rv-=2.2+p*5;Hv.add(V((Math.random()-.5)*5*p,2+3*p,-4-6*p))},
    get gone(){return !g.visible},die(){this.act('die',9)},rise(){g.visible=true;dead=false;cut=cutV=0;U.cut.value=0;rise=0;st.drop=0;act='idle';H.set(0,2,2)},dissolve(d){cutV=1/d;t0=0},
    update(dt,now){if(!g.visible)return;at+=dt;if(at>dur&&act!=='die'){act='idle';at=0;dur=1e9}
      const S1=Math.sin(now*1.7),k=want;k.h.set(.35*Math.sin(now*.8),4.25+.14*S1,2.0);k.jaw=.1+.05*S1;k.wing=.14+.05*S1;k.k=55;k.c=11;let look=aim,lid=1,drop=0,glow=0;const u=at/dur;
      if(act==='roar'){k.h.set(.25*Math.sin(at*31)*.3,L(3.6,5.15,io(cl(at*4))),L(1.4,2.0,io(cl(at*4))));k.jaw=at<.18?.1:1.05+.06*Math.sin(at*40);k.wing=at<.15?.05:1;look=V(D_AT.x-6,at<.18?1:4.2,D_AT.z+4.5);k.k=120;k.c=16}
      else if(act==='snarl'){k.h.set(.45*Math.sin(at*7),3.9,2.4);k.jaw=.5;k.wing=.45}
      else if(act==='biteReady'){k.h.set(-.25,4.9,.75);k.jaw=.25+.5*u;k.wing=.6;k.k=80}
      else if(act==='bite'){const l=loc(tgt);k.h.copy(l).add(V(0,.35,-1.25));k.k=at<.2?900:300;k.c=at<.2?38:26;k.jaw=at<.15?1.15:.04;k.wing=.75;look=at<.1?aim:tgt}
      else if(act==='inhale'){k.h.set(0,4.95,.9);k.jaw=.22;k.wing=.7;glow=u;k.k=45;if(fx)fx.suck(mouth.getWorldPosition(A))}
      else if(act==='fire'){k.h.set(0,3.35,2.5);k.k=170;k.c=20;k.jaw=1;k.wing=.55+.1*Math.sin(at*20);glow=1;look=tgt.clone().add(V(0,.05*Math.sin(at*9),.35*Math.sin(at*4)));if(at>.16&&dt>0){mouth.getWorldPosition(A);const d=look.clone().sub(A).normalize();fx.fire(A,d,Math.ceil(dt*520))}}
      else if(act==='clawUp'||act==='swipe'){k.h.set(-.4,4.6,1.5);k.jaw=.6;k.wing=.6}
      else if(act==='claw'){k.h.set(.7,3.6,2.5);k.jaw=.9;k.wing=.8;k.k=200;k.c=20}
      else if(act==='reel'){k.h.set(.8*Math.sin(at*5),L(3.3,4.5,cl(u*1.3)),L(1.1,2,u));k.k=40;k.c=6;k.jaw=.7*(1-u*.6);lid=u<.6?.15:1;k.wing=.5}
      else if(act==='bound'){k.h.set(.5*Math.sin(at*9),3.3+.35*Math.sin(at*7),1.9);k.k=90;k.jaw=.65+.2*Math.sin(at*13);k.wing=.35+.3*Math.abs(Math.sin(at*8));lid=.6;look=mouth.getWorldPosition(V()).add(V(-1,1.2,1))}
      else if(act==='die'){const a=cl(at/.9);k.h.set(1.2*a,at<.25?4.6:.62,at<.25?1.2:3.3);k.k=at<.25?60:46;k.c=at<.25?6:10;k.jaw=.45;k.wing=at<.3?.9:.62;drop=io(cl((at-.2)/.7));lid=.06;look=g.localToWorld(V(3.4,.1,5.6))}
      // springs: the head is thrown at where it wants to be, so it overshoots and settles
      const n=Math.max(1,Math.ceil(dt/.008)),h=dt/n;for(let i=0;i<n;i++){A.copy(k.h).sub(H).multiplyScalar(k.k).addScaledVector(Hv,-k.c);Hv.addScaledVector(A,h);H.addScaledVector(Hv,h);st.rv+=(-st.recoil*90-st.rv*11)*h;st.recoil+=st.rv*h}if(H.y<.5){H.y=.5;Hv.y=Math.abs(Hv.y)*.2}
      const e=1-Math.exp(-dt*22);st.jaw+=(k.jaw-st.jaw)*e;st.wing+=(k.wing-st.wing)*(1-Math.exp(-dt*(act==='roar'?9:7)));st.glow+=(glow-st.glow)*(1-Math.exp(-dt*8));st.drop+=(drop-st.drop)*e;st.lid+=(lid-st.lid)*e;U.hit.value*=Math.exp(-dt*13);lookP.lerp(look,1-Math.exp(-dt*(act==='bite'||act==='fire'?26:9)));
      rise+=dt;const rk=cl(rise/.85),rb=rk>=1?1:1+2.2*Math.pow(rk-1,3)+1.2*Math.pow(rk-1,2);g.scale.setScalar(.25+.75*rb);g.position.set(D_AT.x,L(-1.5,0,cl(rb)),D_AT.z);A.copy(aim).sub(D_AT);g.rotation.y=yaw0+cl((Math.atan2(A.x,A.z)-yaw0)*.5,-.25,.25)*0+(act==='claw'?-.18*Math.sin(cl(u)*3.14):0);
      if(cutV){cut+=cutV*dt;U.cut.value=cl(cut);if(fx&&cut<1)for(let i=0;i<9;i++){const q=fr[Math.random()*N|0];A.copy(q.p).add(V((Math.random()-.5)*1.6,Math.random()*1.2,(Math.random()-.5)*1.6));fx.emit(g.localToWorld(A),V((Math.random()-.5)*.8,1.4+Math.random()*2.4,(Math.random()-.5)*.8),Math.random()<.5?'ember':'gold',.14,.02,1+Math.random()*1.1,{g:-.8,drag:.6})}if(cut>=1.05){g.visible=false;cutV=0}}
      g.updateMatrixWorld(true);inv.copy(g.matrixWorld).invert();
      // the curve
      const br=1+.022*S1+(act==='inhale'?.09*u:0),dp=st.drop,rc=st.recoil;PTS[4].set(0,1.25-dp*.45,-1.5+rc*.25);PTS[5].set(0,1.85-dp*.95+S1*.03,.15+rc*.6);PTS[0].set(3.1+.35*Math.sin(now*1.3),.22+.25*Math.max(0,Math.sin(now*1.3)),2.3+.3*Math.cos(now*.9));PTS[1].x=3.7+.12*Math.sin(now*1.3-.7);
      f.copy(loc(lookP)).sub(H).normalize();if(f.z<.05){f.z=.05;f.normalize()}
      const chest=PTS[5];PTS[8].copy(H).addScaledVector(f,-.42);PTS[7].copy(H).addScaledVector(f,-1.15).add(V(0,dp>.5?-.05:.12-.25*cl((2.4-H.y)*.4),0));PTS[6].copy(chest).lerp(PTS[7],.42).add(V(0,-.2,.75*(1-dp)));if(dp>.3)PTS[7].y=Math.max(.45,PTS[7].y);
      for(let i=0;i<N;i++)curve.getPoint(i/(N-1),fr[i].p);
      const h0=22;for(const dirn of[1,-1]){D.set(1,0,0);for(let i=h0;i>=0&&i<N;i+=dirn){const a=fr[Math.max(0,i-1)].p,b=fr[Math.min(N-1,i+1)].p;A.copy(b).sub(a).normalize();D.addScaledVector(A,-D.dot(A)).normalize();fr[i].x.copy(D);fr[i].y.crossVectors(A,D).normalize()}}
      for(let i=0;i<N;i++){const t=i/(N-1),w=rad(t)*(i>18&&i<32?br:1),q=fr[i];for(let j=0;j<M;j++){const a=j/M*6.283,s=Math.sin(a)*w,c=Math.cos(a)*w*(Math.cos(a)<0?.92:1.02);const o=(i*M+j)*3;pos[o]=q.p.x+q.x.x*s+q.y.x*c;pos[o+1]=Math.max(.02,q.p.y+q.x.y*s+q.y.y*c);pos[o+2]=q.p.z+q.x.z*s+q.y.z*c}}
      for(let k=0;k<ix.length;k++){const a=ix[k]*3;big[k*3]=pos[a];big[k*3+1]=pos[a+1];big[k*3+2]=pos[a+2]}geo.attributes.position.needsUpdate=true;
      for(let i=0;i<N-8;i++){const j=i+4,q=fr[j],w=rad(j/(N-1)),s=(.2+w*.42)*(i%2?1:.72);A.copy(fr[Math.min(N-1,j+1)].p).sub(fr[j-1].p).normalize();m4.makeBasis(D.crossVectors(q.y,A),q.y,A);O.quaternion.setFromRotationMatrix(m4);O.position.copy(q.p).addScaledVector(q.y,w*.93);O.scale.setScalar(s);O.updateMatrix();spikes.setMatrixAt(i,O.matrix)}spikes.instanceMatrix.needsUpdate=true;
      // head
      head.position.copy(H);m4.lookAt(A.copy(H).add(f),H,UP);head.quaternion.setFromRotationMatrix(m4);if(dp>.02)head.rotateZ(-.5*dp);if(act==='bound')head.rotateZ(.3*Math.sin(at*11));jaw.rotation.x=st.jaw*.72;for(const e of eyes)e.scale.set(1,Math.max(.08,st.lid),1);throat.visible=st.glow>.03;throat.scale.setScalar(.4+st.glow*(1+.2*Math.sin(now*40)));
      // legs
      for(const l of legs){let p=l.home;if(l.s>0){if(act==='clawUp')p=V(1.9,3.0,.9).lerp(l.home,1-io(cl(at*3.4)));else if(act==='claw'){const a=cl(at/.2);p=a<1?V(L(1.9,.1,a),L(3.0,1.0,a)+.2*Math.sin(a*3),L(.9,3.5,Math.sin(a*1.57))):V(.1,1,3.5).lerp(l.home,io(cl((at-.24)/.2)))}else if(act==='swipe'){const a=u;p=a<.5?l.home.clone().lerp(V(1.4,1.7,1.7),io(a*2)):V(1.4,1.7,1.7).lerp(l.home,Math.pow(a*2-1,3))}}
        l.at.lerp(p,1-Math.exp(-dt*45));const sh=A.set(l.sh.x,l.sh.y-dp*.95,l.sh.z+rc*.6).clone(),an=l.at.clone().add(V(0,.32,-.12));l.el.copy(sh).add(an).multiplyScalar(.5).add(V(l.s*(.28+dp*.5),.08,-.5));link(l.up,sh,l.el,1.15);link(l.lo,l.el,an,1.05);l.f.position.copy(l.at);l.f.rotation.set(l.at.y>.3?-.5*cl(l.at.y):0,l.s*.12,0)}
      hips.forEach((m,i)=>{m.position.y=1.05-dp*.4});
      // wings
      const wo=io(cl(st.wing)),flap=(act==='roar'?Math.sin(at*9)*.16:Math.sin(now*1.7)*.03)-dp*.75;
      for(const w of wings){const pt=n=>{const a=FOLD[n],b=OPEN[n];A.set(L(a[0],b[0],wo)-.6,L(a[1],b[1],wo)-2.4,L(a[2],b[2],wo));const c=Math.cos(flap),s=Math.sin(flap);return V((A.x*c-A.y*s+.6)*w.s,Math.max(.12,A.x*s+A.y*c+2.4-dp*.7),A.z+rc*.5)};const Sh=V(.55*w.s,2.45-dp*.85,-.1+rc*.5),E=pt('E'),Wr=pt('W'),F1=pt('F1'),F2=pt('F2'),F3=pt('F3'),Bk=V(.45*w.s,1.95-dp*.6,-1.55);
        link(w.b.a,Sh,E,-1);link(w.b.b,E,Wr,-1);link(w.b.c,Wr,F1,-1);link(w.b.d,Wr,F2,-1);link(w.b.e,Wr,F3,-1);w.cw.position.copy(Wr).add(V(0,.14,.12));w.cw.rotation.set(.8,0,-w.s*.3);
        let o=0;const P2=[...Array(GN*GN)].map(()=>V()),pan=(a0,a1,b0,b1,sc)=>{for(let i=0;i<GN;i++)for(let j=0;j<GN;j++){const u=i/(GN-1),v=j/(GN-1),q=u*(1-sc*Math.sin(v*3.1416));A.copy(a0).lerp(a1,q);B.copy(b0).lerp(b1,q);P2[i*GN+j].copy(A).lerp(B,v).z-=Math.sin(v*3.14)*Math.sin(u*3.14)*.14}for(let i=0;i<GN-1;i++)for(let j=0;j<GN-1;j++){const a=P2[i*GN+j],b=P2[i*GN+j+1],c=P2[i*GN+GN+j],d=P2[i*GN+GN+j+1];for(const x of[a,c,b,b,c,d]){x.toArray(w.p,o);o+=3}}};
        pan(Wr,F1,Wr,F2,.2);pan(Wr,F2,Wr,F3,.2);pan(Wr,F3,E,Bk,.16);pan(E,Wr,Sh,Sh,0);w.m.geometry.attributes.position.needsUpdate=true}
      g.updateMatrixWorld(true)}
  };
  return dr}
