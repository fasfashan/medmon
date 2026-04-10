// Max duration for serverless deployment (Next.js App Router)
export const maxDuration = 120;

const APIFY_BASE = "https://api.apify.com/v2";

function getYesterdayDate() {
  const d = new Date(Date.now() - 24 * 60 * 60 * 1000);
  return d.toISOString().slice(0, 10); // YYYY-MM-DD
}

function isWithin24Hours(isoString) {
  if (!isoString) return true;
  try {
    const d = new Date(isoString);
    if (isNaN(d)) return true;
    return Date.now() - d.getTime() <= 24 * 60 * 60 * 1000;
  } catch {
    return true;
  }
}

/**
 * Apify actor configs per platform.
 * actorId format: "username~actor-name" (tilde = slash in the API URL path)
 */
const PLATFORMS = {
  twitter: {
    label: "Twitter / X",
    actorId: "apidojo~tweet-scraper",
    buildInput: (keywords) => ({
      searchTerms: keywords.slice(0, 3).map((k) => `${k} since:${getYesterdayDate()}`),
      maxItems: 10,
      lang: "id",
      twitterContent: ["tweets"],
    }),
    normalize: (item) => ({
      username: item.author?.userName || item.author?.name || "—",
      konten: item.text || "",
      url: item.url || (item.id ? `https://x.com/i/web/status/${item.id}` : ""),
      tanggalRaw: item.createdAt || "",
      likes: item.likeCount || 0,
      komentar: item.replyCount || 0,
      shares: item.retweetCount || 0,
    }),
  },

  instagram: {
    label: "Instagram",
    actorId: "apify~instagram-hashtag-scraper",
    buildInput: (keywords) => ({
      // Hashtags must not contain spaces or "#"
      hashtags: keywords.slice(0, 3).map((k) => k.replace(/^#/, "").replace(/\s+/g, "")),
      resultsLimit: 10,
    }),
    normalize: (item) => ({
      username: item.ownerUsername || item.username || "—",
      konten: item.caption || item.alt || "",
      url: item.url || (item.shortCode ? `https://instagram.com/p/${item.shortCode}` : ""),
      tanggalRaw: item.timestamp || "",
      likes: item.likesCount || 0,
      komentar: item.commentsCount || 0,
      shares: 0,
    }),
  },

  tiktok: {
    label: "TikTok",
    actorId: "clockworks~tiktok-scraper",
    buildInput: (keywords) => ({
      searchQueries: keywords.slice(0, 3),
      maxItems: 10,
      resultsPerPage: 10,
    }),
    normalize: (item) => ({
      username: item.authorMeta?.name || item.authorMeta?.nickName || "—",
      konten: item.text || item.desc || "",
      url: item.webVideoUrl || item.videoUrl || "",
      tanggalRaw:
        item.createTimeISO ||
        (item.createTime ? new Date(item.createTime * 1000).toISOString() : ""),
      likes: item.diggCount || 0,
      komentar: item.commentCount || 0,
      shares: item.shareCount || 0,
    }),
  },

  threads: {
    label: "Threads",
    actorId: "watcher.data~search-threads-by-keywords",
    buildInput: (keywords) => ({
      keywords: keywords.slice(0, 3),
      maxItemsPerKeyword: 10,
      sortByRecent: true,
    }),
    normalize: (item) => ({
      username: item.author || "—",
      konten: item.text || "",
      url: item.url || "",
      tanggalRaw: item.created_at || "",
      likes: item.like_count || 0,
      komentar: item.reply_count || 0,
      shares: item.repost_count || 0,
    }),
  },
};

function formatTanggal(isoString) {
  if (!isoString) return "—";
  try {
    const d = new Date(isoString);
    if (isNaN(d)) return "—";
    const now = new Date();
    const diffMs = now - d;
    const diffMin = Math.floor(diffMs / 60000);
    const diffHrs = Math.floor(diffMs / 3600000);
    if (diffMin < 60) return `${diffMin} menit lalu`;
    if (diffHrs < 24) return `${diffHrs} jam lalu`;
    return d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
  } catch {
    return "—";
  }
}

/**
 * Calls an Apify actor synchronously and returns dataset items.
 * Uses the run-sync-get-dataset-items endpoint (blocks until run completes or times out).
 * timeout=90 tells Apify to wait up to 90s; our client AbortController gives 100s buffer.
 */
async function runApifyActor(actorId, input, token) {
  const url = `${APIFY_BASE}/acts/${actorId}/run-sync-get-dataset-items?token=${token}&timeout=90&memory=256`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 100_000);

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error(`Apify ${res.status}: ${body.slice(0, 300) || res.statusText}`);
    }

    return res.json();
  } catch (err) {
    clearTimeout(timer);
    throw err;
  }
}

export async function POST(request) {
  const token = process.env.APIFY_TOKEN;
  if (!token) {
    return Response.json(
      { error: "APIFY_TOKEN belum dikonfigurasi di .env.local" },
      { status: 500 }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Request body tidak valid." }, { status: 400 });
  }

  const { keywords, platforms } = body;

  if (!keywords?.length) {
    return Response.json({ error: "Minimal satu keyword diperlukan." }, { status: 400 });
  }
  if (!platforms?.length) {
    return Response.json({ error: "Minimal satu platform dipilih." }, { status: 400 });
  }

  const validPlatforms = platforms.filter((p) => PLATFORMS[p]);
  if (!validPlatforms.length) {
    return Response.json({ error: "Platform tidak valid." }, { status: 400 });
  }

  // Run all selected platforms in parallel
  const results = await Promise.allSettled(
    validPlatforms.map(async (platform) => {
      const config = PLATFORMS[platform];
      const input = config.buildInput(keywords);
      const items = await runApifyActor(config.actorId, input, token);

      return (items || [])
        .map((item, idx) => {
          const normalized = config.normalize(item);
          return {
            id: `${platform}-${Date.now()}-${idx}`,
            platform,
            ...normalized,
            tanggal: formatTanggal(normalized.tanggalRaw),
            keyword: keywords[0],
          };
        })
        .filter((post) => isWithin24Hours(post.tanggalRaw));
    })
  );

  const posts = [];
  const errors = [];

  results.forEach((result, idx) => {
    if (result.status === "fulfilled") {
      posts.push(...result.value);
    } else {
      const platformLabel = PLATFORMS[validPlatforms[idx]].label;
      errors.push(`${platformLabel}: ${result.reason?.message || "Gagal scraping"}`);
    }
  });

  return Response.json({
    posts,
    ...(errors.length ? { errors } : {}),
  });
}
