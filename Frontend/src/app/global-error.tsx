'use client'

import Link from 'next/link'
import EstadoVazio from '@/components/feedback/EstadoVazio'
import { IconeAviso } from '@/components/ui/Icones'
import { classesDeFonte } from './fontes'
import '@/styles/index.css'

export default function ErroGlobal({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <html lang="pt-BR" className={classesDeFonte}>
      <body>
        <title>Erro inesperado | Balaio</title>
        <main className="conteudo">
          <div className="container" style={{ paddingTop: 40 }}>
            <EstadoVazio
              icone={<IconeAviso tamanho={34} />}
              titulo="Não foi possível carregar o Balaio"
              descricao="Ocorreu um erro inesperado. Tente novamente em instantes. Se o problema continuar, volte para a página inicial."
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
      </body>
    </html>
  )
}
