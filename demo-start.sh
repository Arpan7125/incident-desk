#!/usr/bin/env bash
# Starts MongoDB, waits until it answers, then starts the app.
set -e
# Made here, not in the image: hosts such as Render start with an empty /tmp.
data=$(mktemp -d)
mongod --dbpath "$data" --bind_ip 127.0.0.1 --wiredTigerCacheSizeGB 0.25 --quiet > "$data.log" 2>&1 &
mongo=$!

for _ in $(seq 60); do
  if (exec 3<> /dev/tcp/127.0.0.1/27017) 2> /dev/null; then
    exec node server/src/server.js
  fi
  kill -0 "$mongo" 2> /dev/null || break
  sleep 1
done
echo 'MongoDB did not start:' >&2
grep -E '"s":"[EF]"' "$data.log" >&2 || tail -20 "$data.log" >&2
exit 1
