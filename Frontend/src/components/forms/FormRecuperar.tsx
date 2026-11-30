'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Campo } from '@/components/ui/Basicos'
import { avisar } from '@/components/feedback/Avisos'
import { validarEmail } from '@/utils/validacao'
import { IconeCheck } from '@/components/ui/Icones'
import { solicitarRecuperacao } from '@/services/api/conta.servico'

export default function FormRecuperar() {
  const [erro, definirErro] = useState<string | null>(null)
  const [enviadoPara, definirEnviadoPara] = useState<string | null>(null)
  const [enviando, definirEnviando] = useState(false)
  const envioEmAndamento = useRef(false)
  const refCartaoSucesso = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (enviadoPara) refCartaoSucesso.current?.focus()
  }, [enviadoPara])

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (envioEmAndamento.current) return
    const email = String(new FormData(evento.currentTarget).get('email') ?? '')
    const problema = validarEmail(email)
    definirErro(problema)
    if (problema) {
      document.getElementById('recuperar-email')?.focus()
      return
    }
    envioEmAndamento.current = true
    definirEnviando(true)
    try {
      const resposta = await solicitarRecuperacao(email)
      if (!resposta.dados) return avisar.erro('Não foi possível enviar o link', resposta.erro?.mensagem ?? 'Verifique sua conexão e tente novamente.')
      definirEnviadoPara(email)
      avisar.sucesso('Solicitação recebida.', 'Se houver uma conta com este e-mail, verifique sua caixa de entrada e a pasta de spam.')
    } finally {
      envioEmAndamento.current = false
      definirEnviando(false)
    }
  }

  if (enviadoPara) {
    return (
      <div className="cartao cartao-auth-sucesso" role="status" tabIndex={-1} ref={refCartaoSucesso}>
        <span className="cabeca-auth-icone cabeca-auth-icone-sucesso">
          <IconeCheck tamanho={26} />
        </span>
        <p className="texto-forte">Verifique seu e-mail</p>
        <p className="autoria">
          Se houver uma conta associada a <strong>{enviadoPara}</strong>, você receberá um link para criar uma nova senha. O link é válido por 1 hora.
        </p>
        <Link href="/login" className="botao botao-secundario botao-largo acima-2">
          Voltar para Entrar
        </Link>
      </div>
    )
  }

  return (
    <form className="cartao" onSubmit={enviar} noValidate>
      <Campo rotulo="E-mail cadastrado" erro={erro ?? undefined} id="recuperar-email">
        <input
          id="recuperar-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="nome@exemplo.com"
          enterKeyHint="send"
          disabled={enviando}
        />
      </Campo>

      <button type="submit" className="botao botao-primario botao-largo" disabled={enviando}>
        {enviando ? 'Enviando…' : 'Enviar link de recuperação'}
      </button>
    </form>
  )
}
