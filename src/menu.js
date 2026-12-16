class Menu extends Phaser.Scene {
  constructor() {
    super('Menu');
  }

  create() {
    this.iniciando = false;
    const cx = ANCHO / 2;

    this.cameras.main.fadeIn(1200, 0, 0, 0);

    // Cielo con degradado por franjas
    const cielo = this.add.graphics();
    const franjas = 12;
    for (let i = 0; i < franjas; i++) {
      const t = i / (franjas - 1);
      const r = Math.round(4 + t * 10);
      const g = Math.round(6 + t * 16);
      const b = Math.round(14 + t * 24);
      cielo.fillStyle(Phaser.Display.Color.GetColor(r, g, b), 1);
      cielo.fillRect(0, (ALTO / franjas) * i, ANCHO, ALTO / franjas + 1);
    }

    // Luna
    const luna = this.add.graphics();
    luna.fillStyle(0x1a2433, 1);
    luna.fillCircle(500, 80, 46);
    luna.fillStyle(0x8a97a8, 1);
    luna.fillCircle(500, 80, 28);
    luna.fillStyle(0x6c7889, 1);
    luna.fillCircle(491, 74, 6);
    luna.fillCircle(508, 90, 4);

    // Silueta de mansión
    const mansion = this.add.graphics();
    mansion.fillStyle(0x05070b, 1);
    mansion.fillRect(110, 190, 200, 110);
    mansion.fillTriangle(100, 192, 210, 130, 320, 192);
    mansion.fillRect(130, 150, 22, 45);
    mansion.fillRect(250, 160, 18, 40);
    mansion.fillStyle(0x2b2410, 1);
    mansion.fillRect(150, 215, 14, 20);
    mansion.fillRect(255, 215, 14, 20);

    // Una ventana que parpadea
    const ventana = this.add.rectangle(207, 245, 12, 18, 0x6b5a1c, 1);
    this.tweens.add({
      targets: ventana,
      alpha: { from: 0.1, to: 0.8 },
      duration: 900,
      yoyo: true,
      repeat: -1,
      ease: 'Stepped'
    });

    // Árboles
    const arboles = this.add.graphics();
    arboles.fillStyle(0x020305, 1);
    arboles.fillRect(0, 290, ANCHO, 70);
    for (let x = -10; x < ANCHO + 20; x += 38) {
      const alto = 70 + ((x * 37) % 60);
      arboles.fillRect(x + 14, 300 - alto, 8, alto + 10);
      arboles.fillTriangle(x - 4, 300 - alto + 30, x + 18, 300 - alto - 28, x + 40, 300 - alto + 30);
      arboles.fillTriangle(x - 8, 300 - alto + 58, x + 18, 300 - alto + 4, x + 44, 300 - alto + 58);
    }

    // Niebla
    for (let i = 0; i < 7; i++) {
      const niebla = this.add.ellipse(
        Phaser.Math.Between(0, ANCHO),
        Phaser.Math.Between(230, 330),
        Phaser.Math.Between(220, 340),
        Phaser.Math.Between(26, 44),
        0x7d8c9c,
        0.07
      );
      this.tweens.add({
        targets: niebla,
        x: niebla.x + Phaser.Math.Between(-90, 90),
        alpha: { from: 0.04, to: 0.11 },
        duration: Phaser.Math.Between(5000, 9000),
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    }

    // Ojos en el bosque
    this.ojos = this.add.container(0, 0).setAlpha(0);
    this.ojos.add([
      this.add.rectangle(-5, 0, 4, 3, 0xb01818, 1),
      this.add.rectangle(5, 0, 4, 3, 0xb01818, 1)
    ]);
    this.programarOjos();

    // Título
    this.titulo = this.add.text(cx, 70, 'LA CEGUA', {
      fontFamily: 'Courier New, monospace',
      fontSize: '58px',
      fontStyle: 'bold',
      color: '#a31515',
      stroke: '#000000',
      strokeThickness: 8
    }).setOrigin(0.5);

    this.add.text(cx, 118, 'Una leyenda de Nicaragua', {
      fontFamily: 'Courier New, monospace',
      fontSize: '16px',
      color: '#7f8b99',
      stroke: '#000000',
      strokeThickness: 3
    }).setOrigin(0.5);

    this.parpadeoTitulo();

    // Botón
    this.boton = this.add.text(cx, 320, 'TOCA O PRESIONA ENTER', {
      fontFamily: 'Courier New, monospace',
      fontSize: '18px',
      color: '#d8d2b8',
      stroke: '#000000',
      strokeThickness: 4
    }).setOrigin(0.5);

    this.tweens.add({
      targets: this.boton,
      alpha: { from: 1, to: 0.25 },
      duration: 900,
      yoyo: true,
      repeat: -1
    });

    // Viñeta
    this.crearVineta();

    // Entradas
    this.input.once('pointerdown', () => this.comenzar());
    this.input.keyboard.once('keydown-ENTER', () => this.comenzar());
    this.input.keyboard.once('keydown-SPACE', () => this.comenzar());
  }

  parpadeoTitulo() {
    this.time.addEvent({
      delay: 1800,
      loop: true,
      callback: () => {
        if (this.iniciando) return;
        this.titulo.setAlpha(0.25);
        this.time.delayedCall(70, () => this.titulo.setAlpha(1));
        this.time.delayedCall(150, () => this.titulo.setAlpha(0.5));
        this.time.delayedCall(230, () => this.titulo.setAlpha(1));
      }
    });
  }

  programarOjos() {
    this.time.delayedCall(Phaser.Math.Between(2500, 6000), () => {
      if (this.iniciando) return;
      this.ojos.setPosition(Phaser.Math.Between(20, ANCHO - 20), Phaser.Math.Between(255, 295));
      this.ojos.setAlpha(1);
      this.time.delayedCall(Phaser.Math.Between(350, 900), () => {
        this.ojos.setAlpha(0);
        this.programarOjos();
      });
    });
  }

  crearVineta() {
    const v = this.add.graphics();
    const capas = 10;
    for (let i = 0; i < capas; i++) {
      v.lineStyle(14, 0x000000, 0.07 + i * 0.03);
      v.strokeRect(i * 7 - 7, i * 7 - 7, ANCHO - i * 14 + 14, ALTO - i * 14 + 14);
    }
  }

  comenzar() {
    if (this.iniciando) return;
    this.iniciando = true;

    this.tweens.add({
      targets: this.boton,
      alpha: 0,
      duration: 300
    });

    this.cameras.main.fadeOut(900, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('Bosque');
    });
  }
  }
