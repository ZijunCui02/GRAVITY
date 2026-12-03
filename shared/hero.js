/* The first screen: the opening film, never cropped.
   HX.mount(root, {mode, src, poster, sound, wall, media})   mode: "wave" | "blur" | "screen" (see hero.css)
   wall (wave only): clips [{poster}] for the wall that the film's last wave opens onto; media: their folder
   sound: start with sound. Browsers allow that only after the visitor has interacted with the site; when they refuse,
   the film plays muted and the sound button pulses until it is pressed (it then restarts the film with sound).
   The film is shown as large as it can be without cutting into SAFE, the part of the frame that carries the story
   (head and hair, the name, the apple on its branch, the landing and its rings). Where the film then does not reach an
   edge of the screen, the night (wave), a blurred copy of the frame (blur) or the page (screen) shows, and the film's
   own edge fades into it. The ident's last wave (ident3.wipe_comp3) is replayed here to open the page title.
   HX.current is the last mounted hero: restart(), seek(t), play(), video.
   Asking for sound when the browser refused it (opt.ask):
     "pill" the sound button opens into a "Play with sound" pill while the opening plays muted
     "any"  a click or tap on the hero, or a key during the opening, plays the opening again with sound
     "both" the two together
   opt.refuse (previews only): act as a first-time visitor whose browser refuses sound.
   opt.once (wave): play the opening only on a visitor's first visit (remembered in this browser once it has played to
   the end); later visits open on the title, and the replay and sound buttons play it again. */
(function () {
  const VW = 1920, VH = 1080;
  const SAFE = [140, 70, 1800, 1080];
  const WAVE = { t0: 3.25, dur: 0.62, end: 3.87, cx: 624, cy: 1008, far: 1671.85 };
  const IDENT = 4.3;
  const ICON = {
    off: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5m0-5l-5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/></svg>',
    on: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.6 7.6 0 0 1 0 11" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/></svg>',
    replay: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 12a6.5 6.5 0 1 0 2-4.7" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" fill="none"/><path fill="currentColor" d="M4.5 4.5v5h5z"/></svg>',
  };
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const SEEN = "gravity-opening-seen";

  function fit(W, H) {
    const sc = Math.min(W / VW, H / VH), sv = Math.max(W / VW, H / VH);
    const ss = Math.min(W / (SAFE[2] - SAFE[0]), H / (SAFE[3] - SAFE[1]));
    const s = Math.max(sc, Math.min(sv, ss)), w = VW * s, h = VH * s;
    const cx = (SAFE[0] + SAFE[2]) / 2, cy = (SAFE[1] + SAFE[3]) / 2;
    const x = w >= W ? clamp(W / 2 - cx * s, W - w, 0) : (W - w) / 2;
    const y = h >= H ? clamp(H / 2 - cy * s, H - h, 0) : (H - h) / 2;
    return { s, x, y, w, h };
  }
  const radius = t => {
    const u = clamp((t - WAVE.t0) / WAVE.dur, 0, 1);
    return u <= 0 ? 0 : Math.max(0, -70 + (WAVE.far + 70) * Math.pow(u, 0.88));
  };

  window.HX = {
    mount(root, opt) {
      const mode = opt.mode;
      root.dataset.mode = mode;
      document.body.classList.add("hx-" + mode);
      // A returning visitor (opt.once) or one who asked for reduced motion opens on the title, and stays there until
      // replay or the sound button plays the opening: "skipped" holds the done state even before the film has loaded,
      // when its time still reads 0 (a layout then used to drop the title for a moment and show the film's first frame).
      const once = !!opt.once && mode === "wave";
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      let seen = false;
      if (once) { try { seen = localStorage.getItem(SEEN) === "1"; } catch (e) { /* storage blocked: play it */ } }
      // opened at a section (/#results, as /results/ redirects): the visitor came for that section, so the opening
      // does not play off screen, and the visit does not count as seen
      const deep = mode === "wave" && /^#(?!top$)./.test(location.hash);
      let skipped = mode === "wave" && (reduced || seen || deep);
      // the opening is about to play: the bar takes its night colours from the first frame on (the page's <body> also
      // carries hx-quiet, so the first paint is right before the film has loaded); frame() clears it at the end
      if (mode === "wave") document.body.classList.toggle("hx-quiet", !skipped);
      const stage = root.querySelector(".hx-stage"), title = root.querySelector(".hx-title"), ctl = root.querySelector(".hx-ctl");
      const box = root.querySelector(".hx-box") || root;   // the film's area (on phones the title sits under it)
      const ask = opt.ask || "", pill = ask === "pill" || ask === "both", any = ask === "any" || ask === "both";
      root.classList.toggle("pill", pill); root.classList.toggle("any", any);
      let asking = false;   // the browser refused sound and the visitor has not turned it on yet
      let played = false;   // the opening has really played (not jumped to its end), so this visit counts as seen
      const v = document.createElement("video");
      Object.assign(v, { muted: true, playsInline: true, preload: "auto", loop: mode !== "wave" });
      v.setAttribute("muted", ""); v.setAttribute("playsinline", "");
      if (opt.poster && !skipped) v.poster = opt.poster;     // no first frame to flash on a visit that skips it
      v.src = opt.src;
      stage.append(v);
      if (mode === "screen") stage.append(ctl);

      // wave: what the film's last wave opens onto, in the visitor's day or night theme: the IsaacWave wall under a veil
      let end = null, order = [];
      if (mode === "wave" && opt.wall && opt.wall.length) {
        order = opt.wall.slice();
        for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
        end = document.createElement("div"); end.className = "hx-end";
        end.innerHTML = '<div class="hx-wall"></div><div class="hx-veil"></div>';
        stage.after(end);
      }
      // The wall: exactly 8 x 8 clips filling the film's box below the bar, so no tile is cut at an edge and the count
      // never changes; the clips play (muted, looping) from the last wave on, and stop while the hero is out of view.
      // Small screens play a third of them. Each tile is a clipped box holding its still as a background (cover) and its
      // clip pinned inside it, shown once it plays: on iPhones a video sized only by the grid overflowed its cell, so
      // each cell showed a corner of a larger picture.
      const tiles = [];
      if (end) {
        const grid = end.querySelector(".hx-wall"), N = order.length, M = opt.media || "";
        for (let i = 0; i < 64; i++) {
          const c = order[i % N], cell = document.createElement("div"), w = document.createElement("video"), r = Math.floor(i / 8);
          cell.className = "hx-tile"; cell.style.backgroundImage = "url(\"" + M + c.poster + "\")";
          Object.assign(w, { muted: true, loop: true, playsInline: true, preload: "none" });
          w.setAttribute("muted", ""); w.setAttribute("playsinline", "");
          w.dataset.src = M + c.src; w.dataset.few = (r + i % 8) % 3 === 0 ? "1" : "";
          w.addEventListener("playing", () => w.classList.add("on"), { once: true });
          cell.append(w); grid.append(cell); tiles.push(w);
        }
      }
      let wallOn = false, inView = true;
      const wallPlay = want => {
        const on = want && inView;
        if (on === wallOn) return;
        wallOn = on;
        const few = box.clientWidth < 700;
        tiles.forEach(w => {
          if (on && (!few || w.dataset.few)) { if (!w.getAttribute("src")) w.src = w.dataset.src; const p = w.play(); if (p) p.catch(() => {}); }
          else w.pause();
        });
      };
      const clip = c => { title.style.clipPath = c; if (end) end.style.clipPath = c; };

      // blur: the frame drawn tiny, softened here and stretched over the screen by the browser. No CSS filter on it:
      // a CSS blur under the video stopped Chrome from drawing the video itself.
      let g = null;
      const BW = 48, BH = 27, tmp = new Float32Array(BW * BH * 3);
      const soften = () => {
        const img = g.getImageData(0, 0, BW, BH), d = img.data;
        for (let pass = 0; pass < 2; pass++) {
          for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) for (let k = 0; k < 3; k++) {
            let s = 0; for (let dx = -2; dx <= 2; dx++) s += d[(y * BW + clamp(x + dx, 0, BW - 1)) * 4 + k];
            tmp[(y * BW + x) * 3 + k] = s / 5;
          }
          const dim = pass === 1 ? 0.6 : 1;
          for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) for (let k = 0; k < 3; k++) {
            let s = 0; for (let dy = -2; dy <= 2; dy++) s += tmp[(clamp(y + dy, 0, BH - 1) * BW + x) * 3 + k];
            d[(y * BW + x) * 4 + k] = s / 5 * dim;
          }
        }
        g.putImageData(img, 0, 0);
      };
      if (mode === "blur") {
        const c = document.createElement("canvas");
        c.width = BW; c.height = BH; c.className = "hx-blur";
        stage.prepend(c); g = c.getContext("2d", { willReadFrequently: true });
      }

      let f = fit(box.clientWidth, box.clientHeight), ring = true;
      const layout = () => {
        if (mode === "screen") return;
        const W = box.clientWidth, H = box.clientHeight;
        f = fit(W, H);
        Object.assign(v.style, { left: f.x + "px", top: f.y + "px", width: f.w + "px", height: f.h + "px" });
        v.classList.toggle("fx", f.w < W - 1);
        v.classList.toggle("fy", f.h < H - 1);
        root.style.setProperty("--s", f.s.toFixed(4));
        if (mode === "wave") {
          // the wave opens the title only where the title lies inside the film; on a narrow screen the film is a band
          // smaller than the title, and the title fades in once the wave has gone by
          const hr = box.getBoundingClientRect(); let y0 = 1e9, y1 = -1e9, x0 = 1e9, x1 = -1e9;
          [...title.children].forEach(c => { const r = c.getBoundingClientRect(); if (!r.height) return; x0 = Math.min(x0, r.left - hr.left); x1 = Math.max(x1, r.right - hr.left); y0 = Math.min(y0, r.top - hr.top); y1 = Math.max(y1, r.bottom - hr.top); });
          ring = x0 >= f.x && x1 <= f.x + f.w && y0 >= f.y && y1 <= f.y + f.h;
          title.classList.toggle("fade", !ring);
          if (end) end.classList.toggle("fade", !ring);
        }
        frame();
      };

      let first = true;
      const quiet = on => document.body && document.body.classList.toggle("hx-quiet", on);
      const frame = () => {
        const t = v.currentTime;
        if (g && v.readyState >= 2) { try { g.drawImage(v, 0, 0, BW, BH); soften(); } catch (e) { /* not ready */ } }
        if (mode === "wave") {
          const done = skipped || v.ended || t >= WAVE.end;
          if (done && once && played) { try { localStorage.setItem(SEEN, "1"); } catch (e) { /* storage blocked */ } }
          root.classList.toggle("done", done);
          wallPlay(done || t >= WAVE.t0);
          quiet(!done);
          if (done) { clip("none"); return; }
          if (!ring) { clip(""); return; }
          const r = radius(t) * f.s;
          clip(r > 0 ? `circle(${r.toFixed(1)}px at ${(f.x + WAVE.cx * f.s).toFixed(1)}px ${(f.y + WAVE.cy * f.s).toFixed(1)}px)` : "circle(0px at 50% 50%)");
        } else if (mode === "blur") {
          const filmPart = t >= IDENT;
          if (filmPart) first = false;
          title.classList.toggle("show", filmPart);
          quiet(first && !filmPart);
        }
      };
      const tick = () => {
        frame();
        if ("requestVideoFrameCallback" in v) v.requestVideoFrameCallback(tick); else if (!v.paused) requestAnimationFrame(tick);
      };
      v.addEventListener("playing", () => { played = true; });
      ["play", "seeked", "ended", "loadeddata", "pause"].forEach(e => v.addEventListener(e, () => { frame(); if (e === "play" && !("requestVideoFrameCallback" in v)) requestAnimationFrame(tick); }));
      if ("requestVideoFrameCallback" in v) v.requestVideoFrameCallback(tick);
      new ResizeObserver(layout).observe(box);
      if (end) new IntersectionObserver(es => { inView = es[0].isIntersecting; wallPlay(skipped || v.ended || v.currentTime >= WAVE.t0); }).observe(root);
      addEventListener("resize", layout);
      layout();
      addEventListener("scroll", () => document.body.classList.toggle("hx-scrolled", scrollY > 40), { passive: true });

      const sound = ctl.querySelector(".hx-sound"), replay = ctl.querySelector(".hx-replay");
      const SAY = pill ? '<span class="hx-say">Play with sound</span>' : "";
      sound.innerHTML = ICON.off + SAY; replay.innerHTML = ICON.replay;
      if (mode !== "wave") replay.remove();
      let api = null;
      const setSound = on => {
        v.muted = !on; sound.innerHTML = on ? ICON.on : ICON.off + SAY; sound.classList.toggle("on", on);
        if (on) { sound.classList.remove("nudge"); asking = false; root.classList.remove("asking"); if (window.G && G.claim) G.claim(api); }
      };
      const toEnd = () => { v.currentTime = mode === "wave" ? IDENT - 0.01 : 6; frame(); };
      // sound refused before any interaction: play muted, point at the sound button and ask for sound
      const refused = () => {
        setSound(false); sound.classList.add("nudge"); asking = true; root.classList.add("asking");
        const q = v.play(); if (q) q.catch(toEnd);
      };
      const start = (withSound, auto) => {
        skipped = false;
        if (auto && withSound && opt.refuse) { v.currentTime = 0; first = true; refused(); return; }
        setSound(!!withSound); v.currentTime = 0; first = true;
        const p = v.play();
        if (p) p.catch(() => { if (!v.muted) refused(); else toEnd(); });
      };
      sound.onclick = () => { if (v.muted) start(true); else setSound(false); };
      replay.onclick = () => start(!v.muted);

      // "any": the first click or tap on the hero (not on a button or link) plays the opening again with sound, and so
      // does a key pressed while the opening plays. Restarting, not unmuting in place: the opening lasts 4.3 s, so a
      // click after the apple's hit would otherwise miss most of its sound.
      if (any) {
        const busy = el => el && el.closest && el.closest("a, button, input, select, textarea, label, summary, [role=button], [contenteditable]");
        const NAV = new Set(["Tab", "Escape", "Shift", "Control", "Alt", "Meta", "CapsLock", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "PageUp", "PageDown", "Home", "End"]);
        root.addEventListener("click", e => {
          if (!asking || busy(e.target)) return;
          if (window.getSelection && String(getSelection())) return;   // selecting text, not asking for sound
          start(true);
        });
        addEventListener("keydown", e => {
          if (!asking || e.metaKey || e.ctrlKey || e.altKey || NAV.has(e.key)) return;
          if (v.ended || v.currentTime >= IDENT - 0.05) return;           // keys count only while the opening plays
          const a = document.activeElement; if (a && a !== document.body && busy(a)) return;
          const r = root.getBoundingClientRect(); if (r.bottom < 80 || r.top > innerHeight - 80) return;
          if (e.key === " ") e.preventDefault();
          start(true);
        }, true);
      }

      api = { video: v, restart: () => start(false), seek: t => { v.pause(); v.currentTime = t; }, play: () => v.play(), release: () => setSound(false), layout };

      if (skipped) {                         // the page opens on the title at once (see "skipped" above)
        root.classList.add("done"); clip("none"); quiet(false); wallPlay(true);
        const atEnd = () => { if (skipped) v.currentTime = IDENT - 0.01; };
        if (v.readyState >= 1) atEnd(); else v.addEventListener("loadedmetadata", atEnd, { once: true });
      } else if (reduced) {
        v.addEventListener("loadedmetadata", () => { v.currentTime = 6; }, { once: true });
      } else start(!!opt.sound, true);

      HX.current = api;
      return api;
    },
  };
})();
