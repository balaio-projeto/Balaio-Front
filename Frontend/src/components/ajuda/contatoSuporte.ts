export type ContatoSuporte = {
  whatsapp: { texto: string; link: string } | null
  email: { texto: string; link: string } | null
}

const EMAIL_VALIDO = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/

function whatsappDoSuporte(valor: string | undefined): ContatoSuporte['whatsapp'] {
  const digitos = (valor ?? '').replace(/\D/g, '')
  if (digitos.length < 10 || digitos.length > 15) return null
  const nacional = digitos.startsWith('55') && digitos.length >= 12 ? digitos.slice(2) : null
  const texto = nacional
    ? `(${nacional.slice(0, 2)}) ${nacional.slice(2, -4)}-${nacional.slice(-4)}`
    : `+${digitos}`
  return { texto, link: `https://wa.me/${digitos}` }
}

function emailDoSuporte(valor: string | undefined): ContatoSuporte['email'] {
  const email = (valor ?? '').trim()
  if (!email || email.length > 254 || !EMAIL_VALIDO.test(email)) return null
  return { texto: email, link: `mailto:${email}` }
}

export function contatoDoSuporte(whatsapp: string | undefined, email: string | undefined): ContatoSuporte | null {
  const contato = { whatsapp: whatsappDoSuporte(whatsapp), email: emailDoSuporte(email) }
  return contato.whatsapp || contato.email ? contato : null
}
