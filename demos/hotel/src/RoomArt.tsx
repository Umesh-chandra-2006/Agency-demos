import { beds, corners, heats, meals, rooms, views } from './data'
import type { Room, RoomId, View } from './data'

function Outside({ v }: { v: View }) {
  if (v === 'forest') return <g><path d="M0 0H260V190H0Z" fill="#C7D6D2" />{[[20, 210, 1], [75, 200, 1.25], [140, 215, 1.1], [200, 200, 1.35], [248, 212, 1]].map(([x, y, s]) => <path key={x} transform={`translate(${x} ${y}) scale(${s})`} d="M0-170 16-128 10-130 26-92 17-95 36-52 22-56 46 0H-46L-22-56-36-52-17-95-26-92-10-130-16-128Z" fill={x % 2 ? '#3E6A5B' : '#5A8370'} />)}</g>
  if (v === 'valley') return <g><path d="M0 0H260V190H0Z" fill="#DCE7E8" /><path d="M0 76C50 50 90 62 130 48S220 60 260 40V190H0Z" fill="#A9BDBB" />{[90, 112, 134, 156, 178].map((y, i) => <path key={y} d={`M0 ${y}C60 ${y - 14} 120 ${y + 12} 180 ${y - 6}S240 ${y + 4} 260 ${y - 4}V190H0Z`} fill={['#B5C48C', '#9DB377', '#B9C47B', '#8FAA68', '#7C9A5C'][i]} />)}<path d="M150 190C140 160 190 150 170 128 156 112 190 104 184 92" fill="none" stroke="#F1E6CB" strokeWidth="5" /></g>
  return <g><path d="M0 0H260V190H0Z" fill="#BCD0E2" /><path d="M0 130 34 84 58 104 104 40 132 78 160 56 196 100 222 76 260 116V190H0Z" fill="#8E9CB8" /><path d="M104 40 132 78 120 76 108 62 98 80 86 65ZM34 84 47 95 36 98 26 95ZM160 56 180 80 166 78 156 88 147 67ZM222 76 240 95 226 96 214 88Z" fill="#fff" /><path d="M0 146C60 126 130 150 260 132V190H0Z" fill="#5E7F72" /></g>
}
/** The room as it is set up. Every choice moves something in the picture. */
export function RoomArt({ room, opts }: { room: RoomId; opts: Room }) {
  const big = room === 'himal', blanket = { deodar: '#2F5A4A', burans: '#A81F39', himal: '#46304F' }[room]
  const bed = (x: number, w: number) => (
    <g transform={`translate(${x} 0)`}><path d={`M-8 268H${w + 8}V350H-8Z`} fill="#7C5138" /><path d={`M0 300C0 292 6 288 14 288H${w - 14}C${w - 6} 288 ${w} 292 ${w} 300V392H0Z`} fill="#FBFAF6" />
      {(w > 200 ? [20, w / 2 + 8] : [w / 2 - 42]).map((p) => <path key={p} d={`M${p} 286C${p + 2} 270 ${p + 82} 270 ${p + 84} 286L${p + 86} 306H${p - 2}Z`} fill="#fff" stroke="#D9DBE2" strokeWidth="2" />)}
      <path d={`M-4 324C${w * 0.3} 316 ${w * 0.7} 332 ${w + 4} 322V402H-4Z`} fill={blanket} /><path d={`M-4 340C${w * 0.3} 332 ${w * 0.7} 348 ${w + 4} 338V346C${w * 0.7} 356 ${w * 0.3} 340-4 348Z`} fill="#F0D58A" /><path d={`M-4 366C${w * 0.3} 358 ${w * 0.7} 374 ${w + 4} 364V370C${w * 0.7} 380 ${w * 0.3} 364-4 372Z`} fill="#E4E5EA" />
      <path d={`M-4 402H${w + 4}V412H-4ZM2 412h10v14H2zM${w - 12} 412h10v14h-10z`} fill="#5E3B29" />
      {opts.heat === 'blanket' && <g fill="none" stroke="#FFB25A" strokeWidth="4" strokeLinecap="round">{[0.25, 0.5, 0.75].map((k) => <path key={k} d={`M${w * k} 314c-9-9 9-15 0-25`} />)}</g>}</g>
  )
  return (
    <svg className="room-art" viewBox="0 0 720 460" role="img" aria-label={`${rooms[room].name}: ${beds[opts.bed].name.toLowerCase()}, window onto the ${views[opts.view].name.toLowerCase()}, ${heats[opts.heat].name.toLowerCase()}, ${corners[opts.corner].name.toLowerCase()}, ${meals[opts.meals].name.toLowerCase()}`}>
      <path d="M0 0H720V350H0Z" fill="#E9DCC6" /><path d="M0 0H720V26H0Z" fill="#8A5B3E" /><path d="M90 0h16v26H90zM300 0h16v26h-16zM510 0h16v26h-16z" fill="#6D4630" />
      <g fill="#D8C7AC">{[[30, 60], [58, 88], [640, 70], [668, 98], [34, 200], [662, 210], [420, 52]].map(([x, y]) => <path key={`${x}${y}`} d={`M${x} ${y}h26v12h-26z`} />)}</g>
      <path d="M0 350H720V460H0Z" fill="#A87448" /><path d="M0 376H720M0 408H720M0 442H720M140 350v26M420 350v26M600 376v32M260 376v32M90 408v34M500 408v34M330 442v18" stroke="#8A5B3E" strokeWidth="2.500" />
      <ellipse cx="380" cy="424" rx="200" ry="24" fill="#C9CBDC" /><ellipse cx="380" cy="424" rx="172" ry="17" fill="none" stroke="#56626E" strokeWidth="3" strokeDasharray="12 9" />
      <g transform={big ? 'translate(60 52) scale(1.180)' : 'translate(84 62)'}><path d="M-12-12H272V202H-12Z" fill="#7C5138" /><svg width="260" height="190" viewBox="0 0 260 190"><g key={opts.view} className="fade-in"><Outside v={opts.view} /></g></svg><path d="M126 0h8v190h-8zM0 92h260v6H0z" fill="#7C5138" /><path d="M-20 200H280V212H-20Z" fill="#6D4630" /><g><path d="M226 200c-6-14-4-26 4-30 8 4 10 16 4 30z" fill="#4C7A4A" /><path d="M218 184h24l-4 18h-16z" fill="#B8603E" /></g></g>
      <g key={opts.heat} className="fade-in">
        {opts.heat === 'stove' && <g transform="translate(628 0)"><path d="M-8 0H8V250H-8Z" fill="#2E3238" /><path d="M-34 250H34L40 372H-40Z" fill="#3B4047" /><path d="M-22 280H22V330H-22Z" fill="#20242A" /><path d="M0 284C14 300 18 312 12 326H-12C-18 314-8 306 0 284Z" fill="#F28A35" /><path d="M0 302C6 310 8 318 5 326H-5C-8 318-3 312 0 302Z" fill="#FFE08A" /><path d="M-40 372h12v26h-12zM28 372h12v26H28zM-40 246H40V254H-40Z" fill="#2E3238" /></g>}
        {opts.heat === 'oil' && <g transform="translate(596 300)"><path d="M0 84h76v8H0z" fill="#56626E" />{[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={2 + i * 12.500} y="0" width="10" height="84" rx="5" fill="#F4F4F7" stroke="#B9BDC9" strokeWidth="2" />)}<circle cx="8" cy="98" r="6" fill="#34404C" /><circle cx="68" cy="98" r="6" fill="#34404C" /></g>}
      </g>
      <g key={'b' + opts.bed} className="fade-in">{opts.bed === 'double' ? bed(210, 250) : <>{bed(176, 136)}{bed(346, 136)}</>}</g>
      <g key={'c' + opts.corner} className="fade-in">{opts.corner === 'desk'
        ? <g transform="translate(20 268)"><path d="M0 40H130V50H0ZM8 50h9v96H8zM113 50h9v96h-9z" fill="#6D4630" /><path d="M20 40c0-22 6-32 20-34l8 16-20 4 2 14z" fill="#A81F39" /><path d="M14 36h24v5H14z" fill="#34404C" /><path d="M58 34h44v6H58zM62 28h38v6H62z" fill="#E4E5EA" /><path d="M46 92h52v8H46zM52 100h7v46h-7zM86 100h7v46h-7zM88 46h9v48h-9z" fill="#8A5B3E" /></g>
        : <g transform="translate(16 262)"><path d="M10 26C10 4 74 4 78 26L84 92H6Z" fill="#46304F" /><path d="M-4 74C-4 60 14 60 16 76V92H90V76C92 60 110 60 110 74V126H-4Z" fill="#5C4468" /><path d="M16 88C40 78 70 78 90 88V104H16Z" fill="#7A6189" /><path d="M4 126h9v18H4zM92 126h9v18h-9zM112 120h44v13h-44zM116 133h7v14h-7zM146 133h7v14h-7z" fill="#5E3B29" /><path d="M36 82l26-8 24 8-24 8z" fill="#F4F4F7" /></g>}</g>
      <g key={'m' + opts.meals} className="fade-in" transform="translate(512 372)"><path d="M-20 24H84V32H-20ZM-12 32h7v38h-7zM68 32h7v38h-7z" fill="#6D4630" /><path d="M-8 8H14V24H-6Z" fill="#fff" /><path d="M14 11c8 0 8 9 0 9" fill="none" stroke="#fff" strokeWidth="3" /><path d="M-2 3c-3-5 3-8 0-13M6 3c-3-5 3-8 0-13" stroke="#fff" strokeWidth="2.500" fill="none" opacity=".9" />
        {opts.meals !== 'breakfast' && <g><ellipse cx="38" cy="22" rx="20" ry="4" fill="#C9CBDC" /><path d="M24 19c2-14 26-14 28 0z" fill="#C97A2B" /></g>}{opts.meals === 'all' && <g><path d="M60 24V4C60-2 80-2 80 4V24Z" fill="#B9BDC9" /><path d="M60 12h20M60 4h20" stroke="#717D89" strokeWidth="2" /></g>}</g>
    </svg>
  )
}
