# The four pages

The content file is `{ "pages": [ … ] }`. Every page has `type`, `name` (the tab), `title` and
`subtitle`. The full example is `examples/freshcart.diagrams.json`.

## 1. `folders`: global structure

One numbered block per **place** where files live (repository, server, user's machine, storage).
The main one goes alone in the first column; the smaller ones stack in the second.

- `columns`: a list of columns, each a list of blocks `{ title, note, tree }`.
- `tree`: `{ name, note, tag, warning, children }`. A name ending in `/` is a folder.
- `tag` (green) says what it is. `warning` (yellow) says "careful": `never in Git`, `private`.

## 2. `organogram`: parts and flows

On top, a tree: the product (black), its areas (thick border), their parts. Below it, one flow per
important journey, read from left to right.

- `root`: `{ name, note, later, children }`. Two or three levels below the product are enough.
- `flows`: `{ title, steps, links }`.
  - A step is `{ id, name, note, decision, column, row }`. Steps go side by side in row 0 by default.
  - Put the "no" branch in `row: 1`, in the `column` of its decision. Columns and rows start at 0.
  - A link is `["from", "to", "label"]`. Every decision has a "yes" and a "no".

## 3. `roadmap`: detailed plan

Numbered sections, in two columns. Usual order: one section per app, where each thing lives,
technologies, roadmap, risks.

- A section is `{ title, intro, boxes, rows, steps }`.
- `rows` are `["Label", "explanation"]` pairs under the boxes.
- `"steps": true` joins the boxes with arrows. Use it for the phases.
- Every phase has a "Done when: …" that can be checked.

## 4. `explanation`: in plain words

Four columns, left to right: what it is and for whom · how it is built · step by step · principles
and open questions.

- `columns`: a list of columns, each a list of topics `{ title, text, boxes }`.
- `\n` starts a new line in `text`. `boxes` are drawn from top to bottom, joined by arrows.

## Visual rules (already in the script)

| Meaning | Look |
|---|---|
| The product | Black box, white text |
| Area | Thick border |
| Part or step | White box, bold name, small note |
| Later | Dashed and grey |
| Decision | Diamond |
| Section number | Green circle |
