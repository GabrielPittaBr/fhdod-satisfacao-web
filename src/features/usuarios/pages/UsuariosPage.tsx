import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { KeyRound, Pencil, Plus, Send } from 'lucide-react'
import { useRef, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { z } from 'zod'
import { CampoCopiavel, Confirmacao, DialogoFormulario } from '@/components/crud'
import { CampoSelecao, CampoTexto, ErroDoFormulario } from '@/components/formulario'
import { Bloco, Consulta, Pagina } from '@/components/layout/Pagina'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { listarSetores } from '@/features/setores/api'
import { mensagemDeErro } from '@/lib/api/erro'
import type { Perfil, Usuario } from '@/lib/api/tipos'
import { dataHora } from '@/lib/format'
import { O_QUE_O_PERFIL_FAZ, ROTULO_PERFIL } from '@/lib/rotulos'
import { aplicarErroDaApi, useSalvar } from '@/lib/salvar'
import { cn } from '@/lib/utils'
import { useSessao } from '@/stores/sessao'
import {
  alterarStatusUsuario,
  criarUsuario,
  definirSetores,
  editarUsuario,
  gerarConvite,
  listarUsuarios,
  redefinirSenha,
} from '../api'
import { type DadosDoConvite, JanelaDoConvite } from '../components/JanelaDoConvite'
import { podeGerarConvite, seloDaSenha } from '../convite'

const PERFIS = Object.keys(ROTULO_PERFIL) as Perfil[]
/** Estes perfis enxergam só os setores vinculados; os outros veem todos. */
const PERFIS_POR_SETOR: Perfil[] = ['GESTOR', 'VISUALIZADOR']

const esquema = z.object({
  nome: z.string().trim().min(3, 'Informe o nome completo'),
  email: z.email('Digite um e-mail válido'),
  perfil: z.enum(['SUPER_ADMIN', 'GESTOR', 'OUVIDORIA', 'VISUALIZADOR']),
  setorIds: z.array(z.string()),
})
type Dados = z.infer<typeof esquema>

function Formulario({
  usuario,
  aoFechar,
  aoCriar,
}: {
  usuario: Usuario | null
  aoFechar: () => void
  aoCriar: (convite: DadosDoConvite) => void
}) {
  const setores = useQuery({ queryKey: ['setores'], queryFn: listarSetores })
  // a API recusa (409): o Super Admin que se rebaixasse perderia o acesso aos usuários
  const propriaConta = useSessao((s) => usuario !== null && s.sessao?.usuario.id === usuario.id)
  const form = useForm<Dados>({
    resolver: zodResolver(esquema),
    defaultValues: {
      nome: usuario?.nome ?? '',
      email: usuario?.email ?? '',
      perfil: usuario?.perfil ?? 'GESTOR',
      setorIds: usuario?.setorIds.map(String) ?? [],
    },
  })
  const erros = form.formState.errors
  const perfil = useWatch({ control: form.control, name: 'perfil' })
  const porSetor = PERFIS_POR_SETOR.includes(perfil)

  const salvar = useSalvar(
    async (d: Dados) => {
      const setorIds = PERFIS_POR_SETOR.includes(d.perfil) ? d.setorIds.map(Number) : []
      if (usuario) {
        await editarUsuario(usuario.id, { nome: d.nome, perfil: d.perfil })
        await definirSetores(usuario.id, setorIds)
        return null
      }
      const criado = await criarUsuario({ nome: d.nome, email: d.email, perfil: d.perfil })
      const convite: DadosDoConvite = { nome: criado.usuario.nome, convite: criado.convite }
      // A conta já existe e o convite não volta mais: se os setores falharem, ele aparece mesmo assim, com o
      // aviso para escolher os setores de novo em "Editar".
      if (setorIds.length > 0) {
        try {
          await definirSetores(criado.usuario.id, setorIds)
        } catch (erro) {
          return { ...convite, erroNosSetores: mensagemDeErro(erro) }
        }
      }
      return convite
    },
    {
      recarregar: ['usuarios'],
      sucesso: usuario ? 'Usuário atualizado' : undefined,
      aoConcluir: (convite) => {
        aoFechar()
        if (convite) aoCriar(convite)
      },
      aoFalhar: (erro) => aplicarErroDaApi(form, erro),
    },
  )

  return (
    <DialogoFormulario
      aberto
      aoFechar={aoFechar}
      titulo={usuario ? `Editar ${usuario.nome}` : 'Novo usuário'}
      descricao={
        usuario
          ? 'O e-mail não muda. Para trocar a senha, use "Redefinir senha".'
          : 'O sistema cria um convite: você manda o link e passa o código, e a pessoa cria a própria senha.'
      }
      rotuloSalvar={usuario ? 'Salvar usuário' : 'Criar usuário'}
      salvando={salvar.isPending}
      aoEnviar={form.handleSubmit((d) => salvar.mutate(d))}
    >
      <CampoTexto
        rotulo="Nome completo"
        autoComplete="off"
        erro={erros.nome?.message}
        {...form.register('nome')}
      />
      <CampoTexto
        rotulo="E-mail"
        type="email"
        autoComplete="off"
        spellCheck={false}
        disabled={!!usuario}
        erro={erros.email?.message}
        {...form.register('email')}
      />
      <CampoSelecao
        rotulo="Perfil"
        disabled={propriaConta}
        dica={
          propriaConta
            ? `${O_QUE_O_PERFIL_FAZ[perfil]} Você não pode mudar o próprio perfil.`
            : O_QUE_O_PERFIL_FAZ[perfil]
        }
        erro={erros.perfil?.message}
        {...form.register('perfil')}
      >
        {PERFIS.map((p) => (
          <option key={p} value={p}>
            {ROTULO_PERFIL[p]}
          </option>
        ))}
      </CampoSelecao>
      {porSetor && (
        <fieldset className="grid gap-2">
          <legend className="mb-1 text-sm font-medium">Setores que esta pessoa acompanha</legend>
          {setores.data?.map((s) => (
            <label
              key={s.id}
              className="flex min-h-10 cursor-pointer items-center gap-3 rounded-lg border px-3 has-checked:border-primary has-checked:bg-secondary"
            >
              <input
                type="checkbox"
                value={s.id}
                className="size-5 accent-primary"
                {...form.register('setorIds')}
              />
              {s.nome}
              {!s.ativo && <span className="text-sm text-muted-foreground">(inativo)</span>}
            </label>
          ))}
        </fieldset>
      )}
      <ErroDoFormulario mensagem={erros.root?.message} />
    </DialogoFormulario>
  )
}

interface Senha {
  nome: string
  email: string
  senha: string
}

/** A senha provisória de "Redefinir senha" aparece uma única vez, logo depois de criada. */
function SenhaProvisoria({ dados, aoFechar }: { dados: Senha; aoFechar: () => void }) {
  return (
    <Dialog open onOpenChange={(abrir) => !abrir && aoFechar()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Senha provisória de {dados.nome}</DialogTitle>
          <DialogDescription>
            Anote ou copie agora: ela não aparece de novo. No primeiro acesso, o sistema pede uma senha nova.
          </DialogDescription>
        </DialogHeader>
        <CampoCopiavel rotulo="E-mail" valor={dados.email} />
        <CampoCopiavel rotulo="Senha provisória" valor={dados.senha} />
        <DialogFooter>
          <Button onClick={aoFechar}>Já anotei</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/** O selo de quem ainda não criou a senha: convite pendente, vencido, bloqueado ou senha provisória. */
function SeloDaConta({ usuario }: { usuario: Usuario }) {
  const selo = seloDaSenha(usuario)
  if (!selo) return null
  return (
    <span
      className={cn(
        'rounded-md border px-1.5 text-xs leading-6 font-medium',
        selo.aviso ? 'border-aviso-borda bg-aviso-fundo text-aviso' : 'border-input/50',
      )}
    >
      {selo.texto}
    </span>
  )
}

/** /painel/usuarios: quem entra no painel e o que cada pessoa enxerga. */
export default function UsuariosPage() {
  const consulta = useQuery({ queryKey: ['usuarios'], queryFn: listarUsuarios })
  const setores = useQuery({ queryKey: ['setores'], queryFn: listarSetores })
  const meuId = useSessao((s) => s.sessao?.usuario.id)
  const [editando, setEditando] = useState<Usuario | 'novo' | null>(null)
  const [senha, setSenha] = useState<Senha | null>(null)
  const [convite, setConvite] = useState<DadosDoConvite | null>(null)
  const [redefinindo, setRedefinindo] = useState<Usuario | null>(null)
  const [reconvidando, setReconvidando] = useState<Usuario | null>(null)
  // o botão que começou a ação: o foco volta a ele quando a janela do convite fecha
  const quemAbriu = useRef<HTMLElement>(null)

  const status = useSalvar(
    ({ id, ativo }: { id: number; ativo: boolean }) => alterarStatusUsuario(id, ativo),
    {
      recarregar: ['usuarios'],
      sucesso: 'Situação do usuário atualizada',
    },
  )
  const redefinicao = useSalvar(
    async (u: Usuario) => ({ nome: u.nome, email: u.email, senha: await redefinirSenha(u.id) }),
    {
      recarregar: ['usuarios'],
      aoConcluir: setSenha,
    },
  )
  const novoConvite = useSalvar(
    async (u: Usuario): Promise<DadosDoConvite> => ({ nome: u.nome, convite: await gerarConvite(u.id) }),
    {
      recarregar: ['usuarios'],
      aoConcluir: setConvite,
    },
  )
  const nomesDosSetores = (ids: number[]) =>
    ids
      .map((id) => setores.data?.find((s) => s.id === id)?.nome)
      .filter(Boolean)
      .join(', ')

  return (
    <Pagina
      titulo="Usuários"
      descricao="Cada pessoa vê só o que o seu perfil permite. Desativar alguém encerra as sessões abertas na hora."
      acoes={
        <Button
          onClick={(evento) => {
            quemAbriu.current = evento.currentTarget
            setEditando('novo')
          }}
        >
          <Plus aria-hidden />
          Novo usuário
        </Button>
      }
    >
      <Bloco>
        <Consulta consulta={consulta} altura="h-80">
          {(usuarios) => (
            <ul className="grid gap-3">
              {usuarios.map((u) => (
                <li
                  key={u.id}
                  className={cn(
                    'grid gap-3 rounded-lg border p-4 lg:grid-cols-[1fr_auto] lg:items-center',
                    !u.ativo && 'bg-muted',
                  )}
                >
                  <div className="min-w-0">
                    <h2 className="flex flex-wrap items-center gap-2 font-semibold">
                      {u.nome}
                      <span className="rounded-md border border-input/50 px-1.5 text-xs leading-6 font-medium">
                        {ROTULO_PERFIL[u.perfil]}
                      </span>
                      {!u.ativo && (
                        <span className="rounded-md border border-aviso-borda bg-aviso-fundo px-1.5 text-xs leading-6 font-medium text-aviso">
                          Inativo
                        </span>
                      )}
                      <SeloDaConta usuario={u} />
                    </h2>
                    <p className="text-sm break-all text-muted-foreground">{u.email}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {PERFIS_POR_SETOR.includes(u.perfil)
                        ? `Setores: ${nomesDosSetores(u.setorIds) || 'nenhum vinculado ainda'}.`
                        : 'Todos os setores.'}{' '}
                      {u.ultimoLoginEm
                        ? `Último acesso em ${dataHora(u.ultimoLoginEm)}.`
                        : 'Ainda não entrou.'}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="outline" onClick={() => setEditando(u)}>
                      <Pencil aria-hidden />
                      Editar
                    </Button>
                    {podeGerarConvite(u) && (
                      <Button
                        variant="outline"
                        disabled={novoConvite.isPending}
                        onClick={(evento) => {
                          quemAbriu.current = evento.currentTarget
                          setReconvidando(u)
                        }}
                      >
                        <Send aria-hidden />
                        Gerar novo convite
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      disabled={redefinicao.isPending}
                      onClick={() => setRedefinindo(u)}
                    >
                      <KeyRound aria-hidden />
                      Redefinir senha
                    </Button>
                    <Button
                      variant="outline"
                      disabled={status.isPending || u.id === meuId}
                      onClick={() => status.mutate({ id: u.id, ativo: !u.ativo })}
                    >
                      {u.ativo ? 'Desativar' : 'Ativar'}
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Consulta>
      </Bloco>

      {editando && (
        <Formulario
          usuario={editando === 'novo' ? null : editando}
          aoFechar={() => setEditando(null)}
          aoCriar={setConvite}
        />
      )}
      <Confirmacao
        aberta={redefinindo !== null}
        aoFechar={() => setRedefinindo(null)}
        titulo={redefinindo ? 'Redefinir a senha de ' + redefinindo.nome + '?' : 'Redefinir a senha?'}
        descricao="A senha atual deixa de valer e as sessões abertas desta pessoa são encerradas. O sistema mostra uma senha provisória para você entregar a ela."
        rotuloConfirmar="Redefinir senha"
        aoConfirmar={() => redefinindo && redefinicao.mutate(redefinindo)}
      />
      <Confirmacao
        aberta={reconvidando !== null}
        aoFechar={() => setReconvidando(null)}
        titulo={reconvidando ? 'Gerar novo convite para ' + reconvidando.nome + '?' : 'Gerar novo convite?'}
        descricao={
          reconvidando?.convite
            ? 'O link do convite anterior deixa de funcionar. O sistema mostra o link e o código novos para você mandar.'
            : 'A senha provisória deixa de funcionar. O sistema mostra o link e o código do convite para você mandar.'
        }
        rotuloConfirmar="Gerar novo convite"
        aoConfirmar={() => reconvidando && novoConvite.mutate(reconvidando)}
      />
      {convite && (
        <JanelaDoConvite
          dados={convite}
          aoFechar={() => setConvite(null)}
          focoReserva={() => quemAbriu.current}
        />
      )}
      {senha && <SenhaProvisoria dados={senha} aoFechar={() => setSenha(null)} />}
    </Pagina>
  )
}
