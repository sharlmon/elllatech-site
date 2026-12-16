// The photographs that rotate at the top of the home page. All are free to use under the Unsplash licence
// (commercial use, no attribution needed); the photographers are credited on /credits/ anyway. No people appear.
// The M-Pesa and banking slide is left out until the shop has its own photo of its counter or booth.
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
  { name: 'slide-repair', label: 'Phone repairs', alt: 'A phone taken apart on a blue repair mat with small tools and a new battery', credit: 'Fotografia Lui Vlad', source: 'https://unsplash.com/photos/A-EtdVkNSCA' }
]
