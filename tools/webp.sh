#!/bin/sh
# Centre-crop a photo to 4:3 (the profile's frame) and write 480 w + 960 w WebP for the site.
# Usage: tools/webp.sh <photo.jpg> <drink-id>     (needs cwebp and macOS sips)
set -e
id=$2; out=site/img/drinks
in=$(mktemp -t drink).png   # via PNG: cwebp can't read CMYK JPEGs, sips can
sips -s format png "$1" --out "$in" >/dev/null
w=$(sips -g pixelWidth "$in" | awk '/pixelWidth/{print $2}'); h=$(sips -g pixelHeight "$in" | awk '/pixelHeight/{print $2}')
if [ $((w * 3)) -gt $((h * 4)) ]; then cw=$((h * 4 / 3)); ch=$h; else cw=$w; ch=$((w * 3 / 4)); fi
x=$(((w - cw) / 2)); y=$(((h - ch) / 2))
mkdir -p $out
cwebp -quiet -q 70 -crop $x $y $cw $ch -resize 480 360 "$in" -o $out/$id-480.webp
cwebp -quiet -q 60 -crop $x $y $cw $ch -resize 960 720 "$in" -o $out/$id-960.webp
rm -f "$in"
