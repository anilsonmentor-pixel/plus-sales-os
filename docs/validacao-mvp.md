# Validação manual — +SALES OS
Estado: checklist proposta; não executada.

## Ambiente
Usar a pré-visualização da branch sales/servicos-mvp, não a produção. Confirmar que o ambiente de teste usa dados de teste antes de criar registos.

## Serviços e propostas
- Abrir /servicos e verificar os quatro serviços e os preços indicativos.
- Abrir Criar proposta; preencher cliente, âmbito, prazo e valor.
- Gerar, editar e voltar a gerar. Imprimir/guardar PDF e verificar o resultado.
- Verificar que campos obrigatórios impedem uma proposta incompleta.
- A proposta não é guardada no servidor; os dados perdem-se ao recarregar.

## Captação interna
- Abrir /servicos/novo-contacto sem sessão: deve encaminhar para login.
- Entrar com uma conta de teste com organização e abrir a página novamente.
- Registar um contacto fictício e confirmar que aparece no CRM da organização.
- Criar uma oportunidade associada ao contacto e verificar o pipeline.
- Confirmar que uma conta de outra organização não vê o registo.
- Verificar mensagens de erro se o registo falhar.

## Limites
Não existe ainda formulário público de captação, envio automático de propostas ou sincronização de redes sociais neste fluxo. Não foram executados testes de compilação ou de integração nesta etapa.
