import Link from 'next/link'
import TelaDeAviso from '@/components/feedback/TelaDeAviso'
import { IconeAviso } from '@/components/ui/Icones'

type Props = {
  titulo: string
  descricao: string
  aoTentarNovamente: () => void
}

export default function TelaDeErro({ titulo, descricao, aoTentarNovamente }: Props) {
  return (
    <TelaDeAviso
      arte={
        <div className="estado-vazio-icone">
          <IconeAviso tamanho={34} />
        </div>
      }
      titulo={titulo}
      descricao={descricao}
      acoes={
        <>
          <button type="button" className="botao botao-primario" onClick={aoTentarNovamente}>
            Tentar novamente
          </button>
          <Link href="/" className="botao botao-secundario">
            Voltar ao início
          </Link>
        </>
      }
    />
  )
}
