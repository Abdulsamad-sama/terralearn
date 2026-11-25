# Database Changes & Safe Production Migrations

This document defines the authoritative database migration protocol, schema guidelines, and maintenance procedures for TerraLearn.

---

## 1. Principles of Database Changes

1. **Only migrations change shared databases**: Direct schema modifications or dev-mode dynamic pushing are strictly prohibited in shared environments (staging, preview, production). All schema changes must be version-controlled, reviewed, and applied through Payload migrations.
2. **`push` stays `false`**: The Payload database adapter configuration (`payload.config.ts`) must always set `push: false`. Enabling dev-mode push writes unmanaged changes and records a dev marker (`batch = -1`) in `payload_migrations`, causing `@payloadcms/drizzle` to pause on an interactive data loss prompt during builds and skipping all custom data migrations.
3. **Pre-flight migration verification**: Use `pnpm migrate:check` to inspect migration status, confirm unapplied migrations, and ensure no dev markers exist before deploying.

---

## 2. Creating Migrations Locally

1. Update your collection, global, or block definitions in TypeScript (`payload.config.ts`, collections, globals).
2. Generate the migration using the Payload CLI:
   ```bash
   pnpm payload migrate:create <descriptive_migration_name>
   ```
3. **Commit both files**: Every migration generates two files under `migrations/`:
   - `migrations/<timestamp>_<name>.ts`: The executable TypeScript migration containing `up` and `down` logic.
   - `migrations/<timestamp>_<name>.json`: The schema snapshot required by Drizzle for incremental diffing.
   Both files MUST be committed together in git. Never commit a `.ts` migration without its accompanying `.json` snapshot.

---

## 3. Migration Workflow & Rehearsal Protocol

### Step 1: Rehearse on a Throwaway Neon Branch
Never run a new migration directly against the production database without rehearsal.
1. Create a point-in-time branch of the production database using the Neon Console or CLI:
   ```bash
   neon branches create --name test-migration-<ticket>
   ```
2. Run the migration against the throwaway branch:
   ```bash
   PAYLOAD_DATABASE_URL="<throwaway-branch-url>" pnpm payload migrate
   ```
3. Verify that:
   - All DDL statements succeed.
   - Any data backfill or transformation runs cleanly.
   - Public frontend pages and the Payload CMS admin panel operate without errors.
4. Delete the throwaway branch after testing.

### Step 2: Create a Backup Neon Branch First
Immediately before running migrations in production, create a backup Neon branch of production. Neon provides instant copy-on-write branching, giving you a zero-downtime point-in-time recovery target if rollback is required.

### Step 3: Migrate Before New Code Serves Traffic
Production deployments automatically run migrations before new application code is built and served:
- In Vercel, the `"vercel-build"` script executes:
  ```bash
  if [ "$VERCEL_ENV" = "production" ]; then NODE_OPTIONS="--conditions=react-server --dns-result-order=ipv4first" payload migrate; fi && pnpm build
  ```
- This ensures schema updates and required columns exist before the new Next.js build runs and before user traffic reaches the deployment.
- Preview and development deployments do not run automated production migrations.

---

## 4. Schema Design Rules for Zero Downtime

### Add Before Remove (Expand then Contract)
Breaking schema changes must be broken into separate releases:
1. **Expand**: Add new columns as nullable or with safe database defaults. Deploy code that begins writing to both old and new structures while continuing to read safely.
2. **Backfill**: Backfill existing rows with data in a migration or maintenance script.
3. **Contract**: In a subsequent deployment after all traffic uses the new schema, remove or rename the deprecated columns.

### Data Fixes Belong Inside the Migration
Schema changes and structural data migrations must not be decoupled. If a schema change alters how records are read:
- **Example (Drafts enablement)**: When enabling `versions.drafts` on a collection or global, the migration creates version tables (e.g. `_pages_v`). The same migration MUST insert an initial version row for every existing document in the main table so that the Payload admin list (`draft: true`) displays them immediately.

### PostgreSQL Enum Limitation in Transactions
PostgreSQL does not allow a newly added enum value (added via `ALTER TYPE ... ADD VALUE 'new_val'`) to be referenced or assigned in the same transaction that created it.
- **Rule**: If adding a new value to a PostgreSQL enum type, do not update table rows to use that new value in the same migration transaction. Split the change into two migrations, or commit the enum addition prior to assigning it.

---

## 5. Post-Deployment Checks

After any production deployment involving migrations:
1. **Inspect Vercel Logs**: Review the build step output to confirm `payload migrate` reported success and completed within expected execution times.
2. **Verify CMS Admin Lists**: Log in to `/admin` and verify collection list pages (e.g., Pages, Videos, Categories) and Globals (e.g., Home) render properly with existing documents visible.
3. **Verify Migration State**: Run the migration state checker against the production database:
   ```bash
   PAYLOAD_DATABASE_URL="<production-url>" pnpm migrate:check
   ```
   Ensure:
   - `Dev-mode marker check`: PASSED (0 rows with `batch = -1`).
   - `Pending Migrations`: 0.

---

## 6. Backfill Missing Draft Versions (`backfill:versions`)

### When to Run It
In Payload CMS, collections and globals with `versions.drafts: true` (such as `pages` and `home`) query the latest row from their versions table (`_<collection>_v`, e.g. `_pages_v` or `_home_v`) when viewed in the admin list view (`draft: true`).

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
