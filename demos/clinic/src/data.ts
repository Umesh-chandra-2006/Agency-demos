import { seeded } from '@shared/hooks'

export type AreaId =
  | 'head' | 'throat' | 'chest' | 'shoulder' | 'arm' | 'hand' | 'abdomen' | 'pelvis'
  | 'upperback' | 'lowerback' | 'hip' | 'thigh' | 'knee' | 'calf' | 'foot'
  | 'skin' | 'fever' | 'child' | 'checkup'

export type Area = {
  id: AreaId
  label: string
  /** What people usually come in with. Describes complaints, never causes. */
  about: string
  doctors: string[]
  /** Show the 112 notice before any doctor is suggested. */
  urgent?: boolean
  anywhere?: boolean
}

export const areas: Area[] = [
  { id: 'head', label: 'Head', about: 'Headaches, dizziness, trouble sleeping.', doctors: ['meera', 'joseph'], urgent: true },
  { id: 'throat', label: 'Ear, nose and throat', about: 'Sore throat, blocked nose, ear pain, change in voice.', doctors: ['joseph', 'meera'] },
  { id: 'chest', label: 'Chest', about: 'Cough, breathlessness, discomfort in the chest.', doctors: ['prakash', 'meera'], urgent: true },
  { id: 'shoulder', label: 'Shoulder', about: 'Stiffness, pain when lifting the arm, an old injury.', doctors: ['naveen', 'arun'] },
  { id: 'arm', label: 'Arm and elbow', about: 'Elbow pain, weakness, tingling down the arm.', doctors: ['arun', 'naveen'] },
  { id: 'hand', label: 'Hand and wrist', about: 'Wrist pain, stiff fingers, numbness.', doctors: ['arun', 'naveen'] },
  { id: 'abdomen', label: 'Abdomen', about: 'Stomach ache, acidity, changes in digestion.', doctors: ['meera', 'lakshmi'], urgent: true },
  { id: 'pelvis', label: 'Lower abdomen', about: 'Period pain, urinary trouble, pregnancy questions.', doctors: ['lakshmi', 'meera'], urgent: true },
  { id: 'upperback', label: 'Neck and upper back', about: 'Stiff neck, desk job aches, pain between the shoulders.', doctors: ['naveen', 'arun'] },
  { id: 'lowerback', label: 'Lower back', about: 'Back pain, stiffness after sitting, pain when bending.', doctors: ['arun', 'naveen'] },
  { id: 'hip', label: 'Hip', about: 'Pain when walking, stiffness getting up.', doctors: ['arun', 'naveen'] },
  { id: 'thigh', label: 'Thigh', about: 'Pulled muscle, soreness after sport.', doctors: ['naveen', 'arun'] },
  { id: 'knee', label: 'Knee', about: 'Pain on stairs, swelling, stiffness, an old injury.', doctors: ['arun', 'naveen'] },
  { id: 'calf', label: 'Lower leg', about: 'Cramps, soreness, swelling.', doctors: ['meera', 'naveen'] },
  { id: 'foot', label: 'Foot and ankle', about: 'Heel pain, a twisted ankle, foot care.', doctors: ['arun', 'naveen'] },
  { id: 'fever', label: 'Fever or feeling unwell', about: 'Fever, body ache, tiredness.', doctors: ['meera', 'anitha'], anywhere: true },
  { id: 'skin', label: 'Skin and hair', about: 'Rash, itching, acne, hair fall.', doctors: ['farida', 'meera'], anywhere: true },
  { id: 'child', label: 'For a child', about: 'Any concern for someone under 16.', doctors: ['anitha', 'meera'], anywhere: true },
  { id: 'checkup', label: 'Routine check-up', about: 'Blood pressure, sugar, general health.', doctors: ['meera', 'prakash'], anywhere: true },
]
export const areaById = (id?: string | null) => areas.find((a) => a.id === id)

export type Doctor = {
  id: string
  name: string
  role: string
  room: number
  languages: string[]
  about: string
  sees: string[]
  fee: number
  minutes: number
  /** Weekday (0 is Sunday) to sessions, as [start hour, end hour]. */
  week: Record<number, [number, number][]>
}

const M: [number, number] = [9, 12]
const E: [number, number] = [16.5, 19.5]

export const doctors: Doctor[] = [
  { id: 'meera', name: 'Dr.\u00a0Meera', role: 'General physician', room: 1, languages: ['Tamil', 'English', 'Malayalam'], fee: 400, minutes: 15,
    about: 'A good first stop when you are not sure who to see. Dr. Meera can treat most everyday problems and will point you to another room if you need it.',
    sees: ['Fever, cough and cold', 'Headache and tiredness', 'Acidity and digestion', 'Blood pressure and sugar reviews'],
    week: { 1: [M, E], 2: [M, E], 3: [M], 4: [M, E], 5: [M, E], 6: [M] } },
  { id: 'arun', name: 'Dr.\u00a0Arun', role: 'Bones and joints', room: 2, languages: ['Tamil', 'English'], fee: 600, minutes: 20,
    about: 'Dr. Arun looks at how you move before talking about scans, and explains the options from exercise to referral.',
    sees: ['Knee and hip pain', 'Back pain', 'Sprains and old injuries', 'Wrist and elbow trouble'],
    week: { 1: [E], 2: [M], 3: [E], 4: [M], 5: [E], 6: [M] } },
  { id: 'naveen', name: 'Naveen', role: 'Physiotherapist', room: 3, languages: ['Tamil', 'English', 'Hindi'], fee: 500, minutes: 30,
    about: 'Naveen plans exercises you can do at home without equipment, and checks them with you in person.',
    sees: ['Neck and shoulder stiffness', 'Recovery after injury', 'Desk job aches', 'Strength for older adults'],
    week: { 1: [M], 2: [M, E], 3: [M], 4: [E], 5: [M], 6: [M] } },
  { id: 'prakash', name: 'Dr.\u00a0Prakash', role: 'Heart and lungs', room: 4, languages: ['Tamil', 'English', 'Telugu'], fee: 700, minutes: 20,
    about: 'Dr. Prakash sees planned visits and follow-ups. For sudden symptoms please call 112 and do not wait for a slot.',
    sees: ['Long-lasting cough', 'Breathlessness on exertion', 'Blood pressure follow-up', 'Reports review'],
    week: { 2: [E], 3: [M], 4: [E], 6: [M] } },
  { id: 'lakshmi', name: 'Dr.\u00a0Lakshmi', role: "Women's health", room: 5, languages: ['Tamil', 'English', 'Kannada'], fee: 600, minutes: 20,
    about: 'Private, unhurried visits for every age. You are welcome to bring someone with you, or to come alone.',
    sees: ['Period problems', 'Pregnancy visits', 'Menopause questions', 'Urinary trouble'],
    week: { 1: [M], 2: [E], 3: [M], 5: [M, E], 6: [M] } },
  { id: 'joseph', name: 'Dr.\u00a0Joseph', role: 'Ear, nose and throat', room: 6, languages: ['Malayalam', 'Tamil', 'English'], fee: 600, minutes: 15,
    about: 'Dr. Joseph uses a small camera so you can see what he sees on the screen, and talks you through it.',
    sees: ['Ear pain and wax', 'Blocked nose and sinus trouble', 'Throat pain', 'Hearing checks'],
    week: { 1: [E], 3: [E], 4: [M], 5: [M], 6: [M] } },
  { id: 'farida', name: 'Dr.\u00a0Farida', role: 'Skin and hair', room: 7, languages: ['English', 'Hindi', 'Tamil'], fee: 600, minutes: 15,
    about: 'Dr. Farida keeps routines short and affordable, with products you can find at any local pharmacy.',
    sees: ['Rashes and itching', 'Acne', 'Hair fall and dandruff', 'Mole checks'],
    week: { 1: [M], 2: [M], 4: [E], 5: [E], 6: [M] } },
  { id: 'anitha', name: 'Dr.\u00a0Anitha', role: 'Children up to 16', room: 8, languages: ['Tamil', 'English', 'Malayalam'], fee: 500, minutes: 20,
    about: 'There is a play corner outside Room 8, and longer visits for the first appointment.',
    sees: ['Fever and cough', 'Growth and feeding', 'Vaccination visits', 'School health forms'],
    week: { 1: [M, E], 2: [E], 3: [M, E], 4: [M], 5: [E], 6: [M] } },
]
export const doctorById = (id?: string | null) => doctors.find((d) => d.id === id)

export type Treatment = {
  id: string
  name: string
  areas: AreaId[]
  doctor: string
  price: number
  summary: string
  steps: { label: string; minutes: number }[]
  bring: string
  after: string[]
}

export const treatments: Treatment[] = [
  { id: 'health-check', name: 'Basic health check', areas: ['checkup', 'head', 'abdomen'], doctor: 'meera', price: 1200, summary: 'Weight, blood pressure and a blood sample, followed by a talk about your results.',
    steps: [{ label: 'Measurements', minutes: 10 }, { label: 'Blood sample', minutes: 5 }, { label: 'Talk with the doctor', minutes: 15 }], bring: 'Old reports and the names of any medicines you take.', after: ['Eat something once the sample is taken.', 'Results are ready the next working day.'] },
  { id: 'dressing', name: 'Wound dressing', areas: ['hand', 'knee', 'foot', 'arm', 'calf'], doctor: 'meera', price: 300, summary: 'Cleaning and covering a small cut, burn or healing wound.',
    steps: [{ label: 'Clean', minutes: 7 }, { label: 'Dress', minutes: 8 }], bring: 'The discharge note, if the wound is from surgery.', after: ['Keep the dressing dry for a day.', 'Come back if it soaks through or smells.'] },
  { id: 'nebuliser', name: 'Nebuliser session', areas: ['chest', 'child'], doctor: 'prakash', price: 250, summary: 'Breathing in medicine as a mist, only when your doctor has advised it.',
    steps: [{ label: 'Check', minutes: 5 }, { label: 'Mist', minutes: 10 }, { label: 'Rest', minutes: 10 }], bring: 'Your prescription and any inhaler you use.', after: ['Sit for ten minutes before you leave.', 'Rinse your mouth with water.'] },
  { id: 'ecg', name: 'ECG recording', areas: ['chest', 'checkup'], doctor: 'prakash', price: 450, summary: 'Small stickers on the skin record your heartbeat. It does not hurt.',
    steps: [{ label: 'Prepare', minutes: 5 }, { label: 'Record', minutes: 5 }, { label: 'Explain', minutes: 10 }], bring: 'An earlier ECG, if you have one.', after: ['You can go straight back to normal activity.'] },
  { id: 'ear-wax', name: 'Ear wax removal', areas: ['throat'], doctor: 'joseph', price: 700, summary: 'Gentle removal under a magnifier, one ear at a time.',
    steps: [{ label: 'Look', minutes: 5 }, { label: 'Clear', minutes: 10 }, { label: 'Check hearing', minutes: 5 }], bring: 'Nothing special.', after: ['Keep water out of your ears for the day.', 'Do not use cotton buds.'] },
  { id: 'hearing', name: 'Hearing test', areas: ['throat', 'head'], doctor: 'joseph', price: 800, summary: 'You listen for quiet tones through headphones and press a button.',
    steps: [{ label: 'Set up', minutes: 5 }, { label: 'Listen', minutes: 20 }, { label: 'Results', minutes: 5 }], bring: 'Any hearing aid you use.', after: ['You get a printed chart to keep.'] },
  { id: 'physio-knee', name: 'Knee exercise plan', areas: ['knee', 'thigh', 'hip'], doctor: 'naveen', price: 700, summary: 'A movement check, then exercises you can do with a chair at home.',
    steps: [{ label: 'Movement check', minutes: 10 }, { label: 'Exercises', minutes: 25 }, { label: 'Home plan', minutes: 10 }], bring: 'Loose clothes that roll above the knee.', after: ['Mild soreness for a day is common.', 'Stop and call us if pain gets sharper.'] },
  { id: 'physio-neck', name: 'Neck and shoulder session', areas: ['upperback', 'shoulder', 'arm'], doctor: 'naveen', price: 700, summary: 'Hands-on work and stretches for stiffness, with tips for your desk.',
    steps: [{ label: 'Movement check', minutes: 10 }, { label: 'Hands-on work', minutes: 20 }, { label: 'Stretches', minutes: 10 }], bring: 'A photo of your work desk helps.', after: ['Drink water and keep moving gently.', 'Do the stretches twice a day.'] },
  { id: 'back-care', name: 'Back care session', areas: ['lowerback', 'hip'], doctor: 'naveen', price: 700, summary: 'Learn how to sit, lift and stretch with less strain on your lower back.',
    steps: [{ label: 'Movement check', minutes: 10 }, { label: 'Practice', minutes: 25 }, { label: 'Home plan', minutes: 10 }], bring: 'Scans or reports, if you have them.', after: ['Walk for ten minutes the same evening.', 'Avoid heavy lifting for two days.'] },
  { id: 'splint', name: 'Splint fitting', areas: ['hand', 'foot', 'arm'], doctor: 'arun', price: 900, summary: 'A light support, shaped to you, to rest a sore joint.',
    steps: [{ label: 'Measure', minutes: 5 }, { label: 'Shape and fit', minutes: 15 }, { label: 'Practice wearing', minutes: 5 }], bring: 'The shoe you wear most, for ankle splints.', after: ['Take it off if your fingers or toes tingle.', 'Bring it to your next visit.'] },
  { id: 'pregnancy', name: 'Pregnancy visit', areas: ['pelvis'], doctor: 'lakshmi', price: 900, summary: 'Measurements, questions and planning, at your pace.',
    steps: [{ label: 'Measurements', minutes: 10 }, { label: 'Talk', minutes: 20 }], bring: 'Your pregnancy file and scan reports.', after: ['We write the next visit in your file.'] },
  { id: 'acne', name: 'Acne care plan', areas: ['skin'], doctor: 'farida', price: 800, summary: 'A close look at your skin, then a simple morning and night routine.',
    steps: [{ label: 'Skin check', minutes: 10 }, { label: 'Routine', minutes: 10 }], bring: 'Photos of the products you use now.', after: ['Start one new product at a time.', 'Review after six weeks.'] },
  { id: 'vaccine', name: 'Vaccination visit', areas: ['child'], doctor: 'anitha', price: 300, summary: 'We check the vaccination card first. Vaccine cost is separate and told to you before.',
    steps: [{ label: 'Card check', minutes: 5 }, { label: 'Vaccination', minutes: 5 }, { label: 'Wait and watch', minutes: 15 }], bring: 'The vaccination card and a favourite toy.', after: ['A sore arm or mild fever is common.', 'Call us if you are worried.'] },
]

/* ---------- Appointment slots, simulated from today's date ---------- */

export type Slot = { id: string; time: Date; taken: boolean }

export const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export function nextDays(count: number, from = new Date()) {
  return Array.from({ length: count }, (_, i) => new Date(from.getFullYear(), from.getMonth(), from.getDate() + i))
}

export function slotsOn(doc: Doctor, day: Date, gone: Set<string>, now = new Date()): Slot[] {
  const rand = seeded(doc.id + dayKey(day))
  const busy = 0.4 + rand() * 0.35
  const out: Slot[] = []
  for (const [from, to] of doc.week[day.getDay()] ?? []) {
    for (let m = from * 60; m < to * 60; m += doc.minutes) {
      const time = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, m)
      const taken = rand() < busy
      if (time.getTime() < now.getTime() + 20 * 60000) continue
      const id = `${doc.id}_${dayKey(day)}_${m}`
      out.push({ id, time, taken: taken || gone.has(id) })
    }
  }
  return out
}

export function nextFree(doc: Doctor, gone: Set<string>, count = 3) {
  const out: Slot[] = []
  for (const day of nextDays(14)) {
    for (const s of slotsOn(doc, day, gone)) if (!s.taken && out.push(s) === count) return out
  }
  return out
}

export function parseSlot(id: string | null) {
  const [doc, day, min] = (id ?? '').split('_')
  const doctor = doctorById(doc)
  if (!doctor || !/^\d{4}-\d\d-\d\d$/.test(day ?? '') || !/^\d+$/.test(min ?? '')) return null
  const [y, m, d] = day.split('-').map(Number)
  return { doctor, time: new Date(y, m - 1, d, 0, Number(min)) }
}

export const clock = (d: Date) => d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true })
export function dayName(d: Date, long = false) {
  const days = Math.round((new Date(dayKey(d) + 'T00:00').getTime() - new Date(dayKey(new Date()) + 'T00:00').getTime()) / 864e5)
  if (days === 0) return 'Today'
  if (days === 1) return 'Tomorrow'
  return d.toLocaleDateString('en-IN', long ? { weekday: 'long', day: 'numeric', month: 'long' } : { weekday: 'short', day: 'numeric', month: 'short' })
}

export const hours: { days: string; match: number[]; open: [number, number][]; text: string }[] = [
  { days: 'Monday to Friday', match: [1, 2, 3, 4, 5], open: [[9, 12.5], [16.5, 20]], text: '9 am to 12:30 pm, 4:30 pm to 8 pm' },
  { days: 'Saturday', match: [6], open: [[9, 13]], text: '9 am to 1 pm' },
  { days: 'Sunday', match: [0], open: [], text: 'Closed' },
]
export function openNow(now: Date) {
  const h = now.getHours() + now.getMinutes() / 60
  return hours.find((r) => r.match.includes(now.getDay()))!.open.some(([a, b]) => h >= a && h < b)
}
