import { useQuery } from '@tanstack/react-query'
import { Mail } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router'
import { Bloco, Pagina } from '@/components/layout/Pagina'
import { barraDoCelular, gruposDoMenu } from '@/components/layout/menu'
import type { AssuntoDaAjuda } from '@/features/dashboard/ajuda'
import { useAjudaDosIndicadores } from '@/features/dashboard/hooks/useAjudaDosIndicadores'
import { buscarLimitesDaPesquisa } from '@/features/perguntas/api'
import { numero } from '@/lib/format'
import { linkDaTv, linkParaLer } from '@/lib/links'
import { notasDoMotivo } from '@/lib/limites'
import { usePode, useSessao } from '@/stores/sessao'
import { CONTATOS, secoesVisiveis, type IdDaSecao } from '../secoes'

const SEM_PERMISSOES: never[] = []
const classeDoLink = 'font-semibold text-primary underline underline-offset-4 hover:no-underline'

/** Um trecho da ajuda: título curto e o texto, com a largura boa para ler. */
function Topico({ titulo, children }: { titulo?: string; children: ReactNode }) {
  return (
    <div className="grid max-w-[70ch] gap-1.5">
      {titulo && <h3 className="font-semibold">{titulo}</h3>}
      <div className="grid gap-2 text-muted-foreground">{children}</div>
    </div>
  )
}

/** Um assunto dos indicadores, com o mesmo texto do "?" do dashboard (o das notas baixas, com os limites de agora). */
function TopicoDosIndicadores({ assunto }: { assunto: AssuntoDaAjuda }) {
  const { titulo, paragrafos } = useAjudaDosIndicadores()[assunto]
  return (
    <Topico titulo={titulo}>
      {paragrafos.map((paragrafo) => (
        <p key={paragrafo}>{paragrafo}</p>
      ))}
    </Topico>
  )
}

/** Os itens do menu de quem lê, nos mesmos grupos e com os mesmos títulos do menu. */
function SecaoMenu() {
  const permissoes = useSessao((s) => s.sessao?.permissoes ?? SEM_PERMISSOES)
  // a barra do celular de quem lê: com o "Menu" no fim, quando nem tudo cabe nela
  const comMenu = barraDoCelular(permissoes).noMenu.length > 0
  return (
    <div className="grid gap-5">
      <Topico>
        <p>
          {comMenu
            ? 'No computador, o menu fica à esquerda. No celular e no tablet, as páginas mais usadas ficam na barra embaixo da tela, e o menu inteiro abre pelo "Menu", no fim dela, ou pelo botão de menu, no alto.'
            : 'No computador, o menu fica à esquerda. No celular e no tablet, todas as suas páginas ficam na barra embaixo da tela, e o menu também abre pelo botão de menu, no alto.'}{' '}
          O menu mostra só o que o seu perfil pode abrir, em grupos:
        </p>
      </Topico>
      {gruposDoMenu(permissoes).map(({ titulo, itens }) => (
        <div key={titulo ?? 'fim'} className="grid gap-2">
          {titulo && <h3 className="font-semibold">{titulo}</h3>}
          <ul className="grid gap-3">
            {itens.map(({ para, rotulo, descricao, icone: Icone }) => (
              <li key={para} className="flex max-w-[70ch] gap-3">
                <Icone aria-hidden className="mt-0.5 size-5 shrink-0 text-primary" />
                <p className="text-muted-foreground">
                  <Link to={para} className={classeDoLink}>
                    {rotulo}
                  </Link>
                  : {descricao}
                </p>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

function SecaoIndicadores() {
  return (
    <div className="grid gap-5">
      <Topico>
        <p>
          No painel, o NPS aparece sempre com o número de notas de 0 a 10 ao lado: com poucas notas, ele muda
          muito a cada avaliação. O sistema faz todas as contas; o painel só mostra o resultado.
        </p>
        <p>
          Cada resposta da pesquisa é gravada na hora. Quem para no meio deixa as notas de 1 a 5 que deu, e
          elas contam nas médias e nas notas baixas, mesmo sem a nota de 0 a 10. O NPS conta só quem deu essa
          nota. Em{' '}
          <Link to="/painel/respostas" className={classeDoLink}>
            Respostas
          </Link>
          , essas avaliações têm o selo &quot;Parou antes da nota de 0 a 10&quot; e o filtro Situação.
        </p>
      </Topico>
      <TopicoDosIndicadores assunto="nps" />
      <TopicoDosIndicadores assunto="media" />
      <TopicoDosIndicadores assunto="notasBaixas" />
      <Topico>
        <p>
          Os outros números (a evolução, as categorias, a comparação entre os setores e os comentários) têm um
          botão de ajuda ao lado do título, nos{' '}
          <Link to="/painel" className={classeDoLink}>
            Indicadores
          </Link>
          , e o guia &quot;Como ler os indicadores&quot;, no topo da página, reúne todos.
        </p>
      </Topico>
    </div>
  )
}

function SecaoPesquisa() {
  const podeSetores = usePode('setores:gerenciar')
  const podePerguntas = usePode('perguntas:gerenciar')
  const podeConfigurar = usePode('configuracoes:gerenciar')
  // até qual nota perguntar o motivo e o tamanho dos textos, como o paciente os vê; sem eles, o texto fica sem números
  const limites = useQuery({
    queryKey: ['limites-da-pesquisa'],
    queryFn: buscarLimitesDaPesquisa,
    staleTime: 5 * 60_000,
  })
  const motivo = limites.data?.motivoAteNota
  const notasDoLimite = motivo ? notasDoMotivo(motivo) : null
  const notasQueAbremOMotivo = notasDoLimite
    ? `${notasDoLimite.texto} ${notasDoLimite.plural ? 'abrem' : 'abre'}`
    : 'as notas mais baixas abrem'
  const linkSetores = (
    <Link to="/painel/setores" className={classeDoLink}>
      Setores
    </Link>
  )
  const linkPerguntas = (
    <Link to="/painel/perguntas" className={classeDoLink}>
      Perguntas
    </Link>
  )
  return (
    <div className="grid gap-5">
      <Topico>
        <p>
          A pesquisa é anônima, não pede login nem aplicativo e leva menos de 2 minutos. Ela chega ao paciente
          de três jeitos:
        </p>
      </Topico>
      <Topico titulo="O QR Code de cada setor">
        <p>
          Cada setor tem o próprio link (/s/ e o nome do setor) e um QR Code para imprimir, no botão
          &quot;Links e QR Code&quot;. O paciente aponta a câmera do celular e responde as perguntas daquele
          setor.
        </p>
        {podePerguntas && <p>Em {linkPerguntas}, o botão fica no topo, para o setor escolhido.</p>}
        {podeSetores && <p>Em {linkSetores}, ele aparece em cada setor da lista.</p>}
      </Topico>
      <Topico titulo="O link geral (/avaliar)">
        <p>
          A pessoa marca os setores por onde passou e responde só as perguntas deles. Serve para o WhatsApp, o
          site e cartazes fora dos setores.{' '}
          {podeSetores ? (
            <>O link e o QR Code dele ficam no topo de {linkSetores}.</>
          ) : (
            <>O link e o QR Code dele ficam com o Super Admin, em Setores.</>
          )}
        </p>
      </Topico>
      <Topico titulo="O totem">
        <p>
          Um tablet ou totem do hospital, com a tela cheia e sempre acesa. A pesquisa recomeça sozinha para o
          próximo paciente: no fim de cada avaliação e quando alguém vai embora no meio. Nada do paciente
          anterior fica na tela. O link depende do aparelho:
        </p>
        <ul className="grid list-disc gap-1 pl-5">
          <li>
            <strong>Num aparelho para todos os setores</strong>, como o da recepção, abra o &quot;Link do
            totem geral&quot; (/totem): a pessoa escolhe os setores por onde passou.{' '}
            {podeSetores ? (
              <>Ele fica no topo de {linkSetores}.</>
            ) : (
              <>Ele fica com o Super Admin, em Setores.</>
            )}
          </li>
          <li>
            <strong>Num aparelho de um setor só</strong>, abra o &quot;Link do totem&quot; daquele setor
            (/totem/ e o nome do setor), que fica no botão &quot;Links e QR Code&quot;.
          </li>
        </ul>
        <p>
          Não use o /avaliar nem o /s/ e o nome do setor nesses aparelhos. Eles são para o celular do paciente
          e, por isso, não recomeçam sozinhos: as respostas de quem foi embora ficariam na tela.
        </p>
        <p>
          O totem tem dois tempos: quanto o agradecimento fica na tela e quanto o aparelho espera sem ninguém
          tocar até perguntar &quot;Ainda está aí?&quot;. Eles são os mesmos em todos os aparelhos.{' '}
          {podeConfigurar ? (
            <>
              Você os muda em{' '}
              <Link to="/painel/configuracoes" className={classeDoLink}>
                Configurações
              </Link>
              , e cada totem passa a usar os novos quando recomeça.
            </>
          ) : (
            <>Quem os muda é o Super Admin, em Configurações.</>
          )}
        </p>
      </Topico>
      <Topico>
        <p>
          Nas perguntas de rostinhos, {notasQueAbremOMotivo} a pergunta &quot;Quer contar o que não foi
          bom?&quot;, com uma caixa de texto. Escrever é opcional, e a pessoa pode pular. O que ela escreve
          aparece em Respostas, no detalhe da avaliação, abaixo da nota da pergunta.
        </p>
        <p>
          {limites.data
            ? `Cada texto que o paciente escreve, no que não foi bom, no comentário e nas perguntas de resposta escrita, vai até ${numero(limites.data.limiteDeLetras)} letras.`
            : 'Cada texto que o paciente escreve, no que não foi bom, no comentário e nas perguntas de resposta escrita, tem um tamanho máximo.'}{' '}
          {podeConfigurar ? (
            <>
              Até qual nota a pesquisa pergunta e o tamanho dos textos ficam em{' '}
              <Link to="/painel/configuracoes" className={classeDoLink}>
                Configurações
              </Link>
              .
            </>
          ) : (
            <>
              Quem muda até qual nota a pesquisa pergunta e o tamanho dos textos é o Super Admin, em
              Configurações.
            </>
          )}
        </p>
        <p>
          No fim, o paciente pode deixar um comentário e um telefone para o hospital retornar. No totem, o
          telefone só é oferecido quando a avaliação é baixa.
        </p>
        <p>
          Cada resposta é gravada no momento em que o paciente toca, sem ele esperar: se ele parar no meio, as
          respostas que deu já contam. A pesquisa termina com a nota de 0 a 10; depois dela, as respostas não
          mudam mais.
        </p>
      </Topico>
      <Topico titulo="As frases prontas">
        <p>
          Para a pessoa não precisar escrever, a pesquisa pode mostrar frases prontas acima da caixa do motivo
          e da caixa do comentário, como &quot;Esperei muito tempo&quot;. Ela toca numa, e a frase vai para a
          caixa de texto, onde dá para mudar antes de enviar. Sem frases escolhidas, aparece só a caixa.
        </p>
        {podePerguntas ? (
          <p>
            As frases se escolhem em {linkPerguntas}, até 5 em cada lista: as do motivo, em cada pergunta de
            rostinhos, na opção &quot;Sugerir motivos para a nota ruim&quot;; as do comentário, para cada tipo
            (elogio, reclamação, sugestão e outro), no bloco &quot;Comentário no fim da pesquisa&quot;,
            embaixo das perguntas. As do comentário valem para todos os setores, como a nota de 0 a 10, e quem
            as muda é o Super Admin.
          </p>
        ) : (
          <p>Quem cuida das perguntas de cada setor escolhe as frases, em Perguntas.</p>
        )}
      </Topico>
      <Topico titulo="Os setores e as perguntas">
        {podeSetores && (
          <p>
            Em {linkSetores} ficam os setores avaliados: o nome, o endereço da pesquisa e se ela está aberta.
            Setor inativo não recebe respostas, mas o histórico continua nos indicadores.
          </p>
        )}
        {podePerguntas && (
          <p>
            Em {linkPerguntas} ficam as perguntas de cada setor: a ordem, quais estão ativas e a prévia de
            como o paciente vê cada uma no celular. Escolha o setor no topo da página
            {podeSetores ? '.' : '; aparecem só os setores ligados a você.'}
          </p>
        )}
        {podePerguntas && (
          <p>
            Na mesma escolha, &quot;Todos os setores (perguntas gerais)&quot; mostra as perguntas que valem
            para todos: a pesquisa de cada setor as mostra depois das perguntas dele.{' '}
            {podeSetores
              ? 'Elas se criam e se ordenam como as dos setores.'
              : 'Quem as muda é o Super Admin.'}
          </p>
        )}
      </Topico>
    </div>
  )
}

function SecaoRetornos() {
  // o Super Admin também revela e libera pedidos de outras pessoas, como a API decide pelo perfil
  const superAdmin = useSessao((s) => s.sessao?.usuario.perfil === 'SUPER_ADMIN')
  return (
    <div className="grid gap-5">
      <Topico>
        <p>
          Em{' '}
          <Link to="/painel/contatos" className={classeDoLink}>
            Pedidos de retorno
          </Link>{' '}
          estão as pessoas que deixaram o telefone e autorizaram o hospital a ligar, do pedido mais recente
          para o mais antigo, com a nota e o comentário de cada uma. As abas separam os pedidos que esperam na
          fila, os que estão com você, os que estão com alguém da equipe e os encerrados.
        </p>
      </Topico>
      <Topico titulo="Assumir um pedido">
        <p>
          Antes de ligar, toque em &quot;Assumir&quot;. O pedido sai da fila e vai para a aba
          &quot;Comigo&quot;, e as outras pessoas veem que ele está com você. Assim, ninguém liga duas vezes
          para o mesmo paciente.
        </p>
      </Topico>
      <Topico titulo="Ver o telefone">
        <p>
          O telefone aparece mascarado (•••• 0042). No pedido que está com você, &quot;Revelar telefone&quot;
          mostra o número completo depois de uma confirmação, e cada vez que alguém revela um número, isso
          fica registrado no sistema.
          {superAdmin && ' Como Super Admin, você pode revelar o telefone de qualquer pedido.'}
        </p>
      </Topico>
      <Topico titulo="Registrar cada ligação">
        <p>
          Depois de cada tentativa, toque em &quot;Registrar ligação&quot; e diga o que aconteceu: a pessoa
          atendeu, não atendeu, caiu na caixa postal ou o número estava errado. Se ela atendeu, conte como foi
          a conversa. Escreva só o necessário para o atendimento, porque o texto é dado do paciente.
        </p>
        <p>
          &quot;Ver histórico&quot; mostra tudo o que já foi feito no pedido, com o nome, a data e a hora de
          cada passo.
        </p>
      </Topico>
      <Topico titulo="Devolver para a fila">
        <p>
          Se você não vai mais ligar, toque em &quot;Devolver para a fila&quot; e, se quiser, conte o motivo.
          Outra pessoa pode assumir o pedido e vê as ligações que você registrou.
          {superAdmin &&
            ' Quando alguém sai de férias ou deixa o hospital, você devolve os pedidos dessa pessoa com "Liberar".'}
        </p>
      </Topico>
      <Topico titulo="Encerrar">
        <p>
          No fim, toque em &quot;Encerrar&quot;, escolha como terminou e escreva uma mensagem, como
          &quot;Paciente atendido. Explicamos o horário de visitas e ele agradeceu o retorno.&quot;. Ela
          aparece no pedido para todos que podem ver os pedidos de retorno. Para encerrar, é preciso ter
          registrado pelo menos uma ligação e, em &quot;Conversamos com a pessoa&quot;, uma em que ela
          atendeu. O pedido encerrado fica só para consulta.
        </p>
      </Topico>
    </div>
  )
}

function SecaoExportacoes() {
  const podeResumo = usePode('exportacao:resumo')
  const podeDetalhar = usePode('exportacao:detalhada')
  return (
    <div className="grid gap-5">
      <Topico>
        <p>
          Nos{' '}
          <Link to="/painel" className={classeDoLink}>
            Indicadores
          </Link>
          , o botão &quot;Exportar&quot; gera o arquivo com os mesmos filtros da tela: período, data
          considerada, setor, turno e canal.
        </p>
      </Topico>
      {podeResumo && (
        <Topico titulo="Resumo dos indicadores, em Excel ou em PDF">
          <p>
            Quem gerou e quando, os filtros usados, os indicadores, o NPS por setor e as médias por categoria.
            O PDF cabe em poucas páginas A4, para imprimir ou mandar à direção.
          </p>
        </Topico>
      )}
      {podeDetalhar && (
        <Topico titulo="Todas as respostas, em Excel">
          <p>
            As respostas (uma linha por avaliação), os itens (uma linha por pergunta respondida) e os
            comentários, em abas ligadas pelo código da resposta. As avaliações que pararam antes da nota de 0
            a 10 também vão, com a nota vazia e a coluna &quot;Concluída&quot;.
          </p>
        </Topico>
      )}
      <Topico>
        <p>
          O telefone para retorno só vai no arquivo de quem pode ver os pedidos de retorno, e cada exportação
          fica registrada no sistema.
        </p>
      </Topico>
    </div>
  )
}

function SecaoSenha() {
  const gerenciaUsuarios = usePode('usuarios:gerenciar')
  const linkUsuarios = (
    <Link to="/painel/usuarios" className={classeDoLink}>
      Usuários
    </Link>
  )
  return (
    <div className="grid gap-5">
      <Topico titulo="Primeiro acesso">
        <p>
          Quem cria a sua conta manda um link pelo WhatsApp e passa um código de 6 números por outro caminho,
          por ligação ou pessoalmente. Abra o link, digite o código e crie a sua senha: você já entra no
          painel.
        </p>
        <p>
          O convite vale por 3 dias e uma vez só. Se o prazo passar, ou se o código for digitado errado 5
          vezes, peça outro convite a quem criou a sua conta.
        </p>
      </Topico>
      {gerenciaUsuarios && (
        <Topico titulo="Convidar alguém">
          <ol className="grid list-decimal gap-2 pl-5 marker:font-semibold marker:text-foreground">
            <li>
              Em {linkUsuarios}, toque em &quot;Novo usuário&quot;, preencha o nome, o e-mail e o perfil e
              toque em &quot;Criar usuário&quot;.
            </li>
            <li>
              Na janela do convite, toque em &quot;Compartilhar mensagem&quot; e escolha o WhatsApp, o e-mail
              ou outro app. A mensagem leva o link, sem o código.
            </li>
            <li>
              Passe o código por ligação ou pessoalmente. Se não der, mande em outra mensagem. Assim, quem
              receber só o link não entra.
            </li>
          </ol>
          <p>
            O link e o código não aparecem de novo. Se a pessoa perder algum, ou se o convite vencer ou for
            bloqueado, use &quot;Gerar novo convite&quot; na lista: o convite anterior deixa de valer. O selo
            de cada pessoa mostra se o convite está pendente, vencido ou bloqueado.
          </p>
        </Topico>
      )}
      <Topico titulo="Trocar a senha">
        <p>
          Toque no seu nome, no alto da tela, e em &quot;Trocar senha&quot;. Ali o painel pede também a senha
          atual, para ninguém trocar a sua num computador que ficou aberto. A nova senha precisa de pelo menos
          10 caracteres, com letras e números.
        </p>
      </Topico>
      <Topico titulo="Esqueceu a senha?">
        <p>
          Peça a um Super Admin do hospital: em Usuários, &quot;Redefinir senha&quot; cria uma senha
          provisória. Entre com ela, e o painel pede para criar a sua: basta digitar a senha nova duas vezes.
        </p>
        <p>
          Crie a senha logo: a entrada com a senha provisória vale por 30 minutos. Depois disso, o painel
          volta para a tela de entrada, e você entra de novo com a provisória.
        </p>
        {gerenciaUsuarios && (
          <p>
            Você gerencia os usuários: quando alguém esquecer a senha, é em {linkUsuarios} que você cria a
            senha provisória da pessoa.
          </p>
        )}
      </Topico>
    </div>
  )
}

function SecaoEscalas() {
  const ajustaCadastros = usePode('setores:gerenciar', 'turnos:gerenciar')
  const todosSetores = useSessao((s) => s.sessao?.todosSetores ?? false)
  const linkEscalas = (
    <Link to="/painel/escalas" className={classeDoLink}>
      Escalas
    </Link>
  )
  return (
    <div className="grid gap-5">
      <Topico>
        <p>
          A escala diz quem trabalha em cada setor, dia e turno. Com ela no sistema, o detalhe de cada
          avaliação, em{' '}
          <Link to="/painel/respostas" className={classeDoLink}>
            Respostas
          </Link>
          , mostra quem estava no plantão do setor, no dia e no turno do atendimento.
        </p>
      </Topico>
      <Topico titulo="Como importar">
        <ol className="grid list-decimal gap-2 pl-5 marker:font-semibold marker:text-foreground">
          <li>
            Em {linkEscalas}, escolha a planilha de escala (.xlsx) e toque em &quot;Ler a planilha&quot;. Vale
            a planilha como o hospital a mantém, com todos os setores numa só.
          </li>
          <li>
            Confira a prévia: os plantões de cada setor e turno, os profissionais novos e as linhas com
            problema, cada uma com o número dela na planilha e o que corrigir. Nada muda antes de confirmar.
          </li>
          <li>
            Na escala semanal, escolha a partir de que dia ela vale: a semana da planilha se repete a partir
            dali. A escala com datas vale só nos dias dela.
          </li>
          <li>
            Toque em &quot;Confirmar a escala&quot;. As linhas com problema ficam de fora, e o resto é
            gravado: um erro de digitação não trava a escala inteira. Corrija a planilha e importe de novo
            quando quiser.
          </li>
        </ol>
      </Topico>
      <Topico titulo="A planilha">
        <p>
          A importação acha as colunas pelo nome da primeira linha, em qualquer ordem: Dia da semana (ou
          Data), Turno, Início, Término, Setor e Profissional (ou Médico responsável), mais a Função e o
          Registro no conselho, se houver. Quem não tem planilha começa pelo modelo, no botão &quot;Baixar o
          modelo&quot;, com as colunas e as listas dos dias e dos turnos.
        </p>
        <p>
          O plantão de 12 horas, das 7h às 19h, vale para a manhã e para a tarde. O arquivo enviado não fica
          guardado: o sistema grava só o que a escala precisa.
        </p>
      </Topico>
      <Topico titulo="Turnos e setores">
        {ajustaCadastros ? (
          <p>
            Os turnos e os setores do sistema acompanham a planilha. A prévia propõe ajustar o horário de um
            turno ou criar um turno, criar um setor (desativado) ou juntar as linhas dele a um setor que já
            existe, e desativar um setor que não aparece na planilha. Você escolhe o que aplicar, e cada
            mudança fica no registro de ações.
          </p>
        ) : (
          <p>
            Os turnos e os setores são do Super Admin: a sua prévia não propõe mudanças neles.
            {!todosSetores &&
              ' Você importa só as linhas dos seus setores, e as outras ficam de fora, com um aviso.'}
          </p>
        )}
      </Topico>
      <Topico titulo="A avaliação é da equipe, não de um profissional">
        <p>
          A pesquisa é anônima e não pergunta quem atendeu. Por isso a avaliação fica ligada à equipe que
          estava escalada no plantão, e nunca a um profissional sozinho. Na avaliação da noite aparece também
          quem estava na noite anterior, porque o paciente pode ter sido atendido de madrugada.
        </p>
        <p>
          A escala diz quem estava escalado, e não quem veio trabalhar: trocas, folgas e faltas não estão na
          planilha.
        </p>
      </Topico>
      <Topico titulo="Importar de novo">
        <p>
          Cada importação cria outra escala, sem apagar a anterior. Para cada setor e dia, vale a escala
          confirmada mais recente; as avaliações de antes da data de início continuam com a escala da época.
        </p>
      </Topico>
    </div>
  )
}

/**
 * O passo a passo de colocar a TV no ar (ticket 31): o mesmo da janela do código, de "Como colocar na TV", em Telas
 * de TV, e do README. O endereço é o de onde o painel está aberto, como a janela mostra.
 */
function passosDaTv(endereco: string) {
  return [
    <>
      Em{' '}
      <Link to="/painel/tv" className={classeDoLink}>
        Telas de TV
      </Link>
      , toque em &quot;Nova tela&quot; e diga onde a TV fica, como &quot;Recepção principal&quot;. A janela
      mostra o endereço e um código de 6 números, que vale por 1 hora e uma vez só.
    </>,
    <>
      No navegador da TV, abra o endereço{' '}
      <strong translate="no" className="text-foreground">
        {endereco}
      </strong>
      . Se quem vai instalar a TV é outra pessoa (a TI, por exemplo), toque em &quot;Copiar instruções&quot; e
      mande o texto por e-mail ou pelo chat interno: ela não precisa entrar no painel.
    </>,
    <>
      Na TV, digite o código com as teclas de número do controle remoto ou com o teclado que aparece na tela
      (as setas e o OK). No sexto número, a TV entra no ar sozinha, em tela cheia, e guarda o acesso: ao ser
      desligada e ligada, ela volta direto para os números.
    </>,
    <>
      Confira em Telas de TV o &quot;Último acesso&quot; da tela: ele aparece em instantes, sem recarregar, e
      mostra que a TV entrou.
    </>,
  ]
}

function SecaoTv() {
  const podeSetores = usePode('setores:gerenciar')
  const endereco = linkParaLer(linkDaTv())
  return (
    <div className="grid gap-5">
      <Topico titulo="Passo a passo">
        <ol className="grid list-decimal gap-2 pl-5 marker:font-semibold marker:text-foreground">
          {passosDaTv(endereco).map((passo, i) => (
            <li key={i}>{passo}</li>
          ))}
        </ol>
      </Topico>
      <Topico titulo="Quando algo dá errado">
        <ul className="grid list-disc gap-2 pl-5">
          <li>
            <strong className="text-foreground">O código venceu ou não foi aceito:</strong> ele vale 1 hora e
            uma vez só. Em Telas de TV, toque em &quot;Gerar código&quot; e digite o novo. Depois de 10
            códigos errados, a TV espera 15 minutos para aceitar outro.
          </li>
          <li>
            <strong className="text-foreground">A TV voltou a pedir o código:</strong> o navegador dela apagou
            os dados guardados, numa limpeza, numa atualização ou no modo anônimo. Gere outro código e digite
            de novo.
          </li>
          <li>
            <strong className="text-foreground">Trocar a TV por outro aparelho:</strong> gere um código e
            digite no aparelho novo. Cada tela fica numa TV só: a antiga para de mostrar os números em até 30
            segundos. Não precisa excluir a tela.
          </li>
          <li>
            <strong className="text-foreground">O link ou o código foi parar em mãos erradas:</strong> gere um
            código e digite na TV certa. O código anterior deixa de valer na hora, e o acesso de quem estava
            com o link ou com o código antigo para assim que o novo é digitado.
          </li>
          <li>
            <strong className="text-foreground">A TV mostra &quot;Esta tela não está ativa&quot;:</strong> a
            tela foi desativada ou excluída, ou outra TV passou a usá-la com um código novo. Se ela só foi
            desativada, &quot;Ativar de novo&quot; a traz de volta sozinha, sem mexer na TV. Se não, aperte
            &quot;Digitar outro código&quot; na TV e use um código novo.
          </li>
        </ul>
      </Topico>
      <Topico titulo="Pausar ou tirar do ar">
        <p>
          Para tirar a TV do ar por um tempo, toque em &quot;Desativar&quot;: ela volta sozinha quando você
          toca em &quot;Ativar de novo&quot;. &quot;Excluir&quot; tira a tela para sempre, e a exclusão não se
          desfaz.
        </p>
      </Topico>
      <Topico titulo="O QR Code da pesquisa">
        <p>
          Ao lado dos números, a TV mostra o QR Code da pesquisa geral, o mesmo link geral de{' '}
          {podeSetores ? (
            <Link to="/painel/setores" className={classeDoLink}>
              Setores
            </Link>
          ) : (
            'Setores'
          )}
          : quem espera na recepção aponta a câmera do celular, escolhe os setores por onde passou e avalia o
          atendimento. Embaixo do código vai o endereço escrito, para quem preferir digitar.
        </p>
        <p>
          O código usa o endereço pelo qual a TV abriu o sistema. Por isso, abra a TV pelo mesmo endereço que
          o paciente usa no celular: com um endereço interno da rede, o QR Code não abriria no celular.
        </p>
      </Topico>
      <Topico titulo="Dicas">
        <ul className="grid list-disc gap-2 pl-5">
          <li>
            O mais simples é um computador pequeno ou uma TV box ligada à TV, com o Chrome em modo quiosque
            abrindo <span translate="no">{endereco}</span> ao ligar (chrome --kiosk e o endereço) e o descanso
            de tela desligado. Digite o código uma vez: o navegador guarda o acesso, e a TV volta sozinha a
            cada manhã.
          </li>
          <li>
            A tela da TV abre também no navegador das Smart TVs mais antigas, desde as de 2018. Se uma TV não
            abrir, use um computador pequeno ou uma TV box.
          </li>
          <li>
            Prefere o link? Ele aparece uma vez só, na janela da tela nova, em &quot;Prefere o link?&quot;,
            para abrir direto num computador ligado à TV. Use o link ou o código: depois que o código for
            digitado, o link deixa de abrir.
          </li>
          <li>
            A TV troca de visão a cada 15 segundos e busca os números a cada 30, sem ninguém tocar. Sem
            internet, ela mantém os últimos números e avisa no rodapé.
          </li>
        </ul>
      </Topico>
    </div>
  )
}

function SecaoRegistro() {
  return (
    <div className="grid gap-5">
      <Topico titulo="O que fica registrado">
        <p>
          Em{' '}
          <Link to="/painel/auditoria" className={classeDoLink}>
            Registro de ações
          </Link>{' '}
          fica quem fez o quê no painel e quando, no horário de Brasília: as entradas no painel, as trocas de
          senha e os convites, as mudanças nas perguntas, nos usuários, nos setores, nas categorias, nos
          turnos, nas telas de TV e nas configurações, as escalas enviadas e confirmadas, as exportações, cada
          vez que alguém revelou um telefone e cada passo do atendimento dos pedidos de retorno.
        </p>
        <p>
          Nas mudanças, &quot;O que mudou&quot; mostra o antes e o depois de cada campo; nas criações, o que
          foi criado. As exportações mostram os filtros usados e se o arquivo levou os telefones completos. O
          registro nunca guarda senhas, o link e o código dos convites, telefones, o que o paciente escreveu
          nem o que foi conversado com ele.
        </p>
      </Topico>
      <Topico titulo="Quem vê o quê">
        <p>
          O Super Admin vê todas as ações, com o IP de quem fez. O Gestor de setor vê as ações das pessoas
          ligadas aos seus setores, as dele também, desde que a ação não envolva outro setor, e sem o IP: as
          ações do Super Admin e da Ouvidoria não aparecem para ele.
        </p>
        <p>
          Os filtros (o período, quem fez, a ação e o setor) ficam no endereço da página: o link leva a mesma
          busca para outra pessoa com acesso ao registro.
        </p>
      </Topico>
    </div>
  )
}

function SecaoContato() {
  return (
    <div className="grid gap-4">
      <Topico>
        <p>
          Dúvidas, problemas ou ideias para o sistema: fale com quem o desenvolveu. Para acesso, senha ou
          setores, fale primeiro com o Super Admin do hospital.
        </p>
      </Topico>
      <ul className="grid gap-2">
        {CONTATOS.map(({ nome, email }) => (
          <li key={email} className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <Mail aria-hidden className="size-5 shrink-0 text-primary" />
            <span className="font-medium">{nome}</span>
            <a href={`mailto:${email}`} className={`${classeDoLink} break-all`}>
              {email}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

const CONTEUDO: Record<IdDaSecao, () => ReactNode> = {
  menu: SecaoMenu,
  indicadores: SecaoIndicadores,
  pesquisa: SecaoPesquisa,
  retornos: SecaoRetornos,
  exportacoes: SecaoExportacoes,
  senha: SecaoSenha,
  escalas: SecaoEscalas,
  tv: SecaoTv,
  registro: SecaoRegistro,
  contato: SecaoContato,
}

/**
 * /painel/ajuda: a ajuda do painel, para todos os perfis, com só os assuntos que a pessoa pode usar. Um link
 * com âncora (/painel/ajuda#tv, de Telas de TV) abre direto na seção.
 */
export default function AjudaPage() {
  const permissoes = useSessao((s) => s.sessao?.permissoes ?? SEM_PERMISSOES)
  const secoes = secoesVisiveis(permissoes)
  const { hash } = useLocation()

  useEffect(() => {
    if (hash) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView()
  }, [hash])

  return (
    <Pagina
      titulo="Ajuda"
      descricao="Como usar o painel, o que significa cada número e com quem falar. Aqui aparecem só os assuntos do seu perfil."
    >
      <div className="@container">
        <div className="grid gap-5 @4xl:grid-cols-[13rem_minmax(0,1fr)] @4xl:items-start">
          <nav
            aria-label="Assuntos da ajuda"
            className="rounded-lg border bg-card p-4 @4xl:sticky @4xl:top-20"
          >
            <p className="text-sm font-semibold">Nesta página</p>
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm @4xl:grid @4xl:gap-1.5">
              {secoes.map((secao) => (
                <li key={secao.id}>
                  <a
                    href={`#${secao.id}`}
                    className="font-medium text-primary underline-offset-4 hover:underline"
                  >
                    {secao.titulo}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="grid min-w-0 gap-5">
            {secoes.map((secao) => {
              const Conteudo = CONTEUDO[secao.id as IdDaSecao]
              return (
                <div key={secao.id} id={secao.id} className="scroll-mt-20">
                  <Bloco titulo={secao.titulo}>
                    <Conteudo />
                  </Bloco>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </Pagina>
  )
}
