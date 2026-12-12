import { useEffect, useRef } from 'react'
import logo from '@/assets/logo.png'

/** O logo sobre a placa branca: o vermelho da marca continua legível no fundo escuro da TV. */
export function LogoDaTv({ altura = 'h-[5rem]' }: { altura?: string }) {
  return (
    <span className="inline-block shrink-0 rounded-[1rem] bg-white px-[1.5rem] py-[1rem]">
      <img
        src={logo}
        alt="FHDOD, Fundação Hospitalar Dr. Oswaldo Diesel"
        width={450}
        height={150}
        className={`block w-auto ${altura}`}
      />
    </span>
  )
}

/**
 * A tela inteira da TV com um aviso: carregando, sem conexão ou a tela recusada. Com `acao`, o botão dela recebe o
 * foco ao aparecer, para o OK do controle apertá-lo. Os espaços vêm da margem, e não do `gap`, para a tela abrir
 * também nos navegadores das TVs mais antigas (`globals.css`, em "a tela do código").
 */
export function MensagemDaTv({
  titulo,
  texto,
  acao,
}: {
  titulo: string
  texto: string
  acao?: { rotulo: string; aoApertar: () => void }
}) {
  const botao = useRef<HTMLButtonElement>(null)
  const temAcao = acao !== undefined
  useEffect(() => {
    if (temAcao) botao.current?.focus()
  }, [temAcao])
  return (
    <div className="dark fixed inset-0 flex flex-col items-center justify-center bg-background p-[4rem] text-center text-foreground">
      <LogoDaTv />
      <h1 className="mt-[2.5rem] text-[4rem]/[1.15] font-bold">{titulo}</h1>
      <p className="mt-[1.5rem] max-w-[64rem] text-[2.25rem]/[1.35] text-muted-foreground">{texto}</p>
      {acao && (
        <button ref={botao} type="button" className="tv-botao mt-[3rem]" onClick={acao.aoApertar}>
          {acao.rotulo}
        </button>
      )}
    </div>
  )
}
