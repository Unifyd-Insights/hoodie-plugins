#!/usr/bin/env sh
# Prints the size and SHA-256 of a report file as JSON, for savedReports_prepareUpload:
#   scripts/report_digest.sh report.html  ->  {"sizeBytes": 79740, "sha256": "…"}
set -eu
file="${1:-report.html}"
[ -f "$file" ] || { echo "No such file: $file" >&2; exit 1; }
size=$(wc -c < "$file" | tr -d ' ')
if command -v sha256sum >/dev/null 2>&1; then
  hash=$(sha256sum "$file" | cut -d' ' -f1)
else
  hash=$(shasum -a 256 "$file" | cut -d' ' -f1)
fi
printf '{"sizeBytes": %s, "sha256": "%s"}\n' "$size" "$hash"
