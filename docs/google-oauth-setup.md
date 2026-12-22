# Configurar Google OAuth no Supabase

A aplicação +SALES OS já tem o fluxo de autenticação Google preparado. Falta inserir as credenciais OAuth no painel Supabase.

## 1. Google Cloud Console
Cria ou seleciona um projeto OAuth e configura o ecrã de consentimento. Cria um OAuth Client ID do tipo **Web application**.

No campo **Authorized redirect URI**, adiciona exatamente:

`https://ekrzhenabbryggnwvuix.supabase.co/auth/v1/callback`

Copia o Client ID e o Client Secret gerados.

## 2. Supabase
Abre o projeto [plus-sales-os no Supabase](https://supabase.com/dashboard/project/ekrzhenabbryggnwvuix).

Vai a **Authentication → Sign In / Providers → Google**:
- Ativa Google.
- Cola o Client ID.
- Cola o Client Secret.
- Guarda as alterações.

Não coloques o Client Secret no GitHub, no código frontend ou nesta conversa.

## 3. URL Configuration
Em **Authentication → URL Configuration**, define:

**Site URL**
`https://plus-sales-os.vercel.app`

**Redirect URLs**
`https://plus-sales-os.vercel.app/auth/callback`

Se também fores testar localmente, adiciona:
`http://localhost:3000/auth/callback`

## 4. Verificação
Depois de guardar as credenciais:
1. Abre https://plus-sales-os.vercel.app/login
2. Seleciona **Continuar com Google**.
3. Autoriza a aplicação.
4. Deves regressar à +SALES OS. Se for a primeira entrada, o sistema encaminha-te para criar o espaço de trabalho.

Se houver erro, confirma que o URI no Google coincide exatamente com o callback do Supabase e que o URL de callback da aplicação está na allowlist do Supabase.
