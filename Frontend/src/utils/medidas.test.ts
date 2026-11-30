import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  materiaisDoTexto, medidasDosCampos, numeroDoCampo, textoDasMedidas, textoDoNumero, textoDoPeso,
  validarMateriais, validarMedidaCm, validarPesoGramas,
} from './medidas'

test('lê números com vírgula ou ponto e trata campo vazio como não informado', () => {
  assert.equal(numeroDoCampo(''), null)
  assert.equal(numeroDoCampo('  '), null)
  assert.equal(numeroDoCampo('12,5'), 12.5)
  assert.equal(numeroDoCampo('12.5'), 12.5)
  assert.ok(Number.isNaN(numeroDoCampo('doze')))
  assert.ok(Number.isNaN(numeroDoCampo('-3')))
})

test('valida medidas em centímetros dentro da faixa e com até duas casas', () => {
  assert.equal(validarMedidaCm('', 'a altura'), null)
  assert.equal(validarMedidaCm('20', 'a altura'), null)
  assert.equal(validarMedidaCm('0,1', 'a altura'), null)
  assert.equal(validarMedidaCm('500', 'a altura'), null)
  assert.match(validarMedidaCm('0', 'a altura')!, /altura/)
  assert.match(validarMedidaCm('500,5', 'a largura')!, /largura/)
  assert.ok(validarMedidaCm('10,555', 'a altura'))
  assert.ok(validarMedidaCm('abc', 'a altura'))
})

test('valida peso inteiro em gramas e aceita ponto de milhar', () => {
  assert.equal(validarPesoGramas(''), null)
  assert.equal(validarPesoGramas('850'), null)
  assert.equal(validarPesoGramas('1.200'), null)
  assert.ok(validarPesoGramas('0'))
  assert.ok(validarPesoGramas('12,5'))
  assert.ok(validarPesoGramas('100001'))
})

test('converte os campos do formulário em medidas, com nulo no que ficou vazio', () => {
  assert.deepEqual(medidasDosCampos({ altura: '20', largura: '15,5', profundidade: '', peso: '1.200' }), {
    alturaCm: 20, larguraCm: 15.5, profundidadeCm: null, pesoGramas: 1200,
  })
  assert.equal(textoDoNumero(15.5), '15,5')
  assert.equal(textoDoNumero(null), '')
})

test('separa materiais por vírgula, sem repetir e sem itens vazios', () => {
  assert.deepEqual(materiaisDoTexto('Barro cozido, pintura com pigmento natural'), ['Barro cozido', 'pintura com pigmento natural'])
  assert.deepEqual(materiaisDoTexto(' Barro ;  barro,,Madeira\nCouro '), ['Barro', 'Madeira', 'Couro'])
  assert.deepEqual(materiaisDoTexto('   '), [])
  assert.equal(validarMateriais('Barro, Madeira'), null)
  assert.ok(validarMateriais('a'.repeat(121)))
})

test('monta o texto das medidas e do peso só com o que foi preenchido', () => {
  assert.equal(
    textoDasMedidas({ alturaCm: 20, larguraCm: 15, profundidadeCm: 10, pesoGramas: null }),
    '20 × 15 × 10 cm (altura × largura × profundidade)',
  )
  assert.equal(textoDasMedidas({ alturaCm: 12.5, larguraCm: null, profundidadeCm: null, pesoGramas: 850 }), '12,5 cm (altura)')
  assert.equal(textoDasMedidas({ alturaCm: null, larguraCm: null, profundidadeCm: null, pesoGramas: 850 }), null)
  assert.equal(textoDasMedidas(null), null)
  assert.equal(textoDoPeso(850), '850 g')
  assert.equal(textoDoPeso(1250), '1,25 kg')
  assert.equal(textoDoPeso(null), null)
})
