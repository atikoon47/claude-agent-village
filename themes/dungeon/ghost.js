/* The haunted book: a big open book in the air, a ghost that grows out of its pages, and small books that flap around it. */
import * as T from 'three';
import { slab, cyl, sph, cone } from './world.js';
import { V, cl, L, io, rr, burnKit, spring, model, UPV } from './monster.js';
export function makeGhost(S,fx,room){
  const g=new T.Group;S.add(g);g.position.copy(room.at);g.rotation.y=room.yaw;g.visible=false;const{U,burn}=burnKit('vec3(.4,3.2,2.6)','vec3(.35,.8,.7)*.3');
  const wood=burn(new T.MeshLambertMaterial({vertexColors:true,flatShading:true})),metal=burn(new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.35,metalness:.8})),page=burn(new T.MeshLambertMaterial({color:'#f0e4c4',side:T.DoubleSide,emissive:'#2f6a5c',emissiveIntensity:.5}));
  // ghost cloth: bright at the edge, thin at the bottom
  const spook=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,uniforms:{hit:U.hit,cut:U.cut,k:{value:1},t:{value:0}},vertexShader:'attribute float a;varying vec3 n,v;varying float h;void main(){h=a;n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',fragmentShader:'varying vec3 n,v;varying float h;uniform float hit,k,t,cut;void main(){float f=pow(1.-abs(dot(normalize(n),v)),1.7);vec3 c=mix(vec3(.05,.34,.36),vec3(.5,2.3,1.9),f)+vec3(.05,.16,.15)*sin(h*22.-t*5.)*.5+vec3(1.,1.2,1.)*hit*.5;float al=smoothstep(0.,.3,h)*(.72+f*.28)*k*(1.-cut);gl_FragColor=vec4(c,al);}'}),dark=new T.MeshBasicMaterial({color:'#04161a'}),eye=new T.MeshBasicMaterial({color:new T.Color(3.4,3.0,1.1)});
  /* the book */
  const book=new T.Group;g.add(book);const half=s=>{const h=new T.Group;book.add(h);model(h,p=>{p(slab(1.5,.13,2.3,.04),wood,'#5b2348',s*.78,-.08,0);p(slab(1.36,.26,2.1,.05),wood,'#e6d6ae',s*.72,.1,0);for(const z of[-1,1]){p(slab(.34,.17,.34,.03),metal,'#e3b04a',s*1.4,-.08,z*1.0);}p(slab(.1,.16,2.34,.02),metal,'#e3b04a',s*.32,-.09,0);for(let i=0;i<6;i++)p(slab(.9-(i%3)*.16,.012,.06,.002),wood,'#7a5a68',s*.72,.235,-.75+i*.28)});return h},HL=half(1),HR=half(-1);model(book,p=>{p(cyl(.13,.13,2.36,8),wood,'#4a1a3a',0,-.1,0,1.57);p(new T.TorusGeometry(.36,.05,6,18),metal,'#e3b04a',0,-.2,0,1.57)});
  const PN=5,flips=[...Array(PN)].map((_,i)=>{const m=new T.Mesh(new T.PlaneGeometry(1.3,2.0,6,1).rotateX(-1.5708).translate(.65,0,0),page);m.o=i/PN;book.add(m);m.base=m.geometry.attributes.position.array.slice();return m});
  /* the ghost: rings along a curve from the pages to the hood */
  const N=20,M=16,geo=new T.BufferGeometry,pos=new Float32Array(N*M*3),al=new Float32Array(N*M),ix=[];for(let i=0;i<N;i++)for(let j=0;j<M;j++){al[i*M+j]=i/(N-1);if(i<N-1){const a=i*M+j,b=i*M+(j+1)%M;ix.push(a,a+M,b,b,a+M,b+M)}}geo.setIndex(ix);geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('a',new T.BufferAttribute(al,1));const body=new T.Mesh(geo,spook);body.frustumCulled=false;body.renderOrder=2;g.add(body);
  const RAD=[.25,.34,.46,.62,.82,1.0,1.06,.98,.8,.64,.66,.76,.8,.74,.56,.3,.05],rad=t=>{const x=t*(RAD.length-1),i=Math.min(RAD.length-2,x|0);return L(RAD[i],RAD[i+1],x-i)};
  const setA=(q)=>{q.setAttribute('a',new T.BufferAttribute(new Float32Array(q.attributes.position.count).fill(1),1));return q};
  const face=new T.Group;g.add(face);{const f=new T.Mesh(sph(.56,18),dark);f.scale.set(1,1.12,.55);f.position.z=.42;f.renderOrder=3;face.add(f)}
  const eyes=[-1,1].map(s=>{const e=new T.Mesh(sph(.13,12),eye);e.scale.set(1,1.35,.5);e.position.set(s*.22,.13,.7);e.rotation.z=s*-.45;e.renderOrder=4;face.add(e);return e});
  const jaw=(()=>{const sh=new T.Shape;sh.moveTo(-.32,.04);for(let i=0;i<=8;i++)sh.lineTo(-.32+i*.08,(i%2?-.02:.08));for(let i=8;i>=0;i--)sh.lineTo(-.32+i*.08,(i%2?-.05:-.15)-.06*Math.sin(i/8*3.14));const m=new T.Mesh(new T.ShapeGeometry(sh),eye);m.position.set(0,-.2,.735);m.renderOrder=4;face.add(m);return m})();
  const hands=[1,-1].map(s=>{const h=new T.Group;g.add(h);const mk=(q,x,y,z,rx=0,rz=0)=>{const m=new T.Mesh(setA(q),spook);m.position.set(x,y,z);m.rotation.set(rx,0,rz);m.renderOrder=3;h.add(m)};mk(sph(.27,12).scale(1,.6,1.05),0,0,0);for(let i=-1;i<2;i++){mk(new T.CapsuleGeometry(.085,.26,4,8).rotateX(1.35),i*.17,-.03,.32,.1);mk(cone(.07,.24,6).rotateX(1.9),i*.18,-.12,.58)}mk(new T.CapsuleGeometry(.08,.16,4,8),s*-.27,-.04,.08,1,s*.9);mk(new T.CylinderGeometry(.2,.42,.62,12,1,true).rotateX(-1.45),0,.02,-.4);return{h,s,p:V(s*1.5,2.5,.8),v:V(),to:V()}});
  /* the small books */
  const SB=['#a3423c','#3c6a8f','#c79a3e','#4d8a5a','#7a4a8f','#b8703a'].map((c,i)=>{const b=new T.Group,w=[-1,1].map(s=>{const q=new T.Group;model(q,p=>{p(slab(.36,.04,.52,.012),wood,c,s*.19,0,0);p(slab(.32,.06,.46,.01),wood,'#eadcb6',s*.17,.045,0)});b.add(q);return q});g.add(b);return{b,w,a:i/6*6.283,p:V(),dive:null}});
  g.traverse(o=>{if(o.isMesh)o.frustumCulled=false});body.castShadow=true;
  const H=V(0,3.4,.4),Hv=V(),BP=V(0,1.1,0),Bv=V(),inv=new T.Matrix4;let act='gone',at=0,dur=9,tgt=V(),aim=room.home[0].clone(),open=1,rise=9,cutV=0,jawK=.4,tall=1,shut=0;
  const loc=p=>p.clone().applyMatrix4(inv),A=V(),B=V(),C=V(),want=V(),bw=V();
  const o={g,get gone(){return !g.visible},act(n,d=1,p=null){act=n;at=0;dur=d;if(p)tgt.copy(p)},aim(p){aim.copy(p)},head:()=>g.localToWorld(V(H.x,H.y+.1,H.z+.5)),chest:()=>g.localToWorld(V(H.x*.6,2.1,H.z*.7+.5)),
    mouth:()=>g.localToWorld(V(H.x,H.y-.2,H.z+.9)),
    hurt(p){U.hit.value=Math.max(U.hit.value,.5+p*.7);Hv.add(V(rr(3*p),1.5*p,-4-6*p))},
    rise(){g.visible=true;rise=0;cutV=0;U.cut.value=0;act='idle';at=0;dur=1e9;shut=0;H.set(0,1.4,.2);BP.set(0,.2,0)},die(){act='die';at=0;dur=99},dissolve(d){cutV=1/d},
    dive(i,p,t=.55){const b=SB[i%6];b.dive={from:null,to:p.clone(),t:0,dur:t}},
    update(dt,now){if(!g.visible)return;at+=dt;if(at>dur&&act!=='die'){act='idle';at=0;dur=1e9}rise+=dt;const up=io(cl((rise-.35)/.8)),u=at/dur;spook.uniforms.t.value=now;g.updateMatrixWorld(true);inv.copy(g.matrixWorld).invert();
      const ta=loc(aim);let k=48,c=9,jw=.35+.1*Math.sin(now*2),op=1,bk=60,bc=11;want.set(.35*Math.sin(now*.9),3.35+.16*Math.sin(now*1.6),.55);bw.set(0,1.15+.12*Math.sin(now*1.6+1),0);hands[0].to.set(1.55,2.45+.18*Math.sin(now*1.7),1.0);hands[1].to.set(-1.55,2.45+.18*Math.sin(now*1.7+2),1.0);let pt=0;tall=1;
      if(act==='roar'){want.set(rr(.05),3.95,.7);jw=1.5;for(const h of hands)h.to.set(h.s*1.9,3.5,.7);tall=1.12}
      else if(act==='snarl'){jw=1;want.z=.95;for(const h of hands)h.to.set(h.s*1.3,2.9,1.4)}
      else if(act==='ready'){want.set(0,3.9,-.2);jw=.9;bw.set(0,1.7,-.4);for(const h of hands)h.to.set(h.s*1.8,3.4,-.2)}
      else if(act==='chomp'){const l=loc(tgt);k=300;c=26;bk=at<.2?700:220;bc=at<.2?36:22;bw.copy(l).add(V(0,1.0,-.35));want.copy(l).add(V(0,2.6,-1.4));op=at<.13?1.25:.04;jw=1.2;pt=1.15;for(const h of hands)h.to.copy(want).add(V(h.s*1.2,-.4,.4))}
      else if(act==='inhale'){want.set(0,3.8,-.1);jw=.2;for(const h of hands)h.to.set(h.s*(1.7-.9*u),2.2,.9);if(dt>0&&Math.random()<.8)fx.emit(g.localToWorld(V(rr(1.6),1.2+Math.random()*2,rr(1)+.6)),V(rr(1),1.5,rr(1)),'spook',.12,.02,.5,{soft:true})}
      else if(act==='storm'){want.set(.12*Math.sin(at*11),3.0,1.0);jw=1.5;k=120;c=16;pt=-.55;for(const h of hands)h.to.set(h.s*(1.25+.15*Math.sin(at*17+h.s)),2.2,1.7);if(at>.12&&dt>0){const m=g.localToWorld(A.copy(BP).add(V(0,.5,.3))).clone(),d=tgt.clone().sub(m).normalize();fx.paper(m,d,dt*44)}}
      else if(act==='reel'){want.set(.6*Math.sin(at*7),3.0+.4*u,-.3*(1-u));jw=1.1;k=36;c=5;for(const h of hands)h.to.set(h.s*.9,3.3,.8)}
      else if(act==='bound'){want.set(.4*Math.sin(at*11),2.9+.3*Math.sin(at*8),.4);jw=1.3;k=90;for(const h of hands)h.to.set(h.s*(1.1+.2*Math.sin(at*14)),2.3+.4*Math.sin(at*13+h.s),.9)}
      else if(act==='clawUp'){want.set(-.4,3.6,.3);jw=1;hands[0].to.set(2.3,4.2,.1)}
      else if(act==='claw'){const a=cl(at/.2),l=ta;want.set(.3,3.2,1.2);jw=1.5;hands[0].to.set(L(2.3,l.x-.9,a),L(4.2,.9,a),L(.1,l.z+.2,Math.sin(a*1.57)));}
      else if(act==='die'){const a=cl(at/.8);want.set(rr(.1)*(1-a),3.4+a*1.4,.2);jw=1.7;tall=1+a*.35;k=60;for(const h of hands)h.to.set(h.s*(1.6-a),3+a*2,.4);if(at>.75){spook.uniforms.k.value=cl(1-(at-.75)/.35);op=.02;bw.set(0,at<1.05?1.9:.16,.3);bk=at<1.05?60:300;bc=at<1.05?10:18}}
      if(act!=='die')spook.uniforms.k.value=up;for(const h of hands)h.h.visible=spook.uniforms.k.value>.04;face.visible=spook.uniforms.k.value>.25;
      want.y=L(1.3,want.y,up);bw.y=L(.15,bw.y,io(cl(rise/.5)));spring(H,Hv,want,k,c,dt);spring(BP,Bv,bw,bk,bc,dt);U.hit.value*=Math.exp(-dt*12);jawK+=(jw-jawK)*(1-Math.exp(-dt*18));open+=(op-open)*(1-Math.exp(-dt*(op<.2?40:9)));
      if(cutV){U.cut.value=cl(U.cut.value+cutV*dt);if(U.cut.value<1&&dt>0)for(let i=0;i<4;i++)fx.emit(g.localToWorld(V(rr(1.4),.2+Math.random()*.6,rr(1.2))),V(rr(.6),1.4+Math.random()*2,rr(.6)),'spook',.15,.02,1+Math.random(),{soft:true});if(U.cut.value>=1){g.visible=false;cutV=0}}
      // the book
      book.position.copy(BP);book.rotation.set(L(.32,0,cl(1-open))+pt,Math.sin(now*.7)*.08*open,Math.sin(now*1.1)*.05*open);const an=(1-cl(open,0,1.25))*1.5;HL.rotation.z=an-.12*open;HR.rotation.z=-an+.12*open;
      const fast=act==='storm'||act==='roar'?5:act==='die'?6:.9;flips.forEach((m,i)=>{const q=(now*fast*.35+m.o)%1,a=q*3.1416,b=m.geometry.attributes.position.array;m.visible=open>.6;if(!m.visible)return;for(let j=0;j<b.length;j+=3){const x=m.base[j],bend=a+Math.sin(a)*.55*(x/1.3)*(1-x/2.6);b[j]=Math.cos(bend)*x;b[j+1]=.26+Math.sin(bend)*x;b[j+2]=m.base[j+2]}m.geometry.attributes.position.needsUpdate=true;m.geometry.computeVertexNormals()});
      // the ghost's cloth
      A.copy(BP).add(V(0,.25,0));for(let i=0;i<N;i++){const t=i/(N-1),e=io(t);C.copy(A).lerp(H,e);C.y=L(A.y,H.y+.62*tall,t);C.x+=Math.sin(now*2.4-t*5)*.16*(1-t);C.z+=Math.cos(now*2-t*4)*.12*(1-t)+(t>.5?0:.0);const r=rad(t)*(1+.04*Math.sin(now*3-t*7))*(t<.4?.85+.35*Math.min(1,open):1);for(let j=0;j<M;j++){const q=j/M*6.283,w=r*(1+(t<.55?.09*Math.sin(j*3.1416/2+now*2+i*.5):0)),z=Math.cos(q)*w*.82;pos[(i*M+j)*3]=C.x+Math.sin(q)*w;pos[(i*M+j)*3+1]=C.y;pos[(i*M+j)*3+2]=C.z+(t>.6&&z>0?z*.55:z)}}geo.attributes.position.needsUpdate=true;geo.computeVertexNormals();
      face.position.copy(H);face.rotation.set(cl((H.y-1.4)*.09,-.2,.35),cl(Math.atan2(ta.x-H.x,ta.z-H.z),-.6,.6)*.7,0);jaw.scale.set(1,.25+jawK*1.5,1);const bl=Math.sin(now*.9)>.985?.1:1;for(const e of eyes)e.scale.y=1.35*(act==='reel'||act==='die'?.25:bl);
      for(const h of hands){spring(h.p,h.v,h.to,act==='claw'?500:70,act==='claw'?34:11,dt);h.h.position.copy(h.p);h.h.rotation.set(act==='claw'?.7:.35,h.s*-.25,h.s*.2);h.h.scale.setScalar(act==='clawUp'||act==='claw'?1.9:1.15)}
      // small books circle, and dive when told
      SB.forEach((b,i)=>{const a=b.a+now*.75,f=act==='die'?cl((at-.7)/.5):0;C.set(Math.cos(a)*2.35,2.0+.45*Math.sin(now*1.3+i*2),Math.sin(a)*1.9);C.y=L(.3,C.y,up);if(f)C.y=L(C.y,.06,f*f);let sp=11;if(b.dive){const d=b.dive;if(!d.from){d.from=b.p.clone();d.l=loc(d.to)}d.t+=dt/d.dur;const q=cl(d.t);if(q<.55){const e=q/.55;C.copy(d.from).lerp(d.l,e*e);C.y+=Math.sin(e*3.14)*1.1;sp=26}else{const e=io((q-.55)/.45);C.lerpVectors(d.l,C.clone(),e)}if(d.t>=1)b.dive=null;b.p.copy(C)}else b.p.lerp(C,1-Math.exp(-dt*8));b.b.position.copy(b.p);b.b.rotation.set(-.2,-a+(b.dive?1:0),0);const w=f?0:Math.sin(now*sp+i)*.75+.25;b.w[0].rotation.z=-w;b.w[1].rotation.z=w})
    }};
  return o}
