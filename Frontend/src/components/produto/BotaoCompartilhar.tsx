'use client'

import { Share2 } from 'lucide-react'
import { compartilhamentoCancelado, linkDoWhatsApp, mensagemDeCompartilhamento } from '@/utils/compartilhar'

type Props = {
  titulo: string
  detalhe?: string
  caminho: string
  rotuloAcessivel?: string
  className?: string
}

export default function BotaoCompartilhar({ titulo, detalhe, caminho, rotuloAcessivel, className = 'botao botao-secundario' }: Props) {
  async function compartilhar() {
    const url = new URL(caminho, window.location.origin).toString()
    const texto = detalhe ? `${titulo} — ${detalhe}` : titulo
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: titulo, text: texto, url })
        return
      } catch (erro) {
        if (compartilhamentoCancelado(erro)) return
      }
    }
    const link = document.createElement('a')
    link.href = linkDoWhatsApp(mensagemDeCompartilhamento({ titulo, detalhe, url }))
    link.target = '_blank'
    link.rel = 'noopener noreferrer'
    link.click()
  }

  return (
    <button type="button" className={className} onClick={() => void compartilhar()} aria-label={rotuloAcessivel}>
      <Share2 size={18} aria-hidden focusable={false} />
      Compartilhar
    </button>
  )
}
