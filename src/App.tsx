import React, { lazy, Suspense } from 'react'
import { HelmetProvider } from 'react-helmet-async'
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom'
import { GlobalStyle } from './styles/GlobalStyles'
import { PaymentProvider } from './context/PaymentContext'
import { AuthProvider } from './context/AuthContext'
import AuthErrorBoundary from './components/AuthErrorBoundary'
import Header from './components/Header'
import Footer from './components/Footer'
import SEO from './components/SEO'
import HomePage from './pages/HomePage'
import ProtectedRoute from './components/ProtectedRoute'

const About = lazy(() => import('./pages/About'))
const Contact = lazy(() => import('./pages/Contact'))
const Service = lazy(() => import('./pages/Service'))
const Blog = lazy(() => import('./pages/Blog'))
const News = lazy(() => import('./pages/News'))
const Retailers = lazy(() => import('./pages/Retailers'))
const Reviews = lazy(() => import('./pages/Reviews'))
const WhyEbikes = lazy(() => import('./pages/WhyEbikes'))
const PricingPolicy = lazy(() => import('./components/PricingPolicy'))
const CancellationRefundReplacement = lazy(() => import('./components/CancellationRefundReplacement'))
const PrivacyPolicy = lazy(() => import('./components/PrivacyPolicy'))
const ShippingDelivery = lazy(() => import('./components/ShippingDelivery'))
const TermsConditions = lazy(() => import('./components/TermsConditions'))
const WarrantyManual = lazy(() => import('./components/WarrantyManual'))
const WarrantyActivation = lazy(() => import('./components/WarrantyActivation'))
const SafetyTips = lazy(() => import('./components/SafetyTips'))
const FAQ = lazy(() => import('./components/FAQ'))
const Manual = lazy(() => import('./components/Manual'))
const QRCodePage = lazy(() => import('./pages/QRCodePage'))
const EBikes = lazy(() => import('./pages/EBikes'))
const EBikeDetail = lazy(() => import('./pages/EBikeDetail'))
const Cycles = lazy(() => import('./pages/Cycles'))
const CycleDetail = lazy(() => import('./pages/CycleDetail'))
const Accessories = lazy(() => import('./pages/Accessories'))
const AccessoryDetail = lazy(() => import('./pages/AccessoryDetail'))
const Cart = lazy(() => import('./pages/Cart'))
const CheckoutAddress = lazy(() => import('./pages/CheckoutAddress'))
const OrderSuccess = lazy(() => import('./pages/OrderSuccess'))
const LoginPage = lazy(() => import('./pages/LoginPage'))
const UserAccount = lazy(() => import('./pages/UserAccount'))
const CustomerDashboard = lazy(() => import('./pages/CustomerDashboard'))
const OrderDetailPage = lazy(() => import('./pages/OrderDetailPage'))
const AddressForm = lazy(() => import('./components/Address/AddressForm'))

function AppContent() {
  const location = useLocation()
  const path = location.pathname.replace(/\/+$/, '') || '/'
  const isProduct = /^\/(?:ebike|cycle|accessory)\/[^/]+$/.test(path)
  const hideHeaderRoutes = ['/login', '/raptric']
  const shouldHideHeader = hideHeaderRoutes.includes(location.pathname)

  return (
    <>
      <GlobalStyle />
      {!isProduct && <SEO path={path} />}
      {!shouldHideHeader && <a className="skip-link" href="#main-content">Skip to main content</a>}
      {!shouldHideHeader && <Header />}
      <main id="main-content" tabIndex={-1}>
      <Suspense fallback={<p role="status">Loading page…</p>}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/why-ebikes" element={<WhyEbikes />} />
          <Route path="/ebikes" element={<EBikes />} />
          <Route path="/ebike/:slug" element={<EBikeDetail key={path} />} />
          <Route path="/cycles" element={<Cycles />} />
          <Route path="/cycle/:slug" element={<CycleDetail key={path} />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<CheckoutAddress />} />
          <Route path="/order-success" element={<OrderSuccess />} />
          <Route path="/accessories" element={<Accessories />} />
          <Route path="/accessory/:slug" element={<AccessoryDetail key={path} />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/news" element={<News />} />
          <Route path="/retailers" element={<Retailers />} />
          <Route path="/reviews" element={<Reviews />} />
          <Route path="/service" element={<Service />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/pricing-policy" element={<PricingPolicy />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms-conditions" element={<TermsConditions />} />
          <Route path="/shipping-delivery" element={<ShippingDelivery />} />
          <Route path="/cancellation-refund-replacement" element={<CancellationRefundReplacement />} />
          <Route path="/warranty" element={<WarrantyManual />} />
          <Route path="/warranty-activation" element={<WarrantyActivation />} />
          <Route path="/safety-tips" element={<SafetyTips />} />
          <Route path="/manual" element={<Manual />} />
          <Route path="/faq" element={<FAQ />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/account" element={<ProtectedRoute><UserAccount /></ProtectedRoute>} />
          <Route path="/dashboard" element={<ProtectedRoute><CustomerDashboard /></ProtectedRoute>} />
          <Route path="/order/:orderId" element={<ProtectedRoute><OrderDetailPage /></ProtectedRoute>} />
          <Route path="/address/add" element={<ProtectedRoute><AddressForm /></ProtectedRoute>} />
          <Route path="/address/edit/:addressId" element={<ProtectedRoute><AddressForm isEdit={true} /></ProtectedRoute>} />
          <Route path="/raptric" element={<QRCodePage />} />
          <Route path="*" element={<div className="container"><h1>Page not found</h1><p><a href="/">Return to RAPTRIC</a></p></div>} />
        </Routes>
      </Suspense>
      </main>
      {!shouldHideHeader && <Footer />}
    </>
  )
}

function App() {
  return (
    <AuthErrorBoundary>
      <AuthProvider>
        <PaymentProvider>
          <HelmetProvider>
            <Router>
              <AppContent />
            </Router>
          </HelmetProvider>
        </PaymentProvider>
      </AuthProvider>
    </AuthErrorBoundary>
  );
}

export default App
