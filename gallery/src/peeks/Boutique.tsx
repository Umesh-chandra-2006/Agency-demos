import { useState } from 'react'
import { colours, prints } from '../../../demos/boutique/src/data'
import type { ColourId, Print } from '../../../demos/boutique/src/data'
import { Blouse, Dupatta, Form, Jewel, Lehenga } from '../../../demos/boutique/src/Garment'

const shades: ColourId[] = ['rani', 'indigo', 'haldi', 'aqua', 'jamun']
const cloths: Print[] = ['jaal', 'bandhani', 'leheriya', 'buti']
const next = <T,>(list: T[], x: T) => list[(list.indexOf(x) + 1) % list.length]

/** Tap a piece on the dress form to change its cloth, or pick a colour for the skirt. */
export function BoutiquePeek() {
  const [skirt, setSkirt] = useState<{ colour: ColourId; print: Print }>({ colour: 'rani', print: 'jaal' })
  const [drape, setDrape] = useState<Print>('leheriya')
  const top: ColourId = skirt.colour === 'indigo' ? 'rani' : 'indigo'
  return (
    <div className="peek-form">
      <svg viewBox="20 24 360 616" role="img" aria-label={`Dress form in a ${colours[skirt.colour].name.toLowerCase()} ${prints[skirt.print].toLowerCase()} lehenga`}>
        <g fill="#B9AEDE"><Form /></g>
        <Blouse look={{ colour: top, print: 'plain', fabric: 'silk' }} uid="gbt" />
        <Lehenga look={{ ...skirt, fabric: 'silk' }} uid="gbs" />
        <Dupatta look={{ colour: skirt.colour === 'haldi' ? 'coral' : 'haldi', print: drape, fabric: 'georgette' }} uid="gbd" />
        <Jewel shape="haar" colour="gold" />
      </svg>
      <div>
        <fieldset><legend>Skirt colour</legend>{shades.map((c) => <label key={c}><input type="radio" name="peek-shade" checked={skirt.colour === c} onChange={() => setSkirt({ ...skirt, colour: c })} aria-label={colours[c].name} /><span style={{ background: colours[c].hex }} /></label>)}</fieldset>
        <button type="button" onClick={() => setSkirt({ ...skirt, print: next(cloths, skirt.print) })}>Change the skirt print</button>
        <button type="button" onClick={() => setDrape(next(cloths, drape))}>Change the dupatta</button>
      </div>
    </div>
  )
}
