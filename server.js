const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// ─── Hardcoded ZIP → Price Rules ────────────────────────────────────────────
const ZIP_PRICES = {
  "75028": 1499,
  "10001": 1699,
  "90210": 1799,
};

const DEFAULT_PRICE = 999; // fallback for any ZIP not listed

// ─── Health Check ────────────────────────────────────────────────────────────
app.get("/", (req, res) => {
  res.json({ status: "ZIP Pricing API is running 🚀" });
});

// ─── Main Pricing Endpoint ───────────────────────────────────────────────────
// POST /api/price
// Body: { zipCode: "75028", productId: "123456789", variantId: "987654321" }
app.post("/api/price", (req, res) => {
  const { zipCode, productId, variantId } = req.body;

  if (!zipCode) {
    return res.status(400).json({ error: "zipCode is required" });
  }

  const cleanZip = String(zipCode).trim();

  if (!/^\d{5}$/.test(cleanZip)) {
    return res.status(400).json({ error: "Please enter a valid 5-digit US ZIP code" });
  }

  const price = ZIP_PRICES[cleanZip] ?? DEFAULT_PRICE;
  const isCustomPrice = cleanZip in ZIP_PRICES;

  console.log(`[${new Date().toISOString()}] ZIP: ${cleanZip} → $${price} | Product: ${productId || "N/A"} | Variant: ${variantId || "N/A"}`);

  res.json({
    zipCode: cleanZip,
    price,
    formattedPrice: `$${price.toLocaleString()}`,
    isCustomPrice,
    productId: productId || null,
    variantId: variantId || null,
  });
});

// ─── GET version (for easy browser testing) ──────────────────────────────────
// GET /api/price?zipCode=75028
app.get("/api/price", (req, res) => {
  const { zipCode, productId, variantId } = req.query;

  if (!zipCode) {
    return res.status(400).json({ error: "zipCode query param is required" });
  }

  const cleanZip = String(zipCode).trim();

  if (!/^\d{5}$/.test(cleanZip)) {
    return res.status(400).json({ error: "Please enter a valid 5-digit US ZIP code" });
  }

  const price = ZIP_PRICES[cleanZip] ?? DEFAULT_PRICE;
  const isCustomPrice = cleanZip in ZIP_PRICES;

  res.json({
    zipCode: cleanZip,
    price,
    formattedPrice: `$${price.toLocaleString()}`,
    isCustomPrice,
    productId: productId || null,
    variantId: variantId || null,
  });
});

app.listen(PORT, () => {
  console.log(`\n✅  ZIP Pricing API running at http://localhost:${PORT}`);
  console.log(`📋  Test it: http://localhost:${PORT}/api/price?zipCode=75028\n`);
});
