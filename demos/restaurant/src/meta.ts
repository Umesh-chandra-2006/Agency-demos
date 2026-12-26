import type { Meta } from '@shared/router'
const S = 'Erivu Canteen (demo)'
const pages: Record<string, Meta> = {
  '/': { title: `${S}: build your meal on a banana leaf`, description: 'Demo website for a Kerala canteen in Kochi. Serve dishes onto your banana leaf, set the heat and send the order on WhatsApp.' },
  '/menu/': { title: `Menu | ${S}`, description: 'Kerala meals, curries, breads and sweets. Filter by veg, heat and allergens, then make each dish your way.' },
  '/tables/': { title: `Choose a table | ${S}`, description: 'Pick your own table on the floor plan: by the window, under the fan or facing the kitchen.' },
  '/order/': { title: `Your order | ${S}`, description: 'Check your leaf, see the bill with GST and copy the order for WhatsApp. Demo website, nothing is sent.' },
  '/about/': { title: `Our kitchen | ${S}`, description: 'How the canteen cooks, how hot each level is and how allergens are marked. Demo website.' },
}
export const meta = (path: string): Meta => pages[path] ?? { title: `Page not found | ${S}`, description: 'This page does not exist.' }
