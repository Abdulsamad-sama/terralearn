# Backups of earlier public pages

Folders that start with `_` are ignored by Next.js routing, so nothing in
here is shown on the website. They are kept only so an earlier version can
be brought back.

| Folder | What it is | How to restore |
|---|---|---|
| `partners-before-schools-design-2026-12-18/` | The /partners page as it was before the Schools & Organisations design: it drew its sections from the **partners** entry in **/admin → Pages** (that entry is still there). | Copy its `page.tsx` back over `app/(public)/partners/page.tsx`. |
| `homepage-before-figma-design-2026-12-18/` | The homepage as it was before the Figma design: it drew every section from **/admin → Home**. | Copy its `page.tsx` back over `app/(public)/page.tsx`. |
| `pricing-before-free-for-now-design-2026-12-19/` | The /pricing page as it was before the "free, for now" design: a two-card layout (free SDG videos, paid courses coming soon), or the sections of a **pricing** entry in **/admin → Pages** if one was published. The live site never showed it (the proxy sent /pricing to a 404). | Copy its `page.tsx` back over `app/(public)/pricing/page.tsx`. |
| `explore-before-library-design-2026-12-21/` | The Learning Library (/explore) and each category's page (/categories/<slug>) as they were before the subjects design: Explore listed every video with category buttons and featured stories; a category page listed its videos in plain cards. | Copy `page.tsx` back over `app/(public)/explore/page.tsx`, and `categories-slug/page.tsx` back over `app/(public)/categories/[slug]/page.tsx`. |

The old site header and footer were not moved: they are still in
`components/Header.tsx` and `components/Footer.tsx`. To bring them back,
switch the two imports in `components/site/page-shell.tsx` back to them.
