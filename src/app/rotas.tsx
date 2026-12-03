import { lazy, type ReactNode } from 'react'
import { Navigate, replace, type RouteObject } from 'react-router'
import type { Permissao } from '@/lib/api/tipos'
import { ErroInesperado, NaoEncontrada, Raiz } from './Raiz'

// Uma área por arquivo baixado: quem abre a pesquisa pelo QR Code não baixa nada do painel.
const PesquisaPage = lazy(() => import('@/features/pesquisa/pages/PesquisaPage'))
const PesquisaGeralPage = lazy(() => import('@/features/pesquisa/pages/PesquisaGeralPage'))
const TotemPage = lazy(() => import('@/features/pesquisa/pages/TotemPage'))
const TvPage = lazy(() => import('@/features/tv-wall/pages/TvPage'))
const LoginPage = lazy(() => import('@/features/auth/pages/LoginPage'))
const SenhaPage = lazy(() => import('@/features/auth/pages/SenhaPage'))
const PainelLayout = lazy(() => import('@/components/layout/PainelLayout'))
const DashboardPage = lazy(() => import('@/features/dashboard/pages/DashboardPage'))
const RespostasPage = lazy(() => import('@/features/respostas/pages/RespostasPage'))
const ContatosPage = lazy(() => import('@/features/contatos/pages/ContatosPage'))
const SetoresPage = lazy(() => import('@/features/setores/pages/SetoresPage'))
const PerguntasPage = lazy(() => import('@/features/perguntas/pages/PerguntasPage'))
const CategoriasPage = lazy(() => import('@/features/cadastros/pages/CategoriasPage'))
const TurnosPage = lazy(() => import('@/features/cadastros/pages/TurnosPage'))
const UsuariosPage = lazy(() => import('@/features/usuarios/pages/UsuariosPage'))
const TelasTvPage = lazy(() => import('@/features/tv-wall/pages/TelasTvPage'))
const AuditoriaPage = lazy(() => import('@/features/auditoria/pages/AuditoriaPage'))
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
      { path: '/tv', element: <TvPage /> },
      { path: '/login', element: <LoginPage /> },
      {
        path: '/painel',
        element: <ExigeSessao />,
        children: [
          { path: 'senha', element: <SenhaPage /> },
          // o endereço de antes da divisão em Categorias e Turnos, para os links salvos continuarem abrindo;
          // troca o endereço no histórico, e o "Voltar" não cai de novo aqui
          { path: 'cadastros', loader: () => replace('/painel/categorias') },
          {
            element: <PainelLayout />,
            children: [
              { index: true, element: com(['dashboard:ver'], <DashboardPage />) },
              { path: 'respostas', element: com(['respostas:ver'], <RespostasPage />) },
              { path: 'contatos', element: com(['contatos:ver'], <ContatosPage />) },
              // o gestor entra aqui só para chegar às perguntas e ao QR Code dos seus setores
              {
                path: 'setores',
                element: com(['setores:gerenciar', 'perguntas:gerenciar'], <SetoresPage />),
              },
              { path: 'setores/:id/perguntas', element: com(['perguntas:gerenciar'], <PerguntasPage />) },
              { path: 'categorias', element: com(['categorias:gerenciar'], <CategoriasPage />) },
              { path: 'turnos', element: com(['turnos:gerenciar'], <TurnosPage />) },
              { path: 'usuarios', element: com(['usuarios:gerenciar'], <UsuariosPage />) },
              { path: 'tv', element: com(['tvwall:gerenciar'], <TelasTvPage />) },
              { path: 'auditoria', element: com(['auditoria:ver'], <AuditoriaPage />) },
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
