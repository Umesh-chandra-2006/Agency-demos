import { rupees } from '@shared/hooks'
import { useRoute } from '@shared/router'
import { roomIds, rooms, startStay, views } from '../data'
import { RoomArt } from '../RoomArt'
import { useStore } from '../store'
import { Head } from '../ui'

export function Rooms() {
  const { stay, set } = useStore(), { go } = useRoute()
  return (
    <main id="main">
      <Head title="Three rooms, none alike"><p>Six doors in all. The difference is mostly how far up you walk and what you wake up to.</p></Head>
      <ul className="wrap room-list">{roomIds.map((id) => { const r = rooms[id], opts = { ...startStay.opts, view: r.views[0], bed: 'double' as const, corner: id === 'deodar' ? 'desk' as const : 'chair' as const, heat: id === 'himal' ? 'stove' as const : 'oil' as const }; return (
        <li key={id}><RoomArt room={id} opts={opts} /><div><h2>{r.name}</h2><p className="mt-2 text-xl">{r.line}</p>
          <dl><div><dt>Sleeps</dt><dd>{r.sleeps}</dd></div><div><dt>Size</dt><dd>{r.size}</dd></div><div><dt>Window</dt><dd>{r.views.map((v) => views[v].name).join(', ')}</dd></div><div><dt>Bath</dt><dd>{r.bath}</dd></div><div><dt>The walk</dt><dd>{r.walk}</dd></div></dl>
          <p className="room-price"><b>{rupees(r.base)}</b> a night, before season and tax</p>
          <button type="button" className="btn btn-main" onClick={() => { set({ room: id, guests: Math.min(stay.guests, r.sleeps), opts: { ...stay.opts, view: r.views.includes(stay.opts.view) ? stay.opts.view : r.views[0] } }); go('/room/') }}>Set up {r.name}</button></div></li>) })}</ul>
    </main>
  )
}
