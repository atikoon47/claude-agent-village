/* The signs the Stargazer draws in the sky before the planet falls: the twelve of the zodiac, one after another
   in a shuffled order, and now and then Orion, bigger than all of them.
   Each is [name, the body as fat strokes [width, path], the stars, how the stars are joined, colours], on a 100 x 100 sheet. */
import * as T from 'three';
import { NOISE } from './world.js';
// colours by element: [the body, the lines]
const F=[[2.3,.55,.16],[3.4,1.5,.4]],E=[[.5,1.5,.45],[2.6,2.2,.6]],A=[[.35,1.0,2.3],[1.0,2.1,3.3]],W=[[1.15,.4,2.4],[1.9,1.2,3.6]],O=[[2.5,1.5,.4],[3.8,2.7,1.0]];
const SIGNS={
  aries:['ราศีเมษ',[[25,'M34 54H60'],[6,'M27 60V86M38 62V86M58 62V86M67 58V86'],[14,'M64 48L75 36'],[11,'M77 35L87 41'],[5,'M77 29C66 18 54 28 60 39C65 46 74 41 70 34']],[[20,52],[54,40],[75,34],[87,42]],'0-1-2-3',F],
  taurus:['ราศีพฤษภ',[[30,'M30 54H56'],[8,'M20 60V88M32 64V88M54 64V88M65 58V88'],[22,'M58 48L72 44'],[15,'M76 44L86 55'],[4.5,'M74 35C66 26 68 14 76 10M84 40C94 36 98 24 94 14'],[3,'M14 48C6 54 8 66 6 74']],[[76,10],[76,36],[94,14],[86,42],[84,56],[58,46],[18,50],[20,86],[62,86]],'0-1-5-6-7 2-3-4-5-8',E],
  gemini:['ราศีเมถุน',[[15,'M35 18V18.1M65 18V18.1'],[13,'M35 34V56M65 34V56'],[6.5,'M32 58L28 88M38 58L40 88M62 58L60 88M68 58L72 88'],[5.5,'M36 33L50 42L64 33M32 33L18 48L20 58M68 33L82 48L80 58']],[[35,18],[35,36],[34,58],[28,88],[65,18],[65,36],[66,58],[72,88],[50,42],[18,48],[82,48]],'0-1-2-3 4-5-6-7 1-8-5 1-9 5-10',A],
  cancer:['ราศีกรกฎ',[[32,'M42 60H58'],[6,'M32 52C16 46 16 34 25 28M68 52C84 46 84 34 75 28'],[8,'M25 28L20 14M25 28L37 17M75 28L80 14M75 28L63 17'],[3.5,'M30 62L12 60L8 70M31 68L16 72L13 84M70 62L88 60L92 70M69 68L84 72L87 84'],[4,'M45 46V38M55 46V38']],[[25,26],[42,54],[58,52],[75,26],[50,76]],'0-1-2-3 1-4-2',W],
  leo:['ราศีสิงห์',[[22,'M28 56H60'],[36,'M71 40V40.1'],[12,'M78 43L87 47'],[8,'M22 60L18 88M34 62V88M58 62V88M68 56L76 86'],[4,'M18 52C4 46 4 30 14 24'],[8,'M14 24L17 20']],[[84,26],[73,20],[62,29],[66,42],[72,58],[32,62],[16,54],[30,45],[20,86]],'0-1-2-3-4-5-6-7-3 5-8',F],
  virgo:['ราศีกันย์',[[14,'M48 16V16.1'],[7,'M42 16C36 26 38 32 36 38'],[13,'M48 32V48'],[22,'M47 58L42 80M50 58L56 80'],[5,'M53 32L70 42L78 34M43 32L28 42L24 54'],[3,'M78 34V14M78 26L84 20M78 26L72 20M78 20L84 14M78 20L72 14']],[[48,16],[48,34],[70,42],[78,16],[28,42],[24,54],[46,54],[36,86],[62,86]],'0-1-2-3 1-4-5 1-6-7 6-8',E],
  libra:['ราศีตุลย์',[[5,'M18 28L50 22L82 28M50 14V84M34 86H66'],[2,'M18 28L6 58M18 28L30 58M82 28L70 58M82 28L94 58'],[8,'M8 60C12 68 24 68 28 60M72 60C76 68 88 68 92 60']],[[50,16],[18,28],[82,28],[18,64],[82,64],[50,84]],'0-1-3 0-2-4 1-2 0-5',A],
  scorpio:['ราศีพิจิก',[[17,'M64 52L46 62'],[10,'M46 62C28 76 12 68 14 48C16 32 28 24 38 28'],[5,'M38 28L45 40'],[6,'M67 46C68 32 74 26 82 24M71 57C84 60 92 54 93 44'],[7,'M82 24L94 18M82 24L92 30M93 44L99 34M93 44L86 36'],[3,'M60 44L52 32M54 48L44 40M66 62L74 76M58 66L62 80M50 70L50 84']],[[92,18],[82,24],[68,46],[93,46],[70,56],[56,58],[42,66],[26,70],[14,54],[20,34],[36,27],[45,40]],'0-1-2-5 3-4-5-6-7-8-9-10-11',W],
  sagitt:['ราศีธนู',[[20,'M20 62H46'],[7,'M12 66L8 90M22 68L26 90M42 68L38 90M50 62L62 74L58 88'],[14,'M50 58V38'],[14,'M51 23V23.1'],[5.5,'M50 37H80M50 38L40 46L50 40'],[4,'M74 10C94 24 94 52 74 66'],[1.6,'M74 10L46 38L74 66M46 38H98'],[4,'M10 56C2 62 4 74 2 80']],[[74,10],[88,38],[74,66],[50,38],[51,22],[48,60],[14,60],[8,88],[60,74],[98,38]],'0-1-2-3-0 4-3-5-6-7 5-8 3-1-9',F],
  capri:['ราศีมังกร',[[20,'M60 52L46 58'],[13,'M46 58C28 68 16 58 20 42'],[7,'M20 42L8 32M20 42L30 28'],[13,'M64 46L72 32'],[10,'M74 30L85 38'],[4,'M72 24C64 14 54 14 48 20M76 24C72 10 62 4 54 6'],[6.5,'M62 60L74 70L68 82M54 64L60 78L52 88']],[[50,18],[72,27],[85,38],[66,46],[74,70],[42,66],[24,60],[20,42],[8,32],[30,28]],'0-1-2 1-3-4 3-5-6-7-8 7-9',E],
  aqua:['ราศีกุมภ์',[[14,'M34 18V18.1'],[14,'M34 34V54'],[7,'M31 58L26 90M38 58L44 90'],[5.5,'M37 32L56 28M30 32L20 46L28 54'],[13,'M56 24L68 30'],[4.5,'M75 34C84 42 70 50 80 58C90 66 74 74 84 88M68 38C76 46 62 54 70 62C78 70 64 78 72 90']],[[34,18],[34,34],[20,46],[56,26],[72,32],[74,46],[80,58],[79,72],[84,88],[34,56],[26,88],[44,88]],'0-1-3-4-5-6-7-8 1-2 1-9-10 9-11',A],
  pisces:['ราศีมีน',[[15,'M22 24L40 20M72 66L80 48'],[6,'M20 25L8 16M20 25L8 34M71 68L58 74M71 68L74 84'],[2.4,'M46 19C62 20 40 60 30 84C46 78 60 74 66 72']],[[12,24],[26,16],[44,20],[50,38],[40,62],[30,84],[52,78],[70,70],[70,52],[82,42],[86,56]],'0-1-2-0 2-3-4-5-6-7-8-9-10-7',W],
  orion:['นายพราน',[[13,'M50 15V15.1'],[17,'M41 34H59'],[21,'M50 38V52'],[15,'M45 57L42 67M55 57L58 67'],[9,'M44 64L36 78L34 95M57 64L66 78L67 94'],[7,'M41 30L25 26L22 12'],[9,'M22 12L32 0'],[6,'M59 30L78 32'],[6,'M78 12C90 24 90 42 80 56']],[[50,14],[37,30],[64,30],[44,51],[50,49],[56,47],[34,93],[67,92],[25,26],[22,11],[33,0],[80,32],[79,12],[88,34],[80,56]],'0-1-3-4-5-2-0 3-6 5-7 6-7 1-8-9-10 2-11-13 12-13-14',O]
};
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),R=Math.random,rr=k=>(R()-.5)*2*k,cl=x=>Math.max(0,Math.min(1,x)),io=x=>x*x*(3-2*x);
const MAX=16,PX=512,at=([x,y])=>V((x-50)/54,(46-y)/54,0);          // the sheet, laid on a square from -1 to 1
const RARE=1/10;                                                     // how often Orion turns up

const BODY=`varying vec2 u;uniform sampler2D m;uniform vec3 c;uniform float k,z,t;
void main(){vec2 s=texture2D(m,u).rg;float n=ns(vec3(u*7.,t*.25))*.6+ns(vec3(u*17.,3.-t*.2))*.4,on=smoothstep(n-.12,n+.12,k*1.25-.12);
 float a=smoothstep(.3,.7,s.r),rim=a*(1.-smoothstep(.55,.93,s.g)),out_=(1.-a)*s.g;vec2 g=u*46.,i=floor(g);float h=h1(vec3(i,2.));
 vec3 col=c*(a*(.06+1.5*n*n*n)+rim*.85+out_*out_*.7)+vec3(2.6,2.5,3.)*a*step(.9,h)*smoothstep(.28,0.,length(fract(g)-.5))*(.5+.5*sin(t*5.+h*90.));
 col+=(c*.5+vec3(1.1))*z*(a*1.1+out_*.5);gl_FragColor=vec4(col*on,a*.62*on);}`;

export function makeSigns(S,cam,emit){
  let h=null,bag=[];
  const pen=document.createElement('canvas');pen.width=pen.height=PX;
  function build(){const g=new T.Group,tex=new T.CanvasTexture(pen),star=[],line=[];tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;
    const body=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{m:{value:tex},c:{value:new T.Color()},k:{value:0},z:{value:0},t:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:NOISE+BODY}));body.renderOrder=1;g.add(body);
    const oct=new T.OctahedronGeometry(1),bar=new T.BoxGeometry(1,1,1).translate(.5,0,0),white=new T.MeshBasicMaterial({color:new T.Color(3.6,3.4,3.8)}),ink=new T.MeshBasicMaterial;
    for(let i=0;i<MAX;i++){const s=new T.Mesh(oct,white),l=new T.Mesh(bar,ink);g.add(s,l);star.push(s);line.push(l)}
    g.traverse(o=>o.frustumCulled=false);g.visible=false;S.add(g);return{g,tex,body,star,line,ink,t:-1,size:1,hold:2,n:0,m:0}}
  // the body: once sharp in red, once soft in green, so the light can follow its edge
  function draw(strokes){const c=pen.getContext('2d'),k=PX/108;c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.filter='none';c.fillStyle='#000';c.fillRect(0,0,PX,PX);c.globalCompositeOperation='lighter';
    const one=document.createElement('canvas');one.width=one.height=PX;const o=one.getContext('2d');o.setTransform(k,0,0,k,4*k,8*k);o.lineCap=o.lineJoin='round';
    for(const[color,blur]of[['#0f0',9],['#f00',1.2]]){o.strokeStyle=color;for(const[w,d]of strokes){o.lineWidth=w;o.stroke(new Path2D(d))}c.filter=`blur(${blur}px)`;c.drawImage(one,0,0)}c.filter='none'}
  const next=()=>{if(R()<RARE)return'orion';if(!bag.length)bag=Object.keys(SIGNS).filter(k=>k!=='orion').sort(()=>R()-.5);return bag.pop()};
  return{
    names:Object.keys(SIGNS),
    warm(){h??=build()},
    // draws one sign round p; it lasts `hold` seconds and then breaks up. Gives back its name
    show(p,size,hold,want){h??=build();const k=want||next(),[name,strokes,stars,join,[c,l]]=SIGNS[k];draw(strokes);h.tex.needsUpdate=true;h.body.material.uniforms.c.value.setRGB(...c);h.ink.color.setRGB(...l);
      h.t=0;h.hold=hold;h.rare=k==='orion';h.size=size*(h.rare?1.2:1);h.g.position.copy(p);if(h.rare)h.g.position.y+=size*.12;h.n=stars.length;h.star.forEach((m,i)=>{m.visible=false;if(i<h.n)m.position.copy(at(stars[i]))});
      const seg=join.split(' ').flatMap(s=>{const a=s.split('-');return a.slice(1).map((b,i)=>[at(stars[a[i]]),at(stars[b])])});h.m=seg.length;h.line.forEach((m,i)=>{m.visible=false;if(i<h.m){const[a,b]=seg[i],d=b.clone().sub(a);m.position.copy(a);m.rotation.z=Math.atan2(d.y,d.x);m.l=d.length()}});return name},
    update(dt,t){if(!h||h.t<0)return;const u=h.t+=dt,end=cl((u-h.hold)/.38),x=h.body.material.uniforms;h.g.visible=end<1;if(end>=1){h.t=-1;return}
      h.g.quaternion.copy(cam.quaternion);h.g.scale.setScalar(h.size*(.96+.04*cl(u))*(1+end*end*.35));
      const thin=1-end;h.star.forEach((m,i)=>{if(i>=h.n)return;const q=cl((u-i*.75/h.n)*7);if(q>0&&!m.visible)for(let j=0;j<6;j++)emit(m.getWorldPosition(V()),V(rr(1.7),rr(1.7),rr(1.7)),j%2?'star':'gold',.17,.02,.45,{soft:true});m.visible=q>0;m.scale.setScalar(Math.max(.001,(.028+.05*(1-q)+.006*Math.sin(t*8+i*2))*thin));m.scale.y*=1.6});
      h.line.forEach((m,i)=>{if(i>=h.m)return;const q=io(cl((u-.28-i*.75/h.m)*5));m.visible=q>0;m.scale.set(Math.max(.001,q*m.l),.0085*thin+.0005,.0085*thin+.0005)});
      x.t.value=t;x.k.value=io(cl((u-.95)/.55))*(1-end);x.z.value=.35*Math.exp(-Math.pow((u-1.5)/.12,2))+1.1*io(cl((u-h.hold+.18)/.18))*(1-end);
      if(end>0&&dt>0)for(let i=0;i<12;i++){const s=h.star[Math.floor(R()*h.n)],p=V(rr(.8),rr(.8),0);if(i%2)p.copy(s.position).multiplyScalar(.7+R()*.4);const w=h.g.localToWorld(p.clone());emit(w,p.applyQuaternion(cam.quaternion).multiplyScalar(4+R()*4),i%3?'star':'gold',.2,.02,.6,{soft:true,drag:1.5})}}}}
