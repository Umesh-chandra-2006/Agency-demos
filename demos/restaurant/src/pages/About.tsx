import { useState } from 'react'
import { Link } from '@shared/router'
import { allergens, dishes, heatNames, kinds } from '../data'
import type { Allergen } from '../data'
import { Head } from '../ui'

export function About() {
  const [mark, setMark] = useState<Allergen | ''>('')
  return (
    <main id="main">
      <Head title="Our kitchen"><p className="mt-4 max-w-[56ch] text-xl">Nine stoves, one grinding stone and a rule that nothing is cooked before 10 in the morning.</p></Head>
      <section className="wrap grid gap-10 py-14 md:grid-cols-3">
        {[['Coconut, all day', 'We grate it fresh in three rounds. If a curry tastes different at dinner, that is why.'], ['Two sides, two sets of vessels', 'Veg and non-veg are cooked on separate stoves with separate ladles. They share one kitchen and one fryer room.'], ['Seconds are normal', 'Rice, sambar and thoran are refilled free when you eat here. Fold the leaf in half when you have had enough.']].map(([t, d]) => <div key={t}><h2 className="sign text-3xl">{t}</h2><p className="mt-2 text-lg">{d}</p></div>)}
      </section>
      <section className="bg-chilli py-14 text-white"><div className="wrap"><h2 className="sign text-5xl">What our heat levels mean</h2>
        <dl className="mt-6 grid gap-4 text-lg md:grid-cols-5">{['No chilli at all, green or red.', 'A little black pepper for smell.', 'One green chilli in the pan.', 'Red chilli powder, a full spoon.', 'Red chilli, green chilli and pepper together.'].map((t, i) => <div key={t}><dt className="text-xl font-bold">{heatNames[i]}</dt><dd>{t}</dd></div>)}</dl></div></section>
      <section className="wrap py-14">
        <h2 className="sign text-5xl">Allergens, dish by dish</h2>
        <p className="mt-3 max-w-[60ch] text-lg">Pick one to light up its column. Our kitchen handles all seven, so we cannot promise that traces are absent. Please tell the person serving you.</p>
        <fieldset className="picks tight mt-5"><legend className="sr-only">Highlight an allergen</legend>{allergens.map((a) => <label key={a}><input type="radio" name="mark" checked={mark === a} onChange={() => setMark(a)} />{a}</label>)}</fieldset>
        <div className="grid-scroll" tabIndex={0} role="region" aria-label="Allergen table">
          <table>
            <thead><tr><th scope="col">Dish</th>{allergens.map((a) => <th key={a} scope="col" data-mark={mark === a || undefined}>{a}</th>)}</tr></thead>
            {kinds.map((k) => <tbody key={k.id}>{dishes.filter((d) => d.kind === k.id).map((d) => <tr key={d.id} data-has={(mark && d.has.includes(mark)) || undefined}><th scope="row">{d.name}</th>{allergens.map((a) => <td key={a} data-mark={mark === a || undefined}>{d.has.includes(a) ? <><span className="yes" aria-hidden="true" /><span className="sr-only">Contains {a}</span></> : <span className="sr-only">No</span>}</td>)}</tr>)}</tbody>)}
          </table>
        </div>
        <p className="mt-4">Sample data for a demo website. Do not use it to make real food decisions.</p>
        <Link to="/menu/" className="btn btn-red mt-6">See the menu</Link>
      </section>
    </main>
  )
}
