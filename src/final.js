class Final extends Phaser.Scene {
  constructor() {
    super('Final');
  }

  init() {
    this.indice = -1;
    this.escribiendo = false;
    this.esperando = null;
    this.evento = null;
    this.fase = 'dialogo';
    this.puedeSalir = false;
    this.saliendo = false;
    this.velocidad = 3;

    this.lineas = [
      { q: '', t: 'La camioneta avanza por la carretera. Mateo no puede dejar de temblar.' },
      { q: '', t: 'La cruz bendita brilla apenas dentro de su mochila.' },
      { q: 'Conductor', t: '¿Qué hace un muchacho solo a esta hora por aquí?' },
      { q: 'Conductor', t: 'Por esos montes dicen que anda la Cegua. Mejor ni lo piense, joven.' },
      { q: '', t: 'Mateo aprieta la medalla de su abuela y no responde.' },
      { q: '', t: 'Abre su cuaderno con las manos temblando y escribe:' },
      { q: 'Mateo', t: '"La Cegua existe. Abuela tenía razón."' },
      { q: '', t: 'Por la ventana de atrás, una figura de negro lo mira desde la carretera.' }
    ];
  }

  create() {
    const cx = ANCHO / 2;

    Sonido.detener();
    Sonido.efecto('motor');
    this.events.once('shutdown', () => Sonido.detener());

    this.cameras.main.fadeIn(1500, 0, 0, 0);
    this.crearTexturas();

    // Cielo
    const cielo = this.add.graphics();
    for (let i = 0; i < 10; i++) {
      const t = i / 9;
      cielo.fillStyle(Phaser.Display.Color.GetColor(
        Math.round(5 + t * 12), Math.round(8 + t * 18), Math.round(18 + t * 26)), 1);
      cielo.fillRect(0, i * 26, ANCHO, 27);
    }

    // Luna
    this.add.circle(520, 70, 30, 0x1a2433);
    this.add.circle(520, 70, 20, 0x8a97a8);

    // Capas que se mueven
    this.lejos = this.add.tileSprite(0, 160, ANCHO, 90, 'final_lejos').setOrigin(0, 0);
    this.cerca = this.add.tileSprite(0, 120, ANCHO, 130, 'final_cerca').setOrigin(0, 0);
    this.add.rectangle(0, 250, ANCHO, 110, 0x040506).setOrigin(0, 0);
    this.via = this.add.tileSprite(0, 250, ANCHO, 80, 'final_via').setOrigin(0, 0);

    this.crearCamioneta();

    // Niebla baja
    for (let i = 0; i < 5; i++) {
      const n = this.add.ellipse(
        Phaser.Math.Between(0, ANCHO), Phaser.Math.Between(230, 270),
        Phaser.Math.Between(200, 320), 30, 0x8a99aa, 0.07);
      this.tweens.add({
        targets: n, x: n.x - 160, duration: Phaser.Math.Between(6000, 10000),
        yoyo: true, repeat: -1, ease: 'Sine.easeInOut'
      });
    }

    // Caja de diálogo
    this.cajaFondo = this.add.rectangle(cx, ALTO - 36, ANCHO - 40, 62, 0x000000, 0.72)
      .setStrokeStyle(1, 0x3a342d);
    this.caja = this.add.text(30, ALTO - 62, '', {
      fontFamily: 'Courier New, monospace',
      fontSize: '14px',
      color: '#d8d2b8',
      wordWrap: { width: ANCHO - 60 },
      lineSpacing: 3
    });

    this.crearVineta();

    this.input.on('pointerdown', () => this.avanzar());
    this.input.keyboard.on('keydown-ENTER', () => this.avanzar());
    this.input.keyboard.on('keydown-SPACE', () => this.avanzar());

    this.time.delayedCall(2500, () => this.siguienteLinea());
  }

  // ---------- Dibujo ----------

  crearTexturas() {
    if (!this.textures.exists('final_lejos')) {
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0x0a1016, 1);
      for (let x = -10; x < ANCHO + 30; x += 30) {
        const alto = 40 + ((x * 13) % 40);
        g.fillTriangle(x, 90, x + 15, 90 - alto, x + 30, 90);
      }
      g.fillRect(0, 80, ANCHO, 10);
      g.generateTexture('final_lejos', ANCHO, 90);
      g.destroy();
    }

    if (!this.textures.exists('final_cerca')) {
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0x020304, 1);
      for (let x = 0; x < ANCHO; x += 64) {
        const alto = 70 + ((x * 7) % 50);
        g.fillRect(x + 28, 130 - alto, 8, alto);
        g.fillTriangle(x + 4, 130 - alto + 40, x + 32, 130 - alto - 20, x + 60, 130 - alto + 40);
        g.fillTriangle(x, 130 - alto + 66, x + 32, 130 - alto + 6, x + 64, 130 - alto + 66);
      }
      g.generateTexture('final_cerca', ANCHO, 130);
      g.destroy();
    }

    if (!this.textures.exists('final_via')) {
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0x16181c, 1);
      g.fillRect(0, 0, 64, 80);
      g.fillStyle(0x6b5d1c, 1);
      g.fillRect(8, 38, 36, 4);
      g.fillStyle(0x0d0e10, 1);
      g.fillRect(0, 0, 64, 3);
      g.generateTexture('final_via', 64, 80);
      g.destroy();
    }
  }

  crearCamioneta() {
    this.camioneta = this.add.container(230, 262);

    const g = this.add.graphics();
    g.fillStyle(0x4a1a1a, 1);
    g.fillRect(-80, -8, 66, 22);
    g.fillRect(-14, -24, 54, 38);
    g.fillRect(40, -6, 22, 20);
    g.fillStyle(0x0c1218, 1);
    g.fillRect(-6, -20, 38, 15);
    g.fillStyle(0x2a2a2a, 1);
    g.fillCircle(5, -11, 5);
    g.fillCircle(22, -11, 5);
    g.fillStyle(0x000000, 1);
    g.fillCircle(-50, 16, 9);
    g.fillCircle(28, 16, 9);
    g.fillStyle(0x555555, 1);
    g.fillCircle(-50, 16, 3);
    g.fillCircle(28, 16, 3);
    g.fillStyle(0xd8c870, 1);
    g.fillRect(60, -3, 4, 5);
    g.fillStyle(0xaa1111, 1);
    g.fillRect(-82, -2, 3, 5);

    const haz = this.add.graphics();
    haz.fillStyle(0xf2e8a8, 0.16);
    haz.fillTriangle(64, 0, 300, -36, 300, 40);

    this.camioneta.add([haz, g]);

    this.tweens.add({
      targets: this.camioneta, y: 263.5, duration: 200, yoyo: true, repeat: -1
    });
    this.tweens.add({
      targets: haz, alpha: { from: 1, to: 0.8 }, duration: 160, yoyo: true, repeat: -1
    });
  }

  crearVineta() {
    const v = this.add.graphics().setDepth(100);
    for (let i = 0; i < 10; i++) {
      v.lineStyle(14, 0x000000, 0.07 + i * 0.03);
      v.strokeRect(i * 7 - 7, i * 7 - 7, ANCHO - i * 14 + 14, ALTO - i * 14 + 14);
    }
  }

  // ---------- Diálogo ----------

  siguienteLinea() {
    if (this.fase !== 'dialogo') return;
    this.indice++;

    if (this.indice >= this.lineas.length) {
      this.cierre();
      return;
    }

    if (this.indice === this.lineas.length - 1) this.aparecerFigura();

    const l = this.lineas[this.indice];
    this.textoCompleto = (l.q ? l.q + ': ' : '') + l.t;
    this.caja.setText('');
    this.escribiendo = true;

    let i = 0;
    this.evento = this.time.addEvent({
      delay: 32,
      repeat: this.textoCompleto.length - 1,
      callback: () => {
        i++;
        this.caja.setText(this.textoCompleto.slice(0, i));
        if (i >= this.textoCompleto.length) this.terminarEscritura();
      }
    });
  }

  terminarEscritura() {
    this.escribiendo = false;
    this.esperando = this.time.delayedCall(2600, () => {
      this.esperando = null;
      this.siguienteLinea();
    });
  }

  avanzar() {
    if (this.fase === 'fin') {
      if (this.puedeSalir) this.irAlMenu();
      return;
    }
    if (this.fase !== 'dialogo' || this.indice < 0) return;

    if (this.escribiendo) {
      if (this.evento) this.evento.remove(false);
      this.caja.setText(this.textoCompleto);
      this.terminarEscritura();
    } else if (this.esperando) {
      this.esperando.remove(false);
      this.esperando = null;
      this.siguienteLinea();
    }
  }

  aparecerFigura() {
    Sonido.relincho();
    this.cameras.main.shake(350, 0.003);

    const figura = this.add.container(110, 300);
    figura.add([
      this.add.rectangle(0, 0, 10, 34, 0x000000),
      this.add.circle(0, -22, 7, 0x000000),
      this.add.rectangle(-3, -23, 2, 2, 0xb01818),
      this.add.rectangle(3, -23, 2, 2, 0xb01818)
    ]);
    figura.setAlpha(0);

    this.tweens.add({ targets: figura, alpha: 1, duration: 800 });
    this.tweens.add({
      targets: figura, x: -60, duration: 6500, delay: 800, ease: 'Sine.easeIn'
    });
  }

  // ---------- Cierre ----------

  cierre() {
    this.fase = 'cierre';
    this.tweens.add({ targets: [this.cajaFondo, this.caja], alpha: 0, duration: 800 });

    this.time.delayedCall(2500, () => {
      this.cameras.main.fadeOut(2000, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => this.pantallaFin());
    });
  }

  pantallaFin() {
    this.fase = 'fin';
    Sonido.detener();
    this.children.removeAll(true);

    const cx = ANCHO / 2;
    this.cameras.main.resetFX();
    this.cameras.main.setBackgroundColor('#000000');

    const fin = this.add.text(cx, 120, 'FIN', {
      fontFamily: 'Courier New, monospace',
      fontSize: '64px',
      fontStyle: 'bold',
      color: '#b01818',
      stroke: '#000000',
      strokeThickness: 8
    }).setOrigin(0.5).setAlpha(0);

    const gracias = this.add.text(cx, 190, 'Gracias por jugar', {
      fontFamily: 'Courier New, monospace',
      fontSize: '18px',
      color: '#c9c2a6'
    }).setOrigin(0.5).setAlpha(0);

    const leyenda = this.add.text(cx, 222, 'La Cegua sigue esperando en los caminos de Nicaragua...', {
      fontFamily: 'Courier New, monospace',
      fontSize: '13px',
      color: '#7f8b99',
      align: 'center',
      wordWrap: { width: ANCHO - 100 }
    }).setOrigin(0.5).setAlpha(0);

    const volver = this.add.text(cx, 300, 'Toca o presiona Enter para volver al menú', {
      fontFamily: 'Courier New, monospace',
      fontSize: '14px',
      color: '#d8d2b8'
    }).setOrigin(0.5).setAlpha(0);

    this.tweens.add({ targets: fin, alpha: 1, duration: 1800 });
    this.tweens.add({ targets: gracias, alpha: 1, duration: 1500, delay: 1500 });
    this.tweens.add({ targets: leyenda, alpha: 1, duration: 1500, delay: 2500 });
    this.tweens.add({
      targets: volver,
      alpha: { from: 0, to: 1 },
      duration: 900,
      delay: 4000,
      yoyo: true,
      repeat: -1,
      onStart: () => { this.puedeSalir = true; }
    });
  }

  irAlMenu() {
    if (this.saliendo) return;
    this.saliendo = true;
    this.cameras.main.fadeOut(800, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('Menu');
    });
  }

  // ---------- Bucle ----------

  update() {
    if (this.fase === 'fin') return;
    this.lejos.tilePositionX += this.velocidad * 0.4;
    this.cerca.tilePositionX += this.velocidad * 1.2;
    this.via.tilePositionX += this.velocidad * 3;
  }
      }
