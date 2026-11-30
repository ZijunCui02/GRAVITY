/* Dark by default; the choice is remembered when the browser allows it. */
(function () {
  const root = document.documentElement;
  let saved = null;
  try { saved = localStorage.getItem("theme"); } catch (e) { /* storage blocked: keep the default */ }
  root.dataset.theme = saved === "light" ? "light" : "dark";
  document.addEventListener("DOMContentLoaded", () => {
    const b = document.getElementById("theme");
    if (!b) return;
    const label = () => { b.textContent = root.dataset.theme === "dark" ? "Light mode" : "Dark mode"; };
    label();
    b.addEventListener("click", () => {
      root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
      try { localStorage.setItem("theme", root.dataset.theme); } catch (e) { /* ignore */ }
      label();
    });
  });
})();
