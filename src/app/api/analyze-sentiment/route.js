import { GoogleGenerativeAI } from "@google/generative-ai";

const SYSTEM_INSTRUCTION = `Kamu adalah analis media monitoring profesional yang berpengalaman menganalisis pemberitaan media online Indonesia. Tugasmu adalah menganalisis sentimen sebuah artikel berita KHUSUS terhadap subjek yang disebutkan — bukan sentimen artikel secara umum atau topiknya.

Aturan penting:
- Analisis hanya dari perspektif subjek yang dimonitor
- Abaikan sentimen terhadap pihak lain yang disebutkan dalam artikel
- Perhatikan nuansa bahasa Indonesia: "dipertanyakan", "menuai polemik", "menjadi sorotan" cenderung Negatif meskipun tidak eksplisit
- Bedakan antara subjek yang MELAKUKAN sesuatu vs subjek yang TERDAMPAK sesuatu
- Jika subjek tidak disebutkan secara signifikan, kembalikan sentimen Netral
- Kembalikan response HANYA dalam format JSON, tanpa teks tambahan apapun`;

export async function POST(request) {
  try {
    const { judul, konten, subjek } = await request.json();

    if (!judul || !konten || !subjek) {
      return Response.json(
        { error: "Field judul, konten, dan subjek wajib diisi." },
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
      model: "gemini-2.0-flash",
      systemInstruction: SYSTEM_INSTRUCTION,
      generationConfig: {
        responseMimeType: "application/json",
      },
    });

    const prompt = `Subjek yang dimonitor: ${subjek}
Judul artikel: ${judul}
Isi artikel:
${konten}

Kembalikan JSON dengan format:
{
  "sentimen": "Positif" | "Negatif" | "Netral",
  "confidence": <angka 0-100>,
  "alasan": "<maksimal 1 kalimat dalam Bahasa Indonesia>",
  "subjek_disebutkan": true | false
}`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const parsed = JSON.parse(text);

    // Validasi struktur response
    const sentimen = ["Positif", "Negatif", "Netral"].includes(parsed.sentimen)
      ? parsed.sentimen
      : "Netral";

    return Response.json({
      sentimen,
      confidence: typeof parsed.confidence === "number" ? parsed.confidence : null,
      alasan: parsed.alasan ?? null,
      subjek_disebutkan: parsed.subjek_disebutkan ?? true,
    });
  } catch (err) {
    // JSON parse error dari response AI
    if (err instanceof SyntaxError) {
      return Response.json(
        { error: "Respons AI tidak valid, coba lagi." },
        { status: 502 }
      );
    }
    // Rate limit dari Gemini API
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
