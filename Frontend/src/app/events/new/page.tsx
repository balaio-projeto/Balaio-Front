import { redirect } from 'next/navigation'
import Link from 'next/link'
import Pagina from '@/components/layout/Pagina'
import { Migalhas } from '@/components/ui/Basicos'
import FormCriarEvento from '@/components/eventos/FormCriarEvento'
import { lerSessao } from '@/services/sessao/servidor'
import { destinoInicial, podeOrganizarEventos, rotaDeLogin } from '@/services/sessao/cookie'

export const metadata = { title: 'Cadastrar evento' }

export default async function NovoEvento() {
  const sessao = await lerSessao()
  if (!sessao) redirect(rotaDeLogin('/events/new'))

  if (!podeOrganizarEventos(sessao)) {
    return (
      <Pagina>
        <Migalhas
          trilha={[
            { texto: 'Início', href: '/' },
            { texto: 'Feiras e eventos', href: '/events' },
            { texto: 'Cadastrar evento' },
          ]}
        />
        <section className="cartao">
          <h1 className="titulo-pagina">Acesso restrito a organizadores</h1>
          <p className="texto-suave abaixo-4">
            Apenas contas de organizador podem cadastrar eventos. Se você organiza feiras ou eventos de artesanato, entre
            em contato com a equipe do Balaio pela Central de ajuda.
          </p>
          <div className="acoes-linha acoes-empilhaveis">
            <Link href={destinoInicial(sessao)} className="botao botao-secundario">
              Ir para minha área
            </Link>
          </div>
        </section>
      </Pagina>
    )
  }

  return (
    <Pagina>
      <Migalhas
        trilha={[
          { texto: 'Início', href: '/' },
          { texto: 'Feiras e eventos', href: '/events' },
          { texto: 'Cadastrar evento' },
        ]}
      />

      <h1 className="titulo-pagina">Cadastrar evento</h1>
      <p className="subtitulo-pagina">
        Envie sua feira, festival ou oficina para análise. O evento aparece em Feiras e eventos e no mapa somente depois
        da aprovação da equipe do Balaio.
      </p>

      <div className="duas-colunas">
        <FormCriarEvento />

        <aside className="cartao">
          <h2 className="secao-titulo">Como funciona</h2>
          <ol className="lista-passos-evento">
            <li>
              <strong>Informe o essencial.</strong> Nome, datas, município e local. São as informações que o público usa
              para decidir se vai ao evento.
            </li>
            <li>
              <strong>Marque o ponto no mapa.</strong> Ao escolher o município, o marcador aparece no centro da cidade.
              Clique no mapa para levá-lo até a entrada do evento.
            </li>
            <li>
              <strong>Aguarde a análise.</strong> Depois da aprovação, os artesãos e coletivos marcados aparecem na página
              do evento, com link para as lojas.
            </li>
          </ol>
          <p className="texto-suave acima-4">
            O evento também aparece para quem está por perto. A distância é calculada a partir da localização de cada
            visitante.
          </p>
        </aside>
      </div>
    </Pagina>
  )
}
