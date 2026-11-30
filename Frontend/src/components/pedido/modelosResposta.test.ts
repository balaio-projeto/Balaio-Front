import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  LIMITE_MODELOS_PROPRIOS, MODELOS_PRONTOS, adicionarModelo, combinarComRascunho, generalizarNome, lerModelosProprios,
  preencherModelo, removerModelo, rotuloDoModelo, serializarModelos, trechoDaLacuna,
} from './modelosResposta'

test('modelos prontos cobrem confirmação, produção, envio, agradecimento e detalhes', () => {
  assert.deepEqual(MODELOS_PRONTOS.map((modelo) => modelo.id), ['confirmacao', 'producao', 'enviado', 'agradecimento', 'detalhes'])
})

test('preenche o primeiro nome de quem comprou', () => {
  assert.equal(preencherModelo('Olá, {nome}! Sua peça foi enviada.', 'Maria das Dores Silva'), 'Olá, Maria! Sua peça foi enviada.')
})

test('sem nome conhecido, o cumprimento continua natural', () => {
  assert.equal(preencherModelo('Olá, {nome}! Sua peça foi enviada.', undefined), 'Olá! Sua peça foi enviada.')
  assert.equal(preencherModelo('Agradeço muito pela compra, {nome}! Foi um prazer.', 'Comprador'), 'Agradeço muito pela compra! Foi um prazer.')
})

test('encontra a lacuna para o artesão completar', () => {
  assert.deepEqual(trechoDaLacuna('Rastreio: ___.'), { inicio: 10, fim: 13 })
  assert.equal(trechoDaLacuna('Sem lacuna'), null)
})

test('modelo próprio troca o nome de quem comprou pelo marcador', () => {
  assert.equal(generalizarNome('Oi, Maria! Mariana não é Maria.', 'Maria Silva'), 'Oi, {nome}! Mariana não é {nome}.')
  assert.equal(generalizarNome('Oi, Maria!', undefined), 'Oi, Maria!')
})

test('salva modelos próprios sem repetir e com limite', () => {
  const primeiro = adicionarModelo([], '  Obrigado pela paciência!  ')
  assert.equal(primeiro.erro, null)
  assert.equal(primeiro.modelos[0].texto, 'Obrigado pela paciência!')
  assert.ok(adicionarModelo(primeiro.modelos, 'Obrigado pela paciência!').erro)
  assert.ok(adicionarModelo([], '   ').erro)
  let modelos = primeiro.modelos
  for (let i = 1; i < LIMITE_MODELOS_PROPRIOS; i++) modelos = adicionarModelo(modelos, `Modelo ${i}`).modelos
  assert.equal(modelos.length, LIMITE_MODELOS_PROPRIOS)
  assert.ok(adicionarModelo(modelos, 'Mais um').erro)
  assert.equal(removerModelo(modelos, modelos[0].id).length, LIMITE_MODELOS_PROPRIOS - 1)
})

test('lê modelos guardados mesmo com dados estragados', () => {
  assert.deepEqual(lerModelosProprios('{quebrado'), [])
  assert.deepEqual(lerModelosProprios('{"a":1}'), [])
  assert.deepEqual(lerModelosProprios(null), [])
  const lidos = lerModelosProprios(JSON.stringify(['Oi, {nome}!', 'Oi, {nome}!', 3, '  ']))
  assert.equal(lidos.length, 1)
  assert.equal(lidos[0].rotulo, 'Oi!')
  assert.equal(serializarModelos(lidos), '["Oi, {nome}!"]')
})

test('rótulo longo é encurtado', () => {
  const rotulo = rotuloDoModelo('a'.repeat(80))
  assert.ok(rotulo.endsWith('…'))
  assert.ok(rotulo.length <= 32)
})

test('não apaga o que o artesão já escreveu', () => {
  assert.equal(combinarComRascunho('', 'Modelo', null), 'Modelo')
  assert.equal(combinarComRascunho('Modelo A', 'Modelo B', 'Modelo A'), 'Modelo B')
  assert.equal(combinarComRascunho('Bom dia.', 'Modelo B', 'Modelo A'), 'Bom dia. Modelo B')
})
