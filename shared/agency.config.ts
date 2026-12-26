/**
 * Your agency details. This is the only file you need to edit.
 * While email and whatsapp are both empty, every "Get a site like this"
 * and contact button stays hidden on all sites.
 */
export const agency = {
  /** Shown in the gallery and in each demo's top bar. */
  name: 'Demo websites',
  /** Example: hello@yourdomain.in */
  email: 'thirumaniumeshchandra2006@gmail.com',
  /** Digits only, with country code. Example: 919800000000 */
  whatsapp: '916303336036',
}

export const hasContact = Boolean(agency.email || agency.whatsapp)

/** WhatsApp if a number is set, otherwise email, otherwise null. */
export function contactLink(about: string): string | null {
  const text = `Hello, I saw the ${about} demo and would like a site like this.`
  const wa = agency.whatsapp.replace(/\D/g, '')
  if (wa) return `https://wa.me/${wa}?text=${encodeURIComponent(text)}`
  if (agency.email)
    return `mailto:${agency.email}?subject=${encodeURIComponent('A site like ' + about)}&body=${encodeURIComponent(text)}`
  return null
}
