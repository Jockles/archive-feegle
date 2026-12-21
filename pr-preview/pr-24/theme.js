// Light and dark mode for jockles.com.
// The site follows the reader's browser/device setting, and changes with it.
// The toggle overrides it, remembered in this browser only. Toggling back to
// match the device, or the device setting changing, goes back to following it.
(function () {
  var root = document.documentElement;
  var media = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  var saved = null;
  try { saved = localStorage.getItem("theme"); } catch (e) {}
  if (saved === "light" || saved === "dark") root.setAttribute("data-theme", saved);

  function device() {
    return media && media.matches ? "dark" : "light";
  }

  function current() {
    return root.getAttribute("data-theme") || device();
  }

  function follow() {
    root.removeAttribute("data-theme");
    try { localStorage.removeItem("theme"); } catch (e) {}
  }

  // When the device switches between light and dark, follow it again.
  var relabel = function () {};
  if (media) {
    var changed = function () { follow(); relabel(); };
    if (media.addEventListener) media.addEventListener("change", changed);
    else if (media.addListener) media.addListener(changed);
  }

  // Draft previews live under /pr-preview/. Keep them out of search
  // engines and label them so a draft is never mistaken for the real site.
  var draft = location.pathname.indexOf("/pr-preview/") !== -1;
  if (draft) {
    var robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex, nofollow";
    document.head.appendChild(robots);
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (draft) {
      var banner = document.createElement("p");
      banner.className = "draft-banner";
      banner.textContent = "Draft preview \u2013 not published yet";
      document.body.insertBefore(banner, document.body.firstChild);
    }
    var header = document.querySelector("header");
    if (!header) return;
    var button = document.createElement("button");
    button.type = "button";
    button.className = "theme-toggle";
    function label() {
      var dark = current() === "dark";
      button.textContent = dark ? "☀ Light mode" : "☾ Dark mode";
      button.setAttribute("aria-pressed", dark ? "true" : "false");
    }
    button.addEventListener("click", function () {
      var next = current() === "dark" ? "light" : "dark";
      if (next === device()) {
        follow();
      } else {
        root.setAttribute("data-theme", next);
        try { localStorage.setItem("theme", next); } catch (e) {}
      }
      label();
    });
    relabel = label;
    label();
    header.appendChild(button);
  });
})();
