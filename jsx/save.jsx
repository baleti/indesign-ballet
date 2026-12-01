// Two phases so the caller can back the file up in between.
//   phase "info": report path / saved / modified (no change)
//   phase "save": save the document in place
run(function () {
  var d = getDoc();
  if (ARGS.phase === "save") {
    if (!d.saved) throw new Error("document has never been saved: use Save As in InDesign first");
    d.save();
    return { saved: true, modified: d.modified, path: d.fullName.fsName };
  }
  return { saved: d.saved, modified: d.modified, path: d.saved ? d.fullName.fsName : null, name: d.name };
});
