"use client";

import { useCallback, useEffect, useState } from "react";

type ApiKey = {
  id: string;
  name: string;
  key_prefix: string;
  scopes: string[];
  expires_at: string | null;
  revoked_at: string | null;
  last_used_at: string | null;
  request_count: number;
  created_at: string;
};

export default function DeveloperConsole({ canManage }: { canManage: boolean }) {
  const [keys, setKeys] = useState<ApiKey[]>([]);
  const [name, setName] = useState("");
  const [expiry, setExpiry] = useState("90");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [newToken, setNewToken] = useState("");
  const [copied, setCopied] = useState(false);

  const loadKeys = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/developer/keys", { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Não foi possível carregar as credenciais.");
      setKeys(result.keys ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao carregar credenciais.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadKeys(); }, [loadKeys]);

  async function createKey(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNewToken("");
    try {
      const response = await fetch("/api/developer/keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, scopes: ["inquiries:write"], expiresInDays: expiry === "never" ? null : Number(expiry) }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Não foi possível gerar o token.");
      setNewToken(result.token);
      setName("");
      await loadKeys();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao gerar token.");
    } finally {
      setSaving(false);
    }
  }

  async function revokeKey(id: string) {
    if (!window.confirm("Revogar esta credencial? As aplicações que a utilizam deixarão de conseguir aceder à API.")) return;
    setError("");
    try {
      const response = await fetch(`/api/developer/keys/${id}`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Não foi possível revogar o token.");
      await loadKeys();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao revogar token.");
    }
  }

  async function copyToken() {
    try {
      await navigator.clipboard.writeText(newToken);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setError("Não foi possível copiar automaticamente. Selecciona e copia o token.");
    }
  }

  return <div className="developer-console">
    {error && <div className="developer-alert error">{error}</div>}
    {newToken && <section className="developer-secret">
      <div><b>Token criado — copia-o agora.</b><p>Por segurança, o segredo completo não volta a ser apresentado. Guarda-o num gestor de segredos e nunca o coloques no código do browser.</p></div>
      <code>{newToken}</code>
      <button type="button" onClick={copyToken}>{copied ? "Copiado ✓" : "Copiar token"}</button>
    </section>}

    <div className="developer-grid">
      <section className="developer-card">
        <div className="developer-card-head"><span>01 / CREDENCIAIS</span><h2>Gerar token de API</h2><p>Cria uma credencial para um sistema externo autorizado a enviar pedidos comerciais para o teu CRM.</p></div>
        <form onSubmit={createKey} className="developer-form">
          <label>Nome da aplicação<input value={name} onChange={event => setName(event.target.value)} minLength={2} maxLength={80} placeholder="Ex.: Website institucional" required disabled={!canManage}/></label>
          <label>Permissão<select value="inquiries:write" disabled><option value="inquiries:write">Criar pedidos comerciais (inquiries:write)</option></select></label>
          <label>Validade<select value={expiry} onChange={event => setExpiry(event.target.value)} disabled={!canManage}><option value="30">30 dias</option><option value="90">90 dias</option><option value="365">1 ano</option><option value="never">Sem expiração</option></select></label>
          <button type="submit" disabled={!canManage || saving}>{saving ? "A gerar…" : "＋ Gerar token seguro"}</button>
        </form>
        <div className="developer-note">O segredo é gerado no servidor, guardado apenas como hash SHA-256 e apresentado uma única vez.</div>
      </section>

      <section className="developer-card developer-endpoint-card">
        <div className="developer-card-head"><span>02 / API REST V1</span><h2>Primeiro endpoint disponível</h2><p>Pedidos enviados por aplicações externas entram na tabela de pedidos comerciais da organização associada ao token.</p></div>
        <div className="developer-endpoint"><span>POST</span><code>/api/v1/inquiries</code></div>
        <p className="developer-mini-label">AUTENTICAÇÃO</p><pre><code>Authorization: Bearer pv_live_...</code></pre>
        <p className="developer-mini-label">CORPO JSON</p><pre><code>{`{
  "full_name": "Nome do cliente",
  "email": "cliente@exemplo.com",
  "phone": "+244...",
  "service": "Consultoria",
  "message": "Pedido de contacto..."
}`}</code></pre>
        <div className="developer-limits"><span>60 pedidos/minuto por token</span><span>HTTPS recomendado</span><span>Permissão: inquiries:write</span></div>
      </section>
    </div>

    <section className="developer-card developer-keys-card">
      <div className="developer-card-head developer-keys-heading"><div><span>03 / GESTÃO DE ACESSO</span><h2>Tokens e actividade</h2><p>Consulta as credenciais, a utilização e o estado de cada acesso.</p></div><button type="button" className="developer-refresh" onClick={() => void loadKeys()}>↻ Actualizar</button></div>
      {loading ? <p className="developer-empty">A carregar credenciais…</p> : keys.length === 0 ? <p className="developer-empty">Ainda não existem tokens. Gera o primeiro para ligar uma aplicação externa.</p> :
        <div className="developer-table-wrap"><table className="developer-table"><thead><tr><th>Aplicação</th><th>Token</th><th>Permissões</th><th>Pedidos</th><th>Última utilização</th><th>Estado</th><th></th></tr></thead><tbody>{keys.map(key => <tr key={key.id}><td><b>{key.name}</b><small>Criado em {new Date(key.created_at).toLocaleDateString("pt-PT")}</small></td><td><code>{key.key_prefix}••••••</code></td><td>{key.scopes.join(", ")}</td><td>{key.request_count}</td><td>{key.last_used_at ? new Date(key.last_used_at).toLocaleString("pt-PT") : "Nunca"}</td><td><span className={key.revoked_at ? "developer-status revoked" : key.expires_at && new Date(key.expires_at).getTime() < Date.now() ? "developer-status expired" : "developer-status active"}>{key.revoked_at ? "Revogado" : key.expires_at && new Date(key.expires_at).getTime() < Date.now() ? "Expirado" : "Activo"}</span></td><td>{!key.revoked_at && <button className="developer-revoke" type="button" onClick={() => void revokeKey(key.id)} disabled={!canManage}>Revogar</button>}</td></tr>)}</tbody></table></div>}
    </section>
    <section className="developer-next">
      <div><span>PRÓXIMA CAMADA</span><b>Webhooks, OAuth e permissões adicionais</b><p>Serão adicionados depois de validar esta primeira API e o fluxo de credenciais.</p></div>
      <span className="developer-planned">Planeado</span>
    </section>
  </div>;
}
