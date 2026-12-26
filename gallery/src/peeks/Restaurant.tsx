import { useState } from 'react'
import { dishById } from '../../../demos/restaurant/src/data'
import { DishArt, DishPic } from '../../../demos/restaurant/src/DishArt'

const spots: [string, number, number, number][] = [
  ['matta', 190, 205, 1.05], ['sambar', 330, 205, 0.78], ['pachadi', 235, 82, 0.62], ['thoran', 315, 78, 0.62], ['palada', 405, 90, 0.66], ['mango', 140, 100, 0.55],
]

/** A small leaf: tap a dish below to serve it, tap again to take it away. */
export function RestaurantPeek() {
  const [on, setOn] = useState<string[]>(['matta', 'pachadi'])
  return (
    <div className="peek-leaf">
      <svg viewBox="0 0 480 290" role="img" aria-label={`Banana leaf with ${on.map((id) => dishById(id)!.name.toLowerCase()).join(', ') || 'nothing on it'}`}>
        <path d="M6 146C50 40 170 8 300 10L456 18Q474 20 474 40V250Q474 270 456 272L300 280C170 284 50 250 6 146Z" fill="#176C3E" />
        <path d="M6 146C160 140 320 140 474 143" stroke="#A9C96B" strokeWidth="6" fill="none" />
        {spots.map(([id, x, y, s]) => (
          <g key={id} className="peek-dish" data-on={on.includes(id) || undefined} style={{ transform: `translate(${x}px, ${y}px) scale(${on.includes(id) ? s : s * 0.9})` }}><DishArt dish={dishById(id)!} /></g>
        ))}
      </svg>
      <ul>
        {spots.map(([id]) => (
          <li key={id}>
            <button type="button" aria-pressed={on.includes(id)} onClick={() => setOn(on.includes(id) ? on.filter((x) => x !== id) : [...on, id])}>
              <DishPic dish={dishById(id)!} />{dishById(id)!.name}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
