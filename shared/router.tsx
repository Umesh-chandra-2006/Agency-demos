import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { AnchorHTMLAttributes, ReactNode } from 'react'

const BASE: string = import.meta.env.BASE_URL

/** All paths end in a slash so they match folders on GitHub Pages. */
const tidy = (p: string) => (p.endsWith('/') ? p : p + '/')

export const href = (to: string) => {
  const [path, search = ''] = to.split('?')
  return BASE + tidy(path).slice(1) + (search ? '?' + search : '')
}

export type Meta = { title: string; description: string }
type Loc = { path: string; search: string }
type Ctx = Loc & { go: (to: string, opts?: { replace?: boolean; keepScroll?: boolean }) => void }

const RouterCtx = createContext<Ctx | null>(null)

const read = (): Loc => ({
  path: tidy('/' + decodeURI(location.pathname).slice(BASE.length)),
  search: location.search,
})

export function Router({ initial, meta, children }: { initial: string; meta: (path: string) => Meta; children: ReactNode }) {
  // The query string is unknown while prerendering, so it is applied after hydration.
  const [loc, setLoc] = useState<Loc>({ path: tidy(initial), search: '' })
  const moved = useRef(false)

  useEffect(() => {
    setLoc(read())
    const onPop = () => {
      moved.current = true
      setLoc(read())
    }
    addEventListener('popstate', onPop)
    return () => removeEventListener('popstate', onPop)
  }, [])

  const go = useCallback<Ctx['go']>((to, opts) => {
    const url = href(to)
    history[opts?.replace ? 'replaceState' : 'pushState'](null, '', url)
    const next = read()
    setLoc((prev) => {
      if (prev.path !== next.path) moved.current = true
      return next
    })
    if (!opts?.keepScroll) scrollTo({ top: 0, behavior: 'instant' })
  }, [])

  useEffect(() => {
    document.title = meta(loc.path).title
    if (!moved.current) return
    moved.current = false
    // Tell screen readers and keyboard users that the page changed.
    const h = document.querySelector<HTMLElement>('main h1')
    if (h) {
      h.tabIndex = -1
      h.focus({ preventScroll: true })
    }
  }, [loc.path, meta])

  const value = useMemo(() => ({ ...loc, go }), [loc, go])
  return <RouterCtx.Provider value={value}>{children}</RouterCtx.Provider>
}

export function useRoute() {
  const ctx = useContext(RouterCtx)
  if (!ctx) throw new Error('useRoute needs <Router>')
  return ctx
}

export function useQuery() {
  const { search } = useRoute()
  return useMemo(() => new URLSearchParams(search), [search])
}

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & { to: string; exact?: boolean }

export function Link({ to, onClick, exact, ...rest }: LinkProps) {
  const { path, go } = useRoute()
  const target = tidy(to.split('?')[0])
  const current = exact || target === '/' ? path === target : path.startsWith(target)
  return (
    <a
      {...rest}
      href={href(to)}
      aria-current={current ? 'page' : undefined}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return
        e.preventDefault()
        go(to)
      }}
    />
  )
}
