# Jeremy Shih - CSE 134B Homework 6

My portfolio for recruiters and collaborators, built with [Eleventy](https://www.11ty.dev/) (v3). One build produces the whole site, including a projects collection generated from a single JSON file.

| Field | Value |
|-------|-------|
| Repository URL | https://github.com/Macu239/cse134-hw6 |
| Deployed URL | TODO |
| Projects index | TODO |
| Web Component page | TODO |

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

Affected pages (local preview; deployed links TODO):

- http://localhost:8080/
- http://localhost:8080/projects/
- http://localhost:8080/skills/
- http://localhost:8080/experience/
- http://localhost:8080/resume/
- http://localhost:8080/contact/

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

Affected pages (local preview; deployed links TODO):

- Index: http://localhost:8080/projects/
- New detail page: http://localhost:8080/projects/codekata/

All collection pages are plain HTML generated at build time, so the index and its links work with JavaScript disabled.

## Web Component

TODO (Part 3)

## Portfolio Walkthrough

TODO (Part 4)
