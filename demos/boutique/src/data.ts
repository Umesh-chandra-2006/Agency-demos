export type Kind = 'lehenga' | 'sari' | 'sharara' | 'blouse' | 'kurta' | 'dupatta' | 'jewellery'
export type Print = 'plain' | 'buti' | 'bandhani' | 'leheriya' | 'patti' | 'jaal'
export type ColourId = 'rani' | 'indigo' | 'parrot' | 'haldi' | 'moti' | 'aqua' | 'jamun' | 'coral' | 'gold' | 'silver'
export type FabricId = 'silk' | 'organza' | 'georgette' | 'chanderi' | 'mulmul'

export const colours: Record<ColourId, { name: string; hex: string; trim: string; motif: string }> = {
  rani: { name: 'Rani pink', hex: '#C70F62', trim: '#F0B429', motif: '#F7C968' },
  indigo: { name: 'Indigo', hex: '#2B2580', trim: '#E9B949', motif: '#F2D9A0' },
  parrot: { name: 'Parrot green', hex: '#8DBB3C', trim: '#C70F62', motif: '#FFF4C9' },
  haldi: { name: 'Haldi yellow', hex: '#EDB21F', trim: '#B3124F', motif: '#B3124F' },
  moti: { name: 'Moti white', hex: '#F3EDE4', trim: '#C99A2E', motif: '#C99A2E' },
  aqua: { name: 'Lake blue', hex: '#1F8F9C', trim: '#F2C14E', motif: '#FBE3A2' },
  jamun: { name: 'Jamun purple', hex: '#6A1C63', trim: '#E9B949', motif: '#F3B7D2' },
  coral: { name: 'Coral', hex: '#E9634A', trim: '#FBE3A2', motif: '#FFE7C2' },
  gold: { name: 'Gold tone', hex: '#D9A02E', trim: '#C70F62', motif: '#FFF1C4' },
  silver: { name: 'Silver tone', hex: '#A9B0C2', trim: '#25206B', motif: '#FFFFFF' },
}
export const fabrics: Record<FabricId, { name: string; add: number; feel: string; care: string; best: string }> = {
  silk: { name: 'Banarasi silk', add: 6500, feel: 'Heavy, with a shine that moves', care: 'Dry clean only. Fold with a cotton cloth between layers and change the folds twice a year.', best: 'Weddings, evening, December' },
  organza: { name: 'Organza', add: 3200, feel: 'Crisp and see-through, stands away from you', care: 'Dry clean. Hang, never fold hard. Steam from a distance.', best: 'Mehendi, day functions' },
  georgette: { name: 'Georgette', add: 1800, feel: 'Light, falls straight, forgives everything', care: 'Hand wash cold on its own. Dry in shade.', best: 'Sangeet, dancing, travel' },
  chanderi: { name: 'Chanderi', add: 2400, feel: 'Thin silk and cotton with a soft glow', care: 'Dry clean the first time, then gentle hand wash.', best: 'Pujas, lunch weddings' },
  mulmul: { name: 'Mulmul cotton', add: 0, feel: 'Soft as an old handkerchief', care: 'Machine wash on gentle, inside out. Colour may bleed once.', best: 'Haldi, summer, all day' },
}
export const prints: Record<Print, string> = { plain: 'Plain', buti: 'Buti', bandhani: 'Bandhani', leheriya: 'Leheriya', patti: 'Stripes', jaal: 'Jaal' }
export const kinds: Record<Kind, string> = { lehenga: 'Lehengas', sari: 'Saris', sharara: 'Shararas', blouse: 'Blouses', kurta: 'Kurtas', dupatta: 'Dupattas', jewellery: 'Jewellery' }

export type Piece = { id: string; name: string; kind: Kind; print: Print; base: number; colours: ColourId[]; fabrics: FabricId[]; line: string; makes: string; gone: string[]; shape?: 'haar' | 'choker' | 'jhumka' }
const p = (id: string, name: string, kind: Kind, print: Print, base: number, cs: string, fs: string, line: string, makes: string, gone = ''): Piece =>
  ({ id, name, kind, print, base, colours: cs.split(' ') as ColourId[], fabrics: fs ? (fs.split(' ') as FabricId[]) : [], line, makes, gone: gone ? gone.split(' ') : [] })

export const pieces: Piece[] = [
  p('gulabi', 'Gulabi', 'lehenga', 'jaal', 14500, 'rani jamun indigo aqua', 'silk chanderi georgette', 'Twelve panels, so it turns before you do.', 'Skirt with drawstring and side zip, lined in cotton.', 'XS'),
  p('bijli', 'Bijli', 'lehenga', 'leheriya', 11800, 'haldi coral parrot rani', 'georgette organza mulmul', 'Diagonal stripes that run faster when you dance.', 'Skirt with drawstring, cotton lining, one hidden pocket.', 'XXL'),
  p('raat', 'Raat ki Rani', 'lehenga', 'bandhani', 13200, 'indigo jamun rani', 'silk georgette', 'A night sky of tied dots.', 'Skirt with drawstring and side zip, lined in cotton.', 'S M'),
  p('phool', 'Phoolwali', 'sari', 'buti', 9800, 'aqua rani haldi moti', 'chanderi silk organza', 'Small flowers all over, one big border.', 'Sari of 5.5 metres with a 0.8 metre blouse piece.'),
  p('lehar', 'Lehar', 'sari', 'leheriya', 7600, 'coral indigo parrot', 'georgette mulmul', 'The one you wear when there will be stairs.', 'Sari of 5.5 metres with a plain blouse piece.'),
  p('sona', 'Sona Buti', 'sari', 'jaal', 12400, 'jamun rani indigo moti', 'silk chanderi', 'For the front row of family photographs.', 'Sari of 5.5 metres with a woven blouse piece.'),
  p('jhoola', 'Jhoola', 'sharara', 'patti', 8900, 'parrot haldi aqua rani', 'georgette chanderi mulmul', 'Flares from the knee and swings a second late.', 'Wide trousers with elastic at the back, lined to the knee.', 'XS XL'),
  p('chaand', 'Chaand', 'sharara', 'buti', 9600, 'moti jamun indigo', 'silk georgette', 'Quiet from far, busy up close.', 'Wide trousers with side zip, fully lined.'),
  p('mogra', 'Mogra', 'blouse', 'buti', 2900, 'moti rani aqua', 'chanderi silk mulmul', 'Goes with more than you think.', 'Padded blouse, hooks at the back, 1.5 inch margin inside.', 'L'),
  p('mirchi', 'Mirchi', 'blouse', 'plain', 2400, 'rani haldi parrot coral indigo', 'silk georgette mulmul', 'One colour, no patience.', 'Blouse with side zip, 1.5 inch margin inside.'),
  p('taara', 'Taara', 'blouse', 'bandhani', 3100, 'indigo jamun coral', 'silk georgette', 'Dots that start fights with stripes and win.', 'Padded blouse, hooks at the back, 1.5 inch margin inside.', 'XS XXL'),
  p('sanjh', 'Sanjh', 'kurta', 'patti', 5200, 'coral aqua indigo', 'chanderi mulmul', 'Long enough to skip the dupatta.', 'Straight kurta with side slits and pockets.', 'M'),
  p('kesar', 'Kesar', 'kurta', 'jaal', 6400, 'haldi rani moti', 'silk chanderi', 'Haldi stains will not show. We checked.', 'Flared kurta with side slits and pockets.'),
  p('baadal', 'Baadal', 'dupatta', 'plain', 2200, 'aqua moti rani parrot jamun', 'organza georgette', 'Mostly air.', 'Dupatta of 2.5 metres with a finished border.'),
  p('dhoop', 'Dhoop Chhaon', 'dupatta', 'leheriya', 2800, 'haldi coral indigo', 'georgette mulmul organza', 'Sun on one side, shade on the other.', 'Dupatta of 2.5 metres with tassels at the ends.'),
  { ...p('haar', 'Rani Haar', 'jewellery', 'plain', 3400, 'gold silver', '', 'Long, loud, and the last thing you put on.', 'Glass stones on brass, 24 inch drop, hook clasp.'), shape: 'haar' },
  { ...p('galaband', 'Galaband', 'jewellery', 'plain', 2700, 'gold silver', '', 'Sits high. Good posture included.', 'Glass stones on brass, thread tie at the back.'), shape: 'choker' },
  { ...p('jhumka', 'Jhumka', 'jewellery', 'plain', 1200, 'gold silver', '', 'You will hear them before you see them.', 'Brass bells, light enough for a full day.'), shape: 'jhumka' },
]
export const byId = (id: string) => pieces.find((x) => x.id === id)
export const priceOf = (x: Piece, f?: FabricId) => x.base + (x.kind === 'jewellery' || !f ? 0 : Math.round((fabrics[f].add * ({ blouse: 0.25, dupatta: 0.3, kurta: 0.6 } as Record<string, number>)[x.kind] || fabrics[f].add) / 50) * 50)
export const sized = (x: Piece) => !['sari', 'dupatta', 'jewellery'].includes(x.kind)

/** Body measurements in inches: bust, waist, hip. */
export const sizes = [
  { id: 'XS', bust: 32, waist: 26, hip: 35 }, { id: 'S', bust: 34, waist: 28, hip: 37 }, { id: 'M', bust: 36, waist: 30, hip: 39 },
  { id: 'L', bust: 38.5, waist: 32.5, hip: 41.5 }, { id: 'XL', bust: 41, waist: 35, hip: 44 }, { id: 'XXL', bust: 44, waist: 38, hip: 47 },
]
