// The jar: glass with folded letters inside, a yellow ribbon round the neck and
// a label that is asking for it.
import { useId } from 'react'

const BODY = 'M74 74h92v16c0 14 36 18 36 52v126c0 20-14 32-34 32H72c-20 0-34-12-34-32V142c0-34 36-38 36-52Z'
/** Folded letters in the jar: x, y, tilt, paper. */
const INSIDE: [number, number, number, string][] = [
  [58, 258, -8, '#fbf7ea'], [104, 264, 6, '#f9ec8e'], [146, 256, -12, '#fbf7ea'], [70, 232, 18, '#cdeeea'], [122, 236, -5, '#fbf7ea'],
  [152, 226, 22, '#f9ec8e'], [54, 204, -20, '#fbf7ea'], [92, 152, 14, '#fbf7ea'], [132, 148, -16, '#cdeeea'], [68, 168, -28, '#f9ec8e'],
]

export function JarArt({ open, empty }: { open: boolean; empty: boolean }) {
  const id = useId()
  return (
    <svg viewBox="0 0 240 320" className={`jar-art ${open ? 'jar-art-open' : ''}`} aria-hidden>
      <defs>
        <clipPath id={`${id}c`}><path d={BODY} /></clipPath>
        <linearGradient id={`${id}g`} x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".72" />
          <stop offset=".16" stopColor="#dff5f2" stopOpacity=".3" />
          <stop offset=".8" stopColor="#bfe6e2" stopOpacity=".26" />
          <stop offset="1" stopColor="#8fcfca" stopOpacity=".62" />
        </linearGradient>
        <radialGradient id={`${id}w`} cx=".5" cy=".7" r=".6">
          <stop offset="0" stopColor="#ffd84a" stopOpacity=".85" />
          <stop offset="1" stopColor="#ffd84a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}s`} x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".85" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}l`} x1="0" x2="1">
          <stop offset="0" stopColor="#0a4f4d" /><stop offset=".25" stopColor="#3b9a95" /><stop offset=".45" stopColor="#0d6b68" /><stop offset="1" stopColor="#083f3d" />
        </linearGradient>
      </defs>
      <ellipse cx="120" cy="303" rx="88" ry="8" fill="#b97f06" opacity=".24" />
      <g clipPath={`url(#${id}c)`}>
        <rect x="30" y="70" width="180" height="240" fill={`url(#${id}w)`} className="jar-light" />
        <g className="jar-inside" style={{ opacity: empty ? 0 : 1 }}>
          {INSIDE.map(([x, y, r, fill]) => (
            <g key={`${x}${y}`} transform={`rotate(${r} ${x + 20} ${y + 14})`}>
              <rect x={x} y={y} width="46" height="32" rx="3" fill={fill} stroke="#c9b98d" strokeWidth=".8" />
              <path d={`M${x} ${y + 12}h46`} stroke="#c9b98d" strokeWidth="1" />
            </g>
          ))}
        </g>
      </g>
      <path d={BODY} fill={`url(#${id}g)`} stroke="#5fb3ae" strokeWidth="2.2" />
      <path d="M52 152c0-20 10-27 18-32" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity=".9" />
      <path d="M52 172v74" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity=".62" />
      <path d="M190 160v92" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".75" />
      <rect x="69" y="64" width="102" height="13" rx="6.5" fill="#e9f8f6" stroke="#5fb3ae" strokeWidth="2" />
      {/* ribbon */}
      <path d="M71 85c30 8 68 8 98 0v15c-30 8-68 8-98 0Z" fill="#f7d92f" stroke="#d8b713" strokeWidth="1.2" />
      <path d="M122 99c-8 14-18 24-30 32l3-13-13-1c14-5 24-12 30-20Zm8 0c6 15 15 25 27 33l-4-13 13-2c-13-4-22-10-28-19Z" fill="#eac91c" stroke="#d8b713" strokeWidth="1" />
      <path d="M126 96c-10-18-34-22-39-12s18 20 39 12Zm0 0c10-18 34-22 39-12s-18 20-39 12Z" fill="#f7e34b" stroke="#d8b713" strokeWidth="1.2" />
      <ellipse cx="126" cy="95" rx="8" ry="7" fill="#f7d92f" stroke="#d8b713" strokeWidth="1.2" />
      {/* label */}
      <g transform="rotate(-3 120 206)">
        <rect x="58" y="158" width="124" height="96" rx="7" fill="#fffdf3" stroke="#e1c94a" strokeWidth="2.4" />
        <rect x="64" y="164" width="112" height="84" rx="4" fill="none" stroke="#e1c94a" strokeWidth="1" strokeDasharray="4 4" />
        <text x="120" y="201" textAnchor="middle" className="jar-label">Do not</text>
        <text x="120" y="235" textAnchor="middle" className="jar-label">open</text>
      </g>
      {/* a shine that crosses the glass */}
      <g clipPath={`url(#${id}c)`}>
        <g transform="rotate(18 120 190)">
          <rect x="-130" y="20" width="62" height="340" fill={`url(#${id}s)`} className="jar-shine" />
          <rect x="-130" y="20" width="86" height="340" fill={`url(#${id}s)`} className="jar-shine-hot" />
        </g>
      </g>
      {/* lid */}
      <g className="jar-lid">
        <rect x="64" y="36" width="112" height="31" rx="7" fill={`url(#${id}l)`} />
        <path d="M76 43v17M88 43v17M100 43v17M112 43v17M124 43v17M136 43v17M148 43v17M160 43v17" stroke="#fff" strokeOpacity=".2" strokeWidth="2.4" strokeLinecap="round" />
        <rect x="70" y="32" width="100" height="8" rx="4" fill="#1a8682" />
      </g>
    </svg>
  )
}
