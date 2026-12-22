# +SALES OS

Plataforma SaaS modular de marketing, vendas e operações empresariais.

> Estado: primeira versão publicada. Autenticação por Google OAuth e email/palavra-passe; CRM, tarefas, pagamentos manuais e calendário editorial ligados ao Supabase.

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
- Login com Google OAuth e email/palavra-passe (Google depende das credenciais OAuth do projeto).
- Onboarding para criação do espaço de trabalho.
- Separação multiempresa através de organização e membros.
- CRM: criação e consulta de contactos e oportunidades; atualização de etapa; eliminação de contactos.
- Tarefas: criação e atualização de estado.
- Pagamentos: registo manual e revisão administrativa; não processa cobranças.
- Dashboard com contagens reais do CRM e pagamentos confirmados.
- Calendário editorial: rascunhos, canal, campanha, texto, link de criativo, data planeada, estado e filtros por texto/canal/estado.
- Middleware de sessão e proteção das páginas privadas.
- RLS por organização, com bloqueio de sessões anónimas nas políticas de dados.

## Limites da versão atual
- O calendário editorial organiza e filtra conteúdos; ainda não publica automaticamente nas redes sociais.
- Google Sheets, integrações sociais, gateways de pagamento, Analytics avançado e automações ainda dependem de configuração e desenvolvimento.
- Pagamentos são apenas registos manuais até existir gateway e reconciliação; ações de registo/validação verificam o papel de proprietário ou administrador no servidor.

## Desenvolvimento
```bash
npm install
npm run dev
```
Abra http://localhost:3000.

## Segurança
- Nunca colocar chaves privadas no frontend ou no Git.
- Usar variáveis de ambiente e secrets do fornecedor de deploy.
- RLS ativo nas tabelas públicas e permissões por organização.
- Nunca partilhar a chave `service_role` no browser, no GitHub ou no chat.

## Configuração Google OAuth
Consultar [docs/google-oauth-setup.md](docs/google-oauth-setup.md).
