export interface CartItem {
  id: string
  name: string
  category: string
  price: string
  quantity: number
  image?: string
  selectedColor?: string
  tax?: number  // Tax percentage for accessories
}

const cartStorageKey = 'raptric-cart'

export const cartLineKey = ({ id, selectedColor }: Pick<CartItem, 'id' | 'selectedColor'>) =>
  JSON.stringify([id, selectedColor || ''])

const saveCart = (items: CartItem[]) => {
  localStorage.setItem(cartStorageKey, JSON.stringify(items))
  window.dispatchEvent(new Event('storage'))
  return items
}

export const addToCart = (item: Omit<CartItem, 'quantity'>) => {
  const cart = getCart()
  const line = cart.find(cartItem => cartLineKey(cartItem) === cartLineKey(item))
  if (line) {
    Object.assign(line, item, { quantity: line.quantity + 1 })
  } else {
    cart.push({ ...item, quantity: 1 })
  }
  return saveCart(cart)
}

export const removeFromCart = (key: string) =>
  saveCart(getCart().filter(item => cartLineKey(item) !== key))

export const updateQuantity = (key: string, quantity: number) => {
  const cart = getCart()
  const line = cart.find(item => cartLineKey(item) === key)
  if (!line || !Number.isInteger(quantity) || quantity < 1) return cart
  line.quantity = quantity
  return saveCart(cart)
}

export const getCart = (): CartItem[] => {
  if (typeof window === 'undefined') return []
  
  const savedCart = localStorage.getItem(cartStorageKey) ?? localStorage.getItem('esthira-cart')
  try {
    const items = savedCart ? JSON.parse(savedCart) : []
    return Array.isArray(items) ? items : []
  } catch {
    return []
  }
}

export const getCartCount = (): number => {
  return getCart().reduce((total, item) => total + item.quantity, 0)
}

export const getCartTotal = (items: CartItem[] = getCart()): number =>
  items.reduce((total, item) => {
    const price = Number(String(item.price).replace(/[^0-9.]/g, ''))
    return total + Math.round(price * 100) * item.quantity
  }, 0) / 100

export const clearCart = () => {
  localStorage.removeItem('esthira-cart')
  saveCart([])
}

export const removePurchasedItems = (purchased: CartItem[]) => {
  const quantities = new Map(purchased.map(item => [cartLineKey(item), item.quantity]))
  saveCart(getCart()
    .map(item => ({ ...item, quantity: item.quantity - (quantities.get(cartLineKey(item)) || 0) }))
    .filter(item => item.quantity > 0))
}
