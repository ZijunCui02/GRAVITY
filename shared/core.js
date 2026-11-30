/* GRAVITY site: the interactive pieces every design shares.
   - One sound at a time: a piece that starts playing with sound claims the audio, and the previous owner stops.
   - G.compare: a before/after slider over two clips kept in sync, their spectrograms below on the same time axis
     (the pair's longest clip); a click on a spectrogram plays from there with that clip's sound.
   - G.grid: one card per method with its spectrogram; a click plays that card with its sound.
   - G.loop: a muted looping clip with a speaker button.
   - G.wall: an edge-to-edge wall of silent loops that play only while on screen.
   - G.film: the tl;dr film in an overlay.
   Space plays or pauses the piece last touched. Data: window.CASES (shared/data.js). */
(function () {
  const MEDIA = window.G_MEDIA || "../media/";
  const METHODS = [
    ["gravity", "GRAVITY (ours)"], ["gemini", "Gemini Omni Flash"], ["minimax_h3", "MiniMax H3"],
    ["void_mmaudio_ft", "VOID† + MMAudio"], ["instructav2av_ft", "InstructAV2AV†"],
    ["void_hvf_ft", "VOID† + HunyuanVideo-Foley"], ["void_mmaudio", "VOID + MMAudio"],
    ["void_hvf", "VOID + HunyuanVideo-Foley"], ["objwiper_mmaudio", "Object-WIPER + MMAudio"],
    ["iclora_samaudio", "LTX-2.5 IC-LoRA + SAM Audio"], ["aved", "AVED"], ["instructav2av", "InstructAV2AV"],
  ];
  const G = (window.G = {});
  G.METHODS = METHODS;
  G.LABEL = Object.assign({ input: "Input", target: "Target", gravity: "GRAVITY" }, Object.fromEntries(METHODS.slice(1)));
  G.LABEL_LONG = Object.assign({}, G.LABEL, { gravity: "GRAVITY (ours)" });
  G.src = (set, slug, key, ext) => `${MEDIA}case/${set}/${slug}/${key}${ext}`;
  G.pair = (set, slug) => (window.CASES[set] || []).find(p => p.slug === slug);
  G.short = (text, n) => {
    const s = text.split(/(?<=\.)\s+/);
    return s.slice(0, n || 2).join(" ");
  };
  const ICON = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5.5v13l10.5-6.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 5h3.6v14H7zm6.4 0H17v14h-3.6z"/></svg>',
    on: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 9.5h3.6L12 5.6v12.8l-4.4-3.9H4z"/><path d="M15.3 8.8a4.6 4.6 0 0 1 0 6.4M17.8 6.4a8 8 0 0 1 0 11.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    off: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 9.5h3.6L12 5.6v12.8l-4.4-3.9H4z"/><path d="M15.5 9.5l5 5m0-5l-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  };
  G.ICON = ICON;

  /* one sound at a time */
  let owner = null, focus = null;
  G.claim = o => { if (owner && owner !== o && owner.release) owner.release(); owner = o; };
  G.focus = o => { focus = o; };
  document.addEventListener("keydown", e => {
    if (e.code !== "Space" || !focus || /INPUT|TEXTAREA|BUTTON|SELECT/.test(document.activeElement.tagName)) return;
    e.preventDefault();
    focus.toggle();
  });
  const el = (tag, cls, html) => { const x = document.createElement(tag); if (cls) x.className = cls; if (html != null) x.innerHTML = html; return x; };
  const video = (src, poster) => {
    const v = el("video");
    v.playsInline = true; v.setAttribute("playsinline", ""); v.preload = "auto"; v.muted = true; v.setAttribute("muted", "");
    if (poster) v.poster = poster;
    v.src = src;
    return v;
  };
  const fmt = t => (Math.max(0, t) || 0).toFixed(1);

  /* G.compare(root, {set, slug, left, right, specs, hear, start}) */
  G.compare = function (root, opt) {
    const o = Object.assign({ left: "input", right: "gravity", specs: ["input", "gravity", "target"], hear: ["input", "gravity", "target"], split: 0.5 }, opt);
    const pair = G.pair(o.set, o.slug);
    root.classList.add("g-cmp");
    root.innerHTML = "";
    const stage = el("div", "g-stage");
    const keys = Array.from(new Set([o.left, o.right].concat(o.hear)));
    const vids = {};
    keys.forEach(k => { vids[k] = video(G.src(o.set, o.slug, k, ".mp4"), G.src(o.set, o.slug, k, ".jpg")); });
    const clip = el("div", "g-clip");
    stage.append(vids[o.left]);
    clip.append(vids[o.right]);
    stage.append(clip);
    keys.filter(k => k !== o.left && k !== o.right).forEach(k => { vids[k].className = "g-hidden"; stage.append(vids[k]); });
    const handle = el("div", "g-handle", '<span class="g-knob"><i></i><i></i></span>');
    const tl = el("div", "g-tag g-tag-l", G.LABEL[o.left]), tr = el("div", "g-tag g-tag-r", G.LABEL[o.right]);
    const big = el("button", "g-bigplay", ICON.play);
    big.setAttribute("aria-label", "Play with sound");
    stage.append(handle, tl, tr, big);
    const bar = el("div", "g-bar");
    const play = el("button", "g-play", ICON.play);
    play.setAttribute("aria-label", "Play or pause");
    const hear = el("div", "g-hear");
    hear.append(el("span", "g-hear-l", "Hear"));
    o.hear.forEach(k => { const b = el("button", "", G.LABEL[k]); b.dataset.k = k; hear.append(b); });
    const time = el("span", "g-time", "0.0 s");
    bar.append(play, hear, time);
    const specs = el("div", "g-specs");
    const heads = [];
    o.specs.forEach(k => {
      const s = el("div", "g-spec");
      s.dataset.k = k;
      s.innerHTML = `<span class="g-spec-l">${G.LABEL[k]}</span><img src="${G.src(o.set, o.slug, k, "_spec.jpg")}" alt="" draggable="false"><i class="g-head"></i>`;
      heads.push(s.querySelector(".g-head"));
      specs.append(s);
    });
    root.append(stage, bar, specs);

    const span = (pair && pair.span) || 5;
    const master = vids[o.left];
    let voice = o.right, split = o.split, playing = false, raf = 0;
    const all = () => Object.values(vids);
    const setSplit = x => { split = Math.min(1, Math.max(0, x)); root.style.setProperty("--split", (split * 100).toFixed(2) + "%"); };
    setSplit(split);
    const setVoice = k => {
      voice = k;
      hear.querySelectorAll("button").forEach(b => b.classList.toggle("on", b.dataset.k === k));
      specs.querySelectorAll(".g-spec").forEach(s => s.classList.toggle("on", s.dataset.k === k));
      all().forEach(v => { v.muted = true; });
      if (playing) vids[k].muted = false;
    };
    setVoice(o.right);
    const seek = t => { all().forEach(v => { try { v.currentTime = Math.min(t, (v.duration || span) - 0.01); } catch (e) {} }); draw(); };
    const draw = () => {
      const t = master.currentTime || 0;
      const x = Math.min(1, t / span);
      heads.forEach(h => { h.style.left = (x * 100) + "%"; });
      time.textContent = fmt(t) + " s";
    };
    const tick = () => {
      const t = master.currentTime;
      all().forEach(v => { if (v !== master && !v.paused && Math.abs(v.currentTime - t) > 0.05) v.currentTime = t; });
      draw();
      if (playing) raf = requestAnimationFrame(tick);
    };
    const api = {
      play() {
        G.claim(api); G.focus(api);
        if (master.ended || master.currentTime >= (master.duration || span) - 0.05) seek(0);
        playing = true;
        all().forEach(v => { v.muted = v !== vids[voice]; const p = v.play(); if (p) p.catch(() => {}); });
        root.classList.add("is-playing");
        play.innerHTML = ICON.pause;
        cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
      },
      pause() {
        playing = false;
        all().forEach(v => v.pause());
        root.classList.remove("is-playing");
        play.innerHTML = ICON.play;
        cancelAnimationFrame(raf); draw();
      },
      toggle() { playing ? api.pause() : api.play(); },
      release() { api.pause(); },
      destroy() { api.pause(); root.innerHTML = ""; },
    };
    master.addEventListener("ended", () => { api.pause(); });
    master.addEventListener("loadedmetadata", draw);
    play.addEventListener("click", () => api.toggle());
    big.addEventListener("click", e => { e.stopPropagation(); api.play(); });
    hear.addEventListener("click", e => {
      const b = e.target.closest("button");
      if (!b) return;
      setVoice(b.dataset.k);
      if (!playing) api.play();
    });
    specs.addEventListener("click", e => {
      const s = e.target.closest(".g-spec");
      if (!s) return;
      const r = s.querySelector("img").getBoundingClientRect();
      setVoice(s.dataset.k);
      seek(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * span);
      api.play();
    });
    /* drag the handle anywhere on the picture; a click without a drag plays or pauses */
    let drag = null;
    stage.addEventListener("pointerdown", e => {
      if (e.target.closest(".g-bigplay")) return;
      drag = { x: e.clientX, moved: false };
      stage.setPointerCapture(e.pointerId);
      G.focus(api);
    });
    stage.addEventListener("pointermove", e => {
      if (!drag) return;
      if (Math.abs(e.clientX - drag.x) > 3) drag.moved = true;
      if (drag.moved) { const r = stage.getBoundingClientRect(); setSplit((e.clientX - r.left) / r.width); }
    });
    stage.addEventListener("pointerup", e => {
      if (!drag) return;
      const moved = drag.moved;
      drag = null;
      if (!moved) {
        const r = stage.getBoundingClientRect();
        if (Math.abs((e.clientX - r.left) / r.width - split) < 0.04) return;
        api.toggle();
      }
    });
    stage.addEventListener("mouseenter", () => G.focus(api));
    draw();
    return api;
  };

  /* G.grid(root, {set, slug, keys}): one card per clip, each with its spectrogram */
  G.grid = function (root, opt) {
    const pair = G.pair(opt.set, opt.slug);
    const keys = opt.keys || ["input", "target"].concat(METHODS.map(m => m[0]));
    const span = (pair && pair.span) || 5;
    root.classList.add("g-grid");
    root.innerHTML = "";
    const cards = [];
    keys.filter(k => !pair || pair.has.includes(k)).forEach(k => {
      const f = el("figure", "g-card" + (k === "gravity" ? " is-ours" : "") + (k === "input" || k === "target" ? " is-ref" : ""));
      const v = video(G.src(opt.set, opt.slug, k, ".mp4"), G.src(opt.set, opt.slug, k, ".jpg"));
      v.preload = "metadata";
      const box = el("div", "g-vid");
      const pp = el("span", "g-pp", ICON.play);
      box.append(v, pp);
      const cap = el("figcaption", "", (opt.long ? G.LABEL_LONG : G.LABEL)[k] || k);
      const spec = el("div", "g-spec", `<img src="${G.src(opt.set, opt.slug, k, "_spec.jpg")}" alt="" draggable="false"><i class="g-head"></i>`);
      f.append(box, cap, spec);
      root.append(f);
      let raf = 0;
      const head = spec.querySelector(".g-head");
      const draw = () => { head.style.left = (Math.min(1, v.currentTime / span) * 100) + "%"; if (!v.paused) raf = requestAnimationFrame(draw); };
      const api = {
        play() { G.claim(api); G.focus(api); v.muted = false; if (v.ended) v.currentTime = 0; v.play().catch(() => {}); f.classList.add("is-playing"); pp.innerHTML = ICON.pause; cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); },
        pause() { v.pause(); f.classList.remove("is-playing"); pp.innerHTML = ICON.play; },
        toggle() { v.paused ? api.play() : api.pause(); },
        release() { api.pause(); },
      };
      v.addEventListener("ended", () => api.pause());
      box.addEventListener("click", () => api.toggle());
      spec.addEventListener("click", e => {
        const r = spec.getBoundingClientRect();
        v.currentTime = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * span;
        api.play();
      });
      f.addEventListener("mouseenter", () => G.focus(api));
      cards.push(api);
    });
    return { pause() { cards.forEach(c => c.pause()); } };
  };

  /* G.loop(root, {set, slug, key, src, poster}): a muted loop with a speaker button */
  G.loop = function (root, opt) {
    const src = opt.src || G.src(opt.set, opt.slug, opt.key || "gravity", ".mp4");
    const poster = opt.poster || (opt.set ? G.src(opt.set, opt.slug, opt.key || "gravity", ".jpg") : "");
    const v = video(src, poster);
    v.loop = true; v.autoplay = true; v.setAttribute("autoplay", "");
    const btn = el("button", "g-speaker", ICON.off);
    btn.setAttribute("aria-label", "Sound");
    root.classList.add("g-loop");
    root.append(v, btn);
    const api = {
      on() { G.claim(api); v.muted = false; btn.innerHTML = ICON.on; btn.classList.add("on"); if (opt.restart !== false) v.currentTime = 0; v.play().catch(() => {}); },
      off() { v.muted = true; btn.innerHTML = ICON.off; btn.classList.remove("on"); },
      toggle() { v.muted ? api.on() : api.off(); },
      release() { api.off(); },
      video: v,
    };
    btn.addEventListener("click", e => { e.stopPropagation(); api.toggle(); });
    const seen = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) v.play().catch(() => {}); else { v.pause(); api.off(); } }), { threshold: 0.2 });
    seen.observe(root);
    return api;
  };

  /* G.wall(root, {tile}): silent loops, shuffled, edge to edge, playing only while on screen */
  G.wall = function (root, opt) {
    const clips = (window.WALL || []).slice();
    for (let i = clips.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [clips[i], clips[j]] = [clips[j], clips[i]]; }
    const tile = (opt && opt.tile) || 240, rows = (opt && opt.rows) || 3;
    root.classList.add("g-wall");
    const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) e.target.play().catch(() => {}); else e.target.pause(); }), { rootMargin: "200px 0px" });
    let cols = 0;
    const layout = () => {
      const n = Math.max(2, Math.round((root.clientWidth || innerWidth) / tile));
      if (n === cols) return;
      cols = n;
      seen.disconnect();
      root.style.setProperty("--cols", cols);
      root.replaceChildren();
      for (let i = 0; i < cols * rows; i++) {
        const c = clips[i % clips.length];
        const v = video(MEDIA + c.src, MEDIA + c.poster);
        v.loop = true; v.preload = "metadata";
        root.append(v);
        seen.observe(v);
      }
    };
    layout();
    addEventListener("resize", layout);
  };

  /* G.film(src, poster): the tl;dr film in an overlay */
  G.film = function (src, poster) {
    G.claim(null);
    const o = el("div", "g-film");
    o.innerHTML = `<div class="g-film-box"><video controls autoplay playsinline ${poster ? `poster="${poster}"` : ""} src="${src}"></video></div>`;
    const x = el("button", "g-film-x", ICON.close);
    x.setAttribute("aria-label", "Close");
    o.append(x);
    const close = () => { o.querySelector("video").pause(); o.remove(); document.removeEventListener("keydown", esc); };
    const esc = e => { if (e.key === "Escape") close(); };
    x.addEventListener("click", close);
    o.addEventListener("click", e => { if (e.target === o) close(); });
    document.addEventListener("keydown", esc);
    document.body.append(o);
  };

  /* G.carousel(track, prev, next): scroll-snap track with arrow buttons */
  G.carousel = function (track, prev, next) {
    const step = dir => { const c = track.querySelector(":scope > *"); track.scrollBy({ left: dir * ((c ? c.getBoundingClientRect().width : 400) + 24), behavior: "smooth" }); };
    if (prev) prev.addEventListener("click", () => step(-1));
    if (next) next.addEventListener("click", () => step(1));
  };
})();
