---
name: update-diagrams
description: Update the project's draw.io diagrams after a decision, a new feature or a folder change, keeping the same structure.
---

# Update the diagrams

1. Open `docs/diagrams/project.diagrams.json`.
2. **Was the `.drawio` edited by hand?** Compare it with a fresh build in a temporary file. If they
   differ, show the person what would be lost and bring it into the JSON before going on.
3. Change only what changed. The same part usually appears on more than one page: look for its name.
   - Something planned now exists → remove `"later": true`.
   - An open question was answered → move it out of "Still to decide".
4. Build again with `build-diagrams.mjs` and say in two or three lines what changed.
