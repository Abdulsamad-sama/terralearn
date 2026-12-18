# Backups of earlier public pages

Folders that start with `_` are ignored by Next.js routing, so nothing in
here is shown on the website. They are kept only so an earlier version can
be brought back.

| Folder | What it is | How to restore |
|---|---|---|
| `homepage-before-figma-design-2026-12-18/` | The homepage as it was before the Figma design: it drew every section from **/admin → Home**. | Copy its `page.tsx` back over `app/(public)/page.tsx`. |

The old site header and footer were not moved: they are still in
`components/Header.tsx` and `components/Footer.tsx`. To bring them back,
switch the two imports in `components/site/page-shell.tsx` back to them.
