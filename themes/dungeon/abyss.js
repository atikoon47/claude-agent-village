/* What the shadow walker calls up: a black hydra that rises from a pool beside him, and the demon he turns into himself.
   Black alone would be lost in a dark room, so every edge burns red and the eyes are the brightest thing on it. */
import * as T from 'three';
import { pourer, cyl, sph } from './world.js';
import { loft } from './monster.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),R=Math.random,rr=k=>(R()-.5)*2*k,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),io=x=>x*x*(3-2*x),UP=V(0,1,0);
const tm={value:0};   // one time for every shadow
const VS='varying vec3 n,v,p;varying vec2 w;void main(){p=position;w=uv;n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}';
const shade=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{t:tm},vertexShader:VS,fragmentShader:'varying vec3 n,v,p;varying vec2 w;uniform float t;void main(){vec3 N=normalize(n);float f=pow(1.-abs(dot(N,normalize(v))),4.6),q=.5+.5*sin(p.y*7.-t*6.+sin(p.x*9.)*1.3),s=smoothstep(.62,.95,abs(fract(w.y*17.)-.5)*2.)*step(.001,w.y);gl_FragColor=vec4(vec3(.012,.004,.006)+vec3(.045,.026,.036)*max(0.,N.y*.8+N.x*-.3)+vec3(3.9,.2,.13)*f*(.65+.4*q)+vec3(.085,.004,.008)*s,1.);}'});
const web=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{t:tm},vertexShader:VS,fragmentShader:'varying vec3 n,v,p;varying vec2 w;uniform float t;void main(){float e=min(w.x,1.-w.x);gl_FragColor=vec4(vec3(.022,.004,.008)+vec3(.13,.005,.012)*w.y*w.y*w.y*(.7+.3*sin(w.y*9.-t*5.))+vec3(3.2,.2,.14)*smoothstep(.95,1.,w.y)+vec3(1.05,.05,.05)*smoothstep(.05,0.,e)*.5,1.);}'});
const glow=(r,g,b)=>new T.MeshBasicMaterial({color:new T.Color(r,g,b)}),eyeM=glow(4.6,1.5,.3),toothM=glow(1.9,1.5,1.3),maw=glow(2.2,.3,.05);
// a tapering limb through a few points: horns, tails
const limb=(pts,r0,r1=.004,sides=6,n=12)=>{const c=new T.CatmullRomCurve3(pts),g=new T.TubeGeometry(c,n,1,sides,false),p=g.attributes.position,a=V();for(let i=0;i<=n;i++){c.getPointAt(i/n,a);const r=r0+(r1-r0)*i/n;for(let j=0;j<=sides;j++){const k=i*(sides+1)+j;p.setXYZ(k,a.x+(p.getX(k)-a.x)*r,a.y+(p.getY(k)-a.y)*r,a.z+(p.getZ(k)-a.z)*r)}}g.deleteAttribute('uv');return g};
const quiet=o=>{o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.frustumCulled=false}});return o};

/* ---------------- the hydra ---------------- */
const HEADS=5,NR=18,SD=8;let mould=null;
function skull(){if(mould)return mould;const head=new T.Group,jaw=new T.Group,col=()=>'#fff';
  loft([[-.6,.24,.22,.24],[-.25,.44,.36,.26],[.12,.5,.37,.2],[.5,.38,.27,.16],[.95,.27,.2,.13],[1.25,.17,.13,.08]],head,col,shade);
  jaw.position.set(0,-.14,-.05);head.add(jaw);jaw.name='jaw';loft([[-.1,.36,.03,.17],[.4,.32,.03,.15],[.9,.2,.03,.11],[1.18,.1,.03,.06]],jaw,col,shade);
  const q=pourer(),j=pourer(),put=(k,g,m,...a)=>k.put(g,m,'#fff',...a);
  for(const s of[-1,1]){put(q,sph(.1,8),eyeM,s*.36,.2,.42,0,s*.5,s*.45,[.55,.62,1.5]);put(q,new T.ConeGeometry(.05,.34,5),toothM,s*.17,-.2,1.02,Math.PI);put(q,new T.ConeGeometry(.036,.2,5),toothM,s*.25,-.15,.7,Math.PI);put(j,new T.ConeGeometry(.036,.24,5),toothM,s*.13,.1,1.0);put(j,new T.ConeGeometry(.03,.17,5),toothM,s*.22,.08,.66);
    put(q,limb([V(s*.26,.26,-.15),V(s*.42,.58,-.5),V(s*.4,.72,-1.0),V(s*.3,1.0,-1.35)],.1),shade);put(q,limb([V(s*.4,.05,-.2),V(s*.66,.12,-.55),V(s*.74,.02,-.95)],.07),shade)}
  for(let i=0;i<4;i++)put(q,new T.ConeGeometry(.07,.36-.05*i,4),shade,0,.38-.03*i,.1-.24*i,-.75);put(j,new T.BoxGeometry(.4,.02,.9),maw,0,.035,.45);q.pour(head);j.pour(jaw);return mould=quiet(head)}
export function makeHydra(S,fx,glowMat,flat){
  const {emit,lit}=fx,g=new T.Group;S.add(g);g.visible=false;
  const pool=new T.Mesh(flat,glowMat('uniform float k,t;void main(){float l=length(u),a=atan(u.y,u.x),r=k*(.78+.06*sin(a*4.+t*3.)+.045*sin(a*9.-t*5.)),d=l-r,q=1.-smoothstep(-.05,.02,d),w=.5+.5*sin(l*22.+t*7.+a*2.);gl_FragColor=vec4(vec3(.02,.002,.004)*q+vec3(.65,.02,.03)*w*q*l*k+vec3(3.4,.24,.16)*exp(-abs(d)*17.)*k*(1.-smoothstep(.86,1.,l)),q*.96);}',{k:{value:0},t:{value:0}},false));pool.renderOrder=3;g.add(pool);
  const ix=[];for(let i=0;i<NR-1;i++)for(let j=0;j<SD;j++){const a=i*(SD+1)+j,b=a+SD+1;ix.push(a,b,a+1,a+1,b,b+1)}
  const N=[...Array(HEADS)].map((_,i)=>{const n=NR*(SD+1),pos=new T.BufferAttribute(new Float32Array(n*3),3),nor=new T.BufferAttribute(new Float32Array(n*3),3),uv=[];for(let a=0;a<NR;a++)for(let b=0;b<=SD;b++)uv.push(b/SD,.02+a/(NR-1)*.98);const geo=new T.BufferGeometry;geo.setAttribute('position',pos);geo.setAttribute('normal',nor);geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);const neck=quiet(new T.Mesh(geo,shade)),head=skull().clone();g.add(neck,head);
    return{i,pos,nor,geo,neck,head,jaw:head.getObjectByName('jaw'),s:-1,all:false,open:0,p:V(),root:V(),rest:V(),z:[.92,1.06,1.0,.9,.78][i]}});
  const at=V(),dir=V(1,0,0),side=V(0,0,1),A=V(),B=V(),C=V(),D=V(),P=V(),Q=V(),tan=V(),sx=V(),sy=V(),goal=V();let to=()=>at,t=-1,out=-1;
  // where the five wait: a fan seen from the side, tall at the back and low in front
  const ORDER=[2,1,3,0,4],H=[3.4,4.15,3.65,3.15,1.9],F=[-.5,.35,-.55,.4,-.1],ax=V();
  return{get on(){return t>=0},warm(){skull()},
    rise(p,aim){at.copy(p);to=aim;dir.copy(aim()).sub(p).setY(0).normalize();side.crossVectors(UP,dir);ax.copy(side).multiplyScalar(side.x*dir.x<0?-1:1).addScaledVector(dir,1.7);ax.y=0;ax.normalize();t=0;out=-1;g.visible=true;for(const n of N){const u=n.i-2;n.s=-1;n.root.copy(at).addScaledVector(ax,u*.32).add(V(0,-.35,0));n.rest.copy(at).addScaledVector(ax,u*1.12-.35).addScaledVector(side,F[n.i]).add(V(0,H[n.i],0));n.p.copy(n.root)}},
    // one head lunges; it bites .26 later. all(): they rear up together and bite .5 later
    strike(k){const n=N[ORDER[k%HEADS]];n.s=0;n.all=false},all(){for(const n of N){n.s=0;n.all=true}},go(){if(t>=0&&out<0)out=0},hide(){t=-1;g.visible=false},
    update(dt,now){tm.value=now;if(t<0)return;t+=dt;if(out>=0)out+=dt;const gone=out<0?0:cl(out/.5),u=pool.material.uniforms;u.t.value=now;u.k.value=Math.min(io(cl(t/.3)),1-io(cl((out-.25)/.35)));pool.position.copy(at);pool.position.y+=.08;pool.scale.setScalar(2.1);if(out>.62){t=-1;g.visible=false;return}
      const tg=to();for(const n of N){const q=cl((t-.1-Math.abs(n.i-2)*.07)/.45),up=(q<.75?1.12*io(q/.75):1.12-.12*(q-.75)/.25)*(1-gone*gone),w=now*1.7+n.i*1.9;
        P.copy(n.root).lerp(n.rest,up);P.addScaledVector(side,Math.sin(w)*.16).addScaledVector(dir,Math.cos(w*.8)*.13);P.y+=Math.sin(w*1.3)*.1;let open=.12+.1*Math.sin(w*2);
        if(n.s>=0){n.s+=dt;const a=n.all?.36:.13,b=a+(n.all?.14:.13),c=b+(n.all?.34:.15),e=c+.34,s=n.s,an=n.i*1.257+.6;goal.copy(tg).addScaledVector(dir,-.75).addScaledVector(side,Math.cos(an)*.62);goal.y+=Math.sin(an)*.6;
          if(s<a){const k=io(s/a);P.addScaledVector(dir,-(n.all?1.1:.55)*k).y+=(n.all?.75:.3)*k;open=.9*k}
          else{D.copy(P).addScaledVector(dir,-(n.all?1.1:.55)).y+=n.all?.75:.3;if(s<b){const k=(s-a)/(b-a);P.copy(D).lerp(goal,k*k);open=.95}else if(s<c){P.copy(goal).add(A.set(rr(.07),rr(.07),rr(.07)));open=.16}else if(s<e){const k=io((s-c)/(e-c));P.lerpVectors(goal,A.copy(P),k);open=.2}else n.s=-1}
          if(s>a&&s<c&&dt>0)for(let j=0;j<3;j++)emit(A.copy(n.p).add(B.set(rr(.3),rr(.3),rr(.3))),V(rr(.8),rr(.8),rr(.8)),'blood',.2,.02,.35,{soft:true})}
        n.p.copy(P);n.open+=(open-n.open)*(1-Math.exp(-dt*26));n.head.position.copy(P);A.copy(tg);A.y+=.2;n.head.lookAt(A);n.head.scale.setScalar(n.z*(.35+.65*cl(up)));n.jaw.rotation.x=n.open;
        // the neck: out of the pool, up, and into the back of the head
        C.set(0,0,1).applyQuaternion(n.head.quaternion);D.copy(P).addScaledVector(C,-.42*n.z);A.copy(n.root).addScaledVector(dir,-.9).addScaledVector(ax,(n.i-2)*.3);A.y+=1.2+(.3+.32*H[n.i])*up;B.copy(D).addScaledVector(C,-1.25).y+=.5;
        for(let a=0;a<NR;a++){const k=a/(NR-1),m=1-k,wv=Math.sin(k*6-now*3.2+n.i)*.15*k*m*4*.6;Q.set(0,0,0).addScaledVector(n.root,m*m*m).addScaledVector(A,3*m*m*k).addScaledVector(B,3*m*k*k).addScaledVector(D,k*k*k);tan.set(0,0,0).addScaledVector(n.root,-3*m*m).addScaledVector(A,3*m*m-6*m*k).addScaledVector(B,6*m*k-3*k*k).addScaledVector(D,3*k*k).normalize();sx.crossVectors(side,tan);if(sx.lengthSq()<.01)sx.copy(UP);sx.normalize();sy.crossVectors(tan,sx);Q.addScaledVector(sy,wv);const r=n.z*(.4-.2*k+.05*Math.sin(k*3.14));
          for(let b=0;b<=SD;b++){const h=b/SD*6.2832,x=Math.cos(h),y=Math.sin(h),z=(a*(SD+1)+b)*3,nx=sx.x*x+sy.x*y,ny=sx.y*x+sy.y*y,nz=sx.z*x+sy.z*y;n.nor.array[z]=nx;n.nor.array[z+1]=ny;n.nor.array[z+2]=nz;n.pos.array[z]=Q.x+nx*r;n.pos.array[z+1]=Q.y+ny*r;n.pos.array[z+2]=Q.z+nz*r}
          if(gone&&dt>0&&R()<.3)emit(Q,V(rr(1.4),1+R()*2,rr(1.4)),'blood',.24,.02,.6,{soft:true})}
        n.pos.needsUpdate=n.nor.needsUpdate=true}
      if(dt>0)for(let i=0;i<3;i++){const a=R()*6.283,q=1.2+R()*.6;emit(A.copy(at).add(B.set(Math.cos(a)*q,.1,Math.sin(a)*q)),V(rr(.3),1+R()*1.6,rr(.3)),i?'blood':'smoke',i?.13:.35,i?.02:.8,.7,{soft:!!i,g:-.6})}
      lit(A.copy(at).add(B.set(0,1.5,1)),'#ff3a2a',20*(1-gone))}}}

/* ---------------- the demon ---------------- */
function wing(){const g=new T.Group,W=[.42,.44],tips=[[.95,1.12],[1.5,.5],[1.32,-.22],[.78,-.62],[.02,-.42]],pos=[],uv=[],ix=[],na=8,nr=6;
  for(let f=0;f<4;f++){const a=tips[f],b=tips[f+1],o=pos.length/3;for(let i=0;i<=na;i++)for(let j=0;j<=nr;j++){const u=i/na,r=j/nr*(1-.24*Math.sin(u*Math.PI)),x=a[0]+(b[0]-a[0])*u-W[0],y=a[1]+(b[1]-a[1])*u-W[1];pos.push(W[0]+x*r,W[1]+y*r,-.16*Math.sin(u*Math.PI)*r);uv.push(u,j/nr)}for(let i=0;i<na;i++)for(let j=0;j<nr;j++){const p=o+i*(nr+1)+j,q=p+nr+1;ix.push(p,q,p+1,p+1,q,q+1)}}
  const geo=new T.BufferGeometry;geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();g.add(new T.Mesh(geo,web));
  const q=pourer(),p=(a,b,r)=>q.put(limb([V(...a,0),V((a[0]+b[0])/2,(a[1]+b[1])/2,.03),V(...b,0)],r,r*.35,5,4),shade,'#fff');p([0,0],W,.06);for(const t of tips.slice(0,4))p(W,t,.036);q.put(new T.ConeGeometry(.045,.26,5),shade,'#fff',W[0]-.02,W[1]+.14,0,0,0,.25);q.pour(g);return g}
// horns, wings, claws and a tail for a figure with these joints; set(on) also turns the figure itself to shadow
export function makeDemon({spin,neck,spine,hip,hL,hR}){
  const skin=[];spin.traverse(m=>{if(m.isMesh)skin.push([m,m.material])});const parts=[],to=(p,f)=>{const g=new T.Group,q=pourer();f((geo,m,...a)=>q.put(geo,m,'#fff',...a));q.pour(g);p.add(g);parts.push(g);return g};
  to(neck,p=>{for(const s of[-1,1]){p(limb([V(s*.2,.44,.04),V(s*.42,.62,.0),V(s*.5,.86,.1),V(s*.36,1.08,.24)],.082),shade);p(limb([V(s*.27,.3,-.06),V(s*.46,.32,-.2),V(s*.56,.44,-.34)],.05),shade);p(sph(.06,8),eyeM,s*.115,.285,.285,0,s*.3,s*.42,[1.5,.62,.5])}for(let i=0;i<7;i++){const x=(i-3)*.045;p(new T.ConeGeometry(.026,.085,4),toothM,x,.135+Math.abs(x)*.28,.29-Math.abs(x)*.25,i%2?0:Math.PI)}});
  const wings=[-1,1].map(s=>{const g=wing();g.position.set(s*.1,.4,-.2);g.scale.x=s;spine.add(g);parts.push(g);return g});
  const tail=to(hip,p=>{p(limb([V(0,.08,-.16),V(0,-.12,-.5),V(.12,-.1,-.85),V(.3,.12,-1.1),V(.34,.4,-1.2)],.085,.02,7,16),shade);p(new T.ConeGeometry(.1,.26,4),shade,.34,.5,-1.21)});
  for(const h of[hL,hR])to(h,p=>{for(let i=0;i<4;i++)p(limb([V((i-1.5)*.05,-.05,.03),V((i-1.5)*.085,-.2,.09),V((i-1.5)*.1,-.36,.05)],.03),i%2?toothM:shade);p(sph(.11,8),shade,0,-.03,0)});
  for(const g of parts){quiet(g);g.visible=false}let on=false,k=0;
  return{get k(){return k},get on(){return on},
    set(v){if(v===on)return;on=v;for(const[m,was]of skin)m.material=v?shade:was;for(const g of parts)g.visible=v;if(!v)k=0},
    update(dt,now,spread=1){if(!on)return;tm.value=now;k+=(1-k)*(1-Math.exp(-dt*9));const f=Math.sin(now*7)*.16;wings.forEach((w,i)=>{const s=i?1:-1;w.rotation.set(0,s*(1.25-1.05*k*spread+f*.7),s*(.35*(1-k)+f));w.scale.set(s*(.3+.7*k),.3+.7*k,1)});tail.rotation.set(Math.sin(now*3)*.1,Math.sin(now*2.3)*.4,0)}}}
