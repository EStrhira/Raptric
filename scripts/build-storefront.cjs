const { mkdir, readFile, writeFile } = require('node:fs/promises')
const path = require('node:path')
const { site, pages, pageSeo, productSeo } = require('../src/lib/catalogSeo')
const { homeHero } = require('../src/lib/homeHero')

const categories = { ebike: '/ebikes', cycle: '/cycles', accessory: '/accessories' }
const catalogQuery = `*[_type in ["ebike", "cycle", "accessory"] && defined(slug.current)] | order(name asc) {
  _type, name, "slug": slug.current, shortDescription, description, price, discountPrice, inStock,
  "image": coalesce(images[0].asset->url, image.asset->url)
}`

const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char])

const link = (url, label) => `<a href="${escapeHtml(url)}">${escapeHtml(label)}</a>`
const list = links => `<ul>${links.map(item => `<li>${item}</li>`).join('')}</ul>`

// Keep the first paint close to the React hero's geometry so mounting the app
// does not expand the image into a later LCP candidate.
const homeShellStyles = `<style>
  body { margin: 0; padding-top: 100px; color: #fff; background: #000; font: 16px/1.6 Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif }
  .initial-header { position: fixed; inset: 0 0 auto; z-index: 2; height: 100px; padding: 16px 20px; box-sizing: border-box; background: #000 }
  .initial-header img { display: block; width: auto; height: 40px }
  .initial-hero { position: relative; min-height: 100vh; display: grid; align-items: center; box-sizing: border-box; padding: 60px 40px }
  .initial-hero img, .initial-hero::after { position: absolute; inset: 0; width: 100%; height: 100% }
  .initial-hero img { object-fit: cover }
  .initial-hero::after { content: ""; background: linear-gradient(135deg, #000c, #0009 65%); pointer-events: none }
  .initial-hero-copy { position: relative; z-index: 1; max-width: calc((100% - 4rem) / 2) }
  .initial-hero h1 { margin: 0 0 1.5rem; font-size: 3.5rem; line-height: 1.2; font-weight: 800; letter-spacing: -.5px }
  .initial-hero p { margin: 0 0 2rem; font-size: 1.2rem }
  .initial-hero-actions { display: flex; flex-wrap: wrap; gap: 1rem }
  .initial-hero-actions a { display: inline-block; padding: 12px 24px; border: 2px solid #fff; border-radius: 6px; color: #fff; font-weight: 600; text-decoration: none }
  .initial-hero-actions a:first-child { background: #fff; color: #000; border-color: transparent }
  .initial-home-links { padding: 16px 24px }
  .initial-home-links a { color: inherit }
  @media (max-width: 1024px) { .initial-hero { padding: 50px 30px } .initial-hero h1 { font-size: 3rem } }
  @media (max-width: 768px) {
    .initial-hero { min-height: 90vh; padding: 40px 20px; text-align: center }
    .initial-hero-copy { max-width: none }
    .initial-hero h1 { margin-bottom: 1rem; font-size: 2.5rem; line-height: 1.3 }
    .initial-hero p { margin-bottom: 1.25rem; font-size: 1rem }
    .initial-hero-actions { justify-content: center; gap: .75rem }
    .initial-hero-actions a { padding: 10px 20px; font-size: .9rem }
  }
  @media (max-width: 480px) {
    .initial-header img { height: 35px }
    .initial-hero { min-height: 80vh; padding: 30px 15px }
    .initial-hero h1 { font-size: 2rem }
    .initial-hero p { margin-bottom: 1rem; font-size: .9rem }
    .initial-hero-actions { flex-direction: column; gap: .5rem }
    .initial-hero-actions a { padding: 8px 16px; font-size: .85rem }
  }
</style>`

function renderHomeShell(links) {
  const { title, subtitle, image } = homeHero
  return `<header class="initial-header"><a href="/"><img src="/RAPTRIC_R_LOGO.png" alt="RAPTRIC" width="1250" height="1048"></a></header>
    <main><section class="initial-hero">
      <img alt="" src="${image.src}" srcset="${image.srcSet}" sizes="${image.sizes}" width="${image.width}" height="${image.height}" fetchpriority="high">
      <div class="initial-hero-copy">
        <h1>${escapeHtml(title)}</h1>
        <p>${escapeHtml(subtitle)}</p>
        <div class="initial-hero-actions">${link(homeHero.primaryButtonLink, homeHero.primaryButtonText)}${link(homeHero.secondaryButtonLink, homeHero.secondaryButtonText)}</div>
      </div>
    </section><nav class="initial-home-links" aria-label="Shop and contact">${links}</nav></main>`
}

function render(template, meta, main) {
  const title = `${meta.title} | RAPTRIC`
  const tag = (attr, key, value) => `<meta data-rh="true" ${attr}="${key}" content="${escapeHtml(value)}">`
  const isHome = meta.canonical === site + '/'
  const head = [
    `<title>${escapeHtml(title)}</title>`,
    isHome && `<link rel="preload" as="image" type="image/webp" imagesrcset="${escapeHtml(homeHero.image.srcSet)}" imagesizes="${homeHero.image.sizes}" fetchpriority="high">`,
    isHome && homeShellStyles,
    tag('name', 'description', meta.description),
    tag('name', 'robots', meta.noindex ? 'noindex, follow' : 'index, follow'),
    !meta.noindex && `<link data-rh="true" rel="canonical" href="${escapeHtml(meta.canonical)}">`,
    tag('property', 'og:type', meta.ogType || 'website'),
    tag('property', 'og:title', title),
    tag('property', 'og:description', meta.description),
    tag('property', 'og:url', meta.canonical),
    tag('property', 'og:image', meta.image),
    tag('name', 'twitter:card', 'summary_large_image'),
    tag('name', 'twitter:title', title),
    tag('name', 'twitter:description', meta.description),
    tag('name', 'twitter:image', meta.image),
    meta.structuredData && `<script data-rh="true" type="application/ld+json">${JSON.stringify(meta.structuredData).replace(/</g, '\\u003c')}</script>`
  ].filter(Boolean).join('\n')
  return template
    .replace(/<title>[^<]*<\/title>/, () => head)
    .replace('<div id="root"></div>', () => `<div id="root">${main}</div>`)
}

function renderMain(meta, content) {
  return `<main><h1>${escapeHtml(meta.title)}</h1><p>${escapeHtml(meta.description)}</p>${content}</main>`
}

function productContent(product) {
  const image = product.image ? `<img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" width="800">` : ''
  const price = product.discountPrice || product.price
  const stock = typeof product.inStock === 'boolean' ? `<p>${product.inStock ? 'In stock' : 'Out of stock'}</p>` : ''
  const description = product.description && product.description !== product.shortDescription
    ? `<p>${escapeHtml(product.description)}</p>` : ''
  return `${image}<p>₹${escapeHtml(price)}</p>${stock}${description}${list([
    link(categories[product._type], 'Browse similar products'),
    link('/shipping-delivery', 'Shipping and delivery'),
    link('/cancellation-refund-replacement', 'Returns')
  ])}`
}

async function publishedCatalog() {
  const url = new URL('https://wtyitmmo.api.sanity.io/v2024-01-01/data/query/production')
  url.searchParams.set('perspective', 'published')
  url.searchParams.set('query', catalogQuery)
  const response = await fetch(url, { signal: AbortSignal.timeout(20000) })
  if (!response.ok) throw new Error(`Sanity catalog returned HTTP ${response.status}`)
  const { result } = await response.json()
  if (!Array.isArray(result)) throw new Error('Sanity did not return a product list')
  return result
}

async function buildStorefront(directory, catalog) {
  const template = await readFile(path.join(directory, 'index.html'), 'utf8')
  const redirectFile = path.join(directory, '_redirects')
  const redirects = await readFile(redirectFile, 'utf8')
  const products = new Map()
  for (const item of catalog) {
    if (!Object.prototype.hasOwnProperty.call(categories, item._type) || !item.name || !item.slug || /[/\\]/.test(item.slug) || /^\.{1,2}$/.test(item.slug)) {
      throw new Error('Sanity returned a product with an invalid type, name, or slug')
    }
    const url = `/${item._type}/${encodeURIComponent(item.slug)}`
    if (products.has(url)) throw new Error(`Duplicate product URL: ${url}`)
    products.set(url, item)
  }

  const indexable = []
  const write = async (url, meta, body) => {
    const folder = path.join(directory, url.slice(1))
    await mkdir(folder, { recursive: true })
    const main = url === '/' ? renderHomeShell(body) : renderMain(meta, body)
    await writeFile(path.join(folder, 'index.html'), render(template, meta, main))
    if (!meta.noindex) indexable.push(meta.canonical)
  }

  for (const url of Object.keys(pages)) {
    const related = [...products.entries()].filter(([, item]) => categories[item._type] === url)
    const body = url === '/blog'
      ? list([link('/ebikes', 'Compare electric bicycles'), link('/cycles', 'Compare mechanical cycles'), link('/manual', 'Read the bicycle manual'), link('/service', 'Find maintenance support')])
      : url === '/'
      ? list(Object.values(categories).concat('/contact').map(route => link(route, pages[route][0])))
      : list(related.map(([route, item]) => link(route, item.name)).concat(related.length ? [] : [link('/', 'RAPTRIC home')]))
    await write(url, pageSeo(url), body)
  }
  for (const [url, item] of products) {
    await write(url, { ...productSeo(url, item, item.image), ogType: 'product' }, productContent(item))
  }

  const missingPage = pageSeo('/404')
  await writeFile(path.join(directory, '404.html'), render(template, missingPage, renderMain(missingPage, link('/', 'Return to RAPTRIC'))))
  const accountPage = pageSeo('/order/details')
  await writeFile(path.join(directory, '_account.html'), render(template, accountPage, ''))
  const sourceRedirects = redirects.replace(/^\/\*\s+\/index\.html\s+200\s*$/m, '').trimEnd()
  await writeFile(redirectFile, [
    sourceRedirects,
    '/privacy /privacy-policy 301',
    '/terms /terms-conditions 301',
    '/services /service 301',
    '/mbikes /cycles 301',
    '/test-drive /contact?subject=test-ride 301',
    '/order/:orderId /_account.html 200',
    '/address/edit/:addressId /_account.html 200',
    '/* /404.html 404',
    ''
  ].join('\n'))
  await writeFile(path.join(directory, 'sitemap.xml'), [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...indexable.map(url => `  <url><loc>${escapeHtml(url)}</loc></url>`),
    '</urlset>',
    ''
  ].join('\n'))
}

if (require.main === module) {
  publishedCatalog().then(catalog => buildStorefront('build', catalog)).catch(error => {
    console.error(error.message)
    process.exitCode = 1
  })
}

module.exports = { buildStorefront }
