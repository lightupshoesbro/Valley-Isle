#!/bin/sh
# Concatenate the art sources into the single file the game loads.
cd "$(dirname "$0")/.." && cat art/kit.js art/orth_beetle.js art/more.js art/arach.js art/lep.js art/plants.js art/groups.js art/groups2.js art/groups3.js art/groups4.js art/index.js > art3.js && echo "art3.js: $(wc -c < art3.js) bytes"
