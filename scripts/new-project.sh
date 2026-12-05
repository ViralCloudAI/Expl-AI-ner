#!/usr/bin/env bash
# Start a studio project: projects/<slug>/ with status.md and empty stage files.
#   bash scripts/new-project.sh <slug> [brand]      (brand defaults to make-believe-media)
set -euo pipefail
SLUG="${1:?usage: new-project.sh <slug> [brand]}"; BRAND="${2:-make-believe-media}"
[[ "$SLUG" =~ ^[a-z0-9][a-z0-9-]*$ ]] || { echo "slug must be kebab-case: $SLUG" >&2; exit 1; }
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; D="$ROOT/projects/$SLUG"
[ -f "$ROOT/brands/$BRAND.md" ] || { echo "no brand file brands/$BRAND.md (copy brands/_template.md)" >&2; exit 1; }
if [ -e "$D" ]; then echo "projects/$SLUG already exists"; exit 0; fi
mkdir -p "$D"
cat > "$D/status.md" <<EOT
# $SLUG
Brand: $BRAND · Started: $(date +%Y-%m-%d)

| Stage | Status | Date | Decision / note |
|---|---|---|---|
| 1 Brief | todo | | |
| 2 Ideas / scout / remix | todo | | |
| 3 Hooks | todo | | |
| 4 Script | todo | | |
| 5 Comedy | todo / n.a. | | |
| 6 Un-slop lint | todo | | |
| 7 Produce | todo | | |
| 8 Review | todo | | |
| 9 Publish | todo | | |

## Next step
Write brief.md (brief skill).

## Open questions
EOT
echo "created projects/$SLUG (brand: $BRAND). Next: brief skill -> projects/$SLUG/brief.md"
