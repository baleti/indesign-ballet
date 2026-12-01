// Shared helpers, prepended to every command. ExtendScript is ES3: no JSON,
// no Array.map/forEach/indexOf, no let/const, and nested ternaries misbehave.

function q(s) {
  return '"' + String(s)
    .replace(/\\/g, "\\\\").replace(/"/g, '\\"')
    .replace(/\r/g, "\\r").replace(/\n/g, "\\n").replace(/\t/g, "\\t")
    .replace(/[\u0000-\u001f\u0080-￿]/g, function (c) {
      return "\\u" + ("0000" + c.charCodeAt(0).toString(16)).slice(-4);
    }) + '"';
}

function toJSON(v) {
  var t = typeof v;
  if (v === null || v === undefined) return "null";
  if (t === "number") return isFinite(v) ? String(v) : "null";
  if (t === "boolean") return String(v);
  if (t === "string") return q(v);
  if (v instanceof Array) {
    var a = [];
    for (var i = 0; i < v.length; i++) a.push(toJSON(v[i]));
    return "[" + a.join(",") + "]";
  }
  var p = [];
  for (var k in v) if (v.hasOwnProperty(k) && typeof v[k] !== "function") p.push(q(k) + ":" + toJSON(v[k]));
  return "{" + p.join(",") + "}";
}

// Never act on "whatever is active": with several documents open the caller
// must name one.
function getDoc() {
  if (ARGS.doc) {
    var d = app.documents.itemByName(ARGS.doc);
    if (!d.isValid) throw new Error("no open document named " + ARGS.doc);
    return d;
  }
  if (app.documents.length === 1) return app.documents[0];
  if (app.documents.length === 0) throw new Error("no document is open");
  throw new Error("several documents are open, pass -Doc <name>");
}

function getPage(d) {
  if (!ARGS.page) throw new Error("pass -Page <page name>");
  var p = d.pages.itemByName(String(ARGS.page));
  if (!p.isValid) throw new Error("no page named " + ARGS.page);
  return p;
}

function linkStatus(l) {
  var s = l.status;
  if (s === LinkStatus.NORMAL) return "ok";
  if (s === LinkStatus.LINK_MISSING) return "missing";
  if (s === LinkStatus.LINK_OUT_OF_DATE) return "out-of-date";
  if (s === LinkStatus.LINK_INACCESSIBLE) return "inaccessible";
  return "other";
}

// Runs fn with dialogs suppressed and the user's settings restored afterwards.
// Always returns a JSON string: {ok:true,result:...} or {ok:false,error:...}.
function run(fn) {
  var sp = app.scriptPreferences, ui = sp.userInteractionLevel, mu = sp.measurementUnit, res;
  try {
    if (app.modalState) throw new Error("InDesign is busy: a dialog is open");
    sp.userInteractionLevel = UserInteractionLevels.NEVER_INTERACT;
    sp.measurementUnit = MeasurementUnits.MILLIMETERS;
    res = { ok: true, result: fn() };
  } catch (e) {
    res = { ok: false, error: String(e.message || e) };
  } finally {
    try { sp.userInteractionLevel = ui; sp.measurementUnit = mu; } catch (e2) {}
  }
  return toJSON(res);
}
