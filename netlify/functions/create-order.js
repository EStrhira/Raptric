const { randomUUID } = require('node:crypto')
const Razorpay = require('razorpay')
const { checkoutAddress, checkoutDb, checkoutUser } = require('../lib/checkout')

const catalogUrl = 'https://wtyitmmo.api.sanity.io/v2024-01-01/data/query/production'

const respond = (statusCode, body) => ({ statusCode, body: JSON.stringify(body) })

exports.handler = async event => {
  if (event.httpMethod !== 'POST') return respond(405, { error: 'Method not allowed' })

  let request
  try {
    request = JSON.parse(event.body)
  } catch {
    return respond(400, { error: 'Invalid cart' })
  }

  const { items, expectedAmount, billingAddress, shippingAddress } = request || {}
  const billing = checkoutAddress(billingAddress, 'billing')
  const shipping = checkoutAddress(shippingAddress, 'shipping')
  if (!Array.isArray(items) || !items.length || items.some(item =>
    !item || typeof item.id !== 'string' || !item.id || !Number.isSafeInteger(item.quantity) || item.quantity < 1
  ) || !Number.isSafeInteger(expectedAmount) || expectedAmount < 1 || !billing || !shipping) {
    return respond(400, { error: 'Invalid cart' })
  }

  try {
    const user = await checkoutUser(event)
    if (!user) return respond(401, { error: 'Sign in again to continue to payment.' })
    const db = checkoutDb()
    const url = new URL(catalogUrl)
    url.searchParams.set('perspective', 'published')
    url.searchParams.set('query', `*[_id in $ids && _type in ["ebike", "cycle", "accessory"]] {
      _id, _type, name, price, discountPrice, inStock, colors, "image": coalesce(images[0].asset->url, image.asset->url)
    }`)
    url.searchParams.set('$ids', JSON.stringify([...new Set(items.map(item => item.id))]))
    const catalog = await fetch(url, { signal: AbortSignal.timeout(5000) })
    if (!catalog.ok) throw new Error('Catalog unavailable')
    const { result } = await catalog.json()
    const products = new Map(result.map(product => [product._id, product]))

    let amount = 0
    const orderItems = []
    for (const item of items) {
      const product = products.get(item.id)
      if (!product || product.inStock === false) {
        return respond(409, { error: product ? `${product.name} is out of stock.` : 'A product in your cart is no longer available.' })
      }
      if (product._type !== 'accessory' && product.colors?.length && !product.colors.includes(item.selectedColor)) {
        return respond(409, { error: `Please select an available color for ${product.name}.` })
      }
      const price = String(product.discountPrice || product.price || '').replace(/[,₹\s]/g, '')
      if (!/^\d+(?:\.\d{1,2})?$/.test(price) || Number(price) <= 0) throw new Error('Invalid catalog price')
      amount += Math.round(Number(price) * 100) * item.quantity
      orderItems.push({
        id: product._id,
        name: product.name,
        category: { ebike: 'eBike', cycle: 'Cycle', accessory: 'Accessory' }[product._type],
        price,
        quantity: item.quantity,
        ...(product.image ? { image: product.image } : {}),
        ...(product.colors?.includes(item.selectedColor) ? { selectedColor: item.selectedColor } : {})
      })
    }

    if (!Number.isSafeInteger(amount) || expectedAmount !== amount) {
      return respond(409, { error: 'A price changed. Return to the cart and add the affected item again to see the latest price.' })
    }

    const keyId = process.env.RAZORPAY_KEY_ID || process.env.RAZORPAY_API_KEY
    const keySecret = process.env.RAZORPAY_KEY_SECRET || process.env.RAZORPAY_API_SECRET
    const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret })
    const order = await razorpay.orders.create({ amount, currency: 'INR', receipt: randomUUID() })
    await db.collection('checkoutSessions').doc(order.id).create({
      userId: user.uid,
      amount,
      orderItems,
      billingAddress: billing,
      shippingAddress: shipping,
      sameAsBilling: request.sameAsBilling === true,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    })
    return respond(200, { id: order.id, amount: order.amount, currency: order.currency, keyId })
  } catch {
    return respond(503, { error: 'Checkout is temporarily unavailable. Please try again shortly.' })
  }
}
