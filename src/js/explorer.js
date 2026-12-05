/**
 * Project Explorer: filters the project cards by tech stack and topic.
 * On submit, the chosen filters are validated by the course endpoint with a
 * JSON POST, and the returned inputs decide which cards are shown.
 */

/** Course endpoint that validates the submitted filters. */
const API_BASE = "https://api.oq-134b.site/validate-inputs";

const form = document.querySelector("#filter-form");
const submitBtn = form.querySelector('button[type="submit"]');
const formStatus = document.querySelector("#formStatus");
const filter = document.querySelector("#filter-view");
const result = document.querySelector("#results-view");
const resultStatus = document.querySelector("#resultStatus");
const changeFilter = document.querySelector("#change-filters");

// Show only cards matching any selected stack or topic, then set the result message.
// stacks: string[], topics: string[]
function filterCards(stacks, topics) {
  const cards = result.querySelectorAll("article");
  let count = 0;
  for (const card of cards) {
    const cardStacks = card.dataset.stack.split("|");
    const cardTopics = card.dataset.topic.split("|");
    let matches = false;
    for (const item of cardStacks) {
      if (stacks.includes(item)) {
        matches = true;
        break;
      }
    }
    for (const item of cardTopics) {
      if (topics.includes(item)) {
        matches = true;
        break;
      }
    }
    card.hidden = !matches;
    if (matches) {
      count++;
    }
  }

  if (count === 0) {
    resultStatus.textContent = "No projects match these filters.";
  } else {
    resultStatus.textContent = `${count} ${count === 1 ? "project matches" : "projects match"}.`;
  }
}

form.addEventListener("submit", async (event) => {
  const stacksBoxes = form.querySelectorAll('input[name="stack"]:checked');
  const topicsBoxes = form.querySelectorAll('input[name="topic"]:checked');
  event.preventDefault();

  const stacks = [];
  const topics = [];

  for (const item of stacksBoxes) {
    stacks.push(item.value);
  }
  for (const item of topicsBoxes) {
    topics.push(item.value);
  }

  if (stacks.length === 0 && topics.length === 0) {
    formStatus.textContent = "Please select at least one tech or topic.";
    return;
  }
  formStatus.textContent = "Searching...";
  submitBtn.disabled = true;
  const inputs = {};

  if (stacks.length > 0) {
    inputs.stacks = stacks;
  }
  if (topics.length > 0) {
    inputs.topics = topics;
  }

  const options = {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ inputs }),
  };
  try {
    const res = await fetch(API_BASE, options);
    if (!res.ok) {
      throw new Error(`HTTP status ${res.status}`);
    }
    const data = await res.json();
    data.inputs.stacks = data.inputs.stacks ?? [];
    data.inputs.topics = data.inputs.topics ?? [];

    filterCards(data.inputs.stacks, data.inputs.topics);
    showResults();
    const queryString = new URLSearchParams();

    for (const item of data.inputs.stacks) {
      queryString.append("stacks", item);
    }
    for (const item of data.inputs.topics) {
      queryString.append("topics", item);
    }
    history.pushState({}, "", "?" + queryString.toString());
    formStatus.textContent = "";
  } catch (error) {
    console.error(error);
    formStatus.textContent =
      "Could not search right now. Check your connection and press Search to try again.";
  } finally {
    submitBtn.disabled = false;
  }
});

changeFilter.addEventListener("click", () => {
  history.pushState({}, "", location.pathname);
  showForm();
});

// Show the filter form and hide the results.
function showForm() {
  filter.hidden = false;
  result.hidden = true;
}

// Show the results and hide the filter form.
function showResults() {
  filter.hidden = true;
  result.hidden = false;
}

// Rebuild the view from the URL query (used on page load and Back/Forward).
function renderFromURL() {
  const queryString = new URLSearchParams(location.search);
  const stacks = queryString.getAll("stacks");
  const topics = queryString.getAll("topics");
  if (stacks.length === 0 && topics.length === 0) {
    showForm();
    return;
  }
  const stacksBoxes = form.querySelectorAll('input[name="stack"]');
  const topicsBoxes = form.querySelectorAll('input[name="topic"]');

  for (const box of stacksBoxes) {
    box.checked = stacks.includes(box.value);
  }

  for (const box of topicsBoxes) {
    box.checked = topics.includes(box.value);
  }

  filterCards(stacks, topics);
  showResults();
}

renderFromURL();
window.addEventListener("popstate", renderFromURL);
