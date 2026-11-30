import { destinoSeguroDoAviso } from './avisoVenda'

type JanelaComAudio = Window & { webkitAudioContext?: typeof AudioContext }

let contextoAudio: AudioContext | null = null

function obterContextoAudio(): AudioContext | null {
  if (contextoAudio) return contextoAudio
  const Construtor = window.AudioContext ?? (window as JanelaComAudio).webkitAudioContext
  if (!Construtor) return null
  try {
    contextoAudio = new Construtor()
  } catch {
    return null
  }
  return contextoAudio
}

export async function prepararAudio(): Promise<AudioContext | null> {
  const contexto = obterContextoAudio()
  if (!contexto) return null
  if (contexto.state === 'suspended') {
    try { await contexto.resume() }
    catch { return null }
  }
  return contexto.state === 'running' ? contexto : null
}

const NOTAS_DO_AVISO = [
  { frequencia: 659.25, inicio: 0, duracao: 0.16 },
  { frequencia: 880, inicio: 0.14, duracao: 0.28 },
]

export async function tocarSomVenda(): Promise<boolean> {
  const contexto = await prepararAudio()
  if (!contexto) return false
  const agora = contexto.currentTime + 0.02
  for (const nota of NOTAS_DO_AVISO) {
    const oscilador = contexto.createOscillator()
    const volume = contexto.createGain()
    oscilador.type = 'sine'
    oscilador.frequency.value = nota.frequencia
    volume.gain.setValueAtTime(0.0001, agora + nota.inicio)
    volume.gain.exponentialRampToValueAtTime(0.25, agora + nota.inicio + 0.02)
    volume.gain.exponentialRampToValueAtTime(0.0001, agora + nota.inicio + nota.duracao)
    oscilador.connect(volume).connect(contexto.destination)
    oscilador.start(agora + nota.inicio)
    oscilador.stop(agora + nota.inicio + nota.duracao + 0.02)
  }
  return true
}

export function notificacoesSuportadas(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window
}

export async function mostrarNotificacaoVenda(titulo: string, corpo: string, link: string | null, etiqueta: string): Promise<boolean> {
  if (!notificacoesSuportadas() || Notification.permission !== 'granted') return false
  const destino = destinoSeguroDoAviso(link)
  const opcoes: NotificationOptions = {
    body: corpo,
    icon: '/icone-192.png',
    badge: '/icone-192.png',
    tag: etiqueta,
    lang: 'pt-BR',
    data: { url: destino },
  }
  try {
    const registro = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : undefined
    if (registro?.active) {
      await registro.showNotification(titulo, opcoes)
      return true
    }
  } catch {}
  try {
    const notificacao = new Notification(titulo, opcoes)
    notificacao.onclick = () => {
      window.focus()
      window.location.assign(destino)
      notificacao.close()
    }
    return true
  } catch {
    return false
  }
}
