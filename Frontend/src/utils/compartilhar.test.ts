import assert from 'node:assert/strict'
import { test } from 'node:test'
import { compartilhamentoCancelado, linkDoWhatsApp, mensagemDeCompartilhamento } from './compartilhar'

test('monta a mensagem com título, preço e link', () => {
  assert.equal(
    mensagemDeCompartilhamento({ titulo: 'Leão Imperial', detalhe: 'R$ 1.250,00', url: 'https://balaio.app/pieces/leao' }),
    'Leão Imperial — R$ 1.250,00\nhttps://balaio.app/pieces/leao',
  )
  assert.equal(mensagemDeCompartilhamento({ titulo: 'Ateliê Barro Vivo', url: 'https://balaio.app/artisans/a' }), 'Ateliê Barro Vivo\nhttps://balaio.app/artisans/a')
})

test('codifica a mensagem no link do WhatsApp', () => {
  assert.equal(linkDoWhatsApp('Leão & cia\nhttps://x.y/?a=1'), 'https://wa.me/?text=Le%C3%A3o%20%26%20cia%0Ahttps%3A%2F%2Fx.y%2F%3Fa%3D1')
})

test('reconhece quando a pessoa fechou a janela de compartilhamento', () => {
  assert.equal(compartilhamentoCancelado(new DOMException('cancelado', 'AbortError')), true)
  assert.equal(compartilhamentoCancelado(new Error('falhou')), false)
  assert.equal(compartilhamentoCancelado(null), false)
})
