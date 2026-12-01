// Stories with overset text: the page of the last frame in the thread.
run(function () {
  var d = getDoc(), out = [];
  for (var i = 0; i < d.stories.length; i++) {
    var st = d.stories[i];
    if (!st.overflows) continue;
    var tc = st.textContainers, page = null, id = null;
    if (tc.length) {
      var last = tc[tc.length - 1];
      id = last.id;
      try { page = last.parentPage ? last.parentPage.name : null; } catch (e) {}
    }
    out.push({ story: st.id, frame: id, page: page, characters: st.length });
  }
  return { doc: d.name, overset: out };
});
