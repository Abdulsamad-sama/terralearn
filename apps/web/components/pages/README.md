# Website pages (Figma design, Dec 2026)

Each page of the new design has its own folder here, so it is easy to find.

| Folder | What's inside |
|---|---|
| `home/` | The homepage, one file per section (see below). |
| `about/` | The About Us page. The words are edited in /admin → **About Us**; `about-content.ts` holds the approved wording it starts with. Sections are in `about-page.tsx`. Shown at /about by `app/(public)/about/page.tsx`. |
| `site-wide/` | Pieces used on every page: the header, the footer and the button styles. |

## Homepage (`home/`)

| File | Section on the page |
|---|---|
| `home-content.ts` | **All the homepage words, links and image paths, in one place.** Change copy here. |
| `hero-section.tsx` | 1. Hero: headline, buttons, illustration, SDG Series card |
| `word-ticker.tsx` | 2. Moving word strip (Watch · Explore · Apply …) |
| `what-we-offer-section.tsx` | 3. What we offer: three features |
| `faq-section.tsx` | 4. FAQs (questions come from /admin → FAQs tagged "General") |
| `closer-section.tsx` | 5. "Ready to take learning beyond the classroom?" |
| `home-page.tsx` | Puts the sections together in order |
| `home-illustration.tsx` | Shows an image, or a labelled placeholder until it's added |

The route that shows it is `app/(public)/page.tsx`.

## What comes from the CMS (/admin)

- Header menu links and the header button: **Navigation**
- Footer tagline, link columns, legal links, copyright: **Footer**
- Footer "Follow" column: social links in **Site Settings**
- Homepage FAQs: **FAQs** tagged *General*, in sort order
- Every word, link and the picture on /about: **About Us** (next to Home).
  The S T E A M tiles are part of the design and are not edited there.
  (The older Pages → "about" entry was deleted on 2026-12-18.)
- Menu, footer and About Us button links: each has a "Choose a page" list
  (designed pages plus every entry in Pages). Save refuses an on-site link
  to a page that does not exist. See `lib/site-links.ts`.

The homepage no longer reads the **Home** sections in /admin. That older
homepage is kept as a backup: see `app/(public)/_backup/README.md`.

## Backups

Nothing was deleted. The previous homepage is in
`app/(public)/_backup/homepage-before-figma-design-2026-12-18/`, and the
previous header and footer are still in `components/Header.tsx` and
`components/Footer.tsx`.
