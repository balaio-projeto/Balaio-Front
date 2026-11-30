'use client'

import { useEffect, useRef, useState } from 'react'
import { Mic, Square } from 'lucide-react'

type ResultadoReconhecimento = { isFinal: boolean; 0: { transcript: string } }

type EventoReconhecimento = { resultIndex: number; results: ArrayLike<ResultadoReconhecimento> }

type EventoErroReconhecimento = { error: string }

type Reconhecimento = {
  lang: string
  continuous: boolean
  interimResults: boolean
  onresult: ((evento: EventoReconhecimento) => void) | null
  onerror: ((evento: EventoErroReconhecimento) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
  abort: () => void
}

type ConstrutorReconhecimento = new () => Reconhecimento

type Props = {
  campo: string
  desabilitado?: boolean
  aoDitar: (texto: string) => void
}

const MENSAGENS_DE_ERRO: Record<string, string> = {
  'not-allowed': 'O navegador bloqueou o microfone. Permita o acesso ao microfone para usar o ditado.',
  'service-not-allowed': 'O navegador bloqueou o microfone. Permita o acesso ao microfone para usar o ditado.',
  'no-speech': 'Nenhuma fala foi detectada. Toque em "Ditar por voz" e fale perto do aparelho.',
  'audio-capture': 'Nenhum microfone foi encontrado neste aparelho.',
  network: 'O ditado precisa de conexão com a internet. Verifique a conexão e tente novamente.',
}

function construtorDoNavegador(): ConstrutorReconhecimento | null {
  if (typeof window === 'undefined') return null
  const janela = window as unknown as { SpeechRecognition?: ConstrutorReconhecimento; webkitSpeechRecognition?: ConstrutorReconhecimento }
  return janela.SpeechRecognition ?? janela.webkitSpeechRecognition ?? null
}

export default function BotaoDitar({ campo, desabilitado = false, aoDitar }: Props) {
  const [suportado, definirSuportado] = useState(false)
  const [ouvindo, definirOuvindo] = useState(false)
  const [mensagem, definirMensagem] = useState('')
  const reconhecimento = useRef<Reconhecimento | null>(null)
  const aoDitarAtual = useRef(aoDitar)

  useEffect(() => {
    aoDitarAtual.current = aoDitar
  }, [aoDitar])

  useEffect(() => {
    definirSuportado(Boolean(construtorDoNavegador()))
    return () => {
      reconhecimento.current?.abort()
      reconhecimento.current = null
    }
  }, [])

  useEffect(() => {
    if (desabilitado) reconhecimento.current?.stop()
  }, [desabilitado])

  if (!suportado) return null

  function parar() {
    reconhecimento.current?.stop()
  }

  function comecar() {
    const Construtor = construtorDoNavegador()
    if (!Construtor) return
    const instancia = new Construtor()
    instancia.lang = 'pt-BR'
    instancia.continuous = true
    instancia.interimResults = false
    instancia.onresult = (evento) => {
      const trechos: string[] = []
      for (let indice = evento.resultIndex; indice < evento.results.length; indice += 1) {
        const resultado = evento.results[indice]
        if (resultado.isFinal) trechos.push(resultado[0].transcript)
      }
      const texto = trechos.join(' ').trim()
      if (texto) aoDitarAtual.current(texto)
    }
    instancia.onerror = (evento) => {
      if (evento.error === 'aborted') return
      definirMensagem(MENSAGENS_DE_ERRO[evento.error] ?? 'Não foi possível usar o ditado. Você pode digitar o texto normalmente.')
    }
    instancia.onend = () => {
      reconhecimento.current = null
      definirOuvindo(false)
      definirMensagem((atual) => (atual.startsWith('Ouvindo') ? 'Ditado encerrado. O texto foi adicionado ao campo.' : atual))
    }
    try {
      instancia.start()
      reconhecimento.current = instancia
      definirOuvindo(true)
      definirMensagem('Ouvindo… Fale com calma. O texto será adicionado ao final do campo.')
    } catch {
      definirMensagem('Não foi possível usar o ditado. Você pode digitar o texto normalmente.')
    }
  }

  return (
    <div className="linha-flex" style={{ gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
      <button
        type="button"
        className="botao botao-fantasma"
        aria-pressed={ouvindo}
        disabled={desabilitado && !ouvindo}
        onClick={ouvindo ? parar : comecar}
      >
        {ouvindo ? <Square size={16} aria-hidden focusable={false} /> : <Mic size={16} aria-hidden focusable={false} />}
        {ouvindo ? 'Parar ditado' : 'Ditar por voz'}
        <span className="so-leitor"> {campo}</span>
      </button>
      <span className="campo-ajuda" aria-live="polite" role="status">
        {mensagem}
      </span>
    </div>
  )
}
