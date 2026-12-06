const path = '/__sanity/v2024-01-01/data/query/production'
const catalogUrl = 'https://wtyitmmo.api.sanity.io/v2024-01-01/data/query/production'
const loopback = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1'])

module.exports = app => {
  app.get(path, async (request, response) => {
    if (!loopback.has(request.socket.remoteAddress)) {
      return response.sendStatus(403)
    }

    const query = new URL(request.originalUrl, 'http://localhost').searchParams
    const upstream = new URL(catalogUrl)
    upstream.searchParams.set('perspective', 'published')
    for (const [key, value] of query) {
      if (key === 'query' || key.startsWith('$')) upstream.searchParams.append(key, value)
    }

    try {
      const result = await fetch(upstream, {
        redirect: 'error',
        signal: AbortSignal.timeout(10000)
      })
      return response.status(result.status).type('json').send(await result.text())
    } catch {
      return response.status(502).json({ message: 'The development server could not reach Sanity.' })
    }
  })
}
