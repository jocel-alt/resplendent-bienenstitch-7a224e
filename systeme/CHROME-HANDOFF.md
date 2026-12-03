# Handoff: put the AI Library into systeme.io with Claude in Chrome

Paste this whole file as the first message of a Claude session that has the **Claude in Chrome** tools
(Claude Code on your own computer started with `claude --chrome`, or the Claude desktop app with Chrome connected).

---

You are working in Jocel's real Chrome, already signed in to systeme.io. Work carefully, one page at a time.

## Files
GitHub repo `jocel-alt/resplendent-bienenstitch-7a224e`, branch `ccr-f75031e1-ggo3w8`
(clone it, or `git fetch origin ccr-f75031e1-ggo3w8 && git checkout ccr-f75031e1-ggo3w8`):
- `systeme/paste-into-systeme/wiki.html`, `cabinet.html`, `use-cases.html` (85–102 KB each, paste each file whole)
- `systeme/nav-snippet.html` (exact FIND / ADD text for the menu link and the alignment fix)

## How to insert code (do not type it)
The files are too big to type. Copy a file to the clipboard from the terminal
(macOS `pbcopy < file`, Windows `Get-Content file -Raw | Set-Clipboard`), click inside the Raw HTML code box,
select all (Cmd/Ctrl+A), paste (Cmd/Ctrl+V). For small edits on existing pages, read the box's current text,
apply the exact replacement, paste the full new text back the same way.
Before changing an existing page, save its current Raw HTML to `systeme/backup/<page>.html` on disk.

## Task 1: the 3 AI Library pages
Funnel "AI Library": https://systeme.io/dashboard/funnels/7864975
Each step already has ONE empty Raw HTML block with Section and Row padding at 0.

| Step | Paste file | Path / slug | SEO |
|---|---|---|---|
| Wiki | wiki.html | `wiki` | leave indexed |
| Cabinet | cabinet.html | `cabinet` | tick noindex |
| Use Cases | use-cases.html | `use-cases` | tick noindex |

For each: open the page editor, open the Raw HTML element, paste the file, save the element, save the page.
Then in the step settings set the path to the slug above (current paths are random codes), set SEO as above, save.
Check that the code box starts with `<!-- WWJ AI Library` and ends with `</script>`.

## Task 2: alignment fix + "AI Wiki" menu link on the existing pages
Follow `systeme/nav-snippet.html` exactly. Each FIND text must match exactly once; if it does not, skip that spot and report it.
- Funnel "WWJ Services" (https://systeme.io/dashboard/funnels/7826458), all 14 pages:
  Service map, Lead Capture Widget, RSS-to-Social Automation, Local Content Calendar, Systems Audit,
  Email Deliverability & DNS Fix, Speed-to-Lead Automation, CRM Pipeline Build, AI SMS Agent, AI Voice Agent,
  Review Engine, Database Reactivation, Email & SMS Campaigns, Reporting Dashboard
  → Part A (3 menu spots) + Part C (one alignment line after `<style>`).
- Home page (in the systeme.io Website, not a funnel) → Part B.
- Other pages with the standard header (Local Growth System, AI Visibility Engine, Portfolio, Blog, Build Board, Case study,
  Discovery call) → Part A only, where the FIND text matches. Services page: it has an older header; report it, do not force it.
Change nothing else. Save each page.

## Check before you finish
Open in a normal tab and confirm:
- https://www.workwithjocel.com/wiki shows the AI Wiki (53 terms, search works).
- /cabinet and /use-cases ask for a password; `cabinet-2026` opens them (19 agents / 19 use cases).
- On /systems-audit and /service-map the headline, paragraph and buttons start on the same left edge.
- "AI Wiki" shows in the top menu, the phone menu and the footer Explore column.

Stop and ask Jocel if a page will not save, a FIND text is missing, or anything looks different from this description.
Close the tabs you opened. Report a list: page → done / skipped (why).
