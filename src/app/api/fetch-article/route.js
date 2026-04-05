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

export async function POST(request) {
  try {
    const { url } = await request.json();
    if (!url) return Response.json({ error: "URL diperlukan." }, { status: 400 });

    const actualUrl = await resolveUrl(url);
    const article = await extract(actualUrl);

    if (!article || !article.content) {
      return Response.json({ error: "Konten artikel tidak ditemukan." }, { status: 200 });
    }

    // Strip HTML tags for plain text
    const text = article.content
      .replace(/<[^>]+>/g, "\n")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/\n{3,}/g, "\n\n")
      .trim();

    return Response.json({
      content: text,
      title: article.title || "",
      authors: article.author ? [article.author] : [],
    });
  } catch (err) {
    return Response.json({ error: err.message || "Terjadi kesalahan server." }, { status: 500 });
  }
}
