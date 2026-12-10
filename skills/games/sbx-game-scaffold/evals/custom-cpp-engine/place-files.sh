#!/usr/bin/env bash
set -eu
mkdir -p docs
cp "$(dirname "$0")/../phaser-from-approved-gdd/files/docs/GDD.md" docs/GDD.md
