const Sonido = {
  ctx: null,
  maestro: null,
  bufferRuido: null,
  activos: [],
  timers: [],

  // ---------- Base ----------

  contexto() {
    if (!this.ctx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      this.ctx = new C();
      this.maestro = this.ctx.createGain();
      this.maestro.gain.value = 0.8;
      const comp = this.ctx.createDynamicsCompressor();
      this.maestro.connect(comp);
      comp.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  },

  iniciarGlobal() {
    const despertar = () => {
      this.contexto();
      if (this.ctx && this.ctx.state === 'running') {
        ['pointerdown', 'keydown', 'touchstart'].forEach((e) =>
          window.removeEventListener(e, despertar));
      }
    };
    ['pointerdown', 'keydown', 'touchstart'].forEach((e) =>
      window.addEventListener(e, despertar, { passive: true }));
  },

  setVolumen(v) {
    this.contexto();
    if (this.maestro) this.maestro.gain.value = Phaser.Math.Clamp(v, 0, 1);
  },

  ruido() {
    const ctx = this.contexto();
    if (!this.bufferRuido) {
      const largo = ctx.sampleRate * 2;
      this.bufferRuido = ctx.createBuffer(1, largo, ctx.sampleRate);
      const datos = this.bufferRuido.getChannelData(0);
      for (let i = 0; i < largo; i++) datos[i] = Math.random() * 2 - 1;
    }
    return this.bufferRuido;
  },

  tono(o) {
    const ctx = this.contexto();
    if (!ctx) return;
    const t = ctx.currentTime + (o.delay || 0);
    const osc = ctx.createOscillator();
    osc.type = o.tipo || 'sine';
    osc.frequency.setValueAtTime(o.f1, t);
    if (o.f2 && o.f2 !== o.f1) osc.frequency.exponentialRampToValueAtTime(o.f2, t + o.dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, o.vol), t + (o.ataque || 0.01));
    g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);

    if (o.filtro) {
      const f = ctx.createBiquadFilter();
      f.type = o.filtro.tipo;
      f.frequency.value = o.filtro.f;
      osc.connect(f);
      f.connect(g);
    } else {
      osc.connect(g);
    }
    g.connect(this.maestro);
    osc.start(t);
    osc.stop(t + o.dur + 0.05);
  },

  rafaga(dur, tipo, freq, vol, q) {
    const ctx = this.contexto();
    if (!ctx) return;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.ruido();

    const f = ctx.createBiquadFilter();
    f.type = tipo;
    f.frequency.value = freq;
    f.Q.value = q || 1;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    src.connect(f);
    f.connect(g);
    g.connect(this.maestro);
    src.start(t);
    src.stop(t + dur + 0.05);
  },

  // ---------- Efectos ----------

  efecto(nombre, volumen) {
    const ctx = this.contexto();
    if (!ctx) return;
    const v = volumen == null ? 1 : volumen;
    if (v < 0.02) return;

    switch (nombre) {
      case 'paso':
        this.rafaga(0.09, 'lowpass', 380, 0.14 * v);
        break;
      case 'paso_rapido':
        this.rafaga(0.07, 'lowpass', 520, 0.2 * v);
        break;
      case 'linterna':
        this.tono({ f1: 1900, f2: 1200, dur: 0.03, tipo: 'square', vol: 0.08 * v });
        this.rafaga(0.03, 'highpass', 2500, 0.06 * v);
        break;
      case 'pieza':
        this.tono({ f1: 880, dur: 0.9, vol: 0.18 * v });
        this.tono({ f1: 1318, dur: 0.9, vol: 0.14 * v, delay: 0.12 });
        this.tono({ f1: 1760, dur: 0.7, vol: 0.06 * v, delay: 0.24 });
        break;
      case 'llave':
        [2200, 2600, 3100].forEach((f, i) =>
          this.tono({ f1: f, dur: 0.25, tipo: 'triangle', vol: 0.1 * v, delay: i * 0.06 }));
        break;
      case 'puerta':
        this.tono({
          f1: 110, f2: 70, dur: 0.9, tipo: 'sawtooth', vol: 0.1 * v,
          filtro: { tipo: 'lowpass', f: 420 }
        });
        this.rafaga(0.5, 'bandpass', 600, 0.04 * v);
        break;
      case 'nota':
        this.rafaga(0.25, 'bandpass', 3200, 0.09 * v, 2);
        break;
      case 'dano':
        this.tono({ f1: 140, f2: 40, dur: 0.28, vol: 0.5 * v });
        this.rafaga(0.2, 'lowpass', 900, 0.3 * v);
        break;
      case 'muerte':
        this.tono({
          f1: 260, f2: 35, dur: 1.8, tipo: 'sawtooth', vol: 0.22 * v,
          filtro: { tipo: 'lowpass', f: 900 }
        });
        this.tono({ f1: 70, f2: 30, dur: 2, vol: 0.4 * v });
        this.rafaga(1.4, 'lowpass', 500, 0.2 * v);
        break;
      case 'tacones':
        this.rafaga(0.03, 'highpass', 1800, 0.35 * v);
        this.tono({ f1: 1400, f2: 900, dur: 0.02, tipo: 'square', vol: 0.04 * v });
        break;
      case 'cascos':
        this.tono({ f1: 150, f2: 70, dur: 0.08, vol: 0.35 * v });
        this.rafaga(0.05, 'bandpass', 900, 0.25 * v, 1.5);
        break;
      case 'motor':
        this.iniciarMotor();
        break;
    }
  },

  relincho(volumen) {
    const ctx = this.contexto();
    if (!ctx) return;
    const v = volumen == null ? 1 : volumen;
    if (v < 0.02) return;
    const t = ctx.currentTime;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.28 * v, t + 0.08);
    g.gain.setValueAtTime(0.28 * v, t + 0.9);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.5);

    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = 2.5;
    f.frequency.setValueAtTime(900, t);
    f.frequency.linearRampToValueAtTime(1800, t + 0.3);
    f.frequency.linearRampToValueAtTime(900, t + 1.4);

    const trem = ctx.createGain();
    trem.gain.value = 0.7;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 26;
    const lfoG = ctx.createGain();
    lfoG.gain.value = 0.3;
    lfo.connect(lfoG);
    lfoG.connect(trem.gain);

    [0, 7].forEach((det) => {
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(520, t);
      o.frequency.linearRampToValueAtTime(1500, t + 0.28);
      o.frequency.linearRampToValueAtTime(1100, t + 0.7);
      o.frequency.exponentialRampToValueAtTime(380, t + 1.45);
      o.detune.value = det * 8;
      o.connect(f);
      o.start(t);
      o.stop(t + 1.55);
    });

    f.connect(trem);
    trem.connect(g);
    g.connect(this.maestro);
    lfo.start(t);
    lfo.stop(t + 1.55);

    this.rafaga(0.5, 'bandpass', 2200, 0.05 * v, 1);
  },

  // ---------- Sonidos continuos ----------

  registrar(nodos, gananciaFinal) {
    const ctx = this.ctx;
    const activo = {
      parar: () => {
        const t = ctx.currentTime;
        try {
          gananciaFinal.gain.cancelScheduledValues(t);
          gananciaFinal.gain.setValueAtTime(gananciaFinal.gain.value, t);
          gananciaFinal.gain.linearRampToValueAtTime(0, t + 0.3);
        } catch (e) { /* sin acción */ }
        nodos.forEach((n) => { try { n.stop(t + 0.35); } catch (e) { /* ya detenido */ } });
      }
    };
    this.activos.push(activo);
  },

  viento(freq, vol) {
    const ctx = this.contexto();
    const src = ctx.createBufferSource();
    src.buffer = this.ruido();
    src.loop = true;

    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = freq;
    f.Q.value = 0.6;

    const g = ctx.createGain();
    g.gain.value = vol;

    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.12;
    const lfoG = ctx.createGain();
    lfoG.gain.value = vol * 0.6;
    lfo.connect(lfoG);
    lfoG.connect(g.gain);

    src.connect(f);
    f.connect(g);
    g.connect(this.maestro);
    src.start();
    lfo.start();
    this.registrar([src, lfo], g);
  },

  zumbido(frecuencias, vol) {
    const ctx = this.contexto();
    const g = ctx.createGain();
    g.gain.value = vol;
    g.connect(this.maestro);

    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.18;
    const lfoG = ctx.createGain();
    lfoG.gain.value = vol * 0.4;
    lfo.connect(lfoG);
    lfoG.connect(g.gain);
    lfo.start();

    const osc = frecuencias.map((fr) => {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = fr;
      o.connect(g);
      o.start();
      return o;
    });
    this.registrar([lfo, ...osc], g);
  },

  iniciarMotor() {
    const ctx = this.contexto();
    const g = ctx.createGain();
    g.gain.value = 0.09;
    g.connect(this.maestro);

    const filtro = ctx.createBiquadFilter();
    filtro.type = 'lowpass';
    filtro.frequency.value = 300;
    filtro.connect(g);

    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.value = 52;
    o.connect(filtro);

    const lfo = ctx.createOscillator();
    lfo.frequency.value = 9;
    const lfoG = ctx.createGain();
    lfoG.gain.value = 0.04;
    lfo.connect(lfoG);
    lfoG.connect(g.gain);

    const ruido = ctx.createBufferSource();
    ruido.buffer = this.ruido();
    ruido.loop = true;
    const fr = ctx.createBiquadFilter();
    fr.type = 'lowpass';
    fr.frequency.value = 180;
    const gr = ctx.createGain();
    gr.gain.value = 0.12;
    ruido.connect(fr);
    fr.connect(gr);
    gr.connect(g);

    o.start();
    lfo.start();
    ruido.start();
    this.registrar([o, lfo, ruido], g);
  },

  repetir(fn, min, max) {
    const t = { id: null, vivo: true };
    const bucle = () => {
      if (!t.vivo) return;
      t.id = setTimeout(() => {
        if (!t.vivo) return;
        fn();
        bucle();
      }, min + Math.random() * (max - min));
    };
    bucle();
    this.timers.push(t);
  },

  // ---------- Ambientes ----------

  ambiente(scene, tipo) {
    this.detener();
    const ctx = this.contexto();
    if (!ctx) return;

    if (tipo === 'bosque') {
      this.viento(380, 0.16);

      this.repetir(() => {
        const base = 4200 + Math.random() * 300;
        for (let i = 0; i < 3; i++) {
          this.tono({ f1: base, dur: 0.05, vol: 0.018, delay: i * 0.08 });
        }
      }, 600, 2200);

      this.repetir(() => {
        this.tono({ f1: 340, f2: 300, dur: 0.35, vol: 0.05 });
        this.tono({ f1: 300, f2: 260, dur: 0.4, vol: 0.05, delay: 0.5 });
      }, 12000, 28000);

      this.repetir(() => this.rafaga(0.06, 'highpass', 1800, 0.12), 9000, 20000);
      this.repetir(() => this.relincho(0.06), 35000, 60000);
    }

    if (tipo === 'mansion') {
      this.zumbido([55, 82.5], 0.05);
      this.viento(220, 0.07);

      this.repetir(() => this.efecto('puerta', 0.5), 9000, 20000);
      this.repetir(() => this.tono({ f1: 90, f2: 40, dur: 0.3, vol: 0.2 }), 22000, 45000);
      this.repetir(() => {
        this.tono({ f1: 1200, f2: 700, dur: 0.08, vol: 0.04 });
      }, 3000, 9000);
      this.repetir(() => {
        for (let i = 0; i < 3; i++) {
          setTimeout(() => this.efecto('cascos', 0.12), i * 320);
        }
      }, 30000, 60000);
    }
  },

  detener() {
    this.timers.forEach((t) => {
      t.vivo = false;
      clearTimeout(t.id);
    });
    this.timers = [];

    this.activos.forEach((a) => a.parar());
    this.activos = [];
  }
};

Sonido.iniciarGlobal();
