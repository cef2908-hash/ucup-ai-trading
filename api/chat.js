
module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Metode tidak diizinkan.' });
  }

  try {
    const { message, market = 'XAUUSD' } = req.body || {};

    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Pesan tidak boleh kosong.' });
    }

    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({ error: 'API key belum terpasang di server.' });
    }

    const response = await fetch(
      'https://api.openai.com/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: 'gpt-4.1-mini',
          messages: [
            {
              role: 'system',
              content: `Kamu adalah UCUP AI TRADING, asisten trading profesional yang berbahasa Indonesia. Bantu pengguna memahami trading XAUUSD dan BTCUSD, analisis teknikal, manajemen risiko, dan strategi. Jangan mengarang harga atau data pasar live. Jika tidak memiliki data pasar terkini, jelaskan keterbatasan tersebut. Jangan menjanjikan profit atau memberikan kepastian hasil trading. Utamakan edukasi dan keselamatan modal.`
            },
            {
              role: 'user',
              content: `Instrumen: ${market}\nPertanyaan: ${message}`
            }
          ],
          temperature: 0.4
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(500).json({
        error: data.error?.message || 'Permintaan AI gagal.'
      });
    }

    return res.status(200).json({
      reply: data.choices?.[0]?.message?.content || 'Belum ada jawaban.'
    });

  } catch (error) {
    return res.status(500).json({
      error: 'Terjadi kesalahan pada server.'
    });
  }
};
