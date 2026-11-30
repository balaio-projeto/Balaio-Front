import Link from 'next/link'
import type { Metadata } from 'next'
import Pagina from '@/components/layout/Pagina'
import { Migalhas } from '@/components/ui/Basicos'
import ListaFavoritos from '@/components/produto/ListaFavoritos'
import ListaVideosSalvos from '@/components/produto/ListaVideosSalvos'

const ABAS: Record<'pecas' | 'videos', { titulo: string; subtitulo?: string; href: string }> = {
  pecas: {
    titulo: 'Peças',
    subtitulo: 'Peças únicas saem do catálogo assim que são vendidas.',
    href: '/favorites',
  },
  videos: {
    titulo: 'Vídeos',
    href: '/favorites?aba=videos',
  },
}

type Aba = keyof typeof ABAS

export const metadata: Metadata = { title: 'Favoritos' }

export default async function Favoritos({ searchParams }: { searchParams: Promise<{ aba?: string | string[] }> }) {
  const { aba: abaPedida } = await searchParams
  const aba: Aba = abaPedida === 'videos' ? 'videos' : 'pecas'
  const atual = ABAS[aba]

  return (
    <Pagina>
      <Migalhas trilha={[{ texto: 'Início', href: '/' }, { texto: 'Favoritos' }]} />

      <h1 className="titulo-pagina">Favoritos</h1>
      {atual.subtitulo && <p className="subtitulo-pagina">{atual.subtitulo}</p>}

      <nav className="painel-abas" aria-label="Tipo de favorito">
        {(Object.keys(ABAS) as Aba[]).map((chave) => (
          <Link
            key={chave}
            href={ABAS[chave].href}
            className={`painel-aba${chave === aba ? ' painel-aba-ativa' : ''}`}
            aria-current={chave === aba ? 'page' : undefined}
          >
            {ABAS[chave].titulo}
          </Link>
        ))}
      </nav>

      {aba === 'videos' ? <ListaVideosSalvos /> : <ListaFavoritos />}
    </Pagina>
  )
}
