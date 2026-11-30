/* Case study: one pair at a time. Every clip has its spectrogram right below it on the same time axis (the longest
   clip of the pair). Drag on a card to scrub, click the picture to play or pause, click the spectrogram to play from
   there; Space plays or pauses. Starting a clip stops every other one. */
(function () {
  const D = window.CASES;
  // Best first, four per row; the paper's dagger marks the methods fine-tuned on IsaacWave.
  const METHODS = [
    ["gravity", "GRAVITY (ours)"], ["gemini", "Gemini Omni Flash"], ["minimax_h3", "MiniMax H3"], ["void_mmaudio_ft", "VOID† + MMAudio"],
    ["instructav2av_ft", "InstructAV2AV†"], ["void_hvf_ft", "VOID† + HunyuanVideo-Foley"], ["void_mmaudio", "VOID + MMAudio"],
    ["void_hvf", "VOID + HunyuanVideo-Foley"],
    ["objwiper_mmaudio", "Object-WIPER + MMAudio"], ["iclora_samaudio", "LTX-2.5 IC-LoRA + SAM Audio"], ["aved", "AVED"],
    ["instructav2av", "InstructAV2AV"],
  ];
  const SETS = [["sim", "Simulation"], ["real", "Real recordings"]];
  const ICON_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5v14l11-7z"/></svg>';
  const ICON_PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>';
  const $ = id => document.getElementById(id);
  const firstOf = list => list.findIndex(p => !p.empty);
  let set = "real", idx = 0, last = null;

  function parseHash() {
    const m = location.hash.match(/^#case\/(sim|real)\/(.+)$/);
    if (!m) return;
    const i = D[m[1]].findIndex(p => p.slug === m[2] && !p.empty);
    if (i >= 0) { set = m[1]; idx = i; }
  }

  function card(key, name, pair, ours) {
    const c = document.createElement("div");
    c.className = "card";
    if (!pair.has.includes(key)) {
      c.innerHTML = `<div class="vid"><span class="tag">${name}</span><div class="missing">not yet available</div></div>`;
      return c;
    }
    const base = `assets/media/case/${set}/${pair.slug}/${key}`;
    c.innerHTML = `<div class="vid"><video preload="metadata" playsinline poster="${base}.jpg" src="${base}.mp4"></video>
        <span class="tag${ours ? " ours" : ""}">${name}</span>
        <button class="pb" type="button" aria-label="Play">${ICON_PLAY}</button><span class="tm">0.00 s</span></div>
      <div class="bar"><div class="fill"></div></div>
      <div class="spec"><img src="${base}_spec.jpg" alt="" draggable="false"><div class="head"></div></div>`;
    player(c, pair.span);
    return c;
  }

  /* Drag left or right anywhere on the card (picture, bar or spectrogram) to scrub, the card's width being the pair's
     time span; a click without dragging plays or pauses on the picture, and seeks and plays below it. */
  function player(c, span) {
    const v = c.querySelector("video"), pb = c.querySelector(".pb"), tm = c.querySelector(".tm");
    const fill = c.querySelector(".fill"), head = c.querySelector(".head");
    let raf = 0, drag = null;
    const place = t => {
      const pct = `${Math.min(100, 100 * t / span)}%`;
      fill.style.width = pct; head.style.left = pct; tm.textContent = `${t.toFixed(2)} s`;
    };
    const loop = () => { place(v.currentTime); if (!v.paused && !v.ended) raf = requestAnimationFrame(loop); };
    const state = on => { c.classList.toggle("playing", on); pb.innerHTML = on ? ICON_PAUSE : ICON_PLAY; pb.setAttribute("aria-label", on ? "Pause" : "Play"); };
    v.addEventListener("play", () => { last = v; state(true); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); });
    v.addEventListener("pause", () => { state(false); cancelAnimationFrame(raf); place(v.currentTime); });
    v.addEventListener("ended", () => { state(false); cancelAnimationFrame(raf); place(v.currentTime); });
    v.addEventListener("seeked", () => place(v.currentTime));
    v.addEventListener("loadedmetadata", () => place(v.currentTime));
    pb.addEventListener("click", e => { e.stopPropagation(); toggle(v); });
    c.addEventListener("dragstart", e => e.preventDefault());
    const seekTo = x => {
      const r = c.getBoundingClientRect();
      const t = Math.max(0, Math.min(1, (x - r.left) / r.width)) * span;
      v.currentTime = Math.min(t, Math.max(0, (v.duration || span) - 0.01));
      place(v.currentTime);
    };
    c.addEventListener("pointerdown", e => {
      last = v;
      if (e.button !== 0 || e.target.closest(".pb")) return;
      drag = { x: e.clientX, moved: false, was: !v.paused && !v.ended, below: !!e.target.closest(".bar, .spec") };
      try { c.setPointerCapture(e.pointerId); } catch (err) { /* without capture the drag still follows the card */ }
    });
    c.addEventListener("pointermove", e => {
      if (!drag) return;
      if (!drag.moved && Math.abs(e.clientX - drag.x) > 4) { drag.moved = true; v.pause(); c.classList.add("scrubbing"); }
      if (drag.moved) seekTo(e.clientX);
    });
    c.addEventListener("pointerup", e => {
      if (!drag) return;
      const d = drag; drag = null; c.classList.remove("scrubbing");
      if (d.moved) { if (d.was) v.play().catch(() => {}); }
      else if (d.below) { seekTo(e.clientX); if (v.paused) v.play().catch(() => {}); }
      else toggle(v);
    });
    c.addEventListener("pointercancel", () => { drag = null; c.classList.remove("scrubbing"); });
  }

  function toggle(v) {
    if (v.paused || v.ended) {
      if (v.ended || v.currentTime >= (v.duration || 0) - 0.02) v.currentTime = 0;
      v.play().catch(() => {});
    } else v.pause();
  }

  /* Space plays or pauses the clip last played or clicked (the input before that) instead of scrolling the page; on
     the tl;dr view it plays or pauses the video. A focused video keeps its own Space handling. */
  document.addEventListener("keydown", e => {
    if ((e.code !== "Space" && e.key !== " ") || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target;
    if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "VIDEO" || t.isContentEditable)) return;
    if (e.repeat) { e.preventDefault(); return; }
    let m = null;
    if (!$("view-case").hidden) m = (last && document.contains(last)) ? last : document.querySelector("#clips video");
    else if (!$("view-tldr").hidden) m = document.querySelector("#view-tldr video");
    if (!m) return;
    e.preventDefault();
    toggle(m);
  });

  // One sound at a time: starting a clip of the case study or the tl;dr video stops the others; the silent clips of
  // the preview wall keep playing together.
  document.addEventListener("play", e => {
    const t = e.target;
    if (!(t instanceof HTMLMediaElement) || t.closest("#wall")) return;
    document.querySelectorAll("#clips video, #view-tldr video").forEach(m => { if (m !== t && !m.paused) m.pause(); });
  }, true);

  function render() {
    document.querySelectorAll("#clips video").forEach(v => { v.pause(); v.removeAttribute("src"); v.load(); });
    const pair = D[set][idx];
    history.replaceState(null, "", `#case/${set}/${pair.slug}`);
    $("sets").replaceChildren(...SETS.map(([k, n]) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "pill" + (k === set ? " on" : ""); b.textContent = n;
      b.addEventListener("click", () => { if (k !== set) { set = k; idx = firstOf(D[k]); render(); } });
      return b;
    }));
    $("pairs").replaceChildren(...D[set].map((p, i) => {
      const b = document.createElement("button");
      b.type = "button";
      if (p.empty) { b.className = "empty"; b.disabled = true; b.innerHTML = `<i></i><span>&nbsp;</span>`; return b; }
      b.className = i === idx ? "on" : "";
      b.innerHTML = `<img src="assets/media/case/${set}/${p.slug}/input.jpg" alt=""><span>${p.label}</span>`;
      b.addEventListener("click", () => { if (i !== idx) { idx = i; render(); } });
      return b;
    }));
    const cut = pair.caption.search(/\.\s/);
    const first = cut < 0 ? pair.caption : pair.caption.slice(0, cut + 1), rest = cut < 0 ? "" : pair.caption.slice(cut + 2).trim();
    $("instr").replaceChildren();
    const h = document.createElement("h2"); h.textContent = first; $("instr").append(h);
    if (rest) { const q = document.createElement("p"); q.textContent = rest; $("instr").append(q); }
    const clips = $("clips");
    clips.replaceChildren();
    const g0 = document.createElement("div");
    g0.className = "grid two";
    g0.append(card("input", "Input", pair), card("target", "Target", pair));
    clips.append(g0);
    const g = document.createElement("div");
    g.className = "grid four methods";
    g.append(...METHODS.map(([k, n]) => card(k, n, pair, k === "gravity")));
    const foot = document.createElement("p");
    foot.className = "foot";
    foot.textContent = "†Fine-tuned on IsaacWave.";
    clips.append(g, foot);
    last = null;
  }

  let shown = false;
  document.addEventListener("viewshown", e => {
    if (e.detail !== "case") return;
    const deep = /^#case\/(sim|real)\//.test(location.hash);
    parseHash();
    if (!shown || deep) { shown = true; render(); }
  });
})();
