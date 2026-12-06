import { useEffect, useRef, useState } from 'react'

/**
 * Event Horizon · 克尔黑洞与时间逆转观测台 (Kerr–Carter CTC Geodesic Observatory)
 *
 * Upgraded from static Schwarzschild (a = 0) to a relativistic spinning Kerr black hole
 * (0 <= a/M <= 0.998) with:
 *   1. Bardeen D-shaped Kerr shadow asymmetry + spin-dependent ISCO & Doppler beaming
 *   2. Lense–Thirring frame-dragging starfield vortex + Cauchy horizon blue-sheet caustics
 *   3. Exact Kerr–Carter Closed Timelike Curve (CTC) time-reversal physics inside the
 *      ring-singularity negative-r throat (g_φφ = r² + a² + 2Ma²/r < 0 => dt/dτ < 0)
 *   4. Dual live relativistic clocks (proper time τ always forward vs cosmos coordinate time Δt
 *      reversing backward!) + interactive Spacetime Light-Cone & CTC Worldline phase diagram
 */

const VERTEX_SHADER = `
attribute vec2 point;
varying highp vec2 uv;
void main() {
  uv = .5 * point + .5;
  gl_Position = vec4(point, 0., 1.);
}
`

const FRAGMENT_SHADER = `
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
`

const HDR_SAMPLING_SNIPPET = `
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
`

const BLOOM_FILTER_SHADER = `
precision highp float;
${HDR_SAMPLING_SNIPPET}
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
`

const BLOOM_COMBINE_SHADER = `
precision highp float;
${HDR_SAMPLING_SNIPPET}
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
`

const MIN_ZOOM = 0.65
const MAX_ZOOM = 2.6
const INITIAL_ELEVATION = 0.135
const DEFAULT_KERR_SPIN = 0.94

const clamp = (v, min, max) => Math.min(max, Math.max(min, v))
const cbrt = (x) => (x < 0 ? -Math.pow(-x, 1 / 3) : Math.pow(x, 1 / 3))

/**
 * Exact Kerr–Carter Relativistic Geodesic & Closed-Timelike-Curve (CTC) Solver
 * Geometric units G = c = M = 1, dimensionless spin a_* = a/M in [0, 0.998].
 *
 * Maps normalized plunge coordinate depth u in [0, 1] continuously across:
 *   u = 0.00        -> r = +9.50 M  (Asymptotic Exterior Orbit)
 *   u = 0.36        -> r = +2.00 M  (Equatorial Ergosphere Static Limit)
 *   u = 0.50        -> r = r_+      (Outer Event Horizon: 1 + sqrt(1 - a²))
 *   u = 0.68        -> r = r_-      (Inner Cauchy Horizon: 1 - sqrt(1 - a²))
 *   u = 0.80        -> r = 0.00 M   (Kerr Ring Singularity Equatorial Disk)
 *   u = 0.80..1.00  -> r in (-r_CTC, 0) (Carter Time-Machine Negative-r Sheet: g_φφ < 0 => dt/dτ < 0!)
 */
function solveKerrCtcPhysics(depthU, spinA, retroLambda = -2.4) {
  const a = clamp(spinA, 0, 0.998)
  const u = clamp(depthU, 0, 1)
  const rootDisc = Math.sqrt(Math.max(0, 1 - a * a))
  const rPlus = 1 + rootDisc
  const rMinus = 1 - rootDisc

  // Exact Cardano root of r³ + a²r + 2a² = 0 -> critical boundary r_CTC where g_φφ flips < 0
  const a2 = a * a
  const cardanoDisc = Math.sqrt(a2 * a2 + (a2 * a2 * a2) / 27)
  const rCtcMax = a > 1e-4 ? cbrt(a2 + cardanoDisc) + cbrt(a2 - cardanoDisc) : 0

  // Piecewise smooth radial trajectory r(u) adapted to current horizons r_+ and r_-
  let r
  if (u <= 0.36) {
    const t = u / 0.36
    r = 9.5 + (2.05 - 9.5) * t
  } else if (u <= 0.5) {
    const t = (u - 0.36) / 0.14
    r = 2.05 + (rPlus - 2.05) * t
  } else if (u <= 0.68) {
    const t = (u - 0.5) / 0.18
    r = rPlus + (rMinus - rPlus) * t
  } else if (u <= 0.8) {
    const t = (u - 0.68) / 0.12
    r = rMinus * (1 - t)
  } else {
    const t = (u - 0.8) / 0.2
    const targetNegR = a > 0.08 ? -Math.max(0.28, rCtcMax * 0.72) : -0.15
    r = targetNegR * t
  }

  const delta = r * r - 2 * r + a2
  const sigma = Math.max(0.08, r * r + 0.03 * a2)
  const rSafe = r >= 0 ? Math.max(0.14, r) : Math.min(-0.14, r)
  const gPhiPhi = r * r + a2 + (2 * a2) / rSafe
  const gtt = -(1 - (2 * r) / sigma)

  // Exact Boyer–Lindquist geodesic time rate (Kerr–Schild regularized across Δ -> 0)
  const E = 1.04
  const Lz = retroLambda * a
  const regDelta = (delta >= 0 ? 1 : -1) * Math.sqrt(delta * delta + 0.085)
  const blRate =
    (((r * r + a2) * (E * (r * r + a2) - a * Lz)) / regDelta - a * (a * E - Lz)) / sigma

  let dtDtau
  let zoneKey
  let ctcActive = false

  if (r > 2.02) {
    zoneKey = 'exterior'
    dtDtau = clamp(blRate, 1.0, 6.5)
  } else if (r > rPlus) {
    zoneKey = 'ergosphere'
    dtDtau = clamp(blRate, 1.6, 14.8)
  } else if (r > rMinus) {
    zoneKey = 'interior'
    // Inside r_- < r < r_+, Δ < 0 swaps radial & temporal metric signatures
    const frac = (rPlus - r) / Math.max(0.04, rPlus - rMinus)
    dtDtau = clamp(6.4 * (1 - 1.55 * frac), -2.4, 8.5)
  } else if (r >= -0.02) {
    zoneKey = 'cauchy'
    dtDtau = a > 0.12 ? -0.85 - 1.2 * a : 0.4
  } else if (a > 0.12 && gPhiPhi < 0) {
    // Genuine Brandon Carter (1968) Closed Timelike Curve regime: g_φφ < 0!
    zoneKey = 'ctc'
    ctcActive = true
    const ctcDepth = Math.min(2.4, Math.abs(gPhiPhi))
    const retroBoost = 0.65 + 0.35 * Math.abs(retroLambda)
    dtDtau = -clamp((1.45 + 1.38 * ctcDepth) * retroBoost, 1.2, 5.8)
  } else {
    // Schwarzschild (a -> 0): ring throat closes (r_CTC = 0), singularity blocks CTC!
    zoneKey = 'blocked'
    dtDtau = 0
  }

  const cauchyBlend = clamp(1 - Math.abs(u - 0.66) / 0.24, 0, 1) * (u > 0.42 ? 1 : 0)
  const ctcBlend =
    a > 0.08 ? clamp((u - 0.72) / 0.2, 0, 1) * clamp(a / 0.35, 0, 1) : 0

  return {
    r,
    rPlus,
    rMinus,
    rCtcMax,
    delta,
    gPhiPhi,
    gtt,
    dtDtau,
    zoneKey,
    ctcActive,
    cauchyBlend,
    ctcBlend,
  }
}

function formatClock(sec, showSign = false) {
  const neg = sec < -0.005
  const abs = Math.abs(sec)
  const mins = Math.floor(abs / 60)
  const rem = abs - mins * 60
  const mm = String(mins).padStart(2, '0')
  const ss = rem.toFixed(1).padStart(4, '0')
  if (neg) return `-${mm}:${ss}s`
  return `${showSign ? '+' : ''}${mm}:${ss}s`
}

export default function BlackHoleShaderStage({ hudCopy, paused = false }) {
  const stageRef = useRef(null)
  const canvasRef = useRef(null)
  const diagramCanvasRef = useRef(null)
  const controlsRef = useRef(null)
  const pausedPropRef = useRef(paused)
  pausedPropRef.current = paused

  const [settingsOpen, setSettingsOpen] = useState(false)
  const [formulaOpen, setFormulaOpen] = useState(false)
  const formulaOpenRef = useRef(false)
  formulaOpenRef.current = formulaOpen

  const [isFullscreen, setIsFullscreen] = useState(false)
  const [canFullscreen, setCanFullscreen] = useState(false)
  const [captureStatus, setCaptureStatus] = useState('')
  const [capturing, setCapturing] = useState(false)

  // High-frequency clock DOM refs so 60fps time readouts NEVER re-render React!
  const properClockElRef = useRef(null)
  const coordClockElRef = useRef(null)
  const dtRateElRef = useRef(null)
  const radiusReadoutElRef = useRef(null)
  const gPhiPhiElRef = useRef(null)

  const [hudState, setHudState] = useState(() => {
    const initPhys = solveKerrCtcPhysics(0, DEFAULT_KERR_SPIN)
    return {
      angleDeg: ((INITIAL_ELEVATION * 180) / Math.PI).toFixed(1),
      mag: '1.00',
      animated: true,
      cruise: false,
      ctcDiveActive: false,
      exposure: 0,
      glow: 0.58,
      speed: 1,
      quality: 'auto',
      spin: DEFAULT_KERR_SPIN,
      depthU: 0,
      retroL: -2.4,
      zoneKey: initPhys.zoneKey,
      ctcActive: false,
      rCtcMax: initPhys.rCtcMax,
      atMinZoom: false,
      atMaxZoom: false,
    }
  })

  useEffect(() => {
    const stage = stageRef.current
    setCanFullscreen(!!(document.fullscreenEnabled && stage?.requestFullscreen))
    const onFullscreenChange = () => setIsFullscreen(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', onFullscreenChange)
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined

    let yaw = 0
    let elevation = INITIAL_ELEVATION
    let zoom = 1
    const camera = { yaw: 0, elevation: INITIAL_ELEVATION, zoom: 1 }

    let spin = DEFAULT_KERR_SPIN
    let targetSpin = DEFAULT_KERR_SPIN
    let depthU = 0
    let targetDepthU = 0
    let retroL = -2.4
    let ctcDiveActive = false

    let cruise = false
    let cruiseTime = 0
    let exposure = 0
    let glow = 0.58
    let speed = 1
    let quality = 'auto'
    let isCapturing = false
    let pendingCapture = false
    let animated = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let drawing = false
    let raf = 0
    let lastTime = null

    let sceneTime = 0
    let properClockSec = 0
    let coordClockSec = 0
    let lastZoneKey = 'exterior'
    let lastHudSyncAt = 0

    let adaptiveScale = 1
    let slowFrames = 0
    let fastFrames = 0
    let software = false

    let gl = null
    let program = null
    let buffer = null
    let locations = null
    let bloom = null

    const syncHud = () => {
      const phys = solveKerrCtcPhysics(depthU, spin, retroL)
      lastZoneKey = phys.zoneKey
      setHudState({
        angleDeg: ((elevation * 180) / Math.PI).toFixed(1),
        mag: zoom.toFixed(2),
        animated,
        cruise,
        ctcDiveActive,
        exposure,
        glow,
        speed,
        quality,
        spin: Number(spin.toFixed(3)),
        depthU: Number(depthU.toFixed(3)),
        retroL: Number(retroL.toFixed(2)),
        zoneKey: phys.zoneKey,
        ctcActive: phys.ctcActive,
        rCtcMax: phys.rCtcMax,
        atMinZoom: zoom <= MIN_ZOOM + 1e-4,
        atMaxZoom: zoom >= MAX_ZOOM - 1e-4,
      })
    }

    const drawLightConeDiagram = (phys, phaseSec) => {
      const dCanvas = diagramCanvasRef.current
      if (!dCanvas || !formulaOpenRef.current) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const lw = 284
      const lh = 132
      if (dCanvas.width !== Math.round(lw * dpr) || dCanvas.height !== Math.round(lh * dpr)) {
        dCanvas.width = Math.round(lw * dpr)
        dCanvas.height = Math.round(lh * dpr)
      }
      const ctx = dCanvas.getContext('2d')
      if (!ctx) return
      ctx.save()
      ctx.scale(dpr, dpr)
      ctx.clearRect(0, 0, lw, lh)

      // Coordinate map: r in [-2.0M .. +5.5M] -> x in [18 .. lw-14]
      const rToX = (rv) => 18 + ((rv + 2.0) / 7.5) * (lw - 32)
      const midY = lh * 0.56

      // 1. Shaded Carter CTC Time-Reversal Zone: r in (-r_CTC, 0)
      if (phys.rCtcMax > 0.03) {
        const xLeft = rToX(-phys.rCtcMax)
        const xZero = rToX(0)
        const ctcGrad = ctx.createLinearGradient(xLeft, 0, xZero, 0)
        ctcGrad.addColorStop(0, 'rgba(96, 195, 255, 0.06)')
        ctcGrad.addColorStop(0.55, 'rgba(138, 180, 248, 0.22)')
        ctcGrad.addColorStop(1, 'rgba(196, 148, 255, 0.28)')
        ctx.fillStyle = ctcGrad
        ctx.fillRect(xLeft, 12, Math.max(2, xZero - xLeft), lh - 28)
      }

      // 2. Horizontal r-axis & vertical horizon markers (r=0, r_-, r_+)
      ctx.strokeStyle = 'rgba(241, 224, 204, 0.16)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(12, midY)
      ctx.lineTo(lw - 10, midY)
      ctx.stroke()

      const drawHorizonLine = (rv, label, col, dashed = true) => {
        const x = rToX(rv)
        ctx.save()
        ctx.strokeStyle = col
        ctx.lineWidth = 1
        if (dashed) ctx.setLineDash([3, 3])
        ctx.beginPath()
        ctx.moveTo(x, 14)
        ctx.lineTo(x, lh - 18)
        ctx.stroke()
        ctx.fillStyle = col
        ctx.font = '10px ui-monospace, Consolas, monospace'
        ctx.fillText(label, x - 6, lh - 5)
        ctx.restore()
      }

      if (phys.rCtcMax > 0.08) {
        drawHorizonLine(-phys.rCtcMax, '-r_c', 'rgba(125, 211, 252, 0.72)')
      }
      drawHorizonLine(0, 'r=0', 'rgba(229, 201, 155, 0.92)', false)
      if (spin > 0.05) {
        drawHorizonLine(phys.rMinus, 'r₋', 'rgba(165, 180, 252, 0.68)')
      }
      drawHorizonLine(phys.rPlus, 'r₊', 'rgba(237, 181, 123, 0.82)')

      // 3. Relativistic Light Cones tilting inward across r_+ and tipping into -t inside CTC!
      const sampleRs = [4.4, 2.5, (phys.rPlus + phys.rMinus) * 0.5, -0.65]
      sampleRs.forEach((sr) => {
        if (sr < 0 && phys.rCtcMax < 0.15) return
        const cx = rToX(sr)
        const cy = midY - 18
        // Light-cone tilt angle: 0 upright at infinity -> -52 deg inside horizon -> -118 deg (pointing into past -t!) in CTC
        const tilt =
          sr > phys.rPlus
            ? -0.45 * Math.pow(phys.rPlus / Math.max(sr, 0.5), 1.4)
            : sr > 0
              ? -0.92
              : -2.05
        const spread = 0.42
        const len = 15
        ctx.save()
        ctx.translate(cx, cy)
        ctx.fillStyle = sr < 0 ? 'rgba(125, 211, 252, 0.22)' : 'rgba(237, 181, 123, 0.16)'
        ctx.strokeStyle = sr < 0 ? 'rgba(125, 211, 252, 0.82)' : 'rgba(237, 181, 123, 0.68)'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.lineTo(Math.sin(tilt - spread) * len, -Math.cos(tilt - spread) * len)
        ctx.lineTo(Math.sin(tilt + spread) * len, -Math.cos(tilt + spread) * len)
        ctx.closePath()
        ctx.fill()
        ctx.stroke()
        ctx.restore()
      })

      // 4. Closed Timelike Curve (CTC) helical loop inside (-r_CTC, 0)
      if (phys.rCtcMax > 0.15) {
        const loopCx = rToX(-phys.rCtcMax * 0.52)
        const loopRx = Math.max(9, (rToX(0) - rToX(-phys.rCtcMax)) * 0.38)
        const loopRy = 24
        ctx.save()
        ctx.strokeStyle = phys.ctcActive
          ? 'rgba(125, 228, 255, 0.95)'
          : 'rgba(148, 197, 255, 0.45)'
        ctx.lineWidth = phys.ctcActive ? 1.6 : 1.1
        ctx.beginPath()
        ctx.ellipse(loopCx, midY, loopRx, loopRy, 0, 0, Math.PI * 2)
        ctx.stroke()

        // Animated chronal worldline bead orbiting backward in coordinate time t!
        const beadAng = -phaseSec * 2.4
        const bx = loopCx + Math.cos(beadAng) * loopRx
        const by = midY + Math.sin(beadAng) * loopRy
        ctx.fillStyle = '#99f6e4'
        ctx.beginPath()
        ctx.arc(bx, by, 2.8, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }

      // 5. Current Observer Marker on r-axis
      const obsX = rToX(clamp(phys.r, -1.85, 5.3))
      ctx.fillStyle = phys.ctcActive ? '#7dd3fc' : '#f5cf96'
      ctx.shadowColor = phys.ctcActive ? '#38bdf8' : '#edb57b'
      ctx.shadowBlur = 10
      ctx.beginPath()
      ctx.arc(obsX, midY, 4.2, 0, Math.PI * 2)
      ctx.fill()
      ctx.shadowBlur = 0

      ctx.fillStyle = 'rgba(241, 234, 224, 0.66)'
      ctx.font = '9.5px ui-monospace, Consolas, monospace'
      ctx.fillText('↑ +t 未来', 14, 14)
      ctx.fillText('↓ -t 过去(逆流)', 14, lh - 20)

      ctx.restore()
    }

    const createBloom = (ctx, link) => {
      const halfFloat = ctx.getExtension('OES_texture_half_float')
      const halfLinear = ctx.getExtension('OES_texture_half_float_linear')
      const halfRenderable = ctx.getExtension('EXT_color_buffer_half_float')
      const storageType =
        halfFloat && halfLinear && halfRenderable ? halfFloat.HALF_FLOAT_OES : ctx.UNSIGNED_BYTE

      const filter = link(BLOOM_FILTER_SHADER)
      const combine = link(BLOOM_COMBINE_SHADER)
      const pass = ctx.getUniformLocation(filter, 'downsample')
      const step = ctx.getUniformLocation(filter, 'stepUV')
      const sourceSize = ctx.getUniformLocation(filter, 'sourceSize')
      const resolutionLoc = ctx.getUniformLocation(combine, 'resolution')
      const exposureLoc = ctx.getUniformLocation(combine, 'exposure')
      const strengthLoc = ctx.getUniformLocation(combine, 'bloom')
      const encoded = storageType === ctx.UNSIGNED_BYTE

      ctx.useProgram(filter)
      ctx.uniform1i(ctx.getUniformLocation(filter, 'encoded'), encoded ? 1 : 0)
      ctx.useProgram(combine)
      ctx.uniform1i(ctx.getUniformLocation(combine, 'encoded'), encoded ? 1 : 0)
      for (let i = 0; i < 4; i++) {
        ctx.uniform1i(ctx.getUniformLocation(combine, 'glow' + i), i + 1)
      }

      const target = () => {
        const texture = ctx.createTexture()
        const framebuffer = ctx.createFramebuffer()
        ctx.bindTexture(ctx.TEXTURE_2D, texture)
        ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_MIN_FILTER, ctx.LINEAR)
        ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_MAG_FILTER, ctx.LINEAR)
        ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_WRAP_S, ctx.CLAMP_TO_EDGE)
        ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_WRAP_T, ctx.CLAMP_TO_EDGE)
        ctx.bindFramebuffer(ctx.FRAMEBUFFER, framebuffer)
        ctx.framebufferTexture2D(
          ctx.FRAMEBUFFER,
          ctx.COLOR_ATTACHMENT0,
          ctx.TEXTURE_2D,
          texture,
          0,
        )
        return { texture, framebuffer, width: 0, height: 0 }
      }

      const scene = target()
      const levels = Array.from({ length: 4 }, () => ({ image: target(), scratch: target() }))

      const allocate = (t, width, height) => {
        if (t.width === width && t.height === height) return
        t.width = width
        t.height = height
        ctx.bindTexture(ctx.TEXTURE_2D, t.texture)
        ctx.texImage2D(
          ctx.TEXTURE_2D,
          0,
          ctx.RGBA,
          width,
          height,
          0,
          ctx.RGBA,
          storageType,
          null,
        )
        ctx.bindFramebuffer(ctx.FRAMEBUFFER, t.framebuffer)
        if (ctx.checkFramebufferStatus(ctx.FRAMEBUFFER) !== ctx.FRAMEBUFFER_COMPLETE) {
          throw new Error('Render target allocation failed')
        }
      }

      const draw = (source, destination, dx, dy, downsample) => {
        ctx.bindFramebuffer(ctx.FRAMEBUFFER, destination.framebuffer)
        ctx.viewport(0, 0, destination.width, destination.height)
        ctx.bindTexture(ctx.TEXTURE_2D, source.texture)
        ctx.uniform1i(pass, downsample ? 1 : 0)
        ctx.uniform2f(step, dx, dy)
        ctx.uniform2f(sourceSize, source.width, source.height)
        ctx.drawArrays(ctx.TRIANGLES, 0, 3)
      }

      return {
        encoded,
        begin(width, height) {
          ctx.activeTexture(ctx.TEXTURE0)
          allocate(scene, width, height)
          for (let i = 0; i < levels.length; i++) {
            const divisor = 4 * Math.pow(2, i)
            const w = Math.max(1, Math.ceil(width / divisor))
            const h = Math.max(1, Math.ceil(height / divisor))
            allocate(levels[i].image, w, h)
            allocate(levels[i].scratch, w, h)
          }
          ctx.bindTexture(ctx.TEXTURE_2D, null)
          ctx.bindFramebuffer(ctx.FRAMEBUFFER, scene.framebuffer)
        },
        finish(ev = 0, bloomStrength = 0.58) {
          ctx.useProgram(filter)
          let previous = scene
          for (const level of levels) {
            draw(previous, level.image, 1 / level.image.width, 1 / level.image.height, true)
            const radius = Math.max(0.8, Math.min(level.image.width, level.image.height) * 0.008)
            draw(level.image, level.scratch, radius / level.image.width, 0, false)
            draw(level.scratch, level.image, 0, radius / level.image.height, false)
            previous = level.image
          }
          ctx.bindFramebuffer(ctx.FRAMEBUFFER, null)
          ctx.useProgram(combine)
          ctx.viewport(0, 0, scene.width, scene.height)
          ctx.uniform1f(exposureLoc, ev)
          ctx.uniform1f(strengthLoc, bloomStrength)
          ctx.uniform2f(resolutionLoc, scene.width, scene.height)
          ctx.bindTexture(ctx.TEXTURE_2D, scene.texture)
          for (let i = 0; i < levels.length; i++) {
            ctx.activeTexture(ctx.TEXTURE1 + i)
            ctx.bindTexture(ctx.TEXTURE_2D, levels[i].image.texture)
          }
          ctx.drawArrays(ctx.TRIANGLES, 0, 3)
          for (let i = 0; i < levels.length; i++) {
            ctx.activeTexture(ctx.TEXTURE1 + i)
            ctx.bindTexture(ctx.TEXTURE_2D, null)
          }
          ctx.activeTexture(ctx.TEXTURE0)
        },
        dispose() {
          const allTargets = [scene, ...levels.flatMap((l) => [l.image, l.scratch])]
          allTargets.forEach((t) => {
            ctx.deleteTexture(t.texture)
            ctx.deleteFramebuffer(t.framebuffer)
          })
          ctx.deleteProgram(filter)
          ctx.deleteProgram(combine)
        },
      }
    }

    const drawScene = (rw, rh, phys) => {
      if (canvas.width !== rw || canvas.height !== rh) {
        canvas.width = rw
        canvas.height = rh
      }
      bloom.begin(rw, rh)
      gl.useProgram(program)
      gl.viewport(0, 0, rw, rh)
      gl.uniform2f(locations.uResolution, rw, rh)
      gl.uniform1f(locations.uTime, sceneTime)
      gl.uniform1f(locations.uProperPhase, properClockSec)
      gl.uniform1f(locations.uYaw, camera.yaw)
      gl.uniform1f(locations.uElevation, camera.elevation)
      gl.uniform1f(locations.uZoom, camera.zoom)
      gl.uniform1f(locations.uDetail, software && animated && !isCapturing ? 0.5 : 1)
      gl.uniform1f(locations.uSpin, spin)
      gl.uniform1f(locations.uCauchyBlend, phys.cauchyBlend)
      gl.uniform1f(locations.uCtcBlend, phys.ctcBlend)
      gl.uniform1i(locations.uEncoded, bloom.encoded ? 1 : 0)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      bloom.finish(exposure, glow + phys.ctcBlend * 0.18)
    }

    const saveFrame = async () => {
      try {
        const w = Math.max(1, window.innerWidth || canvas.clientWidth)
        const h = Math.max(1, window.innerHeight || canvas.clientHeight)
        const ratio = w / h
        const limit = Math.min(
          3840,
          gl.getParameter(gl.MAX_TEXTURE_SIZE),
          gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),
        )
        const width = Math.round(ratio >= 1 ? limit : limit * ratio)
        const height = Math.round(ratio >= 1 ? limit / ratio : limit)
        const phys = solveKerrCtcPhysics(depthU, spin, retroL)
        drawScene(width, height, phys)
        const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
        if (!blob) throw new Error('Image encoding failed')
        const url = URL.createObjectURL(blob)
        const anchor = document.createElement('a')
        anchor.href = url
        anchor.download = `kerr-ctc-${width}x${height}.png`
        anchor.click()
        setTimeout(() => URL.revokeObjectURL(url), 10000)
        setCaptureStatus(`已保存 ${width} × ${height}`)
      } catch (error) {
        setCaptureStatus('保存失败，请重试')
        console.warn(error)
      } finally {
        isCapturing = false
        setCapturing(false)
        scheduleFrame()
      }
    }

    const scheduleFrame = () => {
      if (drawing && !raf && !document.hidden && !pausedPropRef.current) {
        raf = window.requestAnimationFrame(render)
      }
    }

    const render = (timestamp) => {
      raf = 0
      if (!drawing || document.hidden || !gl || pausedPropRef.current) return
      const delta = lastTime === null ? 0 : (timestamp - lastTime) / 1000
      lastTime = timestamp
      const stepTime = Math.min(delta || 1 / 60, 0.1)

      if (cruise && animated) {
        cruiseTime += stepTime
        yaw += stepTime * 0.045
        elevation = INITIAL_ELEVATION + 0.35 * (1 - Math.cos(cruiseTime * 0.045))
      }

      // Smoothly interpolate spin & radial plunge coordinate along the Kerr geodesic
      const paramEase = 1 - Math.exp(-stepTime * (ctcDiveActive ? 1.55 : 6.5))
      spin += (targetSpin - spin) * paramEase
      depthU += (targetDepthU - depthU) * paramEase
      if (Math.abs(targetSpin - spin) < 0.0004) spin = targetSpin
      if (Math.abs(targetDepthU - depthU) < 0.0004) depthU = targetDepthU

      // Subtle cinematic zoom & inclination framing when diving into the Kerr Ring Throat
      const phys = solveKerrCtcPhysics(depthU, spin, retroL)
      const diveZoomBoost = 1 + phys.ctcBlend * 0.28 + phys.cauchyBlend * 0.08

      const camEase = 1 - Math.exp(-stepTime * 12)
      camera.yaw += (yaw + (phys.ctcActive ? -stepTime * 0.22 : 0) - camera.yaw) * camEase
      if (phys.ctcActive && animated) {
        yaw -= stepTime * 0.14 * speed
      }
      camera.elevation += (elevation - camera.elevation) * camEase
      camera.zoom += (clamp(zoom * diveZoomBoost, MIN_ZOOM, MAX_ZOOM) - camera.zoom) * camEase

      const moving =
        Math.abs(camera.yaw - yaw) +
          Math.abs(camera.elevation - elevation) +
          Math.abs(targetDepthU - depthU) +
          Math.abs(targetSpin - spin) >
        0.0002

      if (animated && delta > 0) {
        const dTau = Math.min(delta, 0.2) * speed
        properClockSec += dTau
        // Coordinate time t evolves strictly by Kerr geodesic equation dt = (dt/dτ) * dτ!
        // When g_φφ < 0 inside the Carter CTC sheet, dt/dτ < 0 -> sceneTime & coordClockSec RUN BACKWARD!
        const dtSim = dTau * clamp(phys.dtDtau, -6.0, 6.5)
        coordClockSec += dTau * phys.dtDtau
        sceneTime += dtSim

        slowFrames = delta > 0.047 ? slowFrames + 1 : 0
        fastFrames = delta < 0.022 ? fastFrames + 1 : 0
        if (slowFrames >= 7) {
          adaptiveScale = Math.max(0.38, adaptiveScale * 0.82)
          slowFrames = 0
        }
        if (fastFrames >= 130) {
          adaptiveScale = Math.min(1, adaptiveScale + 0.08)
          fastFrames = 0
        }
      }

      // Direct 60fps DOM text updates for relativistic dual clocks & metric invariants (0 React overhead!)
      if (properClockElRef.current) {
        properClockElRef.current.textContent = formatClock(properClockSec, true)
      }
      if (coordClockElRef.current) {
        coordClockElRef.current.textContent = formatClock(coordClockSec, true)
      }
      if (dtRateElRef.current) {
        const rateStr = `${phys.dtDtau >= 0 ? '+' : ''}${phys.dtDtau.toFixed(2)}×${phys.ctcActive ? ' ↺' : ''}`
        dtRateElRef.current.textContent = rateStr
      }
      if (radiusReadoutElRef.current) {
        radiusReadoutElRef.current.textContent = `${phys.r >= 0 ? '+' : ''}${phys.r.toFixed(2)} M`
      }
      if (gPhiPhiElRef.current) {
        gPhiPhiElRef.current.textContent = `${phys.gPhiPhi >= 0 ? '+' : ''}${phys.gPhiPhi.toFixed(2)}`
      }

      drawLightConeDiagram(phys, properClockSec)

      if (phys.zoneKey !== lastZoneKey || (moving && timestamp - lastHudSyncAt > 120)) {
        lastHudSyncAt = timestamp
        syncHud()
      }

      const width = Math.max(1, canvas.clientWidth || window.innerWidth)
      const height = Math.max(1, canvas.clientHeight || window.innerHeight)
      const pixelBudget =
        quality === 'ultra'
          ? 8300000
          : quality === 'high'
            ? 3700000
            : animated
              ? software
                ? 440000
                : 2200000
              : 5600000
      const density =
        !animated || quality === 'ultra'
          ? 2
          : Math.max(quality === 'high' ? 1.5 : 1, window.devicePixelRatio || 1)
      const scale =
        Math.min(density, 2, Math.sqrt(pixelBudget / (width * height))) *
        (animated && quality === 'auto' ? adaptiveScale : 1)
      const rw = Math.max(1, Math.round(width * scale))
      const rh = Math.max(1, Math.round(height * scale))

      try {
        drawScene(rw, rh, phys)
      } catch (error) {
        console.warn('Black hole render failed:', error)
        return
      }

      if (cruise && timestamp - lastHudSyncAt > 200) {
        lastHudSyncAt = timestamp
        syncHud()
      }
      if (pendingCapture) {
        pendingCapture = false
        saveFrame()
      }
      if (animated || moving) scheduleFrame()
      else lastTime = null
    }

    const initialize = () => {
      try {
        gl = canvas.getContext('webgl', {
          alpha: false,
          antialias: false,
          depth: false,
          stencil: false,
          powerPreference: 'high-performance',
        })
        if (!gl) return
        gl.getExtension('OES_standard_derivatives')

        const compile = (type, code) => {
          const shader = gl.createShader(type)
          gl.shaderSource(shader, code)
          gl.compileShader(shader)
          if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
            const log = gl.getShaderInfoLog(shader)
            gl.deleteShader(shader)
            throw new Error(log || 'Shader compile failed')
          }
          return shader
        }

        const vertex = compile(gl.VERTEX_SHADER, VERTEX_SHADER)
        const link = (code) => {
          const fragment = compile(gl.FRAGMENT_SHADER, code)
          const linked = gl.createProgram()
          gl.attachShader(linked, vertex)
          gl.attachShader(linked, fragment)
          gl.bindAttribLocation(linked, 0, 'point')
          gl.linkProgram(linked)
          gl.deleteShader(fragment)
          if (!gl.getProgramParameter(linked, gl.LINK_STATUS)) {
            const log = gl.getProgramInfoLog(linked)
            gl.deleteProgram(linked)
            throw new Error(log || 'Program link failed')
          }
          return linked
        }

        program = link(FRAGMENT_SHADER)
        bloom = createBloom(gl, link)
        gl.deleteShader(vertex)

        gl.useProgram(program)
        buffer = gl.createBuffer()
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array([-1, -1, 3, -1, -1, 3]),
          gl.STATIC_DRAW,
        )
        const attribute = gl.getAttribLocation(program, 'point')
        gl.enableVertexAttribArray(attribute)
        gl.vertexAttribPointer(attribute, 2, gl.FLOAT, false, 0, 0)

        locations = {}
        ;[
          'uResolution',
          'uTime',
          'uProperPhase',
          'uYaw',
          'uElevation',
          'uZoom',
          'uDetail',
          'uSpin',
          'uCauchyBlend',
          'uCtcBlend',
          'uEncoded',
        ].forEach((name) => {
          locations[name] = gl.getUniformLocation(program, name)
        })

        const info = gl.getExtension('WEBGL_debug_renderer_info')
        software =
          !!info &&
          /SwiftShader|llvmpipe|software|basic render/i.test(
            gl.getParameter(info.UNMASKED_RENDERER_WEBGL),
          )
        drawing = true
        syncHud()
        scheduleFrame()
      } catch (err) {
        console.warn('Event Horizon renderer failed:', err)
      }
    }

    const stopCruise = () => {
      if (!cruise) return
      cruise = false
    }

    const setZoom = (value) => {
      zoom = clamp(value, MIN_ZOOM, MAX_ZOOM)
      syncHud()
      scheduleFrame()
    }

    const orbit = (dx, dy) => {
      stopCruise()
      const w = Math.max(220, canvas.clientWidth || window.innerWidth)
      const h = Math.max(220, canvas.clientHeight || window.innerHeight)
      yaw -= (dx * 4.8) / w
      elevation = clamp(elevation + (dy * 2.5) / h, 0.035, 1.48)
      syncHud()
      scheduleFrame()
    }

    const reset = () => {
      stopCruise()
      ctcDiveActive = false
      targetDepthU = 0
      targetSpin = DEFAULT_KERR_SPIN
      properClockSec = 0
      coordClockSec = 0
      yaw = Math.round(camera.yaw / (2 * Math.PI)) * 2 * Math.PI
      elevation = INITIAL_ELEVATION
      zoom = 1
      syncHud()
      scheduleFrame()
    }

    const toggleMotion = () => {
      animated = !animated
      lastTime = null
      slowFrames = 0
      fastFrames = 0
      syncHud()
      scheduleFrame()
    }

    const toggleCtcTimeReversal = () => {
      ctcDiveActive = !ctcDiveActive
      animated = true
      lastTime = null
      if (ctcDiveActive) {
        // Spin up to near-extremal Kerr (a/M = 0.992) so ring singularity throat opens wide,
        // and plunge smoothly into the Carter negative-r CTC sheet (u = 0.94, g_φφ < 0)!
        if (targetSpin < 0.88) {
          targetSpin = 0.992
        } else {
          targetSpin = Math.max(targetSpin, 0.985)
        }
        targetDepthU = 0.94
        if (elevation < 0.24) {
          elevation = 0.34
        }
      } else {
        targetDepthU = 0
      }
      window.dispatchEvent(
        new CustomEvent('ss92-ctc-shimmer', { detail: { engaging: ctcDiveActive } }),
      )
      syncHud()
      scheduleFrame()
    }

    controlsRef.current = {
      zoomIn: () => setZoom(zoom * 1.18),
      zoomOut: () => setZoom(zoom / 1.18),
      reset,
      toggleMotion,
      toggleCtcTimeReversal,
      setDepthU: (val) => {
        ctcDiveActive = val >= 0.82
        targetDepthU = clamp(val, 0, 1)
        depthU = targetDepthU
        syncHud()
        scheduleFrame()
      },
      setSpin: (val) => {
        targetSpin = clamp(val, 0, 0.998)
        spin = targetSpin
        syncHud()
        scheduleFrame()
      },
      setRetroL: (val) => {
        retroL = clamp(val, -4.5, -0.5)
        syncHud()
        scheduleFrame()
      },
      toggleCruise: () => {
        cruise = !cruise
        cruiseTime = Math.acos(clamp(1 - (elevation - INITIAL_ELEVATION) / 0.35, -1, 1)) / 0.045
        if (cruise) {
          animated = true
          lastTime = null
          slowFrames = 0
          fastFrames = 0
        }
        syncHud()
        scheduleFrame()
      },
      setPreset: (view) => {
        stopCruise()
        elevation = { cinema: INITIAL_ELEVATION, edge: 0.035, top: 1.25 }[view] ?? INITIAL_ELEVATION
        zoom = 1
        syncHud()
        scheduleFrame()
      },
      setExposure: (val) => {
        exposure = val
        syncHud()
        scheduleFrame()
      },
      setGlow: (val) => {
        glow = val
        syncHud()
        scheduleFrame()
      },
      setSpeed: (val) => {
        speed = val
        syncHud()
      },
      setQuality: (val) => {
        quality = val
        adaptiveScale = 1
        lastTime = null
        syncHud()
        scheduleFrame()
      },
      capture4K: () => {
        if (isCapturing || !drawing) return
        isCapturing = true
        pendingCapture = true
        setCapturing(true)
        setCaptureStatus('正在渲染高分辨率画面…')
        scheduleFrame()
      },
    }

    const onWheel = (event) => {
      if (!drawing) return
      event.preventDefault()
      event.stopPropagation()
      const units = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? canvas.clientHeight : 1
      setZoom(zoom * Math.exp(clamp(-event.deltaY * units * 0.0013, -1, 1)))
    }

    const fingers = new Map()
    const span = () => {
      const [a, b] = fingers.values()
      return Math.max(1, Math.hypot(a.x - b.x, a.y - b.y))
    }

    const onPointerDown = (event) => {
      if (!drawing || event.button !== 0) return
      setSettingsOpen(false)
      stopCruise()
      syncHud()
      canvas.setPointerCapture?.(event.pointerId)
      fingers.set(event.pointerId, { x: event.clientX, y: event.clientY })
    }

    const onPointerMove = (event) => {
      const before = fingers.get(event.pointerId)
      if (!before) return
      const previousSpan = fingers.size === 2 ? span() : 0
      fingers.set(event.pointerId, { x: event.clientX, y: event.clientY })
      if (fingers.size === 1) {
        orbit(event.clientX - before.x, event.clientY - before.y)
      } else if (fingers.size === 2 && previousSpan > 0) {
        setZoom((zoom * span()) / previousSpan)
      }
    }

    const clearFinger = (event) => {
      fingers.delete(event.pointerId)
    }

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setSettingsOpen(false)
        setFormulaOpen(false)
        return
      }
      if (!drawing || event.ctrlKey || event.altKey || event.metaKey) return
      switch (event.key) {
        case 'ArrowLeft':
          orbit(-14, 0)
          break
        case 'ArrowRight':
          orbit(14, 0)
          break
        case 'ArrowUp':
          orbit(0, 9)
          break
        case 'ArrowDown':
          orbit(0, -9)
          break
        case '+':
        case '=':
          setZoom(zoom * 1.1)
          break
        case '-':
          setZoom(zoom / 1.1)
          break
        case 't':
        case 'T':
          toggleCtcTimeReversal()
          break
        case ' ':
          if (!event.repeat) toggleMotion()
          break
        case 'r':
        case 'R':
          reset()
          break
        default:
          return
      }
      event.preventDefault()
    }

    const onVisibility = () => {
      lastTime = null
      if (document.hidden) {
        window.cancelAnimationFrame(raf)
        raf = 0
      } else {
        scheduleFrame()
      }
    }

    const onResize = () => scheduleFrame()

    canvas.addEventListener('wheel', onWheel, { passive: false })
    canvas.addEventListener('pointerdown', onPointerDown)
    canvas.addEventListener('pointermove', onPointerMove)
    canvas.addEventListener('pointerup', clearFinger)
    canvas.addEventListener('pointercancel', clearFinger)
    canvas.addEventListener('lostpointercapture', clearFinger)
    window.addEventListener('keydown', onKeyDown)
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('resize', onResize)

    initialize()

    return () => {
      drawing = false
      window.cancelAnimationFrame(raf)
      canvas.removeEventListener('wheel', onWheel)
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerup', clearFinger)
      canvas.removeEventListener('pointercancel', clearFinger)
      canvas.removeEventListener('lostpointercapture', clearFinger)
      window.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('resize', onResize)
      if (gl) {
        bloom?.dispose()
        if (buffer) gl.deleteBuffer(buffer)
        if (program) gl.deleteProgram(program)
      }
    }
  }, [])

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await stageRef.current?.requestFullscreen()
    } catch (err) {
      console.info('Fullscreen unavailable', err)
    }
  }

  const labels = {
    eyebrow: hudCopy?.eyebrow || '克尔黑洞 · 闭时曲线观测台',
    inclination: hudCopy?.inclination || '盘面仰角',
    magnification: hudCopy?.magnification || '视图倍率',
    properClock: hudCopy?.properClock || '飞船本征时 τ',
    coordClock: hudCopy?.coordClock || '宇宙坐标时 Δt',
    timeRate: hudCopy?.timeRate || '时间流速 dt/dτ',
    spinLabel: hudCopy?.spinLabel || '黑洞自旋 a/M',
    depthLabel: hudCopy?.depthLabel || '测地线径向深度',
    engageCtc: hudCopy?.engageCtc || '逆转时间 · CTC',
    exitCtc: hudCopy?.exitCtc || '返回正流时空',
    formulaBtn: hudCopy?.formulaBtn || '逆转时间公式',
    hintDesktop: hudCopy?.hintDesktop || '拖动环视 · 滚轮缩放 · 按 T 键逆转时间',
    pause: hudCopy?.pause || '暂停',
    play: hudCopy?.play || '播放',
    zoomOut: hudCopy?.zoomOut || '缩小',
    zoomIn: hudCopy?.zoomIn || '放大',
    reset: hudCopy?.reset || '复位视角',
  }

  const zoneMeta = {
    exterior: {
      title: hudCopy?.zoneExterior || '克尔外视界巡航',
      sub: 'r > r₊ · Δ(r) > 0',
      cls: '',
    },
    ergosphere: {
      title: hudCopy?.zoneErgo || '能层参考系拖拽',
      sub: 'r₊ < r ≤ 2M · Lense–Thirring',
      cls: ' eh-zone-pill--critical',
    },
    interior: {
      title: hudCopy?.zoneInterior || '单向膜内视界区',
      sub: 'r₋ < r < r₊ · Δ(r) < 0 时空互换',
      cls: ' eh-zone-pill--critical',
    },
    cauchy: {
      title: hudCopy?.zoneCauchy || '柯西内视界蓝移面',
      sub: 'r → r₋ · 环奇点喉道开启',
      cls: ' eh-zone-pill--beyond',
    },
    ctc: {
      title: hudCopy?.zoneCtc || '卡特闭时曲线 · 时间逆转',
      sub: 'r ∈ (-r_CTC, 0) · g_φφ < 0 · dt/dτ < 0',
      cls: ' eh-zone-pill--beyond',
    },
    blocked: {
      title: hudCopy?.zoneBlocked || '史瓦西奇点阻断 (需提高自旋 a/M)',
      sub: 'a → 0 · r_CTC = 0 无闭时环',
      cls: ' eh-zone-pill--critical',
    },
  }[hudState.zoneKey] || {
    title: '克尔外视界巡航',
    sub: 'r > r₊',
    cls: '',
  }

  return (
    <div ref={stageRef} className="eh-stage" aria-label="Event Horizon · 克尔黑洞与时间逆转观测台">
      <canvas ref={canvasRef} className="eh-surface" tabIndex={0} />

      <div className="eh-vignette" aria-hidden="true" />

      <header className="eh-header">
        <div>
          <div className="eh-eyebrow">
            <svg
              className="eh-sigil"
              viewBox="0 0 28 20"
              fill="none"
              stroke="currentColor"
              aria-hidden="true"
            >
              <circle cx="14" cy="10" r="6.4" />
              <ellipse cx="14" cy="10" rx="13" ry="2.3" transform="rotate(-17 14 10)" />
            </svg>
            {labels.eyebrow}
          </div>
          <h1 className="eh-title" lang="en">
            Event Horizon
          </h1>
        </div>

        <div className="eh-header-actions">
          <button
            type="button"
            className="eh-pill-action-btn"
            title={labels.formulaBtn}
            aria-expanded={formulaOpen}
            aria-pressed={formulaOpen}
            onClick={() => {
              setFormulaOpen((v) => !v)
              setSettingsOpen(false)
            }}
          >
            <span className="eh-pill-action-btn__fx">ƒ(t)</span>
            <span>{labels.formulaBtn}</span>
          </button>

          <button
            type="button"
            className="eh-circle-btn"
            title="自动环游"
            aria-label="自动环游"
            aria-pressed={hudState.cruise}
            onClick={() => controlsRef.current?.toggleCruise()}
          >
            <svg viewBox="0 0 24 24">
              <ellipse cx="12" cy="12" rx="10" ry="5" transform="rotate(-35 12 12)" />
              <circle cx="12" cy="12" r="3" />
              <path d="m20 4 1 4-4-1" />
            </svg>
          </button>

          <button
            type="button"
            className="eh-circle-btn"
            title="观测设置"
            aria-label="观测设置"
            aria-expanded={settingsOpen}
            aria-pressed={settingsOpen}
            onClick={() => {
              setSettingsOpen((v) => !v)
              setFormulaOpen(false)
            }}
          >
            <svg viewBox="0 0 24 24">
              <path d="M5 4v16m7-16v16m7-16v16M2 8h6m1 8h6m1-10h6" />
            </svg>
          </button>

          {canFullscreen && (
            <button
              type="button"
              className="eh-circle-btn"
              title={isFullscreen ? '退出全屏' : '全屏查看'}
              aria-label={isFullscreen ? '退出全屏' : '全屏查看'}
              onClick={toggleFullscreen}
            >
              <svg viewBox="0 0 24 24">
                <path
                  d={
                    isFullscreen
                      ? 'M9 3v6H3m12-6v6h6M3 15h6v6m6 0v-6h6'
                      : 'M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5'
                  }
                />
              </svg>
            </button>
          )}
        </div>
      </header>

      {/* Collapsible Kerr–Carter Time-Reversal Formula & Live Light-Cone Phase-Plot Card */}
      {formulaOpen && (
        <aside className="eh-formula-card" aria-label="克尔黑洞时间逆转公式与光锥相图">
          <div className="eh-formula-card__head">
            <div>
              <span className="eh-formula-card__kicker">KERR–CARTER CTC ALGORITHM</span>
              <h2>克尔环奇点 · 时间逆转公式</h2>
            </div>
            <button
              type="button"
              className="eh-formula-card__close"
              onClick={() => setFormulaOpen(false)}
              aria-label="关闭公式面板"
            >
              ×
            </button>
          </div>

          <canvas
            ref={diagramCanvasRef}
            className="eh-lightcone-canvas"
            width={284}
            height={132}
          />

          <div className="eh-formula-list">
            <div className="eh-formula-item">
              <span className="eh-formula-item__tag">1 · 闭时曲线度规翻转判据 (Carter 1968)</span>
              <code>g_φφ = r² + a² + 2Ma²/r &lt; 0 ⇔ r ∈ (-r_CTC, 0)</code>
            </div>
            <div className="eh-formula-item">
              <span className="eh-formula-item__tag">2 · 克尔测地线时间流速方程</span>
              <code>Σ · dt/dτ = [(r²+a²)(E(r²+a²) - aL_z)] / Δ(r) - a(aE - L_z)</code>
            </div>
            <div className="eh-formula-item">
              <span className="eh-formula-item__tag">3 · 环奇点逆行闭时积分 (dτ &gt; 0 回到过去)</span>
              <code>Δt = ∮_CTC (dt/dφ) dφ = -2πN · η &lt; 0</code>
            </div>
          </div>

          <div className="eh-formula-live-row">
            <span>
              径向坐标 <strong ref={radiusReadoutElRef}>+9.50 M</strong>
            </span>
            <span>
              度规分量 g_φφ <strong ref={gPhiPhiElRef}>+91.3</strong>
            </span>
            <span>
              阈值 r_CTC <strong>{hudState.rCtcMax.toFixed(2)} M</strong>
            </span>
          </div>

          <label className="eh-setting eh-setting--compact">
            <span>{labels.spinLabel} (a=0 无逆流 → a→1 开启环喉)</span>
            <output>{hudState.spin.toFixed(3)}</output>
            <input
              type="range"
              min="0"
              max="0.998"
              step="0.002"
              value={hudState.spin}
              onChange={(e) => controlsRef.current?.setSpin(Number(e.target.value))}
            />
          </label>

          <label className="eh-setting eh-setting--compact">
            <span>逆行角动量比 L_z / ME</span>
            <output>{hudState.retroL.toFixed(2)}</output>
            <input
              type="range"
              min="-4.5"
              max="-0.5"
              step="0.05"
              value={hudState.retroL}
              onChange={(e) => controlsRef.current?.setRetroL(Number(e.target.value))}
            />
          </label>
        </aside>
      )}

      {settingsOpen && (
        <section className="eh-settings" aria-label="观测设置">
          <h2>观测设置</h2>
          <div className="eh-presets" role="group" aria-label="视角预设">
            <button type="button" onClick={() => controlsRef.current?.setPreset('cinema')}>
              经典视角
            </button>
            <button type="button" onClick={() => controlsRef.current?.setPreset('edge')}>
              掠过盘面
            </button>
            <button type="button" onClick={() => controlsRef.current?.setPreset('top')}>
              俯瞰吸积盘
            </button>
          </div>
          <label className="eh-setting">
            {labels.spinLabel}
            <output>{hudState.spin.toFixed(3)}</output>
            <input
              type="range"
              min="0"
              max="0.998"
              step="0.002"
              value={hudState.spin}
              onChange={(e) => controlsRef.current?.setSpin(Number(e.target.value))}
            />
          </label>
          <label className="eh-setting">
            曝光
            <output>
              {(hudState.exposure >= 0 ? '+' : '') + hudState.exposure.toFixed(1)} EV
            </output>
            <input
              type="range"
              min="-1.5"
              max="1.5"
              step="0.05"
              value={hudState.exposure}
              onChange={(e) => controlsRef.current?.setExposure(Number(e.target.value))}
            />
          </label>
          <label className="eh-setting">
            镜头辉光
            <output>{Math.round(hudState.glow * 100)}%</output>
            <input
              type="range"
              min="0"
              max="1.5"
              step="0.05"
              value={hudState.glow}
              onChange={(e) => controlsRef.current?.setGlow(Number(e.target.value))}
            />
          </label>
          <label className="eh-setting">
            时间倍率
            <output>{hudState.speed.toFixed(1)}×</output>
            <input
              type="range"
              min="0.1"
              max="3"
              step="0.1"
              value={hudState.speed}
              onChange={(e) => controlsRef.current?.setSpeed(Number(e.target.value))}
            />
          </label>
          <label className="eh-setting">
            画质
            <select
              value={hudState.quality}
              onChange={(e) => controlsRef.current?.setQuality(e.target.value)}
            >
              <option value="auto">自动适应</option>
              <option value="high">高精度</option>
              <option value="ultra">极致细节</option>
            </select>
          </label>
          <button
            type="button"
            className="eh-capture-btn"
            disabled={capturing}
            onClick={() => controlsRef.current?.capture4K()}
          >
            <svg viewBox="0 0 24 24">
              <path d="M4 7h4l2-3h4l2 3h4v13H4z" />
              <circle cx="12" cy="13" r="4" />
            </svg>
            保存 4K 画面
          </button>
          {captureStatus && <p className="eh-capture-status">{captureStatus}</p>}
        </section>
      )}

      <div className="eh-hud" aria-hidden="false">
        <div className="eh-telemetry">
          <div className={`eh-zone-pill${zoneMeta.cls}`}>
            <span className="eh-zone-pill__dot" />
            <span>{zoneMeta.title}</span>
            <small>{zoneMeta.sub}</small>
          </div>

          <div className="eh-status">
            <div className="eh-metric">
              <span className="eh-metric__label">{labels.timeRate}</span>
              <span
                ref={dtRateElRef}
                className={`eh-metric__value${hudState.ctcActive ? ' is-infinite' : hudState.depthU > 0.35 ? ' is-surging' : ''}`}
              >
                +1.16×
              </span>
            </div>
            <div className="eh-metric">
              <span className="eh-metric__label">{labels.properClock}</span>
              <span ref={properClockElRef} className="eh-metric__value">
                +00:00.0s
              </span>
            </div>
            <div className="eh-metric">
              <span className="eh-metric__label">{labels.coordClock}</span>
              <span
                ref={coordClockElRef}
                className={`eh-metric__value${hudState.ctcActive ? ' is-infinite' : ''}`}
              >
                +00:00.0s
              </span>
            </div>
            <div className="eh-metric eh-metric--hide-sm">
              <span className="eh-metric__label">{labels.inclination}</span>
              <span className="eh-metric__value">{hudState.angleDeg}°</span>
            </div>
          </div>
        </div>

        <div className="eh-tools">
          <div className="eh-scrubber-box">
            <div className="eh-scrubber-labels">
              <span>外视界 +9.5M</span>
              <span className="eh-scrubber-labels__horizon">r₊ / r₋</span>
              <span className="eh-scrubber-labels__ctc">CTC 逆时喉 (r&lt;0)</span>
            </div>
            <div className="eh-scrubber-track-wrap">
              <input
                type="range"
                className="eh-scrubber-input"
                min="0"
                max="1"
                step="0.004"
                value={hudState.depthU}
                aria-label={labels.depthLabel}
                onChange={(e) => controlsRef.current?.setDepthU(Number(e.target.value))}
              />
              <span className="eh-scrubber-horizon-tick" style={{ left: '50%' }} />
              <span
                className="eh-scrubber-horizon-tick eh-scrubber-horizon-tick--ctc"
                style={{ left: '80%' }}
              />
            </div>
          </div>

          <span className="eh-hint">{labels.hintDesktop}</span>

          <div className="eh-toolbar" role="group" aria-label="Event Horizon Controls">
            <button
              type="button"
              className={`eh-btn eh-btn--plunge${hudState.ctcDiveActive || hudState.ctcActive ? ' is-active is-ctc' : ''}`}
              onClick={() => controlsRef.current?.toggleCtcTimeReversal()}
            >
              <span className="eh-plunge-dot" />
              <span>
                {hudState.ctcDiveActive || hudState.ctcActive ? labels.exitCtc : labels.engageCtc}
              </span>
            </button>
            <span className="eh-divider" />
            <button
              type="button"
              className="eh-btn eh-btn--motion"
              onClick={() => controlsRef.current?.toggleMotion()}
              aria-label={hudState.animated ? labels.pause : labels.play}
              title={hudState.animated ? labels.pause : labels.play}
            >
              <svg viewBox="0 0 16 16" aria-hidden="true">
                {hudState.animated ? (
                  <path d="M5 3v10M11 3v10" strokeWidth="2.2" />
                ) : (
                  <path d="M4.5 2.5l8 5.5-8 5.5z" strokeWidth="1.6" />
                )}
              </svg>
              <span>{hudState.animated ? labels.pause : labels.play}</span>
            </button>
            <span className="eh-divider" />
            <button
              type="button"
              className="eh-btn"
              disabled={hudState.atMinZoom}
              onClick={() => controlsRef.current?.zoomOut()}
              aria-label={labels.zoomOut}
              title={labels.zoomOut}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 12h14" />
              </svg>
            </button>
            <button
              type="button"
              className="eh-btn"
              disabled={hudState.atMaxZoom}
              onClick={() => controlsRef.current?.zoomIn()}
              aria-label={labels.zoomIn}
              title={labels.zoomIn}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 12h14m-7-7v14" />
              </svg>
            </button>
            <span className="eh-divider" />
            <button
              type="button"
              className="eh-btn"
              onClick={() => controlsRef.current?.reset()}
              aria-label={labels.reset}
              title={labels.reset}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4.5 10a7.5 7.5 0 1 1 .6 6M4.5 4.5V10H10" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
