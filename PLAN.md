# Plan: six portfolio demos

Status: approved, with the changes below already worked in. Progress is in PROGRESS.md.

Build order: clinic, gallery (basic), restaurant, real estate, boutique, gym, hotel, final gallery polish. Section numbers below are labels, not the order.

## At a glance

| | Business (invented) | Fonts | Main colours | Hero structure | Signature interaction |
|---|---|---|---|---|---|
| 1 | Sevanthi Street Clinic, Coimbatore | Atkinson Hyperlegible Next | Scrubs green, beetroot | A standing figure is the navigation | Tap the body, a line runs to the right doctor |
| 2 | Erivu Canteen, Kochi | Rozha One, Mukta | Turmeric, chilli red, leaf green | A banana leaf across the screen, already usable | Serve dishes onto your leaf |
| 3 | Ulta Pallu, Jaipur | Kalnia, Figtree | Lilac, rani pink, indigo | A table of loose photographs | Throw the lookbook photos around |
| 4 | Dhakka, Pune | Saira, narrow to wide | Chalk grey plus weight plate colours | One 3D barbell, edge to edge | Load the bar to build and price a plan |
| 5 | Khidki Residences, Hyderabad | Jost | Day sky, then night navy with lamp yellow | The building is the interface | Pull a floor out like a drawer |
| 6 | Kohra Terraces, Himachal Pradesh | Alegreya, Alegreya Sans | Slate, fog, rhododendron red | A hillside hidden in fog | Scroll to walk uphill from dawn to night |

I did one web search per name and found no matching business. That is not a trademark check.

---

## 1. Sevanthi Street Clinic

A neighbourhood clinic for families, including older patients. The job: get someone who knows where it hurts, but not which specialist to see, to a booked slot.

**Palette:** scrubs green `#BFE3D3`, white `#FFFFFF`, ink `#12323A`, beetroot `#A3174F` (actions), pale steel `#E3ECEA`

**Font:** Atkinson Hyperlegible Next only, very large and heavy for headings. It was drawn for low vision readers, which suits the subject.

**Layout:** left aligned, large type, generous tap targets. White sheets sit on a green field.

```
+--------------------------------------------+
| Where does it      ( figure )   Knee       |
| hurt?               /  |  \ ----Dr. Meera  |
| [Front] [Back]        / \       Today 4:20 |
| [Choose from a list]            [Book]     |
+--------------------------------------------+
```

**Signature: body map.** Tap an area and the figure eases closer to it. A line then draws from that area to the matching doctor and their next free slot. Turn the figure front to back. The same choices exist as a plain list for keyboard and screen reader users.

**Urgent symptoms notice.** Picking the chest, head or abdomen shows a short, calm notice before the doctor suggestion, on the map and in the list: for severe or sudden symptoms, call 112 now. It names no condition and does not diagnose.

**Pages**
- Home: body map, how a visit works, treatments preview, timings and location
- Doctors: filter by area, language and day
- Doctor detail: what they treat, languages, weekly slots
- Treatments: explorer by body area, with what happens, time taken, price and aftercare
- Book: reason, doctor, slot, patient details, review, confirmation
- Visit us: timings, directions, what to bring, when to call 112 instead

**States to build:** slots loading, day fully booked, slot taken while you were choosing, details invalid, booking failed with retry, booked with calendar file download.

**Honesty:** doctors are invented people with a speciality and languages only. No degrees, registration numbers, years of experience or photos. The body map suggests who to see and never a diagnosis.

---

## 2. Erivu Canteen

"Erivu" is Malayalam for chilli heat. A loud, quick, affordable canteen. The job: build a meal and send the order.

**Palette:** turmeric `#F7B917`, chilli `#B3161F`, leaf `#0E5A34`, steel `#DCE1E3`, tamarind `#2B120C`

**Fonts:** Rozha One for painted signboard headings, Mukta for menus and prices.

**Layout:** full fields of flat colour, like painted canteen walls. The menu is a dense board list, not photo cards.

```
+--------------------------------------------+
|  Erivu       Menu  Tables  Your leaf  Rs   |
| <======== banana leaf, top view =========> |
|    (pickle) (thoran)   (rice)   (curry)    |
| Heat: mild ----o---- Kochi      [Add dish] |
+--------------------------------------------+
```

**Signature: serve the leaf.** Each dish you add lands in its own place on the leaf, following a sadya style layout, and the leaf becomes your cart. Tap a dish on it to customise or remove it.

**Pages**
- Home: the leaf, today's dishes, how ordering works, timings
- Menu: veg, spice level and allergen filters that combine, plus search
- Dish customiser (opens over the menu, with its own link): portion, heat, extras, leave-outs, live price
- Tables: floor plan with party size, time, and seats by the window, fan or kitchen
- Your order: edit, dine in or takeaway, GST line, WhatsApp formatted summary
- About: the kitchen, how we mark allergens

**States to build:** empty leaf, no dish matches the filters (with the filter to relax), dish sold out, table taken, order copied, copy blocked by browser.

**WhatsApp:** "Copy message" is the main button. "Open in WhatsApp" opens it with the text filled in and no phone number, so nothing goes to anyone unless the visitor picks a contact.

---

## 3. Ulta Pallu

"Ulta pallu" is a way of draping a sari. A playful occasionwear boutique. The job: let someone assemble a look and know their size.

**Palette:** lilac `#DCD3F2`, rani pink `#C70F62`, indigo `#25206B`, parrot `#A9CF5B`, white `#FFFFFF`

**Fonts:** Kalnia, a wide wedge serif, for headings. Figtree for everything else.

**Layout:** loose, overlapping and slightly rotated in the lookbook, then strict and calm on product pages so the cloth stands out.

```
+--------------------------------------------+
|  Ulta Pallu                    Wishlist 2  |
|    [photo]   [photo /]                     |
|  [photo \]  Drag anything   [photo]        |
|       [photo]     [photo /]    [photo]     |
+--------------------------------------------+
```

**Signature: thrown lookbook.** Photos follow the finger 1:1, carry momentum, stack, and turn over to show the pieces in them. Arrow keys move the selected photo. "Tidy up" lays them out as a grid.

**Pages**
- Home: lookbook, new pieces, fabrics introduction
- Shop: filter by piece, fabric, colour and price
- Product: fabric and colour swatches redraw the garment, with size, care and price by fabric
- Outfit builder: top, bottom, dupatta or sari, and jewellery, with total and save
- Size finder: measurements in inches or cm, fit preference, result with reasoning
- Wishlist: saved pieces and outfits
- Bag: summary and demo checkout

**States to build:** empty wishlist, empty bag, no shop results, size sold out, measurements between or outside sizes, saved outfit restored.

**Images:** garments in the shop and builder are drawn as SVG with woven and printed patterns, so every swatch really changes the product. Photographs are for the lookbook only: fabric, details and styling, with no recognisable faces. If there are not enough good ones, illustrated cards replace them.

---

## 4. Dhakka

"Dhakka" means push. A strength gym for beginners as well as lifters. The job: choose a plan and start a free trial.

**Palette:** chalk grey `#D4D8DA`, rubber `#17191C`, and plate colours: red `#C8202B`, blue `#1C4FB4`, yellow `#F4C400`, green `#14773A`. A light site on purpose, since black with neon is the usual gym look.

**Font:** Saira only, using its width range from extra condensed to expanded. Headings widen as weight is added.

**Layout:** a strong horizontal axis, taken from the bar, runs through the pages. Colour always means something: each plate colour is one class type and one plan add-on.

```
+--------------------------------------------+
| Dhakka                        [Free trial] |
|                                            |
|  ||||=========== 3D bar ===========||||    |
|                                            |
| Push something heavy.     Drag to spin     |
+--------------------------------------------+
```

**Signature: load the bar.** In the plan builder each choice (classes, coaching, hours, months) slides on as a plate, and the monthly price updates. Dragging spins the bar with weight and friction. Heavier plans spin more slowly.

**Pages**
- Home: 3D bar, first week explained, class types, plan teaser
- Timetable: filter by type, level, time and coach, by day on phones and by week on desktop
- Plans: plan builder with live price, comparison and joining rules
- Free trial: goal, class, details, confirmation
- The floor: equipment, opening hours, house rules

**States to build:** class full with waitlist, no class matches, 3D loading, 3D unavailable, trial form errors, trial booked.

**3D:** barbell built in code, so no model download. Loads after the page is readable. Weak phones, reduced data and no WebGL get a still image, and the plan builder still works using a flat drawing.

---

## 5. Khidki Residences

"Khidki" means window. One mid-size apartment building. The job: find a flat you like, know what it costs a month, and compare it.

**Palette, day:** sky `#C4DDEE`, plaster `#F6F8F9`, shutter teal `#0B6A70`, ink `#13294B`
**Palette, night:** navy `#101A3A`, moonlight `#E6ECF7`, lamp `#FFC766`

**Font:** Jost only. Its geometric capitals feel like lettering on a building.

**Layout:** an application rather than a brochure. The building holds the centre, a lift style floor selector sits at the edge, and details open in a side panel or a bottom sheet on phones.

```
+--------------------------------------------+
| Khidki              Day (o ) Night   EMI   |
| 9            +----------+     Floor 6      |
| 8            | building |     A  2BHK  free|
| 7            |==========|=>   B  3BHK  held|
| 6 <          |          |     C  2BHK  free|
| [compare tray: 6A, 4C, +]                  |
+--------------------------------------------+
```

**Signature: floor drawer.** Pick a floor and it slides out of the building, showing its flats from above. Pick a flat to open its plan. At night only available flats have lit windows, so the toggle is useful as well as attractive.

**Pages**
- Home and building explorer
- Flat detail (one link per flat): plan, room sizes, direction it faces, light by time of day, price split
- All flats: sortable list with filters, which is also the accessible equivalent of the 3D
- EMI calculator: price, down payment, rate and years, with a yearly breakdown
- Compare: up to three flats side by side
- Neighbourhood: drawn map with approximate travel times
- Book a site visit

**States to build:** floor sold out, flat on hold, no match, compare tray empty and full, EMI inputs out of range, visit booked, 3D loading or unavailable.

**Honesty:** the project, prices and distances are marked as samples. No RERA number is invented. The interest rate is an editable example, not a bank offer.

---

## 6. Kohra Terraces

"Kohra" means fog. A small hill hotel on old terraced fields. The job: make someone want to be there, then price a stay.

**Palette:** slate `#34404C`, fog `#E4E5EA`, rhododendron `#A81F39`, wool yellow `#F0D58A`, dusk plum `#46304F`

**Fonts:** Alegreya for headings and stories, Alegreya Sans for controls. Both have a handwritten, travel journal rhythm.

**Layout:** a tall illustrated hillside with text set along the path, so the page follows a slope. Booking pages are plain and quick.

```
+--------------------------------------------+
|  fog fog fog      Kohra Terraces     fog   |
|     fog      /\        fog                 |
|  ___________/  \____ path begins ________  |
|  6:10 am at the gate         Check dates   |
+--------------------------------------------+
```

**Signature: the walk up.** Scrolling moves you up the path: gate, orchard, kitchen, rooms, ridge. The light shifts from dawn fog to a starry night. A small path map lets you jump to any stop. With reduced motion it becomes five still scenes.

**Pages**
- Home: the walk
- Rooms: three room types compared
- Room configurator: view, bed, heating, desk or reading corner, meals, with the drawn room updating
- Dates and price: calendar with nightly rates, weekend and season pricing, guests, itemised total
- Experiences: drag or tap activities into morning, afternoon and evening for each day
- Your stay: full summary and booking request
- Getting here: by road, rail and air, plus weather by month

**States to build:** sold out nights, minimum stay not met, planner empty, clashing activities, activity out of season, request failed, request saved.

---

## Gallery page

Six full-width bands, each in its own demo's colours and font, with a small working piece of its signature interaction. Its own font is Epilogue. A basic version is built right after the clinic, and each demo is added when finished. Final polish comes last.

**Agency details** (name, email, WhatsApp number) live in one file, `shared/agency.config.ts`. Until they are filled in, the name shows as "Demo websites" and contact buttons are hidden.

## How it will be built

- npm workspaces with one shared `node_modules`: `/demos/clinic`, `/restaurant`, `/boutique`, `/gym`, `/realestate`, `/hotel`, and `/gallery`.
- Vite, React, TypeScript and Tailwind in each. Shared code covers only non-visual helpers such as rupee formatting, saved data and prerendering. No shared visual components, so the sites cannot start to look alike.
- Each page is prerendered to real HTML, so direct links, refresh, SEO and first paint work on GitHub Pages. The base path is one setting (default `/agency-demos/`).
- Fonts are self hosted. All are OFL licensed.
- "Live" slots, stock and prices are simulated in the browser from today's date. Saved items stay on the visitor's device.
- Each site has a slim "Demo website, not a real business" bar that links back to the gallery and holds a "Get a site like this" button (hidden until contact details exist). Every form says "This is a demo. Nothing you enter is sent." A small "Demo states" menu shows the loading and error states on request.
- GSAP is used where scroll or timelines need it, mainly the hotel. Its licence is free of charge but not open source, and will be noted in CREDITS.md. Three.js is used only in the gym and real estate demos.

## Working order inside each demo

1. Check every text and background pair against WCAG AA, and adjust shades if needed.
2. Signature interaction and main flow.
3. Other pages and states.
4. Testing, two critique rounds, final checks.

Commit after each major step. Finish one demo before starting the next.

## Testing, for each demo

- One dev server, one browser and one demo at a time. Everything is closed afterwards.
- Every flow at 390, 768 and 1440 px, by touch, mouse and keyboard, and with reduced motion. I look at each screenshot.
- Impeccable critique, fix, critique again, fix.
- Lighthouse on mobile against the production build. Real scores go into PROGRESS.md, including misses.
- Nothing is pushed or deployed.

## Risks

1. **3D and Lighthouse.** Gym and real estate are the likeliest to miss 90 for performance on mobile. Loading 3D late helps, but neither the 3D nor any signature interaction will be removed or hidden to improve a score.
2. **Drawn artwork.** Garments, rooms, the building and the hillside are drawn in code. This makes them truly interactive, but they will look illustrated rather than photographic.
3. **Photos.** Only sources with clear commercial terms, saved into the repo and listed in CREDITS.md. If I cannot find lookbook photos that suit Indian occasionwear, I will use illustrated lookbook cards and tell you.
4. **Low RAM.** This PC has 7.4 GB, with about 2.3 GB free when checked. Closing other apps during the build will help.

## Decisions made

1. All six directions approved.
2. `design-taste-frontend` stays out. Art direction uses `frontend-design` alone.
3. Repo name is `agency-demos`. Agency details to be filled in by the owner.
