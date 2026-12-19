const catalog = window.portfolio.catalog;
const grid = $("#collection"),
  search = $("#lookup"),
  more = $("#more"),
  categories = $("#categories");
let category = "All",
  expanded = false;
for (const c of [
  "All",
  "Apps",
  "Community",
  "AI",
  "Tools",
  "Games",
  "Hardware",
]) {
  const b = document.createElement("button");
  b.textContent = c;
  b.setAttribute("aria-pressed", c === "All");
  b.onclick = () => {
    category = c;
    expanded = false;
    for (const x of categories.children)
      x.setAttribute("aria-pressed", x === b);
    renderArchive();
  };
  categories.append(b);
}
function renderArchive() {
  const term = search.value.toLowerCase().replace(/[^a-z0-9]/g, "");
  const results = catalog.filter(
    (p) =>
      (category === "All" || p.category === category) &&
      [
        p.title,
        p.meta,
        p.repo,
        p.mac,
        p.category,
        p.intro,
        p.body,
        p.title === "FIRST Robotics"
          ? "EGMROBOTICSPT2 Coyotronics PathPlanner"
          : "",
      ]
        .join(" ")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "")
        .includes(term),
  );
  const limited = !term && category === "All";
  const visible = limited && !expanded ? results.slice(0, 6) : results;
  grid.replaceChildren();
  for (const p of visible) {
    const card = document.createElement("button");
    card.className = "entry";
    card.innerHTML =
      '<div class="visual ' +
      (p.visual || "") +
      '">' +
      cardVisual(p) +
      '</div><div class="caption"><div><strong>' +
      p.title +
      "</strong><small>" +
      p.meta +
      '</small></div><span class="plus" aria-hidden="true">+</span></div>';
    card.onclick = () => {
      openDetail(p);
      if (p.title === "FIRST Robotics")
        detail.insertAdjacentHTML(
          "beforeend",
          '<a class="pill" href="' +
            gh +
            'EGMROBOTICSPT2" target="_blank" rel="noopener">EGM part 2</a><a class="pill" href="https://github.com/Coyotronics/PathPlanner" target="_blank" rel="noopener">PathPlanner</a>',
        );
      if (!p.repo)
        detail.insertAdjacentHTML(
          "beforeend",
          "<p><small>Private repository</small></p>",
        );
    };
    decorate(card, p.id);
    grid.append(card);
  }
  $("#amount").textContent = results.length
    ? visible.length + " of " + results.length + " projects"
    : "No projects found. Try a different filter or search.";
  more.hidden = !limited || results.length <= 6;
  more.textContent = expanded
    ? "Show fewer"
    : "Show all " + results.length + " projects";
  more.setAttribute("aria-expanded", expanded);
}
search.oninput = () => {
  expanded = false;
  renderArchive();
};
more.onclick = () => {
  expanded = !expanded;
  renderArchive();
  if (!expanded) $("#archive").scrollIntoView();
  else grid.children[6]?.focus({ preventScroll: true });
};
renderArchive();
