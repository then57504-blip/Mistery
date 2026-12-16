const Sprites = {
  generar(scene) {
    if (scene.textures.exists('jugador_0')) return;

    this.jugador(scene, 0);
    this.jugador(scene, 1);
    this.ceguaMujerArriba(scene);
    this.ceguaRealArriba(scene);
    this.ceguaDePie(scene);
    this.arbol(scene);
    this.arbusto(scene);
    this.mansion(scene);
    this.camioneta(scene);
  },

  crear(scene, clave, w, h, dibujar) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    dibujar(g);
    g.generateTexture(clave, w, h);
    g.destroy();
  },

  r(g, color, x, y, w, h) {
    g.fillStyle(color, 1);
    g.fillRect(x, y, w, h);
  },

  azar(semilla) {
    let s = semilla;
    return () => {
      s = (s * 1664525 + 1013904223) % 4294967296;
      return s / 4294967296;
    };
  },

  // ---------- Mateo (vista desde arriba, mira a la derecha) ----------

  jugador(scene, f) {
    const r = this.r;
    const brazos = f === 0 ? [6, 4] : [4, 6];

    this.crear(scene, 'jugador_' + f, 24, 24, (g) => {
      r(g, 0x33281a, 2, 6, 8, 12);
      r(g, 0x4a3a22, 3, 7, 6, 10);
      r(g, 0x1f2a36, 8, 5, 8, 14);
      r(g, 0x2b3a4a, 9, 6, 6, 12);

      r(g, 0x2b3a4a, 14, 4, brazos[0], 3);
      r(g, 0x2b3a4a, 14, 17, brazos[1], 3);
      r(g, 0xb98a68, 13 + brazos[0], 4, 2, 3);
      r(g, 0xb98a68, 13 + brazos[1], 17, 2, 3);

      r(g, 0xd9d2a0, 18, 17, 5, 3);
      r(g, 0xfff4b8, 22, 17, 1, 3);

      r(g, 0x1c1410, 12, 8, 8, 8);
      r(g, 0x2a2018, 13, 9, 6, 6);
      r(g, 0xb98a68, 13, 7, 2, 1);
      r(g, 0xb98a68, 13, 16, 2, 1);
    });
  },

  // ---------- La Cegua (vista desde arriba) ----------

  ceguaMujerArriba(scene) {
    const r = this.r;
    this.crear(scene, 'cegua_a', 28, 28, (g) => {
      r(g, 0x0a0a0f, 3, 5, 15, 18);
      r(g, 0x13131b, 4, 6, 13, 16);
      r(g, 0x1f1f2a, 5, 7, 2, 14);
      r(g, 0x0d0d12, 13, 7, 5, 14);

      r(g, 0x8a8478, 18, 8, 5, 2);
      r(g, 0x8a8478, 18, 18, 5, 2);

      r(g, 0x030304, 15, 9, 9, 10);
      r(g, 0x0c0c10, 16, 10, 6, 8);
      r(g, 0x2a2a35, 14, 10, 3, 8);
    });
  },

  ceguaRealArriba(scene) {
    const r = this.r;
    this.crear(scene, 'cegua_b', 28, 28, (g) => {
      r(g, 0x0a0a0f, 3, 5, 14, 18);
      r(g, 0x13131b, 4, 6, 12, 16);
      r(g, 0x1f1f2a, 5, 7, 2, 14);
      r(g, 0x0d0d12, 12, 7, 5, 14);

      r(g, 0x9a9482, 16, 5, 10, 2);
      r(g, 0x9a9482, 16, 21, 10, 2);
      r(g, 0xcfc8b0, 26, 4, 2, 1);
      r(g, 0xcfc8b0, 26, 7, 2, 1);
      r(g, 0xcfc8b0, 26, 20, 2, 1);
      r(g, 0xcfc8b0, 26, 23, 2, 1);

      r(g, 0x050505, 14, 9, 3, 10);
      r(g, 0xcfc8b0, 17, 10, 9, 8);
      r(g, 0xcfc8b0, 25, 12, 3, 4);
      r(g, 0x7a7360, 26, 13, 2, 2);
      r(g, 0xcfc8b0, 18, 8, 2, 2);
      r(g, 0xcfc8b0, 18, 18, 2, 2);

      r(g, 0x050505, 19, 10, 3, 3);
      r(g, 0x050505, 19, 15, 3, 3);
      r(g, 0xb01818, 20, 11, 1, 1);
      r(g, 0xb01818, 20, 16, 1, 1);
    });
  },

  // ---------- La Cegua de pie, de espaldas ----------

  ceguaDePie(scene) {
    const r = this.r;
    this.crear(scene, 'cegua_mujer', 24, 48, (g) => {
      r(g, 0x030304, 8, 2, 8, 12);
      r(g, 0x0c0c10, 9, 3, 6, 10);
      r(g, 0x2a2a35, 7, 4, 10, 3);

      r(g, 0x0d0d12, 6, 12, 12, 6);
      r(g, 0x0a0a0f, 5, 18, 14, 8);
      r(g, 0x0a0a0f, 4, 26, 16, 8);
      r(g, 0x0a0a0f, 3, 34, 18, 8);
      r(g, 0x0a0a0f, 2, 42, 20, 6);

      r(g, 0x1f1f2a, 6, 18, 1, 8);
      r(g, 0x1f1f2a, 5, 26, 1, 8);
      r(g, 0x1f1f2a, 4, 34, 1, 8);
      r(g, 0x1f1f2a, 3, 42, 1, 6);

      r(g, 0x8a8478, 4, 14, 2, 12);
      r(g, 0x8a8478, 18, 14, 2, 12);
    });
  },

  // ---------- Entorno ----------

  pino(g, cx, y0, alto, ancho, color) {
    for (let i = 0; i < alto; i += 2) {
      const w = 2 * Math.round((ancho * (i / alto)) / 2) + 2;
      g.fillStyle(color, 1);
      g.fillRect(cx - w / 2, y0 + i, w, 2);
    }
  },

  arbol(scene) {
    const r = this.r;
    const azar = this.azar(7);

    this.crear(scene, 'arbol', 48, 80, (g) => {
      r(g, 0x120c08, 21, 58, 7, 22);
      r(g, 0x1f150e, 22, 58, 3, 22);

      this.pino(g, 24, 38, 26, 42, 0x0a150d);
      this.pino(g, 24, 20, 26, 32, 0x0c1a10);
      this.pino(g, 24, 2, 26, 22, 0x10241a);

      for (let i = 0; i < 40; i++) {
        const x = 8 + Math.floor(azar() * 32);
        const y = 8 + Math.floor(azar() * 54);
        r(g, azar() < 0.5 ? 0x16301f : 0x060d08, x, y, 2, 2);
      }
    });
  },

  arbusto(scene) {
    const r = this.r;
    const azar = this.azar(21);

    this.crear(scene, 'arbusto', 24, 16, (g) => {
      r(g, 0x0a1a0e, 4, 8, 16, 8);
      r(g, 0x0f2416, 2, 6, 20, 8);
      r(g, 0x0f2416, 6, 2, 12, 8);
      for (let i = 0; i < 10; i++) {
        r(g, azar() < 0.5 ? 0x1a3a24 : 0x060f09,
          3 + Math.floor(azar() * 17), 3 + Math.floor(azar() * 10), 2, 2);
      }
    });
  },

  mansion(scene) {
    const r = this.r;
    const azar = this.azar(99);

    this.crear(scene, 'mansion_fachada', 240, 150, (g) => {
      for (let i = 0; i < 40; i += 2) {
        const w = 2 * Math.round((80 + (i / 40) * 140) / 2);
        r(g, 0x0a0806, 120 - w / 2, 20 + i, w, 2);
        r(g, 0x161210, 120 - w / 2, 20 + i, 2, 2);
      }

      r(g, 0x100d0b, 182, 28, 16, 40);
      r(g, 0x15120f, 10, 60, 220, 90);

      for (let i = 0; i < 90; i++) {
        r(g, azar() < 0.5 ? 0x1d1915 : 0x0e0c0a,
          12 + Math.floor(azar() * 214), 62 + Math.floor(azar() * 84), 3, 2);
      }

      [32, 72, 150, 190].forEach((x, i) => {
        r(g, 0x2a231c, x - 2, 78, 28, 36);
        r(g, 0x05070b, x, 80, 24, 32);
        r(g, 0x2a231c, x + 11, 80, 2, 32);
        r(g, 0x2a231c, x, 95, 24, 2);
        if (i === 2) {
          r(g, 0x4a3c14, x + 2, 82, 9, 13);
          r(g, 0x2e2610, x + 13, 97, 9, 13);
        }
      });

      r(g, 0x0a0806, 88, 100, 64, 8);
      r(g, 0x1c1814, 92, 108, 4, 42);
      r(g, 0x1c1814, 144, 108, 4, 42);
      r(g, 0x2a231c, 98, 108, 44, 42);
      r(g, 0x2b1d10, 100, 110, 40, 40);
      r(g, 0x1a1008, 100, 124, 40, 3);
      r(g, 0x1a1008, 118, 110, 2, 40);
      r(g, 0xb89a50, 134, 132, 2, 3);
      r(g, 0x1c1814, 92, 146, 56, 4);

      [[12, 60, 3, 40], [20, 70, 2, 30], [214, 62, 3, 44], [224, 80, 2, 30], [60, 100, 2, 20]]
        .forEach(([x, y, w, h]) => r(g, 0x0a1a0e, x, y, w, h));
    });
  },

  camioneta(scene) {
    const r = this.r;
    this.crear(scene, 'camioneta', 36, 64, (g) => {
      r(g, 0x000000, 1, 10, 4, 12);
      r(g, 0x000000, 31, 10, 4, 12);
      r(g, 0x000000, 1, 40, 4, 12);
      r(g, 0x000000, 31, 40, 4, 12);

      r(g, 0x4a1a1a, 4, 6, 28, 54);
      r(g, 0x5a2222, 6, 6, 24, 8);
      r(g, 0x5a2222, 6, 14, 24, 20);
      r(g, 0x0c1218, 8, 16, 20, 6);
      r(g, 0x0c1218, 8, 28, 20, 4);
      r(g, 0x3a1212, 6, 36, 24, 22);
      r(g, 0x2a0c0c, 8, 38, 20, 18);

      r(g, 0xf2e8a8, 7, 4, 6, 3);
      r(g, 0xf2e8a8, 23, 4, 6, 3);
      r(g, 0xaa1111, 6, 59, 5, 3);
      r(g, 0xaa1111, 25, 59, 5, 3);
    });
  }
};
