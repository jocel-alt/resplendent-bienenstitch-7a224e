# AI Library on systeme.io

Paste-ready pages for www.workwithjocel.com, funnel "AI Library".

| File to paste | Systeme step | Slug | Who sees it |
|---|---|---|---|
| `paste-into-systeme/wiki.html` | Wiki | `wiki` | Public |
| `paste-into-systeme/cabinet.html` | Cabinet | `cabinet` | Password (noindex) |
| `paste-into-systeme/use-cases.html` | Use Cases | `use-cases` | Password (noindex) |

Each file goes into ONE Raw HTML block. It already includes the site header, footer, fonts, styles and data.

## Change the content
1. Edit `library/data/wiki.json` or `library/data/agents.json`.
2. Run `node systeme/build.js`.
3. Paste the new file into the page's Raw HTML block. Save and publish.

## Parts
- `src/site.css`, `src/header.html`, `src/footer.html`, `src/site.js`: copied from the live Service map page (header has the added "AI Wiki" link).
- `src/library.css`, `src/library.js`: AI Library styles and logic, scoped to `.wwjlib`.
- `nav-snippet.html`: how to add "AI Wiki" to the menu of the existing pages.

The password gate is simple (it is in the page code). Keep client-confidential information off these pages.
