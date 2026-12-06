import { loadScript } from '../utils/loadScript'
import type { CartItem } from '../utils/cart'
import type { UserAddress } from '../firebase/userService'

declare global {
  interface Window {
    Razorpay: any
  }
}

export interface PaymentOptions {
  name: string
  description: string
  image?: string
  prefill?: {
    name?: string
    email?: string
    contact?: string
  }
  notes?: Record<string, string>
  theme?: {
    color?: string
  }
  modal?: {
    ondismiss?: () => void
    escape?: boolean
    handleback?: boolean
    confirmclose?: boolean
    animate?: boolean
  }
}

type CheckoutAddress = Omit<UserAddress, 'id' | 'createdAt' | 'updatedAt' | 'type' | 'isDefault'>

export interface CheckoutAddresses {
  billingAddress: CheckoutAddress
  shippingAddress: CheckoutAddress
  sameAsBilling: boolean
}

export interface VerifiedOrder {
  orderNumber: string
  paymentId: string
  totalAmount: number
}

interface PaymentOrder {
  id: string
  amount: number
  currency: string
  keyId: string
}

export class RazorpayService {
  private static instance: RazorpayService
  private isLoaded = false

  static getInstance(): RazorpayService {
    if (!RazorpayService.instance) {
      RazorpayService.instance = new RazorpayService()
    }
    return RazorpayService.instance
  }

  async loadRazorpay(): Promise<boolean> {
    if (this.isLoaded) {
      return true
    }

    try {
      await loadScript('https://checkout.razorpay.com/v1/checkout.js')
      this.isLoaded = true
      return true
    } catch (error) {
      console.error('Failed to load Razorpay:', error)
      return false
    }
  }

  async createOrder(items: CartItem[], amount: number, addresses: CheckoutAddresses, token: string): Promise<PaymentOrder> {
    const response = await fetch('/.netlify/functions/create-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        items: items.map(({ id, quantity, selectedColor }) => ({ id, quantity, selectedColor })),
        expectedAmount: Math.round(amount * 100),
        ...addresses
      })
    })
    const order = await response.json()
    if (!response.ok) throw new Error(order.error || 'Unable to start checkout.')
    return order
  }

  async openPaymentModal(options: PaymentOptions, order: PaymentOrder): Promise<any> {
    if (!await this.loadRazorpay()) throw new Error('Failed to load Razorpay')
    return new Promise((resolve, reject) => {
      const razorpayOptions = {
        key: order.keyId,
        amount: order.amount, // Already in paise from createOrder conversion
        currency: order.currency,
        order_id: order.id,
        name: options.name,
        description: options.description,
        image: options.image || '/RAPTRIC_R_LOGO.png',
        prefill: {
          name: options.prefill?.name || '',
          email: options.prefill?.email || '',
          contact: options.prefill?.contact || '',
        },
        notes: options.notes || {},
        theme: {
          color: options.theme?.color || '#00a652',
        },
        modal: {
          ondismiss: () => {
            if (options.modal?.ondismiss) {
              options.modal.ondismiss()
            }
            reject(new Error('Payment cancelled by user'))
          },
          escape: options.modal?.escape !== false,
          handleback: options.modal?.handleback !== false,
          confirmclose: options.modal?.confirmclose !== false,
          animate: options.modal?.animate !== false,
        },
        handler: (response: any) => {
          resolve(response);
        }
      };

      const razorpay = new window.Razorpay(razorpayOptions);
      razorpay.open();
    });
  }

  async verifyPayment(paymentId: string, orderId: string, signature: string, token: string): Promise<VerifiedOrder> {
    const response = await fetch('/.netlify/functions/verify-payment-fixed', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        razorpay_payment_id: paymentId,
        razorpay_order_id: orderId,
        razorpay_signature: signature
      })
    })
    const result = await response.json()
    if (!response.ok || !result.success) {
      throw new Error('Payment confirmation is pending or unavailable. Check your payment status before trying again.')
    }
    return result
  }
}

export default RazorpayService
