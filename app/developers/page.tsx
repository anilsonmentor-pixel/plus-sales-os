import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import WorkspaceShell from "@/app/components/workspace-shell";
import DeveloperConsole from "./developer-console";

export default async function DevelopersPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: membership, error } = await supabase
    .from("organization_members")
    .select("organization_id, role, organizations(name)")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();

  if (error) throw new Error("Não foi possível carregar o espaço de trabalho.");
  if (!membership) redirect("/onboarding");
  const organization = Array.isArray(membership.organizations) ? membership.organizations[0] : membership.organizations;
  const apiConfigured = Boolean(process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY);

  return <WorkspaceShell organizationName={organization?.name ?? "Minha empresa"} displayName={user.user_metadata?.full_name ?? user.email ?? "Utilizador"} role={membership.role}>
    <div className="developer-page">
      <header className="developer-header"><div><div className="crumb">Workspace <span>/</span> Developer Center</div><h1>Developer Center<span>.</span></h1><p>Conecta aplicações externas ao +VENDAS com credenciais, permissões e registos de utilização.</p></div><span className="developer-version">API VERSION 1</span></header>
      <div className="developer-banner"><span>⌘</span><div><b>Uma porta de entrada controlada para o teu negócio.</b><p>As aplicações só conseguem executar operações autorizadas para a organização que criou o token. O acesso directo à base de dados não é disponibilizado.</p></div></div>
      {apiConfigured ? <DeveloperConsole canManage={["owner","admin"].includes(membership.role)}/> : <section className="developer-config-warning" role="status"><b>Configuração necessária antes de activar a API</b><p>Adiciona <code>SUPABASE_SECRET_KEY</code> (preferencial) ou <code>SUPABASE_SERVICE_ROLE_KEY</code> nas variáveis de ambiente do projecto Vercel, para os ambientes necessários. Mantém esta chave exclusivamente no servidor: nunca uses o prefixo <code>NEXT_PUBLIC_</code> nem a partilhes no código ou no chat.</p><small>Depois de guardar a variável, cria um novo deployment para activar as rotas da API.</small></section>}
      <footer className="developer-footer">+VENDAS OS <span>DEVELOPER PLATFORM · API V1</span></footer>
    </div>
  </WorkspaceShell>;
}
