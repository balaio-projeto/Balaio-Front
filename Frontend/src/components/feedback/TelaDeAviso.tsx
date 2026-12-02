import type { ReactNode } from 'react'

type Props = {
  arte: ReactNode
  titulo: string
  descricao: string
  acoes: ReactNode
}

export default function TelaDeAviso({ arte, titulo, descricao, acoes }: Props) {
  return (
    <section className="tela-aviso" aria-labelledby="titulo-aviso">
      {arte}
      <h1 id="titulo-aviso" className="tela-aviso-titulo">
        {titulo}
      </h1>
      <p className="tela-aviso-descricao">{descricao}</p>
      <div className="tela-aviso-acoes">{acoes}</div>
    </section>
  )
}
