// Tipos do contrato da API: todos vêm do schema.d.ts, gerado do openapi.json por `pnpm api:tipos`. Aqui eles
// ganham os nomes que as telas usam; nenhum é escrito à mão.
import type { components, paths } from './schema'

type Contrato = components['schemas']

// Listas de valores que a pesquisa e a sessão usam: as mesmas do contrato, que o painel também lê.
export type Canal = Contrato['Canal']
export type Classificacao = Contrato['Classificacao']
export type TipoPergunta = Contrato['TipoPergunta']
export type TipoComentario = Contrato['TipoComentario']
export type Perfil = Contrato['Perfil']
export type Permissao = Contrato['Permissao']

export type BaseData = Contrato['BaseData']
export type Granularidade = Contrato['Granularidade']
export type StatusRetorno = Contrato['StatusRetorno']

/** A página de uma lista: `meta.total` conta todas as páginas. */
export type Meta = Contrato['Meta']

export type DetalheErro = Contrato['DetalheErro']

/** O corpo JSON que uma rota do contrato recebe: `CorpoDe<'/api/v1/setores', 'post'>`. */
export type CorpoDe<Caminho extends keyof paths, Metodo extends 'post' | 'put' | 'patch'> =
  NonNullable<paths[Caminho][Metodo]> extends {
    requestBody?: { content: { 'application/json': infer Corpo } }
  }
    ? Corpo
    : never

/** Os filtros que uma rota GET do contrato aceita na query string: `ConsultaDe<'/api/v1/respostas'>`. */
export type ConsultaDe<Caminho extends keyof paths> =
  NonNullable<paths[Caminho]['get']> extends { parameters: { query?: infer Consulta } }
    ? NonNullable<Consulta>
    : never

// ---------- Cadastros: do contrato gerado ----------

export type Setor = Contrato['Setor']
export type Categoria = Contrato['Categoria']
/** `horaInicio` e `horaFim` em "HH:mm"; o fim é menor que o início quando o turno atravessa a meia-noite. */
export type Turno = Contrato['Turno']
/** Com `temRespostas`, o tipo não pode mais mudar. */
export type Pergunta = Contrato['Pergunta']
export type Usuario = Contrato['Usuario']
/** O convite com que a pessoa cria a primeira senha: o token e o código só chegam na resposta que o gera. */
export type ConviteGerado = Contrato['ConviteGerado']

// ---------- Autenticação: do contrato gerado ----------

/** Quem está logado, o que o perfil permite e quais setores enxerga (`setores` vazio com `todosSetores`). */
export type Sessao = Contrato['Sessao']
/** Uma conta da entrada de demonstração, em que se entra sem a senha (só na demonstração pública). */
export type ContaDeDemonstracao = Contrato['ContaDeDemonstracao']
/** De quem é o convite, depois do código certo: o nome e o e-mail que será o login. */
export type ConviteConferido = Contrato['ConviteConferido']

// ---------- Pesquisa pública: do contrato gerado ----------

export type PerguntaPublica = Contrato['PerguntaPublica']
export type PesquisaPublica = Contrato['PesquisaPublica']
export type ItemEnvio = Contrato['ItemEnvio']
/** `site` é o campo isca: invisível para pessoas e sempre vazio quando quem envia é uma delas. */
export type EnvioResposta = Contrato['EnvioResposta']
/** A avaliação criada (na primeira resposta ou com a nota), com o token que grava as próximas respostas. */
export type RespostaCriada = Contrato['RespostaCriada']
/** O que a API devolve ao gravar uma resposta ou a nota pelo token: o token continua o mesmo. */
export type AvaliacaoGravada = Contrato['AvaliacaoGravada']
export type Complemento = Contrato['Complemento']
/** As frases prontas do comentário no fim da pesquisa, uma lista para cada tipo, as mesmas em todos os setores. */
export type SugestoesDoComentario = Contrato['SugestoesDoComentario']

/** A pesquisa geral (`/avaliar`): os setores ativos, em ordem alfabética, cada um com as suas perguntas. */
export type PesquisaGeral = Contrato['PesquisaGeral']
export type SetorDaPesquisa = Contrato['SetorDaPesquisa']
/** Uma avaliação de cada setor escolhido, com a mesma nota; cada setor leva a própria chave de envio. */
export type EnvioGeral = Contrato['EnvioGeral']
/** A avaliação gravada num dos setores, com a classificação pelas notas daquele setor. */
export type RespostaCriadaDoSetor = Contrato['RespostaCriadaDoSetor']

// ---------- Painel: do contrato gerado ----------

/**
 * Os filtros de todos os blocos do dashboard: o período (`inicio` e `fim`, incluídos) comparado com a `base`
 * (o dia do atendimento ou o do envio), o setor, o turno e o canal.
 */
export type FiltrosDashboard = ConsultaDe<'/api/v1/dashboard/resumo'>
export type Resumo = Contrato['Resumo']
export type NpsSetor = Contrato['NpsSetor']
/** `periodo` é o primeiro dia: o próprio dia, a segunda-feira da semana ou o dia 1 do mês. */
export type PontoEvolucao = Contrato['PontoEvolucao']
export type IndicadorCategoria = Contrato['IndicadorCategoria']
export type ItemRanking = Contrato['ItemRanking']
export type Ranking = Contrato['Ranking']
export type ComentarioRecente = Contrato['ComentarioRecente']

/** Os filtros do dashboard, todos opcionais, mais a classificação, o comentário, o retorno, a página e a ordem. */
export type FiltrosRespostas = ConsultaDe<'/api/v1/respostas'>
export type RespostaResumo = Contrato['RespostaResumo']
/** A `classificacao` vem pronta da API, só nas notas de 1 a 5. */
export type ItemResposta = Contrato['ItemResposta']
/**
 * O telefone do `contato` vem mascarado; o número completo, só no "Revelar telefone". A `equipe` diz quem estava
 * no plantão do atendimento, pela escala importada.
 */
export type RespostaDetalhe = Contrato['RespostaDetalhe']

// ---------- Pedidos de retorno: do contrato gerado ----------

/**
 * Um paciente que pediu para o hospital ligar, com a situação do atendimento. O `responsavel`, o `assumidoEm`, as
 * `ligacoes`, a `ultimaLigacao` e o `encerramento` são opcionais só no contrato: a API sempre os manda.
 */
export type PedidoRetorno = Contrato['PedidoRetorno']
/** O pedido com o `historico`, do passo mais antigo para o mais recente. */
export type PedidoRetornoDetalhe = Contrato['PedidoRetornoDetalhe']
/** Uma linha do histórico: quem fez, o quê, quando e, na ligação, o resultado. */
export type PassoDoRetorno = Contrato['PassoDoRetorno']
export type ResultadoDaLigacao = Contrato['ResultadoDaLigacao']
export type DesfechoDoRetorno = Contrato['DesfechoDoRetorno']
export type NovaLigacao = CorpoDe<'/api/v1/contatos/{id}/ligacoes', 'post'>
export type DevolucaoDoRetorno = Contrato['DevolucaoDoRetorno']
export type NovoEncerramento = CorpoDe<'/api/v1/contatos/{id}/encerrar', 'post'>
/** O status (um ou mais, separados por vírgula), os da própria pessoa (`meus`), o período, o setor e a página. */
export type FiltrosContatos = ConsultaDe<'/api/v1/contatos'>

// ---------- Escalas: do contrato gerado ----------

/**
 * Uma importação da planilha de escala: semanal, que se repete a partir de `vigenteDesde`, ou com datas, que vale
 * só nos dias dela. O rascunho é a prévia que ainda não foi confirmada e não vale para nada.
 */
export type Escala = Contrato['Escala']
export type TipoEscala = Contrato['TipoEscala']
export type StatusEscala = Contrato['StatusEscala']
/** O que a planilha vai mudar, antes de mudar: os plantões, as propostas, os profissionais e os problemas. */
export type PreviaDaEscala = Contrato['PreviaDaEscala']
/** Ajustar o horário de um turno ou criar um turno; aplicada se a confirmação não disser o contrário. */
export type PropostaDeTurno = Contrato['PropostaDeTurno']
/** Um setor da planilha que o sistema não tem: criar, juntar a um setor que existe ou deixar de fora. */
export type PropostaDeSetor = Contrato['PropostaDeSetor']
/** Um setor ativo que não aparece na planilha: pode ser desativado, e o padrão é manter. */
export type SetorForaDaPlanilha = Contrato['SetorForaDaPlanilha']
/** Uma linha que fica de fora, com o que corrigir na planilha. */
export type ProblemaDaLinha = Contrato['ProblemaDaLinha']
/** Um aviso que não deixa nada de fora; `linha` é `null` no aviso geral. */
export type AvisoDaEscala = Contrato['AvisoDaEscala']
/** As escolhas da prévia, pela chave de cada proposta, e a data de início da escala semanal. */
export type ConfirmacaoDaEscala = CorpoDe<'/api/v1/escalas/{id}/confirmar', 'post'>
/** A escala gravada, com as linhas que ficaram de fora e quantas avaliações ela ligou. */
export type EscalaConfirmada = Contrato['EscalaConfirmada']
/** Quem estava no plantão do atendimento: a equipe, nunca um profissional sozinho. `null` sem escala no dia. */
export type EquipeDoPlantao = Contrato['EquipeDoPlantao']

// ---------- Registro de ações: do contrato gerado ----------

/** O que aconteceu. Cada ação tem o seu nome em `ROTULO_ACAO`, de `src/lib/rotulos.ts`. */
export type AcaoDaAuditoria = Contrato['AcaoDaAuditoria']
/** O campo que uma ação mudou. Cada campo tem o seu nome em `ROTULO_CAMPO`, de `src/lib/rotulos.ts`. */
export type CampoDaMudanca = Contrato['CampoDaMudanca']
/** Uma linha do registro: quem fez, o quê, sobre o quê, o que mudou e quando. O `ip` só vem para o Super Admin. */
export type AcaoRegistrada = Contrato['AcaoRegistrada']
/** Um campo com o antes e o depois; numa criação, o `antes` é `null`. */
export type MudancaDaAcao = Contrato['MudancaDaAcao']
export type ValorDaMudanca = Contrato['ValorDaMudanca']
/** Quem aparece no registro, para o filtro "Quem fez". */
export type PessoaDaAuditoria = Contrato['PessoaDaAuditoria']
/** O período (dias de Brasília), quem fez, a ação, o setor e a página. */
export type FiltrosAuditoria = ConsultaDe<'/api/v1/auditoria'>

// ---------- Configurações: do contrato gerado ----------

/** O que muda em `/painel/configuracoes`, por seção, e o que os totens recebem com a pesquisa. */
export type Configuracoes = Contrato['Configuracoes']
/** Um número das configurações, com o padrão e a faixa aceita: a tela os mostra sem repeti-los no código. */
export type ConfiguracaoNumerica = Contrato['ConfiguracaoNumerica']
export type MudancaDasConfiguracoes = CorpoDe<'/api/v1/configuracoes', 'patch'>
/**
 * Os quatro limites de nota de agora, para a ajuda dos indicadores. Uma avaliação mais antiga pode ter nascido com
 * outros: a classificação dela vem pronta da API.
 */
export type LimitesDeNota = Contrato['LimitesDeNota']

// ---------- TV Wall: do contrato gerado ----------

/**
 * Uma TV do hospital. O token do link e o código não voltam na lista: só aparecem na resposta que os cria; do código
 * pendente, a lista traz só até quando ele vale.
 */
export type TelaTv = Contrato['TelaTv']
/** Os números gerais da TV, de todos os setores: só contagens e médias, sem comentário nem dado pessoal. */
export type IndicadoresTv = Contrato['IndicadoresTv']
/** O código de 6 números que põe a TV no ar, com até quando ele vale (ticket 31). */
export type CodigoDaTelaTv = Contrato['CodigoDaTelaTv']
