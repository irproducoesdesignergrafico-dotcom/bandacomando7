const DEFAULT_GALLERIES = [
  {
    id: "manga-mg-2026",
    title: "COMANDO 7 EM MANGA – MG",
    city: "Manga",
    state: "MG",
    photographer: "Pablo Gondim Fotografia",
    url: "https://pablogondimfotografia.wfolio.pro/disk/comando-7-6cw5v8",
    cover: "Imagens e Logos/capa_galeria_fotos.png",
    featured: true,
    published: true,
    createdAt: 1770000000000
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

async function readGalleries(env) {
  if (!env.COMANDO7_KV) return DEFAULT_GALLERIES;
  const raw = await env.COMANDO7_KV.get("galleries_v1");
  if (!raw) {
    await env.COMANDO7_KV.put("galleries_v1", JSON.stringify(DEFAULT_GALLERIES));
    return DEFAULT_GALLERIES;
  }
  return JSON.parse(raw);
}

async function writeGalleries(env, list) {
  if (env.COMANDO7_KV) {
    await env.COMANDO7_KV.put("galleries_v1", JSON.stringify(list));
  }
}

export async function onRequest({ request, env }) {
  const method = request.method.toUpperCase();
  let galleries = await readGalleries(env);

  if (method === "GET") {
    return new Response(JSON.stringify({ galleries }), {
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
    galleries.unshift(body);
  } else if (method === "PUT") {
    galleries = galleries.map(item => item.id === body.id ? body : item);
  } else if (method === "DELETE") {
    galleries = galleries.filter(item => item.id !== body.id);
  } else {
    return new Response(JSON.stringify({ error: "Método não suportado" }), { status: 405 });
  }

  await writeGalleries(env, galleries);
  return new Response(JSON.stringify({ galleries }), {
    headers: { "Content-Type": "application/json" }
  });
}