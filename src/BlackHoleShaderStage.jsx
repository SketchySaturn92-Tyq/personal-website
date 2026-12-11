import { useEffect, useRef, useState } from 'react'

/**
 * Event Horizon · 黑洞观测器 & 时空逆转交互导览
 *
 * Experience flow:
 *   Act 0 (intro)   — 100% pristine original Schwarzschild black hole (a = 0),
 *                     followed by a gentle poetic invitation ("如果能够逆转时空的话……").
 *   Act 1 (spin)    — Spin up to a near-extremal Kerr black hole (a/M -> 0.988),
 *                     opening the Ring Singularity & Bardeen D-shaped shadow without overexposure.
 *   Act 2 (horizon) — Cross outer & inner Cauchy horizons (Δ(r) < 0), swapping space & time
 *                     roles with a sapphire Cauchy blue-sheet caustic ring.
 *   Act 3 (ctc)     — Enter Carter's Closed Timelike Curve throat (r ∈ (-r_CTC, 0), g_φφ < 0),
 *                     reversing plasma flow & cosmos clock Δt while proper clock τ ticks forward,
 *                     with a single tactile "按住加速逆转时空" interaction!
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
const MAX_ZOOM = 2.4
const INITIAL_ELEVATION = 0.135

// 4 Guided Narrative Acts (0 = Original Pristine Black Hole -> 1 = Kerr Spin -> 2 = Dual Horizons -> 3 = CTC Time Reversal)
const ACT_TARGETS = [
  { spin: 0.0, cauchy: 0.0, ctc: 0.0, elevation: INITIAL_ELEVATION, zoom: 1.0, rate: 1.0 },
  { spin: 0.988, cauchy: 0.0, ctc: 0.0, elevation: 0.16, zoom: 1.04, rate: 1.85 },
  { spin: 0.992, cauchy: 1.0, ctc: 0.08, elevation: 0.21, zoom: 1.15, rate: 6.2 },
  { spin: 0.994, cauchy: 0.45, ctc: 1.0, elevation: 0.34, zoom: 1.24, rate: -2.6 },
]

const clamp = (v, min, max) => Math.min(max, Math.max(min, v))

function formatSignedClock(sec) {
  const neg = sec < -0.005
  const abs = Math.abs(sec)
  const mins = Math.floor(abs / 60)
  const rem = abs - mins * 60
  const mm = String(mins).padStart(2, '0')
  const ss = rem.toFixed(1).padStart(4, '0')
  return `${neg ? '-' : '+'}${mm}:${ss}s`
}

export default function BlackHoleShaderStage({ hudCopy, paused = false }) {
  const stageRef = useRef(null)
  const canvasRef = useRef(null)
  const controlsRef = useRef(null)
  const pausedPropRef = useRef(paused)
  pausedPropRef.current = paused

  const [settingsOpen, setSettingsOpen] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [canFullscreen, setCanFullscreen] = useState(false)
  const [captureStatus, setCaptureStatus] = useState('')
  const [capturing, setCapturing] = useState(false)

  // Progressive poetic guided experience state:
  // Enters on the 100% original pristine black hole; after 1.15s the poetic prompt fades in smoothly.
  const [promptRevealed, setPromptRevealed] = useState(false)
  const [guideVisible, setGuideVisible] = useState(true)
  const guideVisibleRef = useRef(true)
  guideVisibleRef.current = guideVisible
  const [actIndex, setActIndex] = useState(0)
  const [formulaOpen, setFormulaOpen] = useState(false)
  const [rewindingBoost, setRewindingBoost] = useState(false)

  useEffect(() => {
    setFormulaOpen(false)
  }, [actIndex])

  useEffect(() => {
    controlsRef.current?.wake?.()
  }, [guideVisible])

  // Direct 60fps DOM refs for zero-overhead live readouts inside the story card
  const properClockRef = useRef(null)
  const cosmosClockRef = useRef(null)
  const loopCountRef = useRef(null)
  const liveStatRef = useRef(null)

  const [hudState, setHudState] = useState({
    angleDeg: ((INITIAL_ELEVATION * 180) / Math.PI).toFixed(1),
    mag: '1.00',
    animated: true,
    cruise: false,
    exposure: 0,
    glow: 0.55,
    speed: 1,
    quality: 'auto',
    atMinZoom: false,
    atMaxZoom: false,
  })

  // Gentle 1.15s quiet contemplation on the original pristine black hole before the poetic prompt appears
  useEffect(() => {
    const t = window.setTimeout(() => setPromptRevealed(true), 1150)
    return () => window.clearTimeout(t)
  }, [])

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

    // Starts at 100% original pristine Schwarzschild black hole (spin=0, cauchy=0, ctc=0)!
    let currentAct = 0
    let spin = 0
    let targetSpin = 0
    let cauchyBlend = 0
    let targetCauchy = 0
    let ctcBlend = 0
    let targetCtc = 0
    let offsetY = 0
    let timeRate = 1.0
    let targetRate = 1.0
    let boostHold = false
    let boostSmooth = 0

    let properClockSec = 0
    let cosmosClockSec = 0
    let ctcOrbits = 0

    let cruise = false
    let cruiseTime = 0
    let exposure = 0
    let glow = 0.55
    let speed = 1
    let quality = 'auto'
    let isCapturing = false
    let pendingCapture = false
    let animated = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let drawing = false
    let raf = 0
    let lastTime = null
    let sceneTime = 0
    let properPhase = 0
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
      setHudState({
        angleDeg: ((elevation * 180) / Math.PI).toFixed(1),
        mag: zoom.toFixed(2),
        animated,
        cruise,
        exposure,
        glow,
        speed,
        quality,
        atMinZoom: zoom <= MIN_ZOOM + 1e-4,
        atMaxZoom: zoom >= MAX_ZOOM - 1e-4,
      })
    }

    const scheduleFrame = () => {
      if (drawing && !raf && !document.hidden && !pausedPropRef.current) {
        raf = window.requestAnimationFrame(render)
      }
    }

    const applyAct = (nextAct) => {
      const idx = clamp(nextAct, 0, ACT_TARGETS.length - 1)
      const prevAct = currentAct
      currentAct = idx
      const spec = ACT_TARGETS[idx]
      targetSpin = spec.spin
      targetCauchy = spec.cauchy
      targetCtc = spec.ctc
      targetRate = spec.rate
      elevation = spec.elevation
      zoom = spec.zoom
      if (idx !== 3) {
        boostHold = false
        setRewindingBoost(false)
      }
      if (idx === 0) {
        properClockSec = 0
        cosmosClockSec = 0
        ctcOrbits = 0
      }
      if (idx === 3 && prevAct !== 3) {
        window.dispatchEvent(new CustomEvent('ss92-ctc-shimmer', { detail: { engaging: true } }))
      } else if (idx === 0 && prevAct === 3) {
        window.dispatchEvent(new CustomEvent('ss92-ctc-shimmer', { detail: { engaging: false } }))
      }
      animated = true
      lastTime = null
      setActIndex(idx)
      syncHud()
      scheduleFrame()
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
        finish(ev = 0, bloomStrength = 0.55) {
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

    const drawScene = (rw, rh) => {
      if (canvas.width !== rw || canvas.height !== rh) {
        canvas.width = rw
        canvas.height = rh
      }
      bloom.begin(rw, rh)
      gl.useProgram(program)
      gl.viewport(0, 0, rw, rh)
      gl.uniform2f(locations.uResolution, rw, rh)
      gl.uniform1f(locations.uTime, sceneTime)
      gl.uniform1f(locations.uProperPhase, properPhase)
      gl.uniform1f(locations.uYaw, camera.yaw)
      gl.uniform1f(locations.uElevation, camera.elevation)
      gl.uniform1f(locations.uZoom, camera.zoom)
      gl.uniform1f(locations.uDetail, software && animated && !isCapturing ? 0.5 : 1)
      gl.uniform1f(locations.uSpin, spin)
      gl.uniform1f(locations.uCauchyBlend, cauchyBlend)
      gl.uniform1f(locations.uCtcBlend, ctcBlend)
      gl.uniform1f(locations.uBoost, boostSmooth)
      gl.uniform1f(locations.uOffsetY, offsetY)
      gl.uniform1i(locations.uEncoded, bloom.encoded ? 1 : 0)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      bloom.finish(exposure, glow + ctcBlend * 0.08 + boostSmooth * 0.1)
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
        drawScene(width, height)
        const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
        if (!blob) throw new Error('Image encoding failed')
        const url = URL.createObjectURL(blob)
        const anchor = document.createElement('a')
        anchor.href = url
        anchor.download = `black-hole-${width}x${height}.png`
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

    function render(timestamp) {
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

      // Smooth cinematic transition between Acts 0 -> 1 -> 2 -> 3
      const actEase = 1 - Math.exp(-stepTime * 1.9)
      spin += (targetSpin - spin) * actEase
      cauchyBlend += (targetCauchy - cauchyBlend) * actEase
      ctcBlend += (targetCtc - ctcBlend) * actEase
      boostSmooth += ((boostHold && currentAct === 3 ? 1 : 0) - boostSmooth) * (1 - Math.exp(-stepTime * 5.2))

      const effectiveTargetRate =
        currentAct === 3 ? targetRate - boostSmooth * 9.8 : targetRate
      timeRate += (effectiveTargetRate - timeRate) * (1 - Math.exp(-stepTime * 3.0))

      if (currentAct === 3 && animated) {
        yaw -= stepTime * (0.09 + boostSmooth * 0.42) * speed
      }

      const easing = 1 - Math.exp(-stepTime * 6.5)
      camera.yaw += (yaw - camera.yaw) * easing
      camera.elevation += (elevation - camera.elevation) * easing
      camera.zoom += (zoom + boostSmooth * 0.08 - camera.zoom) * easing

      const viewW = canvas.clientWidth || window.innerWidth || 1200
      const targetOffsetY = guideVisibleRef.current ? (viewW <= 760 ? 0.1 : 0.05) : 0.0
      offsetY += (targetOffsetY - offsetY) * (1 - Math.exp(-stepTime * 4.5))

      const moving =
        Math.abs(camera.yaw - yaw) +
          Math.abs(camera.elevation - elevation) +
          Math.abs(camera.zoom - zoom) +
          Math.abs(targetSpin - spin) +
          Math.abs(targetCtc - ctcBlend) +
          Math.abs(targetOffsetY - offsetY) >
        0.0002

      if (animated && delta > 0) {
        const dTau = Math.min(delta, 0.2) * speed
        properPhase += dTau
        if (currentAct >= 1) {
          properClockSec += dTau
          cosmosClockSec += dTau * timeRate
          if (currentAct === 3) {
            ctcOrbits += dTau * (0.45 + boostSmooth * 1.95)
          }
        }
        // Plasma & spacetime flow strictly follows dt = (dt/dτ) * dτ!
        sceneTime += dTau * clamp(timeRate, -11.5, 6.5)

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

      // Direct 60fps DOM updates inside the story card (0 React re-renders!)
      if (properClockRef.current) {
        properClockRef.current.textContent = formatSignedClock(properClockSec)
      }
      if (cosmosClockRef.current) {
        cosmosClockRef.current.textContent = formatSignedClock(cosmosClockSec)
      }
      if (loopCountRef.current) {
        loopCountRef.current.textContent = `${ctcOrbits.toFixed(1)}`
      }
      if (liveStatRef.current) {
        if (currentAct === 1) {
          liveStatRef.current.textContent = `a/M = ${spin.toFixed(3)}`
        } else if (currentAct === 2) {
          liveStatRef.current.textContent = `dt/dτ = +${Math.max(1, timeRate).toFixed(1)}×`
        } else if (currentAct === 3) {
          liveStatRef.current.textContent = `dt/dτ = ${timeRate.toFixed(1)}× ↺`
        }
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
        drawScene(rw, rh)
      } catch (error) {
        console.warn('Black hole render failed:', error)
        return
      }

      if (cruise) syncHud()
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
          'uBoost',
          'uOffsetY',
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
      yaw = Math.round(camera.yaw / (2 * Math.PI)) * 2 * Math.PI
      applyAct(0)
    }

    const toggleMotion = () => {
      animated = !animated
      lastTime = null
      slowFrames = 0
      fastFrames = 0
      syncHud()
      scheduleFrame()
    }

    controlsRef.current = {
      wake: () => scheduleFrame(),
      goToAct: (idx) => applyAct(idx),
      nextAct: () => applyAct(currentAct < 3 ? currentAct + 1 : 0),
      setRewindBoost: (active) => {
        if (currentAct !== 3) return
        boostHold = Boolean(active)
        setRewindingBoost(boostHold)
        if (boostHold) {
          animated = true
          lastTime = null
          window.dispatchEvent(new CustomEvent('ss92-ctc-shimmer', { detail: { engaging: true } }))
        }
        scheduleFrame()
      },
      zoomIn: () => setZoom(zoom * 1.18),
      zoomOut: () => setZoom(zoom / 1.18),
      reset,
      toggleMotion,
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

    let canvasHoldTimer = 0
    let canvasDownOrigin = null
    let canvasHoldingRewind = false

    const cancelCanvasHold = () => {
      if (canvasHoldTimer) {
        window.clearTimeout(canvasHoldTimer)
        canvasHoldTimer = 0
      }
      canvasDownOrigin = null
      if (canvasHoldingRewind) {
        canvasHoldingRewind = false
        controlsRef.current?.setRewindBoost(false)
      }
    }

    const onPointerDown = (event) => {
      if (!drawing || event.button !== 0) return
      setSettingsOpen(false)
      stopCruise()
      syncHud()
      canvas.setPointerCapture?.(event.pointerId)
      fingers.set(event.pointerId, { x: event.clientX, y: event.clientY })
      if (fingers.size === 1 && currentAct === 3) {
        cancelCanvasHold()
        canvasDownOrigin = { x: event.clientX, y: event.clientY }
        canvasHoldTimer = window.setTimeout(() => {
          canvasHoldTimer = 0
          if (fingers.size === 1 && currentAct === 3) {
            canvasHoldingRewind = true
            controlsRef.current?.setRewindBoost(true)
          }
        }, 180)
      } else {
        cancelCanvasHold()
      }
    }

    const onPointerMove = (event) => {
      const before = fingers.get(event.pointerId)
      if (!before) return
      if (canvasDownOrigin && !canvasHoldingRewind) {
        const dist = Math.hypot(event.clientX - canvasDownOrigin.x, event.clientY - canvasDownOrigin.y)
        if (dist > 6 && canvasHoldTimer) {
          window.clearTimeout(canvasHoldTimer)
          canvasHoldTimer = 0
        }
      }
      const previousSpan = fingers.size === 2 ? span() : 0
      fingers.set(event.pointerId, { x: event.clientX, y: event.clientY })
      if (fingers.size === 1 && !canvasHoldingRewind) {
        orbit(event.clientX - before.x, event.clientY - before.y)
      } else if (fingers.size === 2 && previousSpan > 0) {
        setZoom((zoom * span()) / previousSpan)
      }
    }

    const clearFinger = (event) => {
      fingers.delete(event.pointerId)
      cancelCanvasHold()
    }

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setSettingsOpen(false)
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
        case ' ':
          if (currentAct === 3) {
            if (!event.repeat) controlsRef.current?.setRewindBoost(true)
          } else if (!event.repeat) {
            toggleMotion()
          }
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

    const onKeyUp = (event) => {
      if (event.key === ' ' && currentAct === 3) {
        controlsRef.current?.setRewindBoost(false)
      }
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
    window.addEventListener('keyup', onKeyUp)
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
      cancelCanvasHold()
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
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
    eyebrow: hudCopy?.eyebrow || '黑洞观测器',
    inclination: hudCopy?.inclination || '盘面仰角',
    magnification: hudCopy?.magnification || '视图倍率',
    hintDesktop: hudCopy?.hintDesktop || '拖动环视 · 滚轮缩放',
    pause: hudCopy?.pause || '暂停',
    play: hudCopy?.play || '播放',
    zoomOut: hudCopy?.zoomOut || '缩小',
    zoomIn: hudCopy?.zoomIn || '放大',
    reset: hudCopy?.reset || '复位视角',
    reopenGuide: hudCopy?.reopenGuide || '逆转时空引导',
    freeObserve: hudCopy?.freeObserve || '自由观测',
    replayGuide: hudCopy?.replayGuide || '重头体验',
    properClock: hudCopy?.properClock || '你的腕表 τ',
    cosmosClock: hudCopy?.cosmosClock || '宇宙时间 Δt',
    loopUnit: hudCopy?.loopUnit || '逆行绕环',
    holdRewind: hudCopy?.holdRewind || '按住加速逆转时空 ↺',
    rewindingNow: hudCopy?.rewindingNow || '正在加速倒流宇宙时间…',
  }

  const storyChapters = [
    {
      step: hudCopy?.act0Step || 'PROLOGUE',
      title: hudCopy?.act0Title || '如果能够逆转时空的话……',
      body:
        hudCopy?.act0Body ||
        '眼前是一颗静止的史瓦西黑洞——在这里，时间只会停滞并坠向终点。但在广义相对论中，旋转黑洞留下了一道逆转时间的数学缝隙。',
      formula: null,
      cta: hudCopy?.act0Cta || '探寻逆转时间的公式 →',
    },
    {
      step: hudCopy?.act1Step || '01 / 03 · 唤醒克尔自旋',
      title: hudCopy?.act1Title || '第一步：让黑洞高速旋转',
      body:
        hudCopy?.act1Body ||
        '只有当黑洞自旋 a → M 时，参考系拖拽才会压扁视界阴影，将中心毁灭一切的「点奇点」撑开成一道可穿行的中空「环奇点」。',
      formula: 'r_CTC(a) > 0  ⇔  a = J/Mc > 0',
      cta: hudCopy?.act1Cta || '下一步：跃入双视界 →',
    },
    {
      step: hudCopy?.act2Step || '02 / 03 · 跨越内外视界',
      title: hudCopy?.act2Title || '第二步：时间与空间互换角色',
      body:
        hudCopy?.act2Body ||
        '跨越外视界 r₊ 与柯西内视界 r₋ 之间，度规项 Δ(r) 翻转为负——空间变成时间，外部宇宙的未来在眼前瞬间浓缩为蓝移光环。',
      formula: 'Σ · dt/dτ = [(r²+a²)(E(r²+a²)-aL_z)] / Δ(r) - a(aE-L_z)',
      cta: hudCopy?.act2Cta || '穿入环奇点 · 启动逆流 ↺',
    },
    {
      step: hudCopy?.act3Step || '03 / 03 · 卡特闭时曲线 (Carter CTC)',
      title: hudCopy?.act3Title || '第三步：绕环逆行，让宇宙时间倒流',
      body:
        hudCopy?.act3Body ||
        '穿过环奇点进入负空间叶 r < 0，角度度规 g_φφ 翻转为负。沿着环奇点逆向盘旋：你的腕表仍在向前走，宇宙的时间却在向过去倒流。',
      formula: 'g_φφ = r² + a² + 2Ma²/r < 0  ⇒  Δt = -2πN·η < 0',
      cta: null,
    },
  ]

  const activeChapter = storyChapters[actIndex] || storyChapters[0]

  return (
    <div ref={stageRef} className="eh-stage" aria-label="Event Horizon · 黑洞观测器">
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
          {!guideVisible && (
            <button
              type="button"
              className="eh-pill-action-btn"
              onClick={() => setGuideVisible(true)}
            >
              <span className="eh-pill-action-btn__fx">↺</span>
              <span>{labels.reopenGuide}</span>
            </button>
          )}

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
            onClick={() => setSettingsOpen((v) => !v)}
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

      {/* Guided Poetic Interactive Story Card — Single Unified Interaction! */}
      {guideVisible && (
        <section
          className={`eh-story-card${promptRevealed ? ' is-revealed' : ''}${actIndex === 3 ? ' is-ctc' : ''}${rewindingBoost ? ' is-rewinding' : ''}`}
          aria-live="polite"
        >
          <div className="eh-story-card__top">
            <span className="eh-story-card__step">{activeChapter.step}</span>
            <div className="eh-story-card__top-right">
              {actIndex >= 1 && (
                <span ref={liveStatRef} className="eh-story-card__stat">
                  {actIndex === 1 ? 'a/M = 0.000' : actIndex === 2 ? 'dt/dτ = +1.0×' : 'dt/dτ = -2.6× ↺'}
                </span>
              )}
              {actIndex === 3 && activeChapter.formula && (
                <button
                  type="button"
                  className={`eh-story-formula-toggle${formulaOpen ? ' is-open' : ''}`}
                  aria-expanded={formulaOpen}
                  onClick={() => setFormulaOpen((v) => !v)}
                >
                  公式
                </button>
              )}
              <div className="eh-story-dots" role="tablist" aria-label="时空逆转章节">
                {[0, 1, 2, 3].map((stepIdx) => (
                  <button
                    key={stepIdx}
                    type="button"
                    role="tab"
                    aria-selected={actIndex === stepIdx}
                    aria-label={`Step ${stepIdx}`}
                    className={`eh-story-dot${actIndex === stepIdx ? ' is-active' : ''}${stepIdx < actIndex ? ' is-done' : ''}`}
                    onClick={() => controlsRef.current?.goToAct(stepIdx)}
                  />
                ))}
              </div>
              <button
                type="button"
                className="eh-story-hide-btn"
                onClick={() => setGuideVisible(false)}
                title={labels.freeObserve}
              >
                {labels.freeObserve}
              </button>
            </div>
          </div>

          {actIndex < 3 ? (
            <>
              <h2 className="eh-story-card__title">{activeChapter.title}</h2>
              <p className="eh-story-card__body">{activeChapter.body}</p>

              {activeChapter.formula && (
                <div className="eh-story-formula">
                  <code>{activeChapter.formula}</code>
                </div>
              )}
            </>
          ) : (
            <>
              {formulaOpen && activeChapter.formula && (
                <div className="eh-story-formula eh-story-formula--compact">
                  <code>{activeChapter.formula}</code>
                </div>
              )}
              <div className="eh-story-clocks">
                <div className="eh-story-clock">
                  <span>{labels.properClock}</span>
                  <strong ref={properClockRef}>+00:00.0s</strong>
                </div>
                <div className="eh-story-clock eh-story-clock--cosmos">
                  <span>{labels.cosmosClock}</span>
                  <strong ref={cosmosClockRef}>+00:00.0s</strong>
                </div>
                <div className="eh-story-clock">
                  <span>{labels.loopUnit} N</span>
                  <strong ref={loopCountRef}>0.0</strong>
                </div>
              </div>
            </>
          )}

          <div className="eh-story-actions">
            {actIndex < 3 ? (
              <button
                type="button"
                className="eh-story-cta"
                onClick={() => controlsRef.current?.nextAct()}
              >
                <span>{activeChapter.cta}</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className={`eh-story-cta eh-story-cta--rewind${rewindingBoost ? ' is-holding' : ''}`}
                  onPointerDown={() => controlsRef.current?.setRewindBoost(true)}
                  onPointerUp={() => controlsRef.current?.setRewindBoost(false)}
                  onPointerLeave={() => controlsRef.current?.setRewindBoost(false)}
                  onPointerCancel={() => controlsRef.current?.setRewindBoost(false)}
                >
                  <span className="eh-story-cta__pulse" aria-hidden="true" />
                  <span>{rewindingBoost ? labels.rewindingNow : labels.holdRewind}</span>
                </button>
                <button
                  type="button"
                  className="eh-story-secondary"
                  onClick={() => controlsRef.current?.goToAct(0)}
                >
                  {labels.replayGuide}
                </button>
              </>
            )}
          </div>
        </section>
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
            流动速度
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
        <div className="eh-status">
          <div className="eh-metric">
            <span className="eh-metric__label">{labels.inclination}</span>
            <span className="eh-metric__value">{hudState.angleDeg}°</span>
          </div>
          <div className="eh-metric">
            <span className="eh-metric__label">{labels.magnification}</span>
            <span className="eh-metric__value">{hudState.mag}×</span>
          </div>
        </div>

        <div className="eh-tools">
          <span className="eh-hint">{labels.hintDesktop}</span>
          <div className="eh-toolbar" role="group" aria-label="Event Horizon Controls">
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
