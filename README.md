# +SALES OS

Plataforma SaaS modular de marketing, vendas e operações empresariais.

> Estado: primeira versão publicada. Autenticação Google preparada (aguarda credenciais OAuth no Supabase); CRM, tarefas e registo manual de pagamentos ligados ao Supabase.

## Produção
- Aplicação: https://plus-sales-os.vercel.app
- Repositório: https://github.com/anilsonmentor-pixel/plus-sales-os
- Supabase: projeto `plus-sales-os`

## Stack
- Next.js App Router + TypeScript
- Supabase Auth, Postgres e Row Level Security
- Vercel para deploy ligado ao GitHub
- CSS responsivo próprio

## Funcionalidades implementadas
- Login exclusivamente com Google (OAuth depende de credenciais do projeto).
- Onboarding para criação do espaço de trabalho.
- Separação multiempresa através de organização e membros.
- CRM: criação e consulta de contactos e oportunidades; atualização de etapa; eliminação de contactos.
- Tarefas: criação e atualização de estado.
- Pagamentos: registo manual e revisão administrativa; não processa cobranças.
- Dashboard com contagens reais do CRM e pagamentos confirmados.
- Middleware de sessão e proteção das páginas privadas.

## Desenvolvimento
```bash
npm install
npm run dev
```
Abra http://localhost:3000.

## Próximas fases
1. Google Sheets: sincronização autorizada e auditável.
2. Calendário social e publicação através das APIs oficiais, após ligação das contas.
3. Integrações de pagamentos locais/internacionais, após validação de gateways e webhooks.
4. Analytics, campanhas, IA e automações com controlo de custos, consentimento e logs.

## Segurança
- Nunca colocar chaves privadas no frontend ou no Git.
- Usar variáveis de ambiente e secrets do fornecedor de deploy.
- RLS ativo nas tabelas públicas e permissões por organização.
- Pagamentos são apenas registos manuais até existir gateway e reconciliação.
- Nunca partilhar a chave `service_role` no browser, no GitHub ou no chat.

## Configuração Google OAuth
Consultar [docs/google-oauth-setup.md](docs/google-oauth-setup.md).
