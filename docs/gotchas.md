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
- **`strokeWeight = 0` turns a stroke ON.** On a frame whose stroke colour is None, assigning
  a weight of 0 switches a 1 pt black stroke back on. Set both together:
  `r.properties = { strokeColor: noneSwatch, strokeWeight: 0 }`. `NothingEnum.NOTHING` is
  rejected for colours; find the swatch named "None" in `doc.swatches`.
- **Do not reset a placed frame's object style** (`appliedObjectStyle` / `clearObjectStyleOverrides`):
  it resets the graphic's offset inside the frame. Create the frame with the right style from the start.
- **Crop a placed PDF** by sizing the frame to the region and setting the graphic's own
  `geometricBounds` to the whole sheet, offset so the region lands in the frame.
- **Placed PDF at a drawing scale:** a 1:100 @ A1 sheet placed at 50 % reads 1:200 @ A3, so 1 m
  is 5 mm. Useful for ruler-accurate overlays such as a ridge-height line.
- **`find`/`change` text** on one frame's `texts[0].changeText()` keeps its formatting and is safer
  than assigning `contents`.
- **`Page.pageColor`** is the Pages-panel colour label (`UIColors.RED`).
- **`Page.duplicate(LocationOptions.AFTER, page)`** copies a whole page within a document.
