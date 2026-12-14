import * as THREE from 'three';
import { contextBodies } from './orbital-context';
import { bodies, bodyById, type BodyId } from './solar-data';

/** Use one set of depth-tested highlights from departure through arrival.
 * The physical disk takes over once it fills the highlight. */
export function createBodyMarkers(pixelRatio: number) {
  const satellites = bodies.filter((body) => body.parent || body.region);
  const worlds = [...satellites, ...contextBodies.map((id) => bodyById[id])];
  const sizes = worlds.map((body, index) =>
    index < satellites.length ? 1 : body.id === 'sun' ? 6 : 2,
  );
  const positions = new Float32Array(worlds.length * 3);
  const presence = new Float32Array(worlds.length);
  const view = new THREE.Vector3();
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('presence', new THREE.BufferAttribute(presence, 1));
  geometry.setAttribute('size', new THREE.Float32BufferAttribute(sizes, 1));
  geometry.setAttribute(
    'color',
    new THREE.Float32BufferAttribute(
      worlds.flatMap((body, index) =>
        index < satellites.length
          ? [0.75, 0.81, 0.8]
          : new THREE.Color(body.color).multiplyScalar(1.25).toArray(),
      ),
      3,
    ),
  );
  const material = new THREE.ShaderMaterial({
    uniforms: { pointSize: { value: 3.4 * pixelRatio } },
    vertexShader: `attribute float presence, size;
      attribute vec3 color;
      varying vec3 tint;
      varying float alpha, solar;
      uniform float pointSize;
      void main() {
        tint = color;
        alpha = presence * (size < 1.5 ? .65 : 1.);
        solar = step(5., size);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        gl_PointSize = pointSize * size * mix(1., 3., solar);
      }`,
    fragmentShader: `varying float alpha, solar;
      varying vec3 tint;
      void main() {
        float radius = length(gl_PointCoord - .5) * 2.;
        if (solar > .5) {
          // A warm shoulder connects the distant Sun to the resolved corona.
          float disk = 1. - smoothstep(.16, .22, radius);
          float glow = exp(-6. * max(0., radius - .18)) * (1. - smoothstep(.65, 1., radius));
          vec3 light = mix(vec3(1., .32, .055), vec3(3., 1.8, .75), disk);
          gl_FragColor = vec4(light, alpha * (disk + (1.-disk) * .55 * glow));
          return;
        }
        float edge = max(fwidth(radius), .12);
        float coverage = 1. - smoothstep(.66 - edge, .66 + edge, radius);
        gl_FragColor = vec4(tint * (1.3 - .72 * radius), coverage * alpha);
      }`,
    transparent: true,
    depthWrite: false,
  });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  points.visible = false;
  return {
    points,
    update(
      groups: Map<BodyId, THREE.Group>,
      camera: THREE.PerspectiveCamera,
      height: number,
      visible: boolean,
      renderPixelRatio = pixelRatio,
      atlasBlend = 0,
    ) {
      points.visible = visible;
      if (!visible) return;
      material.uniforms.pointSize.value = 3.4 * renderPixelRatio;
      worlds.forEach((body, index) => {
        const group = groups.get(body.id);
        if (!group?.visible) {
          presence[index] = 0;
          return;
        }
        group.position.toArray(positions, index * 3);
        view.copy(group.position).applyMatrix4(camera.matrixWorldInverse);
        if (view.z >= -camera.near) {
          presence[index] = 0;
          return;
        }
        // Projected radius depends on view depth, not radial range. Off-axis
        // moons must resolve at the same size as those near the image center.
        const pixels =
          ((body.radius * group.scale.x) /
            -view.z /
            Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) *
          height *
          0.5;
        const radius = pixels / sizes[index];
        presence[index] =
          (1 - THREE.MathUtils.smoothstep(radius, 1.5, 3)) * (1 - atlasBlend);
      });
      geometry.attributes.position.needsUpdate = true;
      geometry.attributes.presence.needsUpdate = true;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
