import type { MedidasPeca } from '@/types/dominio'

export const MEDIDA_MINIMA_CM = 0.1
export const MEDIDA_MAXIMA_CM = 500
export const PESO_MAXIMO_GRAMAS = 100_000
export const LIMITE_MATERIAL = 120
export const LIMITE_MATERIAIS = 50

export type CamposMedidas = { altura: string; largura: string; profundidade: string; peso: string }

const SEPARADOR_MATERIAIS = /[,;\n]+/

export function numeroDoCampo(texto: string): number | null {
  const limpo = texto.trim().replace(/\s/g, '')
  if (!limpo) return null
  if (!/^\d+([.,]\d+)?$/.test(limpo)) return Number.NaN
  return Number(limpo.replace(',', '.'))
}

function casasDecimais(texto: string): number {
  return texto.trim().split(/[.,]/)[1]?.length ?? 0
}

export function validarMedidaCm(texto: string, nome: string): string | null {
  const valor = numeroDoCampo(texto)
  if (valor === null) return null
  if (!Number.isFinite(valor) || valor < MEDIDA_MINIMA_CM || valor > MEDIDA_MAXIMA_CM || casasDecimais(texto) > 2) {
    return `Informe ${nome} em centímetros, com valor entre 0,1 e ${MEDIDA_MAXIMA_CM}. Ex.: 12,5.`
  }
  return null
}

export function numeroDoPeso(texto: string): number | null {
  const limpo = texto.trim().replace(/\s/g, '')
  return numeroDoCampo(/^\d{1,3}(\.\d{3})+$/.test(limpo) ? limpo.replace(/\./g, '') : limpo)
}

export function validarPesoGramas(texto: string): string | null {
  const valor = numeroDoPeso(texto)
  if (valor === null) return null
  if (!Number.isInteger(valor) || valor < 1 || valor > PESO_MAXIMO_GRAMAS) {
    return 'Informe o peso em gramas, usando apenas números inteiros. Ex.: 850 (1 kg = 1.000 g).'
  }
  return null
}

export function medidasDosCampos(campos: CamposMedidas): MedidasPeca {
  const numero = (texto: string, ler = numeroDoCampo) => {
    const valor = ler(texto)
    return valor === null || !Number.isFinite(valor) ? null : valor
  }
  return {
    alturaCm: numero(campos.altura),
    larguraCm: numero(campos.largura),
    profundidadeCm: numero(campos.profundidade),
    pesoGramas: numero(campos.peso, numeroDoPeso),
  }
}

export function textoDoNumero(valor: number | null | undefined): string {
  if (valor == null || !Number.isFinite(valor)) return ''
  return valor.toLocaleString('pt-BR', { maximumFractionDigits: 2, useGrouping: false })
}

export function materiaisDoTexto(texto: string): string[] {
  const vistos = new Set<string>()
  return texto.split(SEPARADOR_MATERIAIS).map((item) => item.trim().replace(/\s+/g, ' ')).filter((item) => {
    const chave = item.toLocaleLowerCase('pt-BR')
    if (!item || vistos.has(chave)) return false
    vistos.add(chave)
    return true
  })
}

export function validarMateriais(texto: string): string | null {
  const materiais = materiaisDoTexto(texto)
  if (materiais.length > LIMITE_MATERIAIS) return `Informe até ${LIMITE_MATERIAIS} materiais.`
  const longo = materiais.find((material) => material.length > LIMITE_MATERIAL)
  if (longo) return `Cada material pode ter até ${LIMITE_MATERIAL} caracteres. Separe os materiais por vírgula.`
  return null
}

export function textoDasMedidas(medidas?: MedidasPeca | null): string | null {
  if (!medidas) return null
  const partes = (
    [
      [medidas.alturaCm, 'altura'],
      [medidas.larguraCm, 'largura'],
      [medidas.profundidadeCm, 'profundidade'],
    ] as const
  ).filter(([valor]) => valor != null && Number.isFinite(valor) && valor > 0)
  if (!partes.length) return null
  const valores = partes.map(([valor]) => textoDoNumero(valor)).join(' × ')
  const nomes = partes.map(([, nome]) => nome).join(' × ')
  return `${valores} cm (${nomes})`
}

export function textoDoPeso(gramas?: number | null): string | null {
  if (gramas == null || !Number.isFinite(gramas) || gramas <= 0) return null
  if (gramas < 1000) return `${textoDoNumero(gramas)} g`
  return `${(gramas / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 2 })} kg`
}
