export async function onRequestGet({ request }) {
  const url = new URL(request.url).searchParams.get("url");
  if (!url) {
    return new Response(JSON.stringify({ error: "URL ausente" }), { status: 400 });
  }

  try {
    const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
    const html = await res.text();
    const getMeta = (name) => {
      const m = html.match(new RegExp(`<meta[^>]*(?:property|name)=["']${name}["'][^>]*content=["']([^"']*)["']`, "i"))
        || html.match(new RegExp(`<meta[^>]*content=["']([^"']*)["'][^>]*(?:property|name)=["']${name}["']`, "i"));
      return m ? m[1].trim() : "";
    };
    const titleTag = html.match(/<title[^>]*>([^<]*)<\/title>/i);
    const parsed = new URL(url);

    return new Response(JSON.stringify({
      title: getMeta("og:title") || (titleTag ? titleTag[1].trim() : ""),
      source: getMeta("og:site_name") || parsed.hostname.replace(/^www\./, ""),
      date: getMeta("article:published_time").slice(0, 10) || "",
      description: getMeta("og:description") || getMeta("description") || "",
      image: getMeta("og:image") || ""
    }), {
      headers: { "Content-Type": "application/json" }
    });
  } catch {
    return new Response(JSON.stringify({ error: "Falha ao ler link" }), { status: 500 });
  }
}