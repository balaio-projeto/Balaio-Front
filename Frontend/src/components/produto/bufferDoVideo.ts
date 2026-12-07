'use client'

import { useSyncExternalStore } from 'react'

export const FOLGA_PARA_RETOMAR_SEGUNDOS = 5
export const FOLGA_PARA_ADIANTAR_O_PROXIMO_SEGUNDOS = 10
const TOLERANCIA_SEGUNDOS = 0.25

type Midia = Pick<HTMLMediaElement, 'buffered' | 'currentTime' | 'duration'>

export function folgaAFrente({ buffered, currentTime }: Midia): number {
  for (let trecho = 0; trecho < buffered.length; trecho++) {
    const comecaAntes = buffered.start(trecho) <= currentTime + TOLERANCIA_SEGUNDOS
    if (comecaAntes && buffered.end(trecho) > currentTime) return buffered.end(trecho) - currentTime
  }
  return 0
}

export function temFolga(midia: Midia, segundos: number): boolean {
  if (!Number.isFinite(midia.duration)) return false
  const restante = midia.duration - midia.currentTime - TOLERANCIA_SEGUNDOS
  return folgaAFrente(midia) >= Math.min(segundos, restante)
}

let videoEmFocoComFolga = false
const ouvintes = new Set<() => void>()

export function informarFolgaDoVideoEmFoco(comFolga: boolean) {
  if (comFolga === videoEmFocoComFolga) return
  videoEmFocoComFolga = comFolga
  for (const ouvinte of ouvintes) ouvinte()
}

function inscrever(ouvinte: () => void) {
  ouvintes.add(ouvinte)
  return () => {
    ouvintes.delete(ouvinte)
  }
}

export function useFolgaDoVideoEmFoco(): boolean {
  return useSyncExternalStore(inscrever, () => videoEmFocoComFolga, () => false)
}
