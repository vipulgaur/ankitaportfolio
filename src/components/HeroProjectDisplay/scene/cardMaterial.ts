// The card shader. One material per card.
//
// The cards are thumbnails with words on them, so the picture itself is left alone:
// no glass, pixels, colour split, haze or glare over it, at rest or on the move. All
// the life is in the shape (a true arc, a curl with speed, a flutter on arrival) and
// in the featured card stepping out of the ring (Ring.tsx).
import * as THREE from 'three'

const vertexShader = /* glsl */ `
  uniform float uVelocity;
  uniform float uTime;
  uniform float uRadius;
  uniform float uBuild;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 p = position;

    // Bend onto the cylinder: x along the arc, z falls away towards the edges.
    float a = p.x / uRadius;
    p.z += uRadius * cos(a) - uRadius;
    p.x = uRadius * sin(a);

    // Speed: the card curls away from the direction of travel, like a page.
    float cx = uv.x - 0.5;
    p.z -= cx * cx * uVelocity * 0.7;

    // While assembling, the card flutters like paper caught in the air.
    float flut = (1.0 - uBuild);
    p.z += sin(uv.x * 7.0 + uTime * 6.0) * 0.18 * flut;
    p.y += sin(uv.x * 4.0 + uTime * 3.0) * 0.06 * flut;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`

const fragmentShader = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec2 uCover;
  uniform vec2 uSize;
  uniform vec3 uEdge;
  uniform vec3 uMist;
  uniform float uFar;
  uniform float uOpacity;
  varying vec2 vUv;

  float sdRoundBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    vec2 p = (vUv - 0.5) * uSize;
    float d = sdRoundBox(p, uSize * 0.5, CORNER);
    float aa = fwidth(d);
    float mask = 1.0 - smoothstep(-aa, aa, d);
    if (mask < 0.001) discard;

    // The picture fills the card inside a fine dark edge. Read half a step sharper than
    // the distance asks for: the small print has to stay readable.
    vec2 uv = p / (uSize - 2.0 * EDGE) * uCover + 0.5;
    uv.y = 1.0 - uv.y; // the pictures are stored top row first (Ring.tsx)
    vec3 col = texture2D(uMap, uv, -0.6).rgb;
    col = mix(col, uEdge, smoothstep(-aa, aa, d + EDGE));

    // only the cards turning away round the sides sink into the room
    col = mix(col, uMist, uFar);

    gl_FragColor = vec4(col, mask * uOpacity);
    #include <colorspace_fragment>
  }
`

/** The outer corner and the edge line, in world units. The corner also covers the one drawn on the thumbnails. */
const defines = { CORNER: '0.1', EDGE: '0.018' }

export function createCardMaterial(texture: THREE.Texture, size: [number, number], mist: THREE.Color, radius: number) {
  const img = texture.image as { width: number; height: number }
  const planeAspect = size[0] / size[1]
  const imageAspect = img.width / img.height
  const cover =
    imageAspect > planeAspect
      ? new THREE.Vector2(planeAspect / imageAspect, 1)
      : new THREE.Vector2(1, imageAspect / planeAspect)

  return new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    defines,
    transparent: true,
    toneMapped: false,
    side: THREE.DoubleSide,
    uniforms: {
      uMap: { value: texture },
      uCover: { value: cover },
      uSize: { value: new THREE.Vector2(...size) },
      uEdge: { value: new THREE.Color('#0d6b68') },
      uMist: { value: mist },
      uRadius: { value: radius },
      uFar: { value: 0 },
      uVelocity: { value: 0 },
      uTime: { value: 0 },
      uOpacity: { value: 1 },
      uBuild: { value: 1 },
    },
  })
}
