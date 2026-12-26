import bandhani from './photos/bandhani.webp'
import goldPoppy from './photos/gold-poppy.webp'
import greenYoke from './photos/green-yoke.webp'
import halfMoon from './photos/half-moon.webp'
import kundan from './photos/kundan-necklace.webp'
import magentaGold from './photos/magenta-gold.webp'
import mirrorSkirt from './photos/mirror-skirt.webp'
import phulkari from './photos/orange-phulkari.webp'

import stripes from './photos/stripes.webp'
import yellowSari from './photos/yellow-sari.webp'

/** x and y are the resting place of the photo's centre, as a share of the table. m is the same for phones. */
export type Photo = { id: string; src: string; w: number; h: number; alt: string; title: string; pieces: string[]; credit: string; url: string; x: number; y: number; r: number; m: [number, number] }
const c = (n: string) => `https://clevelandart.org/art/${n}`
export const photos: Photo[] = [
  { id: 'half-moon', src: halfMoon, w: 640, h: 512, alt: 'Pink brocade woven with rows of gold and teal half moons', title: 'Half moons, full volume', pieces: ['gulabi', 'mirchi'], credit: 'Brocade, 1700s or 1800s', url: c('1925.793'), x: 0.66, y: 0.24, r: -7, m: [0.28, 0.16] },
  { id: 'yellow', src: yellowSari, w: 640, h: 512, alt: 'Yellow sari end with small red flowers and three borders', title: 'Haldi, but make it dinner', pieces: ['phool', 'mogra', 'jhumka'], credit: 'Part of a sari, 1800s to early 1900s', url: c('1925.493'), x: 0.86, y: 0.2, r: 6, m: [0.76, 0.2] },
  { id: 'kundan', src: kundan, w: 512, h: 640, alt: 'Gold necklace with green beads and a round stone pendant', title: 'The last thing you put on', pieces: ['haar', 'jhumka'], credit: 'Necklace and pendant, before 1916', url: c('1916.264'), x: 0.75, y: 0.5, r: 4, m: [0.5, 0.5] },
  { id: 'stripes', src: stripes, w: 512, h: 640, alt: 'Purple striped silk with tiny pink and green flowers', title: 'Stripes that garden', pieces: ['jhoola', 'taara'], credit: 'Striped brocade, 1700s or 1800s', url: c('1925.520'), x: 0.93, y: 0.55, r: 9, m: [0.87, 0.53] },
  { id: 'gold-poppy', src: goldPoppy, w: 512, h: 640, alt: 'Deep pink silk with large gold poppies', title: 'Poppies the size of your hand', pieces: ['sona', 'galaband'], credit: 'Brocade, 1700s to 1800s', url: c('1925.492'), x: 0.56, y: 0.62, r: -4, m: [0.14, 0.47] },
  { id: 'mirror', src: mirrorSkirt, w: 640, h: 512, alt: 'Dark red skirt cloth with cream and yellow embroidered circles', title: 'Skirt that looks back', pieces: ['raat', 'taara', 'jhumka'], credit: 'Part of a ghagra, 1800s to early 1900s', url: c('1925.516'), x: 0.72, y: 0.84, r: -8, m: [0.3, 0.8] },
  { id: 'phulkari', src: phulkari, w: 512, h: 640, alt: 'Orange shawl with cream bands of stitched chevrons', title: 'Orange does not apologise', pieces: ['bijli', 'dhoop'], credit: 'Shawl, 1800s', url: c('1917.34'), x: 0.51, y: 0.21, r: 8, m: [0.88, 0.86] },
  { id: 'green', src: greenYoke, w: 640, h: 640, alt: 'Bottle green silk dress with a mirror work yoke', title: 'All the work is up top', pieces: ['kesar', 'baadal'], credit: 'Dress, 1800s', url: c('1916.1467'), x: 0.9, y: 0.86, r: -3, m: [0.62, 0.84] },
  { id: 'magenta', src: magentaGold, w: 640, h: 512, alt: 'Magenta cloth with wide gold borders and a centre medallion', title: 'More border than sari', pieces: ['sona', 'mirchi', 'haar'], credit: 'Fragment of gold cloth, 1800s', url: c('1916.1213'), x: 0.37, y: 0.17, r: -5, m: [0.55, 0.12] },
  { id: 'bandhani', src: bandhani, w: 640, h: 582, alt: 'Red and black tie-dyed silk with dotted birds and vines', title: 'Tied one dot at a time', pieces: ['raat', 'lehar'], credit: 'Sari, 1800s', url: c('1916.1206'), x: 0.42, y: 0.86, r: 5, m: [0.1, 0.86] },
]
