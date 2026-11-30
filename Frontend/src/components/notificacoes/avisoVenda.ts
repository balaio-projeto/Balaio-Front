import type { Notificacao } from '@/services/api/notificacoes.servico'

export const CHAVE_PREFERENCIA_AVISO_VENDA = 'balaio:aviso-venda'
export const CHAVE_VENDAS_AVISADAS = 'balaio:vendas-avisadas'
export const EVENTO_PREFERENCIA_AVISO_VENDA = 'balaio:aviso-venda-alterado'
const LIMITE_VENDAS_AVISADAS = 50

type Armazenamento = Pick<Storage, 'getItem' | 'setItem'>

export function ehAvisoDeVenda(notificacao: Pick<Notificacao, 'tipo' | 'link' | 'titulo'>): boolean {
  if (notificacao.tipo !== 'pagamento_confirmado') return false
  const link = notificacao.link ?? ''
  return link === '/dashboard' || link.startsWith('/dashboard/') || /^novo pedido pago/i.test(notificacao.titulo.trim())
}

export function vendasNovas(itens: Notificacao[], vistas: ReadonlySet<string>): Notificacao[] {
  return itens.filter((item) => !item.lida && !vistas.has(item.id) && ehAvisoDeVenda(item))
}

export function lerPreferenciaAvisoVenda(armazenamento: Armazenamento | null | undefined): boolean {
  try { return armazenamento?.getItem(CHAVE_PREFERENCIA_AVISO_VENDA) === '1' }
  catch { return false }
}

export function salvarPreferenciaAvisoVenda(armazenamento: Armazenamento | null | undefined, ativo: boolean): boolean {
  try {
    armazenamento?.setItem(CHAVE_PREFERENCIA_AVISO_VENDA, ativo ? '1' : '0')
    return Boolean(armazenamento)
  } catch {
    return false
  }
}

function lerAvisadas(armazenamento: Armazenamento): string[] {
  try {
    const valor: unknown = JSON.parse(armazenamento.getItem(CHAVE_VENDAS_AVISADAS) ?? '[]')
    return Array.isArray(valor) ? valor.filter((id): id is string => typeof id === 'string') : []
  } catch {
    return []
  }
}

export function reservarAvisos(armazenamento: Armazenamento | null | undefined, ids: string[]): string[] {
  if (!armazenamento) return ids
  const avisadas = lerAvisadas(armazenamento)
  const pendentes = ids.filter((id, indice) => !avisadas.includes(id) && ids.indexOf(id) === indice)
  if (pendentes.length === 0) return []
  try {
    armazenamento.setItem(CHAVE_VENDAS_AVISADAS, JSON.stringify([...avisadas, ...pendentes].slice(-LIMITE_VENDAS_AVISADAS)))
  } catch {
    return pendentes
  }
  return pendentes
}

export function destinoSeguroDoAviso(link: string | null | undefined): string {
  return link && link.startsWith('/') && !link.startsWith('//') && !link.startsWith('/\\') ? link : '/dashboard'
}

export function textoAvisoVenda(vendas: Pick<Notificacao, 'titulo' | 'mensagem'>[]): { titulo: string; corpo: string } {
  if (vendas.length === 1) return { titulo: vendas[0].titulo || 'Nova venda no Balaio', corpo: vendas[0].mensagem }
  return { titulo: `${vendas.length} novas vendas no Balaio`, corpo: 'Abra o painel para aceitar os pedidos e começar a produção.' }
}
