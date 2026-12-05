import assert from 'node:assert/strict'
import test from 'node:test'
import { chromium } from '@playwright/test'
import type { Evento, PrevisaoEvento } from '../src/types/dominio'

const gateway = process.env.PREVISAO_E2E_GATEWAY
const frontend = process.env.PREVISAO_E2E_FRONTEND
const slug = process.env.PREVISAO_E2E_SLUG ?? 'feira-de-artesanato-do-recife-antigo'
const esperado = process.env.PREVISAO_E2E_ESTADO ?? 'DISPONIVEL'

test('detalhe público pelo gateway em desktop e mobile', { skip: !gateway || !frontend }, async (t) => {
  const resposta = await fetch(gateway + '/api/v1/eventos/' + encodeURIComponent(slug))
  assert.equal(resposta.status, 200)
  const { dados: evento } = await resposta.json() as { dados: Evento }
  assert.equal(evento.slug, slug)
  if (esperado === 'SEM_CAMPO') {
    assert.equal(Object.hasOwn(evento, 'previsao'), false)
  } else {
    assert.equal(evento.previsao?.estado, esperado)
  }

  const navegador = await chromium.launch({ channel: 'chrome' })
  try {
    for (const viewport of [{ width: 1440, height: 1000 }, { width: 390, height: 844 }]) {
      await t.test(String(viewport.width) + ' px', async () => {
        const contexto = await navegador.newContext({ viewport, locale: 'pt-BR', timezoneId: 'UTC' })
        try {
          const pagina = await contexto.newPage()
          const rota = await pagina.goto(frontend + '/events/' + encodeURIComponent(slug))
          assert.equal(rota?.status(), 200)
          await pagina.getByRole('heading', { name: evento.nome, level: 1 }).waitFor({ state: 'visible', timeout: 20_000 })
          await pagina.getByText(evento.periodo, { exact: true }).filter({ visible: true }).first().waitFor()
          assert.equal(await pagina.getByRole('heading', { name: 'Local', exact: true }).isVisible(), true)

          const bloco = pagina.getByRole('region', { name: 'Previsão para o evento' })
          if (!evento.previsao) {
            assert.equal(await bloco.count(), 0)
          } else {
            assert.equal(await bloco.isVisible(), true)
            const largura = await bloco.evaluate((elemento) => {
              return { interna: elemento.scrollWidth, visivel: elemento.clientWidth }
            })
            assert.ok(largura.interna <= largura.visivel + 1)

            const previsao: PrevisaoEvento = evento.previsao
            if (previsao.dias.length > 0) {
              assert.equal(await bloco.getByRole('heading', { level: 3 }).count(), previsao.dias.length)
              assert.equal(await bloco.getByText('Maior probabilidade horária de precipitação', { exact: true }).count(),
                previsao.dias.length)
              assert.equal(await bloco.getByText(/Fonte Open-Meteo.*horário local/).isVisible(), true)
            }
            if (previsao.estado === 'PARCIAL') {
              assert.equal(await bloco.getByText('Previsão parcial para a programação do evento.').isVisible(), true)
            }
            if (previsao.estado === 'INDISPONIVEL') {
              assert.equal(await bloco.getByText('A previsão está temporariamente indisponível.').isVisible(), true)
            }

            if (process.env.PREVISAO_E2E_CAPTURAS) {
              await bloco.screenshot({
                path: process.env.PREVISAO_E2E_CAPTURAS + '/previsao-' + viewport.width + '.png',
              })
            }
          }
        } finally {
          await contexto.close()
        }
      })
    }
  } finally {
    await navegador.close()
  }
})
