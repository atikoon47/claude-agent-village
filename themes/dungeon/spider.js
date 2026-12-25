/* The spider from the portal: eight legs that find their own footing, so the body can lunge, rear and curl up as it likes. */
import * as T from 'three';
import { slab, cyl, sph, cone } from './world.js';
import { V, cl, L, io, rr, burnKit, spring, model, link, lump } from './monster.js';
export function makeSpider(S,fx,room){
  const g=new T.Group;S.add(g);g.position.copy(room.at);g.rotation.y=room.yaw;g.visible=false;const{U,burn}=burnKit('vec3(1.8,.7,5.)','vec3(.6,.4,1.)*.3');
  const skin=burn(new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.45,metalness:.15})),lit=new T.MeshBasicMaterial({vertexColors:true}),eyeM=new T.MeshBasicMaterial({color:new T.Color(3.4,.75,1.5)}),sigM=new T.MeshBasicMaterial({color:new T.Color(1.6,.6,3.6)}),D1='#3a2a5c',D2='#4c3778',D3='#2b1f47',LT='#8a68c8';
  const body=new T.Group;g.add(body);const thorax=model(body,p=>{p(lump(.82,2,.1,2),skin,D2,0,0,0,0,0,0,[1,.72,1.1]);p(lump(.5,3,.1),skin,D1,0,.32,.1,0,0,0,[1,.6,1.2]);p(lump(.52,4,.12),skin,D1,0,.05,.78,0,0,0,[1.1,.85,.8]);for(const s of[-1,1]){for(let i=0;i<4;i++)p(cone(.05,.32,4),skin,LT,s*(.25+.1*i),.5-.05*i,-.1-.18*i,-.5,0,-s*.5);p(new T.CapsuleGeometry(.09,.34,4,8),skin,D2,s*.34,-.18,1.12,1.2,s*.25,0)}});
  const eyes=[[.17,.2,1.12,.13],[.4,.22,.98,.085],[.3,.4,.92,.07],[.13,.42,1.0,.06]].flatMap(([x,y,z,r])=>[-1,1].map(s=>{const e=new T.Mesh(sph(r,10),eyeM);e.position.set(s*x,y,z);body.add(e);return e}));
  const fangs=[-1,1].map(s=>{const f=new T.Group;f.position.set(s*.2,-.14,1.12);body.add(f);model(f,p=>{p(lump(.17,6,.1),skin,D2,0,-.02,.02,0,0,0,[1,1.3,1]);p(cone(.085,.5,6),skin,'#efe2ff',0,-.36,.06,3.3)});return f});
  const abd=new T.Group;body.add(abd);abd.position.set(0,.15,-.7);model(abd,p=>{p(lump(1.22,8,.09,3),skin,D1,0,.42,-1.05,-.25,0,0,[1.02,.9,1.2]);p(cone(.24,.6,6),skin,D3,0,.35,-2.5,-1.7);for(let i=0;i<12;i++){const a=i*2.4,q=.55+.06*(i%5);p(cone(.055,.36,4),skin,LT,Math.cos(a)*q,1.36-q*.42,-1.05+Math.sin(a)*q*1.1,Math.sin(a)*.6,0,-Math.cos(a)*.6)}});
  {const s=new T.Shape;s.moveTo(-.42,.55);s.lineTo(.42,.55);s.lineTo(.1,0);s.lineTo(.42,-.55);s.lineTo(-.42,-.55);s.lineTo(-.1,0);const m=new T.Mesh(new T.ShapeGeometry(s),sigM);m.rotation.x=-1.62;m.position.set(0,1.56,-1.0);abd.add(m);const r=new T.Mesh(new T.TorusGeometry(.72,.04,4,28),sigM);r.rotation.x=-1.5;r.position.set(0,1.42,-1.0);r.scale.set(1,1.1,1);abd.add(r)}
  const seg=(a,b,h,c,tip)=>{const m=model(g,p=>{p(cyl(b,a,h,7).rotateX(Math.PI).translate(0,-h/2,0),skin,c);if(!tip)p(sph(b*1.25,8).translate(0,-h,0),skin,LT)});return m};
  const legs=[];for(const s of[1,-1])for(let i=0;i<4;i++){const a=[.55,1.15,1.85,2.55][i],home=V(s*Math.sin(a)*2.75,0,Math.cos(a)*2.55+.1);legs.push({s,i,root:V(s*Math.sin(a)*.62,.02,Math.cos(a)*.6),home,at:home.clone(),from:home.clone(),to:home.clone(),k:1,over:null,a:seg(.17,.13,1.5,D2),b:seg(.13,.045,2.1,D3,true)})}
  g.traverse(o=>{if(o.isMesh)o.frustumCulled=false});
  const B=V(0,1.25,0),Bv=V(),R3=V(),Rv=V(),want=V(),wr=V(),inv=new T.Matrix4,A=V(),K=V(),F=V();let act='idle',at=0,dur=1e9,tgt=V(),aim=room.home[0].clone(),alive=false,rise=9,leave=0,curl=0,fang=0,off=V();
  const port=room.portal,loc=p=>p.clone().applyMatrix4(inv);
  const o={g,get gone(){return !alive},act(n,d=1,p=null){act=n;at=0;dur=d;if(p)tgt.copy(p)},aim(p){aim.copy(p)},head:()=>body.localToWorld(V(0,.35,.9)),chest:()=>body.localToWorld(V(0,.1,1.0)),mouth:()=>body.localToWorld(V(0,-.1,1.5)),
    hurt(p){U.hit.value=Math.max(U.hit.value,.5+p*.7);Bv.add(V(rr(2)*p,-1.5*p,-3-5*p));Rv.x-=3*p;for(let i=0;i<4+p*8;i++)fx.emit(this.chest(),V(rr(3),1+Math.random()*3,rr(3)),'void',.14,.03,.6,{g:7})},
    rise(){g.visible=alive=true;rise=0;leave=0;act='idle';at=0;dur=1e9;U.cut.value=0;legs.forEach(l=>{l.at.copy(l.home);l.k=1})},die(){act='die';at=0;dur=99},dissolve(d){leave=d;this.lt=0},
    update(dt,now){if(!g.visible)return;at+=dt;if(at>dur){act='idle';at=0;dur=1e9}rise+=dt;U.hit.value*=Math.exp(-dt*12);const u=at/dur;
      // through the portal and back
      const q=cl(rise/.9),e=1-Math.pow(1-q,3);A.copy(port).setY(room.at.y+.9);let k=e;if(leave){this.lt+=dt;const w=cl(this.lt/leave);k=1-w*w;if(dt>0)for(let i=0;i<3;i++)fx.emit(g.position.clone().add(V(rr(1),.6+rr(.4),rr(1))),V(port.x-g.position.x,port.y-g.position.y,port.z-g.position.z).multiplyScalar(1.6),'void',.16,.03,.6);if(w>=1){g.visible=alive=false;return}}
      g.position.lerpVectors(A,room.at,k);g.position.y+=Math.sin(cl(k)*3.14)*(leave?.6:1.3);g.scale.setScalar(.06+.94*k);
      g.updateMatrixWorld(true);inv.copy(g.matrixWorld).invert();const ta=loc(aim);
      want.set(.1*Math.sin(now*1.1),1.25+.07*Math.sin(now*2.2),.08*Math.sin(now*.9));wr.set(0,cl(Math.atan2(ta.x,ta.z),-.45,.45),0);let sk=80,sc=12,fg=.15+.12*Math.sin(now*5),cu=0;for(const l of legs)l.over=null;const fr=legs.filter(l=>l.i===0);
      if(act==='roar'){wr.x=-.6;want.set(0,1.75,-.35);fg=.9;for(const l of fr)l.over=V(l.s*(1.5+.2*Math.sin(at*21)),3.3+.25*Math.sin(at*25+l.s),1.7)}
      else if(act==='snarl'){wr.x=-.15;fg=.8;want.y=1.05;for(const l of fr)l.over=V(l.s*1.0,1.6+.3*Math.sin(at*18+l.s),2.4)}
      else if(act==='ready'){wr.x=-.5;want.set(0,1.7,-.55);fg=.6;for(const l of fr)l.over=V(l.s*.9,3.6,1.1)}
      else if(act==='stab'){const t=loc(tgt);wr.x=.42;want.set(t.x*.45,1.05,cl(t.z-2.2,.2,2.6));sk=at<.2?420:200;sc=at<.2?28:22;fg=.9;for(const l of fr)l.over=V(t.x+l.s*.32,.05,t.z)}
      else if(act==='crouch'){want.y=.62;wr.x=.15;fg=.5}
      else if(act==='pounce'){const t=loc(tgt),a=cl(at/.3),h=Math.sin(a*3.14)*1.9;want.set(t.x*a,1.0+h,(t.z-.6)*a);if(at>.75){const b=io(cl((at-.75)/(dur-.75)));want.set(t.x*(1-b),1.1+Math.sin(b*3.14)*1.2,(t.z-.6)*(1-b))}sk=600;sc=44;wr.x=a<.5?-.4:.35;fg=1;for(const l of legs){const f=l.home.clone().multiplyScalar(at<.3||(at>.75&&at<dur-.05)?.72:.95);l.over=V(B.x+f.x,at<.3||(at>.75&&at<dur-.1)?Math.max(0,B.y-.75):0,B.z+f.z)}}
      else if(act==='spitUp'){wr.x=-.35;want.set(0,1.5,-.35);fg=1;if(dt>0&&Math.random()<.7){K.set(rr(.8),rr(.8),rr(.8));fx.emit(this.mouth().add(K),K.clone().multiplyScalar(-2.4),'web',.12,.03,.4)}}
      else if(act==='spit'){wr.x=.28;want.set(0,1.2,.45);sk=260;sc=22;fg=1.1}
      else if(act==='reel'){wr.set(-.45*(1-u),.3*Math.sin(at*8),.35*Math.sin(at*6)*(1-u));want.set(.3*Math.sin(at*7),1.0,-.6*(1-u));fg=.8;for(const l of fr)l.over=V(l.s*1.5,2+.5*Math.sin(at*11+l.s),1.6)}
      else if(act==='bound'){wr.set(.15*Math.sin(at*12),.3*Math.sin(at*9),.12*Math.sin(at*14));want.y=.9+.12*Math.sin(at*13);fg=1;for(const l of legs)if(l.i%2)l.over=l.home.clone().add(V(0,.5+.4*Math.sin(at*13+l.s+l.i),0))}
      else if(act==='clawUp'){wr.set(-.2,-.4,0);want.set(-.2,1.5,-.2);const l=fr[0];l.over=V(2.3,2.9,.4)}
      else if(act==='claw'){const a=cl(at/.18);want.set(.2,1.2,.9);wr.set(.1,.45*a,0);sk=260;sc=24;const l=fr[0];l.over=V(L(2.3,ta.x-1.0,a),L(2.9,.8,a),L(.4,ta.z+.1,Math.sin(a*1.57)))}
      else if(act==='die'){const a=cl(at/.7);wr.set(0,0,io(cl((at-.12)/.5))*3.0);want.set(0,at<.2?2.0:.62,0);sk=at<.2?120:90;sc=13;cu=io(cl((at-.2)/.6));fg=.2}
      spring(B,Bv,want,sk,sc,dt);spring(R3,Rv,wr,90,11,dt);if(B.y<.5)B.y=.5;curl=cu;fang+=(fg-fang)*(1-Math.exp(-dt*18));body.position.copy(B);body.rotation.set(R3.x,R3.y,R3.z,'YXZ');abd.rotation.x=.06*Math.sin(now*2.2)+(act==='spitUp'||act==='ready'?.35:0);fangs.forEach((f,i)=>{f.rotation.set(-fang*.7,0,(i?1:-1)*fang*.25)});for(const e of eyes)e.scale.y=act==='die'?.15:Math.sin(now*.7)>.99?.1:1;
      body.updateMatrix();
      legs.forEach((l,n)=>{K.copy(l.root).applyMatrix4(body.matrix);if(curl>0){F.set(l.root.x*1.5,1.5+.2*Math.sin(n),l.root.z*1.5).lerp(l.at,1-curl);l.at.lerp(F,cl(dt*14));}
        else if(l.over){l.at.lerp(l.over,1-Math.exp(-dt*(act==='stab'||act==='claw'||act==='pounce'?48:16)));l.k=1}
        else{F.copy(l.home).add(V((B.x)*.8,0,B.z*.8));if(l.k>=1&&l.at.distanceTo(F)>.42&&legs.filter(x=>x.k<1).length<4){l.from.copy(l.at);l.to.copy(F);l.k=0}if(l.k<1){l.k=Math.min(1,l.k+dt/.16);l.at.lerpVectors(l.from,l.to,l.k);l.at.y+=Math.sin(l.k*3.14)*.5}}
        // knee up and out
        const d=A.copy(l.at).sub(K),len=d.length(),a=1.65,b=2.2,x=cl((a*a+len*len-b*b)/(2*a*Math.max(.3,len)),-a*.98,a*.98),h=Math.sqrt(Math.max(.02,a*a-x*x));d.divideScalar(len||1);F.set(l.root.x*.35,curl>0?.4:1,l.root.z*.35);F.addScaledVector(d,-F.dot(d)).normalize();const kn=K.clone().addScaledVector(d,x).addScaledVector(F,h);link(l.a,K,kn,1.5);link(l.b,kn,l.at,2.1)})
    }};
  return o}
