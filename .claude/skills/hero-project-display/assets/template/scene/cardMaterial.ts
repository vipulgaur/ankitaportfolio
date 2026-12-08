// The card shader. One material per card; all share the same accent Color instance.
//
// Vertex:   liquid S-wave on hover + page-curl bend driven by ring velocity.
// Fragment: rounded-rect SDF mask, cover-fit image, fluted-glass ribs (fade out
//           when centered/hovered), distance pixelation for far cards, RGB split
//           on hover/velocity, accent inner tint and an HDR neon rim (>1.0 so
//           Bloom picks it up).
import * as THREE from 'three'

const vertexShader = /* glsl */ `
  uniform float uHover;
  uniform float uVelocity;
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 p = position;

    // Hover: the card ripples like liquid glass, an S-curve travelling up the card.
    float wave = sin(uv.y * 6.2831 + uTime * 2.4) * 0.06;
    p.x += wave * uHover;
    p.z += sin(uv.y * 3.1415) * 0.08 * uHover;

    // Scroll: the card curls away from the direction of travel, like a page.
    float cx = uv.x - 0.5;
    p.z -= cx * cx * uVelocity * 0.9;
    p.x += cx * abs(uVelocity) * 0.06;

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
  varying vec2 vUv;

  float sdRoundBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    // Rounded-rect mask in world units so the corner radius never stretches.
    vec2 p = (vUv - 0.5) * uSize;
    float d = sdRoundBox(p, uSize * 0.5, 0.09);
    float aa = fwidth(d);
    float mask = 1.0 - smoothstep(-aa, aa, d);
    if (mask < 0.001) discard;

    float focus = max(uActive, uHover);

    // Cover-fit image UVs.
    vec2 uv = (vUv - 0.5) * uCover + 0.5;

    // Far cards dissolve into pixel blocks.
    float blocks = mix(260.0, 14.0, uPixel);
    uv = mix(uv, (floor(uv * blocks) + 0.5) / blocks, step(0.02, uPixel));

    // Fluted glass ribs; they melt away as the card comes into focus.
    float ribs = 44.0;
    float rib = fract(vUv.x * ribs);
    float flute = 1.0 - focus;
    uv.x += (rib - 0.5) * 0.014 * flute;

    // RGB split: a hair at rest, strong on hover and fast scroll.
    float ca = 0.002 + 0.018 * uHover + min(abs(uVelocity), 1.0) * 0.025;
    vec3 col;
    col.r = texture2D(uMap, uv + vec2(ca, 0.0)).r;
    col.g = texture2D(uMap, uv).g;
    col.b = texture2D(uMap, uv - vec2(ca, 0.0)).b;

    // Rib shading and depth dimming.
    col *= 1.0 - flute * 0.28 * smoothstep(0.0, 1.0, abs(rib - 0.5) * 2.0);
    col *= mix(0.38, 1.0, focus);

    // Accent tint creeping in from the edges, and the neon rim.
    float inner = smoothstep(-0.28, 0.0, d);
    col = mix(col, col * 0.4 + uAccent * 0.6, inner * mix(0.55, 0.3, focus));
    float rim = smoothstep(0.022, 0.0, abs(d + 0.012));
    col += uAccent * rim * (1.6 + focus * 1.4 + uHover * 1.5);

    gl_FragColor = vec4(col, mask * uOpacity);
    #include <colorspace_fragment>
  }
`

export function createCardMaterial(
  texture: THREE.Texture,
  size: [number, number],
  accent: THREE.Color,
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
    side: THREE.FrontSide,
    uniforms: {
      uMap: { value: texture },
      uCover: { value: cover },
      uSize: { value: new THREE.Vector2(...size) },
      uAccent: { value: accent },
      uHover: { value: 0 },
      uActive: { value: 0 },
      uPixel: { value: 0 },
      uVelocity: { value: 0 },
      uTime: { value: 0 },
      uOpacity: { value: 1 },
    },
  })
}
