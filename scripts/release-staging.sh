#!/usr/bin/env bash
# Only for the original staging installation. No database or Vercel secrets in CI.
set -euo pipefail

repo=viktar-mar/login
project=yejedufmnagayeyrnlnu
cli="$PWD/node_modules/.bin/supabase"
sha=$(git rev-parse HEAD)
tree=$(git rev-parse "$sha:supabase/migrations")

fail() { echo "$*" >&2; exit 1; }
require_main() {
  [[ "$(gh api "repos/$repo/git/ref/heads/main" --jq .object.sha)" == "$sha" ]] ||
    fail "A different commit is now on main. Stop this release."
}

[[ "$(git branch --show-current)" == main ]] || fail "Switch to main."
[[ $# == 0 || ( $# == 1 && "$1" == --dry-run ) ]] || fail "Only --dry-run is supported."
[[ "${1:-}" == --dry-run || -z "$(git status --porcelain)" ]] || fail "Commit pending changes first."
[[ "$(git remote get-url --push origin)" == "git@github.com:$repo.git" ]] ||
  fail "Unexpected push target."
[[ "$(gh api user --jq .login)" == viktar-mar ]] || fail "Use the repository owner's GitHub account."
[[ -x "$cli" ]] || fail "Install dependencies with npm ci."

# Work from the exact commit, never from a developer's linked Supabase project.
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
git archive "$sha" supabase/migrations | tar -x -C "$tmp"
sql="$tmp/supabase/migrations"
printf 'project_id = "login-staging"\n' > "$tmp/supabase/config.toml"

# This staging database predates automated migrations. Its first SQL matches
# the starter under a different timestamp. Preserve the separate dashboard
# grant restriction only in this isolated history.
[[ "$(git hash-object "$sql/202609120001_create_profiles.sql")" == 1a99e0b71854e4f68913afd30beab8778cfbf021 ]] ||
  fail "The initial migration changed. Append a migration instead."
mv "$sql/202609120001_create_profiles.sql" "$sql/20261015211636_create_profiles.sql"
echo 'revoke all on function public.rls_auto_enable() from public, anon, authenticated;' \
  > "$sql/20261015211826_restrict_auto_rls_function_execution.sql"

staging() { "$cli" --workdir "$tmp" "$@"; }
staging link --project-ref "$project"
[[ "$(cat "$tmp/supabase/.temp/project-ref")" == "$project" ]] || fail "Wrong database."
staging db push --linked --skip-vault --dry-run
if [[ "${1:-}" == --dry-run ]]; then exit 0; fi

git push origin "$sha:refs/heads/main"
require_main
echo "Waiting for GitHub tests on $sha"
for attempt in {1..160}; do
  run=$(gh run list -R "$repo" --workflow ci.yml --branch main --event push \
    --commit "$sha" --limit 1 --json databaseId --jq '.[0].databaseId // empty')
  if [[ -n "$run" ]]; then
    result=$(gh api "repos/$repo/actions/runs/$run/jobs" \
      --jq '.jobs[] | select(.name == "tests") | .conclusion // empty')
    if [[ "$result" == success ]]; then break; fi
    [[ -z "$result" ]] || fail "CI tests: $result. No migrations applied."
  fi
  sleep 10
done
[[ "${result:-}" == success ]] || fail "Timed out waiting for tests."

require_main
staging db push --linked --skip-vault --yes
require_main
# Only public git identifiers are sent. The variable covers subsequent pushes
# with unchanged SQL. The live run uses a status since its variables are frozen.
gh variable set STAGING_MIGRATIONS_TREE -R "$repo" --body "$tree"
gh api --method POST "repos/$repo/statuses/$sha" -f state=success \
  -f context=login-staging/migrations -f description="$tree" --silent
gh run watch "$run" -R "$repo" --exit-status --compact --interval 10
