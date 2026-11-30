import { Migalhas } from '@/components/ui/Basicos'
import EstadoErro from '@/components/feedback/EstadoErro'
import FormPublicarVideo from '@/components/forms/FormPublicarVideo'
import ListaVideosPainel from '@/components/painel/ListaVideosPainel'
import { IconeAviso, IconeGrafico } from '@/components/ui/Icones'
import { listarTodosVideosDoPainel } from '@/services/api/videos.servico'
import { pecasPainelArtesao } from '@/services/api/pecas.servico'
import { exigirArtesao } from '@/services/autenticacao'

const dicas = [
  'Grave com o celular apoiado. Use a posição horizontal ou, para mostrar as mãos de perto, a vertical.',
  'Prefira a luz natural, perto de uma janela. A imagem fica mais clara sem nenhum equipamento.',
  'Comece mostrando um detalhe da sua técnica. Isso prende a atenção de quem assiste.',
  'Vídeos de até um minuto costumam ser assistidos até o fim.',
]

export const metadata = { title: 'Vídeos' }

export default async function VideosDoAtelie() {
  const { artesao, token } = await exigirArtesao()
  const [{ dados: todosVideos, erro: erroVideos, cortadoPor: listaCortadaPor }, { dados: pecasArtesao }] = await Promise.all([
    listarTodosVideosDoPainel(token),
    pecasPainelArtesao(artesao.slug, token),
  ])
  const meus = todosVideos ?? []
  const pecas = (pecasArtesao ?? []).map((peca) => ({ slug: peca.slug, nome: peca.nome }))

  return (
    <>
      <Migalhas trilha={[{ texto: 'Painel do ateliê', href: '/dashboard' }, { texto: 'Vídeos' }]} />
      <h1 className="titulo-pagina">Vídeos do ateliê</h1>

      <div className="videos-painel">
        <section className="videos-painel-lista" aria-labelledby="seus-videos-titulo">
          <div className="videos-painel-cabeca">
            <h2 className="secao-titulo" id="seus-videos-titulo">Seus vídeos</h2>
            <a href="#novo-video" className="prateleira-ver-todos videos-painel-novo">Publicar vídeo</a>
          </div>
          {erroVideos ? (
            <EstadoErro mensagem={erroVideos.mensagem} />
          ) : (
            <>
              {listaCortadaPor && (
                <p className="aviso abaixo-3" role="status">
                  <IconeAviso />
                  <span>
                    {listaCortadaPor === 'limite'
                      ? `Mostrando os ${meus.length} vídeos mais recentes.`
                      : 'Parte dos seus vídeos não pôde ser carregada agora. Recarregue a página para ver a lista completa.'}
                  </span>
                </p>
              )}
              <ListaVideosPainel videos={meus} nomesDasPecas={new Map(pecas.map((peca) => [peca.slug, peca.nome]))} />
            </>
          )}
        </section>

        <section className="videos-painel-formulario" aria-labelledby="novo-video">
          <h2 className="secao-titulo" id="novo-video">Publicar vídeo</h2>
          <FormPublicarVideo pecas={pecas} />
        </section>

        <aside className="videos-painel-dicas">
          <div className="cartao abaixo-4">
            <h2 className="secao-titulo linha-flex" style={{ gap: 10 }}>
              <IconeGrafico tamanho={20} />
              Como gravar
            </h2>
            <ul style={{ paddingLeft: 18, color: 'var(--tinta-suave)', display: 'grid', gap: 10, margin: 0 }}>
              {dicas.map((dica) => (
                <li key={dica}>{dica}</li>
              ))}
            </ul>
          </div>

          <p className="aviso">
            <IconeAviso />
            <span>
              O vídeo precisa mostrar o <strong>seu próprio trabalho</strong>. Vídeos com conteúdo de terceiros são
              removidos.
            </span>
          </p>
        </aside>
      </div>
    </>
  )
}

