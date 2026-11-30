import { Suspense } from 'react'
import AvaliacoesPecaInterativas from '@/components/produto/AvaliacoesPecaInterativas'
import { listarAvaliacoesDaPeca } from '@/services/api/avaliacoes.servico'

const MENSAGEM_ERRO = 'Não foi possível carregar as avaliações desta peça. Atualize a página para tentar novamente.'

async function AvaliacoesCarregadas({ slug }: { slug: string }) {
  const resposta = await listarAvaliacoesDaPeca(slug)
  return (
    <AvaliacoesPecaInterativas
      key={slug}
      slug={slug}
      iniciais={resposta.dados}
      erroInicial={resposta.dados ? undefined : MENSAGEM_ERRO}
    />
  )
}

export default function AvaliacoesPeca({ slug }: { slug: string }) {
  return (
    <section className="secao secao-avaliacoes" id="avaliacoes" aria-labelledby="avaliacoes-titulo">
      <h2 className="secao-titulo" id="avaliacoes-titulo">Avaliações dos compradores</h2>
      <Suspense fallback={<p className="campo-ajuda" role="status">Carregando avaliações…</p>}>
        <AvaliacoesCarregadas slug={slug} />
      </Suspense>
    </section>
  )
}
