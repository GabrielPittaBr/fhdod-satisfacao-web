import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { CircleQuestionMark, KeyRound, Plus, Trash2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router'
import { z } from 'zod'
import { Confirmacao, DialogoFormulario } from '@/components/crud'
import { CampoTexto, ErroDoFormulario } from '@/components/formulario'
import { Bloco, Consulta, Pagina } from '@/components/layout/Pagina'
import { Button } from '@/components/ui/button'
import { dataHora } from '@/lib/format'
import { linkDaTv, linkParaLer } from '@/lib/links'
import { aplicarErroDaApi, useSalvar } from '@/lib/salvar'
import { cn } from '@/lib/utils'
import type { TelaTv } from '@/lib/api/tipos'
import { alterarStatusTela, criarTela, excluirTela, gerarCodigo, listarTelas } from '../api'
import { JanelaDoCodigo, type DadosDoCodigo } from '../components/JanelaDoCodigo'
import { avisoDaExclusao } from '../exclusao'
import { avisoDoCodigoPendente, podeGerarCodigo } from '../instrucoes'

const esquema = z.object({ nome: z.string().trim().min(2, 'Informe onde a tela fica') })
type Dados = z.infer<typeof esquema>

function Formulario({
  aoFechar,
  aoCriar,
}: {
  aoFechar: () => void
  aoCriar: (dados: DadosDoCodigo) => void
}) {
  const form = useForm<Dados>({ resolver: zodResolver(esquema), defaultValues: { nome: '' } })
  const salvar = useSalvar((d: Dados) => criarTela(d.nome), {
    recarregar: ['tv-telas'],
    aoConcluir: ({ tela, token, codigo }) => {
      aoFechar()
      // o código é o caminho principal; o token do link fica na janela como alternativa
      aoCriar({ nome: tela.nome, codigo, token, jaAberta: false })
    },
    aoFalhar: (erro) => aplicarErroDaApi(form, erro),
  })
  return (
    <DialogoFormulario
      aberto
      aoFechar={aoFechar}
      titulo="Nova tela de TV"
      descricao="Cada TV tem a sua tela. Assim dá para desligar uma sem afetar as outras."
      rotuloSalvar="Criar tela"
      salvando={salvar.isPending}
      aoEnviar={form.handleSubmit((d) => salvar.mutate(d))}
    >
      <CampoTexto
        rotulo="Onde a tela fica"
        dica="Exemplo: Recepção principal"
        erro={form.formState.errors.nome?.message}
        {...form.register('nome')}
      />
      <ErroDoFormulario mensagem={form.formState.errors.root?.message} />
    </DialogoFormulario>
  )
}

/**
 * /painel/tv: telas de TV Wall. A TV entra no ar pelo código de 6 números, digitado em `/tv` (ticket 31). O código,
 * e o link com o token na tela nova, aparecem uma única vez, na janela do código.
 */
export default function TelasTvPage() {
  // a lista se atualiza sozinha: quem acabou de digitar o código na TV vê o "Último acesso" aparecer aqui, e o
  // aviso do código pendente sumir
  const consulta = useQuery({ queryKey: ['tv-telas'], queryFn: listarTelas, refetchInterval: 15_000 })
  const [criando, setCriando] = useState(false)
  const [codigo, setCodigo] = useState<DadosDoCodigo | null>(null)
  // o botão que abriu a janela do código: o foco volta a ele quando ela fecha
  const quemAbriu = useRef<HTMLElement>(null)
  const novoCodigo = useSalvar(
    async (tela: TelaTv): Promise<DadosDoCodigo> => ({
      nome: tela.nome,
      codigo: (await gerarCodigo(tela.id)).codigo,
      jaAberta: tela.ultimoAcessoEm !== null,
    }),
    { recarregar: ['tv-telas'], aoConcluir: setCodigo },
  )
  const status = useSalvar(({ id, ativa }: { id: number; ativa: boolean }) => alterarStatusTela(id, ativa), {
    recarregar: ['tv-telas'],
    sucesso: 'Situação da tela atualizada',
  })
  const [excluindo, setExcluindo] = useState<TelaTv | null>(null)
  // o "Excluir" que abriu a confirmação some junto com a tela: o foco vai para o "Nova tela", e não se perde
  const novaTela = useRef<HTMLButtonElement>(null)
  const exclusao = useSalvar((tela: TelaTv) => excluirTela(tela.id), {
    recarregar: ['tv-telas'],
    sucesso: 'Tela excluída',
  })
  const aviso = excluindo ? avisoDaExclusao(excluindo) : null

  return (
    <Pagina
      titulo="Telas de TV"
      descricao={`A TV mostra só números gerais: nunca comentários, reclamações ou telefones. Para colocar uma TV no ar, abra ${linkParaLer(linkDaTv())} no navegador dela e digite o código que aparece aqui. Trocou de aparelho, ou o código caiu em mãos erradas? Gere outro código e digite na TV certa: a anterior para de mostrar os números. Desativar só pausa a tela.`}
      acoes={
        <>
          {/* à vista para quem já fechou a janela do código: o passo a passo fica na Ajuda */}
          <Button variant="outline" asChild>
            <Link to="/painel/ajuda#tv">
              <CircleQuestionMark aria-hidden />
              Como colocar na TV
            </Link>
          </Button>
          <Button
            ref={novaTela}
            onClick={(evento) => {
              quemAbriu.current = evento.currentTarget
              setCriando(true)
            }}
          >
            <Plus aria-hidden />
            Nova tela
          </Button>
        </>
      }
    >
      <Bloco>
        <Consulta
          consulta={consulta}
          altura="h-40"
          vazio={(telas) => telas.length === 0}
          textoVazio="Nenhuma tela criada. Crie uma para gerar o código da TV."
        >
          {(telas) => (
            <ul className="grid gap-3">
              {telas.map((tela) => {
                const pendente = avisoDoCodigoPendente(tela)
                return (
                  <li
                    key={tela.id}
                    className={cn(
                      'flex flex-wrap items-center gap-3 rounded-lg border p-4',
                      !tela.ativa && 'bg-muted',
                    )}
                  >
                    <div className="min-w-0 flex-1 basis-56">
                      <h2 className="flex flex-wrap items-center gap-2 font-semibold">
                        {tela.nome}
                        <span
                          className={cn(
                            'rounded-md border px-1.5 text-xs leading-6 font-medium',
                            tela.ativa ? 'border-input/50' : 'border-aviso-borda bg-aviso-fundo text-aviso',
                          )}
                        >
                          {tela.ativa ? 'Ativa' : 'Desativada: a TV não abre'}
                        </span>
                      </h2>
                      <p className="text-sm text-muted-foreground">
                        {tela.ultimoAcessoEm
                          ? `Último acesso em ${dataHora(tela.ultimoAcessoEm)}.`
                          : 'Ainda não foi aberta em nenhuma TV.'}
                      </p>
                      {pendente && <p className="text-sm font-medium">{pendente}.</p>}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {podeGerarCodigo(tela) && (
                        <Button
                          variant="outline"
                          disabled={novoCodigo.isPending || exclusao.isPending}
                          aria-label={`Gerar código para a tela ${tela.nome}`}
                          onClick={(evento) => {
                            quemAbriu.current = evento.currentTarget
                            novoCodigo.mutate(tela)
                          }}
                        >
                          <KeyRound aria-hidden />
                          Gerar código
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        disabled={status.isPending || exclusao.isPending}
                        onClick={() => status.mutate({ id: tela.id, ativa: !tela.ativa })}
                      >
                        {tela.ativa ? 'Desativar' : 'Ativar de novo'}
                      </Button>
                      <Button
                        variant="outline"
                        disabled={exclusao.isPending}
                        aria-label={`Excluir a tela ${tela.nome}`}
                        onClick={() => setExcluindo(tela)}
                      >
                        <Trash2 aria-hidden />
                        Excluir
                      </Button>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </Consulta>
      </Bloco>

      <Confirmacao
        aberta={excluindo !== null}
        aoFechar={() => setExcluindo(null)}
        titulo={aviso?.titulo ?? 'Excluir a tela?'}
        descricao={aviso?.descricao ?? ''}
        rotuloConfirmar="Excluir tela"
        perigosa
        focoAoConfirmar={novaTela}
        aoConfirmar={() => excluindo && exclusao.mutate(excluindo)}
      />

      {criando && <Formulario aoFechar={() => setCriando(false)} aoCriar={setCodigo} />}

      {codigo && (
        <JanelaDoCodigo
          dados={codigo}
          aoFechar={() => setCodigo(null)}
          focoReserva={() => quemAbriu.current ?? novaTela.current}
        />
      )}
    </Pagina>
  )
}
