const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];

const sidebar = $("#sidebar");
const sidebarToggle = $("#sidebarToggle");
const sidebarLinks = $$(".sidebar-link");

sidebarToggle?.addEventListener("click", () => {
  const open = sidebar.classList.toggle("open");
  sidebarToggle.textContent = open ? "×" : "☰";
  sidebarToggle.setAttribute("aria-expanded", String(open));
});

sidebarLinks.forEach(link => {
  link.addEventListener("click", () => {
    sidebar.classList.remove("open");
    sidebarToggle.textContent = "☰";
    sidebarToggle.setAttribute("aria-expanded", "false");
  });
});

const sections = $$("section[id]");

const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    sidebarLinks.forEach(link => {
      link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
    });
  });
}, {rootMargin:"-35% 0px -55% 0px", threshold:0});

sections.forEach(section => sectionObserver.observe(section));

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, {threshold:.12});

$$(".reveal").forEach(el => revealObserver.observe(el));

let countersStarted = false;
function animateCounters() {
  if (countersStarted) return;
  countersStarted = true;

  $$("[data-count]").forEach(el => {
    const target = Number(el.dataset.count);
    const suffix = el.dataset.suffix || "";
    const duration = 1400;
    const start = performance.now();

    function frame(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(target * eased) + suffix;
      if (progress < 1) requestAnimationFrame(frame);
      else el.textContent = target + suffix;
    }
    requestAnimationFrame(frame);
  });
}

const statsObserver = new IntersectionObserver(entries => {
  if (entries.some(e => e.isIntersecting)) {
    animateCounters();
    statsObserver.disconnect();
  }
}, {threshold:.25});
statsObserver.observe($("#stats"));

let skillsStarted = false;
function animateSkills() {
  if (skillsStarted) return;
  skillsStarted = true;
  $$("[data-skill]").forEach(el => {
    requestAnimationFrame(() => {
      el.style.width = `${el.dataset.skill}%`;
    });
  });
}
const skillObserver = new IntersectionObserver(entries => {
  if (entries.some(e => e.isIntersecting)) {
    animateSkills();
    skillObserver.disconnect();
  }
}, {threshold:.25});
skillObserver.observe($("#skills"));

$$(".filter").forEach(button => {
  button.addEventListener("click", () => {
    $$(".filter").forEach(btn => btn.classList.remove("active"));
    button.classList.add("active");

    const filter = button.dataset.filter;
    $$(".project-card").forEach(card => {
      const categories = card.dataset.category.split(" ");
      card.classList.toggle("hidden", filter !== "all" && !categories.includes(filter));
    });
  });
});

const themeToggle = $("#themeToggle");

function applyTheme(theme) {
  const light = theme === "light";
  document.body.classList.toggle("light", light);
  themeToggle.textContent = light ? "☾" : "☀";
  themeToggle.setAttribute("aria-label", light ? "Switch to dark mode" : "Switch to light mode");
  themeToggle.setAttribute("title", light ? "Switch to dark mode" : "Switch to light mode");
}

let savedTheme = "dark";
try {
  savedTheme = localStorage.getItem("srikanth-theme") || "dark";
} catch (error) {}
applyTheme(savedTheme === "light" ? "light" : "dark");

themeToggle.addEventListener("click", () => {
  const nextTheme = document.body.classList.contains("light") ? "dark" : "light";
  applyTheme(nextTheme);
  try { localStorage.setItem("srikanth-theme", nextTheme); } catch (error) {}
});

const topBtn = $("#topBtn");
window.addEventListener("scroll", () => {
  topBtn.classList.toggle("show", window.scrollY > 500);
});
topBtn.addEventListener("click", () => window.scrollTo({top:0, behavior:"smooth"}));

$("#year").textContent = new Date().getFullYear();

$("#contactForm").addEventListener("submit", e => {
  e.preventDefault();

  const name = $("#name").value.trim();
  const email = $("#email").value.trim();
  const message = $("#message").value.trim();
  const status = $("#formStatus");

  if (!name || !email || !message) {
    status.textContent = "Please fill in your name, email and message.";
    return;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    status.textContent = "Please enter a valid email address.";
    return;
  }

  status.textContent = "Thanks! Your message is ready to be connected to an email/backend service.";
  e.target.reset();
});
