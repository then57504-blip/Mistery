const CEGUA_CFG = {
  velMujer: 28,
  velPersecucion: 98,
  velBusqueda: 55,
  velHuida: 125,
  distanciaMujer: 200,
  distanciaCruz: 200,
  vistaBase: 120,
  vistaLinterna: 30,
  distanciaGolpe: 22,
  danio: 20,
  pausaTrasGolpe: 700,
  tiempoRevelando: 1300,
  tiempoBusqueda: 7000,
  tiempoParaEncontrar: 5,
  distanciaRendirse: 600
};

class Cegua {
  constructor(scene, x, y, jugador) {
    this.scene = scene;
    this.jugador = jugador;

    this.sprite = scene.physics.add.sprite(x, y, 'cegua_a');
    this.sprite.body.setCircle(8, this.sprite.width / 2 - 8, this.sprite.height / 2 - 8);
    this.sprite.setAlpha(0).setDepth(y);

    this.activa = false;
    this.repelida = false;
    this.estado = 'mujer';
    this.forma = 'mujer';
    this.dist = 9999;

    this.ultima = { x: jugador.sprite.x, y: jugador.sprite.y };
    this.pausaHasta = 0;
    this.revelaFin = 0;
    this.busquedaFin = 0;
    this.cercaT = 0;
    this.lejosT = 0;
    this.pasoT = 0;
    this.destino = null;
    this.destinoT = 0;

    this.posPrev = { x, y };
    this.chequeoT = 0;
    this.desvioHasta = 0;
    this.desvioSigno = 1;
  }

  // ---------- API ----------

  activar(opciones) {
    const op = opciones || {};
    const eraActiva = this.activa;

    if (!eraActiva) {
      this.activa = true;
      this.scene.tweens.add({ targets: this.sprite, alpha: 1, duration: 1200 });
    }

    if (op.repelida) {
      this.repelida = true;
      this.estado = 'repelida';
      this.ponerForma('real');
    } else if (!eraActiva) {
      this.estado = 'mujer';
      this.ponerForma('mujer');
    }
  }

  destruir() {
    this.activa = false;
    this.sprite.destroy();
  }

  ponerForma(forma) {
    this.forma = forma;
    this.sprite.setTexture(forma === 'real' ? 'cegua_b' : 'cegua_a');
  }

  // ---------- Movimiento ----------

  moverHacia(x, y, vel, tiempo) {
    const s = this.sprite;
    let ang = Math.atan2(y - s.y, x - s.x);

    if (tiempo < this.desvioHasta) ang += this.desvioSigno * 1.1;

    s.body.setVelocity(Math.cos(ang) * vel, Math.sin(ang) * vel);
    s.rotation = Phaser.Math.Angle.RotateTo(s.rotation, ang, 0.15);
    this.revisarAtasco(tiempo, vel);
  }

  alejarseDe(x, y, vel, tiempo) {
    const s = this.sprite;
    const ang = Math.atan2(s.y - y, s.x - x);
    const mirar = Math.atan2(y - s.y, x - s.x);

    let a = ang;
    if (tiempo < this.desvioHasta) a += this.desvioSigno * 1.1;

    s.body.setVelocity(Math.cos(a) * vel, Math.sin(a) * vel);
    s.rotation = Phaser.Math.Angle.RotateTo(s.rotation, mirar, 0.15);
    this.revisarAtasco(tiempo, vel);
  }

  orbitar(x, y, vel) {
    const s = this.sprite;
    const ang = Math.atan2(y - s.y, x - s.x) + Math.PI / 2;
    s.body.setVelocity(Math.cos(ang) * vel, Math.sin(ang) * vel);
    s.rotation = Phaser.Math.Angle.RotateTo(s.rotation, Math.atan2(y - s.y, x - s.x), 0.12);
  }

  detener() {
    this.sprite.body.setVelocity(0, 0);
  }

  revisarAtasco(tiempo, vel) {
    if (tiempo < this.chequeoT) return;
    this.chequeoT = tiempo + 280;
    const s = this.sprite;
    const mov = Math.hypot(s.x - this.posPrev.x, s.y - this.posPrev.y);
    if (vel > 20 && mov < 2) {
      this.desvioHasta = tiempo + 650;
      this.desvioSigno = Math.random() < 0.5 ? 1 : -1;
    }
    this.posPrev = { x: s.x, y: s.y };
  }

  // ---------- Detección ----------

  puedeDetectar(dist) {
    const j = this.jugador;
    if (j.escondido) return false;
    const vista = CEGUA_CFG.vistaBase + (j.linterna ? CEGUA_CFG.vistaLinterna : 0);
    return dist < vista || dist < j.ruido || dist < 60;
  }

  revelarse(tiempo) {
    this.estado = 'revelando';
    this.revelaFin = tiempo + CEGUA_CFG.tiempoRevelando;
    this.detener();
    Sonido.relincho();
    this.scene.cameras.main.shake(500, 0.006);
    this.scene.time.delayedCall(400, () => {
      if (this.activa) this.ponerForma('real');
    });
  }

  // ---------- Bucle ----------

  actualizar(tiempo, delta) {
    if (!this.activa) return;

    const dt = delta / 1000;
    const j = this.jugador;
    const p = j.sprite;
    const s = this.sprite;

    const dx = p.x - s.x;
    const dy = p.y - s.y;
    const dist = Math.hypot(dx, dy);
    this.dist = dist;

    if (!j.escondido) this.ultima = { x: p.x, y: p.y };

    if (this.repelida) {
      this.actualizarRepelida(tiempo, dist);
    } else if (tiempo < this.pausaHasta) {
      this.detener();
    } else {
      switch (this.estado) {
        case 'mujer': this.actualizarMujer(tiempo, dist); break;
        case 'revelando': this.actualizarRevelando(tiempo); break;
        case 'persecucion': this.actualizarPersecucion(tiempo, dist); break;
        case 'busqueda': this.actualizarBusqueda(tiempo, dt, dist); break;
      }
    }

    this.sonarPasos(delta, dist);
  }

  actualizarMujer(tiempo, dist) {
    if (this.puedeDetectar(dist)) {
      this.revelarse(tiempo);
      return;
    }

    if (dist > CEGUA_CFG.distanciaMujer) {
      this.moverHacia(this.ultima.x, this.ultima.y, CEGUA_CFG.velMujer, tiempo);
    } else {
      this.detener();
      const ang = Math.atan2(this.sprite.y - this.jugador.sprite.y, this.sprite.x - this.jugador.sprite.x);
      this.sprite.rotation = Phaser.Math.Angle.RotateTo(this.sprite.rotation, ang, 0.05);
    }
  }

  actualizarRevelando(tiempo) {
    this.detener();
    const p = this.jugador.sprite;
    this.sprite.rotation = Phaser.Math.Angle.RotateTo(
      this.sprite.rotation, Math.atan2(p.y - this.sprite.y, p.x - this.sprite.x), 0.2);
    if (tiempo >= this.revelaFin) this.estado = 'persecucion';
  }

  actualizarPersecucion(tiempo, dist) {
    const j = this.jugador;

    if (j.escondido) {
      this.estado = 'busqueda';
      this.busquedaFin = tiempo + CEGUA_CFG.tiempoBusqueda;
      this.cercaT = 0;
      this.destino = null;
      return;
    }

    if (dist > CEGUA_CFG.distanciaRendirse) {
      this.lejosT += 0.016;
      if (this.lejosT > 6) {
        this.estado = 'busqueda';
        this.busquedaFin = tiempo + CEGUA_CFG.tiempoBusqueda;
        this.lejosT = 0;
        return;
      }
    } else {
      this.lejosT = 0;
    }

    this.moverHacia(j.sprite.x, j.sprite.y, CEGUA_CFG.velPersecucion, tiempo);

    if (dist < CEGUA_CFG.distanciaGolpe) {
      if (j.danio(CEGUA_CFG.danio)) {
        this.pausaHasta = tiempo + CEGUA_CFG.pausaTrasGolpe;
        this.detener();
      }
    }
  }

  actualizarBusqueda(tiempo, dt, dist) {
    const j = this.jugador;
    const s = this.sprite;

    if (!j.escondido && this.puedeDetectar(dist)) {
      this.estado = 'persecucion';
      Sonido.relincho();
      return;
    }

    const dU = Phaser.Math.Distance.Between(s.x, s.y, this.ultima.x, this.ultima.y);

    if (dU > 18 && !this.destino) {
      this.moverHacia(this.ultima.x, this.ultima.y, CEGUA_CFG.velBusqueda, tiempo);
    } else {
      if (!this.destino || tiempo > this.destinoT) {
        this.destino = {
          x: this.ultima.x + Phaser.Math.Between(-60, 60),
          y: this.ultima.y + Phaser.Math.Between(-60, 60)
        };
        this.destinoT = tiempo + 1300;
      }
      this.moverHacia(this.destino.x, this.destino.y, CEGUA_CFG.velBusqueda * 0.6, tiempo);
    }

    if (j.escondido && dist < 70) {
      this.cercaT += dt;
      if (this.cercaT > CEGUA_CFG.tiempoParaEncontrar) this.encontrarEscondido(tiempo);
    } else {
      this.cercaT = Math.max(0, this.cercaT - dt);
    }

    if (tiempo > this.busquedaFin && !j.escondido) {
      this.estado = 'mujer';
      this.ponerForma('mujer');
      this.destino = null;
    } else if (tiempo > this.busquedaFin + 4000 && j.escondido && dist > 140) {
      this.estado = 'mujer';
      this.ponerForma('mujer');
      this.destino = null;
    }
  }

  encontrarEscondido(tiempo) {
    const sc = this.scene;
    if (sc.escondite && typeof sc.salirEscondite === 'function') sc.salirEscondite();
    this.cercaT = 0;
    this.estado = 'persecucion';
    Sonido.relincho();
    sc.cameras.main.shake(400, 0.008);
    this.pausaHasta = tiempo + 200;
  }

  actualizarRepelida(tiempo, dist) {
    const p = this.jugador.sprite;
    const anillo = CEGUA_CFG.distanciaCruz;

    this.sprite.setAlpha(0.65 + Math.sin(tiempo / 90) * 0.25);

    if (dist < anillo - 20) {
      this.alejarseDe(p.x, p.y, CEGUA_CFG.velHuida, tiempo);
    } else if (dist > anillo + 60) {
      this.moverHacia(p.x, p.y, 75, tiempo);
    } else {
      this.orbitar(p.x, p.y, 40);
    }
  }

  // ---------- Sonido ----------

  sonarPasos(delta, dist) {
    const v = this.sprite.body.velocity;
    const moviendo = Math.hypot(v.x, v.y) > 5;
    if (!moviendo) return;

    this.pasoT -= delta;
    if (this.pasoT > 0) return;

    const real = this.forma === 'real';
    this.pasoT = real ? 380 : 620;
    const vol = Phaser.Math.Clamp(1 - dist / 450, 0, 1);
    if (vol < 0.05) return;
    Sonido.efecto(real ? 'cascos' : 'tacones', vol);
  }
  }
