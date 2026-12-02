'use client'

import TelaDeErro from '@/components/feedback/TelaDeErro'
import Pagina from '@/components/layout/Pagina'

export default function Erro({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <Pagina esqueleto>
      <TelaDeErro
        titulo="Não foi possível exibir esta página"
        descricao="Tente novamente. Se o problema continuar, consulte a Central de ajuda."
        aoTentarNovamente={() => retry()}
      />
    </Pagina>
  )
}
