import Link from 'next/link'
import { Migalhas } from '@/components/ui/Basicos'
import PedidosPendentes from '@/components/pedido/PedidosPendentes'
import PedidosEmAndamento from '@/components/pedido/PedidosEmAndamento'
import { IconeAviso, IconeSetaDireita } from '@/components/ui/Icones'
import { listarVendasArtesao, listarPedidosPendentes, listarConversasArtesao, resumoPainel } from '@/services/api/pedidos.servico'
import { pecasPainelArtesao } from '@/services/api/pecas.servico'
import { listarMediacoesDasPartes } from '@/services/api/mediacoes.servico'
import { exigirArtesao } from '@/services/autenticacao'
import { obterConfiguracoes } from '@/services/api/artesaos.servico'
import CompleteSuaLoja from '@/components/painel/inicio/CompleteSuaLoja'
import { montarChecklistLoja } from '@/components/painel/inicio/completeLoja'
import { possuiVideoPublicado } from '@/components/painel/inicio/dadosCompleteLoja'

export const metadata = { title: 'Painel do ateliê' }

export default async function Painel() {
  const { artesao, token } = await exigirArtesao()
  const [
    { dados: pend, erro: erroPendentes },
    { dados: conversas, erro: erroConversas },
    { dados: pecas, erro: erroPecas },
    { dados: pedidos, erro: erroVendas },
    { dados: resumo, erro: erroResumo },
    { dados: mediacoes, erro: erroMediacoes },
    { dados: configuracoes, erro: erroConfiguracoes },
    temVideo,
  ] = await Promise.all([
    listarPedidosPendentes(token),
    listarConversasArtesao(token),
    pecasPainelArtesao(artesao.slug, token),
    listarVendasArtesao(token),
    resumoPainel(token),
    listarMediacoesDasPartes(token),
    obterConfiguracoes(artesao.slug, token),
    possuiVideoPublicado(token),
  ])
  const checklistLoja = configuracoes && !erroConfiguracoes && pecas && !erroPecas
    ? montarChecklistLoja({
        imagem: artesao.imagem,
        historia: artesao.historia,
        chavePix: configuracoes.chavePix,
        cepOrigem: configuracoes.cepOrigem,
        pecas,
        temVideo,
      })
    : null
  const mapaPecas = new Map((pecas ?? []).map((p) => [p.slug, p]))
  const conversasArtesao = conversas ?? []

  const pendentes = (pend ?? []).map((pedido) => {
    const peca = mapaPecas.get(pedido.pecaSlug)
    return {
      id: pedido.id,
      comprador: pedido.comprador,
      quando: pedido.quando,
      valor: pedido.valor,
      pecaNome: peca?.nome,
      pecaTecnica: peca?.tecnica,
      pecaImagem: peca?.imagem,
      observacao: pedido.observacao,
      ehPresente: pedido.ehPresente,
      mensagemPresente: pedido.mensagemPresente,
      ocultarValores: pedido.ocultarValores,
    }
  })

  const naoLidas = conversasArtesao.filter((c) => c.naoLida).length
  const pedidosDoArtesao = pedidos ?? []
  const emProducao = resumo?.emProducao
    ?? (erroVendas ? null : pedidosDoArtesao.filter((pedido) => pedido.estado === 'producao').length)
  const pedidosEmDisputa = new Set((mediacoes ?? []).map((mediacao) => mediacao.pedido))
  const emAndamento = pedidosDoArtesao.flatMap((pedido) => pedido.estado === 'producao' || pedido.estado === 'enviado'
    ? [{ id: pedido.id, estado: pedido.estado, pecaNome: mapaPecas.get(pedido.pecaSlug)?.nome, quando: pedido.data,
        valor: pedido.total, rastreio: pedido.rastreio, emDisputa: pedidosEmDisputa.has(pedido.id),
        comprador: pedido.comprador, freteProvedor: pedido.freteProvedor, observacao: pedido.observacao,
        ehPresente: pedido.ehPresente, mensagemPresente: pedido.mensagemPresente, ocultarValores: pedido.ocultarValores }]
    : [])

  return (
    <>
      <Migalhas trilha={[{ texto: 'Painel do ateliê', href: '/dashboard' }, { texto: 'Pedidos' }]} />
      <h1 className="titulo-pagina">Pedidos</h1>
      <p className="subtitulo-pagina">
        O comprador recebe um aviso a cada etapa que você atualizar.
      </p>

      {checklistLoja && <CompleteSuaLoja slug={artesao.slug} checklist={checklistLoja} />}

      <PedidosPendentes
        iniciais={pendentes}
        erroCarregamento={erroPendentes?.mensagem}
        emProducao={emProducao}
        pecasAtivas={resumo?.pecasAtivas ?? null}
        avisosPecas={resumo?.avisos ?? null}
        faturamentoMes={resumo?.faturamentoMes ?? null}
        erroResumo={erroResumo?.mensagem}
      />

      {erroMediacoes && (
        <p className="aviso acima-3" role="status">
          <IconeAviso />
          <span>
            Não foi possível carregar as mediações. Os pedidos em mediação podem aparecer sem a marcação.{' '}
            <Link href="/dashboard/disputes">Ver mediações</Link>
          </span>
        </p>
      )}

      <PedidosEmAndamento pedidos={emAndamento} erroCarregamento={erroVendas?.mensagem} />

      <section className="secao">
        <h2 className="secao-titulo">Mensagens</h2>
        <div className="cartao linha-flex linha-entre">
          {erroConversas ? (
            <p role="alert">Não foi possível carregar as mensagens. Recarregue a página para tentar novamente.</p>
          ) : (
            <p>
              {conversasArtesao.length} {conversasArtesao.length === 1 ? 'conversa em andamento' : 'conversas em andamento'}
              {naoLidas > 0 ? ` · ${naoLidas} não ${naoLidas === 1 ? 'lida' : 'lidas'}` : ''}
            </p>
          )}
          <Link href="/dashboard/messages" className="botao botao-primario">
            Abrir mensagens
            <IconeSetaDireita />
          </Link>
        </div>
      </section>
    </>
  )
}

