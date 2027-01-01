# Workflows de desenvolvimento da Sellmore

Todos os workflows abaixo actuam na branch de trabalho e/ou no GitHub Actions. Nenhum faz merge, deploy de produção ou alterações na base de dados de produção automaticamente.

## Automatizações

| Workflow | Quando corre | Função |
|---|---|---|
| `build.yml` | PR para `main` e push em `main` | Instala dependências, valida TypeScript e executa o build Next.js. |
| `validate-virtual-company-migration.yml` | PR com alterações à migração indicada ou execução manual | Cria PostgreSQL 17 efémero no runner, aplica a migração num esquema de teste e verifica estrutura, RLS, permissões e isolamento básico. Não liga ao Supabase de produção. |
| `pr-risk-report.yml` | Abertura/actualização de PR | Gera resumo de ficheiros e assinala áreas sensíveis: SQL, autenticação, aplicação, dependências e automações. |
| `dependency-audit.yml` | Semanal, PR de dependências ou execução manual | Executa `npm audit` para vulnerabilidades de dependências. |
| `zip-preflight.yml` | Execução manual | Analisa ZIPs na raiz, valida caminhos, calcula hashes, identifica ficheiros iguais/conflituosos e publica relatório. Não extrai nem integra ZIPs. |
| `importar-redesign-claude.yml` | Execução manual | Importa um dos ZIPs seleccionados para branch isolada e abre PR. Exige revisão do diff antes de integrar. |
| `organizar-imagens-recursos.yml` | Push de imagens em `uploads/images/` na main ou execução manual | Move imagens para a biblioteca de recursos e abre PR. |

## Procedimento de trabalho recomendado

1. Começar sempre por identificar a branch, o último commit e o estado do PR.
2. Antes de alterar código, ler os ficheiros e componentes relacionados; mapear dependências e reutilizar módulos existentes.
3. Para ZIPs: executar primeiro `zip-preflight.yml`; comparar versões e conflitos; só depois escolher explicitamente qual ZIP importar.
4. Fazer alterações numa branch de trabalho. Não editar directamente `main`.
5. Abrir/actualizar PR e aguardar build, validação SQL e revisão de impacto.
6. Rever manualmente permissões, autenticação, RLS, dados, responsividade e regressões.
7. Só fazer merge ou deploy com autorização explícita.
8. Aplicar migrações Supabase apenas depois de validação isolada, backup/estratégia de recuperação e autorização específica. Nunca usar os workflows para alterar produção.

## Limites conhecidos

- O teste PostgreSQL usa um esquema Supabase mínimo simulado. Não substitui testes reais de integração com Auth, PostgREST, Storage ou políticas completas num projecto Supabase de desenvolvimento.
- O relatório de risco é heurístico e não é uma revisão de segurança automática.
- `npm audit` pode falhar por vulnerabilidades encontradas; isso exige triagem, não actualizações cegas.
- A importação de redesign continua a ser uma operação de risco: o ZIP seleccionado pode substituir ficheiros no branch importado. Rever integralmente o PR e conflitos antes de merge.
- O build do Vercel é independente destes workflows e pode continuar bloqueado por limites de plano.

## Segurança

- Não guardar chaves Supabase, tokens ou credenciais no código ou nos relatórios.
- Manter permissões GitHub mínimas em cada workflow.
- Nenhum workflow deve executar SQL contra produção, aprovar PRs, fazer merge, eliminar branches ou publicar sem autorização.
