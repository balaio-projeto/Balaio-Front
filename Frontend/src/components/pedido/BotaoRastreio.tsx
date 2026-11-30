'use client'

import type { ReactNode } from 'react'
import { avisar } from '@/components/feedback/Avisos'

export default function BotaoRastreio({ codigo, transportadora, className, children }: {
  codigo?: string
  transportadora?: string
  className?: string
  children: ReactNode
}) {
  async function copiar() {
    if (!codigo) return avisar.info('O código de rastreio ainda não foi informado pelo artesão.')
    try {
      await navigator.clipboard.writeText(codigo)
      avisar.sucesso('Código de rastreio copiado.', `Use ${codigo} no site da ${transportadora ?? 'transportadora'}.`)
    } catch {
      avisar.erro('Não foi possível copiar o código', `Selecione e copie manualmente: ${codigo}`)
    }
  }

  return <button type="button" className={className} onClick={copiar}>{children}</button>
}
