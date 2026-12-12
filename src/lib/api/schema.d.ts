// Gerado por `pnpm api:tipos` a partir do openapi.json da API. Não edite à mão: mude o contrato na API,
// commite o openapi.json de lá e gere de novo.

export interface paths {
    "/api/health": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Estado da API e do banco
         * @description Chamada pelo Docker e pelo monitoramento. Fica em `/api/health`, fora do `/api/v1`, porque o endereço não muda com a versão da API. Cada chamada consulta o banco, sem cache.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description A API e o banco estão no ar. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": {
                         *         "status": "ok",
                         *         "banco": "ok"
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["Saude"];
                        };
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description O banco não respondeu. O corpo é o mesmo do 200 e diz o que caiu. */
                503: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": {
                         *         "status": "indisponivel",
                         *         "banco": "indisponivel"
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["Saude"];
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/login": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Entra com e-mail e senha
         * @description Devolve o token de acesso no corpo e grava o refresh no cookie; com a senha provisória, a sessão dura 30 minutos, só para criar a senha. Cada login com sucesso vai para a auditoria. Depois de 5 tentativas erradas em 15 minutos para o mesmo IP e e-mail, a próxima recebe 429, mesmo com a senha certa, até a janela acabar; o `Retry-After` diz quantos segundos faltam.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /**
                         * Format: email
                         * @description Vale com qualquer combinação de maiúsculas.
                         * @example nome@hospital.com.br
                         */
                        email: string;
                        senha: string;
                    };
                };
            };
            responses: {
                /** @description Login feito. */
                200: {
                    headers: {
                        /** @description O refresh token novo, no cookie `refresh_token`. O banco guarda só o hash dele. */
                        "Set-Cookie"?: string;
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": {
                         *         "tokenAcesso": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxIn0.assinatura"
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: {
                                /** @description JWT de 15 minutos. O front o guarda só em memória e o envia em `Authorization: Bearer <token>`. */
                                tokenAcesso: string;
                            };
                        };
                    };
                };
                /** @description `VALIDACAO`: dados inválidos, com um item em `detalhes` para cada campo errado. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "email",
                         *             "mensagem": "Digite um e-mail válido, como nome@hospital.com.br"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: e-mail ou senha errados, ou usuário inativo, sempre com a mesma mensagem. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "E-mail ou senha incorretos.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `LIMITE_ATINGIDO`: limite de requisições atingido. */
                429: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "LIMITE_ATINGIDO",
                         *         "mensagem": "Muitas tentativas. Espere 15 minutos e tente de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/demonstracao": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Contas da entrada de demonstração
         * @description Só na demonstração pública, com o DEMO_LOGIN_ENABLED ligado: as contas em que se entra sem a senha, uma por perfil, na ordem dos perfis, para o login mostrar um botão para cada. Só vêm as que existem, estão ativas e têm o perfil do botão; a lista pode vir vazia, sem os dados de demonstração. Desligada, 404.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description As contas de demonstração. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": [
                         *         {
                         *           "perfil": "SUPER_ADMIN",
                         *           "nome": "Paulo Klein",
                         *           "email": "admin@fhdod.example",
                         *           "setores": []
                         *         },
                         *         {
                         *           "perfil": "GESTOR",
                         *           "nome": "Marta Schneider",
                         *           "email": "marta@fhdod.example",
                         *           "setores": [
                         *             {
                         *               "id": 2,
                         *               "nome": "Internação"
                         *             },
                         *             {
                         *               "id": 1,
                         *               "nome": "Pronto Atendimento"
                         *             }
                         *           ]
                         *         }
                         *       ]
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["ContaDeDemonstracao"][];
                        };
                    };
                };
                /** @description `NAO_ENCONTRADO`: a entrada de demonstração não está ligada no servidor (DEMO_LOGIN_ENABLED). */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_ENCONTRADO",
                         *         "mensagem": "A entrada de demonstração não está ligada neste servidor.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        put?: never;
        /**
         * Entra numa conta de demonstração, sem a senha
         * @description Só na demonstração pública, com o DEMO_LOGIN_ENABLED ligado: entra na conta de demonstração do perfil e abre a sessão como o login, com o token de acesso no corpo, o refresh no cookie e a linha `login` na auditoria. Com a entrada ligada, as contas de demonstração não mudam (409 na edição, nos setores, na situação, na senha redefinida e na troca da senha), e sair encerra só a sessão de quem saiu. Até 100 entradas a cada 15 minutos por IP; a seguinte recebe 429.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /**
                         * @description O perfil da conta de demonstração em que a pessoa entra.
                         * @enum {string}
                         */
                        perfil: "SUPER_ADMIN" | "GESTOR" | "OUVIDORIA" | "VISUALIZADOR";
                    };
                };
            };
            responses: {
                /** @description Entrou na conta de demonstração. */
                200: {
                    headers: {
                        /** @description O refresh token novo, no cookie `refresh_token`. O banco guarda só o hash dele. */
                        "Set-Cookie"?: string;
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": {
                         *         "tokenAcesso": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxIn0.assinatura"
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: {
                                /** @description JWT de 15 minutos. O front o guarda só em memória e o envia em `Authorization: Bearer <token>`. */
                                tokenAcesso: string;
                            };
                        };
                    };
                };
                /** @description `VALIDACAO`: dados inválidos, com um item em `detalhes` para cada campo errado. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "perfil",
                         *             "mensagem": "Escolha um perfil"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_ENCONTRADO`: a entrada de demonstração não está ligada, ou a conta do perfil não está disponível (não existe, foi desativada, mudou de perfil ou está com a senha provisória). */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_ENCONTRADO",
                         *         "mensagem": "A conta de demonstração deste perfil não está disponível. Carregue os dados de demonstração de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `LIMITE_ATINGIDO`: limite de requisições atingido. */
                429: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "LIMITE_ATINGIDO",
                         *         "mensagem": "Muitas entradas de demonstração desta rede. Espere alguns minutos e tente de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/refresh": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Renova a sessão
         * @description Troca o refresh do cookie por um novo (o antigo é revogado) e devolve outro token de acesso. O front chama esta rota ao recarregar a página e ao receber um 401, uma única vez.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Sessão renovada. */
                200: {
                    headers: {
                        /** @description O refresh token novo, no cookie `refresh_token`. O banco guarda só o hash dele. */
                        "Set-Cookie"?: string;
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": {
                         *         "tokenAcesso": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxIn0.assinatura"
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: {
                                /** @description JWT de 15 minutos. O front o guarda só em memória e o envia em `Authorization: Bearer <token>`. */
                                tokenAcesso: string;
                            };
                        };
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem o cookie, ou com o refresh vencido, revogado (já usado) ou de usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/logout": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Sai e encerra todas as sessões
         * @description Revoga todos os refresh tokens da pessoa e apaga o cookie. A pessoa é a do token de acesso ou, se ele já venceu, a do cookie de refresh. Responde 204 mesmo sem sessão válida. Com a entrada de demonstração ligada, a conta de demonstração encerra só a sessão do cookie, porque a mesma conta está aberta para todos que testam o perfil.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Sessões encerradas e cookie apagado. */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Quem está logado
         * @description Usuário, permissões do perfil e setores que a pessoa enxerga, lidos do banco a cada chamada. Funciona também com a senha provisória, para o front saber que precisa pedir a troca (`trocarSenha`).
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description A sessão de quem está logado. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": {
                         *         "usuario": {
                         *           "id": 2,
                         *           "nome": "Ana Souza",
                         *           "email": "ana.souza@hospital.com.br",
                         *           "perfil": "GESTOR",
                         *           "trocarSenha": false
                         *         },
                         *         "permissoes": [
                         *           "perguntas:gerenciar",
                         *           "dashboard:ver",
                         *           "respostas:ver",
                         *           "comentarios:ver",
                         *           "exportacao:resumo",
                         *           "exportacao:detalhada",
                         *           "escalas:gerenciar"
                         *         ],
                         *         "setores": [
                         *           {
                         *             "id": 3,
                         *             "nome": "Pronto Atendimento"
                         *           }
                         *         ],
                         *         "todosSetores": false
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["Sessao"];
                        };
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/senha": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Troca a própria senha
         * @description Obrigatória no primeiro acesso, com a senha provisória. Enquanto a conta está com a senha provisória (`trocarSenha: true`), o `senhaAtual` pode faltar: a pessoa acabou de digitá-la no login, e a sessão aberta com ela dura 30 minutos, sem a renovação esticar o prazo. Nas outras contas, o `senhaAtual` é obrigatório. Encerra as outras sessões e grava um refresh novo, de duração normal, no cookie, para quem trocou continuar logado. Senha atual errada ou faltando volta em `senhaAtual`, e senha nova fora da regra ou igual à gravada, em `novaSenha`.
         */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** @description A senha de agora. Pode faltar só enquanto a conta está com a senha provisória (`trocarSenha: true` no `/auth/me`), no primeiro acesso ou depois de "Redefinir senha": a pessoa acabou de digitá-la no login. Se vier, é conferida. Nas outras contas é obrigatória. */
                        senhaAtual?: string;
                        /** @description Pelo menos 10 caracteres, com letras e números, e diferente da atual. A API a confere contra a senha gravada, também quando a senha atual não vem. */
                        novaSenha: string;
                    };
                };
            };
            responses: {
                /** @description Senha trocada. */
                204: {
                    headers: {
                        /** @description O refresh token novo, no cookie `refresh_token`. O banco guarda só o hash dele. */
                        "Set-Cookie"?: string;
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description `VALIDACAO`: senha atual errada, ou faltando numa conta sem a senha provisória (em `senhaAtual`), ou senha nova fora da regra ou igual à atual ou à provisória (em `novaSenha`). */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "senhaAtual",
                         *             "mensagem": "A senha atual não confere."
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `CONFLITO`: a conta é uma das da entrada de demonstração, com ela ligada no servidor. */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "CONFLITO",
                         *         "mensagem": "Esta é uma conta de demonstração, usada por todos que testam o sistema: ela não pode ser alterada. Para testar, crie outra conta.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        trace?: never;
    };
    "/api/v1/auth/convite/conferir": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Confere o convite, sem gastá-lo
         * @description Rota pública, para a tela de criar a senha: com o token do link e o código certos, devolve de quem é o convite. Pode ser chamada várias vezes. O convite vale 72 horas, e 5 códigos errados, somados os das duas rotas, o bloqueiam. Nenhum dado da conta sai antes do código certo.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /**
                         * @description O que vem depois do `#` no link do convite. Um que não existe, mesmo fora do formato, dá o mesmo 404.
                         * @example 3f9a1c7e5b2d8046f1e3a5c7092b4d6e8f0a1b3c5d7e9f2041638597a0b2c4d6
                         */
                        token: string;
                        /**
                         * @description Os 6 números que vieram separados do link. Fora do formato, não conta como tentativa.
                         * @example 048213
                         */
                        codigoDeAcesso: string;
                    };
                };
            };
            responses: {
                /** @description O convite vale. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": {
                         *         "nome": "Ana Souza",
                         *         "email": "ana.souza@hospital.com.br",
                         *         "expiraEm": "2026-11-23T11:42:05.120Z"
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["ConviteConferido"];
                        };
                    };
                };
                /** @description `VALIDACAO`: código errado, com as tentativas que restam, ou fora do formato, que não conta como tentativa. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "codigoDeAcesso",
                         *             "mensagem": "Código incorreto. Restam 3 tentativas."
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_ENCONTRADO`: o token não existe, ou o convite venceu, foi bloqueado, já foi usado, foi trocado por outro ou é de uma conta inativa, sempre com a mesma mensagem. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_ENCONTRADO",
                         *         "mensagem": "Este convite não vale mais. Peça outro a quem enviou.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `LIMITE_ATINGIDO`: depois de 20 falhas em 15 minutos no mesmo IP, somadas as duas rotas do convite. */
                429: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "LIMITE_ATINGIDO",
                         *         "mensagem": "Muitas tentativas. Espere 15 minutos e tente de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/convite/aceitar": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Cria a senha pelo convite e entra
         * @description Rota pública. Confere o token e o código de novo, grava a primeira senha da pessoa e abre a sessão como o login, com o token de acesso no corpo e o refresh no cookie. O convite é gasto aqui, e só aqui. O aceite vai para a auditoria, com a própria pessoa como autora.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /**
                         * @description O que vem depois do `#` no link do convite. Um que não existe, mesmo fora do formato, dá o mesmo 404.
                         * @example 3f9a1c7e5b2d8046f1e3a5c7092b4d6e8f0a1b3c5d7e9f2041638597a0b2c4d6
                         */
                        token: string;
                        /**
                         * @description Os 6 números que vieram separados do link. Fora do formato, não conta como tentativa.
                         * @example 048213
                         */
                        codigoDeAcesso: string;
                        /** @description A primeira senha da pessoa: pelo menos 10 caracteres, com letras e números. */
                        novaSenha: string;
                    };
                };
            };
            responses: {
                /** @description Senha criada e sessão aberta. */
                200: {
                    headers: {
                        /** @description O refresh token novo, no cookie `refresh_token`. O banco guarda só o hash dele. */
                        "Set-Cookie"?: string;
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": {
                         *         "tokenAcesso": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxIn0.assinatura"
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: {
                                /** @description JWT de 15 minutos. O front o guarda só em memória e o envia em `Authorization: Bearer <token>`. */
                                tokenAcesso: string;
                            };
                        };
                    };
                };
                /** @description `VALIDACAO`: código errado, com as tentativas que restam (em `codigoDeAcesso`), ou senha fora da regra (em `novaSenha`), que não gasta o convite nem conta como tentativa. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "codigoDeAcesso",
                         *             "mensagem": "Código incorreto. Restam 3 tentativas."
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_ENCONTRADO`: o token não existe, ou o convite venceu, foi bloqueado, já foi usado, foi trocado por outro ou é de uma conta inativa, sempre com a mesma mensagem. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_ENCONTRADO",
                         *         "mensagem": "Este convite não vale mais. Peça outro a quem enviou.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `LIMITE_ATINGIDO`: depois de 20 falhas em 15 minutos no mesmo IP, somadas as duas rotas do convite. */
                429: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "LIMITE_ATINGIDO",
                         *         "mensagem": "Muitas tentativas. Espere 15 minutos e tente de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/publico/setores/{slug}/pesquisa": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Abre a pesquisa do setor
         * @description Sem login. O nome do setor, as perguntas ativas na ordem (as do setor e depois as gerais, que valem para todos os setores), os turnos e os textos e tempos que a tela usa, lidos das configurações. As sugestões de resposta vêm prontas: as do motivo, em cada pergunta de 1 a 5 (`motivo.sugestoes`), e as do comentário, por tipo, no setor (`setor.sugestoesDoComentario`), as mesmas em todos os setores.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    /** @description O endereço do setor, de `/s/<slug>` e `/totem/<slug>`. */
                    slug: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description A pesquisa do setor. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": {
                         *         "setor": {
                         *           "nome": "Pronto Atendimento",
                         *           "slug": "pronto-atendimento",
                         *           "sugestoesDoComentario": {
                         *             "ELOGIO": [
                         *               "A equipe foi muito atenciosa",
                         *               "O atendimento foi rápido"
                         *             ],
                         *             "RECLAMACAO": [
                         *               "Esperei muito tempo",
                         *               "Faltou informação sobre o atendimento"
                         *             ],
                         *             "SUGESTAO": [
                         *               "Avisar quanto tempo falta para ser chamado"
                         *             ],
                         *             "OUTRO": []
                         *           }
                         *         },
                         *         "perguntas": [
                         *           {
                         *             "id": 12,
                         *             "texto": "Como foi o atendimento na recepção?",
                         *             "tipo": "ESCALA_1_5",
                         *             "opcoes": null,
                         *             "motivo": {
                         *               "ateNota": 2,
                         *               "sugestoes": [
                         *                 "Esperei muito tempo",
                         *                 "Faltou informação"
                         *               ]
                         *             }
                         *           },
                         *           {
                         *             "id": 13,
                         *             "texto": "Você recebeu as orientações sobre o exame?",
                         *             "tipo": "MULTIPLA_ESCOLHA",
                         *             "opcoes": [
                         *               "Sim, e entendi tudo",
                         *               "Sim, mas fiquei com dúvidas",
                         *               "Não"
                         *             ],
                         *             "motivo": null
                         *           },
                         *           {
                         *             "id": 14,
                         *             "texto": "O tempo de espera foi informado?",
                         *             "tipo": "SIM_NAO",
                         *             "opcoes": null,
                         *             "motivo": null
                         *           }
                         *         ],
                         *         "turnos": [
                         *           {
                         *             "id": 1,
                         *             "nome": "Manhã",
                         *             "horaInicio": "07:00",
                         *             "horaFim": "13:00"
                         *           },
                         *           {
                         *             "id": 2,
                         *             "nome": "Tarde",
                         *             "horaInicio": "13:00",
                         *             "horaFim": "19:00"
                         *           },
                         *           {
                         *             "id": 3,
                         *             "nome": "Noite",
                         *             "horaInicio": "19:00",
                         *             "horaFim": "07:00"
                         *           }
                         *         ],
                         *         "npsTexto": "De 0 a 10, qual a probabilidade de você recomendar o hospital a alguém?",
                         *         "textoLimiteCaracteres": 500,
                         *         "totem": {
                         *           "reinicioSegundos": 15,
                         *           "inatividadeSegundos": 60
                         *         }
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["PesquisaPublica"];
                        };
                    };
                };
                /** @description `VALIDACAO`: dados inválidos, com um item em `detalhes` para cada campo errado. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "contato.telefone",
                         *             "mensagem": "Telefone com DDD, só números"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_ENCONTRADO`: não existe setor com este endereço, ou ele está desativado. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_ENCONTRADO",
                         *         "mensagem": "Esta pesquisa não está disponível.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/publico/pesquisa": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Abre a pesquisa geral
         * @description Sem login. A pesquisa do link geral (`/avaliar`) e do totem geral (`/totem`), em que a pessoa escolhe um ou mais setores e responde só as perguntas deles: os setores ativos em ordem alfabética, cada um com a descrição e as perguntas ativas na ordem (as do setor e depois as gerais, que se repetem em todos), os turnos e os textos e tempos que a tela usa, lidos das configurações. Cada setor traz as sugestões do comentário, as mesmas em todos, e cada pergunta de 1 a 5, as do motivo. Sem setores ativos, a lista vem vazia, e os outros campos vêm do mesmo jeito.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description A pesquisa geral. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": {
                         *         "setores": [
                         *           {
                         *             "nome": "Laboratório",
                         *             "slug": "laboratorio",
                         *             "descricao": "Coleta e exames",
                         *             "perguntas": [
                         *               {
                         *                 "id": 21,
                         *                 "texto": "Como foi a coleta do exame?",
                         *                 "tipo": "ESCALA_1_5",
                         *                 "opcoes": null,
                         *                 "motivo": {
                         *                   "ateNota": 2,
                         *                   "sugestoes": []
                         *                 }
                         *               }
                         *             ],
                         *             "sugestoesDoComentario": {
                         *               "ELOGIO": [],
                         *               "RECLAMACAO": [],
                         *               "SUGESTAO": [],
                         *               "OUTRO": []
                         *             }
                         *           },
                         *           {
                         *             "nome": "Pronto Atendimento",
                         *             "slug": "pronto-atendimento",
                         *             "descricao": "Urgência e emergência, 24 horas",
                         *             "perguntas": [
                         *               {
                         *                 "id": 12,
                         *                 "texto": "Como foi o atendimento na recepção?",
                         *                 "tipo": "ESCALA_1_5",
                         *                 "opcoes": null,
                         *                 "motivo": {
                         *                   "ateNota": 2,
                         *                   "sugestoes": [
                         *                     "Esperei muito tempo",
                         *                     "Faltou informação"
                         *                   ]
                         *                 }
                         *               },
                         *               {
                         *                 "id": 13,
                         *                 "texto": "Você recebeu as orientações sobre o exame?",
                         *                 "tipo": "MULTIPLA_ESCOLHA",
                         *                 "opcoes": [
                         *                   "Sim, e entendi tudo",
                         *                   "Sim, mas fiquei com dúvidas",
                         *                   "Não"
                         *                 ],
                         *                 "motivo": null
                         *               },
                         *               {
                         *                 "id": 14,
                         *                 "texto": "O tempo de espera foi informado?",
                         *                 "tipo": "SIM_NAO",
                         *                 "opcoes": null,
                         *                 "motivo": null
                         *               }
                         *             ],
                         *             "sugestoesDoComentario": {
                         *               "ELOGIO": [
                         *                 "A equipe foi muito atenciosa",
                         *                 "O atendimento foi rápido"
                         *               ],
                         *               "RECLAMACAO": [
                         *                 "Esperei muito tempo",
                         *                 "Faltou informação sobre o atendimento"
                         *               ],
                         *               "SUGESTAO": [
                         *                 "Avisar quanto tempo falta para ser chamado"
                         *               ],
                         *               "OUTRO": []
                         *             }
                         *           }
                         *         ],
                         *         "turnos": [
                         *           {
                         *             "id": 1,
                         *             "nome": "Manhã",
                         *             "horaInicio": "07:00",
                         *             "horaFim": "13:00"
                         *           },
                         *           {
                         *             "id": 2,
                         *             "nome": "Tarde",
                         *             "horaInicio": "13:00",
                         *             "horaFim": "19:00"
                         *           },
                         *           {
                         *             "id": 3,
                         *             "nome": "Noite",
                         *             "horaInicio": "19:00",
                         *             "horaFim": "07:00"
                         *           }
                         *         ],
                         *         "npsTexto": "De 0 a 10, qual a probabilidade de você recomendar o hospital a alguém?",
                         *         "textoLimiteCaracteres": 500,
                         *         "totem": {
                         *           "reinicioSegundos": 15,
                         *           "inatividadeSegundos": 60
                         *         }
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["PesquisaGeral"];
                        };
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/publico/setores/{slug}/respostas": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Cria a avaliação na primeira resposta, ou a envia de uma vez
         * @description Sem login, com limite de criações por IP (os IPs do `RATE_LIMIT_ALLOWLIST`, como o do hospital, ficam fora dele). Cada resposta é gravada na hora (ticket 30): a avaliação nasce na primeira resposta, com a data, o turno, o canal e a chave, e fica aberta; as próximas respostas vão pelo `PUT` do item, e a nota de 0 a 10, pelo `PUT` da nota. Se a pessoa pulou todas as perguntas, a avaliação nasce com a nota, já concluída. Devolve a classificação pelo que a avaliação tem até ali e o token da avaliação, numa resposta sem cache. A mesma `chaveIdempotencia` de novo devolve a avaliação gravada, com um token novo, que substitui o anterior. Se ela ainda não tem a nota, o envio entra: as respostas dele trocam as da mesma pergunta e, com a nota, a avaliação é concluída e as respostas que não vieram saem. É o envio com tudo de uma vez, que o front usa na nota quando uma gravação no meio falhou. Na avaliação concluída, o reenvio não muda nada. O IP de quem envia não é gravado.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    /** @description O endereço do setor, de `/s/<slug>` e `/totem/<slug>`. */
                    slug: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["EnvioResposta"];
                };
            };
            responses: {
                /** @description Avaliação gravada (ou já gravada, num reenvio). */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": {
                         *         "id": 845,
                         *         "classificacao": "BAIXA",
                         *         "concluida": false,
                         *         "tokenComplemento": "kZ3pX9qT2vLm8RwYc4Nf6Hb1Jd7Ks0Ga5Ue3Oi9Py2",
                         *         "expiraEm": "2026-11-10T14:52:00.000Z"
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["RespostaCriada"];
                        };
                    };
                };
                /** @description `VALIDACAO`: um item em `detalhes` por problema: NPS fora de 0 a 10 (em `nps`), nenhuma resposta e nenhuma nota (em `itens`), data futura (em `dataAtendimento`), turno inexistente (em `turnoId`), chave que não é UUID (em `chaveIdempotencia` ou `chaveDaPesquisaGeral`), pergunta que não é uma ativa do setor ou repetida (em `itens.N`), valor errado para o tipo da pergunta (em `itens.N.valorNumero` ou `itens.N.valorTexto`) e o campo isca preenchido (em `site`). */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "itens",
                         *             "mensagem": "Responda pelo menos uma pergunta ou a nota de 0 a 10"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_ENCONTRADO`: não existe setor com este endereço, ou ele está desativado. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_ENCONTRADO",
                         *         "mensagem": "Esta pesquisa não está disponível.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `CONFLITO`: a chave já foi usada numa avaliação de outro setor, ou numa avaliação já complementada. */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "CONFLITO",
                         *         "mensagem": "Esta avaliação já foi enviada. Obrigado por responder!",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `LIMITE_ATINGIDO`: mais de 30 criações do mesmo IP em 15 minutos, somando as de um setor e as da pesquisa geral. Uma pesquisa geral conta uma vez, com qualquer número de setores: a primeira chamada com a `chaveDaPesquisaGeral` conta, e as seguintes com a mesma chave, uma por setor e o envio da nota, não. */
                429: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "LIMITE_ATINGIDO",
                         *         "mensagem": "Muitas avaliações enviadas desta rede. Espere alguns minutos e tente de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/publico/respostas": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Envia a nota de 0 a 10 de um ou mais setores
         * @description Sem login, com o mesmo limite de criações do envio de um setor. Na pesquisa geral, a avaliação de cada setor nasce na primeira resposta dele, pelo `POST /publico/setores/{slug}/respostas`, com a data, o turno e o canal da pesquisa geral. Esta rota leva a nota de 0 a 10, que vale para todos os setores escolhidos, com as respostas de cada um: conclui as avaliações que já nasceram, achadas pela chave da criação (as respostas do envio trocam as gravadas, e as que não vieram saem), e cria as dos setores sem resposta. Cada avaliação fica com os itens do próprio setor, a classificação pelas notas dele e um token novo. Tudo entra numa transação só: com um problema em qualquer setor, nada é gravado. A resposta vem na ordem do pedido, sem cache. O comentário e o telefone vão depois, pelo complemento de uma delas. Reenviar as mesmas chaves, com todas as avaliações já concluídas, as devolve como foram gravadas, com tokens novos. O IP de quem envia não é gravado.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["EnvioGeral"];
                };
            };
            responses: {
                /** @description Avaliações gravadas (ou já gravadas, num reenvio), uma por setor, na ordem do pedido. */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": [
                         *         {
                         *           "slug": "laboratorio",
                         *           "id": 846,
                         *           "classificacao": "NORMAL",
                         *           "concluida": true,
                         *           "tokenComplemento": "Qm7vT1xZ8cLp3RwYk5Nd2Hf9Jb6Ks4Ga0Ue1Oi7Py3",
                         *           "expiraEm": "2026-11-10T14:52:00.000Z"
                         *         },
                         *         {
                         *           "slug": "pronto-atendimento",
                         *           "id": 847,
                         *           "classificacao": "BAIXA",
                         *           "concluida": true,
                         *           "tokenComplemento": "Vn2pR8yW5qMx1LsTc7Kd4Gh0Jf3Bz9Ea6Ui2Oo8Py5",
                         *           "expiraEm": "2026-11-10T14:52:00.000Z"
                         *         }
                         *       ]
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["RespostaCriadaDoSetor"][];
                        };
                    };
                };
                /** @description `VALIDACAO`: um item em `detalhes` por problema: nenhum setor ou mais de 20 (em `setores`), setor repetido, inexistente ou desativado (em `setores.N.slug`), chave repetida ou que não é UUID (em `setores.N.chaveIdempotencia`), pergunta que não é uma ativa daquele setor ou repetida (em `setores.N.itens.M`), valor errado para o tipo da pergunta (em `setores.N.itens.M.valorNumero` ou `setores.N.itens.M.valorTexto`), e o NPS, a data, o turno e o campo isca como no envio de um setor. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "setores.1.slug",
                         *             "mensagem": "Este setor não está recebendo avaliações agora"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `CONFLITO`: só parte das avaliações já foi concluída, uma chave foi usada noutro setor ou uma das avaliações já foi complementada. */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "CONFLITO",
                         *         "mensagem": "Esta avaliação já foi enviada. Obrigado por responder!",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `LIMITE_ATINGIDO`: mais de 30 criações do mesmo IP em 15 minutos, somando as de um setor e as da pesquisa geral. Uma pesquisa geral conta uma vez, com qualquer número de setores: a primeira chamada com a `chaveDaPesquisaGeral` conta, e as seguintes com a mesma chave, uma por setor e o envio da nota, não. */
                429: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "LIMITE_ATINGIDO",
                         *         "mensagem": "Muitas avaliações enviadas desta rede. Espere alguns minutos e tente de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/publico/respostas/{id}/itens/{perguntaId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Grava a resposta de uma pergunta
         * @description Sem login: vale o token da avaliação, no cabeçalho `X-Complemento-Token`. Grava a resposta de uma pergunta ativa do setor da avaliação, ou a troca pela nova, quando a pessoa volta e muda a resposta, com as mesmas regras de valor do envio, inclusive o motivo da nota ruim. Refaz a classificação com o que a avaliação tem e estende o prazo do token por mais 30 minutos. Sem limite por IP: só passa quem tem o token, que nasceu numa criação já contada.
         */
        put: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    /** @description A avaliação, o `id` devolvido na criação. */
                    id: number;
                    /** @description Uma pergunta ativa do setor da avaliação. */
                    perguntaId: number;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["RespostaDaPergunta"];
                };
            };
            responses: {
                /** @description Resposta gravada. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": {
                         *         "id": 845,
                         *         "classificacao": "BAIXA",
                         *         "concluida": false,
                         *         "expiraEm": "2026-11-10T14:55:00.000Z"
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["AvaliacaoGravada"];
                        };
                    };
                };
                /** @description `VALIDACAO`: um item em `detalhes` por problema: pergunta que não é uma ativa do setor da avaliação (em `perguntaId`), valor errado para o tipo da pergunta (em `valorNumero` ou `valorTexto`) e motivo fora da nota, vazio ou longo demais (em `motivo`). */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "valorNumero",
                         *             "mensagem": "Escolha uma nota de 1 a 5"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem o token, com o token de outra avaliação, vencido (30 minutos sem gravação) ou já usado pelo complemento. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "O prazo para responder esta avaliação terminou.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `CONFLITO`: a avaliação já tem a nota de 0 a 10: depois dela, as respostas não mudam mais. */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "CONFLITO",
                         *         "mensagem": "Esta avaliação já foi enviada. Obrigado por responder!",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        post?: never;
        /**
         * Apaga a resposta de uma pergunta
         * @description Sem login: vale o token da avaliação, no cabeçalho `X-Complemento-Token`. Apaga a resposta da pergunta, quando a pessoa volta e pula; sem resposta para apagar, nada muda. Refaz a classificação e estende o prazo do token. A avaliação que fica sem resposta nenhuma continua aberta, à espera das próximas, mas não aparece no painel enquanto estiver vazia.
         */
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    /** @description A avaliação, o `id` devolvido na criação. */
                    id: number;
                    /** @description Uma pergunta ativa do setor da avaliação. */
                    perguntaId: number;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Resposta apagada. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": {
                         *         "id": 845,
                         *         "classificacao": "BAIXA",
                         *         "concluida": false,
                         *         "expiraEm": "2026-11-10T14:55:00.000Z"
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["AvaliacaoGravada"];
                        };
                    };
                };
                /** @description `VALIDACAO`: dados inválidos, com um item em `detalhes` para cada campo errado. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "contato.telefone",
                         *             "mensagem": "Telefone com DDD, só números"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem o token, com o token de outra avaliação, vencido (30 minutos sem gravação) ou já usado pelo complemento. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "O prazo para responder esta avaliação terminou.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `CONFLITO`: a avaliação já tem a nota de 0 a 10: depois dela, as respostas não mudam mais. */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "CONFLITO",
                         *         "mensagem": "Esta avaliação já foi enviada. Obrigado por responder!",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/publico/respostas/{id}/nps": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Grava a nota de 0 a 10 e conclui a avaliação
         * @description Sem login: vale o token da avaliação, no cabeçalho `X-Complemento-Token`. Grava a nota, conclui a avaliação e devolve a classificação final. Depois dela, as respostas não mudam mais, e o token, com o prazo estendido, vale para o complemento. A mesma nota de novo devolve a avaliação como está; uma nota diferente dá 409.
         */
        put: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: number;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["NotaDaAvaliacao"];
                };
            };
            responses: {
                /** @description Avaliação concluída. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": {
                         *         "id": 845,
                         *         "classificacao": "BAIXA",
                         *         "concluida": true,
                         *         "expiraEm": "2026-11-10T14:55:00.000Z"
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["AvaliacaoGravada"];
                        };
                    };
                };
                /** @description `VALIDACAO`: a nota não é um inteiro de 0 a 10 (em `nps`). */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "nps",
                         *             "mensagem": "Obrigatório, de 0 a 10"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem o token, com o token de outra avaliação, vencido (30 minutos sem gravação) ou já usado pelo complemento. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "O prazo para responder esta avaliação terminou.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `CONFLITO`: a avaliação já foi concluída com outra nota. */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "CONFLITO",
                         *         "mensagem": "Esta avaliação já foi enviada. Obrigado por responder!",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/publico/respostas/{id}/complemento": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Anexa o comentário e o pedido de retorno
         * @description Sem login: vale o token da avaliação, no cabeçalho `X-Complemento-Token`, uma vez só, depois da nota de 0 a 10 e até 30 minutos depois da última gravação. Anexa o comentário, o pedido de retorno ou os dois, numa chamada só: depois dela, o token não vale mais, mesmo dentro do prazo. O telefone é gravado cifrado (AES-256-GCM), com os 4 últimos dígitos em claro e a hora do consentimento, e o pedido de retorno nasce `NOVO`. Um erro de validação não gasta o token. O telefone não aparece em nenhuma resposta nem no log.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: number;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["Complemento"];
                };
            };
            responses: {
                /** @description Complemento gravado. */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description `VALIDACAO`: um item em `detalhes` por problema: corpo sem o comentário nem o telefone (em `body`), tipo fora da lista (em `comentario.tipo`), texto vazio ou com mais de 1000 caracteres (em `comentario.texto`), telefone sem DDD ou sem 10 ou 11 dígitos (em `contato.telefone`) e consentimento que não é `true` (em `contato.consentimento`). */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "contato.telefone",
                         *             "mensagem": "Informe o telefone com DDD, como (51) 99999-0000"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem o token, com o token de outra avaliação, vencido ou já usado. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "O prazo para complementar esta avaliação terminou.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `CONFLITO`: a avaliação ainda não tem a nota de 0 a 10: o comentário e o telefone vêm depois dela. */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "CONFLITO",
                         *         "mensagem": "Responda a nota de 0 a 10 antes do comentário e do telefone.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/setores": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Setores que a pessoa enxerga
         * @description Ativos e inativos, em ordem alfabética e sem paginação. Super Admin e Ouvidoria recebem todos; Gestor e Visualizador, só os seus. Qualquer perfil pode listar; só o Super Admin cria e edita.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Os setores, em ordem alfabética. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": [
                         *         {
                         *           "id": 5,
                         *           "nome": "Ambulatório",
                         *           "slug": "ambulatorio",
                         *           "descricao": "Consultas agendadas",
                         *           "ativo": true
                         *         },
                         *         {
                         *           "id": 6,
                         *           "nome": "Maternidade",
                         *           "slug": "maternidade",
                         *           "descricao": "Em reforma: pesquisa pausada",
                         *           "ativo": false
                         *         },
                         *         {
                         *           "id": 1,
                         *           "nome": "Pronto Atendimento",
                         *           "slug": "pronto-atendimento",
                         *           "descricao": "Urgência e emergência, 24 horas",
                         *           "ativo": true
                         *         }
                         *       ]
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["Setor"][];
                        };
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: com a senha provisória, até a troca. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Troque a senha provisória para continuar.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        put?: never;
        /**
         * Cria um setor
         * @description O setor nasce ativo, e a pesquisa dele já fica no ar em `/s/<slug>` e `/totem/<slug>`.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /**
                         * @description De 2 a 100 caracteres; os espaços das pontas saem.
                         * @example Pronto Atendimento
                         */
                        nome: string;
                        /**
                         * @description Endereço do setor, que forma os links `/s/<slug>` e `/totem/<slug>` e o QR Code: só letras minúsculas, números e hífen. Não se repete entre setores. Mudá-lo invalida os QR Codes já impressos.
                         * @example pronto-atendimento
                         */
                        slug: string;
                        /**
                         * @description Opcional, até 120 caracteres. Vazia, só com espaços ou `null`, é gravada como `null`.
                         * @example Urgência e emergência, 24 horas
                         */
                        descricao?: string | null;
                    };
                };
            };
            responses: {
                /** @description Setor criado. */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": {
                         *         "id": 1,
                         *         "nome": "Pronto Atendimento",
                         *         "slug": "pronto-atendimento",
                         *         "descricao": "Urgência e emergência, 24 horas",
                         *         "ativo": true
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["Setor"];
                        };
                    };
                };
                /** @description `VALIDACAO`: nome com menos de 2 caracteres (em `nome`) ou slug fora do formato (em `slug`). */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "slug",
                         *             "mensagem": "Use só letras minúsculas, números e hífen, sem espaços"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `setores:gerenciar` (só o Super Admin a tem) ou com a senha provisória. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem permissão para isso.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `CONFLITO`: o slug já é de outro setor. */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "CONFLITO",
                         *         "mensagem": "Já existe um setor com este endereço. Escolha outro.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/setores/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Edita nome, slug ou descrição
         * @description Só os campos enviados mudam. Mudar o slug muda os links da pesquisa e do totem, e os QR Codes já impressos deixam de abrir a pesquisa.
         */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: number;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /**
                         * @description De 2 a 100 caracteres; os espaços das pontas saem.
                         * @example Pronto Atendimento
                         */
                        nome?: string;
                        /**
                         * @description Endereço do setor, que forma os links `/s/<slug>` e `/totem/<slug>` e o QR Code: só letras minúsculas, números e hífen. Não se repete entre setores. Mudá-lo invalida os QR Codes já impressos.
                         * @example pronto-atendimento
                         */
                        slug?: string;
                        /**
                         * @description Opcional, até 120 caracteres. Vazia, só com espaços ou `null`, é gravada como `null`.
                         * @example Urgência e emergência, 24 horas
                         */
                        descricao?: string | null;
                    };
                };
            };
            responses: {
                /** @description Setor editado. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": {
                         *         "id": 1,
                         *         "nome": "Pronto Atendimento",
                         *         "slug": "pronto-atendimento",
                         *         "descricao": "Urgência e emergência, 24 horas",
                         *         "ativo": true
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["Setor"];
                        };
                    };
                };
                /** @description `VALIDACAO`: nome com menos de 2 caracteres (em `nome`), slug fora do formato (em `slug`) ou nenhum campo para mudar. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "nome",
                         *             "mensagem": "Informe o nome do setor"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `setores:gerenciar` (só o Super Admin a tem) ou com a senha provisória. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem permissão para isso.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_ENCONTRADO`: não existe setor com este ID. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_ENCONTRADO",
                         *         "mensagem": "Setor não encontrado.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `CONFLITO`: o slug já é de outro setor. */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "CONFLITO",
                         *         "mensagem": "Já existe um setor com este endereço. Escolha outro.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        trace?: never;
    };
    "/api/v1/setores/{id}/status": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Ativa ou desativa um setor
         * @description Nada é apagado. O setor inativo sai da pesquisa pública, mas as respostas dele continuam nos indicadores, e ele continua na lista de setores do painel.
         */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: number;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** @description `true` ativa o setor; `false` o desativa. */
                        ativo: boolean;
                    };
                };
            };
            responses: {
                /** @description Situação do setor atualizada. */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description `VALIDACAO`: dados inválidos, com um item em `detalhes` para cada campo errado. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "ativo",
                         *             "mensagem": "Obrigatório"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `setores:gerenciar` (só o Super Admin a tem) ou com a senha provisória. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem permissão para isso.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_ENCONTRADO`: não existe setor com este ID. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_ENCONTRADO",
                         *         "mensagem": "Setor não encontrado.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        trace?: never;
    };
    "/api/v1/categorias": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Categorias, na ordem
         * @description Ativas e inativas, na ordem definida e sem paginação. As categorias valem para todos os setores: qualquer perfil logado recebe a lista inteira.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description As categorias, na ordem. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": [
                         *         {
                         *           "id": 1,
                         *           "nome": "Recepção",
                         *           "ordem": 1,
                         *           "ativa": true
                         *         },
                         *         {
                         *           "id": 2,
                         *           "nome": "Triagem",
                         *           "ordem": 2,
                         *           "ativa": true
                         *         },
                         *         {
                         *           "id": 7,
                         *           "nome": "Tempo de Espera",
                         *           "ordem": 3,
                         *           "ativa": false
                         *         }
                         *       ]
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["Categoria"][];
                        };
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: com a senha provisória, até a troca. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Troque a senha provisória para continuar.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        put?: never;
        /**
         * Cria uma categoria
         * @description A categoria nasce ativa e entra no fim da ordem.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /**
                         * @description De 2 a 100 caracteres; os espaços das pontas saem. Não se repete entre as categorias, nem com maiúsculas diferentes ("Recepção" e "RECEPÇÃO" são a mesma).
                         * @example Recepção
                         */
                        nome: string;
                    };
                };
            };
            responses: {
                /** @description Categoria criada. */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": {
                         *         "id": 8,
                         *         "nome": "Farmácia",
                         *         "ordem": 8,
                         *         "ativa": true
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["Categoria"];
                        };
                    };
                };
                /** @description `VALIDACAO`: nome com menos de 2 caracteres (em `nome`). */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "nome",
                         *             "mensagem": "Informe o nome da categoria"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `categorias:gerenciar` (só o Super Admin a tem) ou com a senha provisória. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem permissão para isso.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `CONFLITO`: o nome já é de outra categoria, mesmo com maiúsculas diferentes. */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "CONFLITO",
                         *         "mensagem": "Já existe uma categoria com este nome.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/categorias/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Edita, ativa ou desativa uma categoria
         * @description Muda o nome, a situação ou os dois; a ordem não muda. Nada é apagado: as perguntas e as respostas da categoria inativa continuam.
         */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: number;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /**
                         * @description De 2 a 100 caracteres; os espaços das pontas saem. Não se repete entre as categorias, nem com maiúsculas diferentes ("Recepção" e "RECEPÇÃO" são a mesma).
                         * @example Recepção
                         */
                        nome?: string;
                        /** @description `true` ativa a categoria; `false` a desativa. */
                        ativa?: boolean;
                    };
                };
            };
            responses: {
                /** @description Categoria editada. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": {
                         *         "id": 1,
                         *         "nome": "Recepção",
                         *         "ordem": 1,
                         *         "ativa": true
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["Categoria"];
                        };
                    };
                };
                /** @description `VALIDACAO`: nome com menos de 2 caracteres (em `nome`), `ativa` que não é booleano ou nada para mudar. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "nome",
                         *             "mensagem": "Informe o nome da categoria"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `categorias:gerenciar` (só o Super Admin a tem) ou com a senha provisória. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem permissão para isso.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_ENCONTRADO`: não existe categoria com este ID. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_ENCONTRADO",
                         *         "mensagem": "Categoria não encontrada.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `CONFLITO`: o nome já é de outra categoria, mesmo com maiúsculas diferentes. */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "CONFLITO",
                         *         "mensagem": "Já existe uma categoria com este nome.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        trace?: never;
    };
    "/api/v1/turnos": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Turnos, na ordem
         * @description Todos os turnos, na ordem definida e sem paginação. Qualquer perfil logado recebe a lista inteira.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Os turnos, na ordem. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": [
                         *         {
                         *           "id": 1,
                         *           "nome": "Manhã",
                         *           "horaInicio": "07:00",
                         *           "horaFim": "13:00",
                         *           "ordem": 1
                         *         },
                         *         {
                         *           "id": 2,
                         *           "nome": "Tarde",
                         *           "horaInicio": "13:00",
                         *           "horaFim": "19:00",
                         *           "ordem": 2
                         *         },
                         *         {
                         *           "id": 3,
                         *           "nome": "Noite",
                         *           "horaInicio": "19:00",
                         *           "horaFim": "07:00",
                         *           "ordem": 3
                         *         }
                         *       ]
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["Turno"][];
                        };
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: com a senha provisória, até a troca. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Troque a senha provisória para continuar.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        put?: never;
        /**
         * Cria um turno
         * @description O turno entra no fim da ordem. O fim pode ser menor que o início, no turno que passa da meia-noite.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /**
                         * @description De 2 a 100 caracteres; os espaços das pontas saem.
                         * @example Manhã
                         */
                        nome: string;
                        /**
                         * @description Início, em HH:mm, de 00:00 a 23:59.
                         * @example 19:00
                         */
                        horaInicio: string;
                        /**
                         * @description Fim, em HH:mm, de 00:00 a 23:59, diferente do início. Menor que o início no turno que passa da meia-noite, como o das 19:00 às 07:00.
                         * @example 07:00
                         */
                        horaFim: string;
                    };
                };
            };
            responses: {
                /** @description Turno criado. */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": {
                         *         "id": 3,
                         *         "nome": "Noite",
                         *         "horaInicio": "19:00",
                         *         "horaFim": "07:00",
                         *         "ordem": 3
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["Turno"];
                        };
                    };
                };
                /** @description `VALIDACAO`: nome com menos de 2 caracteres (em `nome`), hora fora do formato HH:mm (em `horaInicio` ou `horaFim`) ou fim igual ao início (em `horaFim`). */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "horaFim",
                         *             "mensagem": "O fim precisa ser diferente do início"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `turnos:gerenciar` (só o Super Admin a tem) ou com a senha provisória. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem permissão para isso.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/turnos/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Edita o nome e os horários de um turno
         * @description Recebe o turno inteiro: o nome e os dois horários. A ordem não muda. Turnos não são desativados nem apagados.
         */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: number;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /**
                         * @description De 2 a 100 caracteres; os espaços das pontas saem.
                         * @example Manhã
                         */
                        nome: string;
                        /**
                         * @description Início, em HH:mm, de 00:00 a 23:59.
                         * @example 19:00
                         */
                        horaInicio: string;
                        /**
                         * @description Fim, em HH:mm, de 00:00 a 23:59, diferente do início. Menor que o início no turno que passa da meia-noite, como o das 19:00 às 07:00.
                         * @example 07:00
                         */
                        horaFim: string;
                    };
                };
            };
            responses: {
                /** @description Turno editado. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": {
                         *         "id": 3,
                         *         "nome": "Noite",
                         *         "horaInicio": "19:00",
                         *         "horaFim": "07:00",
                         *         "ordem": 3
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["Turno"];
                        };
                    };
                };
                /** @description `VALIDACAO`: nome com menos de 2 caracteres (em `nome`), hora fora do formato HH:mm (em `horaInicio` ou `horaFim`) ou fim igual ao início (em `horaFim`). */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "horaFim",
                         *             "mensagem": "O fim precisa ser diferente do início"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `turnos:gerenciar` (só o Super Admin a tem) ou com a senha provisória. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem permissão para isso.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_ENCONTRADO`: não existe turno com este ID. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_ENCONTRADO",
                         *         "mensagem": "Turno não encontrado.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        trace?: never;
    };
    "/api/v1/setores/{setorId}/perguntas": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Perguntas do setor, na ordem
         * @description Ativas e inativas, na ordem da pesquisa e sem paginação. O Gestor só lê as dos seus setores; o Super Admin, as de qualquer um. As perguntas gerais, que a pesquisa mostra depois destas, vêm em `GET /perguntas-gerais`.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    setorId: number;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description As perguntas do setor, na ordem. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": [
                         *         {
                         *           "id": 12,
                         *           "setorId": 1,
                         *           "categoriaId": 1,
                         *           "texto": "Como foi o atendimento na recepção?",
                         *           "tipo": "ESCALA_1_5",
                         *           "opcoes": null,
                         *           "sugestoes": [
                         *             "Esperei muito tempo",
                         *             "Faltou informação"
                         *           ],
                         *           "ordem": 1,
                         *           "ativa": true,
                         *           "temRespostas": true
                         *         },
                         *         {
                         *           "id": 13,
                         *           "setorId": 1,
                         *           "categoriaId": 4,
                         *           "texto": "Você recebeu as orientações sobre o exame?",
                         *           "tipo": "MULTIPLA_ESCOLHA",
                         *           "opcoes": [
                         *             "Sim, e entendi tudo",
                         *             "Sim, mas fiquei com dúvidas",
                         *             "Não"
                         *           ],
                         *           "sugestoes": [],
                         *           "ordem": 2,
                         *           "ativa": true,
                         *           "temRespostas": false
                         *         },
                         *         {
                         *           "id": 14,
                         *           "setorId": 1,
                         *           "categoriaId": 7,
                         *           "texto": "O tempo de espera foi informado?",
                         *           "tipo": "SIM_NAO",
                         *           "opcoes": null,
                         *           "sugestoes": [],
                         *           "ordem": 3,
                         *           "ativa": false,
                         *           "temRespostas": true
                         *         }
                         *       ]
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["Pergunta"][];
                        };
                    };
                };
                /** @description `VALIDACAO`: dados inválidos, com um item em `detalhes` para cada campo errado. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "contato.telefone",
                         *             "mensagem": "Telefone com DDD, só números"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `perguntas:gerenciar` (Super Admin e Gestor a têm), num setor que não é da pessoa ou com a senha provisória. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem acesso a este setor.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_ENCONTRADO`: não existe setor com este ID. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_ENCONTRADO",
                         *         "mensagem": "Setor não encontrado.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        put?: never;
        /**
         * Cria uma pergunta no setor
         * @description A pergunta nasce ativa e entra no fim da ordem do setor. A criação vai para a auditoria.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    setorId: number;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /**
                         * @description De 5 a 140 caracteres; os espaços das pontas saem.
                         * @example Como foi o atendimento na recepção?
                         */
                        texto: string;
                        /**
                         * @description Uma categoria ativa. Na edição, vale também a categoria que a pergunta já tem, mesmo desativada.
                         * @example 1
                         */
                        categoriaId: number;
                        tipo: components["schemas"]["TipoPergunta"];
                        /**
                         * @description Só na múltipla escolha, e nela obrigatórias: de 2 a 5 opções, cada uma com até 80 caracteres, sem repetir (nem com maiúsculas diferentes); os espaços das pontas saem. Nos outros tipos, `null`, a lista vazia ou nada.
                         * @example [
                         *       "Sim, e entendi tudo",
                         *       "Sim, mas fiquei com dúvidas",
                         *       "Não"
                         *     ]
                         */
                        opcoes?: string[] | null;
                        /**
                         * @description Só na escala de 1 a 5: as frases prontas do motivo da nota ruim, que a pesquisa mostra como botões. Até 5 frases, cada uma com até 80 caracteres, sem repetir (nem com maiúsculas diferentes); os espaços das pontas saem. A lista vazia tira as sugestões. Sem o campo, a criação fica sem sugestões e a edição mantém as que a pergunta já tem; nos outros tipos, a lista vazia ou nada.
                         * @example [
                         *       "Esperei muito tempo",
                         *       "Faltou informação"
                         *     ]
                         */
                        sugestoes?: string[];
                    };
                };
            };
            responses: {
                /** @description Pergunta criada. */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": {
                         *         "id": 15,
                         *         "setorId": 1,
                         *         "categoriaId": 4,
                         *         "texto": "Você recebeu as orientações sobre o exame?",
                         *         "tipo": "MULTIPLA_ESCOLHA",
                         *         "opcoes": [
                         *           "Sim, e entendi tudo",
                         *           "Sim, mas fiquei com dúvidas",
                         *           "Não"
                         *         ],
                         *         "sugestoes": [],
                         *         "ordem": 4,
                         *         "ativa": true,
                         *         "temRespostas": false
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["Pergunta"];
                        };
                    };
                };
                /** @description `VALIDACAO`: texto fora de 5 a 140 caracteres (em `texto`), categoria inexistente ou desativada (em `categoriaId`), tipo desconhecido (em `tipo`), opções erradas para o tipo (em `opcoes`) ou sugestões erradas para o tipo (em `sugestoes`). */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "opcoes",
                         *             "mensagem": "As opções não podem se repetir"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `perguntas:gerenciar` (Super Admin e Gestor a têm), num setor que não é da pessoa ou com a senha provisória. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem acesso a este setor.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_ENCONTRADO`: não existe setor com este ID. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_ENCONTRADO",
                         *         "mensagem": "Setor não encontrado.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/setores/{setorId}/perguntas/ordem": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Salva a nova ordem das perguntas do setor
         * @description Recebe os IDs de todas as perguntas do setor, ativas e inativas, na ordem nova. A mudança vai para a auditoria, com a ordem de antes e a de depois.
         */
        put: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    setorId: number;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /**
                         * @description Os IDs de todas as perguntas do setor, ativas e inativas, na nova ordem: a primeira da lista fica na posição 1.
                         * @example [
                         *       13,
                         *       12,
                         *       14
                         *     ]
                         */
                        ids: number[];
                    };
                };
            };
            responses: {
                /** @description Ordem salva. */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description `VALIDACAO`: a lista não tem todas as perguntas do setor, uma vez cada, e só elas (em `ids`). */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "ids",
                         *             "mensagem": "A lista precisa ter todas as perguntas do setor"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `perguntas:gerenciar` (Super Admin e Gestor a têm), num setor que não é da pessoa ou com a senha provisória. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem acesso a este setor.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_ENCONTRADO`: não existe setor com este ID. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_ENCONTRADO",
                         *         "mensagem": "Setor não encontrado.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/perguntas-gerais": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Perguntas gerais, de todos os setores, na ordem
         * @description Ativas e inativas, na ordem e sem paginação. A pesquisa de cada setor mostra as ativas depois das perguntas do setor. O Gestor também lê, para saber o que a pesquisa dos seus setores pergunta.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description As perguntas gerais, na ordem. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": [
                         *         {
                         *           "id": 20,
                         *           "setorId": null,
                         *           "categoriaId": 9,
                         *           "texto": "O hospital estava limpo?",
                         *           "tipo": "ESCALA_1_5",
                         *           "opcoes": null,
                         *           "sugestoes": [],
                         *           "ordem": 1,
                         *           "ativa": true,
                         *           "temRespostas": true
                         *         }
                         *       ]
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["Pergunta"][];
                        };
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `perguntas:gerenciar` (Super Admin e Gestor a têm) ou com a senha provisória. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem permissão para isso.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        put?: never;
        /**
         * Cria uma pergunta geral, de todos os setores
         * @description A pergunta nasce ativa, entra no fim da ordem das gerais e passa a aparecer na pesquisa de todos os setores. Só quem enxerga todos os setores cria. A criação vai para a auditoria.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /**
                         * @description De 5 a 140 caracteres; os espaços das pontas saem.
                         * @example Como foi o atendimento na recepção?
                         */
                        texto: string;
                        /**
                         * @description Uma categoria ativa. Na edição, vale também a categoria que a pergunta já tem, mesmo desativada.
                         * @example 1
                         */
                        categoriaId: number;
                        tipo: components["schemas"]["TipoPergunta"];
                        /**
                         * @description Só na múltipla escolha, e nela obrigatórias: de 2 a 5 opções, cada uma com até 80 caracteres, sem repetir (nem com maiúsculas diferentes); os espaços das pontas saem. Nos outros tipos, `null`, a lista vazia ou nada.
                         * @example [
                         *       "Sim, e entendi tudo",
                         *       "Sim, mas fiquei com dúvidas",
                         *       "Não"
                         *     ]
                         */
                        opcoes?: string[] | null;
                        /**
                         * @description Só na escala de 1 a 5: as frases prontas do motivo da nota ruim, que a pesquisa mostra como botões. Até 5 frases, cada uma com até 80 caracteres, sem repetir (nem com maiúsculas diferentes); os espaços das pontas saem. A lista vazia tira as sugestões. Sem o campo, a criação fica sem sugestões e a edição mantém as que a pergunta já tem; nos outros tipos, a lista vazia ou nada.
                         * @example [
                         *       "Esperei muito tempo",
                         *       "Faltou informação"
                         *     ]
                         */
                        sugestoes?: string[];
                    };
                };
            };
            responses: {
                /** @description Pergunta criada. */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": {
                         *         "id": 21,
                         *         "setorId": null,
                         *         "categoriaId": 9,
                         *         "texto": "O hospital estava limpo?",
                         *         "tipo": "ESCALA_1_5",
                         *         "opcoes": null,
                         *         "sugestoes": [],
                         *         "ordem": 2,
                         *         "ativa": true,
                         *         "temRespostas": true
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["Pergunta"];
                        };
                    };
                };
                /** @description `VALIDACAO`: texto fora de 5 a 140 caracteres (em `texto`), categoria inexistente ou desativada (em `categoriaId`), tipo desconhecido (em `tipo`), opções erradas para o tipo (em `opcoes`) ou sugestões erradas para o tipo (em `sugestoes`). */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "opcoes",
                         *             "mensagem": "As opções não podem se repetir"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `perguntas:gerenciar`, para quem não enxerga todos os setores (o Gestor) ou com a senha provisória. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Isto vale para todos os setores: só quem cuida de todos eles pode mudar.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/perguntas-gerais/ordem": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Salva a nova ordem das perguntas gerais
         * @description Recebe os IDs de todas as perguntas gerais, ativas e inativas, na ordem nova. Só quem enxerga todos os setores muda. A mudança vai para a auditoria, com a ordem de antes e a de depois.
         */
        put: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /**
                         * @description Os IDs de todas as perguntas gerais, ativas e inativas, na nova ordem: a primeira da lista fica na posição 1.
                         * @example [
                         *       21,
                         *       20
                         *     ]
                         */
                        ids: number[];
                    };
                };
            };
            responses: {
                /** @description Ordem salva. */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description `VALIDACAO`: a lista não tem todas as perguntas gerais, uma vez cada, e só elas (em `ids`). */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "ids",
                         *             "mensagem": "A lista precisa ter todas as perguntas gerais"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `perguntas:gerenciar`, para quem não enxerga todos os setores (o Gestor) ou com a senha provisória. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Isto vale para todos os setores: só quem cuida de todos eles pode mudar.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/perguntas/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Edita o texto, a categoria, o tipo, as opções e as sugestões
         * @description Recebe a pergunta inteira, como na criação; a ordem e a situação não mudam. Sem o campo `sugestoes`, ficam as que a pergunta já tem (e nenhuma, se ela deixar de ser de 1 a 5). As respostas antigas guardam o texto que o paciente leu. Uma pergunta que já tem respostas não muda de tipo. A edição vai para a auditoria, com o antes e o depois. A pergunta geral só muda por quem enxerga todos os setores.
         */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: number;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /**
                         * @description De 5 a 140 caracteres; os espaços das pontas saem.
                         * @example Como foi o atendimento na recepção?
                         */
                        texto: string;
                        /**
                         * @description Uma categoria ativa. Na edição, vale também a categoria que a pergunta já tem, mesmo desativada.
                         * @example 1
                         */
                        categoriaId: number;
                        tipo: components["schemas"]["TipoPergunta"];
                        /**
                         * @description Só na múltipla escolha, e nela obrigatórias: de 2 a 5 opções, cada uma com até 80 caracteres, sem repetir (nem com maiúsculas diferentes); os espaços das pontas saem. Nos outros tipos, `null`, a lista vazia ou nada.
                         * @example [
                         *       "Sim, e entendi tudo",
                         *       "Sim, mas fiquei com dúvidas",
                         *       "Não"
                         *     ]
                         */
                        opcoes?: string[] | null;
                        /**
                         * @description Só na escala de 1 a 5: as frases prontas do motivo da nota ruim, que a pesquisa mostra como botões. Até 5 frases, cada uma com até 80 caracteres, sem repetir (nem com maiúsculas diferentes); os espaços das pontas saem. A lista vazia tira as sugestões. Sem o campo, a criação fica sem sugestões e a edição mantém as que a pergunta já tem; nos outros tipos, a lista vazia ou nada.
                         * @example [
                         *       "Esperei muito tempo",
                         *       "Faltou informação"
                         *     ]
                         */
                        sugestoes?: string[];
                    };
                };
            };
            responses: {
                /** @description Pergunta editada. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": {
                         *         "id": 12,
                         *         "setorId": 1,
                         *         "categoriaId": 1,
                         *         "texto": "Como foi o atendimento na recepção?",
                         *         "tipo": "ESCALA_1_5",
                         *         "opcoes": null,
                         *         "sugestoes": [
                         *           "Esperei muito tempo",
                         *           "Faltou informação"
                         *         ],
                         *         "ordem": 1,
                         *         "ativa": true,
                         *         "temRespostas": true
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["Pergunta"];
                        };
                    };
                };
                /** @description `VALIDACAO`: texto fora de 5 a 140 caracteres (em `texto`), categoria inexistente ou desativada (em `categoriaId`), tipo desconhecido (em `tipo`), opções erradas para o tipo (em `opcoes`) ou sugestões erradas para o tipo (em `sugestoes`). */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "opcoes",
                         *             "mensagem": "As opções não podem se repetir"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `perguntas:gerenciar`, numa pergunta de um setor que não é da pessoa, numa pergunta geral para quem não enxerga todos os setores (o Gestor) ou com a senha provisória. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem acesso a este setor.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_ENCONTRADO`: não existe pergunta com este ID. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_ENCONTRADO",
                         *         "mensagem": "Pergunta não encontrada.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `CONFLITO`: a pergunta já tem respostas e o tipo mudou. */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "CONFLITO",
                         *         "mensagem": "Esta pergunta já tem respostas, então o tipo não pode mudar. Crie outra pergunta e desative esta.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        trace?: never;
    };
    "/api/v1/sugestoes-do-comentario": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Sugestões do comentário no fim da pesquisa
         * @description As frases prontas que a pesquisa oferece no comentário depois da nota de 0 a 10, uma lista para cada tipo de comentário. São as mesmas em todos os setores, como a nota. Enquanto ninguém as escolhe, vêm as quatro listas vazias. O Gestor também lê.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description As sugestões do comentário. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": {
                         *         "ELOGIO": [
                         *           "A equipe foi muito atenciosa",
                         *           "O atendimento foi rápido"
                         *         ],
                         *         "RECLAMACAO": [
                         *           "Esperei muito tempo",
                         *           "Faltou informação sobre o atendimento"
                         *         ],
                         *         "SUGESTAO": [
                         *           "Avisar quanto tempo falta para ser chamado"
                         *         ],
                         *         "OUTRO": []
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["SugestoesDoComentario"];
                        };
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `perguntas:gerenciar` (Super Admin e Gestor a têm) ou com a senha provisória. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem permissão para isso.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        /**
         * Troca as sugestões do comentário no fim da pesquisa
         * @description Recebe as quatro listas, que substituem as atuais inteiras, em todos os setores: a lista vazia tira as sugestões daquele tipo. Só quem enxerga todos os setores muda. A frase escolhida na pesquisa vai para a caixa de texto, e o comentário continua texto livre. A troca vai para a auditoria, com o antes e o depois; um pedido que não muda nada não grava.
         */
        put: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /**
                         * @description Até 5 frases, cada uma com até 80 caracteres, sem repetir (nem com maiúsculas diferentes); os espaços das pontas saem. Vazia: sem sugestões.
                         * @example [
                         *       "A equipe foi muito atenciosa",
                         *       "O atendimento foi rápido"
                         *     ]
                         */
                        ELOGIO: string[];
                        /**
                         * @description Até 5 frases, cada uma com até 80 caracteres, sem repetir (nem com maiúsculas diferentes); os espaços das pontas saem. Vazia: sem sugestões.
                         * @example [
                         *       "Esperei muito tempo",
                         *       "Faltou informação sobre o atendimento"
                         *     ]
                         */
                        RECLAMACAO: string[];
                        /**
                         * @description Até 5 frases, cada uma com até 80 caracteres, sem repetir (nem com maiúsculas diferentes); os espaços das pontas saem. Vazia: sem sugestões.
                         * @example [
                         *       "Avisar quanto tempo falta para ser chamado"
                         *     ]
                         */
                        SUGESTAO: string[];
                        /**
                         * @description Até 5 frases, cada uma com até 80 caracteres, sem repetir (nem com maiúsculas diferentes); os espaços das pontas saem. Vazia: sem sugestões.
                         * @example []
                         */
                        OUTRO: string[];
                    };
                };
            };
            responses: {
                /** @description Sugestões gravadas, como ficaram. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": {
                         *         "ELOGIO": [
                         *           "A equipe foi muito atenciosa",
                         *           "O atendimento foi rápido"
                         *         ],
                         *         "RECLAMACAO": [
                         *           "Esperei muito tempo",
                         *           "Faltou informação sobre o atendimento"
                         *         ],
                         *         "SUGESTAO": [
                         *           "Avisar quanto tempo falta para ser chamado"
                         *         ],
                         *         "OUTRO": []
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["SugestoesDoComentario"];
                        };
                    };
                };
                /** @description `VALIDACAO`: uma lista faltando, com mais de 5 frases, com uma frase vazia, com mais de 80 caracteres ou repetida (no tipo do comentário: `ELOGIO`, `RECLAMACAO`, `SUGESTAO` ou `OUTRO`). */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "RECLAMACAO",
                         *             "mensagem": "As sugestões não podem se repetir"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `perguntas:gerenciar`, para quem não enxerga todos os setores (o Gestor) ou com a senha provisória. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Isto vale para todos os setores: só quem cuida de todos eles pode mudar.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/pergunta-nps": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Pergunta de 0 a 10
         * @description O texto da pergunta de 0 a 10, a última da pesquisa, a mesma em todos os setores. Enquanto ninguém o muda, vem o padrão. O Gestor também lê.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description A pergunta de 0 a 10. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": {
                         *         "texto": "De 0 a 10, qual a probabilidade de você recomendar o hospital a alguém?"
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["PerguntaNps"];
                        };
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `perguntas:gerenciar` (Super Admin e Gestor a têm) ou com a senha provisória. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem permissão para isso.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        /**
         * Troca o texto da pergunta de 0 a 10
         * @description Troca o texto em todos os setores, nas próximas pesquisas: as notas já dadas continuam valendo. Só quem enxerga todos os setores muda. A troca vai para a auditoria, com o antes e o depois; um pedido que não muda nada não grava.
         */
        put: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /**
                         * @description De 5 a 140 caracteres; os espaços das pontas saem.
                         * @example De 0 a 10, qual a probabilidade de você recomendar o hospital a alguém?
                         */
                        texto: string;
                    };
                };
            };
            responses: {
                /** @description Texto gravado, como ficou. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": {
                         *         "texto": "De 0 a 10, qual a probabilidade de você recomendar o hospital a alguém?"
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["PerguntaNps"];
                        };
                    };
                };
                /** @description `VALIDACAO`: dados inválidos, com um item em `detalhes` para cada campo errado. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "texto",
                         *             "mensagem": "Escreva a pergunta"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `perguntas:gerenciar`, para quem não enxerga todos os setores (o Gestor) ou com a senha provisória. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Isto vale para todos os setores: só quem cuida de todos eles pode mudar.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/perguntas/{id}/status": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Ativa ou desativa uma pergunta
         * @description Nada é apagado: a pergunta inativa sai da pesquisa, e as respostas dela continuam nos indicadores. A mudança vai para a auditoria.
         */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: number;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** @description `true` ativa a pergunta, que volta à pesquisa; `false` a desativa. */
                        ativa: boolean;
                    };
                };
            };
            responses: {
                /** @description Situação da pergunta atualizada. */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description `VALIDACAO`: dados inválidos, com um item em `detalhes` para cada campo errado. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "ativa",
                         *             "mensagem": "Obrigatório"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `perguntas:gerenciar`, numa pergunta de um setor que não é da pessoa, numa pergunta geral para quem não enxerga todos os setores (o Gestor) ou com a senha provisória. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem acesso a este setor.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_ENCONTRADO`: não existe pergunta com este ID. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_ENCONTRADO",
                         *         "mensagem": "Pergunta não encontrada.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        trace?: never;
    };
    "/api/v1/usuarios": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Contas do painel
         * @description Ativas e inativas, em ordem alfabética e sem paginação. O `convite` diz só a situação e o prazo: o token e o código aparecem uma vez, na resposta que os cria.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description As contas, em ordem alfabética. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": [
                         *         {
                         *           "id": 7,
                         *           "nome": "Ana Souza",
                         *           "email": "ana.souza@hospital.com.br",
                         *           "perfil": "GESTOR",
                         *           "ativo": true,
                         *           "trocarSenha": false,
                         *           "convite": null,
                         *           "setorIds": [
                         *             1,
                         *             4
                         *           ],
                         *           "ultimoLoginEm": "2026-11-20T11:42:05.120Z"
                         *         },
                         *         {
                         *           "id": 9,
                         *           "nome": "Bruno Lima",
                         *           "email": "bruno.lima@hospital.com.br",
                         *           "perfil": "OUVIDORIA",
                         *           "ativo": true,
                         *           "trocarSenha": true,
                         *           "convite": {
                         *             "situacao": "PENDENTE",
                         *             "expiraEm": "2026-11-23T11:42:05.120Z"
                         *           },
                         *           "setorIds": [],
                         *           "ultimoLoginEm": null
                         *         },
                         *         {
                         *           "id": 3,
                         *           "nome": "Carla Mendes",
                         *           "email": "carla.mendes@hospital.com.br",
                         *           "perfil": "VISUALIZADOR",
                         *           "ativo": false,
                         *           "trocarSenha": false,
                         *           "convite": null,
                         *           "setorIds": [
                         *             2
                         *           ],
                         *           "ultimoLoginEm": "2026-10-02T19:03:44.981Z"
                         *         }
                         *       ]
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["Usuario"][];
                        };
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `usuarios:gerenciar` (só o Super Admin a tem) ou com a senha provisória. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem permissão para isso.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        put?: never;
        /**
         * Cria uma conta e o convite para a pessoa criar a senha
         * @description A conta nasce ativa, sem setores e sem senha: até a pessoa aceitar o convite, o login dela dá o 401 de sempre. O convite vale 72 horas e uma vez só, e o token e o código só aparecem nesta resposta, que não fica em cache (`Cache-Control: no-store`). O sistema não envia nada: quem criou a conta manda o link (`/convite#<token>`) e passa o código separado. Os setores são definidos em `PUT /usuarios/{id}/setores`. A criação vai para a auditoria, sem o convite.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /**
                         * @description De 3 a 100 caracteres; os espaços das pontas saem.
                         * @example Ana Souza
                         */
                        nome: string;
                        /**
                         * Format: email
                         * @description Gravado em minúsculas. Não se repete entre os usuários e não muda depois.
                         * @example ana.souza@hospital.com.br
                         */
                        email: string;
                        perfil: components["schemas"]["Perfil"];
                    };
                };
            };
            responses: {
                /** @description Conta criada. */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": {
                         *         "usuario": {
                         *           "id": 7,
                         *           "nome": "Ana Souza",
                         *           "email": "ana.souza@hospital.com.br",
                         *           "perfil": "GESTOR",
                         *           "ativo": true,
                         *           "trocarSenha": true,
                         *           "convite": {
                         *             "situacao": "PENDENTE",
                         *             "expiraEm": "2026-11-23T11:42:05.120Z"
                         *           },
                         *           "setorIds": [],
                         *           "ultimoLoginEm": null
                         *         },
                         *         "convite": {
                         *           "token": "3f9a1c7e5b2d8046f1e3a5c7092b4d6e8f0a1b3c5d7e9f2041638597a0b2c4d6",
                         *           "codigoDeAcesso": "048213",
                         *           "expiraEm": "2026-11-23T11:42:05.120Z"
                         *         }
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: {
                                usuario: components["schemas"]["Usuario"];
                                convite: components["schemas"]["ConviteGerado"];
                            };
                        };
                    };
                };
                /** @description `VALIDACAO`: nome com menos de 3 caracteres (em `nome`), e-mail inválido (em `email`) ou perfil desconhecido (em `perfil`). */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "email",
                         *             "mensagem": "Digite um e-mail válido, como nome@hospital.com.br"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `usuarios:gerenciar` (só o Super Admin a tem) ou com a senha provisória. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem permissão para isso.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `CONFLITO`: o e-mail já é de outra conta. */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "CONFLITO",
                         *         "mensagem": "Já existe um usuário com este e-mail.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/usuarios/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Edita o nome e o perfil
         * @description Só os campos enviados mudam; o e-mail não muda. O perfil novo vale na hora, sem esperar o token vencer. A mudança de perfil vai para a auditoria, com o antes e o depois.
         */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: number;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /**
                         * @description De 3 a 100 caracteres; os espaços das pontas saem.
                         * @example Ana Souza
                         */
                        nome?: string;
                        perfil?: components["schemas"]["Perfil"];
                    };
                };
            };
            responses: {
                /** @description Conta editada. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": {
                         *         "id": 7,
                         *         "nome": "Ana Souza",
                         *         "email": "ana.souza@hospital.com.br",
                         *         "perfil": "GESTOR",
                         *         "ativo": true,
                         *         "trocarSenha": false,
                         *         "convite": null,
                         *         "setorIds": [
                         *           1,
                         *           4
                         *         ],
                         *         "ultimoLoginEm": "2026-11-20T11:42:05.120Z"
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["Usuario"];
                        };
                    };
                };
                /** @description `VALIDACAO`: nome com menos de 3 caracteres (em `nome`), perfil desconhecido (em `perfil`) ou nada para mudar. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "nome",
                         *             "mensagem": "Informe o nome completo"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `usuarios:gerenciar` (só o Super Admin a tem) ou com a senha provisória. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem permissão para isso.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_ENCONTRADO`: não existe usuário com este ID. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_ENCONTRADO",
                         *         "mensagem": "Usuário não encontrado.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `CONFLITO`: a pessoa tenta mudar o próprio perfil, ou a conta é uma das da entrada de demonstração, com ela ligada no servidor. */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "CONFLITO",
                         *         "mensagem": "Você não pode mudar o próprio perfil.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        trace?: never;
    };
    "/api/v1/usuarios/{id}/setores": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Define os setores da pessoa
         * @description A lista substitui os setores de antes. O escopo novo vale na hora. A mudança vai para a auditoria, com o antes e o depois.
         */
        put: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: number;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /**
                         * @description Todos os setores da pessoa, que substituem os de antes; a lista vazia tira todos. Repetidos contam uma vez, e setores inativos valem.
                         * @example [
                         *       1,
                         *       4
                         *     ]
                         */
                        setorIds: number[];
                    };
                };
            };
            responses: {
                /** @description Setores definidos. */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description `VALIDACAO`: algum setor não existe (em `setorIds`). */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "setorIds",
                         *             "mensagem": "Um dos setores escolhidos não existe."
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `usuarios:gerenciar` (só o Super Admin a tem) ou com a senha provisória. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem permissão para isso.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_ENCONTRADO`: não existe usuário com este ID. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_ENCONTRADO",
                         *         "mensagem": "Usuário não encontrado.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `CONFLITO`: a conta é uma das da entrada de demonstração, com ela ligada no servidor. */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "CONFLITO",
                         *         "mensagem": "Esta é uma conta de demonstração, usada por todos que testam o sistema: ela não pode ser alterada. Para testar, crie outra conta.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/usuarios/{id}/status": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Ativa ou desativa uma conta
         * @description Nada é apagado, a não ser o convite que a pessoa ainda não aceitou. Desativar derruba na hora todas as sessões da pessoa, que não entra mais até ser ativada de novo. A mudança vai para a auditoria.
         */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: number;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** @description `true` ativa a conta; `false` a desativa e derruba as sessões. */
                        ativo: boolean;
                    };
                };
            };
            responses: {
                /** @description Situação da conta atualizada. */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description `VALIDACAO`: dados inválidos, com um item em `detalhes` para cada campo errado. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "ativo",
                         *             "mensagem": "Obrigatório"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `usuarios:gerenciar` (só o Super Admin a tem) ou com a senha provisória. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem permissão para isso.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_ENCONTRADO`: não existe usuário com este ID. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_ENCONTRADO",
                         *         "mensagem": "Usuário não encontrado.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `CONFLITO`: a pessoa tenta desativar a própria conta, ou a conta é uma das da entrada de demonstração, com ela ligada no servidor. */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "CONFLITO",
                         *         "mensagem": "Você não pode desativar a própria conta.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        trace?: never;
    };
    "/api/v1/usuarios/{id}/redefinir-senha": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Gera outra senha provisória
         * @description Para quem esqueceu a senha: a senha de antes deixa de valer, a troca passa a ser obrigatória no próximo acesso, as sessões da pessoa caem e o convite, se houver, deixa de valer. A senha nova só aparece nesta resposta, que não fica em cache. A redefinição vai para a auditoria, sem a senha.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: number;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Senha redefinida. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": {
                         *         "senhaProvisoria": "Wr4t-hN8c-Zm2p"
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: {
                                /**
                                 * @description Gerada pela API e mostrada só nesta resposta: o banco guarda o hash. Segue a regra de senha, e a troca é obrigatória no próximo acesso.
                                 * @example Kp7m-Qx3r-Tz9w
                                 */
                                senhaProvisoria: string;
                            };
                        };
                    };
                };
                /** @description `VALIDACAO`: dados inválidos, com um item em `detalhes` para cada campo errado. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "contato.telefone",
                         *             "mensagem": "Telefone com DDD, só números"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `usuarios:gerenciar` (só o Super Admin a tem) ou com a senha provisória. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem permissão para isso.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_ENCONTRADO`: não existe usuário com este ID. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_ENCONTRADO",
                         *         "mensagem": "Usuário não encontrado.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `CONFLITO`: a conta é uma das da entrada de demonstração, com ela ligada no servidor. */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "CONFLITO",
                         *         "mensagem": "Esta é uma conta de demonstração, usada por todos que testam o sistema: ela não pode ser alterada. Para testar, crie outra conta.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/usuarios/{id}/convite": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Gera outro convite
         * @description Para quem ainda não criou a senha e perdeu o link ou o código, deixou o convite vencer ou o bloqueou. O convite anterior e a senha provisória, se houver, deixam de valer, e as sessões da pessoa caem. O token e o código só aparecem nesta resposta, que não fica em cache. Vai para a auditoria, sem nenhum dos dois.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: number;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Convite gerado. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": {
                         *         "convite": {
                         *           "token": "3f9a1c7e5b2d8046f1e3a5c7092b4d6e8f0a1b3c5d7e9f2041638597a0b2c4d6",
                         *           "codigoDeAcesso": "048213",
                         *           "expiraEm": "2026-11-23T11:42:05.120Z"
                         *         }
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: {
                                convite: components["schemas"]["ConviteGerado"];
                            };
                        };
                    };
                };
                /** @description `VALIDACAO`: dados inválidos, com um item em `detalhes` para cada campo errado. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "contato.telefone",
                         *             "mensagem": "Telefone com DDD, só números"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `usuarios:gerenciar` (só o Super Admin a tem) ou com a senha provisória. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem permissão para isso.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_ENCONTRADO`: não existe usuário com este ID. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_ENCONTRADO",
                         *         "mensagem": "Usuário não encontrado.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `CONFLITO`: a pessoa já criou a própria senha, a conta está desativada, ou a conta é uma das da entrada de demonstração, com ela ligada no servidor. */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "CONFLITO",
                         *         "mensagem": "Esta pessoa já criou a senha dela. Se ela esqueceu, use \"Redefinir senha\".",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/respostas": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Avaliações uma a uma, com filtros e ordenação
         * @description Os filtros do painel são todos opcionais aqui: sem `inicio` ou sem `fim`, o período fica aberto daquele lado, e sem `base` vale o dia do atendimento. Além deles, a classificação, a situação (concluídas ou interrompidas antes da nota de 0 a 10) e se a avaliação tem comentário ou pedido de retorno. 20 por página se o pedido não disser outro número; `meta.total` conta todas as páginas. Sem `ordenarPor` e `ordem`, da primeira resposta mais recente para a mais antiga. A avaliação interrompida vem com `nps` `null` e `concluida` `false`; a que ficou sem resposta nenhuma (a pessoa apagou a única que deu) não vem. O telefone nunca aparece na lista. Exige `respostas:ver`: o Super Admin, o Gestor e a Ouvidoria; o Visualizador não tem. Super Admin e Ouvidoria veem todos os setores; o Gestor, só os seus.
         */
        get: {
            parameters: {
                query?: {
                    /** @description Primeiro dia do período, em AAAA-MM-DD, incluído. */
                    inicio?: string;
                    /** @description Último dia do período, em AAAA-MM-DD, incluído; igual ou depois do início. */
                    fim?: string;
                    /** @description `ATENDIMENTO` compara o período com o dia do atendimento; `ENVIO`, com o dia do envio da avaliação no horário de Brasília (uma resposta enviada às 23h30 do dia 10 conta no dia 10). */
                    base?: components["schemas"]["BaseData"];
                    /** @description Só este setor. Sem ele, todos os que a pessoa enxerga; o Gestor e o Visualizador que pedem um setor que não é seu recebem 403. */
                    setorId?: number;
                    /** @description Só as respostas deste turno. */
                    turnoId?: number;
                    /** @description `WEB` no celular ou no computador; `TOTEM` no aparelho do hospital, de um setor ou da pesquisa geral. */
                    canal?: components["schemas"]["Canal"];
                    /** @description A pior entre a do NPS e a de cada nota de 1 a 5, com os limites das configurações de quando a avaliação nasceu (no padrão, NPS até 6 é baixa e até 2 é baixíssima; nota até 3 é baixa e 1 é baixíssima). Mudar um limite depois não a muda. O front escolhe a próxima tela por ela. */
                    classificacao?: components["schemas"]["Classificacao"];
                    /** @description `CONCLUIDA`: só as avaliações que chegaram à nota de 0 a 10; `INTERROMPIDA`: só as que pararam antes. Sem ele, todas. */
                    situacao?: "CONCLUIDA" | "INTERROMPIDA";
                    /** @description `true`: só as avaliações com comentário; `false`: só as sem. Sem ele, todas. */
                    comComentario?: boolean;
                    /** @description `true`: só as avaliações com pedido de retorno; `false`: só as sem. Sem ele, todas. */
                    comRetorno?: boolean;
                    pagina?: number;
                    porPagina?: number;
                    /** @description O dia do atendimento, o instante do envio ou o NPS. No empate, a de ID maior primeiro na ordem `desc` e a de ID menor na `asc`. Pelo NPS, as avaliações sem a nota vêm no fim, nas duas ordens. */
                    ordenarPor?: "dataAtendimento" | "enviadoEm" | "nps";
                    /** @description `asc`, do menor para o maior; `desc`, do maior para o menor. */
                    ordem?: "asc" | "desc";
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description As avaliações da página. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": [
                         *         {
                         *           "id": 845,
                         *           "setorId": 1,
                         *           "setor": "Pronto Atendimento",
                         *           "canal": "TOTEM",
                         *           "dataAtendimento": "2026-11-10",
                         *           "turno": "Manhã",
                         *           "nps": 3,
                         *           "classificacao": "BAIXA",
                         *           "enviadoEm": "2026-11-10T14:22:00.000Z",
                         *           "concluida": true,
                         *           "temComentario": true,
                         *           "temMotivo": true,
                         *           "pediuRetorno": true
                         *         },
                         *         {
                         *           "id": 843,
                         *           "setorId": 1,
                         *           "setor": "Pronto Atendimento",
                         *           "canal": "WEB",
                         *           "dataAtendimento": "2026-11-10",
                         *           "turno": "Manhã",
                         *           "nps": null,
                         *           "classificacao": "BAIXISSIMA",
                         *           "enviadoEm": "2026-11-10T13:40:00.000Z",
                         *           "concluida": false,
                         *           "temComentario": false,
                         *           "temMotivo": true,
                         *           "pediuRetorno": false
                         *         },
                         *         {
                         *           "id": 844,
                         *           "setorId": 3,
                         *           "setor": "Pediatria",
                         *           "canal": "WEB",
                         *           "dataAtendimento": "2026-11-09",
                         *           "turno": "Tarde",
                         *           "nps": 10,
                         *           "classificacao": "NORMAL",
                         *           "enviadoEm": "2026-11-10T12:05:00.000Z",
                         *           "concluida": true,
                         *           "temComentario": false,
                         *           "temMotivo": false,
                         *           "pediuRetorno": false
                         *         }
                         *       ],
                         *       "meta": {
                         *         "pagina": 1,
                         *         "porPagina": 20,
                         *         "total": 134
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["RespostaResumo"][];
                            meta: components["schemas"]["Meta"];
                        };
                    };
                };
                /** @description `VALIDACAO`: data fora do formato AAAA-MM-DD ou que não existe; `fim` antes de `inicio`; ou `base`, `setorId`, `turnoId`, `canal`, `classificacao`, `situacao`, `comComentario`, `comRetorno`, `pagina`, `porPagina` (de 1 a 100), `ordenarPor` ou `ordem` fora dos valores aceitos. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "fim",
                         *             "mensagem": "A data final precisa ser igual ou depois da inicial"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `respostas:ver` (o Visualizador não a tem), num `setorId` que não é da pessoa ou com a senha provisória. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem permissão para isso.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/respostas/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Uma avaliação inteira
         * @description O resumo da lista, as perguntas como o paciente as viu (o texto, a categoria e o tipo do momento da resposta), a nota de cada uma, o comentário e o pedido de retorno. Na avaliação interrompida, só as perguntas respondidas até ali, com a nota de 0 a 10 `null`. Cada nota de 1 a 5 vem classificada com os limites de quando a avaliação nasceu, mesmo que as configurações mudem. O telefone vem mascarado, com os 4 últimos dígitos; o número completo só sai em `POST /contatos/{id}/revelar-telefone`, com `contatos:ver`. Com uma escala importada que cobre o dia, `equipe` diz quem estava no plantão do setor e do turno (na Noite, também o plantão da véspera, que pega a madrugada). Exige `respostas:ver`: o Super Admin, o Gestor e a Ouvidoria; o Visualizador não tem. Super Admin e Ouvidoria veem todos os setores; o Gestor, só os seus.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: number;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description A avaliação. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": {
                         *         "id": 845,
                         *         "setorId": 1,
                         *         "setor": "Pronto Atendimento",
                         *         "canal": "TOTEM",
                         *         "dataAtendimento": "2026-11-10",
                         *         "turno": "Manhã",
                         *         "nps": 3,
                         *         "classificacao": "BAIXA",
                         *         "enviadoEm": "2026-11-10T14:22:00.000Z",
                         *         "concluida": true,
                         *         "temComentario": true,
                         *         "temMotivo": true,
                         *         "pediuRetorno": true,
                         *         "itens": [
                         *           {
                         *             "perguntaId": 12,
                         *             "perguntaTexto": "Como você avalia o atendimento na recepção?",
                         *             "categoria": "Recepção",
                         *             "tipo": "ESCALA_1_5",
                         *             "valorNumero": 2,
                         *             "valorTexto": null,
                         *             "classificacao": "BAIXA",
                         *             "motivo": "Ninguém me disse quanto tempo ia demorar."
                         *           },
                         *           {
                         *             "perguntaId": 13,
                         *             "perguntaTexto": "Você foi chamado pelo nome?",
                         *             "categoria": "Triagem",
                         *             "tipo": "SIM_NAO",
                         *             "valorNumero": null,
                         *             "valorTexto": "NAO",
                         *             "classificacao": null,
                         *             "motivo": null
                         *           }
                         *         ],
                         *         "comentario": {
                         *           "tipo": "RECLAMACAO",
                         *           "texto": "Esperei mais de duas horas sem nenhuma informação."
                         *         },
                         *         "contato": {
                         *           "id": 31,
                         *           "telefoneMascarado": "•••• 0042",
                         *           "status": "NOVO"
                         *         },
                         *         "equipe": {
                         *           "status": "VINCULADA_EQUIPE",
                         *           "profissionais": [
                         *             {
                         *               "nome": "Paula Rezende",
                         *               "funcao": "Enfermeira",
                         *               "inicio": "13:00",
                         *               "fim": "19:00",
                         *               "daVespera": false
                         *             },
                         *             {
                         *               "nome": "Rodrigo Pires",
                         *               "funcao": "Médico plantonista",
                         *               "inicio": "07:00",
                         *               "fim": "19:00",
                         *               "daVespera": false
                         *             }
                         *           ]
                         *         }
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["RespostaDetalhe"];
                        };
                    };
                };
                /** @description `VALIDACAO`: dados inválidos, com um item em `detalhes` para cada campo errado. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "contato.telefone",
                         *             "mensagem": "Telefone com DDD, só números"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `respostas:ver` (o Visualizador não a tem), numa resposta de um setor que não é da pessoa ou com a senha provisória. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem acesso a este setor.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_ENCONTRADO`: a resposta não existe. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_ENCONTRADO",
                         *         "mensagem": "Resposta não encontrada.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/contatos": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Pacientes que pediram retorno
         * @description Os pedidos de retorno, do consentimento mais recente para o mais antigo, com o telefone mascarado e o atendimento: quem está com o pedido, as ligações e o encerramento. O período (`inicio` e `fim`, incluídos e opcionais) é comparado com a `base`, como no painel: o dia do atendimento, se o pedido não disser outra coisa, ou o dia do envio em Brasília. A fila é `status=NOVO,PENDENTE`, e os pedidos com quem pergunta, `meus=true`. 20 por página se o pedido não disser outro número; `meta.total` conta todas as páginas. Exige `contatos:ver`.
         */
        get: {
            parameters: {
                query?: {
                    /** @description Primeiro dia do período, em AAAA-MM-DD, incluído. */
                    inicio?: string;
                    /** @description Último dia do período, em AAAA-MM-DD, incluído; igual ou depois do início. */
                    fim?: string;
                    /** @description `ATENDIMENTO` compara o período com o dia do atendimento; `ENVIO`, com o dia do envio da avaliação no horário de Brasília (uma resposta enviada às 23h30 do dia 10 conta no dia 10). */
                    base?: components["schemas"]["BaseData"];
                    /** @description Só este setor. Sem ele, todos os que a pessoa enxerga; o Gestor e o Visualizador que pedem um setor que não é seu recebem 403. */
                    setorId?: number;
                    /** @description Só os pedidos nestes status: um ou mais de `NOVO`, `PENDENTE`, `EM_ATENDIMENTO`, `RESOLVIDO`, separados por vírgula. A fila é `NOVO,PENDENTE`. Sem ele, todos. */
                    status?: string;
                    /** @description `true`: só os pedidos que estão com quem pergunta, em atendimento. Os que a pessoa já encerrou ficam de fora. `false`, ou sem ele: todos. */
                    meus?: boolean;
                    pagina?: number;
                    porPagina?: number;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Os pedidos da página. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": [
                         *         {
                         *           "id": 31,
                         *           "respostaId": 845,
                         *           "setor": "Pronto Atendimento",
                         *           "dataAtendimento": "2026-12-06",
                         *           "nps": 3,
                         *           "classificacao": "BAIXA",
                         *           "comentario": {
                         *             "tipo": "RECLAMACAO",
                         *             "texto": "Esperei mais de duas horas sem nenhuma informação."
                         *           },
                         *           "telefoneMascarado": "•••• 0042",
                         *           "consentimentoEm": "2026-12-06T14:23:10.000Z",
                         *           "status": "NOVO",
                         *           "responsavel": null,
                         *           "assumidoEm": null,
                         *           "ligacoes": 0,
                         *           "ultimaLigacao": null,
                         *           "encerramento": null
                         *         },
                         *         {
                         *           "id": 30,
                         *           "respostaId": 838,
                         *           "setor": "Ambulatório",
                         *           "dataAtendimento": "2026-12-06",
                         *           "nps": 1,
                         *           "classificacao": "BAIXISSIMA",
                         *           "comentario": null,
                         *           "telefoneMascarado": "•••• 7788",
                         *           "consentimentoEm": "2026-12-06T14:23:10.000Z",
                         *           "status": "RESOLVIDO",
                         *           "responsavel": {
                         *             "id": 4,
                         *             "nome": "Maria Souza"
                         *           },
                         *           "assumidoEm": "2026-12-07T12:10:00.000Z",
                         *           "ligacoes": 1,
                         *           "ultimaLigacao": {
                         *             "resultado": "ATENDEU",
                         *             "em": "2026-12-07T18:02:00.000Z"
                         *           },
                         *           "encerramento": {
                         *             "desfecho": "CONTATO_FEITO",
                         *             "mensagem": "Paciente atendido. Explicamos o horário de visitas e ele agradeceu o retorno.",
                         *             "em": "2026-12-07T18:10:00.000Z",
                         *             "por": {
                         *               "id": 4,
                         *               "nome": "Maria Souza"
                         *             }
                         *           }
                         *         }
                         *       ],
                         *       "meta": {
                         *         "pagina": 1,
                         *         "porPagina": 20,
                         *         "total": 2
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["PedidoRetorno"][];
                            meta: components["schemas"]["Meta"];
                        };
                    };
                };
                /** @description `VALIDACAO`: data fora do formato AAAA-MM-DD ou que não existe; `fim` antes de `inicio`; ou `base`, `setorId`, `status`, `meus`, `pagina` ou `porPagina` (de 1 a 100) fora dos valores aceitos. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "fim",
                         *             "mensagem": "A data final precisa ser igual ou depois da inicial"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `contatos:ver` (só o Super Admin e a Ouvidoria a têm; o Gestor e o Visualizador, não) ou com a senha provisória. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem permissão para isso.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/contatos/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Um pedido de retorno, com o histórico do atendimento
         * @description O pedido, no formato da lista, e cada passo do atendimento, do mais antigo para o mais recente: quem assumiu, as ligações, as devoluções e o encerramento, com o que foi escrito em cada um. Exige `contatos:ver`.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: number;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description O pedido e o histórico. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": {
                         *         "id": 31,
                         *         "respostaId": 845,
                         *         "setor": "Pronto Atendimento",
                         *         "dataAtendimento": "2026-12-06",
                         *         "nps": 3,
                         *         "classificacao": "BAIXA",
                         *         "comentario": {
                         *           "tipo": "RECLAMACAO",
                         *           "texto": "Esperei mais de duas horas sem nenhuma informação."
                         *         },
                         *         "telefoneMascarado": "•••• 0042",
                         *         "consentimentoEm": "2026-12-06T14:23:10.000Z",
                         *         "status": "RESOLVIDO",
                         *         "responsavel": {
                         *           "id": 4,
                         *           "nome": "Maria Souza"
                         *         },
                         *         "assumidoEm": "2026-12-07T12:10:00.000Z",
                         *         "ligacoes": 1,
                         *         "ultimaLigacao": {
                         *           "resultado": "ATENDEU",
                         *           "em": "2026-12-07T18:02:00.000Z"
                         *         },
                         *         "encerramento": {
                         *           "desfecho": "CONTATO_FEITO",
                         *           "mensagem": "Paciente atendido. Explicamos o horário de visitas e ele agradeceu o retorno.",
                         *           "em": "2026-12-07T18:10:00.000Z",
                         *           "por": {
                         *             "id": 4,
                         *             "nome": "Maria Souza"
                         *           }
                         *         },
                         *         "historico": [
                         *           {
                         *             "evento": "ASSUMIU",
                         *             "statusAnterior": "NOVO",
                         *             "statusNovo": "EM_ATENDIMENTO",
                         *             "resultado": null,
                         *             "observacao": null,
                         *             "usuario": {
                         *               "id": 4,
                         *               "nome": "Maria Souza"
                         *             },
                         *             "em": "2026-12-07T12:10:00.000Z"
                         *           },
                         *           {
                         *             "evento": "LIGACAO",
                         *             "statusAnterior": "EM_ATENDIMENTO",
                         *             "statusNovo": "EM_ATENDIMENTO",
                         *             "resultado": "ATENDEU",
                         *             "observacao": "Perguntou do horário de visitas e reclamou da espera na recepção.",
                         *             "usuario": {
                         *               "id": 4,
                         *               "nome": "Maria Souza"
                         *             },
                         *             "em": "2026-12-07T18:02:00.000Z"
                         *           },
                         *           {
                         *             "evento": "ENCERROU",
                         *             "statusAnterior": "EM_ATENDIMENTO",
                         *             "statusNovo": "RESOLVIDO",
                         *             "resultado": null,
                         *             "observacao": "Paciente atendido. Explicamos o horário de visitas e ele agradeceu o retorno.",
                         *             "usuario": {
                         *               "id": 4,
                         *               "nome": "Maria Souza"
                         *             },
                         *             "em": "2026-12-07T18:10:00.000Z"
                         *           }
                         *         ]
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["PedidoRetornoDetalhe"];
                        };
                    };
                };
                /** @description `VALIDACAO`: dados inválidos, com um item em `detalhes` para cada campo errado. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "contato.telefone",
                         *             "mensagem": "Telefone com DDD, só números"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `contatos:ver` (só o Super Admin e a Ouvidoria a têm; o Gestor e o Visualizador, não), com a senha provisória ou num pedido de um setor que não é da pessoa. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem acesso a este setor.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_ENCONTRADO`: o pedido não existe. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_ENCONTRADO",
                         *         "mensagem": "Pedido de retorno não encontrado.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/contatos/{id}/assumir": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Assume um pedido da fila
         * @description O pedido `NOVO` ou `PENDENTE` passa a `EM_ATENDIMENTO`, com quem assumiu como responsável. De dois cliques ao mesmo tempo, um assume, e o outro recebe 409. Assumir de novo um pedido que já é da pessoa devolve 200 sem mudar nada. Sem corpo. Grava a linha do histórico e a da auditoria, esta sem os textos, e devolve o pedido atualizado, no formato da lista. Exige `contatos:gerenciar`.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: number;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description O pedido, com quem o assumiu. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": {
                         *         "id": 31,
                         *         "respostaId": 845,
                         *         "setor": "Pronto Atendimento",
                         *         "dataAtendimento": "2026-12-06",
                         *         "nps": 3,
                         *         "classificacao": "BAIXA",
                         *         "comentario": {
                         *           "tipo": "RECLAMACAO",
                         *           "texto": "Esperei mais de duas horas sem nenhuma informação."
                         *         },
                         *         "telefoneMascarado": "•••• 0042",
                         *         "consentimentoEm": "2026-12-06T14:23:10.000Z",
                         *         "status": "EM_ATENDIMENTO",
                         *         "responsavel": {
                         *           "id": 4,
                         *           "nome": "Maria Souza"
                         *         },
                         *         "assumidoEm": "2026-12-07T12:10:00.000Z",
                         *         "ligacoes": 0,
                         *         "ultimaLigacao": null,
                         *         "encerramento": null
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["PedidoRetorno"];
                        };
                    };
                };
                /** @description `VALIDACAO`: dados inválidos, com um item em `detalhes` para cada campo errado. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "contato.telefone",
                         *             "mensagem": "Telefone com DDD, só números"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `contatos:gerenciar` (só o Super Admin e a Ouvidoria a têm; o Gestor e o Visualizador, não), com a senha provisória ou num pedido de um setor que não é da pessoa. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem acesso a este setor.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_ENCONTRADO`: o pedido não existe. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_ENCONTRADO",
                         *         "mensagem": "Pedido de retorno não encontrado.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `CONFLITO`: o pedido está com outra pessoa ou já foi encerrado. */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "CONFLITO",
                         *         "mensagem": "Maria Souza já assumiu este pedido.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/contatos/{id}/ligacoes": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Registra uma tentativa de ligação
         * @description Só o responsável pelo pedido, que continua `EM_ATENDIMENTO`. A `observacao` (como foi a conversa) é obrigatória quando a pessoa atendeu. A hora é a do servidor. Grava a linha do histórico e a da auditoria, esta sem os textos, e devolve o pedido atualizado, no formato da lista. Exige `contatos:gerenciar`.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: number;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["NovaLigacao"];
                };
            };
            responses: {
                /** @description O pedido, com a ligação contada. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": {
                         *         "id": 31,
                         *         "respostaId": 845,
                         *         "setor": "Pronto Atendimento",
                         *         "dataAtendimento": "2026-12-06",
                         *         "nps": 3,
                         *         "classificacao": "BAIXA",
                         *         "comentario": {
                         *           "tipo": "RECLAMACAO",
                         *           "texto": "Esperei mais de duas horas sem nenhuma informação."
                         *         },
                         *         "telefoneMascarado": "•••• 0042",
                         *         "consentimentoEm": "2026-12-06T14:23:10.000Z",
                         *         "status": "EM_ATENDIMENTO",
                         *         "responsavel": {
                         *           "id": 4,
                         *           "nome": "Maria Souza"
                         *         },
                         *         "assumidoEm": "2026-12-07T12:10:00.000Z",
                         *         "ligacoes": 1,
                         *         "ultimaLigacao": {
                         *           "resultado": "ATENDEU",
                         *           "em": "2026-12-07T18:02:00.000Z"
                         *         },
                         *         "encerramento": null
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["PedidoRetorno"];
                        };
                    };
                };
                /** @description `VALIDACAO`: resultado fora dos aceitos, ou observação vazia, longa demais ou faltando quando a pessoa atendeu. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "observacao",
                         *             "mensagem": "Conte como foi a conversa"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `contatos:gerenciar` (só o Super Admin e a Ouvidoria a têm; o Gestor e o Visualizador, não), com a senha provisória ou num pedido de um setor que não é da pessoa. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem acesso a este setor.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_ENCONTRADO`: o pedido não existe. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_ENCONTRADO",
                         *         "mensagem": "Pedido de retorno não encontrado.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `CONFLITO`: o pedido está na fila, com outra pessoa ou já foi encerrado. */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "CONFLITO",
                         *         "mensagem": "Assuma o pedido antes de registrar a ligação.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/contatos/{id}/devolver": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Devolve um pedido para a fila
         * @description O responsável, ou o Super Admin em qualquer pedido `EM_ATENDIMENTO`. O pedido fica sem responsável: `PENDENTE` se já teve ligação registrada, `NOVO` se não teve. A `observacao` é opcional, e o corpo pode ser vazio. Grava a linha do histórico e a da auditoria, esta sem os textos, e devolve o pedido atualizado, no formato da lista. Exige `contatos:gerenciar`.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: number;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["DevolucaoDoRetorno"];
                };
            };
            responses: {
                /** @description O pedido, de volta à fila. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": {
                         *         "id": 31,
                         *         "respostaId": 845,
                         *         "setor": "Pronto Atendimento",
                         *         "dataAtendimento": "2026-12-06",
                         *         "nps": 3,
                         *         "classificacao": "BAIXA",
                         *         "comentario": {
                         *           "tipo": "RECLAMACAO",
                         *           "texto": "Esperei mais de duas horas sem nenhuma informação."
                         *         },
                         *         "telefoneMascarado": "•••• 0042",
                         *         "consentimentoEm": "2026-12-06T14:23:10.000Z",
                         *         "status": "PENDENTE",
                         *         "responsavel": null,
                         *         "assumidoEm": null,
                         *         "ligacoes": 1,
                         *         "ultimaLigacao": {
                         *           "resultado": "ATENDEU",
                         *           "em": "2026-12-07T18:02:00.000Z"
                         *         },
                         *         "encerramento": null
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["PedidoRetorno"];
                        };
                    };
                };
                /** @description `VALIDACAO`: observação vazia ou longa demais. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "observacao",
                         *             "mensagem": "Escreva a observação, ou deixe-a de fora"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `contatos:gerenciar` (só o Super Admin e a Ouvidoria a têm; o Gestor e o Visualizador, não), com a senha provisória ou num pedido de um setor que não é da pessoa. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem acesso a este setor.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_ENCONTRADO`: o pedido não existe. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_ENCONTRADO",
                         *         "mensagem": "Pedido de retorno não encontrado.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `CONFLITO`: o pedido já está na fila, já foi encerrado ou, para quem não é Super Admin, está com outra pessoa. */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "CONFLITO",
                         *         "mensagem": "Este pedido está com Maria Souza.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/contatos/{id}/encerrar": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Encerra um pedido, com o desfecho e a mensagem
         * @description Só o responsável. `CONTATO_FEITO` exige pelo menos uma ligação `ATENDEU`; `SEM_CONTATO` e `NUMERO_ERRADO`, pelo menos uma ligação registrada, de qualquer pessoa. O pedido vai a `RESOLVIDO` e não aceita mais nenhuma ação. Grava a linha do histórico e a da auditoria, esta sem os textos, e devolve o pedido atualizado, no formato da lista. Exige `contatos:gerenciar`.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: number;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["NovoEncerramento"];
                };
            };
            responses: {
                /** @description O pedido encerrado. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": {
                         *         "id": 31,
                         *         "respostaId": 845,
                         *         "setor": "Pronto Atendimento",
                         *         "dataAtendimento": "2026-12-06",
                         *         "nps": 3,
                         *         "classificacao": "BAIXA",
                         *         "comentario": {
                         *           "tipo": "RECLAMACAO",
                         *           "texto": "Esperei mais de duas horas sem nenhuma informação."
                         *         },
                         *         "telefoneMascarado": "•••• 0042",
                         *         "consentimentoEm": "2026-12-06T14:23:10.000Z",
                         *         "status": "RESOLVIDO",
                         *         "responsavel": {
                         *           "id": 4,
                         *           "nome": "Maria Souza"
                         *         },
                         *         "assumidoEm": "2026-12-07T12:10:00.000Z",
                         *         "ligacoes": 1,
                         *         "ultimaLigacao": {
                         *           "resultado": "ATENDEU",
                         *           "em": "2026-12-07T18:02:00.000Z"
                         *         },
                         *         "encerramento": {
                         *           "desfecho": "CONTATO_FEITO",
                         *           "mensagem": "Paciente atendido. Explicamos o horário de visitas e ele agradeceu o retorno.",
                         *           "em": "2026-12-07T18:10:00.000Z",
                         *           "por": {
                         *             "id": 4,
                         *             "nome": "Maria Souza"
                         *           }
                         *         }
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["PedidoRetorno"];
                        };
                    };
                };
                /** @description `VALIDACAO`: mensagem vazia ou longa demais, ou desfecho fora dos aceitos ou que as ligações registradas não sustentam. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "desfecho",
                         *             "mensagem": "Registre antes a ligação em que a pessoa atendeu"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `contatos:gerenciar` (só o Super Admin e a Ouvidoria a têm; o Gestor e o Visualizador, não), com a senha provisória ou num pedido de um setor que não é da pessoa. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem acesso a este setor.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_ENCONTRADO`: o pedido não existe. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_ENCONTRADO",
                         *         "mensagem": "Pedido de retorno não encontrado.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `CONFLITO`: o pedido está na fila, com outra pessoa ou já foi encerrado. */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "CONFLITO",
                         *         "mensagem": "Este pedido já foi encerrado.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/contatos/{id}/revelar-telefone": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Mostra o número completo, para ligar
         * @description Só para quem assumiu o pedido: quem vê o número é quem vai ligar. O Super Admin vê o de qualquer pedido. Decifra o telefone e registra na auditoria quem o viu e quando (`revelacao_de_telefone`), a cada vez que é chamado. A resposta não fica em cache (`Cache-Control: no-store`). Sem corpo. Exige `contatos:ver`.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: number;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description O número completo. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": {
                         *         "telefone": "51999990042"
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: {
                                /**
                                 * @description O número completo, só os dígitos, com o DDD (10 ou 11 dígitos).
                                 * @example 51999990042
                                 */
                                telefone: string;
                            };
                        };
                    };
                };
                /** @description `VALIDACAO`: dados inválidos, com um item em `detalhes` para cada campo errado. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "contato.telefone",
                         *             "mensagem": "Telefone com DDD, só números"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `contatos:ver` (só o Super Admin e a Ouvidoria a têm; o Gestor e o Visualizador, não), com a senha provisória ou num pedido de um setor que não é da pessoa. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem acesso a este setor.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_ENCONTRADO`: o pedido não existe. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_ENCONTRADO",
                         *         "mensagem": "Pedido de retorno não encontrado.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `CONFLITO`: para quem não é Super Admin, o pedido está na fila, com outra pessoa ou já foi encerrado. */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "CONFLITO",
                         *         "mensagem": "Assuma o pedido para ver o telefone.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/dashboard/resumo": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * NPS, respostas, promotores, neutros, detratores e notas baixas
         * @description Os cartões do topo do painel. Os filtros são os mesmos em todos os blocos: o período (`inicio` e `fim`, incluídos) comparado com a `base` (o dia do atendimento ou o dia do envio em Brasília), o setor, o turno e o canal. Super Admin e Ouvidoria veem todos os setores; o Gestor e o Visualizador, só os seus, mesmo sem pedir um setor. Sem respostas, `nps` e `mediaEscala` vêm `null` e as contagens, 0.
         */
        get: {
            parameters: {
                query: {
                    /** @description Primeiro dia do período, em AAAA-MM-DD, incluído. */
                    inicio: string;
                    /** @description Último dia do período, em AAAA-MM-DD, incluído; igual ou depois do início. */
                    fim: string;
                    /** @description `ATENDIMENTO` compara o período com o dia do atendimento; `ENVIO`, com o dia do envio da avaliação no horário de Brasília (uma resposta enviada às 23h30 do dia 10 conta no dia 10). */
                    base: components["schemas"]["BaseData"];
                    /** @description Só este setor. Sem ele, todos os que a pessoa enxerga; o Gestor e o Visualizador que pedem um setor que não é seu recebem 403. */
                    setorId?: number;
                    /** @description Só as respostas deste turno. */
                    turnoId?: number;
                    /** @description `WEB` no celular ou no computador; `TOTEM` no aparelho do hospital, de um setor ou da pesquisa geral. */
                    canal?: components["schemas"]["Canal"];
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Os números do período. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": {
                         *         "nps": 42,
                         *         "total": 134,
                         *         "avaliacoes": 151,
                         *         "promotores": 78,
                         *         "neutros": 34,
                         *         "detratores": 22,
                         *         "notasBaixas": 25,
                         *         "baixissimas": 6,
                         *         "mediaEscala": 4.3
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["Resumo"];
                        };
                    };
                };
                /** @description `VALIDACAO`: sem `inicio`, `fim` ou `base`; data fora do formato AAAA-MM-DD ou que não existe; `fim` antes de `inicio`; ou `base`, `setorId`, `turnoId` ou `canal` fora dos valores aceitos. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "fim",
                         *             "mensagem": "A data final precisa ser igual ou depois da inicial"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: o Gestor ou o Visualizador pediu um `setorId` que não é seu, ou a pessoa está com a senha provisória. Os quatro perfis têm `dashboard:ver`. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem acesso a este setor.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/dashboard/nps-por-setor": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * NPS de cada setor, do maior para o menor
         * @description Só os setores com respostas no período, também os desativados; a lista vazia quando nenhum teve. No empate do NPS, vem antes o setor com mais respostas e, depois, a ordem alfabética. Os filtros são os mesmos em todos os blocos: o período (`inicio` e `fim`, incluídos) comparado com a `base` (o dia do atendimento ou o dia do envio em Brasília), o setor, o turno e o canal. Super Admin e Ouvidoria veem todos os setores; o Gestor e o Visualizador, só os seus, mesmo sem pedir um setor.
         */
        get: {
            parameters: {
                query: {
                    /** @description Primeiro dia do período, em AAAA-MM-DD, incluído. */
                    inicio: string;
                    /** @description Último dia do período, em AAAA-MM-DD, incluído; igual ou depois do início. */
                    fim: string;
                    /** @description `ATENDIMENTO` compara o período com o dia do atendimento; `ENVIO`, com o dia do envio da avaliação no horário de Brasília (uma resposta enviada às 23h30 do dia 10 conta no dia 10). */
                    base: components["schemas"]["BaseData"];
                    /** @description Só este setor. Sem ele, todos os que a pessoa enxerga; o Gestor e o Visualizador que pedem um setor que não é seu recebem 403. */
                    setorId?: number;
                    /** @description Só as respostas deste turno. */
                    turnoId?: number;
                    /** @description `WEB` no celular ou no computador; `TOTEM` no aparelho do hospital, de um setor ou da pesquisa geral. */
                    canal?: components["schemas"]["Canal"];
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description O NPS de cada setor. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": [
                         *         {
                         *           "setorId": 3,
                         *           "setor": "Pediatria",
                         *           "nps": 71,
                         *           "total": 28
                         *         },
                         *         {
                         *           "setorId": 1,
                         *           "setor": "Pronto Atendimento",
                         *           "nps": 38,
                         *           "total": 81
                         *         },
                         *         {
                         *           "setorId": 2,
                         *           "setor": "Ambulatório",
                         *           "nps": -4,
                         *           "total": 25
                         *         }
                         *       ]
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["NpsSetor"][];
                        };
                    };
                };
                /** @description `VALIDACAO`: sem `inicio`, `fim` ou `base`; data fora do formato AAAA-MM-DD ou que não existe; `fim` antes de `inicio`; ou `base`, `setorId`, `turnoId` ou `canal` fora dos valores aceitos. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "fim",
                         *             "mensagem": "A data final precisa ser igual ou depois da inicial"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: o Gestor ou o Visualizador pediu um `setorId` que não é seu, ou a pessoa está com a senha provisória. Os quatro perfis têm `dashboard:ver`. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem acesso a este setor.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/dashboard/evolucao": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * NPS por dia, semana ou mês
         * @description Um ponto por período, do que contém o `inicio` ao que contém o `fim`, em ordem, inclusive os sem resposta (`nps` `null` e `total` 0). O `periodo` é o primeiro dia: o próprio dia, a segunda-feira da semana ou o dia 1 do mês, mesmo antes do `inicio`; só contam as respostas de `inicio` a `fim`. No máximo 366 pontos. Os filtros são os mesmos em todos os blocos: o período (`inicio` e `fim`, incluídos) comparado com a `base` (o dia do atendimento ou o dia do envio em Brasília), o setor, o turno e o canal. Super Admin e Ouvidoria veem todos os setores; o Gestor e o Visualizador, só os seus, mesmo sem pedir um setor.
         */
        get: {
            parameters: {
                query: {
                    /** @description Primeiro dia do período, em AAAA-MM-DD, incluído. */
                    inicio: string;
                    /** @description Último dia do período, em AAAA-MM-DD, incluído; igual ou depois do início. */
                    fim: string;
                    /** @description `ATENDIMENTO` compara o período com o dia do atendimento; `ENVIO`, com o dia do envio da avaliação no horário de Brasília (uma resposta enviada às 23h30 do dia 10 conta no dia 10). */
                    base: components["schemas"]["BaseData"];
                    /** @description Só este setor. Sem ele, todos os que a pessoa enxerga; o Gestor e o Visualizador que pedem um setor que não é seu recebem 403. */
                    setorId?: number;
                    /** @description Só as respostas deste turno. */
                    turnoId?: number;
                    /** @description `WEB` no celular ou no computador; `TOTEM` no aparelho do hospital, de um setor ou da pesquisa geral. */
                    canal?: components["schemas"]["Canal"];
                    /** @description Um ponto por dia, por semana (de segunda a domingo) ou por mês. */
                    granularidade: components["schemas"]["Granularidade"];
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Os pontos da evolução. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": [
                         *         {
                         *           "periodo": "2026-10-26",
                         *           "nps": 35,
                         *           "total": 20
                         *         },
                         *         {
                         *           "periodo": "2026-11-02",
                         *           "nps": 48,
                         *           "total": 41
                         *         },
                         *         {
                         *           "periodo": "2026-11-09",
                         *           "nps": null,
                         *           "total": 0
                         *         },
                         *         {
                         *           "periodo": "2026-11-16",
                         *           "nps": 40,
                         *           "total": 37
                         *         }
                         *       ]
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["PontoEvolucao"][];
                        };
                    };
                };
                /** @description `VALIDACAO`: sem `inicio`, `fim` ou `base`; data fora do formato AAAA-MM-DD ou que não existe; `fim` antes de `inicio`; ou `base`, `setorId`, `turnoId` ou `canal` fora dos valores aceitos; ou `granularidade` ausente, fora dos valores aceitos ou com mais de 366 pontos no período (em `granularidade`). */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "granularidade",
                         *             "mensagem": "Escolha um período de até 366 dias ou veja por semana ou por mês"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: o Gestor ou o Visualizador pediu um `setorId` que não é seu, ou a pessoa está com a senha provisória. Os quatro perfis têm `dashboard:ver`. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem acesso a este setor.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/dashboard/categorias": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Média e % de notas 4 e 5 de cada categoria
         * @description As notas de 1 a 5 de cada categoria, somando os setores, na ordem das categorias. Só vêm as categorias com notas no período, também as desativadas; a categoria de cada nota é a da pergunta no momento da resposta. Os filtros são os mesmos em todos os blocos: o período (`inicio` e `fim`, incluídos) comparado com a `base` (o dia do atendimento ou o dia do envio em Brasília), o setor, o turno e o canal. Super Admin e Ouvidoria veem todos os setores; o Gestor e o Visualizador, só os seus, mesmo sem pedir um setor.
         */
        get: {
            parameters: {
                query: {
                    /** @description Primeiro dia do período, em AAAA-MM-DD, incluído. */
                    inicio: string;
                    /** @description Último dia do período, em AAAA-MM-DD, incluído; igual ou depois do início. */
                    fim: string;
                    /** @description `ATENDIMENTO` compara o período com o dia do atendimento; `ENVIO`, com o dia do envio da avaliação no horário de Brasília (uma resposta enviada às 23h30 do dia 10 conta no dia 10). */
                    base: components["schemas"]["BaseData"];
                    /** @description Só este setor. Sem ele, todos os que a pessoa enxerga; o Gestor e o Visualizador que pedem um setor que não é seu recebem 403. */
                    setorId?: number;
                    /** @description Só as respostas deste turno. */
                    turnoId?: number;
                    /** @description `WEB` no celular ou no computador; `TOTEM` no aparelho do hospital, de um setor ou da pesquisa geral. */
                    canal?: components["schemas"]["Canal"];
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description As notas de cada categoria. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": [
                         *         {
                         *           "categoriaId": 1,
                         *           "categoria": "Recepção",
                         *           "media": 4.4,
                         *           "percentual45": 86,
                         *           "total": 212
                         *         },
                         *         {
                         *           "categoriaId": 2,
                         *           "categoria": "Tempo de espera",
                         *           "media": 3.1,
                         *           "percentual45": 41,
                         *           "total": 198
                         *         },
                         *         {
                         *           "categoriaId": 4,
                         *           "categoria": "Limpeza",
                         *           "media": 4.6,
                         *           "percentual45": 91,
                         *           "total": 150
                         *         }
                         *       ]
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["IndicadorCategoria"][];
                        };
                    };
                };
                /** @description `VALIDACAO`: sem `inicio`, `fim` ou `base`; data fora do formato AAAA-MM-DD ou que não existe; `fim` antes de `inicio`; ou `base`, `setorId`, `turnoId` ou `canal` fora dos valores aceitos. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "fim",
                         *             "mensagem": "A data final precisa ser igual ou depois da inicial"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: o Gestor ou o Visualizador pediu um `setorId` que não é seu, ou a pessoa está com a senha provisória. Os quatro perfis têm `dashboard:ver`. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem acesso a este setor.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/dashboard/ranking": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Melhores e piores pontos (setor e categoria)
         * @description Até 3 pontos em cada lista, só os com 5 notas de 1 a 5 ou mais no período. A ordem é a da média, depois a do % de notas 4 e 5 e, no empate, a do ponto com mais notas. Os piores saem dos que não estão nos melhores, então nenhum ponto aparece nas duas listas, e com poucos pontos a lista dos piores fica curta ou vazia. Os filtros são os mesmos em todos os blocos: o período (`inicio` e `fim`, incluídos) comparado com a `base` (o dia do atendimento ou o dia do envio em Brasília), o setor, o turno e o canal. Super Admin e Ouvidoria veem todos os setores; o Gestor e o Visualizador, só os seus, mesmo sem pedir um setor.
         */
        get: {
            parameters: {
                query: {
                    /** @description Primeiro dia do período, em AAAA-MM-DD, incluído. */
                    inicio: string;
                    /** @description Último dia do período, em AAAA-MM-DD, incluído; igual ou depois do início. */
                    fim: string;
                    /** @description `ATENDIMENTO` compara o período com o dia do atendimento; `ENVIO`, com o dia do envio da avaliação no horário de Brasília (uma resposta enviada às 23h30 do dia 10 conta no dia 10). */
                    base: components["schemas"]["BaseData"];
                    /** @description Só este setor. Sem ele, todos os que a pessoa enxerga; o Gestor e o Visualizador que pedem um setor que não é seu recebem 403. */
                    setorId?: number;
                    /** @description Só as respostas deste turno. */
                    turnoId?: number;
                    /** @description `WEB` no celular ou no computador; `TOTEM` no aparelho do hospital, de um setor ou da pesquisa geral. */
                    canal?: components["schemas"]["Canal"];
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Os melhores e os piores pontos. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": {
                         *         "melhores": [
                         *           {
                         *             "setorId": 3,
                         *             "setor": "Pediatria",
                         *             "categoriaId": 4,
                         *             "categoria": "Limpeza",
                         *             "media": 4.8,
                         *             "percentual45": 96,
                         *             "total": 25
                         *           },
                         *           {
                         *             "setorId": 1,
                         *             "setor": "Pronto Atendimento",
                         *             "categoriaId": 1,
                         *             "categoria": "Recepção",
                         *             "media": 4.5,
                         *             "percentual45": 90,
                         *             "total": 61
                         *           }
                         *         ],
                         *         "piores": [
                         *           {
                         *             "setorId": 1,
                         *             "setor": "Pronto Atendimento",
                         *             "categoriaId": 2,
                         *             "categoria": "Tempo de espera",
                         *             "media": 2.6,
                         *             "percentual45": 22,
                         *             "total": 58
                         *           }
                         *         ]
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["Ranking"];
                        };
                    };
                };
                /** @description `VALIDACAO`: sem `inicio`, `fim` ou `base`; data fora do formato AAAA-MM-DD ou que não existe; `fim` antes de `inicio`; ou `base`, `setorId`, `turnoId` ou `canal` fora dos valores aceitos. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "fim",
                         *             "mensagem": "A data final precisa ser igual ou depois da inicial"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: o Gestor ou o Visualizador pediu um `setorId` que não é seu, ou a pessoa está com a senha provisória. Os quatro perfis têm `dashboard:ver`. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem acesso a este setor.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/dashboard/comentarios": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Comentários recentes
         * @description Os comentários deixados depois das avaliações do período, do envio mais recente para o mais antigo, 8 por página se o pedido não disser outro número; `meta.total` conta todas as páginas. O `tipo` mostra só elogios, reclamações, sugestões ou outros. Exige também `comentarios:ver`, que o Visualizador não tem. Os filtros são os mesmos em todos os blocos: o período (`inicio` e `fim`, incluídos) comparado com a `base` (o dia do atendimento ou o dia do envio em Brasília), o setor, o turno e o canal. Super Admin e Ouvidoria veem todos os setores; o Gestor e o Visualizador, só os seus, mesmo sem pedir um setor.
         */
        get: {
            parameters: {
                query: {
                    /** @description Primeiro dia do período, em AAAA-MM-DD, incluído. */
                    inicio: string;
                    /** @description Último dia do período, em AAAA-MM-DD, incluído; igual ou depois do início. */
                    fim: string;
                    /** @description `ATENDIMENTO` compara o período com o dia do atendimento; `ENVIO`, com o dia do envio da avaliação no horário de Brasília (uma resposta enviada às 23h30 do dia 10 conta no dia 10). */
                    base: components["schemas"]["BaseData"];
                    /** @description Só este setor. Sem ele, todos os que a pessoa enxerga; o Gestor e o Visualizador que pedem um setor que não é seu recebem 403. */
                    setorId?: number;
                    /** @description Só as respostas deste turno. */
                    turnoId?: number;
                    /** @description `WEB` no celular ou no computador; `TOTEM` no aparelho do hospital, de um setor ou da pesquisa geral. */
                    canal?: components["schemas"]["Canal"];
                    tipo?: components["schemas"]["TipoComentario"];
                    pagina?: number;
                    porPagina?: number;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Os comentários da página. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": [
                         *         {
                         *           "id": 91,
                         *           "respostaId": 845,
                         *           "tipo": "ELOGIO",
                         *           "texto": "A equipe da recepção foi muito atenciosa com a minha mãe.",
                         *           "setor": "Pronto Atendimento",
                         *           "dataAtendimento": "2026-11-10",
                         *           "enviadoEm": "2026-11-10T14:22:00.000Z",
                         *           "classificacao": "NORMAL"
                         *         },
                         *         {
                         *           "id": 90,
                         *           "respostaId": 842,
                         *           "tipo": "RECLAMACAO",
                         *           "texto": "Esperei mais de duas horas sem nenhuma informação.",
                         *           "setor": "Pronto Atendimento",
                         *           "dataAtendimento": "2026-11-10",
                         *           "enviadoEm": "2026-11-10T13:05:00.000Z",
                         *           "classificacao": "BAIXA"
                         *         }
                         *       ],
                         *       "meta": {
                         *         "pagina": 1,
                         *         "porPagina": 8,
                         *         "total": 2
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["ComentarioRecente"][];
                            meta: components["schemas"]["Meta"];
                        };
                    };
                };
                /** @description `VALIDACAO`: sem `inicio`, `fim` ou `base`; data fora do formato AAAA-MM-DD ou que não existe; `fim` antes de `inicio`; ou `base`, `setorId`, `turnoId` ou `canal` fora dos valores aceitos; ou `tipo`, `pagina` ou `porPagina` fora dos valores aceitos (`porPagina` de 1 a 100). */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "tipo",
                         *             "mensagem": "Escolha o tipo do comentário"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `comentarios:ver` (o Visualizador não a tem), num `setorId` que não é da pessoa ou com a senha provisória. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem permissão para isso.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/exportacoes/resumo.xlsx": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Resumo dos indicadores em Excel
         * @description Uma aba, Resumo: quem gerou e quando, os filtros aplicados, os números de `/dashboard/resumo`, o NPS por setor de `/dashboard/nps-por-setor` e as médias por categoria de `/dashboard/categorias`, com os mesmos filtros. Os quatro perfis têm `exportacao:resumo`. Os filtros e o escopo são os do dashboard: o período (`inicio` e `fim`, incluídos) comparado com a `base`, o setor, o turno e o canal. Super Admin e Ouvidoria exportam todos os setores; o Gestor e o Visualizador, só os seus, mesmo sem pedir um setor. O arquivo é gerado na hora e enviado em streaming, com o nome no `Content-Disposition`, os cabeçalhos em português e as datas e os números como data e número, no formato brasileiro. Um erro antes de o arquivo começar a sair vem no formato padrão; depois disso, a conexão é encerrada e o download fica incompleto. Cada exportação vai para a auditoria, com os filtros usados e se levou telefones.
         */
        get: {
            parameters: {
                query: {
                    /** @description Primeiro dia do período, em AAAA-MM-DD, incluído. */
                    inicio: string;
                    /** @description Último dia do período, em AAAA-MM-DD, incluído; igual ou depois do início. */
                    fim: string;
                    /** @description `ATENDIMENTO` compara o período com o dia do atendimento; `ENVIO`, com o dia do envio da avaliação no horário de Brasília (uma resposta enviada às 23h30 do dia 10 conta no dia 10). */
                    base: components["schemas"]["BaseData"];
                    /** @description Só este setor. Sem ele, todos os que a pessoa enxerga; o Gestor e o Visualizador que pedem um setor que não é seu recebem 403. */
                    setorId?: number;
                    /** @description Só as respostas deste turno. */
                    turnoId?: number;
                    /** @description `WEB` no celular ou no computador; `TOTEM` no aparelho do hospital, de um setor ou da pesquisa geral. */
                    canal?: components["schemas"]["Canal"];
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description A planilha do resumo. */
                200: {
                    headers: {
                        /** @description O nome com que o arquivo deve ser salvo. */
                        "Content-Disposition"?: string;
                        /** @description O arquivo pode ter dados pessoais: não fica guardado em cache. */
                        "Cache-Control"?: string;
                        [name: string]: unknown;
                    };
                    content: {
                        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": Blob;
                    };
                };
                /** @description `VALIDACAO`: sem `inicio`, `fim` ou `base`; data fora do formato AAAA-MM-DD ou que não existe; `fim` antes de `inicio`; ou `base`, `setorId`, `turnoId` ou `canal` fora dos valores aceitos. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "fim",
                         *             "mensagem": "A data final precisa ser igual ou depois da inicial"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `exportacao:resumo`, num `setorId` que não é da pessoa ou com a senha provisória. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem acesso a este setor.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/exportacoes/resumo.pdf": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Resumo dos indicadores em PDF
         * @description O mesmo conteúdo do resumo em Excel, em no máximo 2 páginas A4, para imprimir ou mandar à direção: quem gerou e quando, os filtros aplicados, os indicadores, o NPS por setor e as médias por categoria, com os números escritos como no Brasil (4,3, 1.234 e 67%). Se as tabelas não couberem nem com a letra menor, mostram as primeiras e as últimas linhas, com o aviso de quantas ficaram de fora. Sem gráficos. Gerado no servidor, sem navegador, e enviado na hora, com o nome no `Content-Disposition`; cada exportação vai para a auditoria. Os quatro perfis têm `exportacao:resumo`. Os filtros e o escopo são os do dashboard: o período (`inicio` e `fim`, incluídos) comparado com a `base`, o setor, o turno e o canal. Super Admin e Ouvidoria exportam todos os setores; o Gestor e o Visualizador, só os seus, mesmo sem pedir um setor.
         */
        get: {
            parameters: {
                query: {
                    /** @description Primeiro dia do período, em AAAA-MM-DD, incluído. */
                    inicio: string;
                    /** @description Último dia do período, em AAAA-MM-DD, incluído; igual ou depois do início. */
                    fim: string;
                    /** @description `ATENDIMENTO` compara o período com o dia do atendimento; `ENVIO`, com o dia do envio da avaliação no horário de Brasília (uma resposta enviada às 23h30 do dia 10 conta no dia 10). */
                    base: components["schemas"]["BaseData"];
                    /** @description Só este setor. Sem ele, todos os que a pessoa enxerga; o Gestor e o Visualizador que pedem um setor que não é seu recebem 403. */
                    setorId?: number;
                    /** @description Só as respostas deste turno. */
                    turnoId?: number;
                    /** @description `WEB` no celular ou no computador; `TOTEM` no aparelho do hospital, de um setor ou da pesquisa geral. */
                    canal?: components["schemas"]["Canal"];
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description O PDF do resumo. */
                200: {
                    headers: {
                        /** @description O nome com que o arquivo deve ser salvo. */
                        "Content-Disposition"?: string;
                        /** @description O arquivo pode ter dados pessoais: não fica guardado em cache. */
                        "Cache-Control"?: string;
                        [name: string]: unknown;
                    };
                    content: {
                        "application/pdf": Blob;
                    };
                };
                /** @description `VALIDACAO`: sem `inicio`, `fim` ou `base`; data fora do formato AAAA-MM-DD ou que não existe; `fim` antes de `inicio`; ou `base`, `setorId`, `turnoId` ou `canal` fora dos valores aceitos. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "fim",
                         *             "mensagem": "A data final precisa ser igual ou depois da inicial"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `exportacao:resumo`, num `setorId` que não é da pessoa ou com a senha provisória. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem acesso a este setor.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/exportacoes/respostas.xlsx": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Respostas, itens e comentários em Excel
         * @description As abas Resumo (a mesma do arquivo do resumo), Respostas (uma linha por envio), Itens (uma linha por pergunta respondida) e Comentários, do envio mais recente para o mais antigo; o código da resposta liga as abas. Quem tem `contatos:ver` (Super Admin e Ouvidoria) recebe na aba Respostas a coluna "Telefone para retorno", com o número completo; para os outros, a coluna não existe. Uma aba com mais de 1.048.575 linhas, o limite do Excel, continua noutra, como "Itens (2)". Exige `exportacao:detalhada`, que o Visualizador não tem. Os filtros e o escopo são os do dashboard: o período (`inicio` e `fim`, incluídos) comparado com a `base`, o setor, o turno e o canal. Super Admin e Ouvidoria exportam todos os setores; o Gestor e o Visualizador, só os seus, mesmo sem pedir um setor. O arquivo é gerado na hora e enviado em streaming, com o nome no `Content-Disposition`, os cabeçalhos em português e as datas e os números como data e número, no formato brasileiro. Um erro antes de o arquivo começar a sair vem no formato padrão; depois disso, a conexão é encerrada e o download fica incompleto. Cada exportação vai para a auditoria, com os filtros usados e se levou telefones.
         */
        get: {
            parameters: {
                query: {
                    /** @description Primeiro dia do período, em AAAA-MM-DD, incluído. */
                    inicio: string;
                    /** @description Último dia do período, em AAAA-MM-DD, incluído; igual ou depois do início. */
                    fim: string;
                    /** @description `ATENDIMENTO` compara o período com o dia do atendimento; `ENVIO`, com o dia do envio da avaliação no horário de Brasília (uma resposta enviada às 23h30 do dia 10 conta no dia 10). */
                    base: components["schemas"]["BaseData"];
                    /** @description Só este setor. Sem ele, todos os que a pessoa enxerga; o Gestor e o Visualizador que pedem um setor que não é seu recebem 403. */
                    setorId?: number;
                    /** @description Só as respostas deste turno. */
                    turnoId?: number;
                    /** @description `WEB` no celular ou no computador; `TOTEM` no aparelho do hospital, de um setor ou da pesquisa geral. */
                    canal?: components["schemas"]["Canal"];
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description A planilha das respostas. */
                200: {
                    headers: {
                        /** @description O nome com que o arquivo deve ser salvo. */
                        "Content-Disposition"?: string;
                        /** @description O arquivo pode ter dados pessoais: não fica guardado em cache. */
                        "Cache-Control"?: string;
                        [name: string]: unknown;
                    };
                    content: {
                        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": Blob;
                    };
                };
                /** @description `VALIDACAO`: sem `inicio`, `fim` ou `base`; data fora do formato AAAA-MM-DD ou que não existe; `fim` antes de `inicio`; ou `base`, `setorId`, `turnoId` ou `canal` fora dos valores aceitos. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "fim",
                         *             "mensagem": "A data final precisa ser igual ou depois da inicial"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `exportacao:detalhada` (o Visualizador não a tem), num `setorId` que não é da pessoa ou com a senha provisória. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem acesso a este setor.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tv-telas": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Telas de TV cadastradas
         * @description Ativas e desativadas, em ordem alfabética e sem paginação. O token e o código não voltam: só aparecem na resposta que os cria; do código, a lista mostra só até quando ele vale (`codigoExpiraEm`). O `ultimoAcessoEm` mostra se a TV está ligada; ele é gravado no máximo a cada 5 minutos, e a TV consulta os indicadores a cada 30 s.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description As telas, em ordem alfabética. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": [
                         *         {
                         *           "id": 2,
                         *           "nome": "Corredor da Internação",
                         *           "ativa": false,
                         *           "ultimoAcessoEm": "2026-11-10T21:40:11.006Z",
                         *           "codigoExpiraEm": null
                         *         },
                         *         {
                         *           "id": 3,
                         *           "nome": "Pronto Atendimento",
                         *           "ativa": true,
                         *           "ultimoAcessoEm": null,
                         *           "codigoExpiraEm": "2026-11-24T15:52:40.511Z"
                         *         },
                         *         {
                         *           "id": 1,
                         *           "nome": "Recepção principal",
                         *           "ativa": true,
                         *           "ultimoAcessoEm": "2026-11-24T14:55:02.318Z",
                         *           "codigoExpiraEm": null
                         *         }
                         *       ]
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["TelaTv"][];
                        };
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `tvwall:gerenciar` (só o Super Admin a tem) ou com a senha provisória. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem permissão para isso.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        put?: never;
        /**
         * Cria uma tela e devolve o token do link e um código de ativação, uma única vez
         * @description A tela nasce ativa. O `token` e o `codigo` só aparecem nesta resposta, que não fica em cache (`Cache-Control: no-store`): o banco guarda os hashes, e nenhum dos dois pode ser mostrado de novo. Há dois jeitos de pôr a tela no ar: abrir na TV o link `/tv#<token>` (o token depois do `#`, a parte da URL que o navegador não envia ao servidor) ou digitar o código em `/tv`, que vale 60 minutos e uma vez só. Perdido o link, gera-se outro código (`POST /tv-telas/{id}/codigo`). A auditoria guarda só a criação, com o nome.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /**
                         * @description Onde a tela fica, de 2 a 100 caracteres; os espaços das pontas saem.
                         * @example Recepção principal
                         */
                        nome: string;
                    };
                };
            };
            responses: {
                /** @description Tela criada, com o token do link e o código. */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": {
                         *         "tela": {
                         *           "id": 3,
                         *           "nome": "Pronto Atendimento",
                         *           "ativa": true,
                         *           "ultimoAcessoEm": null,
                         *           "codigoExpiraEm": "2026-11-24T15:52:40.511Z"
                         *         },
                         *         "token": "jIWDi92T12y8w3ZdkfQFXBxKOtO28BLzEKAK84UyMNs",
                         *         "codigo": {
                         *           "codigoDeAcesso": "048213",
                         *           "expiraEm": "2026-11-24T15:52:40.511Z"
                         *         }
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: {
                                tela: components["schemas"]["TelaTv"];
                                /**
                                 * @description Aleatório e mostrado só nesta resposta: o banco guarda o hash. O front monta o link `/tv#<token>`, e a TV o manda no cabeçalho `X-Tv-Token`. Perdido o link, gera-se um código para a tela (`POST /tv-telas/{id}/codigo`).
                                 * @example jIWDi92T12y8w3ZdkfQFXBxKOtO28BLzEKAK84UyMNs
                                 */
                                token: string;
                                codigo: components["schemas"]["CodigoDaTelaTv"];
                            };
                        };
                    };
                };
                /** @description `VALIDACAO`: nome com menos de 2 ou mais de 100 caracteres, sem contar os espaços das pontas (em `nome`). */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "nome",
                         *             "mensagem": "Informe onde a tela fica"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `tvwall:gerenciar` (só o Super Admin a tem) ou com a senha provisória. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem permissão para isso.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tv-telas/{id}/status": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Ativa ou desativa uma tela
         * @description Desativada, a tela para de abrir na consulta seguinte da TV, em até 30 s: o link recebe 401, e o código pendente, se houver, é apagado. Ativada de novo, o mesmo token volta a abrir, mas o código não volta. Nada é apagado: para tirar a tela da lista, use o `DELETE`.
         */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: number;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** @description `true` ativa a tela, e o mesmo link volta a abrir; `false` a desativa, e o link para na hora. */
                        ativa: boolean;
                    };
                };
            };
            responses: {
                /** @description Situação da tela atualizada. */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description `VALIDACAO`: dados inválidos, com um item em `detalhes` para cada campo errado. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "ativa",
                         *             "mensagem": "Obrigatório"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `tvwall:gerenciar` (só o Super Admin a tem) ou com a senha provisória. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem permissão para isso.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_ENCONTRADO`: não existe tela com este ID. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_ENCONTRADO",
                         *         "mensagem": "Tela não encontrada.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        trace?: never;
    };
    "/api/v1/tv-telas/{id}/codigo": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Gera outro código de ativação para a tela
         * @description O código vale 60 minutos e uma vez só, e só aparece nesta resposta, que não fica em cache (`Cache-Control: no-store`). O código anterior da tela, se houver, deixa de valer na hora. Gerar não derruba ninguém: o token de agora continua abrindo a TV até o código novo ser usado. Uma tela é uma TV: trocar de aparelho, perder o link ou desconfiar de que ele vazou se resolve com outro código, sem excluir a tela. A geração vai para a auditoria (`geracao_de_codigo_de_tela_de_tv`), sem o código.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: number;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description O código novo. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": {
                         *         "codigo": {
                         *           "codigoDeAcesso": "048213",
                         *           "expiraEm": "2026-11-24T15:52:40.511Z"
                         *         }
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: {
                                codigo: components["schemas"]["CodigoDaTelaTv"];
                            };
                        };
                    };
                };
                /** @description `VALIDACAO`: dados inválidos, com um item em `detalhes` para cada campo errado. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "contato.telefone",
                         *             "mensagem": "Telefone com DDD, só números"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `tvwall:gerenciar` (só o Super Admin a tem) ou com a senha provisória. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem permissão para isso.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_ENCONTRADO`: não existe tela com este ID. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_ENCONTRADO",
                         *         "mensagem": "Tela não encontrada.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `CONFLITO`: a tela está desativada: ela precisa ser ativada antes. */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "CONFLITO",
                         *         "mensagem": "Esta tela está desativada. Ative a tela antes de gerar um código.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tv/ativacao": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * A TV troca o código de 6 números pelo token dela
         * @description Sem login: a TV manda o código gerado no painel e recebe um token novo, só dela, que manda no `X-Tv-Token` do `GET /tv/indicadores`, como o do link. O token novo toma o lugar do anterior da tela, que para de abrir na consulta seguinte; o código é apagado e o último acesso passa para agora, na mesma gravação. De dois usos do mesmo código ao mesmo tempo, só um entra. A resposta não fica em cache (`Cache-Control: no-store`). Depois de 10 falhas em 15 minutos no mesmo IP, 429; a ativação que dá certo não conta. A ativação não entra na auditoria, porque a TV não tem login: fica no log, com o ID da tela.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /**
                         * @description Os 6 números gerados no painel, só os algarismos.
                         * @example 048213
                         */
                        codigoDeAcesso: string;
                    };
                };
            };
            responses: {
                /** @description A tela está no ar, com o token novo. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": {
                         *         "token": "Qm3v8Yd0hT2rN6kLp1sWc9zXa4bE7fGj5uI0oR2yT8w"
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["TelaTvAtivada"];
                        };
                    };
                };
                /** @description `VALIDACAO`: o código não tem 6 algarismos (em `codigoDeAcesso`). */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "codigoDeAcesso",
                         *             "mensagem": "Digite os 6 números do código"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_ENCONTRADO`: código que não existe, vencido, já usado ou de uma tela desativada: sempre a mesma resposta. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_ENCONTRADO",
                         *         "mensagem": "Código errado ou vencido. Confira os números ou peça outro código.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `LIMITE_ATINGIDO`: 10 falhas em 15 minutos no mesmo IP. */
                429: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "LIMITE_ATINGIDO",
                         *         "mensagem": "Muitos códigos errados. Espere 15 minutos e digite o código de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tv-telas/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Exclui uma tela
         * @description Apaga a tela de verdade, ativa ou desativada, e ela sai da lista. O link para na consulta seguinte da TV, em até 30 s, com o mesmo 401 da tela desativada. A tela de TV é a única coisa que sai do banco: setores, perguntas, categorias e usuários são só desativados, porque o histórico das respostas aponta para eles. A exclusão vai para a auditoria com o nome, a situação, a criação e o último acesso da tela, e não se desfaz: para voltar, crie outra tela, com um link novo.
         */
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: number;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Tela excluída. */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                /** @description `VALIDACAO`: dados inválidos, com um item em `detalhes` para cada campo errado. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "contato.telefone",
                         *             "mensagem": "Telefone com DDD, só números"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `tvwall:gerenciar` (só o Super Admin a tem) ou com a senha provisória. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem permissão para isso.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_ENCONTRADO`: não existe tela com este ID. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_ENCONTRADO",
                         *         "mensagem": "Tela não encontrada.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tv/indicadores": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Indicadores gerais para a TV
         * @description Sem login: vale o token do link da tela, no cabeçalho `X-Tv-Token`. A TV consulta a cada 30 s. Os números juntam todos os setores, também os desativados, com as mesmas contas do dashboard e pela data do atendimento, e são só contagens e médias: nenhum comentário, telefone ou texto escrito pelo paciente. O último acesso da tela é gravado no máximo a cada 5 minutos.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Os números da TV. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": {
                         *         "tela": "Recepção principal",
                         *         "geradoEm": "2026-11-24T15:00:00.000Z",
                         *         "mes": {
                         *           "nps": 42,
                         *           "total": 134,
                         *           "promotores": 78,
                         *           "neutros": 34,
                         *           "detratores": 22,
                         *           "mediaEscala": 4.3
                         *         },
                         *         "npsPorSetor": [
                         *           {
                         *             "setor": "Pediatria",
                         *             "nps": 71,
                         *             "total": 28
                         *           },
                         *           {
                         *             "setor": "Pronto Atendimento",
                         *             "nps": 38,
                         *             "total": 81
                         *           },
                         *           {
                         *             "setor": "Ambulatório",
                         *             "nps": -4,
                         *             "total": 25
                         *           }
                         *         ],
                         *         "evolucao": [
                         *           {
                         *             "periodo": "2026-09-07",
                         *             "nps": 35,
                         *             "total": 22
                         *           },
                         *           {
                         *             "periodo": "2026-09-14",
                         *             "nps": 41,
                         *             "total": 30
                         *           },
                         *           {
                         *             "periodo": "2026-09-21",
                         *             "nps": 38,
                         *             "total": 27
                         *           },
                         *           {
                         *             "periodo": "2026-09-28",
                         *             "nps": 44,
                         *             "total": 33
                         *           },
                         *           {
                         *             "periodo": "2026-10-05",
                         *             "nps": null,
                         *             "total": 0
                         *           },
                         *           {
                         *             "periodo": "2026-10-12",
                         *             "nps": 40,
                         *             "total": 29
                         *           },
                         *           {
                         *             "periodo": "2026-10-19",
                         *             "nps": 46,
                         *             "total": 35
                         *           },
                         *           {
                         *             "periodo": "2026-10-26",
                         *             "nps": 39,
                         *             "total": 31
                         *           },
                         *           {
                         *             "periodo": "2026-11-02",
                         *             "nps": 48,
                         *             "total": 41
                         *           },
                         *           {
                         *             "periodo": "2026-11-09",
                         *             "nps": 36,
                         *             "total": 30
                         *           },
                         *           {
                         *             "periodo": "2026-11-16",
                         *             "nps": 40,
                         *             "total": 37
                         *           },
                         *           {
                         *             "periodo": "2026-11-23",
                         *             "nps": 50,
                         *             "total": 12
                         *           }
                         *         ],
                         *         "destaques": [
                         *           {
                         *             "setor": "Pediatria",
                         *             "categoria": "Limpeza",
                         *             "media": 4.8,
                         *             "percentual45": 96
                         *           },
                         *           {
                         *             "setor": "Pronto Atendimento",
                         *             "categoria": "Recepção",
                         *             "media": 4.5,
                         *             "percentual45": 90
                         *           },
                         *           {
                         *             "setor": "Ambulatório",
                         *             "categoria": "Enfermagem",
                         *             "media": 4.4,
                         *             "percentual45": 88
                         *           }
                         *         ]
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["IndicadoresTv"];
                        };
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem o token, com um que não existe (também o de uma tela excluída ou o que um código já trocou) ou com o de uma tela desativada. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Esta tela não está ativa.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/configuracoes": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Configurações que mudam pelo painel
         * @description Os tempos do totem, os limites de nota, até que nota perguntar o motivo e o tamanho dos textos, cada um com o valor de agora, o padrão e a faixa aceita. Enquanto ninguém os muda, o valor é o padrão. A pergunta de 0 a 10 e as sugestões do comentário têm as próprias rotas, em Perguntas.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description As configurações. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": {
                         *         "totem": {
                         *           "reinicioSegundos": {
                         *             "valor": 15,
                         *             "padrao": 15,
                         *             "minimo": 10,
                         *             "maximo": 15
                         *           },
                         *           "inatividadeSegundos": {
                         *             "valor": 60,
                         *             "padrao": 60,
                         *             "minimo": 30,
                         *             "maximo": 300
                         *           }
                         *         },
                         *         "notas": {
                         *           "npsLimiteBaixa": {
                         *             "valor": 6,
                         *             "padrao": 6,
                         *             "minimo": 1,
                         *             "maximo": 8
                         *           },
                         *           "npsLimiteBaixissima": {
                         *             "valor": 2,
                         *             "padrao": 2,
                         *             "minimo": 0,
                         *             "maximo": 7
                         *           },
                         *           "escalaLimiteBaixa": {
                         *             "valor": 3,
                         *             "padrao": 3,
                         *             "minimo": 2,
                         *             "maximo": 4
                         *           },
                         *           "escalaLimiteBaixissima": {
                         *             "valor": 1,
                         *             "padrao": 1,
                         *             "minimo": 1,
                         *             "maximo": 3
                         *           },
                         *           "escalaMotivoAteNota": {
                         *             "valor": 2,
                         *             "padrao": 2,
                         *             "minimo": 1,
                         *             "maximo": 4
                         *           }
                         *         },
                         *         "textos": {
                         *           "limiteCaracteres": {
                         *             "valor": 500,
                         *             "padrao": 500,
                         *             "minimo": 200,
                         *             "maximo": 1000
                         *           }
                         *         }
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["Configuracoes"];
                        };
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `configuracoes:gerenciar` (só o Super Admin a tem) ou com a senha provisória. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem permissão para isso.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Muda as configurações
         * @description **ATENÇÃO: não é recomendado mudar `notas` nem `textos`. Só mude com certeza do que está fazendo.** Um limite de nota novo vale só para as avaliações novas, e as de antes não mudam: o número de notas baixas de antes e de depois deixa de ser comparável, e voltar ao valor antigo não desfaz as avaliações feitas nesse meio-tempo. No totem, o telefone só é pedido na avaliação baixa: subir um limite pede esse dado pessoal a mais gente. A tela mostra este aviso em destaque.
         *
         *     Recebe só o que muda, pelo menos uma configuração, e devolve todas, como ficaram. A pesquisa recebe os tempos do totem, a nota do motivo e o tamanho dos textos na abertura: a mudança vale na próxima, e quem está com a pesquisa aberta termina com os antigos. Cada avaliação guarda os limites de nota com que nasceu e é classificada por eles até o fim. A mudança vai para a auditoria, com o antes e o depois; um pedido que não muda nada não grava.
         */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** @description Só os tempos que mudam, pelo menos um. */
                        totem?: {
                            /**
                             * @description Quantos segundos o agradecimento fica na tela do totem. Sem o campo, não muda.
                             * @example 15
                             */
                            reinicioSegundos?: number;
                            /**
                             * @description Quantos segundos sem toque até o "Ainda está aí?". Sem o campo, não muda.
                             * @example 60
                             */
                            inatividadeSegundos?: number;
                        };
                        /** @description **ATENÇÃO: não é recomendado mudar `notas` nem `textos`. Só mude com certeza do que está fazendo.** Um limite de nota novo vale só para as avaliações novas, e as de antes não mudam: o número de notas baixas de antes e de depois deixa de ser comparável, e voltar ao valor antigo não desfaz as avaliações feitas nesse meio-tempo. No totem, o telefone só é pedido na avaliação baixa: subir um limite pede esse dado pessoal a mais gente. A tela mostra este aviso em destaque. Só o que muda, pelo menos um. */
                        notas?: {
                            /**
                             * @description A nota de 0 a 10 até este valor é baixa. Maior que o `npsLimiteBaixissima`. Sem o campo, não muda.
                             * @example 6
                             */
                            npsLimiteBaixa?: number;
                            /**
                             * @description A nota de 0 a 10 até este valor é baixíssima. Menor que o `npsLimiteBaixa`. Sem o campo, não muda.
                             * @example 2
                             */
                            npsLimiteBaixissima?: number;
                            /**
                             * @description A nota de 1 a 5 até este valor é baixa. Maior que o `escalaLimiteBaixissima`. Sem o campo, não muda.
                             * @example 3
                             */
                            escalaLimiteBaixa?: number;
                            /**
                             * @description A nota de 1 a 5 até este valor é baixíssima. Menor que o `escalaLimiteBaixa`. Sem o campo, não muda.
                             * @example 1
                             */
                            escalaLimiteBaixissima?: number;
                            /**
                             * @description A nota de 1 a 5 até este valor faz a pesquisa perguntar o que não foi bom. Sem o campo, não muda.
                             * @example 2
                             */
                            escalaMotivoAteNota?: number;
                        };
                        /** @description O aviso de `notas` vale aqui também: não é recomendado mudar. */
                        textos?: {
                            /**
                             * @description O tamanho máximo do comentário, do motivo e da resposta em texto. Sem o campo, não muda.
                             * @example 500
                             */
                            limiteCaracteres?: number;
                        };
                    };
                };
            };
            responses: {
                /** @description As configurações, como ficaram. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": {
                         *         "totem": {
                         *           "reinicioSegundos": {
                         *             "valor": 12,
                         *             "padrao": 15,
                         *             "minimo": 10,
                         *             "maximo": 15
                         *           },
                         *           "inatividadeSegundos": {
                         *             "valor": 60,
                         *             "padrao": 60,
                         *             "minimo": 30,
                         *             "maximo": 300
                         *           }
                         *         },
                         *         "notas": {
                         *           "npsLimiteBaixa": {
                         *             "valor": 6,
                         *             "padrao": 6,
                         *             "minimo": 1,
                         *             "maximo": 8
                         *           },
                         *           "npsLimiteBaixissima": {
                         *             "valor": 2,
                         *             "padrao": 2,
                         *             "minimo": 0,
                         *             "maximo": 7
                         *           },
                         *           "escalaLimiteBaixa": {
                         *             "valor": 3,
                         *             "padrao": 3,
                         *             "minimo": 2,
                         *             "maximo": 4
                         *           },
                         *           "escalaLimiteBaixissima": {
                         *             "valor": 1,
                         *             "padrao": 1,
                         *             "minimo": 1,
                         *             "maximo": 3
                         *           },
                         *           "escalaMotivoAteNota": {
                         *             "valor": 2,
                         *             "padrao": 2,
                         *             "minimo": 1,
                         *             "maximo": 4
                         *           }
                         *         },
                         *         "textos": {
                         *           "limiteCaracteres": {
                         *             "valor": 500,
                         *             "padrao": 500,
                         *             "minimo": 200,
                         *             "maximo": 1000
                         *           }
                         *         }
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["Configuracoes"];
                        };
                    };
                };
                /** @description `VALIDACAO`: valor fora da faixa, quebrado ou que não é número (no campo, como `totem.reinicioSegundos`, com a faixa na mensagem), a nota baixíssima igual à baixa ou acima dela (no campo que veio; com os dois, na baixíssima), nenhuma configuração no pedido ou uma que não existe. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "totem.reinicioSegundos",
                         *             "mensagem": "Use um número inteiro de segundos, de 10 a 15"
                         *           },
                         *           {
                         *             "campo": "notas.npsLimiteBaixissima",
                         *             "mensagem": "Use um número menor que o limite da nota baixa (6)"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `configuracoes:gerenciar` (só o Super Admin a tem) ou com a senha provisória. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem permissão para isso.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        trace?: never;
    };
    "/api/v1/configuracoes/limites-de-nota": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Limites de nota baixa e baixíssima
         * @description Só os quatro limites de agora, para a Ajuda do painel explicar o que é nota baixa a quem vê o dashboard (os quatro perfis). As outras configurações, com o padrão e as faixas, ficam no `GET /configuracoes`, do Super Admin.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Os limites de nota. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": {
                         *         "npsLimiteBaixa": 6,
                         *         "npsLimiteBaixissima": 2,
                         *         "escalaLimiteBaixa": 3,
                         *         "escalaLimiteBaixissima": 1
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["LimitesDeNota"];
                        };
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `dashboard:ver` ou com a senha provisória. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem permissão para isso.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auditoria": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Registro de ações: quem fez, o quê, sobre o quê, o que mudou e quando
         * @description Da ação mais recente para a mais antiga. Os filtros são opcionais: o período em dias do horário de Brasília, quem fez, a ação e o setor. 20 por página se o pedido não disser outro número; `meta.total` conta todas as páginas. Os nomes vêm resolvidos, como estão hoje; os códigos (perfil, tipo de pergunta, canal) continuam códigos. O `ip` só vem para o Super Admin. Ler o registro não grava linha nova. Exige `auditoria:ver`: o Super Admin e o Gestor; a Ouvidoria e o Visualizador recebem 403. O Super Admin vê todas as ações; o Gestor, as das pessoas que tinham um dos seus setores no momento da ação, ele incluído, desde que a ação não envolva setor fora dos dele (as ações do Super Admin e da Ouvidoria, que não têm setor ligado, não aparecem). O Gestor sem setor recebe a lista vazia.
         */
        get: {
            parameters: {
                query?: {
                    /** @description Primeiro dia do período, em AAAA-MM-DD no horário de Brasília, incluído. Sem ele, desde o início. */
                    inicio?: string;
                    /** @description Último dia do período, em AAAA-MM-DD no horário de Brasília, incluído. Sem ele, até agora. */
                    fim?: string;
                    /** @description Só as ações desta pessoa (a lista de `/auditoria/pessoas`). */
                    usuarioId?: number;
                    /** @description O que aconteceu. `login` e `troca_de_senha` são de quem usa o painel; as de pergunta e a das sugestões do comentário, do Super Admin e do Gestor; as exportações, de quem pode exportar; `revelacao_de_telefone` e as do atendimento dos pedidos de retorno (assumir, registrar a ligação, devolver e encerrar), do Super Admin e da Ouvidoria; as de usuário, setor, categoria, turno, tela de TV e configurações, do Super Admin. */
                    acao?: components["schemas"]["AcaoDaAuditoria"];
                    /** @description Só as ações que envolvem este setor. O Gestor que pede um setor que não é seu recebe 403. Sem ele, todas as que a pessoa pode ver. */
                    setorId?: number;
                    pagina?: number;
                    porPagina?: number;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description As ações da página. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": [
                         *         {
                         *           "id": 912,
                         *           "criadoEm": "2026-11-28T13:42:10.000Z",
                         *           "acao": "edicao_de_pergunta",
                         *           "autor": {
                         *             "id": 7,
                         *             "nome": "Carla Mendes",
                         *             "perfil": "GESTOR"
                         *           },
                         *           "alvo": {
                         *             "tipo": "pergunta",
                         *             "id": 41,
                         *             "nome": "Como você avalia o tempo de espera para o exame?"
                         *           },
                         *           "setores": [
                         *             {
                         *               "id": 3,
                         *               "nome": "Raio-X"
                         *             }
                         *           ],
                         *           "mudancas": [
                         *             {
                         *               "campo": "texto",
                         *               "antes": "Como foi a espera?",
                         *               "depois": "Como você avalia o tempo de espera para o exame?"
                         *             },
                         *             {
                         *               "campo": "categoria",
                         *               "antes": "Recepção",
                         *               "depois": "Tempo de Espera"
                         *             }
                         *           ],
                         *           "exportacao": null,
                         *           "ip": "203.0.113.25"
                         *         },
                         *         {
                         *           "id": 905,
                         *           "criadoEm": "2026-11-28T12:05:44.000Z",
                         *           "acao": "exportacao_de_resumo",
                         *           "autor": {
                         *             "id": 7,
                         *             "nome": "Carla Mendes",
                         *             "perfil": "GESTOR"
                         *           },
                         *           "alvo": null,
                         *           "setores": [
                         *             {
                         *               "id": 3,
                         *               "nome": "Raio-X"
                         *             }
                         *           ],
                         *           "mudancas": [],
                         *           "exportacao": {
                         *             "filtros": {
                         *               "inicio": "2026-11-01",
                         *               "fim": "2026-11-27",
                         *               "base": "ATENDIMENTO",
                         *               "setor": {
                         *                 "id": 3,
                         *                 "nome": "Raio-X"
                         *               },
                         *               "turno": null,
                         *               "canal": null
                         *             },
                         *             "respostas": 218,
                         *             "comTelefones": false,
                         *             "telefones": null
                         *           },
                         *           "ip": "203.0.113.25"
                         *         },
                         *         {
                         *           "id": 901,
                         *           "criadoEm": "2026-11-28T11:58:02.000Z",
                         *           "acao": "login",
                         *           "autor": {
                         *             "id": 7,
                         *             "nome": "Carla Mendes",
                         *             "perfil": "GESTOR"
                         *           },
                         *           "alvo": {
                         *             "tipo": "usuario",
                         *             "id": 7,
                         *             "nome": "Carla Mendes"
                         *           },
                         *           "setores": [],
                         *           "mudancas": [],
                         *           "exportacao": null,
                         *           "ip": "203.0.113.25"
                         *         }
                         *       ],
                         *       "meta": {
                         *         "pagina": 1,
                         *         "porPagina": 20,
                         *         "total": 57
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["AcaoRegistrada"][];
                            meta: components["schemas"]["Meta"];
                        };
                    };
                };
                /** @description `VALIDACAO`: data fora do formato AAAA-MM-DD ou que não existe; `fim` antes de `inicio`; ou `usuarioId`, `acao`, `setorId`, `pagina` ou `porPagina` (de 1 a 100) fora dos valores aceitos. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "fim",
                         *             "mensagem": "A data final precisa ser igual ou depois da inicial"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `auditoria:ver` (a Ouvidoria e o Visualizador não a têm), num `setorId` que não é do Gestor ou com a senha provisória. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem acesso a este setor.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auditoria/pessoas": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Quem aparece no registro, para o filtro "Quem fez"
         * @description Os autores das ações que a pessoa logada pode ver, em ordem alfabética, com o ID e o nome. O Gestor não tem acesso a `/usuarios`, por isso a lista sai daqui. Exige `auditoria:ver`: o Super Admin e o Gestor; a Ouvidoria e o Visualizador recebem 403. O Super Admin vê todas as ações; o Gestor, as das pessoas que tinham um dos seus setores no momento da ação, ele incluído, desde que a ação não envolva setor fora dos dele (as ações do Super Admin e da Ouvidoria, que não têm setor ligado, não aparecem). O Gestor sem setor recebe a lista vazia.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description As pessoas, em ordem alfabética. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": [
                         *         {
                         *           "id": 7,
                         *           "nome": "Carla Mendes"
                         *         },
                         *         {
                         *           "id": 12,
                         *           "nome": "João Pereira"
                         *         }
                         *       ]
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["PessoaDaAuditoria"][];
                        };
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `auditoria:ver` (a Ouvidoria e o Visualizador não a têm) ou com a senha provisória. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem permissão para isso.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/escalas": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Escalas importadas
         * @description As escalas confirmadas que têm algum setor da pessoa e os rascunhos que ela importou e não confirmou, da importação mais recente para a mais antiga. O Super Admin e o Gestor (`escalas:gerenciar`). O Gestor importa só as linhas dos seus setores, e as outras ficam de fora, com um aviso; a prévia dele não propõe mudanças nos turnos nem nos setores. Os setores de cada escala vêm só os da pessoa.
         */
        get: {
            parameters: {
                query?: {
                    pagina?: number;
                    porPagina?: number;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Uma página das escalas. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": [
                         *         {
                         *           "id": 3,
                         *           "tipo": "SEMANAL",
                         *           "status": "CONFIRMADA",
                         *           "vigenteDesde": "2026-12-07",
                         *           "vigenteAte": null,
                         *           "arquivoNome": "escala-dezembro.xlsx",
                         *           "setores": [
                         *             {
                         *               "id": 1,
                         *               "nome": "Internação"
                         *             },
                         *             {
                         *               "id": 2,
                         *               "nome": "Pronto Atendimento"
                         *             }
                         *           ],
                         *           "plantoes": 12,
                         *           "importadoPor": {
                         *             "id": 1,
                         *             "nome": "Administração"
                         *           },
                         *           "importadoEm": "2026-12-03T18:20:00.000Z",
                         *           "confirmadoEm": "2026-12-03T18:22:00.000Z"
                         *         }
                         *       ],
                         *       "meta": {
                         *         "pagina": 1,
                         *         "porPagina": 20,
                         *         "total": 1
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["Escala"][];
                            meta: components["schemas"]["Meta"];
                        };
                    };
                };
                /** @description `VALIDACAO`: dados inválidos, com um item em `detalhes` para cada campo errado. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "contato.telefone",
                         *             "mensagem": "Telefone com DDD, só números"
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `escalas:gerenciar` (o Super Admin e o Gestor a têm) ou com a senha provisória. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem permissão para isso.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/escalas/modelo.xlsx": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Modelo da planilha de escala
         * @description O modelo básico, para quem não tem planilha: a aba Escala, com as oito colunas (Dia da semana, Turno, Início, Término, Setor, Profissional, Função e Registro) e as listas dos dias e dos turnos, e a aba Leia-me, com o passo a passo. É o de `docs/modelos/escala-modelo.xlsx`, sem as linhas do exemplo.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description O modelo da planilha. */
                200: {
                    headers: {
                        /** @description O nome com que o arquivo deve ser salvo. */
                        "Content-Disposition"?: string;
                        /** @description O arquivo pode ter dados pessoais: não fica guardado em cache. */
                        "Cache-Control"?: string;
                        [name: string]: unknown;
                    };
                    content: {
                        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": Blob;
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `escalas:gerenciar` (o Super Admin e o Gestor a têm) ou com a senha provisória. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem permissão para isso.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/escalas/importar": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Lê a planilha de escala e devolve a prévia
         * @description Recebe a planilha como o hospital a mantém (`docs/escalas.md`) e devolve a prévia: os plantões por setor e turno, os profissionais novos e os que já existem, as mudanças propostas nos turnos e nos setores e os problemas de cada linha. Nada muda nos turnos, nos setores nem nas avaliações: a API grava só um rascunho com a prévia, que a confirmação usa. A aba da escala e as colunas são achadas pelo nome da primeira linha, sem diferença de maiúsculas, acentos e espaços; o horário vale como texto (`07:00`) ou como hora do Excel. O arquivo é lido na memória e não fica guardado. O Super Admin e o Gestor (`escalas:gerenciar`). O Gestor importa só as linhas dos seus setores, e as outras ficam de fora, com um aviso; a prévia dele não propõe mudanças nos turnos nem nos setores. A importação vai para o registro de ações.
         */
        post: {
            parameters: {
                query?: {
                    /** @description O nome do arquivo, para a lista das escalas. */
                    arquivo?: string;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            /** @description A planilha `.xlsx`, o próprio arquivo no corpo, com até 5MB. */
            requestBody: {
                content: {
                    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": Blob;
                    "application/octet-stream": Blob;
                };
            };
            responses: {
                /** @description A prévia, com o ID do rascunho. */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": {
                         *         "id": 3,
                         *         "arquivoNome": "escala-dezembro.xlsx",
                         *         "tipo": "SEMANAL",
                         *         "importadoEm": "2026-12-03T18:20:00.000Z",
                         *         "periodo": {
                         *           "vigenteDesde": null,
                         *           "vigenteAte": null
                         *         },
                         *         "resumo": {
                         *           "linhas": 10,
                         *           "linhasComProblema": 1,
                         *           "plantoes": 11,
                         *           "profissionaisNovos": 6,
                         *           "profissionaisExistentes": 0,
                         *           "setores": [
                         *             {
                         *               "id": 1,
                         *               "nome": "Internação",
                         *               "plantoes": 5,
                         *               "turnos": [
                         *                 {
                         *                   "id": 1,
                         *                   "nome": "Manhã",
                         *                   "plantoes": 3
                         *                 },
                         *                 {
                         *                   "id": 2,
                         *                   "nome": "Tarde",
                         *                   "plantoes": 2
                         *                 }
                         *               ]
                         *             },
                         *             {
                         *               "id": null,
                         *               "nome": "UTI Adulto",
                         *               "plantoes": 6,
                         *               "turnos": [
                         *                 {
                         *                   "id": 3,
                         *                   "nome": "Noite",
                         *                   "plantoes": 6
                         *                 }
                         *               ]
                         *             }
                         *           ]
                         *         },
                         *         "propostas": {
                         *           "turnos": [
                         *             {
                         *               "chave": "turno-1",
                         *               "tipo": "AJUSTAR",
                         *               "turnoId": 1,
                         *               "nome": "Manhã",
                         *               "sistema": {
                         *                 "inicio": "07:00",
                         *                 "fim": "13:00"
                         *               },
                         *               "planilha": {
                         *                 "inicio": "07:00",
                         *                 "fim": "12:00"
                         *               },
                         *               "linhas": 3
                         *             }
                         *           ],
                         *           "setoresNovos": [
                         *             {
                         *               "chave": "utiadulto",
                         *               "nome": "UTI Adulto",
                         *               "unidade": "Unidade de Terapia Intensiva",
                         *               "descricao": "Leitos de terapia intensiva para adultos.",
                         *               "linhas": 6,
                         *               "sugestao": {
                         *                 "acao": "CRIAR",
                         *                 "setorId": null,
                         *                 "nome": null
                         *               }
                         *             }
                         *           ],
                         *           "setoresAusentes": [
                         *             {
                         *               "setorId": 4,
                         *               "nome": "Raio-X"
                         *             }
                         *           ]
                         *         },
                         *         "profissionais": {
                         *           "novos": [
                         *             {
                         *               "id": null,
                         *               "nome": "Carla Menezes",
                         *               "funcao": "Enfermeira",
                         *               "registro": "COREN-RS 000101"
                         *             }
                         *           ],
                         *           "existentes": []
                         *         },
                         *         "problemas": [
                         *           {
                         *             "linha": 7,
                         *             "mensagem": "Sem o profissional."
                         *           }
                         *         ],
                         *         "avisos": [
                         *           {
                         *             "linha": 4,
                         *             "mensagem": "Nesta linha, a Manhã vai das 07:00 às 13:00, e nas outras, das 07:00 às 12:00."
                         *           }
                         *         ]
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["PreviaDaEscala"];
                        };
                    };
                };
                /** @description `VALIDACAO`: o corpo vazio ou com outro `Content-Type`; o arquivo que não é `.xlsx` ou que não abre; acima de 5MB; sem a aba da escala (as colunas obrigatórias na primeira linha); sem nenhuma linha preenchida ou com mais de 10.000. A mensagem vem no topo e no campo `arquivo`. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Envie a planilha em .xlsx, como o modelo.",
                         *         "detalhes": [
                         *           {
                         *             "campo": "arquivo",
                         *             "mensagem": "Envie a planilha em .xlsx, como o modelo."
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `escalas:gerenciar` (o Super Admin e o Gestor a têm) ou com a senha provisória. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem permissão para isso.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/escalas/{id}/confirmar": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Confirma a escala com as mudanças escolhidas
         * @description Aplica as mudanças escolhidas e grava a escala numa transação só: os turnos ajustados e criados, os setores criados (desativados) ou desativados, os profissionais, os plantões e o vínculo das avaliações dos dias da escala com a equipe do plantão. A proposta que não vier no corpo vale como sugerida; a desativação de um setor, só se vier. As linhas com problema ficam de fora, e o resto é gravado. Na escala semanal, ela vale a partir de `vigenteDesde` (o padrão é hoje); na com datas, nos dias dela. Importar de novo cria outra escala, sem apagar a anterior: para cada setor e dia, vale a confirmada mais recente que cobre o dia. Só quem importou confirma. A confirmação e cada mudança nos turnos e nos setores vão para o registro de ações.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: number;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /**
                         * Format: date
                         * @description Na escala semanal, a partir de quando ela vale (AAAA-MM-DD); o padrão é hoje, no horário de Brasília. Na escala com datas, não vai.
                         * @example 2026-12-07
                         */
                        vigenteDesde?: string;
                        /**
                         * @description Aplicar ou não cada proposta de turno, pela chave; a que não vier é aplicada.
                         * @default []
                         */
                        turnos?: {
                            chave: string;
                            aplicar: boolean;
                        }[];
                        /**
                         * @description O que fazer com cada setor novo, pela chave; o que não vier segue a sugestão.
                         * @default []
                         */
                        setoresNovos?: {
                            chave: string;
                            /**
                             * @description `CRIAR` o setor, desativado; `JUNTAR` as linhas a `setorId`; `DEIXAR_DE_FORA` as linhas.
                             * @enum {string}
                             */
                            acao: "CRIAR" | "JUNTAR" | "DEIXAR_DE_FORA";
                            /** @description O setor a que juntar; só com `JUNTAR`. */
                            setorId?: number;
                        }[];
                        /**
                         * @description Os setores fora da planilha a desativar; o padrão é manter todos.
                         * @default []
                         */
                        desativarSetores?: number[];
                    };
                };
            };
            responses: {
                /** @description A escala gravada. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "data": {
                         *         "id": 3,
                         *         "tipo": "SEMANAL",
                         *         "status": "CONFIRMADA",
                         *         "vigenteDesde": "2026-12-07",
                         *         "vigenteAte": null,
                         *         "arquivoNome": "escala-dezembro.xlsx",
                         *         "setores": [
                         *           {
                         *             "id": 1,
                         *             "nome": "Internação"
                         *           },
                         *           {
                         *             "id": 2,
                         *             "nome": "Pronto Atendimento"
                         *           }
                         *         ],
                         *         "plantoes": 12,
                         *         "importadoPor": {
                         *           "id": 1,
                         *           "nome": "Administração"
                         *         },
                         *         "importadoEm": "2026-12-03T18:20:00.000Z",
                         *         "confirmadoEm": "2026-12-03T18:22:00.000Z",
                         *         "linhasDeFora": 1,
                         *         "avaliacoesVinculadas": 48
                         *       }
                         *     }
                         */
                        "application/json": {
                            data: components["schemas"]["EscalaConfirmada"];
                        };
                    };
                };
                /** @description `VALIDACAO`: uma chave que não está na prévia, um setor para juntar que não existe, um setor para desativar que a prévia não mostrou como fora da planilha, juntar a um setor que vai ser desativado, `vigenteDesde` fora do formato ou na escala com datas, ou nenhuma linha para gravar. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "VALIDACAO",
                         *         "mensagem": "Dados inválidos",
                         *         "detalhes": [
                         *           {
                         *             "campo": "turnos.0.chave",
                         *             "mensagem": "Esta mudança não está na prévia."
                         *           }
                         *         ],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_AUTENTICADO`: sem login, com a sessão expirada ou com o usuário inativo. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_AUTENTICADO",
                         *         "mensagem": "Sua sessão terminou. Entre de novo.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `SEM_PERMISSAO`: sem a permissão `escalas:gerenciar` (o Super Admin e o Gestor a têm) ou com a senha provisória. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "SEM_PERMISSAO",
                         *         "mensagem": "Você não tem permissão para isso.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `NAO_ENCONTRADO`: não existe escala com este ID, ou ela foi importada por outra pessoa. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "NAO_ENCONTRADO",
                         *         "mensagem": "Escala não encontrada.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `CONFLITO`: a escala já foi confirmada ("Esta escala já foi confirmada."), ou os turnos ou os setores mudaram depois da prévia. */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "CONFLITO",
                         *         "mensagem": "Os turnos ou os setores mudaram depois da prévia. Envie a planilha de novo para ver a prévia atualizada.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
                /** @description `ERRO_INTERNO`: erro inesperado. A mensagem é sempre a mesma, e o detalhe fica só no log. */
                500: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        /**
                         * @example {
                         *       "erro": {
                         *         "codigo": "ERRO_INTERNO",
                         *         "mensagem": "Erro inesperado. Tente de novo em instantes.",
                         *         "detalhes": [],
                         *         "requestId": "01JC9W2K7QXZ4N5M8R3T6V0B1D"
                         *       }
                         *     }
                         */
                        "application/json": components["schemas"]["Erro"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        /**
         * @description O que aconteceu. `login` e `troca_de_senha` são de quem usa o painel; as de pergunta e a das sugestões do comentário, do Super Admin e do Gestor; as exportações, de quem pode exportar; `revelacao_de_telefone` e as do atendimento dos pedidos de retorno (assumir, registrar a ligação, devolver e encerrar), do Super Admin e da Ouvidoria; as de usuário, setor, categoria, turno, tela de TV e configurações, do Super Admin.
         * @enum {string}
         */
        AcaoDaAuditoria: "login" | "troca_de_senha" | "aceite_de_convite" | "criacao_de_pergunta" | "edicao_de_pergunta" | "reordenacao_de_perguntas" | "alteracao_de_status_de_pergunta" | "edicao_de_sugestoes_do_comentario" | "edicao_da_pergunta_nps" | "exportacao_de_resumo" | "exportacao_de_resumo_em_pdf" | "exportacao_de_respostas" | "revelacao_de_telefone" | "assumiu_pedido_de_retorno" | "registrou_ligacao" | "devolveu_pedido_de_retorno" | "encerrou_pedido_de_retorno" | "criacao_de_usuario" | "alteracao_de_nome_do_usuario" | "alteracao_de_perfil" | "alteracao_de_status_de_usuario" | "redefinicao_de_senha" | "geracao_de_convite" | "alteracao_de_setores_do_usuario" | "criacao_de_setor" | "edicao_de_setor" | "alteracao_de_status_de_setor" | "criacao_de_categoria" | "edicao_de_categoria" | "criacao_de_turno" | "edicao_de_turno" | "criacao_de_tela_de_tv" | "alteracao_de_status_de_tela_de_tv" | "exclusao_de_tela_de_tv" | "geracao_de_codigo_de_tela_de_tv" | "edicao_de_configuracoes" | "importacao_de_escala" | "confirmacao_de_escala";
        /** @description Uma ação do registro: quem fez, o quê, sobre o quê, o que mudou e quando. */
        AcaoRegistrada: {
            id: number;
            /**
             * Format: date-time
             * @description Quando, em UTC; o front mostra no horário de Brasília.
             */
            criadoEm: string;
            acao: components["schemas"]["AcaoDaAuditoria"];
            /** @description Quem fez; `null` só numa linha sem autor. */
            autor: {
                id: number;
                nome: string;
                perfil: components["schemas"]["Perfil"];
            } | null;
            /** @description Sobre o quê; `null` nas exportações e nas configurações, que não são de um registro. */
            alvo: {
                tipo: components["schemas"]["TipoDoAlvo"];
                id: number;
                /** @description Um nome para ler, como está hoje: o texto da pergunta, o nome do setor, da pessoa, da categoria, do turno ou da tela. A tela de TV excluída fica com o nome que tinha ao ser excluída. `null` na resposta, que não tem nome. */
                nome: string | null;
            } | null;
            /** @description Os setores que a ação envolve, em ordem alfabética; vazio na ação sem setor, como o login. */
            setores: components["schemas"]["SetorDaAcao"][];
            /** @description Só os campos que mudaram, com o antes e o depois; numa criação, o que foi criado. Vazio no login, na troca e na redefinição de senha, nas exportações, na revelação do telefone e no atendimento dos pedidos de retorno, que têm o próprio histórico em `/contatos/{id}`. Nunca traz senha, token, telefone ou texto do paciente. */
            mudancas: components["schemas"]["MudancaDaAcao"][];
            /** @description Só nas exportações; `null` nas outras ações. */
            exportacao: {
                filtros: {
                    /** Format: date */
                    inicio: string;
                    /** Format: date */
                    fim: string;
                    base: components["schemas"]["BaseData"];
                    /** @description O setor do filtro; `null` sem filtro de setor. */
                    setor: {
                        id: number;
                        nome: string;
                    } | null;
                    /** @description O turno do filtro; `null` sem filtro de turno. */
                    turno: {
                        id: number;
                        nome: string;
                    } | null;
                    /**
                     * @description O canal do filtro; `null` sem filtro de canal.
                     * @enum {string|null}
                     */
                    canal: "WEB" | "TOTEM" | null;
                };
                /** @description Quantas avaliações o arquivo cobriu. */
                respostas: number;
                /** @description O arquivo levou os telefones completos. */
                comTelefones: boolean;
                /** @description Quantos telefones foram, na exportação detalhada; `null` no resumo, que nunca tem telefone. */
                telefones: number | null;
            } | null;
            /** @description O IP de quem fez, só para o Super Admin; para o Gestor, o campo não vem. `null` quando a requisição não trouxe um IP válido. */
            ip?: string | null;
        };
        /** @description A avaliação depois de uma gravação, com a classificação refeita pelo que ela tem e o novo prazo do token, que continua o mesmo. */
        AvaliacaoGravada: {
            id: number;
            classificacao: components["schemas"]["Classificacao"];
            /** @description A avaliação tem a nota de 0 a 10: as respostas não mudam mais, e falta só o complemento. */
            concluida: boolean;
            /**
             * Format: date-time
             * @description Até quando o token vale: 30 minutos depois da última gravação.
             */
            expiraEm: string;
        };
        /** @description Um aviso que não deixa nada de fora. */
        AvisoDaEscala: {
            /** @description O número da linha, ou `null` no aviso geral. */
            linha: number | null;
            mensagem: string;
        };
        /**
         * @description `ATENDIMENTO` compara o período com o dia do atendimento; `ENVIO`, com o dia do envio da avaliação no horário de Brasília (uma resposta enviada às 23h30 do dia 10 conta no dia 10).
         * @default ATENDIMENTO
         * @enum {string}
         */
        BaseData: "ATENDIMENTO" | "ENVIO";
        /**
         * @description O campo que mudou. `categoria`, `setores` e `ordem` vêm com os nomes (a ordem, com os textos das perguntas); `perfil` e `tipo`, com o código do contrato; `ativa` e `ativo`, a situação, com `true` para ativo. `sugestoes` são as do motivo da nota ruim de uma pergunta, e `sugestoesDeElogio`, `sugestoesDeReclamacao`, `sugestoesDeSugestao` e `sugestoesDeOutro`, as de cada tipo de comentário do setor. `totemReinicioSegundos` e `totemInatividadeSegundos` são os tempos do totem, em segundos. `npsLimiteBaixa`, `npsLimiteBaixissima`, `escalaLimiteBaixa` e `escalaLimiteBaixissima` são os limites de nota; `escalaMotivoAteNota`, até que nota de 1 a 5 perguntar o motivo; `textoLimiteCaracteres`, o tamanho máximo dos textos da pesquisa.
         * @enum {string}
         */
        CampoDaMudanca: "texto" | "categoria" | "tipo" | "opcoes" | "sugestoes" | "sugestoesDeElogio" | "sugestoesDeReclamacao" | "sugestoesDeSugestao" | "sugestoesDeOutro" | "ordem" | "nome" | "email" | "perfil" | "setores" | "slug" | "descricao" | "horaInicio" | "horaFim" | "ativa" | "ativo" | "totemReinicioSegundos" | "totemInatividadeSegundos" | "npsLimiteBaixa" | "npsLimiteBaixissima" | "escalaLimiteBaixa" | "escalaLimiteBaixissima" | "escalaMotivoAteNota" | "textoLimiteCaracteres";
        /**
         * @description `WEB` no celular ou no computador; `TOTEM` no aparelho do hospital, de um setor ou da pesquisa geral.
         * @enum {string}
         */
        Canal: "WEB" | "TOTEM";
        /** @description Etapa do atendimento comparável entre setores, como Recepção ou Triagem. */
        Categoria: {
            id: number;
            nome: string;
            /** @description Posição na lista. A categoria nova entra no fim. */
            ordem: number;
            /** @description Desativar não apaga nada: as perguntas e as respostas da categoria continuam. */
            ativa: boolean;
        };
        /**
         * @description A pior entre a do NPS e a de cada nota de 1 a 5, com os limites das configurações de quando a avaliação nasceu (no padrão, NPS até 6 é baixa e até 2 é baixíssima; nota até 3 é baixa e 1 é baixíssima). Mudar um limite depois não a muda. O front escolhe a próxima tela por ela.
         * @enum {string}
         */
        Classificacao: "NORMAL" | "BAIXA" | "BAIXISSIMA";
        /** @description O código que põe a tela no ar: digitado na TV, troca-se por um token novo, só daquela TV. O token anterior da tela continua valendo até o código ser usado. */
        CodigoDaTelaTv: {
            /**
             * @description Os 6 números que alguém digita na TV, em `/tv`. Texto, para não perder os zeros da esquerda. Mostrado só nesta resposta: o banco guarda o HMAC.
             * @example 048213
             */
            codigoDeAcesso: string;
            /**
             * Format: date-time
             * @description 60 minutos depois da geração, em UTC. Vale uma vez só.
             */
            expiraEm: string;
        };
        /**
         * @description Código do erro. Cada um tem o seu status HTTP; código novo só entra combinado com o front.
         * @enum {string}
         */
        CodigoDeErro: "VALIDACAO" | "NAO_AUTENTICADO" | "SEM_PERMISSAO" | "NAO_ENCONTRADO" | "CONFLITO" | "LIMITE_ATINGIDO" | "ERRO_INTERNO";
        /** @description Um comentário deixado depois de uma avaliação. */
        ComentarioRecente: {
            id: number;
            respostaId: number;
            tipo: components["schemas"]["TipoComentario"];
            texto: string;
            /** @description O nome do setor da avaliação. */
            setor: string;
            /**
             * Format: date
             * @description O dia do atendimento, em AAAA-MM-DD.
             */
            dataAtendimento: string;
            /**
             * Format: date-time
             * @description O instante do envio da avaliação, em UTC.
             */
            enviadoEm: string;
            classificacao: components["schemas"]["Classificacao"];
        };
        /**
         * @description O que o paciente anexa à avaliação depois do envio: o comentário, o telefone ou os dois.
         * @example {
         *       "comentario": {
         *         "tipo": "RECLAMACAO",
         *         "texto": "Esperei muito na triagem."
         *       },
         *       "contato": {
         *         "telefone": "(51) 99999-0000",
         *         "consentimento": true
         *       }
         *     }
         */
        Complemento: {
            /** @description O comentário, se a pessoa escreveu. */
            comentario?: {
                tipo: components["schemas"]["TipoComentario"];
                /**
                 * @description O que aconteceu, o elogio ou a sugestão: não vazio e até o `textoLimiteCaracteres` da pesquisa (os espaços das pontas saem). A API recusa o texto com mais de 1000 caracteres.
                 * @example Esperei muito na triagem.
                 */
                texto: string;
            };
            /** @description O pedido de retorno, se a pessoa deixou o telefone. A pesquisa pela web o oferece a todos, no fim; o totem, só na avaliação baixa. */
            contato?: {
                /**
                 * @description Com DDD, de 10 ou 11 dígitos, com ou sem a máscara (espaços, parênteses, hífen e ponto). É gravado cifrado, só com os dígitos.
                 * @example (51) 99999-0000
                 */
                telefone: string;
                /**
                 * @description A pessoa autorizou o hospital a guardar o telefone e ligar. Sempre `true`.
                 * @enum {boolean}
                 */
                consentimento: true;
            };
        };
        /** @description Um número das configurações, com o padrão e a faixa aceita (as duas pontas valem), para a tela mostrá-los sem repeti-los no código. */
        ConfiguracaoNumerica: {
            /** @description O que vale agora. */
            valor: number;
            /** @description O que vale enquanto ninguém muda. */
            padrao: number;
            /** @description O menor valor aceito. */
            minimo: number;
            /** @description O maior valor aceito. */
            maximo: number;
        };
        /** @description As configurações que mudam pelo painel. */
        Configuracoes: {
            /** @description Os tempos do totem, em segundos, os mesmos em todos os aparelhos. `reinicioSegundos`: quanto o agradecimento fica na tela antes de a pesquisa recomeçar. `inatividadeSegundos`: quanto tempo sem toque até o totem perguntar se a pessoa ainda está lá. */
            totem: {
                reinicioSegundos: components["schemas"]["ConfiguracaoNumerica"];
                inatividadeSegundos: components["schemas"]["ConfiguracaoNumerica"];
            };
            /** @description **ATENÇÃO: não é recomendado mudar `notas` nem `textos`. Só mude com certeza do que está fazendo.** Um limite de nota novo vale só para as avaliações novas, e as de antes não mudam: o número de notas baixas de antes e de depois deixa de ser comparável, e voltar ao valor antigo não desfaz as avaliações feitas nesse meio-tempo. No totem, o telefone só é pedido na avaliação baixa: subir um limite pede esse dado pessoal a mais gente. A tela mostra este aviso em destaque. Até que nota (incluída) uma avaliação é baixa ou baixíssima: `npsLimiteBaixa` e `npsLimiteBaixissima`, na pergunta de 0 a 10; `escalaLimiteBaixa` e `escalaLimiteBaixissima`, nas de 1 a 5. A baixíssima fica sempre abaixo da baixa, além da faixa de cada uma. `escalaMotivoAteNota`: até que nota de 1 a 5 a pesquisa pergunta o que não foi bom; não muda a classificação. A API sempre a manda. */
            notas?: {
                npsLimiteBaixa: components["schemas"]["ConfiguracaoNumerica"];
                npsLimiteBaixissima: components["schemas"]["ConfiguracaoNumerica"];
                escalaLimiteBaixa: components["schemas"]["ConfiguracaoNumerica"];
                escalaLimiteBaixissima: components["schemas"]["ConfiguracaoNumerica"];
                escalaMotivoAteNota: components["schemas"]["ConfiguracaoNumerica"];
            };
            /** @description O aviso de `notas` vale aqui também: não é recomendado mudar. `limiteCaracteres`: o tamanho máximo do comentário, do motivo e da resposta em texto, que a pesquisa mostra e aplica. A API sempre a manda. */
            textos?: {
                limiteCaracteres: components["schemas"]["ConfiguracaoNumerica"];
            };
        };
        /** @description Uma conta da entrada de demonstração: a de um perfil, em que se entra sem a senha. */
        ContaDeDemonstracao: {
            perfil: components["schemas"]["Perfil"];
            nome: string;
            email: string;
            /** @description Setores da conta, em ordem alfabética. Vazio quando ela enxerga todos. */
            setores: {
                id: number;
                nome: string;
            }[];
        };
        /** @description De quem é o convite, depois do código certo. */
        ConviteConferido: {
            nome: string;
            /** @description O login da pessoa. */
            email: string;
            /**
             * Format: date-time
             * @description Até quando o convite vale, em UTC.
             */
            expiraEm: string;
        };
        /** @description O convite com que a pessoa cria a primeira senha, de uso único. O token e o código só aparecem nesta resposta: o banco guarda os hashes. */
        ConviteGerado: {
            /**
             * @description Vai no link, depois do `#` (`/convite#<token>`), que o navegador não manda ao servidor. 64 caracteres, só letras e números.
             * @example 3f9a1c7e5b2d8046f1e3a5c7092b4d6e8f0a1b3c5d7e9f2041638597a0b2c4d6
             */
            token: string;
            /**
             * @description Os 6 números que a pessoa digita ao abrir o link. Vão separados do link.
             * @example 048213
             */
            codigoDeAcesso: string;
            /**
             * Format: date-time
             * @description 72 horas depois da criação, em UTC.
             */
            expiraEm: string;
        };
        /**
         * @description Como o pedido terminou. `CONTATO_FEITO`: conversaram com a pessoa, e exige uma ligação `ATENDEU`. `SEM_CONTATO` e `NUMERO_ERRADO`: exigem pelo menos uma ligação registrada.
         * @enum {string}
         */
        DesfechoDoRetorno: "CONTATO_FEITO" | "SEM_CONTATO" | "NUMERO_ERRADO";
        /** @description Problema num campo. */
        DetalheErro: {
            /** @description Caminho do campo no que foi enviado, como `nome` ou `contato.telefone`. */
            campo: string;
            /** @description O que está errado no campo, em português, para mostrar na tela. */
            mensagem: string;
        };
        /**
         * @description A devolução de um pedido para a fila.
         * @default {}
         */
        DevolucaoDoRetorno: {
            /**
             * @description Por que o pedido volta para a fila, se a pessoa quiser contar. Até 2000 caracteres, não vazio; os espaços das pontas saem.
             * @example A pessoa pediu para ligar à tarde, e eu saio ao meio-dia.
             */
            observacao?: string;
        };
        /** @description As respostas de um setor escolhido, com a chave de envio dele. */
        EnvioDoSetor: {
            /**
             * @description O `slug` de um setor ativo, como veio na pesquisa geral.
             * @example raio-x
             */
            slug: string;
            /**
             * Format: uuid
             * @description UUID criado pelo front a cada avaliação e repetido em cada nova tentativa do mesmo envio. A mesma chave devolve a avaliação já gravada, sem criar outra.
             * @example 4b7e0c1a-9d2f-4c11-8a35-1f0e6b2d7c90
             */
            chaveIdempotencia: string;
            /**
             * @description Uma resposta por pergunta ativa do setor, no máximo; as puladas não vêm, e a lista pode ser vazia.
             * @default []
             */
            itens: components["schemas"]["ItemEnvio"][];
        };
        /** @description A nota de 0 a 10 da pesquisa geral, que vale para todos os setores escolhidos, com as respostas de cada um. Conclui as avaliações que já nasceram e cria as dos setores sem resposta. */
        EnvioGeral: {
            canal: components["schemas"]["Canal"];
            /**
             * Format: date
             * @description O dia do atendimento, em AAAA-MM-DD; não pode ser depois de hoje no horário de Brasília.
             * @example 2026-11-10
             */
            dataAtendimento: string;
            /** @example 1 */
            turnoId: number;
            /**
             * @description A nota de 0 a 10, obrigatória.
             * @example 6
             */
            nps: number;
            /**
             * Format: uuid
             * @description Só na pesquisa geral: um UUID que o front cria quando a pessoa começa e repete na criação da avaliação de cada setor e no envio da nota. Com ele, a pesquisa geral conta uma vez só no limite de envios por IP.
             * @example 0c5d8f3e-2b71-4a96-9e08-7d1f4a6c3b25
             */
            chaveDaPesquisaGeral?: string;
            /** @description Campo isca: o formulário o mantém invisível para pessoas (fora da tela, com `tabindex="-1"` e `autocomplete="off"`) e o envia vazio, ou não o envia. Preenchido, o envio é recusado e nada é gravado. */
            site?: string;
            /** @description De 1 a 20 setores, sem repetir o setor nem a chave, na ordem em que a pessoa os escolheu. Cada um vira uma avaliação, com a nota, a data e o turno do envio; o setor cuja avaliação já nasceu, na primeira resposta dele, vai com a mesma chave daquela criação. */
            setores: components["schemas"]["EnvioDoSetor"][];
        };
        /** @description A criação da avaliação, na primeira resposta, ou o envio com tudo de uma vez: as respostas dadas e, se a pessoa chegou a ela, a nota de 0 a 10. Avaliação sem resposta nenhuma não existe. */
        EnvioResposta: {
            /**
             * Format: uuid
             * @description UUID criado pelo front a cada avaliação e repetido em cada nova tentativa do mesmo envio. A mesma chave devolve a avaliação já gravada, sem criar outra.
             * @example 4b7e0c1a-9d2f-4c11-8a35-1f0e6b2d7c90
             */
            chaveIdempotencia: string;
            canal: components["schemas"]["Canal"];
            /**
             * Format: date
             * @description O dia do atendimento, em AAAA-MM-DD; não pode ser depois de hoje no horário de Brasília.
             * @example 2026-11-10
             */
            dataAtendimento: string;
            /** @example 1 */
            turnoId: number;
            /**
             * @description Uma resposta por pergunta ativa do setor, no máximo; as puladas não vêm, e a lista pode ser vazia.
             * @default []
             */
            itens: components["schemas"]["ItemEnvio"][];
            /**
             * @description A nota de 0 a 10, que conclui a avaliação. Sem ela, a avaliação fica aberta: as próximas respostas vão pelo token, e a nota, pelo `PUT /publico/respostas/{id}/nps`.
             * @example 6
             */
            nps?: number;
            /**
             * Format: uuid
             * @description Só na pesquisa geral: um UUID que o front cria quando a pessoa começa e repete na criação da avaliação de cada setor e no envio da nota. Com ele, a pesquisa geral conta uma vez só no limite de envios por IP.
             * @example 0c5d8f3e-2b71-4a96-9e08-7d1f4a6c3b25
             */
            chaveDaPesquisaGeral?: string;
            /** @description Campo isca: o formulário o mantém invisível para pessoas (fora da tela, com `tabindex="-1"` e `autocomplete="off"`) e o envia vazio, ou não o envia. Preenchido, o envio é recusado e nada é gravado. */
            site?: string;
        };
        /** @description Quem estava no plantão do setor, no dia e no turno do atendimento, pela escala importada. A avaliação fica ligada à equipe, nunca a um profissional sozinho: a pesquisa não pergunta quem atendeu. No detalhe da avaliação, `equipe` é `null` quando nenhuma escala importada cobre o dia do atendimento; a API sempre manda o campo. */
        EquipeDoPlantao: {
            /**
             * @description `VINCULADA_EQUIPE`: a escala tinha alguém no setor, no dia e no turno. `NAO_VINCULADA`: a escala cobre o dia, e o turno estava vazio.
             * @enum {string}
             */
            status: "VINCULADA_EQUIPE" | "NAO_VINCULADA";
            /** @description Quem estava escalado: os da véspera primeiro, e depois em ordem alfabética. */
            profissionais: {
                /** @example Rodrigo Pires */
                nome: string;
                /**
                 * @description A função no plantão.
                 * @example Médico plantonista
                 */
                funcao: string | null;
                /**
                 * @description O início do plantão, em HH:mm.
                 * @example 19:00
                 */
                inicio: string;
                /**
                 * @description O fim do plantão, em HH:mm.
                 * @example 07:00
                 */
                fim: string;
                /** @description O plantão da noite da véspera, que pega a madrugada do dia do atendimento. */
                daVespera: boolean;
            }[];
        } | null;
        /** @description Corpo de toda resposta de erro da API. */
        Erro: {
            erro: {
                codigo: components["schemas"]["CodigoDeErro"];
                /** @description Frase curta em português, que o front mostra direto ao usuário. */
                mensagem: string;
                /** @description Um item por campo inválido, no erro `VALIDACAO`; vazio nos outros erros. */
                detalhes: components["schemas"]["DetalheErro"][];
                /** @description ID da requisição, o mesmo do cabeçalho `X-Request-Id`. Liga a mensagem à linha do log. */
                requestId: string;
            };
        };
        /** @description Uma importação da planilha de escala. */
        Escala: {
            id: number;
            tipo: components["schemas"]["TipoEscala"];
            status: components["schemas"]["StatusEscala"];
            /**
             * @description A data de início (AAAA-MM-DD); `null` só no rascunho semanal.
             * @example 2026-12-07
             */
            vigenteDesde: string | null;
            /** @description O último dia, na escala com datas; senão, `null`. */
            vigenteAte: string | null;
            /** @example escala-dezembro.xlsx */
            arquivoNome: string;
            /** @description Os setores da escala, por nome; para o Gestor, só os dele. No rascunho, o setor que a confirmação criaria vem com `id` `null`. */
            setores: {
                id: number | null;
                nome: string;
            }[];
            /** @description Os plantões, nos setores da lista. */
            plantoes: number;
            importadoPor: {
                id: number;
                nome: string;
            };
            /** Format: date-time */
            importadoEm: string;
            /** Format: date-time */
            confirmadoEm: string | null;
        };
        /** @description A escala gravada e quantas avaliações ela ligou. */
        EscalaConfirmada: {
            id: number;
            tipo: components["schemas"]["TipoEscala"];
            status: components["schemas"]["StatusEscala"];
            /**
             * @description A data de início (AAAA-MM-DD); `null` só no rascunho semanal.
             * @example 2026-12-07
             */
            vigenteDesde: string | null;
            /** @description O último dia, na escala com datas; senão, `null`. */
            vigenteAte: string | null;
            /** @example escala-dezembro.xlsx */
            arquivoNome: string;
            /** @description Os setores da escala, por nome; para o Gestor, só os dele. No rascunho, o setor que a confirmação criaria vem com `id` `null`. */
            setores: {
                id: number | null;
                nome: string;
            }[];
            /** @description Os plantões, nos setores da lista. */
            plantoes: number;
            importadoPor: {
                id: number;
                nome: string;
            };
            /** Format: date-time */
            importadoEm: string;
            /** Format: date-time */
            confirmadoEm: string | null;
            /** @description As linhas com problema, que não entraram. */
            linhasDeFora: number;
            /** @description As avaliações dos dias da escala, ligadas à equipe do plantão ou sem plantão. */
            avaliacoesVinculadas: number;
        };
        /**
         * @description O passo do atendimento: alguém assumiu, ligou, devolveu para a fila ou encerrou.
         * @enum {string}
         */
        EventoDoRetorno: "ASSUMIU" | "LIGACAO" | "DEVOLVEU" | "ENCERROU";
        /**
         * @description Um ponto por dia, por semana (de segunda a domingo) ou por mês.
         * @enum {string}
         */
        Granularidade: "DIA" | "SEMANA" | "MES";
        /** @description As notas de 1 a 5 de uma categoria no período, de todos os setores. Só vêm as categorias com notas, então `media` e `percentual45` nunca vêm `null` nesta rota. */
        IndicadorCategoria: {
            categoriaId: number;
            /** @description O nome da categoria, também se ela estiver desativada. */
            categoria: string;
            /**
             * @description Média das notas de 1 a 5, com uma casa decimal.
             * @example 4.3
             */
            media: number | null;
            /**
             * @description % de notas 4 e 5, arredondado, de 0 a 100.
             * @example 82
             */
            percentual45: number | null;
            /** @description Notas de 1 a 5 da categoria no período. */
            total: number;
        };
        /** @description Os números gerais da pesquisa para a TV, de todos os setores: só contagens e médias, sem comentário, telefone ou texto escrito pelo paciente. */
        IndicadoresTv: {
            /** @description O nome da tela que pediu os números. */
            tela: string;
            /**
             * Format: date-time
             * @description O instante em que os números foram calculados, em UTC.
             */
            geradoEm: string;
            /** @description Os últimos 30 dias, contando hoje no horário de Brasília, pela data do atendimento. O nome `mes` ficou do contrato antigo, em que o período era o mês corrente. */
            mes: {
                /**
                 * @description % de promotores (9 e 10) menos % de detratores (0 a 6), arredondado, de -100 a 100, só com as avaliações que chegaram à nota de 0 a 10; `null` sem nenhuma.
                 * @example 42
                 */
                nps: number | null;
                /** @description Avaliações dos últimos 30 dias com a nota de 0 a 10, as do NPS. */
                total: number;
                /** @description Respostas do período com NPS 9 ou 10. */
                promotores: number;
                /** @description Respostas do período com NPS 7 ou 8. */
                neutros: number;
                /** @description Respostas do período com NPS de 0 a 6. */
                detratores: number;
                /**
                 * @description Média das notas de 1 a 5 de todas as perguntas de escala respondidas no período, com uma casa decimal; `null` sem nenhuma nota.
                 * @example 4.3
                 */
                mediaEscala: number | null;
            };
            /** @description O NPS de cada setor com notas de 0 a 10 nos últimos 30 dias, do maior para o menor; no empate, o de mais notas e depois a ordem alfabética. */
            npsPorSetor: {
                /** @description O nome do setor, também se ele estiver desativado. */
                setor: string;
                /**
                 * @description % de promotores (9 e 10) menos % de detratores (0 a 6), arredondado, de -100 a 100, só com as avaliações que chegaram à nota de 0 a 10; `null` sem nenhuma.
                 * @example 42
                 */
                nps: number | null;
                /** @description Avaliações do setor nos últimos 30 dias com a nota de 0 a 10, as do NPS. */
                total: number;
            }[];
            /** @description O NPS de cada semana (de segunda a domingo) nas últimas 12, da mais antiga até a atual, que vai até hoje, pela data do atendimento; as semanas sem resposta vêm com `nps` `null` e `total` 0. */
            evolucao: components["schemas"]["PontoEvolucao"][];
            /** @description O ponto (um setor numa categoria) mais bem avaliado de até 3 setores diferentes, nos últimos 30 dias contando hoje, pela data do atendimento, só com os pontos com 5 notas de 1 a 5 ou mais. A ordem é a da maior média, depois a do maior % de notas 4 e 5; com poucos pontos, a lista fica curta ou vazia. */
            destaques: {
                setor: string;
                categoria: string;
                /**
                 * @description Média das notas de 1 a 5, com uma casa decimal.
                 * @example 4.3
                 */
                media: number;
                /**
                 * @description % de notas 4 e 5, arredondado, de 0 a 100.
                 * @example 82
                 */
                percentual45: number;
            }[];
        };
        /** @description A resposta de uma pergunta. A pergunta pulada não vem. */
        ItemEnvio: {
            /** @example 12 */
            perguntaId: number;
            /**
             * @description Na escala de 1 a 5: a nota, inteira, de 1 a 5.
             * @example 4
             */
            valorNumero?: number;
            /** @description No sim ou não, `SIM` ou `NAO`; na múltipla escolha, uma das opções, como veio na pesquisa; no texto livre, a resposta, não vazia e dentro do `textoLimiteCaracteres` (os espaços das pontas saem). A API recusa o texto com mais de 1000 caracteres. */
            valorTexto?: string;
            /**
             * @description Só na escala de 1 a 5, com a nota até o `motivo.ateNota` da pergunta: o que não foi bom, não vazio e dentro do `textoLimiteCaracteres` (os espaços das pontas saem). Opcional: a pessoa pode pular. A API recusa o motivo na nota acima de 4 e o com mais de 1000 caracteres.
             * @example Esperei muito para ser chamado.
             */
            motivo?: string;
        };
        /** @description Um ponto avaliado: um setor numa categoria. */
        ItemRanking: {
            setorId: number;
            setor: string;
            categoriaId: number;
            categoria: string;
            /**
             * @description Média das notas de 1 a 5, com uma casa decimal.
             * @example 4.3
             */
            media: number;
            /**
             * @description % de notas 4 e 5, arredondado, de 0 a 100.
             * @example 82
             */
            percentual45: number;
            /** @description Notas de 1 a 5 do ponto no período, 5 ou mais. */
            total: number;
        };
        /** @description Uma pergunta respondida, como o paciente a viu. */
        ItemResposta: {
            perguntaId: number;
            /** @description O texto da pergunta como o paciente leu, copiado no momento da resposta. */
            perguntaTexto: string;
            /** @description A categoria da pergunta no momento da resposta. */
            categoria: string;
            tipo: components["schemas"]["TipoPergunta"];
            /** @description A nota de 1 a 5, na escala; `null` nos outros tipos. */
            valorNumero: number | null;
            /** @description `SIM` ou `NAO` no sim ou não, a opção escolhida na múltipla escolha e o texto no texto livre; `null` na escala. */
            valorTexto: string | null;
            /**
             * @description A da nota de 1 a 5, com os limites da escala de quando a avaliação nasceu (no padrão, 1 é baixíssima e 2 e 3 são baixas); `null` nos outros tipos.
             * @enum {string|null}
             */
            classificacao: "NORMAL" | "BAIXA" | "BAIXISSIMA" | null;
            /** @description O que não foi bom, na nota de 1 a 5 até o limite do motivo, escrito pelo paciente; `null` quando ele pulou ou nos outros tipos. A API sempre o manda. */
            motivo?: string | null;
        };
        /** @description Os limites de nota de agora, os das avaliações que nascem hoje. Uma avaliação mais antiga pode ter nascido com outros: a classificação dela vem pronta da API. */
        LimitesDeNota: {
            /**
             * @description A nota de 0 a 10 até este valor é baixa.
             * @example 6
             */
            npsLimiteBaixa: number;
            /**
             * @description A nota de 0 a 10 até este valor é baixíssima.
             * @example 2
             */
            npsLimiteBaixissima: number;
            /**
             * @description A nota de 1 a 5 até este valor é baixa.
             * @example 3
             */
            escalaLimiteBaixa: number;
            /**
             * @description A nota de 1 a 5 até este valor é baixíssima.
             * @example 1
             */
            escalaLimiteBaixissima: number;
        };
        /** @description Paginação de uma lista. */
        Meta: {
            /** @description Página devolvida, a partir de 1. */
            pagina: number;
            /** @description Itens por página. */
            porPagina: number;
            /** @description Total de itens, somando todas as páginas. */
            total: number;
        };
        /** @description Um campo que a ação mudou ou, numa criação, um campo do que foi criado. */
        MudancaDaAcao: {
            campo: components["schemas"]["CampoDaMudanca"];
            /** @description O valor de antes; `null` numa criação. */
            antes: string | number | boolean | string[] | null;
            depois: components["schemas"]["ValorDaMudanca"];
        };
        /** @description A nota de 0 a 10, que conclui a avaliação. */
        NotaDaAvaliacao: {
            /**
             * @description A nota de 0 a 10, obrigatória.
             * @example 6
             */
            nps: number;
        };
        /** @description Uma tentativa de ligação. A hora é a do servidor. */
        NovaLigacao: {
            resultado: components["schemas"]["ResultadoDaLigacao"];
            /**
             * @description Como foi a conversa. Obrigatória quando a pessoa atendeu. Até 2000 caracteres, não vazio; os espaços das pontas saem.
             * @example Contou que esperou duas horas na recepção. Vou falar com o setor e ligar de novo.
             */
            observacao?: string;
        };
        /** @description O desfecho e a mensagem que encerram um pedido. */
        NovoEncerramento: {
            desfecho: components["schemas"]["DesfechoDoRetorno"];
            /**
             * @description O que ficou resolvido. Até 2000 caracteres, não vazio; os espaços das pontas saem.
             * @example Paciente atendido. Explicamos o horário de visitas e ele agradeceu o retorno.
             */
            mensagem: string;
        };
        /** @description O NPS de um setor no período, com o número de avaliações que chegaram à nota de 0 a 10. */
        NpsSetor: {
            setorId: number;
            /** @description O nome do setor, também se ele estiver desativado. */
            setor: string;
            /**
             * @description % de promotores (9 e 10) menos % de detratores (0 a 6), arredondado, de -100 a 100, só com as avaliações que chegaram à nota de 0 a 10; `null` sem nenhuma.
             * @example 42
             */
            nps: number | null;
            /** @description Avaliações do setor no período com a nota de 0 a 10, as que entram no NPS. */
            total: number;
        };
        /** @description Uma linha do histórico de um pedido de retorno. */
        PassoDoRetorno: {
            evento: components["schemas"]["EventoDoRetorno"];
            statusAnterior: components["schemas"]["StatusRetorno"];
            statusNovo: components["schemas"]["StatusRetorno"];
            /**
             * @description Como terminou a ligação; `null` nos outros eventos.
             * @enum {string|null}
             */
            resultado: "ATENDEU" | "NAO_ATENDEU" | "CAIXA_POSTAL" | "NUMERO_ERRADO" | null;
            /** @description Como foi a conversa, na ligação; por que o pedido voltou para a fila, na devolução; a mensagem, no encerramento. `null` quando nada foi escrito e em quem assumiu. É dado do paciente, como o telefone. */
            observacao: string | null;
            usuario: components["schemas"]["PessoaDoRetorno"];
            /**
             * Format: date-time
             * @description Quando, em UTC, pela hora do servidor.
             */
            em: string;
        };
        /** @description Um paciente que pediu para o hospital ligar, e em que pé está o atendimento. */
        PedidoRetorno: {
            /** @description O ID do pedido, o de `/contatos/{id}`. */
            id: number;
            /** @description A avaliação do pedido, a de `/respostas/{id}`. */
            respostaId: number;
            /** @description O nome do setor da avaliação, também se ele estiver desativado. */
            setor: string;
            /**
             * Format: date
             * @description O dia do atendimento, em AAAA-MM-DD.
             */
            dataAtendimento: string;
            /**
             * @description A nota de 0 a 10.
             * @example 3
             */
            nps: number;
            classificacao: components["schemas"]["Classificacao"];
            /** @description O comentário da avaliação, se houver. */
            comentario: {
                tipo: components["schemas"]["TipoComentario"];
                texto: string;
            } | null;
            /**
             * @description Os 4 últimos dígitos depois de `••••`, montados sem decifrar o número. O número completo só sai em `POST /contatos/{id}/revelar-telefone`.
             * @example •••• 0042
             */
            telefoneMascarado: string;
            /**
             * Format: date-time
             * @description O instante em que o paciente deixou o telefone e autorizou o contato, em UTC.
             */
            consentimentoEm: string;
            status: components["schemas"]["StatusRetorno"];
            /** @description Quem está com o pedido ou, no encerrado, quem o encerrou; `null` na fila. A API sempre o manda. */
            responsavel?: {
                id: number;
                nome: string;
            } | null;
            /**
             * Format: date-time
             * @description Quando o responsável assumiu o pedido, em UTC; `null` na fila. A API sempre o manda.
             */
            assumidoEm?: string | null;
            /**
             * @description Quantas ligações foram registradas no pedido, de qualquer pessoa, também antes de uma devolução. A API sempre o manda.
             * @example 2
             */
            ligacoes?: number;
            /** @description A última ligação registrada; `null` sem ligação. A API sempre a manda. */
            ultimaLigacao?: {
                resultado: components["schemas"]["ResultadoDaLigacao"];
                /**
                 * Format: date-time
                 * @description Quando a ligação foi registrada, em UTC.
                 */
                em: string;
            } | null;
            /** @description Como, quando e por quem o pedido foi encerrado; `null` até lá. A API sempre o manda. */
            encerramento?: {
                desfecho: components["schemas"]["DesfechoDoRetorno"];
                /** @description O que ficou resolvido, escrito por quem encerrou. É dado do paciente, como o telefone. */
                mensagem: string;
                /**
                 * Format: date-time
                 * @description Quando o pedido foi encerrado, em UTC.
                 */
                em: string;
                por: components["schemas"]["PessoaDoRetorno"];
            } | null;
        };
        /** @description Um pedido de retorno, como na lista, com o histórico do atendimento. */
        PedidoRetornoDetalhe: {
            /** @description O ID do pedido, o de `/contatos/{id}`. */
            id: number;
            /** @description A avaliação do pedido, a de `/respostas/{id}`. */
            respostaId: number;
            /** @description O nome do setor da avaliação, também se ele estiver desativado. */
            setor: string;
            /**
             * Format: date
             * @description O dia do atendimento, em AAAA-MM-DD.
             */
            dataAtendimento: string;
            /**
             * @description A nota de 0 a 10.
             * @example 3
             */
            nps: number;
            classificacao: components["schemas"]["Classificacao"];
            /** @description O comentário da avaliação, se houver. */
            comentario: {
                tipo: components["schemas"]["TipoComentario"];
                texto: string;
            } | null;
            /**
             * @description Os 4 últimos dígitos depois de `••••`, montados sem decifrar o número. O número completo só sai em `POST /contatos/{id}/revelar-telefone`.
             * @example •••• 0042
             */
            telefoneMascarado: string;
            /**
             * Format: date-time
             * @description O instante em que o paciente deixou o telefone e autorizou o contato, em UTC.
             */
            consentimentoEm: string;
            status: components["schemas"]["StatusRetorno"];
            /** @description Quem está com o pedido ou, no encerrado, quem o encerrou; `null` na fila. A API sempre o manda. */
            responsavel?: {
                id: number;
                nome: string;
            } | null;
            /**
             * Format: date-time
             * @description Quando o responsável assumiu o pedido, em UTC; `null` na fila. A API sempre o manda.
             */
            assumidoEm?: string | null;
            /**
             * @description Quantas ligações foram registradas no pedido, de qualquer pessoa, também antes de uma devolução. A API sempre o manda.
             * @example 2
             */
            ligacoes?: number;
            /** @description A última ligação registrada; `null` sem ligação. A API sempre a manda. */
            ultimaLigacao?: {
                resultado: components["schemas"]["ResultadoDaLigacao"];
                /**
                 * Format: date-time
                 * @description Quando a ligação foi registrada, em UTC.
                 */
                em: string;
            } | null;
            /** @description Como, quando e por quem o pedido foi encerrado; `null` até lá. A API sempre o manda. */
            encerramento?: {
                desfecho: components["schemas"]["DesfechoDoRetorno"];
                /** @description O que ficou resolvido, escrito por quem encerrou. É dado do paciente, como o telefone. */
                mensagem: string;
                /**
                 * Format: date-time
                 * @description Quando o pedido foi encerrado, em UTC.
                 */
                em: string;
                por: components["schemas"]["PessoaDoRetorno"];
            } | null;
            /** @description Os passos do atendimento, do mais antigo para o mais recente. */
            historico: components["schemas"]["PassoDoRetorno"][];
        };
        /**
         * @description Perfil de acesso ao painel.
         * @enum {string}
         */
        Perfil: "SUPER_ADMIN" | "GESTOR" | "OUVIDORIA" | "VISUALIZADOR";
        /** @description Pergunta da pesquisa de um setor, ou geral, de todos os setores. */
        Pergunta: {
            id: number;
            /** @description O setor da pergunta; `null` na pergunta geral, que entra na pesquisa de todos os setores, depois das perguntas de cada um. */
            setorId: number | null;
            categoriaId: number;
            texto: string;
            tipo: components["schemas"]["TipoPergunta"];
            /** @description As opções da múltipla escolha, na ordem em que aparecem; `null` nos outros tipos. */
            opcoes: string[] | null;
            /**
             * @description As frases prontas do motivo da nota ruim, na ordem em que a pesquisa as mostra; só na escala de 1 a 5, e vazia nos outros tipos. Lista vazia: sem sugestões. A API sempre a manda; é opcional no contrato só para não quebrar quem já usava a pergunta.
             * @example [
             *       "Esperei muito tempo",
             *       "Faltou informação"
             *     ]
             */
            sugestoes?: string[];
            /** @description Posição entre as perguntas do setor, ou entre as gerais: o paciente vê as ativas nesta ordem. A nova entra no fim. */
            ordem: number;
            /** @description Só as ativas aparecem na pesquisa. Desativar não apaga nada: as respostas continuam. */
            ativa: boolean;
            /** @description Já foi respondida ao menos uma vez: o tipo não pode mais mudar. */
            temRespostas: boolean;
        };
        /** @description A pergunta de 0 a 10, a última da pesquisa, a mesma em todos os setores. Nas pesquisas públicas, o texto vem em `npsTexto`. */
        PerguntaNps: {
            /**
             * @description O texto da pergunta.
             * @example De 0 a 10, qual a probabilidade de você recomendar o hospital a alguém?
             */
            texto: string;
        };
        /** @description Pergunta ativa da pesquisa, como o paciente a vê. */
        PerguntaPublica: {
            id: number;
            texto: string;
            tipo: components["schemas"]["TipoPergunta"];
            /** @description As opções da múltipla escolha, na ordem em que aparecem; `null` nos outros tipos. */
            opcoes: string[] | null;
            /** @description Na escala de 1 a 5, até qual nota perguntar o motivo e as sugestões dele; `null` nos outros tipos. */
            motivo?: {
                /**
                 * @description Até esta nota (incluída), a pesquisa pergunta o motivo, numa caixa de texto que dá para pular. Vem da configuração `escala_motivo_ate_nota`: o front não decide sozinho o que é nota ruim. O envio aceita o motivo até a nota 4, para quem abriu a pesquisa antes de a configuração mudar.
                 * @example 2
                 */
                ateNota: number;
                /**
                 * @description As frases prontas que quem cadastrou a pergunta escolheu, na ordem, para a pessoa tocar e pôr na caixa do motivo, onde dá para mudá-las. Vazia: sem sugestões. A API sempre a manda.
                 * @example [
                 *       "Esperei muito tempo",
                 *       "Faltou informação"
                 *     ]
                 */
                sugestoes?: string[];
            } | null;
        };
        /**
         * @description O que a pessoa pode fazer no painel. O mapa de cada perfil existe só na API; o front usa a lista do `/auth/me` para esconder menus.
         * @enum {string}
         */
        Permissao: "setores:gerenciar" | "usuarios:gerenciar" | "categorias:gerenciar" | "turnos:gerenciar" | "tvwall:gerenciar" | "configuracoes:gerenciar" | "auditoria:ver" | "perguntas:gerenciar" | "dashboard:ver" | "respostas:ver" | "comentarios:ver" | "contatos:ver" | "contatos:gerenciar" | "exportacao:resumo" | "exportacao:detalhada" | "escalas:gerenciar";
        /** @description A pesquisa do link geral (`/avaliar`) e do totem geral (`/totem`): a pessoa escolhe um ou mais setores e responde só as perguntas deles. Os limites de nota baixa não vêm: a classificação é da API. */
        PesquisaGeral: {
            /** @description Os setores ativos, em ordem alfabética. Vazia quando nenhum está ativo. */
            setores: components["schemas"]["SetorDaPesquisa"][];
            /** @description Todos os turnos, na ordem definida. O totem usa o do horário atual. */
            turnos: {
                id: number;
                nome: string;
                /**
                 * @description Início, em HH:mm.
                 * @example 07:00
                 */
                horaInicio: string;
                /**
                 * @description Fim, em HH:mm. Menor que o início quando o turno passa da meia-noite.
                 * @example 13:00
                 */
                horaFim: string;
            }[];
            /** @description O texto da pergunta de 0 a 10. */
            npsTexto: string;
            /** @description Tamanho máximo das respostas em texto, dos motivos e dos comentários, que a tela mostra e aplica. O envio aceita até 1000, o maior valor da configuração, para quem abriu a pesquisa antes de ela mudar. */
            textoLimiteCaracteres: number;
            /** @description Os tempos do totem, os mesmos da pesquisa do setor. A API sempre os manda. */
            totem?: {
                /** @description Espera antes de o totem reiniciar a pesquisa. */
                reinicioSegundos: number;
                /** @description Segundos sem toque até o totem perguntar se a pessoa ainda está lá. */
                inatividadeSegundos: number;
            };
        };
        /** @description O que a tela da pesquisa precisa, lido do cadastro e das configurações. Os limites de nota baixa não vêm: a classificação é da API. */
        PesquisaPublica: {
            setor: {
                nome: string;
                slug: string;
                sugestoesDoComentario?: components["schemas"]["SugestoesDoComentario"];
            };
            /** @description Só as ativas, na ordem da pesquisa. */
            perguntas: components["schemas"]["PerguntaPublica"][];
            /** @description Todos os turnos, na ordem definida. O totem usa o do horário atual. */
            turnos: {
                id: number;
                nome: string;
                /**
                 * @description Início, em HH:mm.
                 * @example 07:00
                 */
                horaInicio: string;
                /**
                 * @description Fim, em HH:mm. Menor que o início quando o turno passa da meia-noite.
                 * @example 13:00
                 */
                horaFim: string;
            }[];
            /** @description O texto da pergunta de 0 a 10. */
            npsTexto: string;
            /** @description Tamanho máximo das respostas em texto, dos motivos e dos comentários, que a tela mostra e aplica. O envio aceita até 1000, o maior valor da configuração, para quem abriu a pesquisa antes de ela mudar. */
            textoLimiteCaracteres: number;
            totem: {
                /** @description Espera antes de o totem reiniciar a pesquisa. */
                reinicioSegundos: number;
                /** @description Segundos sem toque até o totem perguntar se a pessoa ainda está lá. */
                inatividadeSegundos: number;
            };
        };
        /** @description Alguém que aparece como autor nas ações que a pessoa logada pode ver. */
        PessoaDaAuditoria: {
            id: number;
            nome: string;
        };
        /** @description Alguém do painel que atende ou atendeu um pedido de retorno, com o nome de hoje. */
        PessoaDoRetorno: {
            id: number;
            nome: string;
        };
        /** @description Um ponto da evolução do NPS. */
        PontoEvolucao: {
            /**
             * @description Primeiro dia do período, em AAAA-MM-DD: o dia, a segunda-feira da semana ou o dia 1 do mês.
             * @example 2026-11-02
             */
            periodo: string;
            /**
             * @description % de promotores (9 e 10) menos % de detratores (0 a 6), arredondado, de -100 a 100, só com as avaliações que chegaram à nota de 0 a 10; `null` sem nenhuma.
             * @example 42
             */
            nps: number | null;
            /** @description Avaliações com a nota de 0 a 10 no período, as que entram no NPS; 0 no período sem nenhuma. */
            total: number;
        };
        /** @description O que a planilha vai mudar, antes de mudar: nada é gravado até a confirmação, além do rascunho com a prévia. */
        PreviaDaEscala: {
            /** @description O rascunho, que vai na confirmação. */
            id: number;
            arquivoNome: string;
            tipo: components["schemas"]["TipoEscala"];
            /** Format: date-time */
            importadoEm: string;
            /** @description Na escala com datas, o primeiro e o último dia. Na semanal, `null`: a data de início é escolhida na confirmação. */
            periodo: {
                vigenteDesde: string | null;
                vigenteAte: string | null;
            };
            resumo: {
                /** @description As linhas preenchidas da aba da escala. */
                linhas: number;
                /** @description As que ficam de fora, em `problemas`. */
                linhasComProblema: number;
                /** @description Os plantões, com as mudanças propostas aplicadas: o de 12 horas conta em cada turno. */
                plantoes: number;
                profissionaisNovos: number;
                profissionaisExistentes: number;
                /** @description Os plantões por setor e turno, por nome. */
                setores: {
                    /** @description O setor; `null` no setor que a confirmação cria. */
                    id: number | null;
                    nome: string;
                    plantoes: number;
                    /** @description Os plantões por turno, na ordem dos turnos. */
                    turnos: {
                        /** @description O turno; `null` no turno que a confirmação cria. */
                        id: number | null;
                        nome: string;
                        plantoes: number;
                    }[];
                }[];
            };
            /** @description Só para o Super Admin; na prévia do Gestor, as listas vêm vazias. */
            propostas: {
                turnos: components["schemas"]["PropostaDeTurno"][];
                setoresNovos: components["schemas"]["PropostaDeSetor"][];
                setoresAusentes: components["schemas"]["SetorForaDaPlanilha"][];
            };
            profissionais: {
                novos: {
                    /** @description O profissional que já existe; `null` no novo. */
                    id: number | null;
                    nome: string;
                    funcao: string | null;
                    registro: string | null;
                }[];
                existentes: {
                    /** @description O profissional que já existe; `null` no novo. */
                    id: number | null;
                    nome: string;
                    funcao: string | null;
                    registro: string | null;
                }[];
            };
            problemas: components["schemas"]["ProblemaDaLinha"][];
            avisos: components["schemas"]["AvisoDaEscala"][];
        };
        /** @description Um problema que deixa a linha de fora. */
        ProblemaDaLinha: {
            /**
             * @description O número da linha na planilha; o cabeçalho é a 1.
             * @example 12
             */
            linha: number;
            /** @example Sem o profissional. */
            mensagem: string;
        };
        /** @description Um setor da planilha que o sistema não tem. */
        PropostaDeSetor: {
            /**
             * @description Identifica a proposta na confirmação.
             * @example utiadulto
             */
            chave: string;
            /**
             * @description O nome como está na planilha.
             * @example UTI Adulto
             */
            nome: string;
            /** @description A unidade da aba Setores, se houver. */
            unidade: string | null;
            /** @description A descrição da aba Setores, que vai para o setor criado. */
            descricao: string | null;
            /** @description As linhas da planilha com este setor. */
            linhas: number;
            /** @description Juntar ao setor do sistema com o nome da unidade da aba Setores, se houver; senão, criar o setor, desativado. */
            sugestao: {
                /** @enum {string} */
                acao: "CRIAR" | "JUNTAR";
                /** @description O setor a que juntar; `null` ao criar. */
                setorId: number | null;
                /** @description O nome desse setor; `null` ao criar. */
                nome: string | null;
            };
        };
        /** @description Ajustar o horário de um turno ou criar um turno. Aplicada por padrão; o turno novo aparece na pesquisa. */
        PropostaDeTurno: {
            /**
             * @description Identifica a proposta na confirmação.
             * @example turno-1
             */
            chave: string;
            /**
             * @description `AJUSTAR`: o turno existe com outro horário. `CRIAR`: o turno não existe no sistema.
             * @enum {string}
             */
            tipo: "AJUSTAR" | "CRIAR";
            /** @description O turno ajustado; `null` no turno novo. */
            turnoId: number | null;
            /** @description O nome do turno: o do sistema, ou o da planilha no turno novo. */
            nome: string;
            /** @description O horário de hoje no sistema; `null` no turno novo. */
            sistema: {
                /**
                 * @description HH:mm.
                 * @example 07:00
                 */
                inicio: string;
                /**
                 * @description HH:mm; menor que o início quando passa da meia-noite.
                 * @example 13:00
                 */
                fim: string;
            } | null;
            /** @description O horário que mais aparece nas linhas do turno na planilha. */
            planilha: {
                /**
                 * @description HH:mm.
                 * @example 07:00
                 */
                inicio: string;
                /**
                 * @description HH:mm; menor que o início quando passa da meia-noite.
                 * @example 13:00
                 */
                fim: string;
            };
            /** @description As linhas da planilha com este horário. */
            linhas: number;
        };
        /** @description Onde o hospital está melhor e onde está pior. */
        Ranking: {
            /** @description Até 3 pontos, do mais bem avaliado para baixo. */
            melhores: components["schemas"]["ItemRanking"][];
            /** @description Até 3 pontos, do pior para cima, entre os que não estão em `melhores`: com poucos pontos avaliados, a lista fica curta ou vazia. */
            piores: components["schemas"]["ItemRanking"][];
        };
        /** @description A avaliação gravada, com a classificação pelo que ela tem até aqui. */
        RespostaCriada: {
            id: number;
            classificacao: components["schemas"]["Classificacao"];
            /** @description A avaliação tem a nota de 0 a 10: as respostas não mudam mais, e falta só o complemento. A API sempre o manda; é opcional no contrato só para não quebrar quem já usava a resposta. */
            concluida?: boolean;
            /** @description O token da avaliação, no cabeçalho `X-Complemento-Token`: grava as próximas respostas, a nota de 0 a 10 e, depois dela, o comentário e o telefone, uma vez só. Um reenvio com a mesma chave recebe outro, que substitui este. */
            tokenComplemento: string;
            /**
             * Format: date-time
             * @description Até quando o token vale: 30 minutos depois da última gravação.
             */
            expiraEm: string;
        };
        /** @description A avaliação gravada num dos setores do envio geral, com a classificação pelas notas daquele setor. */
        RespostaCriadaDoSetor: {
            /** @description O setor desta avaliação, como veio no envio. */
            slug: string;
            id: number;
            classificacao: components["schemas"]["Classificacao"];
            /** @description A avaliação tem a nota de 0 a 10: as respostas não mudam mais, e falta só o complemento. A API sempre o manda; é opcional no contrato só para não quebrar quem já usava a resposta. */
            concluida?: boolean;
            /** @description O token da avaliação, no cabeçalho `X-Complemento-Token`: grava as próximas respostas, a nota de 0 a 10 e, depois dela, o comentário e o telefone, uma vez só. Um reenvio com a mesma chave recebe outro, que substitui este. */
            tokenComplemento: string;
            /**
             * Format: date-time
             * @description Até quando o token vale: 30 minutos depois da última gravação.
             */
            expiraEm: string;
        };
        /**
         * @description A resposta de uma pergunta, gravada na hora, com as mesmas regras de valor do envio.
         * @example {
         *       "valorNumero": 2,
         *       "motivo": "Esperei muito para ser chamado."
         *     }
         */
        RespostaDaPergunta: {
            /**
             * @description Na escala de 1 a 5: a nota, inteira, de 1 a 5.
             * @example 4
             */
            valorNumero?: number;
            /** @description No sim ou não, `SIM` ou `NAO`; na múltipla escolha, uma das opções, como veio na pesquisa; no texto livre, a resposta, não vazia e dentro do `textoLimiteCaracteres` (os espaços das pontas saem). A API recusa o texto com mais de 1000 caracteres. */
            valorTexto?: string;
            /**
             * @description Só na escala de 1 a 5, com a nota até o `motivo.ateNota` da pergunta: o que não foi bom, não vazio e dentro do `textoLimiteCaracteres` (os espaços das pontas saem). Opcional: a pessoa pode pular. A API recusa o motivo na nota acima de 4 e o com mais de 1000 caracteres.
             * @example Esperei muito para ser chamado.
             */
            motivo?: string;
        };
        /** @description Uma avaliação inteira: o resumo, as perguntas, o comentário, o pedido de retorno e quem estava no plantão. */
        RespostaDetalhe: {
            id: number;
            setorId: number;
            /** @description O nome do setor, também se ele estiver desativado. */
            setor: string;
            canal: components["schemas"]["Canal"];
            /**
             * Format: date
             * @description O dia do atendimento, em AAAA-MM-DD.
             */
            dataAtendimento: string;
            /** @description O nome do turno do atendimento. */
            turno: string;
            /**
             * @description A nota de 0 a 10; `null` na avaliação que parou antes dela.
             * @example 9
             */
            nps: number | null;
            classificacao: components["schemas"]["Classificacao"];
            /**
             * Format: date-time
             * @description O instante da primeira resposta da avaliação, em UTC: desde o ticket 30, cada resposta é gravada na hora, e a avaliação nasce na primeira.
             */
            enviadoEm: string;
            /** @description A pessoa chegou à nota de 0 a 10. `false` na avaliação interrompida, que tem só as respostas dadas até ali. A API sempre o manda; é opcional no contrato só para não quebrar quem já usava a lista. */
            concluida?: boolean;
            /** @description O paciente deixou um comentário. */
            temComentario: boolean;
            /** @description O paciente contou o motivo de pelo menos uma nota ruim de 1 a 5. A API sempre o manda; é opcional no contrato só para não quebrar quem já usava a lista. */
            temMotivo?: boolean;
            /** @description O paciente deixou o telefone para o hospital ligar. */
            pediuRetorno: boolean;
            /** @description As perguntas, na ordem em que o paciente as viu. */
            itens: components["schemas"]["ItemResposta"][];
            /** @description O comentário, se houver. */
            comentario: {
                tipo: components["schemas"]["TipoComentario"];
                texto: string;
            } | null;
            /** @description O pedido de retorno, se o paciente deixou o telefone; o número vem mascarado. */
            contato: {
                /** @description O ID do pedido de retorno, o de `/contatos/{id}`. */
                id: number;
                /**
                 * @description Os 4 últimos dígitos depois de `••••`, montados sem decifrar o número. O número completo só sai em `POST /contatos/{id}/revelar-telefone`.
                 * @example •••• 0042
                 */
                telefoneMascarado: string;
                status: components["schemas"]["StatusRetorno"];
            } | null;
            equipe?: components["schemas"]["EquipeDoPlantao"];
        };
        /** @description Uma avaliação na lista de respostas. */
        RespostaResumo: {
            id: number;
            setorId: number;
            /** @description O nome do setor, também se ele estiver desativado. */
            setor: string;
            canal: components["schemas"]["Canal"];
            /**
             * Format: date
             * @description O dia do atendimento, em AAAA-MM-DD.
             */
            dataAtendimento: string;
            /** @description O nome do turno do atendimento. */
            turno: string;
            /**
             * @description A nota de 0 a 10; `null` na avaliação que parou antes dela.
             * @example 9
             */
            nps: number | null;
            classificacao: components["schemas"]["Classificacao"];
            /**
             * Format: date-time
             * @description O instante da primeira resposta da avaliação, em UTC: desde o ticket 30, cada resposta é gravada na hora, e a avaliação nasce na primeira.
             */
            enviadoEm: string;
            /** @description A pessoa chegou à nota de 0 a 10. `false` na avaliação interrompida, que tem só as respostas dadas até ali. A API sempre o manda; é opcional no contrato só para não quebrar quem já usava a lista. */
            concluida?: boolean;
            /** @description O paciente deixou um comentário. */
            temComentario: boolean;
            /** @description O paciente contou o motivo de pelo menos uma nota ruim de 1 a 5. A API sempre o manda; é opcional no contrato só para não quebrar quem já usava a lista. */
            temMotivo?: boolean;
            /** @description O paciente deixou o telefone para o hospital ligar. */
            pediuRetorno: boolean;
        };
        /**
         * @description Como terminou a tentativa: a pessoa atendeu, não atendeu, caiu na caixa postal ou o número era de outra pessoa (ou não existe).
         * @enum {string}
         */
        ResultadoDaLigacao: "ATENDEU" | "NAO_ATENDEU" | "CAIXA_POSTAL" | "NUMERO_ERRADO";
        /** @description Os números principais da pesquisa no período e nos filtros pedidos. */
        Resumo: {
            /**
             * @description % de promotores (9 e 10) menos % de detratores (0 a 6), arredondado, de -100 a 100, só com as avaliações que chegaram à nota de 0 a 10; `null` sem nenhuma.
             * @example 42
             */
            nps: number | null;
            /** @description Avaliações que chegaram à nota de 0 a 10 no período: as que entram no NPS. As que pararam antes são `avaliacoes` menos `total`. */
            total: number;
            /** @description Todas as avaliações no período, concluídas ou interrompidas antes da nota de 0 a 10. A API sempre o manda; é opcional no contrato só para não quebrar quem já usava o resumo. */
            avaliacoes?: number;
            /** @description Avaliações com NPS 9 ou 10. */
            promotores: number;
            /** @description Avaliações com NPS 7 ou 8. */
            neutros: number;
            /** @description Avaliações com NPS de 0 a 6. */
            detratores: number;
            /** @description Avaliações com classificação baixa ou baixíssima, concluídas ou não: a pior entre o NPS, se houver, e as notas de 1 a 5, com os limites das configurações de quando cada avaliação nasceu. */
            notasBaixas: number;
            /** @description Avaliações com classificação baixíssima, concluídas ou não. */
            baixissimas: number;
            /**
             * @description Média das notas de 1 a 5 de todas as perguntas de escala respondidas, também nas avaliações que pararam antes da nota de 0 a 10, com uma casa decimal; `null` sem nenhuma nota.
             * @example 4.3
             */
            mediaEscala: number | null;
        };
        /** @description Estado da API e das dependências dela. */
        Saude: {
            /**
             * @description Estado geral da API.
             * @enum {string}
             */
            status: "ok" | "indisponivel";
            /**
             * @description Estado da conexão com o PostgreSQL.
             * @enum {string}
             */
            banco: "ok" | "indisponivel";
        };
        /** @description Quem está logado, o que o perfil permite e quais setores enxerga. */
        Sessao: {
            usuario: {
                id: number;
                nome: string;
                email: string;
                perfil: components["schemas"]["Perfil"];
                /** @description Ainda com a senha provisória: o painel só abre depois da troca, em `PATCH /auth/senha`. */
                trocarSenha: boolean;
            };
            permissoes: components["schemas"]["Permissao"][];
            /** @description Setores que a pessoa enxerga, em ordem alfabética. Vazio quando enxerga todos. */
            setores: {
                id: number;
                nome: string;
            }[];
            /** @description Enxerga todos os setores (Super Admin e Ouvidoria). */
            todosSetores: boolean;
        };
        /** @description Unidade do hospital com pesquisa própria. */
        Setor: {
            id: number;
            nome: string;
            /** @description Forma os links `/s/<slug>` e `/totem/<slug>` e o QR Code. */
            slug: string;
            descricao: string | null;
            /** @description Setor inativo sai da pesquisa pública, mas o histórico dele continua nos indicadores. */
            ativo: boolean;
        };
        /** @description Um setor que a ação envolve, com o nome de hoje. */
        SetorDaAcao: {
            id: number;
            nome: string;
        };
        /** @description Um setor que a pessoa pode escolher na pesquisa geral, com as perguntas dele. */
        SetorDaPesquisa: {
            nome: string;
            /** @description O endereço do setor, que identifica o setor no envio. */
            slug: string;
            /** @description O que o setor atende, para a pessoa reconhecer por onde passou; `null` quando não há. */
            descricao: string | null;
            /** @description Só as ativas, na ordem da pesquisa do setor. Pode ser vazia. */
            perguntas: components["schemas"]["PerguntaPublica"][];
            sugestoesDoComentario?: components["schemas"]["SugestoesDoComentario"];
        };
        /** @description Um setor ativo do sistema que não aparece na planilha. Dá para desativá-lo; o padrão é manter. */
        SetorForaDaPlanilha: {
            setorId: number;
            nome: string;
        };
        /**
         * @description `RASCUNHO`: só a prévia, que não vale para nada. `CONFIRMADA`: gravada, com os plantões.
         * @enum {string}
         */
        StatusEscala: "RASCUNHO" | "CONFIRMADA";
        /**
         * @description Onde está o retorno ao paciente. `NOVO`: na fila, sem ninguém ter ligado. `EM_ATENDIMENTO`: alguém assumiu e está tentando o contato. `PENDENTE`: já teve ligação e foi devolvido para a fila. `RESOLVIDO`: encerrado, só para consulta.
         * @enum {string}
         */
        StatusRetorno: "NOVO" | "PENDENTE" | "EM_ATENDIMENTO" | "RESOLVIDO";
        /** @description As frases prontas do comentário no fim da pesquisa, uma lista para cada tipo de comentário (elogio, reclamação, sugestão e outro). São as mesmas em todos os setores, como a nota de 0 a 10. A frase escolhida vai para a caixa de texto, onde a pessoa pode mudá-la: o comentário continua texto livre. Nas pesquisas públicas, vêm no setor; o campo é opcional lá só para não quebrar quem já usava a pesquisa, e a API sempre o manda. */
        SugestoesDoComentario: {
            /**
             * @description As frases prontas deste tipo de comentário, na ordem em que a pesquisa as mostra. Vazia: sem sugestões.
             * @example [
             *       "A equipe foi muito atenciosa",
             *       "O atendimento foi rápido"
             *     ]
             */
            ELOGIO: string[];
            /**
             * @description As frases prontas deste tipo de comentário, na ordem em que a pesquisa as mostra. Vazia: sem sugestões.
             * @example [
             *       "Esperei muito tempo",
             *       "Faltou informação sobre o atendimento"
             *     ]
             */
            RECLAMACAO: string[];
            /**
             * @description As frases prontas deste tipo de comentário, na ordem em que a pesquisa as mostra. Vazia: sem sugestões.
             * @example [
             *       "Avisar quanto tempo falta para ser chamado"
             *     ]
             */
            SUGESTAO: string[];
            /**
             * @description As frases prontas deste tipo de comentário, na ordem em que a pesquisa as mostra. Vazia: sem sugestões.
             * @example []
             */
            OUTRO: string[];
        };
        /** @description Uma TV do hospital, com o seu link. */
        TelaTv: {
            id: number;
            /** @description Onde a tela fica. Aparece no topo da TV. */
            nome: string;
            /** @description A tela desativada não abre mais: o link dela recebe 401 até a tela ser ativada de novo. */
            ativa: boolean;
            /**
             * Format: date-time
             * @description A última vez que a TV abriu os indicadores, em UTC, gravada no máximo a cada 5 minutos; `null` se a tela nunca foi aberta.
             */
            ultimoAcessoEm: string | null;
            /**
             * Format: date-time
             * @description Até quando vale o código de ativação que ainda pode ser usado, em UTC; `null` sem código pendente (nunca gerado, já usado, vencido, trocado ou com a tela desativada). O código em si só aparece na resposta que o cria.
             */
            codigoExpiraEm: string | null;
        };
        /** @description A tela no ar, com o token que a TV passa a usar. */
        TelaTvAtivada: {
            /**
             * @description O token novo da tela, só desta TV: ela o guarda e o manda no `X-Tv-Token`, como o do link. O token anterior da tela deixa de valer na hora.
             * @example Qm3v8Yd0hT2rN6kLp1sWc9zXa4bE7fGj5uI0oR2yT8w
             */
            token: string;
        };
        /** @enum {string} */
        TipoComentario: "ELOGIO" | "RECLAMACAO" | "SUGESTAO" | "OUTRO";
        /**
         * @description O registro da ação. A nova ordem das perguntas e as sugestões do comentário são sobre o `setor`; a revelação do telefone e o atendimento de um pedido de retorno, sobre a `resposta` do pedido.
         * @enum {string}
         */
        TipoDoAlvo: "usuario" | "pergunta" | "setor" | "categoria" | "turno" | "tela_de_tv" | "resposta";
        /**
         * @description `SEMANAL`: a planilha tem o dia da semana, e a semana se repete a partir da data de início. `DATAS`: a planilha tem a data de cada plantão, e a escala vale do primeiro ao último dia dela.
         * @enum {string}
         */
        TipoEscala: "SEMANAL" | "DATAS";
        /**
         * @description Escala de 1 a 5 (com os rostinhos), sim ou não, múltipla escolha ou texto livre. Uma pergunta que já tem respostas não muda de tipo.
         * @enum {string}
         */
        TipoPergunta: "ESCALA_1_5" | "SIM_NAO" | "MULTIPLA_ESCOLHA" | "TEXTO";
        /** @description Período do dia. O paciente escolhe o turno na pesquisa, e o totem usa o do horário atual. Turnos não são desativados nem apagados. */
        Turno: {
            id: number;
            nome: string;
            /**
             * @description Início, em HH:mm.
             * @example 19:00
             */
            horaInicio: string;
            /**
             * @description Fim, em HH:mm. Menor que o início quando o turno passa da meia-noite.
             * @example 07:00
             */
            horaFim: string;
            /** @description Posição na lista. O turno novo entra no fim. */
            ordem: number;
        };
        /** @description Conta do painel. */
        Usuario: {
            id: number;
            nome: string;
            /** @description Em minúsculas. É o login da pessoa e não muda. */
            email: string;
            perfil: components["schemas"]["Perfil"];
            /** @description A conta inativa não entra no painel, e as sessões dela caem. */
            ativo: boolean;
            /** @description A pessoa ainda não criou a própria senha: tem um convite ou está com a senha provisória, e a troca é obrigatória no próximo acesso. */
            trocarSenha: boolean;
            /** @description O convite que a pessoa ainda não aceitou; `null` se não há nenhum. Com `trocarSenha: true` e sem convite, a conta está com a senha provisória, ou o convite foi apagado quando ela foi desativada. */
            convite: {
                /**
                 * @description `PENDENTE` ainda vale; `VENCIDO` passou do prazo; `BLOQUEADO` levou códigos errados demais. Nos dois últimos, só outro convite serve.
                 * @enum {string}
                 */
                situacao: "PENDENTE" | "VENCIDO" | "BLOQUEADO";
                /**
                 * Format: date-time
                 * @description Até quando o convite vale, em UTC.
                 */
                expiraEm: string;
            } | null;
            /** @description Setores ligados à pessoa, em ordem de ID. Limitam o que o Gestor e o Visualizador enxergam; o Super Admin e a Ouvidoria enxergam todos. */
            setorIds: number[];
            /**
             * Format: date-time
             * @description O último login, em UTC; `null` se a pessoa nunca entrou.
             */
            ultimoLoginEm: string | null;
        };
        /** @description O valor de um campo antes ou depois da ação: texto, número, sim ou não, uma lista de textos (as opções, as sugestões, os setores ou a ordem das perguntas) ou `null`, quando o campo não tinha valor. */
        ValorDaMudanca: string | number | boolean | string[] | null;
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export type operations = Record<string, never>;
