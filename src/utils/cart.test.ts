import { addToCart, cartLineKey, clearCart, getCart, getCartTotal, removeFromCart, updateQuantity } from './cart'

const red = { id: 'bike', name: 'RAPTRIC Bicycle', category: 'Cycle', price: '₹1,500.25', selectedColor: 'Red' }
const black = { ...red, selectedColor: 'Black' }

beforeEach(() => localStorage.clear())

test('persists separate variants, updated quantities and the exact cart total', () => {
  addToCart(red)
  addToCart(black)
  addToCart(red)
  updateQuantity(cartLineKey(black), 3)

  expect(getCart().map(({ selectedColor, quantity }) => [selectedColor, quantity]))
    .toEqual([['Red', 2], ['Black', 3]])
  expect(getCartTotal()).toBe(7501.25)
  removeFromCart(cartLineKey(red))
  expect(getCart()).toEqual([{ ...black, quantity: 3 }])
})

test('reads a legacy cart and clears it after checkout', () => {
  localStorage.setItem('esthira-cart', JSON.stringify([{ ...red, quantity: 1 }]))
  expect(getCartTotal()).toBe(1500.25)
  clearCart()
  expect(getCart()).toEqual([])
})
