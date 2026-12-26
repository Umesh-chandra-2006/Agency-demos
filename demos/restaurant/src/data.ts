export type Kind = 'main' | 'curry' | 'side' | 'dab' | 'crisp' | 'sweet' | 'drink'
export type Allergen = 'milk' | 'nuts' | 'gluten' | 'egg' | 'fish' | 'shellfish' | 'mustard'
export const allergens: Allergen[] = ['milk', 'nuts', 'gluten', 'egg', 'fish', 'shellfish', 'mustard']

export type Art =
  | { t: 'rice'; c: string; bits?: string[] }
  | { t: 'bowl'; c: string; bits: string[]; chunk?: string }
  | { t: 'heap'; c: string[]; bits?: string[] }
  | { t: 'disc'; c: string; lace?: boolean }
  | { t: 'swirl' } | { t: 'puttu' } | { t: 'chips' } | { t: 'fish' }
  | { t: 'dab'; c: string; bits: string[] }
  | { t: 'glass'; c: string }

export type Dish = {
  id: string
  name: string
  about: string
  kind: Kind
  veg: boolean
  /** 0 is no chilli, 4 is Kochi hot. */
  heat: number
  price: number
  has: Allergen[]
  art: Art
  /** Large portion costs this much more. */
  large?: number
  extras?: [string, number][]
  leaveOut?: string[]
}

export const heatNames = ['No chilli', 'Mild', 'Medium', 'Hot', 'Kochi hot']
export const kinds: { id: Kind; label: string }[] = [
  { id: 'main', label: 'Rice and breads' },
  { id: 'curry', label: 'Curries' },
  { id: 'side', label: 'On the side' },
  { id: 'dab', label: 'Pickles and chutneys' },
  { id: 'crisp', label: 'Crisp things' },
  { id: 'sweet', label: 'Payasam' },
  { id: 'drink', label: 'Drinks' },
]

export const dishes: Dish[] = [
  { id: 'matta', name: 'Matta rice', about: 'Red parboiled rice with bite. Refills are on us when you eat here.', kind: 'main', veg: true, heat: 0, price: 60, has: [], art: { t: 'rice', c: '#F6E8DC', bits: ['#C98A6B', '#fff'] }, large: 30, extras: [['Spoon of ghee', 20]] },
  { id: 'ghee-rice', name: 'Ghee rice', about: 'Short grain rice with fried onion, cashew and raisins.', kind: 'main', veg: true, heat: 0, price: 130, has: ['milk', 'nuts'], art: { t: 'rice', c: '#FFF3C9', bits: ['#8A4A1C', '#E7B565', '#5B2A16'] }, large: 60, leaveOut: ['Cashew', 'Raisins', 'Fried onion'] },
  { id: 'appam', name: 'Appam, two', about: 'Lacy at the edge, soft in the middle. Made from rice and coconut.', kind: 'main', veg: true, heat: 0, price: 70, has: [], art: { t: 'disc', c: '#FFF9EC', lace: true }, extras: [['One more appam', 35]] },
  { id: 'parotta', name: 'Parotta, two', about: 'Flaky, layered and beaten by hand till it falls apart.', kind: 'main', veg: true, heat: 0, price: 60, has: ['gluten', 'milk'], art: { t: 'swirl' }, extras: [['One more parotta', 30]] },
  { id: 'puttu', name: 'Puttu', about: 'Steamed rice flour in a tube, with coconut in between.', kind: 'main', veg: true, heat: 0, price: 65, has: [], art: { t: 'puttu' }, extras: [['Ripe banana', 20]] },
  { id: 'kappa', name: 'Kappa', about: 'Tapioca mashed with coconut, turmeric and green chilli.', kind: 'main', veg: true, heat: 2, price: 80, has: ['mustard'], art: { t: 'heap', c: ['#F8DF7E', '#EFCB55', '#FFEDA6'], bits: ['#2E6B2F', '#B3161F'] }, large: 40, leaveOut: ['Green chilli'] },

  { id: 'sambar', name: 'Sambar', about: 'Drumstick, pumpkin and shallots in dal, sour with tamarind.', kind: 'curry', veg: true, heat: 2, price: 60, has: ['mustard'], art: { t: 'bowl', c: '#C9741C', bits: ['#E8A33D', '#3E7A35', '#7A2E12'] }, large: 30, leaveOut: ['Drumstick'] },
  { id: 'kadala', name: 'Kadala curry', about: 'Black chickpeas in roasted coconut. Made for puttu.', kind: 'curry', veg: true, heat: 3, price: 90, has: ['mustard'], art: { t: 'bowl', c: '#6A2F14', bits: ['#3A1508', '#4A1D0C', '#2E6B2F'] }, large: 45 },
  { id: 'stew', name: 'Vegetable stew', about: 'Potato, carrot and beans in thin coconut milk with whole pepper.', kind: 'curry', veg: true, heat: 1, price: 110, has: [], art: { t: 'bowl', c: '#FBF3DE', bits: ['#E9862B', '#5C9A3E', '#F3D98B'] }, large: 50 },
  { id: 'meen', name: 'Meen curry', about: 'Fish in a red, sour curry with kudampuli. Better the next day.', kind: 'curry', veg: false, heat: 4, price: 190, has: ['fish', 'mustard'], art: { t: 'bowl', c: '#B2210F', bits: ['#7C1208', '#2E6B2F'], chunk: '#E8C9A5' }, large: 80, extras: [['Extra piece of fish', 70]] },
  { id: 'chicken', name: 'Nadan chicken curry', about: 'Country style, with roasted coriander, pepper and coconut slivers.', kind: 'curry', veg: false, heat: 3, price: 180, has: [], art: { t: 'bowl', c: '#8E3A12', bits: ['#F3E3C2', '#2E6B2F'], chunk: '#C47A3C' }, large: 80, extras: [['Extra gravy', 20]] },
  { id: 'egg-roast', name: 'Egg roast', about: 'Boiled eggs in onion cooked down until it is almost jam.', kind: 'curry', veg: false, heat: 3, price: 90, has: ['egg'], art: { t: 'bowl', c: '#A3441A', bits: ['#6E2509', '#2E6B2F'], chunk: '#FFF6E3' }, extras: [['One more egg', 20]] },
  { id: 'moilee', name: 'Prawn moilee', about: 'Prawns in coconut milk, yellow with turmeric. Gentle.', kind: 'curry', veg: false, heat: 1, price: 240, has: ['shellfish', 'mustard'], art: { t: 'bowl', c: '#F4C64A', bits: ['#D13B1E', '#3E7A35'], chunk: '#F08A5B' }, large: 110 },

  { id: 'thoran', name: 'Cabbage thoran', about: 'Fine cabbage tossed with coconut, mustard and curry leaves.', kind: 'side', veg: true, heat: 1, price: 50, has: ['mustard'], art: { t: 'heap', c: ['#DCE8A8', '#C3D77E', '#F4F7DC'], bits: ['#2E6B2F', '#fff'] } },
  { id: 'avial', name: 'Avial', about: 'Seven vegetables, coconut, curd and raw coconut oil.', kind: 'side', veg: true, heat: 1, price: 70, has: ['milk'], art: { t: 'heap', c: ['#EFE3A0', '#C9D98B', '#F2A65A'], bits: ['#3E7A35', '#F7F1D0'] } },
  { id: 'pachadi', name: 'Beetroot pachadi', about: 'Bright pink, sweet and cooling, in curd and coconut.', kind: 'side', veg: true, heat: 0, price: 50, has: ['milk', 'mustard'], art: { t: 'heap', c: ['#D6336C', '#B81D55', '#EE7BA3'], bits: ['#4A0A22', '#3E7A35'] } },
  { id: 'chicken-fry', name: 'Kozhi fry', about: 'Small pieces, double fried with curry leaves.', kind: 'side', veg: false, heat: 4, price: 170, has: [], art: { t: 'heap', c: ['#A62F10', '#842008', '#C7501F'], bits: ['#2E6B2F'] }, large: 90 },
  { id: 'fish-fry', name: 'Fish fry', about: 'Whole small fish in a chilli and pepper crust, off the griddle.', kind: 'side', veg: false, heat: 3, price: 210, has: ['fish'], art: { t: 'fish' }, extras: [['Lime and onion', 10]] },

  { id: 'mango', name: 'Mango pickle', about: 'Raw mango cut small, red with chilli. A little goes far.', kind: 'dab', veg: true, heat: 3, price: 15, has: ['mustard'], art: { t: 'dab', c: '#B8280F', bits: ['#7E9A2E', '#6E1206'] } },
  { id: 'kanthari', name: 'Kanthari chutney', about: 'Bird eye chilli, shallots and coconut oil. This is the one we warn people about.', kind: 'dab', veg: true, heat: 4, price: 20, has: [], art: { t: 'dab', c: '#8DB03A', bits: ['#3E7A35', '#E9F0C4'] } },
  { id: 'inji', name: 'Inji curry', about: 'Ginger, tamarind and jaggery. Sweet, sour and dark.', kind: 'dab', veg: true, heat: 1, price: 20, has: ['mustard'], art: { t: 'dab', c: '#4E2010', bits: ['#8A4A1C', '#2A0E05'] } },

  { id: 'pappadam', name: 'Pappadam, two', about: 'Puffed in hot oil the moment you order.', kind: 'crisp', veg: true, heat: 0, price: 20, has: [], art: { t: 'disc', c: '#F3CF7C' }, extras: [['Two more', 20]] },
  { id: 'chips', name: 'Banana chips', about: 'Raw nendran banana in coconut oil, with salt.', kind: 'crisp', veg: true, heat: 0, price: 30, has: [], art: { t: 'chips' } },

  { id: 'palada', name: 'Palada payasam', about: 'Rice flakes in milk, boiled for hours until it turns pink.', kind: 'sweet', veg: true, heat: 0, price: 80, has: ['milk', 'nuts'], art: { t: 'bowl', c: '#F6CFC0', bits: ['#FFF4EC', '#C98A4B'] }, leaveOut: ['Cashew'] },
  { id: 'parippu', name: 'Parippu payasam', about: 'Moong dal, jaggery and coconut milk. No dairy.', kind: 'sweet', veg: true, heat: 0, price: 80, has: ['nuts'], art: { t: 'bowl', c: '#A8602A', bits: ['#E8C08A', '#7A3E14'] }, leaveOut: ['Cashew'] },

  { id: 'sulaimani', name: 'Sulaimani', about: 'Black tea with lime, cardamom and a clove.', kind: 'drink', veg: true, heat: 0, price: 25, has: [], art: { t: 'glass', c: '#A63C0C' }, leaveOut: ['Sugar'] },
  { id: 'sambharam', name: 'Sambharam', about: 'Thin buttermilk with ginger, green chilli and curry leaf.', kind: 'drink', veg: true, heat: 1, price: 35, has: ['milk'], art: { t: 'glass', c: '#F4F1E2' }, leaveOut: ['Green chilli'] },
]
export const dishById = (id?: string | null) => dishes.find((d) => d.id === id)

/* ---------- The order ---------- */
export type Line = { key: string; dish: string; qty: number; large: boolean; heat: number; extras: string[]; without: string[]; note: string }

export const plain = (d: Dish): Omit<Line, 'key' | 'qty'> => ({ dish: d.id, large: false, heat: d.heat, extras: [], without: [], note: '' })
/** Two lines with the same choices are the same line. */
export const keyOf = (l: Omit<Line, 'key' | 'qty'>) => [l.dish, l.large ? 'L' : '', l.heat, [...l.extras].sort(), [...l.without].sort(), l.note.trim()].join('|')

export function unitPrice(l: Omit<Line, 'key' | 'qty'>) {
  const d = dishById(l.dish)!
  return d.price + (l.large ? (d.large ?? 0) : 0) + l.extras.reduce((n, e) => n + (d.extras?.find(([x]) => x === e)?.[1] ?? 0), 0)
}
export function choices(l: Line) {
  const d = dishById(l.dish)!
  return [l.large && 'Large', l.heat !== d.heat && heatNames[l.heat], ...l.extras, ...l.without.map((w) => `No ${w.toLowerCase()}`), l.note.trim()].filter(Boolean) as string[]
}
export function bill(lines: Line[]) {
  const food = lines.reduce((n, l) => n + unitPrice(l) * l.qty, 0)
  const gst = Math.round(food * 0.05)
  return { food, gst, total: food + gst }
}

/** Dishes shown as sold out when the visitor asks to see that state. */
export const soldOut = ['meen', 'puttu', 'palada']
