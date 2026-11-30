import type { Metadata } from 'next'
import Pagina from '@/components/layout/Pagina'
import { Migalhas } from '@/components/ui/Basicos'
import ItensSacola from '@/components/carrinho/ItensSacola'

export const metadata: Metadata = {
  title: 'Sua sacola',
  description: 'Revise as peças escolhidas, as quantidades e o valor estimado antes de finalizar a compra.',
}

export default function Sacola() {
  return (
    <Pagina>
      <Migalhas trilha={[{ texto: 'Início', href: '/' }, { texto: 'Sacola' }]} />
      <h1 className="titulo-pagina">Sua sacola</h1>
      <ItensSacola />
    </Pagina>
  )
}
