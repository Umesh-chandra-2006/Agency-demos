import { useState } from 'react'
import { Dog } from '../../../demos/hotel/src/Hill'

const path = 'M250 372C340 350 350 312 260 288 150 262 130 226 230 204 320 184 330 158 270 138'
const mix = (t: number, list: [number, number][]) => { let i = 0; while (i < list.length - 2 && t > list[i + 1][0]) i++; const [a, x] = list[i], [b, y] = list[i + 1]; return x + ((y - x) * Math.max(0, Math.min(1, (t - a) / (b - a)))) }
/** One slider walks the dog up the hill and moves the day from fog to stars. */
export function HotelPeek() {
  const [t, setT] = useState(38)
  const mins = 370 + Math.round((t * 8.9) / 10) * 10, h = Math.floor(mins / 60), clock = `${h % 12 || 12}:${String(mins % 60).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`
  const dusk = mix(t, [[60, 0], [82, 1]]), night = mix(t, [[72, 0], [100, 1]]), fog = mix(t, [[0, 1], [35, 0]])
  return (
    <div className="peek-hill">
      <svg viewBox="0 0 480 380" role="img" aria-label={`Terraced hill at ${clock}`}>
        <path d="M0 0H480V380H0Z" fill="#CFE0E6" /><path d="M0 0H480V200H0Z" fill="#E9A777" opacity={dusk * 0.8} /><path d="M0 0H480V240H0Z" fill="#221D38" opacity={night} />
        <g fill="#fff" opacity={night}>{[[40, 30, 1.6], [92, 62, 1], [140, 22, 1.2], [205, 48, 1.8], [262, 20, 1], [318, 58, 1.3], [372, 26, 1.7], [438, 50, 1.1], [410, 82, 1], [60, 88, 1.2]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}</g>
        <path d="M0 130 60 92 96 112 168 58 214 100 262 78 322 116 380 74 480 128V200H0Z" fill="#9AA5C0" /><path d="M168 58 214 100 194 96 178 84 160 98 146 74ZM380 74 414 92 394 98 376 88 362 87Z" fill="#fff" /><path d="M0 130 60 92 96 112 168 58 214 100 262 78 322 116 380 74 480 128V200H0Z" fill="#221D38" opacity={night * 0.5} />
        {['#8FA869', '#A5B86F', '#8FA869', '#B4C27B', '#94AC67', '#A9BA70'].map((c, i) => <g key={i}><path d={`M0 ${148 + i * 40}C120 ${132 + i * 41} 330 ${154 + i * 40} 480 ${138 + i * 41}V380H0Z`} fill="#6E685F" /><path d={`M0 ${157 + i * 40}C120 ${141 + i * 41} 330 ${163 + i * 40} 480 ${147 + i * 41}V380H0Z`} fill={c} /></g>)}
        <path d={path} fill="none" stroke="#F3E8CE" strokeWidth="15" />
        {[[52, 262, 1.1], [428, 300, 1.3], [400, 196, 0.8], [82, 350, 1.2]].map(([x, y, s]) => <path key={x} transform={`translate(${x} ${y}) scale(${s})`} d="M0-78 12-54 7-56 20-32 13-34 28-6H4V4H-4V-6H-28L-13-34-20-32-7-56-12-54Z" fill="#33604F" />)}
        <g transform="translate(330 246)"><path d="M0 0H84V38H0Z" fill="#F2E3C8" /><path d="M-8 2 10-20H74L92 2Z" fill="#46525E" /><path d="M36 14H50V38H36Z" fill="#7C5138" /><path d="M10 12H26V27H10ZM60 12H76V27H60Z" fill="#6C7F8D" /></g>
        <path d="M0 146C120 130 330 152 480 136V380H0Z" fill="#221D38" opacity={night * 0.62} />
        <g opacity={dusk} fill="#FFD46E"><path d="M340 258H356V273H340ZM390 258H406V273H390Z" /><circle cx="270" cy="124" r="34" fill="#FFB25A" opacity=".35" /><path d="M270 98C284 114 288 124 282 134H258C252 122 262 114 270 98Z" fill="#F28A35" /></g>
        <g opacity={fog} fill="#ECEDF1"><ellipse cx={90 - (1 - fog) * 120} cy="180" rx="190" ry="62" opacity=".85" /><ellipse cx={400 + (1 - fog) * 120} cy="250" rx="200" ry="56" opacity=".8" /><ellipse cx={120 - (1 - fog) * 120} cy="340" rx="220" ry="42" opacity=".75" /></g>
        <g style={{ offsetPath: `path("${path}")`, offsetDistance: `${2 + t * 0.9}%`, offsetRotate: '0deg' }}><svg x="-28" y="-33" width="56" height="37" overflow="visible"><Dog /></svg></g>
      </svg>
      <label><span>Time of day</span><b>{clock}</b><input type="range" min="0" max="100" value={t} aria-valuetext={clock} onChange={(e) => setT(Number(e.target.value))} /></label>
    </div>
  )
}
