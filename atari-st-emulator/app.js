(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const SETTINGS_KEY = "retro-hub-settings-v2";
  const RECENT_KEY = "atari-st-recent-files";

  function getExt(name) { const i = String(name || "").lastIndexOf("."); return i >= 0 ? String(name).slice(i).toLowerCase() : ""; }
  function fmtBytes(n){ if(!n && n!==0) return ''; const u=['B','KB','MB']; let i=0,v=n; while(v>=1024&&i<u.length-1){v/=1024;i++;} return ` (${v>=10||i===0?v.toFixed(0):v.toFixed(1)} ${u[i]})`; }
  function loadSettings() { try { return JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}"); } catch { return {}; } }
  function saveSettings(s) { localStorage.setItem(SETTINGS_KEY, JSON.stringify(Object.assign(loadSettings(), s))); }
  function toast(msg, type) {
    const wrap = document.getElementById('toastWrap'); if (!wrap) return;
    const el = document.createElement('div'); el.className = 'toast' + (type ? ' ' + type : '');
    el.textContent = msg; wrap.appendChild(el);
    setTimeout(() => { el.style.opacity='0'; el.style.transition='opacity .2s'; setTimeout(()=>el.remove(), 200); }, 2200);
  }

  // ---------- Tabs ----------
  function initTabs() {
    const tabs = Array.from(document.querySelectorAll(".sys-tab"));
    const panels = Array.from(document.querySelectorAll(".system-panel"));
    tabs.forEach((tab) => tab.addEventListener("click", () => {
      tabs.forEach(t => t.classList.remove("active"));
      panels.forEach(p => p.classList.remove("active"));
      tab.classList.add("active");
      const p = document.getElementById("panel-" + tab.dataset.system);
      if (p) p.classList.add("active");
      saveSettings({ lastSystem: tab.dataset.system });
    }));
    const last = loadSettings().lastSystem;
    if (last) { const t = tabs.find(x => x.dataset.system === last); if (t) t.click(); }
  }

  // ---------- About / SW ----------
  function initGlobal() {
    const about = $("aboutModal");
    $("btnAbout").addEventListener("click", () => { about.hidden = false; });
    $("closeAbout").addEventListener("click", () => { about.hidden = true; });
    about.addEventListener("click", (e) => { if (e.target === about) about.hidden = true; });
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});
    document.addEventListener('keydown', (e) => {
      if (!e.altKey) return;
      const map = { '1':'atari','2':'nes','3':'chip8','4':'more' };
      if (map[e.key]) { e.preventDefault(); const t = document.querySelector(`.sys-tab[data-system="${map[e.key]}"]`); if (t) t.click(); }
    });

    const keys = [SETTINGS_KEY, RECENT_KEY, "nes-recent", "chip8-recent", "ejs-last"];
    $("exportSettings").addEventListener("click", () => {
      const data = {}; keys.forEach(k => { const v = localStorage.getItem(k); if (v !== null) data[k] = v; });
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "retro-hub-settings.json"; a.click();
      toast('Inställningar exporterade.', 'ok');
    });
    $("importSettingsBtn").addEventListener("click", () => $("importSettingsFile").click());
    $("importSettingsFile").addEventListener("change", (e) => {
      const f = e.target.files && e.target.files[0]; if (!f) return;
      const r = new FileReader(); r.onload = () => { try { const data = JSON.parse(r.result); Object.keys(data).forEach(k => localStorage.setItem(k, data[k])); location.reload(); } catch { alert("Ogiltig inställningsfil."); } };
      r.readAsText(f); e.target.value = "";
    });
    $("resetSettings").addEventListener("click", () => { keys.forEach(k => localStorage.removeItem(k)); toast('Inställningar återställda. Laddar om...', 'ok'); setTimeout(()=>location.reload(), 400); });
  }

  // ---------- Atari ST ----------
  function initAtari() {
    const statusEl = $("status"), statusDot = $("statusDot"), romPill = $("romPill"), driveStatus = $("driveStatus");
    const fileA = $("fileA"), fileB = $("fileB"), dropZone = $("dropZone"), canvasWrap = $("canvasWrap"), scanlines = $("scanlines");
    const recentList = $("recentList"), fpsEl = $("fps");
    let estyjs = null, paused = false, soundOn = false, drives = { A: null, B: null };

    function setStatus(text, type) { statusEl.textContent = text; statusDot.className = "dot" + (type === "ok" ? " ok" : type === "err" ? " err" : ""); }
    function updateDriveStatus() { driveStatus.textContent = `A: ${drives.A || "tom"} | B: ${drives.B || "tom"}`; }
    function loadRecent() { try { return JSON.parse(localStorage.getItem(RECENT_KEY) || "[]"); } catch { return []; } }
    function renderRecent() {
      const items = loadRecent(); recentList.innerHTML = "";
      if (!items.length) { const li = document.createElement("li"); li.className = "empty"; li.textContent = "Inga filer ännu"; recentList.appendChild(li); return; }
      items.forEach(item => { const li = document.createElement("li"); li.title = item.name; li.textContent = item.name; recentList.appendChild(li); });
    }
    function saveRecent(name) { const items = loadRecent().filter(x => x.name !== name); items.unshift({ name, ext: getExt(name), at: Date.now() }); localStorage.setItem(RECENT_KEY, JSON.stringify(items.slice(0, 8))); renderRecent(); }
    function applyScale(mode) { canvasWrap.classList.remove("actual", "wide"); if (mode === "actual" || mode === "wide") canvasWrap.classList.add(mode); }

    function loadFileToDrive(file, drive) {
      if (!file) return;
      const ext = getExt(file.name);
      try {
        if (ext === ".sts") { estyjs.openSnapshotFile(file); setStatus(`Snapshot laddad: ${file.name}`, "ok"); }
        else if (ext === ".st" || ext === ".msa") { estyjs.openFloppyFile(drive, file); drives[drive] = file.name; updateDriveStatus(); setStatus(`Drive ${drive}: ${file.name}${fmtBytes(file.size)}`, "ok"); toast(`Laddad: ${file.name}`, 'ok'); saveRecent(file.name); if ($("autoResetDisk").checked) { setTimeout(()=>{ try{ estyjs.reset(); setStatus(`Drive ${drive}: ${file.name} (auto-reset)`, "ok"); }catch(e){} }, 300); } }
        else if (ext === ".zip") { estyjs.openZipFile(drive, file); drives[drive] = file.name; updateDriveStatus(); setStatus(`ZIP i Drive ${drive}: ${file.name}${fmtBytes(file.size)}`, "ok"); toast(`Laddad: ${file.name}`, 'ok'); saveRecent(file.name); if ($("autoResetDisk").checked) { setTimeout(()=>{ try{ estyjs.reset(); setStatus(`Drive ${drive}: ${file.name} (auto-reset)`, "ok"); }catch(e){} }, 300); } }
        else setStatus(`Filtypen stöds inte: ${ext || "okänd"}`, "err");
      } catch (err) { console.error(err); setStatus(`Kunde inte öppna filen: ${file.name}`, "err"); }
    }

    function downloadScreenshot() {
      try { const a = document.createElement("a"); a.download = `atari-st-${Date.now()}.png`; a.href = $("EstyJsOutput").toDataURL("image/png"); a.click(); setStatus("Skärmdump sparad.", "ok"); toast('Skärmdump sparad.', 'ok'); }
      catch (e) { console.error(e); setStatus("Kunde inte spara skärmdump.", "err"); }
    }

    function pollRom() {
      const tick = () => {
        try { const dbg = estyjs && estyjs._debug ? estyjs._debug() : null; if (dbg && dbg.loaded) { romPill.textContent = "ROM: redo"; romPill.classList.add("ok"); romPill.classList.remove("warn"); return; } } catch {}
        romPill.textContent = "ROM: laddar…"; romPill.classList.add("warn"); setTimeout(tick, 600);
      }; tick();
    }

    function startFps() {
      let frames = 0, last = performance.now();
      const loop = (now) => {
        if (!document.hidden) {
          frames++;
          if (now - last >= 1000) { fpsEl.textContent = `FPS: ${frames}`; frames = 0; last = now; }
        } else { frames = 0; last = now; }
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    }

    // Touch controls for Atari (synthetic key events)
    const keyMap = { ArrowUp:{key:"ArrowUp",code:"ArrowUp",keyCode:38}, ArrowDown:{key:"ArrowDown",code:"ArrowDown",keyCode:40}, ArrowLeft:{key:"ArrowLeft",code:"ArrowLeft",keyCode:37}, ArrowRight:{key:"ArrowRight",code:"ArrowRight",keyCode:39}, Control:{key:"Control",code:"ControlLeft",keyCode:17}, " ":{key:" ",code:"Space",keyCode:32} };
    const pressedKeys = new Set();
    function emitKey(type, k) { const def = keyMap[k]; if(!def) return; document.dispatchEvent(new KeyboardEvent(type,{key:def.key,code:def.code,keyCode:def.keyCode,which:def.keyCode,bubbles:true,cancelable:true})); }
    function bindTouch() {
      document.querySelectorAll("#touchControls [data-k]").forEach(btn => {
        const k = btn.getAttribute("data-k");
        const down = (e) => { e.preventDefault(); if(pressedKeys.has(k)) return; pressedKeys.add(k); emitKey("keydown",k); btn.classList.add("active"); };
        const up = (e) => { e.preventDefault(); if(!pressedKeys.has(k)) return; pressedKeys.delete(k); emitKey("keyup",k); btn.classList.remove("active"); };
        btn.addEventListener("pointerdown",down); btn.addEventListener("pointerup",up); btn.addEventListener("pointerleave",up); btn.addEventListener("pointercancel",up);
      });
    }

    // Gamepad
    const gpState = { up:false,down:false,left:false,right:false,fire:false };
    function pollGamepad() {
      const atariActive = document.getElementById("panel-atari").classList.contains("active") && !document.hidden;
      const pads = atariActive && navigator.getGamepads ? navigator.getGamepads() : []; const gp = pads && pads[0];
      const next = { up:false,down:false,left:false,right:false,fire:false };
      if (gp) {
        const axX = gp.axes[0]||0, axY = gp.axes[1]||0;
        next.left = axX<-0.4 || !!(gp.buttons[14]&&gp.buttons[14].pressed);
        next.right= axX> 0.4 || !!(gp.buttons[15]&&gp.buttons[15].pressed);
        next.up   = axY<-0.4 || !!(gp.buttons[12]&&gp.buttons[12].pressed);
        next.down = axY> 0.4 || !!(gp.buttons[13]&&gp.buttons[13].pressed);
        next.fire = !!(gp.buttons[0]&&gp.buttons[0].pressed) || !!(gp.buttons[1]&&gp.buttons[1].pressed);
      }
      [["up","ArrowUp"],["down","ArrowDown"],["left","ArrowLeft"],["right","ArrowRight"],["fire","Control"]].forEach(([f,k])=>{ if(next[f]!==gpState[f]){ emitKey(next[f]?"keydown":"keyup",k); gpState[f]=next[f]; } });
      requestAnimationFrame(pollGamepad);
    }

    // Settings
    const s = loadSettings();
    if (typeof s.joystick==="boolean") $("joystick").checked=s.joystick;
    if (typeof s.frameskip==="boolean") $("frameskip").checked=s.frameskip;
    if (typeof s.ram==="boolean") $("ram").checked=s.ram;
    if (typeof s.crt==="boolean") $("crt").checked=s.crt;
    if (typeof s.scale==="string") $("scaleMode").value=s.scale;
    if (typeof s.autoResetDisk==="boolean") $("autoResetDisk").checked=s.autoResetDisk;
    function persist() { saveSettings({ joystick:$("joystick").checked, frameskip:$("frameskip").checked, ram:$("ram").checked, crt:$("crt").checked, scale:$("scaleMode").value, autoResetDisk:$("autoResetDisk").checked }); }

    // Wire
    fileA.addEventListener("change", e=>{ const f=e.target.files&&e.target.files[0]; loadFileToDrive(f,"A"); e.target.value=""; });
    fileB.addEventListener("change", e=>{ const f=e.target.files&&e.target.files[0]; loadFileToDrive(f,"B"); e.target.value=""; });
    $("clearA").addEventListener("click",()=>{ drives.A=null; updateDriveStatus(); setStatus("Drive A rensad (UI).","ok"); });
    $("clearB").addEventListener("click",()=>{ drives.B=null; updateDriveStatus(); setStatus("Drive B rensad (UI).","ok"); });
    dropZone.addEventListener("dragover",e=>{e.preventDefault(); dropZone.classList.add("dragover");});
    dropZone.addEventListener("dragleave",()=>dropZone.classList.remove("dragover"));
    dropZone.addEventListener("drop",e=>{ e.preventDefault(); dropZone.classList.remove("dragover"); const f=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0]; if(f) loadFileToDrive(f,"A"); });
    $("canvasShell").addEventListener("dragover",e=>e.preventDefault());
    $("canvasShell").addEventListener("drop",e=>{ e.preventDefault(); const f=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0]; if(f) loadFileToDrive(f,"A"); });
    $("btnReset").addEventListener("click",()=>{ estyjs.reset(); setStatus("Emulatorn återställd.","ok"); });
    $("btnPause").addEventListener("click",()=>{ const running=estyjs.pauseResume(); paused=!running; $("btnPause").textContent=paused?"Fortsätt":"Pausa"; setStatus(paused?"Pausad.":"Kör.","ok"); });
    $("btnSound").addEventListener("click",()=>{ soundOn=!!estyjs.soundToggle(); $("btnSound").textContent=soundOn?"Ljud av":"Ljud på"; setStatus(soundOn?"Ljud på.":"Ljud av.","ok"); });
    $("btnFullscreen").addEventListener("click",()=>{ const el=$("canvasShell"); if(!document.fullscreenElement) el.requestFullscreen().catch(()=>setStatus("Helskärm misslyckades.","err")); else document.exitFullscreen(); });
    $("canvasShell").addEventListener("dblclick",()=>{ const el=$("canvasShell"); if(!document.fullscreenElement) el.requestFullscreen().catch(()=>{}); else document.exitFullscreen(); });
    $("btnScreenshot").addEventListener("click",downloadScreenshot);
    $("btnScreenshot2").addEventListener("click",downloadScreenshot);
    $("btnLoadState").addEventListener("click",()=>$("loadStateInput").click());
    $("loadStateInput").addEventListener("change",e=>{ const f=e.target.files&&e.target.files[0]; if(f) loadFileToDrive(f,"A"); e.target.value=""; });
    $("joystick").addEventListener("change",e=>{ estyjs.setJoystick(e.target.checked); persist(); });
    $("frameskip").addEventListener("change",e=>{ estyjs.setFrameskip(e.target.checked); persist(); });
    $("ram").addEventListener("change",e=>{ try{ estyjs.setMemory(e.target.checked); setStatus(e.target.checked?"1 MB RAM.":"512 KB RAM.","ok"); persist(); }catch(err){console.error(err);} });
    $("crt").addEventListener("change",e=>{ scanlines.classList.toggle("on", e.target.checked); persist(); });
    $("autoResetDisk").addEventListener("change",()=>persist());
    $("scaleMode").addEventListener("change",e=>{ applyScale(e.target.value); persist(); });
    $("clearRecent").addEventListener("click",()=>{ localStorage.removeItem(RECENT_KEY); renderRecent(); });
    document.addEventListener("keydown",e=>{ const tag=(e.target&&e.target.tagName||"").toLowerCase(); if(tag==="input"||tag==="select"||tag==="textarea") return; if(e.altKey&&(e.key==="p"||e.key==="P")){e.preventDefault();$("btnPause").click();} if(e.altKey&&(e.key==="r"||e.key==="R")){e.preventDefault();$("btnReset").click();} if(e.altKey&&(e.key==="s"||e.key==="S")){e.preventDefault();downloadScreenshot();} });
    let autoPaused=false;
    document.addEventListener('visibilitychange',()=>{ if(document.hidden){ if(!paused){ try{estyjs.pauseResume(); paused=true; autoPaused=true; $("btnPause").textContent='Fortsätt';}catch{} } } else if(autoPaused){ try{estyjs.pauseResume(); paused=false; autoPaused=false; $("btnPause").textContent='Pausa';}catch{} } });

    // Init
    try {
      estyjs = window.EstyJs ? window.EstyJs("EstyJsOutput") : null;
      if (!estyjs) { setStatus("Kunde inte initiera EstyJs.", "err"); return; }
      window.estyjs = estyjs;
      bindTouch(); renderRecent(); updateDriveStatus();
      scanlines.classList.toggle("on", $("crt").checked); applyScale($("scaleMode").value);
      try { estyjs.setJoystick($("joystick").checked); } catch {}
      try { estyjs.setFrameskip($("frameskip").checked); } catch {}
      pollRom(); startFps(); pollGamepad();
      setStatus("Redo. Dra in en .st/.msa/.zip i Drive A och kör.", "ok");
    } catch (err) { console.error(err); setStatus("Initieringsfel. Se konsolen.", "err"); }
  }

  // ---------- NES ----------
  function initNES() {
    const canvas = $("nesCanvas"); const ctx = canvas.getContext("2d");
    const img = ctx.createImageData(256,240); const buf32 = new Uint32Array(img.data.buffer);
    let nes = null, running = false, paused = false, raf = null, last = performance.now(), frames=0;
    let audioCtx=null, scriptNode=null, audioL=[], audioR=[], nesSoundOn=false;

    function setNesStatus(t) { $("nesStatus").textContent = t; }
    const NES_RECENT='nes-recent';
    function renderNesRecent(){ const ul=$('nesRecent'); if(!ul) return; let items=[]; try{items=JSON.parse(localStorage.getItem(NES_RECENT)||'[]')}catch{} ul.innerHTML=''; if(!items.length){ul.innerHTML='<li class="empty">Inga filer ännu</li>';return;} items.forEach(n=>{const li=document.createElement('li');li.textContent=n;li.title=n;ul.appendChild(li);}); }
    function saveNesRecent(n){ let items=[]; try{items=JSON.parse(localStorage.getItem(NES_RECENT)||'[]')}catch{} items=[n,...items.filter(x=>x!==n)].slice(0,8); localStorage.setItem(NES_RECENT,JSON.stringify(items)); renderNesRecent(); }
    $("nesClearRecent").addEventListener("click",()=>{localStorage.removeItem(NES_RECENT);renderNesRecent();});
    renderNesRecent();
    function ensure() {
      if (nes) return nes;
      nes = new jsnes.NES({
        onFrame: function(frameBuffer) {
          for (let i = 0; i < 256 * 240; i++) buf32[i] = 0xFF000000 | frameBuffer[i];
          ctx.putImageData(img, 0, 0);
        },
        onAudioSample: function(l, r) { if (nesSoundOn) { audioL.push(l); audioR.push(r); } }
      });
      return nes;
    }
    function loop(now) {
      if (!running) return;
      if (!paused) { nes.frame(); frames++; if (now-last>=1000){ $("nesFps").textContent = `FPS: ${frames}`; frames=0; last=now; } }
      raf = requestAnimationFrame(loop);
    }
    function start() { if (running) return; running = true; paused = false; raf = requestAnimationFrame(loop); }
    function stop() { running = false; if (raf) cancelAnimationFrame(raf); }
    let nesGain=null;
    function ensureAudio() {
      if (audioCtx) return;
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      audioCtx = new AC({ sampleRate: 44100 });
      scriptNode = audioCtx.createScriptProcessor(1024, 0, 2);
      nesGain = audioCtx.createGain(); nesGain.gain.value = ($("nesVolume").value||70)/100;
      scriptNode.onaudioprocess = (e) => {
        const outL = e.outputBuffer.getChannelData(0), outR = e.outputBuffer.getChannelData(1);
        for (let i=0;i<outL.length;i++){ outL[i]=audioL.length?audioL.shift():0; outR[i]=audioR.length?audioR.shift():0; }
        if (audioL.length>4096){ audioL.splice(0,audioL.length-2048); audioR.splice(0,audioR.length-2048); }
      };
      scriptNode.connect(nesGain).connect(audioCtx.destination);
    }
    $("nesSound").addEventListener("click",()=>{ ensureAudio(); nesSoundOn=!nesSoundOn; if(audioCtx && audioCtx.state==='suspended') audioCtx.resume(); $("nesSound").textContent=nesSoundOn?"Ljud av":"Ljud på"; setNesStatus(nesSoundOn?"NES-ljud på.":"NES-ljud av."); });
    $("nesVolume").addEventListener("input",e=>{ if(nesGain) nesGain.gain.value = e.target.value/100; });

    function loadROM(file) {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const arr = new Uint8Array(reader.result);
          // Chunked conversion is much faster than per-byte string concatenation for large ROMs.
          let bin = "";
          const CHUNK = 0x8000;
          for (let i = 0; i < arr.length; i += CHUNK) bin += String.fromCharCode.apply(null, arr.subarray(i, i + CHUNK));
          ensure(); nes.loadROM(bin); start(); setNesStatus(`Kör: ${file.name}${fmtBytes(file.size)}`); saveNesRecent(file.name); toast(`NES laddad: ${file.name}`, 'ok');
        } catch(e) { console.error(e); setNesStatus("Kunde inte ladda ROM."); }
      };
      reader.readAsArrayBuffer(file);
    }

    $("nesFile").addEventListener("change", e=>{ const f=e.target.files&&e.target.files[0]; if(f) loadROM(f); e.target.value=""; });
    const nd=$("nesDrop"); nd.addEventListener("dragover",e=>{e.preventDefault(); nd.classList.add("dragover");}); nd.addEventListener("dragleave",()=>nd.classList.remove("dragover"));
    nd.addEventListener("drop",e=>{e.preventDefault(); nd.classList.remove("dragover"); const f=e.dataTransfer.files&&e.dataTransfer.files[0]; if(f) loadROM(f);});
    $("nesReset").addEventListener("click",()=>{ if(nes){ nes.reset(); setNesStatus("NES återställd."); }});
    $("nesPause").addEventListener("click",()=>{ paused=!paused; $("nesPause").textContent=paused?"Fortsätt":"Pausa"; setNesStatus(paused?"Pausad.":"Kör."); });
    $("nesFullscreen").addEventListener("click",()=>{ const el=canvas; if(!document.fullscreenElement) el.requestFullscreen().catch(()=>{}); else document.exitFullscreen(); });
    $("nesScreenshot").addEventListener("click",()=>{ try{ const a=document.createElement('a'); a.download=`nes-${Date.now()}.png`; a.href=canvas.toDataURL('image/png'); a.click(); setNesStatus('Skärmdump sparad.'); toast('Skärmdump sparad.','ok'); }catch(e){ setNesStatus('Kunde inte spara skärmdump.'); toast('Kunde inte spara skärmdump.','err'); } });
    canvas.addEventListener('dblclick',()=>{ if(!document.fullscreenElement) canvas.requestFullscreen().catch(()=>{}); else document.exitFullscreen(); });
    let nesAutoPaused=false;
    document.addEventListener('visibilitychange',()=>{ if(document.hidden){ if(!paused && running){ paused=true; nesAutoPaused=true; $("nesPause").textContent='Fortsätt'; } } else if(nesAutoPaused){ paused=false; nesAutoPaused=false; $("nesPause").textContent='Pausa'; } });

    const keyMap = { ArrowUp:jsnes.Controller.BUTTON_UP, ArrowDown:jsnes.Controller.BUTTON_DOWN, ArrowLeft:jsnes.Controller.BUTTON_LEFT, ArrowRight:jsnes.Controller.BUTTON_RIGHT, z:jsnes.Controller.BUTTON_A, x:jsnes.Controller.BUTTON_B, Enter:jsnes.Controller.BUTTON_START, Shift:jsnes.Controller.BUTTON_SELECT };
    function bindBtn(id, btn){ const el=$(id); if(!el) return; const down=e=>{e.preventDefault(); ensure(); nes.buttonDown(1,btn); el.classList.add('active');}; const up=e=>{e.preventDefault(); ensure(); nes.buttonUp(1,btn); el.classList.remove('active');}; el.addEventListener('pointerdown',down); el.addEventListener('pointerup',up); el.addEventListener('pointerleave',up); el.addEventListener('pointercancel',up); }
    bindBtn('nesBtnA', jsnes.Controller.BUTTON_A); bindBtn('nesBtnB', jsnes.Controller.BUTTON_B); bindBtn('nesBtnStart', jsnes.Controller.BUTTON_START); bindBtn('nesBtnSelect', jsnes.Controller.BUTTON_SELECT);
    document.addEventListener("keydown", e=>{ if(!document.getElementById("panel-nes").classList.contains("active")) return; const k=e.key.length===1?e.key.toLowerCase():e.key; if(keyMap[k]!==undefined){ e.preventDefault(); ensure(); nes.buttonDown(1,keyMap[k]); } });
    document.addEventListener("keyup", e=>{ if(!document.getElementById("panel-nes").classList.contains("active")) return; const k=e.key.length===1?e.key.toLowerCase():e.key; if(keyMap[k]!==undefined){ e.preventDefault(); ensure(); nes.buttonUp(1,keyMap[k]); } });
  }

  // ---------- CHIP-8 ----------
  function initChip8() {
    const canvas = $("chip8Canvas"); canvas.width = 640; canvas.height = 320;
    const chip = new window.Chip8(canvas);
    // Don't burn a rAF loop before a program is loaded; start on load/demo.
    let audioCtx=null, osc=null, gain=null, c8Vol=0.03;
    function ensureAudio(){ if(audioCtx) return; const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return; audioCtx=new AC(); gain=audioCtx.createGain(); gain.gain.value=0; osc=audioCtx.createOscillator(); osc.type='square'; osc.frequency.value=440; osc.connect(gain).connect(audioCtx.destination); osc.start(); }
    chip.onSound = (on)=>{ if(!audioCtx) return; if(audioCtx.state==='suspended') audioCtx.resume(); gain.gain.value = on ? c8Vol : 0; };
    $("chip8Volume").addEventListener("input",e=>{ c8Vol = (e.target.value/100)*0.1; });
    $("chip8Speed").addEventListener("input",e=>{ chip.speed = parseInt(e.target.value,10)||10; });
    function setStatus(t){ $("chip8Status").textContent=t; }
    const C8_RECENT='chip8-recent';
    function renderC8Recent(){ const ul=$('chip8Recent'); if(!ul) return; let items=[]; try{items=JSON.parse(localStorage.getItem(C8_RECENT)||'[]')}catch{} ul.innerHTML=''; if(!items.length){ul.innerHTML='<li class="empty">Inga filer ännu</li>';return;} items.forEach(n=>{const li=document.createElement('li');li.textContent=n;li.title=n;ul.appendChild(li);}); }
    function saveC8Recent(n){ let items=[]; try{items=JSON.parse(localStorage.getItem(C8_RECENT)||'[]')}catch{} items=[n,...items.filter(x=>x!==n)].slice(0,8); localStorage.setItem(C8_RECENT,JSON.stringify(items)); renderC8Recent(); }
    $("chip8ClearRecent").addEventListener("click",()=>{localStorage.removeItem(C8_RECENT);renderC8Recent();});
    renderC8Recent();

    function loadFile(file) {
      ensureAudio();
      const r = new FileReader();
      r.onload = () => { try { chip.load(r.result); chip.start(); setStatus(`Kör: ${file.name}${fmtBytes(file.size)}`); saveC8Recent(file.name); toast(`CHIP-8 laddad: ${file.name}`, 'ok'); } catch(e){ console.error(e); setStatus("Kunde inte ladda program."); toast('Kunde inte ladda CHIP-8.', 'err'); } };
      r.readAsArrayBuffer(file);
    }
    $("chip8File").addEventListener("change", e=>{ const f=e.target.files&&e.target.files[0]; if(f) loadFile(f); e.target.value=""; });
    const cd=$("chip8Drop"); cd.addEventListener("dragover",e=>{e.preventDefault(); cd.classList.add("dragover");}); cd.addEventListener("dragleave",()=>cd.classList.remove("dragover"));
    cd.addEventListener("drop",e=>{e.preventDefault(); cd.classList.remove("dragover"); const f=e.dataTransfer.files&&e.dataTransfer.files[0]; if(f) loadFile(f);});
    $("chip8Reset").addEventListener("click",()=>{ chip.reset(); chip.drawFlag=true; chip.render(); setStatus("CHIP-8 återställd."); });
    $("chip8Pause").addEventListener("click",()=>{ const running=chip.pauseResume(); $("chip8Pause").textContent=running?"Pausa":"Fortsätt"; setStatus(running?"Kör.":"Pausad."); });
    $("chip8Fullscreen").addEventListener("click",()=>{ if(!document.fullscreenElement) canvas.requestFullscreen().catch(()=>{}); else document.exitFullscreen(); });
    $("chip8Screenshot").addEventListener("click",()=>{ try{ const a=document.createElement('a'); a.download=`chip8-${Date.now()}.png`; a.href=canvas.toDataURL('image/png'); a.click(); setStatus('Skärmdump sparad.'); toast('Skärmdump sparad.','ok'); }catch(e){ setStatus('Kunde inte spara skärmdump.'); toast('Kunde inte spara skärmdump.','err'); } });
    canvas.addEventListener('dblclick',()=>{ if(!document.fullscreenElement) canvas.requestFullscreen().catch(()=>{}); else document.exitFullscreen(); });
    let c8AutoPaused=false;
    document.addEventListener('visibilitychange',()=>{ if(document.hidden){ if(!chip.paused){ chip.pauseResume(); c8AutoPaused=true; $("chip8Pause").textContent='Fortsätt'; } } else if(c8AutoPaused){ chip.pauseResume(); c8AutoPaused=false; $("chip8Pause").textContent='Pausa'; } });
    $("chip8Demo").addEventListener("click",()=>{
      ensureAudio();
      const b64="00E0A22A600C6108D01F7009A239D01FA23CD01F640060F0D01FA24AD01F7208A234D01FA23ED01F6060F0D01FA246D01F7208A240D01F7040F2D01FA24CD01FA24ED01F7010F2D01F1218";
      const bytes=new Uint8Array(b64.match(/.{1,2}/g).map(h=>parseInt(h,16)));
      chip.load(bytes.buffer); chip.start(); setStatus("Kör: Inbyggd demo (test-ROM).");
    });

    document.addEventListener("keydown", e=>{ if(!document.getElementById("panel-chip8").classList.contains("active")) return; const k=e.key.toLowerCase(); if(chip.keyMap[k]!==undefined){ e.preventDefault(); chip.keys[chip.keyMap[k]]=1; } });
    document.addEventListener("keyup", e=>{ if(!document.getElementById("panel-chip8").classList.contains("active")) return; const k=e.key.toLowerCase(); if(chip.keyMap[k]!==undefined){ e.preventDefault(); chip.keys[chip.keyMap[k]]=0; } });
  }

  // ---------- More Systems (EmulatorJS) ----------
  function initMore() {
    const status = $("ejsStatus"); const label = $("ejsSystemLabel");
    let currentUrl = null;
    try { const last = JSON.parse(localStorage.getItem("ejs-last")||"{}"); if(last.core) $("ejsCore").value = last.core; if(last.name) setStatus(`Senast använd ROM: ${last.name}`); } catch {}
    function setStatus(t){ status.textContent=t; }
    function stop() {
      $("ejsPlayer").innerHTML = "";
      $("ejsPlaceholder").style.display = "flex";
      if (currentUrl) { URL.revokeObjectURL(currentUrl); currentUrl = null; }
      setStatus("Stoppad."); label.textContent = "—";
    }
    $("ejsStop").addEventListener("click", stop);
    $("ejsStart").addEventListener("click", () => {
      const file = $("ejsFile").files && $("ejsFile").files[0];
      const core = $("ejsCore").value;
      if (!file) { setStatus("Välj en ROM-fil först."); return; }
      stop();
      $("ejsPlaceholder").style.display = "none";
      if (currentUrl) URL.revokeObjectURL(currentUrl);
      currentUrl = URL.createObjectURL(file);
      window.EJS_player = "#ejsPlayer";
      window.EJS_core = core;
      window.EJS_gameUrl = currentUrl;
      window.EJS_pathtodata = "https://cdn.emulatorjs.org/stable/data/";
      window.EJS_startOnLoaded = true;
      const wrap = $("ejsPlayer");
      wrap.innerHTML = "";
      const div = document.createElement("div");
      div.style.width = "100%"; div.style.height = "100%";
      div.id = "ejs-game";
      wrap.appendChild(div);
      window.EJS_player = "#ejs-game";
      const old = document.getElementById("ejs-loader-script");
      if (old) old.remove();
      const s = document.createElement("script");
      s.id = "ejs-loader-script";
      s.src = "https://cdn.emulatorjs.org/stable/data/loader.js";
      s.onload = () => setStatus(`Kör: ${file.name}`);
      s.onerror = () => setStatus("Kunde inte ladda EmulatorJS från CDN.");
      document.body.appendChild(s);
      label.textContent = $("ejsCore").selectedOptions[0].textContent;
      try { localStorage.setItem("ejs-last", JSON.stringify({ core, name: file.name })); } catch {}
      setStatus(`Laddar EmulatorJS: ${file.name}${fmtBytes(file.size)}...`); toast('Startar EmulatorJS...', 'ok');
    });
  }

  // Scripts are deferred, so the DOM is ready by the time this runs.
  window.addEventListener("load", () => {
    initGlobal(); initTabs(); initAtari(); initNES(); initChip8(); initMore();
  });
})();