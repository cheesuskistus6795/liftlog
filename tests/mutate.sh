#!/bin/sh
# tests/mutate.sh: counter-check (mutation testing). Do the tests notice a deliberate bug?
# Builds a scratch copy in a temp folder, plants one bug at a time from tests/mutations.txt,
# runs tests/run.sh on the copy and expects it to FAIL. Never touches the files in the repository.
#
#   sh tests/mutate.sh                 all mutations
#   sh tests/mutate.sh 7               only mutation 7 (numbering as printed)
#   sh tests/mutate.sh 0 other.txt     all mutations from another list
#
# Exit code 0: every bug was caught. 1: a bug survived, a pattern is outdated, or the tests fail without any bug.

set -eu

REPO_ROOT=$(git -C "$(dirname "$0")" rev-parse --show-toplevel)
ONLY=${1:-0}
LIST=${2:-"$REPO_ROOT/tests/mutations.txt"}
case "$LIST" in /*) ;; *) LIST="$(pwd)/$LIST" ;; esac
[ -f "$LIST" ] || { echo "No mutation list: $LIST"; exit 1; }

SCRATCH=$(mktemp -d)
trap 'rm -rf "$SCRATCH"' EXIT INT TERM
echo "Scratch folder: $SCRATCH"

# Only what the app and the tests need: no .git, no private notes.
mkdir "$SCRATCH/app"
for p in index.html css js tests; do cp -R "$REPO_ROOT/$p" "$SCRATCH/app/"; done
APP="$SCRATCH/app"

# Replacing with Ruby: exact text, no regex surprises, works with umlauts and dashes.
# A line of the list: file @@ text to find @@ replacement (empty = delete). '#' starts a comment.
cat > "$SCRATCH/apply.rb" <<'RUBY'
# encoding: utf-8
Encoding.default_external = 'UTF-8'
list, n, root = ARGV
lines = File.readlines(list).map(&:chomp).reject { |l| l.strip.empty? || l.lstrip.start_with?('#') }
if n == 'count' then puts lines.size; exit 0 end
line = lines[n.to_i - 1] or (puts 'no such mutation'; exit 2)
parts = line.split(/ @@(?: |$)/, -1)
(puts "bad line (need: file @@ find @@ replace): #{line}"; exit 2) unless parts.size == 3
file, find, repl = parts
path = File.join(root, file)
(puts "no such file: #{file}"; exit 2) unless File.file?(path)
text = File.read(path)
count = text.scan(find).size
(puts "#{file}: text not found (outdated?): #{find[0, 70]}"; exit 2) if count == 0
(puts "#{file}: text found #{count} times, must be unique: #{find[0, 70]}"; exit 2) if count > 1
File.write(path, text.sub(find) { repl })
puts "#{file}: #{find[0, 60]}  ->  #{repl.empty? ? '(deleted)' : repl[0, 60]}"
RUBY

# The tests must pass on the untouched copy, or nothing can be learned.
echo "Baseline …"
if ! sh "$APP/tests/run.sh" > "$SCRATCH/base.log" 2>&1; then
  grep -A1 "FAIL\|RESULT" "$SCRATCH/base.log" || tail -3 "$SCRATCH/base.log"
  echo "The tests fail without any mutation. Fix that first."; exit 1
fi
grep "RESULT" "$SCRATCH/base.log"

TOTAL=$(ruby "$SCRATCH/apply.rb" "$LIST" count "$APP")
caught=0; survived=0; broken=0; i=0
cp -R "$APP" "$SCRATCH/clean"
while [ $i -lt "$TOTAL" ]; do
  i=$((i+1))
  [ "$ONLY" -ne 0 ] && [ "$ONLY" -ne $i ] && continue
  rm -rf "$APP"; cp -R "$SCRATCH/clean" "$APP"          # every mutation starts from the clean copy
  if ! what=$(ruby "$SCRATCH/apply.rb" "$LIST" $i "$APP"); then
    echo "$i  ERROR     $what"; broken=$((broken+1)); continue
  fi
  if sh "$APP/tests/run.sh" > "$SCRATCH/run.log" 2>&1; then
    echo "$i  SURVIVED  $what"; survived=$((survived+1))
  else
    r=$(grep "RESULT" "$SCRATCH/run.log" || echo "no result (page did not finish)")
    echo "$i  caught    $what  [$r]"; caught=$((caught+1))
  fi
done

echo "Mutations: caught $caught, survived $survived, errors $broken."
[ $survived -eq 0 ] && [ $broken -eq 0 ]
