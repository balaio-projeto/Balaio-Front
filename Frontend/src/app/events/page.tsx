import type { Metadata } from 'next'
import Pagina from '@/components/layout/Pagina'
import AgendaEventos from '@/components/eventos/AgendaEventos'

export const metadata: Metadata = {
  title: 'Feiras e eventos',
  description: 'Agenda de feiras, festivais, exposições e oficinas de artesanato em Pernambuco.',
}

export default function Eventos() {
  return (
    <Pagina>
      <AgendaEventos />
    </Pagina>
  )
}
