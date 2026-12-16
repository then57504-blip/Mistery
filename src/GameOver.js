class GameOver extends Phaser.Scene {
  constructor() {
    super('GameOver');
  }

  init(datos) {
    this.desde = (datos && datos.desde) || 'Bosque';
    this.fase = (datos && datos.fase) || 'inicio';
    this.listo = false;
    this.saliendo = false;
  }

  create() {
    const cx = ANCHO / 2;

    this.cameras.main.fadeIn(600, 0, 0, 0);
    this.add.rectangle(0, 0, ANCHO, ALTO, 0x000000).setOrigin(0, 0);

    const fondoRojo = this.add.rectangle(0, 0, ANCHO, ALTO, 0x4a0000, 0).setOrigin(0, 0);
    this.tweens.add({ targets: fondoRojo, alpha: 0.55, duration: 1500 });

    this.crearGoteo();

    const titulo = this.add.text(cx, 90, 'HAS MUERTO', {
      fontFamily: 'Courier New, monospace',
      fontSize: '54px',
      fontStyle: 'bold',
      color: '#b01818',
      stroke: '#000000',
      strokeThickness: 8
    }).setOrigin(0.5).setAlpha(0);
    this.tweens.add({ targets: titulo, alpha: 1, duration: 1200, delay: 400 });

    const frases = this.frasesSegunLugar();
    const frase = Phaser.Utils.Array.GetRandom(frases);
    const mensaje = this.add.text(cx, 160, frase, {
      fontFamily: 'Courier New, monospace',
      fontSize: '15px',
      color: '#c9c2a6',
      stroke: '#000000',
      strokeThickness: 4,
      align: 'center',
      wordWrap: { width: ANCHO - 120 }
    }).setOrigin(0.5).setAlpha(0);
    this.tweens.add({ targets: mensaje, alpha: 1, duration: 1200, delay: 1000 });

    this.add.text(cx, 215, this.textoProgreso(), {
      fontFamily: 'Courier New, monospace',
      fontSize: '13px',
      color: '#8a7a4a',
      stroke: '#000000',
      strokeThickness: 3
    }).setOrigin(0.5);

    this.botonReintentar = this.crearBoton(cx, 275, 'REINTENTAR  [Enter]', () => this.reintentar());
    this.botonMenu = this.crearBoton(cx, 315, 'MENÚ  [Esc]', () => this.irAlMenu());

    this.input.keyboard.on('keydown-ENTER', () => this.reintentar());
    this.input.keyboard.on('keydown-SPACE', () => this.reintentar());
    this.input.keyboard.on('keydown-R', () => this.reintentar());
    this.input.keyboard.on('keydown-ESC', () => this.irAlMenu());
    this.input.keyboard.on('keydown-M', () => this.irAlMenu());

    // Evita que un toque del juego anterior active un botón sin querer
    this.time.delayedCall(1400, () => { this.listo = true; });

    Sonido.detener();
    Sonido.efecto('muerte');

    this.crearVineta();
  }

  frasesSegunLugar() {
    if (this.desde === 'Mansion') {
      return [
        'La casa guardó otro secreto. Esta vez, el tuyo.',
        'Los relinchos se oyeron hasta el amanecer.',
        'Debiste esconderte antes de que ella te viera.',
        'Nadie salió vivo de esa mansión... excepto quien llevó la cruz.'
      ];
    }
    if (this.fase === 'final') {
      return [
        'La carretera estaba tan cerca...',
        'Las luces de la camioneta fueron lo último que viste.',
        'La cruz no sirve si no llegas a tiempo.'
      ];
    }
    return [
      'El bosque no devuelve a quienes andan solos de noche.',
      'Doña Chepita tenía razón: no se camina solo de noche.',
      'Ella te estaba esperando entre los árboles.'
    ];
  }

  textoProgreso() {
    const piezas = Datos.estado.piezas.length;
    if (this.desde === 'Mansion') {
      return 'Piezas de la cruz: ' + piezas + '/5 (se conservan al reintentar)';
    }
    if (this.fase === 'final') {
      return 'Tenías la cruz completa. Reintenta desde la salida de la mansión.';
    }
    return 'Reiniciarás desde el bosque.';
  }

  crearGoteo() {
    for (let i = 0; i < 26; i++) {
      const x = Phaser.Math.Between(0, ANCHO);
      const ancho = Phaser.Math.Between(3, 9);
      const largo = Phaser.Math.Between(30, 150);
      const gota = this.add.rectangle(x, 0, ancho, 1, 0x7a0a0a, 0.9).setOrigin(0.5, 0);
      this.tweens.add({
        targets: gota,
        displayHeight: largo,
        duration: Phaser.Math.Between(1800, 5000),
        delay: Phaser.Math.Between(0, 1800),
        ease: 'Sine.easeOut'
      });
    }
  }

  crearBoton(x, y, texto, accion) {
    const boton = this.add.text(x, y, texto, {
      fontFamily: 'Courier New, monospace',
      fontSize: '20px',
      color: '#d8d2b8',
      stroke: '#000000',
      strokeThickness: 5,
      padding: { x: 14, y: 6 }
    }).setOrigin(0.5).setAlpha(0).setInteractive({ useHandCursor: true });

    this.tweens.add({ targets: boton, alpha: 1, duration: 800, delay: 1400 });

    boton.on('pointerover', () => boton.setColor('#e03030'));
    boton.on('pointerout', () => boton.setColor('#d8d2b8'));
    boton.on('pointerdown', () => accion());
    return boton;
  }

  crearVineta() {
    const v = this.add.graphics();
    for (let i = 0; i < 10; i++) {
      v.lineStyle(14, 0x000000, 0.08 + i * 0.03);
      v.strokeRect(i * 7 - 7, i * 7 - 7, ANCHO - i * 14 + 14, ALTO - i * 14 + 14);
    }
  }

  reintentar() {
    if (!this.listo || this.saliendo) return;
    this.saliendo = true;
    this.cameras.main.fadeOut(600, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      if (this.desde === 'Mansion') {
        this.scene.start('Mansion');
      } else {
        this.scene.start('Bosque', { fase: this.fase });
      }
    });
  }

  irAlMenu() {
    if (!this.listo || this.saliendo) return;
    this.saliendo = true;
    this.cameras.main.fadeOut(600, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('Menu');
    });
  }
      }
