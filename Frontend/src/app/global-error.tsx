'use client'

import TelaDeErro from '@/components/feedback/TelaDeErro'
import { classesDeFonte } from './fontes'
import '@/styles/index.css'

export default function ErroGlobal({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <html lang="pt-BR" className={classesDeFonte}>
      <body>
        <title>Erro inesperado | Balaio</title>
        <main className="conteudo">
          <div className="container">
            <TelaDeErro
              titulo="Não foi possível carregar o Balaio"
              descricao="Ocorreu um erro inesperado. Tente novamente em instantes. Se o problema continuar, volte para a página inicial."
              aoTentarNovamente={() => retry()}
            />
          </div>
        </main>
      </body>
    </html>
  )
}
