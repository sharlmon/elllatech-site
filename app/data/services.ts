// The four lines of work, as set out in the ELLLATECH brand guide. The wording stays general on
// purpose: prices, turnaround times and service areas are not stated until the owners confirm them.

import type { PhotoName } from './photos'

export type IconName = 'laundry' | 'fintech' | 'ict' | 'digital'

export interface Service {
  slug: string
  name: string
  short: string
  summary: string
  icon: IconName
  /** Main photo (page top) and a second photo for the middle of the page. */
  photo: PhotoName
  photo2: PhotoName
  /** Optional third photo. */
  photo3?: PhotoName
  /** Which brand tile the service sits on: tl, tr, bl or br (matches the logo's four tiles). */
  tile: 'tl' | 'tr' | 'bl' | 'br'
  intro: string
  offers: string[]
  steps: { title: string; text: string }[]
  faq: { question: string; answer: string }[]
  /** First line of the WhatsApp message a visitor sends. */
  message: string
  /** Optional: what to bring to the counter, and safety tips (used by the agent services page). */
  bring?: string[]
  safety?: string[]
}

export const SERVICES: Service[] = [
  {
    slug: 'laundry',
    name: 'Laundry and carpet wash',
    short: 'Laundry',
    summary: 'Automatic carpet wash and general laundry.',
    icon: 'laundry',
    photo: 'laundry-4',
    photo2: 'laundry-5',
    photo3: 'home-1',
    tile: 'tl',
    intro: 'Clean carpets and fresh laundry, done with automatic machines, so you can get on with your day.',
    offers: ['Automatic carpet washing', 'General laundry', 'Quotes by message, with no obligation'],
    steps: [
      { title: 'Tell us what you have', text: 'Send us a message with the items and roughly how many or how big.' },
      { title: 'We confirm the price', text: 'We reply with a clear price and when it can be ready.' },
      { title: 'We get it done', text: 'We wash, and let you know when it is ready.' }
    ],
    faq: [
      { question: 'How much does carpet wash or laundry cost?', answer: 'The price depends on the item and its size. Send us a message and we will give you a price before we start.' },
      { question: 'How do I book?', answer: 'Message us on WhatsApp or call us. We will confirm the details with you.' }
    ],
    message: 'Hello ELLLATECH, I would like a quote for laundry or carpet wash.'
  },
  {
    slug: 'fintech',
    name: 'M-Pesa and mobile banking',
    short: 'M-Pesa & banking',
    summary: 'M-Pesa and mobile banking agent services.',
    icon: 'fintech',
    photo: 'step-message-2',
    photo2: 'fintech-4',
    tile: 'tr',
    intro: 'Everyday money services close to where you are: M-Pesa and banking agent services.',
    offers: [
      'M-Pesa agent services, such as deposits and withdrawals',
      'Banking agent services for the banks we work with (ask us which)',
      'Friendly help if you are not sure how something works'
    ],
    steps: [
      { title: 'Ask what is available', text: 'Send us a message or call to check the service you need.' },
      { title: 'Come with your details', text: 'Bring your phone and the identification the service requires.' },
      { title: 'We help you complete it', text: 'We walk you through it and make sure you have your confirmation.' }
    ],
    faq: [
      { question: 'Which services can I use?', answer: 'We offer M-Pesa and mobile banking agent services. Message us to check that the exact service you need is available.' },
      { question: 'Will you ever ask for my PIN?', answer: 'No. Never share your M-Pesa or bank PIN with anyone, including us.' }
    ],
    message: 'Hello ELLLATECH, I would like to ask about your M-Pesa and banking agent services.',
    bring: [
      'Your phone, with your SIM card in it.',
      'Your original ID card or passport. It is needed for registration and for some transactions.',
      'For bank services, your account details. Never your PIN.'
    ],
    safety: [
      'We will never ask for your PIN. Type it yourself, out of sight.',
      'Wait for the confirmation message before you leave the counter.',
      'Count your cash at the counter.',
      'If someone calls to say they sent you money by mistake, check your own M-Pesa balance before sending anything back.'
    ]
  },
  {
    slug: 'ict',
    name: 'Accessories and device repair',
    short: 'Devices & repair',
    summary: 'ICT accessories, and repair when something stops working.',
    icon: 'ict',
    photo: 'ict-1',
    photo2: 'ict-3',
    tile: 'bl',
    intro: 'The accessories you need, and a place to take your equipment when it stops working.',
    offers: ['ICT accessories', 'Repairs for ICT equipment', 'Honest advice on whether a repair is worth it'],
    steps: [
      { title: 'Describe the problem', text: 'Tell us what the device is and what it is doing, or what accessory you need.' },
      { title: 'We look and quote', text: 'We check the item and tell you the likely cost before any work begins.' },
      { title: 'We fix or supply it', text: 'Once you agree, we do the repair or get the accessory to you.' }
    ],
    faq: [
      { question: 'Can you tell me the cost before repairing?', answer: 'Yes. We tell you the likely cost before we start, and you decide whether to go ahead.' },
      { question: 'What should I bring?', answer: 'Bring the device, and any charger or part that goes with it if the problem involves it.' }
    ],
    message: 'Hello ELLLATECH, I need an ICT accessory or a repair.'
  },
  {
    slug: 'digital',
    name: 'Digital solutions',
    short: 'Digital',
    summary: 'Digital transformation for other businesses.',
    icon: 'digital',
    photo: 'digital-2',
    photo2: 'digital-4',
    tile: 'br',
    intro: 'We help other businesses move their work online and run it with simple, reliable digital tools.',
    offers: ['Websites and online presence', 'Business tools and systems', 'Moving paper and spreadsheet work to digital'],
    steps: [
      { title: 'Tell us how you work today', text: 'We start by understanding your business and where time is lost.' },
      { title: 'We propose a simple plan', text: 'You get a plain-language plan with what we will build and what it costs.' },
      { title: 'We build it with you', text: 'We deliver in steps so you can see progress and give feedback.' }
    ],
    faq: [
      { question: 'Who is this for?', answer: 'Businesses of any size that want to work more efficiently with digital tools.' },
      { question: 'Do I need to know about technology?', answer: 'No. We explain everything in plain language and handle the technical side.' }
    ],
    message: 'Hello ELLLATECH, I would like to talk about digital solutions for my business.'
  }
]

export const serviceBySlug = (slug: string) => SERVICES.find(s => s.slug === slug)
