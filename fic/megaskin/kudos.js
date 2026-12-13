/* Kudos buttons and the "Found a bug?" box.
   A kudos click sends the page's name to a Google Form in the background.
   The totals come from the form's published sheet, which can lag a few minutes.
   One kudos per page per browser (kept in this browser only).

   <p class="kd-box kd-row" data-kudos="Megaskin: Chapter 1" data-kudos-total="Megaskin"></p>
     a kudos button and the total of every row whose page starts with "Megaskin"
   <div class="kd-tool" data-tool="Fic Builder"></div>
     the box at the end of a tool: an extra kudos (counted as "Tool: Fic Builder")
     and a link to the feedback page with the tool and "Bug" already picked */
(function () {
  var SEND = "https://docs.google.com/forms/d/e/1FAIpQLSfSey6gWd3IgvlFg9gvspZeMGmw70STb7c3YMCjOpjJx77tww/formResponse";
  var FIELD = "entry.1003103059";
  var SHEET = "https://docs.google.com/spreadsheets/d/e/2PACX-1vTWqL9lRu_JSiBCzH5fvIkK0XqKCQi3-A_6-Rz1_JW-vvw5vtJeYshnZJsWkimfwtoUVxc14rPt2iiB/pub?gid=58572684&single=true&output=csv";
  var HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 21s-7.5-4.6-9.6-9.1C.9 8.6 3 5 6.6 5c2.2 0 3.6 1.2 4.4 2.5h2C13.8 6.2 15.2 5 17.4 5 21 5 23.1 8.6 21.6 11.9 19.5 16.4 12 21 12 21z"/></svg>';

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  }
  function given(page) {
    try { return localStorage.getItem("kudos:" + page) === "yes"; } catch (e) { return false; }
  }
  function remember(page) {
    try { localStorage.setItem("kudos:" + page, "yes"); } catch (e) {}
  }

  // The Page column of the published sheet (Timestamp, Page).
  var pages = null;
  function parseCsv(text) {
    var rows = [], row = [], cell = "", quoted = false;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (quoted) {
        if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
        else if (c === '"') quoted = false;
        else cell += c;
      } else if (c === '"') quoted = true;
      else if (c === ",") { row.push(cell); cell = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(cell); rows.push(row); row = []; cell = "";
      } else cell += c;
    }
    if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
    return rows.slice(1).map(function (r) { return (r[1] || "").trim(); });
  }
  function total(name) {
    var n = 0;
    pages.forEach(function (p) { if (p === name || p.indexOf(name + ":") === 0) n++; });
    return n;
  }
  function showCount(el) {
    if (!pages) return;
    var n = total(el.getAttribute("data-kudos-total")) + (+el.getAttribute("data-extra") || 0);
    el.textContent = n === 1 ? "1 kudos" : n + " kudos";
  }

  function button(page, totalName, where) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "kd-soft kd-btn";
    b.innerHTML = HEART + "<span>Kudos</span>";
    var count = document.createElement("span");
    count.className = "kd-count";
    count.setAttribute("aria-live", "polite");
    count.setAttribute("data-kudos-total", totalName);
    function pressed(on) {
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.lastChild.textContent = on ? "Thank you!" : "Kudos";
    }
    pressed(given(page));
    b.addEventListener("click", function () {
      if (given(page)) return;
      remember(page);
      pressed(true);
      count.setAttribute("data-extra", "1");
      showCount(count);
      var body = new URLSearchParams();
      body.append(FIELD, page);
      fetch(SEND, { method: "POST", mode: "no-cors", body: body }).catch(function () {});
    });
    where.appendChild(b);
    where.appendChild(document.createTextNode(" "));
    where.appendChild(count);
    return count;
  }

  var counts = [];
  Array.prototype.forEach.call(document.querySelectorAll(".kd-box[data-kudos]"), function (box) {
    var page = box.getAttribute("data-kudos");
    counts.push(button(page, box.getAttribute("data-kudos-total") || page, box));
  });
  Array.prototype.forEach.call(document.querySelectorAll(".kd-tool[data-tool]"), function (box) {
    var tool = box.getAttribute("data-tool");
    box.innerHTML =
      '<div><p>Found this helpful? Leave an extra kudos.</p><p class="kd-row"></p></div>' +
      '<div><p>Found a bug? Let me know.</p><a class="kd-soft" href="feedback.html?about=Bug&amp;where=' +
      esc(encodeURIComponent(tool)) + '">Report a bug</a></div>';
    counts.push(button("Tool: " + tool, "Tool: " + tool, box.querySelector(".kd-row")));
  });

  if (counts.length && window.fetch) {
    fetch(SHEET).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.text();
    }).then(function (text) {
      pages = parseCsv(text);
      counts.forEach(showCount);
    }).catch(function () {});
  }
})();
