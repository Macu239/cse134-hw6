const PROJECTS = require("./projects.json");

/**
 * Collect every unique tech stack and topic across all projects, sorted.
 * Used at build time to generate the explorer's checkboxes.
 * @param {Array<{stack: string[], topics: string[]}>} list - Projects from projects.json.
 * @returns {{stack: string[], topic: string[]}} Unique, sorted values.
 */
function availableValues(list) {
  const stacks = [];
  const topics = [];
  for (const project of list) {
    for (const stack of project.stack) {
      if (!stacks.includes(stack)) {
        stacks.push(stack);
      }
    }

    for (const topic of project.topics) {
      if (!topics.includes(topic)) {
        topics.push(topic);
      }
    }
  }
  stacks.sort();
  topics.sort();
  return { stack: stacks, topic: topics };
}

module.exports = availableValues(PROJECTS);
