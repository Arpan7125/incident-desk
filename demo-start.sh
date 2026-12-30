#!/usr/bin/env bash
# Starts MongoDB, waits until it answers, then starts the app.
set -e
mongod --dbpath /tmp/db --bind_ip 127.0.0.1 --wiredTigerCacheSizeGB 0.25 --quiet > /tmp/mongod.log 2>&1 &

for _ in $(seq 60); do
  if (exec 3<> /dev/tcp/127.0.0.1/27017) 2> /dev/null; then
    exec node server/src/server.js
  fi
  sleep 1
done
echo 'MongoDB did not start:' >&2
tail -20 /tmp/mongod.log >&2
exit 1
