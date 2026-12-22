# Integrações +SALES OS

## Google Sheets
Sheets será uma camada de operação/relatórios, não a base transacional principal. A sincronização deverá usar OAuth Google ou uma conta de serviço gerida em backend, nunca credenciais no browser. Definir direção de sincronização, deduplicação por ID, logs e política de conflitos antes de ativar escrita bidirecional.

## Redes sociais
A publicação será feita apenas através de APIs oficiais e contas autorizadas. Cada canal exige app, permissões, revisão e tokens próprios. Não armazenar passwords das redes sociais. Começar por Meta (Facebook Pages e Instagram Professional), depois LinkedIn e os restantes canais conforme elegibilidade.

## Pagamentos Angola
Multicaixa Express/IBAN devem ser integrados através de um parceiro/gateway contratual com API e webhooks documentados. Transferência IBAN manual fica em estado pendente até reconciliação e validação administrativa. Nunca marcar pagamento como pago apenas porque o utilizador carregou um comprovativo.

## Login
Google e Facebook são suportados via Supabase OAuth após configuração no dashboard Supabase. Email/password está previsto. Login ChatGPT não é um método universal de autenticação de consumidor; só adicionar se existir um protocolo oficial compatível para o caso de uso. ChatGPT/OpenAI pode ser ligado como fornecedor de IA por API, que é diferente de autenticar utilizadores.
