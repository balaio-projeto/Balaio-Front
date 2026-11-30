import Link from 'next/link'
import { Suspense } from 'react'
import Pagina from '@/components/layout/Pagina'
import BuscaCabecalho from '@/components/layout/BuscaCabecalho'
import { carregarSugestoesDeBusca } from '@/components/layout/sugestoesBusca'
import { linksRapidos } from '@/constants/departamentos'
import { IconeBusca, IconeSetaDireita } from '@/components/ui/Icones'

const ATALHOS = [
  ...linksRapidos.filter((atalho) => ['Ofertas', 'Peças únicas', 'Sob encomenda', 'Feiras e eventos'].includes(atalho.texto)),
  { texto: 'Central de ajuda', href: '/help' },
]

const TRAMA_DO_BALAIO = Array.from({ length: 10 }, (_, linha) =>
  Array.from({ length: 17 }, (_, coluna) => ({
    x: 44 + coluna * 16 + (linha % 2) * 8,
    y: 148 + linha * 14,
    frente: (linha + coluna) % 2 === 0,
  })),
).flat()

function BalaioVazio() {
  return (
    <svg viewBox="0 0 360 320" className="balaio-404" aria-hidden focusable="false">
      <defs>
        <clipPath id="corpo-balaio-404">
          <path d="M62 150 Q180 176 298 150 L268 268 Q180 292 92 268 Z" />
        </clipPath>
        <linearGradient id="sombra-balaio-404" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#000" stopOpacity="0.22" />
          <stop offset="45%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.28" />
        </linearGradient>
      </defs>

      <ellipse className="balaio-404-chao" cx="180" cy="286" rx="132" ry="14" />

      <g className="balaio-404-fibras">
        <path className="fibra fibra-1" d="M118 92 q22 -26 50 -10 t46 -8" />
        <path className="fibra fibra-2" d="M206 58 q18 -18 40 -6" />
        <path className="fibra fibra-3" d="M96 52 q14 10 32 2" />
        <path className="fibra fibra-4" d="M250 104 q16 -14 34 -4" />
      </g>

      <ellipse className="balaio-404-boca" cx="180" cy="150" rx="118" ry="26" />

      <g clipPath="url(#corpo-balaio-404)">
        <rect className="balaio-404-base" x="50" y="140" width="260" height="160" />
        {TRAMA_DO_BALAIO.map(({ x, y, frente }) => (
          <rect
            key={`${x}-${y}`}
            className={frente ? 'balaio-404-trama-frente' : 'balaio-404-trama-fundo'}
            x={x}
            y={y}
            width="15"
            height="12"
            rx="5"
          />
        ))}
        <rect x="50" y="140" width="260" height="160" fill="url(#sombra-balaio-404)" />
      </g>

      <ellipse className="balaio-404-borda" cx="180" cy="150" rx="120" ry="27" />
      <ellipse className="balaio-404-borda-fina" cx="180" cy="150" rx="112" ry="22" />
    </svg>
  )
}

export default function NaoEncontrada() {
  return (
    <Pagina>
      <title>Página não encontrada | Balaio</title>
      <section className="tela-404" aria-labelledby="titulo-404">
        <div className="tela-404-conteudo">
          <div className="tela-404-texto">
            <p className="tela-404-selo">Erro 404</p>
            <h1 id="titulo-404" className="tela-404-titulo">
              Página não encontrada
            </h1>
            <p className="tela-404-descricao">
              O endereço pode ter sido digitado incorretamente ou o conteúdo foi removido. Peças únicas também saem
              do catálogo quando são vendidas.
            </p>

            <div className="tela-404-busca">
              <p className="tela-404-rotulo">Procure uma peça, técnica ou artesão</p>
              <Suspense fallback={null}>
                <BuscaCabecalho idCampo="busca-404" sugestoes={carregarSugestoesDeBusca()} />
              </Suspense>
            </div>

            <div className="tela-404-acoes">
              <Link href="/" className="botao botao-primario">
                Voltar ao início
                <IconeSetaDireita />
              </Link>
              <Link href="/search" className="botao botao-secundario">
                <IconeBusca />
                Ver todo o catálogo
              </Link>
            </div>

            <nav className="tela-404-atalhos" aria-label="Atalhos do catálogo">
              <p className="tela-404-rotulo">Ou explore</p>
              <ul>
                {ATALHOS.map((atalho) => (
                  <li key={atalho.href}>
                    <Link href={atalho.href} className="chip-categoria">
                      {atalho.texto}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <div className="tela-404-arte">
            <span className="tela-404-numero" aria-hidden>
              404
            </span>
            <BalaioVazio />
          </div>
        </div>
      </section>
    </Pagina>
  )
}
