-- The site brand sets headings in Newsreader, which Typst can't find. page.typ
-- sets PDF headings in Libertinus Serif anyway, so skip the brand's heading
-- style here to avoid an "unknown font family" warning for every PDF.
-- If a Quarto upgrade changes how this works, the harmless warning comes back.
local brand = quarto.brand
if brand and brand.get_typography then
  local original = brand.get_typography
  brand.get_typography = function(mode, name)
    if name == "headings" then return nil end
    return original(mode, name)
  end
end
