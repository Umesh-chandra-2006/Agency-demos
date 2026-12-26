export type Stop = { id: string; name: string; time: string; mins: number; alt: number; fx: number; side: 'left' | 'right'; title: string; text: string; to: string; link: string }
/** fx is where the path stands at each stop, as a share of the picture's width. */
export const stops: Stop[] = [
  { id: 'gate', name: 'Gate', time: '6:10 am', mins: 370, alt: 2140, fx: 0.62, side: 'left', title: 'Kohra Terraces', text: 'Six rooms on an old terraced farm above Mukteshwar. The car stops here. The rest is a walk, and Bhutu knows the way.', to: '/dates/', link: 'Check dates' },
  { id: 'orchard', name: 'Orchard', time: '8:30 am', mins: 510, alt: 2165, fx: 0.36, side: 'right', title: 'Breakfast is still on the trees', text: 'Apples from July, apricots in June, and plum jam the rest of the year. Take a basket. Nobody counts.', to: '/days/', link: 'See what fills a day' },
  { id: 'kitchen', name: 'Kitchen', time: '1:15 pm', mins: 795, alt: 2190, fx: 0.66, side: 'left', title: 'Lunch when the smoke goes up', text: 'Bhatt ki churkani, mandua rotis and too much ghee, cooked on wood. One long table, so you will meet the others.', to: '/room/', link: 'Add meals to your room' },
  { id: 'rooms', name: 'Rooms', time: '5:40 pm', mins: 1060, alt: 2215, fx: 0.34, side: 'right', title: 'Come in before it gets cold', text: 'Stone walls, cedar floors, wool blankets. Each room has one very good window, and you choose what is in it.', to: '/rooms/', link: 'Compare the rooms' },
  { id: 'ridge', name: 'Ridge', time: '9:00 pm', mins: 1260, alt: 2250, fx: 0.6, side: 'left', title: 'Then the lights go out', text: 'We switch off the outside lamps at nine. On a clear night you can see the Milky Way from the fire.', to: '/dates/', link: 'Pick your nights' },
]
/** The path inside each picture, from its bottom edge to its top edge. Ends meet the next picture. */
export const paths = [
  'M700 1000C704 930 850 905 900 850 950 790 760 760 640 700 520 640 480 560 640 500 800 440 1010 420 1010 300 1010 190 900 120 900 0',
  'M900 1000C900 900 1090 850 1040 760 990 670 700 720 520 650 380 590 330 480 480 400 640 320 640 240 520 170 450 120 420 60 420 0',
  'M420 1000C420 910 300 860 360 780 430 690 700 740 900 680 1080 620 1120 500 1000 420 880 340 800 280 900 190 980 120 1020 70 1020 0',
  'M1020 1000C1020 900 1130 850 1060 770 980 690 700 740 500 680 340 620 330 500 470 430 620 350 640 260 540 170 500 120 520 60 520 0',
  'M520 1000C520 920 660 900 760 850 860 800 900 740 870 690',
]
/** Where on its path the dog waits, 0 at the bottom and 1 at the top. */
export const waits = [0.17, 0.42, 0.44, 0.42, 0.97]
