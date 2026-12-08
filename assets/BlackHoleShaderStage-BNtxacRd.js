import{j as t}from"./jsx-runtime-B1hkqRw3.js";import{r as g}from"./vendor-ui-DxnOEjft.js";const Mt=`
attribute vec2 point;
varying highp vec2 uv;
void main() {
  uv = .5 * point + .5;
  gl_Position = vec4(point, 0., 1.);
}
`,jt=`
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
uniform float uBoost;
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
    float dust=grain(cloud)*.58+grain(cloud*2.8+7.)*.29+grain(cloud*7.7)*.13;
    float latitude=dot(direction,normalize(vec3(.36,.82,.19)));
    float galaxy=exp(-latitude*latitude*34.)*pow(dust,2.7);
    return stars+vec3(.000019,.000025,.000043)+galaxy*vec3(.00045,.00032,.00021);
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
    float kerrBoost=1.+.34*uSpin;
    float orbitalSpeed=.30*kerrBoost*pow(8./max(3.6,radius),1.5);
    float phase=angle-.10*uTime-(orbitalSpeed-.10)*age+(.74+.24*uSpin)*log(max(.5,radius/6.));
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
    // At uSpin = 0: 100% identical to original pristine Schwarzschild (rIsco = 6.0)!
    // As uSpin -> 1: ISCO contracts gently inward while wNorm preserves velvety HDR exposure!
    float rIsco=mix(6.,4.55,uSpin*uSpin);
    float wMax=1./(rIsco*.965);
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
    float frameDragAz=uSpin*.85*pow(w,1.3);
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
        float phase=angle-.15*uTime+(.74+.20*uSpin)*log(max(.5,radius/6.));
        detail=orbitalNoise(material.y,phase,11.3,149.,vec2(17.,63.),footprint)-.5;
        detail+=.35*(orbitalNoise(material.y+.065*detail,phase,26.,233.,vec2(41.,89.),footprint)-.5);
    }
    float flow=exp(material.x+.48*detail);
    float inner=1.-exp(-max(0.,radius-rIsco)/.68);
    float taper=exp(-pow(radius/22.,3.4));
    float density=flow*exp(-pow(radius/26.,4.));
    float opacity=smoothstep(rIsco-.01,rIsco+.08,radius)*(1.-exp(-10.*density));

    // Normalized inverse-radius keeps high-spin Kerr disk rich molten gold/sapphire (NEVER blown white!)
    float wNorm=w*(rIsco/6.);
    float dopplerGain=1.+.16*uSpin;
    float shift=sqrt(clamp(1.-3./max(3.2,radius*(6./rIsco)),.08,1.))/
                max(.37,1.+dopplerGain*cos(uElevation)*position.x*pow(wNorm,1.5));
    float heat=2.55*pow(6.*wNorm,2.5)*inner*taper*flow*pow(shift,3.);
    float temperature=clamp((4250.+520.*uSpin)*pow(8.*wNorm,.58)*pow(shift,.82)*pow(flow,.16),1300.,8600.);
    vec3 emission=thermalColor(temperature)*heat;
    emission+=thermalColor(max(1600.,temperature*.8))*.024*pow(8.*wNorm,1.2)*taper*flow*inner;

    // Subtle Cerenkov-cyan & champagne-violet chronal phase shift when time runs backward (CTC)
    if(uCtcBlend>.005) {
        float chronalWave=.5+.5*sin(angle*3.-uProperPhase*(2.6+uBoost*3.5)+radius*1.3);
        vec3 chronalTint=mix(vec3(.26,.76,1.),vec3(.78,.60,1.),chronalWave);
        emission=mix(emission,emission*.68+chronalTint*heat*.36,uCtcBlend*(.42+.18*uBoost));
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

    // At uSpin = 0 (initial entry): 100% identical to original Schwarzschild geometry!
    // As uSpin -> 1: smooth Bardeen D-shaped Kerr frame-dragging asymmetry emerges!
    float shadowShiftX=.82*uSpin*ce;
    vec2 kerrPos=position-vec2(shadowShiftX,0.);
    float rawImpact=max(length(kerrPos),.0001);
    vec2 imageDirection=kerrPos/rawImpact;
    float cosPsi=imageDirection.x;
    float dShapeScale=1.+uSpin*ce*(.16*cosPsi+.04*(1.-cosPsi*cosPsi));
    float impact=max(rawImpact/max(.70,dShapeScale),.0001);

    float arc=atan(se,-ce*imageDirection.y);
    vec2 ray=vec2(0.,1./impact);
    vec2 azimuth=normalize(vec2(imageDirection.x*sin(arc),ce*cos(arc)-se*imageDirection.y*sin(arc)));
    vec3 gas=vec3(0.);
    float transmission=1.;
    float phi=0.;
    for(int crossing=0;crossing<4;crossing++) {
        float steps=abs(impact-CRIT)<.24 ? 24. : 16.;
        traceArc(ray,arc,phi,steps);
        if(ray.x<=0. || ray.x>.5)break;
        vec4 light=plasma(ray,azimuth,float(crossing),unit,kerrPos,impact,arc);
        gas+=transmission*light.rgb;
        transmission*=1.-light.a;
        if(transmission<.006)break;
        azimuth=-azimuth;
        arc=PI;
    }

    // Act 2: Inner Cauchy Horizon (r_-) Relativistic Blue-Sheet Caustic Ring
    if(uCauchyBlend>.005) {
        float ringProx=exp(-pow((impact-CRIT)/(.14+.06*uCauchyBlend),2.));
        float azShimmer=.70+.30*sin(atan(imageDirection.y,imageDirection.x)*4.-uProperPhase*2.4);
        vec3 blueSheet=mix(vec3(.22,.68,1.),vec3(.78,.58,1.),.5+.5*cosPsi);
        gas+=transmission*blueSheet*ringProx*azShimmer*uCauchyBlend*.36;
    }

    vec3 background=vec3(0.);
    if(ray.x<0. && transmission>.006) {
        vec3 observer=vec3(0.,se,ce);
        vec3 up=vec3(0.,ce,-se);
        vec3 tangent=vec3(imageDirection.x,0.,0.)+up*imageDirection.y;
        vec3 direction=normalize(observer*cos(phi)+tangent*(sin(phi)+impact/28.));
        float dragTwist=uSpin*1.95/(1.+.18*impact*impact);
        float yawTotal=uYaw+dragTwist;
        direction.xz=mat2(cos(yawTotal),-sin(yawTotal),sin(yawTotal),cos(yawTotal))*direction.xz;
        float footprint=unit/28.;
#ifdef GL_OES_standard_derivatives
        footprint=max(footprint,length(dFdx(direction))+length(dFdy(direction)));
#endif
        background=deepSky(direction,footprint)*transmission;
    }

    // Act 3: Kerr Ring Singularity (r=0, θ=π/2) & Helical Closed Timelike Curve Throat
    if(ray.x>=.5 && uCtcBlend>.004 && uSpin>.08 && transmission>.01) {
        // Rigorous geometric centroid of the visible Bardeen D-shaped shadow cavity:
        // Upper bound is the photon-sphere arch (+CRIT); lower bound is clipped by the
        // foreground accretion disk inner rim r_ISCO lensed at inclination uElevation.
        float rIscoCur=mix(6.,4.55,uSpin*uSpin);
        float bFront=min(CRIT,se*rIscoCur/sqrt(max(.25,1.-2./rIscoCur)));
        float xCenter=.16*CRIT*uSpin*ce*.5;
        float yCenter=.5*(CRIT-bFront);
        float cavityHalfH=.5*(CRIT+bFront);
        vec2 ctcPos=kerrPos-vec2(xCenter,yCenter);

        float ringScale=min(2.68*uSpin,cavityHalfH*.78);
        float tiltAspect=mix(.46,.94,se);
        vec2 rUv=vec2(ctcPos.x,ctcPos.y/max(.36,tiltAspect));
        float rho=length(rUv);
        float thetaRing=atan(rUv.y,rUv.x);

        float phaseRate=uProperPhase*(2.4+uBoost*3.6);
        float ringCore=exp(-pow((rho-ringScale)/.072,2.))*(1.15+.45*uBoost);
        float ringHalo=exp(-pow((rho-ringScale)/.28,2.))*(.28+.16*uBoost);
        vec3 ringCol=mix(vec3(1.,.78,.46),vec3(.52,.86,1.),.5+.5*sin(thetaRing*2.-phaseRate));

        float inThroat=smoothstep(cavityHalfH*.94,ringScale*.28,length(ctcPos));
        float logRho=log(max(.14,rho));
        float helixPhase=thetaRing*3.+logRho*5.4+phaseRate*1.25;
        float ctcRibbon=pow(max(0.,cos(helixPhase)),8.)*exp(-pow((rho-ringScale*.68)/(ringScale*.60+.12),2.));
        float ctcSub=pow(max(0.,cos(thetaRing*5.-logRho*7.0+phaseRate*1.7)),10.)*.48;
        vec3 ctcCol=mix(vec3(.30,.86,1.),vec3(.88,.68,1.),.5+.5*sin(logRho*3.-phaseRate*.4));

        float portalMask=smoothstep(ringScale+.08,max(.02,ringScale-.26),rho);
        vec3 throatDir=normalize(vec3(rUv*.26,-1.));
        throatDir.xz=mat2(cos(-uYaw+phaseRate*.06),sin(-uYaw+phaseRate*.06),
                         -sin(-uYaw+phaseRate*.06),cos(-uYaw+phaseRate*.06))*throatDir.xz;
        vec3 sheetStars=deepSky(throatDir,unit/22.)*3.0*portalMask;

        vec3 interiorTotal=(ringCol*(ringCore+ringHalo) + ctcCol*(ctcRibbon*(.88+.35*uBoost)+ctcSub*.38)*inThroat + sheetStars)*uCtcBlend;
        background+=interiorTotal*transmission;
    }

    vec3 radiance=max(gas+background,0.);
    gl_FragColor=vec4(uEncoded?sqrt(clamp(radiance/16.,0.,1.)):radiance,1.);
}
`,ut=`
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
`,Nt=`
precision highp float;
${ut}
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
`,Pt=`
precision highp float;
${ut}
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
`,lt=.65,ct=2.4,O=.135,ft=[{spin:0,cauchy:0,ctc:0,elevation:O,zoom:1,rate:1},{spin:.988,cauchy:0,ctc:0,elevation:.16,zoom:1.04,rate:1.85},{spin:.992,cauchy:1,ctc:.08,elevation:.21,zoom:1.15,rate:6.2},{spin:.994,cauchy:.45,ctc:1,elevation:.34,zoom:1.24,rate:-2.6}],ee=(a,$,z)=>Math.min(z,Math.max($,a));function mt(a){const $=a<-.005,z=Math.abs(a),te=Math.floor(z/60),f=z-te*60,ae=String(te).padStart(2,"0"),re=f.toFixed(1).padStart(4,"0");return`${$?"-":"+"}${ae}:${re}s`}function kt({hudCopy:a,paused:$=!1}){const z=g.useRef(null),te=g.useRef(null),f=g.useRef(null),ae=g.useRef($);ae.current=$;const[re,ge]=g.useState(!1),[ve,dt]=g.useState(!1),[ht,gt]=g.useState(!1),[Oe,pe]=g.useState(""),[vt,He]=g.useState(!1),[pt,xt]=g.useState(!1),[Ge,Xe]=g.useState(!0),[P,wt]=g.useState(0),[We,$e]=g.useState(!1),xe=g.useRef(null),we=g.useRef(null),be=g.useRef(null),ie=g.useRef(null),[v,bt]=g.useState({angleDeg:(O*180/Math.PI).toFixed(1),mag:"1.00",animated:!0,cruise:!1,exposure:0,glow:.55,speed:1,quality:"auto",atMinZoom:!1,atMaxZoom:!1});g.useEffect(()=>{const r=window.setTimeout(()=>xt(!0),1150);return()=>window.clearTimeout(r)},[]),g.useEffect(()=>{const r=z.current;gt(!!(document.fullscreenEnabled&&(r!=null&&r.requestFullscreen)));const s=()=>dt(!!document.fullscreenElement);return document.addEventListener("fullscreenchange",s),()=>document.removeEventListener("fullscreenchange",s)},[]),g.useEffect(()=>{const r=te.current;if(!r)return;let s=0,k=O,E=1;const _={yaw:0,elevation:O,zoom:1};let b=0,oe=0,Ee=0,Re=0,Ye=0,ne=0,Te=0,Y=1,Se=1,se=!1,B=0,_e=0,Me=0,je=0,I=!1,Ne=0,Pe=0,Le=.55,fe=1,H="auto",me=!1,Fe=!1,R=!window.matchMedia("(prefers-reduced-motion: reduce)").matches,D=!1,q=0,L=null,qe=0,Ze=0,Z=1,K=0,Q=0,ke=!1,i=null,G=null,ue=null,T=null,X=null;const M=()=>{bt({angleDeg:(k*180/Math.PI).toFixed(1),mag:E.toFixed(2),animated:R,cruise:I,exposure:Pe,glow:Le,speed:fe,quality:H,atMinZoom:E<=lt+1e-4,atMaxZoom:E>=ct-1e-4})},w=()=>{D&&!q&&!document.hidden&&!ae.current&&(q=window.requestAnimationFrame(St))},Ae=e=>{const o=ee(e,0,ft.length-1),l=b;b=o;const d=ft[o];Ee=d.spin,Ye=d.cauchy,Te=d.ctc,Se=d.rate,k=d.elevation,E=d.zoom,o!==3&&(se=!1,$e(!1)),o===0&&(_e=0,Me=0,je=0),o===3&&l!==3?window.dispatchEvent(new CustomEvent("ss92-ctc-shimmer",{detail:{engaging:!0}})):o===0&&l===3&&window.dispatchEvent(new CustomEvent("ss92-ctc-shimmer",{detail:{engaging:!1}})),R=!0,L=null,wt(o),M(),w()},Rt=(e,o)=>{const l=e.getExtension("OES_texture_half_float"),d=e.getExtension("OES_texture_half_float_linear"),F=e.getExtension("EXT_color_buffer_half_float"),p=l&&d&&F?l.HALF_FLOAT_OES:e.UNSIGNED_BYTE,x=o(Nt),n=o(Pt),j=e.getUniformLocation(x,"downsample"),ce=e.getUniformLocation(x,"stepUV"),ze=e.getUniformLocation(x,"sourceSize"),he=e.getUniformLocation(n,"resolution"),Be=e.getUniformLocation(n,"exposure"),Ie=e.getUniformLocation(n,"bloom"),N=p===e.UNSIGNED_BYTE;e.useProgram(x),e.uniform1i(e.getUniformLocation(x,"encoded"),N?1:0),e.useProgram(n),e.uniform1i(e.getUniformLocation(n,"encoded"),N?1:0);for(let u=0;u<4;u++)e.uniform1i(e.getUniformLocation(n,"glow"+u),u+1);const De=()=>{const u=e.createTexture(),h=e.createFramebuffer();return e.bindTexture(e.TEXTURE_2D,u),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.bindFramebuffer(e.FRAMEBUFFER,h),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,u,0),{texture:u,framebuffer:h,width:0,height:0}},A=De(),y=Array.from({length:4},()=>({image:De(),scratch:De()})),Ue=(u,h,S)=>{if(!(u.width===h&&u.height===S)&&(u.width=h,u.height=S,e.bindTexture(e.TEXTURE_2D,u.texture),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,h,S,0,e.RGBA,p,null),e.bindFramebuffer(e.FRAMEBUFFER,u.framebuffer),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE))throw new Error("Render target allocation failed")},ye=(u,h,S,c,W)=>{e.bindFramebuffer(e.FRAMEBUFFER,h.framebuffer),e.viewport(0,0,h.width,h.height),e.bindTexture(e.TEXTURE_2D,u.texture),e.uniform1i(j,W?1:0),e.uniform2f(ce,S,c),e.uniform2f(ze,u.width,u.height),e.drawArrays(e.TRIANGLES,0,3)};return{encoded:N,begin(u,h){e.activeTexture(e.TEXTURE0),Ue(A,u,h);for(let S=0;S<y.length;S++){const c=4*Math.pow(2,S),W=Math.max(1,Math.ceil(u/c)),st=Math.max(1,Math.ceil(h/c));Ue(y[S].image,W,st),Ue(y[S].scratch,W,st)}e.bindTexture(e.TEXTURE_2D,null),e.bindFramebuffer(e.FRAMEBUFFER,A.framebuffer)},finish(u=0,h=.55){e.useProgram(x);let S=A;for(const c of y){ye(S,c.image,1/c.image.width,1/c.image.height,!0);const W=Math.max(.8,Math.min(c.image.width,c.image.height)*.008);ye(c.image,c.scratch,W/c.image.width,0,!1),ye(c.scratch,c.image,0,W/c.image.height,!1),S=c.image}e.bindFramebuffer(e.FRAMEBUFFER,null),e.useProgram(n),e.viewport(0,0,A.width,A.height),e.uniform1f(Be,u),e.uniform1f(Ie,h),e.uniform2f(he,A.width,A.height),e.bindTexture(e.TEXTURE_2D,A.texture);for(let c=0;c<y.length;c++)e.activeTexture(e.TEXTURE1+c),e.bindTexture(e.TEXTURE_2D,y[c].image.texture);e.drawArrays(e.TRIANGLES,0,3);for(let c=0;c<y.length;c++)e.activeTexture(e.TEXTURE1+c),e.bindTexture(e.TEXTURE_2D,null);e.activeTexture(e.TEXTURE0)},dispose(){[A,...y.flatMap(h=>[h.image,h.scratch])].forEach(h=>{e.deleteTexture(h.texture),e.deleteFramebuffer(h.framebuffer)}),e.deleteProgram(x),e.deleteProgram(n)}}},Ke=(e,o)=>{(r.width!==e||r.height!==o)&&(r.width=e,r.height=o),X.begin(e,o),i.useProgram(G),i.viewport(0,0,e,o),i.uniform2f(T.uResolution,e,o),i.uniform1f(T.uTime,qe),i.uniform1f(T.uProperPhase,Ze),i.uniform1f(T.uYaw,_.yaw),i.uniform1f(T.uElevation,_.elevation),i.uniform1f(T.uZoom,_.zoom),i.uniform1f(T.uDetail,ke&&R&&!me?.5:1),i.uniform1f(T.uSpin,oe),i.uniform1f(T.uCauchyBlend,Re),i.uniform1f(T.uCtcBlend,ne),i.uniform1f(T.uBoost,B),i.uniform1i(T.uEncoded,X.encoded?1:0),i.drawArrays(i.TRIANGLES,0,3),X.finish(Pe,Le+ne*.08+B*.1)},Tt=async()=>{try{const e=Math.max(1,window.innerWidth||r.clientWidth),o=Math.max(1,window.innerHeight||r.clientHeight),l=e/o,d=Math.min(3840,i.getParameter(i.MAX_TEXTURE_SIZE),i.getParameter(i.MAX_RENDERBUFFER_SIZE)),F=Math.round(l>=1?d:d*l),p=Math.round(l>=1?d/l:d);Ke(F,p);const x=await new Promise(ce=>r.toBlob(ce,"image/png"));if(!x)throw new Error("Image encoding failed");const n=URL.createObjectURL(x),j=document.createElement("a");j.href=n,j.download=`black-hole-${F}x${p}.png`,j.click(),setTimeout(()=>URL.revokeObjectURL(n),1e4),pe(`已保存 ${F} × ${p}`)}catch(e){pe("保存失败，请重试"),console.warn(e)}finally{me=!1,He(!1),w()}};function St(e){if(q=0,!D||document.hidden||!i||ae.current)return;const o=L===null?0:(e-L)/1e3;L=e;const l=Math.min(o||1/60,.1);I&&R&&(Ne+=l,s+=l*.045,k=O+.35*(1-Math.cos(Ne*.045)));const d=1-Math.exp(-l*1.9);oe+=(Ee-oe)*d,Re+=(Ye-Re)*d,ne+=(Te-ne)*d,B+=((se&&b===3?1:0)-B)*(1-Math.exp(-l*5.2));const F=b===3?Se-B*9.8:Se;Y+=(F-Y)*(1-Math.exp(-l*3)),b===3&&R&&(s-=l*(.09+B*.42)*fe);const p=1-Math.exp(-l*6.5);_.yaw+=(s-_.yaw)*p,_.elevation+=(k-_.elevation)*p,_.zoom+=(E+B*.1-_.zoom)*p;const x=Math.abs(_.yaw-s)+Math.abs(_.elevation-k)+Math.abs(_.zoom-E)+Math.abs(Ee-oe)+Math.abs(Te-ne)>2e-4;if(R&&o>0){const N=Math.min(o,.2)*fe;Ze+=N,b>=1&&(_e+=N,Me+=N*Y,b===3&&(je+=N*(.45+B*1.95))),qe+=N*ee(Y,-11.5,6.5),K=o>.047?K+1:0,Q=o<.022?Q+1:0,K>=7&&(Z=Math.max(.38,Z*.82),K=0),Q>=130&&(Z=Math.min(1,Z+.08),Q=0)}xe.current&&(xe.current.textContent=mt(_e)),we.current&&(we.current.textContent=mt(Me)),be.current&&(be.current.textContent=`${je.toFixed(1)}`),ie.current&&(b===1?ie.current.textContent=`a/M = ${oe.toFixed(3)}`:b===2?ie.current.textContent=`dt/dτ = +${Math.max(1,Y).toFixed(1)}×`:b===3&&(ie.current.textContent=`dt/dτ = ${Y.toFixed(1)}× ↺`));const n=Math.max(1,r.clientWidth||window.innerWidth),j=Math.max(1,r.clientHeight||window.innerHeight),ce=H==="ultra"?83e5:H==="high"?37e5:R?ke?44e4:22e5:56e5,ze=!R||H==="ultra"?2:Math.max(H==="high"?1.5:1,window.devicePixelRatio||1),he=Math.min(ze,2,Math.sqrt(ce/(n*j)))*(R&&H==="auto"?Z:1),Be=Math.max(1,Math.round(n*he)),Ie=Math.max(1,Math.round(j*he));try{Ke(Be,Ie)}catch(N){console.warn("Black hole render failed:",N);return}I&&M(),Fe&&(Fe=!1,Tt()),R||x?w():L=null}const _t=()=>{try{if(i=r.getContext("webgl",{alpha:!1,antialias:!1,depth:!1,stencil:!1,powerPreference:"high-performance"}),!i)return;i.getExtension("OES_standard_derivatives");const e=(p,x)=>{const n=i.createShader(p);if(i.shaderSource(n,x),i.compileShader(n),!i.getShaderParameter(n,i.COMPILE_STATUS)){const j=i.getShaderInfoLog(n);throw i.deleteShader(n),new Error(j||"Shader compile failed")}return n},o=e(i.VERTEX_SHADER,Mt),l=p=>{const x=e(i.FRAGMENT_SHADER,p),n=i.createProgram();if(i.attachShader(n,o),i.attachShader(n,x),i.bindAttribLocation(n,0,"point"),i.linkProgram(n),i.deleteShader(x),!i.getProgramParameter(n,i.LINK_STATUS)){const j=i.getProgramInfoLog(n);throw i.deleteProgram(n),new Error(j||"Program link failed")}return n};G=l(jt),X=Rt(i,l),i.deleteShader(o),i.useProgram(G),ue=i.createBuffer(),i.bindBuffer(i.ARRAY_BUFFER,ue),i.bufferData(i.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),i.STATIC_DRAW);const d=i.getAttribLocation(G,"point");i.enableVertexAttribArray(d),i.vertexAttribPointer(d,2,i.FLOAT,!1,0,0),T={},["uResolution","uTime","uProperPhase","uYaw","uElevation","uZoom","uDetail","uSpin","uCauchyBlend","uCtcBlend","uBoost","uEncoded"].forEach(p=>{T[p]=i.getUniformLocation(G,p)});const F=i.getExtension("WEBGL_debug_renderer_info");ke=!!F&&/SwiftShader|llvmpipe|software|basic render/i.test(i.getParameter(F.UNMASKED_RENDERER_WEBGL)),D=!0,M(),w()}catch(e){console.warn("Event Horizon renderer failed:",e)}},de=()=>{I&&(I=!1)},J=e=>{E=ee(e,lt,ct),M(),w()},le=(e,o)=>{de();const l=Math.max(220,r.clientWidth||window.innerWidth),d=Math.max(220,r.clientHeight||window.innerHeight);s-=e*4.8/l,k=ee(k+o*2.5/d,.035,1.48),M(),w()},Qe=()=>{de(),s=Math.round(_.yaw/(2*Math.PI))*2*Math.PI,Ae(0)},Je=()=>{R=!R,L=null,K=0,Q=0,M(),w()};f.current={goToAct:e=>Ae(e),nextAct:()=>Ae(b<3?b+1:0),setRewindBoost:e=>{b===3&&(se=!!e,$e(se),se&&(R=!0,L=null,window.dispatchEvent(new CustomEvent("ss92-ctc-shimmer",{detail:{engaging:!0}}))),w())},zoomIn:()=>J(E*1.18),zoomOut:()=>J(E/1.18),reset:Qe,toggleMotion:Je,toggleCruise:()=>{I=!I,Ne=Math.acos(ee(1-(k-O)/.35,-1,1))/.045,I&&(R=!0,L=null,K=0,Q=0),M(),w()},setPreset:e=>{de(),k={cinema:O,edge:.035,top:1.25}[e]??O,E=1,M(),w()},setExposure:e=>{Pe=e,M(),w()},setGlow:e=>{Le=e,M(),w()},setSpeed:e=>{fe=e,M()},setQuality:e=>{H=e,Z=1,L=null,M(),w()},capture4K:()=>{me||!D||(me=!0,Fe=!0,He(!0),pe("正在渲染高分辨率画面…"),w())}};const Ce=e=>{if(!D)return;e.preventDefault(),e.stopPropagation();const o=e.deltaMode===1?16:e.deltaMode===2?r.clientHeight:1;J(E*Math.exp(ee(-e.deltaY*o*.0013,-1,1)))},U=new Map,et=()=>{const[e,o]=U.values();return Math.max(1,Math.hypot(e.x-o.x,e.y-o.y))},tt=e=>{var o;!D||e.button!==0||(ge(!1),de(),M(),(o=r.setPointerCapture)==null||o.call(r,e.pointerId),U.set(e.pointerId,{x:e.clientX,y:e.clientY}))},at=e=>{const o=U.get(e.pointerId);if(!o)return;const l=U.size===2?et():0;U.set(e.pointerId,{x:e.clientX,y:e.clientY}),U.size===1?le(e.clientX-o.x,e.clientY-o.y):U.size===2&&l>0&&J(E*et()/l)},C=e=>{U.delete(e.pointerId)},rt=e=>{var o;if(e.key==="Escape"){ge(!1);return}if(!(!D||e.ctrlKey||e.altKey||e.metaKey)){switch(e.key){case"ArrowLeft":le(-14,0);break;case"ArrowRight":le(14,0);break;case"ArrowUp":le(0,9);break;case"ArrowDown":le(0,-9);break;case"+":case"=":J(E*1.1);break;case"-":J(E/1.1);break;case" ":b===3?e.repeat||(o=f.current)==null||o.setRewindBoost(!0):e.repeat||Je();break;case"r":case"R":Qe();break;default:return}e.preventDefault()}},it=e=>{var o;e.key===" "&&b===3&&((o=f.current)==null||o.setRewindBoost(!1))},ot=()=>{L=null,document.hidden?(window.cancelAnimationFrame(q),q=0):w()},nt=()=>w();return r.addEventListener("wheel",Ce,{passive:!1}),r.addEventListener("pointerdown",tt),r.addEventListener("pointermove",at),r.addEventListener("pointerup",C),r.addEventListener("pointercancel",C),r.addEventListener("lostpointercapture",C),window.addEventListener("keydown",rt),window.addEventListener("keyup",it),document.addEventListener("visibilitychange",ot),window.addEventListener("resize",nt),_t(),()=>{D=!1,window.cancelAnimationFrame(q),r.removeEventListener("wheel",Ce),r.removeEventListener("pointerdown",tt),r.removeEventListener("pointermove",at),r.removeEventListener("pointerup",C),r.removeEventListener("pointercancel",C),r.removeEventListener("lostpointercapture",C),window.removeEventListener("keydown",rt),window.removeEventListener("keyup",it),document.removeEventListener("visibilitychange",ot),window.removeEventListener("resize",nt),i&&(X==null||X.dispose(),ue&&i.deleteBuffer(ue),G&&i.deleteProgram(G))}},[]);const Et=async()=>{var r;try{document.fullscreenElement?await document.exitFullscreen():await((r=z.current)==null?void 0:r.requestFullscreen())}catch(s){console.info("Fullscreen unavailable",s)}},m={eyebrow:(a==null?void 0:a.eyebrow)||"黑洞观测器",inclination:(a==null?void 0:a.inclination)||"盘面仰角",magnification:(a==null?void 0:a.magnification)||"视图倍率",hintDesktop:(a==null?void 0:a.hintDesktop)||"拖动环视 · 滚轮缩放",pause:(a==null?void 0:a.pause)||"暂停",play:(a==null?void 0:a.play)||"播放",zoomOut:(a==null?void 0:a.zoomOut)||"缩小",zoomIn:(a==null?void 0:a.zoomIn)||"放大",reset:(a==null?void 0:a.reset)||"复位视角",reopenGuide:(a==null?void 0:a.reopenGuide)||"逆转时空引导",freeObserve:(a==null?void 0:a.freeObserve)||"自由观测",replayGuide:(a==null?void 0:a.replayGuide)||"重头体验",properClock:(a==null?void 0:a.properClock)||"你的腕表 τ",cosmosClock:(a==null?void 0:a.cosmosClock)||"宇宙时间 Δt",loopUnit:(a==null?void 0:a.loopUnit)||"逆行绕环",holdRewind:(a==null?void 0:a.holdRewind)||"按住加速逆转时空 ↺",rewindingNow:(a==null?void 0:a.rewindingNow)||"正在加速倒流宇宙时间…"},Ve=[{step:(a==null?void 0:a.act0Step)||"PROLOGUE",title:(a==null?void 0:a.act0Title)||"如果能够逆转时空的话……",body:(a==null?void 0:a.act0Body)||"眼前是一颗静止的史瓦西黑洞——在这里，时间只会停滞并坠向终点。但在广义相对论中，旋转黑洞留下了一道逆转时间的数学缝隙。",formula:null,cta:(a==null?void 0:a.act0Cta)||"探寻逆转时间的公式 →"},{step:(a==null?void 0:a.act1Step)||"01 / 03 · 唤醒克尔自旋",title:(a==null?void 0:a.act1Title)||"第一步：让黑洞高速旋转",body:(a==null?void 0:a.act1Body)||"只有当黑洞自旋 a → M 时，参考系拖拽才会压扁视界阴影，将中心毁灭一切的「点奇点」撑开成一道可穿行的中空「环奇点」。",formula:"r_CTC(a) > 0  ⇔  a = J/Mc > 0",cta:(a==null?void 0:a.act1Cta)||"下一步：跃入双视界 →"},{step:(a==null?void 0:a.act2Step)||"02 / 03 · 跨越内外视界",title:(a==null?void 0:a.act2Title)||"第二步：时间与空间互换角色",body:(a==null?void 0:a.act2Body)||"跨越外视界 r₊ 与柯西内视界 r₋ 之间，度规项 Δ(r) 翻转为负——空间变成时间，外部宇宙的未来在眼前瞬间浓缩为蓝移光环。",formula:"Σ · dt/dτ = [(r²+a²)(E(r²+a²)-aL_z)] / Δ(r) - a(aE-L_z)",cta:(a==null?void 0:a.act2Cta)||"穿入环奇点 · 启动逆流 ↺"},{step:(a==null?void 0:a.act3Step)||"03 / 03 · 卡特闭时曲线 (Carter CTC)",title:(a==null?void 0:a.act3Title)||"第三步：绕环逆行，让宇宙时间倒流",body:(a==null?void 0:a.act3Body)||"穿过环奇点进入负空间叶 r < 0，角度度规 g_φφ 翻转为负。沿着环奇点逆向盘旋：你的腕表仍在向前走，宇宙的时间却在向过去倒流。",formula:"g_φφ = r² + a² + 2Ma²/r < 0  ⇒  Δt = -2πN·η < 0",cta:null}],V=Ve[P]||Ve[0];return t.jsxs("div",{ref:z,className:"eh-stage","aria-label":"Event Horizon · 黑洞观测器",children:[t.jsx("canvas",{ref:te,className:"eh-surface",tabIndex:0}),t.jsx("div",{className:"eh-vignette","aria-hidden":"true"}),t.jsxs("header",{className:"eh-header",children:[t.jsxs("div",{children:[t.jsxs("div",{className:"eh-eyebrow",children:[t.jsxs("svg",{className:"eh-sigil",viewBox:"0 0 28 20",fill:"none",stroke:"currentColor","aria-hidden":"true",children:[t.jsx("circle",{cx:"14",cy:"10",r:"6.4"}),t.jsx("ellipse",{cx:"14",cy:"10",rx:"13",ry:"2.3",transform:"rotate(-17 14 10)"})]}),m.eyebrow]}),t.jsx("h1",{className:"eh-title",lang:"en",children:"Event Horizon"})]}),t.jsxs("div",{className:"eh-header-actions",children:[!Ge&&t.jsxs("button",{type:"button",className:"eh-pill-action-btn",onClick:()=>Xe(!0),children:[t.jsx("span",{className:"eh-pill-action-btn__fx",children:"↺"}),t.jsx("span",{children:m.reopenGuide})]}),t.jsx("button",{type:"button",className:"eh-circle-btn",title:"自动环游","aria-label":"自动环游","aria-pressed":v.cruise,onClick:()=>{var r;return(r=f.current)==null?void 0:r.toggleCruise()},children:t.jsxs("svg",{viewBox:"0 0 24 24",children:[t.jsx("ellipse",{cx:"12",cy:"12",rx:"10",ry:"5",transform:"rotate(-35 12 12)"}),t.jsx("circle",{cx:"12",cy:"12",r:"3"}),t.jsx("path",{d:"m20 4 1 4-4-1"})]})}),t.jsx("button",{type:"button",className:"eh-circle-btn",title:"观测设置","aria-label":"观测设置","aria-expanded":re,"aria-pressed":re,onClick:()=>ge(r=>!r),children:t.jsx("svg",{viewBox:"0 0 24 24",children:t.jsx("path",{d:"M5 4v16m7-16v16m7-16v16M2 8h6m1 8h6m1-10h6"})})}),ht&&t.jsx("button",{type:"button",className:"eh-circle-btn",title:ve?"退出全屏":"全屏查看","aria-label":ve?"退出全屏":"全屏查看",onClick:Et,children:t.jsx("svg",{viewBox:"0 0 24 24",children:t.jsx("path",{d:ve?"M9 3v6H3m12-6v6h6M3 15h6v6m6 0v-6h6":"M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5"})})})]})]}),Ge&&t.jsxs("section",{className:`eh-story-card${pt?" is-revealed":""}${P===3?" is-ctc":""}`,"aria-live":"polite",children:[t.jsxs("div",{className:"eh-story-card__top",children:[t.jsx("span",{className:"eh-story-card__step",children:V.step}),t.jsxs("div",{className:"eh-story-card__top-right",children:[P>=1&&t.jsx("span",{ref:ie,className:"eh-story-card__stat",children:P===1?"a/M = 0.000":P===2?"dt/dτ = +1.0×":"dt/dτ = -2.6× ↺"}),t.jsx("div",{className:"eh-story-dots",role:"tablist","aria-label":"时空逆转章节",children:[0,1,2,3].map(r=>t.jsx("button",{type:"button",role:"tab","aria-selected":P===r,"aria-label":`Step ${r}`,className:`eh-story-dot${P===r?" is-active":""}${r<P?" is-done":""}`,onClick:()=>{var s;return(s=f.current)==null?void 0:s.goToAct(r)}},r))}),t.jsx("button",{type:"button",className:"eh-story-hide-btn",onClick:()=>Xe(!1),title:m.freeObserve,children:m.freeObserve})]})]}),t.jsx("h2",{className:"eh-story-card__title",children:V.title}),t.jsx("p",{className:"eh-story-card__body",children:V.body}),V.formula&&t.jsx("div",{className:"eh-story-formula",children:t.jsx("code",{children:V.formula})}),P===3&&t.jsxs("div",{className:"eh-story-clocks",children:[t.jsxs("div",{className:"eh-story-clock",children:[t.jsx("span",{children:m.properClock}),t.jsx("strong",{ref:xe,children:"+00:00.0s"})]}),t.jsxs("div",{className:"eh-story-clock eh-story-clock--cosmos",children:[t.jsx("span",{children:m.cosmosClock}),t.jsx("strong",{ref:we,children:"+00:00.0s"})]}),t.jsxs("div",{className:"eh-story-clock",children:[t.jsxs("span",{children:[m.loopUnit," N"]}),t.jsx("strong",{ref:be,children:"0.0"})]})]}),t.jsx("div",{className:"eh-story-actions",children:P<3?t.jsx("button",{type:"button",className:"eh-story-cta",onClick:()=>{var r;return(r=f.current)==null?void 0:r.nextAct()},children:t.jsx("span",{children:V.cta})}):t.jsxs(t.Fragment,{children:[t.jsxs("button",{type:"button",className:`eh-story-cta eh-story-cta--rewind${We?" is-holding":""}`,onPointerDown:()=>{var r;return(r=f.current)==null?void 0:r.setRewindBoost(!0)},onPointerUp:()=>{var r;return(r=f.current)==null?void 0:r.setRewindBoost(!1)},onPointerLeave:()=>{var r;return(r=f.current)==null?void 0:r.setRewindBoost(!1)},onPointerCancel:()=>{var r;return(r=f.current)==null?void 0:r.setRewindBoost(!1)},children:[t.jsx("span",{className:"eh-story-cta__pulse","aria-hidden":"true"}),t.jsx("span",{children:We?m.rewindingNow:m.holdRewind})]}),t.jsx("button",{type:"button",className:"eh-story-secondary",onClick:()=>{var r;return(r=f.current)==null?void 0:r.goToAct(0)},children:m.replayGuide})]})})]}),re&&t.jsxs("section",{className:"eh-settings","aria-label":"观测设置",children:[t.jsx("h2",{children:"观测设置"}),t.jsxs("div",{className:"eh-presets",role:"group","aria-label":"视角预设",children:[t.jsx("button",{type:"button",onClick:()=>{var r;return(r=f.current)==null?void 0:r.setPreset("cinema")},children:"经典视角"}),t.jsx("button",{type:"button",onClick:()=>{var r;return(r=f.current)==null?void 0:r.setPreset("edge")},children:"掠过盘面"}),t.jsx("button",{type:"button",onClick:()=>{var r;return(r=f.current)==null?void 0:r.setPreset("top")},children:"俯瞰吸积盘"})]}),t.jsxs("label",{className:"eh-setting",children:["曝光",t.jsxs("output",{children:[(v.exposure>=0?"+":"")+v.exposure.toFixed(1)," EV"]}),t.jsx("input",{type:"range",min:"-1.5",max:"1.5",step:"0.05",value:v.exposure,onChange:r=>{var s;return(s=f.current)==null?void 0:s.setExposure(Number(r.target.value))}})]}),t.jsxs("label",{className:"eh-setting",children:["镜头辉光",t.jsxs("output",{children:[Math.round(v.glow*100),"%"]}),t.jsx("input",{type:"range",min:"0",max:"1.5",step:"0.05",value:v.glow,onChange:r=>{var s;return(s=f.current)==null?void 0:s.setGlow(Number(r.target.value))}})]}),t.jsxs("label",{className:"eh-setting",children:["流动速度",t.jsxs("output",{children:[v.speed.toFixed(1),"×"]}),t.jsx("input",{type:"range",min:"0.1",max:"3",step:"0.1",value:v.speed,onChange:r=>{var s;return(s=f.current)==null?void 0:s.setSpeed(Number(r.target.value))}})]}),t.jsxs("label",{className:"eh-setting",children:["画质",t.jsxs("select",{value:v.quality,onChange:r=>{var s;return(s=f.current)==null?void 0:s.setQuality(r.target.value)},children:[t.jsx("option",{value:"auto",children:"自动适应"}),t.jsx("option",{value:"high",children:"高精度"}),t.jsx("option",{value:"ultra",children:"极致细节"})]})]}),t.jsxs("button",{type:"button",className:"eh-capture-btn",disabled:vt,onClick:()=>{var r;return(r=f.current)==null?void 0:r.capture4K()},children:[t.jsxs("svg",{viewBox:"0 0 24 24",children:[t.jsx("path",{d:"M4 7h4l2-3h4l2 3h4v13H4z"}),t.jsx("circle",{cx:"12",cy:"13",r:"4"})]}),"保存 4K 画面"]}),Oe&&t.jsx("p",{className:"eh-capture-status",children:Oe})]}),t.jsxs("div",{className:"eh-hud","aria-hidden":"false",children:[t.jsxs("div",{className:"eh-status",children:[t.jsxs("div",{className:"eh-metric",children:[t.jsx("span",{className:"eh-metric__label",children:m.inclination}),t.jsxs("span",{className:"eh-metric__value",children:[v.angleDeg,"°"]})]}),t.jsxs("div",{className:"eh-metric",children:[t.jsx("span",{className:"eh-metric__label",children:m.magnification}),t.jsxs("span",{className:"eh-metric__value",children:[v.mag,"×"]})]})]}),t.jsxs("div",{className:"eh-tools",children:[t.jsx("span",{className:"eh-hint",children:m.hintDesktop}),t.jsxs("div",{className:"eh-toolbar",role:"group","aria-label":"Event Horizon Controls",children:[t.jsxs("button",{type:"button",className:"eh-btn eh-btn--motion",onClick:()=>{var r;return(r=f.current)==null?void 0:r.toggleMotion()},"aria-label":v.animated?m.pause:m.play,title:v.animated?m.pause:m.play,children:[t.jsx("svg",{viewBox:"0 0 16 16","aria-hidden":"true",children:v.animated?t.jsx("path",{d:"M5 3v10M11 3v10",strokeWidth:"2.2"}):t.jsx("path",{d:"M4.5 2.5l8 5.5-8 5.5z",strokeWidth:"1.6"})}),t.jsx("span",{children:v.animated?m.pause:m.play})]}),t.jsx("span",{className:"eh-divider"}),t.jsx("button",{type:"button",className:"eh-btn",disabled:v.atMinZoom,onClick:()=>{var r;return(r=f.current)==null?void 0:r.zoomOut()},"aria-label":m.zoomOut,title:m.zoomOut,children:t.jsx("svg",{viewBox:"0 0 24 24","aria-hidden":"true",children:t.jsx("path",{d:"M5 12h14"})})}),t.jsx("button",{type:"button",className:"eh-btn",disabled:v.atMaxZoom,onClick:()=>{var r;return(r=f.current)==null?void 0:r.zoomIn()},"aria-label":m.zoomIn,title:m.zoomIn,children:t.jsx("svg",{viewBox:"0 0 24 24","aria-hidden":"true",children:t.jsx("path",{d:"M5 12h14m-7-7v14"})})}),t.jsx("span",{className:"eh-divider"}),t.jsx("button",{type:"button",className:"eh-btn",onClick:()=>{var r;return(r=f.current)==null?void 0:r.reset()},"aria-label":m.reset,title:m.reset,children:t.jsx("svg",{viewBox:"0 0 24 24","aria-hidden":"true",children:t.jsx("path",{d:"M4.5 10a7.5 7.5 0 1 1 .6 6M4.5 4.5V10H10"})})})]})]})]})]})}export{kt as default};
