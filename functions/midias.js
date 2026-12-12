const DEFAULT_MIDIAS = [
  {
    id: "alerta-bahia-manga-103-2026",
    title: "Banda Comando 7 rouba a cena ao lado de Silvano Sales na festa dos 103 anos de Manga (MG)",
    source: "Alerta Bahia",
    date: "08/09/2026",
    description: "Cobertura da apresentação da Banda Comando 7 na programação comemorativa dos 103 anos de Manga (MG), destacando a energia do grupo no palco.",
    url: "https://alertabahia.com.br/banda-comando-7-rouba-a-cena-ao-lado-de-silvano-sales-na-festa-dos-103-anos-de-manga-mg/",
    cover: "Imagens e Logos/capa_galeria_fotos.png",
    published: true,
    timestamp: 1788873600000
  }
];

function isAuthorized(request, env) {
  const auth = request.headers.get("Authorization") || "";
  if (!auth.startsWith("Bearer ") || !env.ADMIN_SECRET) return false;
  const token = auth.slice(7).trim();
  try {
    const decoded = atob(token);
    return decoded.endsWith(":" + env.ADMIN_SECRET) && decoded.startsWith((env.ADMIN_USER || "") + ":");
  } catch {
    return false;
  }
}

async function readMidias(env) {
  if (!env.COMANDO7_KV) return DEFAULT_MIDIAS;
  const raw = await env.COMANDO7_KV.get("midias_v1");
  if (!raw) {
    await env.COMANDO7_KV.put("midias_v1", JSON.stringify(DEFAULT_MIDIAS));
    return DEFAULT_MIDIAS;
  }
  return JSON.parse(raw);
}

async function writeMidias(env, list) {
  if (env.COMANDO7_KV) {
    await env.COMANDO7_KV.put("midias_v1", JSON.stringify(list));
  }
}

export async function onRequest({ request, env }) {
  const method = request.method.toUpperCase();
  let midias = await readMidias(env);

  if (method === "GET") {
    return new Response(JSON.stringify({ midias }), {
      headers: { "Content-Type": "application/json" }
    });
  }

  if (!isAuthorized(request, env)) {
    return new Response(JSON.stringify({ error: "Não autorizado" }), { status: 401 });
  }

  const body = method === "DELETE" || method === "POST" || method === "PUT"
    ? await request.json()
    : {};

  if (method === "POST") {
    midias.unshift(body);
  } else if (method === "PUT") {
    midias = midias.map(item => item.id === body.id ? body : item);
  } else if (method === "DELETE") {
    midias = midias.filter(item => item.id !== body.id);
  } else {
    return new Response(JSON.stringify({ error: "Método não suportado" }), { status: 405 });
  }

  await writeMidias(env, midias);
  return new Response(JSON.stringify({ midias }), {
    headers: { "Content-Type": "application/json" }
  });
}