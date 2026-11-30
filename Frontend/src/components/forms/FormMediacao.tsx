'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Campo, Foto } from '@/components/ui/Basicos'
import { avisar } from '@/components/feedback/Avisos'
import EstadoCarregando from '@/components/feedback/EstadoCarregando'
import EstadoErro from '@/components/feedback/EstadoErro'
import {
  CLASSE_DO_SELO_DA_MEDIACAO, mediacaoAceitaCancelamento, mediacaoDoPedido, situacaoDaMediacao,
} from '@/components/pedido/situacaoMediacao'
import { IconeAviso } from '@/components/ui/Icones'
import { cancelarMediacao, criarMediacao, listarMediacoesDasPartes } from '@/services/api/mediacoes.servico'
import { type Mediacao } from '@/types/dominio'
import { codigoDoPedido } from '@/utils/pedido'

const motivos = [
  { chave: 'prazo', rotulo: 'O prazo combinado passou e a peça não chegou', assunto: 'Prazo de entrega ultrapassado' },
  { chave: 'danificada', rotulo: 'A peça chegou danificada', assunto: 'Peça chegou danificada' },
  { chave: 'diferente', rotulo: 'A peça veio muito diferente do anúncio', assunto: 'Peça diferente do anúncio' },
  { chave: 'contato', rotulo: 'Não consigo contato com o artesão', assunto: 'Sem resposta do artesão' },
  { chave: 'outro', rotulo: 'Outro motivo', assunto: 'Outro motivo relatado pelo comprador' },
] as const

const solucoes = [
  { chave: 'reembolso', rotulo: 'Reembolso do valor pago' },
  { chave: 'reparo', rotulo: 'Reparo ou novo envio da peça' },
  { chave: 'conversa', rotulo: 'Uma conversa mediada para chegar a um acordo' },
] as const

type Props = {
  pedidoId: string
  pecaNome?: string
  pecaImagem?: string
}

export default function FormMediacao({ pedidoId, pecaNome, pecaImagem }: Props) {
  const [salvando, definirSalvando] = useState(false)
  const [motivo, definirMotivo] = useState('')
  const [relato, definirRelato] = useState('')
  const [solucao, definirSolucao] = useState('conversa')
  const [erroMotivo, definirErroMotivo] = useState<string | null>(null)
  const [erroRelato, definirErroRelato] = useState<string | null>(null)
  const [aberta, definirAberta] = useState<Mediacao | null>(null)
  const [consulta, definirConsulta] = useState<'carregando' | 'pronta' | 'erro'>('carregando')
  const [erroConsulta, definirErroConsulta] = useState<string | null>(null)
  const [tentativa, definirTentativa] = useState(0)
  const [confirmandoDesistencia, definirConfirmandoDesistencia] = useState(false)
  const [desistindo, definirDesistindo] = useState(false)
  const [erroDesistencia, definirErroDesistencia] = useState<string | null>(null)
  const envioEmAndamento = useRef(false)

  useEffect(() => {
    let vivo = true
    listarMediacoesDasPartes().then((r) => {
      if (!vivo) return
      if (r.erro || !r.dados) {
        definirErroConsulta(r.erro?.mensagem ?? 'Não foi possível carregar as mediações deste pedido. Atualize a página para tentar novamente.')
        definirConsulta('erro')
        return
      }
      const doPedido = mediacaoDoPedido(r.dados, pedidoId)
      definirAberta((atual) => atual?.pedido === pedidoId ? atual : doPedido)
      definirConsulta('pronta')
    }).catch(() => {
      if (!vivo) return
      definirErroConsulta('Não foi possível carregar as mediações deste pedido. Atualize a página para tentar novamente.')
      definirConsulta('erro')
    })
    return () => { vivo = false }
  }, [pedidoId, tentativa])

  function consultarNovamente() {
    definirConsulta('carregando')
    definirTentativa((atual) => atual + 1)
  }

  async function desistir(mediacao: Mediacao) {
    if (envioEmAndamento.current) return
    envioEmAndamento.current = true
    definirErroDesistencia(null)
    definirDesistindo(true)
    try {
      const resposta = await cancelarMediacao(mediacao.id)
      if (resposta.erro || !resposta.dados) {
        if (resposta.erro?.codigo === 'MEDIACAO_CONFLITANTE') {
          avisar.erro('Não é mais possível desistir desta mediação', resposta.erro.mensagem)
          definirConfirmandoDesistencia(false)
          definirAberta(null)
          consultarNovamente()
          return
        }
        definirErroDesistencia(resposta.erro?.mensagem ?? 'Não foi possível desistir da mediação. Tente novamente.')
        return
      }
      definirConfirmandoDesistencia(false)
      definirAberta(resposta.dados)
      avisar.sucesso('Mediação encerrada.', 'Se precisar, você pode abrir uma nova mediação para este pedido.')
    } catch {
      definirErroDesistencia('Não foi possível desistir da mediação. Tente novamente.')
    } finally {
      envioEmAndamento.current = false
      definirDesistindo(false)
    }
  }

  function abrirNovaMediacao() {
    definirErroDesistencia(null)
    definirAberta(null)
  }

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (envioEmAndamento.current) return

    const motivoEscolhido = motivos.find((m) => m.chave === motivo)
    const problemaMotivo = motivoEscolhido ? null : 'Escolha o que aconteceu com o pedido'
    const problemaRelato = relato.trim() ? null : 'Descreva o que aconteceu. Essa é a primeira informação analisada pela equipe do Balaio'
    definirErroMotivo(problemaMotivo)
    definirErroRelato(problemaRelato)

    if (problemaMotivo || problemaRelato) {
      if (problemaMotivo) {
        document.getElementById(`motivo-${motivos[0].chave}`)?.focus()
      } else {
        document.getElementById('mediacao-relato')?.focus()
      }
      avisar.erro('Revise os campos destacados', 'Selecione o motivo e descreva o que aconteceu.')
      return
    }

    const solucaoDesejada = solucoes.find((s) => s.chave === solucao)?.rotulo
    envioEmAndamento.current = true
    definirSalvando(true)
    try {
      const resposta = await criarMediacao({
        pedido: pedidoId,
        assunto: motivoEscolhido!.assunto,
        relato: solucaoDesejada ? `${relato.trim()}

Solução desejada: ${solucaoDesejada}` : relato.trim(),
      })
      if (resposta.erro?.codigo === 'MEDIACAO_EXISTENTE') {
        avisar.info('Este pedido já tem uma mediação aberta', 'Confira abaixo o andamento.')
        consultarNovamente()
        return
      }
      if (resposta.erro || !resposta.dados) { avisar.erro('Não foi possível abrir a mediação', resposta.erro?.mensagem ?? 'Tente novamente em instantes.'); return }
      avisar.sucesso('Mediação aberta.', 'A equipe do Balaio e o artesão foram notificados.')
      definirAberta(resposta.dados)
    } finally {
      envioEmAndamento.current = false
      definirSalvando(false)
    }
  }

  if (consulta === 'carregando' && !aberta) return <EstadoCarregando rotulo="Carregando as mediações do pedido…" cartoes={1} />
  if (consulta === 'erro' && !aberta) return <EstadoErro mensagem={erroConsulta ?? undefined} aoTentarNovamente={consultarNovamente} />

  if (aberta?.estado === 'cancelada') {
    const situacao = situacaoDaMediacao(aberta)
    return (
      <section className="cartao">
        <span className={`selo ${CLASSE_DO_SELO_DA_MEDIACAO[situacao.tom]} cartao-disputa-selo abaixo-3`}>
          <span className="selo-ponto" />
          {situacao.rotulo}
        </span>
        <h2 className="secao-titulo">Você desistiu desta mediação</h2>
        <p className="texto-suave abaixo-4">
          A mediação <strong>{codigoDoPedido(aberta.id)}</strong>, sobre o pedido {codigoDoPedido(aberta.pedido)}, foi encerrada sem decisão
          {aberta.canceladaEm ? ` em ${aberta.canceladaEm}` : ''}. Se o problema continuar, você pode abrir uma nova
          mediação para este pedido.
        </p>
        <div className="acoes-linha acoes-empilhaveis">
          <button type="button" className="botao botao-primario" onClick={abrirNovaMediacao}>
            Abrir nova mediação
          </button>
          <Link href={`/orders/${aberta.pedido}`} className="botao botao-fantasma">
            Voltar ao pedido
          </Link>
        </div>
      </section>
    )
  }

  if (aberta) {
    const situacao = situacaoDaMediacao(aberta)
    const podeDesistir = mediacaoAceitaCancelamento(aberta)
    return (
      <section className="cartao">
        <span className={`selo ${CLASSE_DO_SELO_DA_MEDIACAO[situacao.tom]} cartao-disputa-selo abaixo-3`}>
          <span className="selo-ponto" />
          {situacao.rotulo}
        </span>
        <h2 className="secao-titulo">{situacao.encerrada ? 'Sua mediação foi concluída' : 'Recebemos sua solicitação de mediação'}</h2>
        <p className="texto-suave abaixo-4">
          Sua mediação foi registrada com o protocolo <strong>{codigoDoPedido(aberta.id)}</strong>, referente ao pedido {codigoDoPedido(aberta.pedido)}
          {aberta.aberta ? `, aberta em ${aberta.aberta}` : ''}.
        </p>
        <dl className="abaixo-4">
          <dt className="dado-rotulo">Motivo</dt>
          <dd className="dado-valor abaixo-2">{aberta.assunto}</dd>
          <dt className="dado-rotulo">Decisão da plataforma</dt>
          <dd className="dado-valor">{situacao.decisao ?? 'Aguardando decisão.'}</dd>
          {situacao.decisao && aberta.motivoDecisao && (
            <dd className="texto-suave acima-2" style={{ whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>
              Motivo: {aberta.motivoDecisao}
            </dd>
          )}
        </dl>
        {!situacao.encerrada && (
          <>
            <h3 className="campo-rotulo abaixo-2">Próximos passos</h3>
            <ol className="lista-passos-evento abaixo-4">
              <li>O artesão é notificado e tem 48 horas para responder.</li>
              <li>Enquanto isso, o pagamento ao ateliê fica retido pelo Balaio.</li>
              <li>Se não houver acordo, a equipe do Balaio decide com base na conversa e nas fotos do pedido.</li>
            </ol>
          </>
        )}
        <div className="acoes-linha acoes-empilhaveis">
          <Link href={`/orders/${aberta.pedido}`} className="botao botao-primario">
            Voltar ao pedido
          </Link>
          <Link href="/orders" className="botao botao-fantasma">
            Meus pedidos
          </Link>
          {podeDesistir && !confirmandoDesistencia && (
            <button
              type="button"
              className="botao botao-fantasma"
              onClick={() => {
                definirErroDesistencia(null)
                definirConfirmandoDesistencia(true)
              }}
            >
              Desistir da mediação
            </button>
          )}
        </div>
        {podeDesistir && confirmandoDesistencia && (
          <div className="cancelamento-confirmacao acima-4" role="region" aria-labelledby="titulo-desistir-mediacao">
            <span className="cancelamento-confirmacao-icone" aria-hidden="true">
              <IconeAviso tamanho={20} />
            </span>
            <div>
              <h3 id="titulo-desistir-mediacao">Desistir desta mediação?</h3>
              <p>
                O caso será encerrado sem decisão, e o pedido continuará como está. Se precisar, você poderá abrir uma
                nova mediação depois.
              </p>
              {erroDesistencia && <p className="cancelamento-erro" role="alert">{erroDesistencia}</p>}
              <div className="cancelamento-acoes">
                <button
                  type="button"
                  className="botao botao-fantasma"
                  disabled={desistindo}
                  onClick={() => {
                    definirErroDesistencia(null)
                    definirConfirmandoDesistencia(false)
                  }}
                >
                  Manter mediação
                </button>
                <button type="button" className="botao botao-perigo" disabled={desistindo} onClick={() => void desistir(aberta)}>
                  {desistindo ? 'Encerrando…' : 'Desistir da mediação'}
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    )
  }

  return (
    <form className="cartao" onSubmit={enviar} noValidate>
      {pecaNome && (
        <div className="resumo-peca-formulario">
          <div className="resumo-peca-figura">
            <Foto nome={pecaNome} imagem={pecaImagem} decorativa />
          </div>
          <div className="encolhivel">
            <p className="texto-forte">{pecaNome}</p>
            <p className="autoria">Pedido {codigoDoPedido(pedidoId)}</p>
          </div>
        </div>
      )}

      <fieldset className="campo">
        <legend className="campo-rotulo">O que aconteceu?</legend>
        <div className="lista-radios">
          {motivos.map((item) => (
            <label key={item.chave} className="opcao-radio">
              <input
                type="radio"
                id={`motivo-${item.chave}`}
                name="motivo"
                value={item.chave}
                checked={motivo === item.chave}
                onChange={() => {
                  definirMotivo(item.chave)
                  definirErroMotivo(null)
                }}
              />
              <span>{item.rotulo}</span>
            </label>
          ))}
        </div>
        {erroMotivo && (
          <p className="campo-erro acima-2" role="status">
            {erroMotivo}
          </p>
        )}
      </fieldset>

      <Campo
        rotulo="Conte o que aconteceu"
        ajuda="Se precisar enviar fotos, use a conversa do pedido."
        id="mediacao-relato"
        erro={erroRelato ?? undefined}
      >
        <textarea
          id="mediacao-relato"
          placeholder="Ex.: o prazo de entrega era 26 de março. Enviei duas mensagens ao artesão e não tive resposta."
          value={relato}
          onChange={(e) => {
            definirRelato(e.target.value)
            definirErroRelato(null)
          }}
        />
      </Campo>

      <fieldset className="campo">
        <legend className="campo-rotulo">O que resolveria para você?</legend>
        <div className="lista-radios">
          {solucoes.map((item) => (
            <label key={item.chave} className="opcao-radio">
              <input
                type="radio"
                name="solucao"
                value={item.chave}
                checked={solucao === item.chave}
                onChange={() => definirSolucao(item.chave)}
              />
              <span>{item.rotulo}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="acoes-linha acoes-empilhaveis acima-4">
        <button disabled={salvando} type="submit" className="botao botao-primario">
          Abrir mediação
        </button>
        <Link href={`/orders/${pedidoId}`} className="botao botao-fantasma">
          Voltar ao pedido
        </Link>
      </div>
    </form>
  )
}
