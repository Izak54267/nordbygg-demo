import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const PROJECT_URL = "https://kjuqtkmrzoecfnzsxicw.supabase.co";
const ALLOWED_ORIGIN = "https://izak54267.github.io";
const TEST_COMPANIES = new Set([
  "dc9f6cdb-2c7e-4bbc-8cde-e75df9bb0ea1",
  "65a5dc1f-a757-4ca5-ab14-606e54535e08",
]);
const TYPES = new Set([
  "Altanbygge", "Husbygge", "Badrumsrenovering", "Köksrenovering",
  "Tillbyggnad", "Takrenovering", "Övrigt",
]);
const buckets = new Map<string, { started: number; count: number }>();
const WINDOW_MS = 60_000;
const LIMIT = 5;

function response(status: number, body: Record<string, unknown>, origin = "") {
  const headers = new Headers({
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Vary": "Origin",
  });
  if (origin === ALLOWED_ORIGIN) {
    headers.set("Access-Control-Allow-Origin", ALLOWED_ORIGIN);
    headers.set("Access-Control-Allow-Methods", "POST, OPTIONS");
    headers.set("Access-Control-Allow-Headers", "apikey, authorization, content-type, x-client-info");
    headers.set("Access-Control-Max-Age", "600");
  }
  return new Response(status === 204 ? null : JSON.stringify(body), { status, headers });
}

function adminKey(): string {
  const secretMap = Deno.env.get("SUPABASE_SECRET_KEYS");
  if (secretMap) {
    try {
      const keys = JSON.parse(secretMap);
      if (typeof keys.default === "string" && keys.default) return keys.default;
    } catch {
      // Fall through to the legacy server-side variable.
    }
  }
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || Deno.env.get("SUPABASE_SERVICE_KEY");
  if (!key) throw new Error("Server configuration unavailable");
  return key;
}

function allowedRequest(requestKey: string): boolean {
  const now = Date.now();
  if (buckets.size >= 5000) {
    for (const [key, value] of buckets) {
      if (now - value.started >= WINDOW_MS) buckets.delete(key);
    }
  }
  const prior = buckets.get(requestKey);
  if (!prior) {
    if (buckets.size >= 5000) return false;
    buckets.set(requestKey, { started: now, count: 1 });
    return true;
  }
  if (now - prior.started >= WINDOW_MS) {
    buckets.set(requestKey, { started: now, count: 1 });
    return true;
  }
  if (prior.count >= LIMIT) return false;
  prior.count += 1;
  return true;
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin") || "";
  if (req.method === "OPTIONS") {
    if (origin !== ALLOWED_ORIGIN) return response(403, { error: "Origin not allowed." });
    return response(204, {}, origin);
  }
  if (origin !== ALLOWED_ORIGIN) return response(403, { error: "Origin not allowed." }, origin);
  if (req.method !== "POST") return response(405, { error: "Method not allowed." }, origin);
  const contentType = req.headers.get("content-type") || "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return response(415, { error: "JSON required." }, origin);
  }
  const declaredLength = Number(req.headers.get("content-length") || "0");
  if (declaredLength > 8192) return response(413, { error: "Request too large." }, origin);
  const ip = (req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for") || "unknown").split(",")[0].trim();
  if (!allowedRequest(ip || "unknown")) {
    return response(429, { error: "För många testförfrågningar. Försök igen om en minut." }, origin);
  }

  let body: Record<string, unknown>;
  try {
    const raw = await req.text();
    if (raw.length > 8192) return response(413, { error: "Request too large." }, origin);
    body = JSON.parse(raw);
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error();
  } catch {
    return response(400, { error: "Ogiltig förfrågan." }, origin);
  }

  const companyId = typeof body.companyId === "string" ? body.companyId : "";
  const name = typeof body.namn === "string" ? body.namn.trim() : "";
  const phone = typeof body.kontakt === "string" ? body.kontakt.trim() : "";
  const city = typeof body.ort === "string" ? body.ort.trim() : "";
  const type = typeof body.typ === "string" ? body.typ : "";
  const project = typeof body.projekt === "string" ? body.projekt.trim() : "";
  const honeypot = typeof body.website === "string" ? body.website.trim() : "invalid";

  // Public testing is deliberately locked to fictitious records and the two test tenants.
  if (!TEST_COMPANIES.has(companyId) || honeypot !== "" ||
      !/^Fiktiv testkund(?: [A-Z0-9-]{1,12})?$/i.test(name) ||
      !/^000000000[0-9]$/.test(phone) || city !== "Teststad" ||
      !TYPES.has(type) || !/^Fiktivt testprojekt [A-Z0-9-]{1,24}$/i.test(project)) {
    return response(400, { error: "Testformuläret tar endast emot fiktiva testuppgifter." }, origin);
  }

  try {
    const key = adminKey();
    const result = await fetch(PROJECT_URL + "/rest/v1/cases", {
      method: "POST",
      headers: {
        apikey: key,
        Authorization: "Bearer " + key,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        company_id: companyId,
        namn: name,
        kontakt: phone,
        ort: city,
        typ: type,
        projekt: project,
        status: "Ny",
        anteckning: "",
      }),
    });
    if (!result.ok) {
      // Never return database details or request values to the public caller.
      return response(502, { error: "Testförfrågan kunde inte sparas." }, origin);
    }
    return response(201, { ok: true, message: "Den fiktiva testförfrågan har sparats." }, origin);
  } catch {
    return response(503, { error: "Testtjänsten är inte tillgänglig just nu." }, origin);
  }
});
