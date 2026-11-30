/* back-home.js — add to every sub-page (hate-speech.html, cosp.html, ...) just before </body>:
   <script src="back-home.js" defer></script>   */
(function () {
  if (document.getElementById("home")) return;   // never on the main page
  var a = document.createElement("a");
  a.href = "index.html"; a.textContent = "\u2190 MAIN"; a.setAttribute("aria-label", "Back to the main page");
  a.style.cssText = "position:fixed;left:16px;bottom:16px;z-index:9999;padding:10px 12px;border:2px solid #fff;background:#000;color:#fff;text-decoration:none;font:400 9px/1.4 'Press Start 2P',monospace;box-shadow:3px 3px 0 rgba(128,128,128,.6)";
  document.body.appendChild(a);
})();
