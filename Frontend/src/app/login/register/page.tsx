import Link from 'next/link'
import type { Metadata } from 'next'
import LayoutAuth from '@/components/auth/LayoutAuth'
import FormCadastro from '@/components/forms/FormCadastro'
import { obterReferencias } from '@/services/api/referencias.servico'

export const metadata: Metadata = {
  title: 'Criar conta',
  description: 'Crie sua conta de comprador ou de artesão no Balaio.',
}

const vantagens = [
  'Uma única conta para comprar e vender',
  'Artesãos sem CNPJ também podem vender',
  'Seu ateliê ganha uma página própria com a sua história',
]

export default async function Cadastrar() {
  const { dados } = await obterReferencias()

  return (
    <LayoutAuth
      trilha={[{ texto: 'Início', href: '/' }, { texto: 'Entrar', href: '/login' }, { texto: 'Criar conta' }]}
      titulo="Criar conta"
      frase="Quem faz e quem compra, no mesmo balaio."
      destaques={vantagens}
      rodape={
        <p>
          Já tem conta? <Link href="/login">Entrar</Link>
        </p>
      }
    >
      <FormCadastro tecnicas={dados?.tecnicas ?? []} territorios={dados?.territorios ?? []} />
    </LayoutAuth>
  )
}
