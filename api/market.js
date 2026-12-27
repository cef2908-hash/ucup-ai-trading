
module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({
      error: "Gunakan metode GET"
    });
  }

  try {
    const apiKey = process.env.TWELVE_DATA_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "API Key Twelve Data belum tersedia di Vercel"
      });
    }

    const symbol = String(req.query.symbol || "EUR/USD").toUpperCase();
    const interval = String(req.query.interval || "1h");

    const validSymbol = /^[A-Z0-9._-]+(\/[A-Z0-9._-]+)?$/;

    const validIntervals = [
      "1min", "5min", "15min", "30min",
      "1h", "4h", "1day", "1week"
    ];

    if (!validSymbol.test(symbol)) {
      return res.status(400).json({
        error: "Format simbol tidak valid"
      });
    }

    if (!validIntervals.includes(interval)) {
      return res.status(400).json({
        error: "Timeframe tidak didukung"
      });
    }

    const url = new URL(
      "https://api.twelvedata.com/time_series"
    );

    url.searchParams.set("symbol", symbol);
    url.searchParams.set("interval", interval);
    url.searchParams.set("outputsize", "100");
    url.searchParams.set("order", "DESC");

    const response = await fetch(url, {
      headers: {
        Authorization: "apikey " + apiKey
      }
    });

    const data = await response.json();

    if (!response.ok || data.status === "error" || data.code) {
      return res.status(502).json({
        error: data.message || "Gagal mengambil data pasar",
        provider_code: data.code || null
      });
    }

    return res.status(200).json({
      success: true,
      symbol: symbol,
      interval: interval,
      data: data
    });

  } catch (error) {
    console.error("Market API error:", error);

    return res.status(500).json({
      error: "Terjadi kesalahan saat mengambil data pasar"
    });
  }
};
