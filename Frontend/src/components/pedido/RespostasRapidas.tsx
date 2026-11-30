'use client'

import { useId, useState, useSyncExternalStore } from 'react'
import { BookmarkPlus, X } from 'lucide-react'
import { avisar } from '@/components/feedback/Avisos'
import { useSessao } from '@/store/sessao'
import {
  MODELOS_PRONTOS, adicionarModelo, generalizarNome, lerModelosProprios, preencherModelo, removerModelo, serializarModelos,
  type ModeloResposta,
} from './modelosResposta'

const EVENTO_MODELOS = 'balaio:respostas-rapidas-alteradas'
const SEM_MODELOS = '[]'

function chaveModelos(contaId: string | null) {
  return `balaio:respostas-rapidas:${contaId ?? 'aparelho'}`
}

function lerBruto(chave: string): string {
  try { return window.localStorage.getItem(chave) ?? SEM_MODELOS }
  catch { return SEM_MODELOS }
}

function gravar(chave: string, modelos: ModeloResposta[]): boolean {
  try {
    window.localStorage.setItem(chave, serializarModelos(modelos))
  } catch {
    return false
  }
  window.dispatchEvent(new Event(EVENTO_MODELOS))
  return true
}

function assinar(avisarMudanca: () => void) {
  window.addEventListener(EVENTO_MODELOS, avisarMudanca)
  window.addEventListener('storage', avisarMudanca)
  return () => {
    window.removeEventListener(EVENTO_MODELOS, avisarMudanca)
    window.removeEventListener('storage', avisarMudanca)
  }
}

type Props = {
  nomeComprador?: string
  rascunho: string
  aoEscolher: (texto: string) => void
}

export default function RespostasRapidas({ nomeComprador, rascunho, aoEscolher }: Props) {
  const { sessao } = useSessao()
  const chave = chaveModelos(sessao?.id ?? null)
  const idTitulo = useId()
  const bruto = useSyncExternalStore(assinar, () => lerBruto(chave), () => SEM_MODELOS)
  const proprios = lerModelosProprios(bruto)
  const [erro, definirErro] = useState<string | null>(null)

  function salvarRascunho() {
    const { modelos, erro: problema } = adicionarModelo(proprios, generalizarNome(rascunho, nomeComprador))
    definirErro(problema)
    if (problema) return
    if (!gravar(chave, modelos)) {
      definirErro('Não foi possível salvar o modelo neste aparelho. Verifique se o navegador permite salvar dados deste site.')
      return
    }
    avisar.sucesso('Modelo salvo neste aparelho.')
  }

  function apagar(modelo: ModeloResposta) {
    definirErro(null)
    if (gravar(chave, removerModelo(proprios, modelo.id))) avisar.info('Modelo excluído.', modelo.rotulo)
  }

  return (
    <div className="respostas-rapidas" role="group" aria-labelledby={idTitulo}>
      <p className="dado-rotulo" id={idTitulo}>Respostas rápidas</p>
      <p className="campo-ajuda">Selecione um modelo para preencher a mensagem e revise o texto antes de enviar.</p>
      <ul className="respostas-rapidas-lista">
        {MODELOS_PRONTOS.map((modelo) => (
          <li key={modelo.id}>
            <button type="button" className="chip-filtro" onClick={() => aoEscolher(preencherModelo(modelo.texto, nomeComprador))}>
              {modelo.rotulo}
            </button>
          </li>
        ))}
        {proprios.map((modelo) => (
          <li key={modelo.id} className="resposta-propria">
            <button type="button" className="chip-filtro chip-filtro-ativo" title={modelo.texto}
              onClick={() => aoEscolher(preencherModelo(modelo.texto, nomeComprador))}>
              {modelo.rotulo}
            </button>
            <button type="button" className="resposta-propria-apagar" aria-label={`Excluir modelo: ${modelo.rotulo}`}
              title="Excluir modelo" onClick={() => apagar(modelo)}>
              <X size={16} aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      {rascunho.trim() && (
        <button type="button" className="botao-texto" onClick={salvarRascunho}>
          <BookmarkPlus size={16} aria-hidden />
          Salvar mensagem como modelo
        </button>
      )}
      {erro && <p className="campo-erro" role="alert">{erro}</p>}
    </div>
  )
}
