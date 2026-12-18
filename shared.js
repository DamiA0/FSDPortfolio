// =============================================================
//  shared.js: small helpers used by every page.
//  Load it after data.js and before the page's own script.
// =============================================================

// Escape text so nothing from data.js or a review can break the page
const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// The reviews API: the local one while testing on this computer, the live one otherwise
const IS_LOCAL = ["localhost", "127.0.0.1"].includes(location.hostname);
const REVIEWS_API = IS_LOCAL ? "http://localhost:8787" : PORTFOLIO.reviewsApi || "";

async function api(path, { method = "GET", body, key } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (key) headers["Authorization"] = `Bearer ${key}`;
  const res = await fetch(REVIEWS_API + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  let data = {};
  try { data = await res.json(); } catch (_) {}
  if (!res.ok) {
    const err = new Error(data.error || "Something went wrong. Please try again.");
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

// Five stars, filled to the exact average (e.g. 4.6 fills 92%)
function starsHTML(value, size = "") {
  const v = Math.max(0, Math.min(5, Number(value) || 0));
  return `<span class="stars ${size}" role="img" aria-label="Rated ${v.toFixed(1)} out of 5">` +
    `<span class="stars-bg" aria-hidden="true">★★★★★</span>` +
    `<span class="stars-fg" aria-hidden="true" style="width:${(v / 5) * 100}%">★★★★★</span></span>`;
}

const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

// Demo sites and personal projects say so clearly, so nobody mistakes them for client work
const KIND_LABELS = { demo: "Demo site", personal: "Personal project" };
const isClientWork = (p) => !p.kind || p.kind === "client";
function projectNoticeHTML(p) {
  if (isClientWork(p)) return "";
  return `<aside class="project-notice" role="note">
    <span class="notice-badge">${esc(KIND_LABELS[p.kind] || "Personal project")}</span>
    <p>${esc(p.note || `${shortTitle(p)} was designed and built by me. It isn't client work.`)}</p>
  </aside>`;
}
const shortTitle = (p) => p.title.split(":")[0];
const findProject = (id) => PORTFOLIO.projects.find((p) => p.id === id);
const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

// Light / dark theme (the choice is saved, and set before the page draws in <head>)
function setThemeIcon() {
  const btn = document.getElementById("theme-btn");
  if (btn) btn.textContent = document.documentElement.dataset.theme === "light" ? "☾" : "☀";
}
function toggleTheme() {
  const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem("theme", next); } catch (_) {}
  setThemeIcon();
}
document.getElementById("theme-btn")?.addEventListener("click", toggleTheme);
setThemeIcon();
