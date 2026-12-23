// =============================================================
//  review-page.js: one project's rating, process screenshots
//  and client reviews. URL: review.html?p=<project id>
// =============================================================

const $ = (id) => document.getElementById(id);
const root = $("review-page");
$("year").textContent = new Date().getFullYear();

const projectId = new URLSearchParams(location.search).get("p") || "";
const project = findProject(projectId);

if (!project) {
  root.innerHTML = `
    <h1>Project not found</h1>
    <p class="lead">That project doesn't exist or has moved.</p>
    <p class="page-actions"><a class="btn" href="/#projects">See all projects</a></p>`;
} else {
  document.title = `${project.title} | FSD Portfolio`;
  // Each project gets its own description and address in search results
  document.querySelector('meta[name="description"]').content = project.summary;
  const canonical = document.createElement("link");
  canonical.rel = "canonical";
  canonical.href = `https://fsdportfolio.com/review.html?p=${encodeURIComponent(project.id)}`;
  document.head.append(canonical);
  renderPage(project);
  loadReviews(project);
}

function renderPage(p) {
  const links = [];
  if (p.live) links.push(`<a class="btn" href="${esc(p.live)}" target="_blank" rel="noopener">Visit the live site ↗</a>`);
  if (p.code) links.push(`<a class="btn btn-outline" href="${esc(p.code)}" target="_blank" rel="noopener">${GITHUB_ICON}Source code</a>`);
  const shots = p.screenshots || [];

  root.innerHTML = `
    <section class="page-hero">
      <p class="eyebrow">Project reviews</p>
      <h1>${esc(p.title)}</h1>
      <p class="lead">${esc(p.summary)}</p>
      ${projectNoticeHTML(p)}
      <div class="page-actions">${links.join("")}</div>
    </section>

    <section class="card rating-summary" id="rating-summary" aria-live="polite">
      <p class="empty">Loading reviews…</p>
    </section>

    <section class="page-section" aria-labelledby="how-heading">
      <h2 id="how-heading">How it works</h2>
      ${shots.length
        ? `<p class="hint">Step by step through the site. Click a screenshot to see it bigger.</p>
           <ol class="shots">${shots.map((s, i) => `
             <li class="shot">
               <button type="button" class="shot-btn" data-shot="${i}" aria-label="Open screenshot ${i + 1}: ${esc(s.caption)}">
                 <img src="${esc(s.src)}" alt="" loading="lazy" width="640" height="400">
               </button>
               <p><span class="step">${i + 1}</span>${esc(s.caption)}</p>
             </li>`).join("")}</ol>`
        : `<p class="empty">Screenshots coming soon. In the meantime, <a href="${esc(p.live || "/#projects")}" target="_blank" rel="noopener">try the live site</a>.</p>`}
    </section>

    <section class="page-section" aria-labelledby="reviews-heading">
      <h2 id="reviews-heading">${isClientWork(p) ? "What clients say" : "What people say"}</h2>
      ${isClientWork(p) ? "" : `<p class="hint">Reviews from people who have tried ${esc(shortTitle(p))}. As it's ${p.kind === "demo" ? "a demo" : p.kind === "business" ? "my own business tool" : "a personal project"}, these aren't from paying clients.</p>`}
      <div id="reviews-list"><p class="empty">Loading reviews…</p></div>
    </section>`;

  setUpLightbox(shots);
}

async function loadReviews(p) {
  const summary = $("rating-summary");
  const list = $("reviews-list");
  try {
    const data = await api(`/reviews?project=${encodeURIComponent(p.id)}`);
    if (!data.count) {
      summary.innerHTML = `${starsHTML(0, "stars-lg")}<p class="rating-big-text">No reviews yet</p>
        <p class="muted">${isClientWork(p)
          ? "Reviews are added by clients I've worked with, using a personal link."
          : "Reviews are added by people who have tried the site, using a personal link."}</p>`;
      list.innerHTML = `<p class="empty">No reviews yet for ${esc(shortTitle(p))}.</p>`;
      return;
    }
    summary.innerHTML = `
      <div class="rating-overall">
        <strong class="rating-number">${data.average.toFixed(1)}</strong>
        <div>${starsHTML(data.average, "stars-lg")}<p class="muted">${plural(data.count, "review")}</p></div>
      </div>
      <ul class="rating-bars" aria-label="Breakdown by star rating">${data.breakdown.map((b) => `
        <li><span>${b.stars} ★</span>
          <span class="bar" aria-hidden="true"><span style="width:${(b.count / data.count) * 100}%"></span></span>
          <span class="muted">${b.count}</span>
          <span class="sr-only">${plural(b.count, "review")} with ${b.stars} stars</span></li>`).join("")}
      </ul>`;
    list.innerHTML = `<div class="reviews">${data.reviews.map((r) => `
      <article class="card review">
        <div class="review-top">${starsHTML(r.rating)}<time class="muted" datetime="${esc(r.created_at)}">${esc(formatDate(r.created_at))}</time></div>
        <blockquote>${esc(r.text).replace(/\n/g, "<br>")}</blockquote>
        <p class="review-by"><strong>${esc(r.name)}</strong>${r.role ? `<span class="muted"> · ${esc(r.role)}</span>` : ""}</p>
      </article>`).join("")}</div>`;
  } catch (_) {
    summary.innerHTML = `<p class="empty">Reviews couldn't load right now. Please try again later.</p>`;
    list.innerHTML = "";
  }
}

// ---------- Screenshot viewer ----------
function setUpLightbox(shots) {
  const box = $("lightbox");
  if (!shots.length || typeof box.showModal !== "function") return;
  let current = 0;

  const show = (i) => {
    current = (i + shots.length) % shots.length;
    $("lightbox-img").src = shots[current].src;
    $("lightbox-img").alt = shots[current].caption;
    $("lightbox-caption").textContent = shots[current].caption;
    $("lightbox-count").textContent = `${current + 1} of ${shots.length}`;
  };

  root.addEventListener("click", (e) => {
    const b = e.target.closest(".shot-btn");
    if (!b) return;
    show(Number(b.dataset.shot));
    box.showModal();
  });
  $("lightbox-prev").addEventListener("click", () => show(current - 1));
  $("lightbox-next").addEventListener("click", () => show(current + 1));
  $("lightbox-close").addEventListener("click", () => box.close());
  box.addEventListener("click", (e) => { if (e.target === box) box.close(); }); // click outside the picture
  box.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") show(current - 1);
    if (e.key === "ArrowRight") show(current + 1);
  });
}
