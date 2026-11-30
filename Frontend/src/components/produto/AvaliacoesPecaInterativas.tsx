'use client'

import { useRef, useState } from 'react'
import EstadoErro from '@/components/feedback/EstadoErro'
import EstadoVazio from '@/components/feedback/EstadoVazio'
import { Retrato } from '@/components/ui/Basicos'
import { IconeEstrela } from '@/components/ui/Icones'
import {
  descricaoDaFaixa, descricaoDoAspecto, faixasDeCincoAUm, formatarDataAvaliacao, formatarMedia, percentualDaFaixa,
  rotuloAvaliacoes, unirAvaliacoes,
} from '@/components/produto/formatoAvaliacoes'
import {
  listarAvaliacoesDaPeca, type AvaliacaoPublica, type AvaliacoesPublicas, type ResumoAvaliacoes,
} from '@/services/api/avaliacoes.servico'

const NOTA_MAXIMA = 5

function NotaEmEstrelas({ nota, rotulo }: { nota: number; rotulo: string }) {
  const cheias = Math.round(nota)
  return (
    <span className="nota-estrelas" role="img" aria-label={rotulo}>
      {Array.from({ length: NOTA_MAXIMA }, (_, indice) => (
        <span key={indice} className={indice < cheias ? 'nota-estrela-cheia' : 'nota-estrela-vazia'} aria-hidden>
          <IconeEstrela tamanho={16} preenchida={indice < cheias} />
        </span>
      ))}
    </span>
  )
}

function ResumoDasAvaliacoes({ resumo }: { resumo: ResumoAvaliacoes }) {
  const media = resumo.media ?? 0
  return (
    <div className="cartao avaliacoes-resumo">
      <p className="avaliacoes-media">
        <strong>{formatarMedia(media)}</strong>
        <span className="autoria"> de 5</span>
      </p>
      <NotaEmEstrelas nota={media} rotulo={`Média ${formatarMedia(media)} de 5`} />
      <p className="autoria acima-2">{rotuloAvaliacoes(resumo.total)}</p>
      <ul className="avaliacoes-distribuicao" aria-label="Distribuição das notas">
        {faixasDeCincoAUm(resumo).map((faixa) => (
          <li key={faixa.estrelas} className="avaliacoes-faixa">
            <span className="so-leitor">{descricaoDaFaixa(faixa)}</span>
            <span className="avaliacoes-faixa-rotulo" aria-hidden>
              {faixa.estrelas}
              <IconeEstrela tamanho={12} />
            </span>
            <span className="avaliacoes-faixa-trilho" aria-hidden>
              <span
                className="avaliacoes-faixa-preenchida"
                style={{ width: `${percentualDaFaixa(faixa.quantidade, resumo.total)}%` }}
              />
            </span>
            <span className="avaliacoes-faixa-quantidade" aria-hidden>{faixa.quantidade}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function CartaoAvaliacao({ avaliacao }: { avaliacao: AvaliacaoPublica }) {
  const data = formatarDataAvaliacao(avaliacao.criadaEm)
  return (
    <li className="cartao-avaliacao">
      <div className="avaliacao-cabecalho">
        <Retrato tamanho={28} />
        <div className="encolhivel">
          <p className="avaliacao-autor">
            <strong>{avaliacao.autor}</strong>
            {data && (
              <time dateTime={avaliacao.criadaEm}>
                <span aria-hidden>· </span>
                <span className="so-leitor">Avaliado em </span>
                {data}
              </time>
            )}
          </p>
          <NotaEmEstrelas nota={avaliacao.nota} rotulo={`Nota ${avaliacao.nota} de 5`} />
        </div>
      </div>
      {avaliacao.aspectos.length > 0 && (
        <ul className="avaliacao-aspectos" aria-label="Aspectos destacados">
          {avaliacao.aspectos.map((aspecto) => (
            <li key={aspecto} className="selo selo-disponivel">{aspecto}</li>
          ))}
        </ul>
      )}
      {avaliacao.comentario && <p className="avaliacao-comentario">{avaliacao.comentario}</p>}
    </li>
  )
}

type Props = {
  slug: string
  iniciais: AvaliacoesPublicas | null
  erroInicial?: string
}

export default function AvaliacoesPecaInterativas({ slug, iniciais, erroInicial }: Props) {
  const [resumo, definirResumo] = useState(iniciais?.resumo ?? null)
  const [avaliacoes, definirAvaliacoes] = useState(iniciais?.avaliacoes ?? [])
  const [proximaPagina, definirProximaPagina] = useState(1)
  const [haMais, definirHaMais] = useState(iniciais?.temMais ?? false)
  const [erro, definirErro] = useState(erroInicial ?? null)
  const [erroMais, definirErroMais] = useState<string | null>(null)
  const [carregando, definirCarregando] = useState(false)
  const carregamentoEmAndamento = useRef(false)

  async function carregar(pagina: number) {
    if (carregamentoEmAndamento.current) return
    carregamentoEmAndamento.current = true
    definirCarregando(true)
    definirErroMais(null)
    try {
      const resposta = await listarAvaliacoesDaPeca(slug, pagina)
      const dados = resposta.dados
      if (!dados) {
        const mensagem = resposta.erro?.mensagem ?? 'Não foi possível carregar as avaliações. Tente novamente.'
        if (pagina === 0) definirErro(mensagem)
        else definirErroMais(mensagem)
        return
      }
      if (pagina === 0) {
        definirResumo(dados.resumo)
        definirAvaliacoes(dados.avaliacoes)
        definirErro(null)
      } else {
        definirAvaliacoes((atuais) => unirAvaliacoes(atuais, dados.avaliacoes))
      }
      definirProximaPagina(pagina + 1)
      definirHaMais(dados.temMais)
    } finally {
      carregamentoEmAndamento.current = false
      definirCarregando(false)
    }
  }

  if (erro || !resumo) {
    return (
      <div aria-busy={carregando}>
        <EstadoErro mensagem={erro ?? undefined} aoTentarNovamente={() => void carregar(0)} />
      </div>
    )
  }

  if (resumo.total === 0) {
    return (
      <EstadoVazio
        icone={<IconeEstrela tamanho={34} preenchida={false} />}
        titulo="Nenhuma avaliação ainda"
        descricao="Esta peça ainda não foi avaliada. As avaliações são publicadas por compradores após a entrega."
      />
    )
  }

  return (
    <div className="avaliacoes-grade">
      <ResumoDasAvaliacoes resumo={resumo} />

      <div className="encolhivel">
        {resumo.aspectos.length > 0 && (
          <>
            <h3 className="avaliacoes-subtitulo">Aspectos mais elogiados</h3>
            <ul className="avaliacoes-aspectos">
              {resumo.aspectos.map(({ aspecto, quantidade }) => (
                <li key={aspecto} className="chip-aspecto">
                  <span className="so-leitor">{descricaoDoAspecto(aspecto, quantidade)}</span>
                  <span aria-hidden>{aspecto} · {quantidade}</span>
                </li>
              ))}
            </ul>
          </>
        )}

        <ul className="lista-avaliacoes" aria-label="Avaliações">
          {avaliacoes.map((avaliacao) => <CartaoAvaliacao key={avaliacao.id} avaliacao={avaliacao} />)}
        </ul>

        <p className="campo-ajuda acima-3" aria-live="polite">
          Mostrando {avaliacoes.length} de {rotuloAvaliacoes(resumo.total)}
        </p>

        {haMais && (
          <div className="acima-3">
            <button type="button" className="botao botao-secundario" onClick={() => void carregar(proximaPagina)}
              disabled={carregando} aria-busy={carregando}>
              {carregando ? 'Carregando avaliações…' : 'Ver mais avaliações'}
            </button>
            {erroMais && <p className="campo-erro acima-2" role="alert">{erroMais}</p>}
          </div>
        )}
      </div>
    </div>
  )
}
