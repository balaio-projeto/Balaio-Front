import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  ehDiaUtil, feriadosNacionaisFixos, hojeNoFuso, janelaDeEntrega, prazoDoFrete, previsaoDeEntrega,
  previsaoDePostagem, somarDiasUteis, textoDaJanela,
} from './entrega'

const SEGUNDA_30_NOV = { ano: 2026, mes: 11, dia: 30 }
const SEXTA_4_DEZ = { ano: 2026, mes: 12, dia: 4 }

test('reconhece fins de semana e feriados como dias não úteis', () => {
  const feriados = feriadosNacionaisFixos([2026])
  assert.equal(ehDiaUtil(SEGUNDA_30_NOV), true)
  assert.equal(ehDiaUtil({ ano: 2026, mes: 12, dia: 5 }), false)
  assert.equal(ehDiaUtil({ ano: 2026, mes: 12, dia: 6 }), false)
  assert.equal(ehDiaUtil({ ano: 2026, mes: 12, dia: 25 }, feriados), false)
  assert.equal(ehDiaUtil({ ano: 2026, mes: 12, dia: 25 }), true)
})

test('soma dias úteis pulando fim de semana, feriado e virada de ano', () => {
  const feriados = feriadosNacionaisFixos([2026, 2027])
  assert.deepEqual(somarDiasUteis(SEXTA_4_DEZ, 1), { ano: 2026, mes: 12, dia: 7 })
  assert.deepEqual(somarDiasUteis(SEXTA_4_DEZ, 0), SEXTA_4_DEZ)
  assert.deepEqual(somarDiasUteis({ ano: 2026, mes: 12, dia: 24 }, 1, feriados), { ano: 2026, mes: 12, dia: 28 })
  assert.deepEqual(somarDiasUteis({ ano: 2026, mes: 11, dia: 19 }, 1, feriados), { ano: 2026, mes: 11, dia: 23 })
  assert.deepEqual(somarDiasUteis({ ano: 2026, mes: 12, dia: 31 }, 1, feriados), { ano: 2027, mes: 1, dia: 4 })
  assert.deepEqual(somarDiasUteis(SEGUNDA_30_NOV, -3), SEGUNDA_30_NOV)
})

test('lê o prazo do frete pelos números ou, na falta deles, pelo texto', () => {
  assert.deepEqual(prazoDoFrete({ prazo: 'qualquer', prazoDiasMinimo: 3, prazoDiasMaximo: 5 }), { minimo: 3, maximo: 5 })
  assert.deepEqual(prazoDoFrete({ prazoDiasMaximo: 4 }), { minimo: 4, maximo: 4 })
  assert.deepEqual(prazoDoFrete({ prazo: '10 a 14 dias úteis' }), { minimo: 10, maximo: 14 })
  assert.deepEqual(prazoDoFrete({ prazo: '1 dia útil' }), { minimo: 1, maximo: 1 })
  assert.equal(prazoDoFrete({ prazo: 'A combinar com o artesão' }), null)
  assert.equal(prazoDoFrete({ prazoDiasMinimo: 5, prazoDiasMaximo: 2 }), null)
})

test('soma produção e frete em dias úteis para montar a janela de entrega', () => {
  const janela = janelaDeEntrega({ hoje: SEGUNDA_30_NOV, diasProducao: 5, prazoFrete: { minimo: 3, maximo: 5 } })
  assert.deepEqual(janela, { inicio: { ano: 2026, mes: 12, dia: 10 }, fim: { ano: 2026, mes: 12, dia: 14 } })
  assert.equal(textoDaJanela(janela), 'Chega entre 10/12 e 14/12')
})

test('mostra uma só data quando o prazo mínimo e o máximo coincidem', () => {
  const janela = janelaDeEntrega({ hoje: SEGUNDA_30_NOV, prazoFrete: { minimo: 2, maximo: 2 } })
  assert.equal(textoDaJanela(janela), 'Chega até 02/12')
})

test('considera os feriados nacionais por padrão e aceita uma lista própria', () => {
  const vespera = { ano: 2026, mes: 12, dia: 23 }
  assert.equal(textoDaJanela(janelaDeEntrega({ hoje: vespera, prazoFrete: { minimo: 2, maximo: 2 } })), 'Chega até 28/12')
  assert.equal(
    textoDaJanela(janelaDeEntrega({ hoje: vespera, prazoFrete: { minimo: 2, maximo: 2 }, feriados: new Set() })),
    'Chega até 25/12',
  )
})

test('monta a previsão a partir da opção de frete e devolve nulo quando o prazo é combinado', () => {
  assert.equal(previsaoDeEntrega({ prazo: '3 a 5 dias úteis' }, 5, SEGUNDA_30_NOV), 'Chega entre 10/12 e 14/12')
  assert.equal(previsaoDeEntrega({ prazo: 'A combinar', prazoDiasMinimo: null, prazoDiasMaximo: null }, 5, SEGUNDA_30_NOV), null)
  assert.equal(previsaoDePostagem(5, SEGUNDA_30_NOV), '07/12')
})

test('usa o dia civil do fuso de Recife, e não o do servidor', () => {
  assert.deepEqual(hojeNoFuso(new Date('2026-12-01T02:30:00Z')), SEGUNDA_30_NOV)
  assert.deepEqual(hojeNoFuso(new Date('2026-12-01T03:30:00Z')), { ano: 2026, mes: 12, dia: 1 })
})
