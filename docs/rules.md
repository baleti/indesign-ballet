# Operating rules

These exist because of real crashes (see [crashes.md](crashes.md)). The CLI enforces
the ones it can; the rest are discipline for whoever is scripting.

1. **Back up before saving.** Saving is fine, but only after a fresh backup: `indesign.ps1 save` copies the file aside and verifies it before saving. Before anything risky, make sure other open documents are saved too, because a crash takes down all of InDesign.
2. **Dry-run on a copy.** Run a new or heavy script first on a hidden copy of the
   file (`app.open(copy, false)`), then on the real document.
3. **Small calls.** One page or one job per call. Never read the text of a whole
   large document in one call; page by page, with a pause. Do not read text
   `contents` on pages that carry large placed graphics; read geometry, labels and
   layer names, which has been safe in every case so far (crashes.md, entries 1
   and 2).
4. **Name the document.** Never act on "the active document" when several are open
   (the CLI refuses without `-Doc`).
5. **One undo step per edit** (`run -Undo "name"`), so a single Ctrl+Z reverts it.
6. **Check your own work.** Export a page PNG after a change and look at it.
7. **Keep a source document open** until copied items are final; close only the
   document you opened (hidden documents have `windows.length == 0` and are easy to
   leave behind).
8. **Stop on the first failure.** After any error, check that InDesign is alive and
   responsive (`status`) before trying again. If it died, copy the recovery folder
   before relaunching, then log it in crashes.md.
9. **Never launch InDesign implicitly.** Attach to a running instance only.
10. **When a call times out, do not retry.** Check `Responding` and sample CPU
    twice a few seconds apart. A busy core with no progress means the earlier
    script is still running or stuck; more calls make it worse. Tell the user and
    wait, instead of sending `status` in a loop.
11. **Before killing a hung InDesign**, save what can be saved, then copy the
    recovery folder aside. It is locked while the process lives, so copy it again
    after the kill. Only kill when the user has agreed to it.
