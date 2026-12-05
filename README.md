# Jeremy Shih - CSE 134B Homework 6

My portfolio for recruiters and collaborators, built with [Eleventy](https://www.11ty.dev/) (v3). One build produces the whole site, including a projects collection generated from a single JSON file.

| Field | Value |
|-------|-------|
| Repository URL | https://github.com/Macu239/cse134-hw6 |
| Deployed URL | https://jeremyresumehw6.netlify.app/ |
| Projects index | https://jeremyresumehw6.netlify.app/projects/ |
| Web Component page | https://jeremyresumehw6.netlify.app/projects/travel-splitter/ |

## Build and Preview

Tested with **Node.js v22.15.1** and npm. Run every command from the repository root.

| Step | Command | What it does |
|---|---|---|
| Install | `npm install` | Installs Eleventy from `package-lock.json` |
| Build | `npm run build` | Generates the site into **`_site/`** |
| Preview | `npm start` | Builds, serves the site at http://localhost:8080/, and rebuilds when a file changes |

`_site/` is the output folder to upload to a static host. `_site/` and `node_modules/` are generated, so they are not committed.

### Project structure

```
eleventy.config.js          Input src/, output _site/, copies css/js/images/resume as-is
package.json                Eleventy dependency and build/start scripts
src/
  _data/
    projects.json           Collection source: one object per project
  _includes/
    base.njk                Shared layout: <head>, skip link, header, <main>, footer
    header.njk              Logo and primary nav (one list, current page from front matter)
    footer.njk              Shared footer
  index.njk                 Home (/)
  projects.njk              Projects index (/projects/), generated from projects.json
  project-detail.njk        Detail template, one page per project (/projects/<slug>/)
  skills.njk  experience.njk  resume.njk  contact.njk
  css/  js/  images/  resume/
```

## Rebuild Checks

### Part 1: Shared layout

Every page uses `src/_includes/base.njk`, which pulls in `header.njk` and `footer.njk`. Each page file only holds its own main content plus front matter (`title`, `description`, `navKey`).

To reproduce:

1. Run `npm start`.
2. Edit `src/_includes/footer.njk`, for example add `<p>Built with Eleventy</p>`, and save.
3. Refresh the pages below. The change appears on all of them.

Affected pages (deployed):

- https://jeremyresumehw6.netlify.app/
- https://jeremyresumehw6.netlify.app/projects/
- https://jeremyresumehw6.netlify.app/skills/
- https://jeremyresumehw6.netlify.app/experience/
- https://jeremyresumehw6.netlify.app/resume/
- https://jeremyresumehw6.netlify.app/contact/

I ran this check by adding a "Built with Eleventy" line to the footer, and removing the "About" item from the nav in `header.njk`. Both changes showed on every page after the rebuild.

### Part 2: Projects collection

- **Source:** `src/_data/projects.json`. Each project has `slug`, `title`, `summary`, `dates`, `highlights`, `stack`, `repo`, and `featured`.
- **Index:** `src/projects.njk` loops over `projects` and prints each title (linked), dates, summary, and stack.
- **Detail pages:** `src/project-detail.njk` uses Eleventy pagination (`size: 1`) to generate one page per project at `/projects/<slug>/`, with an ordinary "Back to all projects" link.

To reproduce adding an entry:

1. Add one object to the array in `src/_data/projects.json`. Do not touch any template.
2. Run `npm run build` (or stop and restart `npm start`; the running server may not pick up new paginated pages).
3. The index shows a new card, and the new detail page exists at `/projects/<slug>/`.

I started with two entries (Travel Splitter, AI Resume Tailor). I then added Codekata to `projects.json` alone and rebuilt. The build output included `Writing ./_site/projects/codekata/index.html from ./src/project-detail.njk`, the index showed a third card, and http://localhost:8080/projects/codekata/ opened directly. The final collection has six projects.

Affected pages (deployed):

- Index: https://jeremyresumehw6.netlify.app/projects/
- New detail page: https://jeremyresumehw6.netlify.app/projects/codekata/

All collection pages are plain HTML generated at build time, so the index and its links work with JavaScript disabled.

## Portfolio Walkthrough

### 1. Visitor Task and Design Decisions

**Who is your site for, and what is one task a visitor comes to do?**

My site is for technical recruiters and peers. Visitors come to know me, scan through my capabilities, see if I am a suitable candidate, and get to know my abilities and projects.

**Starting at your deployed homepage, which links and controls would the visitor use?**

They will go through the general info on the [main page](https://jeremyresumehw6.netlify.app/), then through the nav showing different topics and the Featured Projects nav, and get details about my [projects](https://jeremyresumehw6.netlify.app/projects/), which provide a most-recent-commits component for more insights.

**Why did you place the Web Component where you did? How does it help with that task?**

Because it relates to the projects and presents my capabilities the most. My projects are the strongest element on my resume to show what I can do and what I have accomplished. By showing the most recent commits, recruiters and visitors will quickly have a general idea of my progress, what I have been up to with the project, and whether I am still updating it. The commit messages also send a strong message about my communication and the way I work on repos.

**Which files define the shared layout, page content, and component?**

All the files in `src/_includes/`: I have the base layout, nav (`header.njk`), and footer in there to define the general layout of the site. Each page's own content is in its own file in `src/`, the projects come from `src/_data/projects.json`, and the component is `src/js/repo-activity.js`.

**What does the generator produce at build time? What happens in the browser when the visitor uses the component?**

At build time, Eleventy turns my templates and `projects.json` into plain HTML pages in `_site/`, one page per project. In the browser, `repo-activity.js` fetches the latest commits from the GitHub API and shows them in a list. The dropdown changes how many are shown and is saved in `localStorage`, and if the fetch fails, it shows an error and a Reload button.

### 2. Testing and Failure Recovery

**Normal (online):** The list shows up, and the fetch on the Network tab shows 200.

![Component after a successful request](docs/screenshots/fetched.png)

**Offline:** It shows that it couldn't get the info and asks the user to check the connection.

![Component after the request was blocked](docs/screenshots/offlineComponent.png)

**Retry:** Just combining the offline and normal: the Network tab shows the failed request and then the 200, and the list comes back without reloading the page.

![Network tab showing the failed request followed by a successful retry](docs/screenshots/retried.png)

**No JS:** It shows the link to the GitHub recent commits. The nav and all other links are written in HTML, so visitors are still able to navigate the site, and the project details are all still visible and readable without JS.

![Component with JavaScript disabled](docs/screenshots/noJS.png)

Most of the code is in `repo-activity.js`, with all the different fallbacks and catch cases ([response check](src/js/repo-activity.js#L53), [catch](src/js/repo-activity.js#L79-L82)), and the no-JS part is in `project-detail.njk`, with the ["See recent commits on GitHub" fallback](src/project-detail.njk#L50).

### 3. Technical Explanation (B: Fetch and Error Handling)

**"Why didn't fetch() go to catch on 404?"**

We do it on [line 53](src/js/repo-activity.js#L53), checking whether the response is OK (200-299) or not. A 404 or 500 doesn't go to catch because technically we still got the response, it is just a bad one and not what we want. So `if (!response.ok)` throws an error, which goes to the [catch](src/js/repo-activity.js#L79-L82) and shows the error message with the Reload button.

To test it, I changed Travel Splitter's `repo` to `https://github.com/Macu239/404Trigger`, which doesn't exist. The Network tab shows 404 and the component shows the error message. Then I changed it back.

![Component error message with the 404 response in the Network tab](docs/screenshots/fetch404.png)

### 4. Respond to a Changed Requirement (A: The API Is Frequently Unavailable)

**Keep the page useful when the API fails:** We use a cache and show the cached data, which keeps the page useful. The cache is in `localStorage`, with a different key for each repo, and inside is an object that also comes with a timestamp. For the cache side, we will mainly edit `load()` in `repo-activity.js`.

**Make clear whether the displayed data is current:** We use the cache for the old data but keep refreshing until we get the response, and update the description with something like "last updated". If it is still loading, we just show that this is from the cache, from the last time we fetched.

**Retries:** It tries every second at first and increases the period over time. After 5 tries, it hands back to the Reload button.

**Errors:** We do the same with all the `try` and `catch` to show errors, mainly working on `load()`, as that is where the fetch happens.

**Tradeoff:** The downside is that it is not the latest data, and we have to show that to the user to be honest.

**Testing:** I would test it by checking `localStorage` for whether there is a cache or not. I will also go offline and back online to test it out over time, just like what I did in Q2 testing out the fallbacks, and check what the site looks like as a visitor.

### 5. Evaluate an AI Code Review

Excerpt reviewed: `load()` in [repo-activity.js](src/js/repo-activity.js#L42-L87).

![AI review, part 1](<docs/screenshots/AI Evaluation1.png>)

![AI review, part 2](<docs/screenshots/AI Evaluation2.png>)

**What did the AI recommend?**

The AI recommended moving the parsing into `parseCommits`, a new helper function, to move the data-parsing responsibility to a different place. The advice it gives is mostly good advice that can be adopted.

[`load()`](src/js/repo-activity.js#L46-L87) is already handling several different jobs, which makes the AI's suggestion strong, as it moves one job outside and makes `load()` clearer.

**Would you adopt, revise, or reject the suggestion? Why? What would you test before making the change?**

I would adopt it, as it follows the single responsibility principle: `load()` will only focus on loading the data into the component and won't worry about the parsing. Also, if we later change the API call to other endpoints, it is easier for a developer to look into the parsing function to work on the format while keeping `load()` clean.

I would test it in the console, doing a small unit test with several handwritten data objects:

- a normal commit
- a commit with a multi-line message (only the first line should come back)
- a commit with no `author.date` (it should be skipped)
- `{}` instead of an array (it should throw)

I would also check on my site afterwards whether the component is showing the correct messages.

## Extra Credit: Project Explorer

Deployed SPA: https://jeremyresumehw6.netlify.app/explorer/

The explorer shows the projects that have at least one matching tech stack or topic from the checkboxes, to let users quickly search for the topic or tech stack they are looking for.

**Where the code is**

- **Submit handler:** [explorer.js:52](src/js/explorer.js#L52), `form.addEventListener("submit", ...)`
- **Method, headers, and body passed to `fetch()`:** [explorer.js:82-88](src/js/explorer.js#L82-L88), with `method: "POST"`, `headers: { "Content-Type": "application/json" }`, and `body: JSON.stringify({ inputs })`, for example `{"inputs":{"stacks":["React"],"topics":["Game"]}}`
- **Code that updates the result:** [`filterCards()`](src/js/explorer.js#L20) shows the matching cards using the `inputs` returned by the endpoint and sets the count message, [`showResults()`](src/js/explorer.js#L129) switches the view, and [`history.pushState`](src/js/explorer.js#L106) puts the filters in the URL. [`renderFromURL()`](src/js/explorer.js#L135) rebuilds the view on page load and on Back/Forward ([`popstate`](src/js/explorer.js#L159)).

**What would happen without `preventDefault()`?**

Without `preventDefault()`, the form will send a GET request to our own site, which prevents the POST request to the class API endpoint and makes our whole application not work. Even though it did change the URL and achieve one of the rubric items, the GET request stops everything else from happening.

**Match rule**

For the options users can choose, I decided that as long as there is one stack or topic matching the checkboxes, the project will show. There is a good amount of options to check from, so if the rule were based on all matching, it would be nearly impossible for results to show up, as there are too many combinations, and it is also not that intuitive.

**Checks (on my local machine and on the deployed site)**

- Submitting React shows the 4 matching projects, and the URL changes to `?stacks=React` without reloading the page.
- Pasting the result URL into a new tab and refreshing both open the same results.
- Back and Forward switch between the form and the results, with the matching checkboxes restored.
- "Change filters" goes back to the form with the selections still checked.
- `/explorer/?stacks=Rust` shows "No projects match these filters."
- With the Network tab set to Offline, Search shows the error message, and after going back online, Search works again without reloading.
