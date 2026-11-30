import Link from 'next/link'
import Pagina from '@/components/layout/Pagina'
import CartaoVideo from '@/components/produto/CartaoVideo'
import EstadoErro from '@/components/feedback/EstadoErro'
import EstadoVazio from '@/components/feedback/EstadoVazio'
import { Migalhas } from '@/components/ui/Basicos'
import { IconePincel, IconePlay } from '@/components/ui/Icones'
import { listarVideosPublicados } from '@/services/api/videos.servico'
import { listarArtesaos } from '@/services/api/artesaos.servico'
import { listarPecas, obterPeca } from '@/services/api/pecas.servico'
import { lerSessao } from '@/services/sessao/servidor'
import type { Peca, Video } from '@/types/dominio'

export const metadata = {
  title: 'Vídeos',
  description: 'Vídeos curtos em que os artesãos de Pernambuco mostram o processo de produção de cada peça.',
}

const PECAS_BUSCADAS_POR_VEZ = 10

async function pecasQueFaltam(videos: Video[], conhecidas: Map<string, Peca>): Promise<Peca[]> {
  const faltantes = [...new Set(videos.flatMap((video) => video.peca && !conhecidas.has(video.peca) ? [video.peca] : []))]
  const encontradas: Peca[] = []
  for (let inicio = 0; inicio < faltantes.length; inicio += PECAS_BUSCADAS_POR_VEZ) {
    const lote = faltantes.slice(inicio, inicio + PECAS_BUSCADAS_POR_VEZ)
    const respostas = await Promise.all(lote.map((slug) => obterPeca(slug)))
    for (const resposta of respostas) if (resposta.dados) encontradas.push(resposta.dados)
  }
  return encontradas
}

export default async function Videos() {
  const [videos, artesaos, pecas, sessao] = await Promise.all([
    listarVideosPublicados(),
    listarArtesaos(),
    listarPecas(),
    lerSessao(),
  ])
  const podePublicar = sessao?.papel === 'artesao'
  const botaoPublicar = podePublicar && (
    <Link href="/dashboard/videos" className="botao botao-primario">
      <IconePincel />
      Publicar vídeo
    </Link>
  )
  const falhou = Boolean(videos.erro || artesaos.erro || pecas.erro || !videos.dados || !artesaos.dados || !pecas.dados)
  const listaVideos = videos.dados ?? []
  const mapaArtesaos = new Map((artesaos.dados ?? []).map((a) => [a.slug, a]))
  const mapaPecas = new Map((pecas.dados ?? []).map((p) => [p.slug, p]))
  if (!falhou) for (const peca of await pecasQueFaltam(listaVideos, mapaPecas)) mapaPecas.set(peca.slug, peca)
  const listaIncompleta = videos.cortadoPor !== null

  return (
    <Pagina>
      <Migalhas trilha={[{ texto: 'Início', href: '/' }, { texto: 'Vídeos' }]} />

      <h1 className="so-leitor">Vídeos dos artesãos</h1>

      {falhou ? (
        <EstadoErro mensagem={videos.erro?.mensagem ?? artesaos.erro?.mensagem ?? pecas.erro?.mensagem} />
      ) : listaVideos.length === 0 ? (
        <EstadoVazio
          icone={<IconePlay tamanho={34} />}
          titulo="Nenhum vídeo publicado"
          descricao={
            podePublicar
              ? 'Publique um vídeo curto mostrando como você produz suas peças.'
              : 'Os artesãos ainda não publicaram vídeos. Enquanto isso, conheça as peças do catálogo.'
          }
          acao={botaoPublicar || (
            <Link href="/search" className="botao botao-primario">
              Ver catálogo de peças
            </Link>
          )}
        />
      ) : (
        <div className="feed-videos feed-imersivo">
          {listaVideos.map((video) => {
            const artesao = mapaArtesaos.get(video.artesao)
            const peca = video.peca ? mapaPecas.get(video.peca) : undefined

            return (
              <CartaoVideo
                key={video.id}
                video={video}
                artesao={
                  artesao && {
                    slug: artesao.slug,
                    nome: artesao.nome,
                    imagem: artesao.imagem,
                    territorio: artesao.territorio,
                  }
                }
                peca={peca && { slug: peca.slug, nome: peca.nome, preco: peca.preco, imagem: peca.imagem }}
              />
            )
          })}

          <div className="video-fim">
            {listaIncompleta ? (
              <>
                <p className="texto-forte">Estes são os {listaVideos.length} vídeos mais recentes</p>
                <p>
                  {videos.cortadoPor === 'falha'
                    ? 'Não foi possível carregar os vídeos mais antigos. Atualize a página para tentar novamente.'
                    : 'No momento, exibimos apenas os vídeos mais recentes.'}
                </p>
              </>
            ) : (
              <>
                <p className="texto-forte">Você já viu todos os vídeos</p>
                <p>Volte em breve para conferir novas publicações dos artesãos.</p>
              </>
            )}
            {botaoPublicar}
            {listaVideos[0] && (
              <Link href={`#${listaVideos[0].id}`} className="botao botao-fantasma">
                Voltar ao primeiro vídeo
              </Link>
            )}
          </div>
        </div>
      )}
    </Pagina>
  )
}
