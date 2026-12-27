/* The people: one jointed figure, dressed four ways, and the poses it moves between. */
import * as T from 'three';
import { pourer, slab, cyl, sph, ground } from './world.js';
import { makeDemon } from './abyss.js';
import { galaxyOrb, skyCloth } from './cosmos.js';
import { MORE } from './crew.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),L=(a,b,t)=>a+(b-a)*t,UP=V(0,1,0);
const cloth=new T.MeshLambertMaterial({vertexColors:true}),steel=new T.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.8,flatShading:true}),holy=new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.22,flatShading:true,emissive:'#3a2c18',emissiveIntensity:.5}),glowM=c=>new T.MeshBasicMaterial({color:c});
const cap=(r,h)=>new T.CapsuleGeometry(r,h,5,12),tor=(a,b,n=22,arc=6.2832)=>new T.TorusGeometry(a,b,7,n,arc);

/* a pose is a set of joint angles; a clip is poses in time. 'in' hits hard at the end, 'out' leaves fast and settles.
   b. body, h. head, r. and l. arms (x lifts forward, y swings across), re/le elbows, rw wrist, ll/lk rl/rk hips and knees, f spin of the whole figure */
const Z0={bx:0,by:0,bz:0,hx:0,hy:0,rx:0,ry:0,rz:-.12,re:0,rw:0,rv:0,lx:0,ly:0,lz:.12,le:0,sy:1.2,sp:0,ll:0,lk:0,rl:0,rk:0,f:0,up:0,sq:1};
const G={bx:.14,by:-.35,hy:.3,rx:-.45,ry:-.45,re:-1.15,rw:.45,lx:-.85,ly:-.25,le:-.95,sy:.35,ll:-.45,lk:.45,rl:.35,rk:.4};
const MG={bx:.04,by:-.2,hy:.18,rx:-.55,ry:-.35,re:-1.05,rw:.1,lx:-.35,le:-.7,ll:-.12,lk:.1,rl:.12,rk:.12};
const SG={bx:-.04,by:-.24,hy:.2,hx:-.04,rx:-1.05,ry:-.2,re:-1.0,rw:0,lx:.2,ly:.35,le:-.35,ll:-.22,lk:.42,rl:.1,rk:.22};
const DG={bx:.18,by:-.5,hy:.42,hx:.05,rx:-.7,ry:-.25,re:-1.2,rw:-.35,lx:.15,ly:.25,le:-.55,ll:-.5,lk:.55,rl:.4,rk:.45};
const c=(dur,keys,o={})=>({dur,keys,...o});
const CL={
  knight:{
    guard:c(1,[[0,G]],{breathe:1}),
    crouch:c(.25,[[0,G],[.16,{...G,bx:.5,by:-.7,ll:-1.0,lk:1.35,rl:-.1,rk:1.2,rx:.35,re:-.9,rw:.2,sq:.94},'out']]),
    dash:c(.3,[[0,{...G,bx:.75,by:-.9,rx:.7,ry:-.5,re:-.4,rw:-.4,ll:-1.1,lk:.7,rl:.9,rk:.5,hx:-.45,sq:1.05}]]),
    slashA:c(.4,[[0,{...G,by:-1.0,rx:-1.35,ry:-1.9,re:-.5,rw:1.0,bx:.15,ll:-.6,lk:.6,rl:.4,rk:.3}],[.1,{by:-1.25,ry:-2.2}],[.2,{by:.75,rx:-1.3,ry:.75,re:-.05,rw:1.45,bx:.35,ll:-.85,lk:.75,rl:.65,rk:.25},'in'],[.4,{by:.95,ry:1.05,rx:-1.1},'out']],{trail:[.1,.27]}),
    slashB:c(.42,[[0,{...G,by:.95,rx:-1.1,ry:1.05,re:-.2,rw:1.4,bx:.3,ll:-.85,lk:.75,rl:.65,rk:.25}],[.09,{by:1.15,ry:1.35,rx:-.75,re:-.7}],[.2,{by:-1.0,rx:-1.9,ry:-1.3,re:-.05,rw:1.4,bx:.05},'in'],[.42,{by:-1.2,ry:-1.6,rx:-2.1},'out']],{trail:[.09,.27]}),
    heavy:c(.85,[[0,{...G}],[.28,{bx:-.35,by:-.25,rx:-2.95,ry:-.1,re:-.75,rw:.1,lx:-2.5,ly:-.5,le:-.8,sy:1.3,ll:-.75,lk:.5,rl:.2,rk:.25,hx:.15,up:.12,sq:1.06},'out'],[.35,{bx:-.4}],[.43,{bx:.85,by:.15,rx:-.95,re:0,rw:1.35,lx:-.6,ly:0,le:-.6,ll:-1.05,lk:1.0,rl:.75,rk:.45,hx:-.5,up:0,sq:.93},'in'],[.62,{bx:.8}],[.85,{...G},'io']],{trail:[.32,.5]}),
    hop:c(.45,[[0,{...G,bx:.35,ll:-.9,lk:1.2,rl:-.2,rk:.9}],[.2,{...G,bx:-.12,ll:-.9,lk:1.1,rl:.1,rk:1.0,rx:-.9,lx:-1.3},'out'],[.45,{...G,bx:.32,ll:-.8,lk:1.0,rl:.1,rk:.85},'in']]),
    roll:c(.55,[[0,{...G,bx:.8,ll:-1.7,lk:2.1,rl:-1.5,rk:2.1,rx:-1,re:-1.6,lx:-1,le:-1.6,f:0}],[.46,{f:6.283},'lin'],[.55,{...G,bx:.5,ll:-1,lk:1.3,rl:0,rk:1.1,f:6.283}]],{wrap:1}),
    block:c(.3,[[0,G],[.22,{bx:.42,by:.45,hx:-.1,hy:-.35,lx:-1.35,ly:-.35,le:-.45,sy:0,sp:-.12,rx:.35,ry:-.4,re:-.7,rw:.2,ll:-.95,lk:1.25,rl:.55,rk:.85,sq:.96},'out']],{tremble:1}),
    leap:c(.75,[[0,{...G,bx:-.1,rx:-2.9,re:-.6,lx:-2.2,le:-.7,ll:-.3,rl:.4,sy:1.3,sq:1.1}],[.36,{bx:-.5,rx:-3.05,ry:0,re:-.95,rw:-.2,lx:-2.8,ly:-.4,le:-1,ll:-1.2,lk:1.7,rl:.35,rk:1.4,hx:.25},'out'],[.56,{bx:-.55}],[.68,{bx:.95,rx:-.75,re:0,rw:1.4,lx:-.5,le:-.5,ll:-.5,lk:.5,rl:.5,rk:.6,hx:-.6},'in'],[.75,{bx:1}]],{trail:[.53,.75]}),
    land:c(.6,[[0,{...G,bx:1.0,ll:-1.35,lk:2.0,rl:-.35,rk:1.75,rx:-.3,re:-.2,rw:1.0,lx:.5,hx:-.6,sq:.88}],[.22,{sq:1}],[.6,{...G},'io']]),
    flung:c(.65,[[0,{...Z0,bx:-.7,rx:-1.9,ry:-1.2,lx:-1.9,ly:1.2,ll:-1.0,lk:.5,rl:-.6,rk:.7,hx:.5,f:-.5,rw:-1}],[.6,{f:-5.4},'lin']]),
    slump:c(1,[[0,{...Z0,bx:-.25,rx:-.5,ry:-.9,re:-.1,rw:1.5,lx:-.5,ly:.9,le:-.1,ll:-1.5,lk:.1,rl:-1.35,rk:.3,hx:-.4,f:0,sq:.9}],[.25,{bx:.3,hx:.55,sq:1},'out']],{dizzy:1}),
    rise:c(.8,[[0,{...Z0,bx:.3,ll:-1.5,rl:-1.35,hx:.5}],[.35,{bx:.8,ll:-1.4,lk:1.9,rl:.2,rk:1.7,rx:-.6,re:-.3,rw:1.4,hx:.1},'io'],[.8,{...G},'io']]),
    brace:c(.4,[[0,G],[.25,{bx:.5,by:.3,lx:-1.7,ly:-.5,le:-.8,sy:0,ll:-.9,lk:1.0,rl:.7,rk:.7,hx:.2},'out']],{tremble:1}),
  },
  mage:{
    guard:c(1,[[0,MG]],{breathe:1}),
    cast:c(.6,[[0,MG],[.17,{bx:-.18,by:-.7,rx:-1.7,ry:-.9,re:-1.2,rw:-.2,lx:-1.2,ly:.3,le:-.8},'out'],[.29,{bx:.28,by:.55,rx:-1.55,ry:.1,re:-.05,rw:.85,lx:.4,le:-.4,ll:-.5,lk:.4,rl:.3},'in'],[.42,{bx:.24}],[.6,MG]]),
    castBig:c(.95,[[0,MG],[.36,{bx:-.35,by:-.6,rx:-2.6,ry:-.5,re:-.6,rw:.5,lx:-2.2,ly:.4,le:-.5,hx:-.2,up:.08},'out'],[.5,{bx:.42,by:.6,rx:-1.4,ry:.1,re:0,rw:.8,lx:.5,le:-.3,ll:-.6,lk:.5,rl:.4,up:0},'in'],[.7,{bx:.38}],[.95,MG]]),
    ward:c(.35,[[0,MG],[.25,{bx:.2,rx:-1.5,ry:0,re:-.35,rw:.2,lx:-1.5,ly:-.1,le:-.2,ll:-.4,lk:.4,rl:.3,rk:.4,hx:.05},'out']],{tremble:1}),
    worry:c(.4,[[0,MG],[.2,{bx:-.15,rx:-.9,re:-1.3,lx:-2.0,le:-1.7,ly:-.3,hx:-.1},'out']],{breathe:1}),
    grand:c(2.6,[[0,MG],[.4,{bx:.3,rx:-1.1,re:-.6,lx:-1.1,le:-.8},'out'],[.75,{bx:-.35,rx:-2.8,ry:-.1,re:-.15,rw:1.3,lx:-2.7,ly:.2,le:-.1,hx:-.3,up:.45},'out'],[2.2,{up:.6}],[2.6,{...MG,up:0},'io']],{tremble:1}),
    brace:c(.4,[[0,MG],[.25,{bx:.35,rx:-1.2,re:-1,lx:-2.0,ly:-.5,le:-1.2,hx:.3,ll:-.4,lk:.4,rl:.4},'out']],{tremble:1}),
  },
  star:{
    guard:c(1,[[0,SG]],{breathe:1}),
    cast:c(.6,[[0,SG],[.18,{bx:-.2,by:-.95,rx:-1.9,ry:-1.2,re:-1.1,lx:-1.1,ly:.3,le:-.5},'out'],[.28,{bx:.35,by:.65,rx:-1.5,ry:.3,re:-.05,lx:.5,le:-.4,ll:-.7,lk:.6,rl:.5,rk:.2},'in'],[.46,{bx:.3}],[.6,SG]]),
    turn:c(1.5,[[0,SG],[.2,{bx:.1,by:-.3,rx:-1.6,ry:-1.0,re:-.2,lx:-1.6,ly:1.0,le:-.2,ll:-.6,lk:.5,rl:.5,rk:.3},'out'],[.45,{by:.35,rx:-2.0,lx:-1.2}],[.7,{by:-.35,rx:-1.2,lx:-2.0}],[.95,{by:.35,rx:-2.0,lx:-1.2}],[1.15,{bx:-.15,by:0,rx:-2.7,re:-.2,lx:-2.7,le:-.2},'out'],[1.28,{bx:.45,rx:-1.0,lx:-1.0,ry:0,ly:0},'in'],[1.5,SG]]),
    ward:c(.35,[[0,SG],[.2,{bx:.25,by:0,hy:0,rx:-1.5,ry:-.15,re:-.15,lx:-1.5,ly:.15,le:-.15,ll:-.7,lk:.6,rl:.55,rk:.5},'out']],{tremble:1}),
    ride:c(.6,[[0,{...SG,bx:.25,by:-.7,rx:-1.5,ry:-1.1,re:-.1,lx:-1.5,ly:1.1,le:-.1,ll:-.7,lk:1.1,rl:.1,rk:.8}],[.5,{bx:.05,by:-.5}],[.6,SG]]),
    draw:c(3.1,[[0,SG],[.3,{bx:-.12,by:-.3,rx:-2.7,ry:-.6,re:-.1,lx:-.3,le:-1.1,hx:-.35},'out'],[.6,{rx:-3.0,ry:.45}],[.9,{rx:-2.5,ry:.2}],[1.2,{rx:-2.8,ry:-.6}],[1.45,{bx:-.35,by:-.5,rx:-3.0,ry:-.1,lx:-2.9,ly:.1,le:-.1,up:.25},'out'],[1.9,{bx:-.42,up:.3}],[2.1,{bx:.9,by:.1,rx:-.9,re:0,lx:-.9,ly:0,hx:-.55,ll:-1.1,lk:1.2,rl:.6,rk:.6,up:0,sq:.92},'in'],[2.6,{bx:.85,sq:1}],[3.1,SG]]),
    gate:c(3.2,[[0,SG],[.14,{bx:-.2,rx:-2.7,re:-.3,lx:-.4,up:.08},'out'],[.3,{bx:.95,by:.25,rx:-.75,ry:.1,re:0,lx:.7,ly:.4,le:-.3,ll:-1.45,lk:1.6,rl:.25,rk:1.55,hx:-.6,up:0,sq:.94},'in'],[1.15,{sq:1}],[1.5,{bx:-.3,by:0,rx:-2.9,ry:-.35,re:-.1,lx:-2.9,ly:.35,le:-.1,ll:-.5,lk:.4,rl:.4,rk:.3,hx:-.35,up:.1},'out'],[2.02,{bx:-.4,up:.16}],[2.2,{bx:.85,rx:-.7,ry:0,lx:-.7,ly:0,ll:-1.1,lk:1.2,rl:.6,rk:.6,hx:-.5,up:0,sq:.92},'in'],[2.6,{sq:1}],[3.2,SG]]),
    // holds up a world, and brings it down
    starfall:c(4.75,[[0,SG],[.35,{bx:-.2,by:0,hy:0,rx:-2.8,ry:-.45,re:-.15,lx:-2.8,ly:.45,le:-.15,hx:-.4,up:.25},'out'],[1.2,{bx:-.28,ry:-.6,ly:.6,up:.75},'io'],[3.0,{bx:-.4,rx:-3.05,lx:-3.05,up:.95}],[3.15,{bx:-.45,up:1.0}],[3.55,{bx:.85,rx:-.85,ry:.1,re:0,lx:-.85,ly:-.1,le:0,hx:-.6,ll:-.8,lk:1.0,rl:.5,rk:.5,up:.45,sq:.95},'in'],[4.05,{bx:.7,up:.3,sq:1}],[4.75,{...SG,up:0,sq:1}]],{tremble:1}),
    // opens the dark between the hands, closes a fist on it, lets go
    pit:c(4.0,[[0,SG],[.3,{bx:-.2,by:-.3,hy:.1,rx:-2.9,ry:-.1,re:-.1,lx:-.2,ly:.6,le:-.4,hx:-.35,up:.2},'out'],[.75,{by:0,rx:-2.3,ry:-.95,lx:-2.3,ly:.95,re:-.35,le:-.35,up:.5},'io'],[1.7,{rx:-2.0,ry:-.5,lx:-2.0,ly:.5,re:-.7,le:-.7,up:.65}],[2.15,{rx:-1.75,ry:.3,re:-1.0,lx:-1.75,ly:-.3,le:-1.0,bx:.15,hx:0,up:.55},'io'],[2.5,{bx:.2}],[2.6,{bx:-.25,rx:-1.6,ry:-1.45,re:0,lx:-1.6,ly:1.45,le:0,hx:-.3,sq:1.05},'out'],[2.88,{bx:.6,rx:-.6,ry:-.2,lx:-.6,ly:.2,up:.2,sq:.95},'in'],[4.0,{...SG,up:0,sq:1}]],{tremble:1}),
    galaxy:c(3.5,[[0,SG],[.4,{bx:-.25,by:0,hy:0,rx:-2.3,ry:-1.0,re:-.1,lx:-2.3,ly:1.0,le:-.1,ll:-.5,lk:.35,rl:.4,rk:.25,hx:-.3,up:.1},'out'],[1.0,{rx:-1.9,ry:-1.35,lx:-1.9,ly:1.35,up:.22}],[1.55,{bx:-.3,up:.3}],[2.05,{bx:.2,rx:-1.35,ry:.42,re:-.55,lx:-1.35,ly:-.42,le:-.55,ll:-.7,lk:.8,rl:.5,rk:.6,hx:.1,up:0,sq:.96},'io'],[2.42,{bx:.26}],[2.52,{bx:-.18,rx:-1.7,ry:-1.3,re:0,lx:-1.7,ly:1.3,le:0,hx:-.25,ll:-.9,lk:.7,rl:.7,rk:.3,sq:1.04},'out'],[3.05,{bx:-.1,sq:1}],[3.5,SG]],{tremble:1}),
    brace:c(.4,[[0,SG],[.25,{bx:.4,rx:-1.6,ry:.3,re:-1,lx:-1.6,ly:-.3,le:-1,hx:.2,ll:-.7,lk:.7,rl:.5,rk:.5},'out']],{tremble:1}),
  },
  dark:{
    guard:c(1,[[0,DG]],{breathe:1}),
    sink:c(.3,[[0,DG],[.16,{bx:.7,by:0,rx:-.4,re:-.3,lx:-.4,le:-.3,ll:-1.4,lk:2.0,rl:-.2,rk:1.8,hx:.3},'out']]),
    grasp:c(1.9,[[0,DG],[.2,{bx:.75,by:.3,lx:-.8,ly:-.1,le:-.05,rx:.4,re:-.4,ll:-1.1,lk:1.3,rl:.4,rk:1.2,hx:-.35},'out'],[.55,{bx:-.1,by:-.2,lx:-2.1,ly:.2,le:-.4,ll:-.5,lk:.4},'out'],[1.3,{lx:-2.3,le:-.6}],[1.45,{bx:.35,by:.45,lx:-1.3,ly:-.5,le:-1.3},'in'],[1.65,{}],[1.9,DG]],{tremble:1}),
    eclipse:c(1.4,[[0,DG],[.35,{bx:-.3,by:-.2,rx:-2.9,ry:-.1,re:-.1,rw:1.3,lx:-.6,ly:.8,le:-.3,hx:-.4,up:.05},'out'],[1.2,{bx:-.36,up:.12}],[1.4,{bx:.5,rx:-1,ll:-1,lk:1.5,rl:0,rk:1.3,up:0},'in']],{tremble:1}),
    // folds up around the dark, then throws the arms wide as it breaks out of him
    become:c(1.6,[[0,DG],[.3,{bx:.65,by:0,hy:0,rx:-1.5,ry:.75,re:-1.5,lx:-1.5,ly:-.75,le:-1.5,hx:.35,ll:-1.0,lk:1.5,rl:.1,rk:1.4,sq:.94},'out'],[.8,{bx:.8,sq:.9}],[.9,{bx:-.4,rx:-1.5,ry:-1.5,re:-.5,lx:-1.5,ly:1.5,le:-.5,hx:-.45,ll:-.55,lk:.5,rl:.45,rk:.4,sq:1.08},'out'],[1.4,{sq:1}],[1.6,{bx:.2}]],{tremble:1}),
    clawR:c(.3,[[0,{...DG,by:-1.0,rx:-2.1,ry:-1.6,re:-.6,lx:.3,le:-.8,bx:.1}],[.1,{by:.85,rx:-1.0,ry:.85,re:-.05,bx:.5,ll:-.9,lk:.8,rl:.7,rk:.3},'in'],[.3,{by:1.0,ry:1.0}]]),
    clawL:c(.3,[[0,{...DG,by:1.0,lx:-2.1,ly:1.6,le:-.6,rx:.3,re:-.8,bx:.1}],[.1,{by:-.85,lx:-1.0,ly:-.85,le:-.05,bx:.5,ll:.7,lk:.3,rl:-.9,rk:.8},'in'],[.3,{by:-1.0,ly:-1.0}]]),
    swoop:c(1.25,[[0,{...DG,bx:.6,by:0,hy:0,ll:-1.1,lk:1.6,rl:-.3,rk:1.5,rx:.6,re:-.3,lx:.6,le:-.3,sq:.9}],[.16,{bx:-.1,rx:-.4,ry:-1.2,lx:-.4,ly:1.2,ll:.1,lk:.3,rl:.3,rk:.4,sq:1.1},'out'],[.6,{bx:-.45,rx:-2.8,ry:-.5,re:-.4,lx:-2.8,ly:.5,le:-.4,ll:-.9,lk:1.5,rl:.2,rk:1.3,hx:.2,sq:1},'io'],[.8,{bx:-.5}],[.95,{bx:1.05,rx:-.8,ry:.2,re:0,lx:-.8,ly:-.2,le:0,hx:-.6,ll:.3,lk:.4,rl:.5,rk:.5},'in'],[1.25,{}]]),
    finish:c(1.3,[[0,{...DG,bx:.75,by:.9,rx:-.9,ry:1.0,re:-.1,rw:1.5,ll:-1.3,lk:1.4,rl:.7,rk:.9,hx:-.45}],[.85,{bx:.8}],[1.3,DG]]),
  },
  any:{
    ask:c(1,[[0,{...Z0,bx:-.04,rx:-.25,re:-.3,lx:-2.85,ly:-.1,le:-.15,hx:-.12}]],{breathe:1,wave:1}),
    work:c(1,[[0,{...Z0,bx:.2,rx:-1.15,ry:.25,re:-.55,lx:-1.15,ly:-.25,le:-.55,hx:.12}]],{breathe:1,busy:1}),
    think:c(1,[[0,{...Z0,bx:.02,rx:-.3,re:-.5,lx:-1.35,ly:-.55,le:-2.05,hx:-.1,hy:.15}]],{breathe:1}),
    walk:c(1,[[0,{...Z0,bx:.1}]],{walk:1}),
    sit:c(1,[[0,{...Z0,bx:.22,rx:-.75,ry:.15,re:-.75,rw:.2,lx:-.75,ly:-.15,le:-.8,ll:-1.45,lk:1.25,rl:-1.4,rk:1.15,up:.12,hx:.05}]],{breathe:1}),
    lift:c(.5,[[0,{...Z0,bx:.95,rx:-1.1,lx:-1.1,ll:-1.1,lk:1.5,rl:-.4,rk:1.4}],[.3,{bx:.95}],[.5,{bx:-.05,rx:-2.9,ry:.25,lx:-2.9,ly:-.25,re:-.25,le:-.25,ll:0,lk:0,rl:0,rk:0},'io']]),
    cheer:c(.9,[[0,Z0],[.2,{bx:.2,ll:-.7,lk:1.1,rl:-.7,rk:1.1},'out'],[.45,{bx:-.12,rx:-2.9,ry:-.3,re:-.1,rw:1.4,lx:-2.7,ly:.4,ll:0,lk:.1,rl:-.2,rk:.6,up:.55,hx:-.2},'out'],[.7,{up:0},'in'],[.8,{ll:-.4,lk:.7,rl:-.3,rk:.7}],[.9,{ll:0,lk:0,rl:0,rk:0}]],{}),
  }
};
for(const[k,m]of Object.entries(MORE))CL[k]=m.figure.clips;
// each key repeats what the one before it said, so a key only names what changes
for(const set of Object.values(CL))for(const k of Object.values(set)){let was={...Z0};k.keys=k.keys.map(([t,p,e])=>{was={...was,...p};return[t,was,e||'io']})}
const EASE={lin:x=>x,in:x=>x*x*x,out:x=>1-Math.pow(1-x,3),io:x=>x*x*(3-2*x)};
function sample(k,t,out){const K=k.keys;let i=0;while(i<K.length-1&&K[i+1][0]<=t)i++;const a=K[i],b=K[Math.min(i+1,K.length-1)],q=b===a?0:EASE[b[2]](cl((t-a[0])/(b[0]-a[0])));for(const n in Z0)out[n]=a[1][n]+(b[1][n]-a[1][n])*q;return out}

const IDLE=/^(sit|lift|work)$/;   // hands free: whatever they carry is put away
export function makeHero(S,kind,color){
  const g=new T.Group,spin=new T.Group,hip=new T.Group,spine=new T.Group,neck=new T.Group;S.add(g);g.add(spin);spin.add(hip);hip.add(spine);spine.add(neck);neck.position.y=.5;
  const grp=(p,x,y,z=0,o='YXZ')=>{const n=new T.Group;n.position.set(x,y,z);n.rotation.order=o;p.add(n);return n};
  const aR=grp(spine,-.3,.44),eR=grp(aR,0,-.23),hR=grp(eR,0,-.23),aL=grp(spine,.3,.44),eL=grp(aL,0,-.23),hL=grp(eL,0,-.23),tL=grp(hip,.125,0),kL=grp(tL,0,-.27),fL=grp(kL,0,-.25),tR=grp(hip,-.125,0),kR=grp(tR,0,-.27),fR=grp(kR,0,-.25);
  const dress=(to,f)=>{const q=pourer();f((geo,c,...a)=>q.put(geo,cloth,c,...a),(geo,c,...a)=>q.put(geo,st?holy:steel,c,...a));q.pour(to);to.traverse(o=>{if(o.isMesh)o.receiveShadow=true})};
  const mo=MORE[kind]?.figure,st=kind==='star',dk=kind==='dark',lt=dk,arm=st,LEA=dk?'#4a3888':'#7a5233',SLV=dk?'#2e2358':'#e6dcc4',PANT=dk?'#2a2050':'#4d4436',BOOT=dk?'#3b2c70':'#6b4327',SK=mo?mo.skin:dk?'#ecd9e4':st?'#b37a52':'#d99f77',dark=new T.Color(color).multiplyScalar(.5).getStyle(),PL=st?'#fff3dc':'#c4cce0',PL2=st?'#ffc65a':'#8d97b5',GD=st?'#ffc65a':'#e2a63e',UND=st?'#232062':'#4a3346';
  // head: big, with a readable face
  dress(neck,(p,m)=>{p(sph(.29,20),SK,0,.27,0,0,0,0,[1,.98,.95]);for(const s of[-1,1]){p(sph(.05,8),SK,s*.285,.25,0);if(mo?.face)continue;p(sph(.046,10),'#1d1426',s*.105,.27,.262,0,0,0,[.85,1.35,.5]);p(sph(.014,6),'#ffffff',s*.105+.014,.295,.289);p(sph(.036,8),'#f0a08a',s*.18,.2,.215,0,0,0,[1.1,.6,.4])}p(sph(.026,8),SK,0,.225,.29);
    if(mo)mo.head(p,m,color);
    else if(st){const H='#f3edff';p(sph(.31,16),H,0,.32,-.055);for(const[x,y,z,r]of[[0,.1,-.24,.17],[-.17,.12,-.2,.14],[.17,.12,-.2,.14],[0,-.12,-.29,.15],[-.13,-.13,-.27,.12],[.13,-.13,-.27,.12],[.03,-.33,-.33,.1],[-.24,.04,-.05,.09],[.24,.04,-.05,.09]])p(sph(r,10),y<-.1?'#b9a4ff':'#dccfff',x,y,z,.15,0,0,[.9,1.3,.75]);p(sph(.283,14),SK,0,.25,.035);for(let i=0;i<13;i++){const a=i*2.4,q=.12+.17*((i*5%7)/7);p(sph(.095,8),i%3?H:'#dccfff',Math.cos(a)*q,.53-q*.32,-.02+Math.sin(a)*q)}for(const s of[-1,1]){p(slab(.105,.03,.03,.01),H,s*.108,.365,.262,0,0,s*-.1);m(slab(.05,.16,.12,.03),PL,s*.3,.24,-.02)}m(tor(.3,.026,26),GD,0,.425,-.02,1.42);for(let i=0;i<7;i++){const a=(i-3)*.42,k=.13+.1*Math.cos(a)**4;m(new T.ConeGeometry(.034,k*1.6,4),GD,Math.sin(a)*.3,.47+k*.72,-.02+Math.cos(a)*.29,.12*Math.cos(a),0,-Math.sin(a)*.3)}p(slab(.09,.018,.02,.006),'#7d4632',0,.145,.272)}
    else if(dk){const H='#efeaf8';p(sph(.35,18),color,0,.31,-.08,0,0,0,[1.04,1.05,1]);p(sph(.292,14),'#130c24',0,.262,.012);p(sph(.27,14),SK,0,.245,.045);p(tor(.296,.05,24),dark,0,.285,.065);for(let i=0;i<4;i++)p(new T.ConeGeometry(.2-.045*i,.2,9),i%2?dark:color,0,.56+.03*i,-.24-.13*i,-1.0-.25*i);p(sph(.12,10),H,-.12,.42,.18,0,0,.6,[1.2,.5,.6]);p(sph(.13,10),H,.06,.45,.17,0,0,-.25,[1.3,.45,.6]);p(new T.ConeGeometry(.07,.26,5),H,.17,.33,.24,Math.PI,0,-.25);for(const s of[-1,1])p(slab(.12,.026,.03,.01),'#8d84b8',s*.108,.355,.262,0,0,s*-.26);p(tor(.2,.085,18),'#d24fb8',0,.02,0,1.5);p(sph(.12,9),'#d24fb8',0,.09,.13,0,0,0,[1.7,.75,.9]);p(slab(.14,.42,.05,.02),'#b53d9f',-.2,-.1,-.24,.5,0,.3);m(tor(.1,.02,14,4.2),'#f1e6ff',0,.585,.2,-.5,0,.55)}
    else{const H='#e9e4dc';p(sph(.31,16),H,0,.33,-.07);p(sph(.285,14),SK,0,.29,.02);p(sph(.24,14),H,0,.1,.14,0,0,0,[1,1.05,.65]);p(new T.ConeGeometry(.17,.34,10),H,0,-.1,.17,3.0);for(const s of[-1,1]){p(sph(.1,8),H,s*.09,.17,.27,0,0,s*.5,[1.2,.5,.5]);p(slab(.13,.045,.04,.015),H,s*.11,.36,.265,0,0,s*.15)}p(tor(.29,.03,24),GD,0,.45,-.02,1.45)}});
  // body
  dress(spine,(p,m)=>{if(mo)mo.body(p,m,color);else if(arm){p(cap(.2,.2),UND,0,.24,0,0,0,0,[1.12,1,.9]);m(cyl(.275,.215,.32,10),PL,0,.34,.005,0,0,0,[1,1,.82]);m(slab(.05,.3,.06,.02),GD,0,.34,.215,-.12);m(cyl(.17,.2,.07,12),PL2,0,.5,0);for(const s of[-1,1]){m(sph(.165,10),PL,s*.315,.46,0,0,0,s*-.3,[1,.8,1.05]);m(tor(.15,.022,14),GD,s*.325,.41,0,1.57,s*.35)}p(cyl(.235,.235,.075,14),'#5a3520',0,.09,0,0,0,0,[1,1,.88]);m(slab(.11,.1,.05,.02),GD,0,.09,.215)}
    else if(dk){p(cap(.185,.24),'#3a2c70',0,.26,0,0,0,0,[1.1,1,.88]);p(cyl(.3,.24,.15,14),color,0,.47,0,0,0,0,[1,1,.85]);p(slab(.1,.46,.03,.01),'#d24fb8',-.02,.29,.185,-.05,0,-.6);p(cyl(.225,.24,.1,14),'#1d1538',0,.1,0);m(tor(.06,.018,14),'#f1e6ff',0,.1,.225);for(const s of[-1,1])p(new T.ConeGeometry(.12,.3,6),dark,s*.33,.52,-.02,0,0,s*-1.1)}
    else{p(cap(.19,.24),color,0,.26,0,0,0,0,[1.1,1,.88]);p(cyl(.3,.24,.12,16),dark,0,.47,0,0,0,0,[1,1,.85]);p(tor(.2,.03,18),GD,0,.52,0,1.57);p(cyl(.225,.235,.07,14),'#5a3520',0,.1,0);p(slab(.1,.1,.04,.02),GD,0,.1,.215);p(slab(.07,.33,.03,.01),GD,0,.31,.185,-.06)}});
  const skirt=grp(hip,0,.1);if(mo)dress(skirt,(p,m)=>mo.skirt(p,m,color));else if(arm)dress(skirt,(p,m)=>{for(let i=0;i<8;i++){const a=i/8*6.283+.39;m(slab(.17,.2,.03,.012),i%2?PL2:PL,Math.sin(a)*.235,-.1,Math.cos(a)*.21,-.28*Math.cos(a),a*(1),.0)}p(slab(.16,.3,.025,.01),color,0,-.15,.235,-.2)});
  else if(lt)dress(skirt,p=>{p(new T.LatheGeometry([[.2,.05],[.24,-.1],[.3,-.24]].map(a=>new T.Vector2(...a)),14),LEA);p(new T.LatheGeometry([[.21,.04],[.25,-.08],[.28,-.15]].map(a=>new T.Vector2(...a)),14),color)});
  else dress(skirt,p=>{const q=[[.2,.05],[.25,-.12],[.33,-.32],[.41,-.52]].map(a=>new T.Vector2(...a));p(new T.LatheGeometry(q,22),color);p(tor(.41,.028,28),GD,0,-.5,0,1.57);p(new T.LatheGeometry([[.39,-.5],[.2,-.3]].map(a=>new T.Vector2(...a)),22),dark)});
  cloth.side=T.DoubleSide;
  for(const[a,e,h]of[[aR,eR,hR],[aL,eL,hL]]){if(mo){const s=a===aR?-1:1;for(const[n,f]of[[a,mo.arm],[e,mo.fore],[h,mo.hand]])dress(n,(p,m)=>f(p,m,color,s));continue}dress(a,(p,m)=>{p(cap(.082,.14),arm?UND:lt?SLV:color,0,-.1,0);});dress(e,(p,m)=>{if(arm){p(cap(.07,.12),UND,0,-.1,0);m(cyl(.105,.08,.17,9),PL,0,-.12,0);m(sph(.09,8),PL2,0,0,-.01)}else if(lt){p(cap(.07,.12),SLV,0,-.1,0);p(cyl(.09,.08,.17,9),LEA,0,-.13,0)}else{p(cyl(.075,.14,.24,12),color,0,-.1,0);p(tor(.135,.02,16),GD,0,-.215,0,1.57)}});dress(h,(p,m)=>arm?m(sph(.092,9),PL2,0,-.03,0):p(sph(.078,10),SK,0,-.03,0))}
  for(const[t,k,f]of[[tL,kL,fL],[tR,kR,fR]]){if(mo){const s=t===tR?-1:1;for(const[n,q]of[[t,mo.thigh],[k,mo.shin],[f,mo.foot]])dress(n,(p,m)=>q(p,m,color,s));continue}dress(t,p=>p(cap(.1,.14),arm?UND:'#3b2f4a',0,-.12,0));dress(k,(p,m)=>{if(arm){p(cap(.078,.12),UND,0,-.1,0);m(cyl(.1,.09,.2,9),PL,0,-.13,.01);m(sph(.095,8),PL2,0,0,.03)}else if(lt){p(cap(.08,.14),PANT,0,-.1,0);p(cyl(.105,.095,.2,9),LEA,0,-.15,0)}else p(cap(.08,.14),'#3b2f4a',0,-.1,0)});dress(f,(p,m)=>(arm?m:p)(slab(.17,.11,.28,.04),arm?PL2:BOOT,0,-.02,.05))}
  // what they hold
  const held=grp(hR,0,-.04),tipO=grp(held,0,0,1.18),baseO=grp(held,0,0,.32);const over=grp(spine,0,1.12,.05);
  if(mo){dress(held,mo.held);tipO.position.z=mo.tip;baseO.position.z=mo.base}
  else if(dk){dress(held,(p,m)=>{p(cyl(.026,.032,2.0,8),'#2a1d44',0,0,.12,1.57);for(const z of[-.8,-.1,.55])m(tor(.036,.014,8),'#c9b8ff',0,0,z);const s=new T.Shape;s.moveTo(-.06,.1);s.quadraticCurveTo(.72,.24,1.02,-.46);s.quadraticCurveTo(.62,-.04,-.04,-.08);m(new T.ExtrudeGeometry(s,{depth:.02,bevelThickness:.014,bevelSize:.014,bevelSegments:1,curveSegments:10}),'#eee6ff',0,.01,1.06,1.5708);m(new T.OctahedronGeometry(.085),'#d24fb8',0,0,1.1);m(new T.ConeGeometry(.05,.3,5),'#c9b8ff',-.16,0,1.08,0,0,1.57)});const e=new T.Shape;e.moveTo(.0,.115);e.quadraticCurveTo(.74,.27,1.05,-.48);e.quadraticCurveTo(.68,.13,.0,.06);const b=new T.Mesh(new T.ShapeGeometry(e,10).rotateX(1.5708).translate(0,-.004,1.06),new T.MeshBasicMaterial({color:new T.Color(1.9,.6,3.4),side:T.DoubleSide}));held.add(b);tipO.position.set(.75,0,.9);baseO.position.set(.05,0,.75)}
  // the god of stars: lit eyes, a sun behind the head, small worlds on their way round
  let sun=null,moons=null;if(st){const e=pourer(),eye=glowM(new T.Color(3.4,2.9,1.7));for(const s of[-1,1])e.put(sph(.034,8),eye,'#fff',s*.105,.27,.284,0,0,0,[1,1.3,.5]);e.put(new T.OctahedronGeometry(.05),glowM(new T.Color(1.6,2.4,5)),'#fff',0,.45,.29,0,0,0,[.8,1.5,.5]);e.pour(neck);
    sun=new T.Group;sun.position.set(0,.36,-.3);neck.add(sun);const q=pourer(),m=glowM(new T.Color(1.5,.86,.2)),w=glowM(new T.Color(2.8,2.6,3.2));q.put(tor(.5,.018,48),m,'#fff');q.put(tor(.415,.009,48),m,'#fff');for(let i=0;i<16;i++){const a=i*Math.PI/8,l=i%2?.12:i%4?.2:.3;q.put(new T.ConeGeometry(.024,l,4),m,'#fff',Math.sin(a)*(.53+l/2),Math.cos(a)*(.53+l/2),0,0,0,-a);if(!(i%4))q.put(new T.OctahedronGeometry(.036),w,'#fff',Math.sin(a)*.46,Math.cos(a)*.46,.02)}q.pour(sun);
    moons=new T.Group;moons.position.y=.62;moons.rotation.set(.3,0,.16);spin.add(moons);moons.add(new T.Mesh(new T.TorusGeometry(.74,.006,4,64).rotateX(1.5708),glowM(new T.Color(.5,.75,1.9))));[['#7fc4ff',.075],['#ffb45c',.055],['#d79bff',.064]].forEach(([c,r],i)=>{const a=i*2.094,b=new T.Mesh(new T.IcosahedronGeometry(r,2),new T.MeshLambertMaterial({color:c,emissive:c,emissiveIntensity:.55}));b.position.set(Math.cos(a)*.74,0,Math.sin(a)*.74);moons.add(b)})}
  if(dk){const e=pourer(),m=glowM(new T.Color(2.2,.8,3.8));for(const s of[-1,1])e.put(sph(.03,8),m,'#fff',s*.105,.27,.286,0,0,s*-.3,[1.25,1.1,.5]);e.pour(neck)}
  // a small galaxy: it floats by the hand, flies out to strike, and opens into a shield or something to ride on
  let orr=null;if(st){const o=galaxyOrb();S.add(o.q);orr={...o,p:o.q.position,s:1,to:1,f:0,dir:null,fly:null,hold:null,new:true}}
  // black chains out of a gate, round someone the king has struck down
  const coco=new T.InstancedMesh(new T.TorusGeometry(.075,.024,5,10).scale(1.35,1,1),new T.MeshStandardMaterial({color:'#2a2634',roughness:.35,metalness:.7,flatShading:true,emissive:'#c4123a',emissiveIntensity:.7}),46);{const q=new T.Object3D;for(let i=0;i<46;i++){const k=i/45,a=k*18.6;q.position.set(Math.cos(a)*(.42+.05*Math.sin(a*.5)),.22+k*.95+.07*Math.sin(a+1),Math.sin(a)*.38);q.rotation.set(i%2?1.45:.15,-a+Math.PI/2,.12,'YXZ');q.updateMatrix();coco.setMatrixAt(i,q.matrix)}}coco.visible=false;coco.frustumCulled=false;spin.add(coco);
  held.traverse(o=>{if(o.isMesh)o.castShadow=true});
  // cape: a hanging chain of points that trails behind the shoulders
  const cp=mo?mo.cape&&mo.cape(color):{};let cape=null;if(cp){const n=st?10:8,w=st?9:5,pos=new Float32Array(n*w*3),geo=new T.BufferGeometry,ix=[];for(let i=0;i<n-1;i++)for(let j=0;j<w-1;j++){const a=i*w+j;ix.push(a,a+1,a+w,a+1,a+w+1,a+w)}geo.setIndex(ix);geo.setAttribute('position',new T.BufferAttribute(pos,3));if(st||cp.mat){const uv=[];for(let i=0;i<n;i++)for(let j=0;j<w;j++)uv.push(j/(w-1),1-i/(n-1));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))}const m=new T.Mesh(geo,st?skyCloth(color):cp.mat?cp.mat(color):new T.MeshLambertMaterial(mo?{color:cp.color,emissive:cp.emissive,side:T.DoubleSide}:{color:dk?'#5b41b8':dark,emissive:dk?'#22124e':'#000000',side:T.DoubleSide}));m.castShadow=true;m.frustumCulled=false;S.add(m);cape={n,w,pos,geo,m,p:[...Array(n)].map(()=>V()),o:[...Array(n)].map(()=>V()),init:false}}
  // sword trail
  const TN=26,tp=new Float32Array(TN*6),ta=new Float32Array(TN*2),tg=new T.BufferGeometry;let trail=null;if(dk||mo?.trail){const ix=[];for(let i=0;i<TN-1;i++)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);tg.setIndex(ix);tg.setAttribute('position',new T.BufferAttribute(tp,3));tg.setAttribute('a',new T.BufferAttribute(ta,1));trail=new T.Mesh(tg,mo?.wake?mo.wake():new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{h:{value:0},c1:{value:new T.Vector3(...(mo?mo.trail[0]:dk?[1.5,.5,3.4]:[1.1,1.5,2.6]))},c2:{value:new T.Vector3(...(mo?mo.trail[1]:dk?[2.8,.7,3.0]:[2.4,1.2,.3]))}},vertexShader:'attribute float a;varying float q,e;void main(){q=a;e=mod(float(gl_VertexID),2.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float q,e;uniform float h;uniform vec3 c1,c2;void main(){float k=q*q*pow(clamp(e,0.,1.),1.6);gl_FragColor=vec4(mix(c1,c2,h)*k,1.);}'}));trail.frustumCulled=false;trail.renderOrder=4;S.add(trail)}
  const samples=[];
  // stars over a dazed head
  const stars=[...Array(4)].map((_,i)=>{const s=new T.Mesh(new T.OctahedronGeometry(.075),glowM(new T.Color(3,2.1,.5)));s.visible=false;S.add(s);return s});

  const demon=dk?makeDemon({spin,neck,spine,hip,hL,hR}):null;
  let lift=st?1:0;
  // pictures of where the hero was a moment ago
  const past=[];const ghost=(c=[.75,.42,.1],life=.5)=>{let q=past.find(q=>q.t>=q.life);if(!q){if(past.length>5)return;const b=spin.clone(true),m=new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending}),r=new T.Group;r.add(b);b.traverse(o=>{if(o.isMesh){o.material=m;o.castShadow=o.receiveShadow=false}});S.add(r);q={r,m,to:[],from:[]};b.traverse(o=>q.to.push(o));past.push(q)}q.from.length=0;spin.traverse(o=>q.from.push(o));q.to.forEach((o,i)=>{const s=q.from[i];if(!s)return;o.position.copy(s.position);o.quaternion.copy(s.quaternion);o.scale.copy(s.scale);o.visible=s.visible});q.r.position.copy(g.position);q.r.quaternion.copy(g.quaternion);q.r.visible=true;q.t=0;q.life=life;q.c=c};
  let thin=1;const P={...Z0},Q={...Z0},W={...Z0};let clip=CL[kind]?.guard||CL.any.walk,ct=0,blend=1,name='guard',yaw=0,ty=0,mv=null,way=null,dist=0,jy=0,arrive=null;const last=V(),A=V(),B=V();
  const o={g,kind,over,chest:grp(spine,0,.3),dizzy:0,carry:0,charge:0,smoke:0,wrap:0,hide:0,pace:0,demon:0,lent:'',get tall(){return demon?demon.k:st?.38:mo?mo.tall:0},play(n){clip=(CL[kind]&&CL[kind][n])||CL.any[n]||(kind==='master'?CL.mage:CL.knight)[n]||CL.mage.guard;name=n;ct=0;blend=0;Object.assign(W,P);for(const k of['f'])W[k]=((W[k]+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI},
    look(p){A.copy(p).sub(g.position);if(A.x*A.x+A.z*A.z>.01)ty=Math.atan2(A.x,A.z)},
    go(to,dur,ease='io',arc=0){mv={from:g.position.clone(),to,dur,ease,arc,t:0,y0:jy};way=null},
    // along a curve f(0..1), high above the floor; they stay up there until the next go()
    glide(f,dur,ease='io'){mv={fn:f,dur,ease,t:0};way=null},
    path(pts,speed,done){way={pts:pts.map(p=>p.clone()),speed};mv=null;arrive=done},put(p){g.position.copy(p);jy=0;mv=way=null},cut(){samples.length=0},
    // star globe: fly(to, seconds, ease), stay(point, size, facing), size(k), back()
    star:orr&&{pos:orr.p,fly(to,dur,ease='io',arc=.3){orr.fly={a:orr.p.clone(),to:typeof to==='function'?to:()=>to,dur,ease,arc,t:0};orr.hold=null},stay(to,size=1,dir=null){orr.fly=null;orr.hold=typeof to==='function'?to:()=>to;orr.to=size;orr.dir=dir},size(k){orr.to=k},back(){orr.fly=orr.hold=orr.dir=null;orr.to=1}},
    ghost,tip:()=>tipO.getWorldPosition(V()),top:()=>neck.getWorldPosition(V()).add(V(0,1.02,0)),shieldAt:()=>hL.getWorldPosition(V()),
    update(dt,now,fx){const sub=clip.trail?4:1;for(let i=0;i<sub;i++)this.tick(dt/sub,now-dt+dt*(i+1)/sub,fx);
      if(cape)this.cloth(Math.min(dt,.04),now);
      if(trail){const n=samples.length;for(let i=n;i--;){samples[i].t+=dt;if(samples[i].t>.17)samples.splice(i,1)}for(let i=0;i<TN;i++){const s=samples[Math.max(0,samples.length-TN+i)];if(!s){ta[i*2]=ta[i*2+1]=0;continue}s.b.toArray(tp,i*6);s.a.toArray(tp,i*6+3);ta[i*2]=ta[i*2+1]=cl(1-s.t/.17)}tg.attributes.position.needsUpdate=tg.attributes.a.needsUpdate=true;trail.visible=samples.length>1;trail.material.uniforms.h.value=name==='heavy'||name==='drop'||name[1]==='e'?1:0}
      stars.forEach((s,i)=>{s.visible=!!o.dizzy;if(s.visible){neck.getWorldPosition(s.position);const a=now*5+i*1.571;s.position.add(V(Math.cos(a)*.42,.72+Math.sin(a*2)*.04,Math.sin(a)*.42));s.rotation.y=now*6}});
      coco.visible=!!o.wrap;let hs=1-o.hide;if(dk){thin+=(hs-thin)*(1-Math.exp(-dt*24));hs=thin;demon.set(!!o.demon);demon.update(dt,now,name==='swoop'?1.15:1);const big=1+.85*demon.k;spin.scale.set((1+(1-hs)*.35)*big,Math.max(.001,hs)*big,(1+(1-hs)*.35)*big);spin.visible=hs>.03}else spin.scale.setScalar(Math.max(.001,hs));for(const q of past){q.t+=dt;q.r.visible=q.t<q.life;if(q.r.visible)q.m.color.setRGB(...q.c).multiplyScalar(.42*Math.pow(1-q.t/q.life,1.4))}if(cape)cape.m.visible=hs>.5&&!o.demon;
      if(o.smoke>0&&fx){o.smoke-=dt;if(Math.random()<.5)fx.emit(o.shieldAt(),V((Math.random()-.5)*.4,.7,(Math.random()-.5)*.4),'smoke',.16,.6,.9)}
      if(orr){const O=orr;if(O.fly){const f=O.fly;f.t+=dt/f.dur;const k=cl(f.t);O.p.lerpVectors(f.a,f.to(),EASE[f.ease](k));O.p.y+=Math.sin(k*Math.PI)*f.arc;if(k>=1){O.hold=f.to;O.fly=null}}else{const lie=o.dizzy||name==='flung'||name==='slump',near=name==='guard'||name==='cast';if(O.hold)A.copy(O.hold());else if(lie){A.copy(g.position);A.x+=.75;A.z+=.45;A.y=ground(A.x,A.z)+.26}else if(near)hR.getWorldPosition(A).add(B.set(0,.42+Math.sin(now*2.1)*.04,0));else spine.localToWorld(A.set(-.62,.75+Math.sin(now*2.1)*.05,-.1));if(O.new||O.p.distanceTo(A)>14){O.p.copy(A);O.new=false}else O.p.lerp(A,1-Math.exp(-dt*(O.hold?22:lie?5:11)))}
        O.s+=(O.to-O.s)*(1-Math.exp(-dt*13));O.f+=((O.dir?1:0)-O.f)*(1-Math.exp(-dt*13));O.q.scale.setScalar(O.s*Math.max(.001,1-o.hide));{B.copy(O.p).add(O.dir||(O.d??=V()).set(Math.sin(now*.9)*.35,.75,.75));const u=O.q.quaternion.clone();const up=O.dir&&Math.abs(O.dir.y)>.9;O.q.up.set(0,up?0:1,up?1:0);O.q.lookAt(B);O.q.quaternion.slerpQuaternions(u,O.q.quaternion.clone(),1-Math.exp(-dt*18))}
        const v=(o.dizzy?.15:O.fly||O.to>1.2?7:1.5)*dt;O.a=(O.a||0)+v;O.turn(O.a,O.s);if(sun){sun.rotation.z=now*.25;sun.visible=moons.visible=!o.wrap;moons.rotation.y=now*.9;cape.m.material.uniforms.t.value=now}
        if(fx&&dt>0&&(O.fly||O.hold)){for(let i=0;i<(O.fly?7:3);i++)fx.emit(A.copy(O.p).add(B.set((Math.random()-.5)*.5*O.s,(Math.random()-.5)*.5*O.s,(Math.random()-.5)*.5*O.s)),V((Math.random()-.5)*.6,(Math.random()-.5)*.6,(Math.random()-.5)*.6),i?'star':'gold',.14,.02,.4,{soft:true})}}
      own&&own(dt,now,fx,name,ct,clip);},
    tick(dt,now,fx){
      ct+=dt;blend=Math.min(1,blend+dt/(clip.trail||name==='flung'||name==='roll'?.05:name==='sit'||name==='guard'?.22:.11));last.copy(g.position);
      let speed=0;
      if(mv&&mv.fn){mv.t+=dt;const k=cl(mv.t/mv.dur);A.copy(g.position);g.position.copy(mv.fn(EASE[mv.ease](k)));B.copy(g.position).sub(A);if(B.x*B.x+B.z*B.z>1e-6)ty=Math.atan2(B.x,B.z);jy=g.position.y-ground(g.position.x,g.position.z);if(k>=1)mv=null}
      else if(mv){mv.t+=dt;const k=cl(mv.t/mv.dur),e=EASE[mv.ease](k),to=typeof mv.to==='function'?mv.to():mv.to;g.position.lerpVectors(mv.from,to,e);jy=L(mv.y0,0,k)+Math.sin(k*Math.PI)*mv.arc;if(k>=1)mv=null}
      else if(way){jy*=Math.exp(-dt*7);A.copy(way.pts[0]).sub(g.position).setY(0);const d=A.length(),s=way.speed*dt;if(d<=s){g.position.copy(way.pts.shift());if(!way.pts.length){way=null;const f=arrive;arrive=null;f&&f()}}else{ty=Math.atan2(A.x,A.z);g.position.addScaledVector(A,s/d);speed=way.speed}}
      if(o.pace)speed=o.pace;g.position.y=ground(g.position.x,g.position.z)+jy;let dy=((ty-yaw+Math.PI)%(6.2832)+6.2832)%6.2832-Math.PI;yaw+=dy*(1-Math.exp(-dt*(way?11:16)));g.rotation.y=yaw;
      sample(speed?CL.any.walk:clip,ct,Q);
      if(speed){dist+=speed*dt;const s=Math.sin(dist*3.1),cc=Math.cos(dist*3.1);Q.ll=-s*.75;Q.rl=s*.75;Q.lk=Math.max(0,cc)*1.05+.12;Q.rk=Math.max(0,-cc)*1.05+.12;Q.rx=-s*.45-.35;Q.lx=s*.55-.1;Q.re=-.75;Q.le=-.7;Q.rw=.2;Q.by=s*.14;Q.up=Math.abs(cc)*.05;Q.bx=.13;if(st){Q.ll=.3;Q.lk=.4;Q.rl=.55;Q.rk=.55;Q.bx=.34;Q.hx=-.2;Q.by=0;Q.up=0;Q.rx=.35;Q.ry=-.5;Q.lx=.35;Q.ly=.5;Q.re=Q.le=-.25}if(blend<1)blend=Math.min(1,blend+dt*3)}
      if(clip.breathe&&!speed){const s=Math.sin(now*2.3);Q.bx+=s*.03;Q.rx+=s*.04;Q.lx+=s*.04;Q.hx-=s*.03}
      if(clip.wave)Q.lz+=Math.sin(now*7)*.32;if(clip.busy){Q.rx+=Math.sin(now*11)*.16;Q.lx-=Math.sin(now*11)*.16}
      if(clip.tremble){const s=Math.sin(now*47)*.022;Q.bx+=s;Q.lx+=s;Q.by+=Math.sin(now*39)*.015}
      if(clip.dizzy&&ct>.4){Q.hx+=Math.sin(now*4)*.12;Q.hy+=Math.cos(now*4)*.2}
      if(o.carry){Q.rx=-2.9;Q.ry=.25;Q.re=-.25;Q.lx=-2.9;Q.ly=-.25;Q.le=-.25;Q.rw=1.2;Q.sy=1.3}
      const b=blend>=1?1:EASE.out(blend);for(const n in Z0)P[n]=b>=1?Q[n]:W[n]+(Q[n]-W[n])*b;
      spine.rotation.set(P.bx,P.by,P.bz,'YXZ');neck.rotation.set(P.hx-P.bx*.55,P.hy-P.by*.55,0,'YXZ');aR.rotation.set(P.rx,P.ry,P.rz);eR.rotation.x=P.re;held.rotation.set(P.rw,P.rv,0);aL.rotation.set(P.lx,P.ly,P.lz);eL.rotation.x=P.le;
      tL.rotation.x=P.ll;kL.rotation.x=P.lk;fL.rotation.x=-(P.ll+P.lk);tR.rotation.x=P.rl;kR.rotation.x=P.rk;fR.rotation.x=-(P.rl+P.rk);
      const reach=(a,k)=>.27*Math.cos(a)+.25*Math.cos(a+k),h=Math.max(reach(P.ll,P.lk),reach(P.rl,P.rk),.1)+.08;hip.position.y=h+P.up-(P.f?.55:0);spin.position.y=P.f?.55:0;if(st){const on=!(o.dizzy||o.wrap||/sit|slump|flung|rise|land|crouch/.test(name));lift+=((on?1:0)-lift)*(1-Math.exp(-dt*6));spin.position.y+=lift*(.24+.055*Math.sin(now*1.9));fL.rotation.x+=lift*.55;fR.rotation.x+=lift*.65}spin.rotation.x=P.f;hip.scale.set(2-P.sq>1?1+(1-P.sq)*.6:1-(P.sq-1)*.5,P.sq,1+(1-P.sq)*.5);
      if(!arm)skirt.rotation.x=cl((P.ll+P.rl)*.35,-1.0,.4);
      if(dk||mo)held.visible=!o.carry&&!o.demon&&!IDLE.test(name);
      if(clip.trail&&ct>clip.trail[0]&&ct<clip.trail[1]){g.updateWorldMatrix(true,true);samples.push({a:tipO.getWorldPosition(V()),b:baseO.getWorldPosition(V()),t:0})}
    },
    cloth(dt,now){const c=cape;g.updateWorldMatrix(true,true);const back=V(0,0,-1).applyQuaternion(spine.getWorldQuaternion(new T.Quaternion)),side=V(1,0,0).applyQuaternion(spine.getWorldQuaternion(new T.Quaternion)),root=spine.localToWorld(V(0,.47,-.2)),len=st?.128:.115;if(!c.init||c.p[0].distanceTo(root)>3){c.init=true;c.p.forEach((p,i)=>{p.copy(root).add(V(0,-i*len,0));c.o[i].copy(p)})}
      if(dt>0)for(let i=1;i<c.n;i++){const p=c.p[i],q=c.o[i];A.copy(p).sub(q).multiplyScalar(.93);q.copy(p);p.add(A);p.y-=9*dt*dt;p.addScaledVector(back,(1.6+Math.sin(now*3+i*.7)*.9)*dt*dt)}
      c.p[0].copy(root);const body=hip.getWorldPosition(B),fl=ground(g.position.x,g.position.z)+.04;for(let it=0;it<4;it++)for(let i=1;i<c.n;i++){A.copy(c.p[i]).sub(c.p[i-1]);const d=A.length()||1e-4;c.p[i].copy(c.p[i-1]).addScaledVector(A,len/d);const w=.22+i*.012,dx=c.p[i].x-body.x,dz=c.p[i].z-body.z,q=dx*back.x+dz*back.z;if(q<w&&c.p[i].y<body.y+.7){c.p[i].x+=back.x*(w-q);c.p[i].z+=back.z*(w-q)}if(c.p[i].y<fl)c.p[i].y=fl}
      for(let i=0;i<c.n;i++)for(let j=0;j<c.w;j++){const u=(j/(c.w-1)-.5)*2,wd=.2+(st?.36:mo?mo.cape(color).wide-.2:.17)*Math.pow(i/(c.n-1),st?.9:.7),k=(1-u*u)*.05+Math.sin(u*5+i*.6+now*2)*.018*i/4;A.copy(c.p[i]).addScaledVector(side,u*wd).addScaledVector(back,k-(i<2?Math.abs(u)*.1:0));A.toArray(c.pos,(i*c.w+j)*3)}c.geo.attributes.position.needsUpdate=true;c.geo.computeVertexNormals()}
  };
  const own=mo?.extra?.({g,spin,neck,spine,hip,skirt,aR,aL,eR,eL,hR,hL,held,dress,o,S,color,legs:{tL,kL,fL,tR,kR,fR}});
  spine.traverse(m=>{if(m.isMesh)m.castShadow=true});hip.traverse(m=>{if(m.isMesh)m.castShadow=true});
  return o}
