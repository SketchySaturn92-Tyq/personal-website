import{j as t}from"./jsx-runtime-B1hkqRw3.js";import{r as d}from"./vendor-ui-DxnOEjft.js";const zt=`
attribute vec2 point;
varying highp vec2 uv;
void main() {
  uv = .5 * point + .5;
  gl_Position = vec4(point, 0., 1.);
}
`,Bt=`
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
uniform float uOffsetY;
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
    // Relativistic gravitational blueshift along the inner ISCO rim when CTC time-reversal engages
    if(uCtcBlend>.005) {
        temperature=clamp(temperature+950.*uCtcBlend*(.35+.65*uBoost)*inner,1300.,11000.);
    }
    vec3 emission=thermalColor(temperature)*heat;
    emission+=thermalColor(max(1600.,temperature*.8))*.024*pow(8.*wNorm,1.2)*taper*flow*inner;
    return vec4(emission*opacity,opacity);
}

void main() {
    vec2 size=max(uResolution,vec2(1.));
    float unit=max(59./size.x,33.1875/size.y)/uZoom;
    vec2 rawPos=(gl_FragCoord.xy-vec2(.5,.5+uOffsetY)*size)*unit;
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

    // Act 2 & 3: Razor-sharp nested relativistic Einstein photon sub-ring along the Bardeen rim
    float ringReveal=clamp(max(uCauchyBlend,uCtcBlend*.85),0.,1.);
    if(ringReveal>.005) {
        float n1Ring=exp(-pow((impact-CRIT)/.055,2.));
        float n2Ring=exp(-pow((impact-CRIT*.986)/.024,2.))*.65;
        float dopplerWarm=.5+.5*cosPsi;
        vec3 dopplerTone=mix(vec3(.88,.64,.36),vec3(1.,.95,.86),dopplerWarm);
        vec3 starlightEdge=mix(dopplerTone,vec3(.86,.92,1.),.22+.28*uBoost);
        float azFine=.82+.18*sin(atan(imageDirection.y,imageDirection.x)*2.-uProperPhase*1.8);
        gas+=transmission*starlightEdge*(n1Ring+n2Ring)*azFine*ringReveal*(.28+.18*uBoost);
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

    // Act 3: Kerr Ring Singularity (r=0, θ=π/2) precision optical caustic & deep obsidian throat
    if(ray.x>=.5 && uCtcBlend>.004 && uSpin>.08 && transmission>.01) {
        float rIscoCur=mix(6.,4.55,uSpin*uSpin);
        float bFront=min(CRIT,se*rIscoCur/sqrt(max(.25,1.-2./rIscoCur)));
        float xCenter=.16*CRIT*uSpin*ce*.5;
        float yCenter=.5*(CRIT-bFront);
        float cavityHalfH=.5*(CRIT+bFront);
        vec2 ctcPos=kerrPos-vec2(xCenter,yCenter);

        float ringScale=min(2.35*uSpin,cavityHalfH*.72);
        float tiltAspect=mix(.46,.94,se);
        vec2 rUv=vec2(ctcPos.x,ctcPos.y/max(.36,tiltAspect));
        float rho=length(rUv);
        float thetaRing=atan(rUv.y,rUv.x);

        float phaseRate=uProperPhase*(1.6+uBoost*2.6);
        float causticLine=exp(-pow((rho-ringScale)/.022,2.))*(.95+.55*uBoost);
        float causticAura=exp(-pow((rho-ringScale)/.11,2.))*(.12+.10*uBoost);
        float causticRipple=.78+.22*sin(thetaRing*2.-phaseRate);
        vec3 luxuryPlatinum=mix(vec3(1.,.92,.78),vec3(.84,.92,1.),.35+.45*uBoost);

        float portalMask=smoothstep(ringScale+.04,max(.02,ringScale-.22),rho);
        vec3 throatDir=normalize(vec3(rUv*.26,-1.));
        throatDir.xz=mat2(cos(-uYaw+phaseRate*.05),sin(-uYaw+phaseRate*.05),
                         -sin(-uYaw+phaseRate*.05),cos(-uYaw+phaseRate*.05))*throatDir.xz;
        vec3 sheetStars=deepSky(throatDir,unit/22.)*.75*portalMask;

        vec3 interiorTotal=(luxuryPlatinum*(causticLine+causticAura)*causticRipple+sheetStars)*uCtcBlend;
        background+=interiorTotal*transmission;
    }

    vec3 radiance=max(gas+background,0.);
    gl_FragColor=vec4(uEncoded?sqrt(clamp(radiance/16.,0.,1.)):radiance,1.);
}
`,bt=`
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
`,It=`
precision highp float;
${bt}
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
`,Dt=`
precision highp float;
${bt}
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
`,pt=.65,vt=2.4,G=.135,wt=[{spin:0,cauchy:0,ctc:0,elevation:G,zoom:1,rate:1},{spin:.988,cauchy:0,ctc:0,elevation:.16,zoom:1.04,rate:1.85},{spin:.992,cauchy:1,ctc:.08,elevation:.21,zoom:1.15,rate:6.2},{spin:.994,cauchy:.45,ctc:1,elevation:.34,zoom:1.24,rate:-2.6}],te=(i,$,B)=>Math.min(B,Math.max($,i));function xt(i){const $=i<-.005,B=Math.abs(i),ae=Math.floor(B/60),c=B-ae*60,ie=String(ae).padStart(2,"0"),re=c.toFixed(1).padStart(4,"0");return`${$?"-":"+"}${ie}:${re}s`}function Ot({hudCopy:i,paused:$=!1}){const B=d.useRef(null),ae=d.useRef(null),c=d.useRef(null),ie=d.useRef($);ie.current=$;const[re,Te]=d.useState(!1),[Se,Et]=d.useState(!1),[Rt,Tt]=d.useState(!1),[qe,Me]=d.useState(""),[St,Ze]=d.useState(!1),[Mt,_t]=d.useState(!1),[he,Ke]=d.useState(!0),Qe=d.useRef(!0);Qe.current=he;const[N,jt]=d.useState(0),[_e,Je]=d.useState(!1),[je,Ce]=d.useState(!1);d.useEffect(()=>{Je(!1)},[N]),d.useEffect(()=>{var a,l;(l=(a=c.current)==null?void 0:a.wake)==null||l.call(a)},[he]);const Ne=d.useRef(null),Le=d.useRef(null),Fe=d.useRef(null),ne=d.useRef(null),[p,Nt]=d.useState({angleDeg:(G*180/Math.PI).toFixed(1),mag:"1.00",animated:!0,cruise:!1,exposure:0,glow:.55,speed:1,quality:"auto",atMinZoom:!1,atMaxZoom:!1});d.useEffect(()=>{const a=window.setTimeout(()=>_t(!0),1150);return()=>window.clearTimeout(a)},[]),d.useEffect(()=>{const a=B.current;Tt(!!(document.fullscreenEnabled&&(a!=null&&a.requestFullscreen)));const l=()=>Et(!!document.fullscreenElement);return document.addEventListener("fullscreenchange",l),()=>document.removeEventListener("fullscreenchange",l)},[]),d.useEffect(()=>{const a=ae.current;if(!a)return;let l=0,z=G,T=1;const _={yaw:0,elevation:G,zoom:1};let v=0,oe=0,Pe=0,ke=0,tt=0,se=0,Ae=0,ge=0,V=1,ze=1,le=!1,I=0,Be=0,Ie=0,De=0,D=!1,ye=0,Ue=0,Oe=.55,pe=1,H="auto",ve=!1,Ge=!1,S=!window.matchMedia("(prefers-reduced-motion: reduce)").matches,y=!1,q=0,F=null,at=0,it=0,Z=1,K=0,Q=0,He=!1,r=null,X=null,we=null,R=null,W=null;const j=()=>{Nt({angleDeg:(z*180/Math.PI).toFixed(1),mag:T.toFixed(2),animated:S,cruise:D,exposure:Ue,glow:Oe,speed:pe,quality:H,atMinZoom:T<=pt+1e-4,atMaxZoom:T>=vt-1e-4})},w=()=>{y&&!q&&!document.hidden&&!ie.current&&(q=window.requestAnimationFrame(kt))},Xe=e=>{const n=te(e,0,wt.length-1),o=v;v=n;const h=wt[n];Pe=h.spin,tt=h.cauchy,Ae=h.ctc,ze=h.rate,z=h.elevation,T=h.zoom,n!==3&&(le=!1,Ce(!1)),n===0&&(Be=0,Ie=0,De=0),n===3&&o!==3?window.dispatchEvent(new CustomEvent("ss92-ctc-shimmer",{detail:{engaging:!0}})):n===0&&o===3&&window.dispatchEvent(new CustomEvent("ss92-ctc-shimmer",{detail:{engaging:!1}})),S=!0,F=null,jt(n),j(),w()},Ft=(e,n)=>{const o=e.getExtension("OES_texture_half_float"),h=e.getExtension("OES_texture_half_float_linear"),k=e.getExtension("EXT_color_buffer_half_float"),x=o&&h&&k?o.HALF_FLOAT_OES:e.UNSIGNED_BYTE,b=n(It),s=n(Dt),L=e.getUniformLocation(b,"downsample"),ee=e.getUniformLocation(b,"stepUV"),Ee=e.getUniformLocation(b,"sourceSize"),We=e.getUniformLocation(s,"resolution"),Ye=e.getUniformLocation(s,"exposure"),Re=e.getUniformLocation(s,"bloom"),ue=x===e.UNSIGNED_BYTE;e.useProgram(b),e.uniform1i(e.getUniformLocation(b,"encoded"),ue?1:0),e.useProgram(s),e.uniform1i(e.getUniformLocation(s,"encoded"),ue?1:0);for(let u=0;u<4;u++)e.uniform1i(e.getUniformLocation(s,"glow"+u),u+1);const de=()=>{const u=e.createTexture(),g=e.createFramebuffer();return e.bindTexture(e.TEXTURE_2D,u),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.bindFramebuffer(e.FRAMEBUFFER,g),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,u,0),{texture:u,framebuffer:g,width:0,height:0}},E=de(),O=Array.from({length:4},()=>({image:de(),scratch:de()})),$e=(u,g,M)=>{if(!(u.width===g&&u.height===M)&&(u.width=g,u.height=M,e.bindTexture(e.TEXTURE_2D,u.texture),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,g,M,0,e.RGBA,x,null),e.bindFramebuffer(e.FRAMEBUFFER,u.framebuffer),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE))throw new Error("Render target allocation failed")},Ve=(u,g,M,f,Y)=>{e.bindFramebuffer(e.FRAMEBUFFER,g.framebuffer),e.viewport(0,0,g.width,g.height),e.bindTexture(e.TEXTURE_2D,u.texture),e.uniform1i(L,Y?1:0),e.uniform2f(ee,M,f),e.uniform2f(Ee,u.width,u.height),e.drawArrays(e.TRIANGLES,0,3)};return{encoded:ue,begin(u,g){e.activeTexture(e.TEXTURE0),$e(E,u,g);for(let M=0;M<O.length;M++){const f=4*Math.pow(2,M),Y=Math.max(1,Math.ceil(u/f)),gt=Math.max(1,Math.ceil(g/f));$e(O[M].image,Y,gt),$e(O[M].scratch,Y,gt)}e.bindTexture(e.TEXTURE_2D,null),e.bindFramebuffer(e.FRAMEBUFFER,E.framebuffer)},finish(u=0,g=.55){e.useProgram(b);let M=E;for(const f of O){Ve(M,f.image,1/f.image.width,1/f.image.height,!0);const Y=Math.max(.8,Math.min(f.image.width,f.image.height)*.008);Ve(f.image,f.scratch,Y/f.image.width,0,!1),Ve(f.scratch,f.image,0,Y/f.image.height,!1),M=f.image}e.bindFramebuffer(e.FRAMEBUFFER,null),e.useProgram(s),e.viewport(0,0,E.width,E.height),e.uniform1f(Ye,u),e.uniform1f(Re,g),e.uniform2f(We,E.width,E.height),e.bindTexture(e.TEXTURE_2D,E.texture);for(let f=0;f<O.length;f++)e.activeTexture(e.TEXTURE1+f),e.bindTexture(e.TEXTURE_2D,O[f].image.texture);e.drawArrays(e.TRIANGLES,0,3);for(let f=0;f<O.length;f++)e.activeTexture(e.TEXTURE1+f),e.bindTexture(e.TEXTURE_2D,null);e.activeTexture(e.TEXTURE0)},dispose(){[E,...O.flatMap(g=>[g.image,g.scratch])].forEach(g=>{e.deleteTexture(g.texture),e.deleteFramebuffer(g.framebuffer)}),e.deleteProgram(b),e.deleteProgram(s)}}},rt=(e,n)=>{(a.width!==e||a.height!==n)&&(a.width=e,a.height=n),W.begin(e,n),r.useProgram(X),r.viewport(0,0,e,n),r.uniform2f(R.uResolution,e,n),r.uniform1f(R.uTime,at),r.uniform1f(R.uProperPhase,it),r.uniform1f(R.uYaw,_.yaw),r.uniform1f(R.uElevation,_.elevation),r.uniform1f(R.uZoom,_.zoom),r.uniform1f(R.uDetail,He&&S&&!ve?.5:1),r.uniform1f(R.uSpin,oe),r.uniform1f(R.uCauchyBlend,ke),r.uniform1f(R.uCtcBlend,se),r.uniform1f(R.uBoost,I),r.uniform1f(R.uOffsetY,ge),r.uniform1i(R.uEncoded,W.encoded?1:0),r.drawArrays(r.TRIANGLES,0,3),W.finish(Ue,Oe+se*.08+I*.1)},Pt=async()=>{try{const e=Math.max(1,window.innerWidth||a.clientWidth),n=Math.max(1,window.innerHeight||a.clientHeight),o=e/n,h=Math.min(3840,r.getParameter(r.MAX_TEXTURE_SIZE),r.getParameter(r.MAX_RENDERBUFFER_SIZE)),k=Math.round(o>=1?h:h*o),x=Math.round(o>=1?h/o:h);rt(k,x);const b=await new Promise(ee=>a.toBlob(ee,"image/png"));if(!b)throw new Error("Image encoding failed");const s=URL.createObjectURL(b),L=document.createElement("a");L.href=s,L.download=`black-hole-${k}x${x}.png`,L.click(),setTimeout(()=>URL.revokeObjectURL(s),1e4),Me(`已保存 ${k} × ${x}`)}catch(e){Me("保存失败，请重试"),console.warn(e)}finally{ve=!1,Ze(!1),w()}};function kt(e){if(q=0,!y||document.hidden||!r||ie.current)return;const n=F===null?0:(e-F)/1e3;F=e;const o=Math.min(n||1/60,.1);D&&S&&(ye+=o,l+=o*.045,z=G+.35*(1-Math.cos(ye*.045)));const h=1-Math.exp(-o*1.9);oe+=(Pe-oe)*h,ke+=(tt-ke)*h,se+=(Ae-se)*h,I+=((le&&v===3?1:0)-I)*(1-Math.exp(-o*5.2));const k=v===3?ze-I*9.8:ze;V+=(k-V)*(1-Math.exp(-o*3)),v===3&&S&&(l-=o*(.09+I*.42)*pe);const x=1-Math.exp(-o*6.5);_.yaw+=(l-_.yaw)*x,_.elevation+=(z-_.elevation)*x,_.zoom+=(T+I*.08-_.zoom)*x;const b=a.clientWidth||window.innerWidth||1200,s=Qe.current?b<=760?.1:.05:0;ge+=(s-ge)*(1-Math.exp(-o*4.5));const L=Math.abs(_.yaw-l)+Math.abs(_.elevation-z)+Math.abs(_.zoom-T)+Math.abs(Pe-oe)+Math.abs(Ae-se)+Math.abs(s-ge)>2e-4;if(S&&n>0){const E=Math.min(n,.2)*pe;it+=E,v>=1&&(Be+=E,Ie+=E*V,v===3&&(De+=E*(.45+I*1.95))),at+=E*te(V,-11.5,6.5),K=n>.047?K+1:0,Q=n<.022?Q+1:0,K>=7&&(Z=Math.max(.38,Z*.82),K=0),Q>=130&&(Z=Math.min(1,Z+.08),Q=0)}Ne.current&&(Ne.current.textContent=xt(Be)),Le.current&&(Le.current.textContent=xt(Ie)),Fe.current&&(Fe.current.textContent=`${De.toFixed(1)}`),ne.current&&(v===1?ne.current.textContent=`a/M = ${oe.toFixed(3)}`:v===2?ne.current.textContent=`dt/dτ = +${Math.max(1,V).toFixed(1)}×`:v===3&&(ne.current.textContent=`dt/dτ = ${V.toFixed(1)}× ↺`));const ee=Math.max(1,a.clientWidth||window.innerWidth),Ee=Math.max(1,a.clientHeight||window.innerHeight),We=H==="ultra"?83e5:H==="high"?37e5:S?He?44e4:22e5:56e5,Ye=!S||H==="ultra"?2:Math.max(H==="high"?1.5:1,window.devicePixelRatio||1),Re=Math.min(Ye,2,Math.sqrt(We/(ee*Ee)))*(S&&H==="auto"?Z:1),ue=Math.max(1,Math.round(ee*Re)),de=Math.max(1,Math.round(Ee*Re));try{rt(ue,de)}catch(E){console.warn("Black hole render failed:",E);return}D&&j(),Ge&&(Ge=!1,Pt()),S||L?w():F=null}const At=()=>{try{if(r=a.getContext("webgl",{alpha:!1,antialias:!1,depth:!1,stencil:!1,powerPreference:"high-performance"}),!r)return;r.getExtension("OES_standard_derivatives");const e=(x,b)=>{const s=r.createShader(x);if(r.shaderSource(s,b),r.compileShader(s),!r.getShaderParameter(s,r.COMPILE_STATUS)){const L=r.getShaderInfoLog(s);throw r.deleteShader(s),new Error(L||"Shader compile failed")}return s},n=e(r.VERTEX_SHADER,zt),o=x=>{const b=e(r.FRAGMENT_SHADER,x),s=r.createProgram();if(r.attachShader(s,n),r.attachShader(s,b),r.bindAttribLocation(s,0,"point"),r.linkProgram(s),r.deleteShader(b),!r.getProgramParameter(s,r.LINK_STATUS)){const L=r.getProgramInfoLog(s);throw r.deleteProgram(s),new Error(L||"Program link failed")}return s};X=o(Bt),W=Ft(r,o),r.deleteShader(n),r.useProgram(X),we=r.createBuffer(),r.bindBuffer(r.ARRAY_BUFFER,we),r.bufferData(r.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),r.STATIC_DRAW);const h=r.getAttribLocation(X,"point");r.enableVertexAttribArray(h),r.vertexAttribPointer(h,2,r.FLOAT,!1,0,0),R={},["uResolution","uTime","uProperPhase","uYaw","uElevation","uZoom","uDetail","uSpin","uCauchyBlend","uCtcBlend","uBoost","uOffsetY","uEncoded"].forEach(x=>{R[x]=r.getUniformLocation(X,x)});const k=r.getExtension("WEBGL_debug_renderer_info");He=!!k&&/SwiftShader|llvmpipe|software|basic render/i.test(r.getParameter(k.UNMASKED_RENDERER_WEBGL)),y=!0,j(),w()}catch(e){console.warn("Event Horizon renderer failed:",e)}},xe=()=>{D&&(D=!1)},J=e=>{T=te(e,pt,vt),j(),w()},ce=(e,n)=>{xe();const o=Math.max(220,a.clientWidth||window.innerWidth),h=Math.max(220,a.clientHeight||window.innerHeight);l-=e*4.8/o,z=te(z+n*2.5/h,.035,1.48),j(),w()},nt=()=>{xe(),l=Math.round(_.yaw/(2*Math.PI))*2*Math.PI,Xe(0)},ot=()=>{S=!S,F=null,K=0,Q=0,j(),w()};c.current={wake:()=>w(),goToAct:e=>Xe(e),nextAct:()=>Xe(v<3?v+1:0),setRewindBoost:e=>{v===3&&(le=!!e,Ce(le),le&&(S=!0,F=null,window.dispatchEvent(new CustomEvent("ss92-ctc-shimmer",{detail:{engaging:!0}}))),w())},zoomIn:()=>J(T*1.18),zoomOut:()=>J(T/1.18),reset:nt,toggleMotion:ot,toggleCruise:()=>{D=!D,ye=Math.acos(te(1-(z-G)/.35,-1,1))/.045,D&&(S=!0,F=null,K=0,Q=0),j(),w()},setPreset:e=>{xe(),z={cinema:G,edge:.035,top:1.25}[e]??G,T=1,j(),w()},setExposure:e=>{Ue=e,j(),w()},setGlow:e=>{Oe=e,j(),w()},setSpeed:e=>{pe=e,j()},setQuality:e=>{H=e,Z=1,F=null,j(),w()},capture4K:()=>{ve||!y||(ve=!0,Ge=!0,Ze(!0),Me("正在渲染高分辨率画面…"),w())}};const st=e=>{if(!y)return;e.preventDefault(),e.stopPropagation();const n=e.deltaMode===1?16:e.deltaMode===2?a.clientHeight:1;J(T*Math.exp(te(-e.deltaY*n*.0013,-1,1)))},P=new Map,lt=()=>{const[e,n]=P.values();return Math.max(1,Math.hypot(e.x-n.x,e.y-n.y))};let U=0,fe=null,me=!1;const be=()=>{var e;U&&(window.clearTimeout(U),U=0),fe=null,me&&(me=!1,(e=c.current)==null||e.setRewindBoost(!1))},ct=e=>{var n;!y||e.button!==0||(Te(!1),xe(),j(),(n=a.setPointerCapture)==null||n.call(a,e.pointerId),P.set(e.pointerId,{x:e.clientX,y:e.clientY}),P.size===1&&v===3?(be(),fe={x:e.clientX,y:e.clientY},U=window.setTimeout(()=>{var o;U=0,P.size===1&&v===3&&(me=!0,(o=c.current)==null||o.setRewindBoost(!0))},180)):be())},ft=e=>{const n=P.get(e.pointerId);if(!n)return;fe&&!me&&Math.hypot(e.clientX-fe.x,e.clientY-fe.y)>6&&U&&(window.clearTimeout(U),U=0);const o=P.size===2?lt():0;P.set(e.pointerId,{x:e.clientX,y:e.clientY}),P.size===1&&!me?ce(e.clientX-n.x,e.clientY-n.y):P.size===2&&o>0&&J(T*lt()/o)},C=e=>{P.delete(e.pointerId),be()},mt=e=>{var n;if(e.key==="Escape"){Te(!1);return}if(!(!y||e.ctrlKey||e.altKey||e.metaKey)){switch(e.key){case"ArrowLeft":ce(-14,0);break;case"ArrowRight":ce(14,0);break;case"ArrowUp":ce(0,9);break;case"ArrowDown":ce(0,-9);break;case"+":case"=":J(T*1.1);break;case"-":J(T/1.1);break;case" ":v===3?e.repeat||(n=c.current)==null||n.setRewindBoost(!0):e.repeat||ot();break;case"r":case"R":nt();break;default:return}e.preventDefault()}},ut=e=>{var n;e.key===" "&&v===3&&((n=c.current)==null||n.setRewindBoost(!1))},dt=()=>{F=null,document.hidden?(window.cancelAnimationFrame(q),q=0):w()},ht=()=>w();return a.addEventListener("wheel",st,{passive:!1}),a.addEventListener("pointerdown",ct),a.addEventListener("pointermove",ft),a.addEventListener("pointerup",C),a.addEventListener("pointercancel",C),a.addEventListener("lostpointercapture",C),window.addEventListener("keydown",mt),window.addEventListener("keyup",ut),document.addEventListener("visibilitychange",dt),window.addEventListener("resize",ht),At(),()=>{y=!1,window.cancelAnimationFrame(q),a.removeEventListener("wheel",st),a.removeEventListener("pointerdown",ct),a.removeEventListener("pointermove",ft),a.removeEventListener("pointerup",C),a.removeEventListener("pointercancel",C),a.removeEventListener("lostpointercapture",C),be(),window.removeEventListener("keydown",mt),window.removeEventListener("keyup",ut),document.removeEventListener("visibilitychange",dt),window.removeEventListener("resize",ht),r&&(W==null||W.dispose(),we&&r.deleteBuffer(we),X&&r.deleteProgram(X))}},[]);const Lt=async()=>{var a;try{document.fullscreenElement?await document.exitFullscreen():await((a=B.current)==null?void 0:a.requestFullscreen())}catch(l){console.info("Fullscreen unavailable",l)}},m={eyebrow:(i==null?void 0:i.eyebrow)||"黑洞观测器",inclination:(i==null?void 0:i.inclination)||"盘面仰角",magnification:(i==null?void 0:i.magnification)||"视图倍率",hintDesktop:(i==null?void 0:i.hintDesktop)||"拖动环视 · 滚轮缩放",pause:(i==null?void 0:i.pause)||"暂停",play:(i==null?void 0:i.play)||"播放",zoomOut:(i==null?void 0:i.zoomOut)||"缩小",zoomIn:(i==null?void 0:i.zoomIn)||"放大",reset:(i==null?void 0:i.reset)||"复位视角",reopenGuide:(i==null?void 0:i.reopenGuide)||"逆转时空引导",freeObserve:(i==null?void 0:i.freeObserve)||"自由观测",replayGuide:(i==null?void 0:i.replayGuide)||"重头体验",properClock:(i==null?void 0:i.properClock)||"你的腕表 τ",cosmosClock:(i==null?void 0:i.cosmosClock)||"宇宙时间 Δt",loopUnit:(i==null?void 0:i.loopUnit)||"逆行绕环",holdRewind:(i==null?void 0:i.holdRewind)||"按住加速逆转时空 ↺",rewindingNow:(i==null?void 0:i.rewindingNow)||"正在加速倒流宇宙时间…"},et=[{step:(i==null?void 0:i.act0Step)||"PROLOGUE",title:(i==null?void 0:i.act0Title)||"如果能够逆转时空的话……",body:(i==null?void 0:i.act0Body)||"眼前是一颗静止的史瓦西黑洞——在这里，时间只会停滞并坠向终点。但在广义相对论中，旋转黑洞留下了一道逆转时间的数学缝隙。",formula:null,cta:(i==null?void 0:i.act0Cta)||"探寻逆转时间的公式 →"},{step:(i==null?void 0:i.act1Step)||"01 / 03 · 唤醒克尔自旋",title:(i==null?void 0:i.act1Title)||"第一步：让黑洞高速旋转",body:(i==null?void 0:i.act1Body)||"只有当黑洞自旋 a → M 时，参考系拖拽才会压扁视界阴影，将中心毁灭一切的「点奇点」撑开成一道可穿行的中空「环奇点」。",formula:"r_CTC(a) > 0  ⇔  a = J/Mc > 0",cta:(i==null?void 0:i.act1Cta)||"下一步：跃入双视界 →"},{step:(i==null?void 0:i.act2Step)||"02 / 03 · 跨越内外视界",title:(i==null?void 0:i.act2Title)||"第二步：时间与空间互换角色",body:(i==null?void 0:i.act2Body)||"跨越外视界 r₊ 与柯西内视界 r₋ 之间，度规项 Δ(r) 翻转为负——空间变成时间，外部宇宙的未来在眼前瞬间浓缩为蓝移光环。",formula:"Σ · dt/dτ = [(r²+a²)(E(r²+a²)-aL_z)] / Δ(r) - a(aE-L_z)",cta:(i==null?void 0:i.act2Cta)||"穿入环奇点 · 启动逆流 ↺"},{step:(i==null?void 0:i.act3Step)||"03 / 03 · 卡特闭时曲线 (Carter CTC)",title:(i==null?void 0:i.act3Title)||"第三步：绕环逆行，让宇宙时间倒流",body:(i==null?void 0:i.act3Body)||"穿过环奇点进入负空间叶 r < 0，角度度规 g_φφ 翻转为负。沿着环奇点逆向盘旋：你的腕表仍在向前走，宇宙的时间却在向过去倒流。",formula:"g_φφ = r² + a² + 2Ma²/r < 0  ⇒  Δt = -2πN·η < 0",cta:null}],A=et[N]||et[0];return t.jsxs("div",{ref:B,className:"eh-stage","aria-label":"Event Horizon · 黑洞观测器",children:[t.jsx("canvas",{ref:ae,className:"eh-surface",tabIndex:0}),t.jsx("div",{className:"eh-vignette","aria-hidden":"true"}),t.jsxs("header",{className:"eh-header",children:[t.jsxs("div",{children:[t.jsxs("div",{className:"eh-eyebrow",children:[t.jsxs("svg",{className:"eh-sigil",viewBox:"0 0 28 20",fill:"none",stroke:"currentColor","aria-hidden":"true",children:[t.jsx("circle",{cx:"14",cy:"10",r:"6.4"}),t.jsx("ellipse",{cx:"14",cy:"10",rx:"13",ry:"2.3",transform:"rotate(-17 14 10)"})]}),m.eyebrow]}),t.jsx("h1",{className:"eh-title",lang:"en",children:"Event Horizon"})]}),t.jsxs("div",{className:"eh-header-actions",children:[!he&&t.jsxs("button",{type:"button",className:"eh-pill-action-btn",onClick:()=>Ke(!0),children:[t.jsx("span",{className:"eh-pill-action-btn__fx",children:"↺"}),t.jsx("span",{children:m.reopenGuide})]}),t.jsx("button",{type:"button",className:"eh-circle-btn",title:"自动环游","aria-label":"自动环游","aria-pressed":p.cruise,onClick:()=>{var a;return(a=c.current)==null?void 0:a.toggleCruise()},children:t.jsxs("svg",{viewBox:"0 0 24 24",children:[t.jsx("ellipse",{cx:"12",cy:"12",rx:"10",ry:"5",transform:"rotate(-35 12 12)"}),t.jsx("circle",{cx:"12",cy:"12",r:"3"}),t.jsx("path",{d:"m20 4 1 4-4-1"})]})}),t.jsx("button",{type:"button",className:"eh-circle-btn",title:"观测设置","aria-label":"观测设置","aria-expanded":re,"aria-pressed":re,onClick:()=>Te(a=>!a),children:t.jsx("svg",{viewBox:"0 0 24 24",children:t.jsx("path",{d:"M5 4v16m7-16v16m7-16v16M2 8h6m1 8h6m1-10h6"})})}),Rt&&t.jsx("button",{type:"button",className:"eh-circle-btn",title:Se?"退出全屏":"全屏查看","aria-label":Se?"退出全屏":"全屏查看",onClick:Lt,children:t.jsx("svg",{viewBox:"0 0 24 24",children:t.jsx("path",{d:Se?"M9 3v6H3m12-6v6h6M3 15h6v6m6 0v-6h6":"M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5"})})})]})]}),he&&t.jsxs("section",{className:`eh-story-card${Mt?" is-revealed":""}${N===3?" is-ctc":""}${je?" is-rewinding":""}`,"aria-live":"polite",children:[t.jsxs("div",{className:"eh-story-card__top",children:[t.jsx("span",{className:"eh-story-card__step",children:A.step}),t.jsxs("div",{className:"eh-story-card__top-right",children:[N>=1&&t.jsx("span",{ref:ne,className:"eh-story-card__stat",children:N===1?"a/M = 0.000":N===2?"dt/dτ = +1.0×":"dt/dτ = -2.6× ↺"}),N===3&&A.formula&&t.jsx("button",{type:"button",className:`eh-story-formula-toggle${_e?" is-open":""}`,"aria-expanded":_e,onClick:()=>Je(a=>!a),children:"公式"}),t.jsx("div",{className:"eh-story-dots",role:"tablist","aria-label":"时空逆转章节",children:[0,1,2,3].map(a=>t.jsx("button",{type:"button",role:"tab","aria-selected":N===a,"aria-label":`Step ${a}`,className:`eh-story-dot${N===a?" is-active":""}${a<N?" is-done":""}`,onClick:()=>{var l;return(l=c.current)==null?void 0:l.goToAct(a)}},a))}),t.jsx("button",{type:"button",className:"eh-story-hide-btn",onClick:()=>Ke(!1),title:m.freeObserve,children:m.freeObserve})]})]}),N<3?t.jsxs(t.Fragment,{children:[t.jsx("h2",{className:"eh-story-card__title",children:A.title}),t.jsx("p",{className:"eh-story-card__body",children:A.body}),A.formula&&t.jsx("div",{className:"eh-story-formula",children:t.jsx("code",{children:A.formula})})]}):t.jsxs(t.Fragment,{children:[_e&&A.formula&&t.jsx("div",{className:"eh-story-formula eh-story-formula--compact",children:t.jsx("code",{children:A.formula})}),t.jsxs("div",{className:"eh-story-clocks",children:[t.jsxs("div",{className:"eh-story-clock",children:[t.jsx("span",{children:m.properClock}),t.jsx("strong",{ref:Ne,children:"+00:00.0s"})]}),t.jsxs("div",{className:"eh-story-clock eh-story-clock--cosmos",children:[t.jsx("span",{children:m.cosmosClock}),t.jsx("strong",{ref:Le,children:"+00:00.0s"})]}),t.jsxs("div",{className:"eh-story-clock",children:[t.jsxs("span",{children:[m.loopUnit," N"]}),t.jsx("strong",{ref:Fe,children:"0.0"})]})]})]}),t.jsx("div",{className:"eh-story-actions",children:N<3?t.jsx("button",{type:"button",className:"eh-story-cta",onClick:()=>{var a;return(a=c.current)==null?void 0:a.nextAct()},children:t.jsx("span",{children:A.cta})}):t.jsxs(t.Fragment,{children:[t.jsxs("button",{type:"button",className:`eh-story-cta eh-story-cta--rewind${je?" is-holding":""}`,onPointerDown:()=>{var a;return(a=c.current)==null?void 0:a.setRewindBoost(!0)},onPointerUp:()=>{var a;return(a=c.current)==null?void 0:a.setRewindBoost(!1)},onPointerLeave:()=>{var a;return(a=c.current)==null?void 0:a.setRewindBoost(!1)},onPointerCancel:()=>{var a;return(a=c.current)==null?void 0:a.setRewindBoost(!1)},children:[t.jsx("span",{className:"eh-story-cta__pulse","aria-hidden":"true"}),t.jsx("span",{children:je?m.rewindingNow:m.holdRewind})]}),t.jsx("button",{type:"button",className:"eh-story-secondary",onClick:()=>{var a;return(a=c.current)==null?void 0:a.goToAct(0)},children:m.replayGuide})]})})]}),re&&t.jsxs("section",{className:"eh-settings","aria-label":"观测设置",children:[t.jsx("h2",{children:"观测设置"}),t.jsxs("div",{className:"eh-presets",role:"group","aria-label":"视角预设",children:[t.jsx("button",{type:"button",onClick:()=>{var a;return(a=c.current)==null?void 0:a.setPreset("cinema")},children:"经典视角"}),t.jsx("button",{type:"button",onClick:()=>{var a;return(a=c.current)==null?void 0:a.setPreset("edge")},children:"掠过盘面"}),t.jsx("button",{type:"button",onClick:()=>{var a;return(a=c.current)==null?void 0:a.setPreset("top")},children:"俯瞰吸积盘"})]}),t.jsxs("label",{className:"eh-setting",children:["曝光",t.jsxs("output",{children:[(p.exposure>=0?"+":"")+p.exposure.toFixed(1)," EV"]}),t.jsx("input",{type:"range",min:"-1.5",max:"1.5",step:"0.05",value:p.exposure,onChange:a=>{var l;return(l=c.current)==null?void 0:l.setExposure(Number(a.target.value))}})]}),t.jsxs("label",{className:"eh-setting",children:["镜头辉光",t.jsxs("output",{children:[Math.round(p.glow*100),"%"]}),t.jsx("input",{type:"range",min:"0",max:"1.5",step:"0.05",value:p.glow,onChange:a=>{var l;return(l=c.current)==null?void 0:l.setGlow(Number(a.target.value))}})]}),t.jsxs("label",{className:"eh-setting",children:["流动速度",t.jsxs("output",{children:[p.speed.toFixed(1),"×"]}),t.jsx("input",{type:"range",min:"0.1",max:"3",step:"0.1",value:p.speed,onChange:a=>{var l;return(l=c.current)==null?void 0:l.setSpeed(Number(a.target.value))}})]}),t.jsxs("label",{className:"eh-setting",children:["画质",t.jsxs("select",{value:p.quality,onChange:a=>{var l;return(l=c.current)==null?void 0:l.setQuality(a.target.value)},children:[t.jsx("option",{value:"auto",children:"自动适应"}),t.jsx("option",{value:"high",children:"高精度"}),t.jsx("option",{value:"ultra",children:"极致细节"})]})]}),t.jsxs("button",{type:"button",className:"eh-capture-btn",disabled:St,onClick:()=>{var a;return(a=c.current)==null?void 0:a.capture4K()},children:[t.jsxs("svg",{viewBox:"0 0 24 24",children:[t.jsx("path",{d:"M4 7h4l2-3h4l2 3h4v13H4z"}),t.jsx("circle",{cx:"12",cy:"13",r:"4"})]}),"保存 4K 画面"]}),qe&&t.jsx("p",{className:"eh-capture-status",children:qe})]}),t.jsxs("div",{className:"eh-hud","aria-hidden":"false",children:[t.jsxs("div",{className:"eh-status",children:[t.jsxs("div",{className:"eh-metric",children:[t.jsx("span",{className:"eh-metric__label",children:m.inclination}),t.jsxs("span",{className:"eh-metric__value",children:[p.angleDeg,"°"]})]}),t.jsxs("div",{className:"eh-metric",children:[t.jsx("span",{className:"eh-metric__label",children:m.magnification}),t.jsxs("span",{className:"eh-metric__value",children:[p.mag,"×"]})]})]}),t.jsxs("div",{className:"eh-tools",children:[t.jsx("span",{className:"eh-hint",children:m.hintDesktop}),t.jsxs("div",{className:"eh-toolbar",role:"group","aria-label":"Event Horizon Controls",children:[t.jsxs("button",{type:"button",className:"eh-btn eh-btn--motion",onClick:()=>{var a;return(a=c.current)==null?void 0:a.toggleMotion()},"aria-label":p.animated?m.pause:m.play,title:p.animated?m.pause:m.play,children:[t.jsx("svg",{viewBox:"0 0 16 16","aria-hidden":"true",children:p.animated?t.jsx("path",{d:"M5 3v10M11 3v10",strokeWidth:"2.2"}):t.jsx("path",{d:"M4.5 2.5l8 5.5-8 5.5z",strokeWidth:"1.6"})}),t.jsx("span",{children:p.animated?m.pause:m.play})]}),t.jsx("span",{className:"eh-divider"}),t.jsx("button",{type:"button",className:"eh-btn",disabled:p.atMinZoom,onClick:()=>{var a;return(a=c.current)==null?void 0:a.zoomOut()},"aria-label":m.zoomOut,title:m.zoomOut,children:t.jsx("svg",{viewBox:"0 0 24 24","aria-hidden":"true",children:t.jsx("path",{d:"M5 12h14"})})}),t.jsx("button",{type:"button",className:"eh-btn",disabled:p.atMaxZoom,onClick:()=>{var a;return(a=c.current)==null?void 0:a.zoomIn()},"aria-label":m.zoomIn,title:m.zoomIn,children:t.jsx("svg",{viewBox:"0 0 24 24","aria-hidden":"true",children:t.jsx("path",{d:"M5 12h14m-7-7v14"})})}),t.jsx("span",{className:"eh-divider"}),t.jsx("button",{type:"button",className:"eh-btn",onClick:()=>{var a;return(a=c.current)==null?void 0:a.reset()},"aria-label":m.reset,title:m.reset,children:t.jsx("svg",{viewBox:"0 0 24 24","aria-hidden":"true",children:t.jsx("path",{d:"M4.5 10a7.5 7.5 0 1 1 .6 6M4.5 4.5V10H10"})})})]})]})]})]})}export{Ot as default};
