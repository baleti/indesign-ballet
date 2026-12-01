// Runs arbitrary ExtendScript. `doc` is the target document (or null).
// With -Undo "name" the whole script becomes ONE undo step.
run(function () {
  var doc = null;
  try { doc = getDoc(); } catch (e) {}
  var code = ARGS.code;
  if (!code && ARGS.file) {
    var f = new File(ARGS.file);
    if (!f.exists) throw new Error("script not found: " + ARGS.file);
    f.encoding = "UTF-8"; f.open("r"); code = f.read(); f.close();
  }
  if (!code) throw new Error("pass -Code <script> or -File <script.jsx>");
  var r;
  if (ARGS.undo) {
    app.doScript(function () { r = eval(code); }, ScriptLanguage.JAVASCRIPT, [], UndoModes.ENTIRE_SCRIPT, ARGS.undo);
  } else {
    r = eval(code);
  }
  return r === undefined ? null : r;
});
