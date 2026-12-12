// Nomes que a pessoa lê na tela para os códigos do contrato.
import type {
  AcaoDaAuditoria,
  CampoDaMudanca,
  Canal,
  Classificacao,
  DesfechoDoRetorno,
  Perfil,
  ResultadoDaLigacao,
  StatusRetorno,
  TipoComentario,
  TipoPergunta,
} from '@/lib/api/tipos'

export const ROTULO_PERFIL: Record<Perfil, string> = {
  SUPER_ADMIN: 'Super Admin',
  GESTOR: 'Gestor de setor',
  OUVIDORIA: 'Ouvidoria',
  VISUALIZADOR: 'Visualizador',
}

/** O que cada perfil faz no painel, em uma frase: no cadastro de usuários e nos botões da demonstração. */
export const O_QUE_O_PERFIL_FAZ: Record<Perfil, string> = {
  SUPER_ADMIN: 'Vê e gerencia tudo, inclusive usuários e telefones.',
  GESTOR: 'Vê indicadores e respostas dos seus setores e edita as perguntas deles.',
  OUVIDORIA: 'Vê todos os setores e as respostas e atende os pedidos de retorno.',
  VISUALIZADOR: 'Vê só os indicadores dos seus setores, sem comentários.',
}

export const ROTULO_CANAL: Record<Canal, string> = {
  WEB: 'Celular ou computador',
  TOTEM: 'Totem',
}

export const ROTULO_CLASSIFICACAO: Record<Classificacao, string> = {
  NORMAL: 'Normal',
  BAIXA: 'Baixa',
  BAIXISSIMA: 'Baixíssima',
}

export const ROTULO_COMENTARIO: Record<TipoComentario, string> = {
  ELOGIO: 'Elogio',
  RECLAMACAO: 'Reclamação',
  SUGESTAO: 'Sugestão',
  OUTRO: 'Outro',
}

export const ROTULO_TIPO_PERGUNTA: Record<TipoPergunta, string> = {
  ESCALA_1_5: 'Rostinhos (1 a 5)',
  SIM_NAO: 'Sim ou não',
  MULTIPLA_ESCOLHA: 'Múltipla escolha',
  TEXTO: 'Texto livre',
}

/**
 * A situação de um pedido de retorno: na fila (`NOVO`, e `PENDENTE` se já teve ligação), com alguém
 * (`EM_ATENDIMENTO`) ou encerrado (`RESOLVIDO`), com a mesma palavra do botão "Encerrar" e da aba "Encerrados".
 */
export const ROTULO_STATUS_RETORNO: Record<StatusRetorno, string> = {
  NOVO: 'Novo',
  PENDENTE: 'Pendente',
  EM_ATENDIMENTO: 'Em atendimento',
  RESOLVIDO: 'Encerrado',
}

/** Como terminou uma ligação, nas opções do diálogo "Registrar ligação". */
export const ROTULO_RESULTADO_DA_LIGACAO: Record<ResultadoDaLigacao, string> = {
  ATENDEU: 'Atendeu',
  NAO_ATENDEU: 'Não atendeu',
  CAIXA_POSTAL: 'Caixa postal',
  NUMERO_ERRADO: 'Número errado',
}

/** Como o pedido de retorno terminou, nas opções do encerramento e no pedido encerrado. */
export const ROTULO_DESFECHO: Record<DesfechoDoRetorno, string> = {
  CONTATO_FEITO: 'Conversamos com a pessoa',
  SEM_CONTATO: 'Não conseguimos contato',
  NUMERO_ERRADO: 'Número errado',
}

/**
 * O que cada ação do registro fez, como a frase da linha a diz depois do nome de quem fez e antes do nome do que
 * mudou: "Editou a pergunta", "Mudou o perfil do usuário". O mesmo texto aparece no filtro "Ação". Tipado pelo
 * enum do contrato: ação nova na API quebra o `pnpm typecheck` até ganhar nome aqui.
 */
export const ROTULO_ACAO: Record<AcaoDaAuditoria, string> = {
  login: 'Entrou no painel',
  troca_de_senha: 'Trocou a própria senha',
  criacao_de_pergunta: 'Criou a pergunta',
  edicao_de_pergunta: 'Editou a pergunta',
  reordenacao_de_perguntas: 'Mudou a ordem das perguntas do setor',
  alteracao_de_status_de_pergunta: 'Mudou a situação da pergunta',
  edicao_de_sugestoes_do_comentario: 'Mudou as sugestões do comentário',
  edicao_da_pergunta_nps: 'Mudou a nota de 0 a 10',
  exportacao_de_resumo: 'Exportou o resumo em Excel',
  exportacao_de_resumo_em_pdf: 'Exportou o resumo em PDF',
  exportacao_de_respostas: 'Exportou as respostas em Excel',
  revelacao_de_telefone: 'Revelou o telefone da resposta',
  assumiu_pedido_de_retorno: 'Assumiu o pedido de retorno da resposta',
  registrou_ligacao: 'Registrou uma ligação para o pedido de retorno da resposta',
  devolveu_pedido_de_retorno: 'Devolveu para a fila o pedido de retorno da resposta',
  encerrou_pedido_de_retorno: 'Encerrou o pedido de retorno da resposta',
  criacao_de_usuario: 'Criou o usuário',
  alteracao_de_nome_do_usuario: 'Mudou o nome do usuário',
  alteracao_de_perfil: 'Mudou o perfil do usuário',
  alteracao_de_status_de_usuario: 'Mudou a situação do usuário',
  redefinicao_de_senha: 'Redefiniu a senha do usuário',
  alteracao_de_setores_do_usuario: 'Mudou os setores do usuário',
  criacao_de_setor: 'Criou o setor',
  edicao_de_setor: 'Editou o setor',
  alteracao_de_status_de_setor: 'Mudou a situação do setor',
  criacao_de_categoria: 'Criou a categoria',
  edicao_de_categoria: 'Editou a categoria',
  criacao_de_turno: 'Criou o turno',
  edicao_de_turno: 'Editou o turno',
  criacao_de_tela_de_tv: 'Criou a tela de TV',
  geracao_de_codigo_de_tela_de_tv: 'Gerou um código para a tela de TV',
  alteracao_de_status_de_tela_de_tv: 'Mudou a situação da tela de TV',
  exclusao_de_tela_de_tv: 'Excluiu a tela de TV',
  edicao_de_configuracoes: 'Mudou as configurações',
  importacao_de_escala: 'Enviou a planilha de escala',
  confirmacao_de_escala: 'Confirmou a escala',
  geracao_de_convite: 'Gerou um convite para o usuário',
  aceite_de_convite: 'Criou a própria senha pelo convite',
}

/** O nome de cada campo em "O que mudou". Tipado pelo enum do contrato, como as ações. */
export const ROTULO_CAMPO: Record<CampoDaMudanca, string> = {
  texto: 'Texto',
  categoria: 'Categoria',
  tipo: 'Tipo de resposta',
  opcoes: 'Opções',
  sugestoes: 'Sugestões do motivo',
  sugestoesDeElogio: 'Sugestões do elogio',
  sugestoesDeReclamacao: 'Sugestões da reclamação',
  sugestoesDeSugestao: 'Sugestões da sugestão',
  sugestoesDeOutro: 'Sugestões de outros comentários',
  ordem: 'Ordem das perguntas',
  nome: 'Nome',
  email: 'E-mail',
  perfil: 'Perfil',
  setores: 'Setores',
  slug: 'Endereço da pesquisa',
  descricao: 'Descrição',
  horaInicio: 'Início',
  horaFim: 'Fim',
  ativa: 'Situação',
  ativo: 'Situação',
  totemReinicioSegundos: 'Tempo do agradecimento no totem',
  totemInatividadeSegundos: 'Tempo sem toque no totem',
  npsLimiteBaixa: 'Nota baixa de 0 a 10',
  npsLimiteBaixissima: 'Nota baixíssima de 0 a 10',
  escalaLimiteBaixa: 'Nota baixa de 1 a 5',
  escalaLimiteBaixissima: 'Nota baixíssima de 1 a 5',
  escalaMotivoAteNota: 'Pergunta do que não foi bom',
  textoLimiteCaracteres: 'Tamanho máximo dos textos',
}
