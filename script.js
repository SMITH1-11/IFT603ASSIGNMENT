/* =====================================================
   IFT 603 portfolio script
   1. Light/dark theme toggle (remembered with localStorage)
   2. Dynamic content: items rendered from an array of objects
   3. Filter and search of the rendered items
   4. Contact form validation
   ===================================================== */

/* ---------- 1. Theme toggle ---------- */
const THEME_KEY = "portfolio-theme";

function readSavedTheme() {
  try {
    return localStorage.getItem(THEME_KEY);
  } catch (error) {
    return null; // storage can be blocked, so fall back safely
  }
}

function saveTheme(theme) {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch (error) {
    /* ignore: the toggle still works for this visit */
  }
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  const button = document.getElementById("theme-toggle");
  if (button) {
    button.textContent = theme === "dark" ? "Light mode" : "Dark mode";
    button.setAttribute("aria-pressed", String(theme === "dark"));
  }
}

function setupThemeToggle() {
  applyTheme(readSavedTheme() === "dark" ? "dark" : "light");
  const button = document.getElementById("theme-toggle");
  if (!button) return;
  button.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    saveTheme(next);
  });
}

/* ---------- 2. Data rendered into the page ---------- */
const items = [
  {
    title: "Google Cybersecurity Professional Certificate",
    category: "Certification",
    description: "Coursera programme completed in October 2025. Covers security fundamentals, Linux, networks, SQL, Python basics and SIEM tools."
  },
  {
    title: "ALX Virtual Assistant Course",
    category: "Certification",
    description: "Completed in September 2024. Training in remote communication, scheduling and online productivity tools."
  },
  {
    title: "Virtual Assistant, African Leadership Centre",
    category: "Experience",
    description: "September to November 2024, remote. Managed inboxes and calendars, supported clients across Google Workspace, Microsoft Office, Slack, Zoom and Teams, and kept accurate records."
  },
  {
    title: "Sales Representative, Oyo State Printing Press",
    category: "Experience",
    description: "December 2021 to December 2022. Kept accurate records of sales, transactions and inventory, and followed safety and handling procedures."
  },
  {
    title: "Library Intern, Federal University Oye-Ekiti",
    category: "Experience",
    description: "January to March 2020. Catalogued and organised resources by hand and in the Koha library system using the Dewey Decimal Classification."
  },
  {
    title: "IT support and troubleshooting",
    category: "Skill",
    description: "Fixing software and user access issues, setting up USB and Wi-Fi printers, installing antivirus and basic malware protection."
  },
  {
    title: "Linux and network security basics",
    category: "Skill",
    description: "Linux command line and file systems, firewalls, VPNs, network protocols, the CIA triad, NIST basics and access control."
  },
  {
    title: "SIEM and threat identification",
    category: "Skill",
    description: "Foundational exposure to Splunk and Chronicle, log analysis and vulnerability and threat identification."
  }
];

const state = { category: "All", query: "" };

function getCategories() {
  const unique = new Set(items.map((item) => item.category));
  return ["All", ...unique];
}

function buildCard(item) {
  // textContent (not innerHTML) keeps the page safe from injected markup
  const card = document.createElement("article");
  card.className = "card";

  const tag = document.createElement("span");
  tag.className = "tag";
  tag.textContent = item.category;

  const heading = document.createElement("h3");
  heading.textContent = item.title;

  const text = document.createElement("p");
  text.textContent = item.description;

  card.append(tag, heading, text);
  return card;
}

function renderItems() {
  const list = document.getElementById("item-list");
  const count = document.getElementById("result-count");
  if (!list) return;

  const query = state.query.trim().toLowerCase();
  const visible = items.filter((item) => {
    const matchesCategory = state.category === "All" || item.category === state.category;
    const haystack = (item.title + " " + item.description).toLowerCase();
    return matchesCategory && (query === "" || haystack.includes(query));
  });

  list.replaceChildren(...visible.map(buildCard));

  if (count) {
    count.textContent =
      visible.length === 0
        ? "No results. Try a different word or category."
        : "Showing " + visible.length + " of " + items.length + " items.";
  }
}

/* ---------- 3. Filter buttons and search ---------- */
function renderFilterButtons() {
  const group = document.getElementById("filter-buttons");
  if (!group) return;

  const buttons = getCategories().map((category) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "filter-btn";
    button.textContent = category;
    button.setAttribute("aria-pressed", String(category === state.category));
    button.addEventListener("click", () => {
      state.category = category;
      group.querySelectorAll(".filter-btn").forEach((b) => {
        b.setAttribute("aria-pressed", String(b.textContent === category));
      });
      renderItems();
    });
    return button;
  });

  group.replaceChildren(...buttons);
}

function setupSearch() {
  const input = document.getElementById("search-input");
  if (!input) return;
  input.addEventListener("input", () => {
    state.query = input.value;
    renderItems();
  });
}

/* ---------- 4. Contact form validation ---------- */
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function setError(fieldId, message) {
  const field = document.getElementById(fieldId);
  const error = document.getElementById(fieldId + "-error");
  error.textContent = message;
  field.setAttribute("aria-invalid", message ? "true" : "false");
  return message === "";
}

function validateName() {
  const value = document.getElementById("name").value.trim();
  if (value === "") return setError("name", "Enter your full name.");
  if (value.length < 2) return setError("name", "Your name must have at least 2 characters.");
  return setError("name", "");
}

function validateEmail() {
  const value = document.getElementById("email").value.trim();
  if (value === "") return setError("email", "Enter your email address.");
  if (!emailPattern.test(value)) return setError("email", "Enter a valid email address, like name@example.com.");
  return setError("email", "");
}

function validateMessage() {
  const value = document.getElementById("message").value.trim();
  if (value === "") return setError("message", "Write a message.");
  if (value.length < 10) return setError("message", "Your message must have at least 10 characters.");
  return setError("message", "");
}

function setupContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;
  const status = document.getElementById("form-status");

  // Check each field when the user leaves it
  document.getElementById("name").addEventListener("blur", validateName);
  document.getElementById("email").addEventListener("blur", validateEmail);
  document.getElementById("message").addEventListener("blur", validateMessage);

  form.addEventListener("submit", (event) => {
    event.preventDefault(); // stop the page from reloading
    status.textContent = "";

    // Run every check (no early exit) so all errors show at once
    const results = [validateName(), validateEmail(), validateMessage()];

    if (results.every(Boolean)) {
      status.textContent = "Thank you. Your message passed validation. (This demo form does not send email.)";
      form.reset();
    } else {
      const firstInvalid = form.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
    }
  });
}

/* ---------- Start everything once the page is ready ---------- */
document.addEventListener("DOMContentLoaded", () => {
  setupThemeToggle();
  renderFilterButtons();
  setupSearch();
  renderItems();
  setupContactForm();
});
