import { useQuery } from '@tanstack/react-query'
import { Bloco, Consulta, Pagina } from '@/components/layout/Pagina'
import { buscarConfiguracoes } from '../api'
import { FormularioDoTotem } from '../components/FormularioDoTotem'

/** /painel/configuracoes: o que vale para o hospital inteiro, uma seção por assunto, cada uma com o seu "Salvar". */
export default function ConfiguracoesPage() {
  const configuracoes = useQuery({ queryKey: ['configuracoes'], queryFn: buscarConfiguracoes })

  return (
    <Pagina
      titulo="Configurações"
      descricao="O que vale para o hospital inteiro, em todos os setores e aparelhos."
    >
      <Bloco
        titulo="Totem"
        descricao="Os tempos são os mesmos em todos os aparelhos, no totem de um setor e no geral."
      >
        <Consulta consulta={configuracoes} altura="h-96">
          {({ totem }) => <FormularioDoTotem totem={totem} />}
        </Consulta>
      </Bloco>
    </Pagina>
  )
}
