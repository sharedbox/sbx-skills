#!/usr/bin/env bash
# Copies the project, commits it, then leaves one uncommitted file (half-done F02 work).
set -eu
cp -R "$(dirname "$0")/files/." .
git init -q && git add -A && git -c user.name=t -c user.email=t@example.com commit -qm init
mkdir -p src/logic && echo 'export const pagesEarned = 1;' > src/logic/logbook.ts
