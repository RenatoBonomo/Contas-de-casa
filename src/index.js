// Worker do Painel Financeiro: serve o app (public/) e guarda o estado no KV
// para sincronizar entre aparelhos. Só /api/* passa por aqui (run_worker_first).
const JSON_HEADERS = { "Content-Type": "application/json", "Cache-Control": "no-store" };
const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: JSON_HEADERS });

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/state") {
      if (!env.PAINEL_KV) return json({ error: "KV PAINEL_KV não vinculado" }, 503);

      if (request.method === "GET") {
        const raw = await env.PAINEL_KV.get("estado");
        return json({ state: raw ? JSON.parse(raw) : null });
      }

      if (request.method === "POST") {
        let body;
        try { body = await request.json(); } catch (e) { return json({ error: "JSON inválido" }, 400); }
        if (!body || typeof body.state !== "object" || body.state === null) return json({ error: "state ausente" }, 400);
        await env.PAINEL_KV.put("estado", JSON.stringify(body.state));
        return json({ ok: true });
      }

      return json({ error: "método não permitido" }, 405);
    }

    return env.ASSETS.fetch(request);
  },
};
