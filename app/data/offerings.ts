// Two detail pages under each service. The wording explains what to tell us and what to expect, and
// deliberately states no prices, times, areas or stock. The owners should confirm each page.
import type { PhotoName } from './photos'

export interface Offering {
  service: 'laundry' | 'fintech' | 'ict' | 'digital'
  slug: string
  title: string
  summary: string
  intro: string
  photo: PhotoName
  includes: string[]
  tellUs: string[]
  goodToKnow: string[]
  faq: { question: string; answer: string }[]
}

export const OFFERINGS: Offering[] = [
  {
    service: 'laundry',
    slug: 'carpet-wash',
    title: 'Carpet and rug wash',
    summary: 'Automatic carpet washing for carpets and rugs.',
    intro: 'Carpets collect dust and spills that vacuuming cannot reach. A proper wash helps them look and smell fresh again.',
    photo: 'home-1',
    includes: ['Automatic carpet washing', 'Rugs of different sizes: ask us about yours', 'A clear price before we start'],
    tellUs: ['How many carpets or rugs, and roughly how big each is', 'What they are made of, if you know', 'Any stains, smells or damage we should know about'],
    goodToKnow: ['Some materials, such as silk, wool or hand-knotted rugs, need special care. Tell us first.', 'A washed carpet should be fully dry before furniture goes back on it.', 'Very old or damaged items may not come out like new. We will say so honestly.'],
    faq: [
      { question: 'Can every stain be removed?', answer: 'Not always. It depends on what caused it, the material and how long it has been there. We will tell you what to expect.' },
      { question: 'How do I get a price?', answer: 'Send us the number and rough size of your carpets and we will give you a price before we start.' }
    ]
  },
  {
    service: 'laundry',
    slug: 'everyday-laundry',
    title: 'Everyday laundry',
    summary: 'General laundry, so you get your time back.',
    intro: 'Washing takes time that busy homes and businesses would rather spend elsewhere. Hand it to us.',
    photo: 'laundry-1',
    includes: ['General laundry', 'Washing with automatic machines', 'A clear price before we start'],
    tellUs: ['Roughly how much laundry you have', 'Any items that need special handling', 'Anything you want washed separately'],
    goodToKnow: ['Empty pockets before you hand items over.', 'Check care labels on delicate items and tell us about them.', 'Keep valuables and documents out of your laundry.'],
    faq: [
      { question: 'Should I sort my laundry first?', answer: 'It helps. Keep strong colours away from whites, and tell us about anything delicate.' },
      { question: 'How is the price worked out?', answer: 'It depends on how much there is and what the items are. We confirm the price before we start.' }
    ]
  },
  {
    service: 'fintech',
    slug: 'mpesa',
    title: 'M-Pesa services',
    summary: 'M-Pesa agent services, with friendly help at the counter.',
    intro: 'M-Pesa is part of everyday life. We are here to help you use it with confidence.',
    photo: 'fintech-3',
    includes: ['M-Pesa agent services: ask us which are available', 'Help if you are not sure how something works', 'Time to check your confirmation before you leave'],
    tellUs: ['Which service you need', 'The amount involved, if it is large, so you can check it is available'],
    goodToKnow: ['Bring the phone and identification that the service requires.', 'Never share your M-Pesa PIN with anyone, including us.', 'Read your confirmation message before you leave the counter.'],
    faq: [
      { question: 'What charges apply?', answer: 'Charges for a service are set by the provider. We tell you what applies before you confirm.' },
      { question: 'What if I sent money to the wrong number?', answer: 'Contact your provider straight away through its official channels, and keep the confirmation message.' }
    ]
  },
  {
    service: 'fintech',
    slug: 'banking-agent',
    title: 'Mobile banking agent',
    summary: 'Banking agent services close to where you are.',
    intro: 'A banking agent lets you handle some banking close to home, without a trip to a branch.',
    photo: 'fintech-4',
    includes: ['Mobile banking agent services: ask us which banks and services are available', 'Patient help with each step', 'Time to check your receipt or message'],
    tellUs: ['Which bank you use', 'Which service you need'],
    goodToKnow: ['Bring the identification and card or account details that your bank requires.', 'Enter your own PIN, and never tell it to anyone.', 'Keep your receipt or confirmation message until you have checked your balance.'],
    faq: [
      { question: 'Which banks do you serve?', answer: 'Message or call us to check that your bank and the service you need are available.' },
      { question: 'Is it safe to use an agent?', answer: 'Use your own PIN, keep it secret, check the amount before you confirm and keep your receipt.' }
    ]
  },
  {
    service: 'ict',
    slug: 'repairs',
    title: 'ICT repairs',
    summary: 'Repair for ICT equipment when it stops working.',
    intro: 'A broken device can stop your day. Tell us what is happening and we will look at what can be done.',
    photo: 'ict-3',
    includes: ['Repairs for ICT equipment: ask us about your device', 'The likely cost before any work begins', 'Honest advice on whether a repair is worth it'],
    tellUs: ['What the device is, and its make and model if you can', 'What it is doing, and when it started', 'Whether it has been dropped or had liquid in it'],
    goodToKnow: ['Back up your files first if the device still turns on.', 'Do not charge a device with a swollen battery.', 'Bring the charger if the problem involves power.'],
    faq: [
      { question: 'Will I lose my files?', answer: 'Some repairs may involve resetting a device, so back up what you can first, and tell us which files matter.' },
      { question: 'Can you tell me the cost first?', answer: 'Yes. We tell you the likely cost before we start, and you decide.' }
    ]
  },
  {
    service: 'ict',
    slug: 'accessories',
    title: 'ICT accessories',
    summary: 'Accessories for your devices.',
    intro: 'The right accessory protects your device and makes it easier to use.',
    photo: 'ict-2',
    includes: ['ICT accessories: ask us what is available', 'Help choosing one that fits your device'],
    tellUs: ['The make and model of your device', 'What you need the accessory to do'],
    goodToKnow: ['Check the connector type before buying a cable or charger.', 'A charger should suit the power needs of your device.', 'Take your device along if you are not sure what fits.'],
    faq: [
      { question: 'Will it work with my device?', answer: 'Tell us the make and model, or bring the device, and we will help you check.' },
      { question: 'Can I ask whether something is in stock?', answer: 'Yes. Message or call us before you come.' }
    ]
  },
  {
    service: 'digital',
    slug: 'websites',
    title: 'Websites for businesses',
    summary: 'A clear website that tells customers what you do and how to reach you.',
    intro: 'A good website answers the questions customers ask: what you do, what it costs to ask, and how to reach you.',
    photo: 'digital-3',
    includes: ['Websites and online presence for businesses', 'Pages that work well on phones', 'Easy ways for customers to contact you', 'A plan and price before work begins'],
    tellUs: ['What your business does and who your customers are', 'Whether you have a logo, photos and text', 'Whether you already have a web address'],
    goodToKnow: ['Gathering your photos and details early makes the work go faster.', 'A web address of your own is registered yearly; keep it renewed and in your name.', 'A website is easier to keep current when it starts small.'],
    faq: [
      { question: 'Do I need to know about technology?', answer: 'No. We explain things in plain language and handle the technical side.' },
      { question: 'Who owns the web address?', answer: 'We recommend it is registered in your name or your business name, with your own contact details.' }
    ]
  },
  {
    service: 'digital',
    slug: 'business-systems',
    title: 'Business tools and systems',
    summary: 'Simple digital tools for the work you repeat every day.',
    intro: 'If the same task takes hours on paper every week, a simple tool can often take most of the effort out of it.',
    photo: 'digital-4',
    includes: ['Business tools and systems', 'Moving paper and spreadsheet work to digital', 'A plain-language plan before work begins', 'Delivery in steps you can see'],
    tellUs: ['The task that takes the most time today', 'Who does it, and how often', 'What records you keep now'],
    goodToKnow: ['Start with one task, then build on what works.', 'Decide who may see which information.', 'Keep backups of your records from the first day.'],
    faq: [
      { question: 'Can we start small?', answer: 'Yes. Starting with one task is usually the best way.' },
      { question: 'Will my team need training?', answer: 'We explain how to use what we build, in plain language.' }
    ]
  }
]

export const offeringsFor = (service: string) => OFFERINGS.filter(o => o.service === service)
export const offeringBySlug = (service: string, slug: string) => OFFERINGS.find(o => o.service === service && o.slug === slug)
