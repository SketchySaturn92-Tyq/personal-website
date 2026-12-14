import{j as t}from"./App-4QK_6EEs.js";import{a as M}from"./vendor-ui-DU_igq-0.js";import"./index-D2e86vDJ.js";import"./index-BqjOG7FH.js";import"./vendor-three-DFo0ePVO.js";import"./RealisticCosmos-BgCpUbU3.js";const Ve=`
attribute vec2 point;
varying highp vec2 uv;
void main() {
  uv = .5 * point + .5;
  gl_Position = vec4(point, 0., 1.);
}
`,Ze=`
#ifdef GL_OES_standard_derivatives
#extension GL_OES_standard_derivatives : enable
#endif
precision highp float;
uniform vec2 uResolution;
uniform float uTime;
uniform float uYaw;
uniform float uElevation;
uniform float uZoom;
uniform float uDetail;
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
    float orbitalSpeed=.30*pow(8./radius,1.5);
    float phase=angle-.10*uTime-(orbitalSpeed-.10)*age+.74*log(radius/6.);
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
    if(w<=.025 || w>=.173)return vec4(0.);
    float angle=atan(az.y,az.x)+uYaw;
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
        float phase=angle-.15*uTime+.74*log(radius/6.);
        detail=orbitalNoise(material.y,phase,11.3,149.,vec2(17.,63.),footprint)-.5;
        detail+=.35*(orbitalNoise(material.y+.065*detail,phase,26.,233.,vec2(41.,89.),footprint)-.5);
    }
    float flow=exp(material.x+.48*detail);
    float inner=1.-exp(-max(0.,radius-6.)/.68);
    float taper=exp(-pow(radius/22.,3.4));
    float density=flow*exp(-pow(radius/26.,4.));
    float opacity=smoothstep(5.99,6.08,radius)*(1.-exp(-10.*density));
    float shift=sqrt(1.-3./radius)/max(.37,1.+cos(uElevation)*position.x*pow(w,1.5));
    float heat=2.55*pow(6.*w,2.5)*inner*taper*flow*pow(shift,3.);
    float temperature=clamp(4250.*pow(8.*w,.58)*pow(shift,.82)*pow(flow,.16),1300.,8200.);
    vec3 emission=thermalColor(temperature)*heat;
    emission+=thermalColor(max(1600.,temperature*.8))*.024*pow(8.*w,1.2)*taper*flow*inner;
    return vec4(emission*opacity,opacity);
}

void main() {
    vec2 size=max(uResolution,vec2(1.));
    float unit=max(59./size.x,33.1875/size.y)/uZoom;
    vec2 position=(gl_FragCoord.xy-.5*size)*unit;
    float roll=.12217;
    position=mat2(cos(roll),-sin(roll),sin(roll),cos(roll))*position;
    float impact=max(length(position),.0001);
    vec2 imageDirection=position/impact;
    float elevation=clamp(uElevation,.018,1.54);
    float se=sin(elevation),ce=cos(elevation);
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
        vec4 light=plasma(ray,azimuth,float(crossing),unit,position,impact,arc);
        gas+=transmission*light.rgb;
        transmission*=1.-light.a;
        if(transmission<.006)break;
        azimuth=-azimuth;
        arc=PI;
    }
    vec3 background=vec3(0.);
    if(ray.x<0. && transmission>.006) {
        vec3 observer=vec3(0.,se,ce);
        vec3 up=vec3(0.,ce,-se);
        vec3 tangent=vec3(imageDirection.x,0.,0.)+up*imageDirection.y;
        vec3 direction=normalize(observer*cos(phi)+tangent*(sin(phi)+impact/28.));
        direction.xz=mat2(cos(uYaw),-sin(uYaw),sin(uYaw),cos(uYaw))*direction.xz;
        float footprint=unit/28.;
#ifdef GL_OES_standard_derivatives
        footprint=max(footprint,length(dFdx(direction))+length(dFdy(direction)));
#endif
        background=deepSky(direction,footprint)*transmission;
    }
    vec3 radiance=max(gas+background,0.);
    gl_FragColor=vec4(uEncoded?sqrt(clamp(radiance/16.,0.,1.)):radiance,1.);
}
`,De=`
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
`,Ke=`
precision highp float;
${De}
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
`,Ce=`
precision highp float;
${De}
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
`,ze=.65,Pe=2.4,D=.135,J=(n,K,V)=>Math.min(V,Math.max(K,n));function it({hudCopy:n,paused:K=!1}){const V=M.useRef(null),we=M.useRef(null),w=M.useRef(null),ee=M.useRef(K);ee.current=K;const[te,ae]=M.useState(!1),[ie,Ue]=M.useState(!1),[Ie,ke]=M.useState(!1),[be,re]=M.useState(""),[Be,xe]=M.useState(!1),[m,Oe]=M.useState({angleDeg:(D*180/Math.PI).toFixed(1),mag:"1.00",animated:!0,cruise:!1,exposure:0,glow:.55,speed:1,quality:"auto",atMinZoom:!1,atMaxZoom:!1});M.useEffect(()=>{const a=V.current;ke(!!(document.fullscreenEnabled&&(a!=null&&a.requestFullscreen)));const c=()=>Ue(!!document.fullscreenElement);return document.addEventListener("fullscreenchange",c),()=>document.removeEventListener("fullscreenchange",c)},[]),M.useEffect(()=>{const a=we.current;if(!a)return;let c=0,L=D,b=1;const E={yaw:0,elevation:D,zoom:1};let S=!1,oe=0,ne=0,se=.55,le=1,U="auto",C=!1,ce=!1,R=!window.matchMedia("(prefers-reduced-motion: reduce)").matches,N=!1,O=0,A=null,Ee=0,X=1,G=0,H=0,ue=!1,i=null,I=null,$=null,F=null,k=null;const T=()=>{Oe({angleDeg:(L*180/Math.PI).toFixed(1),mag:b.toFixed(2),animated:R,cruise:S,exposure:ne,glow:se,speed:le,quality:U,atMinZoom:b<=ze+1e-4,atMaxZoom:b>=Pe-1e-4})},Ge=(e,r)=>{const d=e.getExtension("OES_texture_half_float"),g=e.getExtension("OES_texture_half_float_linear"),y=e.getExtension("EXT_color_buffer_half_float"),h=d&&g&&y?d.HALF_FLOAT_OES:e.UNSIGNED_BYTE,f=r(Ke),o=r(Ce),_=e.getUniformLocation(f,"downsample"),q=e.getUniformLocation(f,"stepUV"),de=e.getUniformLocation(f,"sourceSize"),fe=e.getUniformLocation(o,"resolution"),me=e.getUniformLocation(o,"exposure"),qe=e.getUniformLocation(o,"bloom"),he=h===e.UNSIGNED_BYTE;e.useProgram(f),e.uniform1i(e.getUniformLocation(f,"encoded"),he?1:0),e.useProgram(o),e.uniform1i(e.getUniformLocation(o,"encoded"),he?1:0);for(let l=0;l<4;l++)e.uniform1i(e.getUniformLocation(o,"glow"+l),l+1);const pe=()=>{const l=e.createTexture(),u=e.createFramebuffer();return e.bindTexture(e.TEXTURE_2D,l),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.bindFramebuffer(e.FRAMEBUFFER,u),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,l,0),{texture:l,framebuffer:u,width:0,height:0}},j=pe(),P=Array.from({length:4},()=>({image:pe(),scratch:pe()})),ve=(l,u,x)=>{if(!(l.width===u&&l.height===x)&&(l.width=u,l.height=x,e.bindTexture(e.TEXTURE_2D,l.texture),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,u,x,0,e.RGBA,h,null),e.bindFramebuffer(e.FRAMEBUFFER,l.framebuffer),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE))throw new Error("Render target allocation failed")},ge=(l,u,x,s,B)=>{e.bindFramebuffer(e.FRAMEBUFFER,u.framebuffer),e.viewport(0,0,u.width,u.height),e.bindTexture(e.TEXTURE_2D,l.texture),e.uniform1i(_,B?1:0),e.uniform2f(q,x,s),e.uniform2f(de,l.width,l.height),e.drawArrays(e.TRIANGLES,0,3)};return{encoded:he,begin(l,u){e.activeTexture(e.TEXTURE0),ve(j,l,u);for(let x=0;x<P.length;x++){const s=4*Math.pow(2,x),B=Math.max(1,Math.ceil(l/s)),Ae=Math.max(1,Math.ceil(u/s));ve(P[x].image,B,Ae),ve(P[x].scratch,B,Ae)}e.bindTexture(e.TEXTURE_2D,null),e.bindFramebuffer(e.FRAMEBUFFER,j.framebuffer)},finish(l=0,u=.55){e.useProgram(f);let x=j;for(const s of P){ge(x,s.image,1/s.image.width,1/s.image.height,!0);const B=Math.max(.8,Math.min(s.image.width,s.image.height)*.008);ge(s.image,s.scratch,B/s.image.width,0,!1),ge(s.scratch,s.image,0,B/s.image.height,!1),x=s.image}e.bindFramebuffer(e.FRAMEBUFFER,null),e.useProgram(o),e.viewport(0,0,j.width,j.height),e.uniform1f(me,l),e.uniform1f(qe,u),e.uniform2f(fe,j.width,j.height),e.bindTexture(e.TEXTURE_2D,j.texture);for(let s=0;s<P.length;s++)e.activeTexture(e.TEXTURE1+s),e.bindTexture(e.TEXTURE_2D,P[s].image.texture);e.drawArrays(e.TRIANGLES,0,3);for(let s=0;s<P.length;s++)e.activeTexture(e.TEXTURE1+s),e.bindTexture(e.TEXTURE_2D,null);e.activeTexture(e.TEXTURE0)},dispose(){[j,...P.flatMap(u=>[u.image,u.scratch])].forEach(u=>{e.deleteTexture(u.texture),e.deleteFramebuffer(u.framebuffer)}),e.deleteProgram(f),e.deleteProgram(o)}}},Te=(e,r)=>{(a.width!==e||a.height!==r)&&(a.width=e,a.height=r),k.begin(e,r),i.useProgram(I),i.viewport(0,0,e,r),i.uniform2f(F.uResolution,e,r),i.uniform1f(F.uTime,Ee),i.uniform1f(F.uYaw,E.yaw),i.uniform1f(F.uElevation,E.elevation),i.uniform1f(F.uZoom,E.zoom),i.uniform1f(F.uDetail,ue&&R&&!C?.5:1),i.uniform1i(F.uEncoded,k.encoded?1:0),i.drawArrays(i.TRIANGLES,0,3),k.finish(ne,se)},He=async()=>{try{const e=Math.max(1,window.innerWidth||a.clientWidth),r=Math.max(1,window.innerHeight||a.clientHeight),d=e/r,g=Math.min(3840,i.getParameter(i.MAX_TEXTURE_SIZE),i.getParameter(i.MAX_RENDERBUFFER_SIZE)),y=Math.round(d>=1?g:g*d),h=Math.round(d>=1?g/d:g);Te(y,h);const f=await new Promise(q=>a.toBlob(q,"image/png"));if(!f)throw new Error("Image encoding failed");const o=URL.createObjectURL(f),_=document.createElement("a");_.href=o,_.download=`black-hole-${y}x${h}.png`,_.click(),setTimeout(()=>URL.revokeObjectURL(o),1e4),re(`已保存 ${y} × ${h}`)}catch(e){re("保存失败，请重试"),console.warn(e)}finally{C=!1,xe(!1),v()}},v=()=>{N&&!O&&!document.hidden&&!ee.current&&(O=window.requestAnimationFrame(We))},We=e=>{if(O=0,!N||document.hidden||!i||ee.current)return;const r=A===null?0:(e-A)/1e3;A=e;const d=Math.min(r||1/60,.1);S&&R&&(oe+=d,c+=d*.045,L=D+.35*(1-Math.cos(oe*.045)));const g=1-Math.exp(-d*13);E.yaw+=(c-E.yaw)*g,E.elevation+=(L-E.elevation)*g,E.zoom+=(b-E.zoom)*g;const y=Math.abs(E.yaw-c)+Math.abs(E.elevation-L)+Math.abs(E.zoom-b)>5e-5;R&&r>0&&(Ee+=Math.min(r,.25)*le,G=r>.047?G+1:0,H=r<.022?H+1:0,G>=7&&(X=Math.max(.38,X*.82),G=0),H>=130&&(X=Math.min(1,X+.08),H=0));const h=Math.max(1,a.clientWidth||window.innerWidth),f=Math.max(1,a.clientHeight||window.innerHeight),o=U==="ultra"?83e5:U==="high"?37e5:R?ue?44e4:22e5:56e5,_=!R||U==="ultra"?2:Math.max(U==="high"?1.5:1,window.devicePixelRatio||1),q=Math.min(_,2,Math.sqrt(o/(h*f)))*(R&&U==="auto"?X:1),de=Math.max(1,Math.round(h*q)),fe=Math.max(1,Math.round(f*q));try{Te(de,fe)}catch(me){console.warn("Black hole render failed:",me);return}S&&T(),ce&&(ce=!1,He()),R||y?v():A=null},Ye=()=>{try{if(i=a.getContext("webgl",{alpha:!1,antialias:!1,depth:!1,stencil:!1,powerPreference:"high-performance"}),!i)return;i.getExtension("OES_standard_derivatives");const e=(h,f)=>{const o=i.createShader(h);if(i.shaderSource(o,f),i.compileShader(o),!i.getShaderParameter(o,i.COMPILE_STATUS)){const _=i.getShaderInfoLog(o);throw i.deleteShader(o),new Error(_||"Shader compile failed")}return o},r=e(i.VERTEX_SHADER,Ve),d=h=>{const f=e(i.FRAGMENT_SHADER,h),o=i.createProgram();if(i.attachShader(o,r),i.attachShader(o,f),i.bindAttribLocation(o,0,"point"),i.linkProgram(o),i.deleteShader(f),!i.getProgramParameter(o,i.LINK_STATUS)){const _=i.getProgramInfoLog(o);throw i.deleteProgram(o),new Error(_||"Program link failed")}return o};I=d(Ze),k=Ge(i,d),i.deleteShader(r),i.useProgram(I),$=i.createBuffer(),i.bindBuffer(i.ARRAY_BUFFER,$),i.bufferData(i.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),i.STATIC_DRAW);const g=i.getAttribLocation(I,"point");i.enableVertexAttribArray(g),i.vertexAttribPointer(g,2,i.FLOAT,!1,0,0),F={},["uResolution","uTime","uYaw","uElevation","uZoom","uDetail","uEncoded"].forEach(h=>{F[h]=i.getUniformLocation(I,h)});const y=i.getExtension("WEBGL_debug_renderer_info");ue=!!y&&/SwiftShader|llvmpipe|software|basic render/i.test(i.getParameter(y.UNMASKED_RENDERER_WEBGL)),N=!0,T(),v()}catch(e){console.warn("Event Horizon renderer failed:",e)}},Q=()=>{S&&(S=!1)},W=e=>{b=J(e,ze,Pe),T(),v()},Z=(e,r)=>{Q();const d=Math.max(220,a.clientWidth||window.innerWidth),g=Math.max(220,a.clientHeight||window.innerHeight);c-=e*4.8/d,L=J(L+r*2.5/g,.035,1.48),T(),v()},Me=()=>{Q(),c=Math.round(E.yaw/(2*Math.PI))*2*Math.PI,L=D,b=1,T(),v()},Re=()=>{R=!R,A=null,G=0,H=0,T(),v()};w.current={zoomIn:()=>W(b*1.18),zoomOut:()=>W(b/1.18),reset:Me,toggleMotion:Re,toggleCruise:()=>{S=!S,oe=Math.acos(J(1-(L-D)/.35,-1,1))/.045,S&&(R=!0,A=null,G=0,H=0),T(),v()},setPreset:e=>{Q(),L={cinema:D,edge:.035,top:1.25}[e]??D,b=1,T(),v()},setExposure:e=>{ne=e,T(),v()},setGlow:e=>{se=e,T(),v()},setSpeed:e=>{le=e,T()},setQuality:e=>{U=e,X=1,A=null,T(),v()},capture4K:()=>{C||!N||(C=!0,ce=!0,xe(!0),re("正在渲染高分辨率画面…"),v())}};const _e=e=>{if(!N)return;e.preventDefault(),e.stopPropagation();const r=e.deltaMode===1?16:e.deltaMode===2?a.clientHeight:1;W(b*Math.exp(J(-e.deltaY*r*.0013,-1,1)))},z=new Map,ye=()=>{const[e,r]=z.values();return Math.max(1,Math.hypot(e.x-r.x,e.y-r.y))},Le=e=>{var r;!N||e.button!==0||(ae(!1),Q(),T(),(r=a.setPointerCapture)==null||r.call(a,e.pointerId),z.set(e.pointerId,{x:e.clientX,y:e.clientY}))},Fe=e=>{const r=z.get(e.pointerId);if(!r)return;const d=z.size===2?ye():0;z.set(e.pointerId,{x:e.clientX,y:e.clientY}),z.size===1?Z(e.clientX-r.x,e.clientY-r.y):z.size===2&&d>0&&W(b*ye()/d)},Y=e=>{z.delete(e.pointerId)},je=e=>{if(e.key==="Escape"){ae(!1);return}if(!(!N||e.ctrlKey||e.altKey||e.metaKey)){switch(e.key){case"ArrowLeft":Z(-14,0);break;case"ArrowRight":Z(14,0);break;case"ArrowUp":Z(0,9);break;case"ArrowDown":Z(0,-9);break;case"+":case"=":W(b*1.1);break;case"-":W(b/1.1);break;case" ":e.repeat||Re();break;case"r":case"R":Me();break;default:return}e.preventDefault()}},Se=()=>{A=null,document.hidden?(window.cancelAnimationFrame(O),O=0):v()},Ne=()=>v();return a.addEventListener("wheel",_e,{passive:!1}),a.addEventListener("pointerdown",Le),a.addEventListener("pointermove",Fe),a.addEventListener("pointerup",Y),a.addEventListener("pointercancel",Y),a.addEventListener("lostpointercapture",Y),window.addEventListener("keydown",je),document.addEventListener("visibilitychange",Se),window.addEventListener("resize",Ne),Ye(),()=>{N=!1,window.cancelAnimationFrame(O),a.removeEventListener("wheel",_e),a.removeEventListener("pointerdown",Le),a.removeEventListener("pointermove",Fe),a.removeEventListener("pointerup",Y),a.removeEventListener("pointercancel",Y),a.removeEventListener("lostpointercapture",Y),window.removeEventListener("keydown",je),document.removeEventListener("visibilitychange",Se),window.removeEventListener("resize",Ne),i&&(k==null||k.dispose(),$&&i.deleteBuffer($),I&&i.deleteProgram(I))}},[]);const Xe=async()=>{var a;try{document.fullscreenElement?await document.exitFullscreen():await((a=V.current)==null?void 0:a.requestFullscreen())}catch(c){console.info("Fullscreen unavailable",c)}},p={inclination:(n==null?void 0:n.inclination)||"盘面仰角",magnification:(n==null?void 0:n.magnification)||"视图倍率",hintDesktop:(n==null?void 0:n.hintDesktop)||"拖动环视 · 滚轮缩放",pause:(n==null?void 0:n.pause)||"暂停",play:(n==null?void 0:n.play)||"播放",zoomOut:(n==null?void 0:n.zoomOut)||"缩小",zoomIn:(n==null?void 0:n.zoomIn)||"放大",reset:(n==null?void 0:n.reset)||"复位视角"};return t.jsxs("div",{ref:V,className:"eh-stage","aria-label":"Event Horizon · 黑洞观测器",children:[t.jsx("canvas",{ref:we,className:"eh-surface",tabIndex:0}),t.jsx("div",{className:"eh-vignette","aria-hidden":"true"}),t.jsxs("header",{className:"eh-header",children:[t.jsxs("div",{children:[t.jsxs("div",{className:"eh-eyebrow",children:[t.jsxs("svg",{className:"eh-sigil",viewBox:"0 0 28 20",fill:"none",stroke:"currentColor","aria-hidden":"true",children:[t.jsx("circle",{cx:"14",cy:"10",r:"6.4"}),t.jsx("ellipse",{cx:"14",cy:"10",rx:"13",ry:"2.3",transform:"rotate(-17 14 10)"})]}),"黑洞观测器"]}),t.jsx("h1",{className:"eh-title",lang:"en",children:"Event Horizon"})]}),t.jsxs("div",{className:"eh-header-actions",children:[t.jsx("button",{type:"button",className:"eh-circle-btn",title:"自动环游","aria-label":"自动环游","aria-pressed":m.cruise,onClick:()=>{var a;return(a=w.current)==null?void 0:a.toggleCruise()},children:t.jsxs("svg",{viewBox:"0 0 24 24",children:[t.jsx("ellipse",{cx:"12",cy:"12",rx:"10",ry:"5",transform:"rotate(-35 12 12)"}),t.jsx("circle",{cx:"12",cy:"12",r:"3"}),t.jsx("path",{d:"m20 4 1 4-4-1"})]})}),t.jsx("button",{type:"button",className:"eh-circle-btn",title:"观测设置","aria-label":"观测设置","aria-expanded":te,"aria-pressed":te,onClick:()=>ae(a=>!a),children:t.jsx("svg",{viewBox:"0 0 24 24",children:t.jsx("path",{d:"M5 4v16m7-16v16m7-16v16M2 8h6m1 8h6m1-10h6"})})}),Ie&&t.jsx("button",{type:"button",className:"eh-circle-btn",title:ie?"退出全屏":"全屏查看","aria-label":ie?"退出全屏":"全屏查看",onClick:Xe,children:t.jsx("svg",{viewBox:"0 0 24 24",children:t.jsx("path",{d:ie?"M9 3v6H3m12-6v6h6M3 15h6v6m6 0v-6h6":"M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5"})})})]})]}),te&&t.jsxs("section",{className:"eh-settings","aria-label":"观测设置",children:[t.jsx("h2",{children:"观测设置"}),t.jsxs("div",{className:"eh-presets",role:"group","aria-label":"视角预设",children:[t.jsx("button",{type:"button",onClick:()=>{var a;return(a=w.current)==null?void 0:a.setPreset("cinema")},children:"经典视角"}),t.jsx("button",{type:"button",onClick:()=>{var a;return(a=w.current)==null?void 0:a.setPreset("edge")},children:"掠过盘面"}),t.jsx("button",{type:"button",onClick:()=>{var a;return(a=w.current)==null?void 0:a.setPreset("top")},children:"俯瞰吸积盘"})]}),t.jsxs("label",{className:"eh-setting",children:["曝光",t.jsxs("output",{children:[(m.exposure>=0?"+":"")+m.exposure.toFixed(1)," EV"]}),t.jsx("input",{type:"range",min:"-1.5",max:"1.5",step:"0.05",value:m.exposure,onChange:a=>{var c;return(c=w.current)==null?void 0:c.setExposure(Number(a.target.value))}})]}),t.jsxs("label",{className:"eh-setting",children:["镜头辉光",t.jsxs("output",{children:[Math.round(m.glow*100),"%"]}),t.jsx("input",{type:"range",min:"0",max:"1.5",step:"0.05",value:m.glow,onChange:a=>{var c;return(c=w.current)==null?void 0:c.setGlow(Number(a.target.value))}})]}),t.jsxs("label",{className:"eh-setting",children:["流动速度",t.jsxs("output",{children:[m.speed.toFixed(1),"×"]}),t.jsx("input",{type:"range",min:"0.1",max:"3",step:"0.1",value:m.speed,onChange:a=>{var c;return(c=w.current)==null?void 0:c.setSpeed(Number(a.target.value))}})]}),t.jsxs("label",{className:"eh-setting",children:["画质",t.jsxs("select",{value:m.quality,onChange:a=>{var c;return(c=w.current)==null?void 0:c.setQuality(a.target.value)},children:[t.jsx("option",{value:"auto",children:"自动适应"}),t.jsx("option",{value:"high",children:"高精度"}),t.jsx("option",{value:"ultra",children:"极致细节"})]})]}),t.jsxs("button",{type:"button",className:"eh-capture-btn",disabled:Be,onClick:()=>{var a;return(a=w.current)==null?void 0:a.capture4K()},children:[t.jsxs("svg",{viewBox:"0 0 24 24",children:[t.jsx("path",{d:"M4 7h4l2-3h4l2 3h4v13H4z"}),t.jsx("circle",{cx:"12",cy:"13",r:"4"})]}),"保存 4K 画面"]}),be&&t.jsx("p",{className:"eh-capture-status",children:be})]}),t.jsxs("div",{className:"eh-hud","aria-hidden":"false",children:[t.jsxs("div",{className:"eh-status",children:[t.jsxs("div",{className:"eh-metric",children:[t.jsx("span",{className:"eh-metric__label",children:p.inclination}),t.jsxs("span",{className:"eh-metric__value",children:[m.angleDeg,"°"]})]}),t.jsxs("div",{className:"eh-metric",children:[t.jsx("span",{className:"eh-metric__label",children:p.magnification}),t.jsxs("span",{className:"eh-metric__value",children:[m.mag,"×"]})]})]}),t.jsxs("div",{className:"eh-tools",children:[t.jsx("span",{className:"eh-hint",children:p.hintDesktop}),t.jsxs("div",{className:"eh-toolbar",role:"group","aria-label":"Event Horizon Controls",children:[t.jsxs("button",{type:"button",className:"eh-btn eh-btn--motion",onClick:()=>{var a;return(a=w.current)==null?void 0:a.toggleMotion()},"aria-label":m.animated?p.pause:p.play,title:m.animated?p.pause:p.play,children:[t.jsx("svg",{viewBox:"0 0 16 16","aria-hidden":"true",children:m.animated?t.jsx("path",{d:"M5 3v10M11 3v10",strokeWidth:"2.2"}):t.jsx("path",{d:"M4.5 2.5l8 5.5-8 5.5z",strokeWidth:"1.6"})}),t.jsx("span",{children:m.animated?p.pause:p.play})]}),t.jsx("span",{className:"eh-divider"}),t.jsx("button",{type:"button",className:"eh-btn",disabled:m.atMinZoom,onClick:()=>{var a;return(a=w.current)==null?void 0:a.zoomOut()},"aria-label":p.zoomOut,title:p.zoomOut,children:t.jsx("svg",{viewBox:"0 0 24 24","aria-hidden":"true",children:t.jsx("path",{d:"M5 12h14"})})}),t.jsx("button",{type:"button",className:"eh-btn",disabled:m.atMaxZoom,onClick:()=>{var a;return(a=w.current)==null?void 0:a.zoomIn()},"aria-label":p.zoomIn,title:p.zoomIn,children:t.jsx("svg",{viewBox:"0 0 24 24","aria-hidden":"true",children:t.jsx("path",{d:"M5 12h14m-7-7v14"})})}),t.jsx("span",{className:"eh-divider"}),t.jsx("button",{type:"button",className:"eh-btn",onClick:()=>{var a;return(a=w.current)==null?void 0:a.reset()},"aria-label":p.reset,title:p.reset,children:t.jsx("svg",{viewBox:"0 0 24 24","aria-hidden":"true",children:t.jsx("path",{d:"M4.5 10a7.5 7.5 0 1 1 .6 6M4.5 4.5V10H10"})})})]})]})]})]})}export{it as default};
