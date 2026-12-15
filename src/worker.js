
export default {
  async fetch(request, env) {
    const origin = "https://geja2805.github.io";

    const headers = {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Authorization",
      "Content-Type": "application/json",
      "Cache-Control": "no-store"
    };

    const respond = (data, status = 200) =>
      new Response(JSON.stringify(data), { status, headers });

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers });
    }

    const url = new URL(request.url);

    if (url.pathname === "/") {
      return respond({
        status: "online",
        service: "Curator Media"
      });
    }

    if (url.pathname !== "/api/media") {
      return respond({ error: "Not found" }, 404);
    }

    if (request.method !== "GET") {
      return respond({ error: "Method not allowed" }, 405);
    }

    if (!env.IGRAM_API_KEY || !env.CURATOR_TOKEN) {
      return respond({ error: "Secrets not configured" }, 503);
    }

    if (
      request.headers.get("Authorization") !==
      `Bearer ${env.CURATOR_TOKEN}`
    ) {
      return respond({ error: "Unauthorized" }, 401);
    }

    const reel = url.searchParams.get("url");

    if (!reel || !/^https:\/\/(www\.)?instagram\.com\/(reel|p)\/[A-Za-z0-9_-]+\/?(\?.*)?$/.test(reel)) {
      return respond({ error: "Invalid Instagram URL" }, 400);
    }

    try {
      const api = new URL("https://api.igramapi.com/v1/media");
      api.searchParams.set("url", reel);

      const response = await fetch(api, {
        headers: {
          Authorization: `Bearer ${env.IGRAM_API_KEY}`
        }
      });

      const data = await response.json();
      return respond(data, response.status);

    } catch {
      return respond({ error: "Media extraction failed" }, 502);
    }
  }
};
