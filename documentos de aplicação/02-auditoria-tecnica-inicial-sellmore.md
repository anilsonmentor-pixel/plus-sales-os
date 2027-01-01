# Sellmore — Auditoria técnica inicial para aplicação do modelo SaaS

**Data:** 1 de Janeiro de 2027  
**Ambiente:** Supabase do projecto `plus-sales-os` (`ekrzhenabbryggnwvuix`)  
**Tipo de análise:** leitura de metadados, esquema e avisos do Supabase; leitura do código no GitHub.  
**Alterações efectuadas nesta auditoria:** nenhuma alteração de schema, dados, políticas ou permissões.

## 1. Resultado executivo

A Sellmore já tem uma base de produto multi-organização e uma quantidade significativa de módulos. O trabalho não deve começar por recriar o CRM ou criar mais páginas; deve começar por provar segurança, coerência de permissões e o fluxo operacional completo.

### Inventário de base de dados

- 46 tabelas no schema `public`.
- RLS activado nas 46 tabelas verificadas.
- Existem tabelas para organizações/membros, contactos, empresas, oportunidades, tarefas, propostas, projectos, entregáveis, pagamentos, despesas, marketing, conversas, automações, API keys, webhooks, relatórios, notificações, aprovações e objectivos.
- Existem também tabelas de administração da plataforma e edição/publicação de conteúdo do site.

**Importante:** RLS activado é um controlo necessário, mas não prova por si só que as políticas estão correctas. É necessário testar cada papel e cada fluxo, incluindo o portal do cliente e acessos anónimos.

## 2. Avisos identificados pelo Supabase

Os avisos abaixo são resultados do linter/advisors do projecto na data da análise. Um aviso não prova automaticamente uma vulnerabilidade explorável; indica que a definição deve ser revista antes de se considerar o sistema pronto para produção.

| Área | Resultado | Prioridade inicial |
|---|---|---|
| Funções SECURITY DEFINER acessíveis a `anon` | 6 funções | Alta: rever exposição e permissões |
| Funções SECURITY DEFINER acessíveis a `authenticated` | 13 funções | Alta: confirmar necessidade e escopos |
| Políticas/acessos anónimos identificados | 24 recursos afectados | Alta: confirmar que cada acesso público é intencional |
| Protecção contra palavras-passe comprometidas | Desactivada | Alta: activar nas definições Auth |
| Inicialização de funções em políticas RLS | 38 avisos | Média: optimização de desempenho |
| Políticas permissivas duplicadas em SELECT | 6 tabelas | Média: consolidar sem alterar a semântica |
| Índice duplicado | 1 caso em `projects` | Baixa: confirmar e remover apenas o duplicado |

### 2.1 Funções SECURITY DEFINER expostas a anónimos

O Supabase identificou 6 funções que podem ser executadas pelo papel `anon`:
- `log_api_request(...)`
- `resolve_api_key_context(...)`
- `resolve_api_key(...)`
- `trigger_contact_created_automation()`
- `trigger_conversation_created_automation()`
- `trigger_deal_stage_automation()`

**Acção necessária:** inspeccionar a definição SQL, o que cada função devolve ou altera, os argumentos, os privilégios e os caminhos de chamada. Só depois decidir se a execução anónima deve ser revogada, limitada ou mantida. Não revogar em bloco: algumas funções podem ser parte de uma API pública intencional.

### 2.2 Funções SECURITY DEFINER acessíveis a utilizadores autenticados

O Supabase identificou 13 funções executáveis por `authenticated`, incluindo funções de workspace, portal de cliente, API, trial e automações.

**Acção necessária:** confirmar que cada função valida o utilizador, a organização, o papel e os dados de entrada; verificar `search_path`, privilégios e retorno de dados. As funções administrativas devem ser estritamente limitadas. As funções usadas por RLS podem precisar de execução para utilizadores autenticados, pelo que não se deve revogar indiscriminadamente.

### 2.3 Acessos e políticas para utilizadores anónimos

O advisor reporta 24 recursos com políticas/acessos para o papel anónimo. Alguns recursos podem precisar de acesso público, por exemplo formulários públicos ou conteúdo publicado. Outros — CRM, pagamentos, projectos, dados de administração, chaves API e logs — exigem uma revisão especialmente cuidadosa.

**Acção necessária:** classificar cada política em:
1. Pública por desenho e limitada a campos/linhas não sensíveis.
2. Pública apenas para submissão de dados, sem leitura pública.
3. Exclusiva de utilizadores autenticados.
4. Exclusiva de membros/administradores da organização.
5. Exclusiva de administradores da plataforma.

Não assumir que uma política é segura apenas porque a tabela tem RLS activo.

### 2.4 Protecção de palavras-passe

O Supabase reporta desactivada a protecção contra palavras-passe comprometidas. Recomenda-se activar a verificação de palavras-passe expostas nas definições de Auth e testar o fluxo de registo/alteração de palavra-passe.

### 2.5 Desempenho RLS

Existem 38 avisos relacionados com chamadas a funções de autenticação reavaliadas por linha. O padrão recomendado pelo Supabase é envolver chamadas estáveis, como `auth.uid()`, numa subconsulta, por exemplo `(select auth.uid())`, quando aplicável.

**Acção necessária:** optimizar políticas em grupos pequenos, verificar planos de consulta e testar novamente. Não substituir texto SQL em massa sem compreender as políticas e as funções auxiliares.

### 2.6 Políticas SELECT permissivas sobrepostas

Foram detectadas sobreposições em:
- `contacts`
- `organization_subscriptions`
- `payments`
- `project_deliverables`
- `projects`
- `proposals`

As políticas de membros e de clientes podem ser necessárias em simultâneo, mas devem ser analisadas como uma unidade. Consolidar políticas pode alterar quem consegue ver dados; exige testes de regressão com utilizadores internos e clientes.

### 2.7 Índice duplicado

O Supabase identificou dois índices idênticos em `projects`: `projects_id_org_unique` e `projects_id_org_unique_idx`. Confirmar definições, dependências e utilização antes de remover um deles.

## 3. Observações de código que precisam de validação

A leitura das páginas e acções de CRM, propostas, projectos e portal revelou padrões a testar:

- Algumas páginas seleccionam a primeira associação do utilizador a uma organização com `limit(1)`, sem selector explícito de workspace. Para utilizadores que pertençam a mais de uma organização, o contexto pode ser ambíguo.
- O portal do cliente procura o contacto pelo email do utilizador. É necessário confirmar que a política RLS e a associação do portal garantem unicidade e isolamento por organização.
- As páginas e formulários existem, mas a presença de uma rota não prova que todo o fluxo funciona com dados reais.
- As permissões de papéis estão distribuídas por acções de servidor. Deve existir uma matriz única de permissões e testes que impeçam divergência entre módulos.

Estas observações são hipóteses de teste, não declarações de falha confirmada.

## 4. Plano de correcção seguro

### Etapa A — Segurança e identidade
1. Exportar/guardar estado actual das políticas e definições relevantes.
2. Inventariar as 19 funções SECURITY DEFINER identificadas, definições e grants.
3. Rever as 24 políticas/acessos anónimos.
4. Activar protecção de palavras-passe comprometidas.
5. Testar contas de proprietário, administrador, gestor, vendas, marketing, membro e cliente.
6. Testar que um utilizador de uma organização não consegue ler ou alterar dados de outra.

### Etapa B — Fluxo comercial
1. Criar lead/contacto.
2. Criar oportunidade e actividade.
3. Alterar etapa e registar tarefa.
4. Criar proposta associada ao contacto e à oportunidade.
5. Aceitar proposta e verificar ligação ao projecto.
6. Criar entregáveis, concluir e actualizar estado.
7. Registar pagamento pendente e depois confirmado.
8. Verificar dashboard, relatórios e portal do cliente.

### Etapa C — Qualidade operacional
1. Consolidar permissões repetidas apenas após testes.
2. Optimizar políticas RLS em pequenos lotes.
3. Remover índice duplicado após validação.
4. Adicionar testes automatizados aos fluxos críticos.
5. Definir processo de release, rollback e verificação pós-deploy.

## 5. Critérios para considerar a Sellmore pronta para o próximo estágio

- Nenhum acesso entre organizações nos testes de isolamento.
- Nenhuma função administrativa exposta sem validação e justificação.
- Acesso anónimo limitado a funções públicas intencionais.
- Os papéis têm permissões documentadas e testadas.
- CRM → proposta → projecto → pagamento → portal funciona de ponta a ponta.
- Os indicadores financeiros contam apenas pagamentos confirmados.
- Erros são apresentados sem perder dados introduzidos.
- Deploy pode ser revertido e tem verificação pós-publicação.

## 6. Referências técnicas

- Supabase — RLS e optimização de políticas: https://supabase.com/docs/guides/database/postgres/row-level-security
- Supabase — Database Linter, SECURITY DEFINER para anon: https://supabase.com/docs/guides/database/database-linter?lint=0028_anon_security_definer_function_executable
- Supabase — Database Linter, SECURITY DEFINER para authenticated: https://supabase.com/docs/guides/database/database-linter?lint=0029_authenticated_security_definer_function_executable
- Supabase — Database Linter, Auth RLS init plan: https://supabase.com/docs/guides/database/database-linter?lint=0003_auth_rls_initplan
- Supabase — Database Linter, políticas permissivas múltiplas: https://supabase.com/docs/guides/database/database-linter?lint=0006_multiple_permissive_policies
- Supabase — Database Linter, índices duplicados: https://supabase.com/docs/guides/database/database-linter?lint=0009_duplicate_index
- Supabase — Segurança de palavras-passe: https://supabase.com/docs/guides/auth/password-security

**Decisão:** não foi aplicada nenhuma alteração automática às políticas ou funções. A próxima implementação deve começar pela revisão das funções expostas e das regras de acesso, com testes antes de qualquer mudança em produção.
