import * as THREE from 'three';

/** Undated illustration. The narrow ion stream follows the solar wind.
 * The dust fan curves and spreads as it recedes from the nucleus. */
export function createCometTail(center: THREE.Vector3, random: () => number) {
  const count = 10000;
  const geometry = new THREE.BufferGeometry();
  const seeds = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const spread = random() ** 1.6;
    seeds.set(
      [random(), random() * Math.PI * 2, i % 2 ? spread : -spread],
      i * 3,
    );
  }
  geometry.setAttribute('position', new THREE.BufferAttribute(seeds, 3));
  // Positions are seeds, so bound the full plume after displacement.
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 24);
  const time = { value: 0 };
  const away = center.clone().normalize();
  const cross = new THREE.Vector3(-away.z, 0, away.x).normalize();
  const material = new THREE.PointsMaterial({
    size: 0.32,
    transparent: true,
    opacity: 0.7,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.flowTime = time;
    shader.uniforms.away = { value: away };
    shader.uniforms.crossAxis = { value: cross };
    shader.vertexShader = `
      uniform float flowTime;
      uniform vec3 away, crossAxis;
      varying vec3 plume;
      ${shader.vertexShader}`.replace(
      '#include <begin_vertex>',
      `
      float ion = step(0.,position.z);
      float seed = abs(position.z);
      float t = fract(position.x + flowTime * mix(.052,.105,ion) * (1.-.24*seed));
      float spread = seed * (.32 + t * mix(2.5,.75,ion));
      vec3 transformed = away * (t * mix(15.,22.,ion))
          + crossAxis * (cos(position.y)*spread + (1.-ion)*4.*t*t);
      transformed.y += sin(position.y)*spread;
      vec3 tint = mix(vec3(.85,.65,.43), vec3(.24,.56,1.), ion);
      plume = tint * smoothstep(0.,.035,t) * pow(1.-t,1.8) * (1.-seed*.85);
    `,
    );
    shader.fragmentShader = (
      'varying vec3 plume;\n' + shader.fragmentShader
    ).replace(
      '#include <opaque_fragment>',
      `vec2 p = gl_PointCoord * 2. - 1.;
      float falloff = max(0.,1.-dot(p,p));
      outgoingLight *= plume;
      diffuseColor.a *= .045 * falloff * falloff;
      #include <opaque_fragment>`,
    );
  };
  material.customProgramCacheKey = () => 'orbit-comet-two-streams';
  const tail = new THREE.Points(geometry, material);
  tail.name = 'atlas-comet-tail';
  return { tail, time };
}
