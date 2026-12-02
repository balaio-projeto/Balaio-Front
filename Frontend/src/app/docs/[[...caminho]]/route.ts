import { encaminharDocumentacao } from '@/services/api/documentacao'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(_requisicao: Request, { params }: { params: Promise<{ caminho?: string[] }> }) {
  return encaminharDocumentacao((await params).caminho)
}
