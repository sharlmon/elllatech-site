// The photographs that rotate at the top of the home page. All are free to use under the Unsplash licence
// (commercial use, no attribution needed); the photographers are credited on /credits/ anyway. No people appear.
// To swap one for the shop's own photo, save a 1280 px and an 800 px wide AVIF and WebP in public/hero/ with the
// same name (a test fails if one is missing), cropped 390:275.
export interface HeroSlide {
  name: string
  label: string
  alt: string
  credit: string
  source: string
}

export const HERO_SLIDES: HeroSlide[] = [
  { name: 'slide-carpet', label: 'Carpet wash', alt: 'A richly patterned red and blue rug', credit: 'Lida Sahafzadeh', source: 'https://unsplash.com/photos/UMo3_QxeIRI' },
  { name: 'slide-banking', label: 'M-Pesa and banking', alt: 'A glowing blue ATM sign at night', credit: 'Gabriel Gilmore', source: 'https://unsplash.com/photos/mHQWDxsF-vE' },
  { name: 'slide-broken', label: 'Phone repairs', alt: 'A smartphone with a cracked screen on a light blue surface', credit: 'Fotografia Lui Vlad', source: 'https://unsplash.com/photos/pKw0NaV8Ubk' },
  { name: 'slide-repair', label: 'Careful repairs', alt: 'A phone taken apart on a blue repair mat with small tools and a new battery', credit: 'Fotografia Lui Vlad', source: 'https://unsplash.com/photos/A-EtdVkNSCA' }
]
