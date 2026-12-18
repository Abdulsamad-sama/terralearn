# Patches to installed packages

pnpm applies these on every install (see `patchedDependencies` in
`pnpm-workspace.yaml`), including on Vercel.

## `@payloadcms__richtext-lexical@3.90.2.patch`

**Problem:** while an /admin screen loads, every field is read-only for about
half a second. A text editor (Lexical) created in that moment stayed
read-only: no toolbar, no typing, until you switched tabs and back. It shows
on screens whose first tab has a text editor, such as
/admin → Schools & Organisations.

**Fix:** one line in `LexicalProvider` (and the same line in its browser
bundle, `Field-YZR46UCY.js`): the editor's set-up is rebuilt when read-only
changes, so it becomes editable as soon as loading finishes.

**When upgrading Payload:** check whether the new version fixed this (in
`dist/lexical/LexicalProvider.js`, `readOnly` is in the `useMemo`
dependencies). If it did, delete the patch and its `patchedDependencies`
entry. If not, re-create it with `pnpm patch @payloadcms/richtext-lexical`.
