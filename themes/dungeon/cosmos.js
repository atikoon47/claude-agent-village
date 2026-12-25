/* The Stargazer's sky: the small galaxy in their keeping, the wormhole, the black hole, and the planet they call down.
   Everything is drawn by sums, not pictures, and the big pieces are built once and kept out of sight. */
import * as T from 'three';
import { NOISE } from './world.js';
import { makeSigns } from './zodiac.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),R=Math.random,rr=k=>(R()-.5)*2*k,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),io=x=>x*x*(3-2*x);
// premultiplied: can cover what is behind it and shine at the same time
const mix=(fs,un,vs)=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:un,vertexShader:vs||'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;'+NOISE+fs});
const glowM=(r,g,b)=>new T.MeshBasicMaterial({color:new T.Color(r,g,b)});

/* ---------------- a spiral galaxy, any size ---------------- */
const SPIRAL=`uniform float k,a,cover;
void main(){float r=length(u);if(r>1.)discard;float s=sin(a),c=cos(a);vec2 q=vec2(u.x*c+u.y*s,u.y*c-u.x*s);float b=atan(q.y,q.x),w=log(r+.045)*2.7;
 float n=ns(vec3(q*5.,1.))*.6+ns(vec3(q*13.,4.))*.4,arm=pow(.5+.5*cos(2.*(b+w)),2.4)*(.35+1.1*n),lane=pow(.5+.5*cos(2.*(b+w)+1.5),5.)*n,f=exp(-r*1.7)*(1.-smoothstep(.6,1.,r));
 vec3 col=mix(vec3(.35,.85,3.6),vec3(2.7,.55,2.3),smoothstep(.35,.7,n+r*.25))*arm*f*1.05;col+=vec3(1.3,.75,.5)*exp(-r*8.)*.55+vec3(3.4,2.4,1.2)*exp(-r*r*150.);col*=1.-.6*lane*step(.12,r);
 vec2 g=q*13.,i=floor(g);float h=h1(vec3(i,3.));col+=vec3(3.2,3.1,3.8)*step(.7,h)*smoothstep(.2,0.,length(fract(g)-.5-(vec2(h1(vec3(i,5.)),h1(vec3(i,8.)))-.5)*.5))*(1.-smoothstep(.65,.95,r))*(.4+arm);
 gl_FragColor=vec4(col*k,clamp(f*(.6+arm)*1.6,0.,.9)*k*cover);}`;
const spiral=(cover=1)=>mix(SPIRAL,{k:{value:1},a:{value:0},cover:{value:cover}});
const quad=new T.PlaneGeometry(2,2);
// the one that floats by the hand: a disc, a core, and stars that stand out of the disc
export function galaxyOrb(){
  const q=new T.Group,disc=new T.Mesh(quad,spiral()),core=new T.Mesh(new T.SphereGeometry(.035,12,8),glowM(3.2,2.3,1.2)),n=170,p=new Float32Array(n*3),c=new Float32Array(n*3);disc.scale.setScalar(.46);disc.renderOrder=3;
  for(let i=0;i<n;i++){const r=.05+Math.pow(R(),.8)*.4,b=(i%2)*Math.PI-Math.log(r/.46+.045)*2.7+rr(.45);p.set([Math.cos(b)*r,Math.sin(b)*r,rr(.055)*(1.3-r*2)],i*3);c.set([[.6,1.1,2.8],[2.3,.7,1.9],[2.6,1.7,.7],[2.2,2.2,2.6]][i%4],i*3)}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(c,3));
  const pm=new T.PointsMaterial({size:.03,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),pts=new T.Points(g,pm);pts.frustumCulled=false;pts.renderOrder=4;q.add(disc,core,pts);
  return{q,core,turn(a,s){disc.material.uniforms.a.value=a;pts.rotation.z=a;pm.size=.028*Math.sqrt(s);core.scale.setScalar(Math.pow(s,-.45))}}}
// night sky as cloth: clouds, stars, a burning hem; the tint tells one agent from another
export const skyCloth=color=>{const c=new T.Color(color),h={};c.getHSL(h);c.setHSL(h.h,Math.min(1,h.s*1.1),.32);return new T.ShaderMaterial({side:T.DoubleSide,uniforms:{t:{value:0},c:{value:c}},vertexShader:'varying vec2 w;varying vec3 n;void main(){w=uv;n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 w;varying vec3 n;uniform float t;uniform vec3 c;'+NOISE+`void main(){vec2 p=vec2(w.x*2.2,w.y*3.6);float a=ns(vec3(p*1.5,t*.12)),b=ns(vec3(p*3.3+a*2.,4.+t*.1));vec3 q=mix(vec3(.02,.025,.13),vec3(.2,.09,.52),a)*.55+c*(.1+.75*b*b)*.6+vec3(.75,.12,.55)*pow(b,4.)*.8+vec3(.1,.4,1.1)*pow(a*b,2.)*.9;q*=.6+.4*abs(n.z);
 for(int i=0;i<2;i++){vec2 g=p*(i==0?4.5:8.),o=floor(g);float h=h1(vec3(o,2.+float(i)));q+=vec3(1.9,1.8,2.3)*step(.72,h)*smoothstep(i==0?.16:.2,0.,length(fract(g)-.5))*(.45+.55*sin(t*3.+h*60.));}
 float e=min(w.x,1.-w.x);q+=vec3(1.5,.92,.28)*(smoothstep(.05,.0,w.y)+smoothstep(.045,.0,e)*.7);gl_FragColor=vec4(q,1.);}`})};

/* ---------------- the set pieces of one room ---------------- */
export function makeCosmos(S,cam,fx){
  const {emit,lit}=fx,A=V(),B=V(),add=(m,o=4)=>{m.visible=false;m.renderOrder=o;m.frustumCulled=false;S.add(m);return m};
  // a blow of the small galaxy leaves another one behind, opening and gone
  let novas=null,ni=0;const buildNovas=()=>[...Array(6)].map(()=>{const m=add(new T.Mesh(quad,spiral(.55)),6);m.q=2;return m});
  // light rushing out from a point, seen from any side
  let shells=null,si=0;const buildShells=()=>[0,1].map(()=>{const m=add(new T.Mesh(new T.SphereGeometry(1,32,20),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{k:{value:0},c:{value:new T.Color}},vertexShader:'varying vec3 n,v;void main(){vec4 m=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',fragmentShader:'varying vec3 n,v;uniform float k;uniform vec3 c;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),3.);gl_FragColor=vec4(c*f*k,1.);}'})),5);m.q=2;return m});
  const shell=(p,size,c)=>{shells??=buildShells();const m=shells[si++%2];m.q=0;m.size=size;m.position.copy(p);m.material.uniforms.c.value.setRGB(...c)};

  /* the wormhole: every pixel of the mouth looks down a throat that narrows and bends, so it is deep from wherever you stand.
     round it a disc of light is drawn in */
  let holes=null;const WORM=`varying vec3 p,e;uniform float k,t;
vec2 mid(float d){return vec2(sin(d*.8+t*.5),cos(d*.65+t*.4))*d*.13;}
void main(){float q=length(p.xz)/k;if(q>1.62)discard;vec3 col=vec3(0.);float al=0.,b=atan(p.z,p.x);
 if(q<1.){vec3 rd=normalize(p-e);float g=sign(rd.y);vec2 o=p.xz/k,dv=rd.xz/max(abs(rd.y),.12);float d=0.,st=.05,hit=0.;vec2 c=o;
  for(int i=0;i<26;i++){float n=d+st;vec2 m=o+dv*n-mid(n);float w=.13+.87/(1.+n*1.25+n*n*.7);if(length(m)>w){hit=1.;for(int j=0;j<4;j++){st*=.5;vec2 z=o+dv*(d+st)-mid(d+st);if(length(z)<.13+.87/(1.+(d+st)*1.25+(d+st)*(d+st)*.7))d+=st;}c=o+dv*d-mid(d);break;}d=n;c=m;st*=1.17;}
  float an=atan(c.y,c.x)+d*1.5-t*1.1*g,l=log(1.+d*2.4),fog=1.-exp(-d*.62);float n=ns(vec3(cos(an)*2.,sin(an)*2.,l*4.-t*2.2)),m=ns(vec3(cos(an)*5.,sin(an)*5.,l*9.-t*4.));
  col=mix(vec3(.015,.04,.3),vec3(.3,.06,.85),smoothstep(.1,.75,n))+vec3(.1,.55,1.7)*pow(m,3.)*1.3+vec3(1.5,.25,1.3)*pow(n*m,2.)*2.;
  float ga=abs(fract(an*16./6.2832)-.5)*2.,gl=abs(fract(l*4.6-t*1.5)-.5)*2.;col+=vec3(.25,.7,2.6)*(smoothstep(.9,.99,ga)*.5+smoothstep(.88,.98,gl)*.8)*(.3+fog*.8);
  col+=vec3(3.,2.9,3.6)*step(.965,h1(vec3(floor(an*9.),floor(l*13.-t*5.),1.)))*.5;
  col=mix(col*(.45+.55*fog),vec3(3.4,2.7,4.),pow(fog,5.));if(hit<.5)col=vec3(3.6,3.,4.2);al=.98;}
 float s=ns(vec3(cos(b+log(q)*5.+t*2.6)*3.,sin(b+log(q)*5.+t*2.6)*3.,q*7.)),fall=step(1.,q)*(1.-smoothstep(1.02,1.6,q));
 col+=mix(vec3(3.6,2.2,.8),vec3(.8,.55,3.2),smoothstep(1.,1.4,q))*pow(s,2.6)*fall*1.25;al=max(al,fall*.35*s);
 float rim=exp(-abs(q-1.)*30.);col+=vec3(1.1,.85,2.6)*rim+vec3(3.,2.5,2.2)*exp(-abs(q-1.)*120.);gl_FragColor=vec4(col,al)*min(1.,k*2.5);}`;
  const buildHoles=()=>[0,1].map(()=>{const m=add(new T.Mesh(new T.CircleGeometry(1.7,64).rotateX(-Math.PI/2),mix(WORM,{k:{value:0},t:{value:0}},'varying vec2 u;varying vec3 p,e;void main(){u=uv;p=position;e=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}')),3);m.want=0;m.v=0;return m});

  /* the black hole: nothing in the middle, the far side of its burning disc bent up over the top */
  let well=null;const PIT=`uniform float k,t,z;
void main(){vec2 p=vec2(u.x*.966+u.y*.259,u.y*.966-u.x*.259)*1.05;float r=length(p),H=.2;vec2 e=vec2(p.x,p.y/.21);float d=length(e),th=atan(e.y,e.x),w=th+t*(1.5/(d+.12));
 float s=ns(vec3(cos(w)*2.6,sin(w)*2.6,d*17.))*.65+ns(vec3(cos(w)*6.,sin(w)*6.,d*40.))*.45,band=smoothstep(.29,.37,d)*(1.-smoothstep(.5,1.,d)),dop=1.-.55*p.x/max(r,.05);
 vec3 hue=mix(vec3(3.3,2.3,1.2),mix(vec3(2.8,.85,.12),vec3(.75,.18,1.7),smoothstep(.55,.95,d)),smoothstep(.33,.56,d)),disc=hue*band*(.18+1.3*s*s)*dop*1.25;
 float hole=1.-smoothstep(H-.006,H+.006,r),near=smoothstep(.012,-.012,p.y);float bb=atan(p.y,p.x)+t*2.,s2=ns(vec3(cos(bb)*3.,sin(bb)*3.,r*30.));
 vec3 arc=mix(vec3(3.,1.7,.7),vec3(2.2,.5,.2),smoothstep(.24,.36,r))*exp(-pow((r-.272)/.042,2.))*(.35+.9*s2)*(p.y>0.?1.:.42)*dop;
 vec3 col=(disc+arc+vec3(3.8,3.1,2.4)*exp(-abs(r-H*1.07)*130.))*(1.-hole)+disc*near*hole;col+=vec3(.5,.2,1.1)*exp(-max(0.,r-H)*7.)*(1.-hole)*.45;
 float al=max(hole,clamp(band*.8*(.4+s)+exp(-max(0.,r-H)*4.5)*.75,0.,1.))*(1.-smoothstep(.8,1.,length(u)));gl_FragColor=vec4(col*(1.-smoothstep(.8,1.,length(u)))*z,al)*k;}`;
  const buildWell=()=>{const m=add(new T.Mesh(quad,mix(PIT,{k:{value:0},t:{value:0},z:{value:1}})),7),core=add(new T.Mesh(quad,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{k:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float k;void main(){float r=length(u);gl_FragColor=vec4((vec3(5.,4.4,5.4)*exp(-r*r*30.)+vec3(1.4,1.1,3.6)*exp(-r*5.)+vec3(3.,2.6,4.)*(exp(-abs(u.y)*60.)*exp(-abs(u.x)*3.)+exp(-abs(u.x)*34.)*exp(-abs(u.y)*2.)))*k*(1.-smoothstep(.7,1.,r)),1.);}'})),8);return{m,core,s:0,v:0,want:0,on:false,b:-1,t:0,size:1}};

  /* the planet: a sign of the zodiac is drawn in the sky star by star, a world breaks out of it, catches fire and falls */
  let pl=null;const signs=makeSigns(S,cam,emit),AT=3.3,OUT=AT-1.25,ROCK='varying vec3 n,v,p;uniform float t,h;uniform vec3 d;'+NOISE+`void main(){vec3 N=normalize(n),E=normalize(v);float w=ns(p*2.2+4.),a=ns(p*3.+w*2.),b=ns(p*7.+a*3.);float lat=p.y*5.+w*2.6+b*.5,q=.5+.5*sin(lat*1.7);
 vec3 c=mix(vec3(.05,.09,.4),vec3(.42,.2,.72),q);c=mix(c,vec3(.2,.62,.95),smoothstep(.55,.85,a)*.75);c=mix(c,vec3(1.1,.75,.42),smoothstep(.62,.9,b)*.4);float L=max(0.,dot(N,normalize(vec3(-.45,.7,.55))));c*=.16+1.25*L;
 vec3 z=p*2.4+vec3(a,b,w)*1.5;float cr=pow(1.-abs(2.*ns(z+9.)-1.),14.),c2=pow(1.-abs(2.*ns(z*2.6+2.)-1.),12.);c=mix(c,c*.35,h*.7);c+=vec3(3.1,.66,.06)*(cr+.5*c2)*(.05+h*.95);
 float f=pow(1.-max(0.,dot(N,E)),2.6);c+=vec3(.3,.65,2.2)*f*(1.-.7*h);c+=vec3(2.,.5,.06)*pow(max(0.,dot(N,d)),3.)*h*(.2+1.*b);gl_FragColor=vec4(c,1.);}`;
  const buildPlanet=()=>{const w=new T.Group,ball=new T.Mesh(new T.SphereGeometry(1,48,32),new T.ShaderMaterial({uniforms:{t:{value:0},h:{value:0},d:{value:V(0,-1,0)}},vertexShader:'varying vec3 n,v,p;void main(){p=position;vec4 m=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',fragmentShader:ROCK}));
    const band=new T.Mesh(new T.RingGeometry(1.32,2.15,72,1).rotateX(-Math.PI/2),mix('varying vec3 p;uniform float t;void main(){float r=(length(p.xz)-1.32)/.83,s=ns(vec3(r*26.,1.,2.))*.6+ns(vec3(r*70.,3.,2.))*.4,e=smoothstep(0.,.06,r)*(1.-smoothstep(.9,1.,r))*(1.-.85*exp(-pow((r-.62)/.035,2.)));float g=step(.965,h1(vec3(floor(p.xz*34.),1.)));vec3 c=mix(vec3(.95,.6,.3),vec3(.3,.32,1.),r)*(.12+s*.9)+vec3(1.1)*g;gl_FragColor=vec4(c*e,e*(.3+.55*s));}',{t:{value:0}},'varying vec2 u;varying vec3 p;void main(){u=uv;p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'));band.rotation.set(.42,0,.3);
    // the air burning in front of it, drawn out behind
    const fire=new T.Mesh(new T.ConeGeometry(1.16,5.2,32,10,true).translate(0,2.35,0),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{t:{value:0},k:{value:0}},vertexShader:'varying vec3 p;varying vec2 w;void main(){p=position;w=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;varying vec2 w;uniform float t,k;'+NOISE+'void main(){float a=w.x*6.2832,n=ns(vec3(cos(a)*2.4,sin(a)*2.4,w.y*4.-t*9.)),m=ns(vec3(cos(a)*6.,sin(a)*6.,w.y*9.-t*16.));float f=smoothstep(w.y*.8,w.y*.8+.45,n*.7+m*.4)*(1.-w.y);gl_FragColor=vec4(mix(vec3(1.7,.36,.03),vec3(.45,.12,1.1),w.y)*f*k*.42,1.);}'}));fire.renderOrder=5;
    w.add(ball,band,fire);w.traverse(o=>o.frustumCulled=false);
    const M=34,bits=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.ShaderMaterial({uniforms:{h:{value:1}},vertexShader:'varying vec3 n,p;void main(){p=position*1.7;vec4 m=instanceMatrix*vec4(position,1.);n=normalize(mat3(instanceMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*m;}',fragmentShader:'varying vec3 n,p;uniform float h;'+NOISE+'void main(){float c=pow(1.-abs(2.*ns(p*2.2+n*2.)-1.),9.);gl_FragColor=vec4(mix(vec3(.03,.03,.14),vec3(.24,.14,.42),n.y*.5+.5)+vec3(3.8,.95,.12)*c*h,1.);}'}),M);bits.frustumCulled=false;
    for(const o of[w,bits]){o.visible=false;S.add(o)}return{w,ball,band,fire,bits,piece:[...Array(M)].map(()=>({p:V(),v:V(),s:0,r:V()})),t:-1,b:-1,from:V(),end:V(),to:null,size:1}};
  const mtx=new T.Matrix4,qt=new T.Quaternion,eu=new T.Euler,sc=V();
  function stepPlanet(dt,t){const h=pl,u=h.t+=dt,b=u-AT,grow=io(cl((u-OUT)/.7)),f=cl((u-AT+.53)/.53);if(b<0)h.end.copy(h.to());
    if(b<0){const hot=io(cl((u-AT+1)/.8)),p=h.w.position.copy(h.from);p.y-=grow*h.size*.55;const was=A.copy(p);p.lerp(h.end,f*f*f*.96+f*.04);h.w.visible=u>OUT;h.w.scale.setScalar(Math.max(.001,h.size*grow));h.ball.rotation.set(.3,t*.35,.2);h.band.material.uniforms.t.value=t;const x=h.ball.material.uniforms;x.h.value=hot;x.t.value=t;B.copy(h.end).sub(h.from).normalize();x.d.value.copy(B).transformDirection(cam.matrixWorldInverse);h.fire.quaternion.setFromUnitVectors(sc.set(0,1,0),B.negate());const y=h.fire.material.uniforms;y.k.value=hot*(.35+.65*f)*.9;y.t.value=t;h.fire.scale.set(1,.3+.9*f,1);h.fire.visible=hot>.02;
      if(dt>0&&u>OUT)for(let i=0;i<(f>0?14:4);i++){const v=V(rr(1),rr(1),rr(1)).normalize().multiplyScalar(h.size*(1+R()*.3));emit(v.clone().add(p),f>0?V(rr(1),1+R()*3,rr(1)):v.multiplyScalar(-.7),hot>.4?(i%3?'ember':'gold'):'star',f>0?.26:.14,.03,f>0?.55:.5,{soft:true})}lit(p,hot>.5?'#ff9a50':'#8fa4ff',14*cl(u*2)+50*hot*grow)}
    else{if(h.b<0){h.b=0;h.w.visible=false;h.bits.visible=true;shell(h.end,8.5,[2.6,1.3,.5]);h.piece.forEach((q,i)=>{const v=V(rr(1),.15+R(),rr(1)).normalize();q.p.copy(h.end).addScaledVector(v,h.size*.5);q.v.copy(v).multiplyScalar(4+R()*7);q.s=h.size*(.08+Math.pow(R(),2.2)*.26);q.r.set(rr(3),rr(3),rr(3))});for(let i=0;i<70;i++){const v=V(rr(1),rr(.6)+.4,rr(1)).normalize();emit(h.end.clone().addScaledVector(v,h.size*.6),v.multiplyScalar(4+R()*9),i%3?'fire':'gold',.36,.03,.5+R()*.6,{g:7,drag:1.4,soft:true})}}
      h.b+=dt;h.bits.material.uniforms.h.value=1-cl(h.b/1.5)*.75;const fade=1-cl((h.b-1.1)/.6);h.piece.forEach((q,i)=>{q.v.y-=11*dt;q.v.multiplyScalar(Math.exp(-dt*.8));q.p.addScaledVector(q.v,dt);const fl=h.floor+q.s*.6;if(q.p.y<fl){q.p.y=fl;q.v.y*=-.32;q.v.x*=.7;q.v.z*=.7}h.bits.setMatrixAt(i,mtx.compose(q.p,qt.setFromEuler(eu.set(q.r.x*h.b,q.r.y*h.b,q.r.z*h.b)),sc.setScalar(Math.max(.0001,q.s*fade))));if(dt>0&&h.b<.8&&i%3===0)emit(q.p,V(rr(.3),.4,rr(.3)),'fire',q.s*.9,.03,.35,{soft:true})});h.bits.instanceMatrix.needsUpdate=true;if(h.b<.4)lit(h.end,'#ffb070',70*(1-h.b*2.5));if(fade<=0){h.t=-1;h.b=-1;h.bits.visible=false}}}
  return{shell,
    warm(){novas??=buildNovas();shells??=buildShells();holes??=buildHoles();well??=buildWell();pl??=buildPlanet();signs.warm()},
    nova(p,size=1){novas??=buildNovas();const m=novas[ni++%6];m.q=0;m.size=size;m.a=R()*6;m.position.copy(p);m.tilt=rr(.6);B.set(1,0,0).applyQuaternion(cam.quaternion);A.set(0,1,0).applyQuaternion(cam.quaternion);for(let i=0;i<16*size;i++){const w=R()*6.283,c=Math.cos(w),s=Math.sin(w),r=size*(.2+R()*.7);emit(p.clone().addScaledVector(B,c*r).addScaledVector(A,s*r),B.clone().multiplyScalar(-s*3+c*2.4).addScaledVector(A,c*3+s*2.4).multiplyScalar(.6+size*.4),i%4?'star':'gold',.17,.02,.45+R()*.35,{soft:true,drag:2})}},
    gate:{open(i,p,size,tilt=0){holes??=buildHoles();const m=holes[i];m.position.copy(p);m.rotation.x=tilt;m.scale.setScalar(size);m.want=1;m.v=0},close(i){if(holes)holes[i].want=0}},
    well:{open(p,size){well??=buildWell();const h=well;h.m.position.copy(p);h.core.position.copy(p);h.size=size;h.want=1;h.s=h.v=h.t=0;h.b=-1;h.on=true},squeeze(){if(well)well.want=.1},burst(){if(!well)return;well.b=0;well.want=0;shell(well.m.position,6.5,[1.2,1,2.8])}},
    planet:{at:AT,show(p,to,size,floor){pl??=buildPlanet();pl.t=0;pl.b=-1;pl.from.copy(p);pl.to=to;pl.size=size;pl.floor=floor;pl.bits.visible=false;return signs.show(A.copy(p).addScaledVector(B.copy(p).sub(cam.position).setY(0).normalize(),1.8),4,OUT+.12)}},
    update(dt,t){
      if(novas)for(const m of novas){m.q+=dt/.62;m.visible=m.q<1;if(!m.visible)continue;const e=1-Math.pow(1-m.q,3);m.scale.setScalar(m.size*(.25+1.25*e));m.quaternion.copy(cam.quaternion);m.rotateX(-.5);m.rotateY(m.tilt);m.material.uniforms.a.value=m.a+e*3.2;m.material.uniforms.k.value=1.2*Math.pow(1-m.q,1.3)}
      if(shells)for(const m of shells){m.q+=dt/.75;m.visible=m.q<1;if(!m.visible)continue;m.scale.setScalar(.4+m.size*(1-Math.pow(1-m.q,3)));m.material.uniforms.k.value=Math.pow(1-m.q,1.5)}
      if(holes)for(const m of holes){const x=m.material.uniforms;x.t.value=t;if(m.want){m.v+=((1-x.k.value)*170-m.v*14)*dt;x.k.value=Math.max(0,x.k.value+m.v*dt)}else x.k.value=Math.max(0,x.k.value-dt*4);m.visible=x.k.value>.01;
        if(m.visible&&dt>0)for(let i=0;i<3;i++){const a=R()*6.283,r=1.15+R()*.5;emit(m.localToWorld(V(Math.cos(a)*r,.05,Math.sin(a)*r)),V(-Math.cos(a)*2.4-Math.sin(a)*3,.2,-Math.sin(a)*2.4+Math.cos(a)*3),i?'star':'gold',.16,.02,.5,{soft:true})}}
      if(well&&well.on){const h=well,x=h.m.material.uniforms,p=h.m.position;h.t+=dt;h.v+=((h.want-h.s)*120-h.v*15)*dt;h.s=Math.max(0,h.s+h.v*dt);if(h.b>=0){h.b+=dt;h.s=Math.max(0,h.s-dt*8)}h.m.quaternion.copy(cam.quaternion);h.m.visible=h.s>.01;h.m.scale.setScalar(Math.max(.001,h.size*h.s));x.k.value=Math.min(1,h.s*3);x.t.value=h.t*1.5;x.z.value=h.want===1?1:1.8;
        const c=h.core;c.quaternion.copy(cam.quaternion);c.visible=h.b>=0?h.b<.5:h.want<1;c.scale.setScalar(h.b>=0?h.size*(.75+h.b*2):h.size*(.42+.05*Math.sin(t*50)));c.material.uniforms.k.value=h.b>=0?1.1*Math.pow(1-cl(h.b/.5),2):.8*cl((.6-h.s)*3);
        if(dt>0&&h.b<0&&h.want===1&&h.s>.3)for(let i=0;i<9;i++){const a=R()*6.283,r=h.size*(.7+R()*.9);B.set(1,0,0).applyQuaternion(cam.quaternion).multiplyScalar(Math.cos(a)*r);A.set(0,1,0).applyQuaternion(cam.quaternion).multiplyScalar(Math.sin(a)*r);A.add(B);B.crossVectors(A,sc.set(0,0,1).applyQuaternion(cam.quaternion)).multiplyScalar(1.3);emit(A.clone().add(p),B.clone().addScaledVector(A,-1.9),i%3?(i%2?'void':'star'):'gold',.17,.02,.5,{soft:true})}
        lit(p,h.b>=0?'#c9c0ff':'#ffa860',h.b>=0?70*(1-cl(h.b*2)):20*h.s);if(h.b>.6)h.on=false}
      signs.update(dt,t);if(pl&&pl.t>=0)stepPlanet(dt,t)}}}
