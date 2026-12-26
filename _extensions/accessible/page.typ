// Undo the site brand (colours, fonts, logo) for PDF output: Quarto applies
// the project brand to Typst even when the format sets brand: false.
// Built from the Quarto 1.11.9 partials; check against a new Quarto version's
// share/formats/typst/pandoc/quarto/ if Typst output breaks after an upgrade.
#set page(fill: none, background: none)
#set text(fill: black)
#set table.hline(stroke: black)
#set line(stroke: black)
#show heading: set text(font: "Libertinus Serif", weight: "bold")
#show link: set text(fill: black)
#show underline: it => it.body

#set page(
  paper: $if(papersize)$"$papersize$"$else$"us-letter"$endif$,
$if(margin-geometry)$
  // Margins handled by marginalia.setup below
$elseif(margin)$
  margin: ($for(margin/pairs)$$margin.key$: $margin.value$,$endfor$),
$else$
  margin: (x: 1.25in, y: 1.25in),
$endif$
  numbering: $if(page-numbering)$"$page-numbering$"$else$none$endif$,
  columns: $if(columns)$$columns$$else$1$endif$,
)
$if(margin-geometry)$
// Configure marginalia page geometry (functions defined in definitions.typ)
#show: marginalia.setup.with(
  inner: (
    far: $margin-geometry.inner.far$,
    width: $margin-geometry.inner.width$,
    sep: $margin-geometry.inner.separation$,
  ),
  outer: (
    far: $margin-geometry.outer.far$,
    width: $margin-geometry.outer.width$,
    sep: $margin-geometry.outer.separation$,
  ),
  top: $if(margin.top)$$margin.top$$else$1.25in$endif$,
  bottom: $if(margin.bottom)$$margin.bottom$$else$1.25in$endif$,
  book: false,
  clearance: $margin-geometry.clearance$,
)
$endif$
