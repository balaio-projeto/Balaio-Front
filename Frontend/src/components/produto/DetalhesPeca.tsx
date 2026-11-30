import Link from 'next/link'
import type { ReactNode } from 'react'
import { Estrelas } from '@/components/ui/Basicos'
import { rotuloDisponibilidade } from '@/constants/rotulos'
import type { Peca } from '@/types/dominio'
import { hrefListagem } from '@/utils/filtrosUrl'
import { textoDasMedidas, textoDoPeso } from '@/utils/medidas'

export default function DetalhesPeca({ peca }: { peca: Peca }) {
  const linhas: { rotulo: string; valor: ReactNode }[] = [
    { rotulo: 'Tipo de peça', valor: <Link href={hrefListagem({ tipo: peca.tipo })}>{peca.tipo}</Link> },
    { rotulo: 'Técnica', valor: <Link href={hrefListagem({ tecnica: peca.tecnica })}>{peca.tecnica}</Link> },
    { rotulo: 'Categoria', valor: <Link href={hrefListagem({ categoria: peca.categoria })}>{peca.categoria}</Link> },
    { rotulo: 'Território', valor: <Link href={hrefListagem({ territorio: peca.territorio })}>{peca.territorio}</Link> },
    { rotulo: 'Disponibilidade', valor: rotuloDisponibilidade[peca.disponibilidade] },
  ]
  if (peca.disponibilidade === 'encomenda' && peca.prazoProducaoDias) {
    linhas.push({ rotulo: 'Prazo de produção', valor: `Cerca de ${peca.prazoProducaoDias} ${peca.prazoProducaoDias === 1 ? 'dia' : 'dias'}` })
  }
  const materiais = peca.materiais?.filter((material) => material.trim()) ?? []
  if (materiais.length) linhas.push({ rotulo: 'Materiais', valor: materiais.join(', ') })
  const medidas = textoDasMedidas(peca.medidas)
  if (medidas) linhas.push({ rotulo: 'Medidas', valor: medidas })
  const peso = textoDoPeso(peca.medidas?.pesoGramas)
  if (peso) linhas.push({ rotulo: 'Peso', valor: peso })
  if (peca.avaliacao) {
    linhas.push({
      rotulo: 'Avaliação',
      valor: (
        <>
          <Estrelas nota={peca.avaliacao} /> <span className="autoria">({peca.totalAvaliacoes ?? 0} {peca.totalAvaliacoes === 1 ? 'avaliação' : 'avaliações'})</span>
        </>
      ),
    })
  }

  return (
    <section aria-labelledby="detalhes-peca-titulo">
      <h2 className="secao-titulo" id="detalhes-peca-titulo">
        Detalhes da peça
      </h2>
      <div className="tabela-detalhes-moldura">
        <table className="tabela-detalhes">
          <tbody>
            {linhas.map((linha) => (
              <tr key={linha.rotulo}>
                <th scope="row">{linha.rotulo}</th>
                <td>{linha.valor}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
