import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const PROJECT_URL = Deno.env.get("SUPABASE_URL") || "";
const COMPANY_ID = Deno.env.get("NORD_BYGG_COMPANY_ID") || "";
const ALLOWED_ORIGINS = new Set(
  (Deno.env.get("ALLOWED_ORIGINS") || "")
    .split(",")
    .map(value => value.trim().replace(/\/$/, ""))
    .filter(Boolean)
);
const TYPES = new Set([
  "Altanbygge", "Husbygge", "Badrumsrenovering", "Köksrenovering",
  "Tillbyggnad", "Takrenovering", "Övrigt"
]);

function serviceKey(): string {
  const secretMap = Deno.env.get("SUPABASE_SECRET_KEYS");
  if (secretMap) {
    try {
      const keys = JSON.parse(secretMap);
      if (typeof keys.default === "string" && keys.default) return keys.default;
    } catch {
      // Continue to legacy secret.
    }
  }
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  if (!key) throw new Error("Server configuration unavailable");
  return key;
}

function reply(status: number, body: Record<string, unknown>, origin = "") {
  const headers = new Headers({
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Vary": "Origin"
  });
  if (origin && ALLOWED_ORIGINS.has(origin.replace(/\/$/, ""))) {
    headers.set("Access-Control-Allow-Origin", origin);
    headers.set("Access-Control-Allow-Methods", "POST, OPTIONS");
    headers.set("Access-Control-Allow-Headers", "apikey, authorization, content-type, x-client-info");
    headers.set("Access-Control-Max-Age", "600");
  }
  return new Response(status === 204 ? null : JSON.stringify(body), { status, headers });
}

Deno.serve(async (request: Request) => {
  const origin = request.headers.get("origin") || "";
  const normalizedOrigin = origin.replace(/\/$/, "");
  if (!ALLOWED_ORIGINS.has(normalizedOrigin)) {
    return reply(403, { error: "Origin not allowed." });
  }
  if (request.method === "OPTIONS") return reply(204, {}, origin);
  if (request.method !== "POST") return reply(405, { error: "Method not allowed." }, origin);
  if (!PROJECT_URL || !COMPANY_ID) return reply(503, { error: "Formuläret är inte konfigurerat." }, origin);
  if (!(request.headers.get("content-type") || "").toLowerCase().includes("application/json")) {
    return reply(415, { error: "JSON required." }, origin);
  }
  const length = Number(request.headers.get("content-length") || "0");
  if (length > 8192) return reply(413, { error: "Request too large." }, origin);

  let body: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > 8192) return reply(413, { error: "Request too large." }, origin);
    body = JSON.parse(raw);
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error();
  } catch {
    return reply(400, { error: "Ogiltig förfrågan." }, origin);
  }

  const name = typeof body.namn === "string" ? body.namn.trim() : "";
  const phone = typeof body.kontakt === "string" ? body.kontakt.trim() : "";
  const city = typeof body.ort === "string" ? body.ort.trim() : "";
  const type = typeof body.typ === "string" ? body.typ : "";
  const project = typeof body.projekt === "string" ? body.projekt.trim() : "";
  const honeypot = typeof body.website === "string" ? body.website.trim() : "invalid";

  if (
    honeypot ||
    name.length < 1 || name.length > 150 ||
    phone.length < 1 || phone.length > 200 ||
    city.length < 1 || city.length > 150 ||
    !TYPES.has(type) ||
    project.length < 1 || project.length > 4000
  ) {
    return reply(400, { error: "Kontrollera fälten och försök igen." }, origin);
  }

  try {
    const key = serviceKey();
    const response = await fetch(PROJECT_URL + "/rest/v1/cases", {
      method: "POST",
      headers: {
        apikey: key,
        Authorization: "Bearer " + key,
        "Content-Type": "application/json",
        Prefer: "return=minimal"
      },
      body: JSON.stringify({
        company_id: COMPANY_ID,
        namn: name,
        kontakt: phone,
        ort: city,
        typ: type,
        projekt: project,
        status: "Ny",
        anteckning: ""
      })
    });
    if (!response.ok) return reply(502, { error: "Förfrågan kunde inte sparas." }, origin);
    return reply(201, { ok: true }, origin);
  } catch {
    return reply(503, { error: "Tjänsten är inte tillgänglig just nu." }, origin);
  }
});
