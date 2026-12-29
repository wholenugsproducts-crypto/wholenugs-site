# wholenugs.co

Static site for Whole Nugs Products. Cloudflare Pages deploys this repository automatically on every push to `main`.

- No build step. The repository root is the site.
- `catalog.json` lists the strains shown on the homepage.
- `labs/reports.json` lists the lab reports: `[{"strain":"Blue Dream","batch":"BD-1201","file":"/labs/coa/blue-dream-BD-1201.pdf"}]`
