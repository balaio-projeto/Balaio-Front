import assert from 'node:assert/strict'
import { afterEach, beforeEach, test } from 'node:test'
import {
  descricaoDaFaixa, descricaoDoAspecto, faixasDeCincoAUm, formatarDataAvaliacao, formatarMedia, percentualDaFaixa,
  rotuloAvaliacoes, unirAvaliacoes,
} from './formatoAvaliacoes'
import { listarAvaliacoesDaPeca, type AvaliacaoPublica } from '../../services/api/avaliacoes.servico'

const fetchOriginal = globalThis.fetch
const gatewayOriginal = process.env.API_GATEWAY_URL

beforeEach(() => { process.env.API_GATEWAY_URL = 'http://gateway.local/api/v1' })
afterEach(() => {
  globalThis.fetch = fetchOriginal
  if (gatewayOriginal === undefined) delete process.env.API_GATEWAY_URL
  else process.env.API_GATEWAY_URL = gatewayOriginal
})

function avaliacao(id: string): AvaliacaoPublica {
  return { id, nota: 5, comentario: null, aspectos: [], autor: 'Maria S.', criadaEm: '2026-11-14T12:00:00Z' }
}

test('rótulos de avaliação usam singular e plural corretos', () => {
  assert.equal(rotuloAvaliacoes(0), '0 avaliações')
  assert.equal(rotuloAvaliacoes(1), '1 avaliação')
  assert.equal(rotuloAvaliacoes(2), '2 avaliações')
  assert.equal(rotuloAvaliacoes(1234), '1.234 avaliações')
  assert.equal(descricaoDaFaixa({ estrelas: 5, quantidade: 12 }), '5 estrelas: 12 avaliações')
  assert.equal(descricaoDaFaixa({ estrelas: 1, quantidade: 1 }), '1 estrela: 1 avaliação')
  assert.equal(descricaoDoAspecto('Fiel às fotos', 8), 'Fiel às fotos: citado em 8 avaliações')
})

test('média usa vírgula e data sai por extenso no fuso de Recife', () => {
  assert.equal(formatarMedia(4.7), '4,7')
  assert.equal(formatarMedia(5), '5,0')
  assert.equal(formatarDataAvaliacao('2026-11-14T12:00:00Z'), '14 de novembro de 2026')
  assert.equal(formatarDataAvaliacao('2026-11-15T01:00:00Z'), '14 de novembro de 2026')
  assert.equal(formatarDataAvaliacao('data inválida'), null)
  assert.equal(formatarDataAvaliacao(null), null)
})

test('distribuição sempre vem de 5 a 1 estrela, completando faixas ausentes', () => {
  const faixas = faixasDeCincoAUm({
    media: 4, total: 3, aspectos: [],
    distribuicao: [{ estrelas: 1, quantidade: 1 }, { estrelas: 5, quantidade: 2 }],
  })
  assert.deepEqual(faixas.map((faixa) => [faixa.estrelas, faixa.quantidade]), [[5, 2], [4, 0], [3, 0], [2, 0], [1, 1]])
  assert.equal(percentualDaFaixa(2, 3), 67)
  assert.equal(percentualDaFaixa(0, 0), 0)
})

test('páginas seguintes não repetem avaliações já exibidas', () => {
  const unidas = unirAvaliacoes([avaliacao('a'), avaliacao('b')], [avaliacao('b'), avaliacao('c')])
  assert.deepEqual(unidas.map((item) => item.id), ['a', 'b', 'c'])
})

test('listagem pública de avaliações da peça pede a página e o tamanho certos', async () => {
  const destinos: string[] = []
  globalThis.fetch = async (entrada) => {
    destinos.push(String(entrada))
    return Response.json({ dados: { resumo: { media: null, total: 0, distribuicao: [], aspectos: [] }, avaliacoes: [], pagina: 0, tamanho: 5, temMais: false }, erro: null })
  }
  const primeira = await listarAvaliacoesDaPeca('vaso de barro')
  await listarAvaliacoesDaPeca('vaso de barro', 2)
  assert.equal(primeira.dados?.resumo.total, 0)
  assert.deepEqual(destinos, [
    'http://gateway.local/api/v1/pecas/vaso%20de%20barro/avaliacoes?tamanho=5',
    'http://gateway.local/api/v1/pecas/vaso%20de%20barro/avaliacoes?pagina=2&tamanho=5',
  ])
})
