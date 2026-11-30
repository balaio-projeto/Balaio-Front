import LayoutAdmin from '@/components/admin/LayoutAdmin'
import { Migalhas } from '@/components/ui/Basicos'
import { IconeAviso, IconeCheck, IconeSelo } from '@/components/ui/Icones'
import { criteriosDoSelo, motivosDeAjuste } from '@/constants/curadoria'

export const metadata = { title: 'Critérios de curadoria' }

export default function Criterios() {
  return (
    <LayoutAdmin ativo="criterios">
      <Migalhas trilha={[{ texto: 'Administração', href: '/admin' }, { texto: 'Critérios de curadoria' }]} />

      <h1 className="titulo-pagina">Critérios de curadoria</h1>
      <p className="subtitulo-pagina">
        Critérios para conceder o selo de artesão verificado. O selo não impede as vendas. Ao solicitar uma correção, explique o motivo com base nesta lista.
      </p>

      <div className="grade-dois">
        <section className="cartao">
          <p className="campo-rotulo secao-titulo-icone abaixo-3">
            <IconeSelo />
            Requisitos para o selo
          </p>
          <ul className="lista-criterios">
            {criteriosDoSelo.map((criterio) => (
              <li key={criterio}>
                <IconeCheck tamanho={15} />
                <span>{criterio}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="cartao">
          <p className="campo-rotulo secao-titulo-icone abaixo-3">
            <IconeAviso />Motivos para solicitar correção
          </p>
          <ul className="lista-criterios lista-criterios-atencao">
            {motivosDeAjuste.map((criterio) => (
              <li key={criterio}>
                <IconeAviso tamanho={15} />
                <span>{criterio}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </LayoutAdmin>
  )
}
