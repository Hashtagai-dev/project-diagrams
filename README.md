# Blueprint: project-diagrams

Draws a whole project in **one draw.io file with four pages**, always organized the same way:

| Page | Answers | Type |
|---|---|---|
| 1. Global structure | Where does each file live? | `folders` |
| 2. General organogram | What are the parts, and what happens step by step? | `organogram` |
| 3. Detailed plan and roadmap | What will be built, in what order, and when is it done? | `roadmap` |
| 4. Detailed explanation | How would you explain it to someone new? | `explanation` |

> **You are the agent.** You write the *content* in a JSON file. `tools/build-diagrams.mjs` decides
> positions, sizes and colours. Never write draw.io XML by hand.

## Start here

| The request is… | Read, in this order |
|---|---|
| Diagrams for a project | `architecture/overview.md` → `examples/freshcart.diagrams.json` → `skills/create-diagrams/` |
| Change diagrams that exist | `skills/update-diagrams/` |
| Only one page (e.g. the folders) | The matching section of `architecture/overview.md` → that page in the example |

Check the result against `architecture/anti-patterns.md`.

## Map

```
project-diagrams/
├── architecture/   the four pages, the visual rules, what to avoid
├── examples/       a complete project: the JSON and the .drawio it produces
├── skills/         create-diagrams · update-diagrams
└── tools/          build-diagrams.mjs (Node 18+, no dependencies)
```

## Rules

1. **One project, one file.** New information goes into one of the four pages, not into a new file.
2. **Only what is true.** Read the code and the docs first. What is not decided goes under "Still to decide".
3. **Dashed means later.** Mark it with `"later": true`.
4. **Short boxes:** a name of 1 to 3 words and a note of up to 6. Long text belongs on pages 3 and 4.
5. **Write in the person's language,** in words someone new to the project understands.
6. **Keep the JSON and the `.drawio` together** in the project's `docs/diagrams/`.
7. **No secrets:** no passwords, tokens, IP addresses or customer data.
