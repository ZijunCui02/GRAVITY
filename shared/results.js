/* Results: one pair at a time, each result its own player (the player of the supplementary site and the human study).
   Each card: the picture with its label and time, a slim seek bar, and the spectrogram right below on the same time axis
   (the pair's span) with a playhead.
   - Only the clip you click plays; starting one stops the one that was playing, so one sound at a time.
   - Drag left or right anywhere on a card (picture, bar or spectrogram) to scrub that clip only. The drag keeps
     following the pointer outside the card, and the picture cannot be dragged away.
   - A click on the picture plays or pauses; a click on the spectrogram or bar plays from there.
   - Space plays or pauses the clip last played or clicked (the input before that) while the section is on screen.
   RS.mount(root, {images, videos, set}): images = folder of posters and spectrograms, videos = folder of the clips;
   set = "real" (default) or "sim". */
(function () {
  const METHODS = [
    ["gravity", "GRAVITY (ours)"], ["gemini", "Gemini Omni Flash"], ["minimax_h3", "MiniMax H3"], ["void_mmaudio_ft", "VOID† + MMAudio"],
    ["instructav2av_ft", "InstructAV2AV†"], ["void_hvf_ft", "VOID† + HunyuanVideo-Foley"], ["void_mmaudio", "VOID + MMAudio"],
    ["void_hvf", "VOID + HunyuanVideo-Foley"], ["objwiper_mmaudio", "Object-WIPER + MMAudio"], ["iclora_samaudio", "LTX-2.5 IC-LoRA + SAM Audio"],
    ["aved", "AVED"], ["instructav2av", "InstructAV2AV"],
  ];
  const SETS = [["real", "Real recordings"], ["sim", "Simulation"]];
  // the paper's own sentences (abstract), one for each set
  const LEDE = {
    sim: "On simulated scenes, given the same instructions, GRAVITY generates the new contacts and their sounds more faithfully than video removal, audio-visual editing, and cascaded methods, including those fine-tuned on IsaacWave.",
    real: "Trained only in simulation, GRAVITY generalizes what it learns to recordings of the real world.",
  };
  const ICON = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5.5v13l10.5-6.5z"/></svg>',
    sound: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.6 7.6 0 0 1 0 11" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/></svg>',
  };
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

  window.RS = {
    mount(root, opt) {
      const D = window.CASES, IMG = opt.images, VID = opt.videos;
      let set = opt.set || "real", idx = Math.max(0, D[set].findIndex(p => !p.empty));
      root.classList.add("rs");
      root.innerHTML = `<div class="rs-top"><div class="rs-sets"></div><p class="rs-lede"></p></div>
        <div class="rs-pairs"></div><div class="rs-instr"><h3></h3><p></p></div><div class="rs-clips"></div>
        <p class="rs-foot">&dagger; Fine-tuned on IsaacWave.</p>`;
      const $ = s => root.querySelector(s);
      let cards = [], last = null, api = null, span = 3;

      const toggle = c => {
        const v = c.v;
        if (v.paused || v.ended) {
          if (v.ended || v.currentTime >= (v.duration || span) - 0.02) v.currentTime = 0;
          const p = v.play(); if (p) p.catch(() => {});
        } else v.pause();
      };

      /* ---- one card, one player ---- */
      const card = (key, name, pair, ours) => {
        const e = el("div", "rs-card" + (ours ? " ours" : ""));
        if (!pair.has.includes(key)) { e.innerHTML = `<div class="rs-vid"><span class="rs-tag">${name}</span><div class="rs-missing">not available</div></div>`; return { e }; }
        const base = `case/${set}/${pair.slug}/${key}`;
        e.innerHTML = `<div class="rs-vid"><video preload="metadata" playsinline poster="${IMG}${base}.jpg" src="${VID}${base}.mp4"></video>
          <span class="rs-tag">${name}<i class="rs-snd">${ICON.sound}</i></span><span class="rs-pb">${ICON.play}</span><span class="rs-tm">0.00 s</span></div>
          <div class="rs-bar"><div class="rs-fill"></div></div>
          <div class="rs-spec"><img src="${IMG}${base}_spec.jpg" alt="" draggable="false"><div class="rs-head"></div></div>`;
        const v = e.querySelector("video");
        v.disableRemotePlayback = true;
        const fill = e.querySelector(".rs-fill"), head = e.querySelector(".rs-head"), tm = e.querySelector(".rs-tm");
        const c = { e, v, key, seeking: false, pending: null };
        let raf = 0, drag = null;
        const place = t => { const p = `${Math.min(100, (100 * t) / span)}%`; fill.style.width = p; head.style.left = p; tm.textContent = `${t.toFixed(2)} s`; };
        const loop = () => { place(v.currentTime); if (!v.paused && !v.ended) raf = requestAnimationFrame(loop); };
        const seek = t => {   // one seek at a time; while one runs, only the newest position waits
          const tt = Math.min(t, Math.max(0, (v.duration || span) - 0.01));
          place(tt);
          if (c.seeking) { c.pending = tt; return; }
          c.seeking = true; v.currentTime = tt;
        };
        v.addEventListener("seeked", () => { c.seeking = false; if (c.pending != null) { const p = c.pending; c.pending = null; seek(p); } });
        v.addEventListener("play", () => {
          last = c; e.classList.add("playing");
          cards.forEach(o => { if (o !== c && o.v && !o.v.paused) o.v.pause(); });   // only the clip you started plays
          if (window.G && G.claim) G.claim(api);
          cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
        });
        const halt = () => { e.classList.remove("playing"); cancelAnimationFrame(raf); place(v.currentTime); };
        v.addEventListener("pause", halt);
        v.addEventListener("ended", halt);
        v.addEventListener("loadedmetadata", () => place(v.currentTime));
        e.addEventListener("dragstart", ev => ev.preventDefault());
        e.addEventListener("contextmenu", ev => { if (ev.target.closest(".rs-vid")) ev.preventDefault(); });
        const at = x => { const r = e.getBoundingClientRect(); return Math.max(0, Math.min(1, (x - r.left) / r.width)) * span; };
        e.addEventListener("pointerdown", ev => {
          if (ev.button !== 0) return;
          last = c;
          drag = { x: ev.clientX, moved: false, was: !v.paused && !v.ended, below: !!ev.target.closest(".rs-bar, .rs-spec") };
          try { e.setPointerCapture(ev.pointerId); } catch (err) { /* the drag still works inside the card */ }
        });
        e.addEventListener("pointermove", ev => {
          if (!drag) return;
          if (!drag.moved && Math.abs(ev.clientX - drag.x) > 4) { drag.moved = true; v.pause(); e.classList.add("scrubbing"); }
          if (drag.moved) seek(at(ev.clientX));
        });
        e.addEventListener("pointerup", ev => {
          if (!drag) return;
          const d = drag; drag = null; e.classList.remove("scrubbing");
          if (d.moved) { if (d.was) { const p = v.play(); if (p) p.catch(() => {}); } return; }
          if (d.below) { seek(at(ev.clientX)); if (v.paused) { const p = v.play(); if (p) p.catch(() => {}); } return; }
          toggle(c);
        });
        e.addEventListener("pointercancel", () => { drag = null; e.classList.remove("scrubbing"); });
        c.place = place;
        return c;
      };

      /* ---- a pair ---- */
      const render = () => {
        cards.forEach(c => { c.v.pause(); c.v.removeAttribute("src"); c.v.load(); });
        const pair = D[set][idx];
        span = pair.span || 3;
        $(".rs-sets").replaceChildren(...SETS.map(([k, name]) => {
          const b = el("button", k === set ? "on" : "", name); b.type = "button";
          b.onclick = () => { if (k !== set) { set = k; idx = Math.max(0, D[k].findIndex(p => !p.empty)); render(); } };
          return b;
        }));
        $(".rs-lede").textContent = LEDE[set];
        $(".rs-pairs").replaceChildren(...D[set].map((p, i) => {
          if (p.empty) return el("span");
          const b = el("button", i === idx ? "on" : "", `<img src="${IMG}case/${set}/${p.slug}/input.jpg" alt="" draggable="false"><span>${p.label}</span>`);
          b.type = "button"; b.onclick = () => { if (i !== idx) { idx = i; render(); } };
          return b;
        }));
        const cut = pair.caption.search(/\.\s/);
        $(".rs-instr h3").textContent = cut < 0 ? pair.caption : pair.caption.slice(0, cut + 1);
        $(".rs-instr p").textContent = cut < 0 ? "" : pair.caption.slice(cut + 2).trim();
        const all = [["input", "Input"], ["target", "Target"]].concat(METHODS).map(([k, name]) => card(k, name, pair, k === "gravity"));
        cards = all.filter(c => c.v);
        const g2 = el("div", "rs-grid two"), g4 = el("div", "rs-grid four");
        g2.append(...all.slice(0, 2).map(c => c.e)); g4.append(...all.slice(2).map(c => c.e));
        $(".rs-clips").replaceChildren(g2, g4);
        last = null;
      };

      // Space plays or pauses the clip last played or clicked (the input before that) while the section is on screen;
      // leaving the section pauses what plays
      let seen = false;
      new IntersectionObserver(es => { seen = es[0].isIntersecting; if (!seen) cards.forEach(c => { if (!c.v.paused) c.v.pause(); }); }, { threshold: 0.15 }).observe(root);
      document.addEventListener("keydown", ev => {
        if (!seen || (ev.code !== "Space" && ev.key !== " ") || ev.ctrlKey || ev.metaKey || ev.altKey) return;
        const t = ev.target;
        if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return;
        ev.preventDefault(); ev.stopImmediatePropagation();
        if (ev.repeat) return;
        const c = (last && document.contains(last.e)) ? last : cards[0];
        if (c) toggle(c);
      }, true);

      api = { release: () => cards.forEach(c => { if (!c.v.paused) c.v.pause(); }), render };
      render();
      return api;
    },
  };
})();
