import Link from 'next/link'
import { notFound } from 'next/navigation'
import Pagina from '@/components/layout/Pagina'
import ResumoItensPedido from '@/components/pedido/ResumoItensPedido'
import { Migalhas } from '@/components/ui/Basicos'
import { IconeAviso, IconeCheck, IconeConversa, IconeRelogio, IconeSetaDireita } from '@/components/ui/Icones'
import { obterPedido } from '@/services/api/pedidos.servico'
import { exigirSessao } from '@/services/autenticacao'
import EstadoPagamento from '@/components/pedido/EstadoPagamento'
import { pagamentoConfirmado, pedidoEncerrado, pedidoInexistente } from '@/components/pedido/acaoCancelamentoPedido'
import type { Pedido } from '@/types/dominio'
import { codigoDoPedido } from '@/utils/pedido'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return { title: `Pedido ${codigoDoPedido(id)} registrado` }
}

function cabecalhoDoPedido(pedido: Pedido) {
  if (pagamentoConfirmado(pedido.estado))
    return { titulo: 'Pagamento confirmado', icone: <IconeCheck tamanho={38} />, fundo: 'var(--verde)' }
  if (pedidoEncerrado(pedido.estado))
    return { titulo: 'Pedido encerrado', icone: <IconeAviso tamanho={38} />, fundo: 'var(--vermelho)' }
  return { titulo: 'Pedido registrado', icone: <IconeRelogio tamanho={38} />, fundo: 'var(--tinta-suave)' }
}

export default async function Confirmacao({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { usuario, token } = await exigirSessao()
  const { dados: pedido, erro } = await obterPedido(id, token)
  if (pedidoInexistente(erro)) notFound()
  if (erro) throw new Error(erro.mensagem)
  if (!pedido || (pedido.compradorId ?? pedido.usuarioId) !== usuario.id) notFound()
  const cabecalho = cabecalhoDoPedido(pedido)

  return (
    <Pagina>
      <Migalhas trilha={[{ texto: 'Início', href: '/' }, { texto: 'Pedido registrado' }]} />

      <div className="cartao estado-vazio">
        <span className="estado-vazio-icone" style={{ background: cabecalho.fundo, color: 'var(--branco)' }}>
          {cabecalho.icone}
        </span>
        <h1 className="titulo-pagina">{cabecalho.titulo}</h1>
        <p className="subtitulo-pagina" style={{ margin: '0 auto 24px' }}>
          Seu pedido <strong>{codigoDoPedido(pedido.id)}</strong> foi registrado. Você pode acompanhá-lo em Meus pedidos.
        </p>
        <EstadoPagamento inicial={pedido} />
      </div>

      <div className="duas-colunas secao">
        <section className="cartao">
          <h2 className="secao-titulo">O que você comprou</h2>
          <ResumoItensPedido pedido={pedido} />

          <p className="nota-fiscal acima-4">
            Os dados da compra estão disponíveis na página do pedido.
          </p>
        </section>

        <section className="cartao">
          <h2 className="secao-titulo">Próximos passos</h2>
          <ol style={{ paddingLeft: 18, display: 'grid', gap: 14, color: 'var(--tinta-suave)', margin: 0 }}>
            <li>
              <strong style={{ color: 'var(--tinta)' }}>O pedido aparece em Meus pedidos</strong> com a situação atualizada.
            </li>
            <li>
              <strong style={{ color: 'var(--tinta)' }}>Você acompanha cada etapa</strong> na página do pedido, onde também pode conversar com o artesão.
            </li>
            <li>
              <strong style={{ color: 'var(--tinta)' }}>O código de rastreio aparece no pedido</strong> assim que o envio for registrado.
            </li>
            <li>
              <strong style={{ color: 'var(--tinta)' }}>Após a entrega</strong>, você poderá avaliar a compra.
            </li>
          </ol>

          <div className="acoes-linha acoes-empilhaveis acima-5">
            <Link href={`/orders/${pedido.id}`} className="botao botao-primario">
              Acompanhar pedido
              <IconeSetaDireita />
            </Link>
            <Link href={`/orders/${pedido.id}#conversa-pedido`} className="botao botao-secundario">
              <IconeConversa />
              Falar com o artesão
            </Link>
          </div>
        </section>
      </div>
    </Pagina>
  )
}
