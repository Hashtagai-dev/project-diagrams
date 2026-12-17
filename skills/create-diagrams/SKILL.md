---
name: create-diagrams
description: Create the draw.io diagrams of a project (folder structure, organogram with flows, detailed plan and roadmap, plain-language explanation) from its code, docs or an idea.
---

# Create the diagrams

Paths below start at this Blueprint's folder.

1. **Understand the project.** Read its README, docs and folder tree. For a new idea, ask in one
   message: what it does, who uses it, which parts it has, what comes first and what is for later.
2. **Read** `architecture/overview.md` and `examples/freshcart.diagrams.json`.
3. **Write** `docs/diagrams/project.diagrams.json` in the project, with the four pages (or only the
   ones requested), in the person's language.
4. **Copy** `tools/build-diagrams.mjs` to `docs/diagrams/` and run:
   `node docs/diagrams/build-diagrams.mjs docs/diagrams/project.diagrams.json docs/diagrams/project.drawio`
5. **Check** against `architecture/anti-patterns.md`. The script stops if a link uses a step that
   does not exist.
6. **Tell the person** how to open it: app.diagrams.net, the draw.io desktop app or the draw.io
   extension for VS Code. List what was left under "Still to decide".
