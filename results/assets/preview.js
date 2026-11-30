/* Preview wall: every clip loops silently (the input, then the target), shuffled on each visit, edge to edge. The column count follows the window width; every row is full and the wall fills at least
   one screen; clips play only while on screen. */
(function () {
  const clips = (window.PREVIEW || []).slice();
  const wall = document.getElementById("wall");
  const TILE = 240;
  for (let i = clips.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [clips[i], clips[j]] = [clips[j], clips[i]];
  }
  const seen = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) e.target.play().catch(() => {}); else e.target.pause();
  }), { rootMargin: "200px 0px" });
  let cols = 0;
  function tile(c) {
    const v = document.createElement("video");
    v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true; v.autoplay = true; v.preload = "auto";
    v.setAttribute("muted", ""); v.setAttribute("playsinline", "");
    v.poster = c.poster; v.src = c.src;
    return v;
  }
  function layout() {
    const width = wall.clientWidth || window.innerWidth;
    const n = Math.max(2, Math.round(width / TILE));
    if (n === cols || !clips.length) return;
    cols = n;
    const tileH = width / cols * 9 / 16;
    const rows = Math.max(Math.ceil(clips.length / cols), Math.ceil((window.innerHeight - wall.getBoundingClientRect().top) / tileH));
    seen.disconnect();
    wall.style.setProperty("--cols", cols);
    wall.replaceChildren(...Array.from({ length: rows * cols }, (_, k) => tile(clips[k % clips.length])));
    wall.querySelectorAll("video").forEach(v => seen.observe(v));
  }
  let timer = null;
  window.addEventListener("resize", () => { clearTimeout(timer); timer = setTimeout(() => { if (!wall.closest("main").hidden) layout(); }, 200); });
  document.addEventListener("viewshown", e => {
    if (e.detail !== "preview") return;
    layout();
    wall.querySelectorAll("video").forEach(v => { seen.unobserve(v); seen.observe(v); });
  });
})();
