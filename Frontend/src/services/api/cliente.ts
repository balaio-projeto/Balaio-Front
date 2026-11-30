import { falha, type RespostaApi } from './tipos'
import { urlDoGateway } from './gateway'

export const EVENTO_SESSAO_RECUSADA = 'balaio:sessao-recusada'
const PRAZO_PADRAO_MS = 10_000

function avisarSessaoRecusada(caminho: string) {
  if (typeof window === 'undefined' || caminho.startsWith('/auth/')) return
  window.dispatchEvent(new Event(EVENTO_SESSAO_RECUSADA))
}

function baseDaApi(): string {
  return typeof window === 'undefined' ? urlDoGateway() : '/api/v1'
}

export async function buscar<T>(caminho: string, opcoes?: RequestInit): Promise<RespostaApi<T>> {
  try {
    const headers = new Headers(opcoes?.headers)
    const multipart = typeof FormData !== 'undefined' && opcoes?.body instanceof FormData
    if (!multipart && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json')
    const resposta = await fetch(`${baseDaApi()}${caminho}`, {
      cache: 'no-store',
      credentials: 'same-origin',
      ...opcoes,
      headers,
      signal: opcoes?.signal ?? AbortSignal.timeout(PRAZO_PADRAO_MS),
    })
    const corpo = await resposta.json().catch(() => null)
    if (!resposta.ok) {
      if (resposta.status === 401) avisarSessaoRecusada(caminho)
      const resultado = falha(corpo?.erro?.codigo ?? `HTTP_${resposta.status}`,
        corpo?.erro?.mensagem ?? 'Não foi possível concluir a operação. Tente novamente em instantes.',
        corpo?.erro?.campos, corpo?.erro?.campo)
      resultado.erro!.status = resposta.status
      const segundosParaNovaTentativa = segundosDoRetryAfter(resposta.headers.get('retry-after'))
      if (segundosParaNovaTentativa !== null) resultado.erro!.segundosParaNovaTentativa = segundosParaNovaTentativa
      return resultado
    }
    if (resposta.status === 204) return { dados: null, erro: null }
    if (!corpo || typeof corpo !== 'object' || Array.isArray(corpo) || !('dados' in corpo) || !('erro' in corpo)) return falha('RESPOSTA_INVALIDA', 'Não foi possível concluir a operação. Tente novamente em instantes.')
    return corpo as RespostaApi<T>
  } catch {
    return falha('ERRO_REDE', 'Não foi possível conectar ao Balaio. Verifique sua conexão e tente novamente.')
  }
}

export function segundosDoRetryAfter(valor: string | null): number | null {
  if (!valor) return null
  const texto = valor.trim()
  if (/^\d+$/.test(texto)) return Number(texto)
  const data = Date.parse(texto)
  return Number.isNaN(data) ? null : Math.max(0, Math.ceil((data - Date.now()) / 1000))
}

export function comToken(token?: string): RequestInit | undefined {
  return token ? { headers: { Authorization: `Bearer ${token}` } } : undefined
}

export function enviar<T>(caminho: string, corpo: unknown, metodo = 'POST'): Promise<RespostaApi<T>> {
  const multipart = typeof FormData !== 'undefined' && corpo instanceof FormData
  return buscar<T>(caminho, { method: metodo, body: multipart ? corpo : JSON.stringify(corpo) })
}

export function montarQuery(filtros: Record<string, string | number | undefined>): string {
  const params = new URLSearchParams()
  for (const [chave, valor] of Object.entries(filtros)) {
    if (valor !== undefined && valor !== '') params.set(chave, String(valor))
  }
  const texto = params.toString()
  return texto ? `?${texto}` : ''
}
