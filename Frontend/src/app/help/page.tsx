import Link from 'next/link'
import type { ReactNode } from 'react'
import Pagina from '@/components/layout/Pagina'
import { Migalhas } from '@/components/ui/Basicos'
import { IconeSetaBaixo } from '@/components/ui/Icones'
import { contatoDoSuporte } from '@/components/ajuda/contatoSuporte'

export const metadata = {
  title: 'Central de ajuda',
  description: 'Perguntas frequentes para quem compra e para artesãos que vendem no Balaio.',
}

type Publico = 'compradores' | 'artesaos'
type Pergunta = { id: string; pergunta: string; resposta: ReactNode }

const paraQuemCompra: Pergunta[] = [
  {
    id: 'como-comprar',
    pergunta: 'Como compro uma peça?',
    resposta: (
      <ol>
        <li>Encontre a peça no <Link href="/search">catálogo</Link> e toque em “Adicionar à sacola”.</li>
        <li>Abra a <Link href="/cart">sacola</Link> e toque em “Finalizar compra”.</li>
        <li>Informe o endereço, escolha o frete e, se quiser, deixe uma observação para o artesão.</li>
        <li>Confirme a compra. O pagamento abre no site do Mercado Pago.</li>
      </ol>
    ),
  },
  {
    id: 'pagamento',
    pergunta: 'O pagamento é seguro?',
    resposta: (
      <>
        <p>
          Sim. O pagamento é feito no site do Mercado Pago, e os dados do cartão não passam pelo Balaio.
        </p>
        <p>
          O valor fica retido pela plataforma e só é repassado ao artesão depois da entrega. Se algo der errado, a
          mediação do Balaio analisa o caso antes de liberar o dinheiro.
        </p>
      </>
    ),
  },
  {
    id: 'varios-atelies',
    pergunta: 'Comprei peças de ateliês diferentes. Por que são pagamentos separados?',
    resposta: (
      <p>
        Cada ateliê produz, embala e envia as próprias peças. Por isso, cada um vira um pedido com pagamento, frete e
        acompanhamento próprios. As peças dos outros ateliês continuam na sacola até você finalizá-las.
      </p>
    ),
  },
  {
    id: 'frete',
    pergunta: 'Quanto custa o frete e qual é o prazo?',
    resposta: (
      <>
        <p>
          O frete é calculado na finalização da compra, a partir do CEP de entrega. Conforme o ateliê, aparecem opções
          de transportadora, entrega local ou retirada no ateliê, cada uma com valor e prazo.
        </p>
        <p>
          O prazo do frete conta a partir do envio. Peças sob encomenda têm também o prazo de produção informado no
          anúncio.
        </p>
      </>
    ),
  },
  {
    id: 'presente',
    pergunta: 'Posso enviar a peça como presente?',
    resposta: (
      <p>
        Sim. Na finalização da compra, marque “É para presente”. Você pode escrever a mensagem do cartão e pedir que
        os valores não sejam incluídos na embalagem. Informe o endereço de quem vai receber.
      </p>
    ),
  },
  {
    id: 'acompanhar',
    pergunta: 'Como acompanho meu pedido?',
    resposta: (
      <p>
        Em <Link href="/orders">Meus pedidos</Link>, cada pedido mostra as etapas atualizadas pelo artesão: produção,
        envio e entrega. Você também recebe avisos por e-mail. Quando a peça é enviada, o código de rastreio aparece na
        página do pedido.
      </p>
    ),
  },
  {
    id: 'cancelar',
    pergunta: 'Como cancelo um pedido?',
    resposta: (
      <>
        <p>
          Enquanto o artesão não começou a produção, abra o pedido em <Link href="/orders">Meus pedidos</Link> e use
          “Cancelar pedido”. O estorno é solicitado ao Mercado Pago na hora.
        </p>
        <p>
          Se a produção já começou, toque em “Solicitar ajuda” no pedido. O cancelamento passa pela mediação da
          plataforma.
        </p>
      </>
    ),
  },
  {
    id: 'devolver',
    pergunta: 'Como devolvo ou troco uma peça?',
    resposta: (
      <>
        <p>
          Você pode desistir da compra em até 7 dias corridos após receber a peça. Se ela chegar com defeito ou
          diferente do anúncio, você também tem direito à troca, ao conserto ou ao reembolso.
        </p>
        <p>
          Para pedir, abra o pedido em <Link href="/orders">Meus pedidos</Link> e toque em “Solicitar ajuda”. Os
          detalhes estão na <Link href="/about/returns">política de trocas, devoluções e arrependimento</Link>.
        </p>
      </>
    ),
  },
  {
    id: 'falar-com-artesao',
    pergunta: 'Como falo com o artesão?',
    resposta: (
      <>
        <p>
          Antes de comprar, use as perguntas na página da peça. A resposta fica visível para outras pessoas
          interessadas.
        </p>
        <p>
          Depois da compra, use “Conversar com o artesão” em <Link href="/orders">Meus pedidos</Link>. A conversa fica
          registrada no pedido e ajuda caso seja preciso pedir mediação.
        </p>
      </>
    ),
  },
]

const paraArtesaos: Pergunta[] = [
  {
    id: 'criar-conta',
    pergunta: 'Como crio minha conta de artesão?',
    resposta: (
      <>
        <p>
          Em <Link href="/login/register">Criar conta</Link>, escolha “Quero vender minhas peças” e preencha os dados.
          Não é preciso ter CNPJ para começar.
        </p>
        <p>
          Depois, complete o perfil do ateliê em <Link href="/dashboard/settings">Configurações</Link>: foto, história,
          CEP de onde as peças saem e chave Pix para receber.
        </p>
      </>
    ),
  },
  {
    id: 'cadastrar-peca',
    pergunta: 'Como cadastro uma peça?',
    resposta: (
      <ol>
        <li>No painel, abra <Link href="/dashboard/pieces/new">Cadastrar peça</Link>.</li>
        <li>Informe o nome da peça, a categoria, a técnica e o território de origem.</li>
        <li>Adicione fotos da própria peça.</li>
        <li>Conte a história da peça: materiais, medidas, cuidados e variações naturais do trabalho manual.</li>
        <li>Escolha o tipo de peça (única, em estoque ou sob encomenda), o preço e o prazo de produção.</li>
        <li>Revise e publique. Você pode editar a peça depois em <Link href="/dashboard/pieces">Minhas peças</Link>.</li>
      </ol>
    ),
  },
  {
    id: 'fotos',
    pergunta: 'Como tiro boas fotos?',
    resposta: (
      <ul>
        <li>Use luz natural, perto de uma janela, e evite o flash.</li>
        <li>Coloque a peça sobre um fundo liso e sem objetos em volta.</li>
        <li>Mostre a peça inteira, os detalhes da técnica e, se possível, a peça em uso para dar noção de tamanho.</li>
        <li>Confira se a foto está nítida antes de enviar.</li>
        <li>Use só fotos das suas peças. Imagens de banco ou de outras lojas são retiradas do catálogo.</li>
      </ul>
    ),
  },
  {
    id: 'preco',
    pergunta: 'Como defino o preço?',
    resposta: (
      <>
        <p>
          Some o custo dos materiais, o valor das horas de trabalho e o custo da embalagem, e acrescente a sua margem.
          Compare com peças parecidas no <Link href="/search">catálogo</Link>.
        </p>
        <p>O frete é calculado e cobrado à parte de quem compra, então não precisa entrar no preço da peça.</p>
      </>
    ),
  },
  {
    id: 'receber-pedidos',
    pergunta: 'Como recebo e aceito pedidos?',
    resposta: (
      <>
        <p>
          Quando um pedido é pago, você recebe um aviso por e-mail e o pedido aparece em “Novos pedidos recebidos”, no{' '}
          <Link href="/dashboard">painel</Link>.
        </p>
        <p>
          Confira a observação de quem comprou e se o pedido é para presente. Depois, aceite para começar a produção ou
          recuse informando o motivo. Na recusa, o valor é estornado a quem comprou.
        </p>
      </>
    ),
  },
  {
    id: 'enviar',
    pergunta: 'Como envio e informo o rastreio?',
    resposta: (
      <ol>
        <li>Embale a peça com cuidado e poste na transportadora escolhida por quem comprou.</li>
        <li>No <Link href="/dashboard">painel</Link>, em “Pedidos em andamento”, toque em “Marcar como enviado”.</li>
        <li>Informe o código de rastreio e a transportadora. Na entrega local ou retirada, o código é opcional: combine pela conversa do pedido.</li>
        <li>Quando a peça chegar, marque o pedido como entregue.</li>
      </ol>
    ),
  },
  {
    id: 'receber-dinheiro',
    pergunta: 'Como recebo o dinheiro das vendas?',
    resposta: (
      <>
        <p>
          O pagamento fica retido pelo Balaio enquanto o pedido está em andamento. Depois da entrega, e sem mediação
          aberta, o valor é repassado para a chave Pix cadastrada em{' '}
          <Link href="/dashboard/settings">Configurações</Link>.
        </p>
        <p>
          Acompanhe o que você vendeu em <Link href="/dashboard/sales">Vendas</Link>. Mantenha a chave Pix sempre
          atualizada.
        </p>
      </>
    ),
  },
  {
    id: 'responder',
    pergunta: 'Como respondo perguntas e mensagens?',
    resposta: (
      <>
        <p>
          Perguntas sobre uma peça aparecem na página dela. Entre com a conta do ateliê, abra a peça e responda por ali.
          A resposta fica visível para todos.
        </p>
        <p>
          Mensagens sobre pedidos ficam em <Link href="/dashboard/messages">Mensagens</Link>. Responder com agilidade
          transmite confiança e evita pedidos de mediação.
        </p>
      </>
    ),
  },
]

const publicos: Record<Publico, { rotulo: string; perguntas: Pergunta[] }> = {
  compradores: { rotulo: 'Para quem compra', perguntas: paraQuemCompra },
  artesaos: { rotulo: 'Para artesãos', perguntas: paraArtesaos },
}

type Props = { searchParams: Promise<{ para?: string | string[] }> }

export default async function CentralDeAjuda({ searchParams }: Props) {
  const { para } = await searchParams
  const ativo: Publico = (Array.isArray(para) ? para[0] : para) === 'artesaos' ? 'artesaos' : 'compradores'
  const contato = contatoDoSuporte(process.env.SUPORTE_WHATSAPP, process.env.SUPORTE_EMAIL)

  return (
    <Pagina>
      <Migalhas trilha={[{ texto: 'Início', href: '/' }, { texto: 'Central de ajuda' }]} />
      <h1 className="titulo-pagina">Central de ajuda</h1>
      <p className="subtitulo-pagina">Perguntas frequentes sobre compras, pedidos e vendas no Balaio.</p>

      <nav className="abas" aria-label="Assunto da ajuda">
        {(Object.keys(publicos) as Publico[]).map((chave) => (
          <Link key={chave} href={`/help?para=${chave}`} className={`aba${chave === ativo ? ' aba-ativa' : ''}`}
            aria-current={chave === ativo ? 'page' : undefined} scroll={false}>
            {publicos[chave].rotulo}
          </Link>
        ))}
      </nav>

      <section aria-labelledby="titulo-perguntas">
        <h2 className="secao-titulo abaixo-3" id="titulo-perguntas">{publicos[ativo].rotulo}</h2>
        <ul className="faq">
          {publicos[ativo].perguntas.map((item) => (
            <li key={item.id}>
              <details className="faq-item" id={item.id}>
                <summary className="faq-pergunta">
                  {item.pergunta}
                  <span className="seta-grupo" aria-hidden><IconeSetaBaixo /></span>
                </summary>
                <div className="faq-resposta">{item.resposta}</div>
              </details>
            </li>
          ))}
        </ul>
      </section>

      <section className="cartao acima-5" aria-labelledby="titulo-mais-ajuda">
        <h2 className="secao-titulo" id="titulo-mais-ajuda">Ainda precisa de ajuda?</h2>
        <p className="texto-suave">
          Problemas com um pedido são resolvidos mais rápido pela página dele: use a conversa com o artesão ou toque em
          “Solicitar ajuda” em <Link href="/orders">Meus pedidos</Link>. Veja também a{' '}
          <Link href="/about/returns">política de trocas, devoluções e arrependimento</Link> e os{' '}
          <Link href="/about/terms">termos de uso</Link>.
        </p>
        {contato && (
          <div className="ajuda-contato">
            {contato.whatsapp && (
              <p>
                <span className="dado-rotulo">WhatsApp do suporte</span>{' '}
                <a href={contato.whatsapp.link} target="_blank" rel="noopener noreferrer">{contato.whatsapp.texto}</a>
              </p>
            )}
            {contato.email && (
              <p>
                <span className="dado-rotulo">E-mail do suporte</span>{' '}
                <a href={contato.email.link}>{contato.email.texto}</a>
              </p>
            )}
          </div>
        )}
      </section>
    </Pagina>
  )
}
