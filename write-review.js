// =============================================================
//  write-review.js: the form a client reaches from their
//  personal review link. URL: write-review.html?t=<token>
// =============================================================

const $ = (id) => document.getElementById(id);
const root = $("write-review");
$("year").textContent = new Date().getFullYear();

const token = new URLSearchParams(location.search).get("t") || "";
const TEXT_MIN = 10, TEXT_MAX = 1500;

function message(title, text, project) {
  root.innerHTML = `
    <div class="card notice">
      <h1>${esc(title)}</h1>
      <p class="lead">${esc(text)}</p>
      <p class="page-actions">${project
        ? `<a class="btn" href="review.html?p=${encodeURIComponent(project)}">See the reviews</a>`
        : `<a class="btn" href="/">Visit the portfolio</a>`}</p>
    </div>`;
}

(async function start() {
  if (!token) return message("This review link isn't complete", "Please open the full link you were sent, or ask Solomon for a new one.");
  try {
    const invite = await api(`/invite/${encodeURIComponent(token)}`);
    showForm(invite);
  } catch (err) {
    if (err.data?.used) return message("Thank you, you've already left a review", "Each review link can only be used once.", err.data.project);
    if (err.status === 404) return message("This review link isn't valid", "It may have been withdrawn. Please ask Solomon for a new one.");
    message("Something went wrong", "The review form couldn't load. Please try again in a moment.");
  }
})();

function showForm(invite) {
  const p = findProject(invite.project);
  const name = p ? shortTitle(p) : "the project";
  document.title = `Review ${name} | Solomon Adepoju`;

  const client = !p || isClientWork(p);
  root.innerHTML = `
    <section class="page-hero">
      <p class="eyebrow">Leave a review</p>
      <h1>${client ? `How was working on ${esc(name)}?` : `What did you think of ${esc(name)}?`}</h1>
      <p class="lead">Thanks for taking a moment. Your review will appear on the
        ${p ? `<a href="review.html?p=${encodeURIComponent(p.id)}" target="_blank" rel="noopener">${esc(name)} reviews page</a>` : "portfolio"}
        straight away, with the name you give below.</p>
      ${p ? projectNoticeHTML(p) : ""}
    </section>

    <form id="review-form" class="card review-form" novalidate>
      <fieldset class="star-input">
        <legend>Your rating <span class="req">(required)</span></legend>
        <div class="star-row" id="star-row">
          ${[1, 2, 3, 4, 5].map((n) => `
            <input type="radio" name="rating" id="star-${n}" value="${n}" class="sr-only">
            <label for="star-${n}" data-star="${n}" title="${plural(n, "star")}"><span aria-hidden="true">★</span><span class="sr-only">${plural(n, "star")}</span></label>`).join("")}
          <span class="star-text muted" id="star-text">Choose 1 to 5 stars</span>
        </div>
      </fieldset>

      <label class="field">
        <span>Your name <span class="req">(required, shown with your review)</span></span>
        <input type="text" name="name" maxlength="60" required autocomplete="name" value="${esc(invite.clientName || "")}">
      </label>

      <label class="field">
        <span>Your role or business <span class="muted">(optional)</span></span>
        <input type="text" name="role" maxlength="80" placeholder="${client ? "e.g. Owner, Your Business Name" : "e.g. Web developer, or Student"}" autocomplete="organization-title">
      </label>

      <label class="field">
        <span>Your review <span class="req">(required)</span></span>
        <textarea name="text" rows="6" minlength="${TEXT_MIN}" maxlength="${TEXT_MAX}" required
          placeholder="${client
            ? "What did you need, how did the project go, and how has the site worked for you?"
            : "What did you try, what worked well, and what could be better?"}"></textarea>
        <span class="counter muted" id="counter">0 / ${TEXT_MAX}</span>
      </label>

      <p class="form-error" id="form-error" role="alert" hidden></p>
      <button type="submit" class="btn" id="submit-btn">Post my review</button>
    </form>`;

  const form = $("review-form");
  const labels = [...form.querySelectorAll(".star-row label")];
  const words = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];
  const paint = (n) => labels.forEach((l) => l.classList.toggle("on", Number(l.dataset.star) <= n));
  const chosen = () => Number(form.rating.value || 0);

  form.addEventListener("change", (e) => {
    if (e.target.name !== "rating") return;
    paint(chosen());
    $("star-text").textContent = `${plural(chosen(), "star")}: ${words[chosen()]}`;
  });
  labels.forEach((l) => {
    l.addEventListener("mouseenter", () => paint(Number(l.dataset.star)));
    l.addEventListener("mouseleave", () => paint(chosen()));
  });
  form.text.addEventListener("input", () => ($("counter").textContent = `${form.text.value.length} / ${TEXT_MAX}`));

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const error = $("form-error");
    const fail = (msg, field) => { error.textContent = msg; error.hidden = false; field?.focus(); };
    error.hidden = true;

    if (!chosen()) return fail("Please choose a star rating.", $("star-1"));
    if (!form.name.value.trim()) return fail("Please add your name.", form.name);
    if (form.text.value.trim().length < TEXT_MIN) return fail(`Please write at least ${TEXT_MIN} characters.`, form.text);

    const btn = $("submit-btn");
    btn.disabled = true;
    btn.textContent = "Posting…";
    try {
      const res = await api("/reviews", {
        method: "POST",
        body: { token, rating: chosen(), name: form.name.value, role: form.role.value, text: form.text.value },
      });
      message("Thank you for your review!", "It's now live on the portfolio.", res.project);
    } catch (err) {
      if (err.data?.used) return message("Thank you, you've already left a review", "Each review link can only be used once.", err.data.project);
      btn.disabled = false;
      btn.textContent = "Post my review";
      fail(err.message);
    }
  });
}
