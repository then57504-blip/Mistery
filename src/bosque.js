class Bosque extends Phaser.Scene {
  constructor() {
    super('Bosque');
  }

  init(datos) {
    this.fase = (datos && datos.fase) || 'inicio';
    this.terminando = false;
    this.aparicion = { estado: 'espera', sprite: null };
  }

  create() {
    this.MUNDO_W = 1600;
    this.MUNDO_H = 900;

    if (this.fase === 'inicio') Datos.reiniciar();

    Sprites.generar(this);
    this.crearTexturaLuz();

    this.physics.world.setBounds(0, 0, this.MUNDO_W, this.MUNDO_H);
    this.cameras.main.setBounds(0, 0, this.MUNDO_W, this.MUNDO_H);
    this.cameras.main.fadeIn(1000, 0, 0, 0);

    this.caminoEntrada = [
      { x: 700, y: 820 }, { x: 800, y: 640 }, { x: 900, y: 500 },
      { x: 1100, y: 420 }, { x: 1350, y: 380 }
    ];
    this.caminoSalida = [
      { x: 1350, y: 380 }, { x: 1000, y: 330 }, { x: 600, y: 380 },
      { x: 250, y: 450 }, { x: 90, y: 450 }
    ];

    this.crearSuelo();
    this.crearMansion();
    this.crearArboles();
    if (this.fase === 'final') this.crearCarretera();
    this.crearNiebla();

    const inicio = this.fase === 'inicio'
      ? { x: 700, y: 840 }
      : { x: 1350, y: 372 };

    this.jugador = new Jugador(this, inicio.x, inicio.y);
    this.jugador.sprite.setCollideWorldBounds(true);
    this.physics.add.collider(this.jugador.sprite, this.obstaculos);
    this.cameras.main.startFollow(this.jugador.sprite, true, 0.12, 0.12);

    this.oscuridad = this.add.renderTexture(0, 0, ANCHO, ALTO)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(1000);
    this.luzImg = this.make.image({ key: 'luz', add: false }).setOrigin(0.5);
    this.luzFaros = this.make.image({ key: 'luz', add: false }).setOrigin(0.5);

    Sonido.ambiente(this, 'bosque');
    this.events.once('shutdown', () => Sonido.detener());

    if (this.fase === 'inicio') {
      this.prepararInicio();
    } else {
      this.prepararFinal();
    }
  }

  // ---------- Preparación ----------

  crearTexturaLuz() {
    if (this.textures.exists('luz')) return;
    const t = this.textures.createCanvas('luz', 256, 256);
    const c = t.getContext();
    const g = c.createRadialGradient(128, 128, 8, 128, 128, 128);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.55, 'rgba(255,255,255,0.75)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
    t.refresh();
  }

  crearSuelo() {
    this.add.rectangle(0, 0, this.MUNDO_W, this.MUNDO_H, 0x0b120d)
      .setOrigin(0, 0).setDepth(-20);

    const g = this.add.graphics().setDepth(-19);
    const rnd = new Phaser.Math.RandomDataGenerator(['suelo-cegua']);
    for (let i = 0; i < 900; i++) {
      const x = rnd.between(0, this.MUNDO_W);
      const y = rnd.between(0, this.MUNDO_H);
      const tono = rnd.pick([0x0e1a10, 0x08100a, 0x131f14, 0x101810]);
      g.fillStyle(tono, 1);
      g.fillRect(x, y, rnd.between(3, 9), rnd.between(2, 5));
    }

    const camino = this.add.graphics().setDepth(-18);
    camino.lineStyle(34, 0x17140f, 0.9);
    [this.caminoEntrada, this.caminoSalida].forEach((pts) => {
      camino.beginPath();
      camino.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) camino.lineTo(pts[i].x, pts[i].y);
      camino.strokePath();
    });
  }

  crearMansion() {
    this.obstaculos = this.physics.add.staticGroup();

    const mx = 1350;
    const my = 330;
    this.add.image(mx, my, 'mansion_fachada').setOrigin(0.5, 1).setDepth(my);

    this.bloquear(mx - 75, my - 15, 100, 30);
    this.bloquear(mx + 75, my - 15, 100, 30);

    if (this.fase === 'inicio') {
      this.puerta = this.add.zone(mx, my - 6, 44, 14);
      this.physics.add.existing(this.puerta, true);
    } else {
      this.bloquear(mx, my - 15, 52, 30);
    }
  }

  bloquear(x, y, w, h) {
    const z = this.add.zone(x, y, w, h);
    this.obstaculos.add(z);
    return z;
  }

  cercaDeCamino(x, y, margen) {
    const listas = [this.caminoEntrada, this.caminoSalida];
    for (const pts of listas) {
      for (let i = 0; i < pts.length - 1; i++) {
        if (this.distSegmento(x, y, pts[i], pts[i + 1]) < margen) return true;
      }
    }
    return false;
  }

  distSegmento(px, py, a, b) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const l = dx * dx + dy * dy;
    let t = l ? ((px - a.x) * dx + (py - a.y) * dy) / l : 0;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - (a.x + t * dx), py - (a.y + t * dy));
  }

  crearArboles() {
    const rnd = new Phaser.Math.RandomDataGenerator(['arboles-cegua']);
    let puestos = 0;
    let intentos = 0;

    while (puestos < 190 && intentos < 4000) {
      intentos++;
      const x = rnd.between(30, this.MUNDO_W - 30);
      const y = rnd.between(60, this.MUNDO_H - 10);

      if (x < 120) continue;
      if (Math.hypot(x - 700, y - 840) < 90) continue;
      if (x > 1180 && x < 1520 && y > 140 && y < 440) continue;
      if (this.cercaDeCamino(x, y, 55)) continue;

      if (rnd.frac() < 0.3) {
        this.add.image(x, y, 'arbusto').setOrigin(0.5, 1).setDepth(y);
      } else {
        this.add.image(x, y, 'arbol').setOrigin(0.5, 1).setDepth(y);
        this.bloquear(x, y - 5, 14, 10);
      }
      puestos++;
    }
  }

  crearCarretera() {
    const g = this.add.graphics().setDepth(-17);
    g.fillStyle(0x1b1d22, 1);
    g.fillRect(0, 0, 90, this.MUNDO_H);
    g.fillStyle(0x6b5d1c, 1);
    for (let y = 10; y < this.MUNDO_H; y += 50) g.fillRect(43, y, 4, 26);

    this.camioneta = this.add.image(48, 450, 'camioneta').setDepth(450);
    this.zonaCamioneta = this.add.zone(60, 450, 60, 100);
    this.physics.add.existing(this.zonaCamioneta, true);
  }

  crearNiebla() {
    for (let i = 0; i < 14; i++) {
      const n = this.add.ellipse(
        Phaser.Math.Between(0, this.MUNDO_W),
        Phaser.Math.Between(100, this.MUNDO_H),
        Phaser.Math.Between(200, 340),
        Phaser.Math.Between(30, 55),
        0x8a99aa,
        0.08
      ).setDepth(900);
      this.tweens.add({
        targets: n,
        x: n.x + Phaser.Math.Between(-120, 120),
        alpha: { from: 0.04, to: 0.12 },
        duration: Phaser.Math.Between(6000, 11000),
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    }
  }

  // ---------- Fases ----------

  prepararInicio() {
    this.physics.add.overlap(this.jugador.sprite, this.puerta, () => this.entrarMansion());

    this.time.delayedCall(1800, () => this.mostrarTexto('Estoy perdido... ¿Esa es una casa?', 3200));
    this.time.delayedCall(6000, () => this.mostrarTexto('Pasaré la noche ahí. Al amanecer busco la salida.', 3600));
  }

  prepararFinal() {
    this.mostrarTexto('La cruz está completa. ¡Hay que llegar a la carretera!', 3500);

    this.physics.add.overlap(this.jugador.sprite, this.zonaCamioneta, () => this.terminarJuego());

    this.time.delayedCall(3500, () => {
      if (this.terminando) return;
      Sonido.relincho();
      this.cameras.main.shake(400, 0.004);
      const ang = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const sx = Phaser.Math.Clamp(this.jugador.sprite.x + Math.cos(ang) * 380, 150, this.MUNDO_W - 40);
      const sy = Phaser.Math.Clamp(this.jugador.sprite.y + Math.sin(ang) * 380, 40, this.MUNDO_H - 40);
      this.cegua = new Cegua(this, sx, sy, this.jugador);
      this.cegua.activar({ repelida: true });
      this.physics.add.collider(this.cegua.sprite, this.obstaculos);
      this.mostrarTexto('Ella te sigue, pero la cruz la mantiene a distancia.', 3500);
    });
  }

  entrarMansion() {
    if (this.terminando) return;
    this.terminando = true;
    this.jugador.sprite.body.setVelocity(0, 0);
    this.cameras.main.fadeOut(700, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('Mansion');
    });
  }

  terminarJuego() {
    if (this.terminando) return;
    this.terminando = true;
    this.jugador.sprite.body.setVelocity(0, 0);
    this.cameras.main.fadeOut(900, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('Final');
    });
  }

  morir() {
    if (this.terminando) return;
    this.terminando = true;
    this.cameras.main.fadeOut(600, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('GameOver', { desde: 'Bosque', fase: this.fase });
    });
  }

  // ---------- Aparición de la mujer (solo al inicio) ----------

  actualizarAparicion() {
    const a = this.aparicion;
    if (this.fase !== 'inicio' || a.estado === 'hecha') return;

    const px = this.jugador.sprite.x;
    const py = this.jugador.sprite.y;
    const lugar = { x: 1080, y: 300 };

    if (a.estado === 'espera' && Math.hypot(px - lugar.x, py - lugar.y) < 380) {
      a.estado = 'visible';
      a.sprite = this.add.image(lugar.x, lugar.y, 'cegua_mujer')
        .setOrigin(0.5, 1).setDepth(lugar.y).setAlpha(0);
      this.tweens.add({ targets: a.sprite, alpha: 1, duration: 1500 });
      a.desde = this.time.now;
    } else if (a.estado === 'visible') {
      const cerca = Math.hypot(px - lugar.x, py - lugar.y) < 160;
      const tiempo = this.time.now - a.desde > 5500;
      if (cerca || tiempo) {
        a.estado = 'hecha';
        Sonido.relincho();
        this.cameras.main.shake(300, 0.005);
        this.tweens.add({
          targets: a.sprite,
          alpha: 0,
          duration: 120,
          yoyo: true,
          repeat: 2,
          onComplete: () => a.sprite.destroy()
        });
        this.mostrarTexto('¿Qué fue eso?', 2200);
      }
    }
  }

  // ---------- Interfaz ----------

  mostrarTexto(texto, duracion) {
    if (this.textoActual) this.textoActual.destroy();
    this.textoActual = this.add.text(ANCHO / 2, ALTO - 50, texto, {
      fontFamily: 'Courier New, monospace',
      fontSize: '14px',
      color: '#d8d2b8',
      stroke: '#000000',
      strokeThickness: 4,
      align: 'center',
      wordWrap: { width: ANCHO - 80 }
    }).setOrigin(0.5).setScrollFactor(0).setDepth(2000).setAlpha(0);

    const obj = this.textoActual;
    this.tweens.add({
      targets: obj,
      alpha: 1,
      duration: 400,
      hold: duracion,
      yoyo: true,
      onComplete: () => obj.destroy()
    });
  }

  dibujarOscuridad() {
    const cam = this.cameras.main;
    const sx = this.jugador.sprite.x - cam.scrollX;
    const sy = this.jugador.sprite.y - cam.scrollY;
    const radio = this.jugador.radioLuz();

    this.oscuridad.clear();
    this.oscuridad.fill(0x000000, 0.965);

    this.luzImg.setDisplaySize(radio * 2, radio * 2);
    this.oscuridad.erase(this.luzImg, sx, sy);

    if (this.fase === 'final' && this.camioneta) {
      const fx = 110 - cam.scrollX;
      const fy = this.camioneta.y - cam.scrollY;
      if (fx > -200 && fx < ANCHO + 200 && fy > -200 && fy < ALTO + 200) {
        const parpadeo = 150 + Math.sin(this.time.now / 140) * 6;
        this.luzFaros.setDisplaySize(parpadeo * 2, parpadeo * 1.4);
        this.oscuridad.erase(this.luzFaros, fx, fy);
      }
    }
  }

  // ---------- Bucle ----------

  update(tiempo, delta) {
    if (this.terminando) return;

    this.jugador.actualizar(tiempo, delta);
    this.jugador.sprite.setDepth(this.jugador.sprite.y);

    if (this.cegua) {
      this.cegua.actualizar(tiempo, delta);
      this.cegua.sprite.setDepth(this.cegua.sprite.y);
    }

    this.actualizarAparicion();
    this.dibujarOscuridad();

    if (this.jugador.vida <= 0) this.morir();
  }
      }
