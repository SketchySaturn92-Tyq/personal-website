import{j as t}from"./jsx-runtime-COJleSJk.js";import{r as T}from"./vendor-ui-B2Ukp2wG.js";const bt=`
attribute vec2 point;
varying highp vec2 uv;
void main() {
  uv = .5 * point + .5;
  gl_Position = vec4(point, 0., 1.);
}
`,wt=`
#ifdef GL_OES_standard_derivatives
#extension GL_OES_standard_derivatives : enable
#endif
precision highp float;
uniform vec2 uResolution;
uniform float uTime;
uniform float uProperPhase;
uniform float uYaw;
uniform float uElevation;
uniform float uZoom;
uniform float uDetail;
uniform float uSpin;
uniform float uCauchyBlend;
uniform float uCtcBlend;
uniform bool uEncoded;
const float PI = 3.141592654;
const float CRIT = 5.196152423;

float hash21(vec2 p) {
    vec3 h = fract(vec3(p.xyx) * vec3(.1031,.11369,.13787));
    h += dot(h,h.yzx+19.19);
    return fract((h.x+h.y)*h.z);
}
float grain(vec2 p) {
    vec2 cell=floor(p), f=fract(p);
    f=f*f*f*(f*(f*6.-15.)+10.);
    return mix(mix(hash21(cell),hash21(cell+vec2(1.,0.)),f.x),
               mix(mix(hash21(cell+vec2(0.,1.)),hash21(cell+vec2(1.)),f.x),
                   mix(hash21(cell+vec2(0.,1.)),hash21(cell+vec2(1.)),f.x),.5),f.y);
}
float grain2(vec2 p) {
    vec2 cell=floor(p), f=fract(p);
    f=f*f*f*(f*(f*6.-15.)+10.);
    return mix(mix(hash21(cell),hash21(cell+vec2(1.,0.)),f.x),
               mix(hash21(cell+vec2(0.,1.)),hash21(cell+vec2(1.)),f.x),f.y);
}

vec3 starLayer(vec2 p,float footprint,float density) {
    vec2 cell=floor(p), local=fract(p);
    float population=hash21(cell+31.74);
    vec2 center=.12+.76*vec2(hash21(cell+19.32),hash21(cell+87.29));
    float distanceSquared=dot(local-center,local-center);
    float rare=hash21(cell+4.731);
    float luminosity=.003+.007/pow(.07+rare,1.45);
    float sigma=.035+.015*(1.-rare);
    float variance=sigma*sigma+footprint*footprint*.27;
    float point=exp(-distanceSquared/variance)*sigma*sigma/variance;
    float presence=smoothstep(1.-density,1.-density*.85,population);
    vec3 color=mix(vec3(.61,.77,1.),vec3(1.,.78,.52),hash21(cell+2.61));
    return color*luminosity*point*presence;
}
vec3 starPlane(vec2 p,float footprint) {
    return starLayer(p*190.+.4,footprint*190.,.16)+
           starLayer(p*470.+27.,footprint*470.,.09)*.48;
}
vec3 deepSky(vec3 direction,float footprint) {
    vec3 weight=pow(abs(direction),vec3(8.));
    weight/=max(.001,weight.x+weight.y+weight.z);
    vec3 stars=starPlane(direction.yz,footprint)*weight.x+
               starPlane(direction.xz,footprint)*weight.y+
               starPlane(direction.xy,footprint)*weight.z;
    vec2 cloud=direction.xz*4.+direction.y*vec2(2.4,-1.7);
    float dust=grain2(cloud)*.58+grain2(cloud*2.8+7.)*.29+grain2(cloud*7.7)*.13;
    float latitude=dot(direction,normalize(vec3(.36,.82,.19)));
    float galaxy=exp(-latitude*latitude*34.)*pow(dust,2.7);
    return stars+vec3(.000019,.000025,.000043)+galaxy*vec3(.00048,.00034,.00023);
}

vec2 advance(vec2 state,float h) {
    float acceleration=state.x*(3.*state.x-1.);
    float derivative=6.*state.x-1.;
    float jerk=derivative*state.y;
    float fourth=6.*state.y*state.y+derivative*acceleration;
    float fifth=18.*state.y*acceleration+derivative*jerk;
    float w=state.x+h*(state.y+h*(.5*acceleration+h*(jerk/6.+h*fourth/24.)));
    float v=state.y+h*(acceleration+h*(.5*jerk+h*(fourth/6.+h*fifth/24.)));
    return vec2(w,v);
}
void traceArc(inout vec2 state,float arc,inout float phi,float steps) {
    float h=arc/steps;
    for(int i=0;i<24;i++) {
        if(float(i)>=steps)break;
        float previous=state.x;
        state=advance(state,h);
        if(state.x<0.) {
            phi+=h*previous/(previous-state.x);
            return;
        }
        phi+=h;
        if(state.x>.5001)return;
    }
}

float orbitalNoise(float radius,float phase,float radialFrequency,float cells,vec2 seed,float footprint) {
    vec2 position=vec2(radius*radialFrequency,phase*cells/(2.*PI));
    vec2 cell=floor(position), f=fract(position);
    f=f*f*f*(f*(f*6.-15.)+10.);
    vec2 a=vec2(cell.x,mod(cell.y,cells))+seed;
    vec2 b=vec2(cell.x,mod(cell.y+1.,cells))+seed;
    float value=mix(mix(hash21(a),hash21(a+vec2(1.,0.)),f.x),
                    mix(hash21(b),hash21(b+vec2(1.,0.)),f.x),f.y);
    float filterWidth=footprint*radialFrequency;
#ifdef GL_OES_standard_derivatives
    vec2 phaseGradient=mod(vec2(dFdx(phase),dFdy(phase))+PI,2.*PI)-PI;
    float angularWidth=(abs(phaseGradient.x)+abs(phaseGradient.y))*cells/(2.*PI);
    filterWidth=max(filterWidth,angularWidth);
#endif
    return mix(value,.5,smoothstep(.45,1.8,filterWidth));
}

vec2 flowingMaterial(float radius,float angle,float age,float epoch,float footprint) {
    // Kerr angular velocity Ω = 1 / (r^(3/2) + a_*) with spin-accelerated inner shear
    float kerrBoost=1.+.42*uSpin;
    float orbitalSpeed=.30*kerrBoost*pow(8./max(2.2,radius+uSpin*.5),1.5);
    float phase=angle-.10*uTime-(orbitalSpeed-.10)*age+(.74+.32*uSpin)*log(max(.35,radius/6.));
    vec2 seed=vec2(27.,9.)+epoch*vec2(17.37,31.71);
    float broad=orbitalNoise(radius,phase,.52,13.,seed,footprint);
    float warped=radius+.90*(broad-.5);
    float curls=orbitalNoise(warped,phase+.14*(broad-.5),1.62,31.,seed+vec2(3.,51.),footprint);
    float stream=orbitalNoise(warped+.31*(curls-.5),phase,4.7,71.,seed+vec2(91.,3.),footprint);
    float flow=1.70*(broad-.5)+1.14*(curls-.5)+.83*(stream-.5);
    return vec2(flow,warped+.27*(curls-.5));
}
vec3 thermalColor(float kelvin) {
    vec3 wavelength=vec3(640.,535.,440.);
    vec3 radiance=(exp(vec3(14388000./6500.)/wavelength)-1.) /
                  (exp(vec3(14388000./kelvin)/wavelength)-1.);
    return radiance/radiance.r;
}

vec4 plasma(vec2 state,vec2 az,float order,float pixel,vec2 position,float impact,float arc) {
    float w=state.x;
    float radius=1./max(.00001,w);
    // Kerr prograde ISCO contracts from 6.0M (a=0) inward toward horizon as spin -> 1!
    float rIsco=mix(6.,3.15,uSpin*uSpin);
    float wMax=1./(rIsco*.96);
    float footprint;
#ifdef GL_OES_standard_derivatives
    footprint=max(pixel*.45,abs(dFdx(radius))+abs(dFdy(radius)));
#else
    float se=sin(uElevation),ce=cos(uElevation);
    vec2 normal=position/impact;
    float angleGradient=abs(se*ce*normal.x)/(impact*(se*se+ce*ce*normal.y*normal.y));
    footprint=pixel*(radius/impact+abs(state.y)*radius*radius*angleGradient);
    footprint*=1.+order*.5/max(.12,abs(impact-CRIT));
#endif
    if(w<=.025 || w>=wMax)return vec4(0.);
    float frameDragAz=uSpin*1.35*pow(w,1.35);
    float angle=atan(az.y,az.x)+uYaw+frameDragAz;
    const float lifetime=22.;
    float age0=mod(uTime,lifetime);
    float age1=mod(uTime+lifetime*.5,lifetime);
    float epoch0=floor(uTime/lifetime);
    float epoch1=floor((uTime+lifetime*.5)/lifetime)+53.;
    float blend=.5-.5*cos(2.*PI*age0/lifetime);
    vec2 material0=flowingMaterial(radius,angle,age0,epoch0,footprint);
    vec2 material1=flowingMaterial(radius,angle,age1,epoch1,footprint);
    vec2 material=mix(material1,material0,blend);
    float detail=0.;
    if(uDetail>.3 && order<1.5) {
        float phase=angle-.15*uTime+(.74+.28*uSpin)*log(max(.35,radius/6.));
        detail=orbitalNoise(material.y,phase,11.3,149.,vec2(17.,63.),footprint)-.5;
        detail+=.35*(orbitalNoise(material.y+.065*detail,phase,26.,233.,vec2(41.,89.),footprint)-.5);
    }
    float flow=exp(material.x+.48*detail);
    float inner=1.-exp(-max(0.,radius-rIsco)/.62);
    float taper=exp(-pow(radius/22.,3.4));
    float density=flow*exp(-pow(radius/26.,4.));
    float opacity=smoothstep(rIsco-.02,rIsco+.09,radius)*(1.-exp(-10.*density));
    // Kerr relativistic Doppler factor enhanced by frame dragging
    float dopplerSpin=1.+.28*uSpin;
    float shift=sqrt(clamp(1.-2.75/(radius+1.35*uSpin),.06,1.))/
                max(.33,1.+dopplerSpin*cos(uElevation)*position.x*pow(w,1.45));
    float heat=2.55*pow(5.6*w,2.42)*inner*taper*flow*pow(shift,3.05);
    float temperature=clamp((4250.+950.*uSpin)*pow(8.*w,.58)*pow(shift,.86)*pow(flow,.16),1300.,9600.);
    vec3 emission=thermalColor(temperature)*heat;
    emission+=thermalColor(max(1600.,temperature*.8))*.024*pow(8.*w,1.2)*taper*flow*inner;

    // During Kerr CTC Time Reversal (dt/dτ < 0), inner plasma filaments acquire a delicate
    // Cerenkov-cyan & chronal-violet phase harmonic along high-order lensed photon rings!
    if(uCtcBlend>.005) {
        float chronalWave=.5+.5*sin(angle*3.-uProperPhase*3.4+radius*1.4);
        vec3 chronalTint=mix(vec3(.32,.78,1.),vec3(.82,.62,1.),chronalWave);
        emission=mix(emission,emission*.62+chronalTint*heat*.48,uCtcBlend*.58);
    }
    return vec4(emission*opacity,opacity);
}

void main() {
    vec2 size=max(uResolution,vec2(1.));
    float unit=max(59./size.x,33.1875/size.y)/uZoom;
    vec2 rawPos=(gl_FragCoord.xy-.5*size)*unit;
    float roll=.12217;
    vec2 position=mat2(cos(roll),-sin(roll),sin(roll),cos(roll))*rawPos;

    float elevation=clamp(uElevation,.018,1.54);
    float se=sin(elevation),ce=cos(elevation);

    // Bardeen (1973) Kerr frame-dragging shadow displacement & D-shaped prograde flattening:
    // At uSpin = 0 this reduces identically to exact spherical Schwarzschild!
    float shadowShiftX=1.38*uSpin*ce;
    vec2 kerrPos=position-vec2(shadowShiftX,0.);
    float rawImpact=max(length(kerrPos),.0001);
    vec2 imageDirection=kerrPos/rawImpact;
    float cosPsi=imageDirection.x;
    float dShapeScale=1.+uSpin*ce*(.21*cosPsi+.055*(1.-cosPsi*cosPsi));
    float impact=max(rawImpact/max(.62,dShapeScale),.0001);

    float arc=atan(se,-ce*imageDirection.y);
    vec2 ray=vec2(0.,1./impact);
    vec2 azimuth=normalize(vec2(imageDirection.x*sin(arc),ce*cos(arc)-se*imageDirection.y*sin(arc)));
    vec3 gas=vec3(0.);
    float transmission=1.;
    float phi=0.;
    for(int crossing=0;crossing<4;crossing++) {
        float steps=abs(impact-CRIT)<.28 ? 24. : 16.;
        traceArc(ray,arc,phi,steps);
        if(ray.x<=0. || ray.x>.5)break;
        vec4 light=plasma(ray,azimuth,float(crossing),unit,kerrPos,impact,arc);
        gas+=transmission*light.rgb;
        transmission*=1.-light.a;
        if(transmission<.006)break;
        azimuth=-azimuth;
        arc=PI;
    }

    // Inner Cauchy Horizon (r_-) Relativistic Blue-Sheet Caustic Halo
    if(uCauchyBlend>.005) {
        float ringProx=exp(-pow((impact-CRIT)/(.16+.08*uCauchyBlend),2.));
        float azShimmer=.68+.32*sin(atan(imageDirection.y,imageDirection.x)*5.-uProperPhase*2.6);
        vec3 blueSheet=mix(vec3(.18,.62,1.),vec3(.78,.58,1.),.5+.5*cosPsi);
        gas+=transmission*blueSheet*ringProx*azShimmer*uCauchyBlend*.42;
    }

    vec3 background=vec3(0.);
    if(ray.x<0. && transmission>.006) {
        vec3 observer=vec3(0.,se,ce);
        vec3 up=vec3(0.,ce,-se);
        vec3 tangent=vec3(imageDirection.x,0.,0.)+up*imageDirection.y;
        vec3 direction=normalize(observer*cos(phi)+tangent*(sin(phi)+impact/28.));
        // Lense–Thirring frame-dragging swirl of lensed background stars near horizon!
        float dragTwist=uSpin*2.35/(1.+.16*impact*impact);
        float yawTotal=uYaw+dragTwist;
        direction.xz=mat2(cos(yawTotal),-sin(yawTotal),sin(yawTotal),cos(yawTotal))*direction.xz;
        float footprint=unit/28.;
#ifdef GL_OES_standard_derivatives
        footprint=max(footprint,length(dFdx(direction))+length(dFdy(direction)));
#endif
        background=deepSky(direction,footprint)*transmission;
    }

    // =========================================================================
    // KERR RING SINGULARITY (r=0, θ=π/2) & CARTER CTC TIME-REVERSAL THROAT (r < 0)
    // Opens ONLY when Kerr spin a > 0 AND observer plunges into the CTC regime!
    // =========================================================================
    if(ray.x>=.5 && uCtcBlend>.004 && uSpin>.08 && transmission>.01) {
        // Foreshortened equatorial Kerr Ring Singularity of radius proportional to spin a/M
        float ringScale=2.85*uSpin;
        float tiltAspect=mix(.30,.96,se);
        vec2 rUv=vec2(kerrPos.x,kerrPos.y/max(.22,tiltAspect));
        float rho=length(rUv);
        float thetaRing=atan(rUv.y,rUv.x);

        // Glowing Ring Singularity caustic (collapses to 0 if uSpin -> 0!)
        float ringCore=exp(-pow((rho-ringScale)/.085,2.))*1.35;
        float ringHalo=exp(-pow((rho-ringScale)/.34,2.))*.36;
        vec3 ringCol=mix(vec3(1.,.76,.42),vec3(.62,.84,1.),.5+.5*sin(thetaRing*2.-uProperPhase*2.2));

        // 3-strand retrograde helical Closed Timelike Curve (CTC) worldlines winding into r < 0
        float inThroat=smoothstep(CRIT*.96,ringScale*.35,rawImpact);
        float logRho=log(max(.14,rho));
        float helixPhase=thetaRing*3.+logRho*5.4+uProperPhase*3.2;
        float ctcRibbon=pow(max(0.,cos(helixPhase)),8.)*exp(-pow((rho-ringScale*.68)/(ringScale*.62+.12),2.));
        float ctcSub=pow(max(0.,cos(thetaRing*5.-logRho*7.2+uProperPhase*4.4)),10.)*.55;
        vec3 ctcCol=mix(vec3(.28,.86,1.),vec3(.88,.68,1.),.5+.5*sin(logRho*3.-uProperPhase));

        // Carter negative-r antigravity sheet starfield visible INSIDE the ring aperture (rho < ringScale)
        float portalMask=smoothstep(ringScale+.08,max(.02,ringScale-.28),rho);
        vec3 throatDir=normalize(vec3(rUv*.26,-1.));
        throatDir.xz=mat2(cos(-uYaw+uProperPhase*.18),sin(-uYaw+uProperPhase*.18),
                         -sin(-uYaw+uProperPhase*.18),cos(-uYaw+uProperPhase*.18))*throatDir.xz;
        vec3 sheetStars=deepSky(throatDir,unit/22.)*3.4*portalMask;

        vec3 interiorTotal=(ringCol*(ringCore+ringHalo) + ctcCol*(ctcRibbon*.95+ctcSub*.42)*inThroat + sheetStars)*uCtcBlend;
        background+=interiorTotal*transmission;
    }

    vec3 radiance=max(gas+background,0.);
    gl_FragColor=vec4(uEncoded?sqrt(clamp(radiance/16.,0.,1.)):radiance,1.);
}
`,dt=`
uniform bool encoded;
vec3 readLight(sampler2D source,vec2 p,vec2 size) {
  if(!encoded) return texture2D(source,p).rgb;
  vec2 pixel=p*size-.5, base=floor(pixel), weight=fract(pixel);
  vec3 a=texture2D(source,(base+.5)/size).rgb;
  vec3 b=texture2D(source,(base+vec2(1.5,.5))/size).rgb;
  vec3 c=texture2D(source,(base+vec2(.5,1.5))/size).rgb;
  vec3 d=texture2D(source,(base+1.5)/size).rgb;
  return 16.*mix(mix(a*a,b*b,weight.x),mix(c*c,d*d,weight.x),weight.y);
}
`,Et=`
precision highp float;
${dt}
varying highp vec2 uv;
uniform sampler2D image;
uniform vec2 stepUV;
uniform bool downsample;
uniform vec2 sourceSize;
vec3 sampleLight(vec2 p) { return readLight(image,p,sourceSize); }
void main() {
  vec3 c;
  if (downsample) {
    vec2 p=stepUV*.25;
    c=.25*(sampleLight(uv+p)+sampleLight(uv-p)+
           sampleLight(uv+vec2(-p.x,p.y))+sampleLight(uv+vec2(p.x,-p.y)));
  } else {
    c=sampleLight(uv)*.227027;
    c+=(sampleLight(uv+stepUV*1.384615)+sampleLight(uv-stepUV*1.384615))*.316216;
    c+=(sampleLight(uv+stepUV*3.230769)+sampleLight(uv-stepUV*3.230769))*.070270;
  }
  gl_FragColor=vec4(encoded?sqrt(max(c,0.)/16.):c,1.);
}
`,Mt=`
precision highp float;
${dt}
varying highp vec2 uv;
uniform sampler2D scene, glow0, glow1, glow2, glow3;
uniform float exposure, bloom;
uniform vec2 resolution;
void main(){
  vec3 c=readLight(scene,uv,resolution);
  vec3 halo=.42*readLight(glow0,uv,ceil(resolution/4.))+.29*readLight(glow1,uv,ceil(resolution/8.))+
            .19*readLight(glow2,uv,ceil(resolution/16.))+.10*readLight(glow3,uv,ceil(resolution/32.));
  c=(c+halo*bloom)*exp2(exposure);
  c=clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.);
  c=pow(c,vec3(1./2.2));
  float grain=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
  gl_FragColor=vec4(clamp(c+grain/255.,0.,1.),1.);
}
`,Ye=.65,Ze=2.6,ie=.135,_e=.94,j=(r,Q,q)=>Math.min(q,Math.max(Q,r)),ht=r=>r<0?-Math.pow(-r,1/3):Math.pow(r,1/3);function Ue(r,Q,q=-2.4){const w=j(Q,0,.998),_=j(r,0,1),p=Math.sqrt(Math.max(0,1-w*w)),F=1+p,O=1-p,P=w*w,ne=Math.sqrt(P*P+P*P*P/27),se=w>1e-4?ht(P+ne)+ht(P-ne):0;let u;if(_<=.36){const A=_/.36;u=9.5+(2.05-9.5)*A}else if(_<=.5){const A=(_-.36)/.14;u=2.05+(F-2.05)*A}else if(_<=.68){const A=(_-.5)/.18;u=F+(O-F)*A}else if(_<=.8){const A=(_-.68)/.12;u=O*(1-A)}else{const A=(_-.8)/.2;u=(w>.08?-Math.max(.28,se*.72):-.15)*A}const J=u*u-2*u+P,Pe=Math.max(.08,u*u+.03*P),Be=u>=0?Math.max(.14,u):Math.min(-.14,u),Ee=u*u+P+2*P/Be,Ne=-(1-2*u/Pe),he=1.04,Le=q*w,ze=(J>=0?1:-1)*Math.sqrt(J*J+.085),ue=((u*u+P)*(he*(u*u+P)-w*Le)/ze-w*(w*he-Le))/Pe;let G,K,de=!1;if(u>2.02)K="exterior",G=j(ue,1,6.5);else if(u>F)K="ergosphere",G=j(ue,1.6,14.8);else if(u>O){K="interior";const A=(F-u)/Math.max(.04,F-O);G=j(6.4*(1-1.55*A),-2.4,8.5)}else if(u>=-.02)K="cauchy",G=w>.12?-.85-1.2*w:.4;else if(w>.12&&Ee<0){K="ctc",de=!0;const A=Math.min(2.4,Math.abs(Ee)),Ae=.65+.35*Math.abs(q);G=-j((1.45+1.38*A)*Ae,1.2,5.8)}else K="blocked",G=0;const Me=j(1-Math.abs(_-.66)/.24,0,1)*(_>.42?1:0),c=w>.08?j((_-.72)/.2,0,1)*j(w/.35,0,1):0;return{r:u,rPlus:F,rMinus:O,rCtcMax:se,delta:J,gPhiPhi:Ee,gtt:Ne,dtDtau:G,zoneKey:K,ctcActive:de,cauchyBlend:Me,ctcBlend:c}}function ut(r,Q=!1){const q=r<-.005,w=Math.abs(r),_=Math.floor(w/60),p=w-_*60,F=String(_).padStart(2,"0"),O=p.toFixed(1).padStart(4,"0");return q?`-${F}:${O}s`:`${Q?"+":""}${F}:${O}s`}function St({hudCopy:r,paused:Q=!1}){const q=T.useRef(null),w=T.useRef(null),_=T.useRef(null),p=T.useRef(null),F=T.useRef(Q);F.current=Q;const[O,P]=T.useState(!1),[ne,se]=T.useState(!1),u=T.useRef(!1);u.current=ne;const[J,Pe]=T.useState(!1),[Be,Ee]=T.useState(!1),[Ne,he]=T.useState(""),[Le,ze]=T.useState(!1),ue=T.useRef(null),G=T.useRef(null),K=T.useRef(null),de=T.useRef(null),Me=T.useRef(null),[c,A]=T.useState(()=>{const a=Ue(0,_e);return{angleDeg:(ie*180/Math.PI).toFixed(1),mag:"1.00",animated:!0,cruise:!1,ctcDiveActive:!1,exposure:0,glow:.58,speed:1,quality:"auto",spin:_e,depthU:0,retroL:-2.4,zoneKey:a.zoneKey,ctcActive:!1,rCtcMax:a.rCtcMax,atMinZoom:!1,atMaxZoom:!1}});T.useEffect(()=>{const a=q.current;Ee(!!(document.fullscreenEnabled&&(a!=null&&a.requestFullscreen)));const o=()=>Pe(!!document.fullscreenElement);return document.addEventListener("fullscreenchange",o),()=>document.removeEventListener("fullscreenchange",o)},[]),T.useEffect(()=>{const a=w.current;if(!a)return;let o=0,W=ie,I=1;const H={yaw:0,elevation:ie,zoom:1};let X=_e,$=_e,Y=0,Z=0,Re=-2.4,ee=!1,te=!1,Oe=0,He=0,Xe=.58,ke=1,oe="auto",Fe=!1,Ge=!1,y=!window.matchMedia("(prefers-reduced-motion: reduce)").matches,ae=!1,me=0,V=null,Ve=0,Te=0,Ke=0,Qe="exterior",De=0,ge=1,pe=0,ve=0,We=!1,n=null,le=null,Ie=null,U=null,ce=null;const N=()=>{const e=Ue(Y,X,Re);Qe=e.zoneKey,A({angleDeg:(W*180/Math.PI).toFixed(1),mag:I.toFixed(2),animated:y,cruise:te,ctcDiveActive:ee,exposure:He,glow:Xe,speed:ke,quality:oe,spin:Number(X.toFixed(3)),depthU:Number(Y.toFixed(3)),retroL:Number(Re.toFixed(2)),zoneKey:e.zoneKey,ctcActive:e.ctcActive,rCtcMax:e.rCtcMax,atMinZoom:I<=Ye+1e-4,atMaxZoom:I>=Ze-1e-4})},mt=(e,l)=>{const f=_.current;if(!f||!u.current)return;const E=Math.min(window.devicePixelRatio||1,2),h=284,v=132;(f.width!==Math.round(h*E)||f.height!==Math.round(v*E))&&(f.width=Math.round(h*E),f.height=Math.round(v*E));const i=f.getContext("2d");if(!i)return;i.save(),i.scale(E,E),i.clearRect(0,0,h,v);const s=x=>18+(x+2)/7.5*(h-32),L=v*.56;if(e.rCtcMax>.03){const x=s(-e.rCtcMax),C=s(0),z=i.createLinearGradient(x,0,C,0);z.addColorStop(0,"rgba(96, 195, 255, 0.06)"),z.addColorStop(.55,"rgba(138, 180, 248, 0.22)"),z.addColorStop(1,"rgba(196, 148, 255, 0.28)"),i.fillStyle=z,i.fillRect(x,12,Math.max(2,C-x),v-28)}i.strokeStyle="rgba(241, 224, 204, 0.16)",i.lineWidth=1,i.beginPath(),i.moveTo(12,L),i.lineTo(h-10,L),i.stroke();const B=(x,C,z,M=!0)=>{const b=s(x);i.save(),i.strokeStyle=z,i.lineWidth=1,M&&i.setLineDash([3,3]),i.beginPath(),i.moveTo(b,14),i.lineTo(b,v-18),i.stroke(),i.fillStyle=z,i.font="10px ui-monospace, Consolas, monospace",i.fillText(C,b-6,v-5),i.restore()};if(e.rCtcMax>.08&&B(-e.rCtcMax,"-r_c","rgba(125, 211, 252, 0.72)"),B(0,"r=0","rgba(229, 201, 155, 0.92)",!1),X>.05&&B(e.rMinus,"r₋","rgba(165, 180, 252, 0.68)"),B(e.rPlus,"r₊","rgba(237, 181, 123, 0.82)"),[4.4,2.5,(e.rPlus+e.rMinus)*.5,-.65].forEach(x=>{if(x<0&&e.rCtcMax<.15)return;const C=s(x),z=L-18,M=x>e.rPlus?-.45*Math.pow(e.rPlus/Math.max(x,.5),1.4):x>0?-.92:-2.05,b=.42,k=15;i.save(),i.translate(C,z),i.fillStyle=x<0?"rgba(125, 211, 252, 0.22)":"rgba(237, 181, 123, 0.16)",i.strokeStyle=x<0?"rgba(125, 211, 252, 0.82)":"rgba(237, 181, 123, 0.68)",i.lineWidth=1,i.beginPath(),i.moveTo(0,0),i.lineTo(Math.sin(M-b)*k,-Math.cos(M-b)*k),i.lineTo(Math.sin(M+b)*k,-Math.cos(M+b)*k),i.closePath(),i.fill(),i.stroke(),i.restore()}),e.rCtcMax>.15){const x=s(-e.rCtcMax*.52),C=Math.max(9,(s(0)-s(-e.rCtcMax))*.38),z=24;i.save(),i.strokeStyle=e.ctcActive?"rgba(125, 228, 255, 0.95)":"rgba(148, 197, 255, 0.45)",i.lineWidth=e.ctcActive?1.6:1.1,i.beginPath(),i.ellipse(x,L,C,z,0,0,Math.PI*2),i.stroke();const M=-l*2.4,b=x+Math.cos(M)*C,k=L+Math.sin(M)*z;i.fillStyle="#99f6e4",i.beginPath(),i.arc(b,k,2.8,0,Math.PI*2),i.fill(),i.restore()}const je=s(j(e.r,-1.85,5.3));i.fillStyle=e.ctcActive?"#7dd3fc":"#f5cf96",i.shadowColor=e.ctcActive?"#38bdf8":"#edb57b",i.shadowBlur=10,i.beginPath(),i.arc(je,L,4.2,0,Math.PI*2),i.fill(),i.shadowBlur=0,i.fillStyle="rgba(241, 234, 224, 0.66)",i.font="9.5px ui-monospace, Consolas, monospace",i.fillText("↑ +t 未来",14,14),i.fillText("↓ -t 过去(逆流)",14,v-20),i.restore()},gt=(e,l)=>{const f=e.getExtension("OES_texture_half_float"),E=e.getExtension("OES_texture_half_float_linear"),h=e.getExtension("EXT_color_buffer_half_float"),v=f&&E&&h?f.HALF_FLOAT_OES:e.UNSIGNED_BYTE,i=l(Et),s=l(Mt),L=e.getUniformLocation(i,"downsample"),B=e.getUniformLocation(i,"stepUV"),we=e.getUniformLocation(i,"sourceSize"),je=e.getUniformLocation(s,"resolution"),x=e.getUniformLocation(s,"exposure"),C=e.getUniformLocation(s,"bloom"),z=v===e.UNSIGNED_BYTE;e.useProgram(i),e.uniform1i(e.getUniformLocation(i,"encoded"),z?1:0),e.useProgram(s),e.uniform1i(e.getUniformLocation(s,"encoded"),z?1:0);for(let g=0;g<4;g++)e.uniform1i(e.getUniformLocation(s,"glow"+g),g+1);const M=()=>{const g=e.createTexture(),R=e.createFramebuffer();return e.bindTexture(e.TEXTURE_2D,g),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.bindFramebuffer(e.FRAMEBUFFER,R),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,g,0),{texture:g,framebuffer:R,width:0,height:0}},b=M(),k=Array.from({length:4},()=>({image:M(),scratch:M()})),$e=(g,R,D)=>{if(!(g.width===R&&g.height===D)&&(g.width=R,g.height=D,e.bindTexture(e.TEXTURE_2D,g.texture),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,R,D,0,e.RGBA,v,null),e.bindFramebuffer(e.FRAMEBUFFER,g.framebuffer),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE))throw new Error("Render target allocation failed")},qe=(g,R,D,d,fe)=>{e.bindFramebuffer(e.FRAMEBUFFER,R.framebuffer),e.viewport(0,0,R.width,R.height),e.bindTexture(e.TEXTURE_2D,g.texture),e.uniform1i(L,fe?1:0),e.uniform2f(B,D,d),e.uniform2f(we,g.width,g.height),e.drawArrays(e.TRIANGLES,0,3)};return{encoded:z,begin(g,R){e.activeTexture(e.TEXTURE0),$e(b,g,R);for(let D=0;D<k.length;D++){const d=4*Math.pow(2,D),fe=Math.max(1,Math.ceil(g/d)),ft=Math.max(1,Math.ceil(R/d));$e(k[D].image,fe,ft),$e(k[D].scratch,fe,ft)}e.bindTexture(e.TEXTURE_2D,null),e.bindFramebuffer(e.FRAMEBUFFER,b.framebuffer)},finish(g=0,R=.58){e.useProgram(i);let D=b;for(const d of k){qe(D,d.image,1/d.image.width,1/d.image.height,!0);const fe=Math.max(.8,Math.min(d.image.width,d.image.height)*.008);qe(d.image,d.scratch,fe/d.image.width,0,!1),qe(d.scratch,d.image,0,fe/d.image.height,!1),D=d.image}e.bindFramebuffer(e.FRAMEBUFFER,null),e.useProgram(s),e.viewport(0,0,b.width,b.height),e.uniform1f(x,g),e.uniform1f(C,R),e.uniform2f(je,b.width,b.height),e.bindTexture(e.TEXTURE_2D,b.texture);for(let d=0;d<k.length;d++)e.activeTexture(e.TEXTURE1+d),e.bindTexture(e.TEXTURE_2D,k[d].image.texture);e.drawArrays(e.TRIANGLES,0,3);for(let d=0;d<k.length;d++)e.activeTexture(e.TEXTURE1+d),e.bindTexture(e.TEXTURE_2D,null);e.activeTexture(e.TEXTURE0)},dispose(){[b,...k.flatMap(R=>[R.image,R.scratch])].forEach(R=>{e.deleteTexture(R.texture),e.deleteFramebuffer(R.framebuffer)}),e.deleteProgram(i),e.deleteProgram(s)}}},Je=(e,l,f)=>{(a.width!==e||a.height!==l)&&(a.width=e,a.height=l),ce.begin(e,l),n.useProgram(le),n.viewport(0,0,e,l),n.uniform2f(U.uResolution,e,l),n.uniform1f(U.uTime,Ve),n.uniform1f(U.uProperPhase,Te),n.uniform1f(U.uYaw,H.yaw),n.uniform1f(U.uElevation,H.elevation),n.uniform1f(U.uZoom,H.zoom),n.uniform1f(U.uDetail,We&&y&&!Fe?.5:1),n.uniform1f(U.uSpin,X),n.uniform1f(U.uCauchyBlend,f.cauchyBlend),n.uniform1f(U.uCtcBlend,f.ctcBlend),n.uniform1i(U.uEncoded,ce.encoded?1:0),n.drawArrays(n.TRIANGLES,0,3),ce.finish(He,Xe+f.ctcBlend*.18)},pt=async()=>{try{const e=Math.max(1,window.innerWidth||a.clientWidth),l=Math.max(1,window.innerHeight||a.clientHeight),f=e/l,E=Math.min(3840,n.getParameter(n.MAX_TEXTURE_SIZE),n.getParameter(n.MAX_RENDERBUFFER_SIZE)),h=Math.round(f>=1?E:E*f),v=Math.round(f>=1?E/f:E),i=Ue(Y,X,Re);Je(h,v,i);const s=await new Promise(we=>a.toBlob(we,"image/png"));if(!s)throw new Error("Image encoding failed");const L=URL.createObjectURL(s),B=document.createElement("a");B.href=L,B.download=`kerr-ctc-${h}x${v}.png`,B.click(),setTimeout(()=>URL.revokeObjectURL(L),1e4),he(`已保存 ${h} × ${v}`)}catch(e){he("保存失败，请重试"),console.warn(e)}finally{Fe=!1,ze(!1),S()}},S=()=>{ae&&!me&&!document.hidden&&!F.current&&(me=window.requestAnimationFrame(vt))},vt=e=>{if(me=0,!ae||document.hidden||!n||F.current)return;const l=V===null?0:(e-V)/1e3;V=e;const f=Math.min(l||1/60,.1);te&&y&&(Oe+=f,o+=f*.045,W=ie+.35*(1-Math.cos(Oe*.045)));const E=1-Math.exp(-f*(ee?1.55:6.5));X+=($-X)*E,Y+=(Z-Y)*E,Math.abs($-X)<4e-4&&(X=$),Math.abs(Z-Y)<4e-4&&(Y=Z);const h=Ue(Y,X,Re),v=1+h.ctcBlend*.28+h.cauchyBlend*.08,i=1-Math.exp(-f*12);H.yaw+=(o+(h.ctcActive?-f*.22:0)-H.yaw)*i,h.ctcActive&&y&&(o-=f*.14*ke),H.elevation+=(W-H.elevation)*i,H.zoom+=(j(I*v,Ye,Ze)-H.zoom)*i;const s=Math.abs(H.yaw-o)+Math.abs(H.elevation-W)+Math.abs(Z-Y)+Math.abs($-X)>2e-4;if(y&&l>0){const M=Math.min(l,.2)*ke;Te+=M;const b=M*j(h.dtDtau,-6,6.5);Ke+=M*h.dtDtau,Ve+=b,pe=l>.047?pe+1:0,ve=l<.022?ve+1:0,pe>=7&&(ge=Math.max(.38,ge*.82),pe=0),ve>=130&&(ge=Math.min(1,ge+.08),ve=0)}if(ue.current&&(ue.current.textContent=ut(Te,!0)),G.current&&(G.current.textContent=ut(Ke,!0)),K.current){const M=`${h.dtDtau>=0?"+":""}${h.dtDtau.toFixed(2)}×${h.ctcActive?" ↺":""}`;K.current.textContent=M}de.current&&(de.current.textContent=`${h.r>=0?"+":""}${h.r.toFixed(2)} M`),Me.current&&(Me.current.textContent=`${h.gPhiPhi>=0?"+":""}${h.gPhiPhi.toFixed(2)}`),mt(h,Te),(h.zoneKey!==Qe||s&&e-De>120)&&(De=e,N());const L=Math.max(1,a.clientWidth||window.innerWidth),B=Math.max(1,a.clientHeight||window.innerHeight),we=oe==="ultra"?83e5:oe==="high"?37e5:y?We?44e4:22e5:56e5,je=!y||oe==="ultra"?2:Math.max(oe==="high"?1.5:1,window.devicePixelRatio||1),x=Math.min(je,2,Math.sqrt(we/(L*B)))*(y&&oe==="auto"?ge:1),C=Math.max(1,Math.round(L*x)),z=Math.max(1,Math.round(B*x));try{Je(C,z,h)}catch(M){console.warn("Black hole render failed:",M);return}te&&e-De>200&&(De=e,N()),Ge&&(Ge=!1,pt()),y||s?S():V=null},xt=()=>{try{if(n=a.getContext("webgl",{alpha:!1,antialias:!1,depth:!1,stencil:!1,powerPreference:"high-performance"}),!n)return;n.getExtension("OES_standard_derivatives");const e=(v,i)=>{const s=n.createShader(v);if(n.shaderSource(s,i),n.compileShader(s),!n.getShaderParameter(s,n.COMPILE_STATUS)){const L=n.getShaderInfoLog(s);throw n.deleteShader(s),new Error(L||"Shader compile failed")}return s},l=e(n.VERTEX_SHADER,bt),f=v=>{const i=e(n.FRAGMENT_SHADER,v),s=n.createProgram();if(n.attachShader(s,l),n.attachShader(s,i),n.bindAttribLocation(s,0,"point"),n.linkProgram(s),n.deleteShader(i),!n.getProgramParameter(s,n.LINK_STATUS)){const L=n.getProgramInfoLog(s);throw n.deleteProgram(s),new Error(L||"Program link failed")}return s};le=f(wt),ce=gt(n,f),n.deleteShader(l),n.useProgram(le),Ie=n.createBuffer(),n.bindBuffer(n.ARRAY_BUFFER,Ie),n.bufferData(n.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),n.STATIC_DRAW);const E=n.getAttribLocation(le,"point");n.enableVertexAttribArray(E),n.vertexAttribPointer(E,2,n.FLOAT,!1,0,0),U={},["uResolution","uTime","uProperPhase","uYaw","uElevation","uZoom","uDetail","uSpin","uCauchyBlend","uCtcBlend","uEncoded"].forEach(v=>{U[v]=n.getUniformLocation(le,v)});const h=n.getExtension("WEBGL_debug_renderer_info");We=!!h&&/SwiftShader|llvmpipe|software|basic render/i.test(n.getParameter(h.UNMASKED_RENDERER_WEBGL)),ae=!0,N(),S()}catch(e){console.warn("Event Horizon renderer failed:",e)}},ye=()=>{te&&(te=!1)},xe=e=>{I=j(e,Ye,Ze),N(),S()},Se=(e,l)=>{ye();const f=Math.max(220,a.clientWidth||window.innerWidth),E=Math.max(220,a.clientHeight||window.innerHeight);o-=e*4.8/f,W=j(W+l*2.5/E,.035,1.48),N(),S()},et=()=>{ye(),ee=!1,Z=0,$=_e,Te=0,Ke=0,o=Math.round(H.yaw/(2*Math.PI))*2*Math.PI,W=ie,I=1,N(),S()},tt=()=>{y=!y,V=null,pe=0,ve=0,N(),S()},at=()=>{ee=!ee,y=!0,V=null,ee?($<.88?$=.992:$=Math.max($,.985),Z=.94,W<.24&&(W=.34)):Z=0,window.dispatchEvent(new CustomEvent("ss92-ctc-shimmer",{detail:{engaging:ee}})),N(),S()};p.current={zoomIn:()=>xe(I*1.18),zoomOut:()=>xe(I/1.18),reset:et,toggleMotion:tt,toggleCtcTimeReversal:at,setDepthU:e=>{ee=e>=.82,Z=j(e,0,1),Y=Z,N(),S()},setSpin:e=>{$=j(e,0,.998),X=$,N(),S()},setRetroL:e=>{Re=j(e,-4.5,-.5),N(),S()},toggleCruise:()=>{te=!te,Oe=Math.acos(j(1-(W-ie)/.35,-1,1))/.045,te&&(y=!0,V=null,pe=0,ve=0),N(),S()},setPreset:e=>{ye(),W={cinema:ie,edge:.035,top:1.25}[e]??ie,I=1,N(),S()},setExposure:e=>{He=e,N(),S()},setGlow:e=>{Xe=e,N(),S()},setSpeed:e=>{ke=e,N()},setQuality:e=>{oe=e,ge=1,V=null,N(),S()},capture4K:()=>{Fe||!ae||(Fe=!0,Ge=!0,ze(!0),he("正在渲染高分辨率画面…"),S())}};const rt=e=>{if(!ae)return;e.preventDefault(),e.stopPropagation();const l=e.deltaMode===1?16:e.deltaMode===2?a.clientHeight:1;xe(I*Math.exp(j(-e.deltaY*l*.0013,-1,1)))},re=new Map,it=()=>{const[e,l]=re.values();return Math.max(1,Math.hypot(e.x-l.x,e.y-l.y))},nt=e=>{var l;!ae||e.button!==0||(P(!1),ye(),N(),(l=a.setPointerCapture)==null||l.call(a,e.pointerId),re.set(e.pointerId,{x:e.clientX,y:e.clientY}))},st=e=>{const l=re.get(e.pointerId);if(!l)return;const f=re.size===2?it():0;re.set(e.pointerId,{x:e.clientX,y:e.clientY}),re.size===1?Se(e.clientX-l.x,e.clientY-l.y):re.size===2&&f>0&&xe(I*it()/f)},be=e=>{re.delete(e.pointerId)},ot=e=>{if(e.key==="Escape"){P(!1),se(!1);return}if(!(!ae||e.ctrlKey||e.altKey||e.metaKey)){switch(e.key){case"ArrowLeft":Se(-14,0);break;case"ArrowRight":Se(14,0);break;case"ArrowUp":Se(0,9);break;case"ArrowDown":Se(0,-9);break;case"+":case"=":xe(I*1.1);break;case"-":xe(I/1.1);break;case"t":case"T":at();break;case" ":e.repeat||tt();break;case"r":case"R":et();break;default:return}e.preventDefault()}},lt=()=>{V=null,document.hidden?(window.cancelAnimationFrame(me),me=0):S()},ct=()=>S();return a.addEventListener("wheel",rt,{passive:!1}),a.addEventListener("pointerdown",nt),a.addEventListener("pointermove",st),a.addEventListener("pointerup",be),a.addEventListener("pointercancel",be),a.addEventListener("lostpointercapture",be),window.addEventListener("keydown",ot),document.addEventListener("visibilitychange",lt),window.addEventListener("resize",ct),xt(),()=>{ae=!1,window.cancelAnimationFrame(me),a.removeEventListener("wheel",rt),a.removeEventListener("pointerdown",nt),a.removeEventListener("pointermove",st),a.removeEventListener("pointerup",be),a.removeEventListener("pointercancel",be),a.removeEventListener("lostpointercapture",be),window.removeEventListener("keydown",ot),document.removeEventListener("visibilitychange",lt),window.removeEventListener("resize",ct),n&&(ce==null||ce.dispose(),Ie&&n.deleteBuffer(Ie),le&&n.deleteProgram(le))}},[]);const Ae=async()=>{var a;try{document.fullscreenElement?await document.exitFullscreen():await((a=q.current)==null?void 0:a.requestFullscreen())}catch(o){console.info("Fullscreen unavailable",o)}},m={eyebrow:(r==null?void 0:r.eyebrow)||"克尔黑洞 · 闭时曲线观测台",inclination:(r==null?void 0:r.inclination)||"盘面仰角",magnification:(r==null?void 0:r.magnification)||"视图倍率",properClock:(r==null?void 0:r.properClock)||"飞船本征时 τ",coordClock:(r==null?void 0:r.coordClock)||"宇宙坐标时 Δt",timeRate:(r==null?void 0:r.timeRate)||"时间流速 dt/dτ",spinLabel:(r==null?void 0:r.spinLabel)||"黑洞自旋 a/M",depthLabel:(r==null?void 0:r.depthLabel)||"测地线径向深度",engageCtc:(r==null?void 0:r.engageCtc)||"逆转时间 · CTC",exitCtc:(r==null?void 0:r.exitCtc)||"返回正流时空",formulaBtn:(r==null?void 0:r.formulaBtn)||"逆转时间公式",hintDesktop:(r==null?void 0:r.hintDesktop)||"拖动环视 · 滚轮缩放 · 按 T 键逆转时间",pause:(r==null?void 0:r.pause)||"暂停",play:(r==null?void 0:r.play)||"播放",zoomOut:(r==null?void 0:r.zoomOut)||"缩小",zoomIn:(r==null?void 0:r.zoomIn)||"放大",reset:(r==null?void 0:r.reset)||"复位视角"},Ce={exterior:{title:(r==null?void 0:r.zoneExterior)||"克尔外视界巡航",sub:"r > r₊ · Δ(r) > 0",cls:""},ergosphere:{title:(r==null?void 0:r.zoneErgo)||"能层参考系拖拽",sub:"r₊ < r ≤ 2M · Lense–Thirring",cls:" eh-zone-pill--critical"},interior:{title:(r==null?void 0:r.zoneInterior)||"单向膜内视界区",sub:"r₋ < r < r₊ · Δ(r) < 0 时空互换",cls:" eh-zone-pill--critical"},cauchy:{title:(r==null?void 0:r.zoneCauchy)||"柯西内视界蓝移面",sub:"r → r₋ · 环奇点喉道开启",cls:" eh-zone-pill--beyond"},ctc:{title:(r==null?void 0:r.zoneCtc)||"卡特闭时曲线 · 时间逆转",sub:"r ∈ (-r_CTC, 0) · g_φφ < 0 · dt/dτ < 0",cls:" eh-zone-pill--beyond"},blocked:{title:(r==null?void 0:r.zoneBlocked)||"史瓦西奇点阻断 (需提高自旋 a/M)",sub:"a → 0 · r_CTC = 0 无闭时环",cls:" eh-zone-pill--critical"}}[c.zoneKey]||{title:"克尔外视界巡航",sub:"r > r₊",cls:""};return t.jsxs("div",{ref:q,className:"eh-stage","aria-label":"Event Horizon · 克尔黑洞与时间逆转观测台",children:[t.jsx("canvas",{ref:w,className:"eh-surface",tabIndex:0}),t.jsx("div",{className:"eh-vignette","aria-hidden":"true"}),t.jsxs("header",{className:"eh-header",children:[t.jsxs("div",{children:[t.jsxs("div",{className:"eh-eyebrow",children:[t.jsxs("svg",{className:"eh-sigil",viewBox:"0 0 28 20",fill:"none",stroke:"currentColor","aria-hidden":"true",children:[t.jsx("circle",{cx:"14",cy:"10",r:"6.4"}),t.jsx("ellipse",{cx:"14",cy:"10",rx:"13",ry:"2.3",transform:"rotate(-17 14 10)"})]}),m.eyebrow]}),t.jsx("h1",{className:"eh-title",lang:"en",children:"Event Horizon"})]}),t.jsxs("div",{className:"eh-header-actions",children:[t.jsxs("button",{type:"button",className:"eh-pill-action-btn",title:m.formulaBtn,"aria-expanded":ne,"aria-pressed":ne,onClick:()=>{se(a=>!a),P(!1)},children:[t.jsx("span",{className:"eh-pill-action-btn__fx",children:"ƒ(t)"}),t.jsx("span",{children:m.formulaBtn})]}),t.jsx("button",{type:"button",className:"eh-circle-btn",title:"自动环游","aria-label":"自动环游","aria-pressed":c.cruise,onClick:()=>{var a;return(a=p.current)==null?void 0:a.toggleCruise()},children:t.jsxs("svg",{viewBox:"0 0 24 24",children:[t.jsx("ellipse",{cx:"12",cy:"12",rx:"10",ry:"5",transform:"rotate(-35 12 12)"}),t.jsx("circle",{cx:"12",cy:"12",r:"3"}),t.jsx("path",{d:"m20 4 1 4-4-1"})]})}),t.jsx("button",{type:"button",className:"eh-circle-btn",title:"观测设置","aria-label":"观测设置","aria-expanded":O,"aria-pressed":O,onClick:()=>{P(a=>!a),se(!1)},children:t.jsx("svg",{viewBox:"0 0 24 24",children:t.jsx("path",{d:"M5 4v16m7-16v16m7-16v16M2 8h6m1 8h6m1-10h6"})})}),Be&&t.jsx("button",{type:"button",className:"eh-circle-btn",title:J?"退出全屏":"全屏查看","aria-label":J?"退出全屏":"全屏查看",onClick:Ae,children:t.jsx("svg",{viewBox:"0 0 24 24",children:t.jsx("path",{d:J?"M9 3v6H3m12-6v6h6M3 15h6v6m6 0v-6h6":"M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5"})})})]})]}),ne&&t.jsxs("aside",{className:"eh-formula-card","aria-label":"克尔黑洞时间逆转公式与光锥相图",children:[t.jsxs("div",{className:"eh-formula-card__head",children:[t.jsxs("div",{children:[t.jsx("span",{className:"eh-formula-card__kicker",children:"KERR–CARTER CTC ALGORITHM"}),t.jsx("h2",{children:"克尔环奇点 · 时间逆转公式"})]}),t.jsx("button",{type:"button",className:"eh-formula-card__close",onClick:()=>se(!1),"aria-label":"关闭公式面板",children:"×"})]}),t.jsx("canvas",{ref:_,className:"eh-lightcone-canvas",width:284,height:132}),t.jsxs("div",{className:"eh-formula-list",children:[t.jsxs("div",{className:"eh-formula-item",children:[t.jsx("span",{className:"eh-formula-item__tag",children:"1 · 闭时曲线度规翻转判据 (Carter 1968)"}),t.jsx("code",{children:"g_φφ = r² + a² + 2Ma²/r < 0 ⇔ r ∈ (-r_CTC, 0)"})]}),t.jsxs("div",{className:"eh-formula-item",children:[t.jsx("span",{className:"eh-formula-item__tag",children:"2 · 克尔测地线时间流速方程"}),t.jsx("code",{children:"Σ · dt/dτ = [(r²+a²)(E(r²+a²) - aL_z)] / Δ(r) - a(aE - L_z)"})]}),t.jsxs("div",{className:"eh-formula-item",children:[t.jsx("span",{className:"eh-formula-item__tag",children:"3 · 环奇点逆行闭时积分 (dτ > 0 回到过去)"}),t.jsx("code",{children:"Δt = ∮_CTC (dt/dφ) dφ = -2πN · η < 0"})]})]}),t.jsxs("div",{className:"eh-formula-live-row",children:[t.jsxs("span",{children:["径向坐标 ",t.jsx("strong",{ref:de,children:"+9.50 M"})]}),t.jsxs("span",{children:["度规分量 g_φφ ",t.jsx("strong",{ref:Me,children:"+91.3"})]}),t.jsxs("span",{children:["阈值 r_CTC ",t.jsxs("strong",{children:[c.rCtcMax.toFixed(2)," M"]})]})]}),t.jsxs("label",{className:"eh-setting eh-setting--compact",children:[t.jsxs("span",{children:[m.spinLabel," (a=0 无逆流 → a→1 开启环喉)"]}),t.jsx("output",{children:c.spin.toFixed(3)}),t.jsx("input",{type:"range",min:"0",max:"0.998",step:"0.002",value:c.spin,onChange:a=>{var o;return(o=p.current)==null?void 0:o.setSpin(Number(a.target.value))}})]}),t.jsxs("label",{className:"eh-setting eh-setting--compact",children:[t.jsx("span",{children:"逆行角动量比 L_z / ME"}),t.jsx("output",{children:c.retroL.toFixed(2)}),t.jsx("input",{type:"range",min:"-4.5",max:"-0.5",step:"0.05",value:c.retroL,onChange:a=>{var o;return(o=p.current)==null?void 0:o.setRetroL(Number(a.target.value))}})]})]}),O&&t.jsxs("section",{className:"eh-settings","aria-label":"观测设置",children:[t.jsx("h2",{children:"观测设置"}),t.jsxs("div",{className:"eh-presets",role:"group","aria-label":"视角预设",children:[t.jsx("button",{type:"button",onClick:()=>{var a;return(a=p.current)==null?void 0:a.setPreset("cinema")},children:"经典视角"}),t.jsx("button",{type:"button",onClick:()=>{var a;return(a=p.current)==null?void 0:a.setPreset("edge")},children:"掠过盘面"}),t.jsx("button",{type:"button",onClick:()=>{var a;return(a=p.current)==null?void 0:a.setPreset("top")},children:"俯瞰吸积盘"})]}),t.jsxs("label",{className:"eh-setting",children:[m.spinLabel,t.jsx("output",{children:c.spin.toFixed(3)}),t.jsx("input",{type:"range",min:"0",max:"0.998",step:"0.002",value:c.spin,onChange:a=>{var o;return(o=p.current)==null?void 0:o.setSpin(Number(a.target.value))}})]}),t.jsxs("label",{className:"eh-setting",children:["曝光",t.jsxs("output",{children:[(c.exposure>=0?"+":"")+c.exposure.toFixed(1)," EV"]}),t.jsx("input",{type:"range",min:"-1.5",max:"1.5",step:"0.05",value:c.exposure,onChange:a=>{var o;return(o=p.current)==null?void 0:o.setExposure(Number(a.target.value))}})]}),t.jsxs("label",{className:"eh-setting",children:["镜头辉光",t.jsxs("output",{children:[Math.round(c.glow*100),"%"]}),t.jsx("input",{type:"range",min:"0",max:"1.5",step:"0.05",value:c.glow,onChange:a=>{var o;return(o=p.current)==null?void 0:o.setGlow(Number(a.target.value))}})]}),t.jsxs("label",{className:"eh-setting",children:["时间倍率",t.jsxs("output",{children:[c.speed.toFixed(1),"×"]}),t.jsx("input",{type:"range",min:"0.1",max:"3",step:"0.1",value:c.speed,onChange:a=>{var o;return(o=p.current)==null?void 0:o.setSpeed(Number(a.target.value))}})]}),t.jsxs("label",{className:"eh-setting",children:["画质",t.jsxs("select",{value:c.quality,onChange:a=>{var o;return(o=p.current)==null?void 0:o.setQuality(a.target.value)},children:[t.jsx("option",{value:"auto",children:"自动适应"}),t.jsx("option",{value:"high",children:"高精度"}),t.jsx("option",{value:"ultra",children:"极致细节"})]})]}),t.jsxs("button",{type:"button",className:"eh-capture-btn",disabled:Le,onClick:()=>{var a;return(a=p.current)==null?void 0:a.capture4K()},children:[t.jsxs("svg",{viewBox:"0 0 24 24",children:[t.jsx("path",{d:"M4 7h4l2-3h4l2 3h4v13H4z"}),t.jsx("circle",{cx:"12",cy:"13",r:"4"})]}),"保存 4K 画面"]}),Ne&&t.jsx("p",{className:"eh-capture-status",children:Ne})]}),t.jsxs("div",{className:"eh-hud","aria-hidden":"false",children:[t.jsxs("div",{className:"eh-telemetry",children:[t.jsxs("div",{className:`eh-zone-pill${Ce.cls}`,children:[t.jsx("span",{className:"eh-zone-pill__dot"}),t.jsx("span",{children:Ce.title}),t.jsx("small",{children:Ce.sub})]}),t.jsxs("div",{className:"eh-status",children:[t.jsxs("div",{className:"eh-metric",children:[t.jsx("span",{className:"eh-metric__label",children:m.timeRate}),t.jsx("span",{ref:K,className:`eh-metric__value${c.ctcActive?" is-infinite":c.depthU>.35?" is-surging":""}`,children:"+1.16×"})]}),t.jsxs("div",{className:"eh-metric",children:[t.jsx("span",{className:"eh-metric__label",children:m.properClock}),t.jsx("span",{ref:ue,className:"eh-metric__value",children:"+00:00.0s"})]}),t.jsxs("div",{className:"eh-metric",children:[t.jsx("span",{className:"eh-metric__label",children:m.coordClock}),t.jsx("span",{ref:G,className:`eh-metric__value${c.ctcActive?" is-infinite":""}`,children:"+00:00.0s"})]}),t.jsxs("div",{className:"eh-metric eh-metric--hide-sm",children:[t.jsx("span",{className:"eh-metric__label",children:m.inclination}),t.jsxs("span",{className:"eh-metric__value",children:[c.angleDeg,"°"]})]})]})]}),t.jsxs("div",{className:"eh-tools",children:[t.jsxs("div",{className:"eh-scrubber-box",children:[t.jsxs("div",{className:"eh-scrubber-labels",children:[t.jsx("span",{children:"外视界 +9.5M"}),t.jsx("span",{className:"eh-scrubber-labels__horizon",children:"r₊ / r₋"}),t.jsx("span",{className:"eh-scrubber-labels__ctc",children:"CTC 逆时喉 (r<0)"})]}),t.jsxs("div",{className:"eh-scrubber-track-wrap",children:[t.jsx("input",{type:"range",className:"eh-scrubber-input",min:"0",max:"1",step:"0.004",value:c.depthU,"aria-label":m.depthLabel,onChange:a=>{var o;return(o=p.current)==null?void 0:o.setDepthU(Number(a.target.value))}}),t.jsx("span",{className:"eh-scrubber-horizon-tick",style:{left:"50%"}}),t.jsx("span",{className:"eh-scrubber-horizon-tick eh-scrubber-horizon-tick--ctc",style:{left:"80%"}})]})]}),t.jsx("span",{className:"eh-hint",children:m.hintDesktop}),t.jsxs("div",{className:"eh-toolbar",role:"group","aria-label":"Event Horizon Controls",children:[t.jsxs("button",{type:"button",className:`eh-btn eh-btn--plunge${c.ctcDiveActive||c.ctcActive?" is-active is-ctc":""}`,onClick:()=>{var a;return(a=p.current)==null?void 0:a.toggleCtcTimeReversal()},children:[t.jsx("span",{className:"eh-plunge-dot"}),t.jsx("span",{children:c.ctcDiveActive||c.ctcActive?m.exitCtc:m.engageCtc})]}),t.jsx("span",{className:"eh-divider"}),t.jsxs("button",{type:"button",className:"eh-btn eh-btn--motion",onClick:()=>{var a;return(a=p.current)==null?void 0:a.toggleMotion()},"aria-label":c.animated?m.pause:m.play,title:c.animated?m.pause:m.play,children:[t.jsx("svg",{viewBox:"0 0 16 16","aria-hidden":"true",children:c.animated?t.jsx("path",{d:"M5 3v10M11 3v10",strokeWidth:"2.2"}):t.jsx("path",{d:"M4.5 2.5l8 5.5-8 5.5z",strokeWidth:"1.6"})}),t.jsx("span",{children:c.animated?m.pause:m.play})]}),t.jsx("span",{className:"eh-divider"}),t.jsx("button",{type:"button",className:"eh-btn",disabled:c.atMinZoom,onClick:()=>{var a;return(a=p.current)==null?void 0:a.zoomOut()},"aria-label":m.zoomOut,title:m.zoomOut,children:t.jsx("svg",{viewBox:"0 0 24 24","aria-hidden":"true",children:t.jsx("path",{d:"M5 12h14"})})}),t.jsx("button",{type:"button",className:"eh-btn",disabled:c.atMaxZoom,onClick:()=>{var a;return(a=p.current)==null?void 0:a.zoomIn()},"aria-label":m.zoomIn,title:m.zoomIn,children:t.jsx("svg",{viewBox:"0 0 24 24","aria-hidden":"true",children:t.jsx("path",{d:"M5 12h14m-7-7v14"})})}),t.jsx("span",{className:"eh-divider"}),t.jsx("button",{type:"button",className:"eh-btn",onClick:()=>{var a;return(a=p.current)==null?void 0:a.reset()},"aria-label":m.reset,title:m.reset,children:t.jsx("svg",{viewBox:"0 0 24 24","aria-hidden":"true",children:t.jsx("path",{d:"M4.5 10a7.5 7.5 0 1 1 .6 6M4.5 4.5V10H10"})})})]})]})]})]})}export{St as default};
