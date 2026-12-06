# KATERINA — portfolio

Static version of [katerinah.com](https://katerinah.com), moved from Cargo to GitHub Pages.
Plain HTML, CSS and a little JavaScript: no build step.

## Layout

- `index.html`: home (works grid)
- `<page-name>/index.html`: one folder per page, e.g. `the-job-search/`, `cv/`, `bio/`
- `assets/css/site.css`: all styling (fonts and colours are set at the top)
- `assets/js/site.js`: mobile menu and click-to-zoom images
- `assets/images/`: images, each in a 1000px and a 2000px version
- `assets/media/`, `assets/files/`: the Nintendo DS Mii video and the CV PDF
- Folders like `works-1/` and `go-weave,-girl!/` only redirect old Cargo links to the new addresses.

## Publish on GitHub Pages

1. Create a repository on GitHub. Name it `<your-username>.github.io` so the site
   lives at the root of that address.
2. Upload these files (or `git push` them) to the `main` branch.
3. In the repository, go to **Settings → Pages** and set **Source** to
   *Deploy from a branch*, branch `main`, folder `/ (root)`.
4. After a minute the site is live at `https://<your-username>.github.io/`.

## Keep the katerinah.com domain

1. In **Settings → Pages → Custom domain**, enter `katerinah.com` and save.
2. At your domain's DNS settings (Cargo, if you bought the domain through them), replace
   the existing records with:
   - `A` records for `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `CNAME` record for `www`: `<your-username>.github.io`
3. When the DNS check passes, tick **Enforce HTTPS**.

## Editing

To add a page, copy a page folder (for example `mother/`), change the text and images
in its `index.html`, and add a link to it in the menu (`<nav class="site-nav">`) of every page.
