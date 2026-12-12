export async function onRequestPost({ request, env }) {
  try {
    const { username, password } = await request.json();
    const validUser = env.ADMIN_USER;
    const validPass = env.ADMIN_PASS;
    const secret = env.ADMIN_SECRET;

    if (!validUser || !validPass || !secret) {
      return new Response(JSON.stringify({ error: "Variáveis de admin não configuradas" }), { status: 500 });
    }

    if (username !== validUser || password !== validPass) {
      return new Response(JSON.stringify({ error: "Credenciais inválidas" }), { status: 401 });
    }

    const token = btoa(`${username}:${Date.now()}:${secret}`);
    return new Response(JSON.stringify({ token }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  } catch {
    return new Response(JSON.stringify({ error: "Requisição inválida" }), { status: 400 });
  }
}