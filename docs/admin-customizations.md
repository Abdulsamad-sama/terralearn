# Payload Admin Customizations

This document records TerraLearn admin UI customizations that rely on Payload's public extension points, so upgrades can be reviewed against the installed Payload version.

## Phase 6 admin shell

- Payload remains mounted at `/cms` until Phase 7. The admin header action links to `/cms/guide` and maps collection/global route prefixes to stable Guide anchors.
- The documented Payload `admin.components.Nav` slot renders one TerraLearn icon rail plus one contextual panel. The rail contains Dashboard, Content Manager, Media Library, and Settings icons; labels are not repeated in the rail. Content Manager and Settings keep their section panels open on desktop, while mobile uses a fixed icon bar and a horizontal, scrollable sub-navigation when either section is selected. Payload's built-in collapse/close toggles are hidden; the custom navigation has no close action.
- The Payload app header is hidden while the custom sidebar remains visible. Content Manager document create/edit views add a `Back to list` link before document controls; it resolves the active collection from the admin route and returns to that collection's list.
- The CMS uses Ubuntu typography, adds top spacing after hiding the app header, and positions the collection back link at the top-right of the viewport. The dashboard uses a plain personalized welcome and the subtitle "Welcome to your administration panel".
- Custom views render inside Payload's existing default template. They must not wrap their content in another `DefaultTemplate`; doing so duplicates both the header and navigation rail. Dashboard, Guide, and Invite views return only their view content inside `Gutter`.
- Collection and global links are limited to Payload's `visibleEntities` for the signed-in user. Content Manager divides permitted resources into collection types, audience resources, and single types; Settings shows only permitted Users, Roles, and Audit Logs. Media is a dedicated rail destination rather than a duplicate Content Manager item. The desktop content-panel search filters links, and counts reflect only visible resources.
- Payload collection list actions are right-aligned; primary create actions use the TerraLearn success-color token on desktop and mobile.
- `Users`, `Roles`, and `Audit Logs` are under the Settings group. User list actions add an Admin-only `Invite new user` route; the custom server view checks the system Admin role and calls the existing authenticated invite endpoint from its form. Users remain hidden from Editors by collection admin access.
- The dashboard is replaced via `admin.components.views.dashboard`; its metrics query with access control and omit resources the current role cannot read. Each count and the recent-activity panel fails independently and provides a retry link. Audit activity is queried only for the system Admin role.
- `/cms/guide` is a static custom root view with server-side authentication and system Admin authorization checks. Its stable anchors are included in the header help action.
- TerraLearn's existing full logo and submark PNGs are used through `graphics.Logo` and `graphics.Icon`. Payload page titles append `- TerraLearn CMS`, admin robots are noindex/nofollow, the favicon and apple touch icon use the existing TerraLearn public assets, and the admin is light-theme only.
- Collection lists use native search, filters, columns, and bulk controls; standard page size is 20 with 10/20/50/100 options. The video list includes `isShort` and native draft status. The Audit Logs list is searchable, newest first, and has no create, update, delete, or bulk mutation access.
- Payload CSS variables are themed in `app/(payload)/custom.scss`; custom dashboard, Guide, help, and invite screens use scoped classes and theme variables, with visible focus and reduced-motion handling.

### Phase 6 reference images reviewed

- Dashboard: `content manger- dashboard.png`, `content manger- dashboard  add widget.png`, and `mobileview Dashboard.png`.
- Content lists and editing: `content manger - faq.png`, `content manger - faq filter.png`, `content manger - logos.png`, `content manger- single type -blog with quick help.png`, `page.png`, and `media in list view.png`.
- Settings: `settings- admin panel.png`, `settings- admin panel -user.png`, `settings- admin panel - role.png`, and `settings admin panel - audit log.png`.
- Responsive navigation: `mobileview content manager.png` and `mobileview menu.png`.

### Phase 6 deviations and Payload limits

- The reference's unrelated external-plugin icons and branded Strapi assets are intentionally not reproduced; TerraLearn uses its own iconography and submark. The mobile submenu is a horizontal scroll region rather than a full-height drawer.
- Dashboard widgets remain disabled in favor of one permission-filtered dashboard view. Payload's dashboard widgets are documented as experimental and enable per-user layout editing; that customization is not in the V1 brief.
- The native user list's create action is augmented with the explicit invitation action; the standard Payload create route remains inaccessible. The native list/filter/table layout is retained.
- Payload's generated list views retain their native empty states, thumbnail cells, status indicators, and edit sidebars. No custom list or document view is used to imitate the reference screenshots.
- The screenshot-only features beyond V1 (external integrations in the rail, releases, add-widget configuration, SSO, provider/email-template management, advanced settings, and non-admin access roles) are not implemented.

### Needs my decision: screenshot-only features outside V1

- `content manger- dashboard  add widget.png` and `content manger - dashboard scrolled down 1.png` show dashboard widget configuration and additional product/analytics cards.
- `content-type builder for faq.png` and `content-type builder with quick step.png` show a visual schema/content-type builder.
- `setting email templates.png`, `settings- providers.png`, and `settings- advance settings.png` show email-template/provider management and advanced configuration.
- `setting feature(single signon).png` shows single sign-on; `settings user&permision roles.png` and `settings user&permision roles slug .png` show plugin-specific user/permission roles beyond TerraLearn's generated resource matrix.
- `settings- review workflow.png` shows a configurable review-workflow editor; TerraLearn currently uses the fixed draft/publish workflow.
- `settings- global settings overview.png` and the releases/mobile releases images show broader settings and release-management screens.

These are recorded for a later product decision and are not implemented in Phase 6.

## Page editor

- Pages and Home share `PageSectionsField`, a Payload `blocks` field with the fixed approved section catalog.
- Each block uses `admin.images.thumbnail` with a local SVG in `public/admin/blocks/` and its own group/label. Payload 3.90.2's built-in block selection drawer renders thumbnails and labels but does not expose a description field on selection cards. Section guidance is therefore attached to the first field in the block and appears after the block is added.
- `withPageSectionLabels` writes a per-row `blockName` from the block type and its heading/title. Payload's native block row actions provide reorder, duplicate, copy, and delete. Nested benefits use the Array field `RowLabel` extension and native collapse/reorder controls.
- Payload's native versions/drafts UI supplies status, Save Draft, Publish/Unpublish and Versions. No custom document-control replacement is used.
- Pages use Payload's `slugField()` helper for generated/locked slug editing. A custom UI field warns before saving a changed slug on a published page. There are no redirects; old URL cache is invalidated.
- Page and Home SEO groups use native sidebar fields, plus a search result preview and a P5 SEO-health sidebar UI field.
- Preview URL creation uses a signed, short-lived token (2-hour editing window, `PREVIEW_TOKEN_LIFETIME_SECONDS = 7200`) and Next.js draft mode. The preview page verifies the Payload session and active CMS role, is `noindex`, prevents nested admin/login redirects when framed by rendering friendly in-frame messages, provides shared presentation parity with `page-section-renderer`, and uses Payload live preview with exact `NEXT_PUBLIC_SERVER_URL` origin matching.
- The root admin `components.actions` slot adds the keyboard-focusable/hoverable Guide link. The action routes to the existing Guide section based on the current Payload route.

## Payload version limitations / alternatives

- The collection admin config in the installed Payload 3.90.2 types has no create-button label option. The native create button remains unchanged rather than replacing the list view.
- The native block drawer has no per-block description card property in Payload 3.90.2. Guidance appears in the block's first-field description instead of forking/replacing the drawer.
- Array add buttons are generated from Payload's field labels; there is no separate `Add entry` text override in the Array field config. The standard Payload add-row control is retained.
- The slug warning is an inline warning that appears before save when a published URL changes. It does not replace Payload's native save confirmation with a custom modal.

## Storage and theme

- Admin UI styles are scoped in `app/(payload)/custom.scss` and use Payload theme CSS variables. No Payload internals are copied or patched.
- Block thumbnails are repository-owned SVGs and do not reuse third-party branding.
