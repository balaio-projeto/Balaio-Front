import { urlDoGateway } from './gateway'

const SEGMENTO_SEGURO = /^[A-Za-z0-9][A-Za-z0-9._-]*$/
const PROFUNDIDADE_MAXIMA = 2
const CABECALHOS_REPASSADOS = ['content-type', 'cache-control', 'etag', 'last-modified']

export function urlDaDocumentacao(segmentos: string[] | undefined, gateway = urlDoGateway()): string | null {
  const partes = segmentos ?? []
  if (partes.length > PROFUNDIDADE_MAXIMA) return null
  if (partes.some((parte) => !SEGMENTO_SEGURO.test(parte) || parte.includes('..'))) return null
  return `${new URL(gateway).origin}/docs/${partes.join('/')}`
}

export async function encaminharDocumentacao(segmentos: string[] | undefined): Promise<Response> {
  const destino = urlDaDocumentacao(segmentos)
  if (!destino) return new Response(null, { status: 404 })
  try {
    const resposta = await fetch(destino, { cache: 'no-store', redirect: 'manual' })
    const cabecalhos = new Headers()
    for (const nome of CABECALHOS_REPASSADOS) {
      const valor = resposta.headers.get(nome)
      if (valor) cabecalhos.set(nome, valor)
    }
    return new Response(resposta.body, { status: resposta.status, headers: cabecalhos })
  } catch {
    return new Response(null, { status: 502 })
  }
}
