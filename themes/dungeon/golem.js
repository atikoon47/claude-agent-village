/* The forge golem: loose rocks held together by a glowing heart. When it dies they simply fall; when it wakes they fly back. */
import * as T from 'three';
import { slab, cyl, NOISE } from './world.js';
import { V, cl, L, io, rr, burnKit, spring, model, link, lump } from './monster.js';
export function makeGolem(S,fx,room){
  const g=new T.Group;S.add(g);g.position.copy(room.at);g.rotation.y=room.yaw;const{U,burn}=burnKit('vec3(5.,1.6,.3)','vec3(1.,.5,.2)*.3'),K={heat:{value:.0},t:{value:0}};
  // cracks that glow, and glow more the more it has been hit
  const rm=new T.MeshLambertMaterial({vertexColors:true,flatShading:true});rm.onBeforeCompile=s=>{Object.assign(s.uniforms,K);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vO;uniform float heat,t;').replace('#include <opaque_fragment>','float cr=abs(ns(vO*2.1+3.)-.5);float cw=.012+heat*.03;outgoingLight+=vec3(4.2,1.1,.15)*smoothstep(cw,cw*.2,cr)*(.25+heat*1.1)*(.8+.2*sin(t*5.+vO.y*4.));\n#include <opaque_fragment>')};
  const rock=burn(rm),lit=new T.MeshBasicMaterial({vertexColors:true}),metal=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.4,metalness:.75}),heartM=new T.MeshBasicMaterial({color:new T.Color(4,1.4,.25)}),C1='#7f7280',C2='#6a5f6f',C3='#938492',MO='#5d7a4a';
  const parts=[],part=(f,o={})=>{const m=model(g,f);const p={m,to:new T.Matrix4,pos:V(),q:new T.Quaternion,s:V(1,1,1),fp:V(),fq:new T.Quaternion,v:V(),w:V(),d:parts.length*.045,r:o.r||.35};parts.push(p);return p};
  const pelvis=part(p=>p(lump(.62,1),rock,C2,0,0,0,0,0,0,[1.15,.75,.95]),{r:.4});
  const torso=part(p=>{p(lump(1.12,2,.24,2),rock,C1,0,.55,0,0,0,0,[1.22,.95,.92]);p(lump(.62,3),rock,C3,-.72,1.05,-.1);p(lump(.62,4),rock,C3,.72,1.05,-.1);p(lump(.5,5),rock,MO,-.35,1.38,-.25,0,0,0,[1.2,.4,1]);p(lump(.36,6),rock,MO,.75,1.52,-.15,0,0,0,[1.2,.45,1]);p(new T.TorusGeometry(.4,.09,6,14),metal,'#c98a3a',0,.55,.93,-.08);for(let i=0;i<6;i++){const a=i/6*6.283;p(slab(.14,.14,.12,.02),metal,'#8d93a8',Math.cos(a)*.4,.55+Math.sin(a)*.4,1.02,0,0,a)}},{r:.9});
  const heart=new T.Mesh(new T.IcosahedronGeometry(.31,1),heartM);torso.m.add(heart);heart.position.set(0,.55,.88);
  const head=part(p=>{p(lump(.52,7),rock,C3,0,.1,0,0,0,0,[1,.86,.95]);p(slab(.82,.2,.3,.05),rock,C2,0,.24,.33,.15);p(lump(.38,8),rock,C2,0,-.22,.2,0,0,0,[1,.5,.8]);for(const s of[-1,1])p(slab(.2,.1,.06,.02),lit,'#ffb43a',s*.19,.09,.47,0,s*.2,s*.22);p(lump(.3,9),rock,MO,.05,.48,-.05,0,0,0,[1.1,.45,1])},{r:.4});
  const arm=s=>({s,sh:part(p=>p(lump(.44,10+s),rock,C1),{r:.4}),up:part(p=>p(lump(.36,12+s,.2).translate(0,-.5,0).scale(.8,1,.8),rock,C2),{r:.3}),lo:part(p=>{p(lump(.46,14+s,.2).translate(0,-.45,0).scale(.95,1.05,.95),rock,C1);p(cyl(.42,.46,.16,9),metal,'#8d7a68',0,-.62,0)},{r:.35}),fist:part(p=>{p(lump(.6,16+s,.2),rock,C3,0,0,0,0,0,0,[1.05,.9,1.1]);for(let i=-1;i<2;i++)p(slab(.3,.26,.26,.07),rock,C2,i*.32,.06,.5)},{r:.5}),p:V(s*1.7,.5,.9),v:V(),to:V()}),arms=[arm(1),arm(-1)];
  const legs=[1,-1].map(s=>({s,up:part(p=>p(lump(.42,20+s,.2).translate(0,-.35,0),rock,C2),{r:.3}),f:part(p=>{p(lump(.46,22+s,.2),rock,C1,0,.26,0,0,0,0,[1,.8,1.15]);p(slab(.7,.2,.9,.07),rock,C2,0,.1,.08)},{r:.25})}));
  heart.castShadow=false;
  // a heap to start from
  parts.forEach((p,i)=>{const a=i*2.4,q=.35+.16*i;p.fp.set(Math.cos(a)*q*.55,p.r*.62+(i<6?.28:0),Math.sin(a)*q*.5);p.fq.setFromEuler(new T.Euler(i,i*2,i*3))});
  let act='rubble',at=0,dur=1e9,tgt=V(),aim=room.home[0].clone(),alive=false,wake=0,mode='rubble',heat=.1;const B=V(0,1.75,0),Bv=V(),lean=V(),lv=V(),want=V(),wl=V(),inv=new T.Matrix4,E=V(),A=V(),m4=new T.Matrix4,qt=new T.Quaternion,eu=new T.Euler;let boulder=null;
  const place=(p,x,y,z,rx=0,ry=0,rz=0)=>{p.pos.set(x,y,z);p.q.setFromEuler(eu.set(rx,ry,rz,'YXZ'))},linkP=(p,a,b,len)=>{link(p.m,a,b,len);p.pos.copy(p.m.position);p.q.copy(p.m.quaternion);p.s.copy(p.m.scale)};
  const loc=p=>p.clone().applyMatrix4(inv);
  const o={g,get gone(){return !alive},heat(v){heat=v},act(n,d=1,p=null){act=n;at=0;dur=d;if(p)tgt.copy(p)},aim(p){aim.copy(p)},head:()=>head.m.localToWorld(V(0,.2,.3)),chest:()=>torso.m.localToWorld(V(0,.5,1.0)),hand:()=>arms[0].fist.m.getWorldPosition(V()),
    hurt(p){U.hit.value=Math.max(U.hit.value,.5+p*.7);lv.add(V(rr(2)*p,0,-1.5-3.5*p));Bv.y-=1.5*p;if(p>.4)fx.chips(this.chest(),3+p*4|0,'#7f7280')},
    rise(){alive=true;mode='wake';wake=0;act='idle';at=0;dur=1e9;heat=.15;U.cut.value=0;for(let i=0;i<14;i++)fx.emit(g.localToWorld(V(rr(1),.3,rr(1))),V(rr(1),2+Math.random()*2,rr(1)),'ember',.14,.02,.9)},
    die(){act='bound';at=0;dur=99;mode='dying';wake=0},
    dissolve(){},sleep(){this.die()},
    update(dt,now){K.t.value=now;U.hit.value*=Math.exp(-dt*12);K.heat.value+=((alive?heat:.02)-K.heat.value)*Math.min(1,dt*5);const pulse=alive?1+.16*Math.sin(now*4):.55;heart.scale.setScalar(pulse*(act==='throwUp'||act==='ready'?1.25:1));heartM.color.setRGB(4*(alive?1:.12),1.4*(alive?1:.12),.25*(alive?1:.2));
      if(mode==='rubble'){parts.forEach(p=>{p.m.position.copy(p.fp);p.m.quaternion.copy(p.fq);p.m.scale.set(1,1,1)});return}
      if(mode==='fall'){let any=false;for(const p of parts){if(p.rest)continue;any=true;p.v.y-=13*dt;p.fp.addScaledVector(p.v,dt);const fl=p.r*.62;if(p.fp.y<fl){p.fp.y=fl;if(p.v.y<-2){p.v.y*=-.28;p.v.x*=.55;p.v.z*=.55;p.w.multiplyScalar(.5);if(dt>0)fx.dust(g.localToWorld(p.fp.clone()),3)}else{p.v.set(0,0,0);p.w.set(0,0,0);p.rest=true}}p.fp.x=cl(p.fp.x,-2.6,2.6);p.fp.z=cl(p.fp.z,-2.2,2.6);qt.setFromAxisAngle(A.copy(p.w).normalize(),p.w.length()*dt);if(p.w.lengthSq()>.001)p.fq.premultiply(qt);p.m.position.copy(p.fp);p.m.quaternion.copy(p.fq);p.m.scale.set(1,1,1)}if(!any)mode='rubble';return}
      at+=dt;if(at>dur){act='idle';at=0;dur=1e9}const u=at/dur;g.updateMatrixWorld(true);inv.copy(g.matrixWorld).invert();const ta=loc(aim);
      want.set(0,1.75+.06*Math.sin(now*1.6),0);wl.set(.12,cl(Math.atan2(ta.x,ta.z),-.5,.5)*.5,0);let k=70,c=11,fk=70,fc=12;for(const a of arms)a.to.set(a.s*1.75,.62+.08*Math.sin(now*1.6+a.s),1.05);
      if(act==='roar'){wl.x=-.45;want.y=2.0;for(const a of arms)a.to.set(a.s*(1.5+.35*Math.sin(at*24+a.s)),2.6+.4*Math.sin(at*24+a.s*1.5),.9)}
      else if(act==='snarl'){wl.x=.3;for(const a of arms)a.to.set(a.s*.55,2.0+.2*Math.sin(at*22),1.5)}
      else if(act==='ready'){wl.x=-.55;want.y=2.05;for(const a of arms)a.to.set(a.s*.55,4.2,-.35);fk=110;fc=15}
      else if(act==='slam'){const l=loc(tgt);wl.x=.95;want.set(l.x*.3,1.45,L(0,cl(l.z-2.1,0,2),cl(at/.16)));k=260;c=24;fk=at<.2?900:300;fc=at<.2?44:26;for(const a of arms)a.to.set(l.x+a.s*.55,.5,l.z)}
      else if(act==='throwUp'){wl.set(-.4,-.6,0);want.y=1.9;arms[0].to.set(1.5,4.0,-.5);arms[1].to.set(-1.5,1.8,1.4);if(!boulder&&at>.15){boulder=part2()}if(boulder){boulder.visible=true;boulder.scale.setScalar(cl((at-.15)/.35)*1.15);arms[0].fist.m.getWorldPosition(E);boulder.position.copy(E).add(V(0,.75,0))}}
      else if(act==='throw'){wl.set(.6,.55,0);want.z=.5;k=200;c=20;fk=700;fc=38;arms[0].to.set(.3,1.7,2.6);arms[1].to.set(-1.7,.9,-.2)}
      else if(act==='reel'){wl.set(-.5*(1-u)+.2*Math.sin(at*9)*(1-u),.35*Math.sin(at*6),.2*Math.sin(at*7));want.z=-.45*(1-u);for(const a of arms)a.to.set(a.s*2.1,1.2+.5*Math.sin(at*7+a.s),.4);k=40;c=7}
      else if(act==='bound'){wl.set(.3+.15*Math.sin(at*13),.25*Math.sin(at*11),0);want.y=1.5;for(const a of arms)a.to.set(a.s*1.2,1.4+.3*Math.sin(at*15+a.s),1.2)}
      else if(act==='clawUp'){wl.set(-.2,-.75,0);want.y=1.6;arms[0].to.set(1.9,.7,-1.3);arms[1].to.set(-1.2,1.9,1.3);fk=120}
      else if(act==='claw'){const a=cl(at/.18);wl.set(-.15,.6*a,0);want.z=.7;k=260;c=24;fk=900;fc=42;arms[0].to.set(L(1.6,ta.x-.1,a),L(.6,2.6,a*a),L(-.6,Math.min(ta.z,3.6)+.1,Math.sin(a*1.57)));arms[1].to.set(-1.9,1,-.2)}
      spring(B,Bv,want,k,c,dt);spring(lean,lv,wl,80,10,dt);for(const a of arms){spring(a.p,a.v,a.to,fk,fc,dt);if(a.p.y<.45){a.p.y=.45;a.v.y=Math.max(0,a.v.y)}}
      place(pelvis,B.x,B.y-.72,B.z-.1,lean.x*.3,lean.y*.4);place(torso,B.x,B.y,B.z,lean.x,lean.y,lean.z);m4.makeRotationFromEuler(eu.set(lean.x,lean.y,lean.z,'YXZ'));const on=(x,y,z)=>V(x,y,z).applyMatrix4(m4).add(B),h=on(0,1.52,.52);place(head,h.x,h.y,h.z,lean.x*.4+(act==='roar'?-.3:.05),cl(Math.atan2(ta.x-h.x,ta.z-h.z),-.8,.8),0);
      for(const a of arms){const s=on(a.s*1.35,.95,.05);place(a.sh,s.x,s.y,s.z,0,0,0);E.copy(s).add(a.p).multiplyScalar(.5).add(V(a.s*.5,-.05,-.35));linkP(a.up,s,E,1.0);A.copy(a.p).sub(E).normalize();linkP(a.lo,E,A.copy(a.p).addScaledVector(A,-.15).clone(),1.0);A.copy(a.p).sub(E);place(a.fist,a.p.x,a.p.y,a.p.z,cl(-Math.atan2(A.y,Math.hypot(A.x,A.z)),-.6,1.2),Math.atan2(A.x,A.z)*.5,0)}
      for(const l of legs){const f=V(l.s*.72,0,.2+l.s*.12);place(l.f,f.x,f.y,f.z,0,l.s*.2,0);linkP(l.up,V(B.x+l.s*.45,B.y-.75,B.z-.05),V(f.x,.45,f.z),.85)}
      if(mode==='wake')wake+=dt;let done=true;for(const p of parts){let e=1;if(mode==='wake'){e=cl((wake-p.d)/.55);if(e<1)done=false;e=e*e*(3-2*e)}p.m.position.lerpVectors(p.fp,p.pos,e);if(e<1)p.m.position.y+=Math.sin(e*3.1416)*1.1;p.m.quaternion.slerpQuaternions(p.fq,p.q,e);p.m.scale.copy(p.s).lerp(V(1,1,1),1-e)}if(mode==='wake'&&done)mode='live';
      if(mode==='dying'){wake+=dt;if(dt>0&&Math.random()<.7)fx.emit(this.chest(),V(rr(3),1+Math.random()*3,rr(3)),'fire',.2,.5,.4,{hot:.3});if(wake>.35){mode='fall';alive=false;const c=torso.m.position.clone();for(const p of parts){p.fp.copy(p.m.position);p.fq.copy(p.m.quaternion);p.rest=false;p.v.copy(p.fp).sub(c).normalize().multiplyScalar(1.5+Math.random()*1.8).add(V(0,1.5+Math.random()*2.2,.4));p.w.set(rr(5),rr(5),rr(5))}fx.impact(g.localToWorld(c.clone().add(V(0,.6,.8))),1.1,'#ffb060')}}
      }};
  const bm=new T.MeshLambertMaterial({vertexColors:true,flatShading:true});function part2(){const m=model(S,p=>p(lump(.55,31,.24),bm,'#8a7d88'));m.visible=false;return m}
  o.toss=(to,dur,done)=>{if(!boulder)boulder=part2();boulder.visible=true;boulder.scale.setScalar(1.15);const a=boulder.position.clone();let t=0;const b=boulder;return dt=>{t+=dt/dur;const k=Math.min(1,t);b.position.lerpVectors(a,to,k);b.position.y+=Math.sin(k*3.14)*.8;b.rotation.x+=dt*9;b.rotation.z+=dt*5;if(k>=1){b.visible=false;done();return true}}};
  return o}
