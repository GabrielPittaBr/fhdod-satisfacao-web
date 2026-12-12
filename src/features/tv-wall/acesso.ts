// O acesso guardado da TV (ticket 31): o token que a ativação pelo código devolveu fica no `localStorage`, para a TV
// não pedir o código de novo ao recarregar, ao ser desligada e ligada ou ao voltar a `/tv`. Sem ele, alguém teria de
// gerar um código a cada manhã, e só o Super Admin gera códigos.
//
// É a única coisa que o front guarda no navegador (AGENTS.md, "Nada da pesquisa fica salvo no navegador"), e só este
// arquivo lê e grava a chave. O token só abre os números gerais que a TV já mostra na recepção, e o painel o cancela
// a qualquer momento, gerando outro código ou desativando a tela. Ele nunca vai para o endereço, a tela ou o console.

/** A chave única do acesso da TV no `localStorage`. */
export const CHAVE_DO_ACESSO = 'fhdod:tv-acesso'

/** O pedaço do `Storage` que o acesso usa; nos testes, um de mentira. */
export type Armazenamento = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

/**
 * O `localStorage` do navegador, ou `null` quando ele não deixa usar: alguns navegadores lançam um erro só de ler
 * a propriedade, com os dados do site bloqueados ou no modo anônimo.
 */
function doNavegador(): Armazenamento | null {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

/** O token guardado pela última ativação, ou `null` sem nenhum (ou sem `localStorage`). */
export function lerAcessoGuardado(armazenamento = doNavegador()): string | null {
  try {
    return armazenamento?.getItem(CHAVE_DO_ACESSO) || null
  } catch {
    return null
  }
}

/**
 * Guarda o token da ativação. Devolve `false` quando o navegador não deixa gravar (cheio, bloqueado ou no modo
 * anônimo de alguns aparelhos): a TV funciona do mesmo jeito até ser fechada, com o token só na memória da página.
 */
export function guardarAcesso(token: string, armazenamento = doNavegador()): boolean {
  try {
    if (!armazenamento) return false
    armazenamento.setItem(CHAVE_DO_ACESSO, token)
    return true
  } catch {
    return false
  }
}

/** Esquece o acesso guardado, em "Digitar outro código". */
export function esquecerAcesso(armazenamento = doNavegador()) {
  try {
    armazenamento?.removeItem(CHAVE_DO_ACESSO)
  } catch {
    // sem `localStorage`, não há o que esquecer
  }
}

/**
 * O token que a TV usa: o do link `/tv#<token>` vale mais que o guardado, sem apagá-lo; sem nenhum dos dois, a TV
 * mostra a tela do código (`''`).
 */
export const tokenDaTela = (tokenDoLink: string, guardado: string | null) => tokenDoLink || guardado || ''

/**
 * "Digitar outro código": esquece o acesso guardado e diz se o endereço precisa voltar a `/tv`. Com o link
 * `/tv#<token>` no endereço, a tela do código não abriria, porque o link vale mais.
 */
export function digitarOutroCodigo(tokenDoLink: string, armazenamento = doNavegador()) {
  esquecerAcesso(armazenamento)
  return { tirarOLinkDoEndereco: tokenDoLink !== '' }
}

/**
 * O que a TV diz quando a API recusa o token, do link ou do acesso guardado: o motivo provável e o que fazer. O botão
 * esquece o acesso e volta à tela do código.
 */
export const TELA_RECUSADA = {
  titulo: 'Esta tela não está ativa',
  texto:
    'A tela pode ter sido desativada ou excluída no painel, ou outra TV passou a usá-la com um código novo. Esta TV continua tentando e volta sozinha se a tela for ativada de novo. Para usar outro código, aperte "Digitar outro código".',
  rotulo: 'Digitar outro código',
}
