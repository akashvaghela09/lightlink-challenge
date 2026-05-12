const express = require("express");
const fs = require("fs");
const path = require("path");
const router = express.Router();
const DATA_PATH = path.join(__dirname, "../../../data/items.json");

let writeLock = Promise.resolve();

// Utility to read data
async function readData() {
  const raw = await fs.promises.readFile(DATA_PATH, "utf-8");
  return JSON.parse(raw);
}

async function writeData(data) {
  writeLock = writeLock.then(() =>
    fs.promises.writeFile(DATA_PATH, JSON.stringify(data, null, 2), "utf-8"),
  );
  return writeLock;
}

function validateItem(body) {
  const errors = [];
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return ["Request body must be a JSON object."];
  }
  if (typeof body.name !== "string" || body.name.trim() === "") {
    errors.push('"name" is required and must be a non-empty string.');
  }
  return errors;
}

// GET /api/items
// Query params: q (search)
// limit (max items)
// page (1-based), 
// pageSize (default 20)
router.get("/", async (req, res, next) => {
  try {
    const data = await readData();
    const { limit, q, page, pageSize } = req.query;
    let results = data;

    if (q) {
      const needle = q.toLowerCase();
      results = results.filter(
        (item) =>
          typeof item.name === "string" &&
          item.name.toLowerCase().includes(needle),
      );
    }

    if (limit !== undefined && page === undefined) {
      const n = parseInt(limit, 10);
      if (!Number.isFinite(n) || n < 0) {
        const err = new Error('"limit" must be a non-negative integer.');
        err.status = 400;
        throw err;
      }
      results = results.slice(0, n);
      return res.json(results);
    }

    // Pagination
    const size = Math.max(1, parseInt(pageSize, 10) || 20);
    const currentPage = Math.max(1, parseInt(page, 10) || 1);
    const total = results.length;
    const totalPages = Math.ceil(total / size);
    const start = (currentPage - 1) * size;
    const paginatedItems = results.slice(start, start + size);

    res.json({
      items: paginatedItems,
      pagination: {
        total,
        page: currentPage,
        pageSize: size,
        totalPages,
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/items/:id
router.get("/:id", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (!Number.isFinite(id)) {
      const err = new Error("Item ID must be an integer.");
      err.status = 400;
      throw err;
    }

    const data = await readData();
    const item = data.find((i) => i.id === id);
    if (!item) {
      const err = new Error("Item not found.");
      err.status = 404;
      throw err;
    }

    res.json(item);
  } catch (err) {
    next(err);
  }
});

// POST /api/items
router.post("/", async (req, res, next) => {
  try {
    const errors = validateItem(req.body);
    if (errors.length) {
      const err = new Error(errors.join(" "));
      err.status = 400;
      throw err;
    }

    const { name, ...rest } = req.body;
    const item = { ...rest, name: name.trim(), id: Date.now() };

    const data = await readData();
    data.push(item);
    await writeData(data);

    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
