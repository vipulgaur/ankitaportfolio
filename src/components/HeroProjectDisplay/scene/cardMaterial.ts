// The card shader, for a light aqua-and-lemon room. One material per card; all
// share the same accent Color instance.
//
// Vertex:   the card is bent onto the ring's cylinder (a true arc, not a flat
//           panel), ripples like liquid glass on hover and curls with speed.
// Fragment: rounded-rect mask, cover-fit image, fluted-glass ribs that melt
//           away in focus, distance pixelation, RGB split on hover/speed, a
//           white paper rim with a thin accent line, and a light sheen that
//           sweeps across the card as it passes the front.
import * as THREE from 'three'

const vertexShader = /* glsl */ `
  uniform float uHover;
  uniform float uVelocity;
  uniform float uTime;
  uniform float uRadius;
  uniform float uBuild;
  varying vec2 vUv;
  varying float vShade;

  void main() {
    vUv = uv;
    vec3 p = position;

    // Bend onto the cylinder: x along the arc, z falls away towards the edges.
    float a = p.x / uRadius;
    p.z += uRadius * cos(a) - uRadius;
    p.x = uRadius * sin(a);

    // Hover: an S-curve travels up the card.
    float wave = sin(uv.y * 6.2831 + uTime * 2.4) * 0.06;
    p.x += wave * uHover;
    p.z += sin(uv.y * 3.1415) * 0.08 * uHover;

    // Speed: the card curls away from the direction of travel, like a page.
    float cx = uv.x - 0.5;
    p.z -= cx * cx * uVelocity * 0.9;
    p.x += cx * abs(uVelocity) * 0.06;

    // While assembling, the card flutters like paper caught in the air.
    float flut = (1.0 - uBuild);
    p.z += sin(uv.x * 7.0 + uTime * 6.0) * 0.18 * flut;
    p.y += sin(uv.x * 4.0 + uTime * 3.0) * 0.06 * flut;

    vShade = 1.0 - cx * cx * 0.9;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`

const fragmentShader = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec2 uCover;
  uniform vec2 uSize;
  uniform vec3 uAccent;
  uniform float uHover;
  uniform float uActive;
  uniform float uPixel;
  uniform float uVelocity;
  uniform float uTime;
  uniform float uOpacity;
  uniform float uSheen;
  varying vec2 vUv;
  varying float vShade;

  float sdRoundBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    vec2 p = (vUv - 0.5) * uSize;
    float d = sdRoundBox(p, uSize * 0.5, 0.07);
    float aa = fwidth(d);
    float mask = 1.0 - smoothstep(-aa, aa, d);
    if (mask < 0.001) discard;

    float focus = max(uActive, uHover);

    // Paper border: the photo sits inside a white rim, like a printed card.
    float border = 0.055;
    vec2 inner = (vUv - 0.5) * uSize / (uSize - 2.0 * border) + 0.5;
    vec2 uv = (inner - 0.5) * uCover + 0.5;

    float blocks = mix(320.0, 16.0, uPixel);
    uv = mix(uv, (floor(uv * blocks) + 0.5) / blocks, step(0.02, uPixel));

    float ribs = 44.0;
    float rib = fract(vUv.x * ribs);
    float flute = (1.0 - focus) * 0.8;
    uv.x += (rib - 0.5) * 0.012 * flute;

    float ca = 0.0015 + 0.016 * uHover + min(abs(uVelocity), 1.0) * 0.022;
    vec3 col;
    col.r = texture2D(uMap, uv + vec2(ca, 0.0)).r;
    col.g = texture2D(uMap, uv).g;
    col.b = texture2D(uMap, uv - vec2(ca, 0.0)).b;

    col *= 1.0 - flute * 0.18 * smoothstep(0.0, 1.0, abs(rib - 0.5) * 2.0);

    // Far cards drift towards the room's pale aqua instead of going dark.
    float grey = dot(col, vec3(0.299, 0.587, 0.114));
    vec3 mist = vec3(0.80, 0.92, 0.90);
    col = mix(mix(vec3(grey), col, 0.55 + 0.45 * focus), mist, (1.0 - focus) * 0.28);

    // White paper rim and a thin accent line just inside it.
    float inPhoto = step(0.0, -sdRoundBox(p, uSize * 0.5 - border, 0.04));
    col = mix(vec3(0.992, 0.984, 0.957), col, inPhoto);
    float line = smoothstep(0.012, 0.0, abs(d + border * 0.45));
    col = mix(col, uAccent * (1.0 + focus * 0.6), line * (0.55 + focus * 0.45));

    // Sheen: a soft diagonal band of light sweeps across as the card turns.
    float band = (vUv.x + vUv.y * 0.35) - uSheen;
    col += vec3(1.0, 0.98, 0.9) * exp(-band * band * 60.0) * 0.32 * (0.3 + focus);

    col *= mix(0.9, 1.0, vShade);
    gl_FragColor = vec4(col, mask * uOpacity);
    #include <colorspace_fragment>
  }
`

export function createCardMaterial(
  texture: THREE.Texture,
  size: [number, number],
  accent: THREE.Color,
  radius: number,
) {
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
    transparent: true,
    toneMapped: false,
    side: THREE.DoubleSide,
    uniforms: {
      uMap: { value: texture },
      uCover: { value: cover },
      uSize: { value: new THREE.Vector2(...size) },
      uAccent: { value: accent },
      uRadius: { value: radius },
      uHover: { value: 0 },
      uActive: { value: 0 },
      uPixel: { value: 0 },
      uVelocity: { value: 0 },
      uTime: { value: 0 },
      uOpacity: { value: 1 },
      uSheen: { value: -1 },
      uBuild: { value: 1 },
    },
  })
}
