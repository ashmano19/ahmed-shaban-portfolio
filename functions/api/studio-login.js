// دخول الاستوديو بإيميل الأدمن وكود (الكود بيتبعت ويتراجع عن طريق Supabase بتاع MANO).
//   {step:"link"}   + Authorization: token <GitHub>  → يحفظ مفتاح GitHub مشفّر (مرة واحدة، من صاحب الريبو بس)
//   {step:"send", email}                             → يبعت كود لو الإيميل هو إيميل الأدمن (الرد واحد في كل الحالات)
//   {step:"verify", email, id, code}                 → لو الكود صح يرجّع المفتاح للاستوديو
const OWNER = "ashmano19", REPO = "ashmano19/ahmed-shaban-portfolio";
const ADMIN = "d42f54a323180a3b9e9f468dbc6ba5bb731ad376c4e51847c82bfcb5d952d80c"; // SHA-256 لإيميل الأدمن
const SB = "https://ptcgkbklhvaxdmqqoeds.supabase.co", KEY = "sb_publishable_QUuM6GH_VmSMo2n-A9snEA_2wpvYfxP";
const TTL = 10 * 60e3, TRIES = 5, SENDS = 8; // مدة الكود، محاولات لكل كود، أكواد في الساعة

const json = (d, status = 200) => new Response(JSON.stringify(d), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
const enc = new TextEncoder(), hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
const sha = async s => hex(await crypto.subtle.digest("SHA-256", enc.encode(s)));
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))), unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function aes(env) {
  const k = await crypto.subtle.importKey("raw", enc.encode(env.GITHUB_CLIENT_SECRET), "HKDF", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "HKDF", hash: "SHA-256", salt: enc.encode("studio-login"), info: enc.encode("github-token") }, k, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}
const gh = (path, token) => fetch("https://api.github.com" + path, { headers: { Authorization: "Bearer " + token, Accept: "application/vnd.github+json", "User-Agent": "portfolio-studio" } });
async function isOwner(token) {
  const u = await gh("/user", token); if (!u.ok) return false;
  if (((await u.json()).login || "").toLowerCase() !== OWNER) return false;
  const r = await gh("/repos/" + REPO, token); if (!r.ok) return false;
  const p = (await r.json()).permissions; return !!(p && p.push);
}
const sb = (path, body) => fetch(SB + "/auth/v1/" + path, { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify(body) });

export async function onRequestPost({ request, env }) {
  if (request.headers.get("Origin") !== new URL(request.url).origin) return json({ error: "forbidden" }, 403);
  const db = env.PROMOTIONS_DB; if (!db || !env.GITHUB_CLIENT_SECRET) return json({ error: "unavailable" }, 503);
  let d; try { d = await request.json() } catch (_) { return json({ error: "bad_request" }, 400) }
  if (!d || typeof d != "object") return json({ error: "bad_request" }, 400);
  try {
    await db.batch([db.prepare("CREATE TABLE IF NOT EXISTS studio_auth (k TEXT PRIMARY KEY, v TEXT NOT NULL, at INTEGER NOT NULL)"),
      db.prepare("CREATE TABLE IF NOT EXISTS studio_codes (id TEXT PRIMARY KEY, at INTEGER NOT NULL, tries INTEGER NOT NULL DEFAULT 0)")]);
    if (d.step === "link") {
      const token = (request.headers.get("Authorization") || "").replace(/^(token|Bearer)\s+/i, "").trim();
      if (!token || !await isOwner(token)) return json({ error: "unauthorized" }, 401);
      const iv = crypto.getRandomValues(new Uint8Array(12)), ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await aes(env), enc.encode(token));
      await db.prepare("INSERT INTO studio_auth (k, v, at) VALUES ('gh', ?1, ?2) ON CONFLICT(k) DO UPDATE SET v = ?1, at = ?2").bind(b64(iv) + "." + b64(ct), Date.now()).run();
      return json({ ok: true });
    }
    const email = String(d.email || "").trim().toLowerCase(), now = Date.now();
    if (!/^[^\s@]{1,64}@[^\s@]{1,190}$/.test(email)) return json({ error: "bad_email" }, 400);
    const admin = await sha(email) === ADMIN;
    if (d.step === "send") {
      const id = hex(crypto.getRandomValues(new Uint8Array(24)));
      if (!admin) return json({ ok: true, id });
      await db.prepare("DELETE FROM studio_codes WHERE at < ?").bind(now - 36e5).run();
      const ins = await db.prepare("INSERT INTO studio_codes (id, at) SELECT ?1, ?2 WHERE (SELECT COUNT(*) FROM studio_codes) < ?3").bind(await sha(id), now, SENDS).run();
      if (!ins.meta.changes) return json({ error: "too_many" }, 429);
      const r = await sb("otp", { email, create_user: false });
      if (!r.ok) { console.log("otp", r.status, (await r.text()).slice(0, 200)); return json({ error: r.status === 429 ? "too_many" : "send_failed" }, r.status === 429 ? 429 : 502) }
      return json({ ok: true, id });
    }
    if (d.step === "verify") {
      const code = String(d.code || "").replace(/\D/g, "");
      if (!admin || code.length < 6 || code.length > 10) return json({ error: "bad_code" }, 401);
      const hit = await db.prepare("UPDATE studio_codes SET tries = tries + 1 WHERE id = ?1 AND at > ?2 AND tries < ?3").bind(await sha(String(d.id || "")), now - TTL, TRIES).run();
      if (!hit.meta.changes) return json({ error: "expired" }, 401);
      const r = await sb("verify", { type: "email", email, token: code }), s = await r.json().catch(() => null);
      if (!r.ok || !s || !s.user || String(s.user.email || "").toLowerCase() !== email) return json({ error: "bad_code" }, 401);
      await db.prepare("DELETE FROM studio_codes").run();
      const row = await db.prepare("SELECT v FROM studio_auth WHERE k = 'gh'").first(); if (!row) return json({ error: "relink" }, 409);
      let token; try { const [iv, ct] = row.v.split("."); token = new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(iv) }, await aes(env), unb64(ct))) } catch (_) { return json({ error: "relink" }, 409) }
      if (!await isOwner(token)) return json({ error: "relink" }, 409);
      return json({ ok: true, token });
    }
    return json({ error: "bad_request" }, 400);
  } catch (e) { console.log("studio-login", e && e.message); return json({ error: "failed" }, 500) }
}
