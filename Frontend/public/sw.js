const VERSAO_CACHE = 'balaio-offline-v1'
const PAGINA_OFFLINE = '/offline.html'
const ARQUIVOS_OFFLINE = [PAGINA_OFFLINE, '/icone-192.png']
const TEXTO_OFFLINE = 'Você está sem internet. Assim que a conexão voltar, recarregue a página.'

self.addEventListener('install', (evento) => {
  evento.waitUntil(
    caches.open(VERSAO_CACHE)
      .then((cache) => cache.addAll(ARQUIVOS_OFFLINE))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (evento) => {
  evento.waitUntil((async () => {
    const chaves = await caches.keys()
    await Promise.all(chaves
      .filter((chave) => chave.startsWith('balaio-offline-') && chave !== VERSAO_CACHE)
      .map((chave) => caches.delete(chave)))
    if (self.registration.navigationPreload) await self.registration.navigationPreload.enable()
    await self.clients.claim()
  })())
})

async function respostaOffline() {
  const salva = await caches.match(PAGINA_OFFLINE, { cacheName: VERSAO_CACHE })
  return salva || new Response(TEXTO_OFFLINE, {
    status: 503,
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
  })
}

self.addEventListener('fetch', (evento) => {
  const requisicao = evento.request
  if (requisicao.method !== 'GET' || requisicao.mode !== 'navigate') return
  const endereco = new URL(requisicao.url)
  if (endereco.origin !== self.location.origin || endereco.pathname.startsWith('/api/')) return
  evento.respondWith((async () => {
    try {
      const antecipada = await evento.preloadResponse
      if (antecipada) return antecipada
      return await fetch(requisicao)
    } catch {
      return respostaOffline()
    }
  })())
})

self.addEventListener('notificationclick', (evento) => {
  evento.notification.close()
  const informado = evento.notification.data && evento.notification.data.url
  const destino = new URL(typeof informado === 'string' ? informado : '/dashboard', self.location.origin)
  if (destino.origin !== self.location.origin) return
  evento.waitUntil((async () => {
    const janelas = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    const janela = janelas.find((cliente) => new URL(cliente.url).origin === destino.origin)
    if (janela) {
      try {
        const focada = await janela.focus()
        if (focada && 'navigate' in focada) {
          await focada.navigate(destino.href)
          return
        }
      } catch {}
    }
    await self.clients.openWindow(destino.href)
  })())
})
