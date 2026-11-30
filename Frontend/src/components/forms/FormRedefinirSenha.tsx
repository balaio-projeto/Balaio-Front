'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { Campo } from '@/components/ui/Basicos'
import { CampoSenha } from '@/components/ui/CampoSenha'
import { redefinirSenha, sair } from '@/services/api/conta.servico'
import { useSessao } from '@/store/sessao'
import { validarSenha } from '@/utils/validacao'

export default function FormRedefinirSenha() {
  const parametros = useSearchParams()
  const token = parametros.get('token')
  const redefinidaNaUrl = parametros.get('redefinida') === '1'
  const roteador = useRouter()
  const [erro, definirErro] = useState<string | null>(null)
  const [concluido, definirConcluido] = useState(false)
  const [enviando, definirEnviando] = useState(false)
  const [linkRecusado, definirLinkRecusado] = useState<string | null>(null)
  const { encerrarSessao } = useSessao()

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const campos = new FormData(evento.currentTarget)
    const senha = String(campos.get('senha') ?? '')
    const confirmacao = String(campos.get('confirmacao') ?? '')
    const problemaSenha = validarSenha(senha)
    if (problemaSenha) return definirErro(problemaSenha)
    if (senha !== confirmacao) return definirErro('As senhas não coincidem. Digite a mesma senha nos dois campos.')
    if (!token) return definirErro('Este link é inválido ou expirou. Solicite um novo link de recuperação.')
    definirErro(null)
    definirEnviando(true)
    const resposta = await redefinirSenha(token, senha)
    definirEnviando(false)
    if (resposta.erro?.codigo === 'TOKEN_INVALIDO') return definirLinkRecusado(resposta.erro.mensagem)
    if (!resposta.dados) return definirErro(resposta.erro?.mensagem ?? 'Não foi possível redefinir a senha. Tente novamente em instantes.')
    definirConcluido(true)
    await sair()
    roteador.replace('/login/reset?redefinida=1')
    encerrarSessao()
  }

  if (concluido || redefinidaNaUrl) return <div className="cartao cartao-auth-sucesso" role="status"><p className="texto-forte">Senha redefinida.</p><p>Agora você já pode entrar com a nova senha.</p><Link href="/login" className="botao botao-primario botao-largo">Entrar</Link></div>
  if (!token || linkRecusado) return <div className="cartao" role="alert"><p>{linkRecusado ?? 'Este link é inválido ou expirou. Solicite um novo link de recuperação.'}</p><Link href="/login/recover">Solicitar novo link</Link></div>

  return <form className="cartao" onSubmit={enviar} noValidate>
    <Campo id="nova-senha" rotulo="Nova senha" ajuda="Use pelo menos 6 caracteres. Evite sequências como 123456 e palavras fáceis de adivinhar.">
      <CampoSenha id="nova-senha" name="senha" autoComplete="new-password" minLength={6} required />
    </Campo>
    <Campo id="confirmar-senha" rotulo="Confirme a nova senha">
      <CampoSenha id="confirmar-senha" name="confirmacao" autoComplete="new-password" minLength={6} required />
    </Campo>
    {erro && <p role="alert">{erro}</p>}
    <button className="botao botao-primario botao-largo" disabled={enviando}>{enviando ? 'Salvando…' : 'Salvar nova senha'}</button>
  </form>
}
