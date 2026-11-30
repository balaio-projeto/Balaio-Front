'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { SeloDisponibilidade } from '@/components/ui/Basicos'
import Seletor from '@/components/ui/Seletor'
import { avisar } from '@/components/feedback/Avisos'
import { atualizarPeca } from '@/services/api/pecas.servico'
import type { Disponibilidade } from '@/types/dominio'

const opcoes: { valor: Disponibilidade; rotulo: string }[] = [
  { valor: 'disponivel', rotulo: 'Disponível' },
  { valor: 'encomenda', rotulo: 'Sob encomenda' },
  { valor: 'unica', rotulo: 'Peça única' },
]

type Props = {
  slug: string
  inicial: Disponibilidade
  prazoInicial?: number
  vendida?: boolean
}

export default function DisponibilidadeRapida({ slug, inicial, prazoInicial, vendida = false }: Props) {
  const roteador = useRouter()
  const [salva, definirSalva] = useState(inicial)
  const [selecionada, definirSelecionada] = useState(inicial)
  const [prazo, definirPrazo] = useState(String(prazoInicial ?? 15))
  const [salvando, definirSalvando] = useState(false)

  async function salvar(disponibilidade: Disponibilidade) {
    const prazoDias = Number(prazo)
    if (disponibilidade === 'encomenda' && (!Number.isInteger(prazoDias) || prazoDias < 1 || prazoDias > 120)) {
      avisar.erro('Prazo inválido', 'Informe um prazo de produção entre 1 e 120 dias.')
      return
    }

    definirSalvando(true)
    const resposta = await atualizarPeca(slug, {
      disponibilidade,
      ...(disponibilidade === 'encomenda' ? { prazoProducaoDias: prazoDias } : { prazoProducaoDias: undefined }),
    })
    definirSalvando(false)
    if (!resposta.dados) {
      definirSelecionada(salva)
      avisar.erro('Não foi possível alterar a disponibilidade', resposta.erro?.mensagem)
      return
    }
    definirSalva(disponibilidade)
    definirSelecionada(disponibilidade)
    avisar.sucesso('Disponibilidade atualizada')
    roteador.refresh()
  }

  if (vendida && salva === 'unica') {
    return (
      <div className="disponibilidade-rapida">
        <SeloDisponibilidade tipo="unica" />
        <span className="disponibilidade-aviso">Vendida. A peça volta à vitrine se o pedido for cancelado.</span>
      </div>
    )
  }

  return (
    <div className="disponibilidade-rapida">
      <Seletor
        compacto
        aria-label="Disponibilidade da peça"
        opcoes={opcoes}
        value={selecionada}
        disabled={salvando}
        onChange={(valor) => {
          const proxima = valor as Disponibilidade
          definirSelecionada(proxima)
          if (proxima !== 'encomenda') void salvar(proxima)
        }}
      />
      {selecionada === 'encomenda' && (
        <div className="disponibilidade-prazo">
          <label className="disponibilidade-prazo-campo">
            <input
              aria-label="Prazo de produção em dias"
              type="number"
              inputMode="numeric"
              min={1}
              max={120}
              value={prazo}
              disabled={salvando}
              onChange={(evento) => definirPrazo(evento.target.value)}
              onKeyDown={(evento) => {
                if (evento.key === 'Enter') {
                  evento.preventDefault()
                  void salvar('encomenda')
                }
              }}
            />
            <span className="disponibilidade-prazo-sufixo" aria-hidden>dias</span>
          </label>
          <button type="button" className="botao botao-secundario botao-compacto" disabled={salvando} onClick={() => void salvar('encomenda')}>
            {salvando ? 'Salvando…' : salva === 'encomenda' && String(prazoInicial ?? 15) === prazo ? 'Confirmar prazo' : 'Salvar prazo'}
          </button>
        </div>
      )}
    </div>
  )
}
