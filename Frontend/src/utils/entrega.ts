export type DataCivil = { ano: number; mes: number; dia: number }

export type PrazoEmDias = { minimo: number; maximo: number }

export type JanelaDeEntrega = { inicio: DataCivil; fim: DataCivil }

const FUSO_PADRAO = 'America/Recife'
const MS_POR_DIA = 24 * 60 * 60 * 1000
const FERIADOS_NACIONAIS_FIXOS = ['01-01', '04-21', '05-01', '09-07', '10-12', '11-02', '11-15', '11-20', '12-25']
const PRAZO_EM_TEXTO = /(\d+)(?:\s*(?:a|-|até)\s*(\d+))?\s*dias?\s*[úu]t(?:il|eis)/i

function paraUtc({ ano, mes, dia }: DataCivil): number {
  return Date.UTC(ano, mes - 1, dia)
}

function deUtc(instante: number): DataCivil {
  const data = new Date(instante)
  return { ano: data.getUTCFullYear(), mes: data.getUTCMonth() + 1, dia: data.getUTCDate() }
}

function doisDigitos(valor: number): string {
  return String(valor).padStart(2, '0')
}

export function chaveDaData(data: DataCivil): string {
  return `${data.ano}-${doisDigitos(data.mes)}-${doisDigitos(data.dia)}`
}

export function hojeNoFuso(agora: Date = new Date(), fuso: string = FUSO_PADRAO): DataCivil {
  const partes = new Intl.DateTimeFormat('en-CA', { timeZone: fuso, year: 'numeric', month: '2-digit', day: '2-digit' })
    .formatToParts(agora)
  const valor = (tipo: string) => Number(partes.find((parte) => parte.type === tipo)?.value)
  return { ano: valor('year'), mes: valor('month'), dia: valor('day') }
}

export function feriadosNacionaisFixos(anos: number[]): Set<string> {
  return new Set(anos.flatMap((ano) => FERIADOS_NACIONAIS_FIXOS.map((diaMes) => `${ano}-${diaMes}`)))
}

export function ehDiaUtil(data: DataCivil, feriados: ReadonlySet<string> = new Set()): boolean {
  const diaDaSemana = new Date(paraUtc(data)).getUTCDay()
  return diaDaSemana !== 0 && diaDaSemana !== 6 && !feriados.has(chaveDaData(data))
}

export function somarDiasUteis(inicio: DataCivil, dias: number, feriados: ReadonlySet<string> = new Set()): DataCivil {
  let instante = paraUtc(inicio)
  let restantes = Math.max(0, Math.floor(dias))
  while (restantes > 0) {
    instante += MS_POR_DIA
    if (ehDiaUtil(deUtc(instante), feriados)) restantes -= 1
  }
  return deUtc(instante)
}

export function prazoDoFrete(opcao: {
  prazo?: string | null
  prazoDiasMinimo?: number | null
  prazoDiasMaximo?: number | null
}): PrazoEmDias | null {
  const minimoInformado = opcao.prazoDiasMinimo ?? null
  const maximoInformado = opcao.prazoDiasMaximo ?? null
  if (minimoInformado != null || maximoInformado != null) {
    const minimo = minimoInformado ?? maximoInformado!
    const maximo = maximoInformado ?? minimo
    if (!Number.isInteger(minimo) || !Number.isInteger(maximo) || minimo < 0 || maximo < minimo) return null
    return { minimo, maximo }
  }
  const encontrado = PRAZO_EM_TEXTO.exec(opcao.prazo ?? '')
  if (!encontrado) return null
  const minimo = Number(encontrado[1])
  const maximo = encontrado[2] ? Number(encontrado[2]) : minimo
  return maximo >= minimo ? { minimo, maximo } : null
}

export function janelaDeEntrega({
  hoje,
  diasProducao = 0,
  prazoFrete,
  feriados,
}: {
  hoje: DataCivil
  diasProducao?: number | null
  prazoFrete: PrazoEmDias
  feriados?: ReadonlySet<string>
}): JanelaDeEntrega {
  const anos = [hoje.ano, hoje.ano + 1]
  const diasNaoUteis = feriados ?? feriadosNacionaisFixos(anos)
  const producao = Math.max(0, diasProducao ?? 0)
  return {
    inicio: somarDiasUteis(hoje, producao + prazoFrete.minimo, diasNaoUteis),
    fim: somarDiasUteis(hoje, producao + prazoFrete.maximo, diasNaoUteis),
  }
}

export function dataCurta(data: DataCivil): string {
  return `${doisDigitos(data.dia)}/${doisDigitos(data.mes)}`
}

export function textoDaJanela(janela: JanelaDeEntrega): string {
  if (chaveDaData(janela.inicio) === chaveDaData(janela.fim)) return `Chega até ${dataCurta(janela.fim)}`
  return `Chega entre ${dataCurta(janela.inicio)} e ${dataCurta(janela.fim)}`
}

export function previsaoDeEntrega(opcao: Parameters<typeof prazoDoFrete>[0], diasProducao?: number | null, hoje: DataCivil = hojeNoFuso()): string | null {
  const prazoFrete = prazoDoFrete(opcao)
  if (!prazoFrete) return null
  return textoDaJanela(janelaDeEntrega({ hoje, diasProducao, prazoFrete }))
}

export function previsaoDePostagem(diasProducao: number, hoje: DataCivil = hojeNoFuso()): string {
  return dataCurta(somarDiasUteis(hoje, diasProducao, feriadosNacionaisFixos([hoje.ano, hoje.ano + 1])))
}
