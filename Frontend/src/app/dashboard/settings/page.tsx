import { Migalhas } from '@/components/ui/Basicos'
import FormPerfilAtelie from '@/components/painel/FormPerfilAtelie'
import FormEnvioProducao from '@/components/painel/FormEnvioProducao'
import FormRecebimento from '@/components/painel/FormRecebimento'
import CartaoSelo from '@/components/painel/CartaoSelo'
import { IconeAviso } from '@/components/ui/Icones'
import EstadoErro from '@/components/feedback/EstadoErro'
import { obterConfiguracoes } from '@/services/api/artesaos.servico'
import { obterMeuSelo } from '@/services/api/curadoria.servico'
import { obterReferencias } from '@/services/api/referencias.servico'
import { exigirArtesao } from '@/services/autenticacao'
import { ANCORAS_CONFIGURACOES } from '@/components/painel/inicio/completeLoja'
import PreferenciaAvisoVenda from '@/components/notificacoes/PreferenciaAvisoVenda'

export const metadata = { title: 'Configurações do ateliê' }

export default async function Configuracoes() {
  const { artesao, token } = await exigirArtesao()
  const [refs, { dados: configuracoes, erro: erroConfiguracoes }, { dados: estadoSelo, erro: erroSelo }] = await Promise.all([
    obterReferencias(),
    obterConfiguracoes(artesao.slug, token),
    obterMeuSelo(token),
  ])
  const tecnicas = refs.dados?.tecnicas ?? []
  const territorios = refs.dados?.territorios ?? []

  return (
    <>
      <Migalhas trilha={[{ texto: 'Painel do ateliê', href: '/dashboard' }, { texto: 'Configurações' }]} />
      <h1 className="titulo-pagina">Configurações do ateliê</h1>

      <div className="duas-colunas">
        <div>
          <div id={ANCORAS_CONFIGURACOES.identidade} className="ancora-configuracao">
            <FormPerfilAtelie artesao={artesao} tecnicas={tecnicas} territorios={territorios} />
          </div>

          <div id={ANCORAS_CONFIGURACOES.envio} className="ancora-configuracao">
            {configuracoes ? <FormEnvioProducao slug={artesao.slug} configuracoes={configuracoes} />
              : <EstadoErro mensagem={erroConfiguracoes?.mensagem ?? 'Não foi possível carregar as configurações de envio e recebimento. Recarregue a página para tentar novamente.'} />}
          </div>
        </div>

        <aside>
          {estadoSelo && !erroSelo ? <CartaoSelo key={`${estadoSelo.selo}-${estadoSelo.solicitacao?.id}-${estadoSelo.solicitacao?.situacao}`} estadoInicial={estadoSelo} />
            : <EstadoErro mensagem={erroSelo?.mensagem ?? 'Não foi possível consultar a solicitação do selo. Recarregue a página para tentar novamente.'} />}

          {configuracoes && (
            <div id={ANCORAS_CONFIGURACOES.recebimento} className="ancora-configuracao">
              <FormRecebimento slug={artesao.slug} chavePix={configuracoes.chavePix} />
            </div>
          )}

          <PreferenciaAvisoVenda />

          <p className="aviso">
            <IconeAviso />
            <span>
              Você não precisa de CNPJ para vender no Balaio. Se um comprador solicitar nota fiscal, o Balaio emite a
              nota em nome do seu ateliê.
            </span>
          </p>
        </aside>
      </div>
    </>
  )
}
