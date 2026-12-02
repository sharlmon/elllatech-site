// The site search index, built from the same data the pages use, so it cannot drift out of date.
import { SERVICES } from './services'
import { OFFERINGS } from './offerings'
import { GUIDES } from './guides'

export interface SearchEntry {
  to: string
  title: string
  summary: string
  kind: 'Service' | 'Guide' | 'Page'
  /** Extra words that should find this entry. */
  words: string
}

const page = (to: string, title: string, summary: string, words = ''): SearchEntry => ({ to, title, summary, kind: 'Page', words })

export const SEARCH_INDEX: SearchEntry[] = [
  ...SERVICES.map(s => ({ to: `/services/${s.slug}/`, title: s.name, summary: s.summary, kind: 'Service' as const, words: `${s.intro} ${s.offers.join(' ')} ${s.slug === 'ict' ? 'laptop phone computer device fix' : ''}` })),
  ...OFFERINGS.map(o => ({ to: `/services/${o.service}/${o.slug}/`, title: o.title, summary: o.summary, kind: 'Service' as const, words: `${o.intro} ${o.includes.join(' ')} ${o.goodToKnow.join(' ')} ${o.service === 'ict' ? 'laptop phone computer device fix' : ''}` })),
  ...GUIDES.map(g => ({ to: `/guides/${g.slug}/`, title: g.title, summary: g.summary, kind: 'Guide' as const, words: `${g.intro} ${g.sections.map(s => s.heading).join(' ')}` })),
  page('/quote/', 'Get a quote', 'Write us a ready-made message for the service you need.', 'price cost estimate'),
  page('/pricing/', 'Pricing', 'How we price our work, and what affects the price.', 'cost charges fees'),
  page('/contact/', 'Contact', 'How to reach us.', 'phone whatsapp email address location'),
  page('/help-me-choose/', 'Help me choose', 'Answer two questions and find the right page.', 'not sure finder'),
  page('/checklists/', 'Checklists', 'Printable checklists to get ready.', 'print list prepare'),
  page('/how-it-works/', 'How it works', 'Message us, we confirm, we deliver.', 'steps process'),
  page('/faq/', 'Questions', 'Answers to common questions.', 'faq help pin'),
  page('/glossary/', 'Glossary', 'Plain meanings of common words.', 'paybill till domain ssd ram care label'),
  page('/about/', 'About us', 'Who we are and how we do business.', 'company kenya'),
  page('/for-business/', 'For business', 'Digital solutions and equipment for businesses.', 'website systems office'),
  page('/work-with-us/', 'Work with us', 'Partners, suppliers and people who want to join.', 'jobs careers supplier partner'),
  page('/gallery/', 'Gallery', 'Pictures that illustrate our services.', 'photos images'),
  page('/sw/', 'Kiswahili', 'Huduma zetu kwa Kiswahili.', 'swahili nguo mazulia bei huduma ukarabati'),
  page('/privacy/', 'Privacy', 'How your information is handled.', 'data cookies')
]

/** Every word typed must appear; matches in the title count for more than matches elsewhere. */
export function searchSite(query: string, limit = 20): SearchEntry[] {
  const terms = query.toLowerCase().split(/\s+/).filter(t => t.length > 1)
  if (!terms.length) return []
  return SEARCH_INDEX.map(entry => {
    const title = entry.title.toLowerCase()
    const summary = entry.summary.toLowerCase()
    const rest = entry.words.toLowerCase()
    let score = 0
    for (const t of terms) {
      const found = (title.includes(t) ? 5 : 0) + (summary.includes(t) ? 2 : 0) + (rest.includes(t) ? 1 : 0)
      if (!found) return { entry, score: 0 }
      score += found
    }
    return { entry, score }
  })
    .filter(r => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(r => r.entry)
}
