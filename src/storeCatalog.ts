// How the store page is laid out. Prices and paid products live in the store
// worker (store-worker/products.sql); this file only decides grouping, order,
// license lines and the free downloads, so changes here need a site push, not
// a worker deploy.

// Free guides: served straight from /public, no checkout or email.
// To add one: put the PDF in public/free/ and its cover in public/covers/.
export interface FreeGuide {
  title: string
  description: string
  file: string // path under public/, e.g. /free/name.pdf
  image: string
}

export const FREE_GUIDES: FreeGuide[] = [
  {
    title: 'Torticollis Severity Scale & Plan of Care',
    description:
      'An evidence-based framework for classifying congenital muscular torticollis, with a plan of care page. Explains how severity is graded, what therapists look at, and the goals for finishing therapy.',
    file: '/free/torticollis-severity-scale.pdf',
    image: '/covers/torticollis-severity-scale.png',
  },
]

// A section item is either one product id, or a "choice" card that sells the
// same thing in versions (one Buy button per option, e.g. Left / Right).
// A choice card uses the first option's description, cover and price.
export interface ChoiceItem {
  title: string
  hint: string
  options: { label: string; productId: string }[]
}

export type SectionItem = string | ChoiceItem

export interface StoreSection {
  title: string
  intro: string
  license: string // shown on every card in the section
  items: SectionItem[]
}

// Sections for paid products, shown in this order. Any active product not
// listed here shows under "More guides", so a new product never disappears.
export const STORE_SECTIONS: StoreSection[] = [
  {
    title: 'Parents & Caregivers',
    intro: 'Home programs and play guides to use with your baby between therapy visits.',
    license: 'Personal use for one family; not licensed for clinical distribution.',
    items: [
      {
        title: 'Torticollis HEP (Left or Right)',
        hint: "Choose the side that matches your baby's torticollis.",
        options: [
          { label: 'Left', productId: 'cg-hep-left' },
          { label: 'Right', productId: 'cg-hep-right' },
        ],
      },
      'cg-standing',
      'cg-sitting',
      'cg-hep-bundle',
    ],
  },
  {
    title: 'Therapists & Clinicians',
    intro: 'Unbranded evaluation and home program resources for pediatric therapists.',
    license: "Licensed for use within one clinic; unlimited copies for that clinic's patients.",
    items: [
      'cl-eval',
      'cl-eval-word',
      'cl-hep',
      'cl-standing',
      'cl-sitting',
      'cl-hep-bundle',
      'cl-starter',
      'cl-complete',
    ],
  },
]

export const OTHER_SECTION_TITLE = 'More guides'
