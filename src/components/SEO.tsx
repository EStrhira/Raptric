import React from 'react'
import { Helmet } from 'react-helmet-async'
import { pageSeo } from '../lib/catalogSeo'

interface SEOProps {
  path?: string
  title?: string
  description?: string
  canonical?: string
  image?: string
  ogType?: string
  structuredData?: object
  noindex?: boolean
}

const SEO = ({ path = '/', ...props }: SEOProps) => {
  const page = { ...pageSeo(path), ...props }
  const title = `${page.title.replace(/(?:\s*\|\s*RAPTRIC)+$/i, '')} | RAPTRIC`
  const image = page.image

  return (
    <Helmet defer={false}>
      <title>{title}</title>
      <meta name="description" content={page.description} />
      <meta name="robots" content={page.noindex ? 'noindex, follow' : 'index, follow'} />
      {!page.noindex && <link rel="canonical" href={page.canonical} />}
      <meta property="og:type" content={page.ogType || 'website'} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={page.description} />
      <meta property="og:url" content={page.canonical} />
      <meta property="og:image" content={image} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={page.description} />
      <meta name="twitter:image" content={image} />
      {page.structuredData && (
        <script type="application/ld+json">
          {JSON.stringify(page.structuredData).replace(/</g, '\\u003c')}
        </script>
      )}
    </Helmet>
  )
}

export default SEO
