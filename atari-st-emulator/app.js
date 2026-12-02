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

  let estyjs = null;
  let paused = false;
  let soundOn = false;
  let drives = { A: null, B: null };
  const RECENT_KEY = "atari-st-recent-files";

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
    try { return JSON.parse(localStorage.getItem(RECENT_KEY) || "[]"); }
    catch { return []; }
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

  function wireEvents() {
    fileA.addEventListener("change", (e) => { const f = e.target.files && e.target.files[0]; loadFileToDrive(f, "A"); e.target.value = ""; });
    fileB.addEventListener("change", (e) => { const f = e.target.files && e.target.files[0]; loadFileToDrive(f, "B"); e.target.value = ""; });

    $("clearA").addEventListener("click", () => { drives.A = null; updateDriveStatus(); setStatus("Drive A rensad (UI). Ladda ny disk eller reset.", "ok"); });
    $("clearB").addEventListener("click", () => { drives.B = null; updateDriveStatus(); setStatus("Drive B rensad (UI). Ladda ny disk eller reset.", "ok"); });

    dropZone.addEventListener("dragover", (e) => { e.preventDefault(); dropZone.classList.add("dragover"); });
    dropZone.addEventListener("dragleave", () => dropZone.classList.remove("dragover"));
    dropZone.addEventListener("drop", (e) => {
      e.preventDefault(); dropZone.classList.remove("dragover");
      const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) loadFileToDrive(f, "A");
    });

    // Allow drop anywhere on canvas shell
    $("canvasShell").addEventListener("dragover", (e) => { e.preventDefault(); });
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
    $("loadStateInput").addEventListener("change", (e) => {
      const f = e.target.files && e.target.files[0];
      if (f) loadFileToDrive(f, "A");
      e.target.value = "";
    });

    $("joystick").addEventListener("change", (e) => estyjs.setJoystick(e.target.checked));
    $("frameskip").addEventListener("change", (e) => estyjs.setFrameskip(e.target.checked));
    $("ram").addEventListener("change", (e) => { try { estyjs.setMemory(e.target.checked); setStatus(e.target.checked ? "1 MB RAM." : "512 KB RAM.", "ok"); } catch (err) { console.error(err); } });
    $("crt").addEventListener("change", (e) => scanlines.classList.toggle("on", e.target.checked));
    $("scaleMode").addEventListener("change", (e) => applyScale(e.target.value));

    $("clearRecent").addEventListener("click", () => { localStorage.removeItem(RECENT_KEY); renderRecent(); });

    document.addEventListener("keydown", (e) => {
      const tag = (e.target && e.target.tagName || "").toLowerCase();
      if (tag === "input" || tag === "select" || tag === "textarea") return;
      if (e.altKey && (e.key === "p" || e.key === "P")) { e.preventDefault(); $("btnPause").click(); }
      if (e.altKey && (e.key === "r" || e.key === "R")) { e.preventDefault(); $("btnReset").click(); }
      if (e.altKey && (e.key === "s" || e.key === "S")) { e.preventDefault(); downloadScreenshot(); }
    });
  }

  function init() {
    try {
      estyjs = window.EstyJs ? window.EstyJs("EstyJsOutput") : null;
      if (!estyjs) { setStatus("Kunde inte initiera EstyJs.", "err"); return; }
      window.estyjs = estyjs;
      wireEvents();
      renderRecent();
      updateDriveStatus();
      scanlines.classList.toggle("on", $("crt").checked);
      applyScale($("scaleMode").value);
      try { estyjs.setJoystick($("joystick").checked); } catch {}
      try { estyjs.setFrameskip($("frameskip").checked); } catch {}
      pollRom();
      setStatus("Redo. Dra in en .st/.msa/.zip i Drive A och kör.", "ok");
    } catch (err) {
      console.error(err);
      setStatus("Initieringsfel. Se konsolen.", "err");
    }
  }

  window.addEventListener("load", () => setTimeout(init, 200));
})();