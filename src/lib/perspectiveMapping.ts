// Map a flat w x h rectangle onto any four-cornered quad with a CSS matrix3d
// (a projective homography). Used to lay the live portfolio UI exactly onto
// the laptop screen inside the video. Apply with transform-origin: 0 0.
import type { ScreenQuad } from '../sections/Hero/heroCoordinates'

/** Solve the 8x8 system for the homography taking the unit corners to the quad. */
function solve(A: number[][], b: number[]) {
  const n = b.length
  const M = A.map((row, i) => [...row, b[i]])
  for (let c = 0; c < n; c++) {
    let p = c
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r
    ;[M[c], M[p]] = [M[p], M[c]]
    for (let r = 0; r < n; r++) {
      if (r === c) continue
      const f = M[r][c] / M[c][c]
      for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]
    }
  }
  return M.map((row, i) => row[n] / row[i])
}

export function quadToMatrix3d(w: number, h: number, q: ScreenQuad): string {
  const src = [
    [0, 0],
    [w, 0],
    [w, h],
    [0, h],
  ]
  const dst = [q.topLeft, q.topRight, q.bottomRight, q.bottomLeft]
  const A: number[][] = []
  const b: number[] = []
  for (let i = 0; i < 4; i++) {
    const [x, y] = src[i]
    const { x: u, y: v } = dst[i]
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y])
    b.push(u)
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y])
    b.push(v)
  }
  const [a, bb, c, d, e, f, g, hh] = solve(A, b)
  // x' = (a x + b y + c) / (g x + h y + 1), column-major for CSS
  const m = [a, d, 0, g, bb, e, 0, hh, 0, 0, 1, 0, c, f, 0, 1]
  return `matrix3d(${m.map((v) => +v.toFixed(10)).join(',')})`
}
