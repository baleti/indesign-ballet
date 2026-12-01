# Gotchas

- **ExtendScript is ES3.** No `JSON`, `Array.map/forEach/indexOf`, `let/const`. Nested
  ternaries evaluate wrongly (we mislabelled link statuses that way): use `if/else`.
- **Return value.** `DoScript` returns the value of the last expression, as a string.
  The CLI wraps everything so that value is always a JSON string.
- **Units.** Measurements come back in the document's ruler units. Commands set
  millimetres for the duration of the call and restore it.
- **Hidden documents.** `app.open(file, false)` loads a document with no window
  (`windows.length == 0`). IDML opens as `Untitled-N`; its content can be on a later
  page. It still appears in `app.documents`, still blocks while loading, and must be
  closed explicitly.
- **Copying between documents.** `item.duplicate(page)` copies straight across, keeps
  position, text, links and styles (styles match by name), and uses no clipboard.
  It may create an empty layer in the target: delete it, and set `itemLayer` yourself.
- **Dialogs.** Missing links/fonts raise dialogs that block COM. The CLI sets
  `NEVER_INTERACT` for the call and restores it.
- **PDF export.** `asynchronousExportFile` keeps the UI usable. Set the page range and
  reader-spreads preference explicitly, and restore them afterwards.
- **Scripts run on the UI thread.** Long calls freeze the interface.
- **Page names are strings.** Use the name from the Pages panel, not an index.
- **Status codes.** `LinkStatus` values are four-character codes as numbers; compare
  against the enum, not literals.
