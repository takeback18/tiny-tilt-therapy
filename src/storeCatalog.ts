// How the store page is laid out. Prices and paid products live in the store
// worker (store-worker/products.sql); this file only decides grouping and the
// free downloads, so changes here need a site push, not a worker deploy.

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

// Sections for paid products, shown in this order. Each lists product ids from
// products.sql. Any active product not listed here shows under "More guides",
// so a new product never disappears just because it wasn't added here.
export interface StoreSection {
  title: string
  productIds: string[]
}

export const STORE_SECTIONS: StoreSection[] = [
  {
    title: 'Torticollis',
    productIds: ['torticollis-hep', 'torticollis-hep-bundle'],
  },
  {
    title: 'Gross Motor Playbooks',
    productIds: ['gross-motor-playbook', 'gross-motor-playbook-bundle'],
  },
]

export const OTHER_SECTION_TITLE = 'More guides'
