import Link from 'next/link'
import AlternadorTema from '@/components/layout/AlternadorTema'
import { IconeBusca } from '@/components/ui/Icones'
import DepartamentosMobile from '@/components/navegacao/DepartamentosMobile'
import SinoNotificacoes from '@/components/notificacoes/SinoNotificacoes'

export default function CabecalhoMobile() {
  return (
    <header className="cabecalho cabecalho-mobile">
      <div className="container cabecalho-mobile-linha">
        <Link href="/" className="marca marca-compacta" aria-label="Balaio, artesanato de Pernambuco">
          <img className="marca-logo" src="/balaio-logo.png" alt="" width={36} height={36} />
          <span className="marca-nome">Balaio</span>
        </Link>

        <div className="cabecalho-acoes">
          <Link href="/search?buscar=1" className="cabecalho-link" aria-label="Buscar peças" title="Buscar peças">
            <IconeBusca />
          </Link>
          <SinoNotificacoes />
          <AlternadorTema />
        </div>
      </div>
      <DepartamentosMobile />
    </header>
  )
}
