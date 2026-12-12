// A tela do código, na TV (ticket 31), como estado: os números digitados, a tecla em destaque e a situação da
// conferência. O componente só desenha o estado e manda os eventos; as regras ficam aqui, testadas sem navegador.
import { ErroApi } from '@/lib/api/erro'
import { mover, POSICAO_INICIAL, posicaoDa, teclaEm, type Direcao, type Posicao, type Tecla } from './teclado'

/** Quantos números o código tem. O do painel sai sempre com 6, com os zeros da esquerda. */
export const DIGITOS_DO_CODIGO = 6

/** O que deu errado na ativação, com o que fazer. */
export interface ErroDaAtivacao {
  titulo: string
  mensagem: string
  /** As casas esvaziam, para digitar de novo (código errado e limite). */
  apagar: boolean
  /** Os números ficam e aparece "Tentar de novo" (sem internet e erro do servidor). */
  tentarDeNovo: boolean
}

/** Onde está o destaque: numa tecla da tela ou no "Tentar de novo", que aparece em cima do teclado. */
export type Foco = Posicao | 'tentarDeNovo'

export interface EstadoDoCodigo {
  digitos: string
  foco: Foco
  situacao: 'digitando' | 'conferindo'
  erro: ErroDaAtivacao | null
}

export const ESTADO_INICIAL: EstadoDoCodigo = {
  digitos: '',
  foco: POSICAO_INICIAL,
  situacao: 'digitando',
  erro: null,
}

export type EventoDoCodigo =
  /** Uma tecla da tela, apertada com o OK, o ponteiro ou o toque, ou o número do controle. */
  | { tipo: 'tecla'; tecla: Tecla }
  | { tipo: 'mover'; direcao: Direcao }
  /** O ponteiro do controle passou sobre uma tecla: o destaque vai junto. */
  | { tipo: 'focar'; tecla: Tecla }
  | { tipo: 'falhou'; erro: ErroDaAtivacao }
  | { tipo: 'tentarDeNovo' }

/**
 * O estado depois de um evento. No sexto número, a situação passa para "conferindo" e o código sai sozinho
 * (`codigoParaEnviar`). Enquanto confere, as teclas não mudam nada. Digitar ou apagar tira o aviso do erro.
 */
export function aplicar(estado: EstadoDoCodigo, evento: EventoDoCodigo): EstadoDoCodigo {
  switch (evento.tipo) {
    case 'mover':
      return { ...estado, foco: moverFoco(estado, evento.direcao) }
    case 'focar':
      return { ...estado, foco: posicaoDa(evento.tecla) }
    case 'tentarDeNovo':
      // o botão some: o destaque volta ao teclado
      return estado.digitos.length === DIGITOS_DO_CODIGO && estado.situacao === 'digitando'
        ? { ...estado, situacao: 'conferindo', erro: null, foco: POSICAO_INICIAL }
        : estado
    case 'falhou':
      return {
        ...estado,
        situacao: 'digitando',
        erro: evento.erro,
        digitos: evento.erro.apagar ? '' : estado.digitos,
        // sem internet, o destaque vai para o "Tentar de novo": é só apertar o OK
        foco: evento.erro.tentarDeNovo ? 'tentarDeNovo' : estado.foco,
      }
    case 'tecla': {
      if (estado.situacao === 'conferindo') return estado
      const foco = posicaoDa(evento.tecla)
      if (evento.tecla === 'apagar')
        return { ...estado, foco, erro: null, digitos: estado.digitos.slice(0, -1) }
      if (estado.digitos.length >= DIGITOS_DO_CODIGO) return { ...estado, foco }
      const digitos = estado.digitos + evento.tecla
      const completo = digitos.length === DIGITOS_DO_CODIGO
      return { ...estado, foco, digitos, erro: null, situacao: completo ? 'conferindo' : 'digitando' }
    }
  }
}

/** A tecla da tela em destaque, ou `null` com o destaque no "Tentar de novo". */
export const teclaDoFoco = (foco: Foco) => (foco === 'tentarDeNovo' ? null : teclaEm(foco))

/**
 * As setas. O "Tentar de novo" fica em cima do teclado: subindo da primeira fileira, o destaque vai para ele, e
 * descendo dele, volta para o 2, no meio da fileira.
 */
function moverFoco(estado: EstadoDoCodigo, direcao: Direcao): Foco {
  const comBotao = estado.erro?.tentarDeNovo === true
  if (estado.foco === 'tentarDeNovo')
    return direcao === 'baixo' || !comBotao ? posicaoDa('2') : 'tentarDeNovo'
  if (comBotao && direcao === 'cima' && estado.foco.linha === 0) return 'tentarDeNovo'
  return mover(estado.foco, direcao)
}

/** O código a enviar quando o evento acabou de completá-lo (ou "Tentar de novo" o mandou outra vez). */
export const codigoParaEnviar = (antes: EstadoDoCodigo, depois: EstadoDoCodigo) =>
  antes.situacao !== 'conferindo' && depois.situacao === 'conferindo' ? depois.digitos : null

/**
 * O que a tela diz quando a ativação falha. O código errado e o limite vêm com a mensagem da API, que já fala com
 * quem está na frente da TV; sem internet, os números ficam para tentar de novo.
 */
export function erroDaAtivacao(erro: unknown): ErroDaAtivacao {
  const status = erro instanceof ErroApi ? erro.status : -1
  if (status === 404 || status === 400)
    return {
      titulo: 'Código não aceito',
      mensagem:
        status === 404
          ? (erro as ErroApi).message
          : 'Código errado ou vencido. Confira os números ou peça outro código.',
      apagar: true,
      tentarDeNovo: false,
    }
  if (status === 429)
    return {
      titulo: 'Muitas tentativas',
      mensagem: (erro as ErroApi).message,
      apagar: true,
      tentarDeNovo: false,
    }
  if (status === 0)
    return {
      titulo: 'Sem internet',
      mensagem: 'A TV não conseguiu falar com o sistema. Confira a internet dela e aperte "Tentar de novo".',
      apagar: false,
      tentarDeNovo: true,
    }
  return {
    titulo: 'Não deu para conferir o código',
    mensagem: 'O sistema não respondeu agora. Espere um instante e aperte "Tentar de novo".',
    apagar: false,
    tentarDeNovo: true,
  }
}

/** As seis casas do código, na ordem: o número digitado ou vazia. */
export const casasDoCodigo = (digitos: string) =>
  Array.from({ length: DIGITOS_DO_CODIGO }, (_, i) => digitos[i] ?? '')
