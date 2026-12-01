// Background PDF export: InDesign stays usable. Refuses to overwrite.
run(function () {
  var d = getDoc();
  var f;
  if (ARGS.out) f = new File(ARGS.out);
  else if (d.saved) f = new File(d.filePath.fsName + "/" + d.name.replace(/\.indd$/i, "") + ".pdf");
  else throw new Error("unsaved document: pass -Out <pdf path>");
  if (f.exists && !ARGS.overwrite) throw new Error("already exists, not overwriting: " + f.fsName);
  var preset = app.pdfExportPresets.itemByName(ARGS.preset || "[High Quality Print]");
  if (!preset.isValid) throw new Error("no such PDF preset: " + ARGS.preset);
  var e = app.pdfExportPreferences, old = [e.pageRange, e.exportReaderSpreads, e.viewPDF];
  try {
    e.pageRange = ARGS.pageRange ? ARGS.pageRange : PageRange.ALL_PAGES;
    e.exportReaderSpreads = false;
    e.viewPDF = false;
    d.asynchronousExportFile(ExportFormat.PDF_TYPE, f, false, preset);
  } finally {
    e.pageRange = old[0]; e.exportReaderSpreads = old[1]; e.viewPDF = old[2];
  }
  return { started: f.fsName, preset: preset.name };
});
