'use client'

import { useRouter } from 'next/navigation'
import { useFavoritos } from '@/store/favoritos'
import { avisar } from '@/components/feedback/Avisos'
import { IconeCoracao } from '@/components/ui/Icones'

type Props = { slug: string; nome: string; variante?: 'flutuante' | 'rotulado' }

export default function BotaoFavoritar({ slug, nome, variante = 'flutuante' }: Props) {
  const { ehFavorito, alternar, pronto, erro } = useFavoritos()
  const roteador = useRouter()
  const salvo = ehFavorito(slug)

  function clicar() {
    if (erro) { avisar.erro('Não foi possível acessar seus favoritos', 'Atualize a página e tente novamente.'); return }
    const guardou = alternar(slug)
    if (guardou) {
      avisar.comAcao('Peça salva nos favoritos.', 'Ver favoritos', () => roteador.push('/favorites'))
    } else {
      avisar.info('Peça removida dos favoritos.')
    }
  }

  return (
    <button
      type="button"
      className={variante === 'rotulado' ? 'botao botao-secundario botao-favoritar-rotulado' : 'botao-favoritar'}
      onClick={clicar}
      disabled={!pronto}
      aria-pressed={salvo}
      aria-label={salvo ? `Remover ${nome} dos favoritos` : `Salvar ${nome} nos favoritos`}
    >
      <IconeCoracao preenchido={salvo} tamanho={20} />
      {variante === 'rotulado' && (salvo ? 'Remover dos favoritos' : 'Salvar nos favoritos')}
    </button>
  )
}
