import { describe, expect, it } from 'vitest'
import { avisoDaExclusao } from './exclusao'

describe('confirmação da exclusão de uma tela de TV', () => {
  it('diz o nome da tela e que a exclusão não se desfaz', () => {
    const aviso = avisoDaExclusao({ nome: 'Recepção principal', ativa: false })
    expect(aviso.titulo).toBe('Excluir a tela Recepção principal?')
    expect(aviso.descricao).toContain('nunca mais abre')
    expect(aviso.descricao).toContain('não se desfaz')
    expect(aviso.descricao).not.toContain('está ativa')
  })

  it('não manda excluir para trocar de aparelho ou cortar um acesso: basta gerar outro código', () => {
    const aviso = avisoDaExclusao({ nome: 'Recepção principal', ativa: true })
    expect(aviso.descricao).toContain('não precisa excluir: use "Gerar código"')
    expect(aviso.descricao).not.toContain('crie outra tela')
    // desativada, a tela não gera código: o caminho é ativar de novo
    expect(avisoDaExclusao({ nome: 'Recepção principal', ativa: false }).descricao).toContain(
      'não precisa excluir: "Ativar de novo" a traz de volta',
    )
  })

  it('com a tela ativa, avisa que a TV para de mostrar os números', () => {
    const aviso = avisoDaExclusao({ nome: 'Recepção principal', ativa: true })
    expect(aviso.descricao).toContain('não se desfaz')
    expect(aviso.descricao).toContain('para de mostrar os números')
  })
})
