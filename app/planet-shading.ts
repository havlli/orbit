import type { BodyId } from './solar-data';

// Surface appearance is an editorial material treatment of credited maps.
// No height, storm animation, or extra terrain is inferred from albedo.
export function surfaceProfile(id: BodyId) {
  if (id === 'jupiter')
    return { contrast: 1.2, limb: 0.32, wrap: 0.08, lightGain: 0.95 };
  if (id === 'saturn')
    return { contrast: 1.25, limb: 0.58, wrap: 0.14, lightGain: 0.86 };
  if (id === 'titan')
    return { contrast: 1, limb: 0.32, wrap: 0.27, lightGain: 1.08 };
  if (id === 'neptune')
    return { contrast: 1.13, limb: 0.6, wrap: 0.16, lightGain: 1.25 };
  if (['venus', 'uranus'].includes(id))
    return { contrast: 1.08, limb: 0.42, wrap: 0.14, lightGain: 1.2 };
  if (id === 'mars')
    return { contrast: 1.08, limb: 0.12, wrap: 0.02, lightGain: 1.26 };
  return { contrast: 1, limb: 0, wrap: 0, lightGain: 1.2 };
}

export const bodyVertex = `
  varying vec2 vUv;
  varying vec3 vWorld;
  varying vec3 vNormal;
  varying vec3 vLocal;
  varying vec3 vObjectLight;
  uniform vec3 sunPosition;
  void main() {
    vUv = uv;
    vLocal = position;
    vWorld = (modelMatrix * vec4(position, 1.)).xyz;
    vObjectLight = (vec4(sunPosition - vWorld, 0.) * modelMatrix).xyz;
    // normalMatrix handles ellipsoids and any nonuniform object scaling.
    vNormal = normalize(vec3(vec4(normalMatrix * normal, 0.) * viewMatrix));
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }`;

export const bodyFragment = `
  uniform sampler2D map, detailMap, nightMap, ringMap, cloudMap;
  uniform float isEarth, hasNight, hasClouds, hasMap, textureWest, isSun, detailMix;
  uniform float contrast, limb, wrap, lightGain, hasRings, bodyRadius, haze;
  uniform vec3 tint, center, sunPosition, ringNormal;
  varying vec2 vUv;
  varying vec3 vWorld, vNormal, vLocal, vObjectLight;
  void main() {
    vec3 n = normalize(vNormal);
    vec3 light = normalize(sunPosition - vWorld);
    vec3 view = normalize(cameraPosition - vWorld);
    float d = dot(n, light);
    vec2 uv = vec2(textureWest > .5 ? 1.-vUv.x : vUv.x, vUv.y);
    // Once detail has arrived, the preview map no longer contributes a pixel.
    // Keep the exact blend while loading, then fetch only the resolved map.
    vec3 tex;
    if (detailMix >= 1.) tex = texture2D(detailMap, uv).rgb;
    else {
      tex = hasMap > .5 ? texture2D(map, uv).rgb : tint;
      if (detailMix > 0.) tex = mix(tex, texture2D(detailMap, uv).rgb, detailMix);
    }
    // A modest grade separates existing cloud bands without manufacturing detail.
    tex = max(vec3(0.), (tex - .18) * contrast + .18);
    float diffuse = max(0., (d + wrap)/(1.+wrap)) * smoothstep(-wrap-.015, .08, d);
    float limbShade = mix(1., pow(max(.001, dot(n, view)), .4), limb);
    float shadow = 1.;
    if (hasRings > .5) {
      vec3 p = (vWorld-center)/bodyRadius;
      float angle = dot(light, ringNormal);
      if (abs(angle) > .001) {
        float travel = -dot(p, ringNormal)/angle;
        float radial = length(p + light*travel);
        if (travel > 0. && radial > 1.14 && radial < 2.31) {
          float density = texture2D(ringMap, vec2((radial-1.14)/1.17, .5)).a;
          // Shallow incident rays cross more of the ring sheet.
          shadow = .09 + .91 * pow(max(1.-density, .001), .68 / max(.12, abs(angle)));
        }
      }
    }
    vec3 c = tex * (.012 + lightGain * diffuse * limbShade * shadow);
    if (haze > .0) {
      // The changing path through haze softens the terminator. This is
      // an illustrative atmosphere without surface features.
      float edge = 1. - max(0., dot(n, view));
      float twilight = smoothstep(-.34, .42, d);
      float scatter = .06 + .50 * edge * edge;
      c = mix(c, vec3(1.,.51,.18) * twilight, scatter);
      c += vec3(.32,.23,.17) * pow(edge, 5.) * smoothstep(-.44,.15,d);
    }
    if (isEarth > .5 && hasClouds > .5) {
      // Intersect the light ray with the same cloud shell that we draw.
      // Inverse spherical UVs keep the displaced shadow tied to its source.
      vec3 local = normalize(vLocal);
      float travel = sqrt(d*d + .024144) - d;
      vec3 hit = normalize(local + normalize(vObjectLight) * travel);
      vec2 cloudUv = vec2(fract(atan(hit.z,-hit.x)/6.2831853), .5 + asin(clamp(hit.y,-1.,1.))/3.14159265);
      float cover = texture2D(cloudMap, cloudUv).g;
      c *= 1. - .32 * cover * smoothstep(.01,.25,d);
    }
    if (isEarth > .5) {
      float limbDepth = pow(1. - clamp(dot(n,view),0.,1.), 3.);
      c += vec3(.034,.18,.57) * limbDepth * smoothstep(-.15,.42,d);
      if (hasNight > .5)
        c += texture2D(nightMap, vUv).rgb * (1.-smoothstep(-.28,.08,d)) * 1.55;
    }
    if (isSun > .5) {
      float mu = clamp(dot(n,view),0.,1.);
      vec3 limbColor = mix(vec3(1.,.61,.34),vec3(1.,1.,1.),sqrt(mu));
      c = tex * vec3(2.35,1.64,.94) * (.58+.42*mu) * limbColor;
    }
    gl_FragColor = vec4(c,1.);
  }`;

// An illustrative corona outside the opaque, mapped sphere. Depth testing
// keeps its light behind foreground bodies and spacecraft.
export const solarHaloFragment = `
  varying vec2 vUv;
  void main() {
    vec2 p = (vUv-.5) * 8.;
    float r = length(p);
    float h = max(0.,r-1.);
    float az = atan(p.y,p.x);
    float rays = .57 + .21*sin(7.*az + .8*sin(3.*az)) +
                 .12*sin(19.*az-.4*h) + .09*cos(37.*az+.95*sin(5.*az));
    float streamers = pow(max(.0,rays), 2.) * exp(-2.95*h);
    vec3 glow = vec3(1.,.55,.17) * .66 * exp(-14.*h)
              + vec3(1.,.31,.055) * (.25*streamers + .115*exp(-1.85*h));
    gl_FragColor = vec4(glow, 1.-smoothstep(2.85,3.8,r));
  }`;

export const atmosphereFragment = `
  uniform vec3 glow, sunPosition;
  uniform float strength, haze;
  varying vec3 vWorld, vNormal;
  void main() {
    vec3 n = normalize(vNormal);
    float facing = abs(dot(n, normalize(cameraPosition-vWorld)));
    float incidence = dot(n,normalize(sunPosition-vWorld));
    float day = smoothstep(-.16 - .26*haze,.4,incidence);
    // Let the outermost silhouette vanish rather than outlining the sphere.
    float rim = smoothstep(0., .18, facing) * exp(-facing * (6.2 - 2.4*haze));
    vec3 tint = mix(glow, vec3(.55,.65,.82), .48 * haze * (1.-smoothstep(.05,.24,facing)));
    gl_FragColor = vec4(tint, rim * day * strength * 1.55);
  }`;
