// This literal is inline in the document head: an SSR product link is usable
// before React hydrates. No request, cookie, user input or wait on the click.
// Retire the capture handler once the configured Google tag processes commands.
export const earlyProductClick = String.raw`
(function () {
  if (location.origin !== "https://landing.toptik.co.il" || window.ttEarlyPicks) return;
  var picks = window.ttEarlyPicks = new WeakSet();
  var links = new WeakMap();
  window.ttRestorePick = function (a) {
    var state = links.get(a);
    if (!state) return;
    links.delete(a);
    if (a.getAttribute("href") === state.marked) a.setAttribute("href", state.original);
  };
  function capture(e) {
    if (e.defaultPrevented || e.button !== (e.type === "auxclick" ? 1 : 0)) return;
    var m = /^\/(carousel|journal)(?:\/([a-z0-9][a-z0-9-]{0,98}))?\/?$/.exec(location.pathname);
    if (!m || (m[2] && m[1] !== "journal")) return;
    var a = e.target instanceof Element && e.target.closest("a[href]");
    if (!a || a.hasAttribute("download")) return;
    window.ttRestorePick(a);
    var orig = a.getAttribute("href"), u;
    try { u = new URL(a.href); } catch { return; }
    if (u.origin !== "https://www.toptik.co.il" || u.username || u.password ||
        !/^\/products\/[^/]+\/?$/.test(u.pathname)) return;
    var qs = u.search.slice(1).split("&").filter(function (part) {
      var key = new URLSearchParams(part).keys().next().value;
      return part && key !== "tt_from" && key !== "tt_article";
    });
    qs.push("tt_from=" + m[1]);
    if (m[2]) qs.push("tt_article=" + m[2]);
    u.search = qs.join("&");
    u.hash = "#tt-pick-v1" + u.hash.replace(/^#tt-pick-v1(?=#|$)/, "");
    var state = { original: orig, marked: u.href };
    links.set(a, state);
    a.setAttribute("href", state.marked);
    picks.add(e);
    setTimeout(function () {
      if (links.get(a) === state) window.ttRestorePick(a);
    }, 0);
  }
  document.addEventListener("click", capture, true);
  document.addEventListener("auxclick", capture, true);
  window.ttFinishEarlyPicks = function () {
    document.removeEventListener("click", capture, true);
    document.removeEventListener("auxclick", capture, true);
  };
})();
`;
