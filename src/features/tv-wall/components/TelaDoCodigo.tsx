import { useMutation } from '@tanstack/react-query'
import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { ativarTela } from '../api'
import {
  aplicar,
  casasDoCodigo,
  codigoParaEnviar,
  DIGITOS_DO_CODIGO,
  erroDaAtivacao,
  ESTADO_INICIAL,
  teclaDoFoco,
  type EstadoDoCodigo,
  type EventoDoCodigo,
} from '../codigo'
import { entrarEmTelaCheia } from '../tela-cheia'
import { comandoDaTecla, LINHAS_DO_TECLADO, type Tecla } from '../teclado'
import { LogoDaTv } from './MensagemDaTv'

const ROTULO_DA_TECLA: Record<Tecla, string> = {
  '0': '0',
  '1': '1',
  '2': '2',
  '3': '3',
  '4': '4',
  '5': '5',
  '6': '6',
  '7': '7',
  '8': '8',
  '9': '9',
  apagar: 'Apagar',
}

/**
 * /tv sem token (ticket 31): a TV digita o código de 6 números que o painel mostrou e recebe o token dela. Feita para
 * o controle remoto: as setas andam pelo teclado da tela, o OK aperta, e as teclas de número do controle digitam
 * direto. Não tem campo de texto, para o teclado do sistema da TV não abrir por cima. No sexto número, o código sai
 * sozinho e a TV pede a tela cheia, ainda dentro da tecla, que é quando o navegador deixa.
 *
 * O token vai direto para o `aoAtivar`: não passa pelo endereço, pela tela nem pelo console.
 */
export function TelaDoCodigo({ aoAtivar }: { aoAtivar: (token: string) => void }) {
  const [estado, setEstado] = useState<EstadoDoCodigo>(ESTADO_INICIAL)
  // o estado de agora, para a tecla seguinte não usar o de antes da última renderização
  const atual = useRef(estado)
  const teclas = useRef(new Map<Tecla, HTMLButtonElement>())
  const tentar = useRef<HTMLButtonElement>(null)

  const ativacao = useMutation({
    mutationFn: ativarTela,
    // sem rede, o aviso aparece na hora, em vez de a TV ficar em "Conferindo" até a conexão voltar
    networkMode: 'always',
    onSuccess: ({ token }) => aoAtivar(token),
    onError: (erro) => despachar({ tipo: 'falhou', erro: erroDaAtivacao(erro) }),
  })

  function despachar(evento: EventoDoCodigo) {
    const antes = atual.current
    const depois = aplicar(antes, evento)
    atual.current = depois
    setEstado(depois)
    const codigo = codigoParaEnviar(antes, depois)
    if (codigo) {
      entrarEmTelaCheia()
      ativacao.mutate(codigo)
    }
  }

  const aoApertarTecla = useEffectEvent((evento: KeyboardEvent) => {
    const comando = comandoDaTecla(evento)
    if (!comando) return
    if (comando.tipo === 'ok') {
      // o OK num botão aperta o botão, pelo próprio navegador; fora deles, aperta a tecla em destaque
      if (document.activeElement instanceof HTMLButtonElement) return
      const tecla = teclaDoFoco(atual.current.foco)
      if (tecla) despachar({ tipo: 'tecla', tecla })
    } else if (comando.tipo === 'voltar') {
      // com as casas vazias, o "Voltar" fica com o navegador
      if (!atual.current.digitos) return
      despachar({ tipo: 'tecla', tecla: 'apagar' })
    } else if (comando.tipo === 'mover') {
      despachar({ tipo: 'mover', direcao: comando.direcao })
    } else {
      despachar({ tipo: 'tecla', tecla: comando.tipo === 'apagar' ? 'apagar' : comando.tecla })
    }
    evento.preventDefault()
  })

  useEffect(() => {
    const ouvir = (evento: KeyboardEvent) => aoApertarTecla(evento)
    document.addEventListener('keydown', ouvir)
    return () => document.removeEventListener('keydown', ouvir)
  }, [])

  // o foco do navegador acompanha o destaque: é ele que desenha o contorno e que o leitor de tela lê
  const { foco } = estado
  useEffect(() => {
    const tecla = teclaDoFoco(foco)
    const elemento = tecla ? teclas.current.get(tecla) : tentar.current
    elemento?.focus()
  }, [foco])

  const conferindo = estado.situacao === 'conferindo'
  const casas = casasDoCodigo(estado.digitos)
  const casa = (i: number) => (
    <span
      key={i}
      className={cn(
        'tv-casa numeros',
        casas[i] && 'tv-casa-preenchida',
        i === estado.digitos.length && !conferindo && 'tv-casa-atual',
      )}
    >
      {casas[i]}
    </span>
  )

  return (
    <div className="dark fixed inset-0 flex items-center bg-background px-[6rem] py-[4rem] text-foreground">
      <title>Colocar a TV no ar | FHDOD</title>
      <div className="min-w-0 flex-1 pr-[5rem]">
        <LogoDaTv />
        <h1 className="mt-[3rem] text-[4.5rem]/[1.1] font-bold">
          Digite o código de {DIGITOS_DO_CODIGO} números
        </h1>
        <p className="mt-[1.5rem] max-w-[66rem] text-[2.25rem]/[1.35] text-muted-foreground">
          O código aparece no painel do sistema, em Telas de TV. Use as teclas de número do controle ou o
          teclado ao lado.
        </p>

        {/* as casas só mostram os números: quem digita é o teclado, e o leitor de tela ouve a contagem abaixo */}
        <div aria-hidden className="mt-[3.5rem] flex">
          <span className="tv-grupo flex">{[0, 1, 2].map(casa)}</span>
          <span className="tv-grupo flex">{[3, 4, 5].map(casa)}</span>
        </div>
        <p className="sr-only" aria-live="polite">
          {conferindo
            ? 'Conferindo o código.'
            : `${estado.digitos.length} de ${DIGITOS_DO_CODIGO} números digitados.`}
        </p>

        {/* o aviso e o "Tentar de novo" têm o lugar guardado, para a tela não pular quando eles aparecem */}
        <div role="alert" className="mt-[2.5rem] min-h-[8rem] text-[2.25rem]/[1.35]">
          {conferindo && <p className="font-semibold">Conferindo o código…</p>}
          {estado.erro && (
            <>
              <p className="text-[2.75rem]/[1.2] font-bold">{estado.erro.titulo}</p>
              <p className="mt-[0.5rem] max-w-[66rem] text-muted-foreground">{estado.erro.mensagem}</p>
            </>
          )}
        </div>
        <div className="mt-[1.5rem] min-h-[6.5rem]">
          {estado.erro?.tentarDeNovo && (
            <button
              ref={tentar}
              type="button"
              className="tv-botao"
              onClick={() => despachar({ tipo: 'tentarDeNovo' })}
            >
              Tentar de novo
            </button>
          )}
        </div>
      </div>

      <div role="group" aria-label="Teclado de números" className="shrink-0">
        {LINHAS_DO_TECLADO.map((linha, l) => (
          <div key={l} className="tv-linha">
            {linha.map((tecla, c) =>
              tecla === null ? (
                <span key={c} aria-hidden className="tv-tecla tv-tecla-vazia" />
              ) : (
                <button
                  key={tecla}
                  ref={(elemento) => {
                    if (elemento) teclas.current.set(tecla, elemento)
                    else teclas.current.delete(tecla)
                  }}
                  type="button"
                  // aria-disabled, e não disabled: a tecla em destaque não perde o foco enquanto o código é conferido
                  aria-disabled={conferindo || undefined}
                  className={cn('tv-tecla numeros', tecla === 'apagar' && 'tv-tecla-apagar')}
                  onClick={() => despachar({ tipo: 'tecla', tecla })}
                  onMouseEnter={() => despachar({ tipo: 'focar', tecla })}
                >
                  {ROTULO_DA_TECLA[tecla]}
                </button>
              ),
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
