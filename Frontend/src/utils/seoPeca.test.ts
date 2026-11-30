import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Peca } from '@/types/dominio'
import { descricaoDaPeca, imagensDaPeca, jsonLdDaPeca, jsonLdSeguro, tituloDaPeca, urlDoSite } from './seoPeca'

const BASE = new URL('https://balaio.example')
const ARTESAO = { slug: 'severina', nome: 'Severina Ramos', atelie: 'Ateliê Barro Vivo' }

function peca(extra: Partial<Peca> = {}): Peca {
  return {
    slug: 'leao-imperial', nome: 'Leão Imperial', artesao: 'severina', territorio: 'Tracunhaém',
    tecnica: 'Cerâmica & Barro', categoria: 'Decoração & Arte', tipo: 'Esculturas & Bonecos' as Peca['tipo'],
    preco: 1250, desconto: 10, disponibilidade: 'disponivel', historia: ['Cada linha da juba é esculpida à mão.'],
    imagem: '/api/v1/arquivos/pecas/capa.webp',
    fotos: [
      { id: 'b', nome: 'lado', url: '/api/v1/arquivos/pecas/lado.webp', ordem: 1 },
      { id: 'a', nome: 'capa', url: '/api/v1/arquivos/pecas/capa.webp', ordem: 0 },
    ],
    ...extra,
  }
}

test('usa a URL pública do site e cai num endereço seguro quando ela falta ou é inválida', () => {
  assert.equal(urlDoSite('https://balaio.example/qualquer/caminho').toString(), 'https://balaio.example/')
  assert.equal(urlDoSite('').toString(), 'http://localhost:4321/')
  assert.equal(urlDoSite('javascript:alert(1)').toString(), 'http://localhost:4321/')
  assert.equal(urlDoSite('não é url').toString(), 'http://localhost:4321/')
})

test('monta título, descrição curta e imagens absolutas na ordem das fotos', () => {
  assert.equal(tituloDaPeca(peca(), ARTESAO), 'Leão Imperial por Severina Ramos | Balaio')
  assert.equal(tituloDaPeca(peca(), null), 'Leão Imperial por severina | Balaio')
  assert.equal(descricaoDaPeca(peca(), ARTESAO), 'Cada linha da juba é esculpida à mão.')
  const longa = descricaoDaPeca(peca({ historia: ['palavra '.repeat(60)] }), ARTESAO)
  assert.ok(longa.length <= 160 && longa.endsWith('…'))
  assert.match(descricaoDaPeca(peca({ historia: [] }), ARTESAO), /Cerâmica & Barro feita à mão por Severina Ramos/)
  assert.deepEqual(imagensDaPeca(peca(), BASE), [
    'https://balaio.example/api/v1/arquivos/pecas/capa.webp',
    'https://balaio.example/api/v1/arquivos/pecas/lado.webp',
  ])
  assert.deepEqual(imagensDaPeca(peca({ fotos: [], imagem: '/fotos/ImagemBase.webp' }), BASE), [])
})

test('gera JSON-LD de produto com oferta em reais, vendedor e disponibilidade', () => {
  const dados = jsonLdDaPeca(peca({ disponibilidade: 'encomenda', materiais: ['Barro', 'Pigmento'] }), ARTESAO, BASE)
  assert.equal(dados['@type'], 'Product')
  assert.equal(dados.material, 'Barro, Pigmento')
  assert.deepEqual(dados.offers, {
    '@type': 'Offer',
    url: 'https://balaio.example/pieces/leao-imperial',
    priceCurrency: 'BRL',
    price: '1125.00',
    availability: 'https://schema.org/MadeToOrder',
    seller: { '@type': 'Organization', name: 'Ateliê Barro Vivo', url: 'https://balaio.example/artisans/severina' },
  })
  assert.equal(dados.aggregateRating, undefined)
})

test('só inclui a nota média quando há avaliações', () => {
  assert.deepEqual(jsonLdDaPeca(peca({ avaliacao: 4.75, totalAvaliacoes: 8 }), ARTESAO, BASE).aggregateRating, {
    '@type': 'AggregateRating', ratingValue: 4.8, reviewCount: 8, bestRating: 5, worstRating: 1,
  })
  assert.equal(jsonLdDaPeca(peca({ avaliacao: 4.5, totalAvaliacoes: 0 }), ARTESAO, BASE).aggregateRating, undefined)
  const vendida = jsonLdDaPeca(peca({ vendidaEmPedido: 'p1' }), ARTESAO, BASE).offers as { availability: string }
  assert.equal(vendida.availability, 'https://schema.org/SoldOut')
})

test('escapa tags para o JSON-LD não fechar o script da página', () => {
  const texto = jsonLdSeguro({ name: '</script><script>alert(1)</script> & cia' })
  assert.ok(!texto.includes('<') && !texto.includes('>'))
  assert.deepEqual(JSON.parse(texto), { name: '</script><script>alert(1)</script> & cia' })
})
