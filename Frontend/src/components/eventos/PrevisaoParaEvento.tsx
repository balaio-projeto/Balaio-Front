import type { PrevisaoEvento } from '@/types/dominio'

const mensagens: Partial<Record<PrevisaoEvento['estado'], string>> = {
  PARCIAL: 'Previsão parcial para a programação do evento.',
  FORA_DA_JANELA: 'As datas estão fora da janela de previsão.',
  SEM_COBERTURA: 'Ainda não há cobertura para este local.',
  DESATUALIZADA: 'A última previsão está desatualizada.',
  SEM_DATA: 'A previsão estará disponível quando as datas forem confirmadas.',
  SEM_DADOS: 'Ainda não há previsão para esta região.',
  INDISPONIVEL: 'A previsão está temporariamente indisponível.',
}

const numero = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 })

export default function PrevisaoParaEvento({ previsao }: { previsao: PrevisaoEvento }) {
  const data = new Intl.DateTimeFormat('pt-BR', {
    timeZone: previsao.fuso ?? 'UTC', day: 'numeric', month: 'long',
  })
  const horario = new Intl.DateTimeFormat('pt-BR', {
    timeZone: previsao.fuso ?? 'UTC', hour: '2-digit', minute: '2-digit',
  })
  const mensagem = mensagens[previsao.estado]

  return (
    <section className="cartao abaixo-5" aria-labelledby="titulo-previsao-evento">
      <h2 className="secao-titulo" id="titulo-previsao-evento">Previsão para o evento</h2>
      {mensagem && <p className="texto-suave">{mensagem}</p>}
      {previsao.dias.length > 0 && (
        <p className="texto-suave">
          {previsao.resumoDiario ? 'Resumo diário para a região do evento.' : 'Previsão para a região do evento.'}
        </p>
      )}
      {previsao.dias.map((dia) => {
        const inicio = new Date(dia.inicioCoberto)
        const fim = new Date(dia.fimCoberto)
        const fimPico = dia.fimHoraProbabilidadeMax ? new Date(dia.fimHoraProbabilidadeMax) : null
        const temTemperatura = dia.temperaturaMinC != null && dia.temperaturaMaxC != null
        return (
          <div className="acima-4" key={dia.data}>
            <h3 className="texto-forte">
              <time dateTime={dia.data}>{data.format(inicio)}</time>
              {dia.parcial && ' · Cobertura parcial'}
            </h3>
            <dl className="detalhes-evento">
              <div>
                <dt>Período coberto</dt>
                <dd>
                  <time dateTime={dia.inicioCoberto}>{horario.format(inicio)}</time>
                  {' às '}
                  <time dateTime={dia.fimCoberto}>
                    {horario.format(fim)}{data.format(fim) !== data.format(inicio) && ' do dia seguinte'}
                  </time>
                </dd>
              </div>
              <div>
                <dt>Temperatura</dt>
                <dd>
                  {temTemperatura
                    ? numero.format(dia.temperaturaMinC!) + ' a ' + numero.format(dia.temperaturaMaxC!) + ' °C'
                    : 'Sem dados'}
                </dd>
              </div>
              <div>
                <dt>Precipitação acumulada</dt>
                <dd>{dia.precipitacaoMm == null ? 'Sem dados para o acumulado' : numero.format(dia.precipitacaoMm) + ' mm'}</dd>
              </div>
              <div>
                <dt>Maior probabilidade horária de precipitação</dt>
                <dd>
                  {dia.probabilidadeHorariaMaxPct != null && fimPico
                    ? numero.format(dia.probabilidadeHorariaMaxPct) + '% (' +
                      horario.format(new Date(fimPico.getTime() - 3_600_000)) + ' às ' + horario.format(fimPico) + ')'
                    : 'Sem dados'}
                </dd>
              </div>
            </dl>
          </div>
        )
      })}
      {previsao.fonte && previsao.coletadoEm && (
        <p className="texto-suave acima-4">
          Fonte {previsao.fonte} · Coleta em{' '}
          <time dateTime={previsao.coletadoEm}>
            {data.format(new Date(previsao.coletadoEm))} às {horario.format(new Date(previsao.coletadoEm))}
          </time>{' '}(horário local)
        </p>
      )}
    </section>
  )
}
