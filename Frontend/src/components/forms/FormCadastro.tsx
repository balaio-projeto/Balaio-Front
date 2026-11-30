'use client'

import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { Campo } from '@/components/ui/Basicos'
import { CampoSenha } from '@/components/ui/CampoSenha'
import { avisar } from '@/components/feedback/Avisos'
import { IconeAviso } from '@/components/ui/Icones'
import type { PapelCadastro } from '@/services/api/auth.servico'
import { destinoInicial, sessaoDoUsuario } from '@/services/sessao/cookie'
import { useSessao } from '@/store/sessao'
import SeletorComOutro from '@/components/forms/SeletorComOutro'
import { validarEmail, validarObrigatorio, validarSenha } from '@/utils/validacao'
import { cadastrarUsuario } from '@/services/api/conta.servico'
import { atualizarMeuAtelie, type PerfilArtesao } from '@/services/api/artesaos.servico'

const perfis: { chave: PapelCadastro; rotulo: string }[] = [
  { chave: 'comprador', rotulo: 'Quero comprar peças' },
  { chave: 'artesao', rotulo: 'Quero vender minhas peças' },
]

type Props = {
  tecnicas: string[]
  territorios: string[]
}

type OrigemDoAtelie = Partial<Pick<PerfilArtesao, 'territorio' | 'tecnica'>>

function origemPreenchida(dados: FormData): OrigemDoAtelie {
  const territorio = String(dados.get('territorio') ?? '').trim()
  const tecnica = String(dados.get('tecnica') ?? '').trim()
  return {
    ...(territorio ? { territorio } : {}),
    ...(tecnica ? { tecnica: tecnica as PerfilArtesao['tecnica'] } : {}),
  }
}

export default function FormCadastro({ tecnicas, territorios }: Props) {
  const roteador = useRouter()
  const { iniciarSessao } = useSessao()
  const [perfil, definirPerfil] = useState<PapelCadastro>('comprador')
  const [erros, definirErros] = useState<Record<string, string>>({})
  const [enviando, definirEnviando] = useState(false)
  const [erroEnvio, definirErroEnvio] = useState<string | null>(null)

  const vendedor = perfil === 'artesao'

  async function cadastrar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (enviando) return
    const dados = new FormData(evento.currentTarget)
    const proximosErros: Record<string, string> = {}

    const problemaNome = validarObrigatorio(String(dados.get('nome') ?? ''), 'Informe seu nome completo')
    if (problemaNome) proximosErros['cadastro-nome'] = problemaNome

    const problemaEmail = validarEmail(String(dados.get('email') ?? ''))
    if (problemaEmail) proximosErros['cadastro-email'] = problemaEmail

    const problemaSenha = validarSenha(String(dados.get('senha') ?? ''))
    if (problemaSenha) proximosErros['cadastro-senha'] = problemaSenha

    definirErros(proximosErros)
    definirErroEnvio(null)
    const primeiro = Object.keys(proximosErros)[0]
    if (primeiro) {
      document.getElementById(primeiro)?.focus()
      avisar.erro('Revise os campos destacados')
      return
    }

    definirEnviando(true)
    const { dados: usuario, erro } = await cadastrarUsuario({
      nome: String(dados.get('nome')),
      email: String(dados.get('email')),
      senha: String(dados.get('senha')),
      perfil,
    })
    if (!usuario) {
      definirEnviando(false)
      definirErroEnvio(erro?.mensagem ?? 'Não foi possível criar a conta. Tente novamente em instantes.')
      avisar.erro('Não foi possível criar a conta', erro?.mensagem ?? 'Tente novamente em instantes.')
      return
    }

    const sessao = sessaoDoUsuario(usuario)
    if (!sessao) {
      definirEnviando(false)
      definirErroEnvio('Sua conta foi criada, mas não foi possível entrar automaticamente. Entre com seu e-mail e sua senha.')
      return
    }
    iniciarSessao(sessao)

    const origem = vendedor ? origemPreenchida(dados) : {}
    if (Object.keys(origem).length > 0) {
      const { erro: erroOrigem } = await atualizarMeuAtelie(origem)
      if (erroOrigem) avisar.info('Não foi possível salvar o território e a técnica', 'Você pode completar essas informações nas configurações do ateliê.')
    }
    definirEnviando(false)
    const destino = destinoInicial(sessao)
    avisar.sucesso(
      'Conta criada.',
      vendedor ? 'Seu ateliê já pode publicar a primeira peça.' : 'Você já pode comprar peças dos ateliês do Balaio.',
    )
    roteador.push(destino)
    roteador.refresh()
  }

  return (
    <form className="cartao" onSubmit={cadastrar} noValidate>
      {erroEnvio && (
        <p className="auth-erro" role="alert">
          <IconeAviso tamanho={18} />
          <span>{erroEnvio}</span>
        </p>
      )}

      <fieldset className="campo">
        <legend className="campo-rotulo">Como você quer usar o Balaio?</legend>
        <div className="lista-radios">
          {perfis.map((item) => (
            <label key={item.chave} className="opcao-radio">
              <input
                type="radio"
                name="perfil"
                value={item.chave}
                checked={perfil === item.chave}
                onChange={() => definirPerfil(item.chave)}
              />
              <span>{item.rotulo}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <Campo rotulo="Nome completo" erro={erros['cadastro-nome']} id="cadastro-nome">
        <input id="cadastro-nome" name="nome" autoComplete="name" placeholder="Ex.: Maria da Silva" />
      </Campo>

      <Campo rotulo="E-mail" erro={erros['cadastro-email']} id="cadastro-email">
        <input
          id="cadastro-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="nome@exemplo.com"
        />
      </Campo>

      <Campo
        rotulo="Senha"
        ajuda="Use pelo menos 6 caracteres. Evite sequências como 123456 e palavras fáceis de adivinhar."
        erro={erros['cadastro-senha']}
        id="cadastro-senha"
      >
        <CampoSenha id="cadastro-senha" name="senha" autoComplete="new-password" />
      </Campo>

      {vendedor && (
        <>
          <div className="grade-dois">
            <Campo
              rotulo="Território"
             
              id="cadastro-territorio"
            >
              <SeletorComOutro
                id="cadastro-territorio"
                name="territorio"
                opcoes={territorios}
                rotuloOutro="Outro território…"
                tituloModal="Qual é o seu território?"
                ajudaModal="Informe a cidade ou a região onde fica o seu ateliê."
                exemploModal="Ex.: Bezerros, Agreste"
              />
            </Campo>

            <Campo rotulo="Técnica principal" id="cadastro-tecnica">
              <SeletorComOutro
                id="cadastro-tecnica"
                name="tecnica"
                opcoes={tecnicas}
                rotuloOutro="Outra técnica…"
                tituloModal="Qual é a sua técnica?"
                ajudaModal="Informe o nome da técnica que você utiliza."
                exemploModal="Ex.: Trançado de palha"
              />
            </Campo>
          </div>
        </>
      )}

      <button type="submit" className="botao botao-primario botao-largo" disabled={enviando}>
        {enviando ? 'Criando conta…' : 'Criar conta'}
      </button>
    </form>
  )
}
