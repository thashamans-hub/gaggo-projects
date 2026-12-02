(function () {
  "use strict";

  const statusEl = document.getElementById("status");
  const fpsEl = document.getElementById("fps");
  const fileA = document.getElementById("fileA");
  const fileB = document.getElementById("fileB");
  const dropZone = document.getElementById("dropZone");
  const btnReset = document.getElementById("btnReset");
  const btnPause = document.getElementById("btnPause");
  const btnSound = document.getElementById("btnSound");
  const btnFullscreen = document.getElementById("btnFullscreen");
  const joystick = document.getElementById("joystick");
  const frameskip = document.getElementById("frameskip");
  const ram = document.getElementById("ram");

  let estyjs = null;
  let paused = false;

  function setStatus(text) {
    statusEl.textContent = text;
  }

  function getExt(name) {
    const i = String(name || "").lastIndexOf(".");
    return i >= 0 ? String(name).slice(i).toLowerCase() : "";
  }

  function loadFileToDrive(file, drive) {
    if (!file) return;
    const ext = getExt(file.name);
    try {
      if (ext === ".sts") {
        estyjs.openSnapshotFile(file);
        setStatus(`Öppnade snapshot från ${drive}: ${file.name}`);
      } else if (ext === ".st" || ext === ".msa") {
        estyjs.openFloppyFile(drive, file);
        setStatus(`Laddade diskimage i Drive ${drive}: ${file.name}`);
      } else if (ext === ".zip") {
        estyjs.openZipFile(drive, file);
        setStatus(`Öppnade ZIP för Drive ${drive}: ${file.name}`);
      } else {
        setStatus(`Filtypen stöds inte: ${ext || "okänd"}`);
      }
    } catch (err) {
      console.error(err);
      setStatus(`Kunde inte öppna filen: ${file.name}`);
    }
  }

  function wireEvents() {
    fileA.addEventListener("change", function (e) {
      const f = e.target.files && e.target.files[0];
      loadFileToDrive(f, "A");
    });

    fileB.addEventListener("change", function (e) {
      const f = e.target.files && e.target.files[0];
      loadFileToDrive(f, "B");
    });

    dropZone.addEventListener("dragover", function (e) {
      e.preventDefault();
      dropZone.classList.add("dragover");
    });

    dropZone.addEventListener("dragleave", function () {
      dropZone.classList.remove("dragover");
    });

    dropZone.addEventListener("drop", function (e) {
      e.preventDefault();
      dropZone.classList.remove("dragover");
      const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) loadFileToDrive(f, "A");
    });

    btnReset.addEventListener("click", function () {
      estyjs.reset();
      setStatus("Emulatorn återställd (Reset).");
    });

    btnPause.addEventListener("click", function () {
      const running = estyjs.pauseResume();
      paused = !running;
      btnPause.textContent = paused ? "Fortsätt" : "Pausa";
      setStatus(paused ? "Emulatorn är pausad." : "Emulatorn körs.");
    });

    btnSound.addEventListener("click", function () {
      const soundOn = estyjs.soundToggle();
      btnSound.textContent = soundOn ? "Ljud av" : "Ljud på";
      setStatus(soundOn ? "Ljud aktiverat." : "Ljud avstängt.");
    });

    btnFullscreen.addEventListener("click", function () {
      const canvas = document.getElementById("EstyJsOutput");
      if (!document.fullscreenElement) {
        canvas.requestFullscreen().catch(function (e) {
          console.error(e);
          setStatus("Helskärm kunde inte startas.");
        });
      } else {
        document.exitFullscreen();
      }
    });

    joystick.addEventListener("change", function () {
      estyjs.setJoystick(joystick.checked);
    });

    frameskip.addEventListener("change", function () {
      estyjs.setFrameskip(frameskip.checked);
    });

    ram.addEventListener("change", function () {
      estyjs.setMemory(ram.checked);
    });
  }

  function init() {
    try {
      estyjs = window.EstyJs ? window.EstyJs("EstyJsOutput") : null;
      if (!estyjs) {
        setStatus("Fel: kunde inte initiera EstyJs. Kontrollera att alla script laddades.");
        return;
      }
      wireEvents();
      try { estyjs.setJoystick(joystick.checked); } catch (e) { console.warn(e); }
      try { estyjs.setFrameskip(frameskip.checked); } catch (e) { console.warn(e); }
      // Avoid reset before ROM is loaded; only apply if user toggles.
      setStatus("Redo. Ladda en .st/.msa/.zip (laglig egen kopia) för Drive A.");
    } catch (err) {
      console.error(err);
      setStatus("Ett fel uppstod vid initiering av emulatorn.");
    }
  }

  window.addEventListener("load", function () {
    setTimeout(init, 200);
  });
})();
