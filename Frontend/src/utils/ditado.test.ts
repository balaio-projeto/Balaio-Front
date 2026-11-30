import assert from 'node:assert/strict'
import { test } from 'node:test'
import { acrescentarDitado } from './ditado'

test('acrescenta o ditado ao fim do texto com espaço e sem mudar o que já havia', () => {
  assert.deepEqual(acrescentarDitado('Feito à mão', 'com barro do rio', 100), { texto: 'Feito à mão com barro do rio', cortado: false })
  assert.deepEqual(acrescentarDitado('Feito à mão ', '  com   barro ', 100), { texto: 'Feito à mão com barro', cortado: false })
})

test('começa frase com maiúscula quando o campo está vazio ou terminou em ponto ou quebra de linha', () => {
  assert.equal(acrescentarDitado('', 'aprendi com minha avó', 100).texto, 'Aprendi com minha avó')
  assert.equal(acrescentarDitado('Peça antiga.', 'aprendi com minha avó', 100).texto, 'Peça antiga. Aprendi com minha avó')
  assert.equal(acrescentarDitado('Peça antiga\n\n', 'outra parte', 100).texto, 'Peça antiga\n\nOutra parte')
})

test('ignora ditado vazio e respeita o limite de caracteres', () => {
  assert.deepEqual(acrescentarDitado('Texto', '   ', 10), { texto: 'Texto', cortado: false })
  assert.deepEqual(acrescentarDitado('Texto', 'muito longo', 10), { texto: 'Texto muit', cortado: true })
})
