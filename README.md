# indesign-ballet

Drive an **already running** Adobe InDesign on Windows from a script: inspect documents,
check links and overset text, export PDFs and page previews, and run edits as single
undo steps. It talks to InDesign over COM and hands it ExtendScript (the same DOM a
plugin sees), so there is nothing to install inside InDesign.

```
indesign.ps1  ->  COM (InDesign.Application)  ->  DoScript(ExtendScript)  ->  JSON on stdout
```

Part of the `*-ballet` family (revit-ballet, autocad-ballet, ...): small tools that let
a script or an AI agent operate a desktop CAD/DTP application safely.

## Usage

Run in the same Windows desktop session as InDesign (PowerShell 5.1 or later):

| Command | Does | Changes the document? |
|---|---|---|
| `status` | version, open documents, busy/dialog state | no |
| `links [-All]` | missing / out-of-date links with page | no |
| `overset` | stories with overset text and their page | no |
| `dump -Page 12` | items on one page: type, id, layer, bounds, text, linked file | no |
| `preview -Page 12 -Out p12.png [-Dpi 90]` | export a page to PNG | no |
| `export-pdf [-Preset ..] [-PageRange "1-4"] [-Out f.pdf]` | background PDF export, refuses to overwrite | writes a PDF only |
| `run -Code "..."` / `run -File x.jsx [-Undo "name"]` | any ExtendScript, `doc` is the target document | yes |
| `save [-BackupDir ..]` | back the file up (verified), then save in place | writes the file |
| `crashes [-Minutes 1440]` | recent InDesign faults from the Windows log | no |

All commands print JSON: `{"ok":true,"result":...}` or `{"ok":false,"error":...}`.
Pass `-Doc "name.indd"` whenever more than one document is open.

Example, make every line in a group 0.5 pt as one undo step:

```powershell
.\indesign.ps1 run -Doc "report.indd" -Undo "Lines 0.5pt" -Code @'
var g = doc.pages.itemByName("4").groups[0].allPageItems, n = 0;
for (var i = 0; i < g.length; i++) if (g[i] instanceof GraphicLine) { g[i].strokeWeight = "0.5pt"; n++; }
n
'@
```

Calling from another machine (WSL, ssh) is just running the same command line there,
for example `powershell.exe -File indesign.ps1 status`.

## Safety

- Attaches only to a running instance; never launches InDesign.
- Refuses to act on "the active document" when several are open.
- Suppresses dialogs while it runs and restores your settings afterwards.
- Never saves or closes by itself. `save` always copies the file aside first, verifies the copy, then saves. PDF export never overwrites without `-Overwrite`.
- Reports `indesignExited` if the COM call fails and the process is gone.

## What it can and cannot do

Anything the InDesign scripting DOM exposes: frames, text and styles, tables, strokes
inside groups, pages, layers, links, export. It cannot edit the *inside* of placed
PDF/DWG/image files (those are not InDesign objects), and parent-page items need an
override before a page can change them.

Scripts run on InDesign's main thread, so the interface is unresponsive while one
runs. Keep calls short. PDF export uses the background-task API and does not block.

## Documentation

- [docs/rules.md](docs/rules.md): operating rules for scripting a live document
- [docs/crashes.md](docs/crashes.md): crash log and how to investigate one
- [docs/gotchas.md](docs/gotchas.md): ExtendScript and InDesign quirks

## Status

Early. Verified against InDesign 2026 (21.0.2) on Windows 11. No licence has been
chosen yet.
