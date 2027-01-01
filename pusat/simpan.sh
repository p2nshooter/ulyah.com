#!/usr/bin/env bash
# Menyimpan hasil pusat ke cabang ini. Mesin artikel juga sering menyimpan ke cabang yang sama, jadi dicoba beberapa kali.
set -euo pipefail
git config user.name "pusat-mesin" && git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
git add pusat
git diff --cached --quiet && { echo "tidak ada perubahan"; exit 0; }
git commit -q -m "$1 [skip ci]"
for i in 1 2 3 4 5 6; do
  git pull -q --rebase origin "${GITHUB_REF_NAME}" && git push -q origin "HEAD:${GITHUB_REF_NAME}" && { echo "tersimpan"; exit 0; }
  sleep $((i * 5))
done
echo "gagal menyimpan" && exit 1
