const CELULA = 20
const FOLGA = 3
const FIBRAS_POR_PASSADA = 2
const MARGEM_COLUNAS = 3
const MARGEM_LINHAS = 2
const ESPACO_ENTRE_ALGARISMOS = 2

const QUATRO = [
  '##...##',
  '##...##',
  '##...##',
  '##...##',
  '#######',
  '#######',
  '.....##',
  '.....##',
  '.....##',
]

const ZERO = [
  '.#####.',
  '#######',
  '##...##',
  '##...##',
  '##...##',
  '##...##',
  '##...##',
  '#######',
  '.#####.',
]

const PONTAS_LATERAIS = [12, 20, 8, 16, 22, 10, 18, 7, 21, 13, 17, 9, 15]
const PONTAS_DE_CIMA = [9, 14, 7, 16, 11, 6, 13]
const PONTAS_DE_BAIXO = [26, 40, 18, 34, 46, 22, 38, 14, 30, 44, 20]

const entreAlgarismos = '.'.repeat(ESPACO_ENTRE_ALGARISMOS)
const DESENHO = QUATRO.map((linha, indice) => [linha, ZERO[indice], linha].join(entreAlgarismos))

const COLUNAS = DESENHO[0].length + MARGEM_COLUNAS * 2
const LINHAS = DESENHO.length + MARGEM_LINHAS * 2
const LARGURA = COLUNAS * CELULA
const ALTURA = LINHAS * CELULA
const SOBRA_LATERAL = Math.max(...PONTAS_LATERAIS)
const SOBRA_DE_CIMA = Math.max(...PONTAS_DE_CIMA)
const SOBRA_DE_BAIXO = Math.max(...PONTAS_DE_BAIXO)
const ESPESSURA = CELULA - FOLGA

const retangulo = (x: number, y: number, largura: number, altura: number) =>
  `M${x} ${y}h${largura}v${altura}h${-largura}z`

const ehTingida = (linha: number, coluna: number) =>
  DESENHO[linha - MARGEM_LINHAS]?.[coluna - MARGEM_COLUNAS] === '#'

const ehHorizontal = (linha: number, coluna: number) =>
  (linha + coluna) % (FIBRAS_POR_PASSADA * 2) < FIBRAS_POR_PASSADA

const celulas = Array.from({ length: LINHAS * COLUNAS }, (_, indice) => ({
  linha: Math.floor(indice / COLUNAS),
  coluna: indice % COLUNAS,
}))

const tracarCelulas = (tingida: boolean, horizontal: boolean) =>
  celulas
    .filter(({ linha, coluna }) => ehTingida(linha, coluna) === tingida && ehHorizontal(linha, coluna) === horizontal)
    .map(({ linha, coluna }) =>
      horizontal
        ? retangulo(coluna * CELULA, linha * CELULA + FOLGA / 2, CELULA, ESPESSURA)
        : retangulo(coluna * CELULA + FOLGA / 2, linha * CELULA, ESPESSURA, CELULA),
    )
    .join('')

const pontasHorizontais = Array.from({ length: LINHAS }, (_, linha) => {
  const y = linha * CELULA + FOLGA / 2
  const esquerda = PONTAS_LATERAIS[linha % PONTAS_LATERAIS.length]
  const direita = PONTAS_LATERAIS[(linha + 5) % PONTAS_LATERAIS.length]
  return retangulo(-esquerda, y, esquerda, ESPESSURA) + retangulo(LARGURA, y, direita, ESPESSURA)
}).join('')

const pontasVerticais = Array.from({ length: COLUNAS }, (_, coluna) => {
  const x = coluna * CELULA + FOLGA / 2
  const cima = PONTAS_DE_CIMA[coluna % PONTAS_DE_CIMA.length]
  const baixo = PONTAS_DE_BAIXO[coluna % PONTAS_DE_BAIXO.length]
  return retangulo(x, -cima, ESPESSURA, cima) + retangulo(x, ALTURA, ESPESSURA, baixo)
}).join('')

const PALHA_HORIZONTAL = tracarCelulas(false, true) + pontasHorizontais
const PALHA_VERTICAL = tracarCelulas(false, false) + pontasVerticais
const TINGIDA_HORIZONTAL = tracarCelulas(true, true)
const TINGIDA_VERTICAL = tracarCelulas(true, false)

const AREA_VISIVEL = [
  -SOBRA_LATERAL,
  -SOBRA_DE_CIMA,
  LARGURA + SOBRA_LATERAL * 2,
  ALTURA + SOBRA_DE_CIMA + SOBRA_DE_BAIXO,
].join(' ')

export default function Trama404() {
  return (
    <svg viewBox={AREA_VISIVEL} className="trama-404" aria-hidden focusable="false">
      <rect className="trama-404-vao" width={LARGURA} height={ALTURA} />
      <path className="trama-404-palha-horizontal" d={PALHA_HORIZONTAL} />
      <path className="trama-404-palha-vertical" d={PALHA_VERTICAL} />
      <g className="trama-404-numero">
        <path className="trama-404-tingida-horizontal" d={TINGIDA_HORIZONTAL} />
        <path className="trama-404-tingida-vertical" d={TINGIDA_VERTICAL} />
      </g>
    </svg>
  )
}
