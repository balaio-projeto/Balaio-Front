'use client'

import Script from 'next/script'

const ENDERECO_VLIBRAS = 'https://vlibras.gov.br/app'

type JanelaComVLibras = Window & { VLibras?: { Widget: new (caminho: string) => unknown } }

let widgetIniciado = false

function iniciarWidget() {
  const vlibras = (window as JanelaComVLibras).VLibras
  if (widgetIniciado || !vlibras?.Widget) return
  try {
    new vlibras.Widget(ENDERECO_VLIBRAS)
    widgetIniciado = true
  } catch {
    widgetIniciado = false
  }
}

const atributoRaiz = { vw: '' }

export default function VLibras() {
  return (
    <>
      <div {...atributoRaiz} className="enabled">
        <div vw-access-button="" className="active" />
        <div vw-plugin-wrapper="">
          <div className="vw-plugin-top-wrapper" />
        </div>
      </div>
      <Script src={`${ENDERECO_VLIBRAS}/vlibras-plugin.js`} strategy="lazyOnload" onLoad={iniciarWidget} />
    </>
  )
}
