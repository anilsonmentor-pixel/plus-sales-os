# +VENDAS OS

Plataforma interna de gestão comercial e entrega de serviços da +VENDAS.

> Estado: a branch `sales/servicos-mvp` contém a evolução operacional e a nova identidade Prism Pulse. A versão de produção ainda não recebeu esta actualização visual; não fazer merge sem validação.

## Ambientes
- Aplicação de produção existente: https://plus-sales-os.vercel.app
- Repositório: https://github.com/anilsonmentor-pixel/plus-sales-os
- Branch de trabalho: `sales/servicos-mvp`
- Supabase: o identificador técnico do projecto permanece `plus-sales-os`.

## Identidade
- Marca: +VENDAS
- Sistema visual: Prism Pulse
- Símbolo: `public/brand-mark.svg`
- Assinatura horizontal: `public/brand-lockup.svg`
- Ícone do navegador: `app/icon.svg`
- Guia: `docs/brand-guidelines.md`

## Stack
- Next.js App Router + TypeScript
- Supabase Auth, Postgres e Row Level Security
- Vercel para deploy ligado ao GitHub
- CSS responsivo próprio

## Funcionalidades na branch de trabalho
- Login com Google OAuth e email/palavra-passe (Google depende das credenciais OAuth configuradas).
- Onboarding para criação do espaço de trabalho e recolha do objectivo inicial.
- Separação multiempresa através de organização e membros.
- CRM: contactos, oportunidades, etapas, tarefas e seguimento.
- Formulário público de pedido de orçamento, com recolha do motivo e contexto.
- Propostas guardadas no Supabase, com estados e ligação a projectos.
- Projectos e entregáveis com acompanhamento de estado e prazo.
- Pagamentos manuais associados a propostas aceites; apenas pagamentos confirmados contam como recebidos.
- Resumo financeiro por cliente: contratado, recebido e saldo.
- Calendário editorial com rascunhos, canal, campanha, texto, link de criativo, data planeada, estado e filtros.
- Dashboard com indicadores derivados dos dados registados.
- RLS por organização e permissões de servidor para operações sensíveis.

## Limites conhecidos
- O calendário editorial organiza conteúdos; ainda não publica automaticamente nas redes sociais.
- Pagamentos são registos manuais; não existe gateway nem reconciliação bancária.
- Não existe motor de IA próprio nem automação social integrada nesta fase.
- Preços dos pacotes são hipóteses a validar, não uma tabela comercial definitivamente aprovada.
- A nova identidade e as alterações da branch ainda precisam de build e validação visual antes da publicação.

## Desenvolvimento
```bash
npm install
npm run dev
```
Abrir http://localhost:3000.

## Segurança
- Nunca colocar chaves privadas no frontend ou no Git.
- Usar variáveis de ambiente e secrets do fornecedor de deploy.
- Manter RLS activo e permissões por organização.
- Nunca partilhar a chave `service_role` no browser, no GitHub ou no chat.

## Configuração Google OAuth
Consultar `docs/google-oauth-setup.md`.
