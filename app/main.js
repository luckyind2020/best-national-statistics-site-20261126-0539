/* NusaStat bootstrap — wire the year picker, the router, and the views. */
"use strict";

(function () {
  const select = document.getElementById("yearSelect");

  function rerender() {
    VIEWS.setYear(select.value);
    VIEWS.render(location.hash);
  }

  select.addEventListener("change", rerender);
  window.addEventListener("hashchange", () => VIEWS.render(location.hash));
  VIEWS.bind();
  VIEWS.render(location.hash);
})();
