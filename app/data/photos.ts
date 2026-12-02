// Photographs used on the site. All are free to use under the Unsplash licence (commercial use,
// no permission or attribution needed); the photographers are credited on /credits/ anyway.
// Replace any of them with the owners' own photos by dropping a file of the same name into
// public/photos/ (a 1400 px wide version, plus an 800 px wide one named NAME-800.jpg).

export type PhotoName =
  | 'laundry-1' | 'laundry-2' | 'carpet-1'
  | 'fintech-1' | 'fintech-2'
  | 'ict-1' | 'ict-2'
  | 'digital-1' | 'digital-2'
  | 'step-message' | 'step-confirm' | 'step-deliver'
  | 'notes-1' | 'home-1' | 'laundry-3'

export interface PhotoInfo {
  w: number
  h: number
  alt: string
  credit: string
  /** The page on Unsplash, for the credits page. */
  source: string
  /** CSS object-position, so the important part stays in view when the photo is cropped. */
  position: string
}

export const PHOTOS: Record<PhotoName, PhotoInfo> = {
  'laundry-1': { w: 1400, h: 934, alt: 'A white front-load washing machine in a bright home laundry corner', credit: 'PlanetCare', source: 'https://unsplash.com/photos/5cpBWEl6y6c', position: '50% 55%' },
  'laundry-2': { w: 1400, h: 934, alt: 'A stack of clean white towels', credit: 'Mads Leif Hansen', source: 'https://unsplash.com/photos/qPNgpYUCW0c', position: '50% 50%' },
  'carpet-1': { w: 1400, h: 934, alt: 'A gloved hand cleaning upholstery with a vacuum attachment', credit: 'Giorgio Trovato', source: 'https://unsplash.com/photos/5TXz228u4eo', position: '60% 55%' },
  'fintech-1': { w: 1400, h: 875, alt: 'A phone held over a contactless payment reader', credit: 'CardMapr.nl', source: 'https://unsplash.com/photos/XH2JFgT4Abc', position: '40% 55%' },
  'fintech-2': { w: 1400, h: 1750, alt: 'A customer paying with a card on a counter terminal', credit: 'Clay Banks', source: 'https://unsplash.com/photos/tgquMvhNLc4', position: '50% 40%' },
  'ict-1': { w: 1400, h: 1866, alt: 'Hands repairing the inside of a laptop with a small screwdriver', credit: 'Samsung Memory', source: 'https://unsplash.com/photos/6RcDLyy0s1I', position: '60% 35%' },
  'ict-2': { w: 1400, h: 934, alt: 'An open laptop on a repair mat with its internal parts exposed', credit: 'Ritupon Baishya', source: 'https://unsplash.com/photos/qzS0Xso98L0', position: '50% 50%' },
  'digital-1': { w: 1400, h: 932, alt: 'A laptop showing code on a tidy desk', credit: 'Christopher Gower', source: 'https://unsplash.com/photos/m_HRfLhgABo', position: '45% 50%' },
  'digital-2': { w: 1400, h: 1750, alt: 'A monitor and tablet showing website designs', credit: 'Daniel Korpai', source: 'https://unsplash.com/photos/pKRNxEguRgM', position: '50% 30%' },
  'step-message': { w: 1400, h: 934, alt: 'Hands typing a message on a phone', credit: 'freestocks', source: 'https://unsplash.com/photos/mw6Onwg4frY', position: '50% 50%' },
  'step-confirm': { w: 1400, h: 934, alt: 'Two people shaking hands over a signed piece of paper', credit: 'Amina Atar', source: 'https://unsplash.com/photos/4mEyvORkbN0', position: '55% 45%' },
  'step-deliver': { w: 1400, h: 934, alt: 'A stack of folded, freshly washed clothes', credit: 'Dan LeFebvre', source: 'https://unsplash.com/photos/APUvZYCjPJ0', position: '65% 50%' },
  'notes-1': { w: 1400, h: 1866, alt: 'A hand writing a plan in a notebook on a white desk', credit: 'Marissa Grootes', source: 'https://unsplash.com/photos/flRm0z3MEoA', position: '50% 55%' },
  'home-1': { w: 1400, h: 1750, alt: 'A bright living room with a grey sofa and a colourful rug', credit: 'Good Days Digital', source: 'https://unsplash.com/photos/Vra_DPrrBlE', position: '50% 70%' },
  'laundry-3': { w: 1400, h: 934, alt: 'A light blue laundry basket with a cloth in it', credit: 'Annie Spratt', source: 'https://unsplash.com/photos/5TfCI4nj6B4', position: '70% 70%' }
}
