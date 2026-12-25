/* The jade cobra that sleeps under the gold and takes turns with the dragon. One long skin follows a line of rings:
   the first part is the tail, free to whip or wrap, then two coils, then the neck, whose hood is only the skin made wide. */
import * as T from 'three';
import { pourer, sph, heap } from './world.js';
import { V, cl, L, io, rr, burnKit, spring, loft } from './monster.js';
const N=124,M=14,TAIL=50,COIL=86,UP=V(0,1,0),TAU=6.2832;
// the whole skin on one sheet: scales, gold diamonds down the back, pale bands on the belly, two eye marks on the hood
function hide(){const e=document.createElement('canvas');e.width=256;e.height=2048;const x=e.getContext('2d'),C=new T.Color,G=['#1f8a63','#27a072','#1a7457','#2fae7c'];x.fillStyle='#0c3b34';x.fillRect(0,0,256,2048);
  for(let r=0;r<171;r++)for(let i=0;i<17;i++){const X=(i+(r%2)*.5)*16,Y=r*12+6,u=X/256,d=Math.min(u,1-u),v=(Y/2048*30)%1,k=d/.15+Math.abs(v-.5)*2.1;let c=G[(i*7+r*3)%4];if(d<.17&&k<.72)c='#0f4a44';else if(d<.2&&k<1.12)c='#f0b43c';else if(d>.3)c='#6fbf7a';C.set(c);x.fillStyle=C.getStyle();x.beginPath();x.moveTo(X,Y-9);x.lineTo(X+8,Y);x.lineTo(X,Y+9);x.lineTo(X-8,Y);x.fill();x.fillStyle='#ffffff26';x.beginPath();x.moveTo(X,Y-8);x.lineTo(X+6,Y-1);x.lineTo(X-6,Y-1);x.fill()}
  for(let r=0;r<86;r++){const Y=r*24;x.fillStyle=r%2?'#f2d795':'#e6c277';x.beginPath();x.roundRect(90,Y+1,76,21,6);x.fill();x.fillStyle='#a8772f';x.fillRect(94,Y+20,68,3)}
  for(const s of[-1,1]){const X=128+s*31,Y=2048*.108;x.save();x.translate(X,Y);x.rotate(s*.25);for(const[c,a,b]of[['#0c3b34',19,54],['#ffc24a',15,46],['#0c2430',11,37],['#57f0b0',5,20]]){x.fillStyle=c;x.beginPath();x.ellipse(0,0,a,b,0,0,7);x.fill()}x.restore()}
  const t=new T.CanvasTexture(e);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.anisotropy=8;return t}
export function makeSnake(S,fx,room){
  const g=new T.Group;S.add(g);g.position.copy(room.at);g.rotation.y=room.yaw;g.visible=false;const{U,burn}=burnKit('vec3(1.6,4.,.7)','vec3(.6,1.,.5)*.22');
  const skin=burn(new T.MeshStandardMaterial({map:hide(),flatShading:true,roughness:.4,metalness:.12,side:T.DoubleSide})),part=burn(new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.42,metalness:.12})),gold=burn(new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.3,metalness:.75,emissive:'#6b3500',emissiveIntensity:.4})),eyeM=burn(new T.MeshBasicMaterial({color:new T.Color(2.3,.95,.08)})),dark=burn(new T.MeshBasicMaterial({color:'#160a10'})),redM=burn(new T.MeshBasicMaterial({color:'#e2415a'}));
  const pos=new Float32Array(N*(M+1)*3),uv=[],ix=[];for(let i=0;i<N;i++)for(let j=0;j<=M;j++){uv.push(j/M,i/(N-1));if(i<N-1&&j<M){const a=i*(M+1)+j,b=a+M+1;ix.push(a,b,a+1,a+1,b,b+1)}}
  const geo=new T.BufferGeometry;geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('normal',new T.BufferAttribute(new Float32Array(pos.length).fill(.577),3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);g.add(new T.Mesh(geo,skin));
  /* head */
  const head=new T.Group,jaw=new T.Group;g.add(head);head.scale.setScalar(1.28);
  loft([[-.55,.3,.26,.26],[-.25,.52,.36,.26],[.1,.6,.4,.24],[.45,.5,.33,.19],[.85,.36,.23,.15],[1.15,.27,.17,.13],[1.3,.15,.08,.08]],head,(u,i)=>u>.8?'#176a52':u>.3?(i%2?'#2aa676':'#1f8a63'):u<-.4?'#0f4a44':'#5fc58c',part);
  jaw.position.set(0,-.17,-.02);head.add(jaw);loft([[-.12,.44,.02,.18],[.35,.44,.02,.18],[.8,.29,.02,.14],[1.12,.17,.02,.08]],jaw,u=>u>.3?'#c2455c':u<-.3?'#f2d795':'#5fc58c',part);
  const fangs=[];{const q=pourer(),p=(a,m,...b)=>q.put(a,m,...b);for(const s of[-1,1]){p(new T.BoxGeometry(.3,.1,.5),part,'#12574a',s*.36,.35,.36,.2,s*-.35,s*-.4);p(sph(.035,6),dark,'#fff',s*.1,.1,1.24);for(let i=0;i<4;i++)p(new T.ConeGeometry(.09-.01*i,.34-.04*i,4),gold,'#ffc24a',s*(.16+.13*i),.4-.07*i,-.28-.05*i,-.9,0,-s*(.25+.2*i))}p(new T.ConeGeometry(.12,.52,4),gold,'#ffd36b',0,.46,-.26,-.8);p(new T.OctahedronGeometry(.1),gold,'#ff5a5a',0,.42,.12,0,0,0,[.8,.6,1.4]);q.pour(head);
    for(const s of[-1,1]){const f=new T.Group;f.position.set(s*.2,-.08,.92);head.add(f);const k=pourer();k.put(new T.ConeGeometry(.055,.5,6),part,'#fff6de',0,-.24,.02,Math.PI+.12);k.pour(f);fangs.push(f)}}
  const eyes=[-1,1].map(s=>{const e=new T.Group;e.position.set(s*.47,.17,.44);e.rotation.set(-.08,s*1.0,0,'YXZ');const b=new T.Mesh(sph(.13,12),eyeM);b.scale.set(1.15,.9,.4);const p=new T.Mesh(sph(.06,8),dark);p.scale.set(.42,1.75,.6);p.position.z=.052;p.renderOrder=1;e.add(b,p);head.add(e);return e});
  const tongue=new T.Group;tongue.position.set(0,-.13,1.12);head.add(tongue);{const a=new T.Mesh(new T.BoxGeometry(.06,.02,.6).translate(0,0,.3),redM);tongue.add(a);for(const s of[-1,1]){const b=new T.Mesh(new T.BoxGeometry(.035,.02,.28).translate(0,0,.13),redM);b.position.z=.58;b.rotation.y=s*.42;tongue.add(b)}}
  const mouth=new T.Object3D;mouth.position.set(0,-.12,1.15);head.add(mouth);
  g.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.frustumCulled=false}});

  /* state */
  const at0=room.home[0],H=V(0,4,1),Hv=V(),want=V(),aim=at0.clone(),tgt=V(),lookP=at0.clone(),inv=new T.Matrix4,m4=new T.Matrix4,A=V(),B=V(),X=V(),Y=V(),f=V(0,0,1),R=[...Array(N)].map(()=>V()),Tl=[...Array(TAIL)].map(()=>V()),PT=[...Array(6)].map(()=>V()),neck=new T.CatmullRomCurve3(PT,false,'catmullrom',.5),st={jaw:0,hood:.3,up:1,lid:1,drop:0};let act='idle',at=0,dur=1e9,rise=9,cut=0,cutV=0,fresh=true;
  const loc=p=>p.clone().applyMatrix4(inv),cy=Math.cos(room.yaw),sy=Math.sin(room.yaw),floor=(x,z)=>Math.max(0,heap(room.at.x+x*cy+z*sy,room.at.z-x*sy+z*cy));
  const thick=i=>i<62?.035+.475*Math.pow(i/62,.8):i<COIL?.51:L(.51,.34,io(cl((i-COIL)/(N-COIL-6)))),flare=i=>{const k=(i-(N-29))/26;return k<=0||k>=1?0:Math.pow(Math.sin(Math.pow(k,1.25)*3.1416),1.2)};
  // where a ring lies while the snake is coiled up
  const rest=(i,now,out)=>{const c=i/COIL,a=-3.35-(1-c)*1.95*TAU+.05*Math.sin(now*1.3-i*.12),r=L(2.45,.62,Math.pow(c,.85))+.07*Math.sin(now*1.6-i*.22),x=Math.sin(a)*r,z=Math.cos(a)*r-.55;return out.set(x,floor(x,z)+thick(i)*.8+c*c*.42-st.drop*c*.3,z)};
  const o={g,kind:'snake',boss:'งูเห่าหยก',hue:'#c8f04a',get gone(){return !g.visible},act(n,d=1,p=null){act=n;at=0;dur=d;if(p)tgt.copy(p)},aim(p){aim.copy(p);aim.y+=.9},
    head:()=>head.localToWorld(V(0,.1,.4)),chest:()=>{const p=R[N-22];return g.localToWorld(V(p.x,Math.max(.8,p.y),p.z+.45))},
    hurt(p){U.hit.value=Math.max(U.hit.value,.4+p*.6);Hv.add(V(rr(3)*p,1+2*p,-5-6*p))},
    rise(){g.visible=true;rise=0;cut=cutV=0;U.cut.value=0;act='idle';at=0;dur=1e9;st.drop=0;H.set(0,-.3,-.6);Hv.set(0,9,2);fresh=true},die(){act='die';at=0;dur=1e9},dissolve(d){cutV=1/d},
    update(dt,now){if(!g.visible)return;at+=dt;if(at>dur&&act!=='die'){act='idle';at=0;dur=1e9}rise+=dt;U.hit.value*=Math.exp(-dt*12);const u=Math.min(1,at/dur);
      if(cutV){cut+=cutV*dt;U.cut.value=cl(cut);if(cut<1&&dt>0)for(let i=0;i<9;i++){A.copy(R[Math.random()*N|0]).add(V(rr(.5),rr(.5),rr(.5)));fx.emit(g.localToWorld(A),V(rr(.4),1.2+Math.random()*2.2,rr(.4)),i%3?'venom':'gold',.14,.02,1+Math.random(),{g:-.8,drag:.6})}if(cut>=1.05){g.visible=false;cutV=0;return}}
      g.updateMatrixWorld(true);inv.copy(g.matrixWorld).invert();
      let k=48,c=10,jw=.05,hd=.42+.08*Math.sin(now*1.7),up=1,lid=1,drop=0,look=aim;const sw=Math.sin(now*1.15);want.set(.75*sw,4.35+.16*Math.sin(now*2.3),1.15+.2*Math.cos(now*1.15));
      if(act==='roar'){const a=io(cl(at*3.5));want.set(.12*Math.sin(at*34),L(3.4,5.3,a),L(.6,1.5,a));k=120;c=15;jw=at<.16?.1:1.1+.05*Math.sin(at*44);hd=at<.12?.1:1.12}
      else if(act==='snarl'){want.set(1.0*Math.sin(at*8),4.2,1.7);hd=.95;jw=.45}
      else if(act==='swipe'){const a=Math.sin(u*3.1416);want.set(.3,4.4-1.2*a,1.2+1.9*a);k=140;c=17;jw=.8*a;hd=.8}
      else if(act==='biteReady'){want.set(.35*Math.sin(at*16)*(1-u),4.75,-.05-.35*u);k=85;c=13;jw=.2+.55*u;hd=1}
      else if(act==='bite'||act==='claw'){const l=loc(act==='bite'?tgt:aim),out=act==='bite'?at<.34:at<.2;if(out){want.copy(l).add(V(0,.3,-1.3));k=at<.17?1000:320;c=at<.17?40:28;up=0}else{want.set(0,3.9,1.3);k=70;c=13}jw=at<.13?1.25:.05;hd=out?.35:.8;look=act==='bite'&&at>.09?tgt:aim}
      else if(act==='clawUp'){want.set(-.3,4.9,.2);jw=.6;hd=1}
      else if(act==='inhale'){want.set(.1*Math.sin(at*30)*u,4.9,.3);jw=.15;hd=.7+.45*u;if(dt>0&&Math.random()<.8){A.set(rr(1),rr(1),rr(1));fx.emit(mouth.getWorldPosition(B).add(A),A.multiplyScalar(-2.2),'venom',.13,.02,.42)}}
      else if(act==='spray'){want.set(.1,3.9,2.1);k=170;c=20;jw=1.05;hd=1.1;look=X.copy(tgt).add(V(0,.05*Math.sin(at*9),.5*Math.sin(at*4))).clone();if(at>.14&&dt>0){mouth.getWorldPosition(A);fx.venom(A,look.clone().sub(A).normalize(),Math.ceil(dt*430))}}
      else if(act==='squeeze'){const l=loc(tgt);want.set(l.x*.45+.3*Math.sin(at*5),4.0,l.z*.45);hd=1;jw=.35+.2*Math.sin(at*7);look=tgt}
      else if(act==='whipUp'){want.set(-.5,4.0,.4);hd=.8;jw=.3}else if(act==='whip'){want.set(.6,4.3,.5);hd=.9;jw=.6}
      else if(act==='reel'){want.set(1.1*Math.sin(at*6)*(1-u),L(3.4,4.4,u),L(-.2,1,u));k=42;c=6;jw=.8*(1-u*.6);lid=u<.6?.15:1;hd=.2+.3*u}
      else if(act==='bound'){want.set(1.0*Math.sin(at*10),3.6+.45*Math.sin(at*8),.9);k=90;jw=.7+.25*Math.sin(at*14);hd=.6+.45*Math.sin(at*9);lid=.6}
      else if(act==='die'){const a=cl(at/.8);if(at<.28)want.set(0,5.2,.6);else want.set(1.5*a,floor(1.5,3.0)+.42,3.0);k=at<.28?70:44;c=at<.28?7:9;up=at<.35?1:0;jw=.55;hd=.12;lid=.06;drop=io(cl((at-.25)/.7));look=A.copy(H).add(V(.8,-.05,2)).applyMatrix4(g.matrixWorld).clone()}
      if(up){want.y+=.6;want.z-=.3}
      spring(H,Hv,want,k,c,dt);const lo=floor(H.x,H.z)+.36;if(rise>.5&&H.y<lo){H.y=lo;Hv.y=Math.abs(Hv.y)*.2}
      const e=q=>1-Math.exp(-dt*q);st.jaw+=(jw-st.jaw)*e(24);st.hood+=(hd-st.hood)*e(act==='roar'?16:9);st.up+=(up-st.up)*e(20);st.lid+=(lid-st.lid)*e(20);st.drop+=(drop-st.drop)*e(12);lookP.lerp(look,e(act==='bite'||act==='spray'||act==='claw'?26:9));
      f.copy(loc(lookP)).sub(H).normalize();if(f.z<.08){f.z=.08;f.normalize()}f.y=Math.max(f.y,-.75);f.normalize();
      /* the line it follows */
      for(let i=0;i<=COIL;i++)rest(i,now,R[i]);
      if(act==='whipUp'||act==='whip'||act==='squeeze'){const base=B.copy(R[TAIL]).clone(),l=loc(tgt),ph=act==='whip'?L(1.25,-1.2,io(cl(at/.46))):1.25;for(let i=0;i<TAIL;i++){const q=1-i/TAIL,b=io(cl(q*2.2));if(act==='squeeze'){const s=.34;if(q<s){const w=q/s;X.copy(base).lerp(Y.set(l.x+.7,0,l.z-.5),io(w));X.y=L(base.y,floor(X.x,X.z)+thick(i),cl(w*3));X.x+=Math.sin(w*6.3)*.5*(1-w)}else{const w=(q-s)/(1-s),a=2.2+w*2.5*TAU+at*1.3,r=L(1.5,.6,io(cl(at*2.1-w*.35)))-.05*Math.sin(at*13);X.set(l.x+Math.sin(a)*r,.16+w*1.2,l.z+Math.cos(a)*r)}}else{const a=ph+(act==='whip'?.75*q*q*Math.sin(cl(at/.5)*3.1416):0),r=act==='whip'?L(2.3,6.3,q):L(2.3,4.6,q);X.set(Math.sin(a)*r,act==='whip'?0:q*q*2.6+.3*Math.sin(at*20)*q,Math.cos(a)*r);X.y+=floor(X.x,X.z)+thick(i)+.12}R[i].lerp(X,b)}}
      for(let i=0;i<TAIL;i++){if(fresh)Tl[i].copy(R[i]);else Tl[i].lerp(R[i],e(act==='whip'?34:act==='squeeze'?13:9));R[i].copy(Tl[i])}fresh=false;
      if(act==='whip'&&at<.5&&dt>0){for(let i=0;i<9;i++)if(Math.random()<.55)fx.dust(g.localToWorld(A.copy(R[i*3])),1)}
      const nb=R[COIL];PT[0].copy(R[COIL-5]);PT[1].copy(nb);PT[5].copy(H).addScaledVector(f,-.5);PT[4].copy(H).addScaledVector(f,-1.35*(1-st.up)).add(V(0,-1.55*st.up+.12*(1-st.up),-.42*st.up));PT[2].set(L(nb.x,PT[4].x,.4),Math.min(nb.y+.6,L(nb.y,PT[4].y,.45)),L(nb.z,PT[4].z,.4));PT[3].copy(PT[2]).lerp(PT[4],.55);PT[3].z+=.12*st.up*(1-st.drop);if(st.drop>.2)for(const n of[2,3,4]){const p=PT[n];p.y=L(p.y,floor(p.x,p.z)+.42,cl(st.drop*1.2-.2))}
      for(let i=COIL+1;i<N;i++)neck.getPoint(.2+.8*(i-COIL)/(N-1-COIL),R[i]);
      for(let i=0;i<N;i++){const p=R[i],grow=io(cl((rise-(1-i/N)*.95)/.32)),n=io(cl((i-COIL+8)/14)),fl=flare(i)*st.hood,w=thick(i)*Math.max(.02,grow);A.copy(R[Math.min(N-1,i+1)]).sub(R[Math.max(0,i-1)]).normalize();Y.copy(UP).addScaledVector(f,-1.1*n);Y.addScaledVector(A,-Y.dot(A)).normalize();X.crossVectors(Y,A);const W=w*(1+3.5*fl),D=w*(1-.5*fl),dy=(1-grow)*-1.3;
        for(let j=0;j<=M;j++){const a=j/M*TAU,s=Math.sin(a),h=Math.cos(a)*D-fl*w*1.3*s*s+fl*w*.35,z=(i*(M+1)+j)*3;pos[z]=p.x+X.x*s*W+Y.x*h;pos[z+1]=p.y+X.y*s*W+Y.y*h+dy;pos[z+2]=p.z+X.z*s*W+Y.z*h}}
      geo.attributes.position.needsUpdate=true;
      head.position.copy(H);head.scale.setScalar(1.08*L(.4,1,cl(rise/.3)));m4.lookAt(A.copy(H).add(f),H,UP);head.quaternion.setFromRotationMatrix(m4);head.rotateZ(act==='bound'?.3*Math.sin(at*12):act==='squeeze'?.2*Math.sin(at*4):.1*sw-.5*st.drop);jaw.rotation.x=st.jaw*.85;for(const q of fangs)q.rotation.x=L(1.25,-.05,cl(st.jaw*2.2));for(const q of eyes)q.scale.y=Math.max(.08,Math.sin(now*.63)>.995?.1:st.lid);
      const fk=st.jaw>.7||act==='die'?0:Math.max(0,Math.sin(now*2.1))**6;tongue.visible=fk>.02;tongue.scale.set(1,1,Math.max(.01,fk));tongue.rotation.x=.25+.35*Math.sin(now*31);
      g.updateMatrixWorld(true)}};
  return o}
