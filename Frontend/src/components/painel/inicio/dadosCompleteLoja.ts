import type { Video } from '@/types/dominio'
import { buscar, comToken, montarQuery } from '@/services/api/cliente'

const VIDEOS_CONSULTADOS = 20

export async function possuiVideoPublicado(token: string): Promise<boolean | null> {
  const consulta = montarQuery({ painel: 'true', pagina: 0, tamanho: VIDEOS_CONSULTADOS })
  const { dados, erro } = await buscar<Pick<Video, 'situacao'>[]>(`/videos${consulta}`, comToken(token))
  if (erro || !dados) return null
  return dados.some((video) => video.situacao !== 'rascunho')
}
