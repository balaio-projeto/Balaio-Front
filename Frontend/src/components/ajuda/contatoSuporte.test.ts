import assert from 'node:assert/strict'
import test from 'node:test'
import { contatoDoSuporte } from './contatoSuporte'

test('sem variáveis de ambiente o bloco de contato não aparece', () => {
  assert.equal(contatoDoSuporte(undefined, undefined), null)
  assert.equal(contatoDoSuporte('', '   '), null)
  assert.equal(contatoDoSuporte('123', 'sem-arroba'), null)
})

test('WhatsApp brasileiro vira link wa.me e texto legível', () => {
  const contato = contatoDoSuporte('+55 (81) 99999-0000', undefined)
  assert.deepEqual(contato?.whatsapp, { texto: '(81) 99999-0000', link: 'https://wa.me/5581999990000' })
  assert.equal(contato?.email, null)
})

test('e-mail válido aparece mesmo sem WhatsApp', () => {
  const contato = contatoDoSuporte(undefined, ' suporte@balaio.example ')
  assert.deepEqual(contato?.email, { texto: 'suporte@balaio.example', link: 'mailto:suporte@balaio.example' })
  assert.equal(contato?.whatsapp, null)
})
