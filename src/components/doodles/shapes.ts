// Little hand-drawn doodles on a 48 x 48 sheet, in the same pens as the ones around
// Ankita's photo and in the opening film: round strokes, a touch uneven, with a
// dab of colour that misses the lines slightly.
const DEEP = '#0d6b68'
const AQUA = '#3cc4bf'
const CORAL = '#e8775a'
const GOLD = '#e0b400'
const LEMON = '#f7e34b'
const PINK = '#f6bfae'
const MINT = '#a9e2de'

export type Stroke = { d: string; pen: string; width?: number }
export type Shape = { dab?: { d: string; fill: string }; strokes: Stroke[] }

const HEART = 'M24 40 C10 30.5 6 23 7.5 16 C9.2 9 18.2 7.8 24 16.4 C30 7.6 39.3 9.4 40.6 16.4 C41.6 23.4 37 31 24 40 Z'
const STAR = 'M24 5.5 C25.6 17 31 22.6 42.5 24 C31 25.6 25.5 31 24 42.5 C22.4 31 17 25.4 5.5 24 C17 22.5 22.5 17 24 5.5 Z'
const BULB = 'M24 6 C15 6 10 12.5 10.5 19 C11 25 16.2 27 17.6 33 H30.4 C31.8 27 37 25 37.5 19 C38 12.5 33 6 24 6 Z'
const LAPTOP = 'M11 9.5 H37 C38.6 9.6 39.2 10.4 39 12 V30 H9 V12 C8.9 10.4 9.5 9.6 11 9.5 Z'
const TEE = 'M17 7 L6 14 L11 23.2 L15 20.6 V41.2 H33 V20.6 L37 23 L42.2 14 L31 7 C29 13 19 13 17 7 Z'
const CASE = 'M9 17 H39 C41.5 17 42.2 18 42 20 V39 C42 41.2 41 42 39 42 H9 C7 42 6 41 6 39 V20 C6 18 6.6 17 9 17 Z'
const CAP = 'M23.5 10 L43 18.6 L23.5 27.6 L4 18.6 Z'
const PIN = 'M24 44 C13 31.4 8.5 25 8.5 18.5 C8.6 9.5 15.6 4.5 24 4.5 C32.6 4.6 39.4 9.6 39.5 18.5 C39.5 25 35 31.2 24 44 Z'
const PLANE = 'M5 23.5 L44 6 L33.5 39 L22 28.5 Z'
const TOOTH = 'M24 12 C19 6 8 7 8 18 C8 25 12 28 13 35 C14 42 19 43 20.5 36 C21.3 32 22 30 24 30 C26 30 26.7 32 27.5 36 C29 43 34 42 35 35 C36 28 40 25 40 18 C40 7 29 6 24 12 Z'
const MIC = 'M24 5 C19.6 5 17 8 17 12 V22 C17 26.6 20 29 24 29 C28 29 31 26.4 31 22 V12 C31 8 28.4 5 24 5 Z'
const PHONE = 'M15 5 H33 C35.6 5 36.5 6 36.5 8.5 V39.5 C36.5 42.2 35.5 43 33 43 H15 C12.4 43 11.5 42 11.5 39.5 V8.5 C11.5 6 12.5 5 15 5 Z'
const CAMERA = 'M7.5 15.5 H14.6 L17.6 10.5 H30.2 L33.2 15.5 H40.5 C42.8 15.5 43.5 16.6 43.5 18.6 V36 C43.5 38.4 42.6 39 40.6 39 H7.4 C5.2 39 4.5 38 4.5 36 V18.6 C4.5 16.4 5.4 15.5 7.5 15.5 Z'
const GLOBE = 'M24 6 C13.8 6 6 14 6 24 C6 34.2 14 42 24 42 C34.2 42 42 34 42 24 C42 13.8 34 6 24 6 Z'
const CLOUD = 'M14 33 C6 33.4 4 24.6 10.6 22 C9.6 14 18.6 10.6 22.6 15.6 C27.6 9.4 37.4 13.4 36 20.8 C43.6 21.4 43.6 32.6 35.4 33 Z'
const BUBBLE = 'M9 9 H39 C42 9 43 10.2 43 13 V27 C43 30 41.8 31 39 31 H25 L14.6 40 L16 31 H9 C6 31 5 29.8 5 27 V13 C5 10.2 6.2 9 9 9 Z'

export const SHAPES = {
  heart: { dab: { d: HEART, fill: PINK }, strokes: [{ d: HEART, pen: CORAL }] },
  star: { dab: { d: STAR, fill: LEMON }, strokes: [{ d: STAR, pen: GOLD }] },
  flower: { strokes: [{ d: 'M22.3 19.8 C15.5 13.6 18.3 5.1 23.7 7.0 C29.1 4.9 32.1 13.3 25.5 19.8 M27.6 21.3 C31.0 12.8 39.6 13.4 39.3 19.5 C42.8 24.4 36.0 29.6 28.5 24.3 M27.8 26.4 C36.8 27.7 39.8 36.2 34.4 37.7 C31.4 42.5 24.0 37.4 25.2 28.3 M22.7 28.3 C24.7 37.3 17.3 41.9 14.1 36.9 C8.4 35.1 11.0 26.8 20.2 26.4 M19.5 24.3 C11.7 28.8 4.4 23.6 7.9 19.1 C7.6 13.4 16.4 13.1 20.5 21.2', pen: CORAL }, { d: 'M24 21 C21.8 21 20.9 22.6 21 24 C21.1 26 22.6 27 24 27 C26 27 27.1 25.6 27 24 C26.9 22 25.6 21 24 21 Z', pen: GOLD }] },
  squiggle: { strokes: [{ d: 'M4 25 C8 15.6 12 15.8 16 24 C20 32.4 24 32.2 28 24 C32 15.8 36.4 16 44 23', pen: AQUA, width: 3 }] },
  burst: { strokes: [{ d: 'M11 33 L5 22 M21.6 28 L20.6 13 M31 33 L40 21.4', pen: GOLD, width: 3.4 }] },
  arrow: { strokes: [{ d: 'M5 14 C13 5.6 26 8 25 18 C24 26.4 12.6 25 15 17 C17.4 9 33 12 40 32 M30.6 29 L40.4 33 L43.4 22.6', pen: DEEP }] },
  hash: { strokes: [{ d: 'M19 7 L14.6 41 M33.4 7 L29 41 M8 17.6 H41.4 M6.6 30.4 H40', pen: GOLD, width: 3 }] },
  play: { dab: { d: GLOBE, fill: MINT }, strokes: [{ d: GLOBE, pen: AQUA }, { d: 'M19.6 16.4 L32 24 L19.6 31.8 Z', pen: DEEP }] },
  // the four headings
  bulb: { dab: { d: BULB, fill: LEMON }, strokes: [{ d: BULB, pen: DEEP }, { d: 'M18.6 37.6 H29.4 M20.6 42 H27.4', pen: DEEP }, { d: 'M19.6 19.6 L24 24 L28.4 19.6 M24 24 V32', pen: GOLD, width: 2 }] },
  question: { strokes: [{ d: 'M13.6 16 C13.8 3.6 34 3.8 34.2 16 C34.2 25 24 24.6 24 33.4', pen: CORAL, width: 3.6 }, { d: 'M24 42 h.01', pen: CORAL, width: 5 }] },
  pencil: { dab: { d: 'M12 29 L33 8 C35 6 41.4 12 39.5 14.5 L19 36 Z', fill: LEMON }, strokes: [{ d: 'M8 40.4 L12 29 L33 8 C35 6 41.4 12 39.5 14.5 L19 36 Z M12 29 L19 36 M29.6 11.4 L36.4 18.2', pen: DEEP }] },
  flag: { dab: { d: 'M13 7 C20 3 27 11 38 7 V25 C28 29 20 21 13 25 Z', fill: PINK }, strokes: [{ d: 'M13 43.4 V7 C20 3 27 11 38 7 V25 C28 29 20 21 13 25', pen: CORAL }, { d: 'M8 43.6 H18.4', pen: DEEP }] },
  // one for each project and folder
  laptop: { dab: { d: LAPTOP, fill: MINT }, strokes: [{ d: LAPTOP, pen: DEEP }, { d: 'M9 30.4 C5.6 30.6 4 33 4 35 C4 36.6 5 37.2 6.6 37.2 H41.4 C43 37.2 44 36.6 44 35 C44 33 42.4 30.6 39 30.4', pen: DEEP }, { d: 'M30 17 C27.6 13.2 21 13.2 18.6 17 M18 13.2 L18.4 17.4 L22.4 17 M18 22.4 C20.4 26.2 27 26.2 29.6 22.4 M30.2 26.4 L29.8 22 L25.8 22.4', pen: CORAL, width: 2 }] },
  tee: { dab: { d: TEE, fill: PINK }, strokes: [{ d: TEE, pen: DEEP }, { d: 'M19.4 25.4 H28.4 V34.6 H19.4 Z', pen: CORAL, width: 2 }, { d: 'M22 23.4 V27.4 M26 23.4 V27.4 M22 32.6 V36.6 M26 32.6 V36.6', pen: GOLD, width: 2 }] },
  suitcase: { dab: { d: CASE, fill: MINT }, strokes: [{ d: CASE, pen: DEEP }, { d: 'M18 17 V11 C18 8.6 19 8 21 8 H27 C29.2 8 30 8.6 30 11 V17 M13 17 V42 M35 17 V42', pen: DEEP }, { d: 'M24 35 C18 31 17 28 18 25.6 C19.4 23 22.8 23.6 24 26.4 C25.2 23.6 28.6 23 30 25.6 C31 28 30 31 24 35 Z', pen: CORAL, width: 2 }] },
  cap: { dab: { d: CAP, fill: LEMON }, strokes: [{ d: CAP, pen: DEEP }, { d: 'M12.6 23 V32.4 C18 38.4 29 38.4 34.4 32.4 V23', pen: DEEP }, { d: 'M43 18.6 V30 M43 30 L40.6 37 M43 30 L45.2 37 M43 30 V38', pen: CORAL, width: 2 }] },
  pin: { dab: { d: PIN, fill: LEMON }, strokes: [{ d: PIN, pen: DEEP }, { d: 'M24 26.6 C16.6 21.8 15.4 18.4 16.6 15.6 C18 12.6 22.4 13 24 16.6 C25.6 13 30 12.6 31.4 15.6 C32.6 18.4 31.4 21.8 24 26.6 Z', pen: CORAL }] },
  mugs: { dab: { d: 'M5 21 L19 18 L22 34 C22.2 37 21 38 19 38.4 L12 39.8 C10 40 8.6 39 8 37 Z', fill: LEMON }, strokes: [{ d: 'M5 21 L19 18 L22 34 C22.2 37 21 38 19 38.4 L12 39.8 C10 40 8.6 39 8 37 Z M6 26.4 C1 26.6 2 35.6 7.4 34.6', pen: DEEP }, { d: 'M43 21 L29 18 L26 34 C25.8 37 27 38 29 38.4 L36 39.8 C38 40 39.4 39 40 37 Z M42 26.4 C47 26.6 46 35.6 40.6 34.6', pen: DEEP }, { d: 'M24 12.4 V5 M17 13 L13.6 7 M31 13 L34.4 7', pen: CORAL }] },
  plane: { dab: { d: PLANE, fill: PINK }, strokes: [{ d: PLANE, pen: DEEP }, { d: 'M44 6 L22 28.5 L21.4 39.4 L27.6 33.8', pen: DEEP }, { d: 'M3 43 C6 36.6 10 37 10.6 41 C11 44.6 15.4 43.6 15.6 39', pen: AQUA }] },
  tooth: { dab: { d: TOOTH, fill: MINT }, strokes: [{ d: TOOTH, pen: DEEP }, { d: 'M18.4 17.6 h.01 M29.6 17.6 h.01', pen: DEEP, width: 4 }, { d: 'M19.6 22 C21.6 25.4 26.4 25.4 28.4 22', pen: CORAL }] },
  phone: { dab: { d: PHONE, fill: MINT }, strokes: [{ d: PHONE, pen: DEEP }, { d: 'M21 9.6 H27', pen: DEEP }, { d: 'M24 32 C16.4 26.8 15.4 23 16.6 20.2 C18 17.2 22.4 17.6 24 21.4 C25.6 17.6 30 17.2 31.4 20.2 C32.6 23 31.6 26.8 24 32 Z', pen: CORAL }] },
  camera: { dab: { d: CAMERA, fill: LEMON }, strokes: [{ d: CAMERA, pen: DEEP }, { d: 'M24 18.6 C19 18.6 16 22.4 16 27 C16 31.8 19.4 35 24 35 C29 35 32 31.4 32 27 C32 22 28.8 18.6 24 18.6 Z', pen: CORAL }, { d: 'M37.6 21 h.01', pen: DEEP, width: 4 }] },
  mic: { dab: { d: MIC, fill: LEMON }, strokes: [{ d: MIC, pen: DEEP }, { d: 'M10.6 21 C10.6 31 16 36 24 36 C32 36 37.4 31 37.4 21 M24 36 V43 M16 43.4 H32', pen: DEEP }, { d: 'M17.4 13 H23.4 M17.4 18.4 H23.4', pen: CORAL, width: 2 }] },
  headphones: { dab: { d: 'M8 27 C13 25.4 15 27 15.4 31 L16 37 C16 41 14 42 11.6 41.4 C8 41 7 37 7 33 Z M40 27 C35 25.4 33 27 32.6 31 L32 37 C32 41 34 42 36.4 41.4 C40 41 41 37 41 33 Z', fill: PINK }, strokes: [{ d: 'M7.4 31 C4 13 14 5.4 24 5.4 C34 5.4 44 13 40.6 31', pen: DEEP }, { d: 'M8 27 C13 25.4 15 27 15.4 31 L16 37 C16 41 14 42 11.6 41.4 C8 41 7 37 7 33 Z M40 27 C35 25.4 33 27 32.6 31 L32 37 C32 41 34 42 36.4 41.4 C40 41 41 37 41 33 Z', pen: CORAL }] },
  globe: { dab: { d: GLOBE, fill: MINT }, strokes: [{ d: GLOBE, pen: DEEP }, { d: 'M6.6 24 H41.4 M24 6 C14 14.6 14 33.4 24 42 C34 33.4 34 14.6 24 6', pen: AQUA, width: 2 }] },
  cloud: { dab: { d: CLOUD, fill: MINT }, strokes: [{ d: CLOUD, pen: AQUA }] },
  bubble: { dab: { d: BUBBLE, fill: PINK }, strokes: [{ d: BUBBLE, pen: DEEP }, { d: 'M15 20 h.01 M24 20 h.01 M33 20 h.01', pen: CORAL, width: 4.4 }] },
} satisfies Record<string, Shape>

export type DoodleName = keyof typeof SHAPES
