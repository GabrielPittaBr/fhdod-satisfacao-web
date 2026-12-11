import { lazy, type ReactNode } from 'react'
import { Navigate, replace, type RouteObject } from 'react-router'
import { enderecoDasPerguntas } from '@/features/perguntas/setor'
import type { Permissao } from '@/lib/api/tipos'
import { ErroInesperado, NaoEncontrada, Raiz } from './Raiz'

// Uma área por arquivo baixado: quem abre a pesquisa pelo QR Code não baixa nada do painel.
const PesquisaPage = lazy(() => import('@/features/pesquisa/pages/PesquisaPage'))
const PesquisaGeralPage = lazy(() => import('@/features/pesquisa/pages/PesquisaGeralPage'))
const TotemPage = lazy(() => import('@/features/pesquisa/pages/TotemPage'))
const TotemGeralPage = lazy(() => import('@/features/pesquisa/pages/TotemGeralPage'))
const TvPage = lazy(() => import('@/features/tv-wall/pages/TvPage'))
const LoginPage = lazy(() => import('@/features/auth/pages/LoginPage'))
const SenhaPage = lazy(() => import('@/features/auth/pages/SenhaPage'))
const ConvitePage = lazy(() => import('@/features/auth/pages/ConvitePage'))
const PainelLayout = lazy(() => import('@/components/layout/PainelLayout'))
const DashboardPage = lazy(() => import('@/features/dashboard/pages/DashboardPage'))
const RespostasPage = lazy(() => import('@/features/respostas/pages/RespostasPage'))
const ContatosPage = lazy(() => import('@/features/contatos/pages/ContatosPage'))
const SetoresPage = lazy(() => import('@/features/setores/pages/SetoresPage'))
const PerguntasPage = lazy(() => import('@/features/perguntas/pages/PerguntasPage'))
const CategoriasPage = lazy(() => import('@/features/cadastros/pages/CategoriasPage'))
const TurnosPage = lazy(() => import('@/features/cadastros/pages/TurnosPage'))
const UsuariosPage = lazy(() => import('@/features/usuarios/pages/UsuariosPage'))
const EscalasPage = lazy(() => import('@/features/escalas/pages/EscalasPage'))
const TelasTvPage = lazy(() => import('@/features/tv-wall/pages/TelasTvPage'))
const AuditoriaPage = lazy(() => import('@/features/auditoria/pages/AuditoriaPage'))
const ConfiguracoesPage = lazy(() => import('@/features/configuracoes/pages/ConfiguracoesPage'))
const AjudaPage = lazy(() => import('@/features/ajuda/pages/AjudaPage'))
const ExigeSessao = lazy(() => import('./guards').then((m) => ({ default: m.ExigeSessao })))
const ExigePermissao = lazy(() => import('./guards').then((m) => ({ default: m.ExigePermissao })))

/** O acesso depende da lista de permissões do /auth/me (basta uma delas), não do nome do perfil. */
const com = (permissoes: Permissao[], pagina: ReactNode) => (
  <ExigePermissao permissoes={permissoes}>{pagina}</ExigePermissao>
)

/**
 * As rotas do site, fora do `createBrowserRouter` (em `router.ts`) para os testes abrirem cada endereço num
 * roteador em memória. As páginas do painel pedem as mesmas permissões dos itens do menu (`menu.ts`).
 */
export const rotas: RouteObject[] = [
  {
    element: <Raiz />,
    errorElement: <ErroInesperado />,
    children: [
      { path: '/', element: <Navigate to="/login" replace /> },
      { path: '/s/:setor', element: <PesquisaPage /> },
      // o link geral, que substitui o do Google Forms: a pessoa escolhe os setores
      { path: '/avaliar', element: <PesquisaGeralPage /> },
      { path: '/totem/:setor', element: <TotemPage /> },
      // a pesquisa geral no aparelho do hospital que atende todos os setores
      { path: '/totem', element: <TotemGeralPage /> },
      { path: '/tv', element: <TvPage /> },
      { path: '/login', element: <LoginPage /> },
      // quem recebeu o convite cria a própria senha; o token vem depois do #, como o da TV
      { path: '/convite', element: <ConvitePage /> },
      {
        path: '/painel',
        element: <ExigeSessao />,
        children: [
          { path: 'senha', element: <SenhaPage /> },
          // os endereços de antes das páginas próprias de Categorias, Turnos e Perguntas, para os links salvos
          // continuarem abrindo; trocam o endereço no histórico, e o "Voltar" não cai de novo aqui
          { path: 'cadastros', loader: () => replace('/painel/categorias') },
          {
            path: 'setores/:id/perguntas',
            loader: ({ params }) => replace(enderecoDasPerguntas(params.id ?? '')),
          },
          {
            element: <PainelLayout />,
            children: [
              { index: true, element: com(['dashboard:ver'], <DashboardPage />) },
              { path: 'respostas', element: com(['respostas:ver'], <RespostasPage />) },
              { path: 'contatos', element: com(['contatos:ver'], <ContatosPage />) },
              { path: 'setores', element: com(['setores:gerenciar'], <SetoresPage />) },
              // o setor escolhido fica no endereço: /painel/perguntas?setor=3
              { path: 'perguntas', element: com(['perguntas:gerenciar'], <PerguntasPage />) },
              { path: 'categorias', element: com(['categorias:gerenciar'], <CategoriasPage />) },
              { path: 'turnos', element: com(['turnos:gerenciar'], <TurnosPage />) },
              { path: 'usuarios', element: com(['usuarios:gerenciar'], <UsuariosPage />) },
              { path: 'escalas', element: com(['escalas:gerenciar'], <EscalasPage />) },
              { path: 'tv', element: com(['tvwall:gerenciar'], <TelasTvPage />) },
              { path: 'auditoria', element: com(['auditoria:ver'], <AuditoriaPage />) },
              { path: 'configuracoes', element: com(['configuracoes:gerenciar'], <ConfiguracoesPage />) },
              // a ajuda é de todos os perfis: cada seção aparece pelas permissões de quem lê
              { path: 'ajuda', element: <AjudaPage /> },
              { path: '*', element: <NaoEncontrada /> },
            ],
          },
        ],
      },
      { path: '*', element: <NaoEncontrada /> },
    ],
  },
]
