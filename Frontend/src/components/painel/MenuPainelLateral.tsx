'use client'

import Link from 'next/link'
import { Retrato } from '@/components/ui/Basicos'
import { IconeInfo, IconeSelo, IconeSetaDireita } from '@/components/ui/Icones'
import BotaoSair from '@/components/conta/BotaoSair'
import { itensPorGrupo, type ChavePainel, type ContagensPainel } from '@/components/painel/itensPainel'
import type { Artesao } from '@/types/dominio'

type Props = { ativo: ChavePainel; artesao: Artesao | null; contagens: ContagensPainel }

export default function MenuPainelLateral({ ativo, artesao, contagens }: Props) {
  return (
    <nav className="menu-lateral" aria-label="Menu do painel">
      {artesao && (
        <div className="menu-oficina">
          <Retrato imagem={artesao.imagem} tamanho={44} />
          <div className="encolhivel">
            <p className="menu-oficina-nome">{artesao.atelie}</p>
            <p className="menu-oficina-local">{artesao.territorio}</p>
          </div>
        </div>
      )}

      {itensPorGrupo(contagens).map((grupo) => (
        <div className="menu-grupo" key={grupo.grupo}>
          <p className="menu-grupo-rotulo">{grupo.rotulo}</p>
          {grupo.itens.map((item) => (
            <Link
              key={item.chave}
              href={item.href}
              className={`menu-item${item.chave === ativo ? ' menu-item-ativo' : ''}`}
              aria-current={item.chave === ativo ? 'page' : undefined}
            >
              {item.icone}
              {item.texto}
              {item.marcador && (
                <span className={`menu-marcador${item.marcador.alerta ? ' menu-marcador-alerta' : ''}`}>
                  {item.marcador.texto}
                </span>
              )}
            </Link>
          ))}
        </div>
      ))}

      <div className="menu-grupo">
        <Link href="/help?para=artesaos" className="menu-item">
          <IconeInfo />
          Central de ajuda
        </Link>
      </div>

      {artesao && (
        <Link href={`/artisans/${artesao.slug}`} className="menu-ver-loja">
          <IconeSelo tamanho={16} />
          Ver minha loja
          <IconeSetaDireita tamanho={14} />
        </Link>
      )}

      <div className="menu-sair">
        <BotaoSair />
      </div>
    </nav>
  )
}
