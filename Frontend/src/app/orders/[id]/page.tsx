import Link from 'next/link'
import { notFound } from 'next/navigation'
import Pagina from '@/components/layout/Pagina'
import ResumoItensPedido from '@/components/pedido/ResumoItensPedido'
import { Migalhas } from '@/components/ui/Basicos'
import ConversaPedido from '@/components/pedido/ConversaPedido'
import BotaoRastreio from '@/components/pedido/BotaoRastreio'
import { IconeAviso, IconeCaminhao, IconeCheck, IconeSetaDireita } from '@/components/ui/Icones'
import { obterPedido, conversaDoPedido } from '@/services/api/pedidos.servico'
import { obterPecaHistorico } from '@/services/api/pecas.servico'
import { obterArtesao } from '@/services/api/artesaos.servico'
import { consultarAvaliado } from '@/services/api/avaliacoes.servico'
import { rotuloEstadoPedido } from '@/constants/rotulos'
import { exigirSessao } from '@/services/autenticacao'
import CancelarPedido from '@/components/pedido/CancelarPedido'
import { acaoCancelamentoPedido, pedidoEncerrado, pedidoInexistente } from '@/components/pedido/acaoCancelamentoPedido'
import EstadoPagamento from '@/components/pedido/EstadoPagamento'
import { codigoDoPedido } from '@/utils/pedido'
import DetalhesDaCompra from '@/components/pedido/DetalhesDaCompra'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return { title: `Pedido ${codigoDoPedido(id)}` }
}

export default async function Acompanhamento({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { token } = await exigirSessao()
  const { dados: pedido, erro } = await obterPedido(id, token)
  if (pedidoInexistente(erro)) notFound()
  if (erro) throw new Error(erro.mensagem)
  if (!pedido) notFound()

  const { dados: peca } = await obterPecaHistorico(pedido.pecaSlug)
  const artesao = peca ? (await obterArtesao(peca.artesao)).dados : null
  const { dados: conversa, erro: erroConversa } = await conversaDoPedido(id, token)
  const etapas = pedido.etapas ?? []
  const encerrado = pedidoEncerrado(pedido.estado)
  const acaoCancelamento = acaoCancelamentoPedido(pedido.estado)
  const avaliacao = pedido.estado === 'entregue' ? await consultarAvaliado(pedido.id, token) : null

  return (
    <Pagina>
      <Migalhas
        trilha={[
          { texto: 'Início', href: '/' },
          { texto: 'Meus pedidos', href: '/orders' },
          { texto: `Pedido ${codigoDoPedido(pedido.id)}` },
        ]}
      />

      <h1 className="titulo-pagina">Acompanhar pedido</h1>
      <p className="subtitulo-pagina">
        As etapas são atualizadas pelo artesão. Se tiver dúvidas, use a conversa do pedido.
      </p>

      <div className="duas-colunas">
        <div>
          <section className="cartao abaixo-5">
            <div className="linha-flex linha-entre">
              <div>
                <p className="territorio">Código do pedido</p>
                <p className="dado-valor" style={{ fontSize: 18 }}>
                  {codigoDoPedido(pedido.id)}
                </p>
                <span className={`selo ${rotuloEstadoPedido[pedido.estado].classe} acima-2`}>
                  <span className="selo-ponto" />
                  {rotuloEstadoPedido[pedido.estado].texto}
                </span>
              </div>
              <div className="texto-direita">
                <p className="dado-rotulo">Data da compra</p>
                <p className="dado-valor">{pedido.data}</p>
              </div>
            </div>

            <ResumoItensPedido pedido={pedido} />
            <DetalhesDaCompra pedido={pedido} publico="comprador" />
            <EstadoPagamento inicial={pedido} />
          </section>

          {encerrado && (
            <section className="pedido-encerrado abaixo-5" role="status">
              <h2>{rotuloEstadoPedido[pedido.estado].texto}</h2>
              <p>{pedido.motivoEncerramento ?? 'Este pedido foi encerrado.'}</p>
              <p className="campo-ajuda">Se a peça for única, ela poderá voltar à vitrine após a conclusão do encerramento.</p>
            </section>
          )}

          <section className="cartao abaixo-5">
            <h2 className="secao-titulo">Produção e entrega</h2>
            {pedido.historicoInferido && <p className="texto-suave">O histórico das etapas anteriores deste pedido não está disponível.</p>}

            <ol className="linha-tempo">
              {etapas.map((etapa, indice) => {
                const etapaEncerrada = pedidoEncerrado(etapa.estado)
                return (
                  <li
                    key={`${etapa.estado}-${etapa.criadaEm ?? indice}`}
                    className={`etapa${etapa.concluida ? ' etapa-feita' : ''}${etapa.atual ? ' etapa-atual' : ''}${etapaEncerrada ? ' etapa-encerrada' : ''}`}
                  >
                    <span className="etapa-marca">
                      {etapaEncerrada ? <IconeAviso tamanho={14} /> : etapa.concluida ? <IconeCheck tamanho={14} /> : etapa.atual ? <IconeCaminhao tamanho={14} /> : null}
                    </span>
                    <div className="encolhivel">
                      <p className="etapa-titulo">
                        {etapa.titulo}
                        {etapa.atual && <span className={`selo ${etapaEncerrada ? 'selo-unica' : 'selo-encomenda'}`}>{etapaEncerrada ? 'Pedido encerrado' : 'Etapa atual'}</span>}
                      </p>
                      <p className="etapa-detalhe">{etapa.detalhe}</p>
                      {etapa.criadaEm && <p className="autoria">{new Intl.DateTimeFormat('pt-BR', {
                        dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Recife',
                      }).format(new Date(etapa.criadaEm))}</p>}
                      {etapa.nota && (
                        <p className="nota-artesao">
                          <strong>Observação do artesão:</strong> <em>{etapa.nota}</em>
                        </p>
                      )}
                    </div>
                  </li>
                )
              })}
            </ol>
          </section>

          {!encerrado && <section className="cartao">
            <h2 className="secao-titulo">Informações de envio</h2>
            {pedido.endereco && <p className="texto-suave abaixo-3">Endereço de entrega: {pedido.endereco.endereco}, {pedido.endereco.cidade}/{pedido.endereco.estado} · CEP {pedido.endereco.cep}</p>}
            {!pedido.rastreio && (
              <p className="texto-suave abaixo-3">O código de rastreio aparecerá aqui assim que o envio for registrado.</p>
            )}
            <div className="grade-dois">
              <div className="dado">
                <span className="dado-rotulo">Código de rastreio</span>
                <span className="dado-valor preco-destaque">{pedido.rastreio ?? 'Ainda não disponível'}</span>
              </div>
              <div className="dado">
                <span className="dado-rotulo">Transportadora</span>
                <span className="dado-valor">{pedido.transportadora ?? 'A definir'}</span>
              </div>
              <div className="dado">
                <span className="dado-rotulo">Previsão de entrega</span>
                <span className="dado-valor" style={{ color: 'var(--verde-tinta)' }}>
                  {pedido.previsaoEntrega ?? 'Aguardando previsão'}
                </span>
              </div>
            </div>
            {pedido.rastreio && (
              <div className="linha-flex acima-4">
                {pedido.linkRastreio && (
                  <a className="botao botao-secundario" href={pedido.linkRastreio} target="_blank" rel="noopener noreferrer">
                    Acompanhar entrega
                    <IconeSetaDireita />
                  </a>
                )}
                <BotaoRastreio
                  className="botao botao-fantasma"
                  codigo={pedido.rastreio}
                  transportadora={pedido.transportadora}
                >
                  Copiar código de rastreio
                </BotaoRastreio>
              </div>
            )}
            {pedido.freteOpcao && <p className="campo-ajuda acima-3">Frete escolhido: {pedido.freteOpcao}{pedido.freteProvedor === 'melhor_envio_sandbox' ? ' (cotação do Melhor Envio em ambiente de teste)' : ''}.</p>}
          </section>}

          {pedido.estado === 'entregue' && (
            <section className="cartao acima-5">
              <h2 className="secao-titulo">Sua avaliação</h2>
              {(avaliacao?.erro || avaliacao?.dados) && (
                <p className="texto-suave abaixo-3">
                  {avaliacao.erro
                    ? 'Não foi possível carregar sua avaliação. Atualize a página em instantes.'
                    : 'Obrigado pela sua avaliação.'}
                </p>
              )}
              {avaliacao?.dados === false && <Link href={`/orders/${pedido.id}/review`} className="botao botao-primario">Avaliar compra</Link>}
            </section>
          )}

          <section className="cartao acima-5">
            <h2 className="secao-titulo">Cancelamento e ajuda</h2>
            {acaoCancelamento === 'direto' ? (
              <>
                <p className="texto-suave abaixo-3">Você pode cancelar este pedido enquanto a produção não começar.</p>
                <CancelarPedido pedidoId={pedido.id} />
              </>
            ) : acaoCancelamento === 'pendente' ? (
              <p className="texto-suave" role="status">
                {pedido.estado === 'confirmacao_pendente'
                  ? 'A confirmação do pagamento está em processamento. Aguarde a atualização do pedido antes de solicitar o cancelamento.'
                  : pedido.estado === 'reembolso_pendente'
                    ? 'O reembolso foi solicitado e aguarda a confirmação do Mercado Pago.'
                    : pedido.estado === 'cancelamento_pendente'
                      ? 'O cancelamento está em processamento. O pedido será encerrado após a confirmação do Mercado Pago.'
                      : 'O encerramento do pedido está em processamento. Se a peça for única, ela voltará à vitrine quando o processo for concluído.'}
              </p>
            ) : acaoCancelamento === 'encerrado' ? (
              <p className="texto-suave">Este pedido já foi encerrado. Se quiser contestar o resultado, procure a Central de ajuda.</p>
            ) : (
              <>
                <p className="texto-suave abaixo-3">
                  Como a produção já começou, o cancelamento precisa ser analisado pela equipe do Balaio.
                </p>
                <Link href={`/orders/${pedido.id}/mediation`} className="botao botao-fantasma">
                  Solicitar cancelamento por mediação
                </Link>
              </>
            )}
            <p className="campo-ajuda acima-4">
              Recebeu a peça e quer desistir, trocar ou devolver? Consulte a{' '}
              <Link href="/about/returns">política de trocas, devoluções e arrependimento</Link> e a{' '}
              <Link href="/help">Central de ajuda</Link>.
            </p>
          </section>
        </div>

        <ConversaPedido pedidoId={pedido.id} id="conversa-pedido" iniciais={conversa ?? []}
          erroCarregamento={erroConversa?.mensagem} atelie={artesao?.atelie} imagem={artesao?.imagem} />
      </div>
    </Pagina>
  )
}
