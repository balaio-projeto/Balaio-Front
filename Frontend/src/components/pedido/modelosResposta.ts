import { nomeCurto } from '@/utils/nome'
import { NOME_PADRAO_DO_COMPRADOR } from '@/utils/pedido'

export const LACUNA = '___'
export const LIMITE_MODELOS_PROPRIOS = 10
export const TAMANHO_MAXIMO_MODELO = 1000
const TAMANHO_ROTULO = 32

export type ModeloResposta = { id: string; rotulo: string; texto: string }

export const MODELOS_PRONTOS: readonly ModeloResposta[] = [
  {
    id: 'confirmacao',
    rotulo: 'Pedido confirmado',
    texto: `Olá, {nome}! Recebi e confirmei o seu pedido. A peça ficará pronta em até ${LACUNA} dias, e vou atualizar cada etapa por aqui.`,
  },
  {
    id: 'producao',
    rotulo: 'Em produção',
    texto: 'Olá, {nome}! Sua peça já está em produção. Assim que ela ficar pronta, farei o envio e compartilharei o código de rastreio por aqui.',
  },
  {
    id: 'enviado',
    rotulo: 'Peça enviada',
    texto: `Olá, {nome}! Sua peça foi enviada. O código de rastreio é ${LACUNA}. Se tiver qualquer dúvida, estou à disposição por aqui.`,
  },
  {
    id: 'agradecimento',
    rotulo: 'Agradecimento',
    texto: 'Agradeço pela sua compra, {nome}. Foi um prazer produzir esta peça para você. Quando ela chegar, sua avaliação será muito bem-vinda.',
  },
  {
    id: 'detalhes',
    rotulo: 'Solicitar detalhes',
    texto: `Olá, {nome}! Para produzir a peça conforme a sua preferência, preciso de mais algumas informações: ${LACUNA}`,
  },
]

export function preencherModelo(texto: string, nome?: string | null): string {
  const nomeLimpo = nome?.trim()
  const valido = nomeLimpo && nomeLimpo !== NOME_PADRAO_DO_COMPRADOR ? nomeCurto(nomeLimpo) : ''
  if (valido) return texto.replaceAll('{nome}', valido)
  return texto.replace(/,\s*\{nome\}/g, '').replaceAll('{nome}', '').replace(/\s{2,}/g, ' ').trim()
}

function escaparRegex(texto: string): string {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function generalizarNome(texto: string, nome?: string | null): string {
  const nomeLimpo = nome?.trim()
  if (!nomeLimpo || nomeLimpo === NOME_PADRAO_DO_COMPRADOR) return texto
  const curto = nomeCurto(nomeLimpo)
  return texto.replace(new RegExp(`(^|[^\\p{L}])${escaparRegex(curto)}(?![\\p{L}])`, 'gu'), '$1{nome}')
}

export function trechoDaLacuna(texto: string): { inicio: number; fim: number } | null {
  const inicio = texto.indexOf(LACUNA)
  return inicio < 0 ? null : { inicio, fim: inicio + LACUNA.length }
}

export function rotuloDoModelo(texto: string): string {
  const limpo = preencherModelo(texto).replace(/\s+/g, ' ').trim()
  return limpo.length <= TAMANHO_ROTULO ? limpo : `${limpo.slice(0, TAMANHO_ROTULO - 1).trimEnd()}…`
}

function idDoModelo(texto: string): string {
  let hash = 0
  for (const letra of texto) hash = (hash * 31 + letra.codePointAt(0)!) >>> 0
  return `proprio-${hash.toString(36)}`
}

export function lerModelosProprios(bruto: string | null | undefined): ModeloResposta[] {
  if (!bruto) return []
  try {
    const valor: unknown = JSON.parse(bruto)
    if (!Array.isArray(valor)) return []
    const textos = valor
      .filter((texto): texto is string => typeof texto === 'string')
      .map((texto) => texto.trim().slice(0, TAMANHO_MAXIMO_MODELO))
      .filter((texto, indice, todos) => texto.length > 0 && todos.indexOf(texto) === indice)
    return textos
      .slice(0, LIMITE_MODELOS_PROPRIOS)
      .map((texto) => ({ id: idDoModelo(texto), rotulo: rotuloDoModelo(texto), texto }))
  } catch {
    return []
  }
}

export function serializarModelos(modelos: ModeloResposta[]): string {
  return JSON.stringify(modelos.map((modelo) => modelo.texto))
}

export type ResultadoNovoModelo = { modelos: ModeloResposta[]; erro: string | null }

export function adicionarModelo(modelos: ModeloResposta[], texto: string): ResultadoNovoModelo {
  const limpo = texto.trim()
  if (!limpo) return { modelos, erro: 'Escreva a mensagem antes de salvar como modelo.' }
  if (limpo.length > TAMANHO_MAXIMO_MODELO) return { modelos, erro: `O modelo pode ter até ${TAMANHO_MAXIMO_MODELO} caracteres.` }
  if (modelos.some((modelo) => modelo.texto === limpo)) return { modelos, erro: 'Este modelo já está salvo.' }
  if (modelos.length >= LIMITE_MODELOS_PROPRIOS) {
    return { modelos, erro: `Você pode salvar até ${LIMITE_MODELOS_PROPRIOS} modelos. Exclua um para salvar outro.` }
  }
  return { modelos: [...modelos, { id: idDoModelo(limpo), rotulo: rotuloDoModelo(limpo), texto: limpo }], erro: null }
}

export function removerModelo(modelos: ModeloResposta[], id: string): ModeloResposta[] {
  return modelos.filter((modelo) => modelo.id !== id)
}

export function combinarComRascunho(rascunho: string, modelo: string, ultimoInserido: string | null): string {
  const atual = rascunho.trim()
  if (!atual || atual === ultimoInserido?.trim()) return modelo
  return `${rascunho.trimEnd()} ${modelo}`
}
