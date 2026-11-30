import assert from 'node:assert/strict'
import { test } from 'node:test'
import { montarChecklistLoja, textoProgresso, type DadosLoja } from './completeLoja'

const vazio: DadosLoja = {
  imagem: '/fotos/ImagemBase.webp',
  historia: '',
  chavePix: '',
  cepOrigem: '',
  pecas: [],
  temVideo: false,
}

const completo: DadosLoja = {
  imagem: 'https://midia.balaio.com/perfil/ana.webp',
  historia: 'Faço cerâmica no Alto do Moura desde criança, com o barro da beira do rio.',
  chavePix: 'ana@exemplo.com',
  cepOrigem: '55000-000',
  pecas: [{ situacao: 'rascunho' }, { situacao: 'publicada' }],
  temVideo: true,
}

test('loja recém-criada começa com nada concluído e seis passos', () => {
  const checklist = montarChecklistLoja(vazio)
  assert.equal(checklist.total, 6)
  assert.equal(checklist.concluidos, 0)
  assert.equal(checklist.completo, false)
  assert.equal(textoProgresso(checklist), '0 de 6 etapas concluídas')
  assert.deepEqual(checklist.itens.map((item) => item.chave), ['foto', 'historia', 'pix', 'cep', 'peca', 'video'])
})

test('foto padrão da plataforma não conta como foto do ateliê', () => {
  assert.equal(montarChecklistLoja(vazio).itens[0].concluido, false)
  assert.equal(montarChecklistLoja({ ...vazio, imagem: 'https://balaio.app/fotos/ImagemBase.webp' }).itens[0].concluido, false)
  assert.equal(montarChecklistLoja({ ...vazio, imagem: completo.imagem }).itens[0].concluido, true)
})

test('história curta demais ou só com espaços não conta', () => {
  assert.equal(montarChecklistLoja({ ...vazio, historia: '   oi   ' }).itens[1].concluido, false)
  assert.equal(montarChecklistLoja({ ...vazio, historia: completo.historia }).itens[1].concluido, true)
})

test('CEP precisa ter oito dígitos e Pix não pode ser vazio', () => {
  assert.equal(montarChecklistLoja({ ...vazio, cepOrigem: '5500' }).itens[3].concluido, false)
  assert.equal(montarChecklistLoja({ ...vazio, cepOrigem: '55000000' }).itens[3].concluido, true)
  assert.equal(montarChecklistLoja({ ...vazio, chavePix: '   ' }).itens[2].concluido, false)
})

test('só rascunho não conta como peça publicada', () => {
  assert.equal(montarChecklistLoja({ ...vazio, pecas: [{ situacao: 'rascunho' }] }).itens[4].concluido, false)
  assert.equal(montarChecklistLoja({ ...vazio, pecas: [{ situacao: 'publicada' }] }).itens[4].concluido, true)
})

test('vídeo é opcional e sai da lista quando não foi possível consultar', () => {
  const semConsulta = montarChecklistLoja({ ...completo, temVideo: null })
  assert.equal(semConsulta.total, 5)
  assert.equal(semConsulta.completo, true)
  const video = montarChecklistLoja(vazio).itens.find((item) => item.chave === 'video')
  assert.equal(video?.opcional, true)
})

test('loja completa marca tudo e cada passo leva para a tela certa', () => {
  const checklist = montarChecklistLoja(completo)
  assert.equal(checklist.completo, true)
  assert.equal(textoProgresso(checklist), '6 de 6 etapas concluídas')
  const destinos = Object.fromEntries(checklist.itens.map((item) => [item.chave, item.href]))
  assert.equal(destinos.pix, '/dashboard/settings#recebimento-atelie')
  assert.equal(destinos.cep, '/dashboard/settings#envio-atelie')
  assert.equal(destinos.peca, '/dashboard/pieces/new')
  assert.equal(destinos.video, '/dashboard/videos#novo-video')
})
