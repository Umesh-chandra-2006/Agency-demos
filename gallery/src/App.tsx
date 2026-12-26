import { agency, contactLink, hasContact } from '@shared/agency.config'
import { demos } from './demos'

const base = import.meta.env.BASE_URL

/** A chat bubble made of pixels, on a 9 by 9 grid. */
const Mark = () => (
  <svg viewBox="0 0 9 9" className="mark" shapeRendering="crispEdges" aria-hidden="true">
    <path d="M1 0h7v1h1v5h-1v1h-4v1h-1v1h-1v-2h-1v-1h-1v-5h1z" fill="currentColor" />
    <path d="M2 3h1v1h-1z" fill="#f7b917" /><path d="M4 3h1v1h-1z" fill="#bfe3d3" /><path d="M6 3h1v1h-1z" fill="#ff8fb8" />
  </svg>
)

export function App({ path }: { path: string }) {
  const contact = contactLink()
  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      <header className="head">
        <a href={base} className="logo"><Mark />{agency.name}</a>
        {contact && <a href={contact} className="cta">Get a site<span className="cta-more">&nbsp;like these</span></a>}
      </header>
      <main id="main">
        {path !== '/' ? (
          <div className="intro" data-404>
            <h1>This page does not exist</h1>
            <p>The link may be old or mistyped. <a href={base}>See all demos</a></p>
          </div>
        ) : (
          <>
            <div className="intro intro-home">
              <div><h1>Websites you can try before you ask for one</h1>
              <p>Each demo below is a complete, working site for an invented Indian business. Open it on your phone, press everything, and see what your customers would get.</p></div>
              <nav aria-label="Demos"><ul className="index">{demos.map((d) => <li key={d.id}><a href={`#${d.id}`} className={d.className}><b>{d.name}</b><span>{d.kind}</span></a></li>)}</ul></nav>
            </div>
            {demos.map((d) => (
              <section key={d.id} id={d.id} className={`band ${d.className}`} aria-labelledby={d.id + '-name'}>
                <div className="band-text">
                  <h2 id={d.id + '-name'}>{d.name}</h2>
                  <p className="kind">{d.kind}</p>
                  <p>{d.line}</p>
                  <a className="open" href={`${base}${d.id}/`}>Open the {d.id === 'realestate' ? 'real estate' : d.id} demo</a>
                </div>
                <div className="band-peek">
                  {d.peek}
                  <p className="try">{d.try}</p>
                </div>
              </section>
            ))}
          </>
        )}
      </main>
      <footer className="end">
        <p>All businesses, people and prices here are invented. Nothing you type into a demo is sent anywhere.</p>
        {hasContact && contact && <a href={contact} className="cta">Get a site like these</a>}
      </footer>
    </>
  )
}
