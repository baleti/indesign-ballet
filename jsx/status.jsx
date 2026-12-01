run(function () {
  var docs = [];
  for (var i = 0; i < app.documents.length; i++) {
    var d = app.documents[i];
    docs.push({ name: d.name, path: d.saved ? d.fullName.fsName : null, saved: d.saved,
                modified: d.modified, pages: d.pages.length, windows: d.windows.length });
  }
  return { version: app.version, modal: app.modalState, documents: docs };
});
