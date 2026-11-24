# Database Changes & Maintenance Operations

This document describes database maintenance procedures, migrations, and operational backfill scripts for TerraLearn.

---

## Backfill Missing Draft Versions (`backfill:versions`)

### When to Run It
In Payload CMS, collections and globals with `versions.drafts: true` (or `{ drafts: { ... } }`, such as `pages` and `home`) query the latest row from their versions table (`_<collection>_v`, e.g. `_pages_v` or `_home_v`) when viewed in the admin list view (`draft: true`).

Documents that exist only in the main table—such as rows seeded before drafts were enabled, imported via raw SQL, or restored from database backups/copies—are returned by public frontend queries (`draft: false`), but do not appear in the Payload admin lists because they lack a corresponding row in the versions table.

The `pnpm backfill:versions` script pages through all documents in every collection and global configured with `versions.drafts`. For any document or global where no version exists (`countVersions` or `countGlobalVersions` is 0), it creates an initial version row using the document's own data, `_status` ("published" if none), `createdAt`, and `updatedAt`.

### Safety Guidelines

> [!IMPORTANT]
> **Always take a backup Neon branch first!**
> Before executing writes against any remote environment or production database, create a backup Neon branch in the Neon Console or via the Neon CLI (`neon branches create`).

> [!TIP]
> **Always run with `--dry-run` first!**
> Preview the changes before writing anything to the database. The `--dry-run` flag inspects all documents and globals, prints what would be created, and outputs a summary table without performing any database writes.

### Exact Command Shape
To target a specific environment (e.g. preview, staging, or production Neon branch), pass the database URL as an environment variable for that one command only:

#### 1. Dry Run (Preview Only)
```bash
PAYLOAD_DATABASE_URL="<url>" pnpm backfill:versions --dry-run
```

#### 2. Live Backfill
Once the dry-run output is verified, execute the live backfill:
```bash
PAYLOAD_DATABASE_URL="<url>" pnpm backfill:versions
```

### Idempotency & Guarantees
- **Idempotent**: Safe to run repeatedly. Running it a second time creates nothing (`versions created: 0`) and skips all documents that already have version rows.
- **Never Modifies Documents**: Main document tables are never altered.
- **Bypasses Hooks**: Uses database-level adapter calls (`payload.db.createVersion` and `payload.db.createGlobalVersion`) directly, preventing document lifecycle hooks or audit logs from firing.
- **Manual Execution Only**: The script is never invoked automatically at application startup or during build.

