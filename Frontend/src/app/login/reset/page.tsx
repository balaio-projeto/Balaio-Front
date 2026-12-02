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
    frase="Do barro, da linha e da madeira de Pernambuco, direto de quem faz."
    destaques={['O link é válido por 1 hora e pode ser usado uma única vez']}
  >
    <Suspense fallback={<p>Carregando…</p>}><FormRedefinirSenha /></Suspense>
  </LayoutAuth>
}
