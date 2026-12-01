export const bgFluidVertex = /* glsl */ `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`

export const bgFluidFragment = /* glsl */ `
precision highp float;

varying vec2 vUv;

uniform sampler2D uPrevTex;
uniform vec2 uTexel;
uniform float uAspect;
uniform vec2 uMouse;
uniform vec2 uPrevMouse;
uniform vec2 uMouseVel;
uniform float uBrushActive;
uniform float uScrollVel;
uniform vec3 uRipple;
uniform float uTime;
uniform float uRadius;
uniform float uDecay;
uniform float uStrength;
uniform float uDt;

const float ZERO8 = 128.0 / 255.0;

float segDistSq(vec2 p, vec2 a, vec2 b, float aspect) {
  vec2 pa = vec2((p.x - a.x) * aspect, p.y - a.y);
  vec2 ba = vec2((b.x - a.x) * aspect, b.y - a.y);
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
  vec2 d = pa - ba * h;
  return dot(d, d);
}

vec2 decodeVel(vec2 rg) {
  return (rg - ZERO8) * 2.0;
}

void main() {
  vec4 center = texture2D(uPrevTex, vUv);
  vec2 selfVel = decodeVel(center.rg);

  vec2 advUv = clamp(vUv - selfVel * uTexel * 3.0 * uDt, 0.0, 1.0);

  vec4 sC = texture2D(uPrevTex, advUv);
  vec4 sL = texture2D(uPrevTex, advUv - vec2(uTexel.x, 0.0));
  vec4 sR = texture2D(uPrevTex, advUv + vec2(uTexel.x, 0.0));
  vec4 sD = texture2D(uPrevTex, advUv - vec2(0.0, uTexel.y));
  vec4 sU = texture2D(uPrevTex, advUv + vec2(0.0, uTexel.y));
  vec4 sLD = texture2D(uPrevTex, advUv + vec2(-uTexel.x, -uTexel.y));
  vec4 sRD = texture2D(uPrevTex, advUv + vec2(uTexel.x, -uTexel.y));
  vec4 sLU = texture2D(uPrevTex, advUv + vec2(-uTexel.x, uTexel.y));
  vec4 sRU = texture2D(uPrevTex, advUv + vec2(uTexel.x, uTexel.y));

  vec4 ring4 = (sL + sR + sD + sU) * 0.25;
  vec4 ring8 = (sL + sR + sD + sU + sLD + sRD + sLU + sRU) * 0.125;

  vec2 vel = decodeVel(mix(sC.rg, ring4.rg, 0.28));
  float energy = mix(sC.b, ring4.b, 0.30);
  float wave = mix(sC.a, ring8.a, 0.54);

  float decay = pow(clamp(uDecay, 0.8, 0.999), uDt);
  vel *= decay;
  float vLen = length(vel);
  if (vLen > 1e-5) {
    vel *= max(0.0, vLen - (1.1 / 255.0) * uDt) / vLen;
  } else {
    vel = vec2(0.0);
  }

  energy = max(0.0, energy * decay - (0.7 / 255.0) * uDt);
  float waveDecay = pow(clamp(uDecay * 0.986, 0.78, 0.998), uDt);
  wave = max(0.0, wave * waveDecay - (0.55 / 255.0) * uDt);

  // Continuous line-segment brush
  float d2 = segDistSq(vUv, uPrevMouse, uMouse, uAspect);
  float r = max(uRadius, 0.008);
  float brush = exp(-d2 / (r * r)) * uBrushActive;

  float mouseSpeed = length(uMouseVel);
  vel += uMouseVel * (uStrength * 1.5) * brush;

  vec2 fromMouse = vec2((vUv.x - uMouse.x) * uAspect, vUv.y - uMouse.y);
  float fLen = length(fromMouse);
  if (fLen > 1e-4) {
    vel += (fromMouse / fLen) * brush * min(mouseSpeed * 0.65 + 0.08, 0.38) * uStrength;
  }

  float brushEnergy = brush * clamp(mouseSpeed * 2.2 + 0.32, 0.0, 1.0) * uStrength;
  energy = max(energy, clamp(brushEnergy, 0.0, 1.0));
  wave = max(wave, brush * 0.92 * clamp(mouseSpeed * 1.8 + 0.35, 0.0, 1.0) * uStrength);

  // Click shockwave ring injection into fluid field
  float age = uTime - uRipple.z;
  if (uRipple.z > 0.0 && age >= 0.0 && age < 1.35) {
    vec2 rdVec = vec2((vUv.x - uRipple.x) * uAspect, vUv.y - uRipple.y);
    float rd = length(rdVec);
    float ringR = age * 0.55;
    float ring = exp(-pow((rd - ringR) / 0.042, 2.0));
    float fade = 1.0 - age / 1.35;
    if (rd > 1e-4) {
      vel += (rdVec / rd) * ring * fade * 0.45 * uStrength;
    }
    energy = max(energy, ring * fade * 0.85);
    wave = max(wave, ring * fade);
  }

  // Lenis scroll inertial drift
  float scrollMag = abs(uScrollVel);
  if (scrollMag > 0.002) {
    float band = 0.4 + 0.6 * sin(vUv.x * 3.14159265);
    float edgeMask = sin(vUv.y * 3.14159265);
    float scrollInject = scrollMag * uStrength * 0.085 * band * edgeMask * uDt;
    vel.y -= uScrollVel * uStrength * 0.055 * band * uDt;
    energy = clamp(energy + scrollInject * 0.45, 0.0, 1.0);
    wave = clamp(wave + scrollInject * 0.55, 0.0, 1.0);
  }

  vel = clamp(vel, vec2(-1.0), vec2(1.0));
  vec2 encodedVel = clamp(vel * 0.5 + ZERO8, 0.0, 1.0);

  gl_FragColor = vec4(encodedVel, clamp(energy, 0.0, 1.0), clamp(wave, 0.0, 1.0));
}
`

export const bgVertex = /* glsl */ `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.999, 1.0);
}
`

export const bgFragment = /* glsl */ `
precision highp float;

varying vec2 vUv;

uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;
uniform float u_mouseStrength;
uniform float u_scroll;
uniform float u_scrollY;
uniform vec3 u_ripple;
uniform sampler2D uFluidTex;
uniform vec2 uFluidTexel;
uniform float uGridSize;
uniform float uGridRadius;

const float ZERO8 = 128.0 / 255.0;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

const mat2 rotM = mat2(0.80, -0.60, 0.60, 0.80);

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = rotM * p * 2.02 + vec2(17.1, 31.7);
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = vUv;
  float aspect = u_res.x / max(u_res.y, 1.0);

  // Sample real-time FBO fluid field + height gradient
  vec4 fC = texture2D(uFluidTex, uv);
  vec4 fR = texture2D(uFluidTex, uv + vec2(uFluidTexel.x, 0.0));
  vec4 fU = texture2D(uFluidTex, uv + vec2(0.0, uFluidTexel.y));
  vec2 fluidVel = (fC.rg - ZERO8) * 2.0;
  float fluidEnergy = fC.b;
  float fluidWave = fC.a;
  vec2 fluidGrad = vec2(fR.b - fC.b, fU.b - fC.b);

  // Fluid-advected aurora coordinate space
  vec2 p = uv * vec2(aspect, 1.0) * 1.45 + vec2(0.0, u_scroll * 1.35);
  p -= fluidVel * 0.42 + fluidGrad * 1.15;

  vec2 diff = (uv - u_mouse) * vec2(aspect, 1.0);
  float d = length(diff);
  p += diff * 0.45 * exp(-d * d * 8.0) * u_mouseStrength;

  float t = u_time;
  vec2 q = vec2(
    fbm(p + vec2(0.0, 0.0) + t * 0.045),
    fbm(p + vec2(5.2, 1.3) - t * 0.035)
  );
  vec2 r = vec2(
    fbm(p + 3.4 * q + vec2(1.7, 9.2) + t * 0.065),
    fbm(p + 3.4 * q + vec2(8.3, 2.8) + t * 0.052)
  );
  float f = fbm(p + 2.85 * r + fluidVel * 0.35);

  // Rich glacial cyan-blue palette (stays lush & dimensional at every scroll depth)
  vec3 cBase = vec3(0.922, 0.949, 0.988);   // #EBF2FC soft ice slate
  vec3 cSky  = vec3(0.220, 0.741, 0.973);   // #38BDF8 luminous sky blue
  vec3 cCyan = vec3(0.024, 0.714, 0.831);   // #06B6D4 vivid studio cyan
  vec3 cMist = vec3(0.600, 0.902, 0.933);   // #99E6EE glacial mist
  vec3 cWarm = vec3(0.961, 0.851, 0.722);   // #F5D9B8 champagne silk highlight

  float bandA = smoothstep(0.18, 0.82, f);
  float bandB = smoothstep(0.22, 1.05, length(q));
  float bandC = smoothstep(0.46, 0.92, r.x) * smoothstep(0.32, 0.84, f);

  vec3 col = mix(cBase, cSky, bandA * 0.32);
  col = mix(col, cMist, bandB * 0.56);
  col = mix(col, cCyan, smoothstep(0.34, 0.86, f * 0.65 + q.y * 0.42) * 0.36);
  col = mix(col, cWarm, bandC * 0.24);

  // Silk topographic contour shimmer lines
  float band = abs(fract(f * 10.0 + fluidWave * 0.45) - 0.5);
  float lines = smoothstep(0.028, 0.0, band);
  col = mix(col, mix(cMist, vec3(1.0), 0.55), lines * (0.09 + fluidEnergy * 0.22));

  // Cursor spotlight & fluid wake glow
  float mouseGlow = exp(-d * d * 12.0) * u_mouseStrength;
  float wakeGlow = clamp(fluidEnergy * 0.9 + fluidWave * 0.45, 0.0, 1.0);
  col += mix(cSky, vec3(1.0), 0.45) * mouseGlow * 0.14;
  col = mix(col, mix(cCyan, vec3(1.0), 0.65), wakeGlow * 0.22);

  // Elastic cursor & wake architectural dot-matrix
  vec2 px = vec2(uv.x * u_res.x, (1.0 - uv.y) * u_res.y);
  vec2 mousePx = vec2(u_mouse.x * u_res.x, (1.0 - u_mouse.y) * u_res.y);
  float distPx = length(px - mousePx);
  float cursorField = u_mouseStrength * smoothstep(uGridRadius, 0.0, distPx);
  float matrixField = clamp(max(cursorField, wakeGlow * 0.92), 0.0, 1.0);

  if (matrixField > 0.005) {
    vec2 warpedPx = px - fluidVel * 22.0 + vec2(0.0, u_scrollY * 0.32);
    vec2 cell = mod(warpedPx, uGridSize) - uGridSize * 0.5;
    float dotR = 1.05 + matrixField * 1.15;
    float dotMask = 1.0 - smoothstep(dotR - 0.8, dotR + 0.8, length(cell));
    vec3 dotColor = mix(vec3(0.04, 0.08, 0.16), cCyan, 0.78);
    col = mix(col, dotColor, dotMask * matrixField * 0.52);
  }

  // Click shockwave ring
  float age = u_time - u_ripple.z;
  if (u_ripple.z > 0.0 && age >= 0.0 && age < 1.6) {
    float rd = distance(uv * vec2(aspect, 1.0), u_ripple.xy * vec2(aspect, 1.0));
    float radius = age * 0.6;
    float ring = smoothstep(0.024, 0.0, abs(rd - radius));
    float fade = 1.0 - age / 1.6;
    col = mix(col, mix(cCyan, vec3(1.0), 0.4), ring * fade * fade * 0.42);
  }

  // Soft peripheral vignette
  vec2 vc = uv - 0.5;
  col *= 1.0 - dot(vc, vc) * 0.05;

  gl_FragColor = vec4(col, 1.0);
}
`

export const silkTerrainVertex = /* glsl */ `
varying vec2 vUv;
varying float vElev;
varying float vFluid;
varying vec3 vNormalView;
varying vec3 vPosView;

uniform float uTime;
uniform float uScroll;
uniform float uWaveStrength;
uniform vec2 uMouse;
uniform float uMouseStrength;
uniform sampler2D uFluidTex;

void main() {
  vUv = uv;
  vec3 pos = position;

  // Map plane UV to viewport screen UV for fluid sampling
  vec4 clipApprox = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  vec2 screenUv = clamp(clipApprox.xy / max(clipApprox.w, 1e-4) * 0.5 + 0.5, 0.0, 1.0);
  vec4 fSample = texture2D(uFluidTex, screenUv);
  float fluidH = fSample.b * 0.65 + fSample.a * 0.35;

  float t = uTime * 0.55;
  float w1 = sin(uv.x * 7.5 + t + uScroll * 5.0) * cos(uv.y * 5.0 - t * 0.7);
  float w2 = sin((uv.x + uv.y) * 11.0 - t * 1.15) * 0.5;
  float dMouse = length(screenUv - uMouse);
  float mouseLift = exp(-dMouse * dMouse * 14.0) * uMouseStrength * 34.0;

  float elev = (w1 * 32.0 + w2 * 18.0) * uWaveStrength + fluidH * 92.0 + mouseLift;
  pos.z += elev;

  // Approximate surface tangent slopes for Fresnel sheen
  float dX = cos(uv.x * 7.5 + t + uScroll * 5.0) * cos(uv.y * 5.0 - t * 0.7) * 0.35;
  float dY = -sin(uv.x * 7.5 + t + uScroll * 5.0) * sin(uv.y * 5.0 - t * 0.7) * 0.35;
  vec3 localNormal = normalize(vec3(-dX, -dY, 1.0));

  vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
  vPosView = mvPos.xyz;
  vNormalView = normalize(normalMatrix * localNormal);
  vElev = elev;
  vFluid = clamp(fluidH + exp(-dMouse * dMouse * 14.0) * uMouseStrength * 0.45, 0.0, 1.0);

  gl_Position = projectionMatrix * mvPos;
}
`

export const silkTerrainFragment = /* glsl */ `
precision highp float;

varying vec2 vUv;
varying float vElev;
varying float vFluid;
varying vec3 vNormalView;
varying vec3 vPosView;

uniform vec3 uCyan;
uniform vec3 uIce;

void main() {
  // Crisp anti-aliased 3D topographic isolines
  float phase = vElev * 0.14;
  float distToLine = abs(fract(phase) - 0.5);
  float fw = max(fwidth(phase), 0.015);
  float contour = 1.0 - smoothstep(0.0, fw * 1.85, distToLine);

  vec3 viewDir = normalize(-vPosView);
  float fresnel = pow(1.0 - abs(dot(normalize(vNormalView), viewDir)), 2.2);

  // Soft perimeter fade so 3D terrain plane has no hard border
  vec2 edge = smoothstep(vec2(0.0), vec2(0.14), vUv) * smoothstep(vec2(0.0), vec2(0.14), 1.0 - vUv);
  float edgeFade = edge.x * edge.y;

  float alpha = (contour * (0.14 + vFluid * 0.34) + fresnel * (0.04 + vFluid * 0.14)) * edgeFade;
  vec3 col = mix(uCyan, uIce, fresnel * 0.55 + vFluid * 0.45);

  gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.48));
}
`

export const bgParticleVertex = /* glsl */ `
attribute vec3 aSeed;

varying float vAlpha;
varying float vEnergy;
varying float vSeedColor;

uniform vec2 uRes;
uniform float uTime;
uniform float uScrollY;
uniform float uCameraZ;
uniform vec2 uMouse;
uniform float uMouseStrength;
uniform sampler2D uFluidTex;

const float ZERO8 = 128.0 / 255.0;

void main() {
  vec3 pos = position;

  // Seamless infinite vertical scroll parallax wrap
  float spanY = max(uRes.y * 1.4, 900.0);
  float halfY = spanY * 0.5;
  pos.y = mod(pos.y + uScrollY * (0.35 + aSeed.x * 0.35) + halfY, spanY) - halfY;

  // Gentle organic 3D orbital drift
  float t = uTime * (0.35 + aSeed.y * 0.45) + aSeed.z * 6.28318;
  pos.x += sin(t) * 26.0;
  pos.y += cos(t * 0.85) * 18.0;
  pos.z += sin(t * 0.65 + aSeed.x * 4.0) * 24.0;

  // Sample FBO fluid field at particle's projected screen UV
  vec4 clipPos = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  vec2 screenUv = clamp(clipPos.xy / max(clipPos.w, 1e-4) * 0.5 + 0.5, 0.0, 1.0);
  vec4 fSample = texture2D(uFluidTex, screenUv);
  vec2 fluidVel = (fSample.rg - ZERO8) * 2.0;
  float fluidEnergy = fSample.b;

  // Physical 3D vortex displacement from fluid wake + cursor repulsion
  pos.xy += fluidVel * 140.0;
  pos.z += fluidEnergy * 110.0;

  float aspect = uRes.x / max(uRes.y, 1.0);
  vec2 toMouse = (screenUv - uMouse) * vec2(aspect, 1.0);
  float dm = length(toMouse);
  float cursorPush = exp(-dm * dm * 18.0) * uMouseStrength;
  if (dm > 1e-4) {
    pos.xy += (toMouse / dm) * cursorPush * 46.0;
  }
  pos.z += cursorPush * 45.0;

  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  float perspective = uCameraZ / max(-mvPosition.z, 120.0);
  float baseSize = 2.6 + aSeed.y * 4.6;
  gl_PointSize = clamp((baseSize + (fluidEnergy + cursorPush) * 4.5) * perspective, 1.5, 16.0);

  float depthFade = smoothstep(-320.0, 40.0, pos.z);
  vAlpha = (0.28 + 0.48 * depthFade) + (fluidEnergy + cursorPush) * 0.32;
  vEnergy = clamp(fluidEnergy + cursorPush, 0.0, 1.0);
  vSeedColor = aSeed.z;

  gl_Position = projectionMatrix * mvPosition;
}
`

export const bgParticleFragment = /* glsl */ `
precision highp float;

varying float vAlpha;
varying float vEnergy;
varying float vSeedColor;

void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  if (d > 0.5) discard;

  float halo = smoothstep(0.5, 0.06, d);
  float core = smoothstep(0.22, 0.0, d);

  vec3 cyan = vec3(0.024, 0.714, 0.831);
  vec3 sky  = vec3(0.220, 0.741, 0.973);
  vec3 ice  = vec3(1.000, 1.000, 1.000);

  vec3 col = mix(cyan, sky, vSeedColor);
  col = mix(col, ice, core * 0.65 + vEnergy * 0.35);

  float alpha = (halo * 0.52 + core * 0.48) * clamp(vAlpha, 0.0, 0.95);
  gl_FragColor = vec4(col, alpha);
}
`

const COVER_UV_FN = /* glsl */ `
vec2 getCoverUv(vec2 uv, float planeAspect, float imageAspect, float zoom, vec2 pan) {
  vec2 scale = vec2(1.0);
  if (planeAspect > imageAspect) {
    scale.y = imageAspect / max(planeAspect, 1e-4);
  } else {
    scale.x = planeAspect / max(imageAspect, 1e-4);
  }
  vec2 centered = (uv - 0.5) / max(zoom, 1e-4);
  return centered * scale + 0.5 + pan;
}
`

export const mediaPlaneVertex = /* glsl */ `
varying vec2 vUv;

uniform float uScrollVel;
uniform float uBendStrength;
uniform float uHover;

void main() {
  vUv = uv;
  vec3 pos = position;
  float arc = sin(uv.y * 3.14159265) * sin(uv.x * 3.14159265);
  pos.z += sin(uv.y * 3.14159265) * uScrollVel * uBendStrength * 26.0;
  pos.z += arc * uHover * 8.0;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}
`

export const mediaPlaneFragment = /* glsl */ `
varying vec2 vUv;

uniform sampler2D uMap;
uniform float uPlaneAspect;
uniform float uImageAspect;
uniform float uZoom;
uniform vec2 uPan;
uniform vec2 uCropOffset;
uniform vec2 uCropScale;
uniform float uOpacity;

${COVER_UV_FN}

void main() {
  vec2 croppedUv = vUv * uCropScale + uCropOffset;
  vec2 texUv = getCoverUv(croppedUv, uPlaneAspect, uImageAspect, uZoom, uPan);
  vec2 inside = step(vec2(0.0), texUv) * step(texUv, vec2(1.0));
  float mask = inside.x * inside.y;
  vec4 tex = texture2D(uMap, clamp(texUv, 0.0, 1.0));
  gl_FragColor = vec4(tex.rgb, tex.a * uOpacity * mask);
  #include <colorspace_fragment>
}
`

export const heroCardVertex = /* glsl */ `
varying vec2 vUv;

uniform float uBendStrength;
uniform float uOrbitVel;
uniform float uHover;

void main() {
  vUv = uv;
  vec3 pos = position;
  float xNorm = (uv.x - 0.5) * 2.0;
  float yNorm = (uv.y - 0.5) * 2.0;

  // Cylindrical architectural curvature + subtle fluid orbital tilt
  float arch = (1.0 - xNorm * xNorm) * uBendStrength * 42.0;
  float twist = xNorm * yNorm * uOrbitVel * uBendStrength * 28.0;
  float hoverArch = (1.0 - xNorm * xNorm) * uHover * 14.0;
  pos.z += arch + twist + hoverArch;

  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}
`

export const heroCardFragment = /* glsl */ `
varying vec2 vUv;

uniform sampler2D uMap;
uniform float uPlaneAspect;
uniform float uImageAspect;
uniform float uHover;
uniform float uFocus;
uniform float uDepthFog;
uniform float uOpacity;
uniform vec3 uMistColor;
uniform vec3 uAccentColor;

${COVER_UV_FN}

void main() {
  float zoom = 1.0 + uHover * 0.045;
  vec2 texUv = getCoverUv(vUv, uPlaneAspect, uImageAspect, zoom, vec2(0.0));
  vec4 tex = texture2D(uMap, clamp(texUv, 0.0, 1.0));

  // Crisp subtle paper border & hover accent frame
  vec2 edgeDist = min(vUv, 1.0 - vUv);
  float borderMask = 1.0 - smoothstep(0.002, 0.009, min(edgeDist.x, edgeDist.y));
  vec3 frameColor = mix(vec3(0.07, 0.07, 0.07), uAccentColor, uHover * 0.85 + uFocus * 0.3);
  vec3 col = mix(tex.rgb, frameColor, borderMask * (0.28 + uHover * 0.48));

  // Soft depth mist into cyan-silver gallery canvas
  col = mix(col, uMistColor, clamp(uDepthFog, 0.0, 0.82));

  // Subtle corner & edge feather for anti-aliased 3D edges
  float aa = smoothstep(0.0, 0.004, min(edgeDist.x, edgeDist.y));

  gl_FragColor = vec4(col, tex.a * uOpacity * aa);
  #include <colorspace_fragment>
}
`
