import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const PROJECT_URL = "https://kjuqtkmrzoecfnzsxicw.supabase.co";
const ALLOWED_ORIGIN = "https://izak54267.github.io";
const PUBLISHABLE_KEY = "sb_publishable_5OJFGrh4f2TUHvsL_hYzgQ_ix2eWff1";
const LOGIN_DOMAIN = "@accounts.nordbygg.invalid";

function cors(origin: string) {
  const h = new Headers({
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Vary": "Origin",
  });
  if (origin === ALLOWED_ORIGIN) {
    h.set("Access-Control-Allow-Origin", ALLOWED_ORIGIN);
    h.set("Access-Control-Allow-Methods", "POST, OPTIONS");
    h.set("Access-Control-Allow-Headers", "apikey, authorization, content-type, x-client-info");
    h.set("Access-Control-Max-Age", "600");
  }
  return h;
}

function json(status: number, body: Record<string, unknown>, origin: string) {
  return new Response(status === 204 ? null : JSON.stringify(body), { status, headers: cors(origin) });
}

function adminKey(): string {
  const secretMap = Deno.env.get("SUPABASE_SECRET_KEYS");
  if (secretMap) {
    try {
      const keys = JSON.parse(secretMap);
      if (typeof keys.default === "string" && keys.default) return keys.default;
    } catch { /* use legacy server-side variable below */ }
  }
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || Deno.env.get("SUPABASE_SERVICE_KEY");
  if (!key) throw new Error("Server configuration unavailable");
  return key;
}

async function adminRequest(path: string, method: string, key: string, body?: unknown) {
  return await fetch(PROJECT_URL + path, {
    method,
    headers: {
      apikey: key,
      Authorization: "Bearer " + key,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin") || "";
  if (req.method === "OPTIONS") {
    if (origin !== ALLOWED_ORIGIN) return json(403, { error: "Origin not allowed." }, "");
    return json(204, {}, origin);
  }
  if (origin !== ALLOWED_ORIGIN) return json(403, { error: "Origin not allowed." }, origin);
  if (req.method !== "POST") return json(405, { error: "Method not allowed." }, origin);

  const bearer = req.headers.get("authorization") || "";
  if (!bearer.startsWith("Bearer ")) return json(401, { error: "Session required." }, origin);

  let body: Record<string, unknown>;
  try {
    const raw = await req.text();
    if (raw.length > 4096) return json(413, { error: "Request too large." }, origin);
    body = JSON.parse(raw);
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error();
  } catch {
    return json(400, { error: "Invalid request." }, origin);
  }
  const loginName = typeof body.login_name === "string" ? body.login_name.trim().toLowerCase() : "";
  const action = typeof body.action === "string" ? body.action : "create";
  if (!/^[a-z0-9][a-z0-9._-]{1,31}$/.test(loginName) || ["admin", "ceo", "owner", "root"].includes(loginName)) {
    return json(400, { error: "Välj ett annat användarnamn." }, origin);
  }
  if (action !== "create" && action !== "reset") {
    return json(400, { error: "Ogiltig kontoåtgärd." }, origin);
  }

  try {
    const key = adminKey();
    const currentResponse = await fetch(PROJECT_URL + "/auth/v1/user", {
      headers: { apikey: PUBLISHABLE_KEY, Authorization: bearer },
    });
    if (!currentResponse.ok) return json(401, { error: "Sessionen kunde inte verifieras." }, origin);
    const currentUser = await currentResponse.json();
    const memberResponse = await fetch(
      PROJECT_URL + "/rest/v1/platform_members?select=role,active&user_id=eq." + encodeURIComponent(currentUser.id) + "&active=eq.true",
      { headers: { apikey: key, Authorization: "Bearer " + key } },
    );
    const members = await memberResponse.json();
    if (!memberResponse.ok || !Array.isArray(members) || members.length !== 1 || members[0].role !== "owner") {
      return json(403, { error: "Endast aktiv CEO får skapa plattformskonton." }, origin);
    }

    const passwordBytes = crypto.getRandomValues(new Uint8Array(32));
    const temporaryPassword = btoa(String.fromCharCode(...passwordBytes)).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");

    if (action === "reset") {
      const lookup = await fetch(
        PROJECT_URL + "/rest/v1/platform_members?select=user_id,role,active&login_name=eq." + encodeURIComponent(loginName),
        { headers: { apikey: key, Authorization: "Bearer " + key } },
      );
      const rows = await lookup.json();
      if (!lookup.ok || !Array.isArray(rows) || rows.length !== 1 || rows[0].role !== "employee" || rows[0].active !== true) {
        return json(404, { error: "Aktivt medarbetarkonto hittades inte." }, origin);
      }
      const updated = await adminRequest("/auth/v1/admin/users/" + encodeURIComponent(rows[0].user_id), "PUT", key, {
        password: temporaryPassword,
        email_confirm: true,
      });
      if (!updated.ok) return json(503, { error: "Lösenordet kunde inte återställas." }, origin);
      return json(200, {
        ok: true,
        login_name: loginName,
        temporary_password: temporaryPassword,
        message: "Det nya tillfälliga lösenordet visas endast en gång.",
      }, origin);
    }

    const authResponse = await adminRequest("/auth/v1/admin/users", "POST", key, {
      email: loginName + LOGIN_DOMAIN,
      password: temporaryPassword,
      email_confirm: true,
    });
    const authUser = await authResponse.json().catch(() => ({}));
    if (!authResponse.ok || !authUser.id) {
      return json(409, { error: "Användarnamnet är upptaget eller kontot kunde inte skapas." }, origin);
    }

    const membership = await adminRequest("/rest/v1/platform_members", "POST", key, {
      user_id: authUser.id,
      login_name: loginName,
      role: "employee",
      active: true,
    });
    if (!membership.ok) {
      await adminRequest("/auth/v1/admin/users/" + encodeURIComponent(authUser.id), "DELETE", key);
      return json(409, { error: "Kontot kunde inte aktiveras. Användarnamnet kan redan finnas." }, origin);
    }
    return json(201, {
      ok: true,
      login_name: loginName,
      temporary_password: temporaryPassword,
      message: "Kontot är klart. Lösenordet visas endast en gång.",
    }, origin);
  } catch {
    return json(503, { error: "Kontot kunde inte skapas just nu." }, origin);
  }
});
