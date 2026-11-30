import type { Metadata } from 'next'
import Pagina from '@/components/layout/Pagina'
import CheckoutFormulario from '@/components/carrinho/CheckoutFormulario'

export const metadata: Metadata = {
  title: 'Finalizar compra',
  description: 'Confira as peças, o endereço de entrega, o frete e o total antes de confirmar sua compra no Balaio.',
}

export default function Checkout() {
  return <Pagina><CheckoutFormulario /></Pagina>
}
