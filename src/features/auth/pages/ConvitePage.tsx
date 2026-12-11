import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import logo from '@/assets/logo.png'
import { MenuAcessibilidade } from '@/components/MenuAcessibilidade'
import type { ConviteConferido } from '@/lib/api/tipos'
import { AvisoDoConvite, EtapaDaSenha, EtapaDoCodigo } from '../components/PassosDoConvite'
import { LINK_INCOMPLETO, tokenDoConvite, type ErroDoConvite } from '../convite'

type Passo =
  | { nome: 'codigo' }
  | { nome: 'senha'; codigo: string; conferido: ConviteConferido }
  | { nome: 'fim'; erro: ErroDoConvite }

/**
 * /convite#<token>: quem recebeu o convite cria a própria senha (ticket 29). O token vem depois do `#`, a parte
 * do endereço que o navegador não manda ao servidor, como o da TV. A página fica fora do /painel e não usa a
 * sessão. Tudo vive na memória dela: recarregar volta ao código.
 */
export default function ConvitePage() {
  const token = tokenDoConvite(useLocation().hash)
  // abrir outro link na mesma aba só muda o que vem depois do #, sem recarregar: com a `key`, o convite novo
  // começa do código, em vez de herdar o passo ou o aviso do anterior
  return <Convite key={token} token={token} />
}

function Convite({ token }: { token: string }) {
  const navegar = useNavigate()
  const [passo, setPasso] = useState<Passo>({ nome: 'codigo' })
  const acabar = (erro: ErroDoConvite) => setPasso({ nome: 'fim', erro })

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-5 py-10">
      <title>Crie a sua senha | FHDOD</title>
      <div className="@container flex items-center justify-between gap-4">
        <img
          src={logo}
          alt="FHDOD, Fundação Hospitalar Dr. Oswaldo Diesel"
          width={450}
          height={150}
          className="h-12 w-auto"
        />
        <MenuAcessibilidade rotulo="se-couber" className="-mr-2.5" />
      </div>

      {!token ? (
        <AvisoDoConvite {...LINK_INCOMPLETO} focar={false} />
      ) : passo.nome === 'codigo' ? (
        <EtapaDoCodigo
          token={token}
          aoConferir={(codigo, conferido) => setPasso({ nome: 'senha', codigo, conferido })}
          aoAcabar={acabar}
        />
      ) : passo.nome === 'senha' ? (
        <EtapaDaSenha
          token={token}
          codigo={passo.codigo}
          conferido={passo.conferido}
          aoEntrar={() => navegar('/painel', { replace: true })}
          aoAcabar={acabar}
        />
      ) : (
        <AvisoDoConvite
          titulo={passo.erro.titulo ?? 'Este convite não vale mais'}
          mensagem={passo.erro.mensagem}
          focar
        />
      )}
    </main>
  )
}
