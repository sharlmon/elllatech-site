// Short, practical guides, one for each service. They give general, well-known advice and make no
// promises about prices, times or results. The owners should read them before the site goes public.
import type { PhotoName } from './photos'

export interface GuideSection {
  heading: string
  /** Paragraphs shown before the list, if any. */
  text?: string[]
  /** A short bulleted list. */
  points?: string[]
}

export interface Guide {
  slug: string
  title: string
  summary: string
  /** The service this guide belongs to, for the "need help?" box. */
  service: 'laundry' | 'fintech' | 'ict' | 'digital'
  photo: PhotoName
  minutes: number
  published: string
  intro: string
  sections: GuideSection[]
}

export const GUIDES: Guide[] = [
  {
    slug: 'looking-after-your-carpets',
    title: 'Looking after your carpets between washes',
    summary: 'Simple habits that keep carpets and rugs fresh for longer, and how to tell when it is time for a proper wash.',
    service: 'laundry',
    photo: 'home-1',
    minutes: 3,
    published: '2026-12-02',
    intro: 'A carpet works hard: it catches dust, spills and muddy shoes every day. A few simple habits make a big difference to how long it stays fresh.',
    sections: [
      {
        heading: 'Vacuum regularly',
        text: ['Dry dirt and grit wear down carpet fibres. Vacuuming often, especially where people walk most, removes it before it settles deep into the pile.']
      },
      {
        heading: 'Deal with spills quickly',
        text: ['The sooner you act, the easier a spill is to remove.'],
        points: ['Blot the spill with a clean cloth or paper towel. Press down; do not rub, because rubbing pushes the stain deeper.', 'Work from the outside of the spill towards the middle so it does not spread.', 'If the stain stays, leave it and ask a professional rather than scrubbing hard.']
      },
      {
        heading: 'Check the care label first',
        text: ['Rugs and carpets are made from different materials, and some need special care. If you are not sure how yours should be washed, check the label or ask before you start.']
      },
      {
        heading: 'Let it dry fully',
        text: ['A carpet that stays damp can start to smell. After washing, make sure it dries completely before you put furniture back on it.']
      },
      {
        heading: 'When to ask for a wash',
        points: ['Stains that do not come out with blotting', 'A smell that stays after cleaning', 'Large or heavily used carpets and rugs', 'Anything delicate or valuable']
      }
    ]
  },
  {
    slug: 'staying-safe-with-mobile-money',
    title: 'Staying safe with mobile money',
    summary: 'Five habits that protect your money from the most common mobile money tricks.',
    service: 'fintech',
    photo: 'fintech-3',
    minutes: 3,
    published: '2026-12-02',
    intro: 'M-Pesa and mobile banking are quick and convenient, which is why scammers target them. These habits protect you whether you use an agent or your own phone.',
    sections: [
      {
        heading: 'Never share your PIN or passwords',
        text: ['Your M-Pesa PIN, bank PIN and passwords are yours alone. No genuine agent, bank or company needs them, so do not give them to anyone, including us.']
      },
      {
        heading: 'Check before you leave the counter',
        text: ['After any transaction, read the confirmation message and check that the amount and the name or number are right. If something looks wrong, say so straight away.']
      },
      {
        heading: 'Be careful with "wrong payment" calls',
        text: ['A common trick is a call or message saying money was sent to you by mistake and asking you to send it back. Check your own balance and statement first, and contact your provider through its official channels. Do not rely on the number that called you.']
      },
      {
        heading: 'Do not trust unexpected links',
        text: ['Messages that ask you to click a link to claim a prize, update an account or fix a problem are often scams. If in doubt, go to the official app or website yourself.']
      },
      {
        heading: 'Protect your SIM and phone',
        points: ['Use a screen lock on your phone', 'If your phone or SIM is lost or stolen, tell your provider straight away', 'Keep your phone and apps up to date']
      }
    ]
  },
  {
    slug: 'repair-or-replace',
    title: 'Repair or replace? A simple guide for laptops and phones',
    summary: 'How to decide whether a repair is worth it, and what to do before you hand a device in.',
    service: 'ict',
    photo: 'ict-2',
    minutes: 4,
    published: '2026-12-02',
    intro: 'When a laptop or phone stops working, the first question is whether to repair it or buy a new one. These questions help you decide.',
    sections: [
      {
        heading: 'Back up what you can',
        text: ['Before you hand any device in, copy your important files, photos and contacts somewhere safe if the device still turns on. Repairs sometimes involve resetting a device, and a backup protects your work.']
      },
      {
        heading: 'Describe what is happening',
        text: ['The more we know, the better the advice.'],
        points: ['What is it doing, or not doing?', 'When did the problem start?', 'Has it been dropped, or has liquid got into it?', 'Does it work with a different charger or cable?']
      },
      {
        heading: 'A rough rule for the cost',
        text: ['A common rule of thumb: if the repair would cost more than about half the price of a similar replacement, a new device may be the better choice. Age matters too. A newer device is usually worth repairing; a very old one may not be.']
      },
      {
        heading: 'Treat a swollen battery as urgent',
        text: ['If a battery looks swollen, or a laptop or phone case is bulging, stop using it and stop charging it. Bring it in for safe handling rather than trying to fix it yourself.']
      },
      {
        heading: 'Ask for the price first',
        text: ['Whoever repairs your device should tell you the likely cost before they start, so that you can decide.']
      }
    ]
  },
  {
    slug: 'getting-your-business-online',
    title: 'Getting your business online: where to start',
    summary: 'A plain-language checklist for a first website or online presence.',
    service: 'digital',
    photo: 'digital-4',
    minutes: 4,
    published: '2026-12-02',
    intro: 'You do not need a big budget or a long project to get your business online. Start small, make it clear, and improve it over time.',
    sections: [
      {
        heading: 'Decide what the site is for',
        text: ['Pick one main goal: getting calls, taking orders, showing your products, or simply being easy to find. Everything on the site should help with that goal.']
      },
      {
        heading: 'Gather the basics',
        points: ['Your business name and a short description of what you do', 'Clear contact details: phone, WhatsApp, email and location', 'A few good photos of your work, your products or your shop', 'Prices, or a simple way to ask for a quote']
      },
      {
        heading: 'Think about phones first',
        text: ['Most visitors will open your site on a phone. Keep the text short, the buttons large and the contact options one tap away.']
      },
      {
        heading: 'Your own web address',
        text: ['A web address of your own, such as yourbusiness.com, looks professional and is easier to remember. It also lets you use a matching email address.']
      },
      {
        heading: 'Start small and keep it fresh',
        text: ['A handful of clear pages is better than a big site that is out of date. Update your prices, hours and photos when they change.']
      }
    ]
  },
  {
    slug: 'reading-care-labels',
    title: 'How to read a care label',
    summary: 'What the symbols on your clothes and fabrics mean, so you do not shrink or damage them.',
    service: 'laundry',
    photo: 'laundry-2',
    minutes: 3,
    published: '2026-12-02',
    intro: 'The small symbols on a label tell you how a fabric wants to be treated. Once you know the five basic shapes, most labels make sense.',
    sections: [
      { heading: 'The tub: washing', text: ['A tub of water is about washing. A number inside is the highest temperature in degrees Celsius. A hand in the tub means wash by hand, and lines under the tub mean use a gentler cycle.'] },
      { heading: 'The triangle: bleach', text: ['A triangle is about bleach. An empty triangle means bleach is allowed. A triangle with a cross through it means do not bleach.'] },
      { heading: 'The square: drying', text: ['A square is about drying. A circle inside the square refers to a tumble dryer. A cross through it means do not tumble dry.'] },
      { heading: 'The iron and the circle', points: ['An iron shows ironing. More dots mean a hotter iron; a cross means do not iron.', 'A circle on its own is about professional cleaning. A cross through it means do not dry clean.'] },
      { heading: 'When in doubt', text: ['Wash cooler and gentler, or ask before you wash. It is much easier to wash an item again than to undo shrinking or colour run.'] }
    ]
  },
  {
    slug: 'keeping-track-of-your-money',
    title: 'Keeping track of your mobile money',
    summary: 'Easy habits that help you see where your money goes and spot mistakes early.',
    service: 'fintech',
    photo: 'fintech-4',
    minutes: 3,
    published: '2026-12-02',
    intro: 'Small payments add up quickly. A few minutes each week helps you stay in control and notice anything unusual.',
    sections: [
      { heading: 'Keep your confirmation messages', text: ['Confirmation messages are your record of each transaction. Do not delete them until you have checked your statement.'] },
      { heading: 'Check your statement regularly', text: ['Look through your statement once a week or once a month. Question anything you do not recognise with your provider through its official channels.'] },
      { heading: 'Give money a job', points: ['Set aside bills first', 'Decide on a weekly amount for daily spending', 'Move savings away from your spending wallet as soon as money arrives'] },
      { heading: 'Know the charges', text: ['Transactions can carry charges. Check them before you confirm, especially for withdrawals and transfers.'] }
    ]
  },
  {
    slug: 'keeping-your-laptop-healthy',
    title: 'Keeping your laptop healthy',
    summary: 'Simple care that helps your computer last longer and protects your files.',
    service: 'ict',
    photo: 'ict-1',
    minutes: 3,
    published: '2026-12-02',
    intro: 'Most problems are easier to prevent than to fix. These habits take very little time.',
    sections: [
      { heading: 'Install updates', text: ['Updates fix faults and close security holes. Let your computer and main programs update, ideally when you are not in the middle of work.'] },
      { heading: 'Let it breathe', text: ['Use your laptop on a hard, flat surface so air can get in and out. Blocked vents make a computer run hot.'] },
      { heading: 'Keep drinks away', text: ['A spill can destroy a laptop in seconds. If it happens, switch the computer off, unplug it and get it checked before turning it on again.'] },
      { heading: 'Protect it from power problems', text: ['A good charger and a surge protector help protect your computer from sudden changes in power.'] },
      { heading: 'Back up your files', text: ['Keep a copy of important files somewhere other than the laptop, and check now and then that you can open it.'] }
    ]
  },
  {
    slug: 'backing-up-business-records',
    title: 'Backing up your business records',
    summary: 'A simple rule that protects your customer lists, accounts and photos.',
    service: 'digital',
    photo: 'notes-2',
    minutes: 3,
    published: '2026-12-02',
    intro: 'Phones get lost and computers fail. A simple backup routine means a bad day does not become a lost business.',
    sections: [
      { heading: 'Know what matters', points: ['Customer contacts and orders', 'Sales, expenses and invoices', 'Photos of products and work', 'Logins for your website and business accounts, kept safely'] },
      { heading: 'Use the 3-2-1 rule', text: ['Keep three copies of important data, on two different kinds of storage, with one copy somewhere else, for example in a trusted online service.'] },
      { heading: 'Make it automatic', text: ['Backups that depend on memory get forgotten. Turn on automatic backup wherever you can.'] },
      { heading: 'Test it', text: ['Now and then, restore a file from your backup. A backup you cannot open is not a backup.'] }
    ]
  }
]

export const guideBySlug = (slug: string) => GUIDES.find(g => g.slug === slug)
