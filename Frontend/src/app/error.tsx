'use client'

import Link from 'next/link'
import EstadoVazio from '@/components/feedback/EstadoVazio'
import { IconeAviso } from '@/components/ui/Icones'

export default function Erro({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <main className="conteudo">
      <div className="container" style={{ paddingTop: 40 }}>
        <EstadoVazio
          icone={<IconeAviso tamanho={34} />}
          titulo="Não foi possível exibir esta página"
          descricao="Ocorreu um erro inesperado ao carregar o conteúdo. Tente novamente. Se o problema continuar, volte para a página inicial ou consulte a Central de ajuda."
          acao={
            <div className="acoes-linha" style={{ justifyContent: 'center' }}>
              <button type="button" className="botao botao-primario" onClick={() => retry()}>
                Tentar novamente
              </button>
              <Link href="/" className="botao botao-secundario">
                Voltar ao início
              </Link>
            </div>
          }
        />
      </div>
    </main>
  )
}
