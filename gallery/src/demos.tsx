import type { ReactNode } from 'react'
import { ClinicPeek } from './peeks/Clinic'
import { RestaurantPeek } from './peeks/Restaurant'
import { RealEstatePeek } from './peeks/RealEstate'
import { BoutiquePeek } from './peeks/Boutique'
import { GymPeek } from './peeks/Gym'
import { HotelPeek } from './peeks/Hotel'

export type Demo = { id: string; name: string; kind: string; line: string; try: string; className: string; pages: [path: string, label: string][]; peek: ReactNode }

/** Finished demos only, in the order they appear. */
export const demos: Demo[] = [
  {
    id: 'clinic',
    name: 'Sevanthi Street Clinic',
    kind: 'Clinic, Coimbatore',
    line: 'Patients tap where it hurts, meet the right doctor and book a free slot.',
    try: 'Tap the figure',
    className: 'band-clinic',
    pages: [['book/', 'Book a visit'], ['doctors/', 'Doctors'], ['treatments/', 'Treatments']],
    peek: <ClinicPeek />,
  },
  {
    id: 'restaurant',
    name: 'Erivu Canteen',
    kind: 'Restaurant, Kochi',
    line: 'Guests fill a banana leaf, set the heat, pick a table and copy the order for WhatsApp.',
    try: 'Serve a dish',
    className: 'band-restaurant',
    pages: [['menu/', 'Menu'], ['tables/', 'Tables'], ['order/', 'Order']],
    peek: <RestaurantPeek />,
  },
  {
    id: 'realestate',
    name: 'Khidki Residences',
    kind: 'Apartments, Hyderabad',
    line: 'Buyers pull a floor out of a 3D building, step into a flat and see its light, price and EMI.',
    try: 'Pick a floor, then make it night',
    className: 'band-realestate',
    pages: [['flats/', 'All flats'], ['emi/', 'Monthly payment'], ['visit/', 'Book a visit']],
    peek: <RealEstatePeek />,
  },
  {
    id: 'boutique',
    name: 'Ulta Pallu',
    kind: 'Occasionwear, Jaipur',
    line: 'Shoppers throw lookbook photos around, dress a dummy piece by piece and find their size.',
    try: 'Change the cloth',
    className: 'band-boutique',
    pages: [['shop/', 'Shop'], ['outfit/', 'Build an outfit'], ['size/', 'Find a size']],
    peek: <BoutiquePeek />,
  },
  {
    id: 'gym',
    name: 'Dhakka',
    kind: 'Strength gym, Pune',
    line: 'Members load a 3D bar with classes and coaching, see the price and book a free first class.',
    try: 'Load the bar',
    className: 'band-gym',
    pages: [['timetable/', 'Timetable'], ['plans/', 'Plans'], ['trial/', 'Free trial']],
    peek: <GymPeek />,
  },
  {
    id: 'hotel',
    name: 'Kohra Terraces',
    kind: 'Hill hotel, Mukteshwar',
    line: 'Guests climb a hillside from dawn fog to stars, set up a room, price each night and plan their days.',
    try: 'Slide through the day',
    className: 'band-hotel',
    pages: [['rooms/', 'Rooms'], ['dates/', 'Dates and price'], ['days/', 'Things to do']],
    peek: <HotelPeek />,
  },
]
