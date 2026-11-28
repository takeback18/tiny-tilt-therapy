import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FiShoppingBag } from 'react-icons/fi'
import { STORE_WORKER_URL, isStoreUnlocked } from '../storeConfig'
import { STORE_SECTIONS } from '../storeCatalog'

// Same products and checkout as the Store page (GET /products, POST /checkout/:id).
// After paying, Stripe sends buyers to /store?purchase=success like any other purchase.
// Shows the same sections as the store (Parents & Caregivers, then Therapists &
// Clinicians) from storeCatalog.ts, with the Left / Right choice card and sale pricing.

interface Product {
  id: string
  name: string
  description: string
  price_cents: number
  original_price_cents?: number | null
  image_url: string | null
}

interface Sale {
  label: string
  percent_off: number
  ends_at: string
}

interface Card {
  key: string
  title: string
  hint?: string
  main: Product
  options: { label: string; product: Product }[]
}

function formatPrice(cents: number): string {
  return (cents / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' })
}

interface Group {
  title: string
  intro: string
  license: string
  cards: Card[]
}

function buildGroups(products: Product[]): Group[] {
  const byId = new Map(products.map((p) => [p.id, p]))
  return STORE_SECTIONS.map((section) => {
    const cards = section.items.flatMap((item): Card[] => {
      if (typeof item === 'string') {
        const p = byId.get(item)
        return p ? [{ key: p.id, title: p.name, main: p, options: [{ label: 'Buy Now', product: p }] }] : []
      }
      const options = item.options.flatMap((o) => {
        const p = byId.get(o.productId)
        return p ? [{ label: o.label, product: p }] : []
      })
      return options.length > 0
        ? [{ key: item.title, title: item.title, hint: item.hint, main: options[0].product, options }]
        : []
    })
    return { title: section.title, intro: section.intro, license: section.license, cards }
  }).filter((g) => g.cards.length > 0)
}

export default function GiftGuideShop() {
  const enabled = Boolean(STORE_WORKER_URL) && isStoreUnlocked()
  const [products, setProducts] = useState<Product[]>([])
  const [sale, setSale] = useState<Sale | null>(null)
  const [buyingId, setBuyingId] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    if (!enabled) return
    fetch(`${STORE_WORKER_URL}/products`)
      .then((res) => res.json() as Promise<{ products?: Product[]; sale?: Sale | null }>)
      .then((data) => {
        setProducts(data.products ?? [])
        setSale(data.sale ?? null)
      })
      .catch(() => setProducts([])) // Store unreachable: just leave the section out.
  }, [enabled])

  async function handleBuy(product: Product) {
    setBuyingId(product.id)
    setErrorMsg('')
    try {
      const res = await fetch(`${STORE_WORKER_URL}/checkout/${product.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      })
      const data = (await res.json()) as { url?: string; error?: string }
      if (!res.ok || !data.url) throw new Error(data.error ?? 'Could not start checkout')
      window.location.assign(data.url)
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not start checkout')
      setBuyingId(null)
    }
  }

  const groups = buildGroups(products)
  if (!enabled || groups.length === 0) return null

  return (
    <section className="mt-16">
      <div className="text-center mb-8">
        <span className="inline-block bg-warm-200 text-sage-600 text-sm font-medium px-3 py-1 rounded-full mb-4">
          From Our Shop
        </span>
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-3">Guides Made by Our Therapists</h2>
        <p className="text-gray-600 max-w-xl mx-auto leading-relaxed">
          Downloadable guides, emailed right after purchase. For families, and for the therapists who care for them.
        </p>
      </div>

      {sale && (
        <div className="bg-sage-600 text-white rounded-2xl p-4 text-center max-w-xl mx-auto mb-8 shadow-sm">
          <p className="font-bold">
            {sale.label} Sale: {sale.percent_off}% off all guides
          </p>
          <p className="text-sm text-white/90 mt-1">
            Prices below already include the discount. Ends{' '}
            {new Date(new Date(sale.ends_at).getTime() - 60_000).toLocaleString('en-US', {
              weekday: 'long',
              hour: 'numeric',
              minute: '2-digit',
              timeZone: 'America/New_York',
              timeZoneName: 'short',
            })}
            .
          </p>
        </div>
      )}

      {errorMsg && <p className="text-center text-sm text-red-500 mb-6">{errorMsg}</p>}

      {groups.map((group) => (
        <div key={group.title} className="mb-12 last:mb-0">
          <div className="text-center mb-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-1">{group.title}</h3>
            <p className="text-sm text-gray-500">{group.intro}</p>
          </div>
          <div className="flex flex-wrap justify-center gap-6">
            {group.cards.map((card) => (
              <div
                key={card.key}
                className="w-full max-w-sm bg-white rounded-2xl border-2 border-sage-100 shadow-sm overflow-hidden flex flex-col"
              >
                {card.main.image_url && (
                  <img
                    src={card.main.image_url}
                    alt=""
                    loading="lazy"
                    className="w-full h-56 object-contain bg-gray-50"
                  />
                )}
                <div className="p-6 flex flex-col flex-1">
                  <h4 className="font-semibold text-gray-800 mb-2">{card.title}</h4>
                  <p className="text-gray-500 text-sm leading-relaxed mb-3">{card.main.description}</p>
                  <p className="text-xs text-gray-400 italic leading-relaxed mb-4">{group.license}</p>
                  <div className="flex-1" />
                  {card.hint && <p className="text-sm text-gray-600 mb-2">{card.hint}</p>}
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <span className="flex items-baseline gap-2">
                      {card.main.original_price_cents != null && (
                        <span className="text-sm text-gray-400 line-through">
                          {formatPrice(card.main.original_price_cents)}
                        </span>
                      )}
                      <span className="text-lg font-bold text-sage-600">{formatPrice(card.main.price_cents)}</span>
                    </span>
                    <span className="flex gap-2">
                      {card.options.map(({ label, product }) => (
                        <button
                          key={product.id}
                          type="button"
                          onClick={() => handleBuy(product)}
                          disabled={buyingId !== null}
                          className="inline-flex items-center gap-2 bg-sage-500 text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-sage-600 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                          <FiShoppingBag size={16} />
                          {buyingId === product.id ? 'Redirecting…' : label}
                        </button>
                      ))}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}

      <p className="text-center text-sm text-gray-500 mt-6">
        Already bought a guide?{' '}
        <Link to="/downloads" className="text-sage-600 font-medium hover:underline underline-offset-2">
          Resend my downloads
        </Link>
      </p>
    </section>
  )
}
