import { beforeAll, describe, expect, it } from 'vitest'
import type { AcaoRegistrada } from '@/lib/api/tipos'
import { erroDaApi, json, usarApiFalsa } from '@/test/api-falsa'
import { lerFiltrosDoRegistro } from './filtros'

const falsa = usarApiFalsa()
let auditoria: typeof import('./api')
beforeAll(async () => {
  auditoria = await import('./api')
})

const ACAO: AcaoRegistrada = {
  id: 912,
  criadoEm: '2026-11-28T13:42:00.000Z',
  acao: 'edicao_de_pergunta',
  autor: { id: 4, nome: 'Marina Costa', perfil: 'GESTOR' },
  alvo: { tipo: 'pergunta', id: 41, nome: 'Como você avalia o tempo de espera para o exame?' },
  setores: [{ id: 3, nome: 'Raio-X' }],
  mudancas: [
    {
      campo: 'texto',
      antes: 'Como foi a espera?',
      depois: 'Como você avalia o tempo de espera para o exame?',
    },
  ],
  exportacao: null,
}

describe('registro de ações na API', () => {
  it('lista a página pedida, com os filtros na query string e o total', async () => {
    const lista = { data: [ACAO], meta: { pagina: 2, porPagina: 20, total: 41 } }
    falsa.rotas.set('GET /api/v1/auditoria', () => json(200, lista))
    await expect(
      auditoria.listarAcoes({
        inicio: '2026-11-01',
        fim: '2026-11-30',
        usuarioId: 4,
        acao: 'edicao_de_pergunta',
        setorId: 3,
        pagina: 2,
        porPagina: 20,
      }),
    ).resolves.toEqual(lista)
    expect(falsa.consultaEnviada()).toEqual({
      inicio: '2026-11-01',
      fim: '2026-11-30',
      usuarioId: '4',
      acao: 'edicao_de_pergunta',
      setorId: '3',
      pagina: '2',
      porPagina: '20',
    })
  })

  it('sem filtros na URL, a query string leva só a página: todo o período, de todos', async () => {
    falsa.rotas.set('GET /api/v1/auditoria', () =>
      json(200, { data: [], meta: { pagina: 1, porPagina: 20, total: 0 } }),
    )
    const { filtros } = lerFiltrosDoRegistro(new URLSearchParams(''))
    await auditoria.listarAcoes({ ...filtros, pagina: 1, porPagina: 20 })
    expect(falsa.consultaEnviada()).toEqual({ pagina: '1', porPagina: '20' })
  })

  it('quem fez vem de /auditoria/pessoas, em ordem alfabética', async () => {
    const pessoas = [
      { id: 4, nome: 'Marina Costa' },
      { id: 1, nome: 'Paulo Lima' },
    ]
    falsa.rotas.set('GET /api/v1/auditoria/pessoas', () => json(200, { data: pessoas }))
    await expect(auditoria.listarPessoasDoRegistro()).resolves.toEqual(pessoas)
    await falsa.conferirChamada('GET /api/v1/auditoria/pessoas')
  })

  it('sem a permissão, a lista chega com o 403 da API', async () => {
    const mensagem = 'Você não tem permissão para isso.'
    falsa.rotas.set('GET /api/v1/auditoria', () => erroDaApi(403, 'SEM_PERMISSAO', mensagem))
    await expect(auditoria.listarAcoes({ pagina: 1, porPagina: 20 })).rejects.toMatchObject({
      status: 403,
      message: mensagem,
    })
  })
})
