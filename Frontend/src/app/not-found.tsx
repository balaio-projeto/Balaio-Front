import type { Metadata } from 'next'
import Link from 'next/link'
import TelaDeAviso from '@/components/feedback/TelaDeAviso'
import Trama404 from '@/components/feedback/Trama404'
import Pagina from '@/components/layout/Pagina'

export const metadata: Metadata = { title: 'Página não encontrada' }

export default function NaoEncontrada() {
  return (
    <Pagina>
      <TelaDeAviso
        arte={<Trama404 />}
        titulo="Página não encontrada"
        descricao="O endereço pode estar errado ou o conteúdo saiu do ar. Peças únicas deixam o catálogo quando são vendidas."
        acoes={
          <>
            <Link href="/" className="botao botao-primario">
              Voltar ao início
            </Link>
            <Link href="/search" className="botao botao-secundario">
              Ver todo o catálogo
            </Link>
          </>
        }
      />
    </Pagina>
  )
}
