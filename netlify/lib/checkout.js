const { cert, getApps, initializeApp } = require('firebase-admin/app')
const { getAuth } = require('firebase-admin/auth')
const { getFirestore } = require('firebase-admin/firestore')

function checkoutApp() {
  const existing = getApps().find(app => app.name === 'raptric-checkout')
  if (existing) return existing
  const { FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY } = process.env
  if (!FIREBASE_PROJECT_ID || !FIREBASE_CLIENT_EMAIL || !FIREBASE_PRIVATE_KEY) {
    throw new Error('Checkout storage is not configured')
  }
  return initializeApp({
    credential: cert({
      projectId: FIREBASE_PROJECT_ID,
      clientEmail: FIREBASE_CLIENT_EMAIL,
      privateKey: FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n')
    })
  }, 'raptric-checkout')
}

async function checkoutUser(event) {
  const authorization = event.headers?.authorization || event.headers?.Authorization || ''
  const token = /^Bearer (\S+)$/.exec(authorization)?.[1]
  if (!token) return null
  const auth = getAuth(checkoutApp())
  try {
    return await auth.verifyIdToken(token)
  } catch {
    return null
  }
}

function checkoutDb() {
  return getFirestore(checkoutApp())
}

function checkoutAddress(address, type) {
  if (!address || typeof address !== 'object') return null
  const required = ['firstName', 'lastName', 'email', 'phone', 'address', 'city', 'state', 'pincode', 'country']
  const result = { type, isDefault: type === 'billing' }
  for (const field of required) {
    const value = address[field]
    if (typeof value !== 'string' || !value.trim() || value.length > 300) return null
    result[field] = value.trim()
  }
  for (const field of ['companyName', 'gst']) {
    const value = address[field]
    if (typeof value === 'string' && value.trim() && value.length <= 150) result[field] = value.trim()
  }
  return result
}

module.exports = { checkoutAddress, checkoutDb, checkoutUser }
