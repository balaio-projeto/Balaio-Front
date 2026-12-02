'use client'

import { useState, type InputHTMLAttributes } from 'react'
import { Eye, EyeOff } from 'lucide-react'

type PropriedadesCampoSenha = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & { id: string }

export function CampoSenha(propriedades: PropriedadesCampoSenha) {
  const [visivel, definirVisivel] = useState(false)
  const rotuloDoBotao = visivel ? 'Ocultar senha' : 'Mostrar senha'

  return (
    <div className="campo-senha">
      <input {...propriedades} type={visivel ? 'text' : 'password'} autoCapitalize="none" autoCorrect="off"
        spellCheck={false} />
      <button
        type="button"
        className="campo-senha-alternar"
        aria-label={rotuloDoBotao}
        title={rotuloDoBotao}
        aria-pressed={visivel}
        aria-controls={propriedades.id}
        onClick={() => definirVisivel((atual) => !atual)}
      >
        {visivel
          ? <EyeOff size={18} strokeWidth={1.75} aria-hidden="true" />
          : <Eye size={18} strokeWidth={1.75} aria-hidden="true" />}
      </button>
    </div>
  )
}
