#!/usr/bin/env bash
# Build, check, commit, push and publish the site. Run on draconimecha, from
# anywhere: scripts/publish.sh "Commit message"
# Nothing is committed or pushed until the checks pass and you confirm.
set -euo pipefail
cd "$(dirname "$0")/.."
# Files that will be on GitHub, leaving out any you've just deleted or moved
to_publish() { comm -23 <(git ls-files --cached --others --exclude-standard | sort) <(git ls-files --deleted | sort); }
stop() { echo "STOP: $*" >&2; echo "Nothing has been pushed." >&2; exit 1; }

[ $# -eq 1 ] && [ -n "$1" ] || stop 'give a commit message: scripts/publish.sh "Commit message"'
[ "$(git branch --show-current)" = main ] || stop "you're not on the main branch"
git remote get-url origin | grep -q github.com || stop "origin isn't GitHub, so this is the wrong machine"

git fetch --quiet origin
git fetch --quiet syngit
for remote in origin syngit; do
  git merge-base --is-ancestor "$remote/main" HEAD || stop "$remote/main has commits you don't have; pull them first"
done

rm -rf _site   # so that deleted or renamed pages aren't published again
quarto render

# 1. Nothing from _private/ in the built site, or about to be committed
if [ -d _private ]; then
  while IFS= read -r file; do
    name=$(basename "$file"); name=${name#.}; name=${name%.*}
    [ -n "$name" ] || continue
    ! find _site -iname "*$name*" | grep . || stop "$name is in _private/ but also in the built site"
    ! to_publish | grep -iF "$name" || stop "$name is in _private/ but would also be on GitHub"
  done < <(find _private -type f)
fi
# 2. No PDF or Word version of a draft
while IFS= read -r file; do
  for ext in pdf docx; do
    [ ! -e "_site/${file%.qmd}.$ext" ] || stop "$file is a draft, but its $ext would be published"
  done
done < <(to_publish | grep '\.qmd$' | xargs -d '\n' grep -lE '^draft: *true' || true)
# 3. No links to the old blog's domain, which is now a casino site
! grep -rlF changinginside.co.uk _site || stop "the pages above link to changinginside.co.uk"

echo; echo "Checks passed. These changes will be committed and published:"
git add --all --dry-run .
echo "Commits not yet on GitHub: $(git rev-list --count origin/main..HEAD)"
read -r -p "Go ahead? [y/N] " answer
[ "$answer" = y ] || [ "$answer" = Y ] || stop "cancelled"

git add --all .
git diff --cached --quiet || git commit --quiet -m "$1"
git push syngit main
git push origin main
quarto publish gh-pages --no-render --no-prompt --no-browser
echo "PUBLISHED. On endmecha, run: git pull --ff-only"
