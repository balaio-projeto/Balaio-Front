'use client'

import Link from 'next/link'
import { useId, useSyncExternalStore } from 'react'
import { Check, Circle } from 'lucide-react'
import { IconeSetaDireita } from '@/components/ui/Icones'
import { textoProgresso, type ChecklistLoja } from './completeLoja'

const EVENTO_OCULTACAO = 'balaio:complete-loja-oculto'

function chaveOculto(slug: string) {
  return `balaio:complete-loja-oculto:${slug}`
}

function lerOculto(slug: string): boolean {
  try { return window.localStorage.getItem(chaveOculto(slug)) === '1' }
  catch { return false }
}

function assinar(avisar: () => void) {
  window.addEventListener(EVENTO_OCULTACAO, avisar)
  window.addEventListener('storage', avisar)
  return () => {
    window.removeEventListener(EVENTO_OCULTACAO, avisar)
    window.removeEventListener('storage', avisar)
  }
}

export default function CompleteSuaLoja({ slug, checklist }: { slug: string; checklist: ChecklistLoja }) {
  const idTitulo = useId()
  const oculto = useSyncExternalStore(assinar, () => lerOculto(slug), () => false)

  if (checklist.completo || oculto) return null

  function ocultar() {
    try { window.localStorage.setItem(chaveOculto(slug), '1') }
    catch {}
    window.dispatchEvent(new Event(EVENTO_OCULTACAO))
  }

  const progresso = textoProgresso(checklist)

  return (
    <section className="cartao abaixo-5 complete-loja" aria-labelledby={idTitulo}>
      <div className="linha-flex linha-entre">
        <div>
          <h2 className="secao-titulo sem-margem" id={idTitulo}>Complete sua loja</h2>
          <p className="texto-suave">Conclua estas etapas para deixar sua loja pronta para vender.</p>
        </div>
        <button type="button" className="botao-texto" onClick={ocultar}>Ocultar lista</button>
      </div>

      <div className="complete-loja-progresso acima-3">
        <p className="texto-forte">{progresso}</p>
        <progress max={checklist.total} value={checklist.concluidos} aria-label={`Progresso: ${progresso}`} />
      </div>

      <ul className="complete-loja-lista acima-3">
        {checklist.itens.map((item) => (
          <li key={item.chave} className={item.concluido ? 'complete-loja-item complete-loja-feito' : 'complete-loja-item'}>
            <span className="complete-loja-marca" aria-hidden>
              {item.concluido ? <Check size={18} strokeWidth={3} /> : <Circle size={18} />}
            </span>
            <div className="encolhivel complete-loja-texto">
              <p className="texto-forte">
                {item.titulo}
                {item.opcional && <span className="texto-suave complete-loja-opcional"> (opcional)</span>}
                <span className="so-leitor">{item.concluido ? ', concluído' : ', pendente'}</span>
              </p>
              {!item.concluido && <p className="texto-suave">{item.motivo}</p>}
            </div>
            {!item.concluido && (
              <Link href={item.href} className="botao botao-secundario botao-compacto">
                {item.acao}
                <IconeSetaDireita />
              </Link>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
