import Link from 'next/link'
import type { Metadata } from 'next'
import { Suspense } from 'react'
import BuscaCabecalho from '@/components/layout/BuscaCabecalho'
import { carregarSugestoesDeBusca } from '@/components/layout/sugestoesBusca'
import Pagina from '@/components/layout/Pagina'
import CartaoPeca from '@/components/produto/CartaoPeca'
import ChipsFiltrosAtivos from '@/components/produto/ChipsFiltrosAtivos'
import FiltrosListagem from '@/components/produto/FiltrosListagem'
import OrdenarListagem from '@/components/produto/OrdenarListagem'
import PaginacaoListagem from '@/components/produto/PaginacaoListagem'
import { Migalhas } from '@/components/ui/Basicos'
import EstadoVazio from '@/components/feedback/EstadoVazio'
import EstadoErro from '@/components/feedback/EstadoErro'
import { IconeBusca } from '@/components/ui/Icones'
import Prateleira from '@/components/ui/Prateleira'
import CartaoArtesao from '@/components/vitrine/CartaoArtesao'
import { rotuloDisponibilidade } from '@/constants/rotulos'
import {
  filtrosAtivos,
  hrefListagem,
  lerFiltros,
  referenciasParaFiltros,
  rotuloFaixaDePreco,
  type FiltrosListagem as Filtros,
} from '@/utils/filtrosUrl'
import { listarArtesaos } from '@/services/api/artesaos.servico'
import { listarPecas } from '@/services/api/pecas.servico'
import { obterReferencias } from '@/services/api/referencias.servico'
import type { Artesao } from '@/types/dominio'
import { casaComBusca, estadoDaBusca } from '@/utils/busca'

const POR_PAGINA = 12
const LIMITE_ATELIES = 8
const TITULO_CATALOGO = 'Todas as peças'

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

function tituloDaListagem(filtros: Filtros): string {
  if (filtros.q) return `Resultados para “${filtros.q}”`
  if (filtros.tipo) return filtros.tipo
  if (filtros.desconto) return 'Ofertas'
  if (filtros.disponibilidade) return rotuloDisponibilidade[filtros.disponibilidade]
  return filtros.tecnica ?? filtros.categoria ?? filtros.territorio ?? rotuloFaixaDePreco(filtros) ?? TITULO_CATALOGO
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const [parametros, respostaReferencias] = await Promise.all([searchParams, obterReferencias()])
  const filtros = lerFiltros(parametros, referenciasParaFiltros(respostaReferencias))
  const titulo = tituloDaListagem(filtros)
  return {
    title: titulo === TITULO_CATALOGO ? 'Catálogo de peças' : titulo,
    description: 'Encontre peças de artesanato de Pernambuco por tipo, técnica, território ou artesão.',
  }
}

async function ateliesDaBusca(filtros: Filtros): Promise<Artesao[]> {
  const termo = filtros.q
  if (!termo || filtros.pagina > 1) return []
  const { dados } = await listarArtesaos()
  return (dados ?? [])
    .filter((artesao) => casaComBusca([artesao.nome, artesao.atelie, artesao.territorio, artesao.tecnica], termo))
    .slice(0, LIMITE_ATELIES)
}

export default async function Busca({ searchParams }: Props) {
  const [parametros, respostaReferencias] = await Promise.all([searchParams, obterReferencias()])
  const referencias = referenciasParaFiltros(respostaReferencias)
  const filtros = lerFiltros(parametros, referencias)
  const [{ dados, erro, paginacao }, atelies] = await Promise.all([
    listarPecas({ ...filtros, tamanho: POR_PAGINA }),
    ateliesDaBusca(filtros),
  ])
  const resultados = dados ?? []
  const total = paginacao?.total ?? resultados.length
  const titulo = tituloDaListagem(filtros)
  const temFiltro = filtrosAtivos(filtros).some((filtro) => filtro.chave !== 'q')
  const inicio = paginacao ? (paginacao.pagina - 1) * paginacao.tamanho + 1 : 1

  return (
    <Pagina>
      <Migalhas
        trilha={[
          { texto: 'Início', href: '/' },
          { texto: 'Catálogo', href: '/search' },
          ...(titulo !== TITULO_CATALOGO ? [{ texto: titulo }] : []),
        ]}
      />

      <div className="busca-pagina">
        <Suspense fallback={null}>
          <BuscaCabecalho
            idCampo="busca-pagina"
            sugestoes={carregarSugestoesDeBusca()}
            focarAoAbrir={parametros.buscar === '1'}
          />
        </Suspense>
      </div>

      <h1 className="titulo-pagina">{titulo}</h1>
      <p className="subtitulo-pagina">
        Filtre por tipo, técnica, território ou artesão, ou busque pelo nome da peça.
      </p>

      {atelies.length > 0 && (
        <Prateleira titulo="Artesãos" subtitulo={`Artesãos e ateliês relacionados a “${filtros.q}”`} variante="cartoes">
          {atelies.map((artesao) => (
            <CartaoArtesao key={artesao.slug} artesao={artesao} />
          ))}
        </Prateleira>
      )}

      {estadoDaBusca(dados, erro) === 'erro' && erro ? (
        <EstadoErro mensagem={erro.mensagem} />
      ) : (
        <div className="catalogo secao">
          <FiltrosListagem filtros={filtros} total={total} referencias={referencias} />

          <div className="catalogo-conteudo">
            <div className="catalogo-topo" role="status">
              <p>
                {total === 0 ? (
                  <strong>Nenhuma peça encontrada</strong>
                ) : (
                  <>
                    Exibindo{' '}
                    <strong>
                      {inicio}–{inicio + resultados.length - 1} de {total} {total === 1 ? 'peça' : 'peças'}
                    </strong>
                  </>
                )}
              </p>
              <OrdenarListagem filtros={filtros} />
            </div>

            <ChipsFiltrosAtivos filtros={filtros} />

            {resultados.length === 0 ? (
              <EstadoVazio
                icone={<IconeBusca tamanho={34} />}
                titulo={temFiltro ? 'Nenhuma peça corresponde aos filtros selecionados' : 'Nenhuma peça encontrada para essa busca'}
                descricao={
                  temFiltro
                    ? 'Remova um ou mais filtros para ver mais resultados.'
                    : 'Verifique a grafia ou busque por uma técnica, um território ou o nome do artesão.'
                }
                acao={
                  temFiltro ? (
                    <Link href={hrefListagem({ q: filtros.q })} className="botao botao-primario">
                      Limpar filtros
                    </Link>
                  ) : (
                    <div className="acoes-linha" style={{ justifyContent: 'center' }}>
                      {referencias.tecnicas.slice(0, 3).map((tecnica) => (
                        <Link key={tecnica} href={hrefListagem({ tecnica })} className="botao botao-secundario">
                          {tecnica}
                        </Link>
                      ))}
                    </div>
                  )
                }
              />
            ) : (
              <>
                <div className="grade-pecas escalonado">
                  {resultados.map((peca) => (
                    <CartaoPeca key={peca.slug} peca={peca} />
                  ))}
                </div>
                {paginacao && <PaginacaoListagem filtros={filtros} paginacao={paginacao} />}
              </>
            )}
          </div>
        </div>
      )}
    </Pagina>
  )
}
