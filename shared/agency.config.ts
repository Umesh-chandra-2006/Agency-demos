/**
 * Your agency details. This is the only file you need to edit.
 * While email and whatsapp are both empty, every "Get a site like this"
 * and contact button stays hidden on all sites.
 */
export const agency = {
  /** Shown in the gallery and in each demo's top bar. */
  name: 'Ping n Pixels',
  /** Example: hello@yourdomain.in */
  email: 'thirumaniumeshchandra2006@gmail.com',
  /** Digits only, with country code. Example: 919800000000 */
  whatsapp: '916303336036',
}

export const hasContact = Boolean(agency.email || agency.whatsapp)

/** WhatsApp if a number is set, otherwise email, otherwise null. Without a demo's name it speaks about the whole gallery. */
export function contactLink(about?: string): string | null {
  const text = about
    ? `Hello ${agency.name}, I saw the ${about} demo and would like a site like this.`
    : `Hello ${agency.name}, I saw your demo websites and would like a site like these.`
  const wa = agency.whatsapp.replace(/\D/g, '')
  if (wa) return `https://wa.me/${wa}?text=${encodeURIComponent(text)}`
  if (agency.email)
    return `mailto:${agency.email}?subject=${encodeURIComponent(about ? 'A site like ' + about : 'A new website')}&body=${encodeURIComponent(text)}`
  return null
}
