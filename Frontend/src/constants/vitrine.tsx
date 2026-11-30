import type { ReactNode } from 'react'
import {
  IconeCadeado,
  IconeCaminhao,
  IconeJarra,
  IconeQuadro,
  IconeRenda,
  IconeSelo,
  IconeVestuario,
  IconeXicara,
  IconeBrilho,
} from '@/components/ui/Icones'
import type { TipoPeca } from '@/constants/referencias'

export type Garantia = { icone: ReactNode; titulo: string; texto: string; resumo: string }

export const garantias: Garantia[] = [
  {
    icone: <IconeSelo />,
    titulo: 'Curadoria do Balaio',
    texto: 'A curadoria confere, com as associações do território, a origem e a autoria dos ateliês verificados.',
    resumo: 'Origem e autoria conferidas',
  },
  {
    icone: <IconeCadeado />,
    titulo: 'Pagamento retido',
    texto: 'Processado pelo Mercado Pago e repassado ao artesão somente após a entrega.',
    resumo: 'Repassado ao artesão após a entrega',
  },
  {
    icone: <IconeCaminhao />,
    titulo: 'Entrega acompanhada',
    texto: 'Acompanhe cada etapa do pedido, com código de rastreio nos envios por transportadora.',
    resumo: 'Etapas do pedido visíveis até a entrega',
  },
]

export const iconePorTipo: Record<TipoPeca, ReactNode> = {
  'Jarras & Vasos': <IconeJarra tamanho={26} />,
  'Esculturas & Bonecos': <IconeBrilho tamanho={26} />,
  'Mesa & Cozinha': <IconeXicara tamanho={26} />,
  'Toalhas & Rendas': <IconeRenda tamanho={26} />,
  'Couro: Bolsas, Cintos & Gibões': <IconeVestuario tamanho={26} />,
  'Gravuras & Cordéis': <IconeQuadro tamanho={26} />,
}

export const destaquesEditoriais = [
  { slug: 'o-casamento-de-barro', titulo: 'A matéria ganha vida pelas mãos de Vitalino' },
  { slug: 'leao-imperial-de-tracunhaem', titulo: 'O guardião de barro que leva quatro dias de juba' },
  { slug: 'toalha-renascenca-florescer', titulo: 'Renascença: a renda que respira no ponto aranha' },
  { slug: 'painel-xilogravura-sertaneja', titulo: 'O sertão gravado a goiva, do avesso para a luz' },
]
