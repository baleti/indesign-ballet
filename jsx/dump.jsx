// Describes the items on ONE page. Text is read per page and truncated
// (-MaxChars). Do not loop this over a whole large document in one call.
run(function () {
  var d = getDoc(), pg = getPage(d), max = ARGS.maxChars || 200, out = [];
  var items = pg.allPageItems;
  for (var i = 0; i < items.length; i++) {
    var it = items[i], type = it.constructor.name;
    if (/^(PDF|Image|EPS|PICT|WMF|ImportedPage|Movie|Sound)$/.test(type)) continue;
    var o = { type: type, id: it.id, layer: it.itemLayer.name, bounds: it.geometricBounds };
    if (it.label) o.label = it.label;
    if (type === "TextFrame") {
      o.overflows = it.overflows;
      try { o.style = it.paragraphs[0].appliedParagraphStyle.name; } catch (e) {}
      o.text = String(it.contents).replace(/[\r\n]+/g, " | ").substr(0, max);
    } else {
      try { if (it.graphics.length) o.link = it.graphics[0].itemLink.name; } catch (e2) {}
    }
    out.push(o);
  }
  return { doc: d.name, page: pg.name, units: "mm", items: out };
});
