(function (global) {
  "use strict";
  function init(onEnter) {
    const screen = document.getElementById("intro");
    const enter = document.getElementById("enter-button");
    const skip = document.getElementById("skip-intro");
    let done = false;
    function finish() { if (done) return; done = true; screen.classList.add("is-leaving"); global.setTimeout(() => { screen.hidden = true; onEnter(); }, 420); }
    enter.addEventListener("click", finish);
    skip.addEventListener("click", finish);
    return { finish };
  }
  global.ArchiveIntro = { init };
})(window);
