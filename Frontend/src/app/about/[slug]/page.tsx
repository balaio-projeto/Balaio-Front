import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Pagina from '@/components/layout/Pagina'
import Link from 'next/link'
import { Migalhas } from '@/components/ui/Basicos'

type Secao = {
  titulo: string
  paragrafos: string[]
  itens?: string[]
  links?: { texto: string; href: string }[]
}

type Documento = { titulo: string; resumo: string; secoes: Secao[] }

const documentos: Record<string, Documento> = {
  terms: {
    titulo: 'Termos de uso',
    resumo: 'Regras que orientam a relação entre compradores, artesãos e o Balaio.',
    secoes: [
      {
        titulo: 'O que é o Balaio',
        paragrafos: [
          'O Balaio aproxima artesãos de Pernambuco de pessoas que querem comprar direto de quem faz. Não somos a fabricante das peças nem a transportadora: intermediamos a venda, a comunicação e o pagamento.',
          'Cada peça é de responsabilidade do artesão que a publicou, incluindo a descrição, o prazo informado e a autoria declarada.',
        ],
      },
      {
        titulo: 'Curadoria e autenticidade',
        paragrafos: [
          'O artesão publica suas peças direto na loja. Produto industrializado, revenda de terceiros e foto de banco de imagens violam as regras e são retirados do catálogo.',
          'O selo de artesão verificado é concedido pela curadoria do Balaio, com apoio das associações do território. Ele indica que a origem e a autoria do ateliê foram conferidas, mas não é exigido para vender.',
        ],
      },
      {
        titulo: 'Pagamento e repasse',
        paragrafos: [
          'O pagamento é processado por parceiro externo. O valor fica retido e é repassado ao artesão após a confirmação da entrega.',
          'Se a peça não for entregue ou chegar diferente do anunciado, o comprador pode abrir uma mediação. A plataforma analisa as duas versões antes de decidir sobre o repasse.',
        ],
      },
      {
        titulo: 'Cancelamento, trocas e devoluções',
        paragrafos: [
          'Antes de o artesão iniciar a produção, o pedido pode ser cancelado diretamente pela página do pedido, com estorno do valor pago.',
          'Depois que a produção começa, o cancelamento passa pela mediação da plataforma, que analisa o que foi combinado e o estágio da produção.',
          'Depois do recebimento, valem o direito de arrependimento de 7 dias corridos (art. 49 do Código de Defesa do Consumidor) e a garantia contra defeitos. As regras, os prazos e o passo a passo estão na Política de trocas, devoluções e arrependimento, que faz parte destes termos.',
        ],
        links: [{ texto: 'Ver a política de trocas, devoluções e arrependimento', href: '/about/returns' }],
      },
    ],
  },
  returns: {
    titulo: 'Trocas, devoluções e arrependimento',
    resumo: 'Seus direitos ao comprar pelo Balaio e como pedir a desistência, a troca ou a devolução de uma peça.',
    secoes: [
      {
        titulo: 'Direito de arrependimento: 7 dias após o recebimento',
        paragrafos: [
          'Toda compra feita pelo Balaio acontece fora de um estabelecimento comercial. Por isso, conforme o artigo 49 do Código de Defesa do Consumidor, você pode desistir da compra em até 7 dias corridos, contados a partir do dia em que recebeu a peça, sem precisar explicar o motivo.',
          'Os 7 dias incluem fins de semana e feriados. O que garante o seu direito é o pedido registrado pelo Balaio dentro desse prazo, mesmo que a peça seja postada de volta depois.',
          'Ao desistir, você recebe de volta todos os valores pagos, inclusive o frete de envio, e o custo de devolver a peça ao ateliê não é cobrado de você.',
          'Você pode abrir a embalagem e conferir a peça, como faria em uma loja. Na devolução, envie a peça com o que veio junto, como embalagem, acessórios e certificado de autoria, quando houver.',
        ],
      },
      {
        titulo: 'Peça com defeito ou diferente do anúncio',
        paragrafos: [
          'Se a peça chegar quebrada, danificada, com defeito ou muito diferente da descrição e das fotos do anúncio, avise pelo pedido assim que perceber. Fotos da embalagem e da peça ajudam a resolver mais rápido.',
          'Pelo Código de Defesa do Consumidor (artigos 18 e 26), você pode reclamar de defeitos aparentes em até 90 dias após o recebimento, no caso de produtos duráveis, como a maior parte do artesanato, e em até 30 dias no caso de produtos não duráveis. Defeitos que só aparecem com o uso contam a partir do momento em que são percebidos.',
          'Com o defeito confirmado, o artesão pode consertar ou substituir a peça. Se isso não for possível ou não for resolvido em até 30 dias, você escolhe entre a troca por peça equivalente, o reembolso do valor pago ou um abatimento proporcional no preço.',
          'Pequenas variações de cor, textura, medida e acabamento são próprias do trabalho manual. Quando estão informadas no anúncio, elas não são consideradas defeito.',
        ],
      },
      {
        titulo: 'Peças sob encomenda e personalizadas',
        paragrafos: [
          'Peças feitas sob encomenda ou personalizadas para você, com nome gravado, medidas ou cores escolhidas, também são compras feitas fora do estabelecimento. A lei não traz uma exceção expressa para esses casos, por isso o Balaio não recusa um pedido de arrependimento apenas porque a peça foi personalizada.',
          'Como uma peça personalizada dificilmente pode ser vendida a outra pessoa, cada pedido de desistência é analisado pela mediação da plataforma, considerando o que foi combinado, o estágio da produção e a boa-fé das duas partes.',
          'Antes de a produção começar, o cancelamento é direto e sem custo pela página do pedido. Para evitar mal-entendidos, combine os detalhes antes de comprar, pelas perguntas da peça, ou logo depois, pela conversa do pedido.',
          'Defeitos e diferenças em relação ao que foi combinado continuam garantidos normalmente, como em qualquer outra peça.',
        ],
      },
      {
        titulo: 'Como pedir pelo Balaio',
        paragrafos: ['Todo pedido de cancelamento, desistência, troca ou devolução é feito pela página do próprio pedido, para que fique registrado.'],
        itens: [
          'Antes de a produção começar: abra o pedido em Meus pedidos e use “Cancelar pedido”.',
          'Depois que a produção começou ou depois do recebimento: abra o pedido em Meus pedidos e toque em “Solicitar ajuda”. Escolha o motivo e conte o que aconteceu. Para desistir da compra, escolha “Outro motivo” e escreva que deseja exercer o direito de arrependimento.',
          'O artesão é avisado e as duas partes têm 48 horas para responder. Sem acordo, a equipe do Balaio decide com base no histórico e na conversa do pedido.',
          'Se a devolução for aprovada, combine o envio da peça pela conversa do pedido e guarde o comprovante de postagem.',
        ],
        links: [
          { texto: 'Ver meus pedidos', href: '/orders' },
          { texto: 'Central de ajuda', href: '/help' },
        ],
      },
      {
        titulo: 'Reembolso',
        paragrafos: [
          'O pagamento fica retido pelo Balaio e só é repassado ao artesão depois da entrega. Por isso, quando um cancelamento ou uma devolução é aprovado, o estorno não depende de o artesão devolver o dinheiro: o Balaio solicita o estorno ao Mercado Pago, que processou o pagamento.',
          'No cancelamento antes da produção, o estorno é solicitado assim que o cancelamento é confirmado. Na desistência ou no defeito, ele é solicitado quando a mediação aprova a devolução. Quando a peça precisa voltar ao ateliê, pode ser pedido o comprovante de postagem.',
          'O prazo para o dinheiro aparecer depende do meio de pagamento. No Pix e no saldo do Mercado Pago, o valor costuma voltar em poucos dias úteis. No cartão de crédito, o estorno aparece na fatura atual ou na seguinte, conforme a data de fechamento e o banco emissor. A situação do reembolso fica visível na página do pedido.',
        ],
      },
      {
        titulo: 'Compromissos do artesão',
        paragrafos: [
          'Ao vender pelo Balaio, o artesão segue esta política. Ele informa no anúncio as variações naturais da peça e se ela é feita sob encomenda, responde à mediação dentro do prazo e combina a devolução de forma respeitosa pela conversa do pedido.',
        ],
      },
    ],
  },
  privacy: {
    titulo: 'Política de privacidade',
    resumo: 'Quais dados coletamos, como os usamos e como solicitar a correção ou a exclusão.',
    secoes: [
      {
        titulo: 'O que coletamos',
        paragrafos: [
          'Dados de cadastro (nome, e-mail, telefone), endereço de entrega e histórico de pedidos. Para artesãos, também o território, a técnica e a chave de recebimento.',
          'Não guardamos dados de cartão. Eles vão direto para o processador de pagamento.',
        ],
      },
      {
        titulo: 'Para que usamos',
        paragrafos: [
          'Para completar a compra, calcular frete, permitir a conversa entre comprador e artesão e emitir nota quando for o caso.',
          'Usamos dados agregados de venda para gerar os indicadores que aparecem no painel do artesão. Esses números descrevem o próprio ateliê, não pessoas identificáveis.',
        ],
      },
      {
        titulo: 'Com quem compartilhamos',
        paragrafos: [
          'Com o processador de pagamento e a transportadora, apenas o necessário para concluir a entrega.',
          'O artesão vê o nome e o endereço de quem comprou, porque é ele quem despacha a peça. Não compartilhamos sua lista de pedidos com outros artesãos.',
        ],
      },
      {
        titulo: 'Seus direitos',
        paragrafos: [
          'Você pode pedir acesso, correção ou exclusão dos seus dados a qualquer momento pela sua conta ou pelo suporte.',
          'Alguns registros de venda precisam ser mantidos por obrigação fiscal mesmo após a exclusão da conta, mas ficam desvinculados do seu perfil.',
        ],
      },
    ],
  },
  'who-we-are': {
    titulo: 'Quem somos',
    resumo: 'O Balaio nasceu de uma pergunta: por que o artesão recebe tão pouco do valor da peça que produz?',
    secoes: [
      {
        titulo: 'A origem',
        paragrafos: [
          'O artesanato de Pernambuco tem alcance cultural enorme e alcance digital pequeno. Boa parte da produção é vendida em feiras, num calendário sazonal, para quem passa por ali.',
          'Quando a venda sai da feira, costuma passar por intermediários que capturam parte da margem de quem produz. O Balaio existe para encurtar esse caminho.',
        ],
      },
      {
        titulo: 'O que defendemos',
        paragrafos: [
          'Que origem, técnica e autoria sejam visíveis, porque é isso que separa o artesanato do produto que apenas o imita.',
          'Que o artesão não precise se formalizar para começar a vender, e que a plataforma se adapte a quem tem pouca familiaridade digital, e não o contrário.',
        ],
      },
    ],
  },
  press: {
    titulo: 'Imprensa',
    resumo: 'Informações sobre o projeto e contato para jornalistas e veículos de comunicação.',
    secoes: [
      {
        titulo: 'Sobre o projeto',
        paragrafos: [
          'O Balaio é um marketplace da economia criativa e do artesanato de Pernambuco, criado como projeto integrador acadêmico a partir de um estudo de Análise de Domínio.',
        ],
      },
      {
        titulo: 'Contato',
        paragrafos: ['Pedidos de entrevista e material de imprensa podem ser enviados pelo suporte da plataforma.'],
      },
    ],
  },
  cooperatives: {
    titulo: 'Para cooperativas',
    resumo: 'Como associações e cooperativas de artesãos podem participar do Balaio.',
    secoes: [
      {
        titulo: 'Perfil coletivo',
        paragrafos: [
          'Uma associação pode ter um perfil próprio, que reúne os ateliês membros, as técnicas do território e o apoio institucional recebido.',
          'O coletivo também apoia a curadoria na concessão do selo de artesão verificado aos ateliês do território, porque é quem tem como conferir autoria e processo de perto.',
        ],
      },
      {
        titulo: 'Como participar',
        paragrafos: [
          'A associação se cadastra, indica os ateliês membros e passa por uma verificação única. Depois disso, cada artesão gerencia as próprias peças normalmente.',
        ],
      },
    ],
  },
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  if (!Object.hasOwn(documentos, slug)) return { title: 'Página não encontrada' }
  const doc = documentos[slug]
  return { title: doc.titulo, description: doc.resumo }
}

export function generateStaticParams() {
  return Object.keys(documentos).map((slug) => ({ slug }))
}

export default async function Institucional({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  if (!Object.hasOwn(documentos, slug)) notFound()
  const doc = documentos[slug]

  return (
    <Pagina>
      <Migalhas trilha={[{ texto: 'Início', href: '/' }, { texto: doc.titulo }]} />

      <h1 className="titulo-pagina">{doc.titulo}</h1>
      <p className="subtitulo-pagina">{doc.resumo}</p>

      <article className="cartao texto-longo">
        {doc.secoes.map((secao) => (
          <section key={secao.titulo}>
            <h2 className="secao-titulo">{secao.titulo}</h2>
            {secao.paragrafos.map((p) => (
              <p key={p}>{p}</p>
            ))}
            {secao.itens && (
              <ol className="lista-politica">
                {secao.itens.map((item) => <li key={item}>{item}</li>)}
              </ol>
            )}
            {secao.links && (
              <p className="linha-flex">
                {secao.links.map((link) => <Link key={link.href} href={link.href}>{link.texto}</Link>)}
              </p>
            )}
          </section>
        ))}
        <p className="campo-ajuda">
          Documento de demonstração deste protótipo. Não constitui termo jurídico válido.
        </p>
      </article>
    </Pagina>
  )
}
