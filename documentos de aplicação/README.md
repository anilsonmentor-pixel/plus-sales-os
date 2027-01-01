# Documentos de aplicação — Sellmore / +VENDAS

Documentos de referência para estruturar a empresa SaaS e orientar a evolução do produto.

1. [Modelo empresarial SaaS e arquitectura de aplicação](./01-modelo-empresarial-saas-sellmore.md)

## Regra de utilização
Estes documentos orientam decisões, mas não substituem a auditoria do código, testes de segurança, validação de dados ou aprovação de alterações de produção. A implementação deve avançar por fases pequenas, com critérios de aceitação e preservação dos dados existentes.

## Ordem de trabalho
1. Auditar autenticação, multi-organização, RLS, tabelas e permissões.
2. Testar o ciclo CRM → proposta → projecto → pagamento → portal do cliente.
3. Corrigir apenas falhas confirmadas.
4. Expandir Customer Success, subscrições, automação e APIs por etapas.
