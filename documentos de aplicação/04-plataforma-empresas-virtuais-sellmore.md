# Sellmore — Plataforma de Empresas Virtuais (Virtual Company Workspace)

**Versão:** 1.0  
**Data:** 1 de Janeiro de 2027  
**Estado:** arquitectura aprovada para implementação incremental; primeira migração de fundação preparada, ainda não aplicada à base de dados de produção.  
**Princípio de interface:** preservar integralmente a identidade visual e os padrões de navegação existentes no +VENDAS/Sellmore.

## 1. Visão do produto

A Sellmore deve permitir que cada empreendedor crie e opere a sua própria empresa num espaço privado alojado online pela plataforma. O objectivo é reduzir a necessidade de alugar um escritório físico apenas para organizar o trabalho, reunir a equipa e administrar a operação.

O produto passa a ser uma combinação de:

1. **Infraestrutura de empresa virtual:** espaço empresarial online, identidade da empresa, departamentos, equipa, documentos, reuniões e processos.
2. **Sistema de gestão:** CRM, projectos, tarefas, operações, finanças, previsões e relatórios.
3. **Serviços Sellmore:** apoio de gestão, configuração, implementação e acompanhamento opcional, contratado separadamente.
4. **Plataforma SaaS:** alojamento, utilizadores, permissões, armazenamento, integrações e planos.

A Sellmore fornece o ambiente digital e as ferramentas. O cliente continua a ser o proprietário e responsável pela sua empresa, pelas decisões, pelas obrigações legais, pelos contratos, pelos pagamentos e pelos dados que introduz.

**Limite importante:** um espaço empresarial virtual não constitui, por si só, uma sociedade legalmente registada, morada comercial/fiscal, escritório físico, conta bancária, licença de actividade, serviço de contabilidade certificada ou representação jurídica. Esses serviços exigem processos e parceiros próprios, conforme a legislação aplicável em Angola.

## 2. Referências estudadas e o que adaptar

### 2.1 My Company HQ — referência mais próxima do conceito

Website: https://mycompanyhq.online/

É a referência conceptual mais próxima da ideia de um escritório virtual com departamentos. A sua apresentação descreve um ambiente centralizado para startups, pequenas empresas e equipas remotas, com áreas como Administração e RH, Operações, Vendas e Marketing, Serviço ao Cliente, Gestão Estratégica, Finanças, Compras, Produção, Armazém e Legal/Regulatório.

Elementos observáveis na sua apresentação pública:
- escritório empresarial virtual privado;
- departamentos funcionais;
- gestão de colaboradores e tarefas;
- reuniões recorrentes semanais/mensais;
- agendas e actas de reuniões;
- visão central do fundador;
- armazenamento de documentos e workflows.

**Adaptação Sellmore:** adoptar a ideia de empresa virtual organizada por departamentos, com reuniões e actas ligadas a tarefas, decisões e responsáveis. Não copiar o layout, a marca ou o código.

### 2.2 Zoho One — referência de integração operacional

Website: https://www.zoho.com/one/

A Zoho apresenta um sistema integrado que liga vendas, marketing, serviço, finanças, RH, operações e comércio. A oferta também inclui comunicação, colaboração, documentos, gestão de projectos, relatórios e administração central de utilizadores e permissões.

**O que adaptar:**
- módulos especializados sobre uma base comum;
- utilizadores e permissões administrados centralmente;
- dados relacionados entre departamentos;
- comunicação e colaboração contextual;
- implementação gradual: começar com as necessidades prioritárias e expandir;
- dashboards e relatórios a partir dos dados operacionais.

### 2.3 Odoo — referência de ERP e multiempresa

Website: https://www.odoo.com/erp

A Odoo organiza aplicações empresariais integradas, incluindo CRM, contabilidade, inventário, vendas, comércio e projectos. A documentação financeira descreve relatórios, reconciliação, orçamentos e suporte a várias empresas com registos contabilísticos separados.

**O que adaptar:**
- registos financeiros estruturados e rastreáveis;
- relação entre vendas, facturas, pagamentos e despesas;
- relatórios financeiros baseados em movimentos registados;
- separação rigorosa entre empresas;
- módulos activados conforme o estágio e a necessidade de cada organização.

A Sellmore não deve tentar construir um ERP contabilístico completo no primeiro lançamento. Começar com controlo de caixa e gestão financeira, deixando contabilidade formal e obrigações fiscais para integrações ou profissionais habilitados.

## 3. Modelo de organização: uma empresa = um espaço privado

A entidade central técnica existente é `organizations`. Cada empresa cliente terá um registo próprio nessa tabela e um espaço de trabalho isolado.

### Estrutura lógica

```text
SELLMORE PLATFORM
  ├── Empresa A (workspace privado)
  │    ├── Proprietário / Administradores
  │    ├── Equipa e colaboradores
  │    ├── Departamentos
  │    ├── Reuniões e actas
  │    ├── CRM e clientes
  │    ├── Operações e projectos
  │    ├── Caixa e previsões
  │    └── Relatórios
  ├── Empresa B (workspace privado)
  │    ├── Proprietário / Administradores
  │    └── Os seus próprios dados e equipa
  └── Empresa C (workspace privado)
       └── Os seus próprios dados e equipa
```

Regras:
- O utilizador que cria a empresa recebe o papel `owner`.
- O proprietário pode convidar membros e atribuir papéis.
- Os funcionários sem conta podem ser registados como colaboradores internos; para entrar no sistema precisam de convite e associação a `organization_members`.
- Um utilizador pode pertencer a mais do que uma empresa no futuro, mas a interface deve mostrar claramente a empresa activa.
- Nenhum membro de uma empresa pode consultar dados de outra empresa sem uma autorização explícita, limitada e auditável da própria plataforma.
- A equipa interna Sellmore não recebe acesso automático aos dados dos clientes. Acesso de suporte/gestão deve ser concedido por autorização e escopo específicos, com registo de auditoria.

## 4. O espaço empresarial online

### 4.1 Identidade e configuração
- Nome comercial e logótipo.
- Descrição, sector e website.
- País, moeda base e fuso horário.
- Estado operacional: ideia, pré-lançamento ou em actividade.
- Preferências de idioma e formatos.
- Perfil de empresa distinto da entidade legal. Não mostrar como “registada” sem verificação documental.

### 4.2 Departamentos
Departamentos iniciais sugeridos:
1. Direcção e Estratégia
2. Administração e Recursos Humanos
3. Operações
4. Comercial e Vendas
5. Marketing
6. Finanças
7. Atendimento ao Cliente
8. Compras e Fornecedores
9. Projectos e Produção

Os departamentos são configuráveis; uma microempresa pode começar com apenas Direcção, Operações e Comercial. Não obrigar uma startup a preencher uma estrutura organizacional fictícia.

### 4.3 Funcionários e equipa
- Ficha de colaborador: nome, contacto, cargo, departamento e estado.
- Associação opcional a uma conta de utilizador.
- Convites por email e aceitação explícita.
- Papéis: proprietário, administrador, gestor, financeiro, RH, colaborador e leitura.
- Permissões por módulo e por acção.
- Histórico de alterações de função e estado.
- Ausências, disponibilidade e desempenho podem ser fases posteriores.

O papel de colaborador na ficha interna não substitui contrato de trabalho nem determina automaticamente uma relação laboral.

### 4.4 Reuniões e colaboração
- Agendar reuniões da empresa ou de um departamento.
- Data, hora, fuso horário, participantes e link de videoconferência.
- Agenda e documentos de apoio.
- Registo de acta, decisões e tarefas resultantes.
- Responsável e prazo por cada acção.
- Histórico e pesquisa de reuniões.
- Cadências semanais e mensais configuráveis.

Na primeira versão, a Sellmore gere o calendário, agenda, participantes e acta. A chamada de vídeo pode usar um link externo; não prometer videoconferência nativa antes de existir infraestrutura para isso.

## 5. Gestão financeira: caixa, previsões e relatórios

### 5.1 Livro de movimentos de caixa
Cada movimento deve registar:
- entrada ou saída;
- montante e moeda;
- categoria;
- data efectiva;
- descrição e referência;
- estado (registado ou anulado);
- utilizador que criou e, quando aplicável, utilizador que anulou;
- motivo de anulação e histórico.

Movimentos confirmados não devem ser apagados silenciosamente. Correcções devem gerar anulação auditável e novo movimento, preservando o histórico.

### 5.2 Fluxo de caixa
O dashboard deve mostrar por moeda:
- saldo inicial;
- entradas recebidas;
- saídas pagas;
- saldo final;
- valores previstos ainda não realizados;
- compromissos vencidos;
- comparação entre previsto e realizado.

Não somar AOA, USD e EUR num único total sem conversão documentada e taxa/data de câmbio.

### 5.3 Orçamento e previsões
- Previsão mensal de entradas e saídas.
- Cenários conservador, base e optimista.
- Premissas explícitas e editáveis.
- Comparação previsão vs. realizado.
- Projecção de saldo futuro.
- Alertas quando a projecção indicar risco de falta de liquidez.

As previsões são estimativas calculadas a partir de premissas, não garantias de receitas nem aconselhamento financeiro.

### 5.4 Relatórios
Relatórios iniciais:
- fluxo de caixa mensal;
- receitas e despesas por categoria;
- contas a receber e a pagar (quando os respectivos registos existirem);
- orçamento vs. realizado;
- previsão de caixa;
- vendas e pipeline;
- actividade e tarefas por departamento;
- resumo executivo mensal.

Cada relatório deve mostrar período, moeda, filtros, origem dos dados e data da última actualização. Nunca apresentar dados fictícios como resultados reais.

## 6. Reuniões e gestão da equipa — fluxo de trabalho

1. O proprietário cria a empresa.
2. Configura os departamentos relevantes.
3. Regista colaboradores e envia convites.
4. Atribui papéis e permissões.
5. Agenda a reunião da equipa.
6. Define a agenda e partilha documentos.
7. Regista decisões e converte-as em tarefas.
8. Acompanha responsáveis, prazos e resultados.
9. O relatório mensal resume o trabalho realizado.

## 7. Arquitectura técnica e isolamento multi-tenant

### 7.1 Entidades existentes a reutilizar
- `organizations`: empresa/espaço.
- `organization_members`: associação de utilizadores e papéis.
- `organization_subscriptions`: plano e estado de subscrição.
- `contacts`, `deals`, `tasks`, `payments`: CRM e operação comercial.
- `projects`, `project_expenses`, `proposals`: execução e compromissos já existentes.

Não criar tabelas duplicadas para funcionalidades que já existem.

### 7.2 Novas entidades da primeira fundação
- `company_profiles`: perfil e configuração da empresa.
- `departments`: departamentos configuráveis.
- `employees`: directório de colaboradores, com associação opcional a utilizador.
- `meetings`: agenda, acta e decisões.
- `meeting_attendees`: participantes.
- `cashflow_entries`: livro de entradas e saídas.
- `financial_forecasts`: previsões mensais e cenários.

### 7.3 Segurança obrigatória
- Row Level Security activada em todas as tabelas novas.
- Todas as linhas ligadas a `organization_id`.
- Chaves estrangeiras compostas para impedir ligar funcionário/reunião de outra empresa.
- Políticas baseadas em `auth.uid()` e associação real a `organization_members`.
- Separação entre leitura, criação, edição e anulação.
- Registo de auditoria para movimentos financeiros.
- Sem service-role no browser.
- Sem políticas públicas permissivas.
- Testes com dois utilizadores e duas empresas diferentes.
- Testes negativos: utilizador A não lê nem altera qualquer registo da empresa B.

A Sellmore só poderá operar como prestadora de gestão com acesso delegado, nunca por uma excepção global de RLS.

## 8. Modelo comercial e acesso

A oferta pode evoluir para três níveis, a validar com custos reais de alojamento, suporte e armazenamento:

- **Launch:** um fundador, perfil de empresa, departamentos essenciais, tarefas, reuniões básicas e controlo de caixa limitado.
- **Team:** mais colaboradores, permissões por função, reuniões, relatórios e previsões.
- **Growth:** automações, dashboards avançados, integrações, mais armazenamento e apoio de gestão opcional.

Não fixar preços antes de medir custos de infraestrutura, suporte, limites de uso e capacidade operacional. Um plano gratuito pode existir com limites claros, sem prometer serviços físicos ou legais incluídos.

## 9. Roadmap de construção

### Fase 1 — Fundação multiempresa
- Rever criação de empresa e onboarding.
- Garantir um espaço privado por empresa.
- Criar perfil da empresa e departamentos padrão.
- Criar directório de colaboradores.
- Testar isolamento RLS e selecção da empresa activa.

**Critério de saída:** duas empresas de teste com proprietários diferentes não conseguem aceder aos dados uma da outra.

### Fase 2 — Equipa e reuniões
- Gestão de colaboradores.
- Convites e aceitação de membros.
- Papéis e permissões por módulo.
- Calendário, agenda, actas e tarefas resultantes.

**Critério de saída:** um gestor consegue agendar uma reunião, convidar a equipa e converter decisões em tarefas.

### Fase 3 — Finanças e previsões
- Livro de caixa com auditoria.
- Categorias e movimentos por moeda.
- Orçamento e cenários de previsão.
- Comparação previsto vs. realizado.

**Critério de saída:** saldo e relatórios reconciliam com os movimentos de teste e não misturam moedas.

### Fase 4 — Relatórios e gestão executiva
- Relatório mensal da empresa.
- Indicadores por departamento.
- Exportação PDF/CSV.
- Alertas e histórico.

**Critério de saída:** relatórios reproduzíveis, com origem e período identificados.

### Fase 5 — Ecossistema Sellmore
- Acesso delegado de consultores Sellmore.
- Serviços recorrentes de gestão.
- Integrações e API.
- Marketplace de parceiros especializados.
- Serviços adicionais apenas com escopo e responsabilidade definidos.

## 10. O que foi iniciado nesta entrega

Foi preparada a primeira migração de fundação para:
- perfil de empresa;
- departamentos padrão;
- directório de colaboradores;
- reuniões e participantes;
- livro de movimentos de caixa;
- previsões financeiras;
- políticas RLS e validações por empresa.

A migração deve ser revista e testada num ambiente de desenvolvimento antes de ser aplicada. Não foi aplicada à base de dados de produção e não altera dados existentes.

A interface completa destes módulos ainda será construída em fases seguintes. A existência de tabelas não deve ser apresentada ao utilizador como funcionalidade já disponível.

## 11. Critérios de aceitação globais

- Um novo utilizador consegue criar o seu espaço empresarial.
- A empresa tem perfil, departamentos e proprietário.
- O proprietário pode convidar e gerir colaboradores.
- A equipa pode agendar reuniões e documentar decisões.
- Os movimentos de caixa têm histórico auditável.
- As previsões distinguem cenários e premissas.
- Os relatórios são calculados a partir dos registos reais.
- O acesso é isolado por empresa.
- A interface mantém o design actual da Sellmore.
- O produto não confunde escritório virtual com constituição legal de empresa.

## 12. Fontes

- My Company HQ — Virtual Business Management: https://mycompanyhq.online/
- Zoho One — plataforma integrada: https://www.zoho.com/one/
- Zoho One — áreas funcionais, colaboração e implementação: https://www.zoho.com/one/overview.html
- Odoo — plataforma de aplicações empresariais: https://www.odoo.com/erp
- Odoo — documentação de contabilidade, relatórios, orçamentos e multiempresa: https://www.odoo.com/documentation/19.0/applications/finance/accounting.html

**Decisão de produto:** a Sellmore será a infraestrutura de empresas virtuais para empreendedores e pequenas empresas. Cada cliente terá o seu espaço privado, equipa e operação. O produto será construído por fases, com isolamento multiempresa e rastreabilidade financeira desde a fundação.


## 13. Primeira implementação de interface — 1 de Janeiro de 2027

Foi iniciada a implementação no código da aplicação, mantendo os componentes visuais e a navegação já existentes:

- `/empresa`: painel central do workspace, com estado da empresa, departamentos, equipa, reuniões, caixa e previsões.
- `/empresa/equipa`: directório de colaboradores e formulário para registo interno.
- `/empresa/reunioes`: criação e listagem de reuniões, agenda e link de videoconferência externo.
- `/empresa/financas`: registo de entradas e saídas, com moeda e categoria.
- `/empresa/previsoes`: registo de cenários mensais conservador, base e optimista.
- Navegação lateral actualizada com a secção “Gestão Empresarial”.
- Acções de escrita verificam a associação do utilizador e a função de gestor antes de inserir dados.
- A interface apresenta aviso quando as tabelas da migração ainda não estão disponíveis.

**Limites desta entrega:** o registo de colaborador é um directório interno; não envia convites nem cria contas de acesso. As reuniões guardam agenda e link externo; não incluem videoconferência nativa. Os relatórios avançados, exportações e fluxos de convite permanecem por implementar. A migração continua sem aplicação em produção.

**Próxima validação obrigatória:** concluir o build do commit mais recente, aplicar a migração apenas num projecto Supabase de desenvolvimento e testar dois workspaces distintos, permissões de owner/manager e isolamento de dados antes de qualquer aplicação em produção.


### Revisão adicional de segurança — 1 de Janeiro de 2027

A migração foi endurecida antes da aplicação: a função `SECURITY DEFINER` de verificação de gestor passa a residir no schema não exposto `private`; a função pública usada pelo RPC é apenas `SECURITY INVOKER`; o helper também rejeita sessões anónimas; e os privilégios `PUBLIC`/`anon` são explicitamente revogados nas novas tabelas, concedendo acesso de tabela apenas a `authenticated`, sempre sujeito a RLS. A documentação actual do Supabase separa privilégios SQL de políticas RLS e recomenda não colocar funções `SECURITY DEFINER` em schemas expostos. Esta revisão ainda precisa de teste numa base de desenvolvimento antes de ser aplicada.
