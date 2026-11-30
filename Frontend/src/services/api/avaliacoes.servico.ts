import type { Reputacao } from '@/types/dominio'
import { buscar, comToken, enviar, montarQuery } from './cliente'
import { falha, sucesso, type RespostaApi } from './tipos'

export type NovaAvaliacao = { nota: number; comentario: string; aspectos: string[] }
export type AvaliacaoRegistrada = NovaAvaliacao & { id: string; pedidoId: string; criadaEm: string }

export const AVALIACAO_NAO_ENCONTRADA = 'AVALIACAO_NAO_ENCONTRADA'

function caminhoDaAvaliacao(pedidoId: string): string {
  return `/pedidos/${encodeURIComponent(pedidoId)}/avaliacao`
}

export function avaliarPedido(pedidoId: string, avaliacao: NovaAvaliacao): Promise<RespostaApi<AvaliacaoRegistrada>> {
  return enviar(caminhoDaAvaliacao(pedidoId), avaliacao)
}

export function obterAvaliacao(pedidoId: string, token?: string): Promise<RespostaApi<AvaliacaoRegistrada>> {
  return buscar(caminhoDaAvaliacao(pedidoId), comToken(token))
}

export async function consultarAvaliado(pedidoId: string, token?: string): Promise<RespostaApi<boolean>> {
  const { dados, erro } = await obterAvaliacao(pedidoId, token)
  if (dados) return sucesso(true)
  if (erro?.codigo === AVALIACAO_NAO_ENCONTRADA) return sucesso(false)
  return falha(erro?.codigo ?? 'RESPOSTA_INVALIDA', erro?.mensagem ?? 'Não foi possível verificar a avaliação do pedido. Tente novamente em instantes.')
}

export function obterReputacao(artesaoSlug: string): Promise<RespostaApi<Reputacao>> {
  return buscar(`/artesaos/${encodeURIComponent(artesaoSlug)}/reputacao`)
}

export type FaixaDeNota = { estrelas: number; quantidade: number }
export type ContagemAspecto = { aspecto: string; quantidade: number }
export type ResumoAvaliacoes = {
  media: number | null
  total: number
  distribuicao: FaixaDeNota[]
  aspectos: ContagemAspecto[]
}
export type AvaliacaoPublica = {
  id: string
  nota: number
  comentario?: string | null
  aspectos: string[]
  autor: string
  criadaEm: string
}
export type AvaliacoesPublicas = {
  resumo: ResumoAvaliacoes
  avaliacoes: AvaliacaoPublica[]
  pagina: number
  tamanho: number
  temMais: boolean
}

export const TAMANHO_PAGINA_AVALIACOES = 5

export function listarAvaliacoesDaPeca(slug: string, pagina = 0): Promise<RespostaApi<AvaliacoesPublicas>> {
  const query = montarQuery({ pagina: pagina > 0 ? pagina : undefined, tamanho: TAMANHO_PAGINA_AVALIACOES })
  return buscar(`/pecas/${encodeURIComponent(slug)}/avaliacoes${query}`)
}
