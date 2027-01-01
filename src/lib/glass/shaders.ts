/**
 * The shaders. The liquid is drawn at low resolution, once for the wall and once, with
 * a blur for frost, for the glass to read, so a glass pixel never recomputes the liquid.
 * Positions are CSS pixels, y down, unless they say otherwise.
 */

const DITHER = '(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.';

/** A triangle over the whole target. */
export const FULL_VS = 'attribute vec2 a;varying vec2 vUv;void main(){vUv=a*.5+.5;gl_Position=vec4(a,0.,1.);}';

/** A rectangle given in the canvas's CSS pixels. */
export const QUAD_VS = `attribute vec2 a;uniform vec4 uQuad;uniform vec2 uCanvas;varying vec2 vP;
void main(){vP=uQuad.xy+a*uQuad.zw;gl_Position=vec4(vP.x/uCanvas.x*2.-1.,1.-vP.y/uCanvas.y*2.,0.,1.);}`;

/** How many patches of bare text the wall can keep quiet behind. */
export const MAX_QUIET = 8;

/**
 * The liquid: bright strands of molten light turning in a dark one-hue sea.
 *
 * The strand field is adapted from "Molten Metal" by David Haz (React Bits, https://reactbits.dev),
 * used here as part of a website under MIT + Commons Clause; the notice is in THIRD_PARTY.md.
 * Ours differs in what it does with the field: one hue, a second slower layer for depth, a comet
 * of warmth behind the pointer, and two things for reading. Strands lose their hot core where words
 * lie on the wall (uQuiet) and inside glass (uCalm), and how hot a pixel would have been is kept in
 * alpha, so the edge of a card lights up as a strand passes behind it.
 */
export const LIQUID_FS = `precision highp float;
uniform vec2 uView,uDrift;uniform float uOver,uT,uEps,uBright,uCalm,uDeep,uTouchA,uHeat;
uniform vec3 uA0,uA1,uC1,uC2,uAcc,uA0p,uA1p,uC1p,uC2p,uAccp,uGlow,uRip,uTouch;
uniform vec4 uPtr,uQuiet[${MAX_QUIET}];
varying vec2 vUv;
vec3 gA0,gA1,gC1,gC2,gAcc;
void pick(vec2 p){
  if(uRip.z<0.){gA0=uA0;gA1=uA1;gC1=uC1;gC2=uC2;gAcc=uAcc;return;}
  float s=smoothstep(uRip.z-46.,uRip.z+46.,length(p-uRip.xy));
  gA0=mix(uA0,uA0p,s);gA1=mix(uA1,uA1p,s);gC1=mix(uC1,uC1p,s);gC2=mix(uC2,uC2p,s);gAcc=mix(uAcc,uAccp,s);
}
vec2 field(vec2 p,float t,float pw){
  vec2 i=p,sum=vec2(0.);
  float r=length(p+vec2(sin(t),sin(t*.3+5.))*.5);
  float rot=length(p)+t+p.x;float cr=cos(rot);
  mat2 m=mat2(cos(rot-sin(t*.2)),sin(rot),-sin(cr-t),cr)*-.2;
  for(int n=0;n<3;n++){
    p*=m;
    float k=r-t/(float(n)+3.);
    i-=p+vec2(cos(k-i.x-r)+sin(k+i.y),sin(k-i.y)+cos(k+i.x)+r);
    vec2 s=vec2(sin(i.x+k),cos(i.y+k));
    float l=dot(s,s);
    sum+=vec2(pow(l+uEps,-.5*pw),1./sqrt(l+.2));
  }
  return sum*.0267;
}
float quiet(vec2 p){
  float d=1e4;
  for(int i=0;i<${MAX_QUIET};i++){vec4 b=uQuiet[i];if(b.z<=0.)break;vec2 e=max(abs(p-b.xy)-b.zw,0.);d=min(d,length(e));}
  return 1.-smoothstep(6.,96.,d);
}
vec4 wall(vec2 p){
  vec2 uv=p/uView;
  vec2 q=vec2(p.x-.5*uView.x,.5*uView.y-p.y)/uView.y*4.-.5;
  float g=uv.y+.22*sin(uv.x*2.6+uT*.13)+.14*sin(uv.y*3.4-uT*.1+uv.x*1.3);
  vec3 c=mix(gA0,gA1,smoothstep(-.1,1.1,g));
  float heat=0.;
  if(uHeat>.004){
    vec2 ab=uPtr.zw-uPtr.xy;float t=clamp(dot(p-uPtr.xy,ab)/(dot(ab,ab)+1e-3),0.,1.);
    float d=length(p-uPtr.xy-ab*t)/(uView.y*.2*(1.-.45*t));heat=uHeat*(1.-.6*t)*exp(-d*d);
  }
  float flare=0.;
  if(uTouchA>0.){float d=length(p-uTouch.xy)/(uView.y*(.1+.16*(1.-uTouchA)));flare=uTouchA*uTouchA*exp(-d*d);}
  if(uDeep>.5){
    vec2 f=field(q*.58+uDrift*.35+vec2(2.7,-1.9),uT*.19+40.,1.);
    c=mix(c,gC2,clamp((f.y-.052)*7.,0.,1.)*.55);
    c=mix(c,gC1,clamp((f.x-.1)*1.1,0.,.5));
  }
  vec2 f=field(q+uDrift,uT*.3,1.+heat*.4+flare*1.1);
  c=mix(c,gC2,clamp((f.y-.05)*9.,0.,1.)*.72);
  float s=clamp((f.x-.05)*(1.+heat*.35+flare*.8)*uBright,0.,1.);
  vec3 hot=s<.42?mix(gC1,gAcc,s/.42):mix(gAcc,uGlow,smoothstep(.42,.9,s));
  float k=max(uCalm,quiet(p));
  vec3 full=mix(c,hot,pow(s,.82));
  vec3 calm=mix(c,gC1,min(1.,s*1.5));
  return vec4(mix(full,calm,k),smoothstep(.22,.85,s));
}
void main(){
  vec2 p=vec2(vUv.x,1.-vUv.y)*(uView+vec2(0.,2.*uOver))-vec2(0.,uOver);
  pick(p);
  if(uRip.z>=0.){float rd=length(p-uRip.xy);float rg=exp(-pow((rd-uRip.z)/34.,2.));p+=normalize(p-uRip.xy+1e-3)*rg*20.;}
  if(uTouchA>0.){float rd=length(p-uTouch.xy);float rg=exp(-pow((rd-uTouch.z)/22.,2.));p+=normalize(p-uTouch.xy+1e-3)*rg*13.*uTouchA;}
  vec4 c=wall(p);
  gl_FragColor=vec4(c.rgb+${DITHER},c.a);
}`;

/** Halves a texture with four reads. Run twice, it gives frosted glass its blur for almost nothing. */
export const DOWN_FS = `precision highp float;uniform sampler2D uTex;uniform vec2 uTexel;varying vec2 vUv;
void main(){vec2 t=uTexel;gl_FragColor=(texture2D(uTex,vUv+t*vec2(-1.,-1.))+texture2D(uTex,vUv+t*vec2(1.,-1.))+texture2D(uTex,vUv+t*vec2(-1.,1.))+texture2D(uTex,vUv+t*vec2(1.,1.)))*.25;}`;

/**
 * One surface and its shadow. Light bends hardest at the rim and the rim ripples
 * like a liquid; the middle of a surface takes a short path, because almost none
 * of the rim's light reaches it. Nothing here may depend on the surface's height
 * on the screen, or it would shimmer as the page scrolls.
 */
export const GLASS_FS = `precision highp float;
uniform sampler2D uSharp,uSoft;uniform vec2 uCanvas,uL;
uniform float uT,uShadow,uLight,uTintK,uDisperseOn,uUnder;
uniform vec3 uTint,uAcc,uRimC;
uniform vec4 uR,uS,uG;
varying vec2 vP;
vec3 scene(vec2 p,float f){vec2 uv=vec2(p.x/uCanvas.x,1.-p.y/uCanvas.y);return mix(texture2D(uSharp,uv).rgb,texture2D(uSoft,uv).rgb,smoothstep(.05,.6,f));}
float sdRR(vec2 q,vec2 h,float r){vec2 d=abs(q)-h+r;return length(max(d,vec2(0.)))+min(max(d.x,d.y),0.)-r;}
vec2 nRR(vec2 q,vec2 h,float r){float e=.8;vec2 g=vec2(sdRR(q+vec2(e,0.),h,r)-sdRR(q-vec2(e,0.),h,r),sdRR(q+vec2(0.,e),h,r)-sdRR(q-vec2(0.,e),h,r));return g/(length(g)+1e-4);}
vec3 tintOf(vec3 c,float z){float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.26);return z<0.?mix(c,uAcc,-z):mix(c,uTint,min(z*uTintK,.94));}
float sheen(vec2 q){vec2 uvn=q/max(uR.zw,vec2(1.));float sl=sin(uT*.2+uR.x*.021)*1.35;return pow(max(1.-abs(uvn.x*.6+uvn.y*.8-sl)/.6,0.),3.)*.05*uG.z*(1.-uS.y*.5);}
void main(){
  vec2 q=vP-uR.xy;
  float r=uS.x;
  float sd=sdRR(q,uR.zw,r);
  float sh=sdRR(q-vec2(0.,7.),uR.zw,r);
  float shadow=uShadow*uS.w*(exp(-max(sh,0.)/16.)*.62+exp(-max(sd,0.)/2.4)*.2)*smoothstep(44.,24.,sd);
  if(sd>=.75){gl_FragColor=vec4(0.,0.,0.,shadow);return;}
  float d=-sd;
  float bev=clamp(min(r,min(uR.z,uR.w)),8.,34.);
  float t=clamp(d/bev,0.,1.);float k=1.-t;
  vec2 o=vec2(sin(q.y*.045+uT*.9+uR.x*.02),cos(q.x*.04-uT*.7))*(1.6+k*5.)*uG.w;
  vec3 c;
  if(d>bev*2.6){
    c=scene(vP+o,uS.y);
    if(uUnder!=0.)c=tintOf(c,uUnder);
    c=tintOf(c,uS.z);
  }else{
    vec2 n=nRR(q,uR.zw,r);
    float disp=(k*k*k*.92+k*.08)*bev*2.25*uG.x;
    o-=n*disp;
    float dsp=.13*uG.y;
    if(uDisperseOn>.5&&disp>.35){c=vec3(scene(vP+o*(1.-dsp),uS.y).r,scene(vP+o,uS.y).g,scene(vP+o*(1.+dsp),uS.y).b);}
    else c=scene(vP+o,uS.y);
    if(uUnder!=0.)c=tintOf(c,uUnder);
    c=tintOf(c,uS.z);
    float dn=dot(n,uL);
    float line=smoothstep(1.6,.1,d);
    float top=pow(max(dn,0.),1.4);float bot=pow(max(-dn,0.),2.)*.62;
    c+=uRimC*line*(.18+top+bot)*uG.z*(1.-uLight*.3);
    float l2=exp(-pow((d-3.4)/1.3,2.));
    c+=uRimC*l2*(.025+.1*max(dn,0.))*uG.z;
    c+=uRimC*exp(-d/(bev*.45))*(.03+.15*max(dn,0.))*uG.z;
    c+=mix(uAcc,uRimC,.55)*exp(-d/(bev*.62))*pow(max(-dn,0.),2.)*.26*uG.z;
    vec3 N=normalize(vec3(n*k*k*1.7,1.));
    float sp=pow(max(dot(N,normalize(vec3(uL,.46))),0.),120.);
    c+=uRimC*sp*.95*uG.z*(1.-uLight*.4);
    float hot=texture2D(uSoft,vec2(vP.x/uCanvas.x,1.-vP.y/uCanvas.y)).a;
    c+=mix(uAcc,uRimC,.6)*hot*(line*.85+l2*.3+exp(-d/(bev*.3))*.2)*uG.z*(1.-uLight*.55);
    c*=1.-uLight*.05*exp(-d/2.2);
  }
  c+=uRimC*sheen(q)+${DITHER};
  float cv=smoothstep(.75,-.75,sd)*uS.w;
  gl_FragColor=vec4(c*cv,cv+(1.-cv)*shadow);
}`;
