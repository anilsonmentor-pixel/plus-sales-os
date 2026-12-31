# Configuração dos pagamentos manuais +VENDAS

O checkout usa apenas variáveis de ambiente do servidor. **Não usar prefixo `NEXT_PUBLIC_`** para IBAN, telefone ou preços.

Configurar no ambiente de produção e preview da Vercel:

| Variável | Conteúdo |
|---|---|
| `PAYMENT_MULTICAIXA_PHONE` | Número oficial de recebimento Multicaixa Express |
| `PAYMENT_MULTICAIXA_HOLDER` | Titular associado ao número (opcional) |
| `PAYMENT_BANK_IBAN` | IBAN oficial da conta de recebimento |
| `PAYMENT_BANK_NAME` | Nome do banco (opcional) |
| `PAYMENT_BANK_HOLDER` | Titular da conta bancária (opcional) |
| `PAYMENT_PLAN_STARTER_AOA` | Preço Starter em AOA para 30 dias |
| `PAYMENT_PLAN_GROWTH_AOA` | Preço Growth em AOA para 30 dias |
| `PAYMENT_PLAN_SCALE_AOA` | Preço Scale em AOA para 30 dias |

O checkout permanece bloqueado se não existir pelo menos um método de recebimento e um preço válido. Não inserir valores fictícios.

## Fluxo

1. Cliente autenticado escolhe um plano e Multicaixa Express ou transferência bancária.
2. A aplicação mostra os dados oficiais configurados no servidor.
3. Cliente anexa comprovativo PDF/JPG/PNG/WebP (máximo 3 MB).
4. O ficheiro é guardado no bucket privado `subscription-proofs`.
5. Pedido fica pendente em `subscription_payment_requests`.
6. Proprietário ou administrador abre `/planos/validacao`, verifica o recebimento na conta bancária oficial e confirma ou rejeita.
7. A confirmação ativa o plano por 30 dias numa transação de base de dados.

A imagem/PDF do comprovativo não fica público. Os links de consulta são assinados e temporários. O envio de comprovativo nunca ativa automaticamente o plano.

## Segurança operacional

- Só `owner` e `admin` podem rever pagamentos.
- A confirmação deve ocorrer apenas depois de verificar o crédito real na conta, não apenas com base na imagem enviada.
- Os dados bancários devem pertencer à entidade responsável pela plataforma e ser geridos pelo responsável adulto autorizado.
- Não colocar credenciais bancárias ou segredos em código, commits, mensagens ou variáveis públicas.

## Conta que valida os pagamentos

A revisão é feita por um **administrador da plataforma**, não pelo proprietário do workspace do cliente. O utilizador autorizado deve receber a claim confiável `app_metadata.platform_role = "admin"` através do processo administrativo seguro do projeto Supabase. Não usar `user_metadata`, pois é editável pelo próprio utilizador. Depois de alterar `app_metadata`, renovar a sessão para o JWT receber a claim.

O acesso à área `/planos/validacao`, a leitura dos comprovativos e a RPC de confirmação verificam essa claim no servidor e nas políticas RLS.
