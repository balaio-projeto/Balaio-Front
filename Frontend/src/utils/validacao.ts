export function validarObrigatorio(valor: string, mensagem = 'Preencha este campo'): string | null {
  return valor.trim() ? null : mensagem
}

export function validarComprimento(valor: string, maximo: number, mensagem: string): string | null {
  return valor.trim().length > maximo ? mensagem : null
}

export function validarCEP(valor: string): string | null {
  const limpo = valor.trim()
  const digitos = limpo.replace('-', '')
  return /^\d{5}-?\d{3}$/.test(limpo) && !/^(\d)\1{7}$/.test(digitos) ? null : 'Informe um CEP válido com 8 dígitos, como 50030-230'
}

export function validarEmail(valor: string): string | null {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor.trim()) ? null : 'Informe um e-mail válido, como nome@exemplo.com'
}

export function validarSenha(valor: string): string | null {
  // Mesmo conjunto de espaços de String.isBlank() usado pela política Java; não faz trim da senha.
  const somenteBrancosJava = /^[\u0009-\u000d\u001c-\u0020\u1680\u2000-\u2006\u2008-\u200a\u2028\u2029\u205f\u3000]*$/u
  if (somenteBrancosJava.test(valor)) return 'Informe uma senha'
  if (Array.from(valor).length < 6) return 'A senha precisa ter pelo menos 6 caracteres'
  if (new TextEncoder().encode(valor).length > 72) return 'A senha é longa demais. Use até 72 caracteres, ou menos se usar acentos ou emojis'
  if (/[\p{Cc}\p{Cs}]/u.test(valor)) return 'A senha contém caracteres não permitidos. Use letras, números e símbolos'
  if (senhaFacilDeAdivinhar(valor)) return MENSAGEM_SENHA_FACIL
  return null
}

export const MENSAGEM_SENHA_FACIL = 'Essa senha é fácil de adivinhar. Escolha outra combinação.'

const SENHAS_COMUNS = new Set([
  '123456', '1234567', '12345678', '123456789', '1234567890', '654321', '123123', '123321',
  '112233', '111111', '000000', '121212', '101010', '102030', '147258', '147258369', '159753',
  '159357', '123abc', 'abc123', 'abcd1234', 'a1b2c3', '1q2w3e', '1q2w3e4r', 'qwerty', 'qwerty123',
  'asdfgh', 'asdfghjkl', 'zxcvbn', 'senha', 'senha1', 'senha12', 'senha123', 'senha1234', 'mudar123',
  '123mudar', 'password', 'password1', 'iloveyou', 'brasil', 'brasil123', 'artesanato',
  'artesanato123', 'artesao', 'artesa', 'balaio', 'balaio123', 'pernambuco', 'recife', 'olinda',
  'caruaru', 'admin', 'admin123', 'teste', 'teste123',
])

export function senhaFacilDeAdivinhar(valor: string): boolean {
  const normalizada = valor.toLowerCase()
  const caracteres = Array.from(normalizada)
  return SENHAS_COMUNS.has(normalizada) || new Set(caracteres).size === 1 || sequenciaSimples(caracteres)
}

function sequenciaSimples(caracteres: string[]): boolean {
  if (caracteres.length < 2 || !caracteres.every((caractere) => /^[a-z0-9]$/.test(caractere))) return false
  const codigos = caracteres.map((caractere) => caractere.charCodeAt(0))
  const passo = codigos[1] - codigos[0]
  if (passo !== 1 && passo !== -1) return false
  return codigos.every((codigo, indice) => indice === 0 || codigo - codigos[indice - 1] === passo)
}

export const PRECO_MAXIMO = 1_000_000

export function validarPreco(valor: string): string | null {
  const numero = numeroDoPreco(valor)
  if (!valor.trim() || Number.isNaN(numero) || numero <= 0) return 'Informe um preço válido, como 180,00'
  if (numero > PRECO_MAXIMO) return 'O preço máximo é R$ 1.000.000,00'
  if (casasDecimais(textoDoPreco(valor)) > 2) return 'Use no máximo 2 casas decimais, como 180,50'
  return null
}

const MILHAR_SEM_CENTAVOS = /^-?\d{1,3}(\.\d{3})+$/

function textoDoPreco(valor: string): string {
  const limpo = valor.trim().replace(/[^\d,.-]/g, '')
  if (limpo.includes(',')) return limpo.replace(/\./g, '').replace(',', '.')
  if (MILHAR_SEM_CENTAVOS.test(limpo)) return limpo.replace(/\./g, '')
  return limpo
}

function casasDecimais(texto: string): number {
  const fracao = /\.(\d*)$/.exec(texto)?.[1] ?? ''
  return fracao.replace(/0+$/, '').length
}

export function numeroDoPreco(valor: string): number {
  const texto = textoDoPreco(valor)
  return texto ? Number(texto) : Number.NaN
}

export function validarPrazoDias(valor: string): string | null {
  const numero = Number(valor)
  if (!Number.isInteger(numero) || numero < 1) return 'Informe o prazo em dias, com um número inteiro a partir de 1, como 15'
  if (numero > 120) return 'O prazo máximo é de 120 dias'
  return null
}

export function validarEstado(valor: string): string | null {
  return SIGLAS_ESTADOS.has(valor.trim().toUpperCase()) ? null : 'Selecione o estado na lista'
}
import { SIGLAS_ESTADOS } from '@/constants/estados'
