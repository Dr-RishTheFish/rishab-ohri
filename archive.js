// Related clients and team repositories share a project entry.
const catalog = [
  [
    "Kavach",
    "AI",
    "SwiftUI · Python · NVIDIA Nemotron",
    "kavach.webp",
    "Kavach",
    "A scam check you can text to someone you trust.",
    "Our HackUTD 2026 project lets someone forward a suspicious message and get a plain-language explanation. Community reports inform the check, and family alerts wait for a reply.",
  ],
  [
    "Copper One",
    "Apps",
    "React · TypeScript · Firebase · Ollama",
    "copper.svg",
    "CopperOne",
    "A place for kids to practice saving and budgeting.",
    "Kids can set savings goals, work through interactive lessons and ask Penny questions. The local AI tutor uses prompts and output checks to keep answers age-appropriate and educational.",
  ],
  [
    "KSHT Volunteer Log",
    "Community",
    "Next.js · Firebase · TypeScript",
    "log.svg",
    "ksht-volunteer-log",
    "A time clock and daily log for volunteer teams.",
    "Volunteers join an organization by invitation and clock in and out. Organizers can enter time manually, review earlier dates and export daily records to Excel.",
  ],
  [
    "Neon Pool",
    "Games",
    "Three.js · JavaScript · Web camera",
    "pool.svg",
    "Mii-8-ball-pool-game",
    "A 3D pool table with phone and webcam controls.",
    "The game translates physical motion into a cue stroke. Separate modules handle ball collisions, the player avatars and the sound of a shot.",
  ],
  [
    "Codex Shifter",
    "Tools",
    "macOS · Swift · JavaScript · Python",
    "gear.webp",
    "CodexShifter",
    "A gear selector for changing models and reasoning effort.",
    "A floating control sits beside the Codex CLI on macOS. Switch settings with the shifter while prompts, output and approvals stay in the terminal.",
  ],
  [
    "Hybrid RAG Pipeline",
    "AI",
    "Python · Vector search · Ollama",
    "rag.svg",
    "RAGMODEL",
    "Ask questions about a dataset in plain language.",
    "I split source material into chunks, embed them and retrieve passages by cosine similarity. The language model gets those passages as context for its answer.",
  ],
  [
    "KSHT Café",
    "Community",
    "Next.js · Firebase Realtime Database",
    "cafe.svg",
    "KSHTCAFE",
    "A live order board for café staff.",
    "The app listens for changes in Firebase and displays orders as cards. Staff can update the queue from a shared view.",
  ],
  [
    "IEEE Volunteer Tracking",
    "Community",
    "Next.js · Firebase · Tailwind CSS",
    "ieee.svg",
    "IEEEVolunteerTracking",
    "Track service across multiple organizations.",
    "The platform separates member and administrator permissions and keeps a record of time adjustments so organizers can review changes.",
  ],
  [
    "Lectivara",
    "Tools",
    "TypeScript · Dual display",
    "lect.svg",
    null,
    "One laptop, two views of a lesson.",
    "A private teaching workspace runs alongside a synchronized student whiteboard. The board opens in a second window for an extended display.",
  ],
  [
    "FIRST Robotics",
    "Hardware",
    "Java · WPILib · Team project",
    "frc.svg",
    "EGMROBOTICSPT1",
    "Robot controls from two seasons of team code.",
    "The EGM repositories cover arm extension, rotation, drivetrain control and game-piece handling. The linked Coyotronics project is team work on autonomous path planning.",
  ],
  [
    "CS Puzzle Quest",
    "Games",
    "HTML · JavaScript",
    "cs.svg",
    "Computer-Science-Fun-Game-HTML",
    "Computer science puzzles in a single HTML file.",
    "A browser game that packages its interface and puzzle logic in one file.",
  ],
  [
    "Pokémon Battle AI",
    "AI",
    "Python · Reinforcement learning",
    "battle.svg",
    "PokemonRL",
    "Comparing ways to choose a move in battle.",
    "The repository includes damage-based strategies and a reinforcement learning player, with separate utilities for battle decisions.",
  ],
  [
    "Hollow Knight RL",
    "AI",
    "Python · PPO · Computer vision",
    "ppo.svg",
    "RyujinxHollowKnight_RL",
    "A learning agent that plays from screen captures.",
    "The environment turns captured frames into observations, sends actions to the emulator and computes a reward for the agent. The cover is an illustration of training, not measured performance.",
  ],
  [
    "Doceys",
    "Tools",
    "Next.js · TypeScript",
    "docs.svg",
    null,
    "A browser-based document editor.",
    "The editor combines a formatting toolbar with individual document pages and sign-in flows.",
  ],
  [
    "Student VPN Dashboard",
    "Tools",
    "React · TypeScript",
    "vpn.svg",
    "vpnstudentapp",
    "A dashboard for comparing VPN servers.",
    "The app reads server records from a CSV response and separates fields such as latency, speed and current sessions for comparison.",
  ],
].map(([title, category, meta, art, repo, intro, body]) => ({
  title,
  category,
  meta,
  art,
  repo,
  intro,
  body,
}));
catalog.find((p) => p.repo === "CodexShifter").demo =
  "https://codex-shifter.vercel.app/";
catalog.push(
  ...projects.map((p, i) => ({
    ...p,
    category: [
      "Apps",
      "Apps",
      "Hardware",
      "Games",
      "Hardware",
      "Hardware",
      "Hardware",
    ][i],
  })),
);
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
      (p.category && p.art && !p.visual ? img(p.art, "") : visual(p)) +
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
    grid.append(card);
  }
  $("#amount").textContent = results.length
    ? visible.length + " of " + results.length + " projects"
    : "No projects found. Try a different filter or search.";
  more.hidden = !limited;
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
  else grid.children[6].focus({ preventScroll: true });
};
renderArchive();
