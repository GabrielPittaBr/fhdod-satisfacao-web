import { describe, expect, it } from 'vitest'
import { ErroApi } from '@/lib/api/erro'
import {
  aplicar,
  casasDoCodigo,
  codigoParaEnviar,
  erroDaAtivacao,
  ESTADO_INICIAL,
  teclaDoFoco,
  type EstadoDoCodigo,
  type EventoDoCodigo,
} from './codigo'
import { comandoDaTecla, type Tecla } from './teclado'

/** Aplica os eventos em sequência e devolve o estado final e os códigos que saíram para a API. */
function rodar(eventos: EventoDoCodigo[], de: EstadoDoCodigo = ESTADO_INICIAL) {
  const enviados: string[] = []
  const estado = eventos.reduce((antes, evento) => {
    const depois = aplicar(antes, evento)
    const codigo = codigoParaEnviar(antes, depois)
    if (codigo) enviados.push(codigo)
    return depois
  }, de)
  return { estado, enviados }
}
const teclas = (...lista: Tecla[]): EventoDoCodigo[] => lista.map((tecla) => ({ tipo: 'tecla', tecla }))

const ERRADO = erroDaAtivacao(
  new ErroApi(404, 'NAO_ENCONTRADO', 'Código errado ou vencido. Confira os números ou peça outro código.'),
)
const SEM_INTERNET = erroDaAtivacao(new ErroApi(0, 'SEM_CONEXAO', 'Sem conexão.'))

describe('a tela do código pelo teclado da tela', () => {
  it('cada tecla põe um número na casa seguinte, e o sexto envia o código sozinho, com o zero da esquerda', () => {
    const { estado, enviados } = rodar(teclas('0', '4', '8', '2', '1', '3'))
    expect(casasDoCodigo(estado.digitos)).toEqual(['0', '4', '8', '2', '1', '3'])
    expect(estado.situacao).toBe('conferindo')
    expect(enviados).toEqual(['048213'])
  })

  it('"Apagar" tira o último número, e com as casas vazias não faz nada', () => {
    expect(rodar(teclas('1', '2', 'apagar')).estado.digitos).toBe('1')
    expect(rodar(teclas('apagar')).estado.digitos).toBe('')
  })

  it('a tecla apertada fica em destaque, para o OK seguinte apertar a mesma', () => {
    expect(teclaDoFoco(rodar(teclas('5')).estado.foco)).toBe('5')
    expect(teclaDoFoco(rodar(teclas('1', 'apagar')).estado.foco)).toBe('apagar')
  })

  it('enquanto o código é conferido, as teclas não mudam nada nem enviam de novo', () => {
    const { estado, enviados } = rodar(teclas('1', '2', '3', '4', '5', '6', '7', 'apagar'))
    expect(estado.digitos).toBe('123456')
    expect(enviados).toEqual(['123456'])
  })
})

describe('a tela do código pelas setas e pelos números do controle', () => {
  /** O que a tela faz com uma tecla do controle: as setas andam, o OK aperta a tecla em destaque. */
  const doControle = (estado: EstadoDoCodigo, evento: Parameters<typeof comandoDaTecla>[0]) => {
    const comando = comandoDaTecla(evento)
    if (!comando) return estado
    if (comando.tipo === 'mover') return aplicar(estado, { tipo: 'mover', direcao: comando.direcao })
    if (comando.tipo === 'numero') return aplicar(estado, { tipo: 'tecla', tecla: comando.tecla })
    if (comando.tipo === 'ok') return aplicar(estado, { tipo: 'tecla', tecla: teclaDoFoco(estado.foco)! })
    return aplicar(estado, { tipo: 'tecla', tecla: 'apagar' })
  }

  it('só com as setas e o OK dá para digitar o código inteiro', () => {
    const OK = { key: 'Enter', keyCode: 13 }
    const BAIXO = { key: 'ArrowDown', keyCode: 40 }
    const DIREITA = { key: 'ArrowRight', keyCode: 39 }
    const ESQUERDA = { key: 'ArrowLeft', keyCode: 37 }
    // 1, 2, 5, 8, 0 e 0
    const sequencia = [OK, DIREITA, OK, BAIXO, OK, BAIXO, OK, BAIXO, OK, OK]
    const estado = sequencia.reduce(doControle, ESTADO_INICIAL)
    expect(estado.digitos).toBe('125800')
    expect(estado.situacao).toBe('conferindo')
    // o ESQUERDA depois de enviar só move o destaque
    expect(teclaDoFoco(doControle(estado, ESQUERDA).foco)).toBe('0')
  })

  it('as teclas de número do controle digitam direto, também só com o keyCode', () => {
    const estado = [{ keyCode: 57 }, { key: '0' }, { keyCode: 98 }].reduce(doControle, ESTADO_INICIAL)
    expect(estado.digitos).toBe('902')
  })
})

describe('os erros da ativação', () => {
  it('o código errado ou vencido esvazia as casas, com a mensagem da API', () => {
    const digitado = rodar(teclas('1', '1', '1', '1', '1', '1')).estado
    const { estado } = rodar([{ tipo: 'falhou', erro: ERRADO }], digitado)
    expect(estado.digitos).toBe('')
    expect(estado.situacao).toBe('digitando')
    expect(estado.erro).toEqual({
      titulo: 'Código não aceito',
      mensagem: 'Código errado ou vencido. Confira os números ou peça outro código.',
      apagar: true,
      tentarDeNovo: false,
    })
  })

  it('digitar de novo tira o aviso e o código novo sai no sexto número', () => {
    const errado = rodar([{ tipo: 'falhou', erro: ERRADO }], {
      ...ESTADO_INICIAL,
      digitos: '111111',
      situacao: 'conferindo',
    }).estado
    const { estado, enviados } = rodar(teclas('2', '2', '2', '2', '2', '2'), errado)
    expect(estado.erro).toBeNull()
    expect(enviados).toEqual(['222222'])
  })

  it('o limite de tentativas tem a sua mensagem, a da API', () => {
    const erro = erroDaAtivacao(
      new ErroApi(
        429,
        'LIMITE_ATINGIDO',
        'Muitos códigos errados. Espere 15 minutos e digite o código de novo.',
      ),
    )
    expect(erro).toMatchObject({
      titulo: 'Muitas tentativas',
      mensagem: 'Muitos códigos errados. Espere 15 minutos e digite o código de novo.',
      apagar: true,
    })
  })

  it('sem internet, os números ficam e "Tentar de novo" manda o mesmo código', () => {
    const digitado = rodar(teclas('3', '4', '5', '6', '7', '8')).estado
    const falhou = rodar([{ tipo: 'falhou', erro: SEM_INTERNET }], digitado).estado
    expect(falhou.digitos).toBe('345678')
    expect(falhou.erro).toMatchObject({ titulo: 'Sem internet', apagar: false, tentarDeNovo: true })
    const { estado, enviados } = rodar([{ tipo: 'tentarDeNovo' }], falhou)
    expect(enviados).toEqual(['345678'])
    expect(estado.erro).toBeNull()
  })

  it('o destaque vai para o "Tentar de novo", e as setas levam do botão ao teclado e de volta', () => {
    const digitado = rodar(teclas('3', '4', '5', '6', '7', '8')).estado
    const falhou = rodar([{ tipo: 'falhou', erro: SEM_INTERNET }], digitado).estado
    expect(falhou.foco).toBe('tentarDeNovo')
    const noTeclado = aplicar(falhou, { tipo: 'mover', direcao: 'baixo' })
    expect(teclaDoFoco(noTeclado.foco)).toBe('2')
    expect(aplicar(noTeclado, { tipo: 'mover', direcao: 'cima' }).foco).toBe('tentarDeNovo')
    // sem o botão na tela, subir da primeira fileira não sai do teclado
    expect(teclaDoFoco(aplicar(ESTADO_INICIAL, { tipo: 'mover', direcao: 'cima' }).foco)).toBe('1')
  })

  it('"Tentar de novo" com o código incompleto não envia nada', () => {
    const { enviados } = rodar([{ tipo: 'tentarDeNovo' }], { ...ESTADO_INICIAL, digitos: '123' })
    expect(enviados).toEqual([])
  })

  it('o erro do servidor deixa tentar de novo, sem o detalhe técnico', () => {
    expect(erroDaAtivacao(new ErroApi(500, 'ERRO_INTERNO', 'Erro inesperado.'))).toMatchObject({
      titulo: 'Não deu para conferir o código',
      tentarDeNovo: true,
      apagar: false,
    })
    expect(erroDaAtivacao(new Error('qualquer'))).toMatchObject({ tentarDeNovo: true })
  })

  it('o código fora do formato, que a API recusa com 400, é tratado como o errado', () => {
    expect(erroDaAtivacao(new ErroApi(400, 'VALIDACAO', 'Dados inválidos'))).toMatchObject({
      titulo: 'Código não aceito',
      mensagem: 'Código errado ou vencido. Confira os números ou peça outro código.',
      apagar: true,
    })
  })
})
