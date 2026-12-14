import * as THREE from 'three';
import { KM_PER_UNIT } from './ephemeris';
import { softenNearbyBeltRocks } from './belt-material';
import { beltRockAppearance } from './belt-rocks';

const regions = {
  belt: {
    count: 3600,
    min: 47,
    max: 56,
    size: 0.13,
    innerAU: 2.2,
    outerAU: 3.2,
    rate: 0.0004,
    thickness: 28,
  },
  kuiper: {
    count: 2100,
    min: 171,
    max: 216,
    size: 0.32,
    innerAU: 30,
    outerAU: 50,
    rate: 0.00015,
    thickness: 480,
  },
};

function makeField(
  kind: keyof typeof regions,
  rockGeometry: THREE.BufferGeometry,
  seeded: () => number,
) {
  const { count, min, max, size } = regions[kind];
  const rockMaterial = new THREE.MeshStandardMaterial({
    color: 0x97938b,
    emissive: 0x18191a,
    emissiveIntensity: 0.3,
    roughness: 1,
    metalness: 0,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
  });
  softenNearbyBeltRocks(rockMaterial);
  const mesh = new THREE.InstancedMesh(rockGeometry, rockMaterial, count);
  const dummy = new THREE.Object3D();
  const glints = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const a = seeded() * Math.PI * 2,
      r = min + (max - min) * (seeded() + seeded()) * 0.5;
    dummy.position.set(
      Math.cos(a) * r,
      (seeded() - 0.5) * 1.4,
      Math.sin(a) * r,
    );
    dummy.rotation.set(seeded() * 6, seeded() * 6, seeded() * 6);
    const s = size * (0.18 + seeded() * 0.82);
    sizes[i] = s / size;
    const appearance = beltRockAppearance(i, count);
    const [x, y, z] = appearance.proportions;
    dummy.scale.set(s * x, s * y, s * z);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    mesh.setColorAt(i, appearance.tint);
    dummy.position.toArray(glints, i * 3);
    new THREE.Color(0xcbb58f)
      .multiplyScalar(0.35 + seeded() * 0.65)
      .toArray(colors, i * 3);
  }
  const dustGeometry = new THREE.BufferGeometry();
  dustGeometry.setAttribute('position', new THREE.BufferAttribute(glints, 3));
  dustGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  dustGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

  return { mesh, geometry: dustGeometry };
}

/** Give the atlas glints a second scale for the historical region guide.
 * Each sample keeps its azimuth, relative depth and height across the two
 * layouts. These marks illustrate the volume, never individual orbital states.
 * The two ranges follow the approximate extents listed in the atlas. */
export function createBeltRegion(
  kind: keyof typeof regions,
  rockGeometry: THREE.BufferGeometry,
  seeded: () => number,
) {
  const { min, max, innerAU, outerAU, rate, thickness } = regions[kind];
  const { mesh, geometry } = makeField(kind, rockGeometry, seeded);
  const au = 149_597_870.7 / KM_PER_UNIT;
  const material = new THREE.ShaderMaterial({
    uniforms: {
      innerRadius: { value: min },
      outerRadius: { value: max },
      atlasRange: { value: new THREE.Vector2(min, max - min) },
      thickness: { value: thickness },
      guideTint: {
        value:
          kind === 'belt'
            ? new THREE.Vector3(1, 1, 1)
            : new THREE.Vector3(0.42, 0.64, 1),
      },
      atlasBlend: { value: 1 },
      pixelRatio: { value: 1 },
    },
    vertexShader: `
      attribute vec3 color;
      attribute float size;
      uniform float innerRadius, outerRadius, atlasBlend, pixelRatio, thickness;
      uniform vec2 atlasRange;
      uniform vec3 guideTint;
      varying vec3 tint, sunlight;
      varying float relief, seed, energy;
      void main() {
        float radius = length(position.xz);
        float fraction = clamp((radius - atlasRange.x) / atlasRange.y, 0., 1.);
        vec3 local = position;
        local.xz *= mix(innerRadius, outerRadius, fraction) / radius;
        local.y *= mix(thickness, 1., atlasBlend);
        vec4 view = modelViewMatrix * vec4(local, 1.);
        gl_Position = projectionMatrix * view;
        // Bound nearby marks individually and compensate for crowding
        // when a distant field projects into a narrow arc.
        float depth = max(-view.z, .001);
        float scale = projectionMatrix[1][1] / depth;
        float span = innerRadius * scale;
        float diameter = min(19., 1.65 + size * size * min(5. * span, 1650. * scale + 1.7));
        float spread = smoothstep(0., .4, span);
        float pixels = mix(diameter, 2.2, atlasBlend) * pixelRatio;
        // Subpixel glints keep their integrated light as they cross pixels.
        gl_PointSize = max(pixels, 3.2);
        float ratio = pixels / gl_PointSize;
        energy = ratio * ratio;
        float brightness = (.18 + .82 * spread) * (.7 + size * .5);
        tint = color * mix(guideTint * brightness, vec3(1.), atlasBlend);
        sunlight = normalize(mat3(modelViewMatrix) * -local);
        seed = position.y * 19.;
        relief = smoothstep(2.4, 6., diameter) * (1. - atlasBlend);
      }`,
    fragmentShader: `
      varying vec3 tint, sunlight;
      varying float relief, seed, energy;
      void main() {
        vec2 p = (gl_PointCoord - .5) * vec2(2., -2.);
        float r = length(p);
        float glint = (1. - smoothstep(.1, 1., r)) * .65 * energy;
        if (relief < .001) {
          gl_FragColor = vec4(tint, glint);
          return;
        }
        // A softly faceted silhouette with a sunward edge for larger marks.
        float angle = atan(p.y, p.x + .00001);
        float rim = .79 + .1 * sin(2. * angle + seed) + .065 * sin(5. * angle - seed);
        float edge = max(fwidth(r), .035);
        float coverage = 1. - smoothstep(rim - edge, rim + edge, r);
        vec3 normal = normalize(vec3(p, sqrt(max(.01, rim * rim - r * r))));
        float light = .12 + .93 * max(dot(normal, sunlight), 0.);
        gl_FragColor = vec4(tint * mix(1., light, relief), mix(glint, coverage, relief));
      }`,
    transparent: true,
    depthWrite: false,
  });
  const group = new THREE.Group();
  const band = new THREE.Points(geometry, material);
  band.onBeforeRender = (renderer) => {
    material.uniforms.pixelRatio.value = renderer.getPixelRatio();
  };
  group.add(band);
  const guides: THREE.LineLoop[] = [];
  for (const radius of kind === 'belt' ? [innerAU, outerAU] : []) {
    const points = Array.from({ length: 512 }, (_, i) => {
      const theta = (i / 512) * Math.PI * 2;
      return new THREE.Vector3(
        Math.cos(theta) * radius * au,
        0,
        Math.sin(theta) * radius * au,
      );
    });
    const line = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(points),
      new THREE.LineBasicMaterial({
        color: '#b5a080',
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    );
    group.add(line);
    guides.push(line);
  }
  // Vertex deformation covers both layouts; do not cull by the atlas bounds.
  band.frustumCulled = false;
  group.add(mesh);
  return {
    group,
    update(
      sun: THREE.Vector3,
      atlasBlend: number,
      guidePresence: number,
      atlasIllustration: number,
      atlasTime: number,
    ) {
      // Only the undated atlas clock advances the illustration.
      group.rotation.y = atlasTime * rate;
      mesh.visible = atlasIllustration > 0.001;
      mesh.material.opacity = atlasIllustration;
      group.position.copy(sun);
      const inner = THREE.MathUtils.lerp(innerAU * au, min, atlasBlend);
      const outer = THREE.MathUtils.lerp(outerAU * au, max, atlasBlend);
      material.uniforms.innerRadius.value = inner;
      material.uniforms.outerRadius.value = outer;
      material.uniforms.atlasBlend.value = atlasBlend;
      guides.forEach((line, index) => {
        line.scale.setScalar(
          index === 0 ? inner / (innerAU * au) : outer / (outerAU * au),
        );
        (line.material as THREE.LineBasicMaterial).opacity =
          0.035 * guidePresence;
        line.visible = guidePresence > 0.001;
      });
    },
    dispose() {
      mesh.dispose();
      mesh.material.dispose();
      geometry.dispose();
      material.dispose();
      guides.forEach((line) => {
        line.geometry.dispose();
        (line.material as THREE.Material).dispose();
      });
    },
  };
}
