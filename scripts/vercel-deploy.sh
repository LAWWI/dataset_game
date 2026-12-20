#!/usr/bin/env bash
# Deploy to Vercel from GitHub Actions: check the secrets, then vercel pull → build → deploy --prebuilt.
# Usage: scripts/vercel-deploy.sh preview|production
# Needs VERCEL_TOKEN, VERCEL_ORG_ID, VERCEL_PROJECT_ID in the environment.
# Never prints a secret value: only yes/no checks, so it is safe in public logs.
set -euo pipefail

target="${1:?usage: vercel-deploy.sh preview|production}"
case "$target" in preview|production) ;; *) echo "::error::target must be preview or production"; exit 2 ;; esac

# 1) Every secret is set. Stray spaces or line breaks from copy-paste are removed.
missing=""
for name in VERCEL_TOKEN VERCEL_ORG_ID VERCEL_PROJECT_ID; do
  raw="${!name:-}"
  clean="$(printf '%s' "$raw" | tr -d '[:space:]')"
  [ -z "$clean" ] && missing="$missing $name"
  [ "$clean" != "$raw" ] && echo "::warning::$name had spaces or line breaks around it; they were removed for this run. Re-save the secret without them."
  export "$name=$clean"
done
if [ "$missing" = " VERCEL_TOKEN VERCEL_ORG_ID VERCEL_PROJECT_ID" ]; then
  # none set: the Vercel project deploys by itself through its Git connection (vercel.json), so there is nothing to do here
  echo "::notice title=Deploy skipped::No Vercel secrets set; Vercel's Git connection deploys this commit instead."
  exit 0
fi
if [ -n "$missing" ]; then
  echo "::error title=Missing secrets::Add these repository secrets to deploy:$missing (README → CI/CD setup)"
  exit 1
fi
case "$VERCEL_PROJECT_ID" in prj_*) ;; *) echo "::warning::VERCEL_PROJECT_ID does not start with prj_. Copy Project ID from the project's Settings → General." ;; esac
case "$VERCEL_ORG_ID" in team_*) ;; *) echo "::warning::VERCEL_ORG_ID does not start with team_. Copy Team ID from the team's Settings → General (not the account's Vercel ID)." ;; esac

# 2) Ask Vercel's API what this token can see, and say which secret does not match. Prints yes/no only.
api() { curl -sS -o /dev/null -w '%{http_code}' -H "Authorization: Bearer $VERCEL_TOKEN" "https://api.vercel.com$1"; }
diagnose() {
  echo "::group::Why Vercel can't find the project (yes/no checks, no values shown)"
  local user teams team project project_personal
  user=$(api "/v2/user")
  teams=$(curl -sS -H "Authorization: Bearer $VERCEL_TOKEN" "https://api.vercel.com/v2/teams" | jq -r '[.teams[]?.id] | join(" ")' 2>/dev/null || true)
  team=$(api "/v2/teams/$VERCEL_ORG_ID")
  project=$(api "/v9/projects/$VERCEL_PROJECT_ID?teamId=$VERCEL_ORG_ID")
  project_personal=$(api "/v9/projects/$VERCEL_PROJECT_ID")
  echo "Token works (account readable): $([ "$user" = 200 ] && echo yes || echo "no (HTTP $user)")"
  echo "Teams the token can see: $(wc -w <<<"$teams")"
  echo "VERCEL_ORG_ID is one of those teams: $(grep -qw -- "$VERCEL_ORG_ID" <<<"$teams" && echo yes || echo no)"
  echo "Token can open the team in VERCEL_ORG_ID: $([ "$team" = 200 ] && echo yes || echo "no (HTTP $team)")"
  echo "Token can open VERCEL_PROJECT_ID inside that team: $([ "$project" = 200 ] && echo yes || echo "no (HTTP $project)")"
  echo "Token can open VERCEL_PROJECT_ID without a team: $([ "$project_personal" = 200 ] && echo yes || echo "no (HTTP $project_personal)")"
  echo "::endgroup::"
  if [ "$user" != 200 ]; then
    echo "::error title=Vercel token::VERCEL_TOKEN is not accepted. Create a new token and save it again."
  elif [ "$team" != 200 ]; then
    echo "::error title=Vercel org id::The token can't open the team in VERCEL_ORG_ID. Use the Team ID of the team that owns the project, and a token scoped to that team."
  elif [ "$project" != 200 ]; then
    echo "::error title=Vercel project id::The team is right, but VERCEL_PROJECT_ID is not a project in it (or the token can't see that project). Copy Project ID again from the project's Settings → General."
  fi
}

# 3) Pull settings, build, deploy.
command -v vercel >/dev/null || { echo "::error::Vercel CLI is not installed"; exit 1; }

if ! vercel pull --yes --environment="$target" --token="$VERCEL_TOKEN"; then
  diagnose
  exit 1
fi
# Vercel can't hand out variables marked "Sensitive": `vercel pull` writes "[SENSITIVE]" in their place,
# which the build would ship as the value (a blank page). Drop those lines so the public fallback below is used.
for f in .vercel/.env.*.local; do
  [ -f "$f" ] || continue
  hidden=$(grep -E '^[A-Za-z_][A-Za-z0-9_]*="?\[SENSITIVE\]"?$' "$f" | cut -d= -f1 | tr '\n' ' ' || true)
  if [ -n "$hidden" ]; then
    echo "::warning title=Sensitive Vercel variables::These are marked Sensitive in Vercel, so they can't be pulled and the public values from .env.example are used instead: $hidden"
    sed -i -E '/^[A-Za-z_][A-Za-z0-9_]*="?\[SENSITIVE\]"?$/d' "$f"
  fi
done
[ -f .env.local ] || cp .env.example .env.local   # public Supabase values as fallback; Vercel's own values win
prod=""; [ "$target" = production ] && prod="--prod"
vercel build $prod --token="$VERCEL_TOKEN"
# Never ship a placeholder: stop before deploying if one ended up in the built files.
if grep -rqF '[SENSITIVE]' .vercel/output/static; then
  echo "::error title=Placeholder in build::The build contains \"[SENSITIVE]\" instead of a real value. In Vercel → Settings → Environment Variables, re-add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY without the Sensitive option (both are public values)."
  exit 1
fi
url=$(vercel deploy --prebuilt $prod --token="$VERCEL_TOKEN")
echo "url=$url" >> "${GITHUB_OUTPUT:-/dev/null}"
echo "### ${target^} deployed: $url" >> "${GITHUB_STEP_SUMMARY:-/dev/null}"
echo "Deployed: $url"
