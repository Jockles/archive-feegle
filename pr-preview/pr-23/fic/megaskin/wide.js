/* "Use the full width" on the Fic Builder and Profile Maker: on a wide screen the page spreads
   across the whole window instead of a column in the middle. On by default; the choice is kept
   in this browser only. The switch is hidden on phones and tablets, where it makes no difference. */
(function () {
  var KEY = "tools-full-width", root = document.documentElement;
  var on = true;
  try { on = localStorage.getItem(KEY) !== "no"; } catch (e) {}
  root.classList.toggle("wide", on);
  document.addEventListener("DOMContentLoaded", function () {
    var box = document.getElementById("wide-switch");
    if (!box) return;
    box.checked = on;
    box.addEventListener("change", function () {
      on = box.checked;
      root.classList.toggle("wide", on);
      try { localStorage.setItem(KEY, on ? "yes" : "no"); } catch (e) {}
    });
  });
})();
