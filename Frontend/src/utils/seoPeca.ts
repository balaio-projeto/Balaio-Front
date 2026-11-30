import type { Artesao, Peca } from '@/types/dominio'
import { precoComDesconto } from './formato'
import { imagemReal } from './imagem'

export const URL_SITE_PADRAO = 'http://localhost:4321'
const LIMITE_DESCRICAO = 160

type ArtesaoDaPeca = Pick<Artesao, 'slug' | 'nome' | 'atelie'> | null | undefined

export function urlDoSite(valor: string | undefined = process.env.SITE_URL): URL {
  const candidato = valor?.trim()
  if (candidato) {
    try {
      const url = new URL(candidato)
      if (url.protocol === 'https:' || url.protocol === 'http:') return new URL(url.origin)
    } catch {
      return new URL(URL_SITE_PADRAO)
    }
  }
  return new URL(URL_SITE_PADRAO)
}

export function urlAbsoluta(caminho: string, base: URL): string {
  return new URL(caminho, base).toString()
}

export function caminhoDaPeca(slug: string): string {
  return `/pieces/${encodeURIComponent(slug)}`
}

export function imagensDaPeca(peca: Pick<Peca, 'imagem' | 'fotos'>, base: URL): string[] {
  const fotos = [...(peca.fotos ?? [])].sort((a, b) => a.ordem - b.ordem).map((foto) => foto.url)
  const candidatas = fotos.length ? fotos : [peca.imagem]
  const reais = candidatas.map((url) => imagemReal(url)).filter((url): url is string => Boolean(url))
  return [...new Set(reais.map((url) => urlAbsoluta(url, base)))]
}

function encurtar(texto: string, limite: number): string {
  const limpo = texto.replace(/\s+/g, ' ').trim()
  if (limpo.length <= limite) return limpo
  const corte = limpo.slice(0, limite - 1)
  const ultimoEspaco = corte.lastIndexOf(' ')
  return `${(ultimoEspaco > limite / 2 ? corte.slice(0, ultimoEspaco) : corte).replace(/[\s,.;:!?-]+$/, '')}…`
}

export function nomeDoArtesao(peca: Pick<Peca, 'artesao'>, artesao: ArtesaoDaPeca): string {
  return artesao?.nome?.trim() || peca.artesao
}

export function tituloDaPeca(peca: Pick<Peca, 'nome' | 'artesao'>, artesao: ArtesaoDaPeca): string {
  return `${peca.nome} por ${nomeDoArtesao(peca, artesao)} | Balaio`
}

export function descricaoDaPeca(
  peca: Pick<Peca, 'nome' | 'historia' | 'tecnica' | 'territorio' | 'artesao'>,
  artesao: ArtesaoDaPeca,
): string {
  const historia = peca.historia.find((paragrafo) => paragrafo.trim())
  if (historia) return encurtar(historia, LIMITE_DESCRICAO)
  return encurtar(
    `${peca.nome}: peça de ${peca.tecnica} feita à mão por ${nomeDoArtesao(peca, artesao)}, de ${peca.territorio}, Pernambuco.`,
    LIMITE_DESCRICAO,
  )
}

function disponibilidadeSchema(peca: Pick<Peca, 'disponibilidade' | 'inativadoEm' | 'vendidaEmPedido'>): string {
  if (peca.vendidaEmPedido) return 'https://schema.org/SoldOut'
  if (peca.inativadoEm) return 'https://schema.org/Discontinued'
  if (peca.disponibilidade === 'encomenda') return 'https://schema.org/MadeToOrder'
  return 'https://schema.org/InStock'
}

export function jsonLdDaPeca(peca: Peca, artesao: ArtesaoDaPeca, base: URL): Record<string, unknown> {
  const url = urlAbsoluta(caminhoDaPeca(peca.slug), base)
  const imagens = imagensDaPeca(peca, base)
  const vendedor = artesao
    ? { '@type': 'Organization', name: artesao.atelie?.trim() || artesao.nome, url: urlAbsoluta(`/artisans/${encodeURIComponent(artesao.slug)}`, base) }
    : { '@type': 'Organization', name: peca.artesao }
  const dados: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: peca.nome,
    description: descricaoDaPeca(peca, artesao),
    sku: peca.slug,
    url,
    category: peca.categoria,
    offers: {
      '@type': 'Offer',
      url,
      priceCurrency: 'BRL',
      price: precoComDesconto(peca).toFixed(2),
      availability: disponibilidadeSchema(peca),
      seller: vendedor,
    },
  }
  if (imagens.length) dados.image = imagens
  if (peca.materiais?.length) dados.material = peca.materiais.join(', ')
  if (peca.avaliacao && peca.avaliacao > 0 && peca.totalAvaliacoes && peca.totalAvaliacoes > 0) {
    dados.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: Number(peca.avaliacao.toFixed(1)),
      reviewCount: peca.totalAvaliacoes,
      bestRating: 5,
      worstRating: 1,
    }
  }
  return dados
}

export function jsonLdSeguro(dados: unknown): string {
  return JSON.stringify(dados).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026')
}
