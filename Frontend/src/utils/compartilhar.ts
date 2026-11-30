export function mensagemDeCompartilhamento({ titulo, detalhe, url }: { titulo: string; detalhe?: string; url: string }): string {
  const cabecalho = detalhe ? `${titulo} — ${detalhe}` : titulo
  return `${cabecalho}\n${url}`
}

export function linkDoWhatsApp(texto: string): string {
  return `https://wa.me/?text=${encodeURIComponent(texto)}`
}

export function compartilhamentoCancelado(erro: unknown): boolean {
  return typeof erro === 'object' && erro !== null && 'name' in erro && erro.name === 'AbortError'
}
