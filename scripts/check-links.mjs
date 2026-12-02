// Checks every internal link in the site's HTML files:
//   - relative files (style.css, logo.svg, photo.webp…) must exist
//   - "#anchor" links must point at an element id on the same page
// External links (https:, mailto:, tel:, data:) are skipped.
// Run: node scripts/check-links.mjs

import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";

const ROOT = process.cwd();
const SITE_BASE = "/my-portfolio/"; // GitHub Pages project path, used by 404.html

// Files that are expected but not uploaded yet. They produce a warning instead of a failure.
const ALLOW_MISSING = new Set(["resume.pdf"]);

const htmlFiles = readdirSync(ROOT).filter((f) => f.endsWith(".html"));
let errors = 0;
let warnings = 0;

for (const file of htmlFiles) {
  const html = readFileSync(join(ROOT, file), "utf8");
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  const refs = [...html.matchAll(/\s(?:href|src)="([^"]*)"/g)].map((m) => m[1]);

  for (const ref of refs) {
    if (!ref || /^(https?:|mailto:|tel:|data:|\/\/)/.test(ref)) continue;

    if (ref.startsWith("#")) {
      if (ref !== "#" && !ids.has(ref.slice(1))) {
        console.error(`✗ ${file}: anchor ${ref} has no matching id`);
        errors++;
      }
      continue;
    }

    let path = ref.split(/[?#]/)[0];
    if (path.startsWith(SITE_BASE)) path = path.slice(SITE_BASE.length);
    else if (path.startsWith("/")) path = path.slice(1);
    if (path === "" || path.endsWith("/")) path += "index.html";

    if (existsSync(join(ROOT, dirname(file), path))) continue;
    if (ALLOW_MISSING.has(path)) {
      console.warn(`! ${file}: ${ref} is not uploaded yet`);
      warnings++;
    } else {
      console.error(`✗ ${file}: ${ref} does not exist`);
      errors++;
    }
  }
}

console.log(`Checked ${htmlFiles.length} HTML files: ${errors} error(s), ${warnings} warning(s).`);
process.exit(errors ? 1 : 0);
