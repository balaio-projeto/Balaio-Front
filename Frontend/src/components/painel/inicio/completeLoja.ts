import { imagemReal } from '@/utils/imagem'

export const MINIMO_CARACTERES_HISTORIA = 20

export type ChaveItemLoja = 'foto' | 'historia' | 'pix' | 'cep' | 'peca' | 'video'

export type ItemLoja = {
  chave: ChaveItemLoja
  titulo: string
  motivo: string
  acao: string
  href: string
  concluido: boolean
  opcional: boolean
}

export type DadosLoja = {
  imagem?: string | null
  historia?: string | null
  chavePix?: string | null
  cepOrigem?: string | null
  pecas: { situacao?: 'publicada' | 'rascunho' }[]
  temVideo: boolean | null
}

export type ChecklistLoja = {
  itens: ItemLoja[]
  concluidos: number
  total: number
  completo: boolean
}

export const ANCORAS_CONFIGURACOES = {
  identidade: 'identidade-atelie',
  envio: 'envio-atelie',
  recebimento: 'recebimento-atelie',
} as const

function cepValido(cep?: string | null): boolean {
  return (cep ?? '').replace(/\D/g, '').length === 8
}

export function montarChecklistLoja(dados: DadosLoja): ChecklistLoja {
  const itens: ItemLoja[] = [
    {
      chave: 'foto',
      titulo: 'Foto de perfil',
      motivo: 'Os compradores confiam mais quando conhecem quem faz as peças.',
      acao: 'Adicionar foto',
      href: `/dashboard/settings#${ANCORAS_CONFIGURACOES.identidade}`,
      concluido: Boolean(imagemReal(dados.imagem)),
      opcional: false,
    },
    {
      chave: 'historia',
      titulo: 'História do ateliê',
      motivo: 'Conte sua trajetória e sua técnica. Isso valoriza o seu trabalho.',
      acao: 'Escrever história',
      href: `/dashboard/settings#${ANCORAS_CONFIGURACOES.identidade}`,
      concluido: (dados.historia ?? '').trim().length >= MINIMO_CARACTERES_HISTORIA,
      opcional: false,
    },
    {
      chave: 'pix',
      titulo: 'Chave Pix para recebimento',
      motivo: 'O valor das suas vendas é transferido para essa chave.',
      acao: 'Cadastrar chave Pix',
      href: `/dashboard/settings#${ANCORAS_CONFIGURACOES.recebimento}`,
      concluido: Boolean(dados.chavePix?.trim()),
      opcional: false,
    },
    {
      chave: 'cep',
      titulo: 'CEP de envio',
      motivo: 'O frete é calculado a partir do CEP de onde suas peças saem.',
      acao: 'Informar CEP',
      href: `/dashboard/settings#${ANCORAS_CONFIGURACOES.envio}`,
      concluido: cepValido(dados.cepOrigem),
      opcional: false,
    },
    {
      chave: 'peca',
      titulo: 'Primeira peça publicada',
      motivo: 'Sua loja só aparece para os compradores quando tem ao menos uma peça publicada.',
      acao: 'Cadastrar peça',
      href: '/dashboard/pieces/new',
      concluido: dados.pecas.some((peca) => peca.situacao !== 'rascunho'),
      opcional: false,
    },
  ]
  if (dados.temVideo !== null) {
    itens.push({
      chave: 'video',
      titulo: 'Primeiro vídeo',
      motivo: 'Mostrar seu processo de produção aproxima os compradores do seu trabalho.',
      acao: 'Publicar vídeo',
      href: '/dashboard/videos#novo-video',
      concluido: dados.temVideo,
      opcional: true,
    })
  }
  const concluidos = itens.filter((item) => item.concluido).length
  return { itens, concluidos, total: itens.length, completo: concluidos === itens.length }
}

export function textoProgresso({ concluidos, total }: Pick<ChecklistLoja, 'concluidos' | 'total'>): string {
  return `${concluidos} de ${total} ${total === 1 ? 'etapa concluída' : 'etapas concluídas'}`
}
