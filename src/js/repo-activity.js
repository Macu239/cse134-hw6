/**
 * <repo-activity>: lists the latest commits of a GitHub repository.
 * Attributes: repo="owner/name" (required), limit="3" | "5" | "10" (observed).
 */

/** GitHub REST endpoint prefix for repositories. */
const API_BASE = "https://api.github.com/repos/";
/** localStorage key for the visitor's preferred commit count. */
const LIMIT_KEY = "repo-activity-limit";
/** Commit counts the page control offers. */
const LIMITS = ["3", "5", "10"];
/** Count used when nothing valid is saved. */
const DEFAULT_LIMIT = "5";

class RepoActivity extends HTMLElement {
  /** Attributes the browser should watch. */
  static get observedAttributes() {
    return ["limit"];
  }

  /** Build the UI, replacing the no-JS fallback link, then load data. */
  connectedCallback() {
    this.commits = [];
    this.textContent = ""; // remove the fallback link

    this.listEl = document.createElement("ol");
    this.appendChild(this.listEl);

    this.statusEl = document.createElement("p");
    this.statusEl.setAttribute("role", "status");
    this.appendChild(this.statusEl);

    this.button = document.createElement("button");
    this.button.type = "button";
    this.button.textContent = "Reload commits";
    this.button.addEventListener("click", () => this.load());
    this.appendChild(this.button);

    this.load();
  }

  /**
   * Fetch recent commits from GitHub and show them, or explain the failure.
   * @returns {Promise<void>}
   */
  async load() {
    const hadFocus = document.activeElement === this.button;
    this.statusEl.textContent = "Loading recent commits from GitHub...";
    this.button.disabled = true;
    try {
      const repo = this.getAttribute("repo");
      const response = await fetch(`${API_BASE}${repo}/commits?per_page=10`);
      if (!response.ok) {
        throw new Error(`HTTP status ${response.status}`);
      }
      const data = await response.json();
      if (!Array.isArray(data)) {
        throw new Error("Unexpected response");
      }

      const localCommits = [];
      for (const item of data) {
        if (item.commit && typeof item.commit.message === "string") {
          if (!item.commit.author?.date) {
            continue;
          }
          const message = item.commit.message.split("\n")[0];
          const date = item.commit.author.date;
          const url = item.html_url;
          localCommits.push({ message, date, url });
        }
      }
      this.commits = localCommits;
      this.render();
      this.statusEl.textContent = "Latest commits loaded.";
      if (this.commits.length === 0) {
        this.statusEl.textContent = "No commits found for this project.";
      }
    } catch (error) {
      console.error(error);
      this.statusEl.textContent =
        "Could not load commits from GitHub. Check your connection and press Reload commits to try again.";
    } finally {
      this.button.disabled = false;
      if (hadFocus) this.button.focus();
    }
  }

  /**
   * Read the limit attribute, falling back to the default.
   * @returns {number}
   */
  getLimit() {
    const value = this.getAttribute("limit");
    return Number(LIMITS.includes(value) ? value : DEFAULT_LIMIT);
  }

  /**
   * Show the first `limit` commits. Uses textContent only, never innerHTML.
   * @returns {void}
   */
  render() {
    this.listEl.textContent = "";
    for (const commit of this.commits.slice(0, this.getLimit())) {
      const li = document.createElement("li");
      this.listEl.appendChild(li);

      const a = document.createElement("a");
      a.textContent = commit.message;
      a.href = commit.url;

      const time = document.createElement("time");

      time.textContent = new Date(commit.date).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
      time.dateTime = commit.date;

      li.append(a, " ", time);
    }
  }

  /**
   * Re-render when the page control changes "limit".
   * Skips the call made during upgrade, before the list exists.
   * @returns {void}
   */
  attributeChangedCallback() {
    if (this.listEl) this.render();
  }
}

customElements.define("repo-activity", RepoActivity);

// Page control: a "Commits to show" dropdown outside the component sets its
// observed "limit" attribute. The choice is saved in localStorage.

const comp = document.querySelector("repo-activity");
const currLimit = document.querySelector("#commit-limit");

/**
 * Read the saved commit limit, or fall back to the default.
 * @returns {string} One of LIMITS.
 */
function loadLimit() {
  try {
    const limit = localStorage.getItem(LIMIT_KEY);
    if (LIMITS.includes(limit)) {
      return limit;
    }
    return DEFAULT_LIMIT;
  } catch {
    console.warn("Commit limit preference could not be read from local storage. Using default.");
    return DEFAULT_LIMIT;
  }
}

/**
 * Try to save the chosen commit limit. Failure is allowed; the page keeps the choice either way.
 * @param {string} limit - One of LIMITS.
 * @returns {void}
 */
function saveLimit(limit) {
  try {
    localStorage.setItem(LIMIT_KEY, limit);
  } catch {
    console.warn("Commit limit preference could not be saved to local storage.");
  }
}

if (comp && currLimit) {
  const saved = loadLimit();
  currLimit.value = saved;
  comp.setAttribute("limit", saved);
  const p = document.querySelector("#commit-limit-control");
  p.hidden = false;

  currLimit.addEventListener("change", () => {
    comp.setAttribute("limit", currLimit.value);
    saveLimit(currLimit.value);
  });
}
