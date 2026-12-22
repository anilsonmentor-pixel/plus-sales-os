# +SALES OS

Plataforma SaaS modular de marketing, vendas e operações empresariais.

> Estado: scaffold inicial de produto. Integrações externas e autenticação ainda não estão ligadas; não inserir credenciais reais neste repositório.

## Stack
- Next.js App Router + TypeScript
- CSS responsivo sem dependência de biblioteca visual
- Preparado para Supabase, Google Sheets e integrações oficiais de redes sociais

## Desenvolvimento
```bash
npm install
npm run dev
```
Abra http://localhost:3000.

## Roadmap
1. Dashboard e navegação (base visual).
2. Supabase: autenticação, organizações e isolamento multi-tenant com RLS.
3. CRM: contactos, empresas, oportunidades e atividades.
4. Google Sheets: sincronização autorizada e auditável.
5. Calendário social e publicação via APIs oficiais, respeitando permissões de cada plataforma.
6. Pagamentos: gateway local/internacional após validação de disponibilidade e webhooks.
7. IA e automações com controlo de custos, consentimento e logs.

## Segurança
- Nunca colocar chaves privadas no frontend ou no Git.
- Usar variáveis de ambiente e secrets do fornecedor de deploy.
- Aplicar RLS por organização antes de guardar dados de clientes.
- Pagamentos só são considerados confirmados por confirmação do gateway ou reconciliação administrativa.
