import { Suspense } from 'react'
import type { Metadata } from 'next'
import LayoutAuth from '@/components/auth/LayoutAuth'
import FormRedefinirSenha from '@/components/forms/FormRedefinirSenha'

export const metadata: Metadata = {
  title: 'Redefinir senha',
  description: 'Crie uma nova senha para acessar sua conta no Balaio.',
}

export default function RedefinirSenha() {
  return <LayoutAuth
    trilha={[{ texto: 'Início', href: '/' }, { texto: 'Entrar', href: '/login' }, { texto: 'Redefinir senha' }]}
    titulo="Criar nova senha"
    frase="Defina uma nova senha para voltar a acessar sua conta."
    destaques={['O link é válido por 1 hora', 'Use pelo menos 6 caracteres', 'Depois, entre com a nova senha']}
  >
    <Suspense fallback={<p>Carregando…</p>}><FormRedefinirSenha /></Suspense>
  </LayoutAuth>
}
