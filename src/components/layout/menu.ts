// O menu do painel: os grupos, os itens de cada um, para que serve cada item (o texto que a Ajuda mostra) e quem
// vê cada item.
import {
  Building2,
  CalendarDays,
  ChartColumn,
  CircleQuestionMark,
  Clock,
  History,
  ListChecks,
  MessagesSquare,
  PhoneCall,
  Settings,
  Tags,
  Tv,
  Users,
  type LucideIcon,
} from 'lucide-react'
import type { Permissao } from '@/lib/api/tipos'

export interface ItemDoMenu {
  para: string
  rotulo: string
  icone: LucideIcon
  /** o nome na barra de baixo do celular, quando o `rotulo` não cabe nela */
  rotuloCurto?: string
  /** para que serve, com as palavras de quem usa o painel */
  descricao: string
  /** basta ter uma delas; sem a lista, o item aparece para todos os perfis */
  permissoes?: Permissao[]
}

export interface GrupoDoMenu {
  /** o que os itens têm em comum; sem título, só a Ajuda, que fica no fim e vale para todos */
  titulo?: string
  itens: ItemDoMenu[]
}

/**
 * Os grupos, na ordem do menu: acompanhar os resultados, configurar a pesquisa, administrar o sistema e a Ajuda.
 * Item novo entra no grupo do assunto dele, com a `descricao` que a Ajuda mostra.
 */
export const MENU: GrupoDoMenu[] = [
  {
    titulo: 'Resultados',
    itens: [
      {
        para: '/painel',
        rotulo: 'Indicadores',
        icone: ChartColumn,
        descricao:
          'Os números da satisfação: o NPS, as notas por categoria e a comparação entre os setores, com filtros de período, setor, turno e canal, e a exportação.',
        permissoes: ['dashboard:ver'],
      },
      {
        para: '/painel/respostas',
        rotulo: 'Respostas',
        icone: MessagesSquare,
        descricao:
          'Cada avaliação enviada, num cartão. Toque num cartão para ver as perguntas, as notas e o comentário.',
        permissoes: ['respostas:ver'],
      },
      {
        para: '/painel/contatos',
        rotulo: 'Pedidos de retorno',
        rotuloCurto: 'Retornos',
        icone: PhoneCall,
        descricao:
          'As pessoas que deixaram o telefone e autorizaram o hospital a ligar: assuma um pedido, registre as ligações e encerre no fim.',
        permissoes: ['contatos:ver'],
      },
    ],
  },
  {
    titulo: 'Pesquisa',
    itens: [
      {
        para: '/painel/setores',
        rotulo: 'Setores',
        icone: Building2,
        descricao:
          'Os setores avaliados, com o endereço da pesquisa de cada um, os links e QR Codes para imprimir e os links gerais, do celular e do totem, em que a pessoa escolhe os setores.',
        permissoes: ['setores:gerenciar'],
      },
      {
        para: '/painel/perguntas',
        rotulo: 'Perguntas',
        icone: ListChecks,
        descricao:
          'As perguntas da pesquisa de cada setor: escolha o setor no topo e cuide da ordem, da prévia no celular e do QR Code dele.',
        permissoes: ['perguntas:gerenciar'],
      },
      {
        para: '/painel/categorias',
        rotulo: 'Categorias',
        icone: Tags,
        descricao:
          'As etapas do atendimento, como Recepção e Enfermagem. Cada pergunta tem a sua, e é por elas que os indicadores comparam os setores.',
        permissoes: ['categorias:gerenciar'],
      },
      {
        para: '/painel/turnos',
        rotulo: 'Turnos',
        icone: Clock,
        descricao:
          'Os turnos do atendimento, como Manhã e Noite, com os horários: o paciente escolhe o seu na pesquisa, e o totem escolhe sozinho pela hora.',
        permissoes: ['turnos:gerenciar'],
      },
    ],
  },
  {
    titulo: 'Administração',
    itens: [
      {
        para: '/painel/usuarios',
        rotulo: 'Usuários',
        icone: Users,
        descricao:
          'Quem entra no painel, com o perfil e os setores de cada pessoa. Aqui também se redefine a senha.',
        permissoes: ['usuarios:gerenciar'],
      },
      {
        para: '/painel/escalas',
        rotulo: 'Escalas',
        icone: CalendarDays,
        descricao:
          'A planilha de escala do hospital, com quem trabalha em cada setor, dia e turno. Com ela, o detalhe de cada avaliação mostra a equipe que estava no plantão.',
        permissoes: ['escalas:gerenciar'],
      },
      {
        para: '/painel/tv',
        rotulo: 'Telas de TV',
        icone: Tv,
        descricao: 'As TVs da recepção e dos corredores: o link de cada uma e o último acesso.',
        permissoes: ['tvwall:gerenciar'],
      },
      {
        para: '/painel/auditoria',
        rotulo: 'Registro de ações',
        rotuloCurto: 'Registro',
        icone: History,
        descricao:
          'Quem fez o quê no painel e quando: as entradas, as mudanças nos cadastros e nas perguntas, as exportações, os telefones revelados e o atendimento dos pedidos de retorno.',
        permissoes: ['auditoria:ver'],
      },
      {
        para: '/painel/configuracoes',
        rotulo: 'Configurações',
        rotuloCurto: 'Ajustes',
        icone: Settings,
        descricao:
          'O que vale para o hospital inteiro: quanto tempo o agradecimento fica na tela do totem e quanto tempo o aparelho espera sem ninguém tocar.',
        permissoes: ['configuracoes:gerenciar'],
      },
    ],
  },
  {
    itens: [
      {
        para: '/painel/ajuda',
        rotulo: 'Ajuda',
        icone: CircleQuestionMark,
        descricao: 'Esta página: como usar o painel, o que significa cada número e com quem falar.',
      },
    ],
  },
]

/**
 * Os grupos do menu com só os itens que a pessoa pode abrir, pela lista de permissões do /auth/me (basta uma
 * delas), nunca pelo nome do perfil. O grupo que fica sem nenhum item não aparece. A Ajuda não exige permissão:
 * aparece para todos, no fim.
 */
export function gruposDoMenu(permissoes: readonly Permissao[]): GrupoDoMenu[] {
  return MENU.map((grupo) => ({
    ...grupo,
    itens: grupo.itens.filter(
      (item) => !item.permissoes || item.permissoes.some((p) => permissoes.includes(p)),
    ),
  })).filter((grupo) => grupo.itens.length > 0)
}

/** Quantos lugares a barra de baixo do celular tem: quatro cabem em 360 px, mesmo com o texto em 130%. */
export const LUGARES_NA_BARRA = 4

/**
 * O que vai na barra de baixo do celular, como a de um aplicativo. Quando todos os itens que a pessoa pode abrir
 * cabem nela, vão todos, e a barra fica sem o "Menu" (a Ouvidoria e o Visualizador). Quando não cabem, os
 * primeiros, na ordem do menu, viram atalhos, e o último lugar é o "Menu", com o menu inteiro: `noMenu` são os
 * itens que só se abrem por ele.
 */
export function barraDoCelular(permissoes: readonly Permissao[]): {
  atalhos: ItemDoMenu[]
  noMenu: ItemDoMenu[]
} {
  const itens = gruposDoMenu(permissoes).flatMap((grupo) => grupo.itens)
  if (itens.length <= LUGARES_NA_BARRA) return { atalhos: itens, noMenu: [] }
  return { atalhos: itens.slice(0, LUGARES_NA_BARRA - 1), noMenu: itens.slice(LUGARES_NA_BARRA - 1) }
}
