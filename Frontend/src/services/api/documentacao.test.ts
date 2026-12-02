import assert from 'node:assert/strict'
import { afterEach, beforeEach, test } from 'node:test'
import { encaminharDocumentacao, urlDaDocumentacao } from './documentacao'

const fetchOriginal = globalThis.fetch
const gatewayOriginal = process.env.API_GATEWAY_URL

beforeEach(() => { process.env.API_GATEWAY_URL = 'http://gateway.local:8080/api/v1' })
afterEach(() => {
  globalThis.fetch = fetchOriginal
  process.env.API_GATEWAY_URL = gatewayOriginal
})

test('monta o endereço da documentação na origem do gateway', () => {
  assert.equal(urlDaDocumentacao(undefined), 'http://gateway.local:8080/docs/')
  assert.equal(urlDaDocumentacao(['openapi.yaml']), 'http://gateway.local:8080/docs/openapi.yaml')
  assert.equal(urlDaDocumentacao(['assets', 'swagger-ui-bundle.js']), 'http://gateway.local:8080/docs/assets/swagger-ui-bundle.js')
})

test('recusa caminhos fora da documentação', () => {
  assert.equal(urlDaDocumentacao(['..', 'api']), null)
  assert.equal(urlDaDocumentacao(['a..b']), null)
  assert.equal(urlDaDocumentacao(['.env']), null)
  assert.equal(urlDaDocumentacao(['assets', 'x', 'y']), null)
  assert.equal(urlDaDocumentacao(['api%2Fv1']), null)
})

test('repassa o corpo e só os cabeçalhos de conteúdo do gateway', async () => {
  let chamado = ''
  globalThis.fetch = (async (url: string) => {
    chamado = url
    return new Response('openapi: 3.1.0', {
      status: 200,
      headers: { 'content-type': 'application/yaml', 'set-cookie': 'x=1', etag: '"abc"' },
    })
  }) as typeof fetch

  const resposta = await encaminharDocumentacao(['openapi.yaml'])

  assert.equal(chamado, 'http://gateway.local:8080/docs/openapi.yaml')
  assert.equal(resposta.status, 200)
  assert.equal(await resposta.text(), 'openapi: 3.1.0')
  assert.equal(resposta.headers.get('content-type'), 'application/yaml')
  assert.equal(resposta.headers.get('etag'), '"abc"')
  assert.equal(resposta.headers.get('set-cookie'), null)
})

test('responde 404 sem chamar o gateway para caminho inválido e 502 quando ele está fora do ar', async () => {
  let chamadas = 0
  globalThis.fetch = (async () => { chamadas += 1; throw new TypeError('fetch failed') }) as typeof fetch

  assert.equal((await encaminharDocumentacao(['..'])).status, 404)
  assert.equal(chamadas, 0)
  assert.equal((await encaminharDocumentacao(['openapi.yaml'])).status, 502)
})
