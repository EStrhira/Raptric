import { CartItem, getCartTotal } from './cart'

type AnalyticsWindow = Window & { dataLayer?: unknown[] }
type ProductEvent = 'view_item' | 'add_to_cart' | 'begin_checkout' | 'purchase'

const measurementId = process.env.REACT_APP_GA_MEASUREMENT_ID
let initialized = false
const trackedPurchases = new Set<string>()

function track(event: string, details: Record<string, unknown>) {
  if (!measurementId || !/^G-[A-Z0-9]+$/.test(measurementId)) return
  const analyticsWindow = window as AnalyticsWindow
  const queue = analyticsWindow.dataLayer ?? (analyticsWindow.dataLayer = [])
  function gtag() {
    queue.push(arguments)
  }
  const send = gtag as (...args: unknown[]) => void
  if (!initialized) {
    initialized = true
    const script = document.createElement('script')
    script.async = true
    script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`
    send('js', new Date())
    send('config', measurementId, { send_page_view: false, allow_google_signals: false })
    document.head.append(script)
  }
  send('event', event, { page_location: window.location.origin + window.location.pathname, ...details })
}

export function trackProducts(event: ProductEvent, items: CartItem[], transactionId?: string) {
  if (event === 'purchase') {
    if (!transactionId || trackedPurchases.has(transactionId)) return
    trackedPurchases.add(transactionId)
  }
  track(event, {
    currency: 'INR',
    value: getCartTotal(items),
    transaction_id: transactionId,
    items: items.map(item => ({
      item_id: item.id,
      item_name: item.name,
      item_category: item.category,
      item_variant: item.selectedColor,
      price: getCartTotal([{ ...item, quantity: 1 }]),
      quantity: item.quantity
    }))
  })
}

export function trackTestRide() {
  track('generate_lead', { method: 'test_ride_contact_form' })
}
