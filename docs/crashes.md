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
| 2 | 2026-12-02 ~07:30 | InDesign 2026 (21.0.2.2) | hang, not a crash: "Not Responding", one core pinned at 100%, no fault in the Windows log; killed by hand | script listing one page's items, reading `contents` of every text frame on it | suspected, not proven, see below |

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

### 2. 2026-12-02, hang after a page-level text read

**Sequence**
1. The document had been recovered after entry 1 and worked normally: saves, a PDF
   export and many small calls all succeeded.
2. A script then looped over every item on one page and, for each text frame,
   read `contents` (and `texts[0].fillColor`). The page carries several large
   placed PDFs.
3. The call returned nothing and timed out. Three further calls, including plain
   `status`, timed out too. The window looked normal at first, later Windows
   reported it as Not Responding. CPU stayed at one full core (8 s of CPU in 8 s)
   and memory was normal (about 3.5 GB). The Windows log had no new fault.
4. Waiting did not help. The process was force-killed. The recovery folder could
   not be copied while the process was alive (files locked), so it was copied
   again after the kill. The restart reopened the document with all edits.

**What is known.** Everything before that script worked. A script that read only
the graphic lines of the same page, run after the restart, finished instantly. So
the lines are not the problem; the text-frame read is the odd one out.

**What is not known.** Whether the text read is the cause. Other candidates:
the user editing at the same moment (a modal or in-progress edit state can stall
scripting), and the document being unhealthy after entry 1 (the recovered file
was about 500 MB after its first save, against about 40 MB before).

**Not tried.** Repeating the script on a copy to see if it reproduces. It was left
alone on purpose, since a repeat can hang the live session again.

**Note on diagnosis.** A hung InDesign looks like a live one: the process is
present and the window may respond. Check `Responding` and sample CPU twice, a few
seconds apart. A busy core with no progress means it is stuck inside a script, not
waiting for you; do not pile more calls on it.

**Rules adopted because of it:** see [rules.md](rules.md), items 3, 10 and 11.
