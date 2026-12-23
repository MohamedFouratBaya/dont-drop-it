#!/bin/sh
# art/run.sh <group> ...   Makes each group with its own copy of Blender. DRAFT=4 makes the textures four times smaller, for a quick look.
cd "$(dirname "$0")" || exit 1; B="${BLENDER:-/c/Program Files/Blender Foundation/Blender 5.2/blender.exe}"
for g in "$@"; do "$B" -b --python-exit-code 1 --python build.py -- "$g" 2>&1 | grep --line-buffered -v "^Blender\|addon_utils\|^$" & done; wait
