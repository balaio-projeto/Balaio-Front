import assert from 'node:assert/strict'
import test from 'node:test'
import {
  DETALHES_COMPRA_VAZIOS, LIMITE_MENSAGEM_PRESENTE, LIMITE_OBSERVACAO,
  camposDosDetalhesCompra, errosDosDetalhesCompra, temDetalhesCompra,
} from './detalhesCompra'

test('sem observação nem presente o checkout não envia campos novos', () => {
  assert.deepEqual(camposDosDetalhesCompra(DETALHES_COMPRA_VAZIOS), {})
  assert.deepEqual(camposDosDetalhesCompra({ ...DETALHES_COMPRA_VAZIOS, observacao: '   ' }), {})
})

test('presente desmarcado descarta mensagem e ocultação de valores', () => {
  assert.deepEqual(camposDosDetalhesCompra({
    observacao: '', ehPresente: false, mensagemPresente: 'Parabéns!', ocultarValores: true,
  }), {})
})

test('observação e presente são normalizados antes do envio', () => {
  assert.deepEqual(camposDosDetalhesCompra({
    observacao: '  Cor azul\r\nGravar: Ana ', ehPresente: true, mensagemPresente: ' Feliz aniversário! ', ocultarValores: true,
  }), { observacao: 'Cor azul\nGravar: Ana', ehPresente: true, mensagemPresente: 'Feliz aniversário!', ocultarValores: true })
  assert.deepEqual(camposDosDetalhesCompra({ ...DETALHES_COMPRA_VAZIOS, ehPresente: true }), { ehPresente: true })
})

test('limites e caracteres de controle seguem a validação do servidor', () => {
  assert.deepEqual(errosDosDetalhesCompra({ ...DETALHES_COMPRA_VAZIOS, observacao: 'a'.repeat(LIMITE_OBSERVACAO) }), {})
  assert.ok(errosDosDetalhesCompra({ ...DETALHES_COMPRA_VAZIOS, observacao: 'a'.repeat(LIMITE_OBSERVACAO + 1) })['observacao-checkout'])
  assert.ok(errosDosDetalhesCompra({ ...DETALHES_COMPRA_VAZIOS, observacao: 'cor\u0000azul' })['observacao-checkout'])
  assert.deepEqual(errosDosDetalhesCompra({ ...DETALHES_COMPRA_VAZIOS, observacao: 'Linha 1\nLinha 2 🎁' }), {})
  const mensagemLonga = { ...DETALHES_COMPRA_VAZIOS, ehPresente: true, mensagemPresente: 'b'.repeat(LIMITE_MENSAGEM_PRESENTE + 1) }
  assert.ok(errosDosDetalhesCompra(mensagemLonga)['mensagem-presente-checkout'])
  assert.deepEqual(errosDosDetalhesCompra({ ...mensagemLonga, ehPresente: false }), {})
})

test('pedido com observação ou presente ganha destaque', () => {
  assert.equal(temDetalhesCompra({}), false)
  assert.equal(temDetalhesCompra({ observacao: null, ehPresente: false }), false)
  assert.equal(temDetalhesCompra({ observacao: 'Entregar à tarde' }), true)
  assert.equal(temDetalhesCompra({ ehPresente: true }), true)
})
