# Portfolio website

Plain HTML, CSS and JavaScript. No build step. All content comes from `data/portfolio.json`.

## JSON schema

An empty string or empty list hides that item. An empty section is removed, along with its nav link.

| Key | Type | Notes |
|---|---|---|
| `lastUpdated` | `"YYYY-MM-DD"` | Shown in the footer. Change it when you edit. |
| `meta` | `{title, description}` | Browser tab and search text. |
| `profile` | `{name, initials, targetRole, valueProposition, photo, photoAlt, availability, resume, email, github, linkedin}` | Hero, nav, footer. |
| `highlights` | `[string]` | Strip under the hero. Only claims you can prove. |
| `projects` | `[{title, period, domains[], keywords[], screenshot, screenshotAlt, problem, solution, stack[], evaluation, contribution, limitations, demo, github}]` | `domains` creates the filter buttons (ML, DL, NLP, GenAI, RAG, Agentic AI, or any other). |
| `about` | `[string]` | One entry per paragraph. |
| `spokenLanguages` | `[string]` | |
| `skills` | `[{category, items[]}]` | |
| `capstone` | `{title, tagline, problem, solution, stack[], architecture[], evaluation, contribution, limitations, links:[{label,url}]}` | Hidden until `title` is filled. `architecture` is a list of steps in order. |
| `journey` | `[{type, title, organisation, period, points[]}]` | Use `type` to separate Training from Internship. |
| `education` | `[{course, institute, board, score, year}]` | |
| `certifications` | `[{name, issuer, url}]` | |
| `achievements` | `[string]` | |
| `blog` | `[{title, date, summary, url}]` | |
| `githubRepos` | `{enabled, username, count}` | Hidden if GitHub fails or rate-limits. |
| `contact` | `{intro, formspreeEndpoint}` | Empty endpoint means the form opens the visitor's email app. |

## Edit content

1. Change `data/portfolio.json`. Keep it valid JSON (no trailing commas, no comments).
2. Photo: replace `assets/photo.webp` (square image).
3. Résumé: replace `assets/resume.pdf`.
4. Screenshots: put them in `assets/screenshots/` (16:9 works best), then set `"screenshot": "assets/screenshots/name.png"` and describe it in `screenshotAlt`.

The title, description and preview text are also written in `index.html`, because social sites do not run JavaScript. Update both. After deploying, set `og:image` to the full address of your photo.

## Run locally

`fetch` does not work when you double-click the file. In the project folder run:

    python -m http.server 8000

Then open http://localhost:8000

## Deploy on GitHub Pages

1. Create a public repository, for example `portfolio`.
2. Upload the contents of this folder (not the folder itself), including `.nojekyll`.
3. Repository **Settings → Pages → Deploy from a branch → main → / (root) → Save**.
4. After a minute or two the site is at `https://<username>.github.io/portfolio/`.

## Optional: Formspree

Create a form at formspree.io and paste its address (`https://formspree.io/f/...`) into `contact.formspreeEndpoint`. This address is public by design. Never add API keys or passwords to these files.

**Note:** everything in this repository is public, including the details inside `assets/resume.pdf`.
