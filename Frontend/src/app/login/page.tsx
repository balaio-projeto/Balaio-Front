import Link from 'next/link'
import type { Metadata } from 'next'
import LayoutAuth from '@/components/auth/LayoutAuth'
import FormEntrar from '@/components/forms/FormEntrar'
import { destinoSeguro } from '@/services/sessao/cookie'

export const metadata: Metadata = {
  title: 'Entrar',
  description: 'Acesse sua conta no Balaio para acompanhar pedidos, conversar com artesãos e gerenciar seu ateliê.',
}

const promessas = [
  'Artesãos verificados pela curadoria do Balaio',
  'Converse com o artesão antes de comprar',
  'O pagamento ao ateliê só é liberado após a entrega',
]

type Props = { searchParams: Promise<{ proximo?: string | string[] }> }

export default async function Entrar({ searchParams }: Props) {
  const { proximo } = await searchParams

  return (
    <LayoutAuth
      trilha={[{ texto: 'Início', href: '/' }, { texto: 'Entrar' }]}
      titulo="Entrar na sua conta"
      apoio={proximo ? 'Para continuar, entre na sua conta. Se a sua sessão expirou, basta entrar novamente.' : undefined}
      frase="Do barro, da linha e da madeira de Pernambuco, direto de quem faz."
      destaques={promessas}
      rodape={
        <p>
          Ainda não tem conta? <Link href="/login/register">Criar conta</Link>
        </p>
      }
    >
      <FormEntrar proximo={destinoSeguro(proximo)} />
    </LayoutAuth>
  )
}
