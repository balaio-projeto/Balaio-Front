import { headers } from 'next/headers'
import { urlDoSite } from '@/utils/seoPeca'

function primeiroValor(cabecalho: string | null): string | undefined {
  return cabecalho?.split(',')[0]?.trim() || undefined
}

export async function urlDoSiteAtual(): Promise<URL> {
  const configurada = process.env.SITE_URL?.trim()
  if (configurada) return urlDoSite(configurada)
  const cabecalhos = await headers()
  const host = primeiroValor(cabecalhos.get('x-forwarded-host')) ?? primeiroValor(cabecalhos.get('host'))
  if (!host) return urlDoSite()
  const protocolo = primeiroValor(cabecalhos.get('x-forwarded-proto')) ?? (host.startsWith('localhost') || host.startsWith('127.') ? 'http' : 'https')
  return urlDoSite(`${protocolo}://${host}`)
}
