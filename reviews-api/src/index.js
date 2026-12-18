// =============================================================
//  Portfolio reviews API (Cloudflare Worker + D1)
//
//  Public:
//    GET  /summary            rating count and average for every project
//    GET  /reviews?project=x  one project's rating summary and reviews
//    GET  /invite/:token      check a review link before showing the form
//    POST /reviews            submit a review with a one-time invite token
//
//  Admin (header "Authorization: Bearer <ADMIN_KEY>"):
//    GET    /admin/invites          every invite and whether it was used
//    POST   /admin/invites          make a review link { project, clientName }
//    DELETE /admin/invites/:token   withdraw an unused link
//    DELETE /admin/reviews/:id      remove a published review
// =============================================================

const LIMITS = { name: 60, role: 80, textMin: 10, textMax: 1500, clientName: 80 };
const PROJECT_ID = /^[a-z0-9-]{1,40}$/;

export default {
  async fetch(request, env) {
    const cors = corsHeaders(request, env);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });

    try {
      const res = await route(request, env);
      for (const [k, v] of Object.entries(cors)) res.headers.set(k, v);
      return res;
    } catch (err) {
      console.error(err);
      return json({ error: "Something went wrong. Please try again." }, 500, cors);
    }
  },
};

async function route(request, env) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "") || "/";
  const method = request.method;

  if (method === "GET" && path === "/summary") return summary(env);
  if (method === "GET" && path === "/reviews") return projectReviews(env, url.searchParams.get("project") || "");
  if (method === "GET" && path.startsWith("/invite/")) return checkInvite(env, decodeURIComponent(path.slice(8)));
  if (method === "POST" && path === "/reviews") return submitReview(request, env);

  if (path.startsWith("/admin/")) {
    if (!(await isAdmin(request, env))) return json({ error: "Wrong admin key." }, 401);
    if (method === "GET" && path === "/admin/invites") return listInvites(env);
    if (method === "POST" && path === "/admin/invites") return createInvite(request, env);
    if (method === "DELETE" && path.startsWith("/admin/invites/")) return deleteInvite(env, decodeURIComponent(path.slice(15)));
    if (method === "DELETE" && path.startsWith("/admin/reviews/")) return deleteReview(env, Number(path.slice(15)));
  }

  return json({ error: "Not found." }, 404);
}

// ---------- Public ----------

async function summary(env) {
  const { results } = await env.DB.prepare(
    "SELECT project, COUNT(*) AS count, ROUND(AVG(rating), 2) AS average FROM reviews GROUP BY project"
  ).all();
  const projects = {};
  for (const r of results) projects[r.project] = { count: r.count, average: r.average };
  return json({ projects });
}

async function projectReviews(env, project) {
  if (!PROJECT_ID.test(project)) return json({ error: "Unknown project." }, 400);
  const { results } = await env.DB.prepare(
    "SELECT id, name, role, rating, text, created_at FROM reviews WHERE project = ? ORDER BY created_at DESC"
  ).bind(project).all();
  const count = results.length;
  const average = count ? Math.round((results.reduce((s, r) => s + r.rating, 0) / count) * 100) / 100 : 0;
  const breakdown = [5, 4, 3, 2, 1].map((stars) => ({ stars, count: results.filter((r) => r.rating === stars).length }));
  return json({ project, count, average, breakdown, reviews: results });
}

async function checkInvite(env, token) {
  const invite = await env.DB.prepare("SELECT project, client_name, used_at FROM invites WHERE token = ?").bind(token).first();
  if (!invite) return json({ error: "This review link isn't valid." }, 404);
  if (invite.used_at) return json({ error: "This link has already been used.", used: true, project: invite.project }, 410);
  return json({ project: invite.project, clientName: invite.client_name });
}

async function submitReview(request, env) {
  const body = await readJson(request);
  if (!body) return json({ error: "Please send the form again." }, 400);

  const token = clean(body.token, 100);
  const name = clean(body.name, LIMITS.name);
  const role = clean(body.role, LIMITS.role);
  const text = clean(body.text, LIMITS.textMax, true);
  const rating = Number(body.rating);

  if (!token) return json({ error: "This review link isn't valid." }, 400);
  if (!name) return json({ error: "Please add your name." }, 400);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return json({ error: "Please choose a star rating." }, 400);
  if (text.length < LIMITS.textMin) return json({ error: `Please write at least ${LIMITS.textMin} characters.` }, 400);

  // Insert the review and use up the invite together, so each link works exactly once.
  const now = new Date().toISOString();
  const [insert] = await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO reviews (project, name, role, rating, text, created_at, invite_token)
       SELECT project, ?, ?, ?, ?, ?, token FROM invites WHERE token = ? AND used_at IS NULL`
    ).bind(name, role, rating, text, now, token),
    env.DB.prepare("UPDATE invites SET used_at = ? WHERE token = ? AND used_at IS NULL").bind(now, token),
  ]);

  if (insert.meta.changes !== 1) {
    const invite = await env.DB.prepare("SELECT project, used_at FROM invites WHERE token = ?").bind(token).first();
    if (invite?.used_at) return json({ error: "This link has already been used.", used: true, project: invite.project }, 410);
    return json({ error: "This review link isn't valid." }, 404);
  }
  const review = await env.DB.prepare("SELECT project FROM reviews WHERE invite_token = ?").bind(token).first();
  return json({ ok: true, project: review.project }, 201);
}

// ---------- Admin ----------

async function listInvites(env) {
  const { results: invites } = await env.DB.prepare(
    `SELECT i.token, i.project, i.client_name, i.created_at, i.used_at, r.id AS review_id, r.rating
     FROM invites i LEFT JOIN reviews r ON r.invite_token = i.token ORDER BY i.created_at DESC`
  ).all();
  return json({ invites });
}

async function createInvite(request, env) {
  const body = await readJson(request);
  const project = clean(body?.project, 40);
  const clientName = clean(body?.clientName, LIMITS.clientName);
  if (!PROJECT_ID.test(project)) return json({ error: "Choose a project." }, 400);
  if (!clientName) return json({ error: "Add the client's name." }, 400);

  const bytes = crypto.getRandomValues(new Uint8Array(24));
  const token = btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  await env.DB.prepare("INSERT INTO invites (token, project, client_name, created_at) VALUES (?, ?, ?, ?)")
    .bind(token, project, clientName, new Date().toISOString()).run();
  return json({ token, project, clientName }, 201);
}

async function deleteInvite(env, token) {
  const res = await env.DB.prepare("DELETE FROM invites WHERE token = ? AND used_at IS NULL").bind(token).run();
  if (res.meta.changes !== 1) return json({ error: "Only unused links can be withdrawn." }, 400);
  return json({ ok: true });
}

async function deleteReview(env, id) {
  if (!Number.isInteger(id)) return json({ error: "Unknown review." }, 400);
  const res = await env.DB.prepare("DELETE FROM reviews WHERE id = ?").bind(id).run();
  if (res.meta.changes !== 1) return json({ error: "Unknown review." }, 404);
  return json({ ok: true });
}

async function isAdmin(request, env) {
  const given = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!env.ADMIN_KEY || !given) return false;
  // Compare hashes so the check takes the same time whatever was typed.
  const enc = new TextEncoder();
  const [a, b] = await Promise.all([
    crypto.subtle.digest("SHA-256", enc.encode(given)),
    crypto.subtle.digest("SHA-256", enc.encode(env.ADMIN_KEY)),
  ]);
  return crypto.subtle.timingSafeEqual(a, b);
}

// ---------- Helpers ----------

function corsHeaders(request, env) {
  const origin = request.headers.get("Origin") || "";
  const allowed = (env.ALLOWED_ORIGINS || "").split(",").map((s) => s.trim());
  const headers = { "Vary": "Origin" };
  if (allowed.includes(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers["Access-Control-Allow-Methods"] = "GET, POST, DELETE, OPTIONS";
    headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization";
    headers["Access-Control-Max-Age"] = "86400";
  }
  return headers;
}

function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...extra },
  });
}

async function readJson(request) {
  if (Number(request.headers.get("Content-Length") || 0) > 10_000) return null;
  try {
    const text = await request.text();
    return text.length > 10_000 ? null : JSON.parse(text);
  } catch {
    return null;
  }
}

// Trim, cap the length, and drop control characters (keeping line breaks in long text).
function clean(value, max, multiline = false) {
  if (typeof value !== "string") return "";
  const re = multiline ? /[\u0000-\u0009\u000B-\u001F\u007F]/g : /[\u0000-\u001F\u007F]/g;
  return value.replace(re, "").replace(/\r/g, "").trim().slice(0, max);
}
