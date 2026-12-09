// Minimal CHIP-8 emulator (self-contained)
(function () {
  'use strict';
  const FONT = [
    0xF0,0x90,0x90,0x90,0xF0, //0
    0x20,0x60,0x20,0x20,0x70, //1
    0xF0,0x10,0xF0,0x80,0xF0, //2
    0xF0,0x10,0xF0,0x10,0xF0, //3
    0x90,0x90,0xF0,0x10,0x10, //4
    0xF0,0x80,0xF0,0x10,0xF0, //5
    0xF0,0x80,0xF0,0x90,0xF0, //6
    0xF0,0x10,0x20,0x40,0x40, //7
    0xF0,0x90,0xF0,0x90,0xF0, //8
    0xF0,0x90,0xF0,0x10,0xF0, //9
    0xF0,0x90,0xF0,0x90,0x90, //A
    0xE0,0x90,0xE0,0x90,0xE0, //B
    0xF0,0x80,0x80,0x80,0xF0, //C
    0xE0,0x90,0x90,0x90,0xE0, //D
    0xF0,0x80,0xF0,0x80,0xF0, //E
    0xF0,0x80,0xF0,0x80,0x80  //F
  ];

  function Chip8(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.reset();
    this.keyMap = { '1':0x1,'2':0x2,'3':0x3,'4':0xC,'q':0x4,'w':0x5,'e':0x6,'r':0xD,'a':0x7,'s':0x8,'d':0x9,'f':0xE,'z':0xA,'x':0x0,'c':0xB,'v':0xF };
    this.running = false;
    this.paused = false;
    this.raf = null;
    this.last = 0;
    this.acc = 0;
    this.speed = 10; // cycles per frame tick
  }

  Chip8.prototype.reset = function () {
    this.mem = new Uint8Array(4096);
    this.V = new Uint8Array(16);
    this.I = 0; this.pc = 0x200; this.sp = 0;
    this.stack = new Uint16Array(16);
    this.delay = 0; this.sound = 0;
    this.keys = new Uint8Array(16);
    this.display = new Uint8Array(64 * 32);
    this.drawFlag = true;
    this.waitReg = -1;
    this.mem.set(FONT, 0);
  };

  Chip8.prototype.load = function (buffer) {
    this.reset();
    const rom = new Uint8Array(buffer);
    for (let i = 0; i < rom.length && i < 4096 - 0x200; i++) this.mem[0x200 + i] = rom[i];
    this.drawFlag = true;
  };

  Chip8.prototype.cycle = function () {
    if (this.waitReg >= 0) return;
    const op = (this.mem[this.pc] << 8) | this.mem[this.pc + 1];
    const x = (op >> 8) & 0xF, y = (op >> 4) & 0xF;
    const n = op & 0xF, nn = op & 0xFF, nnn = op & 0xFFF;
    this.pc = (this.pc + 2) & 0xFFF;
    switch (op & 0xF000) {
      case 0x0000:
        if (op === 0x00E0) { this.display.fill(0); this.drawFlag = true; }
        else if (op === 0x00EE) { this.sp = (this.sp - 1) & 0xF; this.pc = this.stack[this.sp]; }
        break;
      case 0x1000: this.pc = nnn; break;
      case 0x2000: this.stack[this.sp] = this.pc; this.sp = (this.sp + 1) & 0xF; this.pc = nnn; break;
      case 0x3000: if (this.V[x] === nn) this.pc = (this.pc + 2) & 0xFFF; break;
      case 0x4000: if (this.V[x] !== nn) this.pc = (this.pc + 2) & 0xFFF; break;
      case 0x5000: if (this.V[x] === this.V[y]) this.pc = (this.pc + 2) & 0xFFF; break;
      case 0x6000: this.V[x] = nn; break;
      case 0x7000: this.V[x] = (this.V[x] + nn) & 0xFF; break;
      case 0x8000:
        switch (n) {
          case 0x0: this.V[x] = this.V[y]; break;
          case 0x1: this.V[x] |= this.V[y]; break;
          case 0x2: this.V[x] &= this.V[y]; break;
          case 0x3: this.V[x] ^= this.V[y]; break;
          case 0x4: { const s = this.V[x] + this.V[y]; this.V[0xF] = s > 255 ? 1 : 0; this.V[x] = s & 0xFF; break; }
          case 0x5: this.V[0xF] = this.V[x] >= this.V[y] ? 1 : 0; this.V[x] = (this.V[x] - this.V[y]) & 0xFF; break;
          case 0x6: this.V[0xF] = this.V[x] & 1; this.V[x] >>= 1; break;
          case 0x7: this.V[0xF] = this.V[y] >= this.V[x] ? 1 : 0; this.V[x] = (this.V[y] - this.V[x]) & 0xFF; break;
          case 0xE: this.V[0xF] = (this.V[x] >> 7) & 1; this.V[x] = (this.V[x] << 1) & 0xFF; break;
        } break;
      case 0x9000: if (this.V[x] !== this.V[y]) this.pc = (this.pc + 2) & 0xFFF; break;
      case 0xA000: this.I = nnn; break;
      case 0xB000: this.pc = (nnn + this.V[0]) & 0xFFF; break;
      case 0xC000: this.V[x] = (Math.random() * 256 | 0) & nn; break;
      case 0xD000: {
        this.V[0xF] = 0;
        for (let row = 0; row < n; row++) {
          const spr = this.mem[(this.I + row) & 0xFFF];
          for (let col = 0; col < 8; col++) {
            if (spr & (0x80 >> col)) {
              const px = (this.V[x] + col) % 64;
              const py = (this.V[y] + row) % 32;
              const idx = py * 64 + px;
              if (this.display[idx]) this.V[0xF] = 1;
              this.display[idx] ^= 1;
            }
          }
        }
        this.drawFlag = true;
        break;
      }
      case 0xE000:
        if (nn === 0x9E) { if (this.keys[this.V[x] & 0xF]) this.pc = (this.pc + 2) & 0xFFF; }
        else if (nn === 0xA1) { if (!this.keys[this.V[x] & 0xF]) this.pc = (this.pc + 2) & 0xFFF; }
        break;
      case 0xF000:
        switch (nn) {
          case 0x07: this.V[x] = this.delay; break;
          case 0x0A: this.waitReg = x; break;
          case 0x15: this.delay = this.V[x]; break;
          case 0x18: this.sound = this.V[x]; break;
          case 0x1E: this.I = (this.I + this.V[x]) & 0xFFF; break;
          case 0x29: this.I = (this.V[x] & 0xF) * 5; break;
          case 0x33: this.mem[this.I] = Math.floor(this.V[x] / 100); this.mem[this.I+1] = Math.floor(this.V[x] / 10) % 10; this.mem[this.I+2] = this.V[x] % 10; break;
          case 0x55: for (let i = 0; i <= x; i++) this.mem[(this.I + i) & 0xFFF] = this.V[i]; break;
          case 0x65: for (let i = 0; i <= x; i++) this.V[i] = this.mem[(this.I + i) & 0xFFF]; break;
        } break;
    }
  };

  Chip8.prototype.tickTimers = function () { if (this.delay > 0) this.delay--; if (this.sound > 0) { this.sound--; if (this.onSound) this.onSound(true); } else { if (this.onSound) this.onSound(false); } };

  Chip8.prototype.render = function () {
    if (!this.drawFlag) return;
    // Reuse offscreen canvas + ImageData instead of allocating every frame.
    if (!this._off) {
      this._off = document.createElement('canvas');
      this._off.width = 64; this._off.height = 32;
      this._offCtx = this._off.getContext('2d');
      this._img = this._offCtx.createImageData(64, 32);
    }
    const data = this._img.data;
    for (let i = 0; i < 64 * 32; i++) {
      const j = i * 4;
      if (this.display[i]) { data[j] = 124; data[j+1] = 140; data[j+2] = 255; }
      else { data[j] = 10; data[j+1] = 12; data[j+2] = 20; }
      data[j+3] = 255;
    }
    this._offCtx.putImageData(this._img, 0, 0);
    const ctx = this.ctx;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(this._off, 0, 0, this.canvas.width, this.canvas.height);
    this.drawFlag = false;
  };

  Chip8.prototype.stepFrame = function () {
    if (this.paused) return;
    if (this.waitReg >= 0) {
      for (let k=0;k<16;k++) if (this.keys[k]) { this.V[this.waitReg]=k; this.waitReg=-1; break; }
    }
    for (let i = 0; i < this.speed; i++) { if (this.waitReg>=0) break; this.cycle(); }
    this.tickTimers();
    this.render();
  };

  Chip8.prototype.start = function () {
    this.running = true;
    if (this.raf) return;
    this.paused = false;
    const loop = () => {
      this.raf = null;
      if (!this.running || this.paused) return;
      this.stepFrame();
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  };
  Chip8.prototype.stop = function () {
    this.running = false; this.paused = true;
    if (this.raf) { cancelAnimationFrame(this.raf); this.raf = null; }
  };
  Chip8.prototype.pauseResume = function () {
    if (this.paused || !this.running) this.start(); else this.stop();
    return this.running;
  };

  window.Chip8 = Chip8;
})();