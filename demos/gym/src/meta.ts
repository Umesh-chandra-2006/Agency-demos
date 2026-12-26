import type { Meta } from '@shared/router'
const S = 'Dhakka (demo)'
const pages: Record<string, Meta> = {
  '/': { title: `${S}: a strength gym for people who are new to it`, description: 'Demo website for a strength gym in Pune. Load a 3D bar with classes and coaching and watch the price change.' },
  '/timetable/': { title: `Timetable | ${S}`, description: 'Every class in the week. Filter by type, level, time and coach, or join a waitlist.' },
  '/plans/': { title: `Build your plan | ${S}`, description: 'Each choice is a plate on the bar. See the monthly price as you load it.' },
  '/trial/': { title: `Free trial | ${S}`, description: 'Pick a goal and a class and book a free first session. Demo only, nothing is sent.' },
  '/floor/': { title: `The floor | ${S}`, description: 'What is in the room, when it is busy, opening hours and house rules.' },
}
export const meta = (path: string): Meta => pages[path] ?? { title: `Page not found | ${S}`, description: 'This page does not exist.' }
