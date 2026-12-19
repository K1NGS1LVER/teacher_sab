#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
tmp="$(mktemp -d)"
port=$((43000 + $$ % 1000))
mkdir -p "$tmp/study-artifacts"
cat > "$tmp/study-artifacts/index.md" <<'EOF'
| Topic | Last Session | Next Due | Status |
| --- | --- | --- | --- |
| hostile | 2026-12-01 | 2026-12-20 | learning |
EOF
cat > "$tmp/study-artifacts/hostile.md" <<'EOF'
## Misses
- <script>alert(1)</script>
EOF
node "$root/bin/view.js" --no-open --port "$port" --dir "$tmp/study-artifacts" >"$tmp/out" 2>"$tmp/err" &
pid=$!
trap 'kill "$pid" 2>/dev/null || true; rm -rf "$tmp"' EXIT
for _ in $(seq 1 50); do curl -fsS "http://127.0.0.1:$port/api/ready" >/dev/null && break || sleep .1; done
curl -fsS "http://127.0.0.1:$port/" | grep -q hostile
curl -fsS "http://127.0.0.1:$port/topic/hostile" | grep -q '&lt;script&gt;'
reply="$(curl -fsS -X POST -H 'content-type: application/json' --data '{"kind":"diagram","payload":{"mermaid":"graph TD; A-->B"}}' "http://127.0.0.1:$port/api/visuals")"
id="$(node -e 'console.log(JSON.parse(process.argv[1]).id)' "$reply")"
curl -fsS "http://127.0.0.1:$port/v/$id" | grep -q 'A--&gt;B'
status="$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:$port/../etc/passwd")"
[[ "$status" == 404 ]]
echo 'integration-view: ok'
