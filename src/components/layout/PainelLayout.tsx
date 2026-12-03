import { ChevronDown, KeyRound, LogOut, Menu } from 'lucide-react'
import { Suspense, useEffect, useId, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import logo from '@/assets/logo.png'
import { MenuAcessibilidade } from '@/components/MenuAcessibilidade'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { Toaster } from '@/components/ui/sonner'
import { sair } from '@/features/auth/api'
import { ROTULO_PERFIL } from '@/lib/rotulos'
import { cn } from '@/lib/utils'
import { useSessao } from '@/stores/sessao'
import { gruposDoMenu, type ItemDoMenu } from './menu'

const SEM_PERMISSOES: never[] = []

function ListaDoMenu({
  itens,
  rotuladaPor,
  className,
  aoNavegar,
}: {
  itens: ItemDoMenu[]
  /** o id do título do grupo, que o leitor de tela lê como o nome da lista */
  rotuladaPor?: string
  className?: string
  aoNavegar?: () => void
}) {
  return (
    <ul aria-labelledby={rotuladaPor} className={cn('grid gap-1', className)}>
      {itens.map(({ para, rotulo, icone: Icone }) => (
        <li key={para}>
          <NavLink
            to={para}
            end={para === '/painel'}
            onClick={aoNavegar}
            className={({ isActive }) =>
              cn(
                'flex min-h-11 items-center gap-3 rounded-lg px-3 text-[0.9375rem] transition-colors',
                isActive
                  ? 'bg-secondary font-semibold text-foreground'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground',
              )
            }
          >
            <Icone aria-hidden className="size-5 shrink-0" />
            {rotulo}
          </NavLink>
        </li>
      ))}
    </ul>
  )
}

/**
 * O menu mostra só o que o usuário pode acessar, pela lista de permissões do /auth/me, em grupos com título, e a
 * Ajuda, no fim. Quando os grupos não cabem na altura da tela (o texto em 130% num notebook, ou o celular), eles
 * rolam sozinhos, e a Ajuda continua à vista embaixo deles.
 */
function Navegacao({ aoNavegar }: { aoNavegar?: () => void }) {
  const permissoes = useSessao((s) => s.sessao?.permissoes ?? SEM_PERMISSOES)
  const grupos = gruposDoMenu(permissoes)
  // o menu aparece duas vezes (o lateral e o do celular): cada um com os próprios ids
  const id = useId()
  const rolagem = useRef<HTMLDivElement>(null)
  const { pathname } = useLocation()

  // ao abrir o menu ou trocar de página, o item da página atual fica à vista dentro da rolagem
  useEffect(() => {
    const caixa = rolagem.current
    const ativo = caixa?.querySelector('[aria-current="page"]')
    if (!caixa || !ativo) return
    const limites = caixa.getBoundingClientRect()
    const item = ativo.getBoundingClientRect()
    if (item.bottom > limites.bottom) caixa.scrollTop += item.bottom - limites.bottom + 8
    else if (item.top < limites.top) caixa.scrollTop -= limites.top - item.top + 8
  }, [pathname])

  return (
    <nav aria-label="Menu do painel" className="flex min-h-0 flex-1 flex-col">
      {/* a folga em volta deixa o contorno do foco inteiro, sem o corte da rolagem */}
      <div
        ref={rolagem}
        className="-mx-2 -mt-1.5 grid min-h-0 content-start gap-5 overflow-y-auto overscroll-contain px-2 py-1.5 [scrollbar-width:thin]"
      >
        {grupos
          .filter((grupo) => grupo.titulo)
          .map((grupo, i) => (
            <div key={grupo.titulo} className="grid gap-1.5">
              <p
                id={`${id}-${i}`}
                className="px-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase"
              >
                {grupo.titulo}
              </p>
              <ListaDoMenu itens={grupo.itens} rotuladaPor={`${id}-${i}`} aoNavegar={aoNavegar} />
            </div>
          ))}
      </div>
      {grupos
        .filter((grupo) => !grupo.titulo)
        .map((grupo) => (
          <ListaDoMenu
            key={grupo.itens[0].para}
            itens={grupo.itens}
            className="mt-3 shrink-0 border-t pt-3"
            aoNavegar={aoNavegar}
          />
        ))}
    </nav>
  )
}

function MenuDoUsuario() {
  const navegar = useNavigate()
  const sessao = useSessao((s) => s.sessao)

  if (!sessao) return null
  const { usuario, setores, todosSetores } = sessao

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {/* encolhe e corta o nome quando não cabe, como no celular com o texto em 130%: sem isso, o cabeçalho
            passava da largura da tela e o navegador encolhia a página inteira */}
        <Button
          variant="ghost"
          className="h-auto min-h-11 max-w-full min-w-0 shrink gap-2 px-2 py-1 text-left"
        >
          <span className="min-w-0">
            <span className="block truncate font-semibold">{usuario.nome}</span>
            <span className="block truncate text-xs font-normal text-muted-foreground">
              {ROTULO_PERFIL[usuario.perfil]}
              {/* quem não vê todos os setores enxerga aqui quais são os seus */}
              {!todosSetores && `: ${setores.map((s) => s.nome).join(', ') || 'nenhum setor vinculado'}`}
            </span>
          </span>
          <ChevronDown aria-hidden className="shrink-0" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-60">
        <DropdownMenuItem className="min-h-10" onSelect={() => navegar('/painel/senha')}>
          <KeyRound aria-hidden />
          Trocar senha
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="min-h-10" onSelect={() => void sair().then(() => navegar('/login'))}>
          <LogOut aria-hidden />
          Sair
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** Moldura do painel: menu lateral no computador, recolhível no celular e no tablet. */
export default function PainelLayout() {
  const [menuAberto, setMenuAberto] = useState(false)
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-card focus:px-4 focus:py-2"
      >
        Pular para o conteúdo
      </a>

      <aside className="sticky top-0 hidden h-dvh flex-col gap-6 border-r bg-card p-4 lg:flex print:hidden">
        <img
          src={logo}
          alt="FHDOD, Fundação Hospitalar Dr. Oswaldo Diesel"
          width={450}
          height={150}
          className="h-11 w-auto shrink-0 self-start"
        />
        <Navegacao />
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-card px-3 sm:px-6 print:hidden">
          <Sheet open={menuAberto} onOpenChange={setMenuAberto}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Abrir o menu">
                <Menu aria-hidden className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 gap-6 p-4">
              <SheetHeader className="shrink-0 p-0">
                <SheetTitle>
                  <img src={logo} alt="FHDOD" width={450} height={150} className="h-10 w-auto" />
                </SheetTitle>
                <SheetDescription className="sr-only">Menu do painel</SheetDescription>
              </SheetHeader>
              <Navegacao aoNavegar={() => setMenuAberto(false)} />
            </SheetContent>
          </Sheet>
          <img src={logo} alt="" width={450} height={150} className="h-8 w-auto lg:hidden" />
          <div className="ml-auto flex min-w-0 items-center gap-1">
            <MenuAcessibilidade />
            <MenuDoUsuario />
          </div>
        </header>

        <main id="conteudo" className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Suspense fallback={<Skeleton className="mx-auto h-64 w-full max-w-6xl" />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
      <Toaster position="top-center" />
    </div>
  )
}
