import Link from 'next/link'
import type { Metadata } from 'next'
import LayoutAuth from '@/components/auth/LayoutAuth'
import FormRecuperar from '@/components/forms/FormRecuperar'

export const metadata: Metadata = {
  title: 'Recuperar senha',
  description: 'Receba por e-mail um link para criar uma nova senha da sua conta no Balaio.',
}

const ajudas = [
  'O link é enviado para o e-mail cadastrado na conta',
  'O link é válido por 1 hora e pode ser usado uma única vez',
]

export default function Recuperar() {
  return (
    <LayoutAuth
      trilha={[{ texto: 'Início', href: '/' }, { texto: 'Entrar', href: '/login' }, { texto: 'Recuperar senha' }]}
      titulo="Recuperar senha"
      apoio="Informe o e-mail cadastrado. Se houver uma conta associada a ele, enviaremos um link para você criar uma nova senha."
      frase="Recupere o acesso à sua conta em poucos passos."
      destaques={ajudas}
      rodape={
        <p>
          Lembrou a senha? <Link href="/login">Entrar</Link>
        </p>
      }
    >
      <FormRecuperar />
    </LayoutAuth>
  )
}
