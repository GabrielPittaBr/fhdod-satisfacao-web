import { useQuery } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { Bloco, Consulta, Pagina } from '@/components/layout/Pagina'
import { buscarConfiguracoes } from '../api'
import { FormularioDasNotas } from '../components/FormularioDasNotas'
import { FormularioDosTextos } from '../components/FormularioDosTextos'
import { FormularioDoTotem } from '../components/FormularioDoTotem'
import { AvisoDeCuidado } from '../components/partes'

/** A seção que a API ainda não manda: a tela não inventa números para ela. */
const semASecao = (secao: ReactNode) =>
  secao ?? <p className="text-sm text-muted-foreground">Estas configurações ainda não estão disponíveis.</p>

/**
 * /painel/configuracoes: o que vale para o hospital inteiro, uma seção por assunto, cada uma com o seu "Salvar".
 * As seções vêm de uma leitura só: carregam juntas e, se ela falhar, a página mostra um aviso só.
 */
export default function ConfiguracoesPage() {
  const configuracoes = useQuery({ queryKey: ['configuracoes'], queryFn: buscarConfiguracoes })

  return (
    <Pagina
      titulo="Configurações"
      descricao="O que vale para o hospital inteiro, em todos os setores e aparelhos."
    >
      <Consulta consulta={configuracoes} altura="h-96">
        {({ totem, notas, textos }) => (
          <div className="grid gap-5">
            <Bloco
              titulo="Totem"
              descricao="Os tempos são os mesmos em todos os aparelhos, no totem de um setor e no geral."
            >
              <FormularioDoTotem totem={totem} />
            </Bloco>

            <Bloco
              titulo="Notas"
              descricao="Quais notas contam como baixas e quando a pesquisa pergunta o que não foi bom."
            >
              <AvisoDeCuidado>
                Estes números decidem quais avaliações aparecem como nota baixa nos indicadores e em
                Respostas, e mudam a leitura dos resultados daqui para a frente. Na dúvida, deixe como está.
              </AvisoDeCuidado>
              {semASecao(notas && <FormularioDasNotas notas={notas} />)}
            </Bloco>

            <Bloco titulo="Textos" descricao="Quanto o paciente pode escrever na pesquisa.">
              <AvisoDeCuidado>
                Um tamanho menor corta o que os pacientes conseguem contar; um maior deixa os textos mais
                longos de ler. Na dúvida, deixe como está.
              </AvisoDeCuidado>
              {semASecao(textos && <FormularioDosTextos textos={textos} />)}
            </Bloco>
          </div>
        )}
      </Consulta>
    </Pagina>
  )
}
