function parseRSSItems(xml, keyword) {
  const articles = [];
  const itemRegex = /<item>([\s\S]*?)<\/item>/gi;
  let match;

  while ((match = itemRegex.exec(xml)) !== null) {
    const block = match[1];

    const title = block.match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/)?.[1]?.trim();
    if (!title || title.length < 5) continue;

    const link = block.match(/<link>([\s\S]*?)<\/link>/)?.[1]?.trim();
    const source = block.match(/<source[^>]*>([\s\S]*?)<\/source>/)?.[1]?.trim()
      || block.match(/<source[^>]*url="https?:\/\/([^"\/]+)/)?.[1]
      || "—";
    const pubDate = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1]?.trim();

    let tanggal = "—";
    if (pubDate) {
      try {
        const d = new Date(pubDate);
        const now = new Date();
        const diffMs = now - d;
        const diffMin = Math.floor(diffMs / 60000);
        const diffHrs = Math.floor(diffMs / 3600000);
        if (diffMin < 60) {
          tanggal = `${diffMin} menit lalu`;
        } else if (diffHrs < 24) {
          tanggal = `${diffHrs} jam lalu`;
        } else {
          tanggal = d.toLocaleDateString("id-ID", {
            day: "2-digit", month: "short", year: "numeric",
          });
        }
      } catch { tanggal = pubDate; }
    }

    articles.push({
      judul: title,
      media: source,
      tanggal,
      url: link || "",
      keyword,
    });
  }

  return articles;
}

export async function POST(request) {
  try {
    const { keywords } = await request.json();

    if (!keywords || !Array.isArray(keywords) || keywords.length === 0) {
      return Response.json({ error: "Minimal satu keyword diperlukan." }, { status: 400 });
    }

    const allArticles = [];

    for (const keyword of keywords.slice(0, 3)) {
      const rssUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(keyword + ' when:1d')}&hl=id&gl=ID&ceid=ID:id`;

      let res;
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 15000);
        res = await fetch(rssUrl, { signal: controller.signal });
        clearTimeout(timer);
      } catch (err) {
        if (err.name === "AbortError") {
          return Response.json({ error: "Timeout — Google News RSS tidak merespons dalam 15 detik." }, { status: 504 });
        }
        throw err;
      }

      if (!res.ok) {
        const body = await res.text().catch(() => "");
        return Response.json(
          { error: `Google News RSS error ${res.status}: ${body.slice(0, 300) || res.statusText}` },
          { status: 502 }
        );
      }

      const xml = await res.text();
      console.log(`\n[Scraping RSS] keyword: "${keyword}" | panjang XML: ${xml.length} | <item>: ${(xml.match(/<item>/g) || []).length}`);

      const articles = parseRSSItems(xml, keyword);
      console.log(`[Scraping RSS] artikel di-parse: ${articles.length}`);
      allArticles.push(...articles);

      // Hard cap total artikel
      if (allArticles.length >= 10) break;
    }

    if (allArticles.length === 0) {
      return Response.json(
        { error: "Tidak ada artikel ditemukan dari Google News RSS." },
        { status: 200 }
      );
    }

    return Response.json({ articles: allArticles.slice(0, 10) });
  } catch (err) {
    return Response.json({ error: err.message || "Terjadi kesalahan server." }, { status: 500 });
  }
}
