const express = require("express");
const fs = require("fs");
const path = require("path");
const router = express.Router();
const { mean } = require("../utils/stats");

const DATA_PATH = path.join(__dirname, "../../../data/items.json");

let cachedStats = null;

function invalidateCache() {
  cachedStats = null;
}

// Watch the data file,
// invalidate the cache whenever it changes on disk.
fs.watch(DATA_PATH, { persistent: false }, (eventType) => {
  if (eventType === "change") {
    invalidateCache();
  }
});

async function computeStats() {
  const raw = await fs.promises.readFile(DATA_PATH, "utf-8");
  const items = JSON.parse(raw);

  const total = items.length;
  const prices = items.map((item) => item.price ?? 0);
  const averagePrice = mean(prices);

  return { total, averagePrice };
}

// GET /api/stats
router.get("/", async (req, res, next) => {
  try {
    if (!cachedStats) {
      cachedStats = await computeStats();
    }
    res.json(cachedStats);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
