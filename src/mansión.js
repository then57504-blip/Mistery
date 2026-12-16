class Mansion extends Phaser.Scene {
  constructor() {
    super('Mansion');
  }

  init() {
    this.terminando = false;
    this.leyendo = false;
    this.cegua = null;
    this.interactuables = [];
    this.panelNota = [];
    this.velas = [];
    this.factorLuz = 1;
    this.bloqueoAccion = 0;
    this.avisoSalida = 0;
    this.escondite = null;
  }

  create() {
    this.MUNDO_W = 1200;
    this.MUNDO_H = 840;

    Sprites.generar(this);
    this.crearTexturaLuz();

    this.physics.world.setBounds(0, 0, this.MUNDO_W, this.MUNDO_H);
    this.cameras.main.setBounds(0, 0, this.MUNDO_W, this.MUNDO_H);
    this.cameras.main.fadeIn(800, 0, 0, 0);

    this.obstaculos = this.physics.add.staticGroup();

    this.dibujarPlano();
    this.crearMuros();
    this.crearPuertaSecreta();
    this.crearBloqueoSalida();
    this.crearMuebles();
    this.crearEscondites();
    this.crearManchasYCuerpo();
    this.crearObjetos();

    this.jugador = new Jugador(this, 600, 525);
    this.jugador.sprite.setCollideWorldBounds(true);
    this.colJugador = this.physics.add.collider(this.jugador.sprite, this.obstaculos);
    this.cameras.main.startFollow(this.jugador.sprite, true, 0.12, 0.12);

    this.oscuridad = this.add.renderTexture(0, 0, ANCHO, ALTO)
      .setOrigin(0, 0).setScrollFactor(0).setDepth(1000);
    this.luzImg = this.make.image({ key: 'luz', add: false }).setOrigin(0.5);
    this.luzPunto = this.make.image({ key: 'luz', add: false }).setOrigin(0.5);

    this.crearHud();

    this.indicador = this.add.text(ANCHO / 2, ALTO - 24, '', {
      fontFamily: 'Courier New, monospace',
      fontSize: '13px',
      color: '#e8dfae',
      stroke: '#000000',
      strokeThickness: 4
    }).setOrigin(0.5).setScrollFactor(0).setDepth(2000);

    Sonido.ambiente(this, 'mansion');
    this.events.once('shutdown', () => Sonido.detener());

    this.time.addEvent({
      delay: 4000,
      loop: true,
      callback: () => {
        if (Math.random() < 0.6) {
          this.factorLuz = 0.35;
          this.time.delayedCall(120, () => { this.factorLuz = 1; });
        }
      }
    });

    this.time.delayedCall(1500, () => this.mostrarTexto('La casa está vacía... pero siento que algo me observa.', 3500));
    this.time.delayedCall(6000, () => this.mostrarTexto('Tiene que haber algo aquí que me ayude a salir.', 3500));
    this.time.delayedCall(18000, () => this.aparecerCegua());
  }

  // ---------- Construcción del plano ----------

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

  dibujarPlano() {
    const g = this.add.graphics().setDepth(-20);

    g.fillStyle(0x1a1410, 1);
    g.fillRect(50, 40, 1100, 520);
    g.fillRect(800, 560, 350, 240);

    const salas = [
      [56, 46, 338, 248, 0x1a2326],
      [56, 306, 338, 248, 0x2a1c18],
      [406, 46, 388, 508, 0x251a12],
      [806, 306, 338, 248, 0x1f1f1a],
      [806, 46, 338, 248, 0x1c1220],
      [806, 566, 338, 228, 0x0f0f10]
    ];
    salas.forEach(([x, y, w, h, color]) => {
      g.fillStyle(color, 1);
      g.fillRect(x, y, w, h);
    });

    g.lineStyle(1, 0x000000, 0.35);
    [[56, 306, 394, 554], [406, 46, 794, 554]].forEach(([x1, y1, x2, y2]) => {
      for (let x = x1; x < x2; x += 26) g.lineBetween(x, y1, x, y2);
    });

    g.lineStyle(1, 0x000000, 0.4);
    for (let x = 56; x < 394; x += 24) g.lineBetween(x, 46, x, 294);
    for (let y = 46; y < 294; y += 24) g.lineBetween(56, y, 394, y);
  }

  muro(x1, y1, x2, y2) {
    const esH = y1 === y2;
    const T = 12;
    const x = esH ? x1 - 6 : x1 - T / 2;
    const y = esH ? y1 - T / 2 : y1 - 6;
    const w = esH ? x2 - x1 + 12 : T;
    const h = esH ? T : y2 - y1 + 12;

    this.add.rectangle(x, y, w, h, 0x1d1a17).setOrigin(0, 0).setStrokeStyle(1, 0x3a342d).setDepth(-5);
    this.bloquear(x + w / 2, y + h / 2, w, h);
  }

  bloquear(x, y, w, h) {
    const z = this.add.zone(x, y, w, h);
    this.obstaculos.add(z);
    return z;
  }

  crearMuros() {
    const horizontales = [
      [50, 1150, 40], [50, 400, 300], [800, 1150, 300],
      [50, 560, 560], [640, 800, 560], [800, 940, 560],
      [1010, 1150, 560], [800, 1150, 800]
    ];
    const verticales = [
      [50, 40, 560], [1150, 40, 800],
      [400, 40, 130], [400, 210, 390], [400, 470, 560],
      [800, 40, 130], [800, 210, 390], [800, 470, 800]
    ];
    horizontales.forEach(([x1, x2, y]) => this.muro(x1, y, x2, y));
    verticales.forEach(([x, y1, y2]) => this.muro(x, y1, x, y2));
  }

  crearPuertaSecreta() {
    if (Datos.estado.puertaAbierta) return;

    this.puertaVisual = this.add.rectangle(800, 170, 12, 80, 0x4a3320)
      .setStrokeStyle(2, 0x8a6a3a).setDepth(-3);
    this.puertaBloqueo = this.bloquear(800, 170, 12, 80);

    this.interactuables.push({
      tipo: 'puerta', x: 800, y: 170, radio: 55,
      etiqueta: 'Abrir puerta', activo: true, objs: []
    });
  }

  crearBloqueoSalida() {
    this.bloqueoSalida = this.bloquear(600, 562, 80, 12);
    this.add.rectangle(600, 562, 80, 12, 0x2b1d10).setStrokeStyle(1, 0x5a4020).setDepth(-3);
    if (Datos.estado.tieneCruz) this.desactivarBloqueoSalida();
  }

  desactivarBloqueoSalida() {
    if (!this.bloqueoSalida || !this.bloqueoSalida.body) return;
    this.bloqueoSalida.body.enable = false;
  }

  crearMuebles() {
    const muebles = [
      [600, 250, 120, 50, 0x3a2a1c],
      [950, 420, 100, 40, 0x3a2a1c],
      [900, 330, 90, 30, 0x2c2c2c],
      [100, 200, 60, 120, 0x3b4a4f]
    ];
    muebles.forEach(([x, y, w, h, color]) => {
      this.add.rectangle(x, y, w, h, color).setStrokeStyle(1, 0x000000).setDepth(-4);
      this.bloquear(x, y, w, h);
    });
  }

  crearEscondites() {
    const lista = [
      { x: 75, y: 350, w: 30, h: 56, color: 0x3b2a1c, salida: { x: 115, y: 350 }, nombre: 'el armario' },
      { x: 200, y: 500, w: 110, h: 50, color: 0x4a3a30, salida: { x: 200, y: 450 }, nombre: 'la cama' },
      { x: 200, y: 62, w: 70, h: 16, color: 0x2d4a40, salida: { x: 200, y: 98 }, nombre: 'la cortina' },
      { x: 425, y: 300, w: 24, h: 70, color: 0x3b2a1c, salida: { x: 462, y: 300 }, nombre: 'el mueble' },
      { x: 1130, y: 360, w: 24, h: 70, color: 0x3b2a1c, salida: { x: 1090, y: 360 }, nombre: 'la alacena' },
      { x: 1120, y: 700, w: 30, h: 70, color: 0x4a3216, salida: { x: 1075, y: 700 }, nombre: 'los barriles' }
    ];

    lista.forEach((e) => {
      this.add.rectangle(e.x, e.y, e.w, e.h, e.color).setStrokeStyle(1, 0x000000).setDepth(-4);
      this.bloquear(e.x, e.y, e.w, e.h);
      this.interactuables.push({
        tipo: 'escondite', x: e.x, y: e.y, radio: Math.max(e.w, e.h) / 2 + 28,
        etiqueta: 'Esconderse en ' + e.nombre, activo: true, objs: [], datos: e
      });
    });
  }

  crearManchasYCuerpo() {
    const manchas = [
      [560, 400, 40, 22], [585, 425, 26, 14], [150, 120, 36, 20],
      [950, 350, 30, 16], [900, 650, 20, 10], [940, 675, 22, 11],
      [980, 700, 26, 14], [1030, 735, 70, 36], [330, 430, 22, 12]
    ];
    manchas.forEach(([x, y, w, h]) => {
      this.add.ellipse(x, y, w, h, 0x4a0a0a, 0.85).setDepth(-10);
    });

    const cuerpo = this.add.graphics().setDepth(0);
    cuerpo.fillStyle(0x3a3a2e, 1);
    cuerpo.fillRect(1020, 710, 36, 16);
    cuerpo.fillRect(1052, 708, 22, 6);
    cuerpo.fillRect(1052, 722, 22, 6);
    cuerpo.fillStyle(0x6b5a4a, 1);
    cuerpo.fillCircle(1012, 718, 8);
    cuerpo.fillStyle(0x5a0c0c, 1);
    cuerpo.fillRect(1030, 712, 12, 8);

    this.velas.push({ x: 1050, y: 745, r: 75 });
    this.velas.push({ x: 560, y: 160, r: 60 });
    this.add.rectangle(1050, 745, 4, 8, 0xd8d2b8).setDepth(1);
    this.add.rectangle(560, 160, 4, 8, 0xd8d2b8).setDepth(1);
  }

  crearObjetos() {
    this.crearPieza('pieza_recamara', 340, 520);
    this.crearPieza('pieza_sala', 720, 120);
    this.crearPieza('pieza_cocina', 1000, 330);
    this.crearPieza('pieza_sotano', 880, 740);
    this.crearPieza('pieza_secreto', 975, 170);

    if (!Datos.estado.llave) {
      const brillo = this.add.ellipse(330, 80, 20, 20, 0xb8c4d0, 0.25).setDepth(5);
      this.tweens.add({
        targets: brillo,
        alpha: { from: 0.1, to: 0.5 },
        duration: 800, yoyo: true, repeat: -1
      });
      const llave = this.add.rectangle(330, 80, 10, 4, 0xb8c4d0).setDepth(6);
      this.interactuables.push({
        tipo: 'llave', x: 330, y: 80, radio: 36,
        etiqueta: 'Recoger llave', activo: true, objs: [brillo, llave], luz: true
      });
    }

    this.crearNota('bano', 250, 230);
    this.crearNota('recamara', 330, 420);
    this.crearNota('sala', 560, 500);
    this.crearNota('cocina', 900, 520);
    this.crearNota('secreto', 880, 100);
    this.crearNota('diario', 1000, 700, true);
  }

  crearPieza(id, x, y) {
    if (Datos.estado.piezas.includes(id)) return;
    const brillo = this.add.ellipse(x, y, 26, 26, 0xd9b24c, 0.25).setDepth(5);
    this.tweens.add({
      targets: brillo,
      alpha: { from: 0.1, to: 0.45 },
      scale: { from: 0.8, to: 1.3 },
      duration: 900, yoyo: true, repeat: -1
    });
    const a = this.add.rectangle(x, y, 6, 14, 0xd9b24c)
      .setStrokeStyle(1, 0x6b4e12).setAngle(Phaser.Math.Between(-40, 40)).setDepth(6);
    const b = this.add.rectangle(x, y + 2, 13, 5, 0xd9b24c)
      .setStrokeStyle(1, 0x6b4e12).setAngle(Phaser.Math.Between(-40, 40)).setDepth(6);

    this.interactuables.push({
      tipo: 'pieza', id, x, y, radio: 36,
      etiqueta: 'Recoger pieza de la cruz', activo: true, objs: [brillo, a, b], luz: true
    });
  }

  crearNota(id, x, y, esDiario) {
    const papel = this.add.rectangle(x, y, 12, 9, esDiario ? 0x5a3a22 : 0xcfc59a)
      .setStrokeStyle(1, 0x000000).setAngle(Phaser.Math.Between(-25, 25)).setDepth(3);
    this.interactuables.push({
      tipo: 'nota', id, x, y, radio: 34,
      etiqueta: esDiario ? 'Leer el diario' : 'Leer nota', activo: true, objs: [papel]
    });
  }

  crearHud() {
    this.hud = this.add.text(ANCHO - 10, 10, '', {
      fontFamily: 'Courier New, monospace',
      fontSize: '13px',
      color: '#d9b24c',
      stroke: '#000000',
      strokeThickness: 4,
      align: 'right'
    }).setOrigin(1, 0).setScrollFactor(0).setDepth(2000);
    this.actualizarHud();
  }

  actualizarHud() {
    const n = Datos.estado.piezas.length;
    const llave = Datos.estado.llave ? (Datos.estado.puertaAbierta ? 'usada' : 'sí') : 'no';
    this.hud.setText('Cruz: ' + n + '/5\nLlave: ' + llave);
  }

  // ---------- Interacciones ----------

  retirar(it) {
    it.activo = false;
    it.objs.forEach((o) => o.destroy());
  }

  cercano() {
    const p = this.jugador.sprite;
    let mejor = null;
    let mejorD = Infinity;
    this.interactuables.forEach((it) => {
      if (!it.activo) return;
      const d = Phaser.Math.Distance.Between(p.x, p.y, it.x, it.y);
      if (d < it.radio && d < mejorD) {
        mejor = it;
        mejorD = d;
      }
    });
    return mejor;
  }

  interactuar(it) {
    switch (it.tipo) {
      case 'pieza': this.recogerPieza(it); break;
      case 'llave': this.recogerLlave(it); break;
      case 'nota': this.abrirNota(it.id); break;
      case 'escondite': this.entrarEscondite(it); break;
      case 'puerta': this.usarPuerta(it); break;
    }
  }

  recogerPieza(it) {
    Datos.estado.piezas.push(it.id);
    this.retirar(it);
    Sonido.efecto('pieza');
    const n = Datos.estado.piezas.length;
    this.actualizarHud();

    if (n >= 5) {
      Datos.estado.tieneCruz = true;
      this.desactivarBloqueoSalida();
      this.cameras.main.flash(700, 255, 230, 160);
      this.mostrarTexto('¡La cruz está completa! Brilla tenuemente. Hay que salir de aquí.', 4500);
      if (this.cegua) this.cegua.activar({ repelida: true });
    } else {
      this.mostrarTexto('Pieza de la cruz encontrada (' + n + '/5).', 2500);
      if (!this.cegua) this.time.delayedCall(2500, () => this.aparecerCegua());
    }
  }

  recogerLlave(it) {
    Datos.estado.llave = true;
    this.retirar(it);
    Sonido.efecto('llave');
    this.actualizarHud();
    this.mostrarTexto('Una llave vieja. Debe abrir alguna puerta de la casa.', 3200);
  }

  usarPuerta(it) {
    if (!Datos.estado.llave) {
      Sonido.efecto('puerta');
      this.mostrarTexto('Está cerrada con llave.', 2200);
      return;
    }
    Datos.estado.puertaAbierta = true;
    this.retirar(it);
    Sonido.efecto('puerta');
    if (this.puertaBloqueo && this.puertaBloqueo.body) this.puertaBloqueo.body.enable = false;
    this.tweens.add({ targets: this.puertaVisual, alpha: 0.15, duration: 700 });
    this.actualizarHud();
    this.mostrarTexto('La llave encaja. La puerta se abre despacio...', 3200);
  }

  entrarEscondite(it) {
    const e = it.datos;
    this.escondite = e;
    this.colJugador.active = false;
    this.jugador.sprite.setPosition(e.x, e.y);
    this.jugador.esconder(true);
    this.bloqueoAccion = this.time.now + 300;
  }

  salirEscondite() {
    const e = this.escondite;
    this.jugador.esconder(false);
    this.jugador.sprite.setPosition(e.salida.x, e.salida.y);
    this.colJugador.active = true;
    this.escondite = null;
    this.bloqueoAccion = this.time.now + 300;
  }

  abrirNota(id) {
    const n = (Datos.notas && Datos.notas[id]) || { titulo: 'Nota', texto: 'No se entiende nada.' };
    this.leyendo = true;
    this.jugador.sprite.body.setVelocity(0, 0);
    Sonido.efecto('nota');

    const fondo = this.add.rectangle(ANCHO / 2, ALTO / 2, 540, 280, 0x0d0a08, 0.96)
      .setStrokeStyle(2, 0x6b5a3a).setScrollFactor(0).setDepth(3000)
      .setInteractive();
    const titulo = this.add.text(ANCHO / 2, ALTO / 2 - 118, n.titulo, {
      fontFamily: 'Courier New, monospace', fontSize: '15px', color: '#d9b24c', fontStyle: 'bold'
    }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(3001);
    const cuerpo = this.add.text(ANCHO / 2 - 250, ALTO / 2 - 92, n.texto, {
      fontFamily: 'Courier New, monospace', fontSize: '12px', color: '#d8d2b8',
      wordWrap: { width: 500 }, lineSpacing: 3
    }).setScrollFactor(0).setDepth(3001);
    const pie = this.add.text(ANCHO / 2, ALTO / 2 + 122, 'Toca o presiona Acción para cerrar', {
      fontFamily: 'Courier New, monospace', fontSize: '11px', color: '#7f8b99'
    }).setOrigin(0.5).setScrollFactor(0).setDepth(3001);

    this.panelNota = [fondo, titulo, cuerpo, pie];
    fondo.once('pointerdown', () => this.cerrarNota());
    this.bloqueoAccion = this.time.now + 300;
  }

  cerrarNota() {
    if (!this.leyendo) return;
    this.panelNota.forEach((o) => o.destroy());
    this.panelNota = [];
    this.leyendo = false;
    this.bloqueoAccion = this.time.now + 300;
  }

  // ---------- La Cegua ----------

  aparecerCegua() {
    if (this.cegua || this.terminando) return;
    const p = this.jugador.sprite;
    const puntos = [
      { x: 130, y: 100 }, { x: 1050, y: 100 }, { x: 1050, y: 500 },
      { x: 950, y: 700 }, { x: 130, y: 500 }, { x: 600, y: 120 }
    ];
    let lejos = puntos[0];
    let dMax = 0;
    puntos.forEach((q) => {
      const d = Phaser.Math.Distance.Between(p.x, p.y, q.x, q.y);
      if (d > dMax) { dMax = d; lejos = q; }
    });

    this.cegua = new Cegua(this, lejos.x, lejos.y, this.jugador);
    this.cegua.activar({ repelida: !!Datos.estado.tieneCruz });
    Sonido.relincho();
    this.cameras.main.shake(400, 0.004);
    this.mostrarTexto('Algo entró a la casa...', 3000);
  }

  // ---------- Salida ----------

  revisarSalida(t) {
    const p = this.jugador.sprite;
    if (p.x < 560 || p.x > 640 || p.y < 535) return;

    if (Datos.estado.tieneCruz) {
      if (p.y > 548) this.salirDeLaCasa();
    } else if (t > this.avisoSalida) {
      this.avisoSalida = t + 4000;
      this.mostrarTexto('Afuera está ella. No puedo salir sin algo que me proteja.', 3200);
    }
  }

  salirDeLaCasa() {
    if (this.terminando) return;
    this.terminando = true;
    this.jugador.sprite.body.setVelocity(0, 0);
    this.cameras.main.fadeOut(800, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('Bosque', { fase: 'final' });
    });
  }

  morir() {
    if (this.terminando) return;
    this.terminando = true;
    this.cameras.main.fadeOut(600, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('GameOver', { desde: 'Mansion' });
    });
  }

  // ---------- Interfaz ----------

  mostrarTexto(texto, duracion) {
    if (this.textoActual) this.textoActual.destroy();
    const obj = this.add.text(ANCHO / 2, ALTO - 56, texto, {
      fontFamily: 'Courier New, monospace',
      fontSize: '14px',
      color: '#d8d2b8',
      stroke: '#000000',
      strokeThickness: 4,
      align: 'center',
      wordWrap: { width: ANCHO - 80 }
    }).setOrigin(0.5).setScrollFactor(0).setDepth(2000).setAlpha(0);
    this.textoActual = obj;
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
    const p = this.jugador.sprite;
    const factorEsc = this.jugador.escondido ? 0.5 : 1;
    const radio = this.jugador.radioLuz() * this.factorLuz * factorEsc;
    const ahora = this.time.now;

    this.oscuridad.clear();
    this.oscuridad.fill(0x000000, 0.975);

    this.luzImg.setDisplaySize(radio * 2, radio * 2);
    this.oscuridad.erase(this.luzImg, p.x - cam.scrollX, p.y - cam.scrollY);

    this.velas.forEach((v) => {
      const vx = v.x - cam.scrollX;
      const vy = v.y - cam.scrollY;
      if (vx < -150 || vx > ANCHO + 150 || vy < -150 || vy > ALTO + 150) return;
      const r = v.r + Math.sin(ahora / 120 + v.x) * 5;
      this.luzPunto.setDisplaySize(r * 2, r * 2);
      this.oscuridad.erase(this.luzPunto, vx, vy);
    });

    this.interactuables.forEach((it) => {
      if (!it.activo || !it.luz) return;
      const ix = it.x - cam.scrollX;
      const iy = it.y - cam.scrollY;
      if (ix < -50 || ix > ANCHO + 50 || iy < -50 || iy > ALTO + 50) return;
      this.luzPunto.setDisplaySize(52, 52);
      this.oscuridad.erase(this.luzPunto, ix, iy);
    });
  }

  // ---------- Bucle ----------

  update(tiempo, delta) {
    if (this.terminando) return;

    const accion = this.jugador.accionPulsada();

    if (this.leyendo) {
      this.jugador.sprite.body.setVelocity(0, 0);
      if (accion && tiempo > this.bloqueoAccion) this.cerrarNota();
      this.dibujarOscuridad();
      return;
    }

    this.jugador.actualizar(tiempo, delta);
    this.jugador.sprite.setDepth(this.jugador.sprite.y);

    if (this.cegua) {
      this.cegua.actualizar(tiempo, delta);
      this.cegua.sprite.setDepth(this.cegua.sprite.y);
    }

    if (this.jugador.escondido) {
      this.indicador.setText('Acción: salir del escondite');
      if (accion && tiempo > this.bloqueoAccion) this.salirEscondite();
    } else {
      const it = this.cercano();
      this.indicador.setText(it ? 'Acción: ' + it.etiqueta : '');
      if (it && accion && tiempo > this.bloqueoAccion) this.interactuar(it);
    }

    this.revisarSalida(tiempo);
    this.dibujarOscuridad();

    if (this.jugador.vida <= 0) this.morir();
  }
            }
