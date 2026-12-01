// Exports one page to PNG so a change can be checked by eye.
run(function () {
  var d = getDoc(), pg = getPage(d);
  if (!ARGS.out) throw new Error("pass -Out <png path>");
  var f = new File(ARGS.out), pp = app.pngExportPreferences;
  var old = [pp.pngExportRange, pp.pageString, pp.exportResolution];
  try {
    pp.pngExportRange = PNGExportRangeEnum.EXPORT_RANGE;
    pp.pageString = pg.name;
    pp.exportResolution = ARGS.dpi || 90;
    d.exportFile(ExportFormat.PNG_FORMAT, f, false);
  } finally {
    pp.pngExportRange = old[0]; pp.pageString = old[1]; pp.exportResolution = old[2];
  }
  return { file: f.fsName, exists: f.exists };
});
