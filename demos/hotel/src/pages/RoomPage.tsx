import { rupees } from '@shared/hooks'
import { beds, corners, heats, meals, nightly, roomIds, rooms, viewAdd, views } from '../data'
import type { Room } from '../data'
import { RoomArt } from '../RoomArt'
import { useStore } from '../store'
import { Choice, Head, StayBar } from '../ui'

const more = (n: number) => (n ? `+${rupees(n)}` : 'Included')
const list = <K extends string>(o: Record<K, { name: string; note?: string; add?: number }>, price = true) => (Object.keys(o) as K[]).map((id) => ({ id, name: o[id].name, note: o[id].note, add: price ? more(o[id].add ?? 0) : undefined }))
export function RoomPage() {
  const { stay, set, opt } = useStore(), o = stay.opts, r = rooms[stay.room]
  return (
    <main id="main">
      <Head title={`Set up ${r.name}`}><p>{r.line}</p></Head>
      <div className="wrap config">
        <div className="config-art"><RoomArt room={stay.room} opts={o} /><p className="config-price" aria-live="polite"><b>{rupees(nightly(stay))}</b> a night{meals[o.meals].add ? `, plus ${rupees(meals[o.meals].add)} a person for meals` : ', breakfast included'}</p></div>
        <div>
          <Choice legend="Room" name="room" value={stay.room} list={roomIds.map((id) => ({ id, name: rooms[id].name, note: `Sleeps ${rooms[id].sleeps}, ${rooms[id].size}`, add: rupees(rooms[id].base) }))} onChange={(id) => set({ room: id, guests: Math.min(stay.guests, rooms[id].sleeps), opts: { ...o, view: rooms[id].views.includes(o.view) ? o.view : rooms[id].views[0] } })} />
          <Choice legend="What is in the window" name="view" value={o.view} list={r.views.map((id) => ({ id, name: views[id].name, add: more(viewAdd(stay.room, id)) }))} onChange={(view) => opt({ view })} />
          <Choice legend="Bed" name="bed" value={o.bed} list={list(beds, false)} onChange={(bed: Room['bed']) => opt({ bed })} />
          <Choice legend="Keeping warm" name="heat" value={o.heat} list={list(heats)} onChange={(heat: Room['heat']) => opt({ heat })} />
          <Choice legend="The corner" name="corner" value={o.corner} list={list(corners, false)} onChange={(corner: Room['corner']) => opt({ corner })} />
          <Choice legend="Food" name="meals" value={o.meals} list={list(meals)} onChange={(m: Room['meals']) => opt({ meals: m })} />
        </div>
      </div>
      <StayBar next="/dates/" label={stay.to ? 'Change dates' : 'Pick dates'} />
    </main>
  )
}
