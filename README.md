# Native Isle

An island-building bug collection game set on a ranger reserve in Southern California. Hatch, raise and breed 397 native arthropods across 11 habitat types, grow 135 native plants as battle supports, and battle in turn-based 3v3 fights. Weather changes every 8 minutes with rare fantastic weather like Rainbow, Aurora and Meteor Shower, and seasonal events (starting with the Frostlight Festival) bring limited bugs, plants and decorations.

Play: open `index.html` from any static host (GitHub Pages works). No build step.

- Species and plant lists come from the Native Catch data (Field Journal / iNaturalist records); `tools/build_data.js` rebuilds `data.js`.
- 3D models are procedural three.js toon models; all art is original.
- Progress saves in the browser (localStorage).
