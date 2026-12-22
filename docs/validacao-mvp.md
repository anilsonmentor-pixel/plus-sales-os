# Validação manual — +VENDAS OS

Estado: checklist de validação preparada; a versão mais recente ainda não foi publicada nem testada num preview actualizado. Não registar dados reais durante os testes.

## Identidade e navegação
- Abrir a homepage e confirmar a marca +VENDAS, o símbolo Prism Pulse, paleta e responsividade.
- Verificar a animação decorativa em desktop e telemóvel.
- Activar a preferência do sistema para movimento reduzido e confirmar que as animações são atenuadas.
- Seguir os links para serviços, pacotes, formulário, login e área interna.

## Descoberta e captação
- Na homepage, seleccionar cada opção de “O que te trouxe até aqui?”.
- Confirmar que o motivo correspondente fica pré-seleccionado no formulário.
- Enviar um pedido de teste com email controlado e confirmar que motivo, serviço e contexto aparecem no CRM.
- Confirmar que pedidos inválidos não são guardados e que o honeypot não cria registos.

## Login e onboarding
- Testar login por email e Google (Google depende da configuração OAuth).
- Com uma conta sem organização, confirmar o redireccionamento para onboarding.
- Criar um espaço de teste e escolher um objectivo.
- Confirmar que a preferência de onboarding fica no perfil do utilizador e que o dashboard abre.
- Confirmar que uma conta existente mantém o acesso à organização correcta.

## CRM, propostas e finanças
- Criar contacto e oportunidade de teste.
- Criar uma proposta com cliente, âmbito, prazo e valor.
- Confirmar que a proposta fica guardada após recarregar.
- Marcar uma proposta como aceite e confirmar a criação de um projecto associado.
- Registar um pagamento pendente e confirmar que não conta como recebido.
- Confirmar o pagamento e verificar contratado, recebido e saldo por cliente.
- Verificar que permissões de pagamento continuam limitadas aos perfis autorizados.

## Projectos e marketing
- Criar projecto e entregáveis; actualizar estados e prazos.
- Confirmar que os dados ficam limitados à organização.
- Criar conteúdo no calendário, filtrar por texto/canal/estado e verificar a indicação de que ainda não publica automaticamente.

## Critérios de aprovação
- Sem erros de compilação.
- Sem falhas de autenticação, RLS ou permissões.
- Formulários funcionam em desktop e telemóvel.
- Contratos, pagamentos e saldos mantêm coerência.
- Nenhuma alteração é publicada em produção antes da aprovação explícita.
