(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const statusEl = $("status");
  const statusDot = $("statusDot");
  const romPill = $("romPill");
  const driveStatus = $("driveStatus");
  const fileA = $("fileA");
  const fileB = $("fileB");
  const dropZone = $("dropZone");
  const canvasWrap = $("canvasWrap");
  const scanlines = $("scanlines");
  const recentList = $("recentList");
  const fpsEl = $("fps");

  let estyjs = null;
  let paused = false;
  let soundOn = false;
  let drives = { A: null, B: null };
  const RECENT_KEY = "atari-st-recent-files";
  const SETTINGS_KEY = "atari-st-settings-v2";
  const pressedKeys = new Set();
  const gpState = { up: false, down: false, left: false, right: false, fire: false };

  function setStatus(text, type) {
    statusEl.textContent = text;
    statusDot.className = "dot" + (type === "ok" ? " ok" : type === "err" ? " err" : "");
  }

  function getExt(name) {
    const i = String(name || "").lastIndexOf(".");
    return i >= 0 ? String(name).slice(i).toLowerCase() : "";
  }

  function updateDriveStatus() {
    driveStatus.textContent = `A: ${drives.A || "tom"} | B: ${drives.B || "tom"}`;
  }

  function loadRecent() {
    try { return JSON.parse(localStorage.getItem(RECENT_KEY) || "[]"); } catch { return []; }
  }

  function saveRecent(name) {
    const ext = getExt(name);
    const items = loadRecent().filter((x) => x.name !== name);
    items.unshift({ name, ext, at: Date.now() });
    localStorage.setItem(RECENT_KEY, JSON.stringify(items.slice(0, 8)));
    renderRecent();
  }

  function renderRecent() {
    const items = loadRecent();
    recentList.innerHTML = "";
    if (!items.length) {
      const li = document.createElement("li");
      li.className = "empty";
      li.textContent = "Inga filer ännu";
      recentList.appendChild(li);
      return;
    }
    for (const item of items) {
      const li = document.createElement("li");
      li.title = item.name;
      li.textContent = item.name;
      recentList.appendChild(li);
    }
  }

  function loadSettings() {
    try { return JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}"); } catch { return {}; }
  }
  function saveSettings() {
    const s = {
      joystick: $("joystick").checked,
      frameskip: $("frameskip").checked,
      ram: $("ram").checked,
      crt: $("crt").checked,
      scale: $("scaleMode").value
    };
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
  }
  function applySettings() {
    const s = loadSettings();
    if (typeof s.joystick === "boolean") $("joystick").checked = s.joystick;
    if (typeof s.frameskip === "boolean") $("frameskip").checked = s.frameskip;
    if (typeof s.ram === "boolean") $("ram").checked = s.ram;
    if (typeof s.crt === "boolean") $("crt").checked = s.crt;
    if (typeof s.scale === "string") $("scaleMode").value = s.scale;
  }

  function loadFileToDrive(file, drive) {
    if (!file) return;
    const ext = getExt(file.name);
    try {
      if (ext === ".sts") {
        estyjs.openSnapshotFile(file);
        setStatus(`Snapshot laddad: ${file.name}`, "ok");
      } else if (ext === ".st" || ext === ".msa") {
        estyjs.openFloppyFile(drive, file);
        drives[drive] = file.name;
        updateDriveStatus();
        setStatus(`Drive ${drive}: ${file.name}`, "ok");
        saveRecent(file.name);
      } else if (ext === ".zip") {
        estyjs.openZipFile(drive, file);
        drives[drive] = file.name;
        updateDriveStatus();
        setStatus(`ZIP laddad i Drive ${drive}: ${file.name}`, "ok");
        saveRecent(file.name);
      } else {
        setStatus(`Filtypen stöds inte: ${ext || "okänd"}`, "err");
        return;
      }
    } catch (err) {
      console.error(err);
      setStatus(`Kunde inte öppna filen: ${file.name}`, "err");
    }
  }

  function downloadScreenshot() {
    const canvas = $("EstyJsOutput");
    try {
      const a = document.createElement("a");
      a.download = `atari-st-${Date.now()}.png`;
      a.href = canvas.toDataURL("image/png");
      a.click();
      setStatus("Skärmdump sparad.", "ok");
    } catch (e) {
      console.error(e);
      setStatus("Kunde inte spara skärmdump.", "err");
    }
  }

  function applyScale(mode) {
    canvasWrap.classList.remove("actual", "wide");
    if (mode === "actual" || mode === "wide") canvasWrap.classList.add(mode);
  }

  function pollRom() {
    const tick = () => {
      try {
        const dbg = estyjs && estyjs._debug ? estyjs._debug() : null;
        if (dbg && dbg.loaded) {
          romPill.textContent = "ROM: redo";
          romPill.classList.add("ok");
          romPill.classList.remove("warn");
          return;
        }
      } catch {}
      romPill.textContent = "ROM: laddar…";
      romPill.classList.add("warn");
      setTimeout(tick, 600);
    };
    tick();
  }

  function startFps() {
    let frames = 0, last = performance.now();
    const loop = (now) => {
      frames++;
      if (now - last >= 1000) {
        fpsEl.textContent = `FPS: ${frames}`;
        frames = 0; last = now;
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  function emitKey(type, keyDef) {
    const def = keyMap[keyDef] || keyMap[keyDef.key] || keyDef;
    const ev = new KeyboardEvent(type, { key: def.key, code: def.code, keyCode: def.keyCode, which: def.keyCode, bubbles: true, cancelable: true });
    document.dispatchEvent(ev);
  }
  const keyMap = {
    ArrowUp: { key: "ArrowUp", code: "ArrowUp", keyCode: 38 },
    ArrowDown: { key: "ArrowDown", code: "ArrowDown", keyCode: 40 },
    ArrowLeft: { key: "ArrowLeft", code: "ArrowLeft", keyCode: 37 },
    ArrowRight: { key: "ArrowRight", code: "ArrowRight", keyCode: 39 },
    Control: { key: "Control", code: "ControlLeft", keyCode: 17 },
    " ": { key: " ", code: "Space", keyCode: 32 }
  };

  function bindTouchControls() {
    document.querySelectorAll("[data-k]").forEach((btn) => {
      const k = btn.getAttribute("data-k");
      const down = (e) => { e.preventDefault(); if (pressedKeys.has(k)) return; pressedKeys.add(k); emitKey("keydown", k); btn.classList.add("active"); };
      const up = (e) => { e.preventDefault(); if (!pressedKeys.has(k)) return; pressedKeys.delete(k); emitKey("keyup", k); btn.classList.remove("active"); };
      btn.addEventListener("pointerdown", down);
      btn.addEventListener("pointerup", up);
      btn.addEventListener("pointerleave", up);
      btn.addEventListener("pointercancel", up);
      btn.addEventListener("contextmenu", (e) => e.preventDefault());
    });
  }

  function pollGamepad() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const gp = pads && pads[0];
    const next = { up: false, down: false, left: false, right: false, fire: false };
    if (gp) {
      const axX = gp.axes[0] || 0;
      const axY = gp.axes[1] || 0;
      next.left = axX < -0.4 || !!(gp.buttons[14] && gp.buttons[14].pressed);
      next.right = axX > 0.4 || !!(gp.buttons[15] && gp.buttons[15].pressed);
      next.up = axY < -0.4 || !!(gp.buttons[12] && gp.buttons[12].pressed);
      next.down = axY > 0.4 || !!(gp.buttons[13] && gp.buttons[13].pressed);
      next.fire = !!(gp.buttons[0] && gp.buttons[0].pressed) || !!(gp.buttons[1] && gp.buttons[1].pressed);
    }
    const map = [["up","ArrowUp"],["down","ArrowDown"],["left","ArrowLeft"],["right","ArrowRight"],["fire","Control"]];
    for (const [flag, key] of map) {
      if (next[flag] !== gpState[flag]) {
        emitKey(next[flag] ? "keydown" : "keyup", key);
        gpState[flag] = next[flag];
      }
    }
    requestAnimationFrame(pollGamepad);
  }

  function wireEvents() {
    fileA.addEventListener("change", (e) => { const f = e.target.files && e.target.files[0]; loadFileToDrive(f, "A"); e.target.value = ""; });
    fileB.addEventListener("change", (e) => { const f = e.target.files && e.target.files[0]; loadFileToDrive(f, "B"); e.target.value = ""; });

    $("clearA").addEventListener("click", () => { drives.A = null; updateDriveStatus(); setStatus("Drive A rensad (UI).", "ok"); });
    $("clearB").addEventListener("click", () => { drives.B = null; updateDriveStatus(); setStatus("Drive B rensad (UI).", "ok"); });

    dropZone.addEventListener("dragover", (e) => { e.preventDefault(); dropZone.classList.add("dragover"); });
    dropZone.addEventListener("dragleave", () => dropZone.classList.remove("dragover"));
    dropZone.addEventListener("drop", (e) => {
      e.preventDefault(); dropZone.classList.remove("dragover");
      const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) loadFileToDrive(f, "A");
    });
    $("canvasShell").addEventListener("dragover", (e) => e.preventDefault());
    $("canvasShell").addEventListener("drop", (e) => {
      e.preventDefault();
      const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) loadFileToDrive(f, "A");
    });

    $("btnReset").addEventListener("click", () => { estyjs.reset(); setStatus("Emulatorn återställd.", "ok"); });
    $("btnPause").addEventListener("click", () => {
      const running = estyjs.pauseResume();
      paused = !running;
      $("btnPause").textContent = paused ? "Fortsätt" : "Pausa";
      setStatus(paused ? "Pausad." : "Kör.", "ok");
    });
    $("btnSound").addEventListener("click", () => {
      soundOn = !!estyjs.soundToggle();
      $("btnSound").textContent = soundOn ? "Ljud av" : "Ljud på";
      setStatus(soundOn ? "Ljud på." : "Ljud av.", "ok");
    });

    $("btnFullscreen").addEventListener("click", () => {
      const el = $("canvasShell");
      if (!document.fullscreenElement) el.requestFullscreen().catch(() => setStatus("Helskärm misslyckades.", "err"));
      else document.exitFullscreen();
    });
    $("btnScreenshot").addEventListener("click", downloadScreenshot);
    $("btnScreenshot2").addEventListener("click", downloadScreenshot);

    $("btnLoadState").addEventListener("click", () => $("loadStateInput").click());
    $("loadStateInput").addEventListener("change", (e) => { const f = e.target.files && e.target.files[0]; if (f) loadFileToDrive(f, "A"); e.target.value = ""; });

    $("joystick").addEventListener("change", (e) => { estyjs.setJoystick(e.target.checked); saveSettings(); });
    $("frameskip").addEventListener("change", (e) => { estyjs.setFrameskip(e.target.checked); saveSettings(); });
    $("ram").addEventListener("change", (e) => { try { estyjs.setMemory(e.target.checked); setStatus(e.target.checked ? "1 MB RAM." : "512 KB RAM.", "ok"); saveSettings(); } catch (err) { console.error(err); } });
    $("crt").addEventListener("change", (e) => { scanlines.classList.toggle("on", e.target.checked); saveSettings(); });
    $("scaleMode").addEventListener("change", (e) => { applyScale(e.target.value); saveSettings(); });

    $("clearRecent").addEventListener("click", () => { localStorage.removeItem(RECENT_KEY); renderRecent(); });

    const about = $("aboutModal");
    $("btnAbout").addEventListener("click", () => { about.hidden = false; });
    $("closeAbout").addEventListener("click", () => { about.hidden = true; });
    about.addEventListener("click", (e) => { if (e.target === about) about.hidden = true; });

    document.addEventListener("keydown", (e) => {
      const tag = (e.target && e.target.tagName || "").toLowerCase();
      if (tag === "input" || tag === "select" || tag === "textarea") return;
      if (e.altKey && (e.key === "p" || e.key === "P")) { e.preventDefault(); $("btnPause").click(); }
      if (e.altKey && (e.key === "r" || e.key === "R")) { e.preventDefault(); $("btnReset").click(); }
      if (e.altKey && (e.key === "s" || e.key === "S")) { e.preventDefault(); downloadScreenshot(); }
    });
  }

  function registerSW() {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    }
  }

  function init() {
    try {
      applySettings();
      estyjs = window.EstyJs ? window.EstyJs("EstyJsOutput") : null;
      if (!estyjs) { setStatus("Kunde inte initiera EstyJs.", "err"); return; }
      window.estyjs = estyjs;
      wireEvents();
      bindTouchControls();
      renderRecent();
      updateDriveStatus();
      scanlines.classList.toggle("on", $("crt").checked);
      applyScale($("scaleMode").value);
      try { estyjs.setJoystick($("joystick").checked); } catch {}
      try { estyjs.setFrameskip($("frameskip").checked); } catch {}
      pollRom();
      startFps();
      pollGamepad();
      registerSW();
      setStatus("Redo. Dra in en .st/.msa/.zip i Drive A och kör.", "ok");
    } catch (err) {
      console.error(err);
      setStatus("Initieringsfel. Se konsolen.", "err");
    }
  }

  window.addEventListener("load", () => setTimeout(init, 200));
})();