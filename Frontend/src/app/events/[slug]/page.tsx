import type { Metadata } from 'next'
import Pagina from '@/components/layout/Pagina'
import { Migalhas } from '@/components/ui/Basicos'
import DetalheEvento from '@/components/eventos/DetalheEvento'
import { notFound } from 'next/navigation'
import EstadoErro from '@/components/feedback/EstadoErro'
import { obterEvento } from '@/services/api/eventos.servico'
import { falhouAoCarregar } from '@/services/api/tipos'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const { dados: evento, erro } = await obterEvento(slug)
  if (falhouAoCarregar(erro)) return { title: 'Erro ao carregar o evento' }
  if (!evento) return { title: 'Evento não encontrado' }
  return {
    title: evento.nome,
    description: `${evento.nome}: ${evento.periodo}, em ${evento.cidade}. Confira local, horário e participantes.`,
  }
}

export default async function PaginaEvento({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const { dados: evento, erro } = await obterEvento(slug)

  if (erro?.codigo === 'RECURSO_NAO_ENCONTRADO') notFound()
  return (
    <Pagina>
      <Migalhas
        trilha={[
          { texto: 'Início', href: '/' },
          { texto: 'Feiras e eventos', href: '/events' },
          { texto: evento ? evento.nome : 'Evento' },
        ]}
      />

      {erro ? <EstadoErro mensagem={erro.mensagem} /> : evento && <DetalheEvento evento={evento} />}
    </Pagina>
  )
}
