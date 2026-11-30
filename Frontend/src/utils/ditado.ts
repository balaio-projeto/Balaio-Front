const FIM_DE_FRASE = /[.!?…]\s*$/

export function acrescentarDitado(atual: string, ditado: string, limite: number): { texto: string; cortado: boolean } {
  const trecho = ditado.trim().replace(/\s+/g, ' ')
  if (!trecho) return { texto: atual, cortado: false }
  const semEspacoNoFim = atual.replace(/[ \t]+$/, '')
  const comecaFrase = !semEspacoNoFim.trim() || FIM_DE_FRASE.test(semEspacoNoFim) || /\n$/.test(semEspacoNoFim)
  const ajustado = comecaFrase ? trecho.charAt(0).toLocaleUpperCase('pt-BR') + trecho.slice(1) : trecho
  const separador = !semEspacoNoFim || /\n$/.test(semEspacoNoFim) ? '' : ' '
  const combinado = `${semEspacoNoFim}${separador}${ajustado}`
  if (combinado.length <= limite) return { texto: combinado, cortado: false }
  return { texto: combinado.slice(0, limite), cortado: true }
}
