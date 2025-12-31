// Simple SPA router that loads real HTML files into #view without page reload.

const view = document.getElementById("view");
const yearEl = document.getElementById("year");
yearEl.textContent = String(new Date().getFullYear());

const routes = {
  "/": { file: null, title: "CRAFTPEN" },          // home is already inside index.html
  "/about": { file: "about.html", title: "About — CRAFTPEN" },
  "/contact": { file: "contact.html", title: "Contact — CRAFTPEN" },

  // Placeholder route for your next step (Craft Table page)
  // You can later create craft-table.html and add it here.
  "/craft-table": { file: null, title: "Craft Table — CRAFTPEN", placeholder: true }
};

function setActiveNav(path) {
  document.querySelectorAll(".navLink").forEach(a => {
    const href = a.getAttribute("href");
    const isActive = (href === path) || (path === "/" && href === "/");
    a.classList.toggle("isActive", isActive);
  });
}

function homeMarkup() {
  return `
    <div class="hero">
      <h1 class="title gradientText">CRAFTPEN</h1>

      <p class="subtitle">
        Build your personalized pen with clean customization—colors, parts, and finishes.
        No fairy tales. Just a solid product, made the way it should be.
      </p>

      <div class="ctaRow">
        <a class="cta" href="/craft-table" data-link>
          <span class="ctaIcon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none">
              <path d="M7 17l4-4 4 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M5 21h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              <path d="M12 3v10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              <path d="M8 7l4-4 4 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </span>
          <span class="ctaText">Start Crafting</span>
        </a>

        <div class="hint">
          Next: Craft Table (colors, parts, materials)
        </div>
      </div>
    </div>
  `;
}

function craftTablePlaceholder() {
  return `
    <section class="page">
      <h2 class="pageTitle">Craft Table</h2>
      <p class="pageText">
        This is a placeholder. Next you’ll add the real Craft Table here: color pickers, parts, finishes, preview, etc.
      </p>
      <div class="cards">
        <div class="card">
          <h3>Colors</h3>
          <p>Choose body, grip, and accents.</p>
        </div>
        <div class="card">
          <h3>Parts</h3>
          <p>Select clip, tip, and texture options.</p>
        </div>
        <div class="card">
          <h3>Preview</h3>
          <p>Live mockup and final summary.</p>
        </div>
      </div>
    </section>
  `;
}

async function loadRoute(path, push = true) {
  const route = routes[path] || null;

  if (!route) {
    // basic 404
    document.title = "Not found — CRAFTPEN";
    view.innerHTML = `
      <section class="page">
        <h2 class="pageTitle">Not found</h2>
        <p class="pageText">This page doesn’t exist. Go back to Home.</p>
      </section>
    `;
    setActiveNav("/");
    if (push) history.pushState({}, "", "/");
    return;
  }

  document.title = route.title;
  setActiveNav(path);

  if (route.placeholder) {
    view.innerHTML = craftTablePlaceholder();
    if (push) history.pushState({}, "", path);
    return;
  }

  if (!route.file) {
    // Home
    view.innerHTML = homeMarkup();
    if (push) history.pushState({}, "", path);
    return;
  }

  // Load partial html
  view.classList.add("isLoading");
  try {
    const res = await fetch(route.file, { cache: "no-cache" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const html = await res.text();
    view.innerHTML = html;
    if (push) history.pushState({}, "", path);
  } catch (e) {
    view.innerHTML = `
      <section class="page">
        <h2 class="pageTitle">Load error</h2>
        <p class="pageText">Could not load <b>${route.file}</b>. Make sure you run this with a local server.</p>
      </section>
    `;
  } finally {
    view.classList.remove("isLoading");
  }
}

// Intercept clicks on internal links
document.addEventListener("click", (e) => {
  const a = e.target.closest("a[data-link]");
  if (!a) return;

  const href = a.getAttribute("href");
  // Ignore external/anchors
  if (!href || href.startsWith("http") || href.startsWith("#")) return;

  e.preventDefault();
  loadRoute(href, true);
});

// Handle browser back/forward
window.addEventListener("popstate", () => {
  loadRoute(window.location.pathname, false);
});

// Boot
loadRoute(window.location.pathname, false);
