'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from 'react'
import { atualizarPeca, criarPeca, type DadosPeca, type FotoParaEnviar } from '@/services/api/pecas.servico'
import type { Disponibilidade, Peca, Tecnica } from '@/types/dominio'
import { useSessao } from '@/store/sessao'
import type { TipoPeca } from '@/constants/referencias'
import { Campo, Migalhas } from '@/components/ui/Basicos'
import Seletor from '@/components/ui/Seletor'
import { avisar } from '@/components/feedback/Avisos'
import { numeroDoPreco, validarObrigatorio, validarPreco, validarPrazoDias } from '@/utils/validacao'
import { FORMATOS_FOTO } from '@/utils/foto'
import { IconeAviso, IconeCamera, IconeInfo, IconePincel } from '@/components/ui/Icones'
import { imagemReal } from '@/utils/imagem'
import EstadoCarregando from '@/components/feedback/EstadoCarregando'
import EstadoErro from '@/components/feedback/EstadoErro'
import ApoioPrecificacao from '@/components/painel/ApoioPrecificacao'
import BotaoDitar from '@/components/painel/BotaoDitar'
import {
  VERSAO_RASCUNHO,
  apagarRascunho,
  armazenamentoDoNavegador,
  arquivoDoDataUrl,
  chaveDoRascunho,
  fotoGuardadaNoAparelho,
  gravarRascunho,
  lerRascunho,
  quandoFoiSalvo,
  type CamposRascunho,
  type RascunhoPeca,
} from '@/components/painel/rascunhoPeca'
import { acrescentarDitado } from '@/utils/ditado'
import {
  materiaisDoTexto,
  medidasDosCampos,
  textoDoNumero,
  validarMateriais,
  validarMedidaCm,
  validarPesoGramas,
} from '@/utils/medidas'
import { useReferencias } from '@/hooks/useReferencias'
import { emReais } from '@/utils/formato'
import {
  DESCONTO_MAXIMO,
  numeroDoDesconto,
  precoFinalComDesconto,
  textoDoDesconto,
  validarDesconto,
  validarPrecoFinal,
} from '@/components/painel/descontoPeca'

const MAX_FOTOS = 5
const MAX_TAMANHO_ARQUIVO_MB = 5
const LIMITE_NOME = 120
const LIMITE_HISTORIA = 4000
const LIMITE_TEXTO_MATERIAIS = 600
const ATRASO_RASCUNHO_MS = 800
const PRAZO_PADRAO_DIAS = 15
const SEPARADOR_PARAGRAFOS = /\n\s*\n/
const LADO_MAXIMO_FOTO = 1600
const QUALIDADE_WEBP = 0.82
const QUALIDADE_JPEG = 0.85
const EXTENSAO_POR_TIPO: Record<string, string> = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png' }

type Situacao = DadosPeca['situacao']

type FotoSelecionada = {
  id: string
  nome: string
  url: string
  arquivo?: File
}

type Props = {
  peca?: Peca
  modelo?: Peca
}

function lerImagem(arquivo: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const leitor = new FileReader()
    leitor.onload = () => typeof leitor.result === 'string'
      ? resolve(leitor.result)
      : reject(new Error('Não foi possível ler a imagem.'))
    leitor.onerror = () => reject(new Error('Não foi possível ler a imagem.'))
    leitor.onabort = () => reject(new Error('A leitura da imagem foi cancelada.'))
    leitor.readAsDataURL(arquivo)
  })
}

function dimensoesReduzidas(largura: number, altura: number) {
  const escala = Math.min(1, LADO_MAXIMO_FOTO / Math.max(largura, altura))
  return {
    largura: Math.max(1, Math.round(largura * escala)),
    altura: Math.max(1, Math.round(altura * escala)),
  }
}

function nomeComExtensao(nome: string, tipo: string): string {
  const extensao = EXTENSAO_POR_TIPO[tipo]
  if (!extensao) return nome
  return `${nome.replace(/\.[^./\\]+$/, '') || 'foto'}.${extensao}`
}

function gerarBlob(tela: HTMLCanvasElement, tipo: string, qualidade: number): Promise<Blob | null> {
  return new Promise((resolve) => tela.toBlob(resolve, tipo, qualidade))
}

async function codificarFoto(tela: HTMLCanvasElement, contexto: CanvasRenderingContext2D): Promise<Blob> {
  const webp = await gerarBlob(tela, 'image/webp', QUALIDADE_WEBP)
  if (webp?.type === 'image/webp') return webp
  contexto.globalCompositeOperation = 'destination-over'
  contexto.fillStyle = '#ffffff'
  contexto.fillRect(0, 0, tela.width, tela.height)
  const jpeg = await gerarBlob(tela, 'image/jpeg', QUALIDADE_JPEG)
  if (!jpeg) throw new Error('Não foi possível comprimir a imagem.')
  return jpeg
}

async function comprimirFoto(arquivo: File): Promise<File> {
  const imagem = await createImageBitmap(arquivo)
  try {
    const { largura, altura } = dimensoesReduzidas(imagem.width, imagem.height)
    const tela = document.createElement('canvas')
    tela.width = largura
    tela.height = altura
    const contexto = tela.getContext('2d')
    if (!contexto) throw new Error('Não foi possível comprimir a imagem.')
    contexto.imageSmoothingEnabled = true
    contexto.imageSmoothingQuality = 'high'
    contexto.drawImage(imagem, 0, 0, largura, altura)
    const comprimida = await codificarFoto(tela, contexto)
    const manteveTamanhoEFormato = largura === imagem.width && altura === imagem.height && arquivo.type === comprimida.type
    if (manteveTamanhoEFormato && comprimida.size >= arquivo.size) return arquivo
    return new File([comprimida], nomeComExtensao(arquivo.name, comprimida.type), {
      type: comprimida.type,
      lastModified: Date.now(),
    })
  } finally {
    imagem.close()
  }
}

function fotosDaPeca(peca?: Peca): FotoSelecionada[] {
  if (!peca) return []
  if (peca.fotos?.length) return peca.fotos.map(({ id, nome, url }) => ({ id, nome, url }))
  return imagemReal(peca.imagem)
    ? [{ id: `${peca.slug}-capa`, nome: peca.nome, url: peca.imagem }]
    : []
}

function camposIniciais(peca?: Peca, base?: Peca): CamposRascunho {
  return {
    nome: peca?.nome ?? '',
    tecnica: base?.tecnica ?? '',
    tipo: base?.tipo ?? '',
    categoria: base?.categoria ?? '',
    territorio: base?.territorio ?? '',
    historia: base?.historia.join('\n\n') ?? '',
    materiais: base?.materiais?.join(', ') ?? '',
    altura: textoDoNumero(base?.medidas?.alturaCm),
    largura: textoDoNumero(base?.medidas?.larguraCm),
    profundidade: textoDoNumero(base?.medidas?.profundidadeCm),
    peso: textoDoNumero(base?.medidas?.pesoGramas),
    prazo: String(base?.prazoProducaoDias ?? PRAZO_PADRAO_DIAS),
    preco: base?.preco ? emReais(base.preco) : '',
    desconto: textoDoDesconto(base?.desconto),
    disponibilidade: base?.disponibilidade ?? 'disponivel',
  }
}

function horaAgora(): string {
  return new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
}

function paragrafosDaHistoria(texto: string): string[] {
  return texto.split(SEPARADOR_PARAGRAFOS).map((trecho) => trecho.trim()).filter(Boolean)
}

function prazoInformado(valor: FormDataEntryValue | null): number | null {
  return validarPrazoDias(String(valor ?? '')) ? null : Number(valor)
}

function PreviaDesconto({ preco, desconto }: { preco: number; desconto: number }) {
  const temPreco = Number.isFinite(preco) && preco > 0
  const temDesconto = Number.isFinite(desconto) && desconto > 0
  return (
    <p className="previa-desconto" aria-live="polite">
      {temPreco && temDesconto ? (
        <>
          De <s>{emReais(preco)}</s> por <strong>{emReais(precoFinalComDesconto(preco, desconto))}</strong>
        </>
      ) : temPreco ? (
        <>Sem desconto. O comprador paga {emReais(preco)}.</>
      ) : (
        <>Informe o preço para ver o valor final.</>
      )}
    </p>
  )
}

export default function FormPeca({ peca, modelo }: Props) {
  const roteador = useRouter()
  const base = peca ?? modelo
  const editando = Boolean(peca)
  const publicada = editando && (peca?.situacao ?? 'publicada') === 'publicada'
  const [salvando, definirSalvando] = useState(false)
  const { tecnicas, territorios, categorias, tipos, carregando, erro, recarregar } = useReferencias()
  const { sessao } = useSessao()
  const [iniciais, definirIniciais] = useState(() => camposIniciais(peca, base))
  const [disponibilidade, definirDisponibilidade] = useState<Disponibilidade>(iniciais.disponibilidade)
  const [preco, definirPreco] = useState(iniciais.preco)
  const [desconto, definirDesconto] = useState(iniciais.desconto)
  const [historia, definirHistoria] = useState(iniciais.historia)
  const [erros, definirErros] = useState<Record<string, string>>({})
  const [fotosSelecionadas, definirFotosSelecionadas] = useState<FotoSelecionada[]>(() => fotosDaPeca(peca))
  const [versaoFormulario, definirVersaoFormulario] = useState(0)
  const [revisao, definirRevisao] = useState(0)
  const [rascunhoEncontrado, definirRascunhoEncontrado] = useState<RascunhoPeca | null>(null)
  const [situacaoRascunho, definirSituacaoRascunho] = useState('')
  const chaveRascunho = sessao?.id ? chaveDoRascunho(sessao.id, peca?.slug) : null
  const alteracoesPendentes = useRef(false)
  const decisaoPendente = useRef(false)
  const dataUrlsDasFotos = useRef(new Map<string, string>())
  const formulario = useRef<HTMLFormElement>(null)
  const entradaFotos = useRef<HTMLInputElement>(null)
  const entradaCamera = useRef<HTMLInputElement>(null)
  const fotosAtuais = useRef<FotoSelecionada[]>(fotosSelecionadas)
  const urlsLocais = useRef(new Set<string>())
  const envioEmAndamento = useRef(false)
  const profundidadeArraste = useRef(0)
  const [arrastando, definirArrastando] = useState(false)
  const [erroFotos, definirErroFotos] = useState('')
  const [preparandoFotos, definirPreparandoFotos] = useState(false)
  const fotosEmPreparo = useRef(false)
  const montado = useRef(true)
  const ocupado = salvando || preparandoFotos

  async function dataUrlDaFoto(foto: FotoSelecionada & { arquivo: File }): Promise<string> {
    const guardada = dataUrlsDasFotos.current.get(foto.id)
    if (guardada) return guardada
    const lida = await lerImagem(foto.arquivo)
    dataUrlsDasFotos.current.set(foto.id, lida)
    return lida
  }

  async function guardarRascunho() {
    const form = formulario.current
    if (!form || !chaveRascunho || decisaoPendente.current || envioEmAndamento.current || !alteracoesPendentes.current) return
    const dados = new FormData(form)
    const texto = (campo: string) => String(dados.get(campo) ?? '')
    let fotos: RascunhoPeca['fotos']
    try {
      fotos = await Promise.all(fotosAtuais.current.map(async (foto) => ({
        id: foto.id,
        nome: foto.nome,
        url: foto.arquivo ? await dataUrlDaFoto({ ...foto, arquivo: foto.arquivo }) : foto.url,
      })))
    } catch {
      fotos = fotosAtuais.current.filter((foto) => !foto.arquivo).map(({ id, nome, url }) => ({ id, nome, url }))
    }
    if (!montado.current || decisaoPendente.current || envioEmAndamento.current || !alteracoesPendentes.current) return
    const rascunho: RascunhoPeca = {
      versao: VERSAO_RASCUNHO,
      salvoEm: new Date().toISOString(),
      campos: {
        nome: texto('nome'),
        tecnica: texto('tecnica'),
        tipo: texto('tipo'),
        categoria: texto('categoria'),
        territorio: texto('territorio'),
        historia,
        materiais: texto('materiais'),
        altura: texto('altura'),
        largura: texto('largura'),
        profundidade: texto('profundidade'),
        peso: texto('peso'),
        prazo: dados.has('prazo') ? texto('prazo') : iniciais.prazo,
        preco,
        desconto,
        disponibilidade,
      },
      fotos,
      fotosOmitidas: fotos.length < fotosAtuais.current.length,
    }
    const resultado = gravarRascunho(armazenamentoDoNavegador(), chaveRascunho, rascunho)
    if (resultado === 'completo') definirSituacaoRascunho(`Rascunho salvo automaticamente neste aparelho às ${horaAgora()}.`)
    else if (resultado === 'sem-fotos-novas') definirSituacaoRascunho(`Rascunho salvo neste aparelho às ${horaAgora()}. As fotos novas não foram incluídas por falta de espaço.`)
    else definirSituacaoRascunho('Não foi possível salvar o rascunho neste aparelho. Publique a peça ou use o botão Salvar rascunho para não perder o que você preencheu.')
  }

  const guardarRascunhoAtual = useRef(guardarRascunho)
  guardarRascunhoAtual.current = guardarRascunho

  useEffect(() => {
    if (!chaveRascunho) return
    const encontrado = lerRascunho(armazenamentoDoNavegador(), chaveRascunho)
    decisaoPendente.current = Boolean(encontrado)
    definirRascunhoEncontrado(encontrado)
  }, [chaveRascunho])

  useEffect(() => {
    if (!revisao || !chaveRascunho || rascunhoEncontrado || salvando) return
    const temporizador = window.setTimeout(() => void guardarRascunhoAtual.current(), ATRASO_RASCUNHO_MS)
    return () => window.clearTimeout(temporizador)
  }, [revisao, chaveRascunho, rascunhoEncontrado, salvando])

  useEffect(() => {
    function avisarAntesDeSair(evento: BeforeUnloadEvent) {
      if (!alteracoesPendentes.current) return
      evento.preventDefault()
      evento.returnValue = ''
    }
    window.addEventListener('beforeunload', avisarAntesDeSair)
    return () => window.removeEventListener('beforeunload', avisarAntesDeSair)
  }, [])

  useEffect(() => {
    montado.current = true
    const urls = urlsLocais.current
    function impedirQueSoltarForaAbraAImagem(evento: globalThis.DragEvent) {
      if (Array.from(evento.dataTransfer?.types ?? []).includes('Files')) {
        evento.preventDefault()
      }
    }
    window.addEventListener('dragover', impedirQueSoltarForaAbraAImagem)
    window.addEventListener('drop', impedirQueSoltarForaAbraAImagem)
    return () => {
      montado.current = false
      window.removeEventListener('dragover', impedirQueSoltarForaAbraAImagem)
      window.removeEventListener('drop', impedirQueSoltarForaAbraAImagem)
      urls.forEach((url) => URL.revokeObjectURL(url))
      urls.clear()
    }
  }, [])

  const titulo = editando ? 'Editar peça' : 'Cadastrar peça'
  const migalhas = (
    <Migalhas
      trilha={[
        { texto: 'Painel do ateliê', href: '/dashboard' },
        { texto: 'Minhas peças', href: '/dashboard/pieces' },
        { texto: editando ? 'Editar peça' : 'Cadastrar peça' },
      ]}
    />
  )

  if (carregando) {
    return (
      <>
        {migalhas}
        <h1 className="titulo-pagina">{titulo}</h1>
        <EstadoCarregando rotulo="Carregando o formulário…" cartoes={0} />
      </>
    )
  }

  if (erro || !tecnicas.length || !territorios.length || !categorias.length || !tipos.length) {
    return (
      <>
        {migalhas}
        <h1 className="titulo-pagina">{titulo}</h1>
        <EstadoErro
          mensagem={erro ?? 'Não foi possível carregar as opções de técnica, tipo, categoria e território. Tente novamente em alguns instantes.'}
          aoTentarNovamente={recarregar}
        />
      </>
    )
  }
  function validar(situacao: Situacao): boolean {
    const form = formulario.current
    if (!form) return false
    const dados = new FormData(form)
    const proximosErros: Record<string, string> = {}

    const problemaNome = validarObrigatorio(String(dados.get('nome') ?? ''), 'Informe o nome da peça.')
    if (problemaNome) proximosErros['peca-nome'] = problemaNome

    const problemaMateriais = validarMateriais(String(dados.get('materiais') ?? ''))
    if (problemaMateriais) proximosErros['peca-materiais'] = problemaMateriais
    const medidas: [string, string, string][] = [
      ['peca-altura', 'altura', 'a altura'],
      ['peca-largura', 'largura', 'a largura'],
      ['peca-profundidade', 'profundidade', 'a profundidade ou o comprimento'],
    ]
    for (const [id, campo, nome] of medidas) {
      const problemaMedida = validarMedidaCm(String(dados.get(campo) ?? ''), nome)
      if (problemaMedida) proximosErros[id] = problemaMedida
    }
    const problemaPeso = validarPesoGramas(String(dados.get('peso') ?? ''))
    if (problemaPeso) proximosErros['peca-peso'] = problemaPeso

    if (situacao === 'publicada') {
      const problemaPreco = validarPreco(String(dados.get('preco') ?? ''))
      if (problemaPreco) proximosErros['peca-preco'] = problemaPreco

      if (disponibilidade === 'encomenda') {
        const problemaPrazo = validarPrazoDias(String(dados.get('prazo') ?? ''))
        if (problemaPrazo) proximosErros['peca-prazo'] = problemaPrazo
      }
    }

    const problemaDesconto = validarDesconto(desconto)
      ?? (situacao === 'publicada' ? validarPrecoFinal(numeroDoPreco(preco), numeroDoDesconto(desconto)) : null)
    if (problemaDesconto) proximosErros['peca-desconto'] = problemaDesconto

    definirErros(proximosErros)
    const primeiro = Object.keys(proximosErros)[0]
    if (primeiro) {
      document.getElementById(primeiro)?.focus()
      avisar.erro('Revise os campos destacados')
      return false
    }
    return true
  }

  function marcarAlteracao() {
    alteracoesPendentes.current = true
    definirRevisao((valor) => valor + 1)
  }

  function atualizarFotos(fotos: FotoSelecionada[]) {
    fotosAtuais.current = fotos
    definirFotosSelecionadas(fotos)
    marcarAlteracao()
  }

  function recuperarRascunho() {
    const rascunho = rascunhoEncontrado
    if (!rascunho || envioEmAndamento.current || fotosEmPreparo.current) return
    fotosAtuais.current.forEach((foto) => liberarMiniatura(foto.url))
    const fotos = rascunho.fotos.flatMap((foto): FotoSelecionada[] => {
      if (!fotoGuardadaNoAparelho(foto)) return [{ id: foto.id, nome: foto.nome, url: foto.url }]
      const arquivo = arquivoDoDataUrl(foto.url, foto.nome)
      if (!arquivo) return []
      const url = URL.createObjectURL(arquivo)
      urlsLocais.current.add(url)
      dataUrlsDasFotos.current.set(foto.id, foto.url)
      return [{ id: foto.id, nome: foto.nome, url, arquivo }]
    })
    decisaoPendente.current = false
    definirIniciais(rascunho.campos)
    definirHistoria(rascunho.campos.historia)
    definirPreco(rascunho.campos.preco)
    definirDesconto(rascunho.campos.desconto)
    definirDisponibilidade(rascunho.campos.disponibilidade)
    definirErros({})
    definirErroFotos('')
    definirVersaoFormulario((versao) => versao + 1)
    definirRascunhoEncontrado(null)
    atualizarFotos(fotos)
    avisar.sucesso(
      'Rascunho recuperado',
      rascunho.fotosOmitidas || fotos.length < rascunho.fotos.length
        ? 'Algumas fotos não puderam ser recuperadas por falta de espaço no aparelho. Adicione-as novamente.'
        : undefined,
    )
  }

  function descartarRascunho() {
    if (chaveRascunho) apagarRascunho(armazenamentoDoNavegador(), chaveRascunho)
    decisaoPendente.current = false
    definirRascunhoEncontrado(null)
    if (alteracoesPendentes.current) marcarAlteracao()
  }

  function ditarHistoria(texto: string) {
    const resultado = acrescentarDitado(historia, texto, LIMITE_HISTORIA)
    definirHistoria(resultado.texto)
    marcarAlteracao()
    if (resultado.cortado) avisar.erro(`A história atingiu o limite de ${LIMITE_HISTORIA.toLocaleString('pt-BR')} caracteres`, 'Parte do texto ditado não foi incluída.')
  }

  function liberarMiniatura(url: string) {
    if (!urlsLocais.current.has(url)) return
    URL.revokeObjectURL(url)
    urlsLocais.current.delete(url)
  }

  function moverFoto(indice: number, direcao: -1 | 1) {
    if (envioEmAndamento.current) return
    const novas = [...fotosAtuais.current]
    const alvo = indice + direcao
    if (!novas[indice] || alvo < 0 || alvo >= novas.length) return
    ;[novas[indice], novas[alvo]] = [novas[alvo], novas[indice]]
    atualizarFotos(novas)
  }

  function removerFoto(id: string) {
    if (envioEmAndamento.current) return
    const foto = fotosAtuais.current.find((item) => item.id === id)
    if (!foto) return
    atualizarFotos(fotosAtuais.current.filter((item) => item.id !== id))
    liberarMiniatura(foto.url)
    dataUrlsDasFotos.current.delete(id)
    definirErroFotos('')
  }

  function mostrarErroFotos(erro: string) {
    definirErroFotos(erro)
    avisar.erro(erro)
  }

  function problemaNasFotosFinais(arquivos: File[]): string {
    const invalido = arquivos.find((arquivo) => !FORMATOS_FOTO.includes(arquivo.type))
    const grande = arquivos.find((arquivo) => arquivo.size > MAX_TAMANHO_ARQUIVO_MB * 1024 * 1024)
    const vazio = arquivos.find((arquivo) => arquivo.size === 0)
    if (invalido) return `O arquivo "${invalido.name}" não está em um formato aceito. Use fotos em JPG, PNG ou WebP.`
    if (grande) return `A foto "${grande.name}" tem mais de ${MAX_TAMANHO_ARQUIVO_MB} MB, mesmo depois de reduzida. Escolha outra foto.`
    if (vazio) return `O arquivo "${vazio.name}" está vazio. Escolha outra foto.`
    return ''
  }

  async function comprimirTodas(arquivos: File[]): Promise<File[] | string> {
    const comprimidas: File[] = []
    for (const arquivo of arquivos) {
      try {
        comprimidas.push(await comprimirFoto(arquivo))
      } catch {
        return `Não foi possível ler a imagem "${arquivo.name}". Tente outra foto.`
      }
    }
    return comprimidas
  }

  async function adicionarFotos(arquivos: File[]) {
    if (envioEmAndamento.current || fotosEmPreparo.current || !arquivos.length) return
    definirErroFotos('')
    if (fotosAtuais.current.length + arquivos.length > MAX_FOTOS) {
      mostrarErroFotos(`Cada peça pode ter até ${MAX_FOTOS} fotos. Você já adicionou ${fotosAtuais.current.length}.`)
      return
    }
    const formatoInvalido = arquivos.find((arquivo) => !arquivo.type.startsWith('image/'))
    if (formatoInvalido) {
      mostrarErroFotos(`O arquivo "${formatoInvalido.name}" não está em um formato aceito. Use fotos em JPG, PNG ou WebP.`)
      return
    }
    fotosEmPreparo.current = true
    definirPreparandoFotos(true)
    try {
      const resultado = await comprimirTodas(arquivos)
      if (!montado.current) return
      const erro = typeof resultado === 'string' ? resultado : problemaNasFotosFinais(resultado)
      if (erro || typeof resultado === 'string') {
        mostrarErroFotos(erro)
        return
      }
      const novas = resultado.map((arquivo) => {
        const url = URL.createObjectURL(arquivo)
        urlsLocais.current.add(url)
        return { id: crypto.randomUUID(), nome: arquivo.name, url, arquivo }
      })
      atualizarFotos([...fotosAtuais.current, ...novas])
      avisar.sucesso(`${novas.length} ${novas.length === 1 ? 'foto adicionada' : 'fotos adicionadas'}`)
    } finally {
      fotosEmPreparo.current = false
      if (montado.current) definirPreparandoFotos(false)
    }
  }

  function selecionarFotos(evento: ChangeEvent<HTMLInputElement>) {
    const arquivos = Array.from(evento.currentTarget.files ?? [])
    evento.currentTarget.value = ''
    void adicionarFotos(arquivos)
  }

  function receberFotosArrastadas(evento: DragEvent<HTMLDivElement>) {
    evento.preventDefault()
    evento.stopPropagation()
    profundidadeArraste.current = 0
    definirArrastando(false)
    if (envioEmAndamento.current) return
    const arquivos = Array.from(evento.dataTransfer.files)
    if (!arquivos.length) {
      definirErroFotos('Arraste fotos salvas no seu computador. Links de imagens não são aceitos.')
      return
    }
    void adicionarFotos(arquivos)
  }

  function mensagemDeSucesso(situacao: Situacao): string {
    if (situacao === 'rascunho') return publicada ? 'Peça retirada da loja e salva como rascunho' : 'Rascunho salvo'
    return publicada ? 'Alterações salvas' : 'Peça publicada na loja'
  }

  async function salvar(situacao: Situacao) {
    if (envioEmAndamento.current || fotosEmPreparo.current || !validar(situacao)) return
    const dados = new FormData(formulario.current!)
    envioEmAndamento.current = true
    definirSalvando(true)
    try {
      const fotos: FotoParaEnviar[] = await Promise.all(fotosAtuais.current.map(async (foto) => ({
        id: foto.id,
        nome: foto.nome,
        url: foto.arquivo ? await lerImagem(foto.arquivo) : foto.url,
      })))
      const precoInformado = numeroDoPreco(String(dados.get('preco') ?? ''))
      const texto = (campo: string) => String(dados.get(campo) ?? '')
      const dadosPeca: DadosPeca = {
        nome: String(dados.get('nome')).trim(),
        tecnica: String(dados.get('tecnica')) as Tecnica,
        territorio: String(dados.get('territorio')),
        categoria: String(dados.get('categoria')),
        tipo: String(dados.get('tipo')) as TipoPeca,
        historia: paragrafosDaHistoria(historia),
        preco: Number.isFinite(precoInformado) && precoInformado > 0 ? precoInformado : 0,
        desconto: numeroDoDesconto(desconto),
        disponibilidade,
        prazoProducaoDias: disponibilidade === 'encomenda' ? prazoInformado(dados.get('prazo')) : null,
        situacao,
        fotos,
        materiais: materiaisDoTexto(texto('materiais')),
        medidas: medidasDosCampos({
          altura: texto('altura'),
          largura: texto('largura'),
          profundidade: texto('profundidade'),
          peso: texto('peso'),
        }),
      }
      const resposta = peca ? await atualizarPeca(peca.slug, dadosPeca) : await criarPeca(dadosPeca)
      if (resposta.erro) {
        const campo = ({
          nome: 'peca-nome',
          preco: 'peca-preco',
          desconto: 'peca-desconto',
          prazoProducaoDias: 'peca-prazo',
          materiais: 'peca-materiais',
          alturaCm: 'peca-altura',
          larguraCm: 'peca-largura',
          profundidadeCm: 'peca-profundidade',
          pesoGramas: 'peca-peso',
        } as Record<string, string>)[resposta.erro.campo ?? '']
        if (campo) {
          definirErros({ [campo]: resposta.erro.mensagem })
          document.getElementById(campo)?.focus()
        }
        avisar.erro('Não foi possível salvar a peça', resposta.erro.mensagem)
        return
      }
      alteracoesPendentes.current = false
      decisaoPendente.current = false
      if (chaveRascunho) apagarRascunho(armazenamentoDoNavegador(), chaveRascunho)
      avisar.sucesso(mensagemDeSucesso(situacao))
      roteador.push('/dashboard/pieces')
      roteador.refresh()
    } catch {
      avisar.erro('Não foi possível salvar a peça', 'Verifique sua conexão com a internet e tente novamente. As fotos continuam no formulário.')
    } finally {
      envioEmAndamento.current = false
      definirSalvando(false)
    }
  }

  function publicar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    void salvar('publicada')
  }

  return (
    <>
      {migalhas}
      <h1 className="titulo-pagina">{titulo}</h1>

      {rascunhoEncontrado && (
        <section className="aviso abaixo-4" aria-labelledby="rascunho-encontrado-titulo">
          <IconeInfo />
          <div>
            <p id="rascunho-encontrado-titulo" style={{ fontWeight: 600 }}>
              Encontramos um rascunho salvo neste aparelho em {quandoFoiSalvo(rascunhoEncontrado.salvoEm)}.
            </p>
            {rascunhoEncontrado.fotosOmitidas && (
              <p className="campo-ajuda">Algumas fotos não foram salvas por falta de espaço no aparelho. Você precisará adicioná-las novamente.</p>
            )}
            <div className="acoes-linha acima-2">
              <button type="button" className="botao botao-primario" onClick={recuperarRascunho} disabled={ocupado}>
                Recuperar rascunho
              </button>
              <button type="button" className="botao botao-fantasma" onClick={descartarRascunho} disabled={ocupado}>
                Descartar rascunho
              </button>
            </div>
          </div>
        </section>
      )}

      <div className="duas-colunas">
        <form
          key={versaoFormulario}
          ref={formulario}
          onSubmit={publicar}
          onChange={marcarAlteracao}
          noValidate
          className="form-peca"
        >
          <section className="cartao abaixo-5">
            <h2 className="secao-titulo">Informações básicas</h2>

            <Campo rotulo="Nome da peça" erro={erros['peca-nome']} id="peca-nome">
              <input id="peca-nome" name="nome" maxLength={LIMITE_NOME} placeholder="Ex.: Leão Imperial de Tracunhaém" defaultValue={iniciais.nome} />
            </Campo>

            <div className="grade-dois">
              <Campo rotulo="Técnica" id="peca-tecnica">
                <Seletor id="peca-tecnica" name="tecnica" opcoes={tecnicas} defaultValue={iniciais.tecnica || undefined} onChange={marcarAlteracao} />
              </Campo>

              <Campo rotulo="Tipo de peça" id="peca-tipo">
                <Seletor id="peca-tipo" name="tipo" opcoes={tipos} defaultValue={iniciais.tipo || undefined} onChange={marcarAlteracao} />
              </Campo>
            </div>

            <div className="grade-dois">
              <Campo rotulo="Categoria" id="peca-categoria">
                <Seletor id="peca-categoria" name="categoria" opcoes={categorias} defaultValue={iniciais.categoria || undefined} onChange={marcarAlteracao} />
              </Campo>

              <Campo rotulo="Território de origem" id="peca-territorio">
                <Seletor id="peca-territorio" name="territorio" opcoes={territorios} defaultValue={iniciais.territorio || undefined} onChange={marcarAlteracao} />
              </Campo>
            </div>

            <Campo
              rotulo="História da peça"
              ajuda="Conte como a peça é feita, com quem você aprendeu a técnica e de onde vem o material."
              id="peca-historia"
            >
              <textarea
                id="peca-historia"
                name="historia"
                maxLength={LIMITE_HISTORIA}
                placeholder="Ex.: Cada fio da juba é modelado à mão, um a um, ao longo de vários dias."
                value={historia}
                onChange={(evento) => definirHistoria(evento.target.value)}
              />
            </Campo>
            <BotaoDitar campo="história da peça" desabilitado={salvando} aoDitar={ditarHistoria} />
            <p className="campo-ajuda acima-2">
              {historia.length.toLocaleString('pt-BR')} de {LIMITE_HISTORIA.toLocaleString('pt-BR')} caracteres
            </p>
          </section>

          <section className="cartao abaixo-5">
            <h2 className="secao-titulo">Fotos</h2>
            <div
              className="area-upload"
              style={{
                display: 'block', padding: 16,
                outline: arrastando ? '2px solid var(--tinta)' : undefined,
                outlineOffset: 3,
              }}
              onDragEnter={(evento) => {
                evento.preventDefault()
                if (envioEmAndamento.current || !Array.from(evento.dataTransfer.types).includes('Files')) return
                profundidadeArraste.current += 1
                definirArrastando(true)
              }}
              onDragOver={(evento) => {
                evento.preventDefault()
                evento.dataTransfer.dropEffect = ocupado ? 'none' : 'copy'
              }}
              onDragLeave={(evento) => {
                evento.preventDefault()
                profundidadeArraste.current = Math.max(0, profundidadeArraste.current - 1)
                if (profundidadeArraste.current === 0) definirArrastando(false)
              }}
              onDrop={receberFotosArrastadas}
              aria-busy={ocupado}
            >
              <IconePincel tamanho={26} />
              <p style={{ fontWeight: 600 }} aria-live="polite">
                {arrastando
                  ? 'Solte as fotos aqui'
                  : preparandoFotos
                    ? 'Preparando as fotos…'
                    : `${fotosSelecionadas.length} de ${MAX_FOTOS} fotos adicionadas`}
              </p>
              <p id="ajuda-fotos" className="campo-ajuda">
                Adicione até {MAX_FOTOS} fotos em JPG, PNG ou WebP. A primeira foto será a capa da peça.
              </p>
              <input
                ref={entradaFotos}
                type="file"
                accept={FORMATOS_FOTO.join(',')}
                multiple
                hidden
                disabled={ocupado}
                onChange={selecionarFotos}
              />
              <input
                ref={entradaCamera}
                type="file"
                accept="image/*"
                capture="environment"
                hidden
                disabled={ocupado}
                onChange={selecionarFotos}
              />
              <div className="acoes-linha">
                <button
                  type="button"
                  className="botao botao-fantasma"
                  onClick={() => entradaFotos.current?.click()}
                  disabled={ocupado}
                  aria-describedby={erroFotos ? 'ajuda-fotos erro-fotos' : 'ajuda-fotos'}
                >
                  {fotosSelecionadas.length ? 'Adicionar mais fotos' : 'Escolher fotos do aparelho'}
                </button>
                <button
                  type="button"
                  className="botao botao-fantasma"
                  onClick={() => entradaCamera.current?.click()}
                  disabled={ocupado}
                  aria-describedby={erroFotos ? 'ajuda-fotos erro-fotos' : 'ajuda-fotos'}
                >
                  <IconeCamera tamanho={18} />
                  Tirar foto com a câmera
                </button>
              </div>
              {erroFotos && <p id="erro-fotos" role="alert" style={{ color: '#b91c1c' }}>{erroFotos}</p>}
              {fotosSelecionadas.length > 0 && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 12, marginTop: 16 }}>
                  {fotosSelecionadas.map((foto, indice) => (
                    <div key={foto.id} style={{ background: '#fff', borderRadius: 12, border: '1px solid rgba(15, 23, 42, 0.12)', padding: 8, minWidth: 0 }}>
                      <img
                        src={foto.url}
                        alt={`Foto ${indice + 1}: ${foto.nome}`}
                        draggable={false}
                        style={{ width: '100%', height: 100, objectFit: 'cover', borderRadius: 8 }}
                      />
                      <p title={foto.nome} style={{ fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{foto.nome}</p>
                      <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                        <button
                          type="button"
                          className="botao botao-fantasma"
                          aria-label={`Mover a foto ${indice + 1} uma posição para trás`}
                          onClick={() => moverFoto(indice, -1)}
                          disabled={salvando || indice === 0}
                          style={{
                            flex: 1,
                            minWidth: 0,
                            padding: '0.5rem 0.75rem',
                            fontSize: 12,
                            lineHeight: 1,
                            borderRadius: 999,
                            justifyContent: 'center',
                          }}
                        >
                          ←
                        </button>
                        <button
                          type="button"
                          className="botao botao-fantasma"
                          aria-label={`Mover a foto ${indice + 1} uma posição para frente`}
                          onClick={() => moverFoto(indice, 1)}
                          disabled={salvando || indice === fotosSelecionadas.length - 1}
                          style={{
                            flex: 1,
                            minWidth: 0,
                            padding: '0.5rem 0.75rem',
                            fontSize: 12,
                            lineHeight: 1,
                            borderRadius: 999,
                            justifyContent: 'center',
                          }}
                        >
                          →
                        </button>
                        <button
                          type="button"
                          className="botao botao-fantasma"
                          aria-label={`Remover a foto ${indice + 1}`}
                          onClick={() => removerFoto(foto.id)}
                          disabled={salvando}
                          style={{
                            flex: 1,
                            minWidth: 0,
                            padding: '0.5rem 0.75rem',
                            fontSize: 12,
                            lineHeight: 1,
                            borderRadius: 999,
                            justifyContent: 'center',
                            color: '#b91c1c',
                            borderColor: 'rgba(185, 28, 28, 0.4)',
                          }}
                        >
                          ✕
                        </button>
                      </div>
                      <span style={{ display: 'block', fontSize: 12, marginTop: 8 }}>{indice === 0 ? 'Foto 1 (capa)' : `Foto ${indice + 1}`}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          <section className="cartao abaixo-5">
            <h2 className="secao-titulo">Medidas e materiais</h2>
            <p className="campo-ajuda abaixo-3">
              Todos os campos desta seção são opcionais. As informações aparecem na página da peça e ajudam o comprador a conhecer o tamanho e o material.
            </p>

            <Campo
              rotulo="Materiais"
              ajuda="Separe os materiais por vírgula. Ex.: barro cozido, pintura com pigmento natural"
              erro={erros['peca-materiais']}
              id="peca-materiais"
            >
              <input
                id="peca-materiais"
                name="materiais"
                maxLength={LIMITE_TEXTO_MATERIAIS}
                autoComplete="off"
                defaultValue={iniciais.materiais}
              />
            </Campo>

            <div className="grade-tres">
              <Campo rotulo="Altura (cm)" erro={erros['peca-altura']} id="peca-altura">
                <input id="peca-altura" name="altura" inputMode="decimal" placeholder="Ex.: 20" defaultValue={iniciais.altura} />
              </Campo>
              <Campo rotulo="Largura (cm)" erro={erros['peca-largura']} id="peca-largura">
                <input id="peca-largura" name="largura" inputMode="decimal" placeholder="Ex.: 15" defaultValue={iniciais.largura} />
              </Campo>
              <Campo rotulo="Profundidade ou comprimento (cm)" erro={erros['peca-profundidade']} id="peca-profundidade">
                <input
                  id="peca-profundidade"
                  name="profundidade"
                  inputMode="decimal"
                  placeholder="Ex.: 10"
                  defaultValue={iniciais.profundidade}
                />
              </Campo>
            </div>

            <div className="grade-dois">
              <Campo rotulo="Peso (g)" ajuda="Informe em gramas. 1 kg = 1.000 g." erro={erros['peca-peso']} id="peca-peso">
                <input id="peca-peso" name="peso" inputMode="numeric" placeholder="Ex.: 850" defaultValue={iniciais.peso} />
              </Campo>
            </div>
          </section>

          <section className="cartao">
            <h2 className="secao-titulo">Disponibilidade e preço</h2>

            <fieldset style={{ border: 0, padding: 0, marginBottom: 18 }}>
              <legend className="campo-rotulo abaixo-3">Como a peça é vendida?</legend>
              <div className="opcoes">
                {(
                  [
                    ['disponivel', 'Pronta para envio', 'A peça já está feita e pode ser enviada logo após a compra.'],
                    ['unica', 'Peça única', 'Existe só uma unidade. A peça sai da vitrine depois de vendida.'],
                    ['encomenda', 'Sob encomenda', 'Você produz a peça depois da compra, dentro do prazo informado.'],
                  ] as [Disponibilidade, string, string?][]
                ).map(([id, texto, ajuda]) => (
                  <label className="opcao opcao-topo" key={id}>
                    <input
                      type="radio"
                      name="disponibilidade"
                      checked={disponibilidade === id}
                      onChange={() => definirDisponibilidade(id)}
                    />
                    <span className="encolhivel">
                      <span style={{ fontWeight: 600, display: 'block' }}>{texto}</span>
                      {ajuda && <span className="campo-ajuda">{ajuda}</span>}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            {disponibilidade === 'encomenda' && (
              <Campo
                rotulo="Prazo de produção (em dias)"
                ajuda="O comprador vê esse prazo antes de comprar."
                erro={erros['peca-prazo']}
                id="peca-prazo"
              >
                <input id="peca-prazo" name="prazo" type="number" defaultValue={iniciais.prazo} min={1} max={120} />
              </Campo>
            )}

            <div className="grade-dois">
              <Campo rotulo="Preço" erro={erros['peca-preco']} id="peca-preco">
                <input
                  id="peca-preco"
                  name="preco"
                  inputMode="decimal"
                  placeholder="R$ 0,00"
                  value={preco}
                  onFocus={() => definirPreco((valor) => valor.replace(/^R\$\s*/, ''))}
                  onChange={(evento) => definirPreco(evento.target.value.replace(/[^\d,.]/g, ''))}
                  onBlur={() => {
                    const valor = numeroDoPreco(preco)
                    if (Number.isFinite(valor) && valor > 0) definirPreco(emReais(valor))
                  }}
                />
              </Campo>

              <div>
                <Campo
                  rotulo="Desconto em % (opcional)"
                  ajuda={`Máximo de ${DESCONTO_MAXIMO}%.`}
                  erro={erros['peca-desconto']}
                  id="peca-desconto"
                >
                  <input
                    id="peca-desconto"
                    name="desconto"
                    inputMode="decimal"
                    placeholder="0"
                    value={desconto}
                    onChange={(evento) => definirDesconto(evento.target.value.replace(/[^\d,.]/g, ''))}
                  />
                </Campo>
                <PreviaDesconto preco={numeroDoPreco(preco)} desconto={numeroDoDesconto(desconto)} />
              </div>
            </div>

            <div className="acoes-linha acima-2">
              <button disabled={ocupado} type="submit" className="botao botao-primario">
                {publicada ? 'Salvar alterações' : 'Publicar peça'}
              </button>
              <button type="button" className="botao botao-fantasma" disabled={ocupado} onClick={() => void salvar('rascunho')}>
                {publicada ? 'Retirar da loja e salvar como rascunho' : 'Salvar rascunho'}
              </button>
            </div>
            {situacaoRascunho && <p className="campo-ajuda acima-2">{situacaoRascunho}</p>}
          </section>
        </form>

        <aside>
          <ApoioPrecificacao
            desabilitado={salvando}
            aoUsarPreco={(valor) => {
              definirPreco(emReais(valor))
              marcarAlteracao()
              definirErros((atuais) => {
                const proximos = { ...atuais }
                delete proximos['peca-preco']
                return proximos
              })
            }}
          />

          <p className="aviso">
            <IconeAviso />
            <span>
              A peça aparece na loja <strong>assim que você publicar</strong>. O selo de artesão verificado é
              concedido pela curadoria e não é obrigatório para vender.
            </span>
          </p>
        </aside>
      </div>
    </>
  )
}
