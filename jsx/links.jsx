// Lists links that are not "ok" (all links with -All). Reads no text.
run(function () {
  var d = getDoc(), out = [];
  for (var i = 0; i < d.links.length; i++) {
    var l = d.links[i], st = linkStatus(l);
    if (st === "ok" && !ARGS.all) continue;
    var page = null;
    try { page = l.parent.parent.parentPage.name; } catch (e) {}
    var path = null;
    try { path = l.filePath; } catch (e2) {}
    out.push({ name: l.name, status: st, page: page, path: path });
  }
  return { doc: d.name, total: d.links.length, links: out };
});
