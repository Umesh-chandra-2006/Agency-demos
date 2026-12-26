import { useId, useState } from 'react'
import { plans, sunPatches } from './plan'
import type { Letter } from './plan'
import { FlatDrawing } from './drawings'

const clock = (h: number) => { const m = Math.round((h % 1) * 60), x = Math.floor(h); return `${((x + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${x < 12 ? 'am' : 'pm'}` }
const list = (a: string[]) => (a.length < 2 ? a[0] : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`)

/** Which rooms get direct sun at this hour, as a sentence. */
export function sunWords(letter: Letter, hour: number) {
  const names = [...new Set(sunPatches(plans[letter], hour).filter((s) => s.deep).map((s) => s.room.name.toLowerCase()))]
  return names.length ? `Direct sun in the ${list(names)}.` : 'No sun reaches past the window ledges. Bright, even daylight.'
}
export function SunPlan({ letter, start = 9, mark }: { letter: Letter; start?: number; mark?: string }) {
  const [hour, setHour] = useState(start)
  const id = useId()
  return (
    <div className="sunplan">
      <FlatDrawing letter={letter} hour={hour} mark={mark} names />
      <label htmlFor={id} className="mt-4 flex items-baseline justify-between gap-4 font-medium"><span>Time of day</span><span className="text-2xl tabular-nums">{clock(hour)}</span></label>
      <input id={id} type="range" min={6.5} max={17.5} step={0.5} value={hour} aria-valuetext={clock(hour)} onChange={(e) => setHour(Number(e.target.value))} className="range" style={{ '--fill': `${((hour - 6.5) / 11) * 100}%` } as React.CSSProperties} />
      <p className="sun-words" role="status">{sunWords(letter, hour)}</p>
      <p className="fine">North is up. Worked out for an equinox day in Hyderabad, without nearby buildings.</p>
    </div>
  )
}
