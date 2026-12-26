import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { useMedia, useReducedMotion } from '@shared/hooks'
import { areaById } from './data'
import type { AreaId } from './data'
import { back, front } from './figure'

const VB = { w: 320, h: 750 }
export type Side = 'front' | 'back'

type Props = {
  side: Side
  area: AreaId | null
  onPick: (id: AreaId) => void
  stage: RefObject<HTMLDivElement | null>
  card: RefObject<HTMLDivElement | null>
}

/** Where the zoomed group moves a point of the drawing. */
function view(area: { x: number; y: number } | undefined, phone: boolean) {
  if (!area) return { s: 1, x: 0, y: 0 }
  if (phone) {
    // Phones get a cropped window, so centre the area and stay inside the figure.
    const s = 1.7
    return { s, x: 160 - (160 + (area.x - 160) * 0.5) * s, y: Math.min(6, Math.max(750 - 752 * s, 375 - area.y * s)) }
  }
  const s = 1.22
  const toX = 160 + (area.x - 160) * 0.6
  const toY = area.y + (375 - area.y) * 0.3
  return { s, x: toX - area.x * s, y: toY - area.y * s }
}

export function BodyMap({ side, area, onPick, stage, card }: Props) {
  const parts = side === 'front' ? front : back
  const part = parts.find((p) => p.id === area)
  const phone = useMedia('(max-width: 899px)')
  const calm = useReducedMotion()
  const svg = useRef<SVGSVGElement>(null)
  const [line, setLine] = useState<{ d: string; x: number; y: number; key: string } | null>(null)
  const [turning, setTurning] = useState(false)
  const [shown, setShown] = useState(side)
  const [hover, setHover] = useState<AreaId | null>(null)
  const v = view(part, phone)

  // Turn the figure: narrow to an edge, swap the drawing, widen again.
  useEffect(() => {
    if (side === shown) return
    if (calm) return setShown(side)
    setTurning(true)
    const t = setTimeout(() => {
      setShown(side)
      setTurning(false)
    }, 170)
    return () => clearTimeout(t)
  }, [side, shown, calm])

  // The line is worked out from the final zoom, so it can draw while the figure is still moving.
  useLayoutEffect(() => {
    if (!part) return setLine(null)
    const draw = () => {
      if (!svg.current || !stage.current || !card.current) return
      const S = stage.current.getBoundingClientRect()
      const B = svg.current.getBoundingClientRect()
      const C = card.current.getBoundingClientRect()
      const k = B.width / VB.w
      const x = B.left - S.left + (part.x * v.s + v.x) * k
      const y = B.top - S.top + (part.y * v.s + v.y) * k
      let d: string
      if (C.left > B.right - 40) {
        const ex = C.left - S.left
        const ey = Math.min(Math.max(y, C.top - S.top + 40), C.bottom - S.top - 40)
        const mid = x + (ex - x) * 0.55
        d = `M${x} ${y}C${mid} ${y} ${mid} ${ey} ${ex} ${ey}`
      } else {
        const ex = C.left - S.left + C.width - 56
        const ey = C.top - S.top
        d = `M${x} ${y}C${ex} ${y} ${ex} ${y + (ey - y) * 0.4} ${ex} ${ey}`
      }
      setLine({ d, x, y, key: side + part.id })
    }
    draw()
    const ro = new ResizeObserver(draw)
    ro.observe(stage.current!)
    if (card.current) ro.observe(card.current)
    return () => ro.disconnect()
  }, [part?.id, side, phone, v.s, v.x, v.y, stage, card])

  const drawn = shown === 'front' ? front : back

  return (
    <>
      <div className="figure-box">
      <svg ref={svg} viewBox={`0 0 ${VB.w} ${VB.h}`} className="figure" role="group" aria-label={`Body, ${side} view`}>
        <g className="figure-zoom" style={{ transform: `translate(${v.x}px, ${v.y}px) scale(${v.s})` }}>
          <g className="figure-turn" data-turning={turning || undefined}>
            {drawn.map((p) => {
              const a = areaById(p.id)!
              return (
                <g
                  key={p.id}
                  role="button"
                  tabIndex={0}
                  aria-label={a.label}
                  aria-pressed={area === p.id}
                  className="part"
                  data-area={p.id}
                  onClick={() => onPick(p.id)}
                  onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(p.id)}
                  onPointerLeave={() => setHover(null)}
                  onKeyDown={(e) => {
                    if (e.key !== 'Enter' && e.key !== ' ') return
                    e.preventDefault()
                    onPick(p.id)
                  }}
                >
                  <path d={p.d} className="part-hit" />
                  <path d={p.d} className="part-shape" />
                </g>
              )
            })}
            <g className="figure-detail" aria-hidden="true">
              {shown === 'front' ? (
                <path d="M141 62h.1M179 62h.1M152 90h16M160 300h.1" />
              ) : (
                <path d="M160 152v80M160 262v64M137 172c-5 14-3 30 5 40M183 172c5 14 3 30-5 40M160 372v32" />
              )}
            </g>
          </g>
        </g>
      </svg>
      {hover && !area && <p className="figure-tip" aria-hidden="true">{areaById(hover)!.label}</p>}
      </div>
      {line && (
        <svg className="thread" aria-hidden="true">
          <path key={line.key} d={line.d} pathLength={1} />
          <circle key={line.key + 'c'} cx={line.x} cy={line.y} r="7" />
        </svg>
      )}
    </>
  )
}
