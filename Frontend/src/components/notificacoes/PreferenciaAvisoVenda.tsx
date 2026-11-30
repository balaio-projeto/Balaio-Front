'use client'

import { useId, useState, useSyncExternalStore } from 'react'
import { BellRing } from 'lucide-react'
import {
  EVENTO_PREFERENCIA_AVISO_VENDA, lerPreferenciaAvisoVenda, salvarPreferenciaAvisoVenda,
} from './avisoVenda'
import { mostrarNotificacaoVenda, notificacoesSuportadas, tocarSomVenda } from './alertaVenda'

type Permissao = NotificationPermission | 'sem-suporte'

function armazenamentoLocal(): Storage | null {
  try { return window.localStorage }
  catch { return null }
}

function assinar(avisar: () => void) {
  window.addEventListener(EVENTO_PREFERENCIA_AVISO_VENDA, avisar)
  window.addEventListener('storage', avisar)
  window.addEventListener('focus', avisar)
  return () => {
    window.removeEventListener(EVENTO_PREFERENCIA_AVISO_VENDA, avisar)
    window.removeEventListener('storage', avisar)
    window.removeEventListener('focus', avisar)
  }
}

function lerPermissao(): Permissao {
  return notificacoesSuportadas() ? Notification.permission : 'sem-suporte'
}

const TEXTO_PERMISSAO: Record<Permissao, string> = {
  granted: 'Som e notificações ativados neste aparelho.',
  default: 'O som está ativado. Para receber também a notificação, toque em “Permitir” quando o navegador pedir.',
  denied: 'O som está ativado, mas o navegador bloqueou as notificações do Balaio. Para liberar, permita as notificações deste site nas configurações do navegador.',
  'sem-suporte': 'Este navegador não exibe notificações. Você receberá o aviso apenas com som.',
}

export default function PreferenciaAvisoVenda() {
  const idAjuda = useId()
  const ativo = useSyncExternalStore(assinar, () => lerPreferenciaAvisoVenda(armazenamentoLocal()), () => false)
  const permissao = useSyncExternalStore<Permissao>(assinar, lerPermissao, () => 'default')
  const [erro, definirErro] = useState<string | null>(null)

  function avisarAlteracao() {
    window.dispatchEvent(new Event(EVENTO_PREFERENCIA_AVISO_VENDA))
  }

  async function alternar(ligar: boolean) {
    definirErro(null)
    if (!salvarPreferenciaAvisoVenda(armazenamentoLocal(), ligar)) {
      definirErro('Não foi possível salvar a preferência neste aparelho. Verifique se o navegador permite que o site salve dados.')
      return
    }
    avisarAlteracao()
    if (!ligar) return
    void tocarSomVenda()
    if (notificacoesSuportadas() && Notification.permission === 'default') {
      try { await Notification.requestPermission() }
      catch { definirErro('O navegador não permitiu ativar as notificações. Verifique as configurações do navegador.') }
      avisarAlteracao()
    }
  }

  async function testar() {
    const tocou = await tocarSomVenda()
    const mostrou = await mostrarNotificacaoVenda('Teste de aviso de venda', 'É assim que você será avisado quando alguém comprar no seu ateliê.', '/dashboard', 'teste-aviso-venda')
    definirErro(tocou || mostrou ? null : 'Não foi possível tocar o som. Verifique se o volume do aparelho está ligado.')
  }

  return (
    <section className="cartao abaixo-4" aria-labelledby={`${idAjuda}-titulo`}>
      <h2 className="secao-titulo linha-flex" id={`${idAjuda}-titulo`} style={{ gap: 10 }}>
        <BellRing size={20} aria-hidden />
        Aviso de novas vendas
      </h2>
      <label className="opcao">
        <input type="checkbox" checked={ativo} aria-describedby={idAjuda}
          onChange={(evento) => void alternar(evento.target.checked)} />
        Receber aviso com som e notificação a cada nova venda
      </label>
      <p className="campo-ajuda acima-2" id={idAjuda}>
        {ativo ? TEXTO_PERMISSAO[permissao] : 'A preferência vale apenas para este aparelho. Ative em cada celular ou computador que você usa.'}
      </p>
      <p className="campo-ajuda">O aviso funciona enquanto o Balaio estiver aberto no navegador ou no aplicativo. Com a tela do celular bloqueada, ele pode chegar com atraso.</p>
      {erro && <p className="campo-erro acima-2" role="alert">{erro}</p>}
      {ativo && (
        <button type="button" className="botao botao-secundario botao-compacto acima-3" onClick={() => void testar()}>
          Testar o aviso
        </button>
      )}
    </section>
  )
}
