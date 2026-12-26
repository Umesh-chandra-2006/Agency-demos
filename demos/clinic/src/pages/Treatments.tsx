import { useEffect, useState } from 'react'
import { rupees } from '@shared/hooks'
import { Link, useQuery } from '@shared/router'
import { areas, doctorById, treatments } from '../data'
import type { AreaId } from '../data'
import { Icon, Page, Strip, Urgent, bookUrl } from '../ui'

const used = areas.filter((a) => treatments.some((t) => t.areas.includes(a.id)))

export function Treatments() {
  const q = useQuery()
  const [area, setArea] = useState<AreaId | ''>('')
  const [open, setOpen] = useState<string | null>(null)
  const asked = q.get('open')
  useEffect(() => {
    if (!asked) return
    setOpen(asked)
    document.getElementById('t-' + asked)?.scrollIntoView({ block: 'center' })
  }, [asked])
  const list = treatments.filter((t) => !area || t.areas.includes(area))
  return (
    <Page title="Treatments, in plain words" lead="What happens, how long it takes, what it costs, and how to look after yourself later.">
      <div className="treat">
        <fieldset className="treat-nav">
          <legend className="mb-2 font-bold">Show treatments for</legend>
          <div className="chips">
            <label className="chip"><input type="radio" name="area" checked={!area} onChange={() => setArea('')} />Everything</label>
            {used.map((a) => <label key={a.id} className="chip"><input type="radio" name="area" checked={area === a.id} onChange={() => setArea(a.id)} />{a.label}</label>)}
          </div>
        </fieldset>
        <div>
          {areas.find((a) => a.id === area)?.urgent && <div className="mb-6"><Urgent /></div>}
          <p className="mb-3 font-bold" role="status">{list.length === 1 ? '1 treatment' : `${list.length} treatments`}</p>
          <ul className="grid gap-3">
            {list.map((t) => {
              const doc = doctorById(t.doctor)!
              const on = open === t.id
              return (
                <li key={t.id} id={'t-' + t.id} className="treat-item">
                  <h2>
                    <button type="button" aria-expanded={on} aria-controls={'b-' + t.id} onClick={() => setOpen(on ? null : t.id)}>
                      <span>{t.name}</span><span className="tabular-nums">{rupees(t.price)}</span><Icon name="chevron" />
                    </button>
                  </h2>
                  <div id={'b-' + t.id} className="treat-body" hidden={!on}>
                    <p className="max-w-[58ch]">{t.summary}</p>
                    <Strip t={t} />
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div><h3 className="font-bold">Bring</h3><p>{t.bring}</p></div>
                      <div><h3 className="font-bold">Afterwards</h3><ul>{t.after.map((a) => <li key={a}>{a}</li>)}</ul></div>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                      <Link to={bookUrl(doc)} className="btn btn-beet">Book with {doc.name}</Link>
                      <span className="text-soft">Room {doc.room}. The price does not include the {rupees(doc.fee)} consultation.</span>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
          <p className="note mt-6">Sample prices on a demo website. This page is general information and not medical advice.</p>
        </div>
      </div>
    </Page>
  )
}
