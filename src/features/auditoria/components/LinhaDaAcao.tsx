import type { AcaoRegistrada, CampoDaMudanca, ValorDaMudanca } from '@/lib/api/tipos'
import { dataHoraDeBrasilia, listaPorExtenso } from '@/lib/format'
import { ROTULO_ACAO, ROTULO_CAMPO, ROTULO_PERFIL } from '@/lib/rotulos'
import {
  alvoDaFrase,
  camposDaMudanca,
  conteudoDaExportacao,
  ehCriacao,
  filtrosDaExportacao,
  noMeioDaFrase,
  textoDoValor,
} from '../linha'

/** O que aparece no lugar de um valor vazio: "Nenhum setor" diz mais do que "Sem valor". */
const VAZIO: Partial<Record<CampoDaMudanca, string>> = {
  setores: 'Nenhum setor',
  opcoes: 'Sem opções',
  descricao: 'Sem descrição',
}

function Valor({ campo, valor }: { campo: CampoDaMudanca; valor: ValorDaMudanca }) {
  // a ordem das perguntas é uma lista numerada, uma pergunta por linha, para comparar o antes e o depois
  if (campo === 'ordem' && Array.isArray(valor) && valor.length > 0) {
    return (
      <ol className="list-decimal pl-5">
        {valor.map((texto, i) => (
          <li key={i}>{texto}</li>
        ))}
      </ol>
    )
  }
  const texto = textoDoValor(campo, valor)
  if (texto === null) return <p className="text-muted-foreground">{VAZIO[campo] ?? 'Sem valor'}</p>
  return <p className="break-words">{texto}</p>
}

/**
 * "O que mudou", fechado até a pessoa abrir: cada campo com o antes e o depois. Numa criação, "O que foi
 * criado", só com os campos que ganharam valor.
 */
function OQueMudou({ acao }: { acao: AcaoRegistrada }) {
  const criacao = ehCriacao(acao.acao)
  const mudancas = criacao
    ? acao.mudancas.filter((m) => textoDoValor(m.campo, m.depois) !== null)
    : acao.mudancas
  if (mudancas.length === 0) return null
  return (
    <details className="text-sm">
      <summary className="min-h-9 w-fit py-1.5 font-semibold text-primary underline underline-offset-4 hover:no-underline">
        {criacao ? 'O que foi criado' : `O que mudou: ${camposDaMudanca(mudancas)}`}
      </summary>
      <dl className="mt-1 grid gap-3">
        {mudancas.map((m, i) => (
          <div key={`${m.campo}-${i}`} className="grid gap-1">
            <dt className="font-medium">{ROTULO_CAMPO[m.campo]}</dt>
            {criacao ? (
              <dd>
                <Valor campo={m.campo} valor={m.depois} />
              </dd>
            ) : (
              <dd className="grid gap-2 @xl:grid-cols-2">
                <div className="min-w-0 rounded-md bg-muted px-3 py-2">
                  <p className="text-xs text-muted-foreground">Antes</p>
                  <Valor campo={m.campo} valor={m.antes} />
                </div>
                <div className="min-w-0 rounded-md border px-3 py-2">
                  <p className="text-xs text-muted-foreground">Depois</p>
                  <Valor campo={m.campo} valor={m.depois} />
                </div>
              </dd>
            )}
          </div>
        ))}
      </dl>
    </details>
  )
}

/**
 * Uma ação do registro, que se lê como frase: "Maria (Gestor de setor) editou a pergunta “…”", com o dia e a
 * hora de Brasília, os setores e, só quando a API manda, o IP. Fica dentro de uma lista com `@container`.
 */
export function LinhaDaAcao({ acao }: { acao: AcaoRegistrada }) {
  const alvo = alvoDaFrase(acao)
  // uma ação que a API registrou e o front ainda não conhece aparece com o código, em vez de sumir
  const nome = ROTULO_ACAO[acao.acao] ?? acao.acao
  return (
    <li className="grid gap-x-6 gap-y-1.5 border-t py-4 first:border-t-0 first:pt-0 last:pb-0 @2xl:grid-cols-[auto_minmax(0,1fr)]">
      <time
        dateTime={acao.criadoEm}
        className="numeros text-sm whitespace-nowrap text-muted-foreground @2xl:pt-0.5"
      >
        {dataHoraDeBrasilia(acao.criadoEm)}
      </time>
      <div className="grid min-w-0 gap-1.5">
        <p className="text-pretty break-words">
          {acao.autor ? (
            <>
              <strong className="font-semibold">{acao.autor.nome}</strong>{' '}
              <span className="text-muted-foreground">({ROTULO_PERFIL[acao.autor.perfil]})</span>
            </>
          ) : (
            <strong className="font-semibold">Autor desconhecido</strong>
          )}{' '}
          {noMeioDaFrase(nome)}
          {alvo &&
            (alvo.citacao ? (
              <> “{alvo.texto}”</>
            ) : (
              <>
                {' '}
                <span className="font-medium">{alvo.texto}</span>
              </>
            ))}
        </p>
        {(acao.setores.length > 0 || acao.ip !== undefined) && (
          <p className="flex flex-wrap gap-x-4 gap-y-0.5 text-sm text-muted-foreground">
            {acao.setores.length > 0 && (
              <span>
                {acao.setores.length === 1 ? 'Setor' : 'Setores'}:{' '}
                {listaPorExtenso(acao.setores.map((s) => s.nome))}
              </span>
            )}
            {acao.ip !== undefined && (
              <span className="numeros">
                IP: {acao.ip === null ? 'não identificado' : <span translate="no">{acao.ip}</span>}
              </span>
            )}
          </p>
        )}
        {acao.exportacao && (
          <dl className="grid gap-0.5 text-sm">
            <div>
              <dt className="inline text-muted-foreground">Filtros: </dt>
              <dd className="inline">{filtrosDaExportacao(acao.exportacao)}</dd>
            </div>
            <div>
              <dt className="inline text-muted-foreground">No arquivo: </dt>
              <dd className="inline">{conteudoDaExportacao(acao.exportacao)}</dd>
            </div>
          </dl>
        )}
        <OQueMudou acao={acao} />
      </div>
    </li>
  )
}
