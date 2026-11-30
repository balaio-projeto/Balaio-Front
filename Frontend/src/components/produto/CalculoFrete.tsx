'use client'

import { useState } from 'react'
import { avisar } from '@/components/feedback/Avisos'
import { validarCEP } from '@/utils/validacao'
import { cotarFretes } from '@/services/api/pedidos.servico'
import { entregaCombinada, origemDaCotacao, valorDoFreteEmTexto } from '@/utils/frete'
import { previsaoDeEntrega } from '@/utils/entrega'
import type { OpcaoFrete } from '@/types/dominio'

type Props = { territorio: string; slug: string; diasProducao?: number | null }

export default function CalculoFrete({ territorio, slug, diasProducao }: Props) {
  const [cep, definirCep] = useState('')
  const [erro, definirErro] = useState<string | null>(null)
  const [carregando, definirCarregando] = useState(false)
  const [opcoesFrete, definirOpcoes] = useState<OpcaoFrete[] | null>(null)

  async function calcular() {
    const problema = validarCEP(cep)
    definirErro(problema)
    definirOpcoes(null)
    if (problema) {
      avisar.erro(problema)
      return
    }
    definirCarregando(true)
    const resposta = await cotarFretes(cep, [{ slug, quantidade: 1 }])
    definirCarregando(false)
    if (resposta.erro || !resposta.dados) {
      const mensagem = resposta.erro?.mensagem ?? 'Não foi possível calcular o frete. Tente novamente em instantes.'
      definirErro(mensagem)
      avisar.erro(mensagem)
      return
    }
    if (!resposta.dados.length) definirErro('Nenhuma opção de entrega disponível para este CEP.')
    definirOpcoes(resposta.dados)
  }

  return (
    <div className="cartao abaixo-4">
      <p className="campo-rotulo abaixo-3">Calcular frete e prazo</p>
      <div className="linha-flex">
        <label className="so-leitor" htmlFor="cep">
          CEP de entrega
        </label>
        <input
          id="cep"
          className="campo-select"
          placeholder="Digite seu CEP (ex.: 50000-000)"
          style={{ flex: '1 1 180px', minHeight: 48 }}
          inputMode="numeric"
          maxLength={9}
          value={cep}
          onChange={(evento) => definirCep(evento.target.value)}
          aria-invalid={erro ? true : undefined}
          aria-describedby={erro ? 'cep-erro' : undefined}
        />
        <button type="button" className="botao botao-secundario" disabled={carregando} onClick={() => void calcular()}>
          {carregando ? 'Calculando…' : 'Calcular frete'}
        </button>
      </div>
      {erro && (
        <p className="campo-erro acima-2" id="cep-erro" role="status">
          {erro}
        </p>
      )}
      {opcoesFrete && opcoesFrete.length > 0 && (
        <div className="acima-3" role="status">
          {opcoesFrete.map((opcao) => {
            const previsao = entregaCombinada(opcao) ? null : previsaoDeEntrega(opcao, diasProducao)
            return (
              <div key={opcao.id} className={entregaCombinada(opcao) ? 'opcao-frete-local' : undefined}>
                <p className="resumo">
                  <span>
                    {opcao.nome} · {opcao.prazo}
                  </span>
                  <strong>{valorDoFreteEmTexto(opcao.valor)}</strong>
                </p>
                {previsao && <p className="campo-ajuda texto-forte">{previsao}</p>}
                {opcao.detalhe && <p className="campo-ajuda">{opcao.detalhe}</p>}
              </div>
            )
          })}
          {diasProducao ? (
            <p className="campo-ajuda">A previsão considera {diasProducao} {diasProducao === 1 ? 'dia' : 'dias'} de produção mais o prazo de entrega, em dias úteis.</p>
          ) : null}
          <p className="campo-ajuda">{origemDaCotacao(opcoesFrete)}</p>
        </div>
      )}
      <p className="campo-ajuda acima-3">A peça é enviada diretamente pelo artesão, de {territorio}.</p>
    </div>
  )
}
