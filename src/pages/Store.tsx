import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Turnstile, type TurnstileInstance } from '@marsidev/react-turnstile'
import { Link, useSearchParams } from 'react-router-dom'
import { FiDownload, FiShoppingBag } from 'react-icons/fi'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { STORE_WORKER_URL, TURNSTILE_SITE_KEY } from '../storeConfig'
import { FREE_GUIDES, OTHER_SECTION_TITLE, STORE_SECTIONS, type FreeGuide } from '../storeCatalog'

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

function formatPrice(cents: number): string {
  return (cents / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' })
}

// One card on the page: a single product, or a choice card (e.g. Left / Right)
// with one Buy button per option.
interface Card {
  key: string
  title: string
  hint?: string
  main: Product // supplies description, cover and price
  options: { label: string; product: Product }[]
}

interface Group {
  title: string
  intro?: string
  license?: string
  cards: Card[]
}

// Builds the sections from storeCatalog.ts, in that order. Products not listed
// in any section go into a final "More guides" section.
function buildGroups(products: Product[]): Group[] {
  const byId = new Map(products.map((p) => [p.id, p]))
  const listed = new Set<string>()
  const single = (p: Product): Card => ({ key: p.id, title: p.name, main: p, options: [{ label: 'Buy', product: p }] })

  const groups: Group[] = STORE_SECTIONS.map((section) => {
    const cards = section.items.flatMap((item): Card[] => {
      if (typeof item === 'string') {
        const product = byId.get(item)
        if (!product) return []
        listed.add(item)
        return [single(product)]
      }
      const options = item.options.flatMap((o) => {
        const product = byId.get(o.productId)
        if (!product) return []
        listed.add(o.productId)
        return [{ label: o.label, product }]
      })
      if (options.length === 0) return []
      return [{ key: item.title, title: item.title, hint: item.hint, main: options[0].product, options }]
    })
    return { title: section.title, intro: section.intro, license: section.license, cards }
  })

  const others = products.filter((p) => !listed.has(p.id))
  if (others.length > 0) groups.push({ title: OTHER_SECTION_TITLE, cards: others.map(single) })
  return groups.filter((g) => g.cards.length > 0)
}

// Free guide card: asks for an email (sent to the store worker, which saves it and
// copies the Tiny Tilt inbox) before starting the download.
function FreeGuideCard({ guide }: { guide: FreeGuide }) {
  const [open, setOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [token, setToken] = useState('')
  const [status, setStatus] = useState<'idle' | 'submitting' | 'done' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')
  const turnstileRef = useRef<TurnstileInstance>(null)

  function startDownload() {
    const a = document.createElement('a')
    a.href = guide.file
    a.download = ''
    document.body.appendChild(a)
    a.click()
    a.remove()
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setStatus('submitting')
    setErrorMsg('')
    try {
      if (!STORE_WORKER_URL) throw new Error('Downloads are not available right now. Please try again later.')
      if (!token) throw new Error('Please complete the CAPTCHA.')
      const res = await fetch(`${STORE_WORKER_URL}/free-download`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, guide: guide.title, turnstileToken: token }),
      })
      const data = (await res.json()) as { error?: string }
      if (!res.ok) throw new Error(data.error ?? 'Something went wrong')
      setStatus('done')
      startDownload()
    } catch (err) {
      setStatus('error')
      setErrorMsg(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
      turnstileRef.current?.reset()
      setToken('')
    }
  }

  return (
    <div className="relative bg-white rounded-2xl border-2 border-sage-300 shadow-sm overflow-hidden flex flex-col">
      <span className="absolute top-3 left-3 bg-sage-500 text-white text-xs font-bold uppercase tracking-wide px-3 py-1 rounded-full shadow">
        Free
      </span>
      <img src={guide.image} alt={guide.title} className="w-full h-48 object-contain bg-gray-50" />
      <div className="p-6 flex flex-col flex-1">
        <h3 className="font-semibold text-gray-800 mb-2">{guide.title}</h3>
        <p className="text-gray-500 text-sm leading-relaxed mb-4 flex-1">{guide.description}</p>

        {status === 'done' ? (
          <div className="bg-sage-50 rounded-xl p-4 text-sm text-gray-700 leading-relaxed">
            <p className="font-semibold text-gray-800 mb-1">Thanks! Your download has started.</p>
            <p>
              Didn't start?{' '}
              <a href={guide.file} download className="text-sage-600 font-medium hover:underline underline-offset-2">
                Download the PDF
              </a>
            </p>
          </div>
        ) : !open ? (
          <div className="flex items-center justify-between">
            <span className="text-lg font-bold text-sage-600">Free</span>
            <button
              onClick={() => setOpen(true)}
              className="inline-flex items-center gap-2 bg-sage-500 text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-sage-600 transition-colors"
            >
              <FiDownload size={16} />
              Download
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label htmlFor={`free-email-${guide.file}`} className="block text-sm font-medium text-gray-700 mb-1">
                Your email
              </label>
              <input
                id={`free-email-${guide.file}`}
                type="email"
                required
                autoFocus
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-sage-300 transition"
                placeholder="jane@example.com"
              />
            </div>
            <Turnstile
              ref={turnstileRef}
              siteKey={TURNSTILE_SITE_KEY}
              onSuccess={(t) => setToken(t)}
              onError={() => setToken('')}
              onExpire={() => setToken('')}
              options={{ size: 'flexible' }}
            />
            {status === 'error' && <p className="text-sm text-red-500">{errorMsg}</p>}
            <button
              type="submit"
              disabled={status === 'submitting' || !token}
              className="w-full inline-flex items-center justify-center gap-2 bg-sage-500 text-white px-4 py-2.5 rounded-full text-sm font-medium hover:bg-sage-600 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <FiDownload size={16} />
              {status === 'submitting' ? 'One moment…' : 'Get the free PDF'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}

export default function Store() {
  const [searchParams] = useSearchParams()
  const purchased = searchParams.get('purchase') === 'success'

  const [products, setProducts] = useState<Product[]>([])
  const [sale, setSale] = useState<Sale | null>(null)
  const [loading, setLoading] = useState(() => Boolean(STORE_WORKER_URL))
  const [errorMsg, setErrorMsg] = useState(() => (STORE_WORKER_URL ? '' : 'Store is not configured yet.'))
  const [buyingId, setBuyingId] = useState<string | null>(null)

  useEffect(() => {
    if (!STORE_WORKER_URL) return

    async function load() {
      try {
        const res = await fetch(`${STORE_WORKER_URL}/products`)
        const data = (await res.json()) as { products: Product[]; sale?: Sale | null }
        setProducts(data.products ?? [])
        setSale(data.sale ?? null)
      } catch {
        setErrorMsg('Could not load products right now. Please try again later.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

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

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Navbar />
      <main className="flex-1 py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="inline-block bg-sage-100 text-sage-600 text-sm font-medium px-3 py-1 rounded-full mb-4">
              Store
            </span>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-4">Downloadable Guides</h1>
            <p className="text-gray-600 max-w-xl mx-auto leading-relaxed">
              Guides and resources made by our therapists, for families and for clinicians. After you buy, we email the files straight to you.
            </p>
            <p className="text-sm text-gray-500 mt-3">
              Already bought something?{' '}
              <Link to="/downloads" className="text-sage-600 font-medium hover:underline underline-offset-2">
                Resend my downloads
              </Link>
            </p>
          </div>

          {purchased && (
            <div className="bg-sage-50 rounded-2xl p-6 text-center max-w-xl mx-auto mb-10">
              <h2 className="text-lg font-semibold text-gray-800 mb-1">Thank you for your purchase!</h2>
              <p className="text-gray-600 text-sm leading-relaxed">
                Your files are on their way to the email you used at checkout. They should arrive within a few
                minutes. If you don't see them, check your spam folder or{' '}
                <Link to="/downloads" className="text-sage-600 font-medium hover:underline underline-offset-2">
                  have them resent
                </Link>
                .
              </p>
            </div>
          )}

          {errorMsg && <p className="text-center text-sm text-red-500 mb-8">{errorMsg}</p>}

          {sale && (
            <div className="bg-sage-600 text-white rounded-2xl p-5 text-center max-w-xl mx-auto mb-10 shadow-sm">
              <p className="text-lg font-bold">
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

          {FREE_GUIDES.length > 0 && (
            <section className="mb-14">
              <h2 className="text-xl font-semibold text-gray-800 mb-1">Free downloads</h2>
              <p className="text-sm text-gray-500 mb-6">No checkout needed. Just enter your email to download.</p>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {FREE_GUIDES.map((guide) => (
                  <FreeGuideCard key={guide.file} guide={guide} />
                ))}
              </div>
            </section>
          )}

          {loading ? (
            <p className="text-center text-gray-400">Loading…</p>
          ) : products.length === 0 ? (
            <div className="text-center py-20 text-gray-400">
              <p className="text-lg mb-1">No guides available yet</p>
              <p className="text-sm">Check back soon.</p>
            </div>
          ) : (
            buildGroups(products).map((group) => (
              <section key={group.title} className="mb-14 last:mb-0">
                <h2 className="text-xl font-semibold text-gray-800 mb-1">{group.title}</h2>
                {group.intro && <p className="text-sm text-gray-500 mb-6">{group.intro}</p>}
                <div className={`grid gap-6 sm:grid-cols-2 lg:grid-cols-3 ${group.intro ? '' : 'mt-5'}`}>
                  {group.cards.map((card) => (
                    <div
                      key={card.key}
                      className="bg-white rounded-2xl border-2 border-sage-100 shadow-sm overflow-hidden flex flex-col"
                    >
                      {card.main.image_url && (
                        <img
                          src={card.main.image_url}
                          alt={card.title}
                          className="w-full h-48 object-contain bg-gray-50"
                        />
                      )}
                      <div className="p-6 flex flex-col flex-1">
                        <h3 className="font-semibold text-gray-800 mb-2">{card.title}</h3>
                        <p className="text-gray-500 text-sm leading-relaxed mb-3">{card.main.description}</p>
                        {group.license && (
                          <p className="text-xs text-gray-400 italic leading-relaxed mb-4">{group.license}</p>
                        )}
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
              </section>
            ))
          )}
        </div>
      </main>
      <Footer />
    </div>
  )
}
