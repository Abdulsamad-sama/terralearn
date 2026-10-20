#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────────
# copy-cms-to-prod.sh
# Copies all CMS content from the LOCAL Neon branch to PRODUCTION.
#
# Usage:
#   chmod +x scripts/copy-cms-to-prod.sh
#   ./scripts/copy-cms-to-prod.sh
#
# Requirements:
#   - pg_dump / psql installed  (brew install postgresql or apt install postgresql-client)
#   - Both DATABASE URLs available in your .env.local
# ─────────────────────────────────────────────────────────────────────────────
set -euo pipefail

# ── Load env ─────────────────────────────────────────────────────────────────
ENV_FILE="$(cd "$(dirname "$0")/.." && pwd)/.env.local"
if [[ ! -f "$ENV_FILE" ]]; then
  echo "❌  .env.local not found at $ENV_FILE" >&2
  exit 1
fi

source <(grep -E '^(PAYLOAD_DATABASE_URL|DATABASE_URL)=' "$ENV_FILE" | sed 's/^/export /')

LOCAL_URL="${PAYLOAD_DATABASE_URL:?PAYLOAD_DATABASE_URL not set in .env.local}"

# Normalise SSL params: pg_dump needs sslrootcert=system (uses OS trusted roots)
# instead of verify-full which requires ~/.postgresql/root.crt
function normalise_url() {
  local url="$1"
  # Strip any existing sslmode, sslrootcert, channel_binding, pgbouncer params
  url=$(echo "$url" | sed \
    -e 's/[?&]sslmode=[^&]*//g' \
    -e 's/[?&]sslrootcert=[^&]*//g' \
    -e 's/[?&]channel_binding=[^&]*//g' \
    -e 's/[?&]pgbouncer=[^&]*//g' \
    -e 's/[?&]connect_timeout=[^&]*//g')
  # Re-attach needed SSL params.
  # sslrootcert=system uses the OS CA bundle and REQUIRES verify-full (not just require).
  if [[ "$url" == *"?"* ]]; then
    url="${url}&sslmode=verify-full&sslrootcert=system"
  else
    url="${url}?sslmode=verify-full&sslrootcert=system"
  fi
  echo "$url"
}

# ── Prompt for production URL ─────────────────────────────────────────────────
echo ""
echo "╔══════════════════════════════════════════════════════════════╗"
echo "║          TerraLearn CMS  →  Production Data Copy            ║"
echo "╚══════════════════════════════════════════════════════════════╝"
echo ""
echo "Source (local branch): ${LOCAL_URL:0:60}…"
echo ""
echo "Paste your PRODUCTION Payload database URL (from Vercel env vars):"
read -r PROD_URL

if [[ -z "$PROD_URL" ]]; then
  echo "❌  No production URL entered. Aborting." >&2
  exit 1
fi

# ── Tables to copy ────────────────────────────────────────────────────────────
# These are all the CMS-managed content tables.
# Users are intentionally excluded (different accounts per environment).
# Audit logs are excluded (environment-specific history).
CMS_TABLES=(
  # Pages & structured content
  "pages"
  "pages_blocks_hero"
  "pages_blocks_rich_text"
  "pages_blocks_text_media"
  "pages_blocks_featured_video"
  "pages_blocks_video_row"
  "pages_blocks_announcements"
  "pages_blocks_programs"
  "pages_blocks_faq"
  "pages_blocks_testimonials"
  "pages_blocks_logo_strip"
  "pages_blocks_schools_partners"
  "pages_blocks_newsletter_cta"
  "pages_blocks_contact_form"
  "pages_blocks_coming_soon"
  "pages_blocks_cta_banner"
  "pages_rels"

  # Globals
  "home"
  "home_blocks_hero"
  "home_blocks_rich_text"
  "home_blocks_text_media"
  "home_blocks_featured_video"
  "home_blocks_video_row"
  "home_blocks_announcements"
  "home_blocks_programs"
  "home_blocks_faq"
  "home_blocks_testimonials"
  "home_blocks_logo_strip"
  "home_blocks_schools_partners"
  "home_blocks_newsletter_cta"
  "home_blocks_contact_form"
  "home_blocks_coming_soon"
  "home_blocks_cta_banner"
  "home_rels"

  "site_settings"

  # Collections
  "videos"
  "media"
  "categories"
  "logos"
  "faq"
  "testimonials"
  "roles"
  "roles_permissions"
)

DUMP_FILE="/tmp/terralearn-cms-dump-$(date +%Y%m%d-%H%M%S).sql"
PG_LOCAL_URL=$(normalise_url "$LOCAL_URL")
PG_PROD_URL=$(normalise_url "$PROD_URL")

echo ""
echo "⏳  Dumping ${#CMS_TABLES[@]} table groups from local branch…"

# Build --table flags
TABLE_FLAGS=()
for t in "${CMS_TABLES[@]}"; do
  TABLE_FLAGS+=("--table=${t}*")
done

pg_dump \
  --no-owner \
  --no-privileges \
  --data-only \
  --column-inserts \
  --on-conflict-do-nothing \
  "${TABLE_FLAGS[@]}" \
  "$PG_LOCAL_URL" \
  -f "$DUMP_FILE" 2>/dev/null || {
    # Fall back: dump all tables with data only (pg_dump will skip missing ones)
    echo "⚠️   Selective dump failed — falling back to full data dump"
    pg_dump \
      --no-owner \
      --no-privileges \
      --data-only \
      --column-inserts \
      --on-conflict-do-nothing \
      --exclude-table="users" \
      --exclude-table="audit_logs" \
      --exclude-table="payload_migrations" \
      --exclude-table="payload_preferences" \
      "$PG_LOCAL_URL" \
      -f "$DUMP_FILE"
  }

echo "✅  Dump written to $DUMP_FILE ($(du -sh "$DUMP_FILE" | cut -f1))"

echo ""
echo "⚠️  WARNING: This will INSERT CMS data into PRODUCTION."
echo "   Existing production rows with the same IDs will be SKIPPED (ON CONFLICT DO NOTHING)."
echo ""
echo "Type 'yes' to continue, anything else to abort:"
read -r CONFIRM
if [[ "$CONFIRM" != "yes" ]]; then
  echo "Aborted. Dump file preserved at $DUMP_FILE"
  exit 0
fi

echo ""
echo "⏳  Restoring to production…"
psql "$PG_PROD_URL" -f "$DUMP_FILE" -v ON_ERROR_STOP=0 2>&1 | grep -E "ERROR|WARNING|^psql:" || true

echo ""
echo "✅  Done! Check production CMS to verify your content."
echo "   Dump preserved at: $DUMP_FILE"
