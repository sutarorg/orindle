#!/usr/bin/env bash
# Applied migrations are immutable: relative to the base commit, files may only be added,
# and a new file must sort after every existing one.
set -euo pipefail
base="${1:?usage: check-migrations.sh <base-commit>}"
changed=$(git diff --name-status --no-renames "$base" -- supabase/migrations | grep -v '^A' || true)
if [ -n "$changed" ]; then echo "Existing migrations were modified or removed:"; echo "$changed"; exit 1; fi
last=$(git ls-tree --name-only "$base" supabase/migrations/ | sort | tail -1)
for file in $(git diff --name-only --diff-filter=A "$base" -- supabase/migrations); do
  if [[ -n "$last" && "$file" < "$last" ]]; then echo "$file sorts before the latest applied migration $last"; exit 1; fi
done
echo "Migrations are append-only relative to $base."
