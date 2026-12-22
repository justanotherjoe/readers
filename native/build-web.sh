#!/usr/bin/env bash
# Copies the website files into native/www so Capacitor can bundle them.
set -e
cd "$(dirname "$0")"
rm -rf www && mkdir -p www
cp ../index.html ../reader.html ../manifest.webmanifest ../icon-*.png www/
cp -r ../fonts ../vendor www/
