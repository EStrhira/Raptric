const site = 'https://raptric.in'
const logo = site + '/RAPTRIC_R_LOGO.png'

const pages = {
  '/': ['Electric & Convertible Bicycles in Bengaluru', 'Shop RAPTRIC electric bikes, convertible cycles and accessories. Visit our Banashankari store to take a test ride.'],
  '/ebikes': ['Electric Bicycles in Bengaluru', 'Compare RAPTRIC electric bicycles by price, battery, range and features.'],
  '/cycles': ['Convertible & Mechanical Cycles', 'Compare RAPTRIC mechanical cycles, including models that can be upgraded to electric.'],
  '/accessories': ['Bicycle Accessories', 'Browse locks, lights, pumps, carriers and other accessories for your bicycle.'],
  '/why-ebikes': ['Why Ride an Electric Bicycle?', 'Learn how an electric bicycle can fit your commute and everyday rides.'],
  '/about': ['About RAPTRIC', 'RAPTRIC is a brand of eSthira Mobility Pvt. Ltd. Visit our bicycle store in Banashankari, Bengaluru.'],
  '/contact': ['Contact & Book a Test Ride', 'Contact the RAPTRIC Banashankari store for sales, service or a test ride.'],
  '/retailers': ['Visit the RAPTRIC Store', 'Find directions and contact information for the RAPTRIC store in Bengaluru.'],
  '/service': ['Bicycle Service Center', 'Find maintenance and support for RAPTRIC bicycles in Bengaluru.'],
  '/reviews': ['Customer Experiences', 'Read customer experiences and find RAPTRIC on Google Maps.'],
  '/faq': ['Frequently Asked Questions', 'Find answers about RAPTRIC bicycles, test rides, orders and servicing.'],
  '/manual': ['RAPTRIC Bicycle Manual', 'Read or download the RAPTRIC bicycle user manual.'],
  '/safety-tips': ['Electric Bicycle Safety Tips', 'Learn how to ride and care for your RAPTRIC bicycle safely.'],
  '/warranty': ['Bicycle Warranty', 'View warranty coverage and claims information for RAPTRIC bicycles.'],
  '/warranty-activation': ['Activate Your Bicycle Warranty', 'Register your RAPTRIC bicycle for warranty within the published activation period.'],
  '/pricing-policy': ['Pricing Policy', 'Read the RAPTRIC pricing, payment and tax policy.'],
  '/shipping-delivery': ['Shipping & Delivery', 'Check RAPTRIC delivery areas, delivery timing and shipping terms.'],
  '/cancellation-refund-replacement': ['Cancellations, Refunds & Replacements', 'Read the RAPTRIC cancellation, refund and replacement policy.'],
  '/privacy-policy': ['Privacy Policy', 'Learn how RAPTRIC handles personal information.'],
  '/terms-conditions': ['Terms & Conditions', 'Read the terms for using the RAPTRIC website and making a purchase.'],
  '/blog': ['Bicycle Buying & Care Guides', 'Compare electric and mechanical bicycles and learn how to care for your ride.'],
  '/news': ['RAPTRIC News', 'Find announcements from RAPTRIC.'],
  '/cart': ['Shopping Cart', 'Review the items in your cart.'],
  '/checkout': ['Checkout', 'Complete the details for your order.'],
  '/order-success': ['Order Confirmation', 'View confirmation of your order.'],
  '/login': ['Sign In', 'Sign in to your RAPTRIC account.'],
  '/account': ['My Account', 'Manage your RAPTRIC account.'],
  '/dashboard': ['Customer Dashboard', 'View your account and orders.'],
  '/address/add': ['Add an Address', 'Add an address to your account.'],
  '/raptric': ['RAPTRIC Rider Support', 'Access the RAPTRIC manual and warranty activation.']
}

const noindexPages = new Set([
  '/news', '/cart', '/checkout', '/order-success', '/login', '/account', '/dashboard', '/address/add', '/raptric'
])

const organization = {
  '@id': site + '/#organization',
  '@type': 'Organization',
  name: 'RAPTRIC',
  legalName: 'eSthira Mobility Pvt. Ltd.',
  url: site + '/',
  logo,
  sameAs: ['https://www.facebook.com/rideraptric', 'https://www.instagram.com/rideraptric', 'https://www.youtube.com/@raptric']
}

const store = {
  '@id': site + '/#store',
  '@type': 'BicycleStore',
  name: 'RAPTRIC',
  url: site + '/contact',
  image: logo,
  parentOrganization: { '@id': organization['@id'] },
  telephone: '+919380276355',
  email: 'info.esthira@gmail.com',
  address: {
    '@type': 'PostalAddress',
    streetAddress: '367, 10T Main, Vidyapeeta Main Road, Banashankari 3rd Stage',
    addressLocality: 'Bengaluru',
    addressRegion: 'Karnataka',
    postalCode: '560085',
    addressCountry: 'IN'
  }
}

/** @param {string} path */
function pageSeo(path) {
  const page = Object.prototype.hasOwnProperty.call(pages, path) ? pages[path] : undefined
  const accountPath = /^\/(order\/[^/]+|address\/edit\/[^/]+)$/.test(path)
  return {
    title: page?.[0] || (accountPath ? 'My Account' : 'Page Not Found'),
    description: page?.[1] || (accountPath ? 'Manage your RAPTRIC account.' : 'Find bicycles, accessories and support at RAPTRIC.'),
    canonical: site + path,
    image: logo,
    noindex: !page || noindexPages.has(path),
    structuredData: path === '/' || path === '/contact'
      ? { '@context': 'https://schema.org', '@graph': [organization, store] }
      : undefined
  }
}

/**
 * @param {string} path
 * @param {{ name: string, description?: string, shortDescription?: string, price: string | number, discountPrice?: string | number, inStock?: boolean | null }} item
 * @param {string} [image]
 */
function productSeo(path, item, image) {
  const canonical = site + path
  const description = (item.shortDescription || item.description || item.name).replace(/\s+/g, ' ').trim()
  const price = String(item.discountPrice || item.price || '').replace(/[,₹\s]/g, '')
  const detail = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: item.name,
    description,
    url: canonical,
    image,
    brand: { '@type': 'Brand', name: 'RAPTRIC' },
    offers: /^\d+(?:\.\d{1,2})?$/.test(price) ? {
      '@type': 'Offer',
      url: canonical,
      priceCurrency: 'INR',
      price,
      availability: typeof item.inStock === 'boolean'
        ? 'https://schema.org/' + (item.inStock ? 'InStock' : 'OutOfStock')
        : undefined
    } : undefined
  }
  return { title: item.name, description, canonical, image: image || logo, noindex: false, structuredData: detail }
}

module.exports = { site, pages, pageSeo, productSeo }
