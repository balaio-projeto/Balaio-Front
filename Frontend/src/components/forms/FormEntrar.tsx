'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { Campo } from '@/components/ui/Basicos'
import { CampoSenha } from '@/components/ui/CampoSenha'
import { avisar } from '@/components/feedback/Avisos'
import { IconeAviso } from '@/components/ui/Icones'
import { destinoInicial, sessaoDoUsuario } from '@/services/sessao/cookie'
import { useSessao } from '@/store/sessao'
import { validarEmail, validarObrigatorio } from '@/utils/validacao'
import { entrar as entrarNaConta } from '@/services/api/conta.servico'
import {
  acessoFoiPausado,
  mensagemDeAcessoPausado,
  TEXTO_LINK_REDEFINIR_SENHA,
  textoAntesDoLinkDeRedefinicao,
} from '@/utils/acessoPausado'

type AcessoPausado = { segundosParaNovaTentativa?: number }

export default function FormEntrar({ proximo }: { proximo?: string }) {
  const roteador = useRouter()
  const { iniciarSessao } = useSessao()
  const [erros, definirErros] = useState<Record<string, string>>({})
  const [enviando, definirEnviando] = useState(false)
  const [erroAcesso, definirErroAcesso] = useState<string | null>(null)
  const [acessoPausado, definirAcessoPausado] = useState<AcessoPausado | null>(null)

  async function entrar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (enviando) return
    const dados = new FormData(evento.currentTarget)
    const email = String(dados.get('email') ?? '')
    const senha = String(dados.get('senha') ?? '')
    const proximosErros: Record<string, string> = {}

    const problemaEmail = validarEmail(email)
    if (problemaEmail) proximosErros['email'] = problemaEmail

    const problemaSenha = validarObrigatorio(senha, 'Informe sua senha')
    if (problemaSenha) proximosErros['senha'] = problemaSenha

    definirErros(proximosErros)
    definirErroAcesso(null)
    definirAcessoPausado(null)
    const primeiro = Object.keys(proximosErros)[0]
    if (primeiro) {
      document.getElementById(primeiro)?.focus()
      avisar.erro('Revise os campos destacados')
      return
    }

    definirEnviando(true)
    const { dados: usuario, erro } = await entrarNaConta({
      email: String(dados.get('email')),
      senha: String(dados.get('senha')),
    })
    definirEnviando(false)
    if (!usuario) {
      if (acessoFoiPausado(erro)) {
        definirAcessoPausado({ segundosParaNovaTentativa: erro?.segundosParaNovaTentativa })
        avisar.erro('Acesso pausado por segurança', mensagemDeAcessoPausado(erro?.segundosParaNovaTentativa))
        return
      }
      definirErroAcesso(erro?.mensagem ?? 'Não foi possível entrar. Verifique o e-mail e a senha e tente novamente.')
      avisar.erro('Não foi possível entrar', erro?.mensagem ?? 'Verifique o e-mail e a senha e tente novamente.')
      return
    }
    const sessao = sessaoDoUsuario(usuario)
    if (!sessao) { definirErroAcesso('Não foi possível concluir o acesso. Tente novamente em instantes.'); return }
    iniciarSessao(sessao)
    avisar.sucesso('Você entrou na sua conta.', `Olá, ${usuario.nome}.`)
    roteador.push(proximo ?? destinoInicial(sessao))
    roteador.refresh()
  }

  return (
    <form className="cartao" onSubmit={entrar} noValidate>
      {acessoPausado && (
        <p className="auth-erro" role="alert">
          <IconeAviso tamanho={18} />
          <span>
            {textoAntesDoLinkDeRedefinicao(acessoPausado.segundosParaNovaTentativa)}
            <Link href="/login/recover">{TEXTO_LINK_REDEFINIR_SENHA}</Link>.
          </span>
        </p>
      )}

      {erroAcesso && (
        <p className="auth-erro" role="alert">
          <IconeAviso tamanho={18} />
          <span>{erroAcesso}</span>
        </p>
      )}

      <Campo rotulo="E-mail" erro={erros['email']} id="email">
        <input id="email" name="email" type="email" autoComplete="email" placeholder="nome@exemplo.com" />
      </Campo>

      <Campo rotulo="Senha" erro={erros['senha']} id="senha">
        <CampoSenha id="senha" name="senha" autoComplete="current-password" enterKeyHint="go" />
      </Campo>

      <button type="submit" className="botao botao-primario botao-largo" disabled={enviando}>
        {enviando ? 'Entrando…' : 'Entrar'}
      </button>

      <p className="voltar-login">
        <Link href="/login/recover">Esqueci minha senha</Link>
      </p>
    </form>
  )
}
