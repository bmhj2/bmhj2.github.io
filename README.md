# benjarman.uk

The source of [benjarman.uk](https://benjarman.uk), a website made with [Quarto](https://quarto.org) 1.11. It began from Matthew DeHaven's [Quarto Academic Website](https://github.com/matdehaven/quarto-academic-website) template. Site content is © 2003-2027 Ben Jarman, all rights reserved except where a page gives its own licence.

**This repository is public.** Anything committed here can be read by anyone, including drafts, comments and files whose names start with a dot. Keep unpublished texts in `_private/`, which git and Quarto both ignore.

## Where things are

| Folder or file | Contents |
|---|---|
| `publications/` | One page for each publication; older ones are listed in `archived.yml` |
| `archived/` | PDFs of those older publications |
| `blog/`, `news/`, `changing-inside/` | Posts, shown together on the blog page. `changing-inside/` holds posts from the old blog |
| `cv/` | The CV (`cv.qmd`) and its lists of publications (`*_bib.json`) |
| `_assets/` | Images and the main citation style |
| `_brand/` | Colours, fonts and logo |
| `_extensions/accessible/` | The design of publication PDFs |
| `scripts/` | Publishing and checking |

Each content folder has a `_metadata.yml` with settings its pages share, such as language and default licence.

## Add a page

1. Copy the hidden template from the folder and rename it: `.publication-template.qmd`, `.presentation-template.qmd`, `.news-template.qmd`, `.publication-announcement-template.qmd` or `.blog-template.qmd`.
2. Fill in every `[bracketed]` part. For a publication, name the file after its citation key.
3. Preview it with `quarto preview`. To list accessibility problems on each page, use `quarto preview --profile check`.

**Publications** need exactly one category from this table, which decides where they appear. They can also have others, such as `knowledge exchange`.

| Heading on the publications page | Categories |
|---|---|
| Books and chapters (hidden until it has an entry) | `book`, `book chapter` |
| Journal articles | `journal article` |
| Reports, briefings and toolkits | `report`, `briefing paper`, `toolkit`, `case study` |
| Evidence and consultation responses | `consultation response` |
| Talks and conference papers | `conference paper`, `lecture`, `presentation` |
| Theses | `thesis` |

**For a full text**, also ask for a PDF and tell Google Scholar where it is:

```yaml
format:
  html: default
  accessible-typst: default
citation:
  pdf-url: https://benjarman.uk/publications/[citekey].pdf
```

The PDF is built to the accessible PDF/UA-1 standard. Every image needs alternative text (`fig-alt`), or the build stops with an error. Quarto also warns that `verapdf` isn't installed. That's harmless, and `quarto install verapdf` adds the extra check.

**`draft: true` isn't enough to hide a full text.** It blanks the web page, but a PDF is still published. Use `_private/` instead.

## Update the CV

Edit `cv/cv.qmd` for posts, teaching and so on, and the `cv/*_bib.json` files for publications. It is rebuilt with the rest of the site and needs LuaLaTeX. To build it alone, run `quarto render cv/cv.qmd`.

Publication details are kept separately for the site and the CV. To list differences between them, run:

```bash
quarto run scripts/check-cv.ts
```

## Publish

On draconimecha:

```bash
scripts/publish.sh "What changed"
```

This builds the site and stops if it finds an unpublished text, a draft PDF or a link to the old blog's domain. It then shows what will be committed and asks before pushing to both remotes and publishing. Changes appear on the site after a few minutes.

| Machine | `origin` | `syngit` |
|---|---|---|
| draconimecha | GitHub | Home server |
| endmecha | Home server | None |

GitHub Pages serves the `gh-pages` branch, which Quarto writes. Don't edit it by hand. On endmecha, run `git pull --ff-only` before starting work. Work done there reaches the site by pushing it to the home server, then pulling it on draconimecha with `git pull --ff-only syngit main`.
