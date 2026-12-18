/* Preview only. Themes follow the device (pending owner decision); buttons force Oat or Espresso.
   Without JavaScript every state still shows, in Oat. */
(function () {
  var root = document.documentElement;
  var mq = window.matchMedia("(prefers-color-scheme: dark)");
  var q = /[?&]theme=(light|dark|device)/.exec(location.search);
  var choice = q && q[1];
  try { choice = choice || localStorage.getItem("le-preview-theme"); } catch (e) {}
  choice = choice || "device";
  function apply() {
    root.setAttribute("data-theme", choice === "device" ? (mq.matches ? "dark" : "light") : choice);
    document.querySelectorAll(".themes button").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.value === choice));
    });
  }
  apply();
  mq.addEventListener("change", apply);
  document.addEventListener("DOMContentLoaded", function () {
    var host = document.querySelector(".themes");
    if (host) {
      [["device", "Follow device"], ["light", "Oat"], ["dark", "Espresso"]].forEach(function (t) {
        var b = document.createElement("button");
        b.type = "button"; b.className = "rs-btn"; b.value = t[0]; b.textContent = t[1];
        b.onclick = function () {
          choice = t[0];
          try { localStorage.setItem("le-preview-theme", choice); } catch (e) {}
          apply();
        };
        host.appendChild(b);
      });
    }
    apply();
  });
})();
