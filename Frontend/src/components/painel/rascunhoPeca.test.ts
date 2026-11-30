import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  apagarRascunho, arquivoDoDataUrl, chaveDoRascunho, gravarRascunho, lerRascunho, quandoFoiSalvo,
  type Armazenamento, type RascunhoPeca,
} from './rascunhoPeca'

function memoria(limiteCaracteres = Infinity): Armazenamento & { itens: Map<string, string> } {
  const itens = new Map<string, string>()
  return {
    itens,
    getItem: (chave) => itens.get(chave) ?? null,
    setItem: (chave, valor) => {
      if (valor.length > limiteCaracteres) throw new DOMException('cota excedida', 'QuotaExceededError')
      itens.set(chave, valor)
    },
    removeItem: (chave) => { itens.delete(chave) },
  }
}

const FOTO_LOCAL = { id: 'nova', nome: 'nova.webp', url: `data:image/webp;base64,${'A'.repeat(4000)}` }
const FOTO_SALVA = { id: 'antiga', nome: 'capa.jpg', url: '/api/v1/arquivos/pecas/0b1c.jpg' }

function rascunho(extra: Partial<RascunhoPeca> = {}): RascunhoPeca {
  return {
    versao: 1,
    salvoEm: '2026-11-30T17:20:00.000Z',
    campos: {
      nome: 'Leão', tecnica: 'Cerâmica & Barro', tipo: 'Esculturas', categoria: 'Decoração', territorio: 'Tracunhaém',
      historia: 'Feito à mão', materiais: 'Barro', altura: '20', largura: '', profundidade: '', peso: '850',
      prazo: '15', preco: 'R$ 100,00', desconto: '', disponibilidade: 'encomenda',
    },
    fotos: [FOTO_SALVA, FOTO_LOCAL],
    fotosOmitidas: false,
    ...extra,
  }
}

test('separa o rascunho por usuário e por peça', () => {
  assert.equal(chaveDoRascunho('u1'), 'balaio:rascunho-peca:u1:nova')
  assert.equal(chaveDoRascunho('u1', 'leao'), 'balaio:rascunho-peca:u1:peca:leao')
  assert.notEqual(chaveDoRascunho('u1', 'leao'), chaveDoRascunho('u2', 'leao'))
})

test('grava e lê o rascunho completo, com as fotos comprimidas', () => {
  const armazenamento = memoria()
  assert.equal(gravarRascunho(armazenamento, 'chave', rascunho()), 'completo')
  assert.deepEqual(lerRascunho(armazenamento, 'chave'), rascunho())
})

test('quando as fotos não cabem, guarda o resto do formulário e avisa que faltaram fotos', () => {
  const armazenamento = memoria(3000)
  assert.equal(gravarRascunho(armazenamento, 'chave', rascunho()), 'sem-fotos-novas')
  const lido = lerRascunho(armazenamento, 'chave')
  assert.deepEqual(lido?.fotos, [FOTO_SALVA])
  assert.equal(lido?.fotosOmitidas, true)
  assert.equal(lido?.campos.nome, 'Leão')
})

test('respeita o limite próprio de tamanho antes mesmo da cota do navegador', () => {
  const armazenamento = memoria()
  assert.equal(gravarRascunho(armazenamento, 'chave', rascunho(), 2000), 'sem-fotos-novas')
  assert.equal(gravarRascunho(memoria(10), 'chave', rascunho()), 'falhou')
  assert.equal(gravarRascunho(null, 'chave', rascunho()), 'falhou')
})

test('ignora rascunho corrompido, de outra versão ou indisponível', () => {
  const armazenamento = memoria()
  armazenamento.setItem('quebrado', '{nao é json')
  armazenamento.setItem('antigo', JSON.stringify({ ...rascunho(), versao: 0 }))
  armazenamento.setItem('incompleto', JSON.stringify({ ...rascunho(), campos: { nome: 'x' } }))
  assert.equal(lerRascunho(armazenamento, 'quebrado'), null)
  assert.equal(lerRascunho(armazenamento, 'antigo'), null)
  assert.equal(lerRascunho(armazenamento, 'incompleto'), null)
  assert.equal(lerRascunho(armazenamento, 'inexistente'), null)
  const bloqueado: Armazenamento = { getItem: () => { throw new Error('bloqueado') }, setItem: () => {}, removeItem: () => { throw new Error('bloqueado') } }
  assert.equal(lerRascunho(bloqueado, 'chave'), null)
  assert.doesNotThrow(() => apagarRascunho(bloqueado, 'chave'))
})

test('apaga o rascunho depois de salvar', () => {
  const armazenamento = memoria()
  gravarRascunho(armazenamento, 'chave', rascunho())
  apagarRascunho(armazenamento, 'chave')
  assert.equal(lerRascunho(armazenamento, 'chave'), null)
})

test('mostra a data e a hora em que o rascunho foi salvo', () => {
  assert.equal(quandoFoiSalvo('2026-11-30T17:20:00.000Z', 'America/Recife'), '30/11 às 14:20')
})

test('reconstrói a foto comprimida guardada no aparelho', () => {
  const arquivo = arquivoDoDataUrl('data:image/png;base64,iVBORw0KGgo=', 'foto.png')
  assert.equal(arquivo?.type, 'image/png')
  assert.equal(arquivo?.name, 'foto.png')
  assert.equal(arquivo?.size, 8)
  assert.equal(arquivoDoDataUrl('data:text/html;base64,PGI+', 'x.html'), null)
  assert.equal(arquivoDoDataUrl('/api/v1/arquivos/pecas/a.jpg', 'a.jpg'), null)
})
