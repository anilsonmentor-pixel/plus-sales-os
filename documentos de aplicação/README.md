# Documentos de aplicação — Sellmore / +VENDAS

Documentos de referência para estruturar a Sellmore como empresa de gestão empresarial apoiada por uma plataforma SaaS.

1. [Modelo empresarial SaaS e arquitectura de aplicação](./01-modelo-empresarial-saas-sellmore.md)
2. [Auditoria técnica inicial e prioridades de segurança](./02-auditoria-tecnica-inicial-sellmore.md)
3. [Modelo de empresa de gestão empresarial](./03-modelo-gestao-empresarial-sellmore.md)
4. [Plataforma de empresas virtuais](./04-plataforma-empresas-virtuais-sellmore.md)

## Ordem de trabalho
1. Rever segurança de funções, políticas RLS e autenticação.
2. Testar isolamento entre organizações e papéis.
3. Validar CRM → proposta → projecto → pagamento → portal do cliente.
4. Corrigir apenas falhas confirmadas e optimizar por lotes pequenos.
5. Expandir Customer Success, subscrições, automação e APIs por etapas.

**Regra:** documentos orientam decisões, mas não substituem testes. Não alterar schema ou dados de produção sem revisão, validação e plano de reversão.
