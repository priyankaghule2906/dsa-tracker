const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
});

function authorized(request, env) {
  const expected = env.APP_PASSWORD;
  const supplied = request.headers.get("authorization") || "";
  return Boolean(expected && supplied === `Bearer ${expected}`);
}

async function githubRequest(env, path, init = {}) {
  const response = await fetch(`https://api.github.com/repos/${env.GITHUB_OWNER}/${env.GITHUB_REPO}/contents/${path}`, {
    ...init,
    headers: {
      "Accept": "application/vnd.github+json",
      "Authorization": `Bearer ${env.GITHUB_TOKEN}`,
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "dsa-tracker-worker",
      ...(init.headers || {}),
    },
  });
  return response;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(request);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: {
        "Access-Control-Allow-Origin": url.origin,
        "Access-Control-Allow-Headers": "Authorization, Content-Type",
        "Access-Control-Allow-Methods": "GET, PUT, OPTIONS",
      }});
    }

    if (!["GET", "PUT"].includes(request.method)) return json({ error: "Method not allowed" }, 405);
    if (!authorized(request, env)) return json({ error: "Enter your tracker access password in the app settings." }, 401);
    if (!env.GITHUB_TOKEN || !env.GITHUB_OWNER || !env.GITHUB_REPO) return json({ error: "GitHub connection is not configured." }, 503);

    const path = "data/tracker.json";
    if (request.method === "GET") {
      const response = await githubRequest(env, path);
      if (response.status === 404) return json({ phases: [] });
      if (!response.ok) return json({ error: "Could not read tracker from GitHub." }, 502);
      const file = await response.json();
      try {
        const decoded = atob(file.content.replace(/\n/g, ""));
        const bytes = Uint8Array.from(decoded, c => c.charCodeAt(0));
        return new Response(new TextDecoder().decode(bytes), { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
      } catch {
        return json({ error: "The tracker file in GitHub is not valid JSON." }, 500);
      }
    }

    let body;
    try { body = await request.json(); } catch { return json({ error: "Invalid JSON request." }, 400); }
    if (!body || !Array.isArray(body.phases)) return json({ error: "Tracker data must contain a phases array." }, 400);
    const existingResponse = await githubRequest(env, path);
    let sha;
    if (existingResponse.ok) sha = (await existingResponse.json()).sha;
    else if (existingResponse.status !== 404) return json({ error: "Could not check the existing GitHub file." }, 502);

    const bytes = new TextEncoder().encode(JSON.stringify(body, null, 2));
    let binary = "";
    for (const byte of bytes) binary += String.fromCharCode(byte);
    const content = btoa(binary);
    const writeResponse = await githubRequest(env, path, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: "Update DSA tracker data",
        content,
        branch: env.GITHUB_BRANCH || "main",
        ...(sha ? { sha } : {}),
      }),
    });
    if (writeResponse.status === 409 || writeResponse.status === 422) return json({ error: "GitHub detected a concurrent update. Reload the tracker and try again." }, 409);
    if (!writeResponse.ok) return json({ error: "GitHub could not save the tracker. Check token permissions." }, 502);
    return json({ saved: true });
  },
};
