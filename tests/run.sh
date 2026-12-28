#!/bin/sh
# Runs all checks: translations, the storybook and full playthroughs (Russian on a computer, English on a phone).
# Needs Python 3 and Playwright for Python:  pip install playwright && python3 -m playwright install chromium
# Run from the project folder:  sh tests/run.sh
set -e
OUT=${OUT:-/tmp/om-tests}; mkdir -p "$OUT"
python3 tools/i18n.py check
python3 -m http.server 8765 >/dev/null 2>&1 & SRV=$!
trap 'kill $SRV' EXIT
sleep 1
python3 tests/storybook_check.py
python3 tests/play_area_1.py ru 1280 860 "$OUT/a1_ru" | tail -2
python3 tests/play_area_1.py en 390 844 "$OUT/a1_en" | tail -2
python3 tests/play_areas_4_5.py ru 1280 860 "$OUT/a45_ru" | tail -2
python3 tests/play_areas_4_5.py en 390 844 "$OUT/a45_en" | tail -2
