// =============================================================
//  app.js: builds the page from data.js and adds the
//  interactive features and PWA bits.
//  You normally don't need to edit this file.
// =============================================================

const P = PORTFOLIO;
const $ = (id) => document.getElementById(id);
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
document.documentElement.classList.add("js");

// esc, starsHTML, api, shortTitle and the theme toggle come from shared.js

const link = (href, text, cls = "", icon = "") =>
  `<a href="${esc(href)}" class="${cls}" ${href.startsWith("http") ? 'target="_blank" rel="noopener"' : ""}>${icon}${esc(text)}</a>`;

// Skill chips are buttons: clicking one opens the skill explorer
const chips = (items) =>
  `<ul class="chips">${items
    .map((t) => `<li><button type="button" class="chip" data-skill="${esc(t)}">${esc(t)}</button></li>`)
    .join("")}</ul>`;

function toast(msg) {
  const t = $("toast");
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => (t.hidden = true), 2200);
}

// =============================================================
//  HERO: name, typing effect, links, counters
// =============================================================
$("hero-location").textContent = P.location;
$("hero-name").textContent = P.name;
$("hero-intro").textContent = P.intro;
$("role-static").textContent = P.roles[0];

(function typeRoles() {
  const el = $("typed");
  if (reducedMotion) { el.textContent = P.roles[0]; return; }
  let r = 0, i = 0, deleting = false;
  (function tick() {
    const word = P.roles[r];
    el.textContent = word.slice(0, i);
    if (!deleting && i < word.length) { i++; setTimeout(tick, 70); }
    else if (!deleting) { deleting = true; setTimeout(tick, 1800); }
    else if (i > 0) { i--; setTimeout(tick, 35); }
    else { deleting = false; r = (r + 1) % P.roles.length; setTimeout(tick, 300); }
  })();
})();

const socials = [];
if (P.github) socials.push(link(P.github, "GitHub", "", GITHUB_ICON));
if (P.linkedin) socials.push(link(P.linkedin, "LinkedIn", "", LINKEDIN_ICON));
if (P.cv) socials.push(link(P.cv, "Download CV"));
$("hero-links").innerHTML = socials.join("");

$("stats").innerHTML = P.stats
  .map((s) => `<div class="stat"><strong data-count="${s.value}">${reducedMotion ? s.value : 0}</strong><span>${esc(s.label)}</span></div>`)
  .join("");

function runCounters() {
  document.querySelectorAll("[data-count]").forEach((el) => {
    const end = Number(el.dataset.count);
    const start = performance.now();
    (function step(now) {
      const p = Math.min((now - start) / 1200, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    })(start);
  });
}
if (!reducedMotion) setTimeout(runCounters, 400);

// =============================================================
//  ABOUT + SKILLS
// =============================================================
$("about-text").innerHTML = P.about.map((p) => `<p>${esc(p)}</p>`).join("");

// Profile card: photo (or initials until a photo is added), headline facts and links
// Avatar: your photo if data.js has one, otherwise your initials
function avatarHTML() {
  const initials = P.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  return P.photo
    ? `<img src="${esc(P.photo)}" alt="Photo of ${esc(P.name)}" width="112" height="112">`
    : `<span aria-hidden="true">${esc(initials)}</span>`;
}
$("hero-avatar").innerHTML = avatarHTML();

// Tapping an avatar opens it full size
const viewer = $("photo-viewer");
function openPhoto() {
  $("photo-viewer-body").innerHTML = `
    <div class="viewer-photo">${P.photo
      ? `<img src="${esc(P.photo)}" alt="Photo of ${esc(P.name)}">`
      : `<span aria-hidden="true">${esc(P.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join(""))}</span>`}</div>
    <p class="viewer-name">${esc(P.name)}</p>
    <p class="viewer-role">${esc(P.roles[0])} · ${esc(P.location.split("·")[0].trim())}</p>`;
  viewer.showModal();
}
document.addEventListener("click", (e) => { if (e.target.closest("button.avatar")) openPhoto(); });
viewer.addEventListener("click", (e) => {
  // close on the × or a click outside the photo
  if (e.target === viewer || e.target.closest(".viewer-close")) viewer.close();
});

(function profileCard() {
  const E = P.education;
  const facts = [
    ["📍", P.location.split("·")[0].trim()],
    E && ["🎓", `${E.degree}, ${E.school.replace("Manchester Metropolitan University", "Man Met")}`],
    ["🚀", `${plural(P.projects.filter((p) => p.live).length, "live project")} deployed`],
  ].filter(Boolean);
  const links = [];
  if (P.github) links.push(link(P.github, "GitHub", "btn btn-small btn-outline", GITHUB_ICON));
  if (P.linkedin) links.push(link(P.linkedin, "LinkedIn", "btn btn-small btn-outline", LINKEDIN_ICON));
  if (P.email) links.push(link(`mailto:${P.email}`, "Email me", "btn btn-small"));
  $("profile-card").innerHTML = `
    <button type="button" class="avatar" aria-label="View profile photo">${avatarHTML()}</button>
    <h3 class="profile-name">${esc(P.name)}</h3>
    <p class="profile-role">${esc(P.roles[0])}</p>
    ${P.availability ? `<p class="availability"><span class="dot" aria-hidden="true"></span>${esc(P.availability)}</p>` : ""}
    <ul class="profile-facts">${facts.map(([icon, text]) => `<li><span aria-hidden="true">${icon}</span>${esc(text)}</li>`).join("")}</ul>
    <div class="profile-links">${links.join("")}</div>`;
})();

// Build an index: skill name -> everywhere it appears
const skillIndex = {};
const addUse = (skill, use) => (skillIndex[skill] = skillIndex[skill] || []).push(use);
P.projects.forEach((p, i) => p.stack.forEach((s) => addUse(s, { type: "Project", title: p.title, project: i })));
P.education.modules.forEach((m, mi) =>
  m.skills.forEach((s) => addUse(s, { type: `Uni · ${m.year}`, title: m.name, module: mi }))
);
const projectCount = (skill) => (skillIndex[skill] || []).filter((u) => u.project !== undefined).length;

// Simple line icons for each skill group (set "icon" on a group in data.js)
const ICONS = {
  code: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 4l-3 16"/>',
  layout: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 9h18M9 9v11"/>',
  database: '<ellipse cx="12" cy="5.5" rx="7.5" ry="2.8"/><path d="M4.5 5.5v6.5c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8V5.5M4.5 12v6.5c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8V12"/>',
  cloud: '<path d="M7 19h10.5a4.5 4.5 0 0 0 .6-8.96A6.5 6.5 0 0 0 5.6 12.2 3.5 3.5 0 0 0 7 19z"/>',
  spark: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M18.5 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>',
  briefcase: '<rect x="3" y="7.5" width="18" height="12.5" rx="2.5"/><path d="M9 7.5V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5v2M3 13h18"/>',
};
const iconSVG = (name) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ICONS.code}</svg>`;

// A skill chip: filled with a count if used in projects, outlined if it came from university
function skillChip(skill) {
  const n = projectCount(skill);
  return `<li><button type="button" class="chip${n ? "" : " chip-study"}" data-skill="${esc(skill)}"` +
    ` aria-label="${esc(skill)}: ${n ? `used in ${plural(n, "project")}` : "learned at university"}">` +
    `${esc(skill)}${n ? `<span class="chip-count" aria-hidden="true">${n}</span>` : ""}</button></li>`;
}

// Core stack: the skills used in the most projects
const allSkills = P.skills.flatMap((g) => g.items);
const core = [...allSkills].sort((a, b) => projectCount(b) - projectCount(a)).filter((s) => projectCount(s) > 1).slice(0, 8);
$("core-stack").innerHTML = core.length ? `
  <div class="core-head">
    <h3>Core stack</h3>
    <p>What I reach for most, by how many of my ${P.projects.length} projects use it.</p>
  </div>
  <ul class="core-list">${core.map((s) => {
    const n = projectCount(s);
    return `<li><button type="button" class="core-skill" data-skill="${esc(s)}">
      <span class="core-name">${esc(s)}</span>
      <span class="core-meter" aria-hidden="true"><span style="width:${(n / P.projects.length) * 100}%"></span></span>
      <span class="core-count">${n} of ${P.projects.length} projects</span>
    </button></li>`;
  }).join("")}</ul>` : "";

$("skills-grid").innerHTML = P.skills
  .map((g, gi) => {
    const fromUni = g.items.filter((s) => !projectCount(s)).length;
    return `
      <div class="card skill-group collapsible">
        <h3 class="skill-group-head">
          <button type="button" class="collapse-toggle" aria-expanded="false" aria-controls="skills-${gi}">
            <span class="skill-icon">${iconSVG(g.icon)}</span>
            <span class="skill-group-text"><span class="skill-group-name">${esc(g.group)}</span>
              <span class="skill-group-meta">${plural(g.items.length, "skill")}${fromUni ? ` · ${fromUni} from university` : " · all used in projects"}</span></span>
            <span class="chevron" aria-hidden="true"></span>
          </button>
        </h3>
        <div class="collapse" id="skills-${gi}" inert><div>
          <ul class="chips">${g.items.map(skillChip).join("")}</ul>
        </div></div>
      </div>`;
  })
  .join("");

function showSkill(skill) {
  const panel = $("skill-panel");
  const uses = skillIndex[skill] || [];
  document.querySelectorAll("[data-skill]").forEach((c) => c.classList.toggle("selected", c.dataset.skill === skill));
  const list = (items) => `<ul>${items
    .map((u) => `<li><span class="badge">${esc(u.type)}</span><a data-use="${uses.indexOf(u)}">${esc(u.title)}</a></li>`)
    .join("")}</ul>`;
  const projects = uses.filter((u) => u.project !== undefined);
  const uni = uses.filter((u) => u.project === undefined);
  panel.innerHTML = `
    <div class="panel-head">
      <h3>${esc(skill)}</h3>
      <button type="button" class="panel-close" aria-label="Close">×</button>
    </div>
    ${uses.length ? `<div class="panel-cols">
        ${projects.length ? `<div><h4>In ${plural(projects.length, "project")}</h4>${list(projects)}</div>` : ""}
        ${uni.length ? `<div><h4>At university</h4>${list(uni)}</div>` : ""}
      </div>`
      : `<p class="empty">Learning this through self-study. Projects using it are coming soon.</p>`}`;
  panel.hidden = false;
  panel.classList.remove("fade-in"); void panel.offsetWidth; panel.classList.add("fade-in");
  panel.querySelector(".panel-close").addEventListener("click", () => {
    panel.hidden = true;
    document.querySelectorAll("[data-skill].selected").forEach((c) => c.classList.remove("selected"));
  });
  panel.querySelectorAll("[data-use]").forEach((a) =>
    a.addEventListener("click", () => {
      const u = uses[Number(a.dataset.use)];
      if (u.project !== undefined) goToProject(u.project);
      else goToModule(u.module);
    })
  );
}

// Any skill anywhere on the page opens the explorer
document.addEventListener("click", (e) => {
  const chip = e.target.closest("button[data-skill]");
  if (!chip) return;
  showSkill(chip.dataset.skill);
  const panel = $("skill-panel");
  if (chip.closest("#skills")) panel.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "nearest" });
  else panel.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });
});

// =============================================================
//  PROJECTS: filters + "read more"
// =============================================================
function renderProjects(filter = "All") {
  const list = P.projects
    .map((p, i) => ({ p, i }))
    .filter(({ p }) => filter === "All" || p.stack.includes(filter));
  $("projects-list").innerHTML = list.length
    ? list.map(({ p, i }) => {
        const links = [];
        if (p.live) links.push(link(p.live, "Live demo ↗", "btn btn-small"));
        if (p.code) links.push(`<a href="${esc(p.code)}" class="btn btn-small btn-outline" target="_blank" rel="noopener">${GITHUB_ICON}Source code</a>`);
        if (p.id) links.push(link(`review.html?p=${encodeURIComponent(p.id)}`, "Reviews & screenshots", "btn btn-small btn-outline"));
        return `
          <article class="card project collapsible fade-in" id="project-${i}">
            <h3 class="project-head">
              <button type="button" class="collapse-toggle" aria-expanded="false" aria-controls="more-${i}">
                <span class="project-title">${esc(p.title)}</span>
                <span class="year">${esc(p.year || "")}</span>
                <span class="toggle-label">Details</span><span class="chevron" aria-hidden="true"></span>
              </button>
            </h3>
            ${p.id ? `<a class="rating" href="review.html?p=${encodeURIComponent(p.id)}" data-rating="${esc(p.id)}" hidden></a>` : ""}
            <p class="summary">${esc(p.summary)}</p>
            <div class="collapse" id="more-${i}" inert><div>
              <h4>The problem</h4>
              <p>${esc(p.problem)}</p>
              <h4>What I built</h4>
              <ul class="points">${p.built.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>
              ${p.learned ? `<h4>What I learned</h4><p>${esc(p.learned)}</p>` : ""}
              <h4>Built with</h4>
              ${chips(p.stack)}
            </div></div>
            ${links.length ? `<div class="project-links">${links.join("")}</div>` : ""}
          </article>`;
      }).join("")
    : `<p class="empty">No projects with that technology yet.</p>`;
  showRatings();
}

// =============================================================
//  REVIEWS: star rating on each project and an overall total
// =============================================================
let reviewSummary = null; // { projectId: { count, average } }, filled from the reviews API

function showRatings() {
  if (!reviewSummary) return;
  document.querySelectorAll(".rating[data-rating]").forEach((el) => {
    const r = reviewSummary[el.dataset.rating];
    el.hidden = !r || !r.count;
    if (r && r.count) {
      el.innerHTML = `${starsHTML(r.average)}<span>${r.average.toFixed(1)} · ${plural(r.count, "review")}</span>`;
      el.setAttribute("aria-label", `Rated ${r.average.toFixed(1)} out of 5 from ${plural(r.count, "review")}. See reviews`);
    }
  });

  // Overall: every review across every project
  const all = Object.values(reviewSummary);
  const count = all.reduce((n, r) => n + r.count, 0);
  const total = $("reviews-total");
  total.hidden = count === 0;
  if (count) {
    const average = all.reduce((s, r) => s + r.average * r.count, 0) / count;
    total.innerHTML = `${starsHTML(average, "stars-lg")}<strong>${average.toFixed(1)}</strong>` +
      `<span>average from ${plural(count, "review")} across ${plural(all.length, "project")}</span>`;
  }
}

if (REVIEWS_API) {
  api("/summary")
    .then((data) => { reviewSummary = data.projects || {}; showRatings(); })
    .catch(() => {}); // if reviews can't load, the page simply shows no ratings
}

// Most-used technologies first; only the top few show until "More" is clicked
const tagCount = {};
P.projects.forEach((p) => p.stack.forEach((t) => (tagCount[t] = (tagCount[t] || 0) + 1)));
const allTags = ["All", ...Object.keys(tagCount).sort((a, b) => tagCount[b] - tagCount[a])];
const FILTERS_SHOWN = 9; // "All" + 8
$("filters").innerHTML = allTags
  .map((t, i) => `<button type="button" class="filter" aria-pressed="${t === "All"}" data-filter="${esc(t)}"${i >= FILTERS_SHOWN ? " hidden" : ""}>${esc(t)}</button>`)
  .join("") +
  (allTags.length > FILTERS_SHOWN ? `<button type="button" class="filter" id="more-filters" aria-expanded="false">More ▾</button>` : "");
$("filters").addEventListener("click", (e) => {
  if (e.target.id === "more-filters") {
    const open = e.target.getAttribute("aria-expanded") === "false";
    document.querySelectorAll(".filter[data-filter]").forEach((f, i) => {
      if (i >= FILTERS_SHOWN) f.hidden = !open && f.getAttribute("aria-pressed") !== "true";
    });
    e.target.setAttribute("aria-expanded", open);
    e.target.textContent = open ? "Fewer ▴" : "More ▾";
    return;
  }
  const b = e.target.closest(".filter");
  if (!b) return;
  document.querySelectorAll(".filter").forEach((f) => f.setAttribute("aria-pressed", f === b));
  renderProjects(b.dataset.filter);
});
// Dropdowns: skill groups and project cards open and close from their header
function setOpen(btn, open) {
  btn.setAttribute("aria-expanded", open);
  btn.closest(".collapsible").classList.toggle("open", open);
  $(btn.getAttribute("aria-controls")).inert = !open;
  const label = btn.querySelector(".toggle-label");
  if (label) label.textContent = open ? "Hide" : "Details";
}
document.addEventListener("click", (e) => {
  const b = e.target.closest(".collapse-toggle");
  if (b) setOpen(b, b.getAttribute("aria-expanded") === "false");
});
renderProjects();

function goToProject(i) {
  document.querySelector('.filter[data-filter="All"]').click();
  const card = $(`project-${i}`);
  setOpen(card.querySelector(".collapse-toggle"), true);
  card.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });
  card.classList.add("highlight");
  setTimeout(() => card.classList.remove("highlight"), 2000);
}

// =============================================================
//  EDUCATION: the modules most relevant to full-stack work,
//  each with how it connects and where I've used it
// =============================================================
const E = P.education;
$("edu-head").innerHTML = `
  <div><h3>${esc(E.degree)}</h3><p>${esc(E.school)}</p></div><p>${esc(E.dates)}</p>`;
$("edu-intro").textContent = E.intro || "";

const projectIndex = Object.fromEntries(P.projects.map((p, i) => [p.id, i]));

$("edu-modules").innerHTML = E.modules
  .map((m, mi) => {
    const used = (m.usedIn || []).filter((id) => id in projectIndex);
    return `
      <article class="edu-module" id="module-${mi}" tabindex="-1">
        <div class="edu-module-top"><h4>${esc(m.name)}</h4><span class="badge">${esc(m.year)}</span></div>
        <p class="connection"><strong>How it connects:</strong> ${esc(m.connection)}</p>
        ${chips(m.skills)}
        ${used.length ? `<p class="used-in"><span>Used in</span>${used
          .map((id) => `<button type="button" class="used-link" data-project="${projectIndex[id]}">${esc(shortTitle(P.projects[projectIndex[id]]))} →</button>`)
          .join("")}</p>` : ""}
      </article>`;
  })
  .join("");

$("edu-modules").addEventListener("click", (e) => {
  const b = e.target.closest(".used-link");
  if (b) goToProject(Number(b.dataset.project));
});

function goToModule(i) {
  const card = $(`module-${i}`);
  if (!card) return;
  card.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });
  card.focus({ preventScroll: true });
  card.classList.add("highlight");
  setTimeout(() => card.classList.remove("highlight"), 2000);
}

// =============================================================
//  CONTACT
// =============================================================
const contact = [
  link(`mailto:${P.email}`, "Email me", "btn"),
  `<button type="button" class="btn btn-outline" id="copy-email">Copy email</button>`,
];
if (P.linkedin) contact.push(link(P.linkedin, "LinkedIn", "btn btn-outline", LINKEDIN_ICON));
if (P.github) contact.push(link(P.github, "GitHub", "btn btn-outline", GITHUB_ICON));
$("contact-links").innerHTML = contact.join("");
$("copy-email").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(P.email); toast("Email copied ✓"); }
  catch (_) { toast(P.email); }
});
$("year").textContent = new Date().getFullYear();

// =============================================================
//  MINI TERMINAL
// =============================================================
const out = $("term-out");
const scrollTo = (id) => $(id).scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
function print(html) { out.insertAdjacentHTML("beforeend", html + "\n"); out.scrollTop = out.scrollHeight; }

const commands = {
  help: () => print(
    "Available commands:\n" +
    "  about      who I am\n  skills     what I work with\n  projects   things I've built\n" +
    "  open N     open project N's live site\n" +
    "  education  my degree\n  contact    get in touch\n  github     open my GitHub\n" +
    "  cv         download my CV\n  theme      switch light/dark\n  clear      clear the screen"),
  about: () => { print(esc(P.about[0])); scrollTo("about"); },
  skills: () => { print(P.skills.map((s) => `${esc(s.group)}: ${s.items.map(esc).join(", ")}`).join("\n")); scrollTo("skills"); },
  projects: () => {
    print(P.projects.map((p, i) => `[${i + 1}] ${esc(p.title)}`).join("\n") +
      `\n<span class="muted">Type "open 1" to visit a live site.</span>`);
    scrollTo("projects");
  },
  open: (arg) => {
    const p = P.projects[Number(arg) - 1];
    if (!p) return print(`Usage: open N, where N is 1 to ${P.projects.length}. Type "projects" to see the list.`);
    if (!p.live) return print(`${esc(p.title)} has no live site yet.`);
    print(`Opening ${esc(p.title)}…`);
    window.open(p.live, "_blank", "noopener");
  },
  education: () => { print(`${esc(E.degree)}\n${esc(E.school)}, ${esc(E.dates)}`); scrollTo("education"); },
  contact: () => { print(`Email: ${esc(P.email)}`); scrollTo("contact"); },
  github: () => { print("Opening GitHub…"); window.open(P.github, "_blank", "noopener"); },
  cv: () => {
    if (P.cv) { print("Opening CV…"); window.open(P.cv, "_blank"); }
    else print('<span class="muted">CV coming soon. Type "contact" to reach me.</span>');
  },
  theme: () => { toggleTheme(); print(`Theme: ${document.documentElement.dataset.theme}`); },
  clear: () => (out.innerHTML = ""),
  sudo: () => print("Nice try 😄 You'll need to hire me first."),
};

print(`<span class="muted">Welcome! Type <span class="cmd">help</span> to explore.</span>`);
const history = [];
let hIndex = 0;
$("term-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = $("term-in");
  const raw = input.value.trim();
  input.value = "";
  if (!raw) return;
  history.push(raw); hIndex = history.length;
  print(`<span class="cmd">&gt; ${esc(raw)}</span>`);
  const [cmd, arg] = raw.toLowerCase().split(/\s+/);
  (commands[cmd] || (() => print(`Command not found: ${esc(cmd)}. Type "help".`)))(arg);
});
$("term-in").addEventListener("keydown", (e) => {
  if (e.key === "ArrowUp" && hIndex > 0) { hIndex--; e.target.value = history[hIndex]; e.preventDefault(); }
  if (e.key === "ArrowDown") { hIndex = Math.min(hIndex + 1, history.length); e.target.value = history[hIndex] || ""; }
});

// =============================================================
//  MENU, SCROLL EFFECTS (the theme toggle is in shared.js)
// =============================================================

const menuBtn = $("menu-btn"), navLinks = $("nav-links");
menuBtn.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", open);
  menuBtn.textContent = open ? "✕" : "☰";
});
navLinks.addEventListener("click", (e) => {
  if (e.target.tagName === "A" && navLinks.classList.contains("open")) menuBtn.click();
});

// Fade sections in as you scroll
const revealer = new IntersectionObserver((entries) =>
  entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("visible"); revealer.unobserve(en.target); } }),
  { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach((el) => revealer.observe(el));

// Highlight the menu link for the section on screen
const navMap = {};
document.querySelectorAll(".nav-links a").forEach((a) => (navMap[a.getAttribute("href").slice(1)] = a));
const spy = new IntersectionObserver((entries) =>
  entries.forEach((en) => {
    if (en.isIntersecting && navMap[en.target.id]) {
      Object.values(navMap).forEach((a) => a.classList.remove("active"));
      navMap[en.target.id].classList.add("active");
    }
  }), { rootMargin: "-45% 0px -50% 0px" });
document.querySelectorAll("main section[id]").forEach((s) => spy.observe(s));

// Progress bar + back-to-top button
const topBtn = $("top-btn");
window.addEventListener("scroll", () => {
  const h = document.documentElement;
  const pct = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100;
  $("progress").style.width = pct + "%";
  topBtn.hidden = h.scrollTop < 600;
}, { passive: true });
topBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" }));

// =============================================================
//  PWA: service worker + install button
// =============================================================
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch((err) => console.warn("SW failed:", err));
  });
}

let deferredPrompt = null;
const installBtn = $("install-btn");
window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredPrompt = event;
  installBtn.hidden = false;
});
installBtn.addEventListener("click", async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  installBtn.hidden = true;
});
window.addEventListener("appinstalled", () => (installBtn.hidden = true));

// iPhone / iPad: Safari has no install button, so show a one-time hint
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
const isStandalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone;
let hintSeen = false;
try { hintSeen = localStorage.getItem("iosHintSeen") === "1"; } catch (_) {}
if (isIOS && !isStandalone && !hintSeen) setTimeout(() => ($("ios-hint").hidden = false), 5000);
$("ios-hint-close").addEventListener("click", () => {
  $("ios-hint").hidden = true;
  try { localStorage.setItem("iosHintSeen", "1"); } catch (_) {}
});