# Majd DBA Repo

A searchable, static database field reference — 242 articles across 10 categories (Oracle, Exadata, RAC, GoldenGate, OEM, PostgreSQL, SQL Server, MySQL, DB2, DevOps).

## What this build includes

- **Branded as "Majd DBA Repo"** with your contact details (email + WhatsApp) in the sidebar footer and on the homepage — the original site's own author name/contact info has been removed throughout.
- **Accurate image attribution** — every image is resolved from a verified crawl manifest rather than guessed from similar filenames; no image is shared between two different articles.
- **New glassmorphism-style design** — violet-to-cyan gradient accents, translucent blurred panels, smooth page transitions, animated category tree, `/` keyboard shortcut for search.

No build step, no framework — just `index.html` + `style.css` + `app.js` + `data.json` + `assets/img/`.

## A note on images

161 images are included and verified correct. Some newer/recently-published articles are missing their screenshots because the source material you provided never actually downloaded them (confirmed by checking — those images simply aren't present in any archive shared so far). If you can save those specific images yourself (right-click → Save Image As on the live site, or "Save Page As Complete" per article) and send them over, I can slot them into the exact right spot in the exact right article.

## Run it locally

```bash
cd majd-dba-repo-site
python3 -m http.server 8000
```

## Publish with GitHub Pages

```bash
git init
git add .
git commit -m "Initial commit: Majd DBA Repo"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```
Then **Settings → Pages → Source → Deploy from a branch → `main` / `(root)` → Save**.
