# +VENDAS OS

Software empresarial multi-organização para gerir clientes, oportunidades, marketing, tarefas, propostas, projectos, pagamentos e relatórios.

## Produto
A aplicação é um workspace autenticado. Não existe uma página pública de marketing, catálogo comercial ou formulário público de aquisição dentro do produto. O endereço raiz encaminha o utilizador para autenticação e, depois, para o espaço de trabalho, onboarding ou portal do cliente conforme as permissões.

## Stack
- Next.js App Router + TypeScript
- Supabase Auth, PostgreSQL e Row Level Security
- Vercel para alojamento e deploy ligado ao GitHub
- CSS responsivo próprio

## Módulos existentes
- Autenticação por Google OAuth e email/palavra-passe (OAuth depende das credenciais configuradas).
- Onboarding para criação do espaço de trabalho.
- Separação multiempresa por organizações e membros.
- CRM: contactos, oportunidades, etapas, tarefas, pedidos e seguimento.
- Marketing: calendário editorial e gestão de estados de conteúdo.
- Propostas guardadas no Supabase e ligadas a projectos.
- Projectos e entregáveis com acompanhamento de estado e prazo.
- Registo de pagamentos; apenas pagamentos confirmados entram nos indicadores de receita.
- Dashboard com indicadores derivados dos dados registados.
- Portal privado do cliente para propostas, projectos, entregáveis e pagamentos.
- Subscrições e período experimental, sem gateway de pagamento online activo nesta fase.
- RLS por organização e operações sensíveis no servidor.

## Rotas de produto
- `/login` — autenticação.
- `/onboarding` — criação do workspace.
- `/dashboard` — visão geral.
- `/crm` — gestão comercial.
- `/marketing` — calendário editorial.
- `/reports` — relatórios.
- `/projects` — projectos.
- `/servicos/proposta` — propostas.
- `/settings` — perfil e organização.
- `/planos` — acesso experimental e subscrição.
- `/cliente` — portal privado do cliente.

As antigas rotas de apresentação pública (`/solucoes`, `/precos`, `/servicos` e `/solicitar-orcamento`) deixaram de apresentar páginas de website e encaminham para os módulos autenticados correspondentes.

## Limites conhecidos
- O calendário editorial organiza conteúdos; não publica automaticamente nas redes sociais.
- Os pagamentos são registados manualmente; não existe gateway nem reconciliação bancária.
- Não existe motor de IA próprio nem automação social integrada nesta fase.
- As opções de subscrição pagas ainda não estão ligadas a um gateway.
- Uma compilação bem-sucedida e respostas HTTP não substituem testes completos dos fluxos autenticados com utilizadores e dados reais.

## Desenvolvimento
```bash
npm install
npm run dev
```
Abrir http://localhost:3000.

## Segurança e dados
- Nunca colocar chaves privadas no frontend ou no Git.
- Usar variáveis de ambiente e secrets do fornecedor de deploy.
- Manter RLS activo e permissões por organização.
- Nunca partilhar a chave `service_role` no browser, no GitHub ou no chat.
- A conversão para software não elimina nem recria tabelas, registos ou utilizadores no Supabase.