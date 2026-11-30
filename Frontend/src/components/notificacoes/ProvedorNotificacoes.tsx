'use client'

import {
  createContext, useCallback, useContext, useEffect, useMemo, useRef, useState,
  type Dispatch, type ReactNode, type SetStateAction,
} from 'react'
import { useSessao } from '@/store/sessao'
import { listarNotificacoes, type CaixaNotificacoes, type Notificacao } from '@/services/api/notificacoes.servico'
import { lerPreferenciaAvisoVenda, reservarAvisos, textoAvisoVenda, vendasNovas } from './avisoVenda'
import { mostrarNotificacaoVenda, prepararAudio, tocarSomVenda } from './alertaVenda'

const INTERVALO_ATUALIZACAO_MS = 60_000

type ContextoNotificacoes = {
  caixa: CaixaNotificacoes | null
  falhou: boolean
  atualizar: () => Promise<void>
  definirCaixa: Dispatch<SetStateAction<CaixaNotificacoes | null>>
}

const Contexto = createContext<ContextoNotificacoes>({
  caixa: null,
  falhou: false,
  atualizar: async () => {},
  definirCaixa: () => {},
})

export function useNotificacoes() {
  return useContext(Contexto)
}

function armazenamentoLocal(): Storage | null {
  try { return window.localStorage }
  catch { return null }
}

function avisarVendas(novas: Notificacao[]) {
  const armazenamento = armazenamentoLocal()
  if (!lerPreferenciaAvisoVenda(armazenamento)) return
  const reservadas = reservarAvisos(armazenamento, novas.map((venda) => venda.id))
  const vendas = novas.filter((venda) => reservadas.includes(venda.id))
  if (vendas.length === 0) return
  void tocarSomVenda()
  const { titulo, corpo } = textoAvisoVenda(vendas)
  const etiqueta = vendas.length === 1 ? `venda-${vendas[0].id}` : 'vendas-novas'
  void mostrarNotificacaoVenda(titulo, corpo, vendas[0].link, etiqueta)
}

export default function ProvedorNotificacoes({ children }: { children: ReactNode }) {
  const { sessao } = useSessao()
  const contaId = sessao?.id ?? null
  const ehArtesao = sessao?.papel === 'artesao'
  const [caixa, definirCaixa] = useState<CaixaNotificacoes | null>(null)
  const [falhou, definirFalhou] = useState(false)
  const vistas = useRef<Set<string> | null>(null)
  const geracao = useRef(0)
  const emAndamento = useRef<Promise<void> | null>(null)
  const artesaoAtual = useRef(ehArtesao)

  useEffect(() => {
    artesaoAtual.current = ehArtesao
  }, [ehArtesao])

  const atualizar = useCallback(() => {
    if (emAndamento.current) return emAndamento.current
    const geracaoDaBusca = geracao.current
    const tarefa = (async () => {
      const { dados } = await listarNotificacoes()
      if (geracaoDaBusca !== geracao.current) return
      definirFalhou(!dados)
      if (!dados) return
      definirCaixa(dados)
      const conhecidas = vistas.current
      if (!conhecidas) {
        vistas.current = new Set(dados.itens.map((item) => item.id))
        return
      }
      const novas = artesaoAtual.current ? vendasNovas(dados.itens, conhecidas) : []
      for (const item of dados.itens) conhecidas.add(item.id)
      if (novas.length > 0) avisarVendas(novas)
    })().finally(() => {
      if (emAndamento.current === tarefa) emAndamento.current = null
    })
    emAndamento.current = tarefa
    return tarefa
  }, [])

  useEffect(() => {
    geracao.current += 1
    emAndamento.current = null
    vistas.current = null
    definirCaixa(null)
    definirFalhou(false)
    if (!contaId) return
    void atualizar()
    const intervalo = window.setInterval(() => {
      const visivel = document.visibilityState === 'visible'
      if (visivel || (artesaoAtual.current && lerPreferenciaAvisoVenda(armazenamentoLocal()))) void atualizar()
    }, INTERVALO_ATUALIZACAO_MS)
    const aoFocar = () => void atualizar()
    window.addEventListener('focus', aoFocar)
    return () => {
      window.clearInterval(intervalo)
      window.removeEventListener('focus', aoFocar)
    }
  }, [contaId, atualizar])

  useEffect(() => {
    if (!ehArtesao) return
    const liberarSom = () => {
      if (lerPreferenciaAvisoVenda(armazenamentoLocal())) void prepararAudio()
    }
    window.addEventListener('pointerdown', liberarSom, { passive: true })
    window.addEventListener('keydown', liberarSom)
    return () => {
      window.removeEventListener('pointerdown', liberarSom)
      window.removeEventListener('keydown', liberarSom)
    }
  }, [ehArtesao])

  const valor = useMemo(() => ({ caixa, falhou, atualizar, definirCaixa }), [caixa, falhou, atualizar])

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>
}
