export const LIMITE_OBSERVACAO = 500
export const LIMITE_MENSAGEM_PRESENTE = 300

export type DetalhesCompraFormulario = {
  observacao: string
  ehPresente: boolean
  mensagemPresente: string
  ocultarValores: boolean
}

export type CamposDetalhesCompra = {
  observacao?: string
  ehPresente?: true
  mensagemPresente?: string
  ocultarValores?: true
}

export type DetalhesCompraDoPedido = {
  observacao?: string | null
  ehPresente?: boolean
  mensagemPresente?: string | null
  ocultarValores?: boolean
}

export const DETALHES_COMPRA_VAZIOS: DetalhesCompraFormulario = {
  observacao: '', ehPresente: false, mensagemPresente: '', ocultarValores: false,
}

const CARACTERE_DE_CONTROLE = /[\u0000-\u0009\u000B-\u001F\u007F-\u009F\u202A-\u202E\u2066-\u2069]/

export function normalizarTextoDaCompra(texto: string): string {
  return texto.replace(/\r\n?/g, '\n').replace(/\t/g, ' ').trim()
}

function problemaDoTexto(texto: string, limite: number, nome: string): string | null {
  const normalizado = normalizarTextoDaCompra(texto)
  if (normalizado.length > limite) return `Use até ${limite} caracteres ${nome}`
  if (CARACTERE_DE_CONTROLE.test(normalizado)) return `Remova os caracteres especiais ${nome}`
  return null
}

export function errosDosDetalhesCompra(detalhes: DetalhesCompraFormulario): Record<string, string> {
  const erros: Record<string, string> = {}
  const observacao = problemaDoTexto(detalhes.observacao, LIMITE_OBSERVACAO, 'na observação')
  if (observacao) erros['observacao-checkout'] = observacao
  if (detalhes.ehPresente) {
    const mensagem = problemaDoTexto(detalhes.mensagemPresente, LIMITE_MENSAGEM_PRESENTE, 'na mensagem do cartão')
    if (mensagem) erros['mensagem-presente-checkout'] = mensagem
  }
  return erros
}

export function camposDosDetalhesCompra(detalhes: DetalhesCompraFormulario): CamposDetalhesCompra {
  const observacao = normalizarTextoDaCompra(detalhes.observacao)
  const mensagem = detalhes.ehPresente ? normalizarTextoDaCompra(detalhes.mensagemPresente) : ''
  return {
    ...(observacao ? { observacao } : {}),
    ...(detalhes.ehPresente ? { ehPresente: true as const } : {}),
    ...(mensagem ? { mensagemPresente: mensagem } : {}),
    ...(detalhes.ehPresente && detalhes.ocultarValores ? { ocultarValores: true as const } : {}),
  }
}

export function temDetalhesCompra(pedido: DetalhesCompraDoPedido): boolean {
  return Boolean(pedido.observacao?.trim()) || pedido.ehPresente === true
}
