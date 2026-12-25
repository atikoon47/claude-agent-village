/* The room as a pane of glass. A fight says how far (fight.js, `glass`): cracks run out from a point, the picture falls apart,
   behind it there is only the dark with the monster and the heroes in it, and then the pieces fly home.
   The pieces are flat shapes in front of the camera with a photo of the room on them (post.grab), so it costs one mesh. */
import * as T from 'three';
import { NOISE } from './world.js';
const R=Math.random;
export function makeGlass(S,cam,post){
  const u={u:{value:0},asp:{value:1},P:{value:new T.Vector2},mask:{value:0},run:{value:0},line:{value:0},pic:{value:0},t:{value:0},map:{value:null},base:{value:new T.Vector3}};
  /* pieces: rings and spokes around the point that was hit, a little crooked, some cut in two */
  const pieces=()=>{const RI=[0,.1,.25,.46,.76,1.2,1.85,3.6],N=13,at=[],L=[];for(let i=0;i<RI.length;i++){at.push([]);for(let j=0;j<N;j++){const a=(j+(i%2)*.35+(R()-.5)*.55)/N*6.2832,r=RI[i]*(i&&i<RI.length-1?.84+R()*.32:1);at[i].push([Math.cos(a)*r,Math.sin(a)*r])}}
    for(let j=0;j<N;j++){const k=(j+1)%N;L.push([[0,0],at[1][j],at[1][k]]);for(let i=1;i<RI.length-1;i++){const a=at[i][j],b=at[i+1][j],c=at[i+1][k],d=at[i][k];if(R()<.62)R()<.5?L.push([a,b,c],[a,c,d]):L.push([a,b,d],[b,c,d]);else L.push([a,b,c,d])}}
    const all=L.map(q=>({q,s:[R(),R(),R(),R()]})).sort((a,b)=>a.s[1]-b.s[1]),p=[],c=[],s=[],e=[];for(const{q,s:z}of all){const m=[0,1].map(i=>q.reduce((a,v)=>a+v[i],0)/q.length);for(let i=0;i<q.length;i++)for(const[v,k]of[[m,0],[q[i],1],[q[(i+1)%q.length],1]]){p.push(v[0],v[1],0);c.push(...m);s.push(...z);e.push(k)}}
    const g=new T.BufferGeometry;for(const[n,l,k]of[['position',p,3],['c',c,2],['s',s,4],['e',e,1]])g.setAttribute(n,new T.Float32BufferAttribute(l,k));return g};
  const m=new T.Mesh(pieces(),new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,side:T.DoubleSide,/* leaves a hole in alpha, so post.js knows where the old room still has its colours */blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor,uniforms:u,vertexShader:`attribute vec2 c;attribute vec4 s;attribute float e;uniform float u,asp,mask;uniform vec2 P;varying vec2 q,uvw;varying vec3 n;varying float E,K,F,Q;
    void main(){F=s.w;float d=length(c),M=mask>0.?1.-smoothstep(mask*.6,mask*.95,d):1.,k=clamp((u*1.32-min(1.,d/2.2)*.32),0.,1.);Q=M;K=k*step(.001,M);k*=M;q=position.xy;E=e;uvw=(P+q)/vec2(asp,1.)*.5+.5;
     float a=k*(1.2+s.x*4.6)*(s.z>.5?1.:-1.),C=cos(a),D=sin(a),w=s.w*6.2832;vec3 x=vec3(cos(w),sin(w),0.),v=vec3(q-c,0.);v=v*C+cross(x,v)*D+x*dot(x,v)*(1.-C);n=vec3(0.,0.,1.)*C+cross(x,vec3(0.,0.,1.))*D;
     vec2 o=normalize(c+vec2(.001,.002))*(.35+s.x*1.5)*(1.-pow(1.-k,1.7))*(mask>0.?mask*.75:1.)+vec2(0.,-1.5*k*k*(mask>0.?mask*.5:1.));float z=k*(s.y*1.5-.55)+v.z*.7,f=1./max(.12,1.-z*.62);gl_Position=vec4((P+(c+o+v.xy)*f)/vec2(asp,1.),0.,1.);}`,
    fragmentShader:`varying vec2 q,uvw;varying vec3 n;varying float E,K,F,Q;uniform float line,run,pic,t,u;uniform sampler2D map;void main(){if(Q<.01||uvw.x<0.||uvw.x>1.||uvw.y<0.||uvw.y>1.)discard;float w=max(fwidth(E),.0004),ed=smoothstep(1.-w*1.5,1.-w*.4,E),gl=smoothstep(1.-w*9.,1.,E),r=length(q);
     if(pic<.5){float on=smoothstep(run,run*.9,r)*line*min(1.,Q*2.);float a=min(1.,ed*on*(.45+.55*F)+gl*on*.06+on*F*F*.08);if(a<.01)discard;gl_FragColor=vec4(mix(vec3(.45,1.,.85),vec3(1.15,1.75,1.5)*(.6+.4*line),ed),a);return;}
     vec3 N=normalize(n);float f=abs(N.z);vec3 c=texture2D(map,clamp(uvw+N.xy*.03*min(1.,K*3.),0.,1.)).rgb*(.35+.65*f);float g=pow(max(0.,dot(N,normalize(vec3(.35,.5,.8)))),30.)*smoothstep(.02,.2,K);if(N.z<0.){c=c*.3+vec3(.02,.09,.07);}c+=vec3(.7,1.7,1.35)*g*.9+vec3(.02,.11,.08)*(1.-f);c=mix(c,vec3(.9,2.1,1.65),ed*.7+gl*.07);gl_FragColor=vec4(c,1.-smoothstep(.9,1.,K));}`}));m.frustumCulled=false;m.renderOrder=100;m.visible=false;S.add(m);
  /* the dark behind it */
  const dark=NOISE+`uniform float t;vec3 dark(vec3 d){vec3 c=vec3(.0025,.005,.006);float a=ns(d*2.2+vec3(0.,t*.05,0.)),b=ns(d*5.+3.);c+=vec3(.006,.04,.028)*smoothstep(.5,.95,a*.7+b*.3);float r=abs(ns(d*vec3(1.7,2.6,1.7)+9.)-.5);c+=vec3(.12,.9,.62)*smoothstep(.011,.0,r)*.55+vec3(.02,.16,.11)*smoothstep(.07,.0,r)*.6;vec3 g=d*58.,k=floor(g);float h=h1(k);c+=vec3(1.5,2.,1.8)*step(.985,h)*smoothstep(.32,.05,length(fract(g)-.5));return c;}`;
  const quad=new T.PlaneGeometry(2,2),dirV='uniform vec2 P;uniform float asp;varying vec3 d;varying vec2 o;void main(){vec4 e=inverse(projectionMatrix)*vec4(position.xy,1.,1.);d=transpose(mat3(viewMatrix))*(e.xyz/e.w);o=position.xy*vec2(asp,1.)-P;gl_Position=vec4(position.xy,.9999,1.);}';
  const sky=new T.Mesh(quad,new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:u,vertexShader:dirV,fragmentShader:'varying vec3 d;varying vec2 o;'+dark+'void main(){gl_FragColor=vec4(dark(normalize(d)),1.);}'}));sky.renderOrder=-10;
  const patch=new T.Mesh(quad,new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:u,vertexShader:dirV,fragmentShader:'varying vec3 d;varying vec2 o;uniform float mask,u;'+dark+'void main(){float r=length(o)/mask,k=smoothstep(.0,.12,u);gl_FragColor=vec4(dark(normalize(d)*1.7)+vec3(.2,1.6,1.1)*smoothstep(.06,.0,abs(r-.9*k))*.5,(1.-smoothstep(.86*k,.92*k+.001,r))*.8);}'}));patch.renderOrder=90;
  // something to stand on: rings and spokes on black glass
  const deck=new T.Mesh(new T.PlaneGeometry(2,2).rotateX(-Math.PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:u,vertexShader:'varying vec2 o;void main(){o=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 o;uniform float t;void main(){float r=length(o)*12.,a=atan(o.y,o.x)/6.2832*24.,w=fwidth(r),x=abs(fract(r-t*.7)-.5),y=abs(fract(a)-.5);float l=smoothstep(.5-w*1.4,.5,x)*.5+smoothstep(.5-fwidth(a)*1.4,.5,y)*step(1.,r)*.3*step(fwidth(a),.4);gl_FragColor=vec4(vec3(.12,1.,.7)*l*exp(-r*.22),1.);}'}));deck.renderOrder=-5;
  for(const o of[sky,patch,deck]){o.frustumCulled=false;o.visible=false;S.add(o)}
  const own=new Set([m,sky,deck]),p=new T.Vector3,e=new T.Vector3,off=[];let shot='';u.map.value=null;
  const hide=()=>{m.visible=sky.visible=patch.visible=deck.visible=false},back=()=>{for(const o of off)o.visible=true;off.length=0};
  return{meshes:[m,sky,patch,deck],
    // once a frame, before the picture is drawn. full: we are in that room, so the room itself can go; keep: what stays
    before(a,full,t,keep){hide();const g=a&&a.glass;if(!g||!g.phase){shot='';return 0}
      p.copy(g.p).project(cam);u.asp.value=cam.aspect;u.P.value.set(p.x*cam.aspect,p.y);u.t.value=t;u.run.value=g.run;u.line.value=g.line;u.u.value=g.u;e.copy(g.p).addScaledVector(new T.Vector3(1,0,0).applyQuaternion(cam.quaternion),5.2).project(cam);u.mask.value=full?0:Math.abs(e.x-p.x)*cam.aspect;
      const open=g.phase==='out'||g.phase==='in',id=a.key+g.id+g.phase;if(open&&!g.still){
        // the photo: the room as it is now, once when it breaks and once more before the pieces come home
        if(shot!==id){post.shoot();u.map.value=post.grab();shot=id}
        u.pic.value=1;m.visible=true;if(full){sky.visible=deck.visible=true;deck.position.set(a.room.at.x,a.room.at.y+.02,a.room.at.z);deck.scale.setScalar(12);for(const o of S.children)if(o.visible&&!own.has(o)&&!keep(o)){o.visible=false;off.push(o)}return 1}patch.visible=true;return 0}
      u.pic.value=0;m.visible=g.line>.01;return 0},
    after(){back()}}}
