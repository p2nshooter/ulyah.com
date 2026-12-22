import { Hono } from "hono";
import { setCookie, deleteCookie } from "hono/cookie";
import { hashPassword, verifyPassword, generateTotpSecret, verifyTotp, totpOtpAuthUrl } from "@ulyah/shared/crypto";
import type { Env } from "../env.js";
import { createSession, destroySession, sessionCookieName } from "../lib/session.js";
import { checkRateLimit, resetRateLimit } from "../lib/rate-limit.js";
import { logAdminAction } from "../lib/audit.js";
import { getCookie } from "hono/cookie";
import { getSession } from "../lib/session.js";
import { checkDemoLogin, demoSessionId } from "../lib/admin-demo.js";
import { SITES, siteOfTenant } from "../lib/sites.js";
import { adminByEmail, adminById, adminCount, ensureAdmins, updateAdmin, type AdminUser } from "../lib/admin-users-r2.js";

export const adminAuthRoute = new Hono<{ Bindings: Env }>();

type AdminRow = AdminUser;

// TOTP is required only for the ulyah owner account (tenant NULL). Sibling
// admins (1fr/tilawa) and every demo account skip it so credentials can be
// handed over directly, and the demo login is friction-free for prospects.
function requiresTotp(row: { role: string; tenant: string | null }): boolean {
  return row.role !== "demo" && (row.tenant === null || row.tenant === undefined);
}

/**
 * Self-heals the admin accounts (now in R2, lib/admin-users-r2.ts) from the bootstrap secrets on the first login
 * attempt, so the owner can log in from any machine ("pastiin bisa di rumah") without a separate seeding step — the
 * password from GitHub Secrets is the source of truth until changed from the portal.
 */
async function ensureAdminBootstrapped(env: Env): Promise<void> {
  await ensureAdmins(env, hashPassword);
}

// KV rate-limiting must never be what stops a legitimate admin from logging in.
async function softRateLimit(env: Env, key: string, limit: number, windowSeconds: number): Promise<boolean> {
  try {
    return (await checkRateLimit(env, key, limit, windowSeconds)).allowed;
  } catch (e) {
    console.error("admin rate-limit check failed (allowing through):", e);
    return true;
  }
}

// POST /admin/auth/login — step 1: email + password
adminAuthRoute.post("/login", async (c) => {
  const ip = c.req.header("cf-connecting-ip") ?? "unknown";
  if (!(await softRateLimit(c.env, `admin-login:${ip}`, 5, 60 * 10))) {
    return c.json({ error: "Too many attempts. Try again later." }, 429);
  }

  let body: { email?: string; password?: string };
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "Invalid request body" }, 400);
  }
  const email = body.email?.trim();
  const password = body.password ?? "";
  if (!email || !password) return c.json({ error: "email and password required" }, 400);

  // Each site's read-only demo login lives in R2 (lib/admin-demo.ts), not in D1. A demo
  // session can only read the promotion pages (lib/auth-middleware.ts); no second factor.
  const demoSite = await checkDemoLogin(c.env.MEDIA_R2, email, password).catch(() => null);
  if (demoSite) {
    const token = await createSession(c.env, {
      subject: "admin",
      id: demoSessionId(demoSite),
      email: email.toLowerCase(),
      role: "demo",
      tenant: demoSite === "ulyah" ? null : demoSite,
    });
    setCookie(c, sessionCookieName("admin"), token, { httpOnly: true, secure: true, sameSite: "Strict", path: "/", maxAge: 60 * 60 * 8 });
    return c.json({ ok: true });
  }

  await ensureAdminBootstrapped(c.env);

  // If no admin exists and no bootstrap secret is configured, the owner simply
  // hasn't set ADMIN_BOOTSTRAP_EMAIL / ADMIN_BOOTSTRAP_PASSWORD in GitHub
  // Secrets yet — surface that plainly instead of a misleading "Invalid
  // credentials". The admin portal is hidden, so this hint helps the owner far
  // more than it helps a prober.
  if ((await adminCount(c.env)) === 0 && !c.env.ADMIN_BOOTSTRAP_EMAIL) {
    return c.json(
      {
        error:
          "Admin belum dikonfigurasi. Set ADMIN_BOOTSTRAP_EMAIL & ADMIN_BOOTSTRAP_PASSWORD di GitHub Secrets, lalu deploy ulang.",
        code: "admin_not_configured",
      },
      503
    );
  }

  const admin = await adminByEmail(c.env, email);

  const bootstrapMatch =
    !admin && email.toLowerCase() === c.env.ADMIN_BOOTSTRAP_EMAIL?.toLowerCase();

  if (!admin && !bootstrapMatch) {
    await logAdminAction(c.env, "login_failed", email, ip, { reason: "unknown_email" });
    return c.json({ error: "Email admin tidak dikenali.", code: "unknown_email" }, 401);
  }

  const valid = admin ? await verifyPassword(password, admin.password_hash) : password === c.env.ADMIN_BOOTSTRAP_PASSWORD;
  if (!valid) {
    await logAdminAction(c.env, "login_failed", email, ip, { reason: "bad_password" });
    return c.json({ error: "Kata sandi admin salah.", code: "wrong_password" }, 401);
  }

  await resetRateLimit(c.env, `admin-login:${ip}`);
  const row: AdminRow | null = admin ?? (await adminByEmail(c.env, email));
  if (!row) return c.json({ error: "Akun admin belum siap; coba lagi sebentar." }, 503);

  // Sibling admins and demo accounts have no second factor — issue the real
  // admin session cookie immediately, tagged with role + tenant.
  if (!requiresTotp(row)) {
    await updateAdmin(c.env, row.id, { last_login_at: new Date().toISOString() }).catch((e) => console.error("last_login_at", e));
    const fullToken = await createSession(c.env, {
      subject: "admin",
      id: row.id,
      email: row.email,
      role: row.role,
      tenant: row.tenant,
    });
    setCookie(c, sessionCookieName("admin"), fullToken, {
      httpOnly: true,
      secure: true,
      sameSite: "Strict",
      path: "/",
      maxAge: 60 * 60 * 8,
    });
    await logAdminAction(c.env, "login_success", row.email, ip, { role: row.role, tenant: row.tenant, totp: false });
    return c.json({ ok: true });
  }

  if (!row.totp_secret) {
    const secret = generateTotpSecret();
    // Carry the setup secret inside the signed pending token — no KV write,
    // so first-time TOTP enrollment works even when the KV budget is spent.
    const pendingToken = await createSession(c.env, {
      subject: "admin_pending_totp",
      id: row.id,
      email: row.email,
      totpSecret: secret,
    });
    return c.json({
      needsTotpSetup: true,
      pendingToken,
      otpauthUrl: totpOtpAuthUrl(secret, row.email),
      secret,
    });
  }

  // Already enrolled — issue a plain pending token (no secret embedded).
  const pendingToken = await createSession(c.env, {
    subject: "admin_pending_totp",
    id: row.id,
    email: row.email,
  });
  return c.json({ needsTotpCode: true, pendingToken });
});

// POST /admin/auth/totp — step 2: 6-digit code (either confirming first-time
// setup, or a normal login) -> issues the real admin session cookie
adminAuthRoute.post("/totp", async (c) => {
  const ip = c.req.header("cf-connecting-ip") ?? "unknown";
  const { pendingToken, code } = await c.req.json<{ pendingToken: string; code: string }>();
  const pending = await getSession(c.env, pendingToken);
  if (!pending || pending.subject !== "admin_pending_totp") {
    return c.json({ error: "Session expired, please log in again" }, 401);
  }

  const rl = await checkRateLimit(c.env, `admin-totp:${ip}`, 8, 60 * 10);
  if (!rl.allowed) return c.json({ error: "Too many attempts. Try again later." }, 429);

  // The first-time setup secret rides inside the signed pending token now
  // (no KV); a normal login has no embedded secret and verifies against the
  // one stored in admin_users.
  const setupSecret = pending.totpSecret ?? null;
  let secretToVerify = setupSecret;
  if (!secretToVerify) {
    const admin = await adminById(c.env, Number(pending.id));
    secretToVerify = admin?.totp_secret ?? null;
  }
  if (!secretToVerify) return c.json({ error: "No TOTP secret on record" }, 400);

  const ok = await verifyTotp(secretToVerify, code);
  if (!ok) {
    await logAdminAction(c.env, "totp_failed", pending.email, ip);
    return c.json({ error: "Invalid code" }, 401);
  }

  const who = await updateAdmin(c.env, Number(pending.id), {
    ...(setupSecret ? { totp_secret: setupSecret } : {}),
    last_login_at: new Date().toISOString(),
  });
  await destroySession(c.env, pendingToken);
  await resetRateLimit(c.env, `admin-totp:${ip}`);

  const fullToken = await createSession(c.env, {
    subject: "admin",
    id: pending.id,
    email: pending.email,
    role: who?.role ?? "admin",
    tenant: who?.tenant ?? null,
  });
  setCookie(c, sessionCookieName("admin"), fullToken, {
    httpOnly: true,
    secure: true,
    sameSite: "Strict",
    path: "/",
    maxAge: 60 * 60 * 8,
  });

  await logAdminAction(c.env, "login_success", pending.email, ip);
  return c.json({ ok: true });
});

adminAuthRoute.post("/logout", async (c) => {
  const token = getCookie(c, sessionCookieName("admin"));
  if (token) await destroySession(c.env, token);
  deleteCookie(c, sessionCookieName("admin"), { path: "/" });
  return c.json({ ok: true });
});

adminAuthRoute.get("/me", async (c) => {
  const token = getCookie(c, sessionCookieName("admin"));
  const session = await getSession(c.env, token);
  if (!session || session.subject !== "admin") return c.json({ authenticated: false }, 401);
  const site = siteOfTenant(session.tenant);
  return c.json({
    authenticated: true,
    email: session.email,
    role: session.role ?? "admin",
    tenant: session.tenant ?? null,
    readOnly: session.role === "demo",
    site,
    siteName: SITES[site].name,
    domain: SITES[site].domain,
  });
});

/**
 * Changes the logged-in admin's email and/or password. This is the ONLY way
 * credentials change after first bootstrap — there is no hardcoded account
 * anywhere in the codebase; the admin accounts in R2 are the sole source of truth
 * from this point on, so the bootstrap secrets can safely be rotated or
 * removed in GitHub Secrets afterwards without locking anyone out.
 */
adminAuthRoute.post("/change-credentials", async (c) => {
  const ip = c.req.header("cf-connecting-ip") ?? "unknown";
  const token = getCookie(c, sessionCookieName("admin"));
  const session = await getSession(c.env, token);
  if (!session || session.subject !== "admin") return c.json({ error: "Not authenticated" }, 401);
  if (session.role === "demo") return c.json({ error: "This is a read-only demo account — changes are disabled.", code: "demo_readonly" }, 403);

  const rl = await checkRateLimit(c.env, `admin-change-cred:${session.id}`, 5, 60 * 10);
  if (!rl.allowed) return c.json({ error: "Too many attempts. Try again later." }, 429);

  const { currentPassword, newEmail, newPassword } = await c.req.json<{
    currentPassword: string;
    newEmail?: string;
    newPassword?: string;
  }>();

  const admin = await adminById(c.env, Number(session.id));
  if (!admin || !(await verifyPassword(currentPassword, admin.password_hash))) {
    await logAdminAction(c.env, "change_credentials_failed", session.email, ip);
    return c.json({ error: "Current password is incorrect" }, 401);
  }

  const patch: { email?: string; password_hash?: string } = {};
  if (newEmail && newEmail.toLowerCase() !== admin.email) patch.email = newEmail.toLowerCase();
  if (newPassword) {
    if (newPassword.length < 10) return c.json({ error: "New password must be at least 10 characters" }, 400);
    patch.password_hash = await hashPassword(newPassword);
  }
  if (Object.keys(patch).length === 0) return c.json({ error: "Nothing to update" }, 400);

  try {
    await updateAdmin(c.env, admin.id, patch);
  } catch (e) {
    if (e instanceof Error && e.message === "email_taken") return c.json({ error: "That email already belongs to another admin" }, 409);
    throw e;
  }

  // Invalidate the current session so the new credentials must be used next time.
  if (token) await destroySession(c.env, token);
  deleteCookie(c, sessionCookieName("admin"), { path: "/" });

  await logAdminAction(c.env, "credentials_changed", newEmail ?? session.email, ip, {
    emailChanged: !!newEmail,
    passwordChanged: !!newPassword,
  });

  return c.json({ ok: true, mustLoginAgain: true });
});
