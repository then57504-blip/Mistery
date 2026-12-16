const JUGADOR_CFG = {
  caminar: 70,
  correr: 120,
  gastoAliento: 28,
  regenAliento: 16,
  gastoBateria: 0.15,
  luzMaxima: 150,
  luzApagada: 34,
  ruidoCaminar: 90,
  ruidoCorrer: 190,
  inmunidadMs: 900,
  radioJoystick: 42
};

class Jugador {
  constructor(scene, x, y) {
    this.scene = scene;

    this.vida = 100;
    this.aliento = 100;
    this.bateria = 100;
    this.linterna = true;
    this.agotado = false;
    this.escondido = false;
    this.ruido = 0;
    this.inmuneHasta = 0;
    this.destello = 0;

    this.accionTouch = false;
    this.luzTouch = false;
    this.correrTouch = false;
    this.joy = { id: null, ox: 0, oy: 0, x: 0, y: 0 };
    this.pasoT = 0;
    this.frame = 0;

    this.crearSprite(x, y);
    this.crearTeclado();
    this.crearHud();
    this.crearTactil();

    scene.events.once('shutdown', () => this.limpiar());
  }

  // ---------- Creación ----------

  crearSprite(x, y) {
    this.sprite = this.scene.physics.add.sprite(x, y, 'jugador_0');
    this.sprite.body.setCircle(7, this.sprite.width / 2 - 7, this.sprite.height / 2 - 7);
    this.sprite.setDepth(y);
    this.sprite.setRotation(-Math.PI / 2);
  }

  crearTeclado() {
    const kb = this.scene.input.keyboard;
    this.cursores = kb.createCursorKeys();
    this.teclas = kb.addKeys('W,A,S,D,SHIFT,F,E,SPACE');
  }

  crearHud() {
    const s = this.scene;
    const estilo = {
      fontFamily: 'Courier New, monospace',
      fontSize: '9px',
      color: '#d8d2b8',
      stroke: '#000000',
      strokeThickness: 3
    };
    this.hudG = s.add.graphics().setScrollFactor(0).setDepth(2000);
    s.add.text(10, 8, 'VIDA', estilo).setScrollFactor(0).setDepth(2001);
    s.add.text(10, 20, 'AIRE', estilo).setScrollFactor(0).setDepth(2001);
    s.add.text(10, 29, 'LUZ', estilo).setScrollFactor(0).setDepth(2001);

    this.sangre = s.add.rectangle(0, 0, ANCHO, ALTO, 0x8a0000, 0)
      .setOrigin(0, 0).setScrollFactor(0).setDepth(1900);
  }

  crearTactil() {
    const s = this.scene;
    this.esTactil = s.sys.game.device.input.touch;
    if (!this.esTactil) return;

    this.botones = [
      { nombre: 'accion', x: ANCHO - 55, y: ALTO - 80, r: 34, texto: 'ACCIÓN', id: null },
      { nombre: 'luz', x: ANCHO - 130, y: ALTO - 52, r: 26, texto: 'LUZ', id: null },
      { nombre: 'correr', x: ANCHO - 55, y: ALTO - 160, r: 28, texto: 'CORRER', id: null }
    ];

    this.botones.forEach((b) => {
      b.circulo = s.add.circle(b.x, b.y, b.r, 0xffffff, 0.14)
        .setStrokeStyle(2, 0xffffff, 0.35).setScrollFactor(0).setDepth(2500);
      b.etiqueta = s.add.text(b.x, b.y, b.texto, {
        fontFamily: 'Courier New, monospace', fontSize: '10px', color: '#ffffff'
      }).setOrigin(0.5).setAlpha(0.7).setScrollFactor(0).setDepth(2501);
    });

    this.joyBase = s.add.circle(0, 0, JUGADOR_CFG.radioJoystick, 0xffffff, 0.12)
      .setStrokeStyle(2, 0xffffff, 0.3).setScrollFactor(0).setDepth(2500).setVisible(false);
    this.joyPunta = s.add.circle(0, 0, 18, 0xffffff, 0.3)
      .setScrollFactor(0).setDepth(2501).setVisible(false);

    this.fnAbajo = (p) => this.alPresionar(p);
    this.fnMover = (p) => this.alMover(p);
    this.fnArriba = (p) => this.alSoltar(p);
    s.input.on('pointerdown', this.fnAbajo);
    s.input.on('pointermove', this.fnMover);
    s.input.on('pointerup', this.fnArriba);
    s.input.on('pointerupoutside', this.fnArriba);
  }

  limpiar() {
    const s = this.scene;
    if (this.fnAbajo) {
      s.input.off('pointerdown', this.fnAbajo);
      s.input.off('pointermove', this.fnMover);
      s.input.off('pointerup', this.fnArriba);
      s.input.off('pointerupoutside', this.fnArriba);
    }
  }

  // ---------- Controles táctiles ----------

  alPresionar(p) {
    if (!p.wasTouch) return;

    for (const b of this.botones) {
      if (Phaser.Math.Distance.Between(p.x, p.y, b.x, b.y) <= b.r + 8) {
        b.id = p.id;
        b.circulo.setFillStyle(0xffffff, 0.3);
        if (b.nombre === 'accion') this.accionTouch = true;
        if (b.nombre === 'luz') this.luzTouch = true;
        if (b.nombre === 'correr') this.correrTouch = true;
        return;
      }
    }

    if (p.x < ANCHO * 0.5 && this.joy.id === null) {
      this.joy.id = p.id;
      this.joy.ox = p.x;
      this.joy.oy = p.y;
      this.joy.x = 0;
      this.joy.y = 0;
      this.joyBase.setPosition(p.x, p.y).setVisible(true);
      this.joyPunta.setPosition(p.x, p.y).setVisible(true);
    }
  }

  alMover(p) {
    if (this.joy.id !== p.id) return;
    const dx = p.x - this.joy.ox;
    const dy = p.y - this.joy.oy;
    const dist = Math.hypot(dx, dy);
    const R = JUGADOR_CFG.radioJoystick;
    const k = dist > R ? R / dist : 1;

    this.joyPunta.setPosition(this.joy.ox + dx * k, this.joy.oy + dy * k);

    if (dist < 8) {
      this.joy.x = 0;
      this.joy.y = 0;
    } else {
      this.joy.x = (dx * k) / R;
      this.joy.y = (dy * k) / R;
    }
  }

  alSoltar(p) {
    if (this.joy.id === p.id) {
      this.joy.id = null;
      this.joy.x = 0;
      this.joy.y = 0;
      this.joyBase.setVisible(false);
      this.joyPunta.setVisible(false);
    }
    this.botones.forEach((b) => {
      if (b.id === p.id) {
        b.id = null;
        b.circulo.setFillStyle(0xffffff, 0.14);
        if (b.nombre === 'correr') this.correrTouch = false;
      }
    });
  }

  // ---------- API para las escenas ----------

  accionPulsada() {
    let r = this.accionTouch;
    this.accionTouch = false;
    const J = Phaser.Input.Keyboard.JustDown;
    if (J(this.teclas.E) || J(this.teclas.SPACE)) r = true;
    return r;
  }

  radioLuz() {
    if (!this.linterna) return JUGADOR_CFG.luzApagada;
    let r = JUGADOR_CFG.luzMaxima * (0.55 + 0.45 * (this.bateria / 100));
    if (this.bateria < 20 && Math.random() < 0.08) r *= 0.55;
    if (this.bateria <= 0) r = JUGADOR_CFG.luzApagada + 6;
    return r;
  }

  esconder(valor) {
    this.escondido = valor;
    this.sprite.setVisible(!valor);
    this.sprite.body.setVelocity(0, 0);
    this.ruido = 0;
  }

  danio(cantidad) {
    const ahora = this.scene.time.now;
    if (this.escondido || ahora < this.inmuneHasta || this.vida <= 0) return false;

    this.vida = Math.max(0, this.vida - cantidad);
    this.inmuneHasta = ahora + JUGADOR_CFG.inmunidadMs;
    this.destello = 0.5;
    this.scene.cameras.main.shake(180, 0.008);
    Sonido.efecto('dano');

    this.sprite.setTint(0xff5555);
    this.scene.time.delayedCall(200, () => this.sprite.clearTint());
    return true;
  }

  curar(cantidad) {
    this.vida = Math.min(100, this.vida + cantidad);
  }

  // ---------- Bucle ----------

  actualizar(tiempo, delta) {
    const dt = delta / 1000;
    const J = Phaser.Input.Keyboard.JustDown;

    if (J(this.teclas.F) || this.luzTouch) {
      this.luzTouch = false;
      this.linterna = !this.linterna;
      Sonido.efecto('linterna');
    }

    if (this.escondido) {
      this.sprite.body.setVelocity(0, 0);
      this.ruido = 0;
      this.aliento = Math.min(100, this.aliento + JUGADOR_CFG.regenAliento * dt);
      this.dibujarHud(dt);
      return;
    }

    let vx = 0;
    let vy = 0;
    if (this.cursores.left.isDown || this.teclas.A.isDown) vx -= 1;
    if (this.cursores.right.isDown || this.teclas.D.isDown) vx += 1;
    if (this.cursores.up.isDown || this.teclas.W.isDown) vy -= 1;
    if (this.cursores.down.isDown || this.teclas.S.isDown) vy += 1;
    if (this.joy.id !== null) {
      vx += this.joy.x;
      vy += this.joy.y;
    }

    const len = Math.hypot(vx, vy);
    if (len > 1) {
      vx /= len;
      vy /= len;
    }
    const moviendo = len > 0.1;

    if (this.agotado && this.aliento > 30) this.agotado = false;
    const quiere = (this.teclas.SHIFT.isDown || this.correrTouch) && moviendo;
    const corriendo = quiere && !this.agotado && this.aliento > 0;

    if (corriendo) {
      this.aliento -= JUGADOR_CFG.gastoAliento * dt;
      if (this.aliento <= 0) {
        this.aliento = 0;
        this.agotado = true;
      }
    } else {
      const f = moviendo ? 0.6 : 1;
      this.aliento = Math.min(100, this.aliento + JUGADOR_CFG.regenAliento * dt * f);
    }

    let vel = corriendo ? JUGADOR_CFG.correr : JUGADOR_CFG.caminar;
    if (this.agotado) vel *= 0.85;
    this.sprite.body.setVelocity(vx * vel, vy * vel);

    if (moviendo) {
      const objetivo = Math.atan2(vy, vx);
      this.sprite.rotation = Phaser.Math.Angle.RotateTo(this.sprite.rotation, objetivo, 0.2);

      this.pasoT -= delta;
      if (this.pasoT <= 0) {
        this.pasoT = corriendo ? 230 : 340;
        this.frame = 1 - this.frame;
        this.sprite.setTexture('jugador_' + this.frame);
        Sonido.efecto(corriendo ? 'paso_rapido' : 'paso');
      }
      this.ruido = corriendo ? JUGADOR_CFG.ruidoCorrer : JUGADOR_CFG.ruidoCaminar;
    } else {
      this.ruido = 0;
    }

    if (this.linterna && this.bateria > 0) {
      this.bateria = Math.max(0, this.bateria - JUGADOR_CFG.gastoBateria * dt);
    }

    this.dibujarHud(dt);
  }

  dibujarHud(dt) {
    const g = this.hudG;
    g.clear();

    const barra = (y, h, valor, color) => {
      g.fillStyle(0x000000, 0.7);
      g.fillRect(40, y, 104, h + 2);
      g.fillStyle(color, 1);
      g.fillRect(41, y + 1, Math.max(0, valor), h);
    };

    const colorVida = this.vida < 30 ? 0xd02020 : 0xa31515;
    barra(8, 8, this.vida, colorVida);
    barra(20, 4, this.aliento, this.agotado ? 0x7a7a7a : 0x6a8aa0);
    barra(29, 4, this.bateria, this.bateria < 20 ? 0xa88a20 : 0xd9b24c);

    this.destello = Math.max(0, this.destello - dt * 1.4);
    const baja = (1 - this.vida / 100) * 0.35;
    const pulso = this.vida < 40 ? (Math.sin(this.scene.time.now / 220) + 1) * 0.06 : 0;
    this.sangre.setAlpha(Math.min(0.8, baja + pulso + this.destello));
  }
      }
