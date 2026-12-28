/* The picture as an ink painting on paper, for post.js: washes in a few tones, brushed outlines, bare paper where there is nothing.
   What is ink already (brush.js) marks itself in the alpha channel and keeps its own colours.
   pp: where it starts and how far it has come (z), w and pq: the hole through which the colours return; pf: what the painting is of. */
export const PAPER=/* glsl */`
uniform vec4 pp;uniform vec3 pf;uniform vec2 pq;uniform float pt;
float ph(vec2 p){p=fract(p*vec2(.1031,.1030)+vec2(.11,.37));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*3.7);}
float pn(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(ph(i),ph(i+vec2(1.,0.)),f.x),mix(ph(i+vec2(0.,1.)),ph(i+1.),f.x),f.y);}
float pl(vec2 p){vec3 c=max(texture2D(t,clamp(p,.001,.999)).rgb,0.);return pow(min(1.,dot(c,vec3(.34,.5,.16))),.36);}
vec3 sheet(vec2 q){float f=pn(q*vec2(26.,260.))*.5+pn(q*vec2(210.,34.)+7.)*.5,b=pn(q*3.1+2.);return vec3(.972,.945,.878)*(.94+.045*f+.03*b)-vec3(.0,.012,.03)*smoothstep(.55,.8,pn(q*7.));}
vec3 painted(vec3 col,vec2 u){vec2 k=vec2(asp,1.),q=u*k;float n=pn(q*5.)*.6+pn(q*17.)*.28+pn(q*52.)*.12,d=length((u-pp.xy)*k)+(n-.5)*min(.22,pp.z*.7),e=length((u-pq)*k)+(n-.5)*min(.22,pp.w*.7),m=smoothstep(pp.z,pp.z-.006,d)*(pp.w>.0?smoothstep(pp.w-.004,pp.w+.004,e):1.);if(m<.004)return col;
 float ow=texture2D(t,u).a,own=smoothstep(.5,.97,(1.-ow)*.5);
 // a hand that is not quite steady, and a brush that is not quite dry
 vec2 j=(vec2(pn(q*9.+pt),pn(q*9.+31.+pt))-.5)*.0042+(vec2(pn(q*46.),pn(q*46.+11.))-.5)*.0022,w=u+j/k;
 float s=0.,x=.0052;for(int i=0;i<8;i++){float g=float(i)*.785+n*2.;s+=pl(w+vec2(cos(g),sin(g))*x*(i%2==0?1.:.5)/k);}s*=.125;
 vec2 o=vec2(.00135,0.);float l=pl(w-o.xy/k),r=pl(w+o.xy/k),a=pl(w-o.yx/k),b=pl(w+o.yx/k),g=length(vec2(r-l,b-a));
 float tone=smoothstep(.16,.26,s)*(1.-smoothstep(.3,.66,s)),z=tone*3.4+(n-.5)*.9,wash=(floor(z)+smoothstep(.62,.95,fract(z)))/3.4,pool=smoothstep(.5,.62,fract(z))*(1.-smoothstep(.62,.72,fract(z)));
 float far=1.-smoothstep(.45,1.05,length((u-pf.xy)*k*vec2(.72,1.))/max(.3,pf.z*5.2)+(n-.5)*.5),line=smoothstep(.055,.15,g*(.75+.6*pn(q*30.)))*smoothstep(.1,.2,max(max(l,r),max(a,b)));
 float ink=clamp(wash*.82+pool*.12*step(.1,wash),0.,.9)*(.1+.9*far)*(.86+.28*pn(q*70.));ink=max(ink,line*(.26+.7*far));
 vec3 c=mix(sheet(q),vec3(.085,.08,.09),clamp(ink,0.,.94));c=mix(c,pow(clamp(texture2D(t,u).rgb/max(.25,1.),0.,1.),vec3(.4545)),own);
 // the wet edge it spreads with
 float fr=smoothstep(.05,.0,pp.z-d)*smoothstep(.0,.004,pp.z-d)*(.55+.45*pn(q*40.));if(pp.w>0.)fr=max(fr,smoothstep(.045,.0,e-pp.w)*(.5+.5*pn(q*40.)));c=mix(c,vec3(.05,.047,.055),fr*.93);
 vec2 v=(u-.5)*2.;c*=1.-.1*pow(max(abs(v.x),abs(v.y)),6.);return mix(col,min(c+flash*.35,1.),m);}
`;
