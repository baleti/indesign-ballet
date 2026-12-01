# Crash log

Every time InDesign dies while being driven by this tool, add an entry here.
Even a guess is useful: patterns only show up when the entries sit side by side.

## How to investigate one

```powershell
# the fault, from the Windows Application log (or: indesign.ps1 crashes)
Get-WinEvent -FilterHashtable @{LogName='Application'; Id=1000} |
  ? { $_.Message -match 'InDesign' } | select -First 3 TimeCreated, Message | fl

# unsaved work lives here until InDesign is started again; COPY it before relaunching
"$env:LOCALAPPDATA\Adobe\InDesign\Version <n>\<locale>\Caches\InDesign Recovery"
```

Symptoms seen from the caller: `0x800706BE` / "The remote procedure call failed"
means the process is gone. `E_FAIL` can be an ordinary script error, but see
entry 1: it can also be the first sign of a document that is about to crash.

## Entries

| # | When | Version | Fault | Doing what | Cause |
|---|---|---|---|---|---|
| 1 | 2026-12-01 20:58 | InDesign 2026 (21.0.2.2) | access violation `0xc0000005` in `TEXT.RPLN` (the text engine) | script reading the text of every frame on all 50 pages, plus every link, in one call | unconfirmed, two hypotheses below |

### 1. 2026-12-01 20:58, text engine access violation

**Sequence**
1. A hidden copy of an IDML file was opened (`app.open(file, false)`), 11 items were
   copied from it onto a page of the live document with `item.duplicate(page)`,
   the hidden document was closed, and an empty layer the copy created was removed.
   Both documents stayed responsive; a PNG export and per-page item listings of the
   result worked afterwards.
2. A survey script then read `contents` of every text frame on every page. It
   failed once with `E_FAIL` (no crash).
3. The same survey, slightly changed (added `allGraphics` / `itemLink`), made
   InDesign exit: `0x800706BE` to the caller, fault in `TEXT.RPLN` in the log.

**Hypotheses**
- **H1, the copied frames.** The frames came from a document that was closed
  straight afterwards. Whole-document text reads worked before the copy and failed
  after it; the only new text frames were the copied ones.
- **H2, the sweep itself.** Reading all text in a large document in one call is
  heavy, and a text-engine fault under that load would not need H1.

**Not yet tried** to separate them: run the same sweep on a copy of the document
from before step 1 (H2 alone would still crash it), and read only the copied frames
on a scratch copy (H1).

**Recovery** worked: starting InDesign again reopened the document including edits
made 12 seconds before the crash. The recovery folder was copied aside first.

**Rules adopted because of it:** see [rules.md](rules.md).
