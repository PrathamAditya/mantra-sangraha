#!/usr/bin/env sh
# Fingerprint of the files a test covered, for TEST_LOG.md.
#   sh tools/check/state.sh assets/kundli.js assets/kundli-ui.js
# Same output as the log entry = those files have not changed, so the test need not be run again.
# Folders work too (sh tools/check/state.sh pages src). Untracked files count, ignored ones do not.
cd "$(dirname "$0")/../.." || exit 1
[ "$#" -gt 0 ] || { echo "usage: state.sh <file or folder>..." >&2; exit 2; }
git ls-files -co --exclude-standard -- "$@" | LC_ALL=C sort -u | while IFS= read -r f; do
  [ -f "$f" ] && printf '%s %s\n' "$(git hash-object "$f")" "$f"
done | sha1sum | cut -c1-10
