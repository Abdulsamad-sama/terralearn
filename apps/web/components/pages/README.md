# Website pages (Figma design, Dec 2026)

Each page of the new design has its own folder here, so it is easy to find.

| Folder | What's inside |
|---|---|
| `home/` | The homepage, one file per section (see below). Edited in /admin → **Home**. |
| `schools/` | The Schools & Organisations page at /partners. Edited in /admin → **Schools & Organisations**; `schools-content.ts` holds the wording from the approved Word doc. Shown by `app/(public)/partners/page.tsx`. |
| `faqs/` | The FAQs page at /faqs. Edited in /admin → **FAQs page** (not the FAQs list, which feeds the homepage's FAQ section); `faqs-content.ts` holds the wording from the approved FAQ doc. Shown by `app/(public)/faqs/page.tsx`. |
| `pricing/` | The Pricing page at /pricing ("free, for now", what's included, 25% reward and email box). Edited in /admin → **Pricing page**; `pricing-content.ts` holds the approved wording. Emails go to /admin → **Waitlist**, marked "pricing". Shown by `app/(public)/pricing/page.tsx`; the older version is in `app/(public)/_backup/`. |
| `book-a-demo/` | Book a Demo at /book-a-demo: a title, a line and a short form. Edited in /admin → **Book a Demo page**, including the WhatsApp number (clear it to hide the button). Messages go to /admin → **Inquiries**. Shown by `app/(public)/book-a-demo/page.tsx`. |
| `partner-with-us/` | Partner with Us at /partner-with-us, built the same way, with its own WhatsApp number. The footer's "General inquiries" opens it too. Edited in /admin → **Partner with Us page**. Shown by `app/(public)/partner-with-us/page.tsx`. |
| `enquiry-form/` | The short page (title, one line, form) both of those use. Each page folder holds its own wording. |
| `library/` | The Learning Library at /explore (one box per subject, search, Subject and Class filters) and each subject's page of episodes at /categories/<slug>. Words: /admin → **Learning Library page** (`library-content.ts` holds the approved wording). Subjects: /admin → **Categories** (name, line, classes, icon, colour, picture, order, show/hide). Episodes: /admin → **Videos** (choose the subject and classes). A subject with no published videos shows "Coming soon". Shown by `app/(public)/explore/page.tsx` and `app/(public)/categories/[slug]/page.tsx`; the older versions are in `app/(public)/_backup/`. |
| `about/` | The About Us page. The words are edited in /admin → **About Us**; `about-content.ts` holds the approved wording it starts with. Sections are in `about-page.tsx`. Shown at /about by `app/(public)/about/page.tsx`. |
| `site-wide/` | Pieces used on every page: the header, the footer, the button styles and `text-style.ts` (the Font / Size / Colour choices offered in /admin). |

## Homepage (`home/`)

| File | Section on the page |
|---|---|
| `home-content.ts` | The shape of the homepage content and the designed wording it starts with. **Edit the words in /admin → Home**, not here. |
| `hero-section.tsx` | 1. Hero: headline (with the green leaf as the “o” of one word), buttons, illustration, SDG Series card |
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
- Every homepage word, link, picture and heading style: **Home** (globals/home-page.ts).
  Pictures left empty there keep the designed ones in public/pages/home/.
- Every word, point, picture and button on /partners: **Schools & Organisations**.
  (The older Pages → "partners" entry was deleted on 2026-12-18.)
  Its text boxes have a toolbar: select words, then make them bold, italic,
  underlined, struck through, or change their colour, font or size
  (`components/payload/fields/styled-text.ts`, drawn by `site-wide/styled-text.tsx`).
- Every title, group, question and answer on /faqs: **FAQs page**. Answers
  also have a link button (🔗): a page on this site (/privacy), an https://
  address or mailto:. Unsafe links are refused on save and dropped on the
  website (`safeHref` in `site-wide/styled-text-data.ts`).
- Every word, tick and button on /pricing: **Pricing page**.
- The Learning Library: its words in **Learning Library page**; each subject in
  **Categories**; each episode in **Videos** (its Subject and Classes).
- Heading "Style" rows (Home and Schools & Organisations): font, size, weight,
  colour, alignment, italic and underline for the whole heading.

The older **Home** screen (CMS sections) is hidden in /admin; its data is
kept in the database. The older homepage code is kept as a backup: see
`app/(public)/_backup/README.md`.

## Fonts

- Cabinet Grotesk (700, 800): homepage headline, moving words and section
  heading. From Fontshare (ITF Free Font License), served from
  `app/fonts/`. Replaced Bricolage Grotesque on 2026-12-18.
- Sora ExtraBold: inner-page titles (About Us).
- Nunito: everything rounded (buttons, cards, body text).
- Extra fonts editors can pick in the CMS are listed in
  `site-wide/font-choices.ts` and loaded in `app/fonts/site-fonts.ts` with
  `preload: false`: a visitor downloads one only on a page that uses it.
  To add a font, add it in both files and to the `tl-font-*` and `font-*`
  lists in `app/globals.css`, then make a migration (the choices are stored
  as database enums).

## Backups

Nothing was deleted. The previous homepage is in
`app/(public)/_backup/homepage-before-figma-design-2026-12-18/`, and the
previous header and footer are still in `components/Header.tsx` and
`components/Footer.tsx`.
