'use client'

import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import EstadoVazio from '@/components/feedback/EstadoVazio'
import { avisar } from '@/components/feedback/Avisos'
import { IconeAviso } from '@/components/ui/Icones'
import {
  DECISOES_DE_MEDIACAO, cancelarMediacao, decidirMediacao as registrarDecisao, ehDecisaoDeMediacao,
  iniciarAnaliseDaMediacao, reprocessarEntregaDaMediacao,
  type DecisaoMediacao,
} from '@/services/api/mediacoes.servico'
import { type Mediacao } from '@/types/dominio'
import { CLASSE_DO_SELO_DA_MEDIACAO, mediacaoAceitaCancelamento } from '@/components/pedido/situacaoMediacao'
import { codigoDoPedido } from '@/utils/pedido'

const MOTIVO_MINIMO = 10
const MOTIVO_MAXIMO = 500

function problemaNoMotivo(motivo: string): string | null {
  const tamanho = motivo.trim().length
  if (tamanho < MOTIVO_MINIMO) return `Descreva o motivo com pelo menos ${MOTIVO_MINIMO} caracteres.`
  if (tamanho > MOTIVO_MAXIMO) return `O motivo pode ter no máximo ${MOTIVO_MAXIMO} caracteres.`
  return null
}

function ConfirmacaoReembolso({ pedido, ocupado, aoConfirmar, aoCancelar }: {
  pedido: string
  ocupado: boolean
  aoConfirmar: (motivo: string) => void
  aoCancelar: () => void
}) {
  const id = useId()
  const campo = useRef<HTMLTextAreaElement>(null)
  const [motivo, definirMotivo] = useState('')
  const [erro, definirErro] = useState<string | null>(null)

  useEffect(() => {
    campo.current?.focus()
  }, [])

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const problema = problemaNoMotivo(motivo)
    definirErro(problema)
    if (problema) {
      campo.current?.focus()
      return
    }
    aoConfirmar(motivo.trim())
  }

  return (
    <form className="cancelamento-confirmacao" onSubmit={enviar} noValidate aria-labelledby={`${id}-titulo`}>
      <span className="cancelamento-confirmacao-icone" aria-hidden="true">
        <IconeAviso tamanho={20} />
      </span>
      <div>
        <h3 id={`${id}-titulo`}>Cancelar o pedido {pedido} e reembolsar o comprador?</h3>
        <p>
          O pedido será cancelado e o valor pago será devolvido ao comprador. Essa ação não pode ser desfeita.
        </p>
        <label className="campo-rotulo" htmlFor={`${id}-motivo`}>Motivo da decisão</label>
        <textarea
          ref={campo}
          id={`${id}-motivo`}
          value={motivo}
          maxLength={MOTIVO_MAXIMO}
          onChange={(evento) => definirMotivo(evento.target.value)}
          placeholder="Ex.: a peça chegou quebrada e o artesão não apresentou solução."
          aria-invalid={erro ? true : undefined}
          aria-describedby={`${id}-contador${erro ? ` ${id}-erro` : ''}`}
          disabled={ocupado}
        />
        <span className="campo-ajuda" id={`${id}-contador`}>
          {motivo.trim().length} de {MOTIVO_MAXIMO} caracteres (mínimo de {MOTIVO_MINIMO}).
        </span>
        {erro && <span className="campo-erro" id={`${id}-erro`} role="status">{erro}</span>}
        <div className="cancelamento-acoes">
          <button type="button" className="botao botao-fantasma botao-compacto" disabled={ocupado} onClick={aoCancelar}>
            Voltar
          </button>
          <button type="submit" className="botao botao-perigo botao-compacto" disabled={ocupado}>
            {ocupado ? 'Cancelando…' : 'Cancelar pedido e reembolsar'}
          </button>
        </div>
      </div>
    </form>
  )
}

export default function ListaMediacoes({ iniciais }: { iniciais: Mediacao[] }) {
  const [lista, definirLista] = useState<Mediacao[]>(iniciais)
  const [abertas, definirAbertas] = useState<string[]>([])
  const [processando, definirProcessando] = useState<string[]>([])
  const [confirmandoEncerramento, definirConfirmandoEncerramento] = useState<string | null>(null)
  const [confirmandoReembolso, definirConfirmandoReembolso] = useState<string | null>(null)
  const emAndamento = useRef(new Set<string>())

  function comecar(id: string): boolean {
    if (emAndamento.current.has(id)) return false
    emAndamento.current.add(id)
    definirProcessando((atuais) => [...atuais, id])
    return true
  }

  function terminar(id: string) {
    emAndamento.current.delete(id)
    definirProcessando((atuais) => atuais.filter((item) => item !== id))
  }

  useEffect(() => {
    definirLista(iniciais)
  }, [iniciais])

  async function abrirMediacao(m: Mediacao) {
    if (m.emAnalise || m.estado === 'emAnalise' || abertas.includes(m.id) || !comecar(m.id)) return
    try {
      const resposta = await iniciarAnaliseDaMediacao(m.id)
      if (resposta.erro || !resposta.dados) { avisar.erro('Não foi possível iniciar a análise', resposta.erro?.mensagem); return }
      definirLista((atual) => atual.map((item) => item.id === m.id ? resposta.dados! : item))
      definirAbertas((atuais) => [...new Set([...atuais, m.id])])
      avisar.info('Mediação em análise', 'Registre a decisão depois de analisar o caso.')
    } catch {
      avisar.erro('Não foi possível iniciar a análise', 'Verifique sua conexão e tente novamente.')
    } finally {
      terminar(m.id)
    }
  }

  async function decidirMediacao(m: Mediacao, decisao: DecisaoMediacao, motivo?: string) {
    if (!comecar(m.id)) return
    try {
      const resposta = await registrarDecisao(m.id, decisao, motivo)
      if (resposta.erro || !resposta.dados) {
        avisar.erro('Não foi possível registrar a decisão', resposta.erro?.mensagem)
        return
      }
      const atualizada = resposta.dados
      definirLista((atual) => atual.map((item) => item.id === m.id ? atualizada : item))
      definirConfirmandoReembolso(null)
      avisar.sucesso('Decisão registrada', atualizada.estado === 'decisao_pendente'
        ? 'A decisão está sendo aplicada ao pedido.' : 'A decisão foi aplicada ao pedido.')
    } catch {
      avisar.erro('Não foi possível registrar a decisão', 'Verifique sua conexão e tente novamente.')
    } finally {
      terminar(m.id)
    }
  }

  async function reenviarDecisao(m: Mediacao) {
    if (!comecar(m.id)) return
    try {
      const resposta = await reprocessarEntregaDaMediacao(m.id)
      if (resposta.erro || !resposta.dados) {
        avisar.erro('Não foi possível aplicar a decisão', resposta.erro?.mensagem)
        return
      }
      const atualizada = resposta.dados
      definirLista((atual) => atual.map((item) => item.id === m.id ? atualizada : item))
      if (atualizada.estado === 'falha_entrega') {
        avisar.erro('A decisão ainda não foi aplicada ao pedido', atualizada.ultimoErro ?? 'Tente novamente em alguns minutos.')
      } else {
        avisar.sucesso('Nova tentativa enviada', atualizada.estado === 'decisao_pendente'
          ? 'A decisão está sendo aplicada ao pedido.' : 'A decisão foi aplicada ao pedido.')
      }
    } catch {
      avisar.erro('Não foi possível aplicar a decisão', 'Verifique sua conexão e tente novamente.')
    } finally {
      terminar(m.id)
    }
  }

  async function encerrarSemDecisao(m: Mediacao) {
    if (!comecar(m.id)) return
    try {
      const resposta = await cancelarMediacao(m.id)
      if (resposta.erro || !resposta.dados) {
        avisar.erro('Não foi possível encerrar a mediação', resposta.erro?.mensagem)
        return
      }
      definirLista((atual) => atual.filter((item) => item.id !== m.id))
      definirConfirmandoEncerramento(null)
      avisar.sucesso('Mediação encerrada sem decisão', 'O comprador pode abrir uma nova mediação para este pedido.')
    } catch {
      avisar.erro('Não foi possível encerrar a mediação', 'Verifique sua conexão e tente novamente.')
    } finally {
      terminar(m.id)
    }
  }

  function encerramento(m: Mediacao) {
    if (!mediacaoAceitaCancelamento(m)) return null
    if (confirmandoEncerramento !== m.id) {
      return (
        <button type="button" className="botao botao-fantasma botao-compacto" disabled={processando.includes(m.id)}
          onClick={() => definirConfirmandoEncerramento(m.id)}>
          Encerrar sem decisão
        </button>
      )
    }
    return (
      <div className="cancelamento-confirmacao" role="region" aria-labelledby={`encerrar-${m.id}`}>
        <span className="cancelamento-confirmacao-icone" aria-hidden="true">
          <IconeAviso tamanho={20} />
        </span>
        <div>
          <h3 id={`encerrar-${m.id}`}>Encerrar sem decisão?</h3>
          <p>A mediação sai da lista e o pedido não é alterado. O comprador poderá abrir uma nova mediação depois.</p>
          <div className="cancelamento-acoes">
            <button type="button" className="botao botao-fantasma botao-compacto" disabled={processando.includes(m.id)}
              onClick={() => definirConfirmandoEncerramento(null)}>
              Voltar
            </button>
            <button type="button" className="botao botao-perigo botao-compacto" disabled={processando.includes(m.id)}
              onClick={() => void encerrarSemDecisao(m)}>
              {processando.includes(m.id) ? 'Encerrando…' : 'Confirmar encerramento'}
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (lista.length === 0) {
    return (
      <EstadoVazio
        icone={<IconeAviso tamanho={34} />}
        titulo="Nenhuma mediação aberta"
        descricao="Quando um comprador abrir uma mediação, ela aparecerá aqui."
      />
    )
  }

  return (
    <ul className="lista-curadoria">
      {lista.map((m) => {
        const emAnalise = m.emAnalise || m.estado === 'emAnalise' || abertas.includes(m.id)
        const decidida = m.estado === 'decidida'
        const pendente = m.estado === 'decisao_pendente'
        const falhou = m.estado === 'falha_entrega'
        return (
          <li className="cartao-curadoria" key={m.id}>
            <header className="cartao-curadoria-topo">
              <span className={`selo ${CLASSE_DO_SELO_DA_MEDIACAO[decidida ? 'decidida' : falhou ? 'falha' : pendente ? 'aplicando' : emAnalise ? 'analise' : 'aguardando']} cartao-disputa-selo`}>
                <span className="selo-ponto" />
                {decidida ? 'Decidida' : pendente ? 'Aplicando decisão' : falhou ? 'Decisão não aplicada' : emAnalise ? 'Em análise' : 'Aguardando análise'}
              </span>
              <span className="dado-rotulo cartao-disputa-pedido">
                Pedido {codigoDoPedido(m.pedido)} · aberta em {m.aberta}
              </span>
            </header>

            <div className="cartao-curadoria-corpo">
              <p className="cartao-curadoria-peca">{m.assunto}</p>
              <p className="autoria cartao-disputa-pedido">{m.partes}</p>
              {m.relato && <p className="texto-suave acima-2" style={{ whiteSpace: 'pre-line' }}>{m.relato}</p>}
              {m.motivoDecisao && (decidida || pendente || falhou) && (
                <p className="campo-ajuda acima-2" style={{ whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>
                  <strong>Motivo da decisão:</strong> {m.motivoDecisao}
                </p>
              )}
            </div>

            <footer className="acoes-linha acoes-empilhaveis cartao-curadoria-acoes">
              {falhou ? (
                <>
                  <p className="campo-ajuda">
                    {`Não foi possível aplicar a decisão ao pedido (${m.decisao ? DECISOES_DE_MEDIACAO[m.decisao] : 'decisão registrada'}).`}
                    {m.ultimoErro ? ` Motivo: ${m.ultimoErro}.` : ''}
                  </p>
                  <button type="button" className="botao botao-primario" disabled={processando.includes(m.id)} onClick={() => void reenviarDecisao(m)}>
                    Aplicar decisão novamente
                  </button>
                </>
              ) : decidida || pendente ? (
                <p className="campo-ajuda">{pendente
                  ? `A decisão está sendo aplicada ao pedido${m.tentativas ? ` (${m.tentativas} ${m.tentativas === 1 ? 'tentativa' : 'tentativas'})` : ''}.`
                  : `Decisão: ${m.decisao ? DECISOES_DE_MEDIACAO[m.decisao] : 'registrada'}`}</p>
              ) : emAnalise && confirmandoReembolso === m.id ? (
                <ConfirmacaoReembolso
                  pedido={codigoDoPedido(m.pedido)}
                  ocupado={processando.includes(m.id)}
                  aoConfirmar={(motivo) => void decidirMediacao(m, 'cancelar_reembolsar', motivo)}
                  aoCancelar={() => definirConfirmandoReembolso(null)}
                />
              ) : emAnalise ? (
                <form onSubmit={(evento) => {
                  evento.preventDefault()
                  const decisao = new FormData(evento.currentTarget).get('decisao')
                  if (!ehDecisaoDeMediacao(decisao)) return
                  if (decisao === 'cancelar_reembolsar') definirConfirmandoReembolso(m.id)
                  else void decidirMediacao(m, decisao)
                }}>
                  <label htmlFor={`decisao-${m.id}`}>Decisão</label>
                  <select id={`decisao-${m.id}`} name="decisao" required defaultValue="">
                    <option value="" disabled>Selecione uma decisão</option>
                    {Object.entries(DECISOES_DE_MEDIACAO).map(([valor, rotulo]) => (
                      <option key={valor} value={valor}>{rotulo}</option>
                    ))}
                  </select>
                  <button type="submit" className="botao botao-primario" disabled={processando.includes(m.id)}>Registrar decisão</button>
                </form>
              ) : (
                <button type="button" className="botao botao-primario" disabled={processando.includes(m.id)} onClick={() => abrirMediacao(m)}>
                  Iniciar análise
                </button>
              )}
              {encerramento(m)}
            </footer>
          </li>
        )
      })}
    </ul>
  )
}
