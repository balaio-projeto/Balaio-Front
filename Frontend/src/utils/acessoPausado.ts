import type { ErroApi } from '@/services/api/tipos'

export const CODIGO_MUITAS_TENTATIVAS = 'MUITAS_TENTATIVAS'

export function acessoFoiPausado(erro: ErroApi | null | undefined): boolean {
  return erro?.status === 429 || erro?.codigo === CODIGO_MUITAS_TENTATIVAS
}

export function tempoParaNovaTentativa(segundos?: number): string {
  if (segundos === undefined || !Number.isFinite(segundos) || segundos <= 0) return 'alguns minutos'
  const minutos = Math.ceil(segundos / 60)
  return minutos === 1 ? '1 minuto' : `${minutos} minutos`
}

export const TEXTO_LINK_REDEFINIR_SENHA = 'redefina sua senha'

export function textoAntesDoLinkDeRedefinicao(segundos?: number): string {
  return `Por segurança, o acesso foi pausado após várias tentativas. Tente novamente em ${tempoParaNovaTentativa(segundos)} ou `
}

export function mensagemDeAcessoPausado(segundos?: number): string {
  return `${textoAntesDoLinkDeRedefinicao(segundos)}${TEXTO_LINK_REDEFINIR_SENHA}.`
}
