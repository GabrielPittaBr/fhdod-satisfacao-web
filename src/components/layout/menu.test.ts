import { CalendarDays } from 'lucide-react'
import { describe, expect, it } from 'vitest'
import { PERMISSOES_DOS_PERFIS } from '@/test/permissoes-dos-perfis'
import { barraDoCelular, gruposDoMenu, LUGARES_NA_BARRA, MENU } from './menu'

/** Os grupos que a pessoa vê, cada um com o título (ou `null`, o da Ajuda) e os rótulos dos itens. */
const menuDe = (permissoes: Parameters<typeof gruposDoMenu>[0]) =>
  gruposDoMenu(permissoes).map((grupo) => [grupo.titulo ?? null, grupo.itens.map((item) => item.rotulo)])

describe('menu do painel', () => {
  it('cada perfil vê os grupos com os itens das suas permissões, na ordem do menu', () => {
    expect(menuDe(PERMISSOES_DOS_PERFIS.SUPER_ADMIN)).toEqual([
      ['Resultados', ['Indicadores', 'Respostas', 'Pedidos de retorno']],
      ['Pesquisa', ['Setores', 'Perguntas', 'Categorias', 'Turnos']],
      ['Administração', ['Usuários', 'Escalas', 'Telas de TV', 'Registro de ações', 'Configurações']],
      [null, ['Ajuda']],
    ])
    expect(menuDe(PERMISSOES_DOS_PERFIS.GESTOR)).toEqual([
      ['Resultados', ['Indicadores', 'Respostas']],
      ['Pesquisa', ['Perguntas']],
      ['Administração', ['Escalas', 'Registro de ações']],
      [null, ['Ajuda']],
    ])
    expect(menuDe(PERMISSOES_DOS_PERFIS.OUVIDORIA)).toEqual([
      ['Resultados', ['Indicadores', 'Respostas', 'Pedidos de retorno']],
      [null, ['Ajuda']],
    ])
    expect(menuDe(PERMISSOES_DOS_PERFIS.VISUALIZADOR)).toEqual([
      ['Resultados', ['Indicadores']],
      [null, ['Ajuda']],
    ])
  })

  it('o grupo sem nenhum item visível não aparece', () => {
    expect(menuDe(['turnos:gerenciar'])).toEqual([
      ['Pesquisa', ['Turnos']],
      [null, ['Ajuda']],
    ])
    expect(menuDe(['tvwall:gerenciar']).map(([titulo]) => titulo)).toEqual(['Administração', null])
  })

  it('categorias e turnos são itens separados, cada um com a sua permissão', () => {
    expect(menuDe(['categorias:gerenciar'])).toEqual([
      ['Pesquisa', ['Categorias']],
      [null, ['Ajuda']],
    ])
    const pesquisa = MENU.find((grupo) => grupo.titulo === 'Pesquisa')!.itens
    expect(pesquisa.find((item) => item.rotulo === 'Categorias')).toMatchObject({
      para: '/painel/categorias',
      permissoes: ['categorias:gerenciar'],
    })
    expect(pesquisa.find((item) => item.rotulo === 'Turnos')).toMatchObject({
      para: '/painel/turnos',
      permissoes: ['turnos:gerenciar'],
    })
  })

  it('setores e perguntas são itens separados: o gestor vê Perguntas e não vê Setores', () => {
    const rotulos = (permissoes: Parameters<typeof gruposDoMenu>[0]) =>
      menuDe(permissoes).flatMap(([, itens]) => itens)
    expect(rotulos(PERMISSOES_DOS_PERFIS.GESTOR)).toContain('Perguntas')
    expect(rotulos(PERMISSOES_DOS_PERFIS.GESTOR)).not.toContain('Setores')
    expect(menuDe(['setores:gerenciar'])).toEqual([
      ['Pesquisa', ['Setores']],
      [null, ['Ajuda']],
    ])
    const pesquisa = MENU.find((grupo) => grupo.titulo === 'Pesquisa')!.itens
    expect(pesquisa.find((item) => item.rotulo === 'Setores')).toMatchObject({
      para: '/painel/setores',
      permissoes: ['setores:gerenciar'],
    })
    expect(pesquisa.find((item) => item.rotulo === 'Perguntas')).toMatchObject({
      para: '/painel/perguntas',
      permissoes: ['perguntas:gerenciar'],
    })
  })

  it('o Registro de ações fica em Administração, para o Super Admin e o Gestor', () => {
    const administracao = MENU.find((grupo) => grupo.titulo === 'Administração')!.itens
    expect(administracao.find((item) => item.rotulo === 'Registro de ações')).toMatchObject({
      para: '/painel/auditoria',
      permissoes: ['auditoria:ver'],
    })
    const veORegistro = (permissoes: Parameters<typeof gruposDoMenu>[0]) =>
      gruposDoMenu(permissoes).some((grupo) => grupo.itens.some((item) => item.para === '/painel/auditoria'))
    expect(veORegistro(PERMISSOES_DOS_PERFIS.SUPER_ADMIN)).toBe(true)
    expect(veORegistro(PERMISSOES_DOS_PERFIS.GESTOR)).toBe(true)
    expect(veORegistro(PERMISSOES_DOS_PERFIS.OUVIDORIA)).toBe(false)
    expect(veORegistro(PERMISSOES_DOS_PERFIS.VISUALIZADOR)).toBe(false)
  })

  it('as Escalas ficam em Administração, para o Super Admin e o Gestor', () => {
    const administracao = MENU.find((grupo) => grupo.titulo === 'Administração')!.itens
    expect(administracao.find((item) => item.rotulo === 'Escalas')).toMatchObject({
      para: '/painel/escalas',
      icone: CalendarDays,
      permissoes: ['escalas:gerenciar'],
    })
    const veAsEscalas = (permissoes: Parameters<typeof gruposDoMenu>[0]) =>
      gruposDoMenu(permissoes).some((grupo) => grupo.itens.some((item) => item.para === '/painel/escalas'))
    expect(veAsEscalas(PERMISSOES_DOS_PERFIS.SUPER_ADMIN)).toBe(true)
    expect(veAsEscalas(PERMISSOES_DOS_PERFIS.GESTOR)).toBe(true)
    expect(veAsEscalas(PERMISSOES_DOS_PERFIS.OUVIDORIA)).toBe(false)
    expect(veAsEscalas(PERMISSOES_DOS_PERFIS.VISUALIZADOR)).toBe(false)
    expect(menuDe(['escalas:gerenciar'])).toEqual([
      ['Administração', ['Escalas']],
      [null, ['Ajuda']],
    ])
  })

  it('as Configurações ficam em Administração, só para o Super Admin', () => {
    const administracao = MENU.find((grupo) => grupo.titulo === 'Administração')!.itens
    expect(administracao.find((item) => item.rotulo === 'Configurações')).toMatchObject({
      para: '/painel/configuracoes',
      permissoes: ['configuracoes:gerenciar'],
    })
    const quemVe = Object.entries(PERMISSOES_DOS_PERFIS).filter(([, permissoes]) =>
      menuDe(permissoes).some(([, rotulos]) => rotulos?.includes('Configurações')),
    )
    expect(quemVe.map(([perfil]) => perfil)).toEqual(['SUPER_ADMIN'])
  })

  it.each(Object.entries(PERMISSOES_DOS_PERFIS))(
    'a Ajuda aparece uma vez, no fim e sem título, para %s',
    (_, permissoes) => {
      const grupos = menuDe(permissoes)
      expect(grupos.at(-1)).toEqual([null, ['Ajuda']])
      expect(grupos.flatMap(([, rotulos]) => rotulos).filter((rotulo) => rotulo === 'Ajuda')).toHaveLength(1)
    },
  )

  it('a Ajuda não exige permissão: aparece até sem nenhuma', () => {
    expect(menuDe([])).toEqual([[null, ['Ajuda']]])
  })

  it('só o último grupo não tem título, e os títulos não se repetem', () => {
    const titulos = MENU.map((grupo) => grupo.titulo)
    expect(titulos.at(-1)).toBeUndefined()
    expect(titulos.slice(0, -1).every(Boolean)).toBe(true)
    expect(new Set(titulos).size).toBe(titulos.length)
  })

  it('cada item diz para que serve, o texto que a Ajuda mostra, e tem um endereço só dele', () => {
    const itens = MENU.flatMap((grupo) => grupo.itens)
    for (const item of itens) expect(item.descricao.length).toBeGreaterThan(20)
    expect(new Set(itens.map((item) => item.para)).size).toBe(itens.length)
  })
})

describe('barra de baixo do celular', () => {
  /** Os nomes na barra, como aparecem embaixo de cada ícone, e o "Menu" no fim, quando ele existe. */
  const barraDe = (permissoes: Parameters<typeof barraDoCelular>[0]) => {
    const { atalhos, noMenu } = barraDoCelular(permissoes)
    return [...atalhos.map((item) => item.rotuloCurto ?? item.rotulo), ...(noMenu.length ? ['Menu'] : [])]
  }

  it('quando nem tudo cabe, os primeiros itens do menu viram atalhos e o último lugar é o "Menu"', () => {
    expect(barraDe(PERMISSOES_DOS_PERFIS.SUPER_ADMIN)).toEqual([
      'Indicadores',
      'Respostas',
      'Retornos',
      'Menu',
    ])
    expect(barraDe(PERMISSOES_DOS_PERFIS.GESTOR)).toEqual(['Indicadores', 'Respostas', 'Perguntas', 'Menu'])
  })

  it('quando tudo cabe, vai tudo para a barra, e ela fica sem o "Menu"', () => {
    expect(barraDe(PERMISSOES_DOS_PERFIS.OUVIDORIA)).toEqual([
      'Indicadores',
      'Respostas',
      'Retornos',
      'Ajuda',
    ])
    expect(barraDe(PERMISSOES_DOS_PERFIS.VISUALIZADOR)).toEqual(['Indicadores', 'Ajuda'])
    expect(barraDe([])).toEqual(['Ajuda'])
  })

  it.each(Object.entries(PERMISSOES_DOS_PERFIS))(
    'para %s, os atalhos e o que fica no "Menu" são, juntos, o menu inteiro, sem repetir',
    (_, permissoes) => {
      const { atalhos, noMenu } = barraDoCelular(permissoes)
      expect(atalhos.length + (noMenu.length ? 1 : 0)).toBeLessThanOrEqual(LUGARES_NA_BARRA)
      expect([...atalhos, ...noMenu]).toEqual(gruposDoMenu(permissoes).flatMap((grupo) => grupo.itens))
    },
  )

  it('o nome de cada item na barra é curto, para caber em 360 px com o texto em 130%', () => {
    // "Indicadores" é o mais longo que cabe; os que passam disso ganham o `rotuloCurto`
    for (const item of MENU.flatMap((grupo) => grupo.itens)) {
      expect((item.rotuloCurto ?? item.rotulo).length).toBeLessThanOrEqual('Indicadores'.length)
    }
  })
})
