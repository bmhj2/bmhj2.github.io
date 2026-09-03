# Brand — colourway options

`_brand.yml` in this folder is the active brand for the site (currently the
oxblood colourway). `colourways/` holds two alternatives Ben is still
deciding between — same typography and logo treatment throughout, only the
palette differs.

This copy is synced from the canonical source at
`personal/writing/_brand/` in the writing repo — see that folder's README
for the full picture (how the brand works, applying it to new projects,
Typst notes). Only the active colourway lives there; the alternatives below
are website-only for now, for previewing.

## The three options

| Colourway | Primary | Accent | Feel |
|---|---|---|---|
| Oxblood (active, in `_brand.yml`) | `#6B1F2A` | brass `#B08D57` | warm, bibliographic |
| Bottle green (`colourways/bottle-green/`) | `#1F3A2E` | terracotta `#A6693B` | scholarly, collegiate |
| Ink navy (`colourways/ink-navy/`) | `#16273D` | amber `#B8863B` | stays in the university's blue family, but much darker/warmer |

## Previewing a colourway

Quickest way: temporarily point the site at one of the alternatives, preview,
then revert.

1. In `_quarto.yml`, change:

   ```yaml
   brand: _brand/_brand.yml
   ```

   to:

   ```yaml
   brand: _brand/colourways/bottle-green/_brand.yml
   ```

   (or `ink-navy`).

2. `quarto preview` and click around — the navbar, links, and any page using
   brand colours will update.

3. When done, change the line back to `_brand/_brand.yml` (don't commit the
   swap).

To make a colourway the new default permanently: replace the contents of
`_brand.yml`, `favicon.svg`, `favicon.png`, `logo-wordmark-light.svg`, and
`logo-wordmark-dark.svg` in this folder with the chosen colourway's files,
then do the same in the canonical `personal/writing/_brand/` folder so the
two stay in sync.
