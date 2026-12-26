// Compares publication details in the CV data (cv/*_bib.json) with the site's
// publication pages and archived.yml, and lists the differences. It changes
// nothing. Run from the repository root: quarto run scripts/check-cv.ts
import { parse } from "stdlib/yaml";

// deno-lint-ignore no-explicit-any
type Item = Record<string, any>;

const norm = (s: unknown) =>
  String(s ?? "").toLowerCase().normalize("NFKD").replace(/<[^>]+>/g, "")
    .replace(/&/g, "and").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const doi = (s: unknown) =>
  String(s ?? "").toLowerCase().replace(/^https?:\/\/(dx\.)?doi\.org\//, "").trim();
const year = (d: unknown): string => {
  if (d instanceof Date) return String(d.getUTCFullYear());
  if (d && typeof d === "object") {
    // deno-lint-ignore no-explicit-any
    return String((d as any)["date-parts"]?.[0]?.[0] ?? "");
  }
  return String(d ?? "").match(/\d{4}/)?.[0] ?? "";
};
// "CC BY-NC 4.0" and "Attribution-NonCommercial 4.0 International" are the same
const licence = (l: unknown) => {
  const t = norm(l);
  if (!/\b(cc|creative commons|attribution)\b/.test(t)) return t;
  return "cc by" + (/\b(nc|noncommercial)\b/.test(t) ? "-nc" : "") +
    (/\b(nd|noderivatives)\b/.test(t) ? "-nd" : "") +
    (/\b(sa|sharealike)\b/.test(t) ? "-sa" : "") + " " + (t.match(/\b[1-4] 0\b/)?.[0] ?? "");
};
const surnames = (list: unknown) =>
  (Array.isArray(list) ? list : []).map((a: Item) => norm(a.family ?? a.literal))
    .join(", ");

// The site
const site: { file: string; keys: string[]; title: string; item: Item }[] = [];
for (const entry of Deno.readDirSync("publications")) {
  if (!entry.name.endsWith(".qmd") || entry.name.startsWith(".")) continue;
  const text = Deno.readTextFileSync(`publications/${entry.name}`);
  const page = parse(text.split(/^---\s*$/m)[1]) as Item;
  const c: Item = typeof page.citation === "object" ? page.citation ?? {} : {};
  const title = c.title ?? [page.title, page.subtitle].filter(Boolean).join(": ");
  site.push({
    file: entry.name,
    keys: [entry.name.replace(".qmd", ""), c.id, c["citation-key"]].filter(Boolean),
    title,
    item: {
      doi: c.DOI ?? c.doi ?? page.doi,
      year: c.issued ?? page.date,
      author: c.author,
      licence: c.license ?? page.license,
      licenceShown: page.license,
    },
  });
}
for (const a of parse(Deno.readTextFileSync("publications/archived.yml")) as Item[]) {
  site.push({
    file: "archived.yml",
    keys: [a.id],
    title: [a.title, a.subtitle].filter(Boolean).join(": "),
    item: { doi: a.doi ?? a.DOI, year: a.date },
  });
}

// The CV
let problems = 0;
const report = (where: string, message: string) => {
  problems++;
  console.log(`${where}: ${message}`);
};
const matched = new Set<string>();
for (const entry of [...Deno.readDirSync("cv")].sort((a, b) => a.name < b.name ? -1 : 1)) {
  if (!entry.name.endsWith("_bib.json")) continue;
  for (const cv of JSON.parse(Deno.readTextFileSync(`cv/${entry.name}`)) as Item[]) {
    const where = `${cv.id} (${entry.name})`;
    const page = site.find((s) => s.keys.includes(cv.id)) ??
      site.find((s) => doi(cv.DOI) && doi(cv.DOI) === doi(s.item.doi)) ??
      site.find((s) => norm(s.title) === norm(cv.title) && year(s.item.year) === year(cv.issued));
    if (!page) {
      report(where, "no page on the site");
      continue;
    }
    matched.add(page.file + page.keys[0]);
    const s = page.item;
    if (norm(cv.title) !== norm(page.title)) {
      report(where, `title differs\n    CV:   ${cv.title}\n    site: ${String(page.title).trim()}`);
    }
    if (doi(cv.DOI) !== doi(s.doi)) {
      report(where, `DOI differs: CV ${cv.DOI ?? "none"}, site ${s.doi ?? "none"}`);
    }
    if (year(cv.issued) !== year(s.year)) {
      report(where, `year differs: CV ${year(cv.issued) || "none"}, site ${year(s.year) || "none"}`);
    }
    if (s.author && surnames(cv.author) !== surnames(s.author)) {
      report(where, `authors differ: CV ${surnames(cv.author)}; site ${surnames(s.author)}`);
    }
    if (cv.license && s.licence && licence(cv.license) !== licence(s.licence)) {
      report(where, `licence differs: CV ${cv.license}, site ${s.licence}`);
    }
  }
}
for (const s of site) {
  if (s.item.licence && s.item.licenceShown && licence(s.item.licence) !== licence(s.item.licenceShown)) {
    report(s.keys[0], `licence on the page (${s.item.licenceShown}) differs from its citation (${String(s.item.licence).trim()})`);
  }
}
const missing = site.filter((s) => !matched.has(s.file + s.keys[0])).map((s) => s.keys[0]);
if (missing.length) {
  console.log(`\nOn the site but not in the CV (may be deliberate):\n    ${missing.sort().join("\n    ")}`);
}
console.log(problems ? `\n${problems} other things to look at.` : "\nNo other differences found.");
