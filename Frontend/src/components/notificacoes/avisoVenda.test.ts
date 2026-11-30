import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Notificacao } from '@/services/api/notificacoes.servico'
import {
  CHAVE_VENDAS_AVISADAS, destinoSeguroDoAviso, ehAvisoDeVenda, lerPreferenciaAvisoVenda, reservarAvisos,
  salvarPreferenciaAvisoVenda, textoAvisoVenda, vendasNovas,
} from './avisoVenda'

function memoria() {
  const dados = new Map<string, string>()
  return {
    dados,
    getItem: (chave: string) => dados.get(chave) ?? null,
    setItem: (chave: string, valor: string) => { dados.set(chave, valor) },
  }
}

function notificacao(parcial: Partial<Notificacao>): Notificacao {
  return {
    id: 'n1', tipo: 'pagamento_confirmado', titulo: 'Novo pedido pago', mensagem: 'O pedido #A1 foi pago.',
    link: '/dashboard', lida: false, criadaEm: '2026-11-30T10:00:00Z', ...parcial,
  }
}

test('só pagamento confirmado do lado do artesão é aviso de venda', () => {
  assert.equal(ehAvisoDeVenda(notificacao({})), true)
  assert.equal(ehAvisoDeVenda(notificacao({ titulo: 'Pagamento confirmado', link: '/orders/abc' })), false)
  assert.equal(ehAvisoDeVenda(notificacao({ tipo: 'enviado' })), false)
  assert.equal(ehAvisoDeVenda(notificacao({ link: null })), true)
})

test('vendas novas ignoram as já vistas, as lidas e outros tipos', () => {
  const itens = [
    notificacao({ id: 'a' }), notificacao({ id: 'b', lida: true }),
    notificacao({ id: 'c' }), notificacao({ id: 'd', tipo: 'cancelado' }),
  ]
  assert.deepEqual(vendasNovas(itens, new Set(['a'])).map((item) => item.id), ['c'])
})

test('o mesmo aviso não toca duas vezes, nem em outra aba', () => {
  const armazenamento = memoria()
  assert.deepEqual(reservarAvisos(armazenamento, ['x', 'y', 'x']), ['x', 'y'])
  assert.deepEqual(reservarAvisos(armazenamento, ['y', 'z']), ['z'])
  assert.deepEqual(JSON.parse(armazenamento.dados.get(CHAVE_VENDAS_AVISADAS) ?? '[]'), ['x', 'y', 'z'])
})

test('reserva funciona com armazenamento estragado ou indisponível', () => {
  const armazenamento = memoria()
  armazenamento.setItem(CHAVE_VENDAS_AVISADAS, '{quebrado')
  assert.deepEqual(reservarAvisos(armazenamento, ['a']), ['a'])
  assert.deepEqual(reservarAvisos(null, ['a']), ['a'])
  const cheio = { getItem: () => '[]', setItem: () => { throw new Error('cota') } }
  assert.deepEqual(reservarAvisos(cheio, ['a']), ['a'])
})

test('preferência começa desligada e fica salva no aparelho', () => {
  const armazenamento = memoria()
  assert.equal(lerPreferenciaAvisoVenda(armazenamento), false)
  assert.equal(salvarPreferenciaAvisoVenda(armazenamento, true), true)
  assert.equal(lerPreferenciaAvisoVenda(armazenamento), true)
  const bloqueado = { getItem: () => { throw new Error('bloqueado') }, setItem: () => {} }
  assert.equal(lerPreferenciaAvisoVenda(bloqueado), false)
  assert.equal(salvarPreferenciaAvisoVenda(null, true), false)
})

test('link da notificação só aceita caminhos internos', () => {
  assert.equal(destinoSeguroDoAviso('/dashboard/orders/1'), '/dashboard/orders/1')
  assert.equal(destinoSeguroDoAviso('//malicioso.com'), '/dashboard')
  assert.equal(destinoSeguroDoAviso('https://malicioso.com'), '/dashboard')
  assert.equal(destinoSeguroDoAviso(null), '/dashboard')
})

test('várias vendas viram um aviso só', () => {
  assert.equal(textoAvisoVenda([notificacao({})]).titulo, 'Novo pedido pago')
  assert.equal(textoAvisoVenda([notificacao({}), notificacao({ id: 'b' })]).titulo, '2 novas vendas no Balaio')
})
