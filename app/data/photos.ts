// Photographs used on the site. All are free to use under the Unsplash licence (commercial use,
// no permission or attribution needed); the photographers are credited on /credits/ anyway.
// Replace any of them with the owners' own photos: save a 1400 px wide NAME.webp and NAME.avif and
// 800 px wide NAME-800.webp and NAME-800.avif in public/photos/ (plus NAME.jpg, which sharing
// previews use). A test fails if one is missing.

export type PhotoName =
  | 'laundry-1' | 'laundry-2' | 'laundry-3' | 'laundry-4' | 'laundry-5'
  | 'fintech-3' | 'fintech-4'
  | 'ict-1' | 'ict-2' | 'ict-3'
  | 'digital-1' | 'digital-2' | 'digital-3' | 'digital-4'
  | 'step-message-2' | 'step-deliver'
  | 'notes-2' | 'home-1' | 'people-1' | 'team-1'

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
  'ict-1': { w: 1400, h: 1866, alt: 'Hands repairing the inside of a laptop with a small screwdriver', credit: 'Samsung Memory', source: 'https://unsplash.com/photos/6RcDLyy0s1I', position: '60% 35%' },
  'ict-2': { w: 1400, h: 934, alt: 'An open laptop on a repair mat with its internal parts exposed', credit: 'Ritupon Baishya', source: 'https://unsplash.com/photos/qzS0Xso98L0', position: '50% 50%' },
  'digital-1': { w: 1400, h: 932, alt: 'A laptop showing code on a tidy desk', credit: 'Christopher Gower', source: 'https://unsplash.com/photos/m_HRfLhgABo', position: '45% 50%' },
  'digital-2': { w: 1400, h: 1750, alt: 'A monitor and tablet showing website designs', credit: 'Daniel Korpai', source: 'https://unsplash.com/photos/pKRNxEguRgM', position: '50% 30%' },
  'step-deliver': { w: 1400, h: 934, alt: 'A stack of folded, freshly washed clothes', credit: 'Dan LeFebvre', source: 'https://unsplash.com/photos/APUvZYCjPJ0', position: '65% 50%' },
  'home-1': { w: 1400, h: 1750, alt: 'A bright living room with a grey sofa and a colourful rug', credit: 'Good Days Digital', source: 'https://unsplash.com/photos/Vra_DPrrBlE', position: '50% 70%' },
  'laundry-3': { w: 1400, h: 934, alt: 'A light blue laundry basket with a cloth in it', credit: 'Annie Spratt', source: 'https://unsplash.com/photos/5TfCI4nj6B4', position: '70% 70%' },
  'laundry-4': { w: 1400, h: 934, alt: 'A woman folding clean laundry beside a line of clothes', credit: 'Bien\'arts', source: 'https://unsplash.com/photos/QYUf4DtZZPE', position: '25% 55%' },
  'laundry-5': { w: 1400, h: 934, alt: 'A woman hanging clothes on a line in the sun', credit: 'Bien\'arts', source: 'https://unsplash.com/photos/h6oEtHPSd_Q', position: '25% 50%' },
  'fintech-3': { w: 1400, h: 1750, alt: 'A young man smiling as he uses his phone', credit: 'Emmanuel Ikwuegbu', source: 'https://unsplash.com/photos/81fRHbVliQI', position: '50% 25%' },
  'fintech-4': { w: 1400, h: 1050, alt: 'A smiling woman serving a customer at a payment counter', credit: 'SpotOn', source: 'https://unsplash.com/photos/2cGIkBSspFM', position: '65% 35%' },
  'ict-3': { w: 1400, h: 1050, alt: 'A technician repairing a device at a workbench', credit: 'uBreakifix North - Las Vegas', source: 'https://unsplash.com/photos/_AIT3BLFIag', position: '40% 40%' },
  'digital-3': { w: 1400, h: 2100, alt: 'A woman working on a laptop', credit: 'Ninthgrid', source: 'https://unsplash.com/photos/D8Xxi_I77w4', position: '50% 72%' },
  'digital-4': { w: 1400, h: 934, alt: 'Two colleagues working together at a computer', credit: 'X', source: 'https://unsplash.com/photos/IgUR1iX0mqM', position: '65% 40%' },
  'step-message-2': { w: 1400, h: 934, alt: 'A woman smiling as she reads a message on her phone', credit: 'Ninthgrid', source: 'https://unsplash.com/photos/aCAxMbGlr2A', position: '60% 50%' },
  'notes-2': { w: 1400, h: 1866, alt: 'A woman writing in a notebook', credit: 'Iwaria Inc.', source: 'https://unsplash.com/photos/Rbus5PbeBzM', position: '50% 40%' },
  'people-1': { w: 1400, h: 934, alt: 'A woman smiling warmly at the camera', credit: 'alex starnes', source: 'https://unsplash.com/photos/WYE2UhXsU1Y', position: '50% 30%' },
  'team-1': { w: 1400, h: 934, alt: 'Three women talking over a laptop and notebooks', credit: 'Iwaria Inc.', source: 'https://unsplash.com/photos/M7ALc3UuX_g', position: '60% 55%' }
}
