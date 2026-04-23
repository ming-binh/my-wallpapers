import "dotenv/config";
import cors from "cors";
import express from "express";

const app = express();
const PORT = Number(process.env.PORT || 5000);
const WALLHAVEN_API_URL = process.env.WALLHAVEN_API_URL || "https://wallhaven.cc/api/v1/search";
const ALLOWED_IMAGE_HOSTS = new Set(
  (process.env.ALLOWED_IMAGE_HOSTS || "w.wallhaven.cc,th.wallhaven.cc")
    .split(",")
    .map((host) => host.trim())
    .filter(Boolean)
);
const CORS_ORIGINS = (process.env.CORS_ORIGINS || "http://localhost:5173,http://127.0.0.1:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || CORS_ORIGINS.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("CORS origin is not allowed"));
    },
  })
);
app.use(express.json());

function buildWallhavenUrl({ q = "", page = "1", sorting = "", categories = "111", topRange = "1w" }) {
  const params = new URLSearchParams({
    page: String(page),
    categories,
    purity: "100",
    atleast: "1920x1080",
  });

  const query = String(q).trim();
  if (query) {
    params.set("q", query);
  }

  if (sorting) {
    params.set("sorting", sorting);
  }

  if (sorting === "toplist") {
    params.set("topRange", topRange);
  }

  return `${WALLHAVEN_API_URL}?${params.toString()}`;
}

function normalizeWallpaper(item) {
  const tags = (item.tags || []).map((tag) => tag.name).filter(Boolean);
  const readableTitle =
    tags.slice(0, 2).join(" • ") ||
    (item.dimension_x && item.dimension_y
      ? `${item.dimension_x}x${item.dimension_y} wallpaper`
      : item.id);

  return {
    id: item.id,
    title: readableTitle,
    image_url: item.path,
    thumb_url: item.thumbs?.large || item.thumbs?.small || item.path,
    source_url: item.url || item.short_url,
    resolution: item.resolution,
    views: item.views,
    favorites: item.favorites,
    category: item.category,
    colors: item.colors || [],
    primaryTag: tags[0] || item.category || "wallpaper",
    tags,
  };
}

function getFilenameFromUrl(url) {
  try {
    const pathname = new URL(url).pathname;
    return pathname.split("/").filter(Boolean).pop() || "wallpaper.jpg";
  } catch {
    return "wallpaper.jpg";
  }
}

function validateDownloadUrl(rawUrl) {
  let parsed;

  try {
    parsed = new URL(rawUrl);
  } catch {
    return { ok: false, message: "Invalid image url" };
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return { ok: false, message: "Only http/https urls are allowed" };
  }

  if (!ALLOWED_IMAGE_HOSTS.has(parsed.hostname)) {
    return { ok: false, message: "Image host is not allowed" };
  }

  return { ok: true, url: parsed.toString() };
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "my-wallpaper-api" });
});

app.get("/api/wallpapers", async (req, res) => {
  try {
    const apiUrl = buildWallhavenUrl(req.query);
    const response = await fetch(apiUrl);

    if (!response.ok) {
      return res.status(response.status).json({
        error: `Wallhaven error ${response.status}`,
      });
    }

    const json = await response.json();
    if (!Array.isArray(json.data)) {
      return res.status(502).json({ error: "Invalid Wallhaven response" });
    }

    res.json({
      page: Number(req.query.page || 1),
      total: json.meta?.total || 0,
      last_page: json.meta?.last_page || 1,
      wallpapers: json.data.map(normalizeWallpaper),
    });
  } catch (error) {
    console.error("Wallpaper fetch failed:", error);
    res.status(500).json({
      error: "Khong the ket noi Wallhaven. Kiem tra server va thu lai.",
    });
  }
});

app.get("/api/download", async (req, res) => {
  const { url } = req.query;

  if (!url || typeof url !== "string") {
    return res.status(400).json({ error: "Missing image url" });
  }

  const validation = validateDownloadUrl(url);
  if (!validation.ok) {
    return res.status(400).json({ error: validation.message });
  }

  try {
    const imageResponse = await fetch(validation.url);

    if (!imageResponse.ok) {
      return res.status(imageResponse.status).json({
        error: `Image download failed ${imageResponse.status}`,
      });
    }

    const contentType = imageResponse.headers.get("content-type") || "application/octet-stream";
    if (!contentType.startsWith("image/")) {
      return res.status(415).json({ error: "Only image content can be downloaded" });
    }

    const filename = getFilenameFromUrl(validation.url);
    const buffer = Buffer.from(await imageResponse.arrayBuffer());

    res.setHeader("Content-Type", contentType);
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.send(buffer);
  } catch (error) {
    console.error("Image download failed:", error);
    res.status(500).json({ error: "Khong the tai anh xuong luc nay." });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
