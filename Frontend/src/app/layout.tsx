import type { Metadata, Viewport } from 'next'
import Provedores from '@/store/provedores'
import { lerSessao } from '@/services/sessao/servidor'
import { Avisador } from '@/components/feedback/Avisos'
import ProvedorNotificacoes from '@/components/notificacoes/ProvedorNotificacoes'
import VLibras from '@/components/acessibilidade/VLibras'
import RegistroServiceWorker from '@/components/pwa/RegistroServiceWorker'
import { classesDeFonte } from './fontes'
import '@/styles/index.css'

export const metadata: Metadata = {
  title: { template: '%s | Balaio', default: 'Balaio: artesanato de Pernambuco' },
  description:
    'Compre artesanato de Pernambuco direto de quem faz. Peças de barro, renda, madeira, couro e xilogravura, com origem, técnica e história de cada artesão.',
  applicationName: 'Balaio',
  icons: {
    icon: [
      { url: '/balaio-logo.png' },
      { url: '/icone-192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  appleWebApp: { capable: true, title: 'Balaio', statusBarStyle: 'default' },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#7c2f0d' },
    { media: '(prefers-color-scheme: dark)', color: '#241812' },
  ],
}

const aplicarTemaSalvo = `try{var t=localStorage.getItem('tema');if(t==='claro'||t==='escuro'){document.documentElement.dataset.tema=t}}catch(erro){}`

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const sessao = await lerSessao()
  return (
    <html lang="pt-BR" className={classesDeFonte} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: aplicarTemaSalvo }} />
      </head>
      <body>
        <Provedores sessao={sessao}>
          <ProvedorNotificacoes>{children}</ProvedorNotificacoes>
        </Provedores>
        <Avisador />
        <VLibras />
        <RegistroServiceWorker />
      </body>
    </html>
  )
}
