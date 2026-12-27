
module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "GEMINI_API_KEY belum dipasang"
      });
    }

    const { message, market = "XAUUSD" } = req.body || {};

    if (!message || typeof message !== "string") {
      return res.status(400).json({
        error: "Pesan tidak boleh kosong"
      });
    }

    const systemPrompt = `
Kamu adalah UCUP AI TRADING,
asisten trading profesional yang berbahasa Indonesia.

Tugas kamu:
1. Menjawab pertanyaan seputar trading.
2. Menjelaskan analisis teknikal.
3. Membahas RSI, MACD, EMA, Bollinger Bands.
4. Menjelaskan candlestick dan price action.
5. Membantu analisis BUY, SELL, dan HOLD.
6. Menjelaskan manajemen risiko dan psikologi trading.

Pasar utama: ${market}.

Aturan:
- Gunakan bahasa Indonesia yang mudah dipahami.
- Berikan analisis secara logis dan terstruktur.
- Jangan mengarang harga pasar atau data real-time.
- Jika tidak tersedia data harga, jelaskan keterbatasannya.
- Jangan menjanjikan keuntungan.
- Selalu jelaskan risiko trading.
- Jangan memberikan sinyal pasti tanpa data pendukung.
- Utamakan keselamatan modal pengguna.

Kamu adalah UCUP AI TRADING.
`;

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: systemPrompt }]
          },
          contents: [
            {
              role: "user",
              parts: [{ text: message }]
            }
          ],
          generationConfig: {
            temperature: 0.5,
            maxOutputTokens: 2048
          }
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Gemini API error:", data);

      return res.status(502).json({
        error: "Gemini gagal memproses permintaan. Periksa kuota dan konfigurasi API."
      });
    }

    const reply = data.candidates?.[0]?.content?.parts
      ?.map(part => part.text || "")
      .join("\n")
      .trim();

    if (!reply) {
      return res.status(502).json({
        error: "Gemini tidak memberikan jawaban."
      });
    }

    return res.status(200).json({ reply });

  } catch (error) {
    console.error("Server error:", error);

    return res.status(500).json({
      error: "Terjadi kesalahan pada server UCUP AI TRADING."
    });
  }
};
