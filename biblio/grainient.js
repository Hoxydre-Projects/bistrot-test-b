import{m as Ke}from"./commun-GXI5Y7BK.js";import{c as ne,e as O}from"./commun-URRXLMAL.js";import{m as X}from"./commun-642U7NGE.js";import"./commun-3I6VS67R.js";Ke();var Re=`.grainient-container {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.grainient-canvas {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
}
`;var Me=8,Y=24,re=4,Ae=1.3,Qe=.06,Fe=2.6,Ze=1.6,Le=["#120f17","#2a0f0a","#9a3412","#f97316","#fed7aa"],je={linear:0,radial:1},ie=.2,et=`#version 300 es
out vec2 vUv;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  vUv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`,tt=`#version 300 es
precision highp float;
precision highp int;
uniform float uAspect;
uniform float uTime;
uniform vec3 uRamp[8];
uniform int uCount;
uniform int uType;
uniform vec2 uDir;
uniform float uExtent;
uniform float uBands;
uniform float uSoftness;
uniform float uFlow;
uniform float uScale;
uniform float uSilk;
uniform vec4 uStir[24];
uniform float uStirWeight[24];
uniform vec4 uTwirl[4];
uniform vec2 uSeed;
uniform float uContrast;
uniform float uSaturation;
uniform float uSettle;
uniform float uReveal;
in vec2 vUv;
out vec4 outColor;

vec2 hash2(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.103, 0.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.xx + q.yz) * q.zy) * 2.0 - 1.0;
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = dot(hash2(i), f);
  float b = dot(hash2(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0));
  float c = dot(hash2(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0));
  float d = dot(hash2(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0));
  return 0.5 + 0.5 * mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

vec2 drift(vec2 p, float t) {
  vec2 w1 = vec2(
    noise(p * 0.85 + vec2(t * 0.11, t * 0.07)),
    noise(p * 0.85 + vec2(4.1, 1.7) - vec2(t * 0.08, t * 0.12))
  );
  vec2 w2 = vec2(
    noise(p * 1.55 + w1 * 1.8 + vec2(1.3, 7.1) + t * 0.05),
    noise(p * 1.55 + w1 * 1.8 + vec2(6.4, 2.2) - t * 0.06)
  );
  return (w1 - 0.5) * 1.1 + (w2 - 0.5) * 0.55;
}

vec2 warp(vec2 p) {
  vec2 q = p / uScale;
  if (uType == 1) {
    float turn = uTime * 0.35;
    q = mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * q;
  } else {
    q += vec2(-uDir.y, uDir.x) * uTime * 0.45;
  }
  return p + drift(q + uSeed, uTime) * uFlow * uScale * uSettle;
}

float coord(vec2 p) {
  vec2 w = warp(p);
  return uType == 1 ? 1.0 - length(w) * 1.1 : dot(w, uDir) / uExtent + 0.5;
}

vec3 labToRgb(vec3 lab) {
  float l = lab.x + 0.3963377774 * lab.y + 0.2158037573 * lab.z;
  float m = lab.x - 0.1055613458 * lab.y - 0.0638541728 * lab.z;
  float s = lab.x - 0.0894841775 * lab.y - 1.2914855480 * lab.z;
  l = l * l * l;
  m = m * m * m;
  s = s * s * s;
  return vec3(
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
  );
}

vec3 encode(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}

void main() {
  vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
  for (int i = 0; i < 24; i++) {
    float w = uStirWeight[i];
    if (w <= 0.0) continue;
    vec2 d = p - uStir[i].xy;
    p -= uStir[i].zw * w * exp(-dot(d, d) / 0.045);
  }
  for (int i = 0; i < 4; i++) {
    float angle = uTwirl[i].z;
    if (angle == 0.0) continue;
    vec2 d = p - uTwirl[i].xy;
    float a = angle * exp(-dot(d, d) / (uTwirl[i].w * uTwirl[i].w));
    float c = cos(a);
    float s = sin(a);
    p = uTwirl[i].xy + mat2(c, -s, s, c) * d;
  }
  float raw = coord(p);
  float s = raw;
  if (uBands > 1.0) {
    s *= uBands;
    float cycle = floor(s);
    s = fract(s);
    if (mod(cycle, 2.0) > 0.5) s = 1.0 - s;
  }
  s = clamp(s, 0.0, 1.0);
  float scaled = s * float(uCount - 1);
  int index = int(min(floor(scaled), float(uCount - 2)));
  float f = scaled - float(index);
  float edge = max(uSoftness * 0.5, fwidth(scaled) * 0.75);
  float shaped = smoothstep(0.5 - edge, 0.5 + edge, f);
  vec3 from = uRamp[0];
  vec3 to = uRamp[1];
  for (int i = 0; i < 7; i++) {
    if (i == index) {
      from = uRamp[i];
      to = uRamp[i + 1];
    }
  }
  vec3 lab = mix(from, to, shaped);
  if (uSilk > 0.0) {
    vec2 grad = vec2(coord(p + vec2(0.004, 0.0)) - raw, coord(p + vec2(0.0, 0.004)) - raw) / 0.004;
    vec2 slope = grad * sin(3.14159265 * clamp(raw, 0.0, 1.0) * uBands) * uSilk * 4.0;
    vec3 normal = normalize(vec3(-slope, 1.0));
    vec3 light = normalize(vec3(-uDir.y, uDir.x, 1.2));
    float diffuse = dot(normal, light) - light.z;
    lab = uRamp[0] + (lab - uRamp[0]) * (1.0 + (diffuse * 0.35 + max(diffuse, 0.0) * diffuse * 0.6) * uSilk);
  }
  lab = mix(uRamp[0], lab, smoothstep(0.0, 1.0, uReveal * 1.5 - length(vUv - 0.5) * 0.6));
  lab.x = (lab.x - 0.55) * uContrast + 0.55;
  lab.yz *= uSaturation;
  outColor = vec4(encode(labToRgb(lab)), 1.0);
}`,nt=`#version 300 es
precision highp float;
uniform sampler2D uField;
uniform float uGrain;
uniform float uGrainSize;
uniform float uFrame;
in vec2 vUv;
out vec4 outColor;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float clump(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

void main() {
  vec3 color = texture(uField, vUv).rgb;
  vec2 pixel = gl_FragCoord.xy + uFrame * vec2(17.0, 59.0);
  float fine = hash(pixel) + hash(pixel + 7.13) - 1.0;
  float coarse = (clump(pixel / max(uGrainSize, 1.0)) - 0.5) * 2.0;
  float grain = mix(fine, coarse, clamp(uGrainSize - 1.0, 0.0, 1.0) * 0.8);
  float luma = dot(color, vec3(0.2126, 0.7152, 0.0722));
  color += grain * uGrain * (0.45 + 2.2 * luma * (1.0 - luma));
  outColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}`,b=(n,w,h)=>Math.min(h,Math.max(w,n)),oe=n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4,rt=([n,w,h])=>{let l=oe(n),f=oe(w),y=oe(h),M=Math.cbrt(.4122214708*l+.5363325363*f+.0514459929*y),E=Math.cbrt(.2119034982*l+.6806995451*f+.1073969566*y),T=Math.cbrt(.0883024619*l+.2817188376*f+.6299787005*y);return[.2104542553*M+.793617785*E-.0040720468*T,1.9779984951*M-2.428592205*E+.4505937099*T,.0259040371*M+.7827717662*E-.808675766*T]},_e=(n,w,h)=>{let l=n.createShader(w);return l?(n.shaderSource(l,h),n.compileShader(l),n.getShaderParameter(l,n.COMPILE_STATUS)?l:(n.deleteShader(l),null)):null},Pe=(n,w)=>{let h=_e(n,n.VERTEX_SHADER,et),l=_e(n,n.FRAGMENT_SHADER,w),f=n.createProgram();if(!h||!l||!f)return null;if(n.attachShader(f,h),n.attachShader(f,l),n.linkProgram(f),n.deleteShader(h),n.deleteShader(l),!n.getProgramParameter(f,n.LINK_STATUS))return n.deleteProgram(f),null;let y={},M=n.getProgramParameter(f,n.ACTIVE_UNIFORMS);for(let E=0;E<M;E++){let T=n.getActiveUniform(f,E);if(!T)continue;let B=T.name.replace(/\[0\]$/,"");y[B]=n.getUniformLocation(f,B)}return{program:f,uniforms:y}},it=({colors:n=Le,type:w="linear",angle:h=55,bands:l=1,speed:f=1,flow:y=.8,scale:M=1,softness:E=1,silk:T=.35,grainAmount:B=.08,grainSize:Ue=1.2,grainAnimated:De=!0,contrast:Ie=1,saturation:Ge=1,variation:ze=0,interactive:ke=!0,stir:qe=1,clickSwirl:Xe=!0,intro:Oe=!0,lightMode:Be=!1,dpr:We,className:ae="",style:Ne,...He})=>{let se=O(null),ce=O(null),K=O(null),W=(Array.isArray(n)&&n.length?n:Le).slice(0,Me),ue={colors:W.length>1?W:[W[0],W[0]],type:je[w]??0,angle:h,bands:b(l,1,8),speed:Math.max(0,f),flow:b(y,0,3),scale:b(M,.25,3),softness:b(E,0,1),silk:b(T,0,1),grainAmount:b(B,0,.5),grainSize:b(Ue,.5,4),grainAnimated:De,contrast:b(Ie,.2,2),saturation:b(Ge,0,2),variation:Math.max(0,ze),interactive:ke,stir:b(qe,0,2),clickSwirl:Xe,intro:Oe,lightMode:Be,dpr:We},S=O(ue);return S.current=ue,ne(()=>{let L=se.current,v=ce.current,e=v?.getContext("webgl2",{alpha:!1,antialias:!1,depth:!1,stencil:!1});if(!L||!v||!e)return;let N=Pe(e,tt),H=Pe(e,nt);if(!N||!H)return;let c=N.uniforms,V=H.uniforms,le=e.createVertexArray(),G=e.createTexture();e.bindTexture(e.TEXTURE_2D,G),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE);let J=e.createFramebuffer(),_={width:0,height:0},P=document.createElement("canvas").getContext("2d",{willReadFrequently:!0}),fe=new Map,Ve=t=>{let i=String(t),o=fe.get(i);if(o)return o;let s=[0,0,0];if(P){P.clearRect(0,0,1,1),P.fillStyle="#000000",P.fillStyle=i,P.fillRect(0,0,1,1);let[p,F,x]=P.getImageData(0,0,1,1).data;s=[p/255,F/255,x/255]}return fe.set(i,s),s},C=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1,m={width:1,height:1,ratio:1},Q=new Float32Array(Me*3),me=new Float32Array(Y*4),Z=new Float32Array(Y),j=new Float32Array(re*4),d=[],g=[],r={x:.5,y:.5,sx:.5,sy:.5,vx:0,inside:!1,fresh:!0},de="",he=0,R=S.current.intro&&!C?0:1,ee=0,te=0,z=0,U=0,A=!0,$e=()=>{let t=S.current,i=`${t.colors.join(",")}|${t.lightMode}`;if(i===de)return;de=i;let o=t.colors.map(s=>rt(Ve(s)));if(!t.lightMode)o.forEach((s,p)=>Q.set(s,p*3));else{let s=o.map(([F])=>Math.abs(F-o[0][0])<.1),p=o.filter((F,x)=>!s[x]).reverse();o.forEach((F,x)=>{let[k,I,a]=s[x]?[1,0,0]:p.shift();Q.set([k+(1-k)*ie,I*(1-ie),a*(1-ie)],x*3)})}},ve=()=>{let t=S.current,i=m.width/m.height;$e(),e.bindVertexArray(le),e.disable(e.BLEND),e.bindFramebuffer(e.FRAMEBUFFER,J),e.viewport(0,0,_.width,_.height),e.useProgram(N.program),e.uniform1f(c.uAspect,i),e.uniform1f(c.uTime,he),e.uniform3fv(c.uRamp,Q),e.uniform1i(c.uCount,t.colors.length);let o=t.angle*Math.PI/180;e.uniform1i(c.uType,t.type),e.uniform2f(c.uDir,Math.sin(o),Math.cos(o)),e.uniform1f(c.uExtent,i*Math.abs(Math.sin(o))+Math.abs(Math.cos(o))),e.uniform1f(c.uBands,t.bands),e.uniform1f(c.uSoftness,t.softness),e.uniform1f(c.uFlow,t.flow),e.uniform1f(c.uScale,t.scale),e.uniform1f(c.uSilk,t.silk),e.uniform4fv(c.uStir,me),e.uniform1fv(c.uStirWeight,Z),e.uniform4fv(c.uTwirl,j),e.uniform2f(c.uSeed,t.variation*3.17,t.variation*1.91),e.uniform1f(c.uContrast,t.contrast),e.uniform1f(c.uSaturation,t.saturation),e.uniform1f(c.uSettle,R*R*(3-2*R)),e.uniform1f(c.uReveal,R),e.drawArrays(e.TRIANGLES,0,3),e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,v.width,v.height),e.useProgram(H.program),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,G),e.uniform1i(V.uField,0),e.uniform1f(V.uGrain,t.grainAmount),e.uniform1f(V.uGrainSize,t.grainSize*m.ratio),e.uniform1f(V.uFrame,ee),e.drawArrays(e.TRIANGLES,0,3)},pe=()=>{let t=S.current;m.width=Math.max(1,L.clientWidth),m.height=Math.max(1,L.clientHeight),m.ratio=Math.min(t.dpr||window.devicePixelRatio||1,2);let i=Math.max(1,Math.round(m.width*m.ratio));v.width!==i&&(v.width=i);let o=Math.max(1,Math.round(m.height*m.ratio));v.height!==o&&(v.height=o);let s=Math.max(1,Math.round(v.width/2)),p=Math.max(1,Math.round(v.height/2));(s!==_.width||p!==_.height)&&(_.width=s,_.height=p,e.bindTexture(e.TEXTURE_2D,G),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,s,p,0,e.RGBA,e.UNSIGNED_BYTE,null),e.bindFramebuffer(e.FRAMEBUFFER,J),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,G,0),e.bindFramebuffer(e.FRAMEBUFFER,null)),ve(),D()},Ye=(t,i)=>{let o=S.current,s=1-Math.exp(-t/.06),p=r.sx,F=r.sy;r.sx+=(r.x-r.sx)*s,r.sy+=(r.y-r.sy)*s;let x=(r.sx-p)/t*i,k=(r.sy-F)/t;r.vx=x;let I=d[0];if(d.forEach(a=>{a.done&&(a.age+=t)}),o.interactive&&r.inside&&Math.hypot(x,k)>.02&&!C){(!I||I.done)&&(d.unshift({x:0,y:0,vx:0,vy:0,age:0,grow:0,done:!1}),d.length>Y&&d.pop());let a=d[0];a.x=(r.sx-.5)*i,a.y=r.sy-.5,a.vx=x,a.vy=k,a.grow=Math.min(1,a.grow+t/Qe),a.done=a.grow>=1}else I&&(I.done=!0);for(;d.length&&d[d.length-1].age>Ae;)d.pop();for(let a=0;a<Y;a++){let u=d[a];if(!u){Z[a]=0;continue}let q=1-u.age/Ae,$=Math.min(1,2.2/Math.max(Math.hypot(u.vx,u.vy),.001));me.set([u.x,u.y,u.vx*$,u.vy*$],a*4),Z[a]=q*q*u.grow*o.stir*.05}for(g.forEach(a=>{a.age+=t});g.length&&g[g.length-1].age>Fe;)g.pop();for(let a=0;a<re;a++){let u=g[a];if(!u){j[a*4+2]=0;continue}let q=u.age/Fe,$=Math.min(1,u.age/.18)*(1-q)*(1-q);j.set([u.x,u.y,u.direction*2.4*$,.16+.1*Math.min(1,u.age/.5)],a*4)}},be=t=>{if(z=0,!A||document.hidden)return;let i=S.current,o=U?b((t-U)/1e3,.001,.05):1/60;U=t,C||(he+=o*i.speed*.16),R<1&&(R=Math.min(1,R+o/Ze)),te+=o,i.grainAnimated&&!C&&te>1/24&&(te=0,ee=(ee+1)%97),Ye(o,m.width/m.height),ve(),!C&&(i.speed>0||i.grainAnimated)||R<1||d.length>0||g.length>0?z=requestAnimationFrame(be):U=0};function D(){!z&&A&&!document.hidden&&(z=requestAnimationFrame(be))}let ge=t=>{let i=L.getBoundingClientRect(),o=(t.clientX-i.left)/Math.max(1,i.width),s=1-(t.clientY-i.top)/Math.max(1,i.height);r.inside=o>=0&&o<=1&&s>=0&&s<=1,r.x=o,r.y=s,(r.fresh||!r.inside)&&(r.sx=o,r.sy=s,r.fresh=!1)},xe=t=>{!A||document.hidden||(ge(t),(r.inside||d.length)&&D())},we=t=>{if(!A||document.hidden)return;ge(t);let i=S.current;!r.inside||!i.clickSwirl||C||(g.unshift({x:(r.x-.5)*(m.width/m.height),y:r.y-.5,age:0,direction:r.vx<0?1:-1}),g.length>re&&g.pop(),D())},Ee=()=>{r.inside=!1},ye=()=>{U=0,D()},Te=new ResizeObserver(pe);Te.observe(L);let Se=new IntersectionObserver(t=>{A=t.some(i=>i.isIntersecting),A||(r.inside=!1),A&&(U=0,D())});return Se.observe(L),window.addEventListener("pointermove",xe,{passive:!0}),window.addEventListener("pointerdown",we,{passive:!0}),document.documentElement.addEventListener("pointerleave",Ee),document.addEventListener("visibilitychange",ye),pe(),K.current=D,()=>{cancelAnimationFrame(z),K.current=null,Te.disconnect(),Se.disconnect(),window.removeEventListener("pointermove",xe),window.removeEventListener("pointerdown",we),document.documentElement.removeEventListener("pointerleave",Ee),document.removeEventListener("visibilitychange",ye),e.deleteTexture(G),e.deleteFramebuffer(J),e.deleteVertexArray(le),e.deleteProgram(N.program),e.deleteProgram(H.program),v.isConnected||e.getExtension("WEBGL_lose_context")?.loseContext()}},[]),ne(()=>{K.current?.()}),X("div",{ref:se,className:`grainient-container${ae?` ${ae}`:""}`,style:Ne,...He,children:X("canvas",{ref:ce,className:"grainient-canvas","aria-hidden":"true"})})},Ce=it;var ft={famille:"fond",css:Re,vue:n=>X(Ce,{colors:[n.base,n.nuance,n.base],grainAmount:.05,speed:.6,contrast:1,lightMode:n.clair})};export{ft as default};
