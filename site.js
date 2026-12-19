const $ = (s) => document.querySelector(s),
  gh = "https://github.com/Dr-RishTheFish/";
const robot = `<svg viewBox="0 0 500 265" role="img" aria-label="Illustration of a robot sweeping a taped course"><rect x="11" y="12" width="478" height="241" rx="10" stroke="#64869d" stroke-width="2"/><path d="M49 213V77q0-60 33-32t33 32" opacity="0"/><g fill="none" stroke-linecap="round"><path class="route" d="M49 218V78a33 33 0 0 1 66 0v108a33 33 0 0 0 66 0V78a33 33 0 0 1 66 0v108a33 33 0 0 0 66 0V78a33 33 0 0 1 66 0v67" stroke="#56eac4" stroke-width="6"/><path stroke="#8daaba" stroke-dasharray="5 10" stroke-width="5" d="M379 145v41a33 33 0 0 0 66 0V45"/></g><circle cx="49" cy="218" r="9" fill="#56eac4"/><g transform="translate(379 145)"><circle r="49" fill="#101d2e" stroke="#b8daeb" stroke-width="3"/><rect x="-30" y="-32" width="60" height="60" rx="5" fill="#ef5246"/><path d="M-36 26Q0 62 36 26" stroke="#ffbd63" stroke-width="7"/><rect x="-15" y="-16" width="30" height="30" rx="3" fill="#192835"/><path d="M-24-24v48M24-24v48" stroke="white" stroke-width="4" stroke-dasharray="3 5"/><path d="M-44-19v38M44-19v38" stroke="#819cae" stroke-width="15"/><circle cy="-23" r="4" fill="#6afde6"/></g></svg>`;
const projects = [
  {
    title: "Keyboard Sounder",
    type: "Software",
    meta: "macOS · Swift, Core Audio & C11",
    art: "keyboard.webp",
    intro:
      "I wanted the sound of a mechanical keyboard without carrying one around with my MacBook. The app plays a different sample when a key goes down and when it comes back up.",
    body: "Each key has a position in the stereo field. A lock-free C11 ring buffer passes commands from Swift to the 48 kHz mixer, so the audio thread can keep playing while new keystrokes arrive.",
    repo: "KeyboardSounder",
    demo: "https://keyboard-sounder.vercel.app/",
    keys: true,
  },
  {
    title: "Slipeme",
    type: "Software",
    meta: "iPhone & Mac · SwiftUI, Vision & Core Motion",
    art: "slipeme.webp",
    extra: "gestures.webp",
    intro:
      "My Downloads folder often has two copies of the same thing, a ZIP file and the folder I unpacked. I built Slipeme to review those files one card at a time, then brought the interaction to my iPhone photo library.",
    body: "A double nod queues an item and a head shake keeps it. Motion data from compatible AirPods or a camera drives the gesture controls. I added a review step so a misread gesture can be corrected before anything goes to Trash.",
    repo: "slipeme-ios",
    demo: "https://slipeme.vercel.app/",
    mac: "slipeme",
  },
  {
    title: "Autonomous Robotic Vacuum",
    type: "Hardware",
    meta: "Robotics · Embedded C, MSP432",
    art: "robot.webp",
    extra: "collision.webp",
    intro:
      "In a three-person embedded systems team at UT Dallas, I tested how an autonomous robot handled corners, drift and overlap. The sensor array stood in for the vacuum intake on our prototype.",
    body: "The robot follows the taped edge using infrared sensors, then balances wheel encoder counts on straight passes. After a bumper hit, it backs up, turns 180° and switches the next turn direction. Our lab trials took about 84 seconds in safe mode and 60 in fast mode. Safe mode stopped more consistently.",
    repo: "eece4370-rslk-vacuum",
    visual: "robot",
  },
  {
    title: "Circuit 99",
    type: "Software",
    meta: "iOS · Swift, Canvas & SwiftData",
    art: "circuit.webp",
    intro:
      "What if a circuit problem could unlock an elevator? In Circuit 99, players repair networks and adjust components across ten playable floors, from Ohm’s law to Kirchhoff’s rules.",
    body: "A Swift solver uses modified nodal analysis and Gaussian elimination with partial pivoting. It recalculates voltage, current and power as the player changes the circuit. A seed keeps each replay reproducible.",
    repo: "Circuit99",
    visual: "phones",
  },
  {
    title: "8-bit Register Datapath",
    type: "Hardware",
    repo: "ce4304-register-alu",
    lab: true,
    meta: "Register file · Verilog, Vivado",
    intro:
      "I built a seven-register datapath with two independent read selectors and a decoder that chooses which register gets the result on the next rising edge.",
    body: "I held R2 and R3 at 0xAA and 0xCC and swept all eight operations into R1. The average exposed an important edge case. The sum needs nine bits, so dropping the carry before dividing would give 0x3B instead of 0xBB.",
    alu: true,
  },
  {
    title: "Signed Booth Multiplier",
    lab: true,
    repo: "ce4304-booth32",
    type: "Hardware",
    meta: "Computer architecture · Verilog, Vivado",

    intro:
      "The illustration shows a four-bit example. I built a 32-bit signed multiplier that reuses a single adder and subtractor over 32 iterations. Each step looks at a pair of bits to decide whether to add, subtract or simply shift.",
    body: "All five simulation cases passed, including three with negative inputs. Vivado reported 113 LUTs and 136 flip-flops. Under a 10 ns clock constraint, the reported post-synthesis path had +3.494 ns of setup slack.",
    calc: true,
  },
  {
    title: "Floating-Point Multiplier",
    type: "Hardware",
    meta: "Digital design · Verilog, RTL simulation",
    lab: true,
    repo: "ce4304-fp32",
    intro:
      "I split single-precision multiplication into sign, exponent and significand logic, followed by normalization and rounding. The 24-bit significand multiplier combines partial products in a carry-save tree.",
    body: "All 5,620 checks passed across the adder trees, significand multiplier and eight end-to-end cases. I checked overflow, underflow and invalid-operation signals in simulation. The design used 1,480 LUTs and 99 flip-flops. The reported timing path missed its 10 ns target by 4.925 ns. The next design change I’d test is a pipeline register inside the multiplication path.",
    bits: true,
  },
];
const artwork = [
  ["silk.webp", "Shravanamasam sale", "House of Aakriti · Social campaign"],
  [
    "invitation.webp",
    "House of Aakriti",
    "Trunk show · Video invitation",
    "",
    "invitation.mp4",
  ],
  [
    "sale.webp",
    "Shravanamasam in motion",
    "House of Aakriti · Sale video",
    "",
    "sale.mp4",
  ],
  ["newyear.webp", "New Year 2025", "Tandoori Flame · Holiday campaign"],
  ["giving.webp", "Christmas greetings", "Tandoori Flame · Holiday campaign"],
  ["show.webp", "Rajiv Thakur", "The Kapil Sharma Show · Green room sign"],
  [
    "poster.webp",
    "Feel every keystroke",
    "Keyboard Sounder · Launch graphic",
    "A mechanical keyboard, a warm paper texture and a few orange keys introduce a product you normally experience through sound.",
  ],
  [
    "swipe.webp",
    "Swipe to queue",
    "Slipeme · Interaction graphic",
    "The tilted file card and warm red glow show the action before a user tries it.",
  ],
];
const img = (file, alt) =>
  '<img loading="lazy" src="assets/' + file + '" alt="' + alt + '">';
const visual = (p) =>
  p.visual === "robot"
    ? robot
    : p.visual === "phones"
      ? img("lift.webp", "Elevator") + img("circuit.webp", "Ohm’s law puzzle")
      : p.lab
        ? img(p.repo + ".svg", p.title + " illustration")
        : img(p.art, p.title + " interface");
const modal = $("dialog"),
  detail = $("#detail");
function openDetail(p) {
  detail.innerHTML =
    '<h2 id="title">' +
    p.title +
    "</h2>" +
    (p.design
      ? p.video
        ? '<video controls playsinline preload="metadata" poster="assets/' +
          p.art +
          '" src="assets/' +
          p.video +
          '"></video>'
        : img(p.art, p.title)
      : p.lab
        ? visual(p)
        : p.visual === "phones"
          ? '<div class="visual phones">' + visual(p) + "</div>"
          : img(p.art, p.title)) +
    "<p>" +
    p.intro +
    "</p>" +
    (p.body ? "<p>" + p.body + "</p>" : "") +
    (p.extra ? img(p.extra, p.title + " in use") : "") +
    (p.keys
      ? '<h3>Try the sound</h3><p>Tap a key or use your keyboard. Headphones help you hear the stereo effect.</p><div class="keys">' +
        [..."ASDFGHJKL"].map((k) => "<button>" + k + "</button>").join("") +
        "</div><br>"
      : "") +
    (p.repo
      ? '<a class="pill" target="_blank" rel="noopener" href="' +
        gh +
        p.repo +
        '">' +
        (p.mac ? "iOS source" : "View on GitHub") +
        "</a>"
      : "") +
    (p.mac
      ? '<a class="pill" target="_blank" rel="noopener" href="' +
        gh +
        p.mac +
        '">Mac source</a>'
      : "") +
    (p.demo
      ? '<a class="pill" target="_blank" rel="noopener" href="' +
        p.demo +
        '">Full demo</a>'
      : "");
  if (p.calc || p.bits) {
    detail.insertAdjacentHTML(
      "beforeend",
      '<div class="calc"><h3>' +
        (p.calc ? "Try signed multiplication" : "Inspect a 32-bit float") +
        '</h3><p>Interactive reference calculation in JavaScript.</p><label>Input <input type="number" step="any" value="' +
        (p.calc ? "-13" : "1.5") +
        '"></label>' +
        (p.calc
          ? ' × <label>Multiplier <input type="number" value="7"></label>'
          : "") +
        "<output></output></div>",
    );
    let calc = detail.querySelector(".calc");
    calc.oninput = () => {
      let v = [...calc.querySelectorAll("input")].map((x) => x.valueAsNumber),
        q = calc.querySelector("output");
      if (
        v.some(
          (n) =>
            !Number.isFinite(n) ||
            (p.calc &&
              (!Number.isInteger(n) || n < -2147483648 || n > 2147483647)),
        )
      )
        return (q.textContent = p.calc
          ? "Use signed 32-bit integers."
          : "Enter a number.");
      if (p.calc) {
        if (v[0] === -2147483648)
          return (q.textContent = "The lab excludes −2³¹ as the multiplicand.");
        let r = BigInt(v[0]) * BigInt(v[1]);
        q.textContent =
          r + " = 0x" + BigInt.asUintN(64, r).toString(16).padStart(16, "0");
      } else {
        let d = new DataView(new ArrayBuffer(4));
        d.setFloat32(0, v[0]);
        let b = d.getUint32(0).toString(2).padStart(32, "0");
        q.textContent =
          "Sign " +
          b[0] +
          "  ·  Exponent " +
          b.slice(1, 9) +
          "  ·  Fraction " +
          b.slice(9);
      }
    };
    calc.oninput();
  }
  if (p.lab) {
    if (p.alu) {
      detail.insertAdjacentHTML(
        "beforeend",
        '<div class="calc"><h3>Replay the test vectors</h3><label>R2 = AA · R3 = CC &nbsp; <select aria-label="Operation">' +
          [
            "Average",
            "OR",
            "XOR",
            "NAND",
            "NOR",
            "Absolute difference",
            "A << 1",
            "B >> 1",
          ]
            .map((t, i) => '<option value="' + i + '">' + t + "</option>")
            .join("") +
          "</select></label><output></output></div>",
      );
      const select = detail.querySelector("select");
      select.onchange = () => {
        detail.querySelector("output").textContent =
          "OPR " +
          Number(select.value).toString(2).padStart(5, "0") +
          " → R1 = 0x" +
          "BB EE 66 77 11 22 54 66".split(" ")[select.value];
      };
      select.onchange();
    }
    for (const [file, caption] of [
      ["waveform", "Vivado simulation"],
      ["rtl", "RTL schematic"],
    ]) {
      let name = p.repo + "-" + file + ".png";
      detail.insertAdjacentHTML(
        "beforeend",
        "<h3>" +
          caption +
          '</h3><a href="assets/' +
          name +
          '" target="_blank" rel="noopener">' +
          img(name, caption + " · Open full size") +
          "</a>",
      );
    }
  }
  if (p.design) {
    detail.insertAdjacentHTML(
      "beforeend",
      '<div class="controls"><button id="back">Prev</button><span>' +
        position(p.index) +
        '</span><button id="forward">Next</button></div>',
    );
    $("#back").onclick = () => showArt(p.index - 1);
    $("#forward").onclick = () => showArt(p.index + 1);
  }
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  detail.querySelectorAll(".keys button").forEach((btn, i) => {
    btn.onclick = () => play(i, btn);
  });
}
modal.onclick = (e) => {
  if (e.target === modal) modal.close();
};
const previewObserver = new IntersectionObserver((entries) => {
  for (const entry of entries)
    entry.target.classList.toggle("in-view", entry.isIntersecting);
});
let labIndex = 0;
projects.forEach((p) => {
  let btn = document.createElement("button");
  btn.className = "project";
  btn.dataset.type = p.type;
  btn.innerHTML =
    '<div class="visual ' +
    (p.visual || "") +
    '">' +
    visual(p) +
    '</div><div class="caption"><div><strong>' +
    p.title +
    "</strong><small>" +
    p.meta +
    '</small></div><span class="plus" aria-hidden="true">+</span></div>';
  if (p.lab || p.visual === "robot") {
    const panel = btn.querySelector(".visual");
    const frames = p.lab
      ? [p.repo + "-waveform.png", p.repo + "-rtl.png"]
      : [p.art, p.extra];
    if (p.lab) panel.style.setProperty("--stagger", labIndex++ * 1.25 + "s");
    for (const file of frames) {
      const frame = new Image();
      frame.alt = "";
      frame.className = "preview-frame";
      frame.src = "assets/" + file;
      panel.append(frame);
    }
    previewObserver.observe(panel);
  }
  btn.onclick = () => openDetail(p);
  $(p.lab ? "#labs" : "#projects").append(btn);
});
const rail = $("#art"),
  total = artwork.length;
const position = (i) =>
  String(i + 1).padStart(2, "0") + " / " + String(total).padStart(2, "0");
let current = 0,
  viewing = null;
function slide(i) {
  current = (i + total) % total;
  rail.scrollTo({ left: rail.children[current].offsetLeft });
  $("#count").textContent = position(current);
}
function showArt(i) {
  slide(i);
  viewing = current;
  const [art, title, intro, body, video] = artwork[current];
  openDetail({
    art,
    title,
    intro: "Paid design work · " + intro,
    body,
    video,
    design: true,
    index: current,
  });
}
modal.addEventListener("close", () => {
  detail.querySelector("video")?.pause();
  if (viewing !== null) rail.children[viewing].focus({ preventScroll: true });
  viewing = null;
});
artwork.forEach(([art, title, meta, body, video], i) => {
  const btn = document.createElement("button");
  btn.innerHTML =
    '<span class="mat">' +
    img(art, title) +
    (video ? "<b>Video</b>" : "") +
    "</span><strong>" +
    title +
    "</strong><small>" +
    meta +
    "</small>";
  btn.onclick = () => showArt(i);
  rail.append(btn);
});
$("#count").textContent = position(0);
$("#prev").onclick = () => slide(current - 1);
$("#next").onclick = () => slide(current + 1);
let timer;
rail.onscroll = () => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    current = [...rail.children].reduce(
      (best, x, i) =>
        Math.abs(x.offsetLeft - rail.scrollLeft) <
        Math.abs(rail.children[best].offsetLeft - rail.scrollLeft)
          ? i
          : best,
      0,
    );
    $("#count").textContent = position(current);
  }, 120);
};
window.addEventListener("resize", () => slide(current));
document.addEventListener("keydown", (e) => {
  let dir = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
  if (!dir || e.target.tagName === "VIDEO") return;
  if (modal.open && viewing !== null) {
    e.preventDefault();
    showArt(viewing + dir);
  } else if (!modal.open && $("#design").contains(e.target)) {
    e.preventDefault();
    slide(current + dir);
    if (rail.contains(e.target))
      rail.children[current].focus({ preventScroll: true });
  }
});
document.querySelectorAll(".filters button").forEach(
  (b) =>
    (b.onclick = () => {
      $("#architecture").hidden = b.textContent === "Software";
      document
        .querySelectorAll(".filters button")
        .forEach((x) => x.setAttribute("aria-pressed", x === b));
      document
        .querySelectorAll(".project")
        .forEach(
          (x) =>
            (x.hidden =
              b.textContent !== "All" && x.dataset.type !== b.textContent),
        );
    }),
);
$("#copy").onclick = async (e) => {
  let b = e.currentTarget;
  try {
    await navigator.clipboard.writeText($(".email a").textContent);
    b.textContent = "Copied!";
  } catch {
    let r = document.createRange();
    r.selectNodeContents($(".email a"));
    getSelection().removeAllRanges();
    getSelection().addRange(r);
    b.textContent = "Email selected";
  }
  setTimeout(() => (b.textContent = "Copy email"), 2000);
};
let ctx, wind, stopWind;
function audio() {
  ctx ??= new AudioContext();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}
function play(i, btn) {
  let c = audio();
  btn.classList.add("pressed");
  setTimeout(() => btn.classList.remove("pressed"), 125);
  for (let [type, delay] of [
    ["down", 0],
    ["up", 105],
  ]) {
    let a = new Audio("assets/alpha_" + type + "_0.wav");
    if (location.protocol !== "file:") {
      let pan = c.createStereoPanner();
      pan.pan.value = (i - 4) / 5;
      c.createMediaElementSource(a).connect(pan).connect(c.destination);
    }
    setTimeout(() => a.play(), delay);
  }
}
document.addEventListener("keydown", (e) => {
  if (!modal.open || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
  let i = "ASDFGHJKL".indexOf(e.key.toUpperCase()),
    b = detail.querySelectorAll(".keys button")[i];
  if (b) play(i, b);
});
$("#sound").onclick = () => {
  let c = audio();
  if (wind) {
    stopWind();
    wind = null;
  } else {
    wind = c.createGain();
    wind.gain.value = 0.12;
    wind.connect(c.destination);
    let buf = c.createBuffer(1, c.sampleRate * 5, c.sampleRate),
      x = buf.getChannelData(0);
    for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1;
    let noise = c.createBufferSource(),
      low = c.createBiquadFilter(),
      lfo = c.createOscillator(),
      depth = c.createGain();
    noise.buffer = buf;
    noise.loop = true;
    low.frequency.value = 950;
    lfo.frequency.value = 0.135;
    depth.gain.value = 540;
    lfo.connect(depth).connect(low.frequency);
    noise.connect(low).connect(wind);
    noise.start();
    lfo.start();
    stopWind = () => {
      noise.stop();
      lfo.stop();
      wind.disconnect();
    };
  }
  $("#sound").setAttribute("aria-pressed", !!wind);
  $("#sound").setAttribute(
    "aria-label",
    wind ? "Mute lakeside ambience" : "Play lakeside ambience",
  );
  $("#sound span").textContent = wind ? "Sound on" : "Sound off";
};

const cinema = $("#cinema"),
  screening = $("#cinema video"),
  films = [...document.querySelectorAll(".film")];
let selectedFilm = 0;
function watch(i) {
  selectedFilm = (i + films.length) % films.length;
  const b = films[selectedFilm],
    file = "films/" + b.dataset.film;
  $("#movie-name").textContent = b.querySelector("strong").textContent;
  $("#which-film").textContent = selectedFilm + 1 + " / " + films.length;
  screening.poster = file + ".jpg";
  screening.src = file + ".mp4";
  if (!cinema.open) cinema.showModal();
  screening.play().catch(() => {
    /* The native controls remain available. */
  });
}
films.forEach((b, i) => (b.onclick = () => watch(i)));
$("#earlier").onclick = () => watch(selectedFilm - 1);
$("#later").onclick = () => watch(selectedFilm + 1);
$(".exitfilm").onclick = () => cinema.close();
cinema.onclick = (e) => {
  if (e.target === cinema) cinema.close();
};
cinema.addEventListener("close", () => {
  screening.pause();
  screening.removeAttribute("src");
  screening.load();
});

const resume = $("#resume");
const resumePage = $(".resume-page");
const zoom = $("#zoom");
function setResumeZoom(enlarged) {
  resumePage.classList.toggle("enlarged", enlarged);
  zoom.textContent = enlarged ? "Fit width" : "Zoom in";
  zoom.setAttribute("aria-pressed", String(enlarged));
}
document.querySelectorAll("[data-preview]").forEach(link => {
  link.onclick = event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setResumeZoom(false);
    resume.showModal();
    resumePage.scrollTo(0, 0);
  };
});
zoom.onclick = () => {
  const fraction = resumePage.scrollTop / resumePage.scrollHeight;
  setResumeZoom(!resumePage.classList.contains("enlarged"));
  resumePage.scrollTop = fraction * resumePage.scrollHeight;
};
resume.querySelector(".close").onclick = () => resume.close();
resume.onclick = event => {
  if (event.target === resume) resume.close();
};
