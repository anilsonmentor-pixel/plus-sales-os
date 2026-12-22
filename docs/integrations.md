# Integrações +SALES OS

## Google Sheets
Sheets será uma camada de operação/relatórios, não a base transacional principal. A sincronização deverá usar OAuth Google ou uma conta de serviço gerida em backend, nunca credenciais no browser. Definir direção de sincronização, deduplicação por ID, logs e política de conflitos antes de ativar escrita bidirecional.

## Redes sociais
O calendário editorial atual guarda rascunhos, textos, canais, campanhas, links de criativos e datas planeadas. Ainda não publica nem agenda diretamente nas plataformas. A publicação será feita apenas através de APIs oficiais e contas autorizadas. Cada canal exige app, permissões, revisão e tokens próprios. Não armazenar passwords das redes sociais. A ligação de cada canal deve ser implementada e testada antes de prometer publicação automática.

## Pagamentos Angola
Multicaixa Express/IBAN devem ser integrados através de um parceiro/gateway contratual com API e webhooks documentados. Transferência IBAN manual fica em estado pendente até reconciliação e validação administrativa. Nunca marcar pagamento como pago apenas porque o utilizador carregou um comprovativo.

## Login
O produto apresenta Google OAuth e email/palavra-passe. Google depende da configuração das credenciais OAuth e dos URLs de redirecionamento no Supabase. Facebook foi retirado do ecrã de login. O serviço de IA, quando adicionado, será uma integração separada da autenticação de utilizadores.
