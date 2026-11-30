import { temDetalhesCompra, type DetalhesCompraDoPedido } from './detalhesCompra'

type Props = {
  pedido: DetalhesCompraDoPedido
  publico: 'artesao' | 'comprador'
  compacto?: boolean
}

export default function DetalhesDaCompra({ pedido, publico, compacto = false }: Props) {
  if (!temDetalhesCompra(pedido)) return null
  const observacao = pedido.observacao?.trim()
  const mensagem = pedido.ehPresente ? pedido.mensagemPresente?.trim() : undefined
  const paraArtesao = publico === 'artesao'

  if (compacto) {
    return (
      <div className="detalhes-compra-linha">
        <p className="detalhes-compra-selos">
          {pedido.ehPresente && <span className="selo selo-encomenda"><span className="selo-ponto" />Para presente</span>}
          {pedido.ehPresente && pedido.ocultarValores && <span className="selo selo-unica"><span className="selo-ponto" />Sem valores na embalagem</span>}
          {observacao && <span className="selo selo-neutro"><span className="selo-ponto" />Com observação</span>}
        </p>
        {observacao && <p className="detalhes-compra-resumo"><strong>Observação:</strong> {observacao}</p>}
      </div>
    )
  }

  return (
    <section className="detalhes-compra acima-4" aria-labelledby="titulo-detalhes-compra">
      <h2 className="detalhes-compra-titulo" id="titulo-detalhes-compra">
        {paraArtesao ? 'Instruções do comprador' : 'Suas instruções para o artesão'}
      </h2>
      {pedido.ehPresente && (
        <div className="detalhes-compra-bloco">
          <p>
            <span className="selo selo-encomenda"><span className="selo-ponto" />Pedido para presente</span>
          </p>
          {pedido.ocultarValores && (
            <p className="detalhes-compra-alerta">
              {paraArtesao
                ? 'Não inclua valores na embalagem: envie a peça sem nota, etiqueta de preço ou recibo.'
                : 'Você pediu para não incluir valores na embalagem.'}
            </p>
          )}
          {mensagem && (
            <>
              <p className="dado-rotulo">Mensagem do cartão</p>
              <blockquote className="detalhes-compra-texto">{mensagem}</blockquote>
            </>
          )}
        </div>
      )}
      {observacao && (
        <div className="detalhes-compra-bloco">
          <p className="dado-rotulo">Observação para o artesão</p>
          <p className="detalhes-compra-texto">{observacao}</p>
        </div>
      )}
      {paraArtesao && (
        <p className="campo-ajuda">Em caso de dúvida, fale com o comprador pela conversa do pedido.</p>
      )}
    </section>
  )
}
