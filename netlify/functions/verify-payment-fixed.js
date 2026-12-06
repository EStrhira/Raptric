const { createHmac, timingSafeEqual } = require('node:crypto')
const Razorpay = require('razorpay')
const { checkoutDb, checkoutUser } = require('../lib/checkout')

const respond = (statusCode, body) => ({ statusCode, body: JSON.stringify(body) })

exports.handler = async event => {
  if (event.httpMethod !== 'POST') return respond(405, { success: false })

  let payload
  try {
    payload = JSON.parse(event.body)
  } catch {
    return respond(400, { success: false })
  }

  const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = payload || {}
  if (typeof orderId !== 'string' || !/^order_[a-z0-9]+$/i.test(orderId) ||
    typeof paymentId !== 'string' || !/^pay_[a-z0-9]+$/i.test(paymentId) ||
    typeof signature !== 'string' || !/^[a-f0-9]{64}$/i.test(signature)) {
    return respond(400, { success: false })
  }

  const keyId = process.env.RAZORPAY_KEY_ID || process.env.RAZORPAY_API_KEY
  const secret = process.env.RAZORPAY_KEY_SECRET || process.env.RAZORPAY_API_SECRET
  if (!keyId || !secret) return respond(503, { success: false })

  const expected = createHmac('sha256', secret).update(`${orderId}|${paymentId}`).digest()
  if (!timingSafeEqual(expected, Buffer.from(signature, 'hex'))) return respond(400, { success: false })

  try {
    const user = await checkoutUser(event)
    if (!user) return respond(401, { success: false })
    const db = checkoutDb()
    const session = (await db.collection('checkoutSessions').doc(orderId).get()).data()
    if (!session || session.userId !== user.uid) return respond(404, { success: false })

    const razorpay = new Razorpay({ key_id: keyId, key_secret: secret })
    const [payment, order] = await Promise.all([razorpay.payments.fetch(paymentId), razorpay.orders.fetch(orderId)])
    const captured = payment.status === 'captured' && payment.order_id === orderId &&
      payment.currency === 'INR' && order.currency === 'INR' &&
      payment.amount === order.amount && order.amount === session.amount
    if (!captured) return respond(409, { success: false })

    const userDoc = db.collection('users').doc(user.uid)
    const orderDoc = userDoc.collection('orders').doc(orderId)
    const orderNumber = `RAP-${orderId.replace(/^order_/, '')}`
    await db.runTransaction(async transaction => {
      if ((await transaction.get(orderDoc)).exists) return
      const now = new Date()
      transaction.create(orderDoc, {
        id: orderId,
        orderNumber,
        paymentId,
        totalAmount: session.amount / 100,
        items: session.orderItems,
        billingAddress: session.billingAddress,
        shippingAddress: session.shippingAddress,
        status: 'pending',
        paymentStatus: 'completed',
        createdAt: now,
        updatedAt: now
      })
      for (const address of [session.billingAddress, session.shippingAddress]) {
        if (address.type === 'shipping' && session.sameAsBilling) continue
        const addressDoc = userDoc.collection('addresses').doc(`${orderId}-${address.type}`)
        transaction.set(addressDoc, { ...address, id: addressDoc.id, createdAt: now, updatedAt: now })
      }
    })
    return respond(200, { success: true, orderNumber, paymentId, totalAmount: session.amount / 100 })
  } catch {
    return respond(503, { success: false })
  }
}
