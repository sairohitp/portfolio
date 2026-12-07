const KINDS = { all: "All", app: "Web apps", mobile: "Mobile", code: "Code and labs", study: "Study material" };
const $ = (id) => document.getElementById(id);
let projects = [];
let kind = "all";

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

function render() {
  const q = $("q").value.trim().toLowerCase();
  const shown = projects.filter((p) => (kind === "all" || p.kind === kind) &&
    (!q || `${p.title} ${p.repo} ${p.description} ${p.topics.join(" ")}`.toLowerCase().includes(q)));
  $("count").textContent = `${shown.length} of ${projects.length} projects`;
  $("grid").innerHTML = shown.length ? shown.map((p) => `
    <li class="card" style="--c:${p.accent}">
      <h2>${esc(p.title)}</h2>
      <p>${esc(p.description)}</p>
      <div class="topics">${p.topics.slice(0, 5).map((t) => `<span>${esc(t)}</span>`).join("")}</div>
      <div class="links">${p.live ? `<a href="${p.live}">Open</a>` : ""}<a href="https://github.com/sairohitp/${p.repo}">Source</a></div>
    </li>`).join("") : '<li class="state">No projects match this filter.</li>';
}

$("chips").innerHTML = Object.entries(KINDS)
  .map(([k, label]) => `<button type="button" data-kind="${k}" aria-pressed="${k === "all"}">${label}</button>`).join("");
$("chips").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  kind = b.dataset.kind;
  $("chips").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
  render();
});
$("q").addEventListener("input", render);
document.addEventListener("keydown", (e) => {
  if (e.key === "/" && document.activeElement !== $("q")) { e.preventDefault(); $("q").focus(); }
});

fetch("projects.json")
  .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
  .then((data) => { projects = data; render(); })
  .catch(() => { $("grid").innerHTML = '<li class="state">Could not load the project list. Refresh to try again.</li>'; });
