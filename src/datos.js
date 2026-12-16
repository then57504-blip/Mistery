const Datos = {
  estado: {
    piezas: [],
    llave: false,
    puertaAbierta: false,
    tieneCruz: false
  },

  piezasTotales: 5,

  reiniciar() {
    this.estado = {
      piezas: [],
      llave: false,
      puertaAbierta: false,
      tieneCruz: false
    };
  },

  notas: {
    bano: {
      titulo: 'Nota rayada en el espejo',
      texto:
        'ELLA ME VIGILA.\n\n' +
        'Anoche la vi en el espejo, parada detrás de mí. ' +
        'Cuando me volteé ya no estaba, pero el piso quedó mojado y olía a tierra.\n\n' +
        'Dejé la llave aquí, donde nadie la buscaría. ' +
        'Sirve para la puerta del fondo de la sala.'
    },

    recamara: {
      titulo: 'Hoja arrugada junto a la cama',
      texto:
        'Ella está cerca.\n\n' +
        'Oigo cascos de caballo en el pasillo, y en esta casa no hay caballos desde hace más de cien años. ' +
        'No duermo desde el martes.\n\n' +
        'Escondí un pedazo de la cruz en la esquina de esta recámara. ' +
        'Si ella lo encuentra primero, todo se acaba.'
    },

    sala: {
      titulo: 'Consejos escritos con prisa',
      texto:
        'Si ves a una mujer de negro a lo lejos, no la mires a la cara.\n\n' +
        'No corras hasta que te vea. Correr hace ruido, y el ruido la llama.\n\n' +
        'Los escondites sirven, pero no por mucho tiempo. ' +
        'Si se queda cerca, sabe que estás ahí.\n\n' +
        'Un pedazo de la cruz está al fondo de la sala.'
    },

    cocina: {
      titulo: 'Papel pegado en la alacena',
      texto:
        'Probé con sal, con ajo y con agua bendita. No sirve nada de eso.\n\n' +
        'Solo la cruz de la Liga Santa la detiene, y solo completa.\n\n' +
        'Hay un pedazo cerca de la estufa. ' +
        'Del otro lado de la cocina baja una escalera al sótano. ' +
        'Ahí dejé otro. No me atreví a bajar más de una vez.'
    },

    secreto: {
      titulo: 'Pergamino bajo el cristal',
      texto:
        'Esta cruz fue bendecida por la Liga Santa en tiempos de la Colonia, ' +
        'para repeler a los demonios y a los espíritus malditos.\n\n' +
        'Se partió en cinco y las partes se dispersaron por la casa.\n\n' +
        'Reunida, no la destruye: la aleja. ' +
        'Quien la lleve debe ir al camino y no mirar atrás.'
    },

    diario: {
      titulo: 'Diario de Aurelio Mendieta',
      texto:
        '12 de octubre. Vine desde León siguiendo la leyenda de la Cegua. ' +
        'Pensé que era un cuento de camino. Me equivoqué.\n\n' +
        '15 de octubre. Encontré la cruz de la Liga Santa. Está rota, ' +
        'pero es el arma que buscaba para vencerla. ' +
        'Escondí las piezas por la casa para que ella no las encuentre.\n\n' +
        'Hoy. Ya viene. Si alguien lee esto: reúne las cinco piezas. Que Dios te cuide.'
    }
  }
};
