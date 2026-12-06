# KATERINA: portfolio

Source for [katerinah.com](https://katerinah.com), hosted free on GitHub Pages.
Live now at https://katerinahouser.github.io/katerinah/

You edit the site in **Pages CMS** (https://app.pagescms.org), a free editor that saves
your changes here. Every time you save, GitHub rebuilds the site; the change is live
in about a minute.

---

## First-time setup (once)

1. **Turn on the build.** On GitHub, open the repository's **Settings → Pages**. Under
   *Build and deployment → Source*, choose **GitHub Actions**. (The site is built by
   `.github/workflows/pages.yml`.)
2. **Connect Pages CMS.** Go to https://app.pagescms.org, sign in with GitHub, and allow
   it access to the `katerinah` repository when GitHub asks. Then open `katerinah`.

You'll see three things in the sidebar: **Pages**, **Menu**, and **Media**.

---

## Adding a new work

1. **Pages → New page**. The title you type sets the address: "New Work" becomes `/new-work/`.
   Or, like on Cargo, start from a copy: open a page's **⋯** menu → **Duplicate**, change
   the title and content, then **Create entry**. A copy is named like `mother-1`, which
   becomes its address, so use **⋯ → Rename** to give it its own (for example `new-work.md`).
2. Add **sections**, top to bottom, and drag them to reorder:
   - **Image**: one image or video, with an optional caption. *Width* makes it
     narrower (the bio photo is 40). *Link to page* turns it into a link.
   - **Gallery**: several images. Pick a layout:
     - *Rows*: images in a row share one height, like Cargo's Justify. *Row height*
       controls how many fit in a row. Tick *Start a new row after this image* to force a break.
     - *Columns*: images stack in columns, like Cargo's Columnized (used on the home page).
     - *Grid*: equal columns, left to right.
   - **Caption (small text)**: the artwork details (artists, title, year, materials, size)
     and photo credits.
   - **Text**: body text and headings ("Heading 2" for titles like "Project Overview").
   - **Embed**: a YouTube video or p5.js sketch; paste its embed code.
3. **Save.** Wait about a minute, then refresh the site.
4. **Add it to the menu:** **Menu → Menu groups → works → Links → Add**, type the text
   (for example "new work"), pick the page, and drag it into place. **Save.**
5. **Add it to the home page:** open the **Works** page, open its gallery, add the cover
   image, set *Link to page* to your new page, and drag it into place. **Save.**

### Spacing

Like on Cargo, spacing comes from empty lines in the text:
**Enter** starts a new line, and an empty line adds a gap. Most pages leave three or
four empty lines before each heading.

### Images

Upload images straight from your camera or phone; **jpg, png, webp, gif or mp4**. The build
shrinks anything over 2000px and makes a smaller copy for phones, so you don't need to
resize first. HEIC photos (iPhone default) don't show in web browsers: export them as
JPEG first (on a Mac: open in Preview → File → Export → JPEG).

---

## What's where (for reference)

| Path | What it is |
| --- | --- |
| `_portfolio/` | One file per page (its title and sections) |
| `_data/menu.yml` | The menu, shared by every page |
| `assets/images/` | Images and videos (the Media library in Pages CMS) |
| `assets/files/` | Other files, such as the CV PDF |
| `assets/css/site.css` | Design: fonts, colours, sizes (fonts and colours are at the top) |
| `assets/js/site.js` | Gallery layouts, click-to-enlarge, phone menu |
| `_layouts/`, `_includes/` | Page templates |
| `.pages.yml` | What Pages CMS lets you edit |
| `tools/prepare_images.py` | Resizes images during the build |
| Folders like `works-1/`, `go-weave,-girl!/` | Redirect old Cargo links to the new addresses |

---

## Connecting katerinah.com

1. **Settings → Pages → Custom domain**: enter `katerinah.com` and **Save**.
2. At the domain's DNS settings (on Cargo: Your Sites → 🅐 → Account Settings → Domain
   Names → **···** → Edit DNS), replace the records that point to Cargo with:
   - `A` records for `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `CNAME` record for `www`: `katerinahouser.github.io`
3. When GitHub's DNS check passes, tick **Enforce HTTPS**.

Nothing in the site needs changing: it adjusts its addresses automatically.

---

## Previewing on your computer (optional)

With Ruby and Python installed:

```bash
pip install Pillow && python3 tools/prepare_images.py
```

```bash
bundle install && bundle exec jekyll serve
```

Then open http://localhost:4000
