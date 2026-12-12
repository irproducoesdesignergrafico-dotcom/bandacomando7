export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/health") {
      return Response.json({
        ok: true,
        kvBound: Boolean(env.COMANDO7_KV),
        hasAdminUser: Boolean(env.ADMIN_USER),
        hasAdminPass: Boolean(env.ADMIN_PASS),
        hasAdminSecret: Boolean(env.ADMIN_SECRET)
      });
    }

    return env.ASSETS.fetch(request);
  }
};