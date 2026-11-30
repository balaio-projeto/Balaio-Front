import type { Disponibilidade } from '@/types/dominio'

export const VERSAO_RASCUNHO = 1
export const LIMITE_RASCUNHO_CARACTERES = 3_500_000
const PREFIXO_CHAVE = 'balaio:rascunho-peca'
const DISPONIBILIDADES: Disponibilidade[] = ['disponivel', 'unica', 'encomenda']

export type CamposRascunho = {
  nome: string
  tecnica: string
  tipo: string
  categoria: string
  territorio: string
  historia: string
  materiais: string
  altura: string
  largura: string
  profundidade: string
  peso: string
  prazo: string
  preco: string
  desconto: string
  disponibilidade: Disponibilidade
}

export type FotoRascunho = { id: string; nome: string; url: string }

export type RascunhoPeca = {
  versao: typeof VERSAO_RASCUNHO
  salvoEm: string
  campos: CamposRascunho
  fotos: FotoRascunho[]
  fotosOmitidas: boolean
}

export type Armazenamento = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

export type ResultadoGravacao = 'completo' | 'sem-fotos-novas' | 'falhou'

export function chaveDoRascunho(usuarioId: string, slug?: string | null): string {
  return `${PREFIXO_CHAVE}:${usuarioId}:${slug ? `peca:${slug}` : 'nova'}`
}

function ehTexto(valor: unknown): valor is string {
  return typeof valor === 'string'
}

function camposValidos(valor: unknown): valor is CamposRascunho {
  if (!valor || typeof valor !== 'object') return false
  const campos = valor as Record<string, unknown>
  const textos: (keyof CamposRascunho)[] = [
    'nome', 'tecnica', 'tipo', 'categoria', 'territorio', 'historia', 'materiais',
    'altura', 'largura', 'profundidade', 'peso', 'prazo', 'preco', 'desconto',
  ]
  return textos.every((campo) => ehTexto(campos[campo]))
    && DISPONIBILIDADES.includes(campos.disponibilidade as Disponibilidade)
}

function fotoValida(valor: unknown): valor is FotoRascunho {
  if (!valor || typeof valor !== 'object') return false
  const foto = valor as Record<string, unknown>
  return ehTexto(foto.id) && ehTexto(foto.nome) && ehTexto(foto.url)
}

export function fotoGuardadaNoAparelho(foto: Pick<FotoRascunho, 'url'>): boolean {
  return foto.url.startsWith('data:')
}

export function lerRascunho(armazenamento: Armazenamento | null | undefined, chave: string): RascunhoPeca | null {
  if (!armazenamento) return null
  try {
    const texto = armazenamento.getItem(chave)
    if (!texto) return null
    const dados = JSON.parse(texto) as Partial<RascunhoPeca>
    if (dados.versao !== VERSAO_RASCUNHO || !ehTexto(dados.salvoEm) || Number.isNaN(Date.parse(dados.salvoEm))) return null
    if (!camposValidos(dados.campos) || !Array.isArray(dados.fotos) || !dados.fotos.every(fotoValida)) return null
    return {
      versao: VERSAO_RASCUNHO,
      salvoEm: dados.salvoEm,
      campos: dados.campos,
      fotos: dados.fotos,
      fotosOmitidas: dados.fotosOmitidas === true,
    }
  } catch {
    return null
  }
}

function tentarGravar(armazenamento: Armazenamento, chave: string, rascunho: RascunhoPeca, limite: number): boolean {
  const texto = JSON.stringify(rascunho)
  if (texto.length > limite) return false
  try {
    armazenamento.setItem(chave, texto)
    return true
  } catch {
    return false
  }
}

export function gravarRascunho(
  armazenamento: Armazenamento | null | undefined,
  chave: string,
  rascunho: RascunhoPeca,
  limite: number = LIMITE_RASCUNHO_CARACTERES,
): ResultadoGravacao {
  if (!armazenamento) return 'falhou'
  if (tentarGravar(armazenamento, chave, rascunho, limite)) return 'completo'
  const fotosLeves = rascunho.fotos.filter((foto) => !fotoGuardadaNoAparelho(foto))
  const semFotosNovas = { ...rascunho, fotos: fotosLeves, fotosOmitidas: fotosLeves.length < rascunho.fotos.length || rascunho.fotosOmitidas }
  if (tentarGravar(armazenamento, chave, semFotosNovas, limite)) return 'sem-fotos-novas'
  return 'falhou'
}

export function apagarRascunho(armazenamento: Armazenamento | null | undefined, chave: string): void {
  try {
    armazenamento?.removeItem(chave)
  } catch {
    return
  }
}

export function armazenamentoDoNavegador(): Armazenamento | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage
  } catch {
    return null
  }
}

export function quandoFoiSalvo(iso: string, fuso?: string): string {
  const data = new Date(iso)
  const dia = data.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', timeZone: fuso })
  const hora = data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: fuso })
  return `${dia} às ${hora}`
}

export function arquivoDoDataUrl(url: string, nome: string): File | null {
  const encontrado = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(url)
  if (!encontrado) return null
  try {
    const binario = atob(encontrado[2])
    const bytes = new Uint8Array(binario.length)
    for (let indice = 0; indice < binario.length; indice += 1) bytes[indice] = binario.charCodeAt(indice)
    return new File([bytes], nome, { type: encontrado[1], lastModified: Date.now() })
  } catch {
    return null
  }
}
