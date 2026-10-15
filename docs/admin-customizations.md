# Payload Admin Customizations

This document records page-management UI customizations that rely on Payload's public extension points, so upgrades can be reviewed against the installed Payload version.

## Page editor

- Pages and Home share `PageSectionsField`, a Payload `blocks` field with the fixed approved section catalog.
- Each block uses `admin.images.thumbnail` with a local SVG in `public/admin/blocks/` and its own group/label. Payload 3.90.2's built-in block selection drawer renders thumbnails and labels but does not expose a description field on selection cards. Section guidance is therefore attached to the first field in the block and appears after the block is added.
- `withPageSectionLabels` writes a per-row `blockName` from the block type and its heading/title. Payload's native block row actions provide reorder, duplicate, copy, and delete. Nested benefits use the Array field `RowLabel` extension and native collapse/reorder controls.
- Payload's native versions/drafts UI supplies status, Save Draft, Publish/Unpublish and Versions. No custom document-control replacement is used.
- Pages use Payload's `slugField()` helper for generated/locked slug editing. A custom UI field warns before saving a changed slug on a published page. There are no redirects; old URL cache is invalidated.
- Page and Home SEO groups use native sidebar fields, plus a search result preview and a P5 SEO-health sidebar UI field.
- Preview URL creation uses a signed, short-lived token and Next.js draft mode. The preview page verifies the Payload session and active CMS role, is `noindex`, and uses Payload live preview.
- The root admin `components.actions` slot adds the keyboard-focusable/hoverable Guide link. The action routes to the existing Guide section based on the current Payload route.

## Payload version limitations / alternatives

- The collection admin config in the installed Payload 3.90.2 types has no create-button label option. The native create button remains unchanged rather than replacing the list view.
- The native block drawer has no per-block description card property in Payload 3.90.2. Guidance appears in the block's first-field description instead of forking/replacing the drawer.
- Array add buttons are generated from Payload's field labels; there is no separate `Add entry` text override in the Array field config. The standard Payload add-row control is retained.
- The slug warning is an inline warning that appears before save when a published URL changes. It does not replace Payload's native save confirmation with a custom modal.

## Storage and theme

- Admin UI styles are scoped in `app/(payload)/custom.scss` and use Payload theme CSS variables. No Payload internals are copied or patched.
- Block thumbnails are repository-owned SVGs and do not reuse third-party branding.
