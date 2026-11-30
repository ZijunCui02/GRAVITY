/* One page, three views: the menu (and the address's #) picks one; videos of the hidden views stop. */
(function () {
  const views = ["preview", "tldr", "case"];
  function show() {
    const name = (location.hash.match(/^#(preview|tldr|case)/) || [, "preview"])[1];
    views.forEach(v => {
      const el = document.getElementById("view-" + v);
      const on = v === name;
      if (!on) el.querySelectorAll("video").forEach(x => x.pause());
      el.hidden = !on;
    });
    document.querySelectorAll("nav.links a[data-view]").forEach(a => a.classList.toggle("active", a.dataset.view === name));
    document.dispatchEvent(new CustomEvent("viewshown", { detail: name }));
  }
  window.addEventListener("hashchange", show);
  show();
})();
