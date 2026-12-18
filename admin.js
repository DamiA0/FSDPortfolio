// =============================================================
//  admin.js: make personal review links and manage reviews.
//  The admin key is kept only for this browser tab (sessionStorage).
// =============================================================

const $ = (id) => document.getElementById(id);
const KEY_NAME = "reviewsAdminKey";
let key = sessionStorage.getItem(KEY_NAME) || "";

const reviewLink = (token) => `${location.origin}/write-review.html?t=${encodeURIComponent(token)}`;
const projectName = (id) => { const p = findProject(id); return p ? shortTitle(p) : id; };

function toast(msg) {
  const t = $("toast");
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => (t.hidden = true), 2200);
}
async function copy(text) {
  try { await navigator.clipboard.writeText(text); toast("Link copied ✓"); }
  catch (_) { prompt("Copy this link:", text); }
}

function showLogin(error) {
  $("admin").hidden = true;
  $("sign-out").hidden = true;
  $("login").hidden = false;
  $("login-error").hidden = !error;
  $("login-error").textContent = error || "";
  $("login").key.focus();
}

async function showAdmin() {
  $("login").hidden = true;
  $("admin").hidden = false;
  $("sign-out").hidden = false;
  await loadInvites();
}

// ---------- Sign in / out ----------
$("login").addEventListener("submit", async (e) => {
  e.preventDefault();
  key = e.target.key.value.trim();
  try {
    await api("/admin/invites", { key });
    sessionStorage.setItem(KEY_NAME, key);
    e.target.reset();
    showAdmin();
  } catch (err) {
    key = "";
    showLogin(err.status === 401 ? "That admin key isn't right." : err.message);
  }
});
$("sign-out").addEventListener("click", () => {
  sessionStorage.removeItem(KEY_NAME);
  key = "";
  showLogin();
});

// ---------- Make a link ----------
$("project-select").innerHTML = PORTFOLIO.projects
  .filter((p) => p.id)
  .map((p) => `<option value="${esc(p.id)}">${esc(shortTitle(p))}</option>`)
  .join("");

$("create").addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.target;
  const err = $("create-error");
  err.hidden = true;
  if (!form.clientName.value.trim()) { err.textContent = "Add the client's name."; err.hidden = false; return; }
  try {
    const res = await api("/admin/invites", {
      method: "POST", key, body: { project: form.project.value, clientName: form.clientName.value },
    });
    const url = reviewLink(res.token);
    const name = projectName(res.project);
    $("new-link-name").textContent = `${res.clientName} (${name})`;
    $("new-link-url").value = url;
    $("email-new").href = `mailto:?subject=${encodeURIComponent(`Would you review ${name}?`)}&body=${encodeURIComponent(
      `Hi ${res.clientName},\n\n` +
      (isClientWork(findProject(res.project) || {})
        ? `Thank you for working with me on ${name}. If you have a minute, I'd really appreciate a short review. `
        : `Thanks for trying ${name}, a ${findProject(res.project).kind === "demo" ? "demo site" : "personal project"} I built myself. If you have a minute, I'd really appreciate a short review of what you thought. `) +
      `It will appear on my portfolio:\n\n${url}\n\nThe link is just for you and works once.\n\nThanks,\nSolomon`)}`;
    $("new-link").hidden = false;
    form.clientName.value = "";
    loadInvites();
  } catch (ex) {
    if (ex.status === 401) return showLogin("Please sign in again.");
    err.textContent = ex.message;
    err.hidden = false;
  }
});
$("copy-new").addEventListener("click", () => copy($("new-link-url").value));

// ---------- Links and reviews ----------
async function loadInvites() {
  const box = $("invites");
  try {
    const { invites } = await api("/admin/invites", { key });
    if (!invites.length) { box.innerHTML = `<p class="empty">No links yet. Make one above.</p>`; return; }
    box.innerHTML = `<div class="table-wrap"><table class="admin-table">
      <thead><tr><th>Client</th><th>Project</th><th>Made</th><th>Status</th><th><span class="sr-only">Actions</span></th></tr></thead>
      <tbody>${invites.map((i) => `
        <tr>
          <td>${esc(i.client_name)}</td>
          <td>${esc(projectName(i.project))}</td>
          <td>${esc(formatDate(i.created_at))}</td>
          <td>${i.review_id ? `${starsHTML(i.rating)} <span class="muted">Reviewed</span>`
            : i.used_at ? `<span class="muted">Review removed</span>` : `<span class="muted">Waiting</span>`}</td>
          <td class="actions">${i.used_at
            ? (i.review_id ? `<a class="btn btn-small btn-outline" href="review.html?p=${encodeURIComponent(i.project)}" target="_blank" rel="noopener">View</a>
                <button type="button" class="btn btn-small btn-outline danger" data-delete-review="${i.review_id}">Delete review</button>` : "")
            : `<button type="button" class="btn btn-small" data-copy="${esc(i.token)}">Copy link</button>
               <button type="button" class="btn btn-small btn-outline danger" data-withdraw="${esc(i.token)}">Withdraw</button>`}</td>
        </tr>`).join("")}</tbody></table></div>`;
  } catch (err) {
    if (err.status === 401) return showLogin("Please sign in again.");
    box.innerHTML = `<p class="empty">Couldn't load your links: ${esc(err.message)}</p>`;
  }
}

$("invites").addEventListener("click", async (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  try {
    if (b.dataset.copy) return copy(reviewLink(b.dataset.copy));
    if (b.dataset.withdraw) {
      if (!confirm("Withdraw this link? It will stop working.")) return;
      await api(`/admin/invites/${encodeURIComponent(b.dataset.withdraw)}`, { method: "DELETE", key });
      toast("Link withdrawn");
    }
    if (b.dataset.deleteReview) {
      if (!confirm("Delete this review from the portfolio? This can't be undone.")) return;
      await api(`/admin/reviews/${b.dataset.deleteReview}`, { method: "DELETE", key });
      toast("Review deleted");
    }
    loadInvites();
  } catch (err) {
    if (err.status === 401) return showLogin("Please sign in again.");
    toast(err.message);
  }
});

// ---------- Start ----------
if (key) {
  api("/admin/invites", { key }).then(showAdmin).catch(() => showLogin());
} else {
  showLogin();
}
