'use client'

import { Campo } from '@/components/ui/Basicos'
import {
  LIMITE_MENSAGEM_PRESENTE, LIMITE_OBSERVACAO, type DetalhesCompraFormulario,
} from '@/components/pedido/detalhesCompra'

type Props = {
  detalhes: DetalhesCompraFormulario
  erros: Record<string, string>
  nomeDoAtelie?: string
  bloqueado: boolean
  aoAlterar: (proximos: DetalhesCompraFormulario, campoAlterado: string) => void
}

export default function DetalhesCompraCheckout({ detalhes, erros, nomeDoAtelie, bloqueado, aoAlterar }: Props) {
  function alterar<C extends keyof DetalhesCompraFormulario>(campo: C, valor: DetalhesCompraFormulario[C], id: string) {
    aoAlterar({ ...detalhes, [campo]: valor }, id)
  }

  return (
    <section className="cartao abaixo-5" aria-labelledby="titulo-detalhes-checkout">
      <h2 className="secao-titulo" id="titulo-detalhes-checkout">Observações para o artesão (opcional)</h2>
      <p className="campo-ajuda abaixo-3">
        {nomeDoAtelie
          ? `Estas informações são enviadas apenas para ${nomeDoAtelie}. Cada ateliê recebe as observações do próprio pedido.`
          : 'O artesão recebe estas informações junto com o pedido.'}
      </p>

      <Campo rotulo="Observação" id="observacao-checkout" erro={erros['observacao-checkout']}
        ajuda="Ex.: cor preferida, nome para gravação ou melhor horário para entrega.">
        <textarea id="observacao-checkout" rows={3} maxLength={LIMITE_OBSERVACAO} value={detalhes.observacao}
          disabled={bloqueado} placeholder="Escreva aqui sua observação"
          onChange={(evento) => alterar('observacao', evento.target.value, 'observacao-checkout')} />
      </Campo>
      <p className="contador-caracteres">
        {detalhes.observacao.length} de {LIMITE_OBSERVACAO} caracteres
      </p>

      <label className="opcao acima-3">
        <input type="checkbox" checked={detalhes.ehPresente} disabled={bloqueado}
          aria-controls="campos-presente-checkout"
          onChange={(evento) => alterar('ehPresente', evento.target.checked, 'mensagem-presente-checkout')} />
        <span style={{ fontWeight: 600 }}>É para presente</span>
      </label>

      <div id="campos-presente-checkout" hidden={!detalhes.ehPresente} className="acima-3">
        <Campo rotulo="Mensagem do cartão (opcional)" id="mensagem-presente-checkout"
          erro={erros['mensagem-presente-checkout']} ajuda="O artesão escreve ou imprime esta mensagem em um cartão que acompanha a peça.">
          <textarea id="mensagem-presente-checkout" rows={3} maxLength={LIMITE_MENSAGEM_PRESENTE}
            value={detalhes.mensagemPresente} disabled={bloqueado || !detalhes.ehPresente}
            onChange={(evento) => alterar('mensagemPresente', evento.target.value, 'mensagem-presente-checkout')} />
        </Campo>
        <p className="contador-caracteres">
          {detalhes.mensagemPresente.length} de {LIMITE_MENSAGEM_PRESENTE} caracteres
        </p>
        <label className="opcao acima-3">
          <input type="checkbox" checked={detalhes.ocultarValores} disabled={bloqueado || !detalhes.ehPresente}
            onChange={(evento) => alterar('ocultarValores', evento.target.checked, 'ocultar-valores-checkout')} />
          <span>Não incluir valores na embalagem</span>
        </label>
      </div>
    </section>
  )
}
