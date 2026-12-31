# +VENDAS — mapa de consolidação
Base: main. Revisão inicial por comparação de referências; não equivale a testes de execução.

## Comparações com main
| Branch | Estado | Decisão proposta |
| --- | --- | --- |
| product/visual-control-center | 15 commits à frente, 0 atrás | Integrar após revisão dos tokens, login, homepage e definições; substituir a paleta azul/roxa pela identidade preta, laranja e branca. |
| feature/workspace-settings-control-center | 5 à frente, 130 atrás | Reaproveitar funcionalidades necessárias de definições; não fazer merge integral. |
| integration/launch-consolidation | 17 à frente, 130 atrás | Comparar alterações de projectos, propostas e despesas; transportar apenas diferenças ainda necessárias. |
| integration/project-profitability-after-contract-handoff | 4 à frente, 129 atrás | Verificar sobreposição com despesas e projectos em main antes de integrar. |
| product/saas-software-polish | 0 à frente, 1 atrás | Manter main como base; sem diferenças próprias na comparação. |

## Módulos em main
- Preservar CRM, propostas, projectos, relatórios, marketing, portal do cliente e dados existentes.
- Preservar autenticação e encaminhamento por função; validar os fluxos reais antes de lançamento.
- Corrigir a fragmentação visual: folhas globais e camadas de marca com cores fixas. O editor visual da branch dedicada usa armazenamento local do navegador, não configuração partilhada da organização.
- Integrar tokens visuais comuns a todas as rotas, incluindo CRM, formulários e login; eliminar conflitos de precedência sem apagar funcionalidades.
- Validar a página inicial e a navegação de software, o login dividido e o indicador de processamento com movimento reduzido.
- Não eliminar branches nem alterar dados ou migrações de produção sem validação.
- Pagamentos manuais e período experimental: confirmar estado das implementações existentes antes de criar fluxos duplicados.

## Critérios de aceitação
1. Compilação e verificação de tipos.
2. Alterações de cores visíveis em todas as rotas e persistência claramente identificada.
3. Navegação, login, CRM, propostas, projectos e portal testados com contas de teste.
4. Deploy de pré-visualização validado antes de promover produção.
5. Registar diferenças restantes e estado de cada branch antes de qualquer remoção.
