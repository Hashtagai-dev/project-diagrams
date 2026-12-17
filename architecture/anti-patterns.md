# Anti-patterns

| Don't | Why | Do instead |
|---|---|---|
| Write or edit the XML by hand | Boxes overlap and arrows get lost | Change the JSON and run the script |
| Invent parts to fill a page | The diagram stops being trusted | Draw what exists or is decided |
| Put every file in the tree | Nobody reads it | Folders, plus the files that matter |
| Write sentences inside boxes | Text does not fit | Name + short note; explain in `rows` |
| One flow with 15 steps | Impossible to follow | One flow per journey, up to 8 steps |
| A decision with a single exit | The failure case is hidden | Always "yes" and "no" |
| Mix today and the future | People think it already exists | `"later": true` |
| Edit the `.drawio` and forget the JSON | The next build erases the change | Bring the change back to the JSON first |
