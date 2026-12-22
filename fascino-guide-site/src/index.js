const COOKIE_NAME = "fascino_guide_session";
const SESSION_SECONDS = 7 * 24 * 60 * 60;

function b64url(bytes) {
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function fromB64url(s) {
  s = s.replace(/-/g, "+").replace(/_/g, "/");
  while (s.length % 4) s += "=";
  const binary = atob(s);
  return Uint8Array.from(binary, c => c.charCodeAt(0));
}
async function hmac(message, secret) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message)));
}
async function makeToken(secret) {
  const exp = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
  const payload = String(exp);
  return `${payload}.${b64url(await hmac(payload, secret))}`;
}
async function validToken(token, secret) {
  if (!token || !secret) return false;
  const parts = token.split(".");
  if (parts.length !== 2 || !/^\d+$/.test(parts[0])) return false;
  if (Number(parts[0]) < Math.floor(Date.now() / 1000)) return false;
  try {
    const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
    return await crypto.subtle.verify("HMAC", key, fromB64url(parts[1]), new TextEncoder().encode(parts[0]));
  } catch { return false; }
}
function getCookie(request, name) {
  const raw = request.headers.get("Cookie") || "";
  for (const item of raw.split(";")) {
    const i = item.trim().indexOf("=");
    if (i > -1 && item.trim().slice(0, i) === name) return item.trim().slice(i + 1);
  }
  return "";
}
function loginPage(message = "") {
  return `<!doctype html><html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>เข้าสู่ระบบ | FASCINO PHARMACIST GUIDE</title><style>*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f7f8fa;font-family:Arial,'Noto Sans Thai',sans-serif;color:#333}.box{width:min(92%,420px);background:white;padding:36px;border-radius:18px;box-shadow:0 12px 40px #0001;text-align:center;border-top:6px solid #f58220}h1{font-size:22px;margin:0 0 8px;color:#f58220}p{color:#666;font-size:14px}input{width:100%;padding:14px;border:1px solid #ddd;border-radius:9px;font-size:16px;margin:16px 0}button{width:100%;padding:14px;background:#f58220;color:white;border:0;border-radius:9px;font-size:16px;font-weight:bold;cursor:pointer}.err{color:#c62828;min-height:22px}</style></head><body><main class="box"><h1>FASCINO PHARMACIST GUIDE</h1><p>กรุณากรอกรหัสผ่านเพื่อเข้าใช้งานคู่มือเภสัชกร</p><form method="POST" action="/login"><input type="password" name="password" placeholder="รหัสผ่าน" required autofocus><button type="submit">เข้าสู่ระบบ</button></form><div class="err">${message}</div><p>สำหรับบุคลากรภายในบริษัท โปร ฟาสซิโน จำกัด</p></main></body></html>`;
}
function html(body, status = 200, headers = {}) {
  return new Response(body, { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", ...headers } });
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!env.SITE_PASSWORD || !env.SESSION_SECRET) return html(loginPage("ระบบยังตั้งค่าไม่ครบ กรุณาติดต่อผู้ดูแลระบบ"), 503);
    if (url.pathname === "/login" && request.method === "GET") return html(loginPage());
    if (url.pathname === "/login" && request.method === "POST") {
      const form = await request.formData();
      const supplied = String(form.get("password") || "");
      if (supplied !== env.SITE_PASSWORD) return html(loginPage("รหัสผ่านไม่ถูกต้อง กรุณาลองอีกครั้ง"), 401);
      const token = await makeToken(env.SESSION_SECRET);
      return new Response(null, { status: 303, headers: { "Location": "/", "Set-Cookie": `${COOKIE_NAME}=${token}; Max-Age=${SESSION_SECONDS}; Path=/; HttpOnly; Secure; SameSite=Lax`, "Cache-Control": "no-store" } });
    }
    if (url.pathname === "/logout") return new Response(null, { status: 303, headers: { "Location": "/login", "Set-Cookie": `${COOKIE_NAME}=; Max-Age=0; Path=/; HttpOnly; Secure; SameSite=Lax`, "Cache-Control": "no-store" } });
    const token = getCookie(request, COOKIE_NAME);
    if (!(await validToken(token, env.SESSION_SECRET))) return new Response(null, { status: 302, headers: { "Location": "/login", "Cache-Control": "no-store" } });
    const response = await env.ASSETS.fetch(request);
    const headers = new Headers(response.headers);
    headers.set("Cache-Control", "private, no-store");
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
  }
};
