import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createServer } from 'node:http'
import { validarSenha } from '../src/utils/validacao'
import { solicitarRecuperacao, redefinirSenha } from '../src/services/api/conta.servico'

const requests: { path: string; body: unknown }[] = []
const server = createServer(async (req, res) => {
  let body = ''
  for await (const chunk of req) body += chunk
  requests.push({ path: req.url!, body: JSON.parse(body) })
  res.writeHead(req.url!.endsWith('/recuperacao') ? 201 : 200, { 'Content-Type': 'application/json' })
  res.end(JSON.stringify({ dados: req.url!.endsWith('/recuperacao') ? { recebida: true } : { redefinida: true }, erro: null }))
})
before(async () => {
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  process.env.API_GATEWAY_URL = `http://127.0.0.1:${(server.address() as { port: number }).port}/api/v1`
})
after(async () => { await new Promise<void>((resolve) => server.close(() => resolve())) })

for (const [name, password] of [
  ['8 caracteres ASCII', 'a'.repeat(7) + 'b'], ['72 bytes ASCII', 'a'.repeat(71) + 'b'],
  ['36 acentos, 72 bytes', 'éè'.repeat(18)], ['8 emojis, 32 bytes', '😀🔒'.repeat(4)],
  ['18 emojis, 72 bytes', '😀🔒'.repeat(9)], ['combinação de caracteres', 'a'.repeat(10) + 'é😀'],
  ['sequência quebrada', '1234567a'], ['repetição quebrada', 'aaaaaaab'], ['frase com palavra comum', 'balaio2026!'],
  ['espaço não separável conforme política Java', 'a' + '\u00a0'.repeat(11)],
  ['espaço literal sem trim', ' ${SEGREDO} '],
] as const) {
  test(`política compartilhada aceita ${name}`, () => assert.equal(validarSenha(password), null))
}
for (const password of ['12345678', '123456789', '87654321', '11111111', 'senha123', 'SENHA123', 'Qwerty123',
  'abcd1234', 'Brasil123', 'artesanato', 'BALAIO123', '1234567890', 'aaaaaaaa', 'AaAaAaAa', '🔒🔒🔒🔒🔒🔒🔒🔒',
  'abcdefgh', 'ABCDEFGH', 'hgfedcba', '0123456789', '98765432', 'mnopqrst']) {
  test(`política compartilhada recusa senha fácil ${password}`, () =>
    assert.equal(validarSenha(password), 'Essa senha é fácil de adivinhar. Escolha outra combinação.'))
}
for (const [name, password] of [
  ['7 caracteres ASCII', 'Xk9#mPq'], ['73 bytes ASCII', 'a'.repeat(73)],
  ['37 acentos, 74 bytes', 'é'.repeat(37)], ['7 emojis apesar de 14 unidades UTF-16', '😀'.repeat(7)],
  ['19 emojis, 76 bytes', '😀'.repeat(19)], ['controle', 'a'.repeat(12) + '\u0000'],
  ['UTF-16 inválido', 'a'.repeat(12) + '\ud800'], ['somente espaços', ' '.repeat(12)],
] as const) {
  test(`política compartilhada recusa ${name}`, () => assert.notEqual(validarSenha(password), null))
}
test('recuperação e redefinição preservam os endpoints e payloads existentes', async () => {
  await solicitarRecuperacao('controle@example.test')
  assert.deepEqual(requests.at(-1), { path: '/api/v1/auth/recuperacao', body: { email: 'controle@example.test' } })
  await redefinirSenha('token-sintetico', 'NovaSenhaSegura123!')
  assert.deepEqual(requests.at(-1), { path: '/api/v1/auth/redefinicao', body: { token: 'token-sintetico', novaSenha: 'NovaSenhaSegura123!' } })
})
