import { GoogleGenerativeAI } from "@google/generative-ai";

const SYSTEM_INSTRUCTION = `Kamu adalah analis media monitoring profesional yang bertugas membuat rangkuman harian pemberitaan media online Indonesia untuk klien korporat.

Tugasmu adalah membaca sejumlah artikel berita yang telah dikurasi, lalu menghasilkan rangkuman eksekutif yang komprehensif namun ringkas.

Aturan penting:
- Rangkuman harus fokus pada subjek/keyword yang dimonitor, bukan topik berita secara umum
- Kelompokkan temuan berdasarkan tema atau isu yang muncul
- Sebutkan sentimen dominan (positif/negatif/netral) secara keseluruhan maupun per isu jika berbeda
- Gunakan bahasa Indonesia profesional, formal namun mudah dipahami eksekutif
- Sertakan insight atau rekomendasi singkat jika relevan
- Kembalikan response HANYA dalam format JSON tanpa teks tambahan apapun`;

export async function POST(request) {
  try {
    const { proyek, keywords, articles } = await request.json();

    if (!proyek || !articles?.length) {
      return Response.json(
        { error: "Data proyek dan artikel wajib diisi." },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "your_gemini_api_key_here") {
      return Response.json(
        { error: "GEMINI_API_KEY belum dikonfigurasi di .env.local" },
        { status: 503 }
      );
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash-lite",
      systemInstruction: SYSTEM_INSTRUCTION,
      generationConfig: {
        responseMimeType: "application/json",
      },
    });

    // Format articles into concise input to stay within token limits
    const artikelText = articles
      .slice(0, 30) // cap at 30 articles to avoid token overflow
      .map((a, i) => {
        const sentimen = a.sentimen ? ` [${a.sentimen}]` : "";
        return `${i + 1}. ${a.judul}${sentimen}\n   Sumber: ${a.media || a.sumber || "—"} | ${a.tanggal || "—"}\n   ${(a.konten || "").slice(0, 300)}`;
      })
      .join("\n\n");

    const prompt = `Proyek yang dimonitor: ${proyek}
Keyword yang dipantau: ${(keywords || []).join(", ") || "—"}
Jumlah artikel: ${articles.length}
Tanggal rangkuman: ${new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}

Daftar artikel:
${artikelText}

---

Kembalikan HANYA JSON dengan struktur berikut:
{
  "ringkasan_eksekutif": "2-3 paragraf ringkasan utama dalam bahasa Indonesia",
  "sentimen_dominan": "Positif" | "Negatif" | "Netral",
  "statistik": {
    "total_artikel": <number>,
    "positif": <number>,
    "negatif": <number>,
    "netral": <number>
  },
  "isu_utama": [
    {
      "judul": "Nama isu/tema",
      "deskripsi": "1-2 kalimat penjelasan isu ini",
      "sentimen": "Positif" | "Negatif" | "Netral",
      "jumlah_artikel": <number>
    }
  ],
  "rekomendasi": "1-2 kalimat rekomendasi atau catatan penting untuk tim (opsional, boleh null)"
}`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const parsed = JSON.parse(text);

    return Response.json({ rangkuman: parsed });
  } catch (err) {
    if (err instanceof SyntaxError) {
      return Response.json(
        { error: "Respons AI tidak valid, coba lagi." },
        { status: 502 }
      );
    }
    if (err.status === 429 || err.message?.includes("429") || err.message?.includes("quota")) {
      return Response.json(
        { error: "Rate limit Gemini API tercapai, coba beberapa saat lagi." },
        { status: 429 }
      );
    }
    return Response.json(
      { error: err.message || "Terjadi kesalahan server." },
      { status: 500 }
    );
  }
}
