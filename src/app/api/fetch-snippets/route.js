import { extract } from "@extractus/article-extractor";
import { GoogleDecoder } from "google-news-url-decoder";

const decoder = new GoogleDecoder();

async function resolveUrl(url) {
  if (url.includes("news.google.com")) {
    try {
      const result = await decoder.decode(url);
      if (result?.status && result.decoded_url) return result.decoded_url;
    } catch { /* fall through */ }
  }
  return url;
}

async function getSnippet(url) {
  try {
    const actualUrl = await resolveUrl(url);
    const article = await extract(actualUrl);
    if (!article?.content) return { url, snippet: "" };

    const text = article.content
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/\s+/g, " ")
      .trim();

    return { url, snippet: text.slice(0, 250) };
  } catch {
    return { url, snippet: "" };
  }
}

export async function POST(request) {
  try {
    const { urls } = await request.json();
    if (!urls || !Array.isArray(urls) || urls.length === 0) {
      return Response.json({ error: "URLs array diperlukan." }, { status: 400 });
    }

    // Process all URLs in parallel (max 10)
    const results = await Promise.allSettled(
      urls.slice(0, 10).map((url) => getSnippet(url))
    );

    const snippets = {};
    for (const r of results) {
      if (r.status === "fulfilled" && r.value.snippet) {
        snippets[r.value.url] = r.value.snippet;
      }
    }

    return Response.json({ snippets });
  } catch (err) {
    return Response.json({ error: err.message || "Gagal mengambil snippet." }, { status: 500 });
  }
}
