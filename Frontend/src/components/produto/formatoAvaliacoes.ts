import type { AvaliacaoPublica, FaixaDeNota, ResumoAvaliacoes } from '@/services/api/avaliacoes.servico'

const NOTAS_DE_CINCO_A_UM = [5, 4, 3, 2, 1]
const formatoQuantidade = new Intl.NumberFormat('pt-BR')
const formatoMedia = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
const formatoData = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeZone: 'America/Recife' })

function comPlural(quantidade: number, singular: string, plural: string): string {
  return `${formatoQuantidade.format(quantidade)} ${quantidade === 1 ? singular : plural}`
}

export function rotuloAvaliacoes(quantidade: number): string {
  return comPlural(quantidade, 'avaliação', 'avaliações')
}

export function rotuloEstrelas(quantidade: number): string {
  return comPlural(quantidade, 'estrela', 'estrelas')
}

export function descricaoDaFaixa(faixa: FaixaDeNota): string {
  return `${rotuloEstrelas(faixa.estrelas)}: ${rotuloAvaliacoes(faixa.quantidade)}`
}

export function descricaoDoAspecto(aspecto: string, quantidade: number): string {
  return `${aspecto}: citado em ${rotuloAvaliacoes(quantidade)}`
}

export function formatarMedia(media: number): string {
  return formatoMedia.format(media)
}

export function formatarDataAvaliacao(valor?: string | null): string | null {
  if (!valor) return null
  const data = new Date(valor)
  return Number.isNaN(data.getTime()) ? null : formatoData.format(data)
}

export function faixasDeCincoAUm(resumo: ResumoAvaliacoes): FaixaDeNota[] {
  const porNota = new Map((resumo.distribuicao ?? []).map((faixa) => [faixa.estrelas, faixa.quantidade]))
  return NOTAS_DE_CINCO_A_UM.map((estrelas) => ({ estrelas, quantidade: porNota.get(estrelas) ?? 0 }))
}

export function percentualDaFaixa(quantidade: number, total: number): number {
  return total > 0 ? Math.round((quantidade / total) * 100) : 0
}

export function unirAvaliacoes(atuais: AvaliacaoPublica[], novas: AvaliacaoPublica[]): AvaliacaoPublica[] {
  const vistas = new Set(atuais.map((avaliacao) => avaliacao.id))
  return [...atuais, ...novas.filter((avaliacao) => !vistas.has(avaliacao.id))]
}
