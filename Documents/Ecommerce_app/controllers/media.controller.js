const { HttpError, asyncController } = require("../utils/controller.utils");

const handleSearchPexels = asyncController(async (req, res) => {
  const query = typeof req.query.query === "string" ? req.query.query.trim() : "";
  if (query.length < 2 || query.length > 80) {
    throw new HttpError(400, "Search query must contain 2 to 80 characters");
  }
  if (!process.env.PEXELS_API_KEY) {
    throw new HttpError(503, "Pexels is not configured. Add PEXELS_API_KEY to the backend .env file");
  }

  const url = new URL("https://api.pexels.com/v1/search");
  url.searchParams.set("query", query);
  url.searchParams.set("orientation", "portrait");
  url.searchParams.set("size", "medium");
  url.searchParams.set("per_page", "12");

  const response = await fetch(url, {
    headers: { Authorization: process.env.PEXELS_API_KEY },
    signal: AbortSignal.timeout(10000),
  });

  if (!response.ok) {
    const message = response.status === 401 ? "The configured Pexels API key is invalid" : "Pexels could not complete the image search";
    throw new HttpError(response.status === 429 ? 429 : 502, message);
  }

  const data = await response.json();
  const photos = (data.photos || []).map((photo) => ({
    id: photo.id,
    alt: photo.alt || query,
    image: photo.src?.portrait || photo.src?.large,
    thumbnail: photo.src?.medium,
    photographer: photo.photographer,
    photographerUrl: photo.photographer_url,
    pexelsUrl: photo.url,
  }));

  return res.status(200).json({ photos });
});

module.exports = { handleSearchPexels };
