'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Retrato } from '@/components/ui/Basicos'
import { imagemReal } from '@/utils/imagem'
import { IconeEnviar } from '@/components/ui/Icones'
import { avisar } from '@/components/feedback/Avisos'
import {
  criarPergunta, listarPerguntas, responderPergunta, TAMANHO_PAGINA_PERGUNTAS, type PerguntaPublica,
} from '@/services/api/perguntas.servico'
import { rotaDeLogin } from '@/services/sessao/cookie'
import { useSessao } from '@/store/sessao'

const formatoDataPergunta = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium', timeZone: 'America/Recife' })

function DataDaConversa({ valor, prefixo }: { valor?: string | null; prefixo: string }) {
  if (!valor) return null
  const data = new Date(valor)
  if (Number.isNaN(data.getTime())) return null
  return (
    <time dateTime={valor}>
      <span aria-hidden>· </span>
      <span className="so-leitor">{prefixo} </span>
      {formatoDataPergunta.format(data)}
    </time>
  )
}

function unirSemRepetir(atuais: PerguntaPublica[], novas: PerguntaPublica[]): PerguntaPublica[] {
  const vistas = new Set(atuais.map((pergunta) => pergunta.id))
  return [...atuais, ...novas.filter((pergunta) => !vistas.has(pergunta.id))]
}

type Props = {
  iniciais: PerguntaPublica[]
  erroCarregamento?: string
  slug: string
  artesaoSlug?: string
  artesaoNome?: string
  artesaoImagem?: string
}

export default function PerguntasPublicas({ iniciais, erroCarregamento, slug, artesaoSlug, artesaoNome, artesaoImagem }: Props) {
  const caminho = usePathname()
  const { sessao } = useSessao()
  const ehDonoDaPeca = sessao?.papel === 'artesao' && sessao.artesao === artesaoSlug
  const [perguntas, definirPerguntas] = useState(iniciais)
  const [texto, definirTexto] = useState('')
  const [erro, definirErro] = useState<string | null>(null)
  const [respondendo, definirRespondendo] = useState<string | null>(null)
  const [rascunhoResposta, definirRascunhoResposta] = useState('')
  const [enviandoPergunta, definirEnviandoPergunta] = useState(false)
  const [enviandoResposta, definirEnviandoResposta] = useState(false)
  const envioPerguntaEmAndamento = useRef(false)
  const envioRespostaEmAndamento = useRef(false)
  const campoResposta = useRef<HTMLInputElement>(null)
  const [proximaPagina, definirProximaPagina] = useState(1)
  const [haMaisPerguntas, definirHaMaisPerguntas] = useState(iniciais.length >= TAMANHO_PAGINA_PERGUNTAS)
  const [carregandoMais, definirCarregandoMais] = useState(false)
  const [erroMais, definirErroMais] = useState<string | null>(null)
  const carregamentoEmAndamento = useRef(false)

  useEffect(() => {
    definirPerguntas(iniciais)
    definirProximaPagina(1)
    definirHaMaisPerguntas(iniciais.length >= TAMANHO_PAGINA_PERGUNTAS)
    definirErroMais(null)
  }, [iniciais])

  useEffect(() => {
    if (respondendo) campoResposta.current?.focus()
  }, [respondendo])

  const todas = perguntas

  async function verMaisPerguntas() {
    if (carregamentoEmAndamento.current) return
    carregamentoEmAndamento.current = true
    definirCarregandoMais(true)
    definirErroMais(null)
    try {
      const resposta = await listarPerguntas(slug, proximaPagina)
      if (resposta.erro || !resposta.dados) {
        definirErroMais(resposta.erro?.mensagem ?? 'Não foi possível carregar mais perguntas. Tente novamente.')
        return
      }
      const pagina = resposta.dados
      definirPerguntas((atuais) => unirSemRepetir(atuais, pagina))
      definirProximaPagina((atual) => atual + 1)
      definirHaMaisPerguntas(pagina.length >= TAMANHO_PAGINA_PERGUNTAS)
    } finally {
      carregamentoEmAndamento.current = false
      definirCarregandoMais(false)
    }
  }

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (!sessao || envioPerguntaEmAndamento.current) return
    const textoEnviado = texto
    const limpo = texto.trim()
    if (!limpo) {
      definirErro('Escreva sua pergunta antes de enviar.')
      return
    }
    definirErro(null)
    envioPerguntaEmAndamento.current = true
    definirEnviandoPergunta(true)
    try {
      const resposta = await criarPergunta(slug, limpo)
      if (!resposta.dados) return avisar.erro('Não foi possível enviar a pergunta', resposta.erro?.mensagem)
      const nova = resposta.dados
      definirPerguntas((atuais) => unirSemRepetir(atuais, [nova]))
      definirTexto((atual) => atual === textoEnviado ? '' : atual)
      avisar.sucesso('Pergunta enviada.', 'Ela já está visível nesta página com o seu nome.')
    } finally {
      envioPerguntaEmAndamento.current = false
      definirEnviandoPergunta(false)
    }
  }

  async function responder(evento: FormEvent<HTMLFormElement>, pergunta: PerguntaPublica) {
    evento.preventDefault()
    const limpo = rascunhoResposta.trim()
    if (!limpo || envioRespostaEmAndamento.current) return
    envioRespostaEmAndamento.current = true
    definirEnviandoResposta(true)
    try {
      const resposta = await responderPergunta(slug, pergunta.id, limpo)
      if (!resposta.dados) return avisar.erro('Não foi possível publicar a resposta', resposta.erro?.mensagem)
      const atualizada = resposta.dados
      definirPerguntas((atuais) => atuais.map((item) => item.id === pergunta.id ? atualizada : item))
      definirRespondendo((atual) => atual === pergunta.id ? null : atual)
      definirRascunhoResposta('')
      avisar.sucesso('Resposta publicada.', 'Ela já está visível para quem acessar esta peça.')
    } finally {
      envioRespostaEmAndamento.current = false
      definirEnviandoResposta(false)
    }
  }

  const perguntasSemResposta = todas.filter((pergunta) => !pergunta.resposta).length

  return (
    <>
      <h2 className="secao-titulo">Perguntas e respostas{erroCarregamento ? '' : ` (${todas.length}${haMaisPerguntas ? '+' : ''})`}</h2>
      {erroCarregamento && <p className="aviso abaixo-3" role="status">{erroCarregamento}</p>}

      <ul
        className={`lista-perguntas${todas.length > 3 ? ' lista-perguntas-rolavel' : ''}`}
        tabIndex={todas.length > 3 ? 0 : undefined}
        aria-label={todas.length > 3 ? 'Lista de perguntas, role para ver todas' : undefined}
      >
        {todas.map((p) => (
          <li className="fio-pergunta" key={p.id}>
            <div className="pergunta-bloco">
              <Retrato imagem={imagemReal(p.autorImagem)} tamanho={28} />
              <div className="encolhivel">
                <p className="pergunta-autor">
                  {p.autor ?? 'Visitante'}
                  <DataDaConversa valor={p.criadaEm} prefixo="Perguntado em" />
                </p>
                <p className="balao balao-pergunta">{p.pergunta}</p>
              </div>
            </div>

            {p.resposta ? (
              <div className="resposta-artesao">
                <Retrato imagem={artesaoImagem} tamanho={28} />
                <div className="encolhivel">
                  <p className="resposta-autor">
                    {artesaoNome}
                    <span className="selo selo-encomenda">Artesão</span>
                    <DataDaConversa valor={p.respondidaEm} prefixo="Respondido em" />
                  </p>
                  <p className="balao balao-resposta">{p.resposta}</p>
                </div>
              </div>
            ) : respondendo === p.id ? (
              <form className="conversa-envio resposta-envio" onSubmit={(e) => responder(e, p)}>
                <label className="so-leitor" htmlFor={`responder-${p.id}`}>
                  Escreva a resposta do artesão
                </label>
                <input
                  id={`responder-${p.id}`}
                  ref={campoResposta}
                  className="campo-select"
                  placeholder="Escreva sua resposta"
                  value={rascunhoResposta}
                  disabled={enviandoResposta}
                  enterKeyHint="send"
                  onChange={(evento) => definirRascunhoResposta(evento.target.value)}
                />
                <button type="submit" className="botao botao-primario" disabled={enviandoResposta} aria-label="Publicar resposta">
                  <IconeEnviar />
                </button>
                <button
                  type="button"
                  className="botao botao-fantasma"
                  disabled={enviandoResposta}
                  onClick={() => {
                    definirRespondendo(null)
                    definirRascunhoResposta('')
                  }}
                >
                  Cancelar
                </button>
              </form>
            ) : (
              <p className="pergunta-aguardando">
                <span className="selo selo-neutro">Aguardando resposta do artesão</span>
                {ehDonoDaPeca && (
                  <button
                    type="button"
                    className="botao botao-secundario botao-compacto"
                    disabled={enviandoResposta}
                    onClick={() => {
                      if (envioRespostaEmAndamento.current) return
                      definirRespondendo(p.id)
                      definirRascunhoResposta('')
                    }}
                  >
                    Responder pergunta
                  </button>
                )}
              </p>
            )}
          </li>
        ))}
      </ul>

      {haMaisPerguntas && !erroCarregamento && (
        <div className="acima-3">
          <button type="button" className="botao botao-secundario" onClick={() => void verMaisPerguntas()}
            disabled={carregandoMais} aria-busy={carregandoMais}>
            {carregandoMais ? 'Carregando perguntas…' : 'Ver mais perguntas'}
          </button>
          {erroMais && <p className="campo-erro acima-2" role="alert">{erroMais}</p>}
        </div>
      )}

      {ehDonoDaPeca ? (
        <p className="aviso acima-4" role="note">
          {perguntasSemResposta === 0
            ? 'Esta peça é do seu ateliê. Quando um comprador fizer uma pergunta, ela aparece aqui com o botão “Responder pergunta”.'
            : `Esta peça é do seu ateliê. Para responder, use o botão “Responder pergunta” abaixo de cada pergunta. ${perguntasSemResposta === 1 ? 'Há 1 pergunta aguardando sua resposta.' : `Há ${perguntasSemResposta} perguntas aguardando sua resposta.`}`}
        </p>
      ) : sessao ? (
        <>
        <form className="conversa-envio acima-4" onSubmit={enviar} noValidate>
          <label className="so-leitor" htmlFor="nova-pergunta">
            Escreva sua pergunta
          </label>
          <input
            id="nova-pergunta"
            className="campo-select"
            placeholder="Pergunte sobre a peça, o prazo ou a entrega"
            value={texto}
            enterKeyHint="send"
            onChange={(evento) => {
              definirTexto(evento.target.value)
              if (erro) definirErro(null)
            }}
          />
          <button type="submit" className="botao botao-primario" disabled={enviandoPergunta} aria-label="Enviar pergunta">
            <IconeEnviar />
          </button>
        </form>

        {erro && (
          <p className="campo-erro acima-2" role="status">
            {erro}
          </p>
        )}

          <p className="campo-ajuda acima-2">Perguntas e respostas ficam visíveis para todos os visitantes.</p>
        </>
      ) : (
        <p className="campo-ajuda acima-4">
          <Link href={rotaDeLogin(caminho)}>Entre na sua conta</Link> para perguntar ao artesão.
        </p>
      )}
    </>
  )
}
