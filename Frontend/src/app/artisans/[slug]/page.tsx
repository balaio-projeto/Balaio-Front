import Link from 'next/link'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Pagina from '@/components/layout/Pagina'
import CartaoPeca from '@/components/produto/CartaoPeca'
import BotaoCompartilhar from '@/components/produto/BotaoCompartilhar'
import EstadoErro from '@/components/feedback/EstadoErro'
import { Migalhas, Retrato } from '@/components/ui/Basicos'
import ListaEscalonada from '@/components/ui/ListaEscalonada'
import EstadoVazio from '@/components/feedback/EstadoVazio'
import DistribuicaoNotas from '@/components/vitrine/DistribuicaoNotas'
import { IconeConversa, IconeMapa, IconePacote, IconeSelo } from '@/components/ui/Icones'
import { obterArtesao } from '@/services/api/artesaos.servico'
import { pecasPorArtesao } from '@/services/api/pecas.servico'
import { obterReputacao } from '@/services/api/avaliacoes.servico'
import { falhouAoCarregar } from '@/services/api/tipos'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const { dados: artesao, erro } = await obterArtesao(slug)
  if (falhouAoCarregar(erro)) return { title: 'Erro ao carregar o artesão' }
  if (!artesao) return { title: 'Artesão não encontrado' }
  const descricao = artesao.historia.trim() || `Conheça ${artesao.nome}, seu trabalho em ${artesao.tecnica} e suas peças no Balaio.`
  return {
    title: artesao.atelie ? `${artesao.nome}, ${artesao.atelie}` : artesao.nome,
    description: descricao,
    openGraph: { title: artesao.atelie ? `${artesao.nome}, ${artesao.atelie}` : artesao.nome, description: descricao },
  }
}

export default async function PerfilArtesao({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const { dados: artesao, erro } = await obterArtesao(slug)
  if (falhouAoCarregar(erro)) throw new Error(erro.mensagem)
  if (!artesao) notFound()

  const [{ dados: pecasArtesao, erro: erroPecas }, { dados: reputacao }] = await Promise.all([
    pecasPorArtesao(artesao.slug),
    obterReputacao(artesao.slug),
  ])
  const media = reputacao?.media ?? artesao.avaliacaoMedia
  const totalAvaliacoes = reputacao?.total
  const pecas = (pecasArtesao ?? []).filter((peca) => !peca.inativadoEm && (!peca.situacao || peca.situacao === 'publicada'))

  return (
    <Pagina>
      <Migalhas
        trilha={[{ texto: 'Início', href: '/' }, { texto: 'Artesãos', href: '/search' }, { texto: artesao.nome }]}
      />

      <header className="capa-artesao capa-loja">
        <Retrato imagem={artesao.imagem} grande />
        <div className="encolhivel" style={{ flex: '1 1 260px' }}>
          <div className="linha-flex">
            <h1>{artesao.atelie}</h1>
            {artesao.selo && (
              <span className="selo selo-encomenda">
                <IconeSelo tamanho={13} />
                Artesão verificado
              </span>
            )}
          </div>
          <p style={{ opacity: 0.9, marginTop: 6 }}>
            {[artesao.nome, artesao.territorio, artesao.tecnica].filter(Boolean).join(' · ')}
          </p>
        </div>
        <div className="acoes-linha">
          {pecas[0] && (
            <Link href={`/pieces/${pecas[0].slug}#nova-pergunta`} className="botao botao-primario">
              <IconeConversa />
              Perguntar sobre uma peça
            </Link>
          )}
          <BotaoCompartilhar
            titulo={`${artesao.atelie} · ${artesao.nome}`}
            detalhe="Artesanato de Pernambuco no Balaio"
            caminho={`/artisans/${encodeURIComponent(artesao.slug)}`}
            rotuloAcessivel={`Compartilhar o perfil de ${artesao.nome}`}
          />
        </div>
      </header>

      <ul className="metricas-loja">
        <li>
          <strong>{pecas.length}</strong>
          {pecas.length === 1 ? 'peça à venda' : 'peças à venda'}
        </li>
        <li>
          <strong>{media != null && media > 0 ? `★ ${media.toFixed(1)}` : '—'}</strong>
          {media != null && media > 0
            ? totalAvaliacoes ? `média de ${totalAvaliacoes} ${totalAvaliacoes === 1 ? 'avaliação' : 'avaliações'}` : 'avaliação média'
            : 'ainda sem avaliações'}
        </li>
        {artesao.obrasComercializadas != null && (
          <li>
            <strong>{artesao.obrasComercializadas}</strong>
            {artesao.obrasComercializadas === 1 ? 'peça vendida' : 'peças vendidas'}
          </li>
        )}
      </ul>

      <div className="duas-colunas secao">
        <section>
          <h2 className="secao-titulo">Nossa história</h2>
          <p className="texto-suave abaixo-4">{artesao.historia || 'O artesão ainda não publicou a história do ateliê.'}</p>

          {artesao.selo && (
            <p className="aviso">
              <IconeSelo />
              <span>
                <strong>Artesão verificado.</strong> A curadoria do Balaio confirmou, com a associação do território, a
                origem e a autoria do trabalho deste ateliê.
              </span>
            </p>
          )}
        </section>

        <section>
          <h2 className="secao-titulo">Sobre o ateliê</h2>
          <div className="cartao">
            <p className="campo-rotulo linha-flex abaixo-3" style={{ gap: 8 }}>
              <IconeMapa tamanho={16} />
              Território de origem
            </p>
            <div className="mapa-territorio">{artesao.territorio}</div>
          </div>
        </section>
      </div>

      {reputacao && reputacao.total > 0 && <DistribuicaoNotas reputacao={reputacao} />}

      <section className="secao">
        <h2 className="secao-titulo">Peças do ateliê</h2>
        {erroPecas ? <EstadoErro mensagem={erroPecas.mensagem} /> : pecas.length ? (
          <ListaEscalonada className="grade-pecas">
            {pecas.map((p) => <CartaoPeca key={p.slug} peca={p} />)}
          </ListaEscalonada>
        ) : (
          <EstadoVazio
            icone={<IconePacote tamanho={34} />}
            titulo="Nenhuma peça à venda no momento"
            descricao="Este ateliê ainda não tem peças publicadas. Enquanto isso, conheça o trabalho de outros artesãos de Pernambuco."
            acao={<Link href="/search" className="botao botao-primario">Ver catálogo de peças</Link>}
          />
        )}
      </section>

    </Pagina>
  )
}
