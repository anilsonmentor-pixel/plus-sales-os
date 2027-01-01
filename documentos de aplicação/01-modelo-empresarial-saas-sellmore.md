# Sellmore / +VENDAS — Modelo empresarial SaaS e arquitectura de aplicação

**Versão:** 1.0  
**Data de pesquisa:** 1 de Janeiro de 2027  
**Âmbito:** estrutura de empresa, modelo operacional e tradução dessa estrutura para o produto Sellmore.  
**Estado:** documento-base de aplicação; não representa uma declaração de que todas as funções ou módulos já estejam implementados.

## 1. Objectivo e método

Este documento usa a HubSpot como referência pública de uma empresa SaaS madura, mas não pretende copiar o seu tamanho, custos ou complexidade. A HubSpot publica áreas funcionais, descrições de equipas, carreiras e informação financeira; não publica um organograma interno integral com todas as linhas hierárquicas. Por isso:

- **Facto público:** área, função ou processo descrito pela HubSpot em fontes oficiais.
- **Proposta Sellmore:** estrutura recomendada para uma empresa SaaS em fase inicial, com funções acumuladas pelo fundador/equipa pequena.
- **Aplicação no software:** módulo, dados e fluxo que devem existir na plataforma.

A regra de gestão é simples: organizar responsabilidades antes de contratar pessoas. Uma função pode ser exercida por uma pessoa ou prestador; não se deve criar departamentos vazios só para parecer uma empresa grande.

## 2. O que a HubSpot demonstra publicamente

A HubSpot descreve-se como uma plataforma de clientes composta por três camadas: hubs de envolvimento, CRM inteligente como camada de contexto e um ecossistema de integrações, modelos, parceiros, comunidade e formação. Os hubs públicos incluem Marketing, Sales, Service, Operations, Content e Commerce. A plataforma é comercializada principalmente por subscrição e oferece serviços de onboarding, formação e consultoria. A sua comunicação pública descreve uma plataforma SaaS multi-tenant, disponível por browser, aplicações móveis e APIs.

Na informação financeira de 2025, a HubSpot reportou 3,1 mil milhões USD de receita, 288.706 clientes e 8.882 trabalhadores. A receita de subscrições representou 98% da receita total nesse exercício. Estes números demonstram escala, não são metas nem pressupostos financeiros adequados à Sellmore.

### 2.1 Áreas funcionais publicamente identificáveis

| Pilar | Funções descritas publicamente |
|---|---|
| Produto e Engenharia | Engenharia, gestão de produto, design UX, investigação UX, análise de produto e content design. |
| Marketing | Marca e criatividade, marketing de produto, crescimento/digital, parcerias, eventos, media/conteúdo e operações de marketing. |
| Vendas | Business Development, Account Executives e Solutions Engineering; segmentação comercial por dimensão de cliente e região. |
| Customer Success | Adoção, confiança, sucesso do cliente e geração de valor ao longo do ciclo de vida. |
| Operations & Data | Revenue Operations, Product Operations & Pricing, operações de parceiros, dados/sistemas/inteligência e capacitação comercial. |
| People, Legal & Finance | Recrutamento, desenvolvimento de talento, cultura, jurídico, privacidade, finanças, contabilidade, procurement e operações financeiras. |

**Fontes oficiais:**  
- [HubSpot Form 10-K 2025 — SEC](https://www.sec.gov/Archives/edgar/data/1404655/000119312526046646/hubs-20251231.htm)  
- [HubSpot Product & Engineering](https://careers.hubspot.com/en/departments/product-engineering/)  
- [HubSpot Sales](https://careers.hubspot.com/en/departments/sales/)  
- [HubSpot Marketing](https://careers.hubspot.com/en/departments/marketing/)  
- [HubSpot Operations](https://careers.hubspot.com/en/departments/operations/)  
- [HubSpot People, Legal & Finance](https://careers.hubspot.com/en/departments/people-legal-finance/)  
- [HubSpot departments overview](https://careers.hubspot.com/en/departments/)

### 2.2 Práticas operacionais relevantes

A página oficial de Produto e Engenharia descreve ciclos de trabalho de seis semanas, equipas pequenas e colaboração entre Product Manager, Tech Lead e Product Designer. A ênfase é clareza do problema, rapidez para chegar a um MVP e melhoria baseada em feedback do cliente. A equipa comercial descreve papéis distintos de prospecção, fecho e apoio técnico à venda. Operations liga Marketing, Vendas, Customer Success, Produto, dados e parceiros.

**Lição para Sellmore:** não separar produto, vendas e suporte em silos. O feedback do cliente deve chegar ao backlog de produto; os dados do CRM devem alimentar operações e decisões; a entrega do serviço deve ligar-se ao pagamento e à retenção.

## 3. Organograma proposto para a Sellmore

Este é o organograma-alvo funcional, não uma afirmação sobre a equipa actual.

```text
Fundador / Direcção Executiva
│
├── Produto e Tecnologia
│   ├── Gestão de Produto e Pesquisa
│   ├── Engenharia e Arquitectura
│   ├── UX/UI e Design System
│   ├── Qualidade, Segurança e Fiabilidade
│   └── Dados, APIs e Integrações
│
├── Crescimento e Receita (Go-to-Market)
│   ├── Marketing e Marca
│   ├── Vendas e Desenvolvimento de Negócio
│   ├── Propostas e Gestão de Contas
│   ├── Customer Success e Suporte
│   └── Parcerias e Ecossistema
│
├── Operações e Inteligência
│   ├── Revenue Operations
│   ├── Processos e Qualidade Operacional
│   ├── Dados e Relatórios
│   └── Formação e Enablement
│
└── Administração e Controlo
    ├── Finanças e Contabilidade
    ├── Jurídico, Privacidade e Contratos
    ├── Pessoas e Recrutamento
    └── Administração, Risco e Compliance
```

### 3.1 Responsabilidades e resultados

| Área | Responsabilidade principal | Indicadores |
|---|---|---|
| Direcção | Estratégia, prioridades, capital, risco e resultados globais | Receita recorrente, margem, retenção, runway e metas trimestrais |
| Produto | Problemas prioritários, roadmap, pesquisa e experiência | Activação, adopção, tempo até valor, satisfação e conclusão de tarefas |
| Engenharia | Segurança, disponibilidade, qualidade, arquitectura e entregas | Incidentes, disponibilidade, defeitos, tempo de entrega e dívida técnica |
| Marketing | Posicionamento, conteúdo, aquisição e procura | Leads qualificadas, custo por lead, conversão por canal |
| Vendas | Qualificação, demonstração, proposta, negociação e fecho | Conversão por etapa, ciclo de venda, receita nova e taxa de ganho |
| Customer Success | Onboarding, adopção, suporte, valor e renovação | Activação, tempo até valor, tickets, satisfação, churn e expansão |
| RevOps | Definições, CRM, processos, previsões e qualidade de dados | Integridade dos dados, previsibilidade, velocidade do funil |
| Finanças/Administração | Cobrança, despesas, caixa, contratos e controlo | Receita cobrada, pagamentos em atraso, margem e reconciliação |

### 3.2 Estrutura mínima agora

No estágio actual, a Sellmore não precisa de oito chefias. Uma equipa pequena pode acumular funções:

- Direcção/Produto: estratégia, prioridades, validação de necessidades e aceitação de entregas.
- Tecnologia: desenvolvimento, testes, deploy, segurança e manutenção.
- Operações comerciais: CRM, propostas, seguimento e relatórios.
- Administração financeira: registo de cobranças, despesas e reconciliação.
- Apoio ao cliente: onboarding, dúvidas, incidentes e feedback.

Contabilidade, aconselhamento jurídico, segurança especializada e outros serviços podem ser contratados externamente quando necessários. Não apresentar funções ainda não ocupadas como departamentos operacionais activos.

## 4. Como transformar o organograma num produto SaaS

O organograma da empresa deve reflectir-se nos módulos e permissões do software. A Sellmore não deve ser apenas um CRM: deve ligar aquisição, venda, execução, cobrança, suporte e renovação num único ciclo.

### 4.1 Camada de fundação — Platform Core

Responsável por tudo o que os módulos partilham:

- Autenticação, recuperação de conta e sessões.
- Organizações/workspaces e isolamento multiempresa.
- Membros, convites, papéis e permissões.
- Configurações, preferências e identidade da organização.
- Ficheiros, notificações e registo de auditoria.
- Planos, limites, estado da subscrição e permissões por plano.
- APIs, webhooks e integrações, quando implementados.

**Regra crítica:** dados de uma organização nunca podem ser lidos ou alterados por outra. RLS e validação no servidor são obrigatórios; esconder um botão no frontend não é controlo de acesso.

### 4.2 Módulos de negócio

| Pilar empresarial | Módulo Sellmore | Resultado esperado |
|---|---|---|
| Marketing | Marketing Workspace | Planeamento de campanhas e conteúdos; publicação social só quando integração real existir |
| Vendas | CRM & Pipeline | Leads, empresas, contactos, oportunidades, actividades, tarefas e etapas |
| Vendas | Propostas e Contratos | Criar, rever, enviar e acompanhar propostas; aprovações e assinatura apenas quando integradas |
| Operações/Entrega | Projectos e Entregáveis | Converter negócio ganho em projecto, tarefas, marcos, prazos e ficheiros |
| Finanças | Financeiro | Registar cobranças, pagamentos, recibos, despesas e reconciliação |
| Customer Success | Portal e Suporte | Visibilidade do cliente, pedidos, comunicação, onboarding e acompanhamento |
| Direcção/RevOps | Relatórios | Funil, receita, pagamentos, projectos, produtividade e retenção |
| Produto/Tecnologia | Developer Center | Chaves/API, documentação, webhooks, integrações e logs, com controlos de segurança |

### 4.3 Fluxo operacional único

```text
Lead
  ↓ qualificação
Contacto / Empresa
  ↓ oportunidade
Negócio e proposta
  ↓ aceite
Projecto e entregáveis
  ↓ execução
Pagamento e confirmação
  ↓ acompanhamento
Suporte e sucesso do cliente
  ↓
Renovação / nova venda / referência
```

Cada transição deve ter estado, responsável, data, histórico e validação. Não se deve duplicar a mesma informação em vários módulos; deve existir um registo principal e relações entre entidades.

## 5. Estado actual conhecido da aplicação

Com base no README e na árvore de rotas da branch principal, a aplicação usa Next.js App Router, TypeScript, Supabase Auth/PostgreSQL/RLS e Vercel. O README declara:

- Autenticação Google e email/palavra-passe, sujeita à configuração OAuth.
- Onboarding e workspaces multi-organização.
- CRM com contactos, oportunidades, etapas, tarefas, pedidos e seguimento.
- Marketing com calendário editorial e estados de conteúdo.
- Propostas ligadas a projectos.
- Projectos e entregáveis.
- Registo manual de pagamentos; apenas pagamentos confirmados entram nos indicadores de receita.
- Dashboard, relatórios, configurações e portal privado do cliente.
- Subscrições/período experimental, sem gateway de pagamento online activo.
- Sem publicação automática nas redes sociais, sem motor de IA próprio e sem checkout pago integrado.

Rotas observadas incluem `/dashboard`, `/crm`, `/marketing`, `/reports`, `/projects`, `/servicos/proposta`, `/settings`, `/planos`, `/cliente` e área `/admin`.

**Isto é uma leitura documental do repositório, não uma auditoria funcional.** Cada fluxo deve ser testado com contas e organizações reais antes de ser considerado operacional.

## 6. Plano de implementação progressivo

A ordem proposta protege os dados existentes e dá prioridade ao ciclo de valor do cliente.

### Fase 0 — Base segura e inventário
1. Mapear tabelas, relações, políticas RLS, funções e permissões.
2. Inventariar rotas e acções de servidor por módulo.
3. Criar matriz de permissões por papel e organização.
4. Criar testes para autenticação, isolamento entre organizações e fluxos críticos.
5. Registar bugs e estado real de cada módulo.

**Critério de saída:** nenhuma alteração destrutiva; testes de acesso e isolamento aprovados.

### Fase 1 — Operação comercial de ponta a ponta
1. Lead/contacto → oportunidade → tarefa e histórico.
2. Oportunidade → proposta com estados e aprovação.
3. Proposta aceite → projecto, entregáveis e responsável.
4. Projecto → registo de cobrança e confirmação manual.
5. Portal do cliente com estado coerente e histórico.

**Critério de saída:** um negócio de teste pode percorrer o ciclo completo sem registo duplicado ou perda de dados.

### Fase 2 — Customer Success e suporte
1. Onboarding checklist.
2. Caixa de entrada/pedidos de suporte.
3. Histórico de interacções por cliente.
4. Indicadores de adopção, pendências e satisfação.
5. Alertas de renovação e risco de cancelamento.

### Fase 3 — Receita e subscrições
1. Catálogo de planos e limites.
2. Entitlements aplicados no servidor.
3. Histórico de subscrições, facturas e pagamentos.
4. Checkout/gateway apenas após escolha, integração e testes do fornecedor.
5. Reconciliação e trilho de auditoria.

### Fase 4 — Marketing e automação
1. Calendário editorial com aprovação.
2. Integrações sociais reais, uma plataforma de cada vez.
3. Campanhas e atribuição de leads.
4. Automações com consentimento, limites e logs.

### Fase 5 — APIs e ecossistema
1. Developer Center.
2. Chaves com escopos, expiração e rotação.
3. Webhooks com assinatura e retries.
4. Logs, rate limits e documentação.
5. Integrações e marketplace depois de estabilizar o core.

## 7. Métricas SaaS a acompanhar

| Métrica | Definição prática | Porque importa |
|---|---|---|
| MRR | Receita recorrente mensal activa | Mede base recorrente |
| ARR | MRR × 12, quando aplicável | Visão anualizada |
| New MRR | Receita recorrente nova | Crescimento |
| Churn de clientes | Clientes perdidos no período / clientes no início | Retenção |
| GRR | Receita recorrente retida antes de expansão | Perdas na base |
| NRR | Receita retida incluindo expansão | Saúde da base |
| CAC | Custo de aquisição / novos clientes | Eficiência comercial |
| Payback CAC | Tempo para recuperar CAC pela margem bruta | Sustentabilidade |
| Activation rate | Percentagem que conclui a acção inicial de valor | Qualidade do onboarding |
| Time to Value | Tempo até o cliente obter o primeiro resultado | Experiência |
| Gross margin | Receita menos custo directo de servir | Viabilidade |
| Uptime / incidentes | Disponibilidade e falhas relevantes | Fiabilidade |

Não definir metas numéricas sem dados históricos. Primeiro medir de forma consistente; depois estabelecer baseline e objectivos.

## 8. Governança e cadência

- **Semanal:** revisão de bugs, suporte, pipeline, entregas e prioridades.
- **Quinzenal:** demonstração de produto, feedback de utilizadores e decisão de backlog.
- **Mensal:** receitas recebidas, despesas, churn, qualidade de dados, segurança e resultados.
- **Por release:** testes, revisão, plano de reversão, verificação pós-deploy.
- **Por decisão:** responsável, evidência, impacto, risco e critério de aceitação.

### Regras de engenharia e controlo

1. Não alterar schema ou dados de produção sem migration revista, backup/estratégia de rollback e teste.
2. Nunca expor service-role keys, tokens ou segredos no frontend ou Git.
3. Todas as operações sensíveis devem validar papel e organização no servidor.
4. Não declarar uma integração activa sem executar um teste real.
5. Não declarar uma funcionalidade pronta só porque a página existe.
6. Cada módulo deve ter proprietário, estados, permissões, testes e documentação.

## 9. Próxima sequência recomendada para Sellmore

1. Auditoria técnica do CRM, propostas, projectos, pagamentos e portal.
2. Matriz de permissões e mapa de dados.
3. Teste ponta a ponta com organização e utilizador de teste.
4. Corrigir apenas bloqueios comprovados.
5. Só depois iniciar o próximo módulo.

**Decisão recomendada:** construir primeiro um SaaS de operações comerciais fiável; não dispersar já em marketplace, IA própria ou dezenas de integrações. A vantagem inicial será fazer o ciclo cliente–venda–entrega–pagamento funcionar bem.

## 10. Fontes

1. HubSpot, Form 10-K 2025 (SEC): https://www.sec.gov/Archives/edgar/data/1404655/000119312526046646/hubs-20251231.htm
2. HubSpot Product & Engineering: https://careers.hubspot.com/en/departments/product-engineering/
3. HubSpot Sales: https://careers.hubspot.com/en/departments/sales/
4. HubSpot Marketing: https://careers.hubspot.com/en/departments/marketing/
5. HubSpot Operations: https://careers.hubspot.com/en/departments/operations/
6. HubSpot People, Legal & Finance: https://careers.hubspot.com/en/departments/people-legal-finance/
7. HubSpot Departments: https://careers.hubspot.com/en/departments/
