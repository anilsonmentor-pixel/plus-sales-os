import { apiSuccess } from "@/lib/api/auth";

export async function GET() {
  return apiSuccess({
    name: "Sellmore API",
    version: "1.0",
    authentication: "Sessão Supabase ou API key Bearer sm_live_... (scopes read/write).",
    pagination: { page: 1, limit: 25, maximumLimit: 100 },
    endpoints: {
      account: ["GET /api/v1/me"],
      contacts: ["GET /api/v1/contacts", "POST /api/v1/contacts", "PATCH /api/v1/contacts/:id", "DELETE /api/v1/contacts/:id"],
      deals: ["GET /api/v1/deals", "POST /api/v1/deals", "PATCH /api/v1/deals/:id"],
      tasks: ["GET /api/v1/tasks", "POST /api/v1/tasks", "PATCH /api/v1/tasks/:id"],
      projects: ["GET /api/v1/projects", "POST /api/v1/projects", "PATCH /api/v1/projects/:id"]
    },
    documentation: "/openapi.json",
    note: "Todas as operações são limitadas à organização; operações administrativas exigem que o criador da API key tenha a função necessária."
  });
}
